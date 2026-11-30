'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Handshake, ImagePlus, Leaf, ShieldCheck, Sprout, TreeDeciduous, Trees } from 'lucide-react'
import { ValidateCodeModal } from '@/components/validate-code-modal'
import { useComercios, type ComercioAdherido } from '@/lib/data'
import { btnOutline, btnPrimary } from '@/lib/styles'

function Placeholder({
  className,
  lineas,
  logo,
}: {
  className?: string
  lineas: string[]
  logo: string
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
      <p className="mt-4 text-sm font-bold text-forest">Espacio disponible · Se busca aliado</p>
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

function ComercioCard({ comercio, destacado = false }: { comercio: ComercioAdherido; destacado?: boolean }) {
  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-line bg-white p-4 shadow-sm">
      <div className={`relative flex items-center justify-center overflow-hidden rounded-lg bg-stone ${destacado ? 'h-28' : 'h-20'}`}>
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
    { clave: 'nire', nombre: 'Ñire', rol: 'Aliado Destacado', icono: TreeDeciduous },
    { clave: 'maiten', nombre: 'Maitén', rol: 'Aliado Colaborador', icono: Leaf },
    { clave: 'brote', nombre: 'Brote', rol: 'Aliado Inicial', icono: Sprout },
  ] as const

  return (
    <div className="mt-12 flex flex-col gap-12">
      {grupos.map(({ clave, nombre, rol, icono }) => {
        const aliados = comercios.filter((comercio) => comercio.categoria?.toLocaleLowerCase('es-AR') === clave)
        return (
          <Categoria key={clave} icono={icono} nombre={nombre} rol={rol}>
            {aliados.length > 0 ? (
              <div className={`grid gap-4 ${clave === 'nire' ? 'md:grid-cols-2' : clave === 'maiten' ? 'sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-2 lg:grid-cols-4'}`}>
                {aliados.map((comercio) => <ComercioCard key={comercio.id} comercio={comercio} destacado={clave === 'nire'} />)}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-moss/60 bg-white px-4 py-5 text-center text-sm text-muted-foreground">
                Se busca aliado para esta categoría.
              </p>
            )}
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
          Empresas y emprendimientos locales que acompañan la movilidad sostenible y
          ofrecen beneficios a quienes comparten viaje.
        </p>
      </div>

      {comercios && comercios.length > 0 ? (
        <ComerciosDinamicos comercios={comercios} />
      ) : (
      <div className="mt-12 flex flex-col gap-12">
        <Categoria icono={Trees} nombre="Ciprés" rol="Aliado Principal">
          <div className="grid gap-4 md:grid-cols-2">
            {[0, 1].map((i) => (
              <Placeholder
                key={i}
                logo="h-28"
                lineas={['Nombre · Beneficio exclusivo', 'Localidad']}
              />
            ))}
          </div>
        </Categoria>

        <Categoria icono={TreeDeciduous} nombre="Ñire" rol="Aliado Destacado">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <Placeholder
                key={i}
                logo="h-20"
                lineas={['Nombre · Beneficio en destino']}
              />
            ))}
          </div>
        </Categoria>

        <Categoria icono={Leaf} nombre="Maitén" rol="Aliado Colaborador">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex flex-col items-center rounded-xl border border-dashed border-moss/60 bg-white p-4 text-center"
              >
                <div className="flex h-12 w-full items-center justify-center rounded-lg bg-stone text-muted-foreground">
                  <ImagePlus className="size-4" aria-hidden="true" />
                </div>
                <p className="mt-3 text-xs font-bold text-forest">Se busca aliado</p>
                <p className="text-xs text-muted-foreground">Rubro</p>
              </div>
            ))}
          </div>
        </Categoria>

        <Categoria icono={Sprout} nombre="Brote" rol="Aliado Inicial">
          <ul className="flex flex-wrap gap-2.5">
            {[0, 1, 2, 3].map((i) => (
              <li
                key={i}
                className="rounded-full border border-dashed border-moss/60 bg-white px-4 py-2 text-xs font-semibold text-forest"
              >
                Comercio adherido · Disponible
              </li>
            ))}
          </ul>
        </Categoria>
      </div>
      )}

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
