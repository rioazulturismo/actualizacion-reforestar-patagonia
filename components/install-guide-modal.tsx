import { EllipsisVertical, PlusSquare, Share } from 'lucide-react'
import { Modal } from '@/components/modal'

type InstallGuideProps = {
  open: boolean
  onClose: () => void
  isIOS: boolean
}

export function InstallGuideModal({ open, onClose, isIOS }: InstallGuideProps) {
  const pasos = isIOS
    ? [
        {
          icono: Share,
          titulo: 'Tocá Compartir',
          texto: 'En Safari, usá el botón Compartir de la barra inferior.',
        },
        {
          icono: PlusSquare,
          titulo: 'Elegí "Agregar a inicio"',
          texto: 'Deslizá las opciones hasta encontrar "Agregar a pantalla de inicio".',
        },
        {
          icono: PlusSquare,
          titulo: 'Confirmá con "Agregar"',
          texto: 'La app aparece en tu pantalla de inicio como "Viajes Sostenibles".',
        },
      ]
    : [
        {
          icono: EllipsisVertical,
          titulo: 'Abrí el menú del navegador',
          texto: 'Tocá los tres puntos o el ícono de instalación en la barra de direcciones.',
        },
        {
          icono: PlusSquare,
          titulo: 'Elegí "Instalar app" o "Agregar a inicio"',
          texto: 'El nombre cambia según el navegador.',
        },
      ]

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Instalar la app"
      description={
        isIOS
          ? 'En iPhone y iPad se instala desde Safari en tres pasos.'
          : 'Agregá Viajes Sostenibles a tu pantalla de inicio.'
      }
    >
      <ol className="flex flex-col gap-3">
        {pasos.map(({ icono: Icono, titulo, texto }, i) => (
          <li key={titulo} className="flex gap-3 rounded-xl border border-line bg-stone p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-forest text-white">
              <Icono className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-forest">
                {i + 1}. {titulo}
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">{texto}</p>
            </div>
          </li>
        ))}
      </ol>
    </Modal>
  )
}
