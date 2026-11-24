import { Sprout } from 'lucide-react'

export function CircularBanner() {
  return (
    <section
      aria-labelledby="economia-circular"
      className="mx-auto mt-10 max-w-6xl px-4 sm:px-6"
    >
      <div className="flex flex-col items-start gap-4 rounded-2xl border border-olive/30 bg-olive/10 p-6 sm:flex-row sm:items-center sm:gap-6 sm:p-8">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-olive text-white">
          <Sprout className="size-7" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="economia-circular"
            className="text-balance text-xl font-extrabold leading-snug text-forest sm:text-2xl"
          >
            Con Reforestar Patagonia, cada viaje compartido se transforma en un árbol nativo
          </h2>
          <p className="mt-2 text-pretty text-sm leading-relaxed text-forest/80 sm:text-base">
            ¡Por cada viaje compartido concretado en la red, desde Reforestar Patagonia
            plantamos un árbol nativo! #viajecompartido=unarbol
          </p>
        </div>
      </div>
    </section>
  )
}
