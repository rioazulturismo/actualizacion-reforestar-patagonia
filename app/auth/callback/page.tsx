'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { sincronizarPerfil } from '@/lib/data'
import { getSupabase } from '@/lib/supabase/client'

export default function AuthCallbackPage() {
  const router = useRouter()
  const [error, setError] = useState(false)

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('code')
    const supabase = getSupabase()
    if (!code || !supabase) {
      setError(true)
      return
    }

    let activo = true
    void supabase.auth.exchangeCodeForSession(code).then(async ({ data, error: exchangeError }) => {
      if (!activo) return
      if (exchangeError) {
        setError(true)
        return
      }
      if (data.session?.user) void sincronizarPerfil(data.session.user)
      router.replace('/')
    })
    return () => {
      activo = false
    }
  }, [router])

  return (
    <main className="flex min-h-[60vh] items-center justify-center px-4 text-center">
      <div className="max-w-md rounded-2xl border border-line bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-forest">{error ? 'No pudimos confirmar tu correo' : 'Confirmando tu cuenta…'}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {error ? 'Volvé a ingresar para solicitar un nuevo enlace de confirmación.' : 'En un momento vas a volver al sitio.'}
        </p>
        {error && <a href="/" className="mt-4 inline-flex font-semibold text-forest underline">Volver al inicio</a>}
      </div>
    </main>
  )
}
