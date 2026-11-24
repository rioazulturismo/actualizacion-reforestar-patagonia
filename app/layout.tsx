import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Lora, Montserrat } from 'next/font/google'
import { ServiceWorkerRegister } from '@/components/service-worker-register'
import './globals.css'

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  display: 'swap',
})

const lora = Lora({
  subsets: ['latin'],
  style: ['italic'],
  variable: '--font-lora',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Viajes Compartidos Sostenibles · Reforestar Patagonia',
  description:
    'Movilidad comunitaria y voluntaria entre Bariloche, la Comarca Andina, Esquel y Trevelin. Compartí tu viaje y sumá un árbol nativo a la restauración del bosque.',
  applicationName: 'Viajes Sostenibles',
  manifest: '/manifest.json',
  icons: {
    icon: '/logo-reforestar.png',
    apple: '/logo-reforestar.png',
  },
  appleWebApp: {
    capable: true,
    title: 'Viajes Sostenibles',
    statusBarStyle: 'default',
  },
  openGraph: {
    title: 'Viajes Compartidos Sostenibles · Reforestar Patagonia',
    description:
      'Compartí tu viaje, dividí gastos y ayudá a financiar árboles nativos en la Patagonia.',
    locale: 'es_AR',
    type: 'website',
  },
}

export const viewport: Viewport = {
  themeColor: '#224B28',
  colorScheme: 'light',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es-AR" className={`${montserrat.variable} ${lora.variable}`}>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/logo-reforestar.png" />
      </head>
      <body className="overflow-x-hidden antialiased">
        {children}
        <ServiceWorkerRegister />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
