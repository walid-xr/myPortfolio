import { useState } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'motion/react'
import {
  Plus,
  Minus,
  ArrowUpRight,
  PanelsTopLeft,
  Server,
  Layers,
  Smartphone,
  Bot,
  Workflow,
  Database,
  Container,
} from 'lucide-react'
import Location from '../components/Location'
import { CV } from '../components/Controls'
import Graphics from '../components/Graphics'
import { groups, services, related, logos } from '../config/skills'
import { projects } from '../config/projects'
import { experience } from '../config/experience'
import { profile } from '../config/profile'
import { Projects } from './Projects'
import Contact from './Contact'
import Github from './Github'

function About() {
  const { t } = useTranslation()
  return (
    <section id="about" className="section frame about double">
      <div className="reveal">
        <h2>
          {t('about', { city: profile.city })}
          <em>.</em>
        </h2>
        <Location />
      </div>
      <div className="bio reveal">
        {t('bio', { returnObjects: true, city: profile.city }).map((text) => (
          <p key={text}>
            {text.split(/(MERN|Flutter|n8n)/g).map((s, i) => (i % 2 ? <strong key={s}>{s}</strong> : s))}
          </p>
        ))}
        <CV />
      </div>
    </section>
  )
}
const serviceIcons = [PanelsTopLeft, Server, Layers, Smartphone, Bot, Workflow, Database, Container]
function Expertise({ still }) {
  const { t } = useTranslation()
  const [current, set] = useState(0)
  const terms = t('terms', { returnObjects: true })
  return (
    <section id="expertise" className="section frame">
      <div className="double">
        <h2 className="reveal">
          {t('expertise')}
          <em>.</em>
        </h2>
        <div className="reveal">
          {services.map((tags, i) => {
            const Icon = serviceIcons[i],
              active = current === i
            return (
              <div className={'service ' + (active ? 'expanded' : '')} key={i}>
                <h3>
                  <button
                    aria-expanded={active}
                    aria-controls={'info' + i}
                    onClick={() => set(active ? -1 : i)}
                  >
                    <Icon strokeWidth={1.5} />
                    {t('service.' + i + '.0')}
                    {active ? <Minus /> : <Plus />}
                  </button>
                </h3>
                <div id={'info' + i}>
                  <AnimatePresence initial={false}>
                    {active && (
                      <motion.div
                        key={i}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: still ? 0 : 0.3 }}
                      >
                        <p>{t('service.' + i + '.1')}</p>
                        <div className="tags">
                          {tags.map((name, j) => (
                            <motion.span
                              key={name}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: j * 0.045 }}
                            >
                              {terms[name] || name}
                            </motion.span>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <Skills still={still} />
    </section>
  )
}
function Skills({ still }) {
  const { t, i18n } = useTranslation()
  const [group, change] = useState(0),
    [active, select] = useState(0)
  const items = groups[group],
    key = items[active],
    project = projects[related(key)]
  const terms = t('terms', { returnObjects: true })
  return (
    <div className="toolkit reveal">
      <h3>{t('skills')}</h3>
      <div className="filters">
        {t('categories', { returnObjects: true }).map((label, i) => (
          <button
            key={label}
            aria-pressed={group === i}
            onClick={() => {
              change(i)
              select(0)
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="tools-layout">
        <div className="skill-list">
          {items.map((name, i) => (
            <button key={name} onClick={() => select(i)} aria-pressed={active === i}>
              <img
                loading="lazy"
                src={'/icons/' + (logos[name] || 'code') + '.svg'}
                width="23"
                height="23"
                alt=""
              />
              {terms[name] || name}
            </button>
          ))}
        </div>
        <div className="model">
          {!still && <Graphics orbit items={items} select={select} active={active} />}
        </div>
        <div aria-live="polite" className="skill-info">
          <span className="tag">{t('categories.' + group)}</span>
          <h4>{terms[key] || key}</h4>
          <p>{t('explain.' + group + '.' + active)}</p>
          {project && (
            <Link
              to={'/' + i18n.language + '/projects/' + project.slug}
              className="textlink"
              aria-label={t('related') + ' · ' + project.name}
            >
              {project.name} <ArrowUpRight size={17} />
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
function Experience() {
  const { t } = useTranslation()
  return (
    <section id="experience" className="frame section double">
      <div>
        <h2 className="reveal">
          {t('experience')}
          <em>.</em>
        </h2>
        <div className="languages">
          {t('languages')
            .split(' / ')
            .map((s) => (
              <div key={s}>{s}</div>
            ))}
        </div>
      </div>
      <div className="timeline">
        <div className="time-line" />
        {experience.map((e) => (
          <article className="reveal" key={e.role}>
            <span className="tag">
              {e.place ? e.place + ', ' : ''}
              {t('country')}
            </span>
            <h3>{e.name}</h3>
            <p className="position">{t(e.role)}</p>
            {e.role === 'support' && <p>{t('tasks')}</p>}
          </article>
        ))}
      </div>
    </section>
  )
}
export default function Content({ still }) {
  return (
    <>
      <About />
      <Expertise still={still} />
      <Projects still={still} />
      <Experience />
      <Github />
      <Contact />
    </>
  )
}
