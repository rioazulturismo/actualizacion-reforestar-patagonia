'use client'

import { useId, useState } from 'react'
import { mutate } from 'swr'
import { CalendarDays, Check, Copy, Leaf, MapPinned, Share2, Ticket, ThumbsDown, ThumbsUp, TreeDeciduous } from 'lucide-react'
import type { User } from '@supabase/supabase-js'
import { Modal } from '@/components/modal'
import { calificarViaje, IMPACTO_BASE, usarPublicacionActiva, useViajes, type Impacto, type PaseConcretado, type Viaje } from '@/lib/data'
import { getSupabase } from '@/lib/supabase/client'
import { formatFecha, formatHora, formatVigencia, patenteValida } from '@/lib/format'
import { btnMoss, btnOutline, btnPrimary, inputClass } from '@/lib/styles'

type ConcretadoModalProps = {
  open: boolean
  onClose: () => void
  onDonate: () => void
  onViewAllies: () => void
  user: User | null
}

function resolverFechaVigencia(valor: unknown): string {
  const texto = typeof valor === 'string' ? valor.trim() : ''
  if (texto && !Number.isNaN(new Date(texto).getTime())) {
    return texto
  }
  return new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString()
}

function resolverNombreTitular(user: User | null, viajeNombre: string, credential: Record<string, unknown>): string {
  const meta = (user?.user_metadata ?? {}) as Record<string, unknown>
  const nombreCompletoMeta = [meta.first_name, meta.last_name]
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .map((v) => v.trim())
    .join(' ')

  const candidatos = [
    credential.titular,
    credential.nombre,
    nombreCompletoMeta,
    meta.nombre,
    meta.full_name,
    meta.nombre_completo,
    viajeNombre,
  ]
  for (const item of candidatos) {
    const limpio = typeof item === 'string' ? item.trim() : ''
    if (limpio && limpio !== 'Integrante de la comunidad') {
      return limpio
    }
  }
  return 'Integrante de la comunidad'
}

export function ConcretadoModal({ open, onClose, onDonate, onViewAllies, user }: ConcretadoModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Avisar viaje concretado"
      description="Ingresá la patente del vehículo para sumar un árbol nativo y obtener tu pase de beneficios."
      maxWidth="max-w-xl"
    >
      {open && <ConcretadoForm onClose={onClose} onDonate={onDonate} onViewAllies={onViewAllies} user={user} />}
    </Modal>
  )
}

