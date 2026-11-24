import { STICKER_AEROPUERTO, tieneAeropuerto } from '@/lib/config'

export function AirportSticker({
  origen,
  destino,
  className = '',
}: {
  origen?: string
  destino?: string
  className?: string
}) {
  if (!tieneAeropuerto(origen, destino)) return null
  return (
    <p
      className={`inline-flex w-fit max-w-full items-center rounded-full border border-olive/40 bg-olive/15 px-3 py-1 text-xs font-semibold text-moss-dark ${className}`}
    >
      {STICKER_AEROPUERTO}
    </p>
  )
}
