import { useRef } from 'react'
import { Link, NavLink } from 'react-router'
import { image } from '../lib/image.js'
import { useLang } from '../lib/lang.js'

export function Nav() {
  const { lang, t, to, otherPath } = useLang()
  const menu = useRef(null)
  const close = () => menu.current.hidePopover()
  const links = (
    <>
      <Link to={to('/#artists')} onClick={close}>{t.artists}</Link>
      <Link to={to('/#releases')} onClick={close}>{t.releases}</Link>
      <NavLink to={to('/about')} onClick={close}>{t.about}</NavLink>
    </>
  )
  return (
    <header className="nav">
      <Link className="nav-logo" to={to('/')} aria-label={t.home}>
        <img src={image('logo')} alt="" width="681" height="590" />
      </Link>
      <nav className="nav-links" aria-label={t.nav}>{links}</nav>
      <div className="nav-end">
        <Link className="nav-lang" to={otherPath} lang={lang === 'ar' ? 'en' : 'ar'} preventScrollReset>
          {t.otherLang}
        </Link>
        <Link className="button small nav-submit" to={to('/#submit')}>{t.submitMusic}</Link>
        <button className="icon-button nav-menu-button" type="button" popoverTarget="menu" aria-label={t.menu}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5h16M4 15.5h16" /></svg>
        </button>
      </div>
      <nav ref={menu} id="menu" className="menu" popover="auto" aria-label={t.menu}>
        {links}
        <Link to={to('/#submit')} onClick={close}>{t.submitMusic}</Link>
      </nav>
    </header>
  )
}
