import type { Perfil } from '@/lib/data'

export function VerifiedBadge({ perfil, className }: { perfil: Perfil; className?: string }) {
  const esVecino = perfil === 'vecino'
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
        esVecino ? 'bg-forest/10 text-forest' : 'bg-olive/15 text-moss-dark'
      } ${className ?? ''}`}
    >
      {esVecino ? '✓ Vecino Verificado' : '✓ Turista Verificado'}
    </span>
  )
}
