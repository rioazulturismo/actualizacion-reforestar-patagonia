import { Clock, MessageCircle, Route } from 'lucide-react'
import { QrCode } from '@/components/qr-code'
import { DONAR_URL } from '@/lib/config'
import { formatVigencia } from '@/lib/format'
import { btnMoss } from '@/lib/styles'

type PaseViajeProps = {
  codigo: string
  expiraAt: string
  ruta?: string
  compartir?: boolean
}

export function mensajePase(codigo: string): string {
  return `¡Gracias por compartir este viaje sostenible con Reforestar Patagonia! 🌱 Sumamos +1 árbol nativo. Con este código (${codigo}), válido por 72 hs, accedés a los beneficios de todos nuestros Comercios Aliados de la región. También podés sumarte donando un árbol nativo directamente acá: ${DONAR_URL}`
}

export function PaseViaje({ codigo, expiraAt, ruta, compartir = false }: PaseViajeProps) {
  return (
    <section
      aria-label="Pase de Viaje Sostenible"
      className="overflow-hidden rounded-2xl border border-forest/25 bg-stone"
    >
      <header className="bg-forest px-4 py-2.5 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-white">
          Pase de Viaje Sostenible · 72 hs
        </p>
      </header>
      <div className="flex flex-col items-center gap-3 px-4 py-5 text-center">
        <QrCode
          value={codigo}
          label={`Código QR del pase ${codigo}`}
          className="size-44 rounded-lg border border-line bg-white"
        />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-forest">Código único</p>
          <p className="font-mono text-3xl font-extrabold tracking-widest text-forest">{codigo}</p>
        </div>
        {ruta && (
          <p className="flex items-start gap-1.5 text-sm text-forest">
            <Route className="mt-0.5 size-4 shrink-0 text-olive" aria-hidden="true" />
            <span>{ruta}</span>
          </p>
        )}
        <p className="flex items-center gap-1.5 rounded-full bg-olive/15 px-3 py-1 text-xs font-semibold text-moss-dark">
          <Clock className="size-3.5" aria-hidden="true" />
          Válido hasta el <span className="capitalize">{formatVigencia(expiraAt)} hs</span>
        </p>
        <p className="max-w-xs text-xs text-muted-foreground">
          Mostrá este QR o el código en los Comercios Aliados, o compartilo por captura.
        </p>
        {compartir && (
          <a
            href={`https://wa.me/?text=${encodeURIComponent(mensajePase(codigo))}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btnMoss} h-auto min-h-12 w-full whitespace-normal py-2.5 text-center`}
          >
            <MessageCircle className="size-4 shrink-0" aria-hidden="true" />
            Enviar pase y beneficios por WhatsApp
          </a>
        )}
      </div>
    </section>
  )
}
