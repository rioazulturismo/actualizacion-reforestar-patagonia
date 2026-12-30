'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import type { User } from '@supabase/supabase-js'
import useSWR from 'swr'
import { AccountModal } from '@/components/account-modal'
import { AuthModal } from '@/components/auth-modal'
import { Plus } from 'lucide-react'
import { AllyModal } from '@/components/ally-modal'
import { AlliesSection } from '@/components/allies-section'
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
import { obtenerNombrePerfil, useImpacto } from '@/lib/data'
import { getSupabase } from '@/lib/supabase/client'
import { usePwaInstall } from '@/lib/use-pwa-install'
import { DEFAULT_TREE_PRICE } from '@/lib/config'

type ModalActivo = 'viaje' | 'pedido' | 'donar' | 'aliado' | 'instalar' | 'concretado' | 'cuenta' | null
const PUBLICAR_PENDIENTE_KEY = 'reforestar-publicar-pendiente'

const MOTIVOS_VISITA = ['Turismo', 'Trabajo', 'Personal', 'Otro']

function tieneFotoPerfil(user: User | null) {
  if (!user) return false
  const metadata = user.user_metadata ?? {}
  return (
    (typeof metadata.avatar_url === 'string' && metadata.avatar_url.trim().length > 0) ||
    (typeof metadata.picture === 'string' && metadata.picture.trim().length > 0)
  )
}

function perfilCompleto(user: User | null) {
  if (!user) return false
  const metadata = user.user_metadata ?? {}
  const datosBase = ['first_name', 'last_name', 'dni', 'phone'].every(
    (key) => typeof metadata[key] === 'string' && metadata[key].trim().length > 0,
  )
  if (!datosBase || !user.email || !tieneFotoPerfil(user)) return false
  if (metadata.community_profile === 'vecino') return Boolean(metadata.locality?.trim())
  return metadata.community_profile === 'visitante' && MOTIVOS_VISITA.includes(metadata.visit_reason)
}

