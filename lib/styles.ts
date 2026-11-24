const base =
  'inline-flex items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60'

export const btnPrimary = `${base} h-11 bg-forest text-white hover:bg-forest-deep`
export const btnMoss = `${base} h-11 bg-olive text-white hover:bg-olive-hover`
export const btnOutline = `${base} h-11 border border-forest/30 bg-white text-forest hover:bg-secondary`
export const btnGhost = `${base} h-10 text-forest hover:bg-secondary`

export const inputClass =
  'h-11 w-full rounded-lg border border-border bg-white px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-moss focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss/40'
