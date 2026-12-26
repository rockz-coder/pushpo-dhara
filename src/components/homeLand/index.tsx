import React from 'react'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { Media } from '@/components/Media'
import { PushpodharaLogo } from '@/components/PushpodharaLogo'
import type { Locale } from '@/i18n'
import { pick } from '@/i18n'
import { Link } from '@/i18n/client'
import { projectStatusOptions } from '@/lib/property/constants'
import { getListingCards } from '@/lib/property/listingData'
import { formatTaka } from '@/lib/property/section'
import type { Page, Project } from '@/payload-types'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { linkHref, telHref } from '@/utilities/linkHref'

import { type ButtonItem, linkProps } from '../pageBlocks/buttons'
import { asMedia, HeadingText, Paragraphs } from '../pageBlocks/text'
import { DhakaMap, HeroMap, LandScene, placeOf, RoadHome } from './drawings'
import {
  Checks,
  FridayCard,
  HeroZoom,
  LandHeader,
  MapTrip,
  PayPlot,
  SizeScale,
  TourBox,
} from './LandClient'

/*
 * Pushpodhara: home design "Survey map" (Pages → sidebar "Home page design").
 * Everything on the page is about one plot of land: find it on the map, see how big it is,
 * check its papers, pay for it piece by piece, stand on it. Works in English and Bangla.
 * It uses the same sections and live prices as the classic home page.
 * Styles: src/app/(frontend)/home-land.css.
 */

type LayoutBlock = Page['layout'][number]
type Block<T extends LayoutBlock['blockType']> = Extract<LayoutBlock, { blockType: T }>
const HL = 'pd-hl'

const H2: React.FC<{ text?: string | null }> = ({ text }) =>
  text ? (
    <h2>
      <HeadingText goldClass={HL} text={text} />
    </h2>
  ) : null

const Buttons: React.FC<{ items?: ButtonItem[] | null }> = ({ items }) => {
  const list = (items || []).filter((b) => b.label && b.url)
  return list.length ? (
    <div className="pd-row">
      {list.map((b, i) => (
        <Link
          className={b.style === 'outline' || b.style === 'white' ? 'pd-link' : 'pd-btn light'}
          href={b.url!}
          key={b.id || i}
          {...linkProps(b.url)}
        >
          {b.label}
        </Link>
      ))}
    </div>
  ) : null
}

/** "A · B" reads better as "A, B" */
const commas = (s?: string | null) => (s || '').replace(/ · /g, ', ')

const slugOf = (v: unknown) =>
  v && typeof v === 'object' && 'slug' in v ? ((v as Project).slug ?? null) : null

const STATUS_BN: Record<string, string> = {
  ready: 'রেডি প্লট',
  construction: 'উন্নয়ন চলছে',
  upcoming: 'আসছে',
}

