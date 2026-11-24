'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { AllyModal } from '@/components/ally-modal'
import { AlliesSection } from '@/components/allies-section'
import { CircularBanner } from '@/components/circular-banner'
import { ConcretadoModal } from '@/components/concretado-modal'
import { DonateModal } from '@/components/donate-modal'
import { HeroSearch, type Filtros } from '@/components/hero-search'
import { ImpactBar } from '@/components/impact-bar'
import { ImpactSection } from '@/components/impact-section'
import { InstallGuideModal } from '@/components/install-guide-modal'
import { PublishModal } from '@/components/publish-modal'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { TripsBoard } from '@/components/trips-board'
import { useImpacto, useViajes } from '@/lib/data'
import { usePwaInstall } from '@/lib/use-pwa-install'

type ModalActivo = 'viaje' | 'pedido' | 'donar' | 'aliado' | 'instalar' | 'concretado' | null

export function AppShell() {
  const [modal, setModal] = useState<ModalActivo>(null)
  const [filtros, setFiltros] = useState<Filtros>({ origen: '', destino: '' })
  const impacto = useImpacto()
  const { data: viajes } = useViajes()
  const pwa = usePwaInstall()

  const cerrar = () => setModal(null)

  const instalar = async () => {
    if (pwa.canPrompt) {
      await pwa.promptInstall()
      return
    }
    setModal('instalar')
  }

  const buscar = (f: Filtros) => {
    setFiltros(f)
    document.getElementById('viajes')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="overflow-x-hidden">
      <SiteHeader onDonate={() => setModal('donar')} />
      <ImpactBar impacto={impacto} />
      <main>
        <HeroSearch onSearch={buscar} />
        <CircularBanner />
        <TripsBoard
          filtros={filtros}
          showInstall={!pwa.installed}
          onPublishViaje={() => setModal('viaje')}
          onPublishPedido={() => setModal('pedido')}
          onDonate={() => setModal('donar')}
          onInstall={instalar}
          onConcretado={() => setModal('concretado')}
        />
        <ImpactSection impacto={impacto} viajes={viajes ?? []} />
        <AlliesSection onJoin={() => setModal('aliado')} />
      </main>
      <SiteFooter />

      <button
        type="button"
        onClick={() => setModal('viaje')}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#224B28] px-5 py-3.5 font-medium text-white shadow-lg transition-colors hover:bg-[#1a3a1f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive focus-visible:ring-offset-2"
      >
        <Plus className="size-5" aria-hidden="true" />
        Publicar viaje
      </button>

      <PublishModal
        tipo={modal === 'viaje' || modal === 'pedido' ? modal : null}
        onClose={cerrar}
      />
      <DonateModal
        open={modal === 'donar'}
        onClose={cerrar}
        precioArbol={impacto.precio_arbol}
      />
      <ConcretadoModal open={modal === 'concretado'} onClose={cerrar} />
      <AllyModal open={modal === 'aliado'} onClose={cerrar} />
      <InstallGuideModal open={modal === 'instalar'} onClose={cerrar} isIOS={pwa.isIOS} />
    </div>
  )
}
