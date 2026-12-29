'use client'

import { usePathname } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'

import { LanguageSwitch } from '@/Header/Component.client'
import { PushpodharaLogo } from '@/components/PushpodharaLogo'
import { Link, useLocale, useT } from '@/i18n/client'
import { telHref } from '@/utilities/linkHref'

/* Pushpodhara: the parts of the home design "City model" that react to the visitor. */

/* ---------------- header ---------------- */

export const CityHeader: React.FC<{
  links: { label: string; url: string }[]
  phone?: string | null
  cta?: { label?: string | null; url?: string | null } | null
}> = ({ links, phone, cta }) => {
  const t = useT()
  const locale = useLocale()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [down, setDown] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const onScroll = () => setDown(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  return (
    <header className={`ct-hd ${open ? 'open' : ''} ${down ? 'down' : ''}`}>
      <Link
        aria-label={t('Pushpodhara Properties, home', 'পুষ্পধারা প্রপার্টিজ, হোম')}
        className="ct-logo"
        href="/"
      >
        <PushpodharaLogo height={54} hideTagline />
      </Link>
      <nav aria-label={t('Main', 'প্রধান মেনু')} id="ct-nav">
        <ul>
          {links.map((l) => (
            <li key={l.url}>
              <Link href={l.url} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="ct-lang">
          <LanguageSwitch locale={locale} pathname={pathname} />
        </div>
      </nav>
      <div className="ct-hd-r">
        {phone && (
          <a className="ct-tel" href={telHref(phone)}>
            {phone}
          </a>
        )}
        {cta?.label && cta.url && (
          <Link className="ct-btn" href={cta.url}>
            {cta.label}
          </Link>
        )}
        <button
          aria-controls="ct-nav"
          aria-expanded={open}
          className="ct-burger"
          onClick={() => setOpen((v) => !v)}
          ref={button}
          type="button"
        >
          {open ? t('Close', 'বন্ধ') : t('Menu', 'মেনু')}
        </button>
      </div>
    </header>
  )
}

/* ---------------- tall photos that open ---------------- */

export const Panels: React.FC<{
  items: { title: string; text: string; photo: React.ReactNode }[]
}> = ({ items }) => {
  const [on, setOn] = useState(0)
  return (
    <div className="ct-panels">
      {items.map((x, i) => (
        <div className={i === on ? 'on' : ''} key={x.title} onMouseEnter={() => setOn(i)}>
          {x.photo}
          <button aria-expanded={i === on} onClick={() => setOn(i)} type="button">
            <h3>{x.title}</h3>
          </button>
          <p>{x.text}</p>
        </div>
      ))}
    </div>
  )
}
