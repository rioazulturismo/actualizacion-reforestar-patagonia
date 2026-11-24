import { Compass, Sprout, Wind } from 'lucide-react'
import { calcularImpacto, type Impacto, type Viaje } from '@/lib/data'
import { formatNumber } from '@/lib/format'

const tarjetas = [
  {
    icono: Wind,
    titulo: 'Menos emisiones',
    texto:
      'Aprovechar los lugares libres del auto reduce la huella de carbono y transforma un traslado cotidiano en un viaje sostenible.',
  },
  {
    icono: Compass,
    titulo: 'Turismo sostenible',
    texto:
      'Optimizar los vehículos que ya circulan permite que quienes nos visitan y quienes viven acá lleguen a más destinos, hospedajes, gastronomía y experiencias cuidando el entorno.',
  },
  {
    icono: Sprout,
    titulo: 'Regeneración activa',
    texto:
      'Con Reforestar Patagonia, cada viaje compartido se transforma en un árbol nativo para restaurar nuestros bosques.',
  },
]

export function ImpactSection({
  impacto,
  viajes,
}: {
  impacto: Impacto
  viajes: Viaje[]
}) {
  const { arboles, co2 } = calcularImpacto(impacto)
  const mes = new Date().toLocaleDateString('en-CA').slice(0, 7)
  const viajesDelMes = viajes.filter(
    (v) => v.concretado && v.fecha.startsWith(mes),
  ).length

  const cifras = [
    { valor: `+${formatNumber(arboles)}`, etiqueta: 'Árboles nativos en total' },
    { valor: `+${formatNumber(co2)} kg`, etiqueta: 'CO2 capturado y evitado' },
    { valor: formatNumber(viajesDelMes), etiqueta: 'Viajes compartidos este mes' },
  ]

  return (
    <section
      id="impacto"
      aria-labelledby="impacto-titulo"
      className="border-y border-line bg-white"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-moss-dark sm:text-sm">
            Impacto general y del mes
          </p>
          <h2
            id="impacto-titulo"
            className="mt-3 text-balance text-3xl font-extrabold text-forest sm:text-4xl"
          >
            Transitar la Patagonia sin dejar huella
          </h2>
          <p className="mt-4 text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            Miles de autos circulan todos los días con lugares libres. Compartir un
            viaje permite ahorrar, optimizar recorridos y contribuir a plantar
            árboles nativos en la Patagonia.
          </p>
          <blockquote className="mt-6 font-serif text-2xl italic text-forest sm:text-3xl">
            &ldquo;Tus pasos regeneran el bosque&rdquo;
          </blockquote>
        </div>

        <dl className="mx-auto mt-10 grid max-w-4xl gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
          {cifras.map((c) => (
            <div key={c.etiqueta} className="flex flex-col-reverse bg-stone p-5 text-center">
              <dt className="mt-1 text-sm text-muted-foreground">{c.etiqueta}</dt>
              <dd className="text-3xl font-extrabold tabular-nums text-forest">{c.valor}</dd>
            </div>
          ))}
        </dl>

        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {tarjetas.map(({ icono: Icono, titulo, texto }) => (
            <li key={titulo} className="rounded-2xl border border-line bg-stone p-6">
              <span className="flex size-12 items-center justify-center rounded-full bg-white text-moss-dark shadow-sm">
                <Icono className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-forest">{titulo}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{texto}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
