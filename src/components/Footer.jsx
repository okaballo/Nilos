import { Link } from 'react-router'
import { email, founder, labelListen } from '../content/site.js'
import { image } from '../lib/image.js'
import { useLang } from '../lib/lang.js'
import { ListenOn } from './ListenOn.jsx'
import { Socials } from './Socials.jsx'

export function Footer() {
  const { lang, t, to } = useLang()
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="footer-about">
          <p>{t.intro}</p>
          <a href={`mailto:${email}`} dir="ltr">{email}</a>
          <Socials />
          <ListenOn name={lang === 'ar' ? 'نيلوس' : 'Nilos'} links={labelListen} />
        </div>
        <nav className="footer-links" aria-label={t.footerNav}>
          <Link to={to('/about')}>{t.about}</Link>
          <Link to={to('/contact')}>{t.contact}</Link>
          <Link to={to('/copyright')}>{t.copyright}</Link>
        </nav>
        <div className="footer-founder">
          <p className="founder-name">{founder[lang]}</p>
          <p>{t.founderRole}</p>
        </div>
      </div>
      <p className="wrap footer-copy">
        © {new Date().getFullYear()} <span translate="no">{lang === 'ar' ? 'نيلوس' : 'Nilos'}</span>. {t.rights}
      </p>
      {/* Still ripple, shared by the half-sunk logo here and the mirrored cover in Featured */}
      <svg className="filter" aria-hidden="true">
        <filter id="ripple" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.09" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="26" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div className="sunk-logo">
        <img src={image('logo')} alt="" width="681" height="590" loading="lazy" />
        <img className="sunk" src={image('logo')} alt="" width="681" height="590" loading="lazy" />
      </div>
    </footer>
  )
}
