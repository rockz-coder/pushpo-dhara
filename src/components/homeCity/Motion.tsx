'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/*
 * Pushpodhara: parts of the page come up when the visitor reaches them, and the big numbers count once.
 * Without JavaScript, or when the visitor asked for less movement, everything simply stands there.
 */
const WHAT =
  '.ct-head, .ct-who-t, .ct-who-pic, .ct-who dl > div, .ct-show-tabs, .ct-show-b, .ct-plot-pic, .ct-plot-t, .ct-road-pic, .ct-route, .ct-panels > div, .ct-nature-pic, .ct-nature dl > div, .ct-lists > div, .ct-strip > li, .ct-papers dl > div, .ct-said blockquote, .ct-faq details, .ct-visit, .cp-top dl > div, .cp-sectors > li, .cp-prices, .cp-sizes, .cp-rowx, .cp-ledger dl > div, .cp-duo > div > div, .cp-names li, .cp-roads li, .cp-files > li, .cp-steps li, .cp-people > li, .cp-band, .cp-offices, .cp-write, .cp-posts > li'
const BN = '০১২৩৪৫৬৭৮৯'

const count = (el: HTMLElement) => {
  const text = el.textContent || ''
  // only one plain number, like 3,500 or ১৫০ বিঘা; a range (30–100) stays
  const found = text.match(/^([\d,০-৯]+)([^\d০-৯]*)$/)
  if (!found) return
  const bangla = /[০-৯]/.test(found[1])
  const to = Number(found[1].replace(/,/g, '').replace(/[০-৯]/g, (d) => String(BN.indexOf(d))))
  if (!(to > 9)) return
  const t0 = performance.now()
  const run = (now: number) => {
    const k = Math.min(1, (now - t0) / 1400)
    const v = Math.round(to * (1 - (1 - k) ** 3)).toLocaleString('en-US')
    el.textContent = k < 1 ? (bangla ? v.replace(/\d/g, (d) => BN[+d]) : v) + found[2] : text
    if (k < 1) requestAnimationFrame(run)
  }
  requestAnimationFrame(run)
}

export const Motion: React.FC = () => {
  const path = usePathname()
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return
    const all = [...document.querySelectorAll<HTMLElement>(`.ct :is(${WHAT})`)].filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight * 0.95,
    )
    const io = new IntersectionObserver(
      (list) => {
        let i = 0
        for (const e of list) {
          if (!e.isIntersecting) continue
          const el = e.target as HTMLElement
          io.unobserve(el)
          el.style.transitionDelay = `${Math.min(i++, 5) * 90}ms`
          el.classList.add('up')
          el.querySelectorAll<HTMLElement>(':scope > dd, :scope > dt').forEach(count)
          window.setTimeout(() => {
            el.classList.remove('ct-rise', 'up')
            el.style.transitionDelay = ''
          }, 1700)
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    for (const el of all) {
      el.classList.add('ct-rise')
      io.observe(el)
    }
    return () => {
      io.disconnect()
      all.forEach((el) => el.classList.remove('ct-rise', 'up'))
    }
  }, [path])
  return null
}
