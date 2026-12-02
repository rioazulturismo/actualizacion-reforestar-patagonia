'use client'

import useSWR, { mutate } from 'swr'
import { getSupabase } from '@/lib/supabase/client'
import {
  ARBOLES_BASE,
  DEFAULT_TREE_PRICE,
  KG_CO2_POR_ARBOL,
  KG_CO2_POR_VIAJE,
  PINOS_BASE,
} from '@/lib/config'

export type Perfil = 'vecino' | 'turista'

export type Vinculo = 'Traslado aéreo BRC / EQS' | 'Estadía en comercio aliado'

export type Viaje = {
  id: string
  origen: string
  destino: string
  fecha: string
  hora: string
  asientos: number
  aporte: number
  baul: string
  vehiculo?: string | null
  perfil: Perfil
  localidad: string | null
  vinculo: Vinculo | null
  nombre: string
  user_id: string | null
  estado: string | null
  concretado: boolean
  created_at: string
}

export type Pedido = {
  id: string
  origen: string
  destino: string
  fecha: string
  franja: string
  equipaje: string
  perfil: Perfil
  localidad: string | null
  vinculo: Vinculo | null
  nombre: string
  user_id: string | null
  estado: string | null
  concretado: boolean
  created_at: string
}

export type NuevoViaje = {
  origen: string
  destino: string
  fecha: string
  hora: string
  asientos: number
  aporte: number
  baul: string
  vehiculo: string
  patente: string
  perfil: Perfil
  localidad: string | null
  vinculo: Vinculo | null
  nombre: string
  whatsapp: string
  email: string
  declaracion_conductor: boolean
}

export type NuevoPedido = {
  origen: string
  destino: string
  fecha: string
  franja: string
  equipaje: string
  perfil: Perfil
  localidad: string | null
  vinculo: Vinculo | null
  nombre: string
  whatsapp: string
  email: string
  consentimiento_pasajero: boolean
}

export type Impacto = {
  arboles_base: number
  pinos_removidos: number
  viajes_concretados: number
  precio_arbol: number
}

export const IMPACTO_BASE: Impacto = {
  arboles_base: ARBOLES_BASE,
  pinos_removidos: PINOS_BASE,
  viajes_concretados: 0,
  precio_arbol: DEFAULT_TREE_PRICE,
}

type PerfilRow = Record<string, unknown>

function nombrePerfilDeRegistro(registro: PerfilRow, perfiles: Map<string, string>) {
  for (const id of [registro.user_id, registro.conductor_id, registro.pasajero_id]) {
    if (typeof id === 'string') {
      const nombre = perfiles.get(id)
      if (nombre) return nombre
    }
  }
  return null
}

async function fetchNombresPerfiles(supabase: NonNullable<ReturnType<typeof getSupabase>>) {
  try {
    const { data, error } = await supabase.from('profiles').select('*')
    if (error || !Array.isArray(data)) return new Map<string, string>()

    const perfiles = new Map<string, string>()
    for (const rawProfile of data) {
      const profile = rawProfile as PerfilRow
      const nombre = [profile.nombre, profile.full_name, profile.nombre_completo]
        .find((value): value is string => typeof value === 'string' && value.trim().length > 0)
        ?.trim()
      if (!nombre) continue
      for (const id of [profile.id, profile.user_id, profile.conductor_id, profile.pasajero_id]) {
        if (typeof id === 'string' && id) perfiles.set(id, nombre)
      }
    }
    return perfiles
  } catch {
    return new Map<string, string>()
  }
}

function nombreParaRegistro(registro: PerfilRow, perfiles: Map<string, string>) {
  const nombrePerfil = nombrePerfilDeRegistro(registro, perfiles)
  return nombrePerfil || (typeof registro.nombre === 'string' && registro.nombre.trim()) || 'Integrante de la comunidad'
}

async function fetchViajes(): Promise<Viaje[]> {
  const supabase = getSupabase()
  if (!supabase) return []
  const { data, error } = await supabase
    .from('viajes')
    .select('*')
    .order('fecha', { ascending: true })
    .order('hora', { ascending: true })
    .limit(300)
  if (error) throw error

  const rows = Array.isArray(data) ? data as PerfilRow[] : []
  const perfiles = rows.length ? await fetchNombresPerfiles(supabase) : new Map<string, string>()
  return rows.map((viaje) => ({
    ...viaje,
    estado: typeof viaje.estado === 'string' ? viaje.estado : null,
    concretado: viaje.concretado === true,
    user_id: (typeof viaje.user_id === 'string' ? viaje.user_id : null) ??
      (typeof viaje.conductor_id === 'string' ? viaje.conductor_id : null) ??
      (typeof viaje.pasajero_id === 'string' ? viaje.pasajero_id : null),
    vehiculo: null,
    nombre: nombreParaRegistro(viaje, perfiles),
  })) as Viaje[]
}

