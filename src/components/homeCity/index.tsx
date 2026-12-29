import React from 'react'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import RichText from '@/components/RichText'
import { toFormFields } from '@/components/pageBlocks/home/HomeBlocks'
import { LeadForm } from '@/components/pageBlocks/LeadForm'
import type { Locale } from '@/i18n'
import { localizeHref, pick } from '@/i18n'
import { Link } from '@/i18n/client'
import type { Form } from '@/payload-types'
import { getServerSideURL } from '@/utilities/getURL'
import { telHref } from '@/utilities/linkHref'

import { HeadingText, Paragraphs } from '../pageBlocks/text'
import { CityStage } from './Explorer'
import type { Sector } from './money'
import { Motion } from './Motion'
import { Offices } from './Offices'
import { Buttons, H2, Head, HL, Photo, Text } from './parts'
import { People } from './People'
import { PlotChooser } from './PlotChooser'
import { PlotSizes, PriceTable, SectorCards } from './Prices'
import { Route } from './Route'
import { Scenes } from './Scenes'
import { type Block, homePrices, type LayoutBlock, sectorsOf } from './sectors'
import { Showcase } from './Showcase'

/*
 * Pushpodhara: every page of the website (Pages → Content). The company's master plan as a live 3D
 * city, with its sectors, prices and papers. Works in English and Bangla.
 * All words, numbers, prices and photos come from the blocks of the page; prices from the Home page.
 * Styles: home-city.css and city-pages.css. Model: ./model and scripts/city-model.
 */

type Ctx = {
  locale: Locale
  sectors: Sector[]
  prices: Block<'geSectors'> | null
}

const formOf = (value: unknown) => (value && typeof value === 'object' ? (value as Form) : null)
/** only the names of the choices: "Site visit (free pickup)" is not a promise of the company */
const fieldsOf = (form: Form | null) =>
  (form ? toFormFields(form) : []).map((f) => ({
    ...f,
    options: f.options?.map((o) => ({ ...o, label: o.label.replace(/\s*\([^)]*\)\s*$/, '') })),
  }))

const Visit: React.FC<{ block: Block<'geVisitForm'>; sectors: Sector[] }> = ({
  block,
  sectors,
}) => {
  const form = formOf(block.form)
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
          fields={fieldsOf(form)}
          formId={form?.id ?? null}
          properties={sectors.map((s) => s.name)}
          submitLabel={block.submitLabel}
          successText={block.successText}
          successTitle={block.successTitle}
        />
      </div>
    </section>
  )
}

const Prices: React.FC<{ block: Block<'gePriceList'>; ctx: Ctx }> = ({ block, ctx }) => {
  const { sectors, prices } = ctx
  if (block.look === 'sizes')
    return (
      <section className="ct-sec">
        <Head heading={block.heading} text={block.text} />
        <PlotSizes />
      </section>
    )
  if (!sectors.length) return null
  const at = Math.min(Number(block.sector || 1), sectors.length) - 1
  const down = prices?.downPercent ?? 20
  switch (block.look) {
    case 'cards':
      return (
        <section className="ct-sec">
          <Head heading={block.heading} text={block.text} />
          <SectorCards sectors={sectors} />
        </section>
      )
    case 'pictures':
      return (
        <Showcase only={at} sectors={sectors}>
          <Head heading={block.heading} text={block.text} />
        </Showcase>
      )
    case 'chooser':
      return (
        <section className="ct-sec ct-choose" id="plots">
          <PlotChooser
            button={prices?.buttonLabel}
            down={down}
            startAt={block.sector ? at : 1}
            note={prices?.note}
            sectors={sectors}
          >
            <H2 text={block.heading} />
            <Text text={block.text} />
          </PlotChooser>
        </section>
      )
    default:
      return (
        <section className="ct-sec" id="prices">
          <Head heading={block.heading} text={block.text} />
          <PriceTable down={down} note={prices?.note} sectors={sectors} />
        </section>
      )
  }
}

