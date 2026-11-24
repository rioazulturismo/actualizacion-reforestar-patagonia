'use client'

import { useMemo, useState } from 'react'
import { Car, Download, Plus, Sprout } from 'lucide-react'
import { TripCard } from '@/components/trip-card'
import type { Filtros } from '@/components/hero-search'
import { usePedidos, useViajes } from '@/lib/data'
import { hoyAR, sumarDias } from '@/lib/format'
import { btnMoss, btnOutline, btnPrimary } from '@/lib/styles'

type Tab = 'viajes' | 'pedidos'

type TripsBoardProps = {
  filtros: Filtros
  showInstall: boolean
  onPublishViaje: () => void
  onPublishPedido: () => void
  onDonate: () => void
  onInstall: () => void
  onConcretado: () => void
}

export function TripsBoard({
  filtros,
  showInstall,
  onPublishViaje,
  onPublishPedido,
  onDonate,
  onInstall,
  onConcretado,
}: TripsBoardProps) {
  const [tab, setTab] = useState<Tab>('viajes')
  const viajes = useViajes()
  const pedidos = usePedidos()

  const fechaMinima = useMemo(() => sumarDias(hoyAR(), -7), [])

  const coincide = (origen: string, destino: string) =>
    (!filtros.origen || origen === filtros.origen) &&
    (!filtros.destino || destino === filtros.destino)

  const viajesVisibles = (viajes.data ?? []).filter(
    (v) => !v.concretado && v.fecha >= fechaMinima && coincide(v.origen, v.destino),
  )
  const pedidosVisibles = (pedidos.data ?? []).filter(
    (p) => p.fecha >= fechaMinima && coincide(p.origen, p.destino),
  )

  const activo = tab === 'viajes' ? viajes : pedidos
  const lista = tab === 'viajes' ? viajesVisibles : pedidosVisibles

  return (
    <section
      id="viajes"
      aria-labelledby="tablero-titulo"
      className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6"
    >
      <h2 id="tablero-titulo" className="sr-only">
        Tablero de viajes
      </h2>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Tipo de publicación"
              className="inline-flex rounded-xl border border-line bg-white p-1"
            >
              {(
                [
                  ['viajes', 'Viajes ofrecidos'],
                  ['pedidos', 'Pedidos de viaje'],
                ] as const
              ).map(([id, etiqueta]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`tab-${id}`}
                  aria-selected={tab === id}
                  aria-controls="panel-viajes"
                  onClick={() => setTab(id)}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss sm:px-4 ${
                    tab === id
                      ? 'bg-forest text-white'
                      : 'text-muted-foreground hover:text-forest'
                  }`}
                >
                  {etiqueta}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={tab === 'viajes' ? onPublishViaje : onPublishPedido}
              className={`${btnOutline} h-10`}
            >
              <Plus className="size-4" aria-hidden="true" />
              {tab === 'viajes' ? 'Publicar viaje' : 'Publicar pedido'}
            </button>
          </div>

          <div
            id="panel-viajes"
            role="tabpanel"
            aria-labelledby={`tab-${tab}`}
            className="mt-6 flex flex-col gap-4"
          >
            {activo.isLoading ? (
              <>
                {[0, 1].map((i) => (
                  <div key={i} className="h-44 animate-pulse rounded-2xl border border-line bg-white" />
                ))}
              </>
            ) : lista.length === 0 ? (
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-olive/50 bg-white px-6 py-14 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-olive/15 text-olive">
                  <Car className="size-6" aria-hidden="true" />
                </span>
                <p className="mt-4 text-base font-bold text-forest">
                  {tab === 'viajes'
                    ? 'Todavía no hay viajes en esta ruta'
                    : 'Todavía no hay pedidos en esta ruta'}
                </p>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  {tab === 'viajes'
                    ? 'Publicá un pedido y los conductores de la región podrán ofrecerte lugar.'
                    : 'Publicá un viaje y las personas de la región podrán pedirte lugar.'}
                </p>
                <button
                  type="button"
                  onClick={tab === 'viajes' ? onPublishPedido : onPublishViaje}
                  className={`${btnPrimary} mt-5`}
                >
                  {tab === 'viajes' ? 'Publicar pedido de viaje' : 'Publicar viaje'}
                </button>
              </div>
            ) : tab === 'viajes' ? (
              viajesVisibles.map((v) => <TripCard key={v.id} tipo="viaje" item={v} />)
            ) : (
              pedidosVisibles.map((p) => <TripCard key={p.id} tipo="pedido" item={p} />)
            )}
          </div>
        </div>

        <aside aria-label="Sobre la red" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
            <h3 className="text-xl font-extrabold leading-tight text-forest">
              Compartir la ruta, cuidar la Patagonia
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Una red comunitaria, voluntaria y sin fines de lucro donde vecinos y
              viajeros comparten recorridos para ayudarse y cuidar el bosque nativo. Ya
              sea para ir a un turno médico, hacer un trámite, visitar a un ser querido,
              llegar a un hospedaje, salir a comer algo rico o disfrutar de una
              excursión, compartir el auto y dividir el combustible hace que cada
              traslado sea más humano, flexible y sostenible.
            </p>

            <div className="mt-5 border-t border-line pt-5">
              <p className="text-sm leading-relaxed text-forest">
                ¿Te gustó la idea y querés darle aún más vida al bosque? No es
                obligatorio para viajar, pero si querés sumar más árboles, podés hacer
                tu aporte voluntario:
              </p>
              <button type="button" onClick={onDonate} className={`${btnMoss} mt-3 w-full`}>
                Donar un árbol
              </button>
            </div>

            {showInstall && (
              <div className="mt-5 border-t border-line pt-5">
                <button
                  type="button"
                  onClick={onInstall}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-line bg-white px-3 text-sm font-medium text-forest transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss"
                >
                  <Download className="size-4" aria-hidden="true" />
                  Bajar como aplicación para tu pantalla
                </button>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  Guardá esta web directamente en tu pantalla de inicio: es práctica,
                  rápida y no ocupa espacio en tu celular.
                </p>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed border-[#8C9E1E]/50 bg-white p-6 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-[#8C9E1E]/15 text-[#8C9E1E]">
              <Sprout className="size-6" aria-hidden="true" />
            </span>
            <p className="mt-4 text-sm leading-relaxed text-forest">
              ¿Ya hiciste el viaje? Avisanos con tu patente para sumar un árbol nativo y
              obtener tu Pase de Viaje Sostenible (QR válido por 72 hs) para los Comercios
              Aliados.
            </p>
            <button
              type="button"
              onClick={onConcretado}
              className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#8C9E1E] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#7a8a19] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C9E1E] focus-visible:ring-offset-2"
            >
              ✓ Avisar viaje concretado
            </button>
          </div>
        </aside>
      </div>
    </section>
  )
}