async function fetchPedidos(): Promise<Pedido[]> {
  const supabase = getSupabase()
  if (!supabase) return []
  const { data, error } = await supabase
    .from('pedidos_viaje')
    .select('*')
    .order('fecha', { ascending: true })
    .limit(300)
  if (error) throw error

  const rows = Array.isArray(data) ? data as PerfilRow[] : []
  const perfiles = rows.length ? await fetchNombresPerfiles(supabase) : new Map<string, string>()
  return rows.map((pedido) => ({
    ...pedido,
    concretado: pedido.concretado === true,
    estado: typeof pedido.estado === 'string' ? pedido.estado : null,
    user_id: (typeof pedido.user_id === 'string' ? pedido.user_id : null) ??
      (typeof pedido.pasajero_id === 'string' ? pedido.pasajero_id : null) ??
      (typeof pedido.conductor_id === 'string' ? pedido.conductor_id : null),
    nombre: nombreParaRegistro(pedido, perfiles),
  })) as Pedido[]
}

async function fetchImpacto(): Promise<Impacto> {
  const sb = getSupabase()
  if (!sb) return IMPACTO_BASE
  const { data, error } = await sb
    .from('impacto_global')
    .select('arboles_base,pinos_removidos,viajes_concretados,precio_arbol')
    .eq('id', 1)
    .maybeSingle()
  if (error || !data) return IMPACTO_BASE
  return data as Impacto
}

export function useViajes() {
  return useSWR('viajes', fetchViajes, { revalidateOnFocus: true, refreshInterval: 60_000 })
}

export async function actualizarAsientosViaje(id: string, asientosRestantes: number) {
  await mutate<Viaje[]>(
    'viajes',
    (actuales) => actuales?.map((viaje) => {
      if (viaje.id !== id) return viaje
      return {
        ...viaje,
        asientos: Math.max(0, asientosRestantes),
        estado: asientosRestantes <= 0 ? 'completo' : viaje.estado,
      }
    }),
    { revalidate: false },
  )
}

export function usePedidos() {
  return useSWR('pedidos', fetchPedidos, { revalidateOnFocus: true, refreshInterval: 60_000 })
}

export type Opinion = {
  comentario: string
  calificacion: number
  autor: string
  rol: string
  created_at: string | null
}

export type Reputacion = {
  positivas: number
  negativas: number
  viajes_conductor: number
  viajes_pasajero: number
  opiniones: Opinion[]
}

const REPUTACION_VACIA: Reputacion = {
  positivas: 0,
  negativas: 0,
  viajes_conductor: 0,
  viajes_pasajero: 0,
  opiniones: [],
}

