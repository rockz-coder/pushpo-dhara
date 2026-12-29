import React from 'react'

import { type Locale, pick } from '@/i18n'
import { Link } from '@/i18n/client'

/** Pushpodhara: "page not found" in the look of the website. */
export const NotFoundPage: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = pick(locale)
  return (
    <main className="cp-404">
      <h1>{t('This page is not here', 'পাতাটি এখানে নেই')}</h1>
      <p className="ct-text">
        {t(
          'It may have moved when the website was renewed.',
          'ওয়েবসাইট নতুন করার সময় হয়তো সরে গেছে।',
        )}
      </p>
      <div className="ct-row">
        <Link className="ct-btn" href="/">
          {t('Go to the home page', 'হোম পেজে যান')}
        </Link>
        <Link className="ct-link" href="/plots-and-prices">
          {t('Plots and prices', 'প্লট ও দাম')}
        </Link>
      </div>
    </main>
  )
}
