import React from 'react'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { Media } from '@/components/Media'
import { toFormFields } from '@/components/pageBlocks/home/HomeBlocks'
import { LeadForm } from '@/components/pageBlocks/LeadForm'
import { PushpodharaLogo } from '@/components/PushpodharaLogo'
import type { Locale } from '@/i18n'
import { pick } from '@/i18n'
import { Link } from '@/i18n/client'
import { getListingCards } from '@/lib/property/listingData'
import type { Form, Page } from '@/payload-types'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { getServerSideURL } from '@/utilities/getURL'
import { linkHref, telHref } from '@/utilities/linkHref'

import { type ButtonItem, linkProps } from '../pageBlocks/buttons'
import { asMedia, HeadingText, Paragraphs } from '../pageBlocks/text'
import { CityHeader, Panels } from './CityClient'
import { CityStage } from './Explorer'
import type { Sector } from './money'
import { Motion } from './Motion'
import { PlotChooser } from './PlotChooser'
import { Route } from './Route'
import { Showcase } from './Showcase'
import { Wall } from './Wall'

/*
 * Pushpodhara: home design "City model" (Pages → sidebar "Home page design").
 * The company's master plan as a live 3D city (day and evening) with every sector as a project. Works in English and Bangla.
 * All words, numbers, prices and photos come from the blocks of the page.
 * Styles: src/app/(frontend)/home-city.css. Model: ./model and scripts/city-model.
 */

type LayoutBlock = Page['layout'][number]
type Block<T extends LayoutBlock['blockType']> = Extract<LayoutBlock, { blockType: T }>
const HL = 'ct-hl'

const H2: React.FC<{ text?: string | null }> = ({ text }) =>
  text ? (
    <h2>
      <HeadingText goldClass={HL} text={text} />
    </h2>
  ) : null

