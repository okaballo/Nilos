import { image } from '../lib/image.js'
import { useLang } from '../lib/lang.js'

export function Featured({ release }) {
  const { lang, t, names } = useLang()
  const other = lang === 'ar' ? 'en' : 'ar'
  const src = image(`releases/${release.id}`)
  return (
    <div className="featured wrap">
      <div className="featured-cover">
        <img src={src} alt="" width="614" height="300" loading="lazy" />
        <img className="mirror" src={src} alt="" width="614" height="300" loading="lazy" />
      </div>
      <div className="featured-text">
        <h3>
          {release.title[lang]} <span lang={other} dir="auto">{release.title[other]}</span>
        </h3>
        <p>{names(release.by)}</p>
        <a className="button" href={release.youtube} target="_blank" rel="noreferrer">
          {t.listen} <span className="sr-only">{t.newTab}</span>
        </a>
      </div>
    </div>
  )
}
