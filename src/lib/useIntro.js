import { useEffect, useLayoutEffect, useState } from 'react'
import { animate, useMotionValue } from 'motion/react'

// Once per visit: the logo rises out of the dark water, then the words and the navigation appear.
let played = matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash !== ''

// How far the logo is under water, in logo heights. The waterline sits 0.06 below its resting place.
export const sunk = (progress) => (1 - progress) * 1.06

const place = (logo, progress) => {
  logo.style.translate = `0 ${sunk(progress) * 100}%`
  logo.style.clipPath = progress < 1 ? `inset(0 -10% ${Math.max(0, sunk(progress) - 0.06) * 100}%)` : ''
}

export function useIntro(logoRef) {
  const [playing] = useState(!played)
  const [arrived, setArrived] = useState(!playing)
  const progress = useMotionValue(playing ? 0 : 1)

  useLayoutEffect(() => {
    if (playing) place(logoRef.current, 0)
  }, [playing, logoRef])

  // The navigation lives outside this page, so it waits through an attribute on <html>.
  useLayoutEffect(() => {
    document.documentElement.toggleAttribute('data-intro', !arrived)
    return () => document.documentElement.removeAttribute('data-intro')
  }, [arrived])

  useEffect(() => {
    if (!playing) return
    const logo = logoRef.current
    let motion
    let hurry = false
    let gone = false
    const begin = () => {
      if (gone) return
      played = true
      motion = animate(progress, 1, {
        duration: 2.4,
        ease: [0.45, 0, 0.15, 1],
        onUpdate: (p) => {
          place(logo, p)
          if (p > 0.8) setArrived(true)
        },
      })
      if (hurry) motion.speed = 4
    }
    logo.decode().then(begin, begin)
    // Anyone who touches, types or scrolls does not want to wait.
    const skip = () => {
      hurry = true
      if (motion) motion.speed = 4
    }
    const signs = ['pointerdown', 'keydown', 'wheel', 'touchmove']
    signs.forEach((s) => addEventListener(s, skip, { passive: true }))
    return () => {
      gone = true
      motion?.stop()
      signs.forEach((s) => removeEventListener(s, skip))
    }
  }, [playing, progress, logoRef])

  return { playing, arrived, progress }
}
