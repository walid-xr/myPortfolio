import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router'
import { Download, ChevronDown, Mail, Menu, X, ArrowUpRight } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { profile, sections } from '../config/profile'

export function Socials() {
  return (
    <div className="socials flex items-center">
      <a href={profile.github} aria-label="GitHub">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 22v-3c-4.2 1.3-4-2-6-2.5M15 22v-3.6c0-1.1-.35-1.8-1-2.4 3.1-.4 6.5-1.6 6.5-6.8 0-1.45-.46-2.58-1.35-3.52.24-.96.21-2.5-.28-3.68-1.45-.04-2.97.68-4.19 1.45a14 14 0 0 0-5.8 0C7.65 2.68 6.13 1.96 4.7 2c-.5 1.18-.54 2.72-.3 3.68A5.15 5.15 0 0 0 3 9.2c0 5.2 3.4 6.4 6.55 6.8A3.5 3.5 0 0 0 9 18.4V22" />
        </svg>
      </a>
      <a href={profile.linkedin} aria-label="LinkedIn">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M3 8h3.7v13H3zM4.8 2a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4M10 8h3.6v1.8h.1c.6-1.1 1.85-2.14 3.9-2.14 3.98 0 4.75 2.6 4.75 6V21h-3.8v-6.5c0-1.85-.28-3.34-2.32-3.34-2.17 0-2.5 1.74-2.5 3.24V21H10z" />
        </svg>
      </a>
      <a href={'mailto:' + profile.email} aria-label="Email">
        <Mail strokeWidth={1.8} />
      </a>
    </div>
  )
}
export function CV({ compact = false }) {
  const { t, i18n } = useTranslation(),
    [open, toggle] = useState(false)
  const el = useRef()
  useEffect(() => {
    if (!open) return
    const outside = (e) => {
      if (!el.current.contains(e.target) || e.key === 'Escape') toggle(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', outside)
    }
  }, [open])
  return (
    <div
      className={'cv ' + (compact ? 'compact' : '')}
      ref={el}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false)
      }}
    >
      <a
        href={profile.cv[i18n.language]}
        download
        aria-label={t('download')}
        onClick={() => toggle(false)}
      >
        {compact ? 'CV' : t('download')}
        <Download size={compact ? 16 : 18} />
      </a>
      {compact && (
        <button aria-expanded={open} aria-label={t('choose')} onClick={() => toggle(!open)}>
          <ChevronDown size={15} />
        </button>
      )}
      {open && (
        <div className="options">
          {Object.keys(profile.cv).map((lang) => (
            <a key={lang} download href={profile.cv[lang]} onClick={() => toggle(false)}>
              {lang === 'fr' ? 'Français' : 'English'}
              <Download size={15} />
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
export function Header({ active }) {
  const { t, i18n } = useTranslation(),
    { pathname, hash } = useLocation(),
    lang = i18n.language
  const header = useRef(),
    dialog = useRef(),
    [opened, set] = useState(false)
  const home = '/' + lang
  const links = sections.map((id) => (
    <Link
      key={id}
      to={home + '#' + id}
      aria-current={active === id ? 'location' : undefined}
      onClick={() => dialog.current?.close()}
    >
      {t('nav.' + id)}
      <ArrowUpRight />
    </Link>
  ))
  useEffect(() => {
    function update() {
      header.current.style.setProperty(
        '--reading',
        scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight),
      )
      header.current.classList.toggle('scrolled', scrollY > 40)
    }
    update()
    window.addEventListener('scroll', update)
    return () => window.removeEventListener('scroll', update)
  }, [])
  const switchTo = (lng) => '/' + lng + pathname.slice(3) + (pathname === home ? '#' + active : hash)
  return (
    <header ref={header} className="mast">
      <div className="frame flex items-center justify-between">
        <Link to={home + '#home'} className="brand" aria-label={'Walid Charoune · ' + t('nav.home')}>
          <img width="70" height="32" src="/wc.svg" alt="WC" />
        </Link>
        <nav className="desktop-links">{links}</nav>
        <div className="flex items-center actions">
          <div className="langs" aria-label={t('language')}>
            {['fr', 'en'].map((l) => (
              <Link key={l} lang={l} aria-current={lang === l ? 'true' : undefined} to={switchTo(l)}>
                {l}
              </Link>
            ))}
          </div>
          <CV compact />
          <button
            className="hamburger"
            aria-label={t('menu')}
            aria-expanded={opened}
            onClick={() => {
              dialog.current.showModal()
              set(true)
            }}
          >
            <Menu />
          </button>
        </div>
      </div>
      <dialog
        className="mobile-nav"
        ref={dialog}
        data-lenis-prevent=""
        onClose={() => set(false)}
        aria-label={t('menu')}
      >
        <div className="frame">
          <div className="flex justify-between items-center">
            <img width="62" src="/wc.svg" alt="WC" />
            <button aria-label={t('close')} onClick={() => dialog.current.close()}>
              <X />
            </button>
          </div>
          <nav>{links}</nav>
          <Socials />
        </div>
      </dialog>
    </header>
  )
}
export function Intro() {
  const { t } = useTranslation()
  const [count, loaded] = useState(0)
  useEffect(() => {
    let active = true
    const logo = new Image()
    logo.src = '/wc.svg'
    const assets = [
      logo.decode(),
      document.fonts.load('700 52px "Space Grotesk Variable"'),
      document.fonts.load('500 16px "Manrope Variable"'),
      document.fonts.load('400 14px "JetBrains Mono"'),
    ]
    assets.forEach((p) =>
      p
        .catch(() => {})
        .then(() => {
          if (active) loaded((n) => n + 1)
        }),
    )
    return () => {
      active = false
    }
  }, [])
  return (
    <AnimatePresence>
      {count < 4 && (
        <motion.div
          aria-hidden="true"
          className="intro"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
        >
          <img src="/wc.svg" width="92" alt="" />
          <span>
            {t('init')} {count * 25}%
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