function comoObjeto(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

function numeroDe(obj: Record<string, unknown>, claves: string[]) {
  const value = claves.map((key) => obj[key]).find((item) => item !== undefined && item !== null)
  const parsed = Number(value ?? 0)
  return Number.isFinite(parsed) ? parsed : 0
}

function normalizarReputacion(raw: unknown): Reputacion {
  const rows = Array.isArray(raw) ? raw.map(comoObjeto) : []
  const outer = rows[0] ?? comoObjeto(raw)
  const summary = comoObjeto(outer.resumen ?? outer.stats ?? outer)
  const rawOpinions = outer.opiniones ?? outer.comentarios ?? outer.resenas ?? (rows.length > 1 ? rows : undefined)
  const opinions = Array.isArray(rawOpinions)
    ? rawOpinions.map((value) => {
        const opinion = comoObjeto(value)
        return {
          comentario: String(opinion.comentario ?? opinion.opinion ?? ''),
          calificacion: ['negativa', 'negativo', 'dislike'].includes(String(opinion.calificacion ?? opinion.rating ?? '').toLocaleLowerCase('es-AR')) ? -1 : Number(opinion.calificacion ?? opinion.rating ?? 0),
          autor: String(opinion.autor_nombre ?? opinion.nombre_autor ?? opinion.nombre ?? opinion.autor ?? 'Integrante'),
          rol: String(opinion.rol ?? opinion.tipo ?? ''),
          created_at: typeof opinion.created_at === 'string' ? opinion.created_at : typeof opinion.fecha === 'string' ? opinion.fecha : null,
        }
      }).filter((opinion) => opinion.comentario.length > 0)
    : []
  return {
    positivas: numeroDe(summary, ['positivas', 'positivo', 'positivos', 'calificaciones_positivas', 'total_positivas']),
    negativas: numeroDe(summary, ['negativas', 'negativo', 'negativos', 'calificaciones_negativas', 'total_negativas']),
    viajes_conductor: numeroDe(summary, ['viajes_conductor', 'viajes_como_conductor', 'total_viajes_conductor']),
    viajes_pasajero: numeroDe(summary, ['viajes_pasajero', 'viajes_como_pasajero', 'total_viajes_pasajero']),
    opiniones: opinions,
  }
}

async function fetchReputacion(userId: string): Promise<Reputacion> {
  const sb = getSupabase()
  if (!sb) return REPUTACION_VACIA
  const { data, error } = await sb.rpc('obtener_calificaciones_usuario', { p_user_id: userId })
  if (error || !data) return REPUTACION_VACIA
  return normalizarReputacion(data)
}

export function useReputacion(userId: string | null) {
  return useSWR(userId ? `reputacion:${userId}` : null, () => fetchReputacion(userId!), {
    revalidateOnFocus: true,
    refreshInterval: 30_000,
    fallbackData: REPUTACION_VACIA,
  })
}

export async function calificarViaje(viajeId: string, calificacion: 1 | -1, comentario: string) {
  const { sb } = await obtenerUsuarioAutenticado()
  const { error } = await sb.rpc('calificar_viaje', {
    p_viaje_id: viajeId,
    p_calificacion: calificacion,
    p_comentario: comentario.trim(),
  })
  if (error) throw error
  await Promise.all([
    mutate('viajes'),
    mutate((key) => typeof key === 'string' && key.startsWith('reputacion:')),
  ])
}

export type ComercioAdherido = {
  id: string
  logo_url: string | null
  nombre: string
  localidad: string | null
  beneficio: string | null
  categoria: 'nire' | 'maiten' | 'brote' | string
  orden: number
}

async function fetchComercios(): Promise<ComercioAdherido[]> {
  const sb = getSupabase()
  if (!sb) return []
  const { data, error } = await sb
    .from('comercios_adheridos')
    .select('id,logo_url,nombre,localidad,beneficio,categoria,orden')
    .eq('activo', true)
    .order('orden', { ascending: true })
  if (error) return []
  return (data ?? []) as ComercioAdherido[]
}

export function useComercios() {
  return useSWR('comercios-adheridos', fetchComercios, {
    revalidateOnFocus: true,
    fallbackData: [],
  })
}

export function usarPublicacionActiva(fecha: string, hora?: string | null, franja?: string | null) {
  const horasFranja: Record<string, string> = {
    mañana: '09:00',
    mediodía: '12:00',
    tarde: '17:00',
    noche: '21:00',
    flexible: '23:59',
  }
  const franjaNormalizada = franja?.toLocaleLowerCase('es-AR').replace(/\.$/, '') ?? ''
  const horaIngresada = hora?.slice(0, 5) || horasFranja[franjaNormalizada] || '23:59'
  const horaEstimativa = /^([01]\d|2[0-3]):[0-5]\d$/.test(horaIngresada) ? horaIngresada : '23:59'
  let programado: number

  if (/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    const [year, month, day] = fecha.split('-').map(Number)
    const calendarDate = new Date(Date.UTC(year, month - 1, day))
    if (
      calendarDate.getUTCFullYear() !== year ||
      calendarDate.getUTCMonth() !== month - 1 ||
      calendarDate.getUTCDate() !== day
    ) return true
    programado = Date.parse(`${fecha}T${horaEstimativa}:00-03:00`)
  } else if (fecha.includes('T')) {
    const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(fecha)
    programado = Date.parse(hasTimezone ? fecha : `${fecha}-03:00`)
  } else {
    return true
  }

  if (!Number.isFinite(programado)) return true
  return Date.now() - programado <= 24 * 60 * 60 * 1000
}

export function useImpacto() {
  const { data } = useSWR('impacto', fetchImpacto, {
    refreshInterval: 15_000,
    fallbackData: IMPACTO_BASE,
  })
  return data ?? IMPACTO_BASE
}

export async function sincronizarPerfil(user: { id: string; email?: string | null; user_metadata?: Record<string, unknown> }, nombre?: string) {
  const sb = getSupabase()
  if (!sb) return
  const nombrePerfil =
    nombre?.trim() ||
    String(user.user_metadata?.display_name ?? user.user_metadata?.full_name ?? user.user_metadata?.name ?? user.email ?? 'Usuario')
  const perfil = { id: user.id, nombre: nombrePerfil, email: user.email ?? null }
  const { error } = await sb.from('profiles').upsert(perfil, { onConflict: 'id' })
  if (!error) return
  if (error.code === 'PGRST204' || error.code === '42703' || error.message.toLowerCase().includes('email')) {
    await sb.from('profiles').upsert(
      { id: user.id, nombre: nombrePerfil },
      { onConflict: 'id' },
    )
  }
}

export async function obtenerNombrePerfil(userId: string): Promise<string | null> {
  const sb = getSupabase()
  if (!sb) return null
  const { data, error } = await sb.from('profiles').select('nombre').eq('id', userId).maybeSingle()
  if (error || !data || typeof data.nombre !== 'string') return null
  return data.nombre
}

async function obtenerUsuarioAutenticado() {
  const sb = getSupabase()
  if (!sb) throw new Error('sin-conexion')
  const { data, error } = await sb.auth.getUser()
  if (error || !data.user) throw new Error('sin-sesion')
  return { sb, userId: data.user.id }
}

export async function crearViaje(registro: NuevoViaje) {
  const { sb, userId } = await obtenerUsuarioAutenticado()
  const { error } = await sb.from('viajes').insert({ ...registro, user_id: userId })
  if (error) throw error
  await mutate('viajes')
}

export async function crearPedido(registro: NuevoPedido) {
  const { sb, userId } = await obtenerUsuarioAutenticado()
  const { error } = await sb.from('pedidos_viaje').insert({ ...registro, user_id: userId })
  if (error) throw error
  await mutate('pedidos')
}

export type PaseConcretado = {
  codigo: string
  origen: string
  destino: string
  fecha: string
  km: number
  expira_at: string
  valido_hasta: string
  titular: string
}

export async function marcarViajeConcretado(
  id: string,
  patente: string,
): Promise<PaseConcretado> {
  const sb = getSupabase()
  if (!sb) throw new Error('sin-conexion')
  const { data, error } = await sb.rpc('marcar_viaje_concretado', {
    p_viaje_id: id,
    p_patente: patente,
  })
  if (error) throw new Error(error.message)
  if (!data) throw new Error('sin-codigo')
  await Promise.all([
    mutate('viajes'),
    mutate<Impacto>(
      'impacto',
      (actual) => {
        const base = actual ?? IMPACTO_BASE
        return { ...base, viajes_concretados: base.viajes_concretados + 1 }
      },
      { revalidate: true },
    ),
  ])
  const resultado = Array.isArray(data) ? data[0] : data
  const pase = typeof resultado === 'string' ? { codigo: resultado } : comoObjeto(resultado)
  const codigo = String(pase.codigo ?? pase.codigo_corto ?? pase.pase_codigo ?? '')
  if (!codigo) throw new Error('sin-codigo')
  const validoHasta = String(pase.valido_hasta ?? pase.expira_at ?? pase.vigente_hasta ?? new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString())
  return {
    codigo,
    origen: String(pase.origen ?? ''),
    destino: String(pase.destino ?? ''),
    fecha: String(pase.fecha ?? pase.fecha_viaje ?? ''),
    km: Number(pase.km ?? 0),
    expira_at: validoHasta,
    valido_hasta: validoHasta,
    titular: '',
  }
}

export type ContactoHabilitado = {
  whatsapp: string
  patente: string | null
  vehiculo?: string | null
  codigo: string
  expira_at: string
  asientos_restantes?: number
}

export async function obtenerVehiculoPrivado(id: string): Promise<string | null> {
  const sb = getSupabase()
  if (!sb) return null
  const { data, error } = await sb
    .from('viajes')
    .select('vehiculo')
    .eq('id', id)
    .maybeSingle()
  if (error || !data || typeof data.vehiculo !== 'string') return null
  return data.vehiculo
}

export async function obtenerContacto(
  tipo: 'viaje' | 'pedido',
  id: string,
  acepta: boolean,
): Promise<ContactoHabilitado> {
  const sb = getSupabase()
  if (!sb) throw new Error('sin-conexion')
  const { data, error } = await sb.rpc('obtener_contacto', {
    p_tipo: tipo,
    p_id: id,
    p_acepta: acepta,
  })
  if (error || !data) throw error ?? new Error('sin-contacto')
  return data as ContactoHabilitado
}

export type ResultadoCodigo =
  | { valida: false; vencido?: boolean }
  | {
      valida: true
      tipo: 'viaje' | 'pedido'
      origen: string
      destino: string
      fecha: string
      perfil: Perfil
      concretado: boolean
      expira_at: string
    }

export async function validarCodigoLugar(codigo: string): Promise<ResultadoCodigo> {
  const sb = getSupabase()
  if (!sb) throw new Error('sin-conexion')
  const { data, error } = await sb.rpc('validar_codigo_lugar', { p_codigo: codigo })
  if (error || !data) throw error ?? new Error('sin-respuesta')
  return data as ResultadoCodigo
}

export function calcularImpacto(impacto: Impacto) {
  const arboles = impacto.arboles_base + impacto.viajes_concretados
  const co2 =
    arboles * KG_CO2_POR_ARBOL + impacto.viajes_concretados * KG_CO2_POR_VIAJE
  return { arboles, co2 }
}
