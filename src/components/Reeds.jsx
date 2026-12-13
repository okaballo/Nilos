import { useState } from 'react'
import { image } from '../lib/image.js'
import { useLang } from '../lib/lang.js'

// Hovering opens a slice only where they stand side by side. Stacked (same width as in styles.css), it takes a press.
const sideBySide = matchMedia('(min-width: 60.01rem)')

// Tall slices side by side, like reeds on the bank. Opening one shows the whole cover.
export function Reeds({ releases }) {
  const { lang, t, names } = useLang()
  const [open, setOpen] = useState(0)
  const onClick = (e, i) => {
    if (i === open) return // already open: follow the link to YouTube
    e.preventDefault()
    setOpen(i)
    // Slices above may have closed and moved this one, so keep it on screen.
    const slice = e.currentTarget.parentElement
    slice.addEventListener('transitionend', () => slice.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), { once: true })
  }
  return (
    <div className="wrap">
      <ul className="reeds" aria-label={t.moreNew}>
        {releases.map((r, i) => (
          <li key={r.id} data-open={i === open || undefined}>
            <a
              href={r.youtube}
              target="_blank"
              rel="noreferrer"
              onPointerEnter={(e) => e.pointerType === 'mouse' && sideBySide.matches && setOpen(i)}
              onFocus={(e) => e.target.matches(':focus-visible') && setOpen(i)} // keyboard only
              onClick={(e) => onClick(e, i)}
            >
              <img src={image(`releases/${r.id}`)} alt="" width="536" height="335" loading="lazy" draggable="false" />
              <span className="reed-text">
                <strong>{r.title[lang]}</strong>
                <span>{names(r.by)}</span>
                <span className="reed-listen">{t.listen}</span>
              </span>
              <span className="sr-only">{t.newTab}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
