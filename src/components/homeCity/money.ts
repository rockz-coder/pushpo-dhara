import type { T } from '@/i18n'

/* Pushpodhara: prices in lakh, the way buyers say them. */
const plain = (v: number) => String(+v.toFixed(2))

export const lakh = (v: number, t: T) =>
  v >= 100
    ? t(`৳${plain(v / 100)} crore`, `৳${plain(v / 100)} কোটি`)
    : t(`৳${plain(v)} lakh`, `৳${plain(v)} লাখ`)

export const taka = (v: number) => `৳${Math.round(v).toLocaleString('en-IN')}`

export type Sector = {
  name: string
  state: string
  text: string
  /** lakh taka per katha */
  price: Record<Position, number | null>
  years: number[]
  priceNote: string
}
export type Position = 'south' | 'corner' | 'other' | 'commercial'
export const POSITIONS: Position[] = ['other', 'south', 'corner', 'commercial']
export const positionName = (p: Position, t: T) =>
  ({
    other: t('Residential', 'আবাসিক'),
    south: t('South facing', 'দক্ষিণমুখী'),
    corner: t('Corner', 'কর্নার'),
    commercial: t('Commercial', 'বাণিজ্যিক'),
  })[p]