function ConcretadoForm({
  onClose,
  onDonate,
  onViewAllies,
  user,
}: {
  onClose: () => void
  onDonate: () => void
  onViewAllies: () => void
  user: User | null
}) {
  const uid = useId()
  const { data, isLoading } = useViajes()
  const activos = (data ?? []).filter((viaje) =>
    viaje.user_id === user?.id &&
    !viaje.concretado &&
    viaje.estado !== 'concretado' &&
    usarPublicacionActiva(viaje.fecha, viaje.hora),
  )
  const [viajeId, setViajeId] = useState('')
  const [patente, setPatente] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pase, setPase] = useState<PaseConcretado | null>(null)
  const [viaje, setViaje] = useState<Viaje | null>(null)

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!user) {
      setError('Ingresá a tu cuenta para avisar que concretaste un viaje.')
      return
    }
    if (!viajeId) {
      setError('Elegí el viaje que querés marcar como concretado.')
      return
    }
    if (!patenteValida(patente)) {
      setError('Ingresá una patente válida, por ejemplo AB 123 CD.')
      return
    }

    setEnviando(true)
    setError(null)
    try {
      const seleccionado = activos.find((item) => item.id === viajeId)
      if (!seleccionado) {
        setError('El viaje elegido ya no está disponible. Actualizá la página e intentá de nuevo.')
        return
      }

      const supabase = getSupabase()
      if (!supabase) {
        setError('No hay conexión con el servidor todavía. Intentá de nuevo en unos minutos.')
        return
      }

      const { data, error: rpcError } = await supabase.rpc('marcar_viaje_concretado', {
        p_viaje_id: String(viajeId),
        p_patente: patente.trim(),
      })
      if (rpcError) {
        setError(rpcError.message)
        return
      }

      const response = (Array.isArray(data) ? data[0] : data) as Record<string, unknown> | null
      if (!response || response.ok !== true) {
        setError(typeof response?.message === 'string' ? response.message : 'No pudimos registrar el viaje.')
        return
      }

      const credential = (response.credencial ?? response.pase ?? response) as Record<string, unknown>
      const codigo = String(credential.codigo ?? credential.codigo_corto ?? credential.pase_codigo ?? response.codigo ?? '')
      if (!codigo) {
        setError('El viaje se registró, pero no pudimos obtener la credencial. Contactanos para recuperarla.')
        return
      }

      const validoHasta = resolverFechaVigencia(
        credential.valido_hasta ?? credential.expira_at ?? response.valido_hasta ?? response.expira_at,
      )
      const titular = resolverNombreTitular(user, seleccionado.nombre, credential)

      setViaje(seleccionado)
      setPase({
        codigo,
        origen: String(credential.origen ?? seleccionado.origen),
        destino: String(credential.destino ?? seleccionado.destino),
        fecha: String(credential.fecha ?? seleccionado.fecha),
        km: Number(credential.km ?? 0),
        expira_at: validoHasta,
        valido_hasta: validoHasta,
        titular,
      })
      void mutate('viajes')
      void mutate<Impacto>(
        'impacto',
        (actual) => {
          const base = actual ?? IMPACTO_BASE
          return { ...base, viajes_concretados: base.viajes_concretados + 1 }
        },
        { revalidate: true },
      )
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No pudimos registrar el viaje.')
    } finally {
      setEnviando(false)
    }
  }

  if (pase && viaje) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3 rounded-xl border border-olive/30 bg-olive/10 px-4 py-3 text-forest">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-olive">
            <TreeDeciduous className="size-6" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-extrabold">+1 árbol nativo sumado</p>
            <p className="text-sm">¡Gracias por compartir el viaje!</p>
          </div>
        </div>

        <PaseCredencial pase={pase} viaje={viaje} />
        <ValoracionForm viajeId={viaje.id} />

        <button type="button" onClick={() => { onClose(); onViewAllies() }} className={`${btnPrimary} min-h-12 w-full whitespace-normal text-center`}>
          Ver comercios adheridos y beneficios
        </button>
        <div className="rounded-xl border border-line bg-stone px-4 py-3">
          <p className="text-sm font-semibold text-forest">¿Querés darle aún más vida al bosque?</p>
          <button type="button" onClick={() => { onClose(); onDonate() }} className={`${btnMoss} mt-2 h-10 w-full`}>
            <Leaf className="size-4" aria-hidden="true" />
            Donar un árbol
          </button>
        </div>
        <button type="button" onClick={onClose} className={btnOutline}>Cerrar</button>
      </div>
    )
  }

  const labelClass = 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-forest'

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div>
        <label htmlFor={`${uid}-viaje`} className={labelClass}>Tu viaje publicado</label>
        <select
          id={`${uid}-viaje`}
          required
          value={viajeId}
          onChange={(event) => setViajeId(event.target.value)}
          className={inputClass}
        >
          <option value="" disabled>
            {isLoading ? 'Cargando viajes…' : activos.length === 0 ? 'No hay viajes activos de tu cuenta' : 'Elegí tu viaje'}
          </option>
          {activos.map((item) => (
            <option key={item.id} value={item.id}>
              {`${item.origen.split(' · ')[0]} → ${item.destino.split(' · ')[0]} · ${formatFecha(item.fecha)}, ${formatHora(item.hora)}`}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`${uid}-patente`} className={labelClass}>Patente del vehículo</label>
        <input
          id={`${uid}-patente`}
          value={patente}
          onChange={(event) => setPatente(event.target.value.toUpperCase())}
          required
          maxLength={10}
          placeholder="Ej: AB 123 CD"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className={`${inputClass} font-mono tracking-widest`}
        />
        <p className="mt-1.5 text-xs text-muted-foreground">Es la patente que cargaste al publicar el viaje y sirve para validar tu identidad.</p>
      </div>
      {error && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className={btnOutline}>Cancelar</button>
        <button type="submit" disabled={enviando || !viajeId || !patente} className={btnPrimary}>
          {enviando ? 'Registrando…' : 'Confirmar viaje concretado'}
        </button>
      </div>
    </form>
  )
}

function PaseCredencial({ pase, viaje }: { pase: PaseConcretado; viaje: Viaje }) {
  const [copiado, setCopiado] = useState(false)
  const codigo = pase.codigo.startsWith('RP-') ? pase.codigo : `RP-${pase.codigo.replace(/[^a-z0-9]/gi, '').slice(-4).toUpperCase()}`
  const tramo = `${pase.origen || viaje.origen} → ${pase.destino || viaje.destino}`
  const fecha = pase.fecha || viaje.fecha
  const vigenciaTexto = formatVigencia(pase.valido_hasta)
  const mensaje = `Pase de Viaje Sostenible · Reforestar Patagonia\nTitular: ${pase.titular}\nTramo: ${tramo}\nFecha: ${formatFecha(fecha)}\nCódigo: ${codigo}\nVigencia de 72 hs: hasta el ${vigenciaTexto} hs.`

  const compartir = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Pase de Viaje Sostenible', text: mensaje })
        return
      } catch (cause) {
        if (cause instanceof Error && cause.name === 'AbortError') return
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(mensaje)}`, '_blank', 'noopener,noreferrer')
  }

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(mensaje)
      setCopiado(true)
      window.setTimeout(() => setCopiado(false), 1800)
    } catch {
      window.open(`https://wa.me/?text=${encodeURIComponent(mensaje)}`, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <section aria-label="Credencial del Pase de Viaje Sostenible" className="overflow-hidden rounded-2xl border border-forest/20 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 bg-forest px-4 py-3 text-white">
        <span className="flex items-center gap-2 text-sm font-bold"><Ticket className="size-4" aria-hidden="true" /> Pase de Viaje Sostenible</span>
        <span className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold">72 hs</span>
      </div>
      <dl className="grid gap-x-4 gap-y-3 p-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Titular</dt>
          <dd className="mt-0.5 text-sm font-bold text-forest">{pase.titular}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground"><MapPinned className="size-3.5" aria-hidden="true" /> Tramo</dt>
          <dd className="mt-0.5 text-sm font-semibold text-forest">{tramo}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground"><CalendarDays className="size-3.5" aria-hidden="true" /> Fecha del viaje</dt>
          <dd className="mt-0.5 text-sm font-semibold text-forest">{formatFecha(fecha)}</dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Código corto</dt>
          <dd className="mt-0.5 font-mono text-lg font-extrabold tracking-wider text-forest">{codigo}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Vigencia exacta por 72 hs</dt>
          <dd className="mt-0.5 text-sm font-semibold text-forest">{vigenciaTexto} hs</dd>
        </div>
      </dl>
      <div className="flex flex-col gap-2 border-t border-line bg-stone p-3 sm:flex-row">
        <button type="button" onClick={compartir} className={`${btnMoss} h-11 flex-1`}><Share2 className="size-4" aria-hidden="true" />Compartir pase con pasajeros</button>
        <button type="button" onClick={copiar} className={`${btnOutline} h-11`}><span className="flex items-center gap-2">{copiado ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}{copiado ? 'Copiado' : 'Copiar texto'}</span></button>
      </div>
    </section>
  )
}

