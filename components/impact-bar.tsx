import type { Impacto } from '@/lib/data'
import { formatNumber } from '@/lib/format'

export function ImpactBar({ impacto }: { impacto: Impacto }) {
  const viajes = Math.max(0, impacto.viajes_concretados)
  const metricas = [
    { valor: formatNumber(viajes), etiqueta: 'viajes compartidos' },
    { valor: `+${formatNumber(viajes)}`, etiqueta: 'árboles nativos plantados' },
    { valor: formatNumber(viajes * 22), etiqueta: 'kg de CO2 capturados' },
  ]

  return (
    <section aria-label="Impacto en tiempo real" className="bg-forest text-white">
      <dl className="mx-auto grid max-w-6xl grid-cols-3 gap-x-3 gap-y-3 px-4 py-4 sm:gap-x-4 sm:px-6">
        {metricas.map((m) => (
          <div key={m.etiqueta} className="flex flex-col-reverse">
            <dt className="text-[10px] leading-tight text-white/80 sm:text-sm">{m.etiqueta}</dt>
            <dd className="text-xl font-extrabold tabular-nums text-moss-light sm:text-2xl">
              {m.valor}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
