'use client'

import { useId, useState } from 'react'
import { Check, Clock, Copy, Sprout, SquareDashed, Wind } from 'lucide-react'
import { Modal } from '@/components/modal'
import { BANK_ALIAS, MP_DONATE_URL, MP_MONTHLY_SUBSCRIPTION_URL } from '@/lib/config'
import { formatARS, formatNumber } from '@/lib/format'
import { btnMoss, btnPrimary, inputClass } from '@/lib/styles'

const CANTIDADES = [1, 5, 10, 50]
const MAX_CANTIDAD = 1000

type DonateModalProps = {
  open: boolean
  onClose: () => void
  precioArbol: number
}

export function DonateModal({ open, onClose, precioArbol }: DonateModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Donar árboles nativos"
      description="Elegí cuántos árboles querés plantar y mirá su impacto estimado."
      maxWidth="max-w-xl"
    >
      <DonateContent precioArbol={precioArbol} />
    </Modal>
  )
}

function DonateContent({ precioArbol }: { precioArbol: number }) {
  const inputId = useId()
  const [cantidad, setCantidad] = useState(1)
  const [otra, setOtra] = useState('')
  const [copiado, setCopiado] = useState(false)

  const total = cantidad * precioArbol

  const elegir = (n: number) => {
    setCantidad(n)
    setOtra('')
  }

  const cambiarOtra = (valor: string) => {
    const limpio = valor.replace(/\D/g, '').slice(0, 4)
    setOtra(limpio)
    const n = Number(limpio)
    if (n >= 1) setCantidad(Math.min(n, MAX_CANTIDAD))
  }

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(BANK_ALIAS)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      setCopiado(false)
    }
  }

  const impactos = [
    { icono: Sprout, valor: formatNumber(cantidad), etiqueta: 'Árboles nativos plantados' },
    { icono: Wind, valor: formatNumber(cantidad * 22), etiqueta: 'Kg de CO2 capturados' },
    { icono: SquareDashed, valor: formatNumber(cantidad * 4), etiqueta: 'm² de bosque restaurado' },
    { icono: Clock, valor: formatNumber(cantidad * 0.5), etiqueta: 'Horas de trabajo local' },
  ]

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-forest">
          Cantidad de árboles
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {CANTIDADES.map((n) => {
            const activo = cantidad === n && otra === ''
            return (
              <button
                key={n}
                type="button"
                onClick={() => elegir(n)}
                aria-pressed={activo}
                className={`h-11 min-w-14 rounded-lg border px-4 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss ${
                  activo
                    ? 'border-forest bg-forest text-white'
                    : 'border-border bg-white text-forest hover:bg-secondary'
                }`}
              >
                {n}
              </button>
            )
          })}
          <label htmlFor={inputId} className="sr-only">
            Otra cantidad
          </label>
          <input
            id={inputId}
            type="text"
            inputMode="numeric"
            placeholder="Otra cantidad"
            value={otra}
            onChange={(e) => cambiarOtra(e.target.value)}
            className={`${inputClass} w-36`}
          />
        </div>
      </div>

      <div>
        <ul className="grid grid-cols-2 gap-2.5">
          {impactos.map(({ icono: Icono, valor, etiqueta }) => (
            <li key={etiqueta} className="flex items-center gap-3 rounded-xl border border-line bg-stone p-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-olive">
                <Icono className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="text-lg font-extrabold tabular-nums text-forest">{valor}</p>
                <p className="text-xs text-muted-foreground">{etiqueta}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted-foreground">Valores estimados a 10 años de crecimiento.</p>
      </div>

      <p className="text-sm leading-relaxed text-forest" aria-live="polite">
        <strong>Aporte estimado: {formatARS(total)}</strong> ({formatARS(precioArbol)} por árbol ·
        incluye plantín, jornada de reforestación, cuidado y geolocalización).
      </p>

      <div className="flex flex-col gap-2.5">
        <a
          href={MP_DONATE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-olive px-3 text-xs font-semibold text-white transition-colors hover:bg-olive-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss focus-visible:ring-offset-2 sm:text-sm"
        >
          Donar árboles ahora (Mercado Pago)
        </a>
        <a
          href={MP_MONTHLY_SUBSCRIPTION_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`${btnPrimary} h-12 w-full text-base`}
        >
          Hacerme socio mensual
        </a>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-line bg-stone p-4">
        <p className="min-w-0 text-sm">
          Transferencia ({formatARS(total)}) · Alias:{' '}
          <strong className="text-forest">{BANK_ALIAS}</strong>
        </p>
        <button
          type="button"
          onClick={copiar}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-forest/30 bg-white px-3 text-sm font-semibold text-forest transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss"
        >
          {copiado ? (
            <Check className="size-4" aria-hidden="true" />
          ) : (
            <Copy className="size-4" aria-hidden="true" />
          )}
          {copiado ? 'Copiado' : 'Copiar'}
        </button>
      </div>
    </div>
  )
}