const Places: React.FC<{ block: Block<'geProjects'>; locale: Locale }> = async ({
  block,
  locale,
}) => {
  const t = pick(locale)
  const cards = await getListingCards(locale)
  const chosen = (block.properties || []).map(slugOf).filter(Boolean)
  const list = (
    chosen.length ? chosen.flatMap((s) => cards.filter((c) => c.slug === s)) : cards
  ).slice(0, 3)
  const pins = list.flatMap((c) => {
    const p = placeOf(c.location)
    return p ? [{ slug: c.slug, title: c.title, x: p[0], y: p[1] }] : []
  })
  return (
    <section className="pd-where">
      <MapTrip
        head={<H2 text={block.heading} />}
        map={<DhakaMap locale={locale} pins={pins} />}
        pins={list.map(
          (c) => pins.find((p) => p.slug === c.slug) || { slug: c.slug, x: 450, y: 410 },
        )}
      >
        {list.map((c, i) => (
          <li data-n={i + 1} key={c.id}>
            <Link href={`/projects/${c.slug}`}>
              <span className="pd-pic">
                {(c.homePicture || c.image) && (
                  <Media
                    fill
                    imgClassName="pd-cover"
                    resource={(c.homePicture || c.image)!}
                    size="(max-width: 900px) 100vw, 50vw"
                  />
                )}
                {c.status && (
                  <span className="pd-flag">
                    {t(
                      projectStatusOptions.find((o) => o.value === c.status)?.label || '',
                      STATUS_BN[c.status] || '',
                    )}
                  </span>
                )}
              </span>
              <span className="pd-what">
                <b>{c.title}</b>
                <strong>
                  {c.minPrice
                    ? t(`From ${formatTaka(c.minPrice)}`, `${formatTaka(c.minPrice)} থেকে`)
                    : c.startingPrice || t('Price on request', 'দাম জানতে ফোন করুন')}
                </strong>
                <span>{commas(c.location)}</span>
                {c.availableCount > 0 && (
                  <span>
                    {t(`${c.availableCount} plots left`, `${c.availableCount}টি প্লট বাকি`)}
                  </span>
                )}
              </span>
            </Link>
          </li>
        ))}
        {block.link?.label && block.link.url && (
          <li className="pd-all">
            <Link className="pd-link" href={block.link.url}>
              {block.link.label}
            </Link>
          </li>
        )}
      </MapTrip>
    </section>
  )
}

const Section: React.FC<{
  block: LayoutBlock
  locale: Locale
  offer?: string | null
  tagline?: string | null
}> = ({ block, locale, offer, tagline }) => {
  const t = pick(locale)
  switch (block.blockType) {
    case 'geHomeHero':
      return (
        <HeroZoom>
          <HeroMap locale={locale} />
          <div className="pd-hero-t">
            <h1>
              <HeadingText goldClass={HL} text={block.heading} />
            </h1>
            <div className="pd-text">
              <Paragraphs text={block.text} />
            </div>
            <Buttons items={block.buttons} />
          </div>
          {offer && <p className="pd-offer">{offer}</p>}
        </HeroZoom>
      )
    case 'geProjects':
      return <Places block={block} locale={locale} />
    case 'geFlatSizes': {
      const sizes = block.sizes || []
      return (
        <section className="pd-big">
          <SizeScale
            sizes={sizes.map((s) => ({
              size: s.size,
              unit: s.unit ?? null,
              tag: s.tag ?? null,
              plan: s.plan || 'medium',
              url: s.url ?? null,
              facts: (s.facts || []).map((f) => ({
                // "30 ft" and "৳47L" in Bangla words
                value:
                  locale === 'bn'
                    ? (f.value || '').replace(/ ?ft$/, ' ফুট').replace(/L$/, ' লাখ')
                    : f.value || '',
                label: f.label || '',
              })),
            }))}
            start={Math.max(
              0,
              sizes.findIndex((s) => s.highlight),
            )}
          >
            <H2 text={block.heading} />
          </SizeScale>
        </section>
      )
    }
    case 'geSteps':
      return (
        <section className="pd-check">
          <Checks
            end={
              <>
                <h3>{tagline || t('Then you build.', 'তারপর বাড়ি।')}</h3>
                <p>
                  <b className="pd-num">{block.badgeValue}</b> {block.badgeText}
                </p>
              </>
            }
            head={<H2 text={block.heading} />}
            scene={<LandScene locale={locale} />}
            steps={(block.steps || [])
              .slice(0, 4)
              .map((s) => ({ title: s.title, text: <Paragraphs text={s.text} /> }))}
          />
        </section>
      )
    case 'geEmi':
      return (
        <section className="pd-sec pd-money">
          <PayPlot
            link={block.link}
            note={block.note}
            range={[block.minKatha ?? 3, block.maxKatha ?? 20]}
            start={{
              perKatha: block.perKatha || 950_000,
              katha: block.katha ?? 5,
              months: block.months ?? 48,
              booking: block.bookingPercent ?? 10,
              down: block.down ?? 20,
            }}
          >
            <H2 text={block.heading} />
            <div className="pd-text">
              <Paragraphs text={block.text} />
            </div>
          </PayPlot>
        </section>
      )
    case 'geTracker': {
      const image = asMedia(block.tourImage)
      const url = (block.tourUrl || '').trim()
      return (
        <section className="pd-look" id="site-tour">
          {/^https:\/\//.test(url) ? (
            <TourBox
              label={block.tourLabel || t('360° site tour', '৩৬০° সাইট ট্যুর')}
              url={url}
              words={
                <>
                  <H2 text={block.heading} />
                  <Paragraphs text={block.text} />
                </>
              }
            >
              {image && <Media fill imgClassName="pd-cover" resource={image} size="110vw" />}
            </TourBox>
          ) : (
            <div className="pd-look-t">
              <H2 text={block.heading} />
              <Paragraphs text={block.text} />
            </div>
          )}
          {block.quote && (
            <blockquote>
              <p>{block.quote}</p>
              {block.quoteBy && <cite>{commas(block.quoteBy)}</cite>}
            </blockquote>
          )}
        </section>
      )
    }
    case 'geCtaBand':
      return (
        <section className="pd-sec pd-visit">
          <FridayCard />
          <div>
            <H2 text={block.heading} />
            <div className="pd-text">
              <Paragraphs text={block.text} />
            </div>
            <Buttons items={block.links} />
          </div>
          <RoadHome locale={locale} />
        </section>
      )
    case 'geStats':
      return null
    default:
      // Any other section keeps its normal look
      return (
        <div className="pd-plain">
          <RenderBlocks blocks={[block]} />
        </div>
      )
  }
}

