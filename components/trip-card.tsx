'use client'

import { useId, useState } from 'react'
import {
  ArrowRight,
  Briefcase,
  CalendarDays,
  Car,
  Clock,
  Coins,
  MessageCircle,
  Users,
} from 'lucide-react'
import { AirportSticker } from '@/components/airport-sticker'
import { Modal } from '@/components/modal'
import { PaseViaje } from '@/components/pase-viaje'
import { VerifiedBadge } from '@/components/verified-badge'
import { obtenerContacto, obtenerVehiculoPrivado, type ContactoHabilitado, type Pedido, type Viaje } from '@/lib/data'
import { formatARS, formatFecha, formatHora, formatPatente, linkWhatsApp } from '@/lib/format'
import { btnMoss, btnOutline, btnPrimary } from '@/lib/styles'

type TripCardProps = (
  | { tipo: 'viaje'; item: Viaje }
  | { tipo: 'pedido'; item: Pedido }
) & { canCoordinate: boolean; onAuthRequired: () => void }

export function TripCard(props: TripCardProps) {
  const { tipo, item, canCoordinate, onAuthRequired } = props
  const [coordinar, setCoordinar] = useState(false)

  const esViaje = tipo === 'viaje'

  const abrirCoordinacion = () => {
    if (!canCoordinate) {
      onAuthRequired()
      return
    }
    setCoordinar(true)
  }

  const detalle =
    tipo === 'viaje'
      ? `${formatFecha(props.item.fecha)}, ${formatHora(props.item.hora)}`
      : `${formatFecha(props.item.fecha)}, franja ${props.item.franja.toLowerCase()}`

  return (
    <article className="min-w-0 rounded-2xl border border-line bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <h3 className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-base font-bold text-forest sm:text-lg">
          <span>{item.origen}</span>
          <ArrowRight className="size-4 shrink-0 text-olive" aria-label="a" />
          <span>{item.destino}</span>
        </h3>
        <span className="shrink-0 rounded-full bg-olive/15 px-2.5 py-1 text-xs font-semibold text-moss-dark">
          {esViaje ? 'Ofrece' : 'Busca'}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <VerifiedBadge perfil={item.perfil} />
        {item.perfil === 'vecino' && item.localidad && (
          <span className="text-xs text-muted-foreground">Vive en {item.localidad}</span>
        )}
        {item.perfil === 'turista' && item.vinculo && (
          <span className="text-xs text-muted-foreground">{item.vinculo}</span>
        )}
      </div>

      <AirportSticker origen={item.origen} destino={item.destino} className="mt-3" />

      <dl className="mt-4 grid gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2">
        <div className="flex items-center gap-2">
          <CalendarDays className="size-4 shrink-0 text-olive" aria-hidden="true" />
          <dt className="sr-only">Fecha</dt>
          <dd className="capitalize">{formatFecha(item.fecha)}</dd>
        </div>
        {tipo === 'viaje' ? (
          <>
            <div className="flex items-center gap-2">
              <Clock className="size-4 shrink-0 text-olive" aria-hidden="true" />
              <dt className="sr-only">Hora</dt>
              <dd>{formatHora(props.item.hora)}</dd>
            </div>
            <div className="flex items-center gap-2">
              <Users className="size-4 shrink-0 text-olive" aria-hidden="true" />
              <dt className="sr-only">Asientos disponibles</dt>
              <dd>
                {props.item.asientos}{' '}
                {props.item.asientos === 1 ? 'asiento disponible' : 'asientos disponibles'}
              </dd>
            </div>
            <div className="flex items-center gap-2">
              <Coins className="size-4 shrink-0 text-olive" aria-hidden="true" />
              <dt className="sr-only">Aporte sugerido para combustible</dt>
              <dd>
                {props.item.aporte > 0
                  ? `Aporte para combustible: ${formatARS(props.item.aporte)}`
                  : 'Aporte a coordinar'}
              </dd>
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <Briefcase className="size-4 shrink-0 text-olive" aria-hidden="true" />
              <dt className="sr-only">Lugar en el baúl para equipaje</dt>
              <dd>{props.item.baul}</dd>
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <Car className="size-4 shrink-0 text-olive" aria-hidden="true" />
              <dt className="sr-only">Vehículo</dt>
              <dd>{props.item.vehiculo}</dd>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <Clock className="size-4 shrink-0 text-olive" aria-hidden="true" />
              <dt className="sr-only">Franja horaria</dt>
              <dd>{props.item.franja}</dd>
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <Briefcase className="size-4 shrink-0 text-olive" aria-hidden="true" />
              <dt className="sr-only">Equipaje</dt>
              <dd>{props.item.equipaje}</dd>
            </div>
          </>
        )}
      </dl>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-9 items-center justify-center rounded-full bg-forest text-sm font-bold text-white"
          >
            {item.nombre.trim().charAt(0).toUpperCase()}
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold">{item.nombre}</p>
            <p className="text-xs text-muted-foreground">
              {esViaje ? 'Conductor/a' : 'Pasajero/a'}
            </p>
          </div>
        </div>

        <button type="button" onClick={abrirCoordinacion} className={`${btnMoss} h-10`}>
          <MessageCircle className="size-4" aria-hidden="true" />
          {esViaje ? 'Coordinar viaje' : 'Ofrecer lugar'}
        </button>
      </div>

      <Modal
        open={coordinar}
        onClose={() => setCoordinar(false)}
        title={esViaje ? 'Coordinar viaje / Solicitar lugar' : 'Ofrecer lugar'}
        description={`${item.origen} → ${item.destino} · ${detalle}`}
      >
        {coordinar && (
          <AcuerdoContacto
            tipo={tipo}
            item={item}
            detalle={detalle}
            onClose={() => setCoordinar(false)}
          />
        )}
      </Modal>
    </article>
  )
}

