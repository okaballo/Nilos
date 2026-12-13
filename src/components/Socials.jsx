import { socials } from '../content/site.js'
import { useLang } from '../lib/lang.js'

const icons = {
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="16.9" cy="7.1" r=".6" fill="currentColor" />
    </>
  ),
  youtube: (
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="m10.2 9.2 5 2.8-5 2.8z" fill="currentColor" />
    </>
  ),
  tiktok: <path d="M13.5 3.5v11.8a3.6 3.6 0 1 1-3.6-3.6M13.5 3.5c.3 2.8 2.2 4.6 5 4.8" />,
  facebook: <path d="M13.2 20.5v-12c0-1.7.9-2.7 2.6-2.7h1.7M9.2 12h7" />,
}

export function Socials() {
  const { t } = useLang()
  return (
    <ul className="socials" aria-label={t.followUs}>
      {socials.map((s) => (
        <li key={s.id}>
          <a className="icon-button" href={s.url} target="_blank" rel="noreferrer" aria-label={`${s.name} ${t.newTab}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">{icons[s.id]}</svg>
          </a>
        </li>
      ))}
    </ul>
  )
}
