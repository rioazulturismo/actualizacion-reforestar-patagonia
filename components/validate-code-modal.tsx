'use client'

import { useId, useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import { Modal } from '@/components/modal'
import { VerifiedBadge } from '@/components/verified-badge'
import { validarCodigoLugar, type ResultadoCodigo } from '@/lib/data'
import { formatFecha, formatVigencia } from '@/lib/format'
import { btnOutline, btnPrimary, inputClass } from '@/lib/styles'

export function ValidateCodeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Validar Código de Lugar"
      description="Ingresá el código RP-XXXX que te muestra la persona viajera para confirmar que es un viaje sostenible de la red."
    >
      {open && <ValidateForm onClose={onClose} />}
    </Modal>
  )
}

function ValidateForm({ onClose }: { onClose: () => void }) {
  const id = useId()
  const [codigo, setCodigo] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(false)
  const [resultado, setResultado] = useState<ResultadoCodigo | null>(null)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setCargando(true)
    setError(false)
    setResultado(null)
    try {
      setResultado(await validarCodigoLugar(codigo))
    } catch {
      setError(true)
    } finally {
      setCargando(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div>
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-forest"
        >
          Código de Lugar
        </label>
        <input
          id={id}
          value={codigo}
          onChange={(e) => setCodigo(e.target.value.toUpperCase())}
          placeholder="RP-XXXX"
          maxLength={7}
          required
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className={`${inputClass} font-mono text-base tracking-widest`}
        />
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          No pudimos validar el código. Intentá nuevamente en unos minutos.
        </p>
      )}

      {resultado && resultado.valida && (
        <div role="status" className="rounded-xl border border-olive/40 bg-olive/10 p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-forest">
            <CheckCircle2 className="size-5 text-olive" aria-hidden="true" />
            Código válido · Viaje sostenible de la red
          </p>
          <dl className="mt-3 grid gap-1 text-sm text-forest">
            <div>
              <dt className="inline font-semibold">Recorrido: </dt>
              <dd className="inline">
                {resultado.origen} → {resultado.destino}
              </dd>
            </div>
            <div>
              <dt className="inline font-semibold">Fecha: </dt>
              <dd className="inline capitalize">{formatFecha(resultado.fecha)}</dd>
            </div>
            <div>
              <dt className="inline font-semibold">Tipo: </dt>
              <dd className="inline">
                {resultado.tipo === 'viaje' ? 'Viaje ofrecido' : 'Pedido de viaje'}
                {resultado.tipo === 'viaje' && resultado.concretado ? ' · concretado' : ''}
              </dd>
            </div>
          </dl>
          <VerifiedBadge perfil={resultado.perfil} className="mt-3" />
          <p className="mt-3 text-xs font-semibold text-forest">
            Vigente hasta el <span className="capitalize">{formatVigencia(resultado.expira_at)} hs</span>
          </p>
          <p className="mt-1 text-xs text-forest/80">
            Podés otorgar el beneficio de Comercio Aliado a esta persona.
          </p>
        </div>
      )}

      {resultado && !resultado.valida && (
        <p
          role="status"
          className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm font-semibold text-destructive"
        >
          <XCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {resultado.vencido
            ? 'Código vencido. Los pases son válidos por 72 hs desde su emisión.'
            : 'Código no válido. No corresponde a un viaje de la red.'}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className={btnOutline}>
          Cerrar
        </button>
        <button type="submit" disabled={cargando || codigo.length < 7} className={btnPrimary}>
          {cargando ? 'Validando…' : 'Validar código'}
        </button>
      </div>
    </form>
  )
}
