'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Globe, AtSign } from 'lucide-react'
import { TermsModal } from '@/components/terms-modal'
import { ONG_INSTAGRAM, ONG_WEBSITE } from '@/lib/config'

export function SiteFooter() {
  const [condiciones, setCondiciones] = useState(false)
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 pb-24 pt-10 text-center sm:px-6 md:flex-row md:justify-between md:pb-10 md:text-left">
        <div className="flex flex-col items-center gap-3 md:flex-row md:gap-4">
          <Image
            src="/Logos Reforestar Patagonia  (2).jpg"
            alt="Logo de Reforestar Patagonia · Viajes Compartidos Sostenibles"
            width={72}
            height={72}
            unoptimized
            className="size-16 rounded-2xl object-contain"
          />
          <div>
            <p className="text-lg font-extrabold text-forest">Reforestar Patagonia</p>
            <p className="text-sm text-muted-foreground">
              Viajes Compartidos Sostenibles · Movilidad comunitaria sin fines de lucro
            </p>
            <button
              type="button"
              onClick={() => setCondiciones(true)}
              className="mt-1 text-xs text-muted-foreground underline underline-offset-2 hover:text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss"
            >
              Condiciones de uso comunitario
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm font-medium text-forest">
          <a
            href={ONG_WEBSITE}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:underline"
          >
            <Globe className="size-4" aria-hidden="true" />
            reforestarpatagonia.org
          </a>
          <a
            href={ONG_INSTAGRAM}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:underline"
          >
            <AtSign className="size-4" aria-hidden="true" />
            @reforestarpatagonia
          </a>
        </div>
      </div>
      <TermsModal open={condiciones} onClose={() => setCondiciones(false)} />
    </footer>
  )
}
