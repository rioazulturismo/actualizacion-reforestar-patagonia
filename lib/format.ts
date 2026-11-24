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

export function formatVigencia(iso: string): string {
  return new Date(iso).toLocaleString('es-AR', {
    timeZone: ZONA,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

export function normalizarPatente(valor: string): string {
  return valor.replace(/[^A-Za-z0-9]/g, '').toUpperCase()
}

export function patenteValida(valor: string): boolean {
  return /^[A-Z0-9]{6,7}$/.test(normalizarPatente(valor))
}

export function formatPatente(valor: string): string {
  const p = normalizarPatente(valor)
  if (/^[A-Z]{2}\d{3}[A-Z]{2}$/.test(p)) return `${p.slice(0, 2)} ${p.slice(2, 5)} ${p.slice(5)}`
  if (/^[A-Z]{3}\d{3}$/.test(p)) return `${p.slice(0, 3)} ${p.slice(3)}`
  return p
}

export function linkWhatsApp(telefono: string, mensaje: string): string {
  let digitos = telefono.replace(/\D/g, '').replace(/^0+/, '')
  if (!digitos.startsWith('54')) digitos = `54${digitos}`
  if (!digitos.startsWith('549')) digitos = `549${digitos.slice(2)}`
  digitos = digitos.replace(/^549(15)/, '549')
  return `https://wa.me/${digitos}?text=${encodeURIComponent(mensaje)}`
}
