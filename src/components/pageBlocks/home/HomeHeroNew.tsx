import React from 'react'

import { Media } from '@/components/Media'
import { num, pick } from '@/i18n'
import { getRequestLocale } from '@/i18n/server'
import { getProjectPageData, type PlotCell } from '@/lib/property/pageData'
import { formatTaka } from '@/lib/property/section'
import type { GeHomeHeroBlock, Project } from '@/payload-types'
import { cn } from '@/utilities/ui'

import { ButtonRow } from '../buttons'
import { HeadingText, Paragraphs, asMedia } from '../text'

/* Pushpodhara: new home hero — aerial photo with marked plots and live plot numbers. */

const slugOf = (value: unknown): string | null =>
  value && typeof value === 'object' && 'slug' in value ? ((value as Project).slug ?? null) : null

/** Plots drawn on the demo aerial photo (1440 × 892); the first one is the red plot. */
const PLOTS = [
  '900,549 1010,529 1030,619 915,639',
  '1030,524 1135,507 1158,594 1048,614',
  '1160,502 1265,487 1290,571 1180,589',
  '925,659 1040,639 1060,729 940,751',
]

const pin =
  'absolute z-[3] -translate-x-1/2 whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-bold leading-tight shadow-[0_12px_26px_rgba(0,0,0,.3)]'

export const HomeHeroNew: React.FC<GeHomeHeroBlock> = async (block) => {
  const locale = getRequestLocale()
  const tr = pick(locale)
  const n = (value: number | string) => num(value, locale)
  const img = asMedia(block.image)
  const slug = slugOf(block.featured)
  const data = slug ? await getProjectPageData(slug, false, locale) : null

  // The marked plots carry real plots that are free right now
  const boxes = (data?.plotTabs || []).flatMap((t) => t.rows.flatMap((r) => r.cells))
  const isBox = (c: PlotCell): c is Extract<PlotCell, { kind: 'box' }> => c.kind === 'box'
  const plots = boxes.filter(isBox)
  const count = (status: string) => plots.filter((p) => p.status === status).length
  const free = plots.filter((p) => p.status === 'available')
  const [first, second, third] = free
  const showPlots = !block.hidePlots

  return (
    <section className="relative flex flex-col overflow-hidden bg-ge-navy text-white lg:block lg:h-[760px]">
      {/* photo + drawings share one box that always covers the area, so the plots stay in place */}
      <div className="relative h-[330px] overflow-hidden [container-type:size] sm:h-[420px] lg:absolute lg:inset-0 lg:h-auto">
        <div
          className="absolute left-[var(--x)] top-[calc((100cqh-var(--h))*.6)] h-[var(--h)] w-[var(--w)] [--h:calc(var(--w)*0.6196)] [--w:max(100cqw,calc(100cqh/0.6196))] [--x:calc((100cqw-var(--w))*.95)] lg:[--x:calc((100cqw-var(--w))*.5)]"
        >
          {img && (
            <Media
              fill
              imgClassName="object-cover"
              priority
              resource={img}
              size="(max-width: 1024px) 180vw, 100vw"
            />
          )}
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(43,16,21,.3),transparent_40%)] lg:bg-[linear-gradient(90deg,rgba(43,16,21,.5),rgba(43,16,21,.04)_60%),linear-gradient(0deg,rgba(43,16,21,.35),transparent_40%)]" />
          {showPlots && (
            <>
              <svg
                aria-hidden="true"
                className="absolute inset-0 h-full w-full"
                viewBox="0 0 1440 892"
              >
                <g stroke="#fff" strokeDasharray="7 6" strokeWidth="2">
                  {PLOTS.map((points, i) => (
                    <polygon
                      fill={i === 0 ? 'rgba(215,49,59,.42)' : 'rgba(140,200,110,.32)'}
                      key={points}
                      points={points}
                    />
                  ))}
                </g>
              </svg>
              {first && (
                <div
                  className={cn(pin, '-translate-y-full bg-ge-gold text-white')}
                  style={{ left: '67.0%', top: '58.4%' }}
                >
                  {tr(`Plot ${first.label} · available`, `প্লট ${n(first.label)} · খালি`)}
                  <span className="mt-0.5 block text-xs font-semibold text-white/90">
                    {[first.title, first.price ? n(formatTaka(first.price)) : null]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </div>
              )}
              {second && third && (
                <div
                  className={cn(pin, 'hidden -translate-y-full bg-white text-ge-ink xl:block')}
                  style={{ left: '85.1%', top: '53.7%' }}
                >
                  {tr(
                    `${second.label}, ${third.label} free`,
                    `${n(second.label)}, ${n(third.label)} খালি`,
                  )}
                  <span className="mt-0.5 block text-xs font-semibold text-ge-muted">
                    {second.title === third.title
                      ? second.title
                      : `${second.title} · ${third.title}`}
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <div className="ge-wrap relative z-[4] flex w-full flex-col lg:h-full lg:justify-end">
        {plots.length > 0 && (
          <div className="z-[5] -mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 self-stretch rounded-2xl bg-white px-5 py-4 text-ge-ink shadow-[0_14px_30px_rgba(0,0,0,.25)] sm:gap-x-[22px] sm:self-start lg:absolute lg:right-10 lg:top-[30px] lg:mt-0">
            <p className="m-0 flex w-full items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[.14em] text-ge-gold-ink sm:w-auto sm:border-r sm:border-ge-line sm:py-2 sm:pr-[22px]">
              <span className="h-2 w-2 rounded-full bg-ge-ok shadow-[0_0_0_4px_rgba(31,107,74,.18)]" />
              {tr('Live plot status', 'প্লটের অবস্থা')}
            </p>
            {(
              [
                [count('available'), tr('free', 'খালি')],
                [count('reserved'), tr('held', 'বুকড')],
                [count('sold'), tr('sold', 'বিক্রি')],
              ] as [number, string][]
            ).map(([value, label]) => (
              <p className="m-0" key={label}>
                <span className="ge-disp block text-[26px] leading-tight">{n(value)}</span>
                <span className="block text-xs font-semibold text-ge-muted">{label}</span>
              </p>
            ))}
          </div>
        )}

        <div className="ge-rise pb-12 pt-9 lg:w-[560px] lg:rounded-t-[26px] lg:bg-ge-navy lg:px-[42px] lg:pb-9 lg:pt-10 xl:w-[640px] xl:px-[46px]">
          {block.eyebrow && (
            <p className="m-0 inline-flex items-center gap-3.5 text-[12.5px] font-extrabold uppercase tracking-[.16em] text-ge-gold-light">
              <span className="h-[1.5px] w-[34px] shrink-0 bg-current" />
              {block.eyebrow}
            </p>
          )}
          <h1 className="ge-disp m-0 mt-5 text-[46px] leading-[1.02] sm:text-[60px] xl:text-[68px]">
            <HeadingText goldClass="italic text-ge-gold-light" text={block.heading} />
          </h1>
          {block.tagline && (
            <p className="m-0 mt-3 font-bangla text-[22px] font-semibold leading-snug text-ge-gold-light md:text-[24px]">
              {block.tagline}
            </p>
          )}
          {block.text && (
            <div className="mt-3.5 text-[16px] leading-[1.6] text-white/80">
              <Paragraphs text={block.text} />
            </div>
          )}
          <ButtonRow arrow className="mt-7" dark items={block.buttons} />
        </div>
      </div>
    </section>
  )
}
