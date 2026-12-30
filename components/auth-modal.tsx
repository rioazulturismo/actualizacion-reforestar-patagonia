'use client'

import { useState } from 'react'
import Image from 'next/image'
import type { User } from '@supabase/supabase-js'
import { Modal } from '@/components/modal'
import { getSupabase } from '@/lib/supabase/client'
import { btnOutline, btnPrimary, inputClass } from '@/lib/styles'

type PerfilComunitario = 'vecino' | 'visitante'

const MOTIVOS_VISITA = ['Turismo', 'Trabajo', 'Personal', 'Otro'] as const

function obtenerAvatarUsuario(user: User | null): string | null {
  if (!user) return null
  const metadata = user.user_metadata ?? {}
  if (typeof metadata.avatar_url === 'string' && metadata.avatar_url.trim().length > 0) {
    return metadata.avatar_url.trim()
  }
  if (typeof metadata.picture === 'string' && metadata.picture.trim().length > 0) {
    return metadata.picture.trim()
  }
  return null
}

function perfilCompleto(user: User) {
  const metadata = user.user_metadata ?? {}
  const datosBase = ['first_name', 'last_name', 'dni', 'phone'].every(
    (key) => typeof metadata[key] === 'string' && metadata[key].trim().length > 0,
  )
  const tieneFoto = Boolean(obtenerAvatarUsuario(user))
  if (!datosBase || !user.email || !tieneFoto) return false
  if (metadata.community_profile === 'vecino') return Boolean(metadata.locality?.trim())
  return metadata.community_profile === 'visitante' && MOTIVOS_VISITA.includes(metadata.visit_reason)
}

function redimensionarFoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'))
    reader.onload = () => {
      const img = new window.Image()
      img.onerror = () => reject(new Error('El archivo no es una imagen válida.'))
      img.onload = () => {
        const size = 256
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('No se pudo procesar la imagen.'))
          return
        }
        const side = Math.min(img.width, img.height)
        const sx = (img.width - side) / 2
        const sy = (img.height - side) / 2
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size)
        resolve(canvas.toDataURL('image/jpeg', 0.8))
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

type AuthModalProps = {
  open: boolean
  onClose: () => void
  onAuthenticated: (user: User) => void
  profileUser: User | null
}

