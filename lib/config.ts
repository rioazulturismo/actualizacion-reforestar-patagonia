export const ONG_NAME = 'Reforestar Patagonia'
export const APP_TITLE = 'Viajes Compartidos Sostenibles'
export const ONG_WEBSITE = 'https://reforestarpatagonia.org'
export const ONG_INSTAGRAM = 'https://instagram.com/reforestarpatagonia'
export const ONG_WHATSAPP = '5491161492785'
export const MP_DONATE_URL = 'https://link.mercadopago.com.ar/reforestarpatagonia'
export const MP_MONTHLY_SUBSCRIPTION_URL =
  'https://www.mercadopago.com.ar/subscriptions/checkout?preapproval_plan_id=950fa68d56d548fd8fb57e2fe0cf3eed'
export const BANK_ALIAS = 'reforestarpatagonia'
export const DEFAULT_TREE_PRICE = 5900

export const ALLY_WHATSAPP_URL = `https://wa.me/${ONG_WHATSAPP}?text=Hola%20Reforestar%20Patagonia,%20quiero%20sumar%20mi%20comercio%20como%20aliado%20en%20Viajes%20Compartidos%20Sostenibles`

export const NODOS_OFICIALES = [
  'Bariloche Centro · Puerto San Carlos',
  'Aeropuerto de Bariloche',
  'Bariloche Sur · Rotonda R40/258',
  'Wharton · ANPRALE, El Bolsón',
  'El Bolsón Centro · Plaza Pagano',
  'Cruce R40 y R45 · Lago Puelo',
  'Lago Puelo Centro · Centro',
  'Intendencia Parque Nacional Lago Puelo',
  'YPF · El Hoyo',
  'SUM Puerto Patriada · El Hoyo',
  'Epuyén · PetroChubut',
  'Plaza Central V. Calderón · Cholila',
  'Terminal Esquel · Terminal de ómnibus',
  'Aeropuerto de Esquel',
  'Plaza Central Fontana · Trevelin',
] as const

export const NODOS_AEROPUERTO: readonly string[] = [
  'Aeropuerto de Bariloche',
  'Aeropuerto de Esquel',
  'Aeropuerto Bariloche · BRC',
  'Aeropuerto de Esquel (EQS) · EQS',
]

export const STICKER_AEROPUERTO =
  '✈️ Conexión Aeropuerto · Vengo en viaje / Traslado aéreo'

export function tieneAeropuerto(origen?: string, destino?: string): boolean {
  return (
    (!!origen && NODOS_AEROPUERTO.includes(origen)) ||
    (!!destino && NODOS_AEROPUERTO.includes(destino))
  )
}

export const FRANJAS = ['Mañana', 'Mediodía', 'Tarde', 'Noche', 'Flexible'] as const
export const EQUIPAJES = [
  'Solo mochila en mano',
  '1 bolso / valija',
  '2 bolsos / equipaje grande',
] as const
export const BAULES = [
  'Sin lugar en baúl (solo mochila en mano)',
  'Lugar para 1 bolso / valija',
  'Lugar para 2 bolsos / valijas',
  'Lugar para 3 o más bolsos',
] as const
export const VINCULOS = ['Traslado aéreo BRC / EQS', 'Estadía en comercio aliado'] as const

export const DONAR_URL = 'https://viajescompartidos.reforestarpatagonia.org/?donar=1'

export const DECLARACION_CONDUCTOR =
  'Declaro ser mayor de 18 años, tener DNI, licencia de conducir vigente, seguro y VTV/RTO al día, me comprometo a avisar al finalizar el viaje para sumar el árbol, y acepto que el aporte es solo para dividir combustible.'

export const CONSENTIMIENTO_PASAJERO =
  'Declaro ser mayor de 18 años y acepto voluntariamente compartir este viaje como una acción comunitaria sin fines de lucro, sabiendo que recibiré los datos del conductor (nombre, WhatsApp, modelo, color y patente del vehículo) antes de subir.'

export const AVISO_CONCRETADO =
  "Al terminar el recorrido, tocá 'Avisar viaje concretado' arriba en el tablero e ingresá tu patente para sumar +1 árbol nativo y obtener tu pase de beneficios."

export const PERFIL_ETIQUETA = {
  vecino: 'Vecino de la región',
  turista: 'Turista / Visitante',
} as const

export const ARBOLES_BASE = 950
export const PINOS_BASE = 4755
export const KG_CO2_POR_ARBOL = 22
export const KG_CO2_POR_VIAJE = 25
