'use client'

import React, { useRef, useState } from 'react'

import { useT } from '@/i18n/client'

/* Pushpodhara: the people who lead the company. The first two are larger. A click opens the text. */

export type Person = { name: string; role: string; bio: string; photo: React.ReactNode }

export const People: React.FC<{ items: Person[] }> = ({ items }) => {
  const t = useT()
  const dialog = useRef<HTMLDialogElement>(null)
  const [at, setAt] = useState(0)
  return (
    <>
      <ul className="cp-people">
        {items.map((p, i) => (
          <li key={p.name}>
            <button
              onClick={() => {
                setAt(i)
                dialog.current?.showModal()
              }}
              type="button"
            >
              <span className="cp-face">{p.photo}</span>
              <b>{p.name}</b>
              <small>{p.role}</small>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        aria-label={items[at]?.name}
        className="cp-person"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        ref={dialog}
      >
        {/* every text is in the page, so that search engines can read it */}
        {items.map((p, i) => (
          <div hidden={i !== at} key={p.name}>
            <span className="cp-face">{p.photo}</span>
            <div>
              <h2>{p.name}</h2>
              <p className="ct-state">{p.role}</p>
              {p.bio && <p>{p.bio}</p>}
              <div className="ct-step">
                <button onClick={() => setAt((at - 1 + items.length) % items.length)} type="button">
                  {t('Back', 'আগের জন')}
                </button>
                <button
                  className="next"
                  onClick={() => setAt((at + 1) % items.length)}
                  type="button"
                >
                  {t('Next', 'পরের জন')}
                </button>
              </div>
            </div>
          </div>
        ))}
        <button
          aria-label={t('Close', 'বন্ধ করুন')}
          className="ct-x"
          onClick={() => dialog.current?.close()}
          type="button"
        />
      </dialog>
    </>
  )
}
