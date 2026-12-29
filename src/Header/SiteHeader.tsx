'use client'

import { usePathname } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'

import { PushpodharaLogo } from '@/components/PushpodharaLogo'
import { pathFor, stripLocale } from '@/i18n'
import { Link, useLocale, useT } from '@/i18n/client'
import { telHref } from '@/utilities/linkHref'

/*
 * Pushpodhara: a floating white petal. It unfolds: under "Pushpo Eco City" the three sectors in
 * pictures, under "Company" its pages, on a phone the whole menu. Styles: site-header.css.
 */

export type MenuItem = {
  label: string
  url: string
  text: string
  links: { label: string; url: string; text: string; photo: React.ReactNode }[]
}
type Open = number | 'menu' | null

export const SiteHeader: React.FC<{
  items: MenuItem[]
  phone?: string | null
  cta?: { label?: string | null; url?: string | null } | null
}> = ({ items, phone, cta }) => {
  const t = useT()
  const locale = useLocale()
  const pathname = usePathname() || '/'
  const here = stripLocale(pathname)
  const other = locale === 'bn' ? 'en' : 'bn'
  const [open, setOpen] = useState<Open>(null)
  /** stays while the panel folds up */
  const [shown, setShown] = useState<Open>(null)
  const [height, setHeight] = useState(0)
  const [part, setPart] = useState<number | null>(null)
  const [down, setDown] = useState(false)
  const root = useRef<HTMLElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const menu = useRef<HTMLButtonElement>(null)
  const wait = useRef(0)

  const show = (to: Open) => {
    window.clearTimeout(wait.current)
    setOpen(to)
    if (to !== null) setShown(to)
  }
  /** with a mouse the panel opens and closes a moment later, so passing over it does nothing */
  const soon = (to: Open, ms: number) => {
    window.clearTimeout(wait.current)
    wait.current = window.setTimeout(() => show(to), ms)
  }

  // a new page: everything folded
  const [was, setWas] = useState(pathname)
  if (was !== pathname) {
    setWas(pathname)
    setOpen(null)
    setPart(null)
  }

  useEffect(() => {
    const onScroll = () => setDown(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const size = new ResizeObserver(([e]) => setHeight(e.contentRect.height))
    size.observe(inner.current!)
    return () => {
      window.removeEventListener('scroll', onScroll)
      size.disconnect()
      window.clearTimeout(wait.current)
    }
  }, [])
  useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (open === 'menu') menu.current?.focus()
      else root.current?.querySelector<HTMLElement>(`[data-item="${open}"]`)?.focus()
      setOpen(null)
    }
    const lock = open === 'menu'
    window.addEventListener('keydown', onKey)
    if (lock) document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      if (lock) document.documentElement.style.overflow = ''
    }
  }, [open])

  const isHere = (x: MenuItem) =>
    here === x.url || x.links.some((l) => l.url === here) || here.startsWith(`${x.url}/`)
  const language = (
    <a
      className="sh-lang"
      href={pathFor(pathname, other)}
      hrefLang={other}
      lang={other}
      onClick={(e) => {
        document.cookie = `lang=${other}; path=/; max-age=31536000; samesite=lax`
        // the same place on the page
        e.currentTarget.href = pathFor(pathname, other) + location.search + location.hash
      }}
    >
      {other === 'bn' ? 'বাংলা' : 'English'}
    </a>
  )
  const call = phone ? (
    <a aria-label={t(`Call ${phone}`, `ফোন করুন ${phone}`)} className="sh-tel" href={telHref(phone)}>
      <svg aria-hidden fill="none" height="20" viewBox="0 0 24 24" width="20">
        <path
          d="M5 3.5h3.6l1.7 4.6-2.2 1.6a12.5 12.5 0 0 0 6.2 6.2l1.6-2.2 4.6 1.7V19a2 2 0 0 1-2.2 2A16.6 16.6 0 0 1 3 5.7a2 2 0 0 1 2-2.2Z"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="1.7"
        />
      </svg>
      <span>{phone}</span>
    </a>
  ) : null

  return (
    <>
      <div className={`sh-shade ${open !== null ? 'on' : ''}`} onClick={() => show(null)} />
      <header
        className={`sh ${open !== null ? 'open' : ''} ${down ? 'down' : ''}`}
        onBlur={(e) => {
          if (typeof open === 'number' && !e.currentTarget.contains(e.relatedTarget as Node | null))
            if (e.relatedTarget) show(null)
        }}
        onPointerLeave={(e) =>
          e.pointerType === 'mouse' && typeof open === 'number' && soon(null, 260)
        }
        ref={root}
      >
        <div className="sh-bar">
          <Link
            aria-label={t('Pushpodhara Properties, home', 'পুষ্পধারা প্রপার্টিজ, হোম')}
            className="sh-logo"
            href="/"
          >
            <PushpodharaLogo height={50} hideTagline />
          </Link>
          <nav aria-label={t('Main', 'প্রধান মেনু')} className="sh-nav">
            <ul>
              {items.map((x, i) => (
                <li
                  className={`${isHere(x) ? 'here' : ''} ${open === i ? 'on' : ''}`}
                  key={x.url}
                  onPointerEnter={(e) =>
                    e.pointerType === 'mouse' && soon(x.links.length ? i : null, 110)
                  }
                >
                  <Link
                    aria-current={here === x.url ? 'page' : undefined}
                    href={x.url}
                    onClick={() => show(null)}
                  >
                    {x.label}
                  </Link>
                  {!!x.links.length && (
                    <button
                      aria-controls="sh-more"
                      aria-expanded={open === i}
                      aria-label={t(`More: ${x.label}`, `আরও: ${x.label}`)}
                      data-item={i}
                      onClick={() => show(open === i ? null : i)}
                      type="button"
                    />
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className="sh-side">
            {language}
            {call}
          </div>
          {cta?.label && cta.url && (
            <Link className="sh-cta" href={cta.url}>
              {cta.label}
            </Link>
          )}
          <button
            aria-controls="sh-more"
            aria-expanded={open === 'menu'}
            className="sh-menu"
            onClick={() => show(open === 'menu' ? null : 'menu')}
            ref={menu}
            type="button"
          >
            <span className="sr-only">
              {open === 'menu' ? t('Close the menu', 'মেনু বন্ধ করুন') : t('Menu', 'মেনু')}
            </span>
            <i />
          </button>
        </div>

        <div
          className="sh-more"
          id="sh-more"
          inert={open === null}
          style={{ height: open === null ? 0 : height }}
        >
          <div ref={inner}>
            {items.map((x, i) =>
              x.links.length ? (
                <div
                  className="sh-panel"
                  hidden={shown !== i}
                  key={x.url}
                  onPointerEnter={() => window.clearTimeout(wait.current)}
                >
                  <div className="sh-panel-t">
                    <p>{x.label}</p>
                    {x.text && <p>{x.text}</p>}
                    {!x.links.some((l) => l.url === x.url) && (
                      <Link className="ct-link" href={x.url}>
                        {t('See all of it', 'পুরোটা দেখুন')}
                      </Link>
                    )}
                  </div>
                  <ul className={x.links.some((l) => l.photo) ? 'photos' : ''}>
                    {x.links.map((l) => (
                      <li className={l.photo ? 'photo' : ''} key={l.url}>
                        <Link
                          aria-current={here === l.url ? 'page' : undefined}
                          href={l.url}
                          onClick={() => show(null)}
                        >
                          {l.photo && <span className="sh-photo">{l.photo}</span>}
                          <b>{l.label}</b>
                          {l.text && <small>{l.text}</small>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null,
            )}
            <div className="sh-all" hidden={shown !== 'menu'}>
              <ul>
                {items.map((x, i) => (
                  <li className={part === i ? 'on' : ''} key={x.url}>
                    <div>
                      <Link href={x.url} onClick={() => show(null)}>
                        {x.label}
                      </Link>
                      {!!x.links.length && (
                        <button
                          aria-expanded={part === i}
                          aria-label={t(`More: ${x.label}`, `আরও: ${x.label}`)}
                          onClick={() => setPart(part === i ? null : i)}
                          type="button"
                        />
                      )}
                    </div>
                    {part === i && (
                      <ul>
                        {x.links.map((l) => (
                          <li key={l.url}>
                            <Link href={l.url} onClick={() => show(null)}>
                              {l.photo && <span className="sh-photo">{l.photo}</span>}
                              <span>
                                <b>{l.label}</b>
                                {l.text && <small>{l.text}</small>}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
              <div className="sh-all-b">
                {cta?.label && cta.url && (
                  <Link className="ct-btn" href={cta.url} onClick={() => show(null)}>
                    {cta.label}
                  </Link>
                )}
                {phone && <a href={telHref(phone)}>{phone}</a>}
                {language}
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  )
}
