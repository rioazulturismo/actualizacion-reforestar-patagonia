'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Handshake, ImagePlus, Leaf, ShieldCheck, Sprout, TreeDeciduous, Trees } from 'lucide-react'
import { ValidateCodeModal } from '@/components/validate-code-modal'
import { useComercios, type ComercioAdherido } from '@/lib/data'
import { btnOutline, btnPrimary } from '@/lib/styles'

interface AliadoEstandar {
  id: string
  nombre: string
  categoria: 'lenga' | 'arrayan' | 'araucaria' | 'brote'
  logo: string
  arboles: number
}

// LISTA ESTÁNDAR DE ALIADOS:
// Para sumar árboles (ej: pasar de 15 a 30) cambiá solo el número en "arboles".
// Para agregar un comercio nuevo, copiá un bloque entre { ... } y pegalo debajo.
const ALIADOS_ESTANDAR: AliadoEstandar[] = [
  {
    id: 'cabana-mico',
    nombre: 'Cabaña Micó',
    categoria: 'lenga',
    logo: '/www.reforestarpATAGONIA.ORG (90 x 190 cm) (700 x 700 px) (1).png',
    arboles: 15,
  },
]

function AliadoEstandarCard({ aliado }: { aliado: AliadoEstandar }) {
  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-dashed border-moss/60 bg-white p-5">
      <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-lg bg-stone">
        <Image
          src={aliado.logo}
          alt={`Logo de ${aliado.nombre}`}
          width={240}
          height={140}
          unoptimized
          className="size-full object-contain p-2"
        />
      </div>
      <div className="mt-4 flex items-center gap-2 text-sm font-bold text-forest">
        <TreeDeciduous className="size-4 shrink-0 text-moss-dark" aria-hidden="true" />
        <span>Mi bosque: {aliado.arboles} árboles</span>
      </div>
    </article>
  )
}

function Placeholder({
  className,
  lineas,
  logo,
  titulo,
  rol,
}: {
  className?: string
  lineas: string[]
  logo: string
  titulo: string
  rol: string
}) {
  return (
    <div
      className={`flex flex-col rounded-2xl border border-dashed border-moss/60 bg-white p-5 ${className ?? ''}`}
    >
      <div
        className={`flex items-center justify-center gap-2 rounded-lg bg-stone text-muted-foreground ${logo}`}
      >
        <ImagePlus className="size-5" aria-hidden="true" />
        <span className="text-xs font-medium">Logo del aliado</span>
      </div>
      <p className="mt-4 text-sm font-bold text-forest">{titulo}</p>
      <p className="mt-1 text-xs font-semibold text-moss-dark">{rol} · Ejemplo</p>
      {lineas.map((l) => (
        <p key={l} className="mt-1 text-xs text-muted-foreground">
          {l}
        </p>
      ))}
    </div>
  )
}

function Categoria({
  icono: Icono,
  nombre,
  rol,
  children,
}: {
  icono: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' }>
  nombre: string
  rol: string
  children: React.ReactNode
}) {
  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-full bg-forest text-moss-light">
          <Icono className="size-5" aria-hidden="true" />
        </span>
        <h3 className="text-lg font-extrabold text-forest">
          Categoría {nombre}{' '}
          <span className="text-sm font-semibold text-moss-dark">({rol})</span>
        </h3>
      </div>
      {children}
    </div>
  )
}

function ComercioCard({ comercio }: { comercio: ComercioAdherido }) {
  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-line bg-white p-4 shadow-sm">
      <div className="relative flex h-24 items-center justify-center overflow-hidden rounded-lg bg-stone">
        {comercio.logo_url ? (
          <Image src={comercio.logo_url} alt={`Logo de ${comercio.nombre}`} width={240} height={120} unoptimized className="size-full object-contain p-3" />
        ) : (
          <div className="flex items-center gap-2 text-muted-foreground">
            <ImagePlus className="size-5" aria-hidden="true" />
            <span className="text-xs font-medium">Logo del aliado</span>
          </div>
        )}
      </div>
      <h4 className="mt-3 text-sm font-bold text-forest">{comercio.nombre}</h4>
      {comercio.localidad && <p className="mt-1 text-xs text-muted-foreground">{comercio.localidad}</p>}
      {comercio.beneficio && <p className="mt-2 text-sm leading-relaxed text-forest">{comercio.beneficio}</p>}
    </article>
  )
}

