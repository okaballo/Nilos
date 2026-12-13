import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { image } from '../lib/image.js'
import { useLang } from '../lib/lang.js'

// The Nile from Aswan (top) to Khartoum (bottom), traced from real coordinates with the south stretched a little.
const NILE =
  'M905 -40 C890 0 862 20 849 62 C800 170 690 190 587 266 C545 296 530 305 505 331 C430 400 330 470 341 579 ' +
  'C346 690 385 792 470 774 C560 755 600 720 679 697 C780 665 860 590 945 603 ' +
  'C1030 615 1050 680 1069 738 C1085 800 1095 850 1079 900 C1055 990 1010 1030 956 1080 C890 1125 830 1110 804 1150 ' +
  'C780 1190 785 1220 771 1262'
// Blue and White Nile, meeting at Khartoum
const BRANCHES = 'M771 1262 C790 1320 830 1350 850 1440 M771 1262 C750 1320 735 1370 738 1440'

// Where each cataract sits, and where its card goes (on the 1400 x 1430 map)
const STOPS = [
  { star: [849, 62], card: [900, 20] },
  { star: [505, 331], card: [556, 300] },
  { star: [341, 579], card: [0, 500] },
  { star: [679, 697], card: [596, 752] },
  { star: [1069, 738], card: [1100, 690] },
  { star: [804, 1150], card: [880, 1160] },
]
const pct = ([x, y]) => ({ left: `${(x / 1400) * 100}%`, top: `${(y / 1430) * 100}%` })

export function River({ releases }) {
  const map = useRef(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: map, offset: ['start 75%', 'end 85%'] })
  const drawn = useSpring(scrollYProgress, { stiffness: 120, damping: 22 })

  return (
    <div className="river wrap">
      <div className="river-map" ref={map}>
        <svg className="river-line" viewBox="0 0 1400 1430" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="river-fade" x1="0" y1="-40" x2="0" y2="1440" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset=".07" stopColor="#fff" />
              <stop offset=".88" stopColor="#fff" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id="river-mask" maskUnits="userSpaceOnUse" x="0" y="-40" width="1400" height="1480">
              <rect x="0" y="-40" width="1400" height="1480" fill="url(#river-fade)" />
            </mask>
          </defs>
          <g mask="url(#river-mask)">
            <path className="river-bed" d={`${NILE} ${BRANCHES}`} />
            <motion.path className="river-water" d={NILE} style={{ pathLength: still ? 1 : drawn }} />
          </g>
        </svg>
        <ol>
          {releases.map((r, i) => <Stop key={r.id} release={r} stop={STOPS[i]} still={still} />)}
        </ol>
      </div>
    </div>
  )
}

function Stop({ release: r, stop, still }) {
  const { lang, t, names } = useLang()
  const item = useRef(null)
  // Phones only: each stop lights its own stretch of the line as it passes the same height on screen,
  // so together they fill as one river.
  const { scrollYProgress } = useScroll({ target: item, offset: ['start 65%', 'end 65%'] })
  const clipPath = useTransform(scrollYProgress, (p) => `inset(0 0 ${(1 - p) * 100}% 0)`)

  return (
    <li ref={item}>
      <motion.span className="stream" style={{ clipPath: still ? 'none' : clipPath }} />
      <svg className="star" style={pct(stop.star)} viewBox="-12 -12 24 24" aria-hidden="true">
        <path d="M0-12C1.6-3.6 3.6-1.6 12 0 3.6 1.6 1.6 3.6 0 12-1.6 3.6-3.6 1.6-12 0-3.6-1.6-1.6-3.6 0-12z" />
      </svg>
      <a className="release" style={pct(stop.card)} href={r.youtube} target="_blank" rel="noreferrer">
        <img src={image(`releases/${r.id}`)} alt="" width="536" height="335" loading="lazy" />
        <h3>{r.title[lang]}</h3>
        <p>{names(r.by)}</p>
        <span className="sr-only">{t.newTab}</span>
      </a>
    </li>
  )
}