function AcuerdoContacto({
  tipo,
  item,
  detalle,
  onClose,
}: {
  tipo: 'viaje' | 'pedido'
  item: Viaje | Pedido
  detalle: string
  onClose: () => void
}) {
  const id = useId()
  const [acepta, setAcepta] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(false)
  const [contacto, setContacto] = useState<ContactoHabilitado | null>(null)

  const esViaje = tipo === 'viaje'

  const habilitar = async () => {
    setCargando(true)
    setError(false)
    try {
      const habilitado = await obtenerContacto(tipo, item.id, acepta)
      if (tipo === 'viaje') {
        const vehiculo = await obtenerVehiculoPrivado(item.id)
        setContacto({ ...habilitado, vehiculo })
      } else {
        setContacto(habilitado)
      }
    } catch {
      setError(true)
    } finally {
      setCargando(false)
    }
  }

  const mensaje = esViaje
    ? `Hola ${item.nombre}, vi tu viaje de ${item.origen} a ${item.destino} (${detalle}) en Viajes Compartidos Sostenibles de Reforestar Patagonia. Me gustaría coordinar.`
    : `Hola ${item.nombre}, vi tu pedido de viaje de ${item.origen} a ${item.destino} (${detalle}) en Viajes Compartidos Sostenibles de Reforestar Patagonia. Puedo ofrecerte lugar.`

  if (contacto) {
    return (
      <div className="flex flex-col gap-4">
        <p className="rounded-lg bg-olive/10 px-3 py-2.5 text-sm text-forest">
          Contacto habilitado. Coordiná el punto de encuentro, el horario y el aporte para combustible
          directamente con {item.nombre}.
        </p>
        {contacto.patente && (
          <p className="rounded-xl border border-line bg-stone px-4 py-3 text-sm text-forest">
            Vehículo de {item.nombre}:{' '}
            {contacto.vehiculo && <span className="font-semibold">{contacto.vehiculo} · </span>}
            patente{' '}
            <span className="font-mono text-base font-bold tracking-widest">
              {formatPatente(contacto.patente)}
            </span>
            . Verificá que coincida al encontrarse.
          </p>
        )}
        <PaseViaje codigo={contacto.codigo} expiraAt={contacto.expira_at} />
        <a
          href={linkWhatsApp(contacto.whatsapp, mensaje)}
          target="_blank"
          rel="noopener noreferrer"
          className={`${btnMoss} h-12 text-base`}
        >
          <MessageCircle className="size-4" aria-hidden="true" />
          Abrir WhatsApp
        </a>
        <button type="button" onClick={onClose} className={btnOutline}>
          Cerrar
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm leading-relaxed text-muted-foreground">
        Para proteger la privacidad de {item.nombre}, su WhatsApp se habilita solo después de
        aceptar este acuerdo de coordinación.
      </p>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-stone p-4">
        <input
          id={id}
          type="checkbox"
          checked={acepta}
          onChange={(e) => setAcepta(e.target.checked)}
          className="mt-0.5 size-5 shrink-0 accent-[#224B28]"
        />
        <span className="text-sm leading-relaxed text-forest">
          Entiendo que Reforestar Patagonia es una organización sin fines de lucro que solo facilita
          el encuentro entre personas voluntarias. Viajo y coordino bajo mi propia responsabilidad, y
          el aporte es únicamente para dividir combustible.
        </span>
      </label>
      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          No pudimos habilitar el contacto. Intentá nuevamente en unos minutos.
        </p>
      )}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className={btnOutline}>
          Cancelar
        </button>
        <button type="button" disabled={!acepta || cargando} onClick={habilitar} className={btnPrimary}>
          {cargando ? 'Habilitando…' : 'Aceptar y habilitar contacto'}
        </button>
      </div>
    </div>
  )
}