function ValoracionForm({ viajeId }: { viajeId: string }) {
  const uid = useId()
  const [calificacion, setCalificacion] = useState<1 | -1 | null>(null)
  const [comentario, setComentario] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviada, setEnviada] = useState(false)
  const [error, setError] = useState(false)

  const enviar = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!calificacion) return
    setEnviando(true)
    setError(false)
    try {
      await calificarViaje(viajeId, calificacion, comentario)
      setEnviada(true)
    } catch {
      setError(true)
    } finally {
      setEnviando(false)
    }
  }

  if (enviada) return <p role="status" className="rounded-xl bg-olive/10 px-4 py-3 text-sm font-semibold text-forest">¡Gracias por tu opinión!</p>

  return (
    <form onSubmit={enviar} className="flex flex-col gap-3 rounded-xl border border-line bg-white p-4">
      <p className="text-sm font-bold text-forest">¿Cómo fue tu experiencia en este viaje?</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" aria-pressed={calificacion === 1} onClick={() => setCalificacion(1)} className={`flex min-h-11 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss ${calificacion === 1 ? 'border-forest bg-forest text-white' : 'border-line text-forest hover:bg-stone'}`}><ThumbsUp className="size-4" aria-hidden="true" />👍 Me gusta · Buena experiencia</button>
        <button type="button" aria-pressed={calificacion === -1} onClick={() => setCalificacion(-1)} className={`flex min-h-11 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss ${calificacion === -1 ? 'border-forest bg-forest text-white' : 'border-line text-forest hover:bg-stone'}`}><ThumbsDown className="size-4" aria-hidden="true" />👎 No me gusta · Tuve un problema</button>
      </div>
      <div>
        <label htmlFor={uid} className="mb-1.5 block text-xs font-semibold text-forest">Comentario opcional</label>
        <textarea id={uid} value={comentario} onChange={(event) => setComentario(event.target.value)} maxLength={280} rows={2} placeholder="Contanos brevemente cómo te fue" className={`${inputClass} resize-y`} />
      </div>
      {error && <p role="alert" className="text-sm text-destructive">No pudimos enviar tu opinión. Probá nuevamente.</p>}
      <button type="submit" disabled={!calificacion || enviando} className={`${btnPrimary} min-h-10 self-start`}>
        {enviando ? 'Enviando…' : 'Enviar'}
      </button>
    </form>
  )
}
