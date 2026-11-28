'use client'

import { useId, useMemo, useState } from 'react'
import { CheckCircle2, Lock } from 'lucide-react'
import { AirportSticker } from '@/components/airport-sticker'
import { Modal } from '@/components/modal'
import {
  AVISO_CONCRETADO,
  BAULES,
  CONSENTIMIENTO_PASAJERO,
  DECLARACION_CONDUCTOR,
  EQUIPAJES,
  FRANJAS,
  NODOS_OFICIALES,
  PERFIL_ETIQUETA,
  VINCULOS,
} from '@/lib/config'
import { crearPedido, crearViaje, type Perfil } from '@/lib/data'
import { hoyAR, normalizarPatente, patenteValida } from '@/lib/format'
import { btnOutline, btnPrimary, inputClass } from '@/lib/styles'

type PublishModalProps = {
  tipo: 'viaje' | 'pedido' | null
  onClose: () => void
}

export function PublishModal({ tipo, onClose }: PublishModalProps) {
  const esViaje = tipo !== 'pedido'
  return (
    <Modal
      open={tipo !== null}
      onClose={onClose}
      title={esViaje ? 'Publicar viaje' : 'Publicar pedido de viaje'}
      description={
        esViaje
          ? 'Ofrecé lugares libres en tu auto y compartí el combustible.'
          : 'Contale a los conductores de la región que estás buscando lugar.'
      }
    >
      {tipo && <PublishForm tipo={tipo} onClose={onClose} />}
    </Modal>
  )
}

