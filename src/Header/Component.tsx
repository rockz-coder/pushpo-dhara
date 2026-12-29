import React from 'react'

import { Media } from '@/components/Media'
import type { Locale } from '@/i18n'
import type { Media as MediaDoc } from '@/payload-types'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { linkHref } from '@/utilities/linkHref'

import { type MenuItem, SiteHeader } from './SiteHeader'

/** Pushpodhara: the header of every page. Content: Admin → Globals → Header. */
export async function Header({ locale = 'en' }: { locale?: Locale }) {
  // Bangla pages read the Bangla menu texts (fallback English)
  const data = await getCachedGlobal('header', 1, locale)()
  const items: MenuItem[] = (data?.navItems || []).flatMap((item) => {
    const url = linkHref(item.link)
    if (!url || !item.link.label) return []
    return [
      {
        label: item.link.label,
        url,
        text: item.panelText || '',
        links: (item.subItems || []).map((x) => ({
          label: x.label,
          url: x.url,
          text: x.text || '',
          photo:
            x.image && typeof x.image === 'object' ? (
              <Media
                fill
                imgClassName="ct-cover"
                resource={x.image as MediaDoc}
                size="(max-width: 1080px) 90px, 420px"
              />
            ) : null,
        })),
      },
    ]
  })
  return <SiteHeader cta={data?.cta} items={items} phone={data?.contact?.phone} />
}
