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
  vehiculo: string
  perfil: Perfil
  localidad: string | null
  vinculo: Vinculo | null
  nombre: string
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

async function fetchViajes(): Promise<Viaje[]> {
  const sb = getSupabase()
  if (!sb) return []
  const { data, error } = await sb
    .from('viajes')
    .select('id,origen,destino,fecha,hora,asientos,aporte,baul,perfil,localidad,vinculo,concretado,created_at')
    .order('fecha', { ascending: true })
    .order('hora', { ascending: true })
    .limit(300)
  if (error) throw error
  return (data ?? []).map((viaje) => ({
    ...viaje,
    vehiculo: 'Vehículo reservado para coordinación',
    nombre: 'Integrante de la comunidad',
  })) as Viaje[]
}

async function fetchPedidos(): Promise<Pedido[]> {
  const sb = getSupabase()
  if (!sb) return []
  const { data, error } = await sb
    .from('pedidos_viaje')
    .select('id,origen,destino,fecha,franja,equipaje,perfil,localidad,vinculo,created_at')
    .order('fecha', { ascending: true })
    .limit(300)
  if (error) throw error
  return (data ?? []).map((pedido) => ({
    ...pedido,
    nombre: 'Integrante de la comunidad',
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
  return useSWR('viajes', fetchViajes, { revalidateOnFocus: true })
}

export function usePedidos() {
  return useSWR('pedidos', fetchPedidos, { revalidateOnFocus: true })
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
}

export async function marcarViajeConcretado(
  id: string,
  patente: string,
): Promise<PaseConcretado> {
  const sb = getSupabase()
  if (!sb) throw new Error('sin-conexion')
  const { data, error } = await sb.rpc('marcar_viaje_concretado', {
    p_id: id,
    p_patente: patente,
  })
  if (error) throw new Error(error.message)
  if (!data) throw new Error('sin-codigo')
  await Promise.all([mutate('viajes'), mutate('impacto')])
  return data as PaseConcretado
}

export type ContactoHabilitado = {
  whatsapp: string
  patente: string | null
  vehiculo?: string | null
  codigo: string
  expira_at: string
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
