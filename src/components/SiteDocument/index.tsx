import { cn } from '@/utilities/ui'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import { Anek_Bangla, Hind_Siliguri, Manrope, Playfair_Display, Ysabeau } from 'next/font/google'
import { draftMode } from 'next/headers'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { type Locale, htmlLang } from '@/i18n'
import { LocaleProvider } from '@/i18n/client'
import { setRequestLocale } from '@/i18n/server'
import { Providers } from '@/providers'
import { InitTheme } from '@/providers/Theme/InitTheme'

import '@/app/(frontend)/globals.css'
import '@/app/(frontend)/home-land.css' // Pushpodhara: home design "Survey map"
import '@/app/(frontend)/home-city.css' // Pushpodhara: home design "City model"

// Pushpo fonts (Phase 2): Playfair Display headings, Manrope text — kept for Pushpodhara.
const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
})
const manrope = Manrope({
  subsets: ['latin'],
  weight: 'variable',
  variable: '--font-manrope',
  display: 'swap',
})
// The home design "Survey map": one letter family for Bangla and English
const anek = Anek_Bangla({
  subsets: ['bengali', 'latin'],
  weight: 'variable',
  axes: ['wdth'],
  variable: '--font-anek',
  display: 'swap',
  preload: false,
})
// The home design "City model": thin, classic headings
const ysabeau = Ysabeau({
  subsets: ['latin'],
  weight: 'variable',
  variable: '--font-ysabeau',
  display: 'swap',
  preload: false,
})
const hind = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['400', '600'],
  variable: '--font-hind',
  display: 'swap',
})

/**
 * Pushpodhara: the <html> document of the website, shared by the English root layout
 * (app/(frontend)/layout.tsx) and the Bangla one (app/(bangla)/layout.tsx).
 */
export async function SiteDocument({
  children,
  locale,
}: {
  children: React.ReactNode
  locale: Locale
}) {
  setRequestLocale(locale)
  const { isEnabled } = await draftMode()

  return (
    <html
      className={cn(
        GeistSans.variable,
        GeistMono.variable,
        playfair.variable,
        manrope.variable,
        hind.variable,
        anek.variable,
        ysabeau.variable,
      )}
      data-locale={locale}
      lang={htmlLang(locale)}
      suppressHydrationWarning
    >
      <head>
        <InitTheme />
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
      </head>
      <body>
        <LocaleProvider locale={locale}>
          <Providers>
            <AdminBar
              adminBarProps={{
                preview: isEnabled,
              }}
            />

            <Header locale={locale} />
            {children}
            <Footer locale={locale} />
          </Providers>
        </LocaleProvider>
      </body>
    </html>
  )
}
