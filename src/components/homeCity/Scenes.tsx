import React from 'react'

import { num } from '@/i18n'
import type { Locale } from '@/i18n'
import { getMediaUrl } from '@/utilities/getMediaUrl'

import { asMedia } from '../pageBlocks/text'
import { Panels } from './CityClient'
import { type FileItem, Files } from './Files'
import { Head, Photo } from './parts'
import type { Block } from './sectors'
import { Wall } from './Wall'

/* Pushpodhara: the block "Scenes" (Pages → Content) in all its looks. */

export const Scenes: React.FC<{ block: Block<'geScenes'>; locale: Locale }> = ({
  block,
  locale,
}) => {
  const items = block.items || []
  const head = <Head heading={block.heading} text={block.text} />
  const lines = (text?: string | null) => (text || '').split('\n').filter((l) => l.trim())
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
                  {lines(x.text).map((l) => (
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
    case 'rows':
      return (
        <section className="ct-sec cp-rows">
          {head}
          {items.map((x, i) => (
            <div className="cp-rowx" key={x.id || i}>
              <div className="cp-rowx-p">
                <Photo image={x.image} size="(max-width: 900px) 100vw, 60vw" />
              </div>
              <div>
                <h3>{x.title}</h3>
                {lines(x.text).map((l) => (
                  <p key={l}>{l}</p>
                ))}
              </div>
            </div>
          ))}
        </section>
      )
    case 'ledger':
      return (
        <section className="ct-sec cp-ledger">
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
    case 'duo':
      return (
        <section className="ct-sec cp-duo">
          {head}
          <div>
            {items.map((x, i) => (
              <div key={x.id || i}>
                <h3>{x.title}</h3>
                <p>{x.text}</p>
              </div>
            ))}
          </div>
        </section>
      )
    case 'names':
      return (
        <section className="ct-sec cp-names">
          {head}
          <ul>
            {items.map((x, i) => (
              <li key={x.id || i}>
                {x.title}
                {x.text && <small>{x.text}</small>}
              </li>
            ))}
          </ul>
        </section>
      )
    case 'roads': {
      // title = width in feet, text = kind of road; drawn to one scale
      const feet = (s: string) =>
        Number(s.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).replace(/[^\d.]/g, ''))
      const most = Math.max(1, ...items.map((x) => feet(x.title)))
      return (
        <section className="ct-sec cp-roads">
          {head}
          <ul>
            {items.map((x, i) => (
              <li key={x.id || i} style={{ '--w': feet(x.title) / most } as React.CSSProperties}>
                <b>
                  {num(feet(x.title), locale)} <small>{locale === 'bn' ? 'ফুট' : 'ft'}</small>
                </b>
                <i aria-hidden />
                <span>{x.text}</span>
              </li>
            ))}
          </ul>
        </section>
      )
    }
    case 'files': {
      const files = items.flatMap((x): FileItem[] => {
        const m = asMedia(x.image)
        return m
          ? [
              {
                title: x.title,
                text: x.text || '',
                url: getMediaUrl(m.url, m.updatedAt),
                width: m.width || 1600,
                height: m.height || 1000,
                photo: <Photo image={m} size="(max-width: 900px) 92vw, 700px" />,
              },
            ]
          : []
      })
      return files.length ? (
        <section className="ct-sec cp-filesec">
          {head}
          <Files items={files} />
        </section>
      ) : null
    }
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
