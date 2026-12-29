'use client'

import React, { useRef, useState } from 'react'

import { num } from '@/i18n'
import { useLocale, useT } from '@/i18n/client'

/* Pushpodhara: the real photos of the site as a strip: pull it, use the buttons, click for the large photo. */

export const Wall: React.FC<{
  items: { title: string; photo: React.ReactNode; large: React.ReactNode }[]
}> = ({ items }) => {
  const t = useT()
  const locale = useLocale()
  const strip = useRef<HTMLUListElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const hold = useRef<{ x: number; from: number; moved: number } | null>(null)
  const [at, setAt] = useState(0)
  const [big, setBig] = useState<number | null>(null)
  const move = (by: number) => {
    const el = strip.current!
    const to = Math.max(0, Math.min(items.length - 1, at + by))
    const child = el.children[to] as HTMLElement
    el.scrollTo({ left: child.offsetLeft - el.offsetLeft, behavior: 'smooth' })
  }
  return (
    <div className="ct-wallbox">
      <ul
        className="ct-strip"
        onPointerDown={(e) => {
          if (e.pointerType !== 'mouse') return
          hold.current = { x: e.clientX, from: strip.current!.scrollLeft, moved: 0 }
        }}
        onPointerLeave={() => {
          hold.current = null
          strip.current!.classList.remove('pull')
        }}
        onPointerMove={(e) => {
          const h = hold.current
          if (!h) return
          h.moved = Math.max(h.moved, Math.abs(e.clientX - h.x))
          if (h.moved < 6) return
          strip.current!.classList.add('pull')
          strip.current!.scrollLeft = h.from - (e.clientX - h.x)
        }}
        onPointerUp={() => {
          const h = hold.current
          strip.current!.classList.remove('pull')
          // a pull is not a click
          window.setTimeout(() => (hold.current = null))
          if (h && h.moved < 6) hold.current = null
        }}
        onScroll={() => {
          const el = strip.current!
          const x = el.scrollLeft + el.clientWidth * 0.3
          const kids = [...el.children] as HTMLElement[]
          let now = 0
          kids.forEach((k, i) => {
            if (k.offsetLeft - el.offsetLeft <= x) now = i
          })
          if (el.scrollLeft + el.clientWidth > el.scrollWidth - 8) now = items.length - 1
          setAt(now)
        }}
        ref={strip}
      >
        {items.map((x, i) => (
          <li key={x.title}>
            <button
              onClick={(e) => {
                if (hold.current && hold.current.moved > 6) return e.preventDefault()
                setBig(i)
                dialog.current?.showModal()
              }}
              type="button"
            >
              <span className="ct-strip-p">{x.photo}</span>
              <span className="ct-strip-t">{x.title}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="ct-strip-n">
        <span>
          {num(at + 1, locale)} / {num(items.length, locale)}
        </span>
        <button
          aria-label={t('Photo before', 'আগের ছবি')}
          disabled={at === 0}
          onClick={() => move(-1)}
          type="button"
        />
        <button
          aria-label={t('Next photo', 'পরের ছবি')}
          disabled={at === items.length - 1}
          onClick={() => move(1)}
          type="button"
        />
      </div>
      <dialog
        aria-label={big !== null ? items[big].title : undefined}
        className="ct-large"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        onClose={() => setBig(null)}
        onKeyDown={(e) => {
          const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
          if (by) setBig((v) => ((v || 0) + by + items.length) % items.length)
        }}
        ref={dialog}
      >
        {big !== null && (
          <figure>
            <div>{items[big].large}</div>
            <figcaption>{items[big].title}</figcaption>
            <button
              aria-label={t('Close', 'বন্ধ করুন')}
              className="ct-x"
              onClick={() => dialog.current?.close()}
              type="button"
            />
          </figure>
        )}
      </dialog>
    </div>
  )
}
