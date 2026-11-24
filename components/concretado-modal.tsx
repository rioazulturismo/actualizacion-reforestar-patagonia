'use client'

import { useId, useState } from 'react'
import { Modal } from '@/components/modal'
import { PaseViaje } from '@/components/pase-viaje'
import {
  marcarViajeConcretado,
  useViajes,
  type PaseConcretado,
} from '@/lib/data'
import { formatFecha, formatHora, patenteValida } from '@/lib/format'
import { btnOutline, btnPrimary, inputClass } from '@/lib/styles'

type ConcretadoModalProps = {
  open: boolean
  onClose: () => void
}

export function ConcretadoModal({ open, onClose }: ConcretadoModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Avisar viaje concretado"
      description="Elegí tu viaje e ingresá tu patente para sumar +1 árbol nativo y obtener tu pase de beneficios."
    >
      {open && <ConcretadoForm onClose={onClose} />}
    </Modal>
  )
}

const MENSAJES: Record<string, string> = {
  'patente-incorrecta': 'La patente no coincide con la que cargaste al publicar este viaje.',
  'viaje-futuro': 'Todavía no es la fecha del viaje. Podés avisar el día del recorrido.',
  'viaje-no-disponible': 'Este viaje ya no está disponible. Actualizá la página e intentá de nuevo.',
  'sin-conexion': 'No hay conexión con el servidor todavía. Intentá de nuevo en unos minutos.',
}

function ConcretadoForm({ onClose }: { onClose: () => void }) {
  const uid = useId()
  const { data, isLoading } = useViajes()
  const activos = (data ?? []).filter((v) => !v.concretado)
  const [viajeId, setViajeId] = useState('')
  const [patente, setPatente] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pase, setPase] = useState<PaseConcretado | null>(null)

  const labelClass = 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-forest'

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!patenteValida(patente)) {
      setError('Ingresá una patente válida, por ejemplo AB 123 CD.')
      return
    }
    setEnviando(true)
    setError(null)
    try {
      setPase(await marcarViajeConcretado(viajeId, patente))
    } catch (err) {
      const clave = err instanceof Error ? err.message : ''
      setError(MENSAJES[clave] ?? 'No pudimos registrar el viaje. Intentá nuevamente en unos minutos.')
    } finally {
      setEnviando(false)
    }
  }

  if (pase) {
    return (
      <div className="flex flex-col gap-4">
        <p className="rounded-lg bg-olive/10 px-3 py-2.5 text-sm text-forest">
          ¡Gracias por compartir el viaje! Sumaste <strong>+1 viaje compartido</strong>,{' '}
          <strong>+1 árbol nativo</strong> y <strong>+47 kg de CO2</strong> al impacto de la red.
        </p>
        <PaseViaje
          codigo={pase.codigo}
          expiraAt={pase.expira_at}
          ruta={`${pase.origen} → ${pase.destino} · ${pase.km} km`}
          compartir
        />
        <button type="button" onClick={onClose} className={btnOutline}>
          Cerrar
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div>
        <label htmlFor={`${uid}-viaje`} className={labelClass}>
          Tu viaje publicado
        </label>
        <select
          id={`${uid}-viaje`}
          required
          value={viajeId}
          onChange={(e) => setViajeId(e.target.value)}
          className={inputClass}
        >
          <option value="" disabled>
            {isLoading
              ? 'Cargando viajes…'
              : activos.length === 0
                ? 'No hay viajes activos'
                : 'Elegí tu viaje'}
          </option>
          {activos.map((v) => (
            <option key={v.id} value={v.id}>
              {`${v.origen.split(' · ')[0]} → ${v.destino.split(' · ')[0]} · ${formatFecha(v.fecha)}, ${formatHora(v.hora)} · ${v.nombre}`}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`${uid}-patente`} className={labelClass}>
          Patente del vehículo
        </label>
        <input
          id={`${uid}-patente`}
          value={patente}
          onChange={(e) => setPatente(e.target.value.toUpperCase())}
          required
          maxLength={10}
          placeholder="Ej: AB 123 CD"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className={`${inputClass} font-mono tracking-widest`}
        />
        <p className="mt-1.5 text-xs text-muted-foreground">
          Es la patente que cargaste al publicar el viaje. Sirve para validar tu identidad.
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className={btnOutline}>
          Cancelar
        </button>
        <button type="submit" disabled={enviando || !viajeId || !patente} className={btnPrimary}>
          {enviando ? 'Registrando…' : 'Confirmar viaje concretado'}
        </button>
      </div>
    </form>
  )
}
