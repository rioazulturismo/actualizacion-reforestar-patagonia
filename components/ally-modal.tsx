import { Globe, Leaf, MessageCircle, Sprout, TreeDeciduous, Trees } from 'lucide-react'
import { Modal } from '@/components/modal'
import { ALLY_WHATSAPP_URL, ONG_WEBSITE } from '@/lib/config'
import { btnMoss, btnOutline } from '@/lib/styles'

const categorias = [
  {
    icono: Sprout,
    nombre: 'Brote',
    rol: 'Aliado Inicial',
    texto: 'Adhesión simple: tu comercio aparece como aliado de la movilidad sostenible.',
  },
  {
    icono: Leaf,
    nombre: 'Maitén',
    rol: 'Aliado Colaborador',
    texto: 'Tu logo y rubro en tarjeta compacta, con visibilidad entre quienes comparten viaje.',
  },
  {
    icono: TreeDeciduous,
    nombre: 'Ñire',
    rol: 'Aliado Destacado',
    texto: 'Tarjeta mediana con logo, nombre y un beneficio concreto para viajeros en destino.',
  },
  {
    icono: Trees,
    nombre: 'Ciprés',
    rol: 'Aliado Principal',
    texto: 'Tarjeta destacada con logo horizontal, beneficio exclusivo y localidad.',
  },
]

export function AllyModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Sumar mi comercio como aliado"
      description="Cuatro categorías inspiradas en el bosque nativo. Elegí la que mejor se adapte a tu comercio."
      maxWidth="max-w-xl"
    >
      <ul className="flex flex-col gap-3">
        {categorias.map(({ icono: Icono, nombre, rol, texto }) => (
          <li key={nombre} className="flex gap-3 rounded-xl border border-line bg-stone p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-forest text-moss-light">
              <Icono className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-forest">
                {nombre} <span className="font-semibold text-moss-dark">· {rol}</span>
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">{texto}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <a href={ALLY_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={`${btnMoss} flex-1`}>
          <MessageCircle className="size-4" aria-hidden="true" />
          Contactar por WhatsApp
        </a>
        <a href={ONG_WEBSITE} target="_blank" rel="noopener noreferrer" className={`${btnOutline} flex-1`}>
          <Globe className="size-4" aria-hidden="true" />
          Ir al sitio web
        </a>
      </div>
    </Modal>
  )
}
