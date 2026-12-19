import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ArrowUpRight, ArrowDown, MapPin, Pause, Play } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { gsap } from 'gsap'
import { CV, Socials } from '../components/Controls'
import Graphics, { supportsGL } from '../components/Graphics'
import { profile } from '../config/profile'

function Sound() {
  const { t } = useTranslation()
  const audio = useRef(),
    [on, set] = useState(false)
  useEffect(
    () => () => {
      audio.current?.close()
    },
    [],
  )
  async function toggle() {
    if (!audio.current) {
      const ctx = (audio.current = new AudioContext())
      const bus = ctx.createGain()
      bus.gain.value = 0
      bus.gain.linearRampToValueAtTime(0.035, ctx.currentTime + 1.5)
      bus.connect(ctx.destination)
      ;[110, 164.81, 220.3, 277.18, 329.63].forEach((freq, i) => {
        const tone = ctx.createOscillator(),
          volume = ctx.createGain(),
          rate = ctx.createOscillator(),
          depth = ctx.createGain()
        rate.frequency.value = 0.045 + 0.014 * i
        depth.gain.value = 0.21
        volume.gain.value = 0.29
        rate.connect(depth).connect(volume.gain)
        tone.frequency.value = freq
        tone.connect(volume).connect(bus)
        tone.start()
        rate.start()
      })
    }
    if (on) await audio.current.suspend()
    else await audio.current.resume()
    set(!on)
  }
  return (
    <button type="button" className="audio" aria-pressed={on} onClick={toggle}>
      <span className="equalizer" aria-hidden="true">
        {[5, 13, 8, 18, 11, 6, 14].map((n, i) => (
          <i key={i} style={{ height: n, animationDelay: i * -0.23 + 's' }} />
        ))}
      </span>
      {t('sound')} {t(on ? 'on' : 'off')}
    </button>
  )
}

export default function Hero(props) {
  const home = useRef()
  const animated = !props.reduced && supportsGL()
  useLayoutEffect(() => {
    const section = home.current
    const scene = section.firstElementChild
    // On pause keep only the sticky distance already travelled, so the controls stay put.
    if (props.paused) {
      const used = scene.getBoundingClientRect().top - section.getBoundingClientRect().top
      section.style.setProperty('--hero-hold', used + 'px')
    } else {
      section.style.removeProperty('--hero-hold')
    }
  }, [props.paused])
  return (
    <section id="home" className={animated ? 'hero-scroll' : undefined} ref={home}>
      <HeroScene {...props} />
    </section>
  )
}

function HeroScene({ paused, setPaused, reduced }) {
  const { t, i18n } = useTranslation()
  const [role, rotate] = useState(0),
    [mark, morph] = useState(false)
  const name = useRef()
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    if (paused || reduced) return
    const timer = setInterval(() => rotate((r) => (r + 1) % 5), 4200)
    return () => clearInterval(timer)
  }, [paused, reduced])
  useEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.from('h1 span', {
        yPercent: 63,
        opacity: 0,
        rotate: 3,
        stagger: 0.036,
        duration: 0.72,
        ease: 'power3.out',
        clearProps: 'all',
      })
    }, name)
    return () => ctx.revert()
  }, [reduced])
  const clock = now.toLocaleTimeString('fr', {
    timeZone: profile.timezone,
    hour: '2-digit',
    minute: '2-digit',
  })
  return (
    <div className="hero">
      <div className={'panorama ' + (mark ? 'show-mark' : '')}>
        {!reduced && <Graphics transform={mark} paused={paused} />}
        {!reduced && !paused && (
          <button
            className="sun-hit"
            type="button"
            aria-label={t(mark ? 'reset' : 'morph')}
            aria-pressed={mark}
            onClick={() => morph(!mark)}
          ></button>
        )}
      </div>
      <div className="frame hero-frame">
        <div className="hero-copy" ref={name}>
          <div className="hello">{t('hello')}</div>
          <h1 aria-label={profile.name}>
            {profile.name
              .toUpperCase()
              .split(' ')
              .map((word, i) => (
                <div key={word} aria-hidden="true">
                  {Array.from(word).map((c, k) => (
                    <span key={k}>{c}</span>
                  ))}
                  {i === 1 && <span className="period">.</span>}
                </div>
              ))}
          </h1>
          <div className="role">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={role}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.23 }}
              >
                {t('roles.' + role)}
              </motion.div>
            </AnimatePresence>
          </div>
          <p>{t('intro')}</p>
          <div className="hero-actions flex items-center">
            <Link to={'/' + i18n.language + '#projects'} className="btn primary magnetic">
              {t('explore')}
              <ArrowUpRight size={20} />
            </Link>
            <CV />
          </div>
          <Socials />
        </div>
        <div className="hero-bottom">
          <div className="place">
            <MapPin size={16} /> {profile.city}, {t('country')} <time>{clock}</time>
          </div>
          <Link to={'/' + i18n.language + '#about'} className="scroll">
            {t('scroll')} <ArrowDown size={16} />
          </Link>
          <div className="flex items-center justify-end gap-4">
            <Sound />
            {!reduced && (
              <button
                className="pause"
                aria-label={t(paused ? 'play' : 'pause')}
                onClick={() => {
                  setPaused(!paused)
                  morph(false)
                }}
              >
                {paused ? <Play size={14} /> : <Pause size={14} />}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
