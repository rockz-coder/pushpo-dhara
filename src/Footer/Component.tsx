import React from 'react'

import { PushpodharaLogo } from '@/components/PushpodharaLogo'
import { type Locale, pick } from '@/i18n'
import { Link } from '@/i18n/client'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { linkHref, telHref } from '@/utilities/linkHref'

const NAMES = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  youtube: 'YouTube',
  linkedin: 'LinkedIn',
} as const

/** Pushpodhara: the footer of every page. Content: Admin → Globals → Footer. */
export async function Footer({ locale = 'en' }: { locale?: Locale }) {
  // Bangla pages read the Bangla footer texts (fallback English)
  const data = await getCachedGlobal('footer', 1, locale)()
  const t = pick(locale)
  const office = data?.headOffice
  const list = (links: { link: Parameters<typeof linkHref>[0] & { label?: string | null } }[]) =>
    links.flatMap(({ link }) => {
      const to = linkHref(link)
      return to && link.label ? [{ to, label: link.label }] : []
    })
  return (
    <footer className="ct-ft">
      <div className="ct-ft-t">
        <div>
          <PushpodharaLogo height={84} variant="light" />
          {data?.about && <p>{data.about}</p>}
          {!!data?.social?.length && (
            <p className="ct-social">
              {data.social.map((s, i) => (
                <a href={s.url} key={s.id || i} rel="noopener noreferrer" target="_blank">
                  {NAMES[s.platform]}
                </a>
              ))}
            </p>
          )}
        </div>
        {(data?.columns || []).map((c, i) => (
          <nav aria-label={c.title} key={c.id || i}>
            <p>{c.title}</p>
            <ul>
              {list(c.links || []).map((l) => (
                <li key={l.to}>
                  <Link href={l.to}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        {(office?.address || office?.phone) && (
          <address>
            <p>{office.title || t('Head office', 'প্রধান কার্যালয়')}</p>
            {office.address && <span>{office.address}</span>}
            {office.phone && <a href={telHref(office.phone)}>{office.phone}</a>}
            {office.email && (
              <a data-latin-digits href={`mailto:${office.email}`}>
                {office.email}
              </a>
            )}
          </address>
        )}
      </div>
      {data?.wordmark && (
        <p className="ct-dream" lang="bn">
          {data.wordmark}
        </p>
      )}
      <div className="ct-bar">
        <p>{data?.copyright}</p>
        {list(data?.navItems || []).map((l) => (
          <Link href={l.to} key={l.to}>
            {l.label}
          </Link>
        ))}
      </div>
    </footer>
  )
}
