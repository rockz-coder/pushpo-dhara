'use client'

import React, { useState } from 'react'

/* Pushpodhara: tall photos that open. */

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
