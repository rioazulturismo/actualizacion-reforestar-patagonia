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

const siteUrl = 'https://viajescompartidos.reforestarpatagonia.org'
const organizationId = `${siteUrl}/#organization`
const logoPath = '/Logo-2026.png?v=9'
const logoAbsoluteUrl = `${siteUrl}${logoPath}`
const metadataDescription =
  'Red comunitaria gratuita y solidaria de carpooling para compartir gastos de combustible en el corredor andino patagónico de la Ruta 40: San Carlos de Bariloche, El Bolsón, Lago Puelo, El Hoyo, Epuyén, Cholila, Esquel y Trevelin. Impulsada por la asociación civil Reforestar Patagonia; cada viaje compartido concretado se transforma en la plantación de un árbol nativo.'
const localidades = [
  'San Carlos de Bariloche',
  'El Bolsón',
  'Lago Puelo',
  'El Hoyo',
  'Epuyén',
  'Cholila',
  'Esquel',
  'Trevelin',
]
const areaServida = [
  { '@type': 'Place', name: 'Comarca Andina' },
  ...localidades.map((name) => ({ '@type': 'City', name })),
]

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': organizationId,
      name: 'Reforestar Patagonia',
      url: 'https://reforestarpatagonia.org',
      logo: logoAbsoluteUrl,
      description:
        'Asociación civil que impulsa la restauración del bosque nativo y la movilidad comunitaria sostenible en la Patagonia.',
      sameAs: ['https://instagram.com/reforestarpatagonia'],
      areaServed: areaServida,
    },
    {
      '@type': 'WebApplication',
      name: 'Viajes Compartidos Sostenibles — Reforestar Patagonia',
      url: siteUrl,
      applicationCategory: 'TravelApplication',
      operatingSystem: 'Any',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'ARS' },
      description: metadataDescription,
      provider: { '@id': organizationId },
      areaServed: areaServida,
    },
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Viajes Compartidos Sostenibles · Reforestar Patagonia',
  description: metadataDescription,
  applicationName: 'Viajes Compartidos Sostenibles',
  verification: {
    google: 'OLfXzeVXCeVgpdEx4b5DeAYayM4JgKDbFqlScRkzyIA',
  },
  keywords: [
    'viajes compartidos Patagonia',
    'carpooling Ruta 40',
    'compartir gastos de combustible',
    'Bariloche',
    'El Bolsón',
    'Comarca Andina',
    'Lago Puelo',
    'El Hoyo',
    'Epuyén',
    'Cholila',
    'Esquel',
    'Trevelin',
    'Reforestar Patagonia',
    'árboles nativos',
  ],
  alternates: { canonical: siteUrl },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  manifest: '/manifest.json?v=9',
  icons: {
    icon: [
      { url: logoPath, sizes: '32x32', type: 'image/png' },
      { url: logoPath, sizes: '192x192', type: 'image/png' },
      { url: logoPath, sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: logoPath, sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: {
    capable: true,
    title: 'Viajes Sostenibles',
    statusBarStyle: 'default',
  },
  openGraph: {
    title: 'Viajes Compartidos Sostenibles · Reforestar Patagonia',
    description: metadataDescription,
    url: siteUrl,
    siteName: 'Reforestar Patagonia',
    locale: 'es_AR',
    type: 'website',
    images: [{ url: logoAbsoluteUrl, alt: 'Reforestar Patagonia · Viajes Compartidos Sostenibles' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Viajes Compartidos Sostenibles · Reforestar Patagonia',
    description: metadataDescription,
    images: [logoAbsoluteUrl],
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
          }}
        />
      </head>
      <body className="overflow-x-hidden antialiased">
        {children}
        <ServiceWorkerRegister />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
