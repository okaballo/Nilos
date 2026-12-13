import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from 'motion/react'
import { artists } from '../content/site.js'
import { image } from '../lib/image.js'
import { useLang } from '../lib/lang.js'
import { ListenOn } from './ListenOn.jsx'

const COUNT = artists.length
const STEP = 0.84 // distance between photos, in photo widths
const mod = (n) => ((n % COUNT) + COUNT) % COUNT

// Photos float past like boats on a river bend: the middle one faces you, the others turn and drift back.
// `position` counts photos and never wraps, so the loop has no end in either direction.
export function Artists() {
  const { lang, t } = useLang()
  const stage = useRef(null)
  const position = useMotionValue(0)
  const spread = useMotionValue(0)
  const target = useRef(0)
  const dragged = useRef(false)
  const still = useReducedMotion()
  const seen = useInView(stage, { once: true, amount: 0.35 })
  const [active, setActive] = useState(0)
  const side = lang === 'ar' ? -1 : 1

  useMotionValueEvent(position, 'change', (v) => setActive(mod(Math.round(v))))

  useEffect(() => {
    if (seen) animate(spread, 1, still ? { duration: 0 } : { type: 'spring', bounce: 0, duration: 1.1 })
  }, [seen, still, spread])

  const settle = (to, velocity = 0) => {
    target.current = to
    animate(position, to, still ? { duration: 0 } : { type: 'spring', bounce: velocity ? 0.15 : 0, duration: 0.6, velocity })
  }
  const go = (step) => settle(target.current + step)
  const perPixel = () => -side / (stage.current.querySelector('li').offsetWidth * STEP)

  // Sideways trackpad scrolling. Needs a non-passive listener to keep the browser from swiping back.
  useEffect(() => {
    const el = stage.current
    let rest
    const onWheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      position.stop()
      position.set(position.get() - e.deltaX * perPixel())
      clearTimeout(rest)
      rest = setTimeout(() => settle(Math.round(position.get())), 90)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      clearTimeout(rest)
      el.removeEventListener('wheel', onWheel)
    }
    // Not on every render: that would cancel `rest` and leave a photo stuck half-way.
  }, [side, still])

  const onKeyDown = (e) => {
    const step = { ArrowRight: side, ArrowLeft: -side }[e.key]
    if (!step) return
    e.preventDefault()
    go(step)
  }

  return (
    <div className="artists" role="group" aria-label={t.artists} onKeyDown={onKeyDown}>
      <motion.ul
        ref={stage}
        className="stage"
        onPointerDownCapture={() => (dragged.current = false)}
        onPanStart={() => {
          dragged.current = true
          position.stop()
        }}
        onPan={(_, { delta }) => position.set(position.get() + delta.x * perPixel())}
        onPanEnd={(_, { velocity }) => {
          const speed = velocity.x * perPixel()
          const carry = Math.max(-1, Math.min(1, speed * 0.18)) // a hard flick moves one photo further, not five
          settle(Math.round(position.get() + carry), speed)
        }}
      >
        {artists.map((a, i) => (
          <Boat
            key={a.id}
            artist={a}
            name={a.name[lang]}
            index={i}
            side={side}
            position={position}
            spread={spread}
            current={i === active}
            onSelect={() => {
              if (dragged.current) return
              const away = mod(i - target.current)
              go(away > COUNT / 2 ? away - COUNT : away)
            }}
          />
        ))}
      </motion.ul>
      <div className="artist-bar wrap">
        <Arrow label={t.prev} onClick={() => go(-1)} path="M14.5 5.5 8 12l6.5 6.5" />
        <div className="artist-name" aria-live="polite">
          <motion.h3
            key={`${active}${lang}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.45 }}
          >
            {artists[active].name[lang]}
          </motion.h3>
        </div>
        <Arrow label={t.next} onClick={() => go(1)} path="M9.5 5.5 16 12l-6.5 6.5" />
      </div>
      <ListenOn name={artists[active].name[lang]} links={artists[active].listen} />
    </div>
  )
}

function Boat({ artist, name, index, side, position, spread, current, onSelect }) {
  // How far this photo is from the middle, from -COUNT/2 to COUNT/2
  const offset = useTransform(position, (p) => mod(index - p + COUNT / 2) - COUNT / 2)
  const transform = useTransform([offset, spread], ([o, s]) => {
    const x = o * side * s
    const far = Math.abs(x)
    return (
      `perspective(1500px) translateX(${x * STEP * 100}%) translateY(${far * far * 4}%) ` +
      `translateZ(${-far * 190}px) rotateY(${-x * 24}deg) rotateZ(${x * 2.5}deg)`
    )
  })
  // Fades out before it jumps from one end of the loop to the other
  const opacity = useTransform(offset, (o) => Math.min(1, Math.max(0, (COUNT / 2 - 0.1 - Math.abs(o)) * 1.7)))
  const zIndex = useTransform(offset, (o) => 10 - Math.round(Math.abs(o) * 2))
  const shade = useTransform(offset, (o) => Math.min(0.55, Math.abs(o) * 0.45))
  const src = image(`artists/${artist.id}`)
  const [width, height] = artist.size

  return (
    <motion.li style={{ transform, opacity, zIndex }}>
      <button type="button" aria-label={name} aria-current={current} onClick={onSelect}>
        <img src={src} alt="" width={width} height={height} loading="lazy" draggable="false" />
        <motion.span className="shade" style={{ opacity: shade }} />
      </button>
      <img className="wake" src={src} alt="" width={width} height={height} loading="lazy" draggable="false" />
    </motion.li>
  )
}

function Arrow({ label, onClick, path }) {
  return (
    <button className="icon-button arrow" type="button" aria-label={label} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={path} /></svg>
    </button>
  )
}
