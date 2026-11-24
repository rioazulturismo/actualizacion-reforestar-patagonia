const ZONA = 'America/Argentina/Buenos_Aires'

export function formatNumber(n: number): string {
  const [entero, decimal] = String(n).split('.')
  const conMiles = entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return decimal ? `${conMiles},${decimal}` : conMiles
}

export function formatARS(n: number): string {
  return `$${formatNumber(n)}`
}

export function hoyAR(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: ZONA })
}

export function sumarDias(fecha: string, dias: number): string {
  const d = new Date(`${fecha}T12:00:00`)
  d.setDate(d.getDate() + dias)
  return d.toLocaleDateString('en-CA')
}

export function formatFecha(fecha: string): string {
  const d = new Date(`${fecha}T12:00:00`)
  const texto = d.toLocaleDateString('es-AR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
  return texto.replace('.', '')
}

export function formatHora(hora: string): string {
  return `${hora.slice(0, 5)} hs`
}

export function linkWhatsApp(telefono: string, mensaje: string): string {
  let digitos = telefono.replace(/\D/g, '').replace(/^0+/, '')
  if (!digitos.startsWith('54')) digitos = `54${digitos}`
  if (!digitos.startsWith('549')) digitos = `549${digitos.slice(2)}`
  digitos = digitos.replace(/^549(15)/, '549')
  return `https://wa.me/${digitos}?text=${encodeURIComponent(mensaje)}`
}
