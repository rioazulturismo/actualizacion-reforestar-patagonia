'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { Camera, Car, CheckCircle2, Luggage, MapPin, Shield, ThumbsDown, ThumbsUp, Trash2, TreeDeciduous, UserCheck } from 'lucide-react'
import { Modal } from '@/components/modal'
import { sincronizarPerfil, usePedidos, useReputacion, useViajes } from '@/lib/data'
import { getSupabase } from '@/lib/supabase/client'
import { btnOutline, btnPrimary, inputClass } from '@/lib/styles'

type AccountModalProps = {
  open: boolean
  onClose: () => void
  user: User | null
  onUserUpdated: (user: User) => void
  onSignOut: () => void
}

function formatearFechaCorta(fecha: string) {
  if (!fecha) return 'Fecha a confirmar'
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(fecha)
  if (match) return `${match[3]}/${match[2]}/${match[1]}`
  return fecha
}

function esFechaVencida(fecha?: string | null) {
  if (!fecha) return false
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(fecha)
  if (!match) return false
  const hoy = new Date()
  const hoyStr = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`
  return match[1] < hoyStr
}

function redimensionarFoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'))
    reader.onload = () => {
      const img = new window.Image()
      img.onerror = () => reject(new Error('El archivo no es una imagen válida.'))
      img.onload = () => {
        const size = 256
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('No se pudo procesar la imagen.'))
          return
        }
        const side = Math.min(img.width, img.height)
        const sx = (img.width - side) / 2
        const sy = (img.height - side) / 2
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size)
        resolve(canvas.toDataURL('image/jpeg', 0.8))
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

export function AccountModal({ open, onClose, user, onUserUpdated, onSignOut }: AccountModalProps) {
  const [tab, setTab] = useState<'activos' | 'realizados' | 'datos'>('activos')
  const [phone, setPhone] = useState('')
  const [locality, setLocality] = useState('')
  const [vehiculo, setVehiculo] = useState('')
  const [patente, setPatente] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [subiendoFoto, setSubiendoFoto] = useState(false)
  const [mensajeFoto, setMensajeFoto] = useState<string | null>(null)
  const [errorFoto, setErrorFoto] = useState<string | null>(null)
  const [confirmandoId, setConfirmandoId] = useState<string | null>(null)
  const [eliminandoId, setEliminandoId] = useState<string | null>(null)
  const [mensajeActivos, setMensajeActivos] = useState<string | null>(null)
  const [errorActivos, setErrorActivos] = useState<string | null>(null)
  const [mensaje, setMensaje] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fotoInputRef = useRef<HTMLInputElement>(null)

  const { data: viajes, mutate: mutateViajes } = useViajes()
  const { data: pedidos, mutate: mutatePedidos } = usePedidos()
  const { data: reputacion } = useReputacion(user?.id ?? null)

  const metadata = user?.user_metadata ?? {}
  const avatarUrl =
    typeof metadata.avatar_url === 'string' && metadata.avatar_url.trim().length > 0
      ? metadata.avatar_url.trim()
      : typeof metadata.picture === 'string' && metadata.picture.trim().length > 0
        ? metadata.picture.trim()
        : null

  const nombreCompleto = useMemo(() => {
    const combinado = [metadata.first_name, metadata.last_name]
      .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
      .map((v) => v.trim())
      .join(' ')
    return (
      combinado ||
      String(metadata.display_name ?? metadata.full_name ?? metadata.name ?? user?.email ?? 'Integrante de la comunidad')
    )
  }, [metadata, user?.email])

  useEffect(() => {
    if (!user || !open) return
    setPhone(typeof metadata.phone === 'string' ? metadata.phone : '')
    setLocality(typeof metadata.locality === 'string' ? metadata.locality : '')
    setVehiculo(typeof metadata.vehiculo === 'string' ? metadata.vehiculo : '')
    setPatente(typeof metadata.patente === 'string' ? metadata.patente : '')
    setConfirmandoId(null)
    setEliminandoId(null)
    setMensajeFoto(null)
    setErrorFoto(null)
    setMensajeActivos(null)
    setErrorActivos(null)
    setMensaje(null)
    setError(null)
  }, [user, open, metadata.phone, metadata.locality, metadata.vehiculo, metadata.patente])

  const misViajes = useMemo(
    () => (viajes ?? []).filter((v) => user?.id && v.user_id === user.id),
    [viajes, user?.id],
  )
  const misPedidos = useMemo(
    () => (pedidos ?? []).filter((p) => user?.id && p.user_id === user.id),
    [pedidos, user?.id],
  )

  const viajesConcretadosConductor = useMemo(
    () => misViajes.filter((v) => v.concretado || v.estado === 'concretado'),
    [misViajes],
  )
  const pedidosConcretadosPasajero = useMemo(
    () => misPedidos.filter((p) => p.concretado || p.estado === 'concretado'),
    [misPedidos],
  )

  const totalConductor = Math.max(viajesConcretadosConductor.length, reputacion?.viajes_conductor ?? 0)
  const totalPasajero = Math.max(pedidosConcretadosPasajero.length, reputacion?.viajes_pasajero ?? 0)
  const totalConcretados = totalConductor + totalPasajero

  const activos = useMemo(() => {
    const vActivos = misViajes
      .filter((v) => !v.concretado && v.estado !== 'concretado' && v.estado !== 'cancelado' && !esFechaVencida(v.fecha))
      .map((v) => ({
        key: `v-${v.id}`,
        rawId: v.id,
        tipo: 'viaje' as const,
        rol: 'Conductor/a' as const,
        origen: v.origen,
        destino: v.destino,
        fecha: v.fecha,
        detalle: `${v.hora?.slice(0, 5) || ''} hs · ${v.asientos} lugar(es)`,
      }))
    const pActivos = misPedidos
      .filter((p) => !p.concretado && p.estado !== 'concretado' && p.estado !== 'cancelado' && !esFechaVencida(p.fecha))
      .map((p) => ({
        key: `p-${p.id}`,
        rawId: p.id,
        tipo: 'pedido' as const,
        rol: 'Pasajero/a' as const,
        origen: p.origen,
        destino: p.destino,
        fecha: p.fecha,
        detalle: p.franja || 'Horario flexible',
      }))
    return [...vActivos, ...pActivos]
  }, [misViajes, misPedidos])

  const realizados = useMemo(() => {
    const vDone = viajesConcretadosConductor.map((v) => ({
      id: `vc-${v.id}`,
      rol: 'Conductor/a' as const,
      origen: v.origen,
      destino: v.destino,
      fecha: v.fecha,
    }))
    const pDone = pedidosConcretadosPasajero.map((p) => ({
      id: `pc-${p.id}`,
      rol: 'Pasajero/a' as const,
      origen: p.origen,
      destino: p.destino,
      fecha: p.fecha,
    }))
    return [...vDone, ...pDone]
  }, [viajesConcretadosConductor, pedidosConcretadosPasajero])

  if (!user) return null

  const manejarFoto = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setErrorFoto('Elegí un archivo de imagen válido (JPG, PNG o WebP).')
      return
    }
    const supabase = getSupabase()
    if (!supabase) {
      setErrorFoto('No hay conexión disponible en este momento.')
      return
    }

    setSubiendoFoto(true)
    setErrorFoto(null)
    setMensajeFoto(null)
    try {
      const dataUrl = await redimensionarFoto(file)
      const nextMetadata = {
        ...metadata,
        avatar_url: dataUrl,
      }
      const { data, error: updateError } = await supabase.auth.updateUser({ data: nextMetadata })
      if (updateError) throw updateError
      if (data.user) {
        await sincronizarPerfil(data.user, nombreCompleto)
        onUserUpdated(data.user)
      }
      setMensajeFoto('Tu foto de perfil se actualizó.')
    } catch {
      setErrorFoto('No pudimos guardar la foto. Probá con otra imagen.')
    } finally {
      setSubiendoFoto(false)
    }
  }

  const eliminarActivo = async (item: { key: string; rawId: string; tipo: 'viaje' | 'pedido' }) => {
    const supabase = getSupabase()
    if (!supabase) {
      setErrorActivos('No hay conexión disponible en este momento.')
      return
    }
    setEliminandoId(item.key)
    setErrorActivos(null)
    setMensajeActivos(null)
    try {
      const tabla = item.tipo === 'viaje' ? 'viajes' : 'pedidos_viaje'
      const { error: deleteError } = await supabase.from(tabla).delete().eq('id', item.rawId)
      if (deleteError) throw deleteError

      if (item.tipo === 'viaje') {
        await mutateViajes()
      } else {
        await mutatePedidos()
      }
      setConfirmandoId(null)
      setMensajeActivos(item.tipo === 'viaje' ? 'Tu viaje fue eliminado.' : 'Tu pedido fue eliminado.')
    } catch {
      setErrorActivos('No pudimos eliminarlo. Intentá nuevamente en unos minutos.')
    } finally {
      setEliminandoId(null)
    }
  }

  const guardarDatos = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const supabase = getSupabase()
    if (!supabase) {
      setError('No hay conexión disponible en este momento.')
      return
    }
    const telefonoLimpio = phone.replace(/\D/g, '')
    if (telefonoLimpio.length < 8 || telefonoLimpio.length > 15) {
      setError('Ingresá un WhatsApp válido con código de área.')
      return
    }

    setGuardando(true)
    setError(null)
    setMensaje(null)
    try {
      const nextMetadata = {
        ...metadata,
        phone: telefonoLimpio,
        locality: metadata.community_profile === 'vecino' ? locality.trim() : metadata.locality ?? null,
        vehiculo: vehiculo.trim() || null,
        patente: patente.trim().toUpperCase() || null,
      }
      const { data, error: updateError } = await supabase.auth.updateUser({ data: nextMetadata })
      if (updateError) throw updateError
      if (data.user) {
        await sincronizarPerfil(data.user, nombreCompleto)
        onUserUpdated(data.user)
      }
      setMensaje('Tus datos quedaron actualizados.')
    } catch {
      setError('No pudimos guardar los cambios. Intentá nuevamente en unos minutos.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Mi cuenta comunitaria"
      description="Tu historial de viajes compartidos, participación y datos personales privados."
    >
      <div className="grid gap-5">
        <div className="grid gap-2 rounded-2xl border border-line bg-stone px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={`Foto de perfil de ${nombreCompleto}`}
                  className="size-12 shrink-0 rounded-full border border-line object-cover"
                />
              ) : (
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-forest text-base font-bold text-white">
                  {nombreCompleto.charAt(0).toUpperCase()}
                </span>
              )}
              <div>
                <p className="text-base font-bold text-forest">{nombreCompleto}</p>
                <p className="text-xs text-muted-foreground">
                  {metadata.community_profile === 'vecino'
                    ? `Vecino/a${metadata.locality ? ` · ${metadata.locality}` : ''}`
                    : `Visitante${metadata.visit_reason ? ` · ${metadata.visit_reason}` : ''}`}
                </p>
                <input
                  ref={fotoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={manejarFoto}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={subiendoFoto}
                  onClick={() => fotoInputRef.current?.click()}
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-forest underline underline-offset-2 hover:text-moss-dark disabled:opacity-50"
                >
                  <Camera className="size-3.5" aria-hidden="true" />
                  {subiendoFoto ? 'Guardando foto…' : avatarUrl ? 'Cambiar foto' : 'Subir foto de perfil'}
                </button>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-forest shadow-sm">
              <TreeDeciduous className="size-3.5 text-moss-dark" aria-hidden="true" />
              {totalConcretados} {totalConcretados === 1 ? 'árbol sumado' : 'árboles sumados'}
            </span>
          </div>
          {mensajeFoto && <p role="status" className="text-xs font-medium text-forest">{mensajeFoto}</p>}
          {errorFoto && <p role="alert" className="text-xs font-medium text-destructive">{errorFoto}</p>}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-line bg-white p-3 text-center">
            <p className="text-xs font-medium text-muted-foreground">Total realizados</p>
            <p className="mt-1 text-2xl font-extrabold text-forest">{totalConcretados}</p>
          </div>
          <div className="rounded-xl border border-line bg-white p-3 text-center">
            <p className="flex items-center justify-center gap-1 text-xs font-medium text-muted-foreground">
              <Car className="size-3.5 text-forest" aria-hidden="true" />
              Conductor/a
            </p>
            <p className="mt-1 text-2xl font-extrabold text-forest">{totalConductor}</p>
          </div>
          <div className="rounded-xl border border-line bg-white p-3 text-center">
            <p className="flex items-center justify-center gap-1 text-xs font-medium text-muted-foreground">
              <Luggage className="size-3.5 text-forest" aria-hidden="true" />
              Pasajero/a
            </p>
            <p className="mt-1 text-2xl font-extrabold text-forest">{totalPasajero}</p>
          </div>
          <div className="rounded-xl border border-line bg-white p-3 text-center">
            <p className="text-xs font-medium text-muted-foreground">Valoraciones</p>
            <p className="mt-1 flex items-center justify-center gap-2 text-sm font-bold text-forest">
              <span className="inline-flex items-center gap-1">
                <ThumbsUp className="size-3.5 text-moss-dark" aria-hidden="true" />
                {reputacion?.positivas ?? 0}
              </span>
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <ThumbsDown className="size-3.5" aria-hidden="true" />
                {reputacion?.negativas ?? 0}
              </span>
            </p>
          </div>
        </div>

        <div role="tablist" aria-label="Secciones de mi cuenta" className="grid grid-cols-3 gap-1.5 rounded-xl bg-stone p-1">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'activos'}
            onClick={() => setTab('activos')}
            className={`rounded-lg px-2 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              tab === 'activos' ? 'bg-white text-forest shadow-sm' : 'text-muted-foreground hover:text-forest'
            }`}
          >
            Activos ({activos.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'realizados'}
            onClick={() => setTab('realizados')}
            className={`rounded-lg px-2 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              tab === 'realizados' ? 'bg-white text-forest shadow-sm' : 'text-muted-foreground hover:text-forest'
            }`}
          >
            Realizados ({realizados.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'datos'}
            onClick={() => setTab('datos')}
            className={`rounded-lg px-2 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              tab === 'datos' ? 'bg-white text-forest shadow-sm' : 'text-muted-foreground hover:text-forest'
            }`}
          >
            Mis datos
          </button>
        </div>

        {tab === 'activos' && (
          <div className="grid gap-2.5">
            {mensajeActivos && (
              <p role="status" className="rounded-lg bg-olive/10 px-3 py-2 text-sm text-forest">
                {mensajeActivos}
              </p>
            )}
            {errorActivos && (
              <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {errorActivos}
              </p>
            )}
            {activos.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line p-5 text-center text-sm text-muted-foreground">
                Todavía no tenés viajes ni pedidos activos publicados.
              </p>
            ) : (
              activos.map((item) => (
                <div key={item.key} className="flex flex-col justify-between gap-2.5 rounded-xl border border-line bg-white p-3.5 sm:flex-row sm:items-center">
                  <div>
                    <span className="inline-block rounded-full bg-olive/15 px-2.5 py-0.5 text-xs font-semibold text-forest">
                      {item.rol}
                    </span>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-forest">
                      <MapPin className="size-3.5 shrink-0 text-moss-dark" aria-hidden="true" />
                      {item.origen} → {item.destino}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatearFechaCorta(item.fecha)} · {item.detalle}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {confirmandoId === item.key ? (
                      <>
                        <button
                          type="button"
                          disabled={eliminandoId === item.key}
                          onClick={() => eliminarActivo(item)}
                          className="rounded-lg bg-destructive px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                        >
                          {eliminandoId === item.key ? 'Eliminando…' : 'Sí, eliminar'}
                        </button>
                        <button
                          type="button"
                          disabled={eliminandoId === item.key}
                          onClick={() => setConfirmandoId(null)}
                          className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-forest hover:bg-stone disabled:opacity-50"
                        >
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmandoId(item.key)
                          setMensajeActivos(null)
                          setErrorActivos(null)
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-destructive/30 px-2.5 py-1.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        Eliminar
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'realizados' && (
          <div className="grid gap-2.5">
            {realizados.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line p-5 text-center text-sm text-muted-foreground">
                Cuando marques un viaje como concretado con tu patente, va a aparecer acá junto a los árboles sumados.
              </p>
            ) : (
              realizados.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-white p-3.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-forest/10 px-2.5 py-0.5 text-xs font-semibold text-forest">
                        <CheckCircle2 className="size-3" aria-hidden="true" />
                        Concretado · {item.rol}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-forest">
                      {item.origen} → {item.destino}
                    </p>
                    <p className="text-xs text-muted-foreground">{formatearFechaCorta(item.fecha)}</p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-moss-dark">+1 árbol 🌱</span>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'datos' && (
          <form onSubmit={guardarDatos} className="grid gap-3.5">
            <div className="flex items-start gap-2 rounded-xl bg-stone px-3 py-2.5 text-xs text-muted-foreground">
              <Shield className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden="true" />
              <span>Tus datos personales (DNI, teléfono, patente y correo) son privados y nunca se muestran en el listado público.</span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-forest">Correo</label>
                <input type="email" value={user.email ?? ''} readOnly className={`${inputClass} bg-stone text-muted-foreground`} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-forest">DNI</label>
                <input type="text" value={typeof metadata.dni === 'string' ? metadata.dni : ''} readOnly className={`${inputClass} bg-stone text-muted-foreground`} />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="acc-phone" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-forest">
                  WhatsApp / teléfono
                </label>
                <input
                  id="acc-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  minLength={8}
                  maxLength={15}
                  className={inputClass}
                />
              </div>
              {metadata.community_profile === 'vecino' && (
                <div>
                  <label htmlFor="acc-locality" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-forest">
                    Localidad
                  </label>
                  <input
                    id="acc-locality"
                    type="text"
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    maxLength={80}
                    className={inputClass}
                  />
                </div>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="acc-vehiculo" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-forest">
                  Vehículo habitual (opcional)
                </label>
                <input
                  id="acc-vehiculo"
                  type="text"
                  placeholder="Ej: Kangoo gris / Gol Trend"
                  value={vehiculo}
                  onChange={(e) => setVehiculo(e.target.value)}
                  maxLength={60}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="acc-patente" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-forest">
                  Patente habitual (opcional)
                </label>
                <input
                  id="acc-patente"
                  type="text"
                  placeholder="Ej: AB123CD"
                  value={patente}
                  onChange={(e) => setPatente(e.target.value.toUpperCase())}
                  maxLength={12}
                  className={inputClass}
                />
              </div>
            </div>

            {mensaje && <p role="status" className="rounded-lg bg-olive/10 px-3 py-2 text-sm text-forest">{mensaje}</p>}
            {error && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}

            <div className="flex justify-end">
              <button type="submit" disabled={guardando} className={btnPrimary}>
                <UserCheck className="size-4" aria-hidden="true" />
                {guardando ? 'Guardando…' : 'Guardar mis datos'}
              </button>
            </div>
          </form>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
          <button
            type="button"
            onClick={() => {
              onClose()
              onSignOut()
            }}
            className="text-xs font-semibold text-muted-foreground underline underline-offset-4 hover:text-destructive"
          >
            Cerrar sesión
          </button>
          <button type="button" onClick={onClose} className={btnOutline}>
            Cerrar
          </button>
        </div>
      </div>
    </Modal>
  )
}