const Buttons: React.FC<{ items?: ButtonItem[] | null }> = ({ items }) => {
  const list = (items || []).filter((b) => b.label && b.url)
  return list.length ? (
    <div className="ct-row">
      {list.map((b, i) => (
        <Link
          className={b.style === 'outline' || b.style === 'white' ? 'ct-link' : 'ct-btn'}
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

const Photo: React.FC<{ image: unknown; size: string }> = ({ image, size }) => {
  const m = asMedia(image)
  return m ? <Media fill imgClassName="ct-cover" resource={m} size={size} /> : null
}

const sectorsOf = (block?: Block<'geSectors'>): Sector[] =>
  (block?.sectors || []).map((s) => ({
    name: s.name,
    state: s.state || '',
    text: s.text || '',
    price: {
      corner: s.corner ?? null,
      south: s.south ?? null,
      other: s.other ?? null,
      commercial: s.commercial ?? null,
    },
    years: (s.years || '')
      .split(/[^\d.]+/)
      .map(Number)
      .filter((y) => y > 0),
    priceNote: s.priceNote || '',
  }))

const Scenes: React.FC<{ block: Block<'geScenes'> }> = ({ block }) => {
  const items = block.items || []
  const head = (
    <div className="ct-head">
      <H2 text={block.heading} />
      {block.text && (
        <div className="ct-text">
          <Paragraphs text={block.text} />
        </div>
      )}
    </div>
  )
  switch (block.look) {
    case 'nature':
      return (
        <section className="ct-nature">
          <div className="ct-nature-t">
            <div className="ct-nature-pic">
              <Photo image={block.image} size="(max-width: 900px) 100vw, 1100px" />
            </div>
            {head}
          </div>
          <dl>
            {items.map((x, i) => (
              <div key={x.id || i}>
                <dt>{x.title}</dt>
                <dd>{x.text}</dd>
              </div>
            ))}
          </dl>
        </section>
      )
    case 'lists':
      return (
        <section className="ct-sec ct-life">
          {head}
          <div className="ct-lists">
            {items.map((x, i) => (
              <div key={x.id || i}>
                <h3>{x.title}</h3>
                <ul>
                  {(x.text || '')
                    .split('\n')
                    .filter((l) => l.trim())
                    .map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )
    case 'wall':
      return (
        <section className="ct-sec ct-wall">
          {head}
          <Wall
            items={items.map((x) => ({
              title: x.title,
              photo: <Photo image={x.image} size="(max-width: 900px) 86vw, 900px" />,
              large: <Photo image={x.image} size="100vw" />,
            }))}
          />
        </section>
      )
    case 'papers':
      return (
        <section className="ct-sec ct-papers" id="papers">
          {head}
          <dl>
            {items.map((x, i) => (
              <div key={x.id || i}>
                <dt>{x.title}</dt>
                <dd>{x.text}</dd>
              </div>
            ))}
          </dl>
        </section>
      )
    default:
      return (
        <section className="ct-sec ct-zones">
          {head}
          <Panels
            items={items.map((x) => ({
              title: x.title,
              text: x.text || '',
              photo: <Photo image={x.image} size="(max-width: 900px) 100vw, 760px" />,
            }))}
          />
        </section>
      )
  }
}

const Visit: React.FC<{
  block: Block<'geVisitForm'>
  sectors: Sector[]
}> = async ({ block, sectors }) => {
  const form = block.form && typeof block.form === 'object' ? (block.form as Form) : null
  // only the names of the choices: "Site visit (free pickup)" is not a promise of the company
  const fields = (form ? toFormFields(form) : []).map((f) => ({
    ...f,
    options: f.options?.map((o) => ({ ...o, label: o.label.replace(/\s*\([^)]*\)\s*$/, '') })),
  }))
  // the list "Project" of the form shows the sectors, or the projects when there are none
  const properties = sectors.length
    ? sectors.map((s) => s.name)
    : (await getListingCards()).map((c) => c.title)
  return (
    <section className="ct-visit" id={block.anchor || 'visit'}>
      <div className="ct-visit-t">
        <H2 text={block.heading} />
        <ul>
          {(block.points || []).map((p, i) => (
            <li key={p.id || i}>
              <b>{p.title}</b>
              {p.text && <span>{p.text}</span>}
            </li>
          ))}
        </ul>
        {block.phone && (
          <p className="ct-call">
            {block.phoneLabel && <span>{block.phoneLabel}</span>}
            <a href={telHref(block.phone)}>{block.phone}</a>
            {block.phoneNote && <small>{block.phoneNote}</small>}
          </p>
        )}
      </div>
      <div className="ct-form">
        <LeadForm
          fields={fields}
          formId={form?.id ?? null}
          properties={properties}
          submitLabel={block.submitLabel}
          successText={block.successText}
          successTitle={block.successTitle}
        />
      </div>
    </section>
  )
}

const Section: React.FC<{
  block: LayoutBlock
  sectors: Sector[]
  locale: Locale
}> = ({ block, sectors, locale }) => {
  const t = pick(locale)
  switch (block.blockType) {
    case 'geHomeHero':
      return (
        <CityStage chooser={sectors.length > 0} sectors={sectors}>
          <h1>
            <HeadingText goldClass={HL} text={block.heading} />
          </h1>
          <div>
            <div className="ct-text">
              <Paragraphs text={block.text} />
            </div>
            <Buttons items={block.buttons} />
          </div>
        </CityStage>
      )
    case 'geImageText':
      return (
        <section className="ct-sec ct-who">
          <div className="ct-who-t">
            <H2 text={block.heading} />
            <div className="ct-text">
              <Paragraphs text={block.text} />
            </div>
            {block.link?.label && block.link.url && (
              <Link className="ct-link" href={block.link.url}>
                {block.link.label}
              </Link>
            )}
          </div>
          <div className="ct-who-pic">
            <Photo image={block.image} size="(max-width: 900px) 100vw, 60vw" />
          </div>
          {!!block.stats?.length && (
            <dl>
              {block.stats.map((s, i) => (
                <div key={s.id || i}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      )
    case 'geSectors':
      return sectors.length ? (
        <>
          <Showcase sectors={sectors}>
            <div className="ct-head">
              <H2
                text={
                  block.showHeading ||
                  t('The city,\n*sector by sector.*', 'পুরো শহর,\n*সেক্টর ধরে ধরে।*')
                }
              />
              {block.showText && (
                <div className="ct-text">
                  <Paragraphs text={block.showText} />
                </div>
              )}
            </div>
          </Showcase>
          <section className="ct-sec ct-choose" id="plots">
            <PlotChooser
              button={block.buttonLabel}
              down={block.downPercent ?? 20}
              note={block.note}
              sectors={sectors}
            >
              <H2 text={block.heading} />
              {block.text && (
                <div className="ct-text">
                  <Paragraphs text={block.text} />
                </div>
              )}
            </PlotChooser>
          </section>
        </>
      ) : null
    case 'geRoad': {
      const [a, b] = [block.fromKm || 0, block.toKm || 0]
      return (
        <section className="ct-sec ct-road" id="location">
          <div className="ct-head">
            <H2 text={block.heading} />
            <div className="ct-text">
              <Paragraphs text={block.text} />
            </div>
          </div>
          <div className="ct-road-pic">
            <Photo image={block.image} size="(max-width: 900px) 100vw, 1400px" />
          </div>
          {!!block.stops?.length && (
            <Route
              fromKm={a}
              project={block.project || 'Pushpo Eco City'}
              question={block.question || t('Where do you start from?', 'কোথা থেকে আসবেন?')}
              stops={block.stops.map((s) => ({ place: s.place, minutes: s.minutes }))}
              to={block.to || ''}
              toKm={b}
            />
          )}
        </section>
      )
    }
    case 'geScenes':
      return <Scenes block={block} />
    case 'geTestimonials':
      return (
        <section className="ct-sec ct-said">
          {(block.items || []).map((q, i) => (
            <blockquote key={q.id || i}>
              <p>{q.quote}</p>
              <cite>
                {q.name}
                {q.meta && <span>{q.meta}</span>}
              </cite>
            </blockquote>
          ))}
        </section>
      )
    case 'geAccordion':
      return (
        <section className="ct-sec ct-faq" id="answers">
          <div className="ct-head">
            <H2 text={block.heading} />
            {block.intro && (
              <div className="ct-text">
                <Paragraphs text={block.intro} />
              </div>
            )}
          </div>
          <div>
            {(block.items || []).map((x, i) => (
              <details key={x.id || i} name="ct-faq" open={!!block.openFirst && i === 0}>
                <summary>{x.title}</summary>
                <Paragraphs text={x.text} />
              </details>
            ))}
          </div>
        </section>
      )
    default:
      // Any other section keeps its normal look
      return (
        <div className="ct-plain">
          <RenderBlocks blocks={[block]} />
        </div>
      )
  }
}

export const HomeCity: React.FC<{ blocks: LayoutBlock[]; locale: Locale }> = async ({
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
  const sectors = sectorsOf(
    blocks.find((b): b is Block<'geSectors'> => b.blockType === 'geSectors'),
  )
  const hero = blocks.find((b): b is Block<'geHomeHero'> => b.blockType === 'geHomeHero')
  const visit = blocks.find((b): b is Block<'geVisitForm'> => b.blockType === 'geVisitForm')
  const faq = blocks.find((b): b is Block<'geAccordion'> => b.blockType === 'geAccordion')
  const url = getServerSideURL()
  // for Google: the company and the questions with their answers
  const data = [
    {
      '@type': 'RealEstateAgent',
      name: 'Pushpodhara Properties Ltd.',
      url,
      logo: `${url}/brand/pushpodhara-logo.svg`,
      ...(visit?.phone ? { telephone: visit.phone } : {}),
      ...(visit?.points?.[0]?.text
        ? {
            address: {
              '@type': 'PostalAddress',
              streetAddress: visit.points[0].text,
              addressCountry: 'BD',
            },
          }
        : {}),
      areaServed: 'Dhaka–Mawa Highway, Sreenagar, Munshiganj, Bangladesh',
    },
    ...(faq?.items?.length
      ? [
          {
            '@type': 'FAQPage',
            mainEntity: faq.items.map((x) => ({
              '@type': 'Question',
              name: x.title,
              acceptedAnswer: { '@type': 'Answer', text: x.text || '' },
            })),
          },
        ]
      : []),
  ]
  return (
    <div className="ct">
      <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': data }).replace(
            /</g,
            '\\u003c',
          ),
        }}
        type="application/ld+json"
      />
      <Motion />
      <CityHeader cta={header?.cta} links={links} phone={visit?.phone || header?.contact?.phone} />
      {blocks.map((block, i) =>
        block.blockType === 'geVisitForm' ? (
          <Visit block={block} key={block.id || i} sectors={sectors} />
        ) : (
          <Section block={block} key={block.id || i} locale={locale} sectors={sectors} />
        ),
      )}
      <footer className="ct-ft">
        <div className="ct-ft-t">
          <div>
            <PushpodharaLogo height={84} variant="light" />
            <p>{footer?.about}</p>
          </div>
          {(footer?.columns || []).map((c, i) => (
            <nav aria-label={c.title} key={c.id || i}>
              <p>{c.title}</p>
              <ul>
                {(c.links || []).map(({ link }, j) => {
                  const to = linkHref(link)
                  return to ? (
                    <li key={j}>
                      <Link href={to}>{link.label}</Link>
                    </li>
                  ) : null
                })}
              </ul>
            </nav>
          ))}
        </div>
        {hero?.tagline && (
          <p className="ct-dream" lang="bn">
            {hero.tagline}
          </p>
        )}
        <div className="ct-bar">
          <p>{footer?.copyright}</p>
          {(footer?.navItems || []).map(({ link }, i) => {
            const to = linkHref(link)
            return to ? (
              <Link href={to} key={i}>
                {link.label}
              </Link>
            ) : null
          })}
        </div>
      </footer>
    </div>
  )
}