const Section: React.FC<{ block: LayoutBlock; ctx: Ctx }> = ({ block, ctx }) => {
  const { locale, sectors } = ctx
  const t = pick(locale)
  switch (block.blockType) {
    case 'geHomeHero':
      return (
        <CityStage chooser={sectors.length > 0} sectors={sectors}>
          <h1>
            <HeadingText goldClass={HL} text={block.heading} />
          </h1>
          <div>
            <Text text={block.text} />
            <Buttons items={block.buttons} />
          </div>
        </CityStage>
      )
    case 'geSectorStage':
      return (
        <CityStage
          chooser={sectors.length > 0}
          sectors={sectors}
          start={Number(block.sector) as 1 | 2 | 3}
        >
          <h1>
            <HeadingText goldClass={HL} text={block.heading} />
          </h1>
          <div>
            <Text text={block.text} />
            <Buttons items={block.buttons} />
          </div>
        </CityStage>
      )
    case 'gePageTop': {
      const facts = block.facts || []
      return (
        <section className={`cp-top ${block.image ? 'photo' : ''}`}>
          <div className="cp-top-t">
            <h1>
              <HeadingText goldClass={HL} text={block.heading} />
            </h1>
            <div>
              <Text text={block.text} />
              <Buttons items={block.buttons} />
            </div>
          </div>
          {!!block.image && (
            <div className="cp-top-p">
              <Photo image={block.image} priority size="100vw" />
            </div>
          )}
          {!!facts.length && (
            <dl>
              {facts.map((f, i) => (
                <div key={f.id || i}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      )
    }
    case 'gePriceList':
      return <Prices block={block} ctx={ctx} />
    case 'geImageText':
      return (
        <section className="ct-sec ct-who">
          <div className="ct-who-t">
            <H2 text={block.heading} />
            <Text text={block.text} />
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
            <Head
              heading={
                block.showHeading ||
                t('The city,\n*sector by sector.*', 'পুরো শহর,\n*সেক্টর ধরে ধরে।*')
              }
              text={block.showText}
            />
          </Showcase>
          <section className="ct-sec ct-choose" id="plots">
            <PlotChooser
              button={block.buttonLabel}
              down={block.downPercent ?? 20}
              note={block.note}
              sectors={sectors}
            >
              <H2 text={block.heading} />
              <Text text={block.text} />
            </PlotChooser>
          </section>
        </>
      ) : null
    case 'geRoad':
      return (
        <section className="ct-sec ct-road" id="location">
          <Head heading={block.heading} text={block.text} />
          {!!block.image && (
            <div className="ct-road-pic">
              <Photo image={block.image} size="(max-width: 900px) 100vw, 1400px" />
            </div>
          )}
          {!!block.stops?.length && (
            <Route
              fromKm={block.fromKm || 0}
              project={block.project || 'Pushpo Eco City'}
              question={block.question || t('Where do you start from?', 'কোথা থেকে আসবেন?')}
              stops={block.stops.map((s) => ({ place: s.place, minutes: s.minutes }))}
              to={block.to || ''}
              toKm={block.toKm || 0}
            />
          )}
        </section>
      )
    case 'geScenes':
      return <Scenes block={block} locale={locale} />
    case 'geSteps':
      return (
        <section className="ct-sec cp-steps">
          <Head heading={block.heading} text={block.text} />
          <ol>
            {(block.steps || []).map((s, i) => (
              <li key={s.id || i}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>
      )
    case 'geTeam':
      return (
        <section className="ct-sec cp-team">
          <People
            items={(block.members || []).map((m) => ({
              name: m.name,
              role: m.role || '',
              bio: m.bio || '',
              photo: <Photo image={m.photo} size="(max-width: 900px) 50vw, 560px" />,
            }))}
          />
        </section>
      )
    case 'geCtaBand':
      return (
        <section className={`cp-band ${block.image ? 'photo' : ''}`}>
          {!!block.image && (
            <div className="cp-band-p">
              <Photo image={block.image} size="(max-width: 900px) 100vw, 60vw" />
            </div>
          )}
          <div className="cp-band-t">
            <H2 text={block.heading} />
            <Text text={block.text} />
            <Buttons items={block.links} />
          </div>
        </section>
      )
    case 'geContactForm': {
      const form = formOf(block.form)
      const offices = (block.offices || []).map((o) => ({
        name: o.name || o.tab,
        address: o.address || '',
        phone: o.phone || '',
        hours: o.hours || '',
        map: o.mapEmbedUrl || '',
        directions: o.directionsUrl || '',
      }))
      return (
        <>
          {!!offices.length && (
            <section className="ct-sec" id="offices">
              <Offices items={offices} />
            </section>
          )}
          {form && (
            <section className="ct-sec cp-write" id="message">
              <H2 text={block.heading} />
              <div className="ct-form">
                <LeadForm
                  fields={fieldsOf(form)}
                  formId={form.id}
                  note={block.note}
                  properties={sectors.map((s) => s.name)}
                  submitLabel={block.submitLabel}
                  successText={block.successText}
                  successTitle={block.successTitle}
                />
              </div>
            </section>
          )}
        </>
      )
    }
    case 'geVisitForm':
      return <Visit block={block} sectors={sectors} />
    case 'geText':
      return (
        <section className="ct-sec cp-text">
          {block.note && <p className="ct-small">{block.note}</p>}
          <RichText data={block.content} enableGutter={false} enableProse={false} />
        </section>
      )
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
        <section className="ct-sec ct-faq">
          <Head heading={block.heading} text={block.intro} />
          <div>
            {(block.items || []).map((x, i) => (
              <details
                key={x.id || i}
                name={`ct-faq-${block.id}`}
                open={!!block.openFirst && i === 0}
              >
                <summary>{x.title}</summary>
                <Paragraphs text={x.text} />
              </details>
            ))}
          </div>
        </section>
      )
    default:
      // A section of the template keeps its normal look
      return (
        <div className="ct-plain">
          <RenderBlocks blocks={[block]} />
        </div>
      )
  }
}

/** Facts for Google, as JSON-LD. */
export const ForGoogle: React.FC<{ data: object[] }> = ({ data }) => (
  <script
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': data }).replace(
        /</g,
        '\\u003c',
      ),
    }}
    type="application/ld+json"
  />
)

/** "Home → this page" for Google. */
export const crumbs = (locale: Locale, list: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [[pick(locale)('Home', 'হোম'), '/'] as [string, string], ...list].map(
    ([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: getServerSideURL() + localizeHref(path, locale),
    }),
  ),
})

export const CityPage: React.FC<{
  blocks: LayoutBlock[]
  locale: Locale
  slug: string
  title: string
}> = async ({ blocks, locale, slug, title }) => {
  const own = blocks.find((b): b is Block<'geSectors'> => b.blockType === 'geSectors')
  const prices = own || (await homePrices(locale))
  const sectors = sectorsOf(prices)
  const visit = blocks.find((b): b is Block<'geVisitForm'> => b.blockType === 'geVisitForm')
  const questions = blocks.flatMap((b) => (b.blockType === 'geAccordion' ? b.items || [] : []))
  const url = getServerSideURL()
  const data = [
    slug === 'home'
      ? {
          '@type': 'RealEstateAgent',
          name: 'Pushpodhara Properties Ltd.',
          url,
          logo: `${url}/brand/pushpodhara-logo.svg`,
          foundingDate: '2015',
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
        }
      : crumbs(locale, [[title, `/${slug}`]]),
    ...(questions.length
      ? [
          {
            '@type': 'FAQPage',
            mainEntity: questions.map((x) => ({
              '@type': 'Question',
              name: x.title,
              acceptedAnswer: { '@type': 'Answer', text: x.text || '' },
            })),
          },
        ]
      : []),
  ]
  // the header floats over the first section; a page without a top gets the room for it
  const top = ['geHomeHero', 'geSectorStage', 'gePageTop'].includes(blocks[0]?.blockType || '')
  return (
    <main className={top ? '' : 'cp-room'}>
      <ForGoogle data={data} />
      <Motion />
      {blocks.map((block, i) => (
        <Section block={block} ctx={{ locale, sectors, prices }} key={block.id || i} />
      ))}
    </main>
  )
}
