import React from 'react'

import { Media } from '@/components/Media'
import { Link } from '@/i18n/client'

import { type ButtonItem, linkProps } from '../pageBlocks/buttons'
import { asMedia, HeadingText, Paragraphs } from '../pageBlocks/text'

/* Pushpodhara: small parts used by all sections. */

export const HL = 'ct-hl'

export const H2: React.FC<{ text?: string | null }> = ({ text }) =>
  text ? (
    <h2>
      <HeadingText goldClass={HL} text={text} />
    </h2>
  ) : null

export const Text: React.FC<{ text?: string | null }> = ({ text }) =>
  text ? (
    <div className="ct-text">
      <Paragraphs text={text} />
    </div>
  ) : null

export const Head: React.FC<{ heading?: string | null; text?: string | null }> = ({
  heading,
  text,
}) =>
  heading || text ? (
    <div className="ct-head">
      <H2 text={heading} />
      <Text text={text} />
    </div>
  ) : null

export const Buttons: React.FC<{ items?: ButtonItem[] | null }> = ({ items }) => {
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

export const Photo: React.FC<{ image: unknown; size: string; priority?: boolean }> = ({
  image,
  size,
  priority,
}) => {
  const m = asMedia(image)
  return m ? (
    <Media fill imgClassName="ct-cover" priority={priority} resource={m} size={size} />
  ) : null
}