export function AppShell() {
  const [modal, setModal] = useState<ModalActivo>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [authUser, setAuthUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [publishAfterAuth, setPublishAfterAuth] = useState<'viaje' | 'pedido' | null>(null)
  const [filtros, setFiltros] = useState<Filtros>({ origen: '', destino: '' })
  const impacto = useImpacto()
  const pwa = usePwaInstall()
  const { data: profileName } = useSWR(
    authUser ? `perfil-header-${authUser.id}` : null,
    () => obtenerNombrePerfil(authUser!.id),
  )
  const metadata = authUser?.user_metadata ?? {}
  const nombreMetadata = [metadata.first_name, metadata.last_name]
    .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
    .map((value) => value.trim())
    .join(' ')
    || [metadata.display_name, metadata.full_name, metadata.name]
      .find((value): value is string => typeof value === 'string' && value.trim().length > 0)
      ?.trim()
  const requesterName = profileName?.trim() || nombreMetadata || 'Integrante de la comunidad'

  useEffect(() => {
    const supabase = getSupabase()
    if (!supabase) {
      setAuthReady(true)
      return
    }

    let activo = true
    void supabase.auth.getSession().then(({ data }) => {
      if (!activo) return
      setAuthUser(data.session?.user ?? null)
      setAuthReady(true)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthUser(session?.user ?? null)
      setAuthReady(true)
    })
    return () => {
      activo = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    const url = new URL(window.location.href)
    if (url.searchParams.get('donar') === '1') setModal('donar')
  }, [])

  useEffect(() => {
    if (!authReady || !authUser) return
    const pendiente = window.sessionStorage.getItem(PUBLICAR_PENDIENTE_KEY)
    if (!perfilCompleto(authUser)) {
      if (pendiente === 'viaje' || pendiente === 'pedido') {
        setPublishAfterAuth(pendiente)
        setAuthOpen(true)
      }
      return
    }
    if (pendiente === 'viaje' || pendiente === 'pedido') {
      window.sessionStorage.removeItem(PUBLICAR_PENDIENTE_KEY)
      setPublishAfterAuth(null)
      setAuthOpen(false)
      setModal(pendiente)
    }
  }, [authReady, authUser])

  const abrirPublicacion = (tipo: 'viaje' | 'pedido') => {
    if (perfilCompleto(authUser)) {
      setModal(tipo)
      return
    }
    setPublishAfterAuth(tipo)
    window.sessionStorage.setItem(PUBLICAR_PENDIENTE_KEY, tipo)
    setAuthOpen(true)
  }

  const autenticar = (user: User) => {
    setAuthUser(user)
    if (!perfilCompleto(user)) {
      setAuthOpen(true)
      return
    }
    setAuthOpen(false)
    const pendiente = publishAfterAuth ?? window.sessionStorage.getItem(PUBLICAR_PENDIENTE_KEY)
    if (pendiente === 'viaje' || pendiente === 'pedido') {
      window.sessionStorage.removeItem(PUBLICAR_PENDIENTE_KEY)
      setPublishAfterAuth(null)
      setModal(pendiente)
    }
  }

  const solicitarAutenticacion = () => {
    setPublishAfterAuth(null)
    setAuthOpen(true)
  }

  const cerrarAuth = () => {
    setAuthOpen(false)
    setPublishAfterAuth(null)
    window.sessionStorage.removeItem(PUBLICAR_PENDIENTE_KEY)
  }

  const cerrar = () => setModal(null)

  const cerrarDonacion = () => {
    setModal(null)
    const url = new URL(window.location.href)
    if (url.searchParams.has('donar')) {
      url.searchParams.delete('donar')
      window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`)
    }
  }

  const abrirConcretado = () => {
    if (!perfilCompleto(authUser)) {
      solicitarAutenticacion()
      return
    }
    setModal('concretado')
  }

  const instalar = async () => {
    if (pwa.canPrompt) {
      await pwa.promptInstall()
      return
    }
    setModal('instalar')
  }

  const buscar = (f: Filtros, submitted = false) => {
    setFiltros(f)
    if (submitted) document.getElementById('viajes')?.scrollIntoView({ behavior: 'smooth' })
  }

  const cerrarSesion = () => {
    const supabase = getSupabase()
    void supabase?.auth.signOut()
  }

  return (
    <div className="overflow-x-hidden">
      <SiteHeader
        onDonate={() => setModal('donar')}
        userName={authUser ? profileName || String(authUser.user_metadata?.display_name ?? authUser.user_metadata?.full_name ?? authUser.email ?? 'Cuenta') : null}
        onAuth={() => {
          setPublishAfterAuth(null)
          window.sessionStorage.removeItem(PUBLICAR_PENDIENTE_KEY)
          setAuthOpen(true)
        }}
        onAccount={() => {
          if (!perfilCompleto(authUser)) {
            solicitarAutenticacion()
            return
          }
          setModal('cuenta')
        }}
        onSignOut={cerrarSesion}
      />
      <ImpactBar impacto={impacto} />
      <main>
        <HeroSearch onSearch={buscar} />
        <TripsBoard
          filtros={filtros}
          showInstall={!pwa.installed}
          canCoordinate={perfilCompleto(authUser)}
          requesterName={requesterName}
          onPublishViaje={() => abrirPublicacion('viaje')}
          onPublishPedido={() => abrirPublicacion('pedido')}
          onDonate={() => setModal('donar')}
          onInstall={instalar}
          onConcretado={abrirConcretado}
          onAuthRequired={solicitarAutenticacion}
        />
        <ImpactSection />
        <section aria-label="Beneficios y aliados destacados" className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-14">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Tarjeta Comarca Una */}
            <div className="flex flex-col items-center justify-between rounded-2xl border border-line bg-white p-6 text-center shadow-sm">
              <div className="flex flex-col items-center">
                <div className="flex h-16 items-center justify-center">
                  <Image
                    src="/logo comarca una.png"
                    alt="Logo de Comarca Una"
                    width={180}
                    height={64}
                    unoptimized
                    className="h-14 w-auto object-contain"
                  />
                </div>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-forest">
                  ¿Buscás información para disfrutar tu estadía al máximo? Descubrí actividades, circuitos, gastronomía y datos útiles de la Patagonia junto a Comarca Una.
                </p>
              </div>
              <a
                href="https://comarcauna.com.ar/acerca/"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-[#234321] px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1a3319] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2"
              >
                Explorar Comarca Una
              </a>
            </div>

            {/* Tarjeta SurPass Patagonia */}
            <div className="flex flex-col items-center justify-between rounded-2xl border border-line bg-white p-6 text-center shadow-sm">
              <div className="flex flex-col items-center">
                <div className="flex h-20 items-center justify-center">
                  <Image
                    src="/surpass-patagonia-logo.jpeg"
                    alt="SurPass Patagonia"
                    width={220}
                    height={80}
                    unoptimized
                    className="h-20 w-auto rounded-lg object-cover"
                  />
                </div>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-forest">
                  <strong>SUR PASS PATAGONIA</strong>
                  <br />
                  Un pase. Descuentos en todo el Corredor de los Andes. Mostrás el QR y pagás menos en +100 experiencias, de El Bolsón a Esquel. Con el código <strong>árbol nativo</strong>: 10% OFF.
                </p>
              </div>
              <a
                href="https://surpasspatagonia.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-[#234321] px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1a3319] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2"
              >
                Conocé los beneficios
              </a>
            </div>
          </div>
        </section>
        <AlliesSection onJoin={() => setModal('aliado')} />
      </main>
      <SiteFooter />

      <button
        type="button"
        onClick={() => abrirPublicacion('viaje')}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#224B28] px-5 py-3.5 font-medium text-white shadow-lg transition-colors hover:bg-[#1a3a1f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive focus-visible:ring-offset-2"
      >
        <Plus className="size-5" aria-hidden="true" />
        Publicar viaje
      </button>

      <AuthModal
        key={authUser?.id ?? 'anonymous'}
        open={authOpen}
        onClose={cerrarAuth}
        onAuthenticated={autenticar}
        profileUser={authUser}
      />
      <AccountModal
        open={modal === 'cuenta'}
        onClose={cerrar}
        user={authUser}
        onUserUpdated={setAuthUser}
        onSignOut={cerrarSesion}
      />
      <PublishModal
        tipo={modal === 'viaje' || modal === 'pedido' ? modal : null}
        onClose={cerrar}
        user={authUser}
      />
      <DonateModal
        open={modal === 'donar'}
        onClose={cerrarDonacion}
        precioArbol={DEFAULT_TREE_PRICE}
      />
      <ConcretadoModal
        open={modal === 'concretado'}
        onClose={cerrar}
        onDonate={() => setModal('donar')}
        onViewAllies={() => window.setTimeout(() => document.getElementById('aliados')?.scrollIntoView({ behavior: 'smooth' }), 80)}
        user={authUser}
      />
      <AllyModal open={modal === 'aliado'} onClose={cerrar} />
      <InstallGuideModal open={modal === 'instalar'} onClose={cerrar} isIOS={pwa.isIOS} />
    </div>
  )
}