function PublishForm({
  tipo,
  onClose,
}: {
  tipo: 'viaje' | 'pedido'
  onClose: () => void
}) {
  const uid = useId()
  const esViaje = tipo === 'viaje'
  const hoy = useMemo(() => hoyAR(), [])
  const [origen, setOrigen] = useState('')
  const [destino, setDestino] = useState('')
  const [perfil, setPerfil] = useState<Perfil | ''>('')
  const [declaracion, setDeclaracion] = useState(false)
  const [consentimiento, setConsentimiento] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [listo, setListo] = useState(false)

  const puedePublicar = esViaje ? declaracion : consentimiento

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const whatsapp = String(f.get('whatsapp') ?? '').replace(/\D/g, '')

    if (origen === destino) {
      setError('El origen y el destino deben ser distintos.')
      return
    }
    if (whatsapp.length < 8 || whatsapp.length > 15) {
      setError('Ingresá un WhatsApp válido, con código de área y sin 0 ni 15.')
      return
    }
    if (!perfil) {
      setError('Elegí tu perfil comunitario.')
      return
    }
    if (esViaje && !patenteValida(String(f.get('patente') ?? ''))) {
      setError('Ingresá una patente válida de 6 o 7 caracteres, por ejemplo AB 123 CD.')
      return
    }
    if (!puedePublicar) {
      setError(
        esViaje
          ? 'Tenés que aceptar la declaración del conductor.'
          : 'Tenés que aceptar el consentimiento del pasajero.',
      )
      return
    }

    setEnviando(true)
    setError(null)
    const comunes = {
      origen,
      destino,
      fecha: String(f.get('fecha')),
      perfil,
      localidad: perfil === 'vecino' ? String(f.get('localidad') ?? '').trim() : null,
      vinculo:
        perfil === 'turista'
          ? (String(f.get('vinculo')) as (typeof VINCULOS)[number])
          : null,
      nombre: String(f.get('nombre')).trim(),
      whatsapp,
      email: String(f.get('email')).trim(),
    }
    try {
      if (esViaje) {
        await crearViaje({
          ...comunes,
          hora: String(f.get('hora')),
          asientos: Number(f.get('asientos')),
          aporte: Math.max(0, Math.round(Number(f.get('aporte') || 0))),
          baul: String(f.get('baul')),
          vehiculo: String(f.get('vehiculo')).trim(),
          patente: normalizarPatente(String(f.get('patente'))),
          declaracion_conductor: true,
        })
      } else {
        await crearPedido({
          ...comunes,
          franja: String(f.get('franja')),
          equipaje: String(f.get('equipaje')),
          consentimiento_pasajero: true,
        })
      }
      setListo(true)
    } catch (err) {
      setError(
        err instanceof Error && err.message === 'sin-conexion'
          ? 'No hay conexión con el servidor todavía. Intentá de nuevo en unos minutos.'
          : err instanceof Error && err.message === 'sin-sesion'
            ? 'Tu sesión venció. Ingresá nuevamente para publicar.'
            : 'No pudimos guardar la publicación. Revisá los datos e intentá nuevamente.',
      )
    } finally {
      setEnviando(false)
    }
  }

  if (listo) {
    return (
      <div className="flex flex-col items-center py-6 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-olive/15 text-olive">
          <CheckCircle2 className="size-7" aria-hidden="true" />
        </span>
        <p className="mt-4 text-lg font-bold text-forest">
          {esViaje ? 'Tu viaje ya está publicado' : 'Tu pedido ya está publicado'}
        </p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Gracias por sumarte a la red. Tu contacto solo se habilita cuando aceptás coordinar.
        </p>
        {esViaje && (
          <p className="mt-4 max-w-sm rounded-lg bg-olive/10 px-3 py-2.5 text-sm text-forest">
            {AVISO_CONCRETADO}
          </p>
        )}
        <button type="button" onClick={onClose} className={`${btnPrimary} mt-6`}>
          Listo
        </button>
      </div>
    )
  }

  const labelClass = 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-forest'

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor={`${uid}-origen`} className={labelClass}>
          Origen
        </label>
        <select
          id={`${uid}-origen`}
          required
          value={origen}
          onChange={(e) => setOrigen(e.target.value)}
          className={inputClass}
        >
          <option value="" disabled>
            Elegí el origen
          </option>
          {NODOS_OFICIALES.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`${uid}-destino`} className={labelClass}>
          Destino
        </label>
        <select
          id={`${uid}-destino`}
          required
          value={destino}
          onChange={(e) => setDestino(e.target.value)}
          className={inputClass}
        >
          <option value="" disabled>
            Elegí el destino
          </option>
          {NODOS_OFICIALES.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>

      <div className="sm:col-span-2 empty:hidden">
        <AirportSticker origen={origen} destino={destino} />
      </div>

      <div>
        <label htmlFor={`${uid}-fecha`} className={labelClass}>
          Fecha
        </label>
        <input id={`${uid}-fecha`} name="fecha" type="date" required min={hoy} className={inputClass} />
      </div>

      {esViaje ? (
        <>
          <div>
            <label htmlFor={`${uid}-hora`} className={labelClass}>
              Hora
            </label>
            <input id={`${uid}-hora`} name="hora" type="time" required className={inputClass} />
          </div>
          <div>
            <label htmlFor={`${uid}-asientos`} className={labelClass}>
              Asientos disponibles
            </label>
            <input
              id={`${uid}-asientos`}
              name="asientos"
              type="number"
              inputMode="numeric"
              min={1}
              max={8}
              defaultValue={1}
              required
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor={`${uid}-aporte`} className={labelClass}>
              Aporte sugerido para combustible (ARS)
            </label>
            <input
              id={`${uid}-aporte`}
              name="aporte"
              type="number"
              inputMode="numeric"
              min={0}
              max={500000}
              step={100}
              placeholder="Ej: 8000"
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor={`${uid}-vehiculo`} className={labelClass}>
              Modelo y color del vehículo
            </label>
            <input
              id={`${uid}-vehiculo`}
              name="vehiculo"
              type="text"
              required
              minLength={3}
              maxLength={80}
              placeholder="Ej: Toyota Hilux gris"
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor={`${uid}-baul`} className={labelClass}>
              Lugar en el baúl para equipaje
            </label>
            <select id={`${uid}-baul`} name="baul" required defaultValue="" className={inputClass}>
              <option value="" disabled>
                Elegí una opción
              </option>
              {BAULES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </>
      ) : (
        <>
          <div>
            <label htmlFor={`${uid}-franja`} className={labelClass}>
              Franja horaria
            </label>
            <select id={`${uid}-franja`} name="franja" required defaultValue="" className={inputClass}>
              <option value="" disabled>
                Elegí una franja
              </option>
              {FRANJAS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor={`${uid}-equipaje`} className={labelClass}>
              Equipaje que llevo
            </label>
            <select id={`${uid}-equipaje`} name="equipaje" required defaultValue="" className={inputClass}>
              <option value="" disabled>
                Elegí una opción
              </option>
              {EQUIPAJES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </>
      )}

      <div className="sm:col-span-2">
        <label htmlFor={`${uid}-nombre`} className={labelClass}>
          Nombre y apellido
        </label>
        <input
          id={`${uid}-nombre`}
          name="nombre"
          type="text"
          required
          minLength={2}
          maxLength={80}
          autoComplete="name"
          className={inputClass}
        />
      </div>

      <fieldset className="grid gap-3 rounded-xl border border-line p-4 sm:col-span-2">
        <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-forest">
          Perfil comunitario
        </legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(
            [
              ['vecino', `Soy ${PERFIL_ETIQUETA.vecino}`, 'Resido en la región'],
              ['turista', `Soy ${PERFIL_ETIQUETA.turista}`, 'Visito la región'],
            ] as const
          ).map(([valor, titulo, ayuda]) => (
            <label
              key={valor}
              className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm transition-colors ${
                perfil === valor ? 'border-forest bg-forest/5' : 'border-line bg-white hover:bg-stone'
              }`}
            >
              <input
                type="radio"
                name="perfil"
                value={valor}
                required
                checked={perfil === valor}
                onChange={() => setPerfil(valor)}
                className="mt-0.5 size-4 shrink-0 accent-[#224B28]"
              />
              <span>
                <span className="block font-semibold text-forest">{titulo}</span>
                <span className="block text-xs text-muted-foreground">{ayuda}</span>
              </span>
            </label>
          ))}
        </div>

        {perfil === 'vecino' && (
          <div>
            <label htmlFor={`${uid}-localidad`} className={labelClass}>
              Localidad de residencia
            </label>
            <input
              id={`${uid}-localidad`}
              name="localidad"
              type="text"
              required
              minLength={2}
              maxLength={80}
              placeholder="Ej: El Bolsón"
              autoComplete="address-level2"
              className={inputClass}
            />
          </div>
        )}
        {perfil === 'turista' && (
          <div>
            <label htmlFor={`${uid}-vinculo`} className={labelClass}>
              Mi viaje está vinculado a
            </label>
            <select id={`${uid}-vinculo`} name="vinculo" required defaultValue="" className={inputClass}>
              <option value="" disabled>
                Elegí una opción
              </option>
              {VINCULOS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        )}
      </fieldset>

      {esViaje && (
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-stone p-4 text-sm leading-snug text-forest sm:col-span-2">
          <input
            type="checkbox"
            required
            checked={declaracion}
            onChange={(e) => setDeclaracion(e.target.checked)}
            className="mt-0.5 size-4 shrink-0 accent-[#224B28]"
          />
          <span>{DECLARACION_CONDUCTOR}</span>
        </label>
      )}
      {!esViaje && (
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-stone p-4 text-sm leading-snug text-forest sm:col-span-2">
          <input
            type="checkbox"
            required
            checked={consentimiento}
            onChange={(e) => setConsentimiento(e.target.checked)}
            className="mt-0.5 size-4 shrink-0 accent-[#224B28]"
          />
          <span>{CONSENTIMIENTO_PASAJERO}</span>
        </label>
      )}

      <fieldset className="grid gap-4 rounded-xl border border-line p-4 sm:col-span-2 sm:grid-cols-2">
        <legend className="flex items-center gap-1.5 px-1 text-xs font-semibold uppercase tracking-wide text-forest">
          <Lock className="size-3.5" aria-hidden="true" />
          Datos privados
        </legend>
        {esViaje && (
          <div className="sm:col-span-2">
            <label htmlFor={`${uid}-patente`} className={labelClass}>
              Patente del vehículo
            </label>
            <input
              id={`${uid}-patente`}
              name="patente"
              type="text"
              required
              maxLength={10}
              placeholder="Ej: AB 123 CD"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              className={`${inputClass} font-mono uppercase tracking-widest`}
            />
          </div>
        )}
        <div>
          <label htmlFor={`${uid}-whatsapp`} className={labelClass}>
            WhatsApp
          </label>
          <input
            id={`${uid}-whatsapp`}
            name="whatsapp"
            type="tel"
            required
            autoComplete="tel"
            placeholder="Ej: 2944 123456"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`${uid}-email`} className={labelClass}>
            Correo electrónico
          </label>
          <input
            id={`${uid}-email`}
            name="email"
            type="email"
            required
            maxLength={120}
            autoComplete="email"
            className={inputClass}
          />
        </div>
        <p className="rounded-lg bg-olive/10 px-3 py-2.5 text-xs leading-relaxed text-forest sm:col-span-2">
          {esViaje
            ? 'Tu patente, WhatsApp y correo permanecen ocultos en la publicación pública. El pasajero los recibe solo cuando acepta el acuerdo; la patente además te identifica al avisar que el viaje se concretó.'
            : 'Tu WhatsApp y correo permanecen ocultos. Solo se habilitan para el conductor que acepte el acuerdo y te ofrezca lugar.'}
        </p>
      </fieldset>

      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive sm:col-span-2">
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 sm:col-span-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className={btnOutline}>
          Cancelar
        </button>
        <button type="submit" disabled={enviando || !puedePublicar} className={btnPrimary}>
          {enviando ? 'Publicando…' : esViaje ? 'Publicar viaje' : 'Publicar pedido'}
        </button>
      </div>
    </form>
  )
}
