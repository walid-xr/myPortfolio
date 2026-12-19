import { useEffect, useLayoutEffect, useState, useRef } from 'react'
import { Link, useLocation } from 'react-router'
import { MotionConfig, useReducedMotion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Header, Intro } from './components/Controls'
import { sections } from './config/profile'
import { projects } from './config/projects'
import Hero from './sections/Hero'
import Content from './sections/Content'
import { Detail } from './sections/Projects'
import { setMeta } from './meta'
gsap.registerPlugin(ScrollTrigger)
export default function App() {
  const { i18n, t } = useTranslation()
  const { pathname, hash, key } = useLocation(),
    prev = useRef(),
    scroller = useRef()
  const [active, highlight] = useState('home'),
    [paused, setPaused] = useState(false)
  const reduced = useReducedMotion(),
    still = reduced || paused
  const [lang, folder, slug, extra] = pathname.slice(1).split('/')
  const index = projects.findIndex((p) => p.slug === slug)
  const home = !folder && ['fr', 'en'].includes(lang)
  const detail = folder === 'projects' && index >= 0 && !extra && ['fr', 'en'].includes(lang)
  useLayoutEffect(() => {
    if (['fr', 'en'].includes(lang)) {
      i18n.changeLanguage(lang)
      document.documentElement.lang = lang
      try {
        localStorage.setItem('locale', lang)
      } catch {
        /* private browsing */
      }
    }
    setMeta(
      i18n.language,
      home ? -1 : detail ? index : -2,
      i18n.getResourceBundle(i18n.language, 'translation'),
    )
  }, [lang, home, detail, index, i18n])
  useLayoutEffect(() => {
    const target = hash.slice(1)
    const changed = prev.current && prev.current.lang !== lang && prev.current.slug === slug
    let frame
    if (!changed) {
      const animate = home && prev.current?.home && !still
      const jump = () => {
        const el = target && document.getElementById(target)
        const y = el
          ? Math.max(
              0,
              el.getBoundingClientRect().top + scrollY - document.querySelector('.mast').offsetHeight,
            )
          : 0
        if (scroller.current) scroller.current.scrollTo(y, { immediate: !animate })
        else window.scrollTo({ top: y, behavior: animate ? 'smooth' : 'instant' })
      }
      frame = requestAnimationFrame(jump)
    }
    prev.current = { lang, slug, home }
    return () => cancelAnimationFrame(frame)
  }, [key, lang, slug, hash, home])
  useEffect(() => {
    let stale = false
    if (!still && matchMedia('(pointer:fine)').matches) {
      import('lenis').then(({ default: Lenis }) => {
        if (!stale)
          scroller.current = new Lenis({
            autoRaf: true,
            lerp: 0.14,
            prevent: (n) => n.localName === 'dialog',
          })
      })
    }
    return () => {
      stale = true
      scroller.current?.destroy()
      scroller.current = null
    }
  }, [still])
  useEffect(() => {
    const update = () => {
      if (!home) {
        highlight('projects')
        return
      }
      const visible = sections.filter(
        (id) => document.getElementById(id)?.getBoundingClientRect().top < innerHeight * 0.37,
      )
      highlight(
        scrollY + innerHeight >= document.documentElement.scrollHeight - 4
          ? 'contact'
          : visible.at(-1) || 'home',
      )
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    if (still) return () => window.removeEventListener('scroll', update)
    const ctx = gsap.context(() => {
      gsap.utils
        .toArray('.reveal')
        .forEach((el) =>
          gsap.from(el, {
            y: 32,
            autoAlpha: 0,
            duration: 0.78,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 94%', once: true },
          }),
        )
      if (home)
        gsap.fromTo(
          '.time-line',
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: '.timeline', start: 'top 75%', end: 'bottom 70%', scrub: true },
          },
        )
    })
    return () => {
      ctx.revert()
      window.removeEventListener('scroll', update)
    }
  }, [still, home, index])
  useEffect(() => {
    if (still || !matchMedia('(hover:hover) and (pointer:fine)').matches) return
    const ring = document.querySelector('.cursor')
    const move = (event) => {
      const { clientX: x, clientY: y } = event
      const button = event.target.closest('.magnetic')
      gsap.to(ring, {
        x,
        y,
        duration: 0.28,
        opacity: event.target.closest('button,a,input,textarea,label,dialog') ? 0 : 0.85,
        overwrite: true,
      })
      if (button) {
        const box = button.getBoundingClientRect()
        gsap.to(button, {
          x: (x - box.left - box.width / 2) * 0.11,
          y: (y - box.top - box.height / 2) * 0.16,
          duration: 0.3,
          overwrite: true,
        })
      }
    }
    const leave = (e) => {
      const button = e.target.closest('.magnetic')
      if (button) gsap.to(button, { x: 0, y: 0, duration: 0.4 })
    }
    document.addEventListener('pointermove', move)
    document.addEventListener('pointerout', leave)
    return () => {
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerout', leave)
      gsap.set(ring, { opacity: 0 })
    }
  }, [still])
  return (
    <MotionConfig reducedMotion={still ? 'always' : 'never'}>
      <div className={still ? 'still' : ''}>
        <a className="skip" href="#main">
          {t('skip')}
        </a>
        <Header active={active} />
        <Intro />
        <main id="main" key={slug || 'index'}>
          {home ? (
            <>
              <Hero {...{ paused, setPaused, reduced }} />
              <Content still={still} />
            </>
          ) : detail ? (
            <Detail index={index} still={still} />
          ) : (
            <div className="frame section">
              <h1>{t('missing')}</h1>
              <Link to={'/' + i18n.language}>{t('nav.home')}</Link>
            </div>
          )}
        </main>
        <div className="cursor" aria-hidden="true" />
      </div>
    </MotionConfig>
  )
}
