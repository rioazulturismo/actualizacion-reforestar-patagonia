import { Globe, Leaf, MessageCircle, Sprout, TreeDeciduous, Trees } from 'lucide-react'
import { Modal } from '@/components/modal'
import { ALLY_WHATSAPP_URL, ONG_WEBSITE } from '@/lib/config'
import { btnMoss, btnOutline } from '@/lib/styles'

const categorias = [
  {
    icono: Trees,
    nombre: 'Lenga · 250 árboles',
    rol: 'Aliado Fundador',
    texto: 'Tu comercio acompaña la regeneración del bosque nativo y ofrece beneficios a quienes comparten viaje.',
  },
  {
    icono: TreeDeciduous,
    nombre: 'Arrayán · 100 árboles',
    rol: 'Aliado Principal',
    texto: 'Tu comercio acompaña la movilidad sostenible y ofrece beneficios a los viajeros.',
  },
  {
    icono: Leaf,
    nombre: 'Araucaria · 50 árboles',
    rol: 'Aliado Colaborador',
    texto: 'Tu comercio participa de la red y ofrece beneficios a quienes comparten viaje.',
  },
  {
    icono: Sprout,
    nombre: 'Brote · 15 árboles',
    rol: 'Comercio Adherido',
    texto: 'Tu comercio se suma a la red de movilidad sostenible y cuidado del bosque.',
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
