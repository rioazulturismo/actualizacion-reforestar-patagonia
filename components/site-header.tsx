import Image from 'next/image'
import { Globe } from 'lucide-react'
import { ONG_INSTAGRAM, ONG_WEBSITE } from '@/lib/config'
import { btnMoss } from '@/lib/styles'

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  )
}

const iconLink =
  'flex size-10 items-center justify-center rounded-lg text-forest transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss'

export function SiteHeader({
  onDonate,
  userName,
  onAuth,
  onSignOut,
}: {
  onDonate: () => void
  userName: string | null
  onAuth: () => void
  onSignOut: () => void
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <a href="/" aria-label="Reforestar Patagonia · Viajes Compartidos Sostenibles" className="shrink-0">
          <Image
            src="/Logos Reforestar Patagonia  (2).jpg"
            alt="Logo de Reforestar Patagonia · Viajes Compartidos Sostenibles"
            width={56}
            height={56}
            unoptimized
            priority
            className="size-10 rounded-xl object-contain sm:size-14"
          />
        </a>

        <nav aria-label="Principal" className="flex items-center gap-1 sm:gap-2">
          <a
            href={ONG_WEBSITE}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Sitio web de Reforestar Patagonia"
            className={`${iconLink} hidden min-[420px]:flex`}
          >
            <Globe className="size-5" aria-hidden="true" />
          </a>
          <a
            href={ONG_INSTAGRAM}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram de Reforestar Patagonia"
            className={`${iconLink} hidden min-[420px]:flex`}
          >
            <InstagramIcon className="size-5" />
          </a>
          {userName ? (
            <>
              <span className="hidden max-w-36 truncate text-sm font-semibold text-forest sm:inline" title={userName}>
                {userName}
              </span>
              <button type="button" onClick={onSignOut} aria-label={`Cerrar sesión de ${userName}`} className="inline-flex h-10 max-w-28 items-center gap-1 whitespace-nowrap rounded-lg px-2 text-sm font-semibold text-forest hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss sm:px-3">
                <span className="max-w-14 truncate sm:hidden" title={userName}>{userName}</span>
                <span className="sm:hidden">Salir</span>
                <span className="hidden sm:inline">Cerrar sesión</span>
              </button>
            </>
          ) : (
            <button type="button" onClick={onAuth} className="h-10 whitespace-nowrap rounded-lg border border-forest/30 bg-white px-3 text-sm font-semibold text-forest transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss sm:px-4">
              Ingresar
            </button>
          )}
          <button type="button" onClick={onDonate} className={`${btnMoss} h-10 whitespace-nowrap px-3 sm:px-4`}>
            Donar un árbol
          </button>
        </nav>
      </div>
    </header>
  )
}
