'use client'

import { useId, useState } from 'react'
import Image from 'next/image'
import { ArrowLeftRight, Search } from 'lucide-react'
import { NODOS_OFICIALES } from '@/lib/config'
import { btnPrimary, inputClass } from '@/lib/styles'

export type Filtros = { origen: string; destino: string }

export function HeroSearch({ onSearch }: { onSearch: (f: Filtros, submitted?: boolean) => void }) {
  const [origen, setOrigen] = useState('')
  const [destino, setDestino] = useState('')
  const origenId = useId()
  const destinoId = useId()

  const cambiarOrigen = (value: string) => {
    setOrigen(value)
    onSearch({ origen: value, destino })
  }

  const cambiarDestino = (value: string) => {
    setDestino(value)
    onSearch({ origen, destino: value })
  }

  const invertir = () => {
    setOrigen(destino)
    setDestino(origen)
    onSearch({ origen: destino, destino: origen })
  }

  const limpiar = () => {
    setOrigen('')
    setDestino('')
    onSearch({ origen: '', destino: '' })
  }

  return (
    <section className="relative">
      <div className="relative overflow-hidden bg-forest">
        <Image
          src="/hero-patagonia.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-forest/60 via-forest/50 to-forest/90" />
        <div className="relative mx-auto max-w-6xl px-4 pb-24 pt-14 sm:px-6 sm:pb-28 sm:pt-20">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-moss-light sm:text-sm">
            Bariloche · Comarca Andina · Esquel · Trevelin
          </p>
          <h1 className="mt-4 max-w-3xl text-balance text-4xl font-extrabold leading-[1.05] text-white sm:text-5xl lg:text-6xl">
            Viajes Compartidos Sostenibles
          </h1>
          <p className="mt-5 max-w-2xl text-pretty text-base leading-relaxed text-white/90 sm:text-lg">
            Movilidad comunitaria y voluntaria para compartir recorridos, ayudar a
            reducir emisiones y sumar un árbol nativo por cada viaje compartido.
          </p>
        </div>
      </div>

      <div className="relative z-10 mx-auto -mt-14 max-w-5xl px-4 sm:px-6">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            onSearch({ origen, destino }, true)
          }}
          aria-label="Buscar viajes"
          className="grid gap-3 rounded-2xl border border-line bg-white p-4 shadow-xl shadow-forest/10 sm:p-5 md:grid-cols-[1fr_auto_1fr_auto] md:items-end"
        >
          <div>
            <label htmlFor={origenId} className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-forest">
              Desde
            </label>
            <select
              id={origenId}
              value={origen}
              onChange={(e) => cambiarOrigen(e.target.value)}
              className={inputClass}
            >
              <option value="">Cualquier origen</option>
              {NODOS_OFICIALES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={invertir}
            aria-label="Invertir ruta"
            className="mx-auto flex size-11 items-center justify-center rounded-full border border-line text-forest transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss md:mx-0"
          >
            <ArrowLeftRight className="size-4 rotate-90 md:rotate-0" aria-hidden="true" />
          </button>

          <div>
            <label htmlFor={destinoId} className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-forest">
              Hasta
            </label>
            <select
              id={destinoId}
              value={destino}
              onChange={(e) => cambiarDestino(e.target.value)}
              className={inputClass}
            >
              <option value="">Cualquier destino</option>
              {NODOS_OFICIALES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button type="submit" className={`${btnPrimary} flex-1 md:px-8`}>
              <Search className="size-4" aria-hidden="true" />
              Buscar
            </button>
            {(origen || destino) && (
              <button
                type="button"
                onClick={limpiar}
                className="inline-flex h-11 items-center justify-center rounded-lg border border-forest/30 bg-white px-3 text-sm font-semibold text-forest transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss"
              >
                Limpiar
              </button>
            )}
          </div>
        </form>
      </div>
    </section>
  )
}
