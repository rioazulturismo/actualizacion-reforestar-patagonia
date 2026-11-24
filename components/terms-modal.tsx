import { Modal } from '@/components/modal'
import { btnPrimary } from '@/lib/styles'

const CONDUCTOR = [
  'Ser mayor de 18 años y tener DNI.',
  'Contar con licencia de conducir vigente, seguro y VTV/RTO al día.',
  'El aporte es solo para dividir combustible: no es un servicio de transporte ni se persigue lucro.',
  'Cargar datos reales: nombre y apellido, modelo y color del auto, y patente.',
  'Tu WhatsApp, correo y patente permanecen ocultos y solo se habilitan cuando un pasajero acepta coordinar.',
  'Avisar al finalizar el viaje con tu patente para sumar el árbol nativo y emitir el pase de beneficios.',
]

const PASAJERO = [
  'Ser mayor de 18 años.',
  'Aceptar voluntariamente compartir el viaje como una acción comunitaria sin fines de lucro.',
  'Recibir los datos del conductor (nombre, WhatsApp, modelo, color y patente) antes de subir, y verificarlos al encontrarse.',
  'Coordinar punto de encuentro, horario y aporte para combustible directamente con el conductor.',
  'Tu WhatsApp y correo permanecen ocultos y solo se habilitan para el conductor que acepte el acuerdo.',
  'Viajar bajo tu propia responsabilidad.',
]

function Lista({ titulo, items }: { titulo: string; items: string[] }) {
  return (
    <section className="rounded-xl border border-line bg-stone p-4">
      <h3 className="text-sm font-bold uppercase tracking-wide text-forest">{titulo}</h3>
      <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed text-forest marker:text-olive">
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </section>
  )
}

export function TermsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Condiciones de uso comunitario"
      description="Reforestar Patagonia es una organización sin fines de lucro que solo facilita el encuentro entre personas voluntarias."
    >
      <div className="flex flex-col gap-4">
        <Lista titulo="Condiciones y responsabilidades del Conductor" items={CONDUCTOR} />
        <Lista titulo="Condiciones y responsabilidades del Pasajero" items={PASAJERO} />
        <button type="button" onClick={onClose} className={`${btnPrimary} self-end`}>
          Entendido
        </button>
      </div>
    </Modal>
  )
}
