'use client'

import { useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { Modal } from '@/components/modal'
import { sincronizarPerfil } from '@/lib/data'
import { getSupabase } from '@/lib/supabase/client'
import { btnOutline, btnPrimary, inputClass } from '@/lib/styles'

type AuthModalProps = {
  open: boolean
  onClose: () => void
  onAuthenticated: (user: User) => void
}

export function AuthModal({ open, onClose, onAuthenticated }: AuthModalProps) {
  const [modo, setModo] = useState<'ingresar' | 'registro'>('ingresar')
  const [enviando, setEnviando] = useState(false)
  const [mensaje, setMensaje] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const cambiarModo = (next: 'ingresar' | 'registro') => {
    setModo(next)
    setMensaje(null)
    setError(null)
  }

  const enviar = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const supabase = getSupabase()
    if (!supabase) {
      setError('El servicio de acceso no está disponible en este momento.')
      return
    }

    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim().toLowerCase()
    const password = String(form.get('password') ?? '')
    const nombre = String(form.get('nombre') ?? '').trim()

    setEnviando(true)
    setError(null)
    setMensaje(null)
    try {
      if (modo === 'registro') {
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo:
              process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
              `${window.location.origin}/auth/callback`,
            data: { display_name: nombre, full_name: nombre },
          },
        })
        if (authError) throw authError
        if (data.user && data.session) {
          void sincronizarPerfil(data.user, nombre)
          onAuthenticated(data.user)
          return
        }
        setMensaje('Te enviamos un correo para confirmar tu cuenta. Después de confirmarlo, ya vas a poder publicar.')
        return
      }

      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password })
      if (authError) throw authError
      if (!data.user) throw new Error('No se pudo iniciar sesión')
      void sincronizarPerfil(data.user)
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

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={modo === 'ingresar' ? 'Ingresar a tu cuenta' : 'Crear una cuenta'}
      description="Sumate a la red de viajes compartidos sostenibles."
    >
      <form onSubmit={enviar} className="grid gap-4">
        {modo === 'registro' && (
          <div>
            <label htmlFor="auth-nombre" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-forest">
              Nombre y apellido
            </label>
            <input id="auth-nombre" name="nombre" autoComplete="name" required minLength={2} maxLength={80} className={inputClass} />
          </div>
        )}
        <div>
          <label htmlFor="auth-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-forest">
            Correo electrónico
          </label>
          <input id="auth-email" name="email" type="email" autoComplete="email" required maxLength={120} className={inputClass} />
        </div>
        <div>
          <label htmlFor="auth-password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-forest">
            Contraseña
          </label>
          <input
            id="auth-password"
            name="password"
            type="password"
            autoComplete={modo === 'ingresar' ? 'current-password' : 'new-password'}
            required
            minLength={6}
            className={inputClass}
          />
        </div>
        {mensaje && <p role="status" className="rounded-lg bg-olive/10 px-3 py-2.5 text-sm text-forest">{mensaje}</p>}
        {error && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive">{error}</p>}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={btnOutline}>Cancelar</button>
          <button type="submit" disabled={enviando} className={btnPrimary}>
            {enviando ? 'Un momento…' : modo === 'ingresar' ? 'Ingresar' : 'Registrarme'}
          </button>
        </div>
        <p className="text-center text-sm text-muted-foreground">
          {modo === 'ingresar' ? '¿Todavía no tenés cuenta?' : '¿Ya tenés una cuenta?'}{' '}
          <button
            type="button"
            onClick={() => cambiarModo(modo === 'ingresar' ? 'registro' : 'ingresar')}
            className="font-semibold text-forest underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss"
          >
            {modo === 'ingresar' ? 'Registrate' : 'Ingresá'}
          </button>
        </p>
      </form>
    </Modal>
  )
}
