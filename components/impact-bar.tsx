import { calcularImpacto, type Impacto } from '@/lib/data'
import { formatNumber } from '@/lib/format'

export function ImpactBar({ impacto }: { impacto: Impacto }) {
  const { arboles, co2 } = calcularImpacto(impacto)

  const metricas = [
    { valor: `+${formatNumber(arboles)}`, etiqueta: 'árboles nativos plantados' },
    { valor: formatNumber(impacto.pinos_removidos), etiqueta: 'pinos exóticos removidos' },
    { valor: formatNumber(impacto.viajes_concretados), etiqueta: 'viajes compartidos' },
    { valor: `+${formatNumber(co2)}`, etiqueta: 'kg de CO2 capturados' },
  ]

  return (
    <section aria-label="Impacto en tiempo real" className="bg-forest text-white">
      <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-4 px-4 py-4 sm:px-6 md:grid-cols-4">
        {metricas.map((m) => (
          <div key={m.etiqueta} className="flex flex-col-reverse">
            <dt className="text-xs text-white/80 sm:text-sm">{m.etiqueta}</dt>
            <dd className="text-xl font-extrabold tabular-nums text-moss-light sm:text-2xl">
              {m.valor}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
