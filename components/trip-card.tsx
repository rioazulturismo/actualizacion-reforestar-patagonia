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
import { VerifiedBadge } from '@/components/verified-badge'
import {
  actualizarAsientosViaje,
  obtenerContacto,
  obtenerVehiculoPrivado,
  useReputacion,
  type ContactoHabilitado,
  type Pedido,
  type Viaje,
} from '@/lib/data'
import { formatARS, formatFecha, formatHora, formatPatente, linkWhatsApp } from '@/lib/format'
import { btnMoss, btnOutline, btnPrimary } from '@/lib/styles'

type TripCardProps = (
  | { tipo: 'viaje'; item: Viaje }
  | { tipo: 'pedido'; item: Pedido }
) & { canCoordinate: boolean; requesterName: string; onAuthRequired: () => void }

export function TripCard(props: TripCardProps) {
  const { tipo, item, canCoordinate, requesterName, onAuthRequired } = props
  const [coordinar, setCoordinar] = useState(false)

  const esViaje = tipo === 'viaje'
  const completo = tipo === 'viaje' && (props.item.asientos <= 0 || props.item.estado === 'completo')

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
        <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${completo ? 'border-amber-300 bg-amber-100 text-amber-900' : 'border-transparent bg-olive/15 text-moss-dark'}`}>
          {completo ? 'Viaje completo' : esViaje ? 'Ofrece' : 'Busca'}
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
                {completo ? 0 : props.item.asientos}{' '}
                {completo || props.item.asientos !== 1 ? 'asientos disponibles' : 'asiento disponible'}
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

      <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-line pt-4">
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <span
            aria-hidden="true"
            className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-forest text-sm font-bold text-white"
          >
            {item.nombre.trim().charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-semibold">{item.nombre}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {esViaje ? 'Conductor/a' : 'Pasajero/a'}
            </p>
            <ReputationSummary userId={item.user_id} />
          </div>
        </div>

        <button
          type="button"
          onClick={abrirCoordinacion}
          disabled={completo}
          className={`${btnMoss} h-10 ${completo ? 'cursor-not-allowed opacity-55' : ''}`}
        >
          <MessageCircle className="size-4" aria-hidden="true" />
          {completo ? 'Sin asientos' : esViaje ? 'Coordinar viaje' : 'Ofrecer lugar'}
        </button>
      </div>

      <Modal
        open={coordinar}
        onClose={() => setCoordinar(false)}
        title={esViaje ? 'Coordinar viaje / Solicitar lugar' : 'Ofrecer lugar'}
        description={`${item.origen} → ${item.destino} · ${detalle}`}
        maxWidth="max-w-md"
      >
        {coordinar && (
          <AcuerdoContacto
            tipo={tipo}
            item={item}
            requesterName={requesterName}
            onClose={() => setCoordinar(false)}
          />
        )}
      </Modal>
    </article>
  )
}

function ReputationSummary({ userId }: { userId: string | null }) {
  const { data } = useReputacion(userId)
  const reputation = data ?? { positivas: 0, negativas: 0, viajes_conductor: 0, viajes_pasajero: 0, opiniones: [] }
  return (
    <div className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1" aria-label="Reputación de la persona">
        <span aria-label="Opiniones positivas">👍 {reputation.positivas}</span>
        <span aria-label="Opiniones negativas">👎 {reputation.negativas}</span>
        <span aria-label="Viajes como conductor">🚗 {reputation.viajes_conductor}</span>
        <span aria-label="Viajes como pasajero">🎒 {reputation.viajes_pasajero}</span>
        <details className="text-forest">
          <summary className="w-fit cursor-pointer font-semibold underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss">
            Ver opiniones ({reputation.opiniones.length})
          </summary>
          {reputation.opiniones.length > 0 ? (
            <ul className="mt-2 flex flex-col gap-2">
              {reputation.opiniones.map((opinion, index) => (
                <li key={`${opinion.created_at ?? 'opinion'}-${index}`} className="rounded-lg bg-stone px-3 py-2">
                  <p className="font-medium">{opinion.calificacion < 0 ? '👎' : '👍'} {opinion.comentario}</p>
                  <p className="mt-0.5 text-muted-foreground">{opinion.autor}{opinion.rol ? ` · ${opinion.rol}` : ''}{opinion.created_at ? ` · ${new Date(opinion.created_at).toLocaleDateString('es-AR')}` : ''}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-muted-foreground">Todavía no hay opiniones.</p>
          )}
        </details>
      </div>
    </div>
  )
}

function AcuerdoContacto({
  tipo,
  item,
  requesterName,
  onClose,
}: {
  tipo: 'viaje' | 'pedido'
  item: Viaje | Pedido
  requesterName: string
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
        if (typeof habilitado.asientos_restantes === 'number' && Number.isFinite(habilitado.asientos_restantes)) {
          await actualizarAsientosViaje(item.id, habilitado.asientos_restantes)
        }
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

  const mensaje = `Hola ${item.nombre}, soy ${requesterName}. Vi tu publicación de ${item.origen} a ${item.destino} en Viajes Compartidos Sostenibles de Reforestar Patagonia y me gustaría coordinar.`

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