export const HomeLand: React.FC<{ blocks: LayoutBlock[]; locale: Locale }> = async ({
  blocks,
  locale,
}) => {
  const [header, footer] = await Promise.all([
    getCachedGlobal('header', 1, locale)(),
    getCachedGlobal('footer', 1, locale)(),
  ])
  const links = (header?.navItems || []).flatMap(({ link }) => {
    const url = linkHref(link)
    return url && url !== '/' && link.label ? [{ label: link.label, url }] : []
  })
  const hero = blocks.find((b) => b.blockType === 'geHomeHero')
  const tagline = hero && 'tagline' in hero ? hero.tagline : null
  const office = footer?.headOffice
  return (
    <div className="pd">
      <LandHeader cta={header?.cta} links={links} phone={header?.contact?.phone} />
      {blocks.map((block, i) => (
        <Section
          block={block}
          key={block.id || i}
          locale={locale}
          offer={header?.topBar?.enabled ? header.topBar.offerText : null}
          tagline={tagline}
        />
      ))}
      <footer className="pd-ft">
        <div className="pd-ft-t">
          <div>
            <PushpodharaLogo height={70} hideTagline variant="light" />
            <p>{footer?.about}</p>
          </div>
          {(footer?.columns || []).map((c, i) => (
            <nav aria-label={c.title} key={c.id || i}>
              <p>{c.title}</p>
              <ul>
                {(c.links || []).map(({ link }, j) => {
                  const url = linkHref(link)
                  return url ? (
                    <li key={j}>
                      <Link href={url}>{link.label}</Link>
                    </li>
                  ) : null
                })}
              </ul>
            </nav>
          ))}
          {office && (
            <address>
              <p>{office.title}</p>
              {office.address && <span>{office.address}</span>}
              {office.phone && <a href={telHref(office.phone)}>{office.phone}</a>}
              {office.email && (
                <a data-latin-digits href={`mailto:${office.email}`}>
                  {office.email}
                </a>
              )}
              {office.hours && <span>{office.hours}</span>}
            </address>
          )}
        </div>
        {tagline && (
          <p className="pd-dream" lang="bn">
            {tagline}
          </p>
        )}
        <div className="pd-bar">
          <p>{footer?.copyright}</p>
          {(footer?.navItems || []).map(({ link }, i) => {
            const url = linkHref(link)
            return url ? (
              <Link href={url} key={i}>
                {link.label}
              </Link>
            ) : null
          })}
        </div>
      </footer>
    </div>
  )
}
