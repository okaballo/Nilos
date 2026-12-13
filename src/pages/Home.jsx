import { useRef } from 'react'
import { motion, useTransform } from 'motion/react'
import { Link } from 'react-router'
import { latest, top } from '../content/site.js'
import { image } from '../lib/image.js'
import { useLang } from '../lib/lang.js'
import { useIntro } from '../lib/useIntro.js'
import { Water } from '../components/Water.jsx'
import { Artists } from '../components/Artists.jsx'
import { Featured } from '../components/Featured.jsx'
import { Reeds } from '../components/Reeds.jsx'
import { River } from '../components/River.jsx'
import { ArtistForm } from '../components/ArtistForm.jsx'

const rise = (ready, delay) => ({
  initial: { opacity: 0, y: 18 },
  animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
  transition: { type: 'spring', bounce: 0, duration: 0.9, delay },
})

function Hero() {
  const { t, to } = useLang()
  const logo = useRef(null)
  const { playing, arrived, progress } = useIntro(logo)
  const night = useTransform(progress, [0, 0.45], [1, 0])
  return (
    <section className="hero">
      <Water logoRef={logo} progress={progress} />
      {playing && <motion.div className="night" style={{ opacity: night }} />}
      <div className="hero-inner wrap">
        <img ref={logo} className="hero-logo" src={image('logo')} alt="" width="681" height="590" fetchPriority="high" />
        <div className="hero-text">
          <motion.h1 {...rise(arrived, 0.1)}>{t.welcome}</motion.h1>
          <motion.p {...rise(arrived, 0.2)}>{t.intro}</motion.p>
          <motion.div className="actions" {...rise(arrived, 0.3)}>
            <a className="button" href={latest[0].youtube} target="_blank" rel="noreferrer">
              {t.listenLatest} <span className="sr-only">{t.newTab}</span>
            </a>
            <Link className="button quiet" to={to('/#submit')}>{t.submitMusic}</Link>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export function Home() {
  const { lang, t } = useLang()
  const [newest, ...others] = latest
  return (
    <>
      <title>{lang === 'ar' ? 'نيلوس | شركة إنتاج موسيقي مستقلة' : 'Nilos | Independent Record Label'}</title>
      <Hero />

      <section id="artists" className="section" aria-labelledby="artists-title">
        <div className="wrap"><h2 id="artists-title">{t.artists}</h2></div>
        <Artists />
      </section>

      <section id="releases" className="section" aria-labelledby="releases-title">
        <div className="wrap"><h2 id="releases-title">{t.newest}</h2></div>
        <Featured release={newest} />
        <Reeds releases={others} />
      </section>

      <section className="section" aria-labelledby="top-title">
        <div className="wrap section-head">
          <h2 id="top-title">{t.top}</h2>
          <p>{t.topIntro}</p>
        </div>
        <River releases={top} />
      </section>

      <section id="submit" className="section" aria-labelledby="submit-title">
        <ArtistForm />
      </section>
    </>
  )
}