export function AuthModal({ open, onClose, onAuthenticated, profileUser }: AuthModalProps) {
  const [modo, setModo] = useState<'ingresar' | 'registro'>('ingresar')
  const [perfilComunitario, setPerfilComunitario] = useState<PerfilComunitario | ''>(
    profileUser?.user_metadata?.community_profile === 'vecino' ||
      profileUser?.user_metadata?.community_profile === 'visitante'
      ? profileUser.user_metadata.community_profile
      : '',
  )
  const [avatarUrl, setAvatarUrl] = useState<string>(obtenerAvatarUsuario(profileUser) ?? '')
  const [procesandoFoto, setProcesandoFoto] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [mensaje, setMensaje] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const completandoPerfil = Boolean(profileUser && !perfilCompleto(profileUser))
  const muestraDatosPerfil = modo === 'registro' || completandoPerfil

  const cambiarModo = (next: 'ingresar' | 'registro') => {
    setModo(next)
    setPerfilComunitario('')
    setMensaje(null)
    setError(null)
  }

  const manejarFoto = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Elegí un archivo de imagen válido (JPG, PNG o WebP).')
      return
    }
    setProcesandoFoto(true)
    setError(null)
    try {
      const dataUrl = await redimensionarFoto(file)
      setAvatarUrl(dataUrl)
    } catch {
      setError('No pudimos cargar esa foto. Probá con otra imagen.')
    } finally {
      setProcesandoFoto(false)
    }
  }

  const enviar = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const supabase = getSupabase()
    if (!supabase) {
      setError('El servicio de acceso no está disponible en este momento.')
      return
    }

    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? profileUser?.email ?? '').trim().toLowerCase()
    const password = String(form.get('password') ?? '')

    setEnviando(true)
    setError(null)
    setMensaje(null)
    try {
      if (muestraDatosPerfil) {
        const nombre = String(form.get('first_name') ?? '').trim()
        const apellido = String(form.get('last_name') ?? '').trim()
        const dni = String(form.get('dni') ?? '').replace(/\D/g, '')
        const telefono = String(form.get('phone') ?? '').replace(/\D/g, '')
        const localidad = String(form.get('locality') ?? '').trim()
        const motivo = String(form.get('visit_reason') ?? '')

        if (!avatarUrl) {
          setError('Subí tu foto de perfil para continuar. Es obligatoria por seguridad.')
          return
        }
        if (dni.length < 7 || dni.length > 8) {
          setError('Ingresá un DNI válido, sin puntos.')
          return
        }
        if (telefono.length < 8 || telefono.length > 15) {
          setError('Ingresá un WhatsApp válido, con código de área.')
          return
        }
        if (!perfilComunitario) {
          setError('Elegí tu perfil comunitario.')
          return
        }
        if (perfilComunitario === 'vecino' && localidad.length < 2) {
          setError('Ingresá tu localidad de residencia.')
          return
        }
        if (perfilComunitario === 'visitante' && !MOTIVOS_VISITA.includes(motivo as (typeof MOTIVOS_VISITA)[number])) {
          setError('Elegí el motivo de tu visita.')
          return
        }

        const metadata = {
          ...(profileUser?.user_metadata ?? {}),
          first_name: nombre,
          last_name: apellido,
          full_name: `${nombre} ${apellido}`,
          display_name: `${nombre} ${apellido}`,
          dni,
          phone: telefono,
          email,
          avatar_url: avatarUrl,
          community_profile: perfilComunitario,
          locality: perfilComunitario === 'vecino' ? localidad : null,
          visit_reason: perfilComunitario === 'visitante' ? motivo : null,
        }

        if (completandoPerfil && profileUser) {
          const { data, error: updateError } = await supabase.auth.updateUser({ data: metadata })
          if (updateError) throw updateError
          if (!data.user) throw new Error('No se pudo guardar el perfil')
          onAuthenticated(data.user)
          return
        }

        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo:
              process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
              `${window.location.origin}/auth/callback`,
            data: metadata,
          },
        })
        if (authError) throw authError
        if (data.user && data.session) {
          onAuthenticated(data.user)
          return
        }
        setMensaje('Te enviamos un correo para confirmar tu cuenta. Después de confirmarlo, ya vas a poder publicar.')
        return
      }

      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password })
      if (authError) throw authError
      if (!data.user) throw new Error('No se pudo iniciar sesión')
      onAuthenticated(data.user)
    } catch (cause) {
      const detail = cause instanceof Error ? cause.message.toLowerCase() : ''
      if (detail.includes('email not confirmed') || detail.includes('confirm your email')) {
        setError('Confirmá tu correo electrónico desde el enlace que te enviamos y volvé a ingresar.')
      } else if (detail.includes('password') && (detail.includes('weak') || detail.includes('at least'))) {
        setError('La contraseña debe tener al menos 6 caracteres.')
      } else if (detail.includes('invalid login') || detail.includes('credentials') || detail.includes('already registered')) {
        setError('No pudimos validar esos datos. Revisá el correo y la contraseña e intentá nuevamente.')
      } else {
        setError('Ocurrió un problema al acceder. Intentá nuevamente en unos minutos.')
      }
    } finally {
      setEnviando(false)
    }
  }

  const ingresarConGoogle = async () => {
    const supabase = getSupabase()
    if (!supabase) {
      setError('El servicio de acceso no está disponible en este momento.')
      return
    }
    setEnviando(true)
    setError(null)
    try {
      const { data, error: authError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo:
            process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
            `${window.location.origin}/auth/callback`,
          skipBrowserRedirect: true,
        },
      })
      if (authError) throw authError
      if (!data.url) throw new Error('No se pudo iniciar sesión con Google')
      window.location.assign(data.url)
    } catch {
      setError('No pudimos iniciar sesión con Google. Intentá nuevamente en unos minutos.')
      setEnviando(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={completandoPerfil ? 'Completar tu perfil comunitario' : modo === 'ingresar' ? 'Ingresar a tu cuenta' : 'Crear una cuenta'}
      description="Sumate a la red de viajes compartidos sostenibles. Tus datos personales no se muestran públicamente."
    >
      <form onSubmit={enviar} className="grid gap-4">
        <div className="flex items-center gap-3 rounded-xl bg-stone px-3 py-2">
          <Image src="/logo.png" alt="Reforestar Patagonia" width={48} height={48} priority className="size-12 shrink-0" />
          <p className="text-sm font-semibold text-forest">Viajes compartidos, bosque cuidado.</p>
        </div>
        {muestraDatosPerfil && (
          <>
            <div className="flex items-center gap-4 rounded-xl border border-line bg-stone/60 p-3.5">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Vista previa de foto de perfil"
                  className="size-14 shrink-0 rounded-full border border-forest/30 object-cover"
                />
              ) : (
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full border border-dashed border-forest/40 bg-white text-center text-[10px] font-semibold leading-tight text-muted-foreground">
                  Sin foto
                </span>
              )}
              <div className="min-w-0 flex-1">
                <label htmlFor="auth-avatar" className="block text-xs font-semibold uppercase tracking-wide text-forest">
                  Foto de perfil (obligatoria)
                </label>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Por seguridad comunitaria, subí una foto donde se vea tu rostro.
                </p>
                <input
                  id="auth-avatar"
                  type="file"
                  accept="image/*"
                  onChange={manejarFoto}
                  className="mt-2 block w-full text-xs text-forest file:mr-3 file:rounded-lg file:border-0 file:bg-[#224B28] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#1a3a1f]"
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="auth-nombre" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-forest">Nombre</label>
                <input id="auth-nombre" name="first_name" autoComplete="given-name" defaultValue={profileUser?.user_metadata?.first_name ?? ''} required minLength={2} maxLength={60} className={inputClass} />
              </div>
              <div>
                <label htmlFor="auth-apellido" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-forest">Apellido</label>
                <input id="auth-apellido" name="last_name" autoComplete="family-name" defaultValue={profileUser?.user_metadata?.last_name ?? ''} required minLength={2} maxLength={60} className={inputClass} />
              </div>
            </div>
            <div>
              <label htmlFor="auth-dni" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-forest">DNI</label>
              <input id="auth-dni" name="dni" type="text" inputMode="numeric" autoComplete="off" defaultValue={profileUser?.user_metadata?.dni ?? ''} required minLength={7} maxLength={8} pattern="[0-9]{7,8}" className={inputClass} />
            </div>
            <div>
              <label htmlFor="auth-whatsapp" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-forest">WhatsApp / teléfono</label>
              <input id="auth-whatsapp" name="phone" type="tel" autoComplete="tel" defaultValue={profileUser?.user_metadata?.phone ?? ''} required minLength={8} maxLength={15} className={inputClass} />
            </div>
            <fieldset className="grid gap-3 rounded-xl border border-line p-4">
              <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-forest">Perfil comunitario</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {(['vecino', 'visitante'] as const).map((perfil) => (
                  <label key={perfil} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm transition-colors ${perfilComunitario === perfil ? 'border-forest bg-forest/5' : 'border-line bg-white hover:bg-stone'}`}>
                    <input type="radio" name="community_profile" value={perfil} required checked={perfilComunitario === perfil} onChange={() => setPerfilComunitario(perfil)} className="mt-0.5 size-4 shrink-0 accent-[#224B28]" />
                    <span className="font-semibold text-forest">{perfil === 'vecino' ? 'Soy Vecino de la región' : 'Soy Visitante'}</span>
                  </label>
                ))}
              </div>
              {perfilComunitario === 'vecino' && (
                <div>
                  <label htmlFor="auth-localidad" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-forest">Localidad de residencia</label>
                  <input id="auth-localidad" name="locality" autoComplete="address-level2" defaultValue={profileUser?.user_metadata?.locality ?? ''} required minLength={2} maxLength={80} className={inputClass} />
                </div>
              )}
              {perfilComunitario === 'visitante' && (
                <div>
                  <label htmlFor="auth-motivo" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-forest">Motivo de visita</label>
                  <select id="auth-motivo" name="visit_reason" defaultValue={profileUser?.user_metadata?.visit_reason ?? ''} required className={inputClass}>
                    <option value="" disabled>Elegí una opción</option>
                    {MOTIVOS_VISITA.map((motivo) => <option key={motivo} value={motivo}>{motivo}</option>)}
                  </select>
                </div>
              )}
            </fieldset>
          </>
        )}
        <div>
          <label htmlFor="auth-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-forest">Correo electrónico</label>
          <input id="auth-email" name="email" type="email" autoComplete="email" defaultValue={profileUser?.email ?? ''} readOnly={completandoPerfil} required maxLength={120} className={inputClass} />
        </div>
        {!completandoPerfil && (
          <div>
            <label htmlFor="auth-password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-forest">Contraseña</label>
            <input id="auth-password" name="password" type="password" autoComplete={modo === 'ingresar' ? 'current-password' : 'new-password'} required minLength={6} className={inputClass} />
          </div>
        )}
        {mensaje && <p role="status" className="rounded-lg bg-olive/10 px-3 py-2.5 text-sm text-forest">{mensaje}</p>}
        {error && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive">{error}</p>}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={btnOutline}>Cancelar</button>
          <button type="submit" disabled={enviando || procesandoFoto} className={btnPrimary}>
            {procesandoFoto ? 'Cargando foto…' : enviando ? 'Un momento…' : completandoPerfil ? 'Guardar perfil' : modo === 'ingresar' ? 'Ingresar' : 'Registrarme'}
          </button>
        </div>
        {!completandoPerfil && (
          <>
            <button type="button" onClick={ingresarConGoogle} disabled={enviando || procesandoFoto} className={`${btnOutline} w-full`}>
              Continuar con Google
            </button>
            <p className="text-center text-sm text-muted-foreground">
              {modo === 'ingresar' ? '¿Todavía no tenés cuenta?' : '¿Ya tenés una cuenta?'}{' '}
              <button type="button" onClick={() => cambiarModo(modo === 'ingresar' ? 'registro' : 'ingresar')} className="font-semibold text-forest underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss">
                {modo === 'ingresar' ? 'Registrate' : 'Ingresá'}
              </button>
            </p>
          </>
        )}
      </form>
    </Modal>
  )
}