function ComerciosDinamicos({ comercios }: { comercios: ComercioAdherido[] }) {
  const grupos = [
    { clave: 'lenga', categorias: ['lenga', 'nire'], nombre: 'Lenga · 250 árboles', rol: 'Aliado Fundador', icono: Trees },
    { clave: 'arrayan', categorias: ['arrayan', 'maiten', 'cipres'], nombre: 'Arrayán · 100 árboles', rol: 'Aliado Principal', icono: TreeDeciduous },
    { clave: 'araucaria', categorias: ['araucaria'], nombre: 'Araucaria · 50 árboles', rol: 'Aliado Colaborador', icono: Leaf },
    { clave: 'brote', categorias: ['brote'], nombre: 'Brote · 15 árboles', rol: 'Comercio Adherido', icono: Sprout },
  ] as const

  return (
    <div className="mt-12 flex flex-col gap-12">
      {grupos.map(({ clave, categorias, nombre, rol, icono }) => {
        const categoriaSet = new Set<string>(categorias)
        const comercio = comercios.find((item) => categoriaSet.has(item.categoria?.toLocaleLowerCase('es-AR') ?? ''))
        const aliadosEstandar = ALIADOS_ESTANDAR.filter((item) => item.categoria === clave)
        const tieneContenido = Boolean(comercio) || aliadosEstandar.length > 0

        return (
          <Categoria key={clave} icono={icono} nombre={nombre} rol={rol}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {aliadosEstandar.map((aliado) => (
                <AliadoEstandarCard key={aliado.id} aliado={aliado} />
              ))}
              {comercio && <ComercioCard comercio={comercio} />}
              {!tieneContenido && (
                <Placeholder
                  logo="h-24"
                  titulo={nombre}
                  rol={rol}
                  lineas={['Tu logo y beneficio para quienes comparten viaje.']}
                />
              )}
            </div>
          </Categoria>
        )
      })}
    </div>
  )
}

export function AlliesSection({ onJoin }: { onJoin: () => void }) {
  const [validando, setValidando] = useState(false)
  const { data: comercios } = useComercios()
  return (
    <section
      id="aliados"
      aria-labelledby="aliados-titulo"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20"
    >
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-moss-dark sm:text-sm">
          Comercios aliados
        </p>
        <h2
          id="aliados-titulo"
          className="mt-3 text-balance text-3xl font-extrabold text-forest sm:text-4xl"
        >
          Comercios Aliados · Beneficios para Viajeros
        </h2>
        <p className="mt-4 text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
          Buscamos empresas y emprendimientos que quieran seguir regenerando nuestros bosques plantando árboles nativos, acompañen la movilidad sostenible y ofrezcan beneficios a quienes comparten viaje
        </p>
      </div>

      <ComerciosDinamicos comercios={comercios ?? []} />

      <div className="mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <button type="button" onClick={onJoin} className={`${btnPrimary} h-12 px-6 text-base`}>
          <Handshake className="size-5" aria-hidden="true" />
          Ver info para sumar mi comercio
        </button>
        <button
          type="button"
          onClick={() => setValidando(true)}
          className={`${btnOutline} h-12 px-5 text-sm`}
        >
          <ShieldCheck className="size-5" aria-hidden="true" />
          Validar Código de Lugar (Comercios)
        </button>
      </div>
      <ValidateCodeModal open={validando} onClose={() => setValidando(false)} />
    </section>
  )
}
