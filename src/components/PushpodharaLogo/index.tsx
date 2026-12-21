import React from 'react'

import { cn } from '@/utilities/ui'

/*
 * Pushpodhara: brand logo — Pushpodhara Properties Ltd. "স্বপ্ন সত্যি হবেই…".
 * Redrawn in code from the owner's logo: coral-red butterfly wings with a house roof and
 * chimney, a green leaf, "Pushpodhara / PROPERTIES LTD." and the Bangla tagline.
 * A static copy for other uses is in public/brand/pushpodhara-logo.svg.
 */

export const PD_RED = '#e8452c'
export const PD_WINE = '#4a1a22'
export const PD_LEAF = '#4caf50'

/** Lighter colours that read well on the dark wine footer. */
const ON_DARK = { red: '#ff7a5f', leaf: '#7cc785', body: '#ffffff', words: '#ffffff', tag: '#f08a7c' }
const ON_LIGHT = { red: PD_RED, leaf: PD_LEAF, body: PD_WINE, words: PD_WINE, tag: '#c8252f' }

const SANS = "var(--font-manrope), 'Manrope', Arial, sans-serif"
const BANGLA = "var(--font-hind), 'Hind Siliguri', sans-serif"

/** The butterfly + house mark (viewBox 0 0 112 92). */
const MarkPaths: React.FC<{ red: string; leaf: string; body: string }> = ({ red, leaf, body }) => (
  <>
    <path d="M47 52C34 48 9 32 5 6C28 10 44 28 47 52Z" fill={red} />
    <path d="M47 56C36 60 22 72 19 88C35 84 45 72 47 56Z" fill={red} />
    <path d="M51 54C57 45 68 43 75 48C68 55 59 57 51 54Z" fill={red} />
    <path d="M48 44V64" stroke={body} strokeLinecap="round" strokeWidth="3" />
    <path
      d="M55 36L75 18L95 36"
      fill="none"
      stroke={red}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="4.5"
    />
    <path d="M88 29V20H92V33" fill="none" stroke={red} strokeWidth="3.5" />
    <path d="M94 16C97 7 104 3 111 3C108 11 102 16 94 16Z" fill={leaf} />
    <path d="M96 23C101 18 107 18 111 20C106 25 101 26 96 23Z" fill={leaf} />
  </>
)

type LogoProps = {
  className?: string
  /** Height in pixels (width follows). */
  height?: number
  /** "light" = white words, for dark backgrounds. */
  variant?: 'color' | 'light'
  /** Hide the Bangla tagline (small sizes). */
  hideTagline?: boolean
}

export const PushpodharaLogo: React.FC<LogoProps> = ({
  className,
  height = 56,
  variant = 'color',
  hideTagline = false,
}) => {
  const c = variant === 'light' ? ON_DARK : ON_LIGHT
  const vbW = 292
  const vbH = 92
  return (
    <svg
      aria-label="Pushpodhara Properties Ltd. — স্বপ্ন সত্যি হবেই"
      className={cn('block shrink-0', className)}
      height={height}
      role="img"
      viewBox={`0 0 ${vbW} ${vbH}`}
      width={Math.round((height * vbW) / vbH)}
    >
      <MarkPaths body={c.body} leaf={c.leaf} red={c.red} />
      <text
        fill={c.words}
        fontSize="31"
        fontWeight="800"
        lengthAdjust="spacingAndGlyphs"
        style={{ fontFamily: SANS, letterSpacing: '-0.01em' }}
        textLength="170"
        x="120"
        y={hideTagline ? 48 : 38}
      >
        Pushpodhara
      </text>
      <text
        fill={c.words}
        fontSize="12.5"
        fontWeight="800"
        lengthAdjust="spacingAndGlyphs"
        style={{ fontFamily: SANS }}
        textLength="132"
        x="121"
        y={hideTagline ? 68 : 57}
      >
        PROPERTIES LTD.
      </text>
      {!hideTagline && (
        <text
          fill={c.tag}
          fontSize="17"
          fontWeight="600"
          style={{ fontFamily: BANGLA }}
          x="121"
          y="80"
        >
          স্বপ্ন সত্যি হবেই…
        </text>
      )}
    </svg>
  )
}

type MarkProps = {
  size?: number
  /** Background of the rounded square. */
  bg?: string
  /** Colour of the butterfly body (wine on light squares, white on dark ones). */
  bodyColor?: string
}

/** Square icon: the butterfly + house mark on a rounded square (admin, favicon, small places). */
export const PushpodharaMark: React.FC<MarkProps> = ({
  size = 42,
  bg = '#ffffff',
  bodyColor = PD_WINE,
}) => (
  <svg aria-hidden="true" height={size} viewBox="0 0 128 128" width={size}>
    <rect fill={bg} height="128" rx="30" width="128" />
    <g transform="translate(8 18)">
      <MarkPaths body={bodyColor} leaf={PD_LEAF} red={PD_RED} />
    </g>
  </svg>
)
