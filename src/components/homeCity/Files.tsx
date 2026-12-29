'use client'

import React, { useRef, useState } from 'react'

import { useT } from '@/i18n/client'

/* Pushpodhara: flyer pages and maps: open large, click to come closer, download. */

export type FileItem = {
  title: string
  text: string
  url: string
  width: number
  height: number
  photo: React.ReactNode
}

export const Files: React.FC<{ items: FileItem[] }> = ({ items }) => {
  const t = useT()
  const dialog = useRef<HTMLDialogElement>(null)
  const pane = useRef<HTMLDivElement>(null)
  const hold = useRef<{ x: number; y: number; l: number; t: number; moved: number } | null>(null)
  const [at, setAt] = useState<number | null>(null)
  const [near, setNear] = useState(false)
  const x = at === null ? null : items[at]
  const move = (by: number) => {
    setNear(false)
    setAt((v) => ((v || 0) + by + items.length) % items.length)
  }
  /** come closer around the point that was clicked */
  const zoom = (e: React.MouseEvent) => {
    const el = pane.current!
    const img = el.querySelector('img')!.getBoundingClientRect()
    const [px, py] = [(e.clientX - img.left) / img.width, (e.clientY - img.top) / img.height]
    const next = !near
    setNear(next)
    if (next)
      requestAnimationFrame(() => {
        el.scrollLeft = px * el.scrollWidth - el.clientWidth / 2
        el.scrollTop = py * el.scrollHeight - el.clientHeight / 2
      })
  }
  return (
    <>
      <ul className={`cp-files ${items.length === 1 ? 'one' : ''}`}>
        {items.map((f, i) => (
          <li key={f.title}>
            <button
              onClick={() => {
                setNear(false)
                setAt(i)
                dialog.current?.showModal()
              }}
              type="button"
            >
              <span className="cp-file-p">{f.photo}</span>
              <span className="sr-only">
                {t(`Open large: ${f.title}`, `বড় করে দেখুন: ${f.title}`)}
              </span>
            </button>
            <div>
              <h3>{f.title}</h3>
              {f.text && <p>{f.text}</p>}
              <a className="ct-link" download href={f.url}>
                {t('Download', 'ডাউনলোড')}
              </a>
            </div>
          </li>
        ))}
      </ul>
      <dialog
        aria-label={x?.title}
        className="cp-view"
        onClose={() => setAt(null)}
        onKeyDown={(e) => {
          const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
          if (by && !near && items.length > 1) move(by)
        }}
        ref={dialog}
      >
        {x && (
          <>
            <div
              className={`cp-view-p ${near ? 'near' : ''}`}
              onClick={(e) => {
                if (hold.current && hold.current.moved > 6) return
                if (e.target instanceof HTMLImageElement) zoom(e)
                else dialog.current?.close()
              }}
              onPointerDown={(e) => {
                const el = pane.current!
                hold.current =
                  e.pointerType === 'mouse'
                    ? { x: e.clientX, y: e.clientY, l: el.scrollLeft, t: el.scrollTop, moved: 0 }
                    : null
              }}
              onPointerMove={(e) => {
                const h = hold.current
                if (!h || !e.buttons || !near) return
                h.moved = Math.max(h.moved, Math.abs(e.clientX - h.x) + Math.abs(e.clientY - h.y))
                pane.current!.scrollLeft = h.l - (e.clientX - h.x)
                pane.current!.scrollTop = h.t - (e.clientY - h.y)
              }}
              ref={pane}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- the full file, for zooming */}
              <img
                alt={x.title}
                draggable={false}
                height={x.height}
                key={x.url}
                src={x.url}
                width={x.width}
              />
            </div>
            <div className="cp-view-b">
              <p>{x.title}</p>
              {items.length > 1 && (
                <>
                  <button onClick={() => move(-1)} type="button">
                    {t('Back', 'আগেরটি')}
                  </button>
                  <button onClick={() => move(1)} type="button">
                    {t('Next', 'পরেরটি')}
                  </button>
                </>
              )}
              <button aria-pressed={near} onClick={() => setNear(!near)} type="button">
                {near ? t('Whole picture', 'পুরো ছবি') : t('Closer', 'কাছে')}
              </button>
              <button
                aria-label={t('Close', 'বন্ধ করুন')}
                className="ct-x"
                onClick={() => dialog.current?.close()}
                type="button"
              />
            </div>
          </>
        )}
      </dialog>
    </>
  )
}
