import { Link } from 'react-router'
import { email, founder } from '../content/site.js'
import { useLang } from '../lib/lang.js'
import { Socials } from '../components/Socials.jsx'

function Page({ title, children }) {
  return (
    <article className="page wrap">
      <title>{`${title} | Nilos`}</title>
      <h1>{title}</h1>
      <div className="prose">{children}</div>
    </article>
  )
}

const Email = () => <a className="link" href={`mailto:${email}`} dir="ltr">{email}</a>

export function About() {
  const { lang, t } = useLang()
  return (
    <Page title={t.about}>
      {t.aboutBody.map((p) => <p key={p}>{p}</p>)}
      <p className="signature"><strong>{founder[lang]}</strong>{t.founderRole}</p>
    </Page>
  )
}

export function Copyright() {
  const { t } = useLang()
  const [owned, permission, ask] = t.copyrightBody
  return (
    <Page title={t.copyright}>
      <p>{owned}</p>
      <p>{permission}</p>
      <p>{ask} <Email /></p>
    </Page>
  )
}

export function Contact() {
  const { t, to } = useLang()
  return (
    <Page title={t.contact}>
      <p>{t.contactBody}</p>
      <p className="big-email"><Email /></p>
      <Socials />
      <p><Link className="button" to={to('/#submit')}>{t.submitMusic}</Link></p>
    </Page>
  )
}

export function NotFound() {
  const { t, to } = useLang()
  return (
    <Page title={t.notFound}>
      <p>{t.notFoundBody}</p>
      <p><Link className="button" to={to('/')}>{t.backHome}</Link></p>
    </Page>
  )
}
