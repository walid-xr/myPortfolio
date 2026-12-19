import { useState, useRef } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowRight,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { projects } from '../config/projects'
import { profile } from '../config/profile'
import { Socials } from '../components/Controls'

function Preview({ project, copy, still }) {
  const { t } = useTranslation(),
    dialog = useRef()
  const [idx, set] = useState(0)
  const move = (e) => {
    if (still || e.pointerType === 'touch') return
    const b = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty(
      '--ry',
      ((e.clientX - b.left - b.width * 0.5) / b.width) * 24 + 'deg',
    )
    e.currentTarget.style.setProperty(
      '--rx',
      ((b.top + b.height * 0.5 - e.clientY) / b.height) * 20 + 'deg',
    )
  }
  const image = '/images/' + project.images[idx] + '.webp'
  const controls = project.images.length > 1 && (
    <div className="arrows">
      <button
        aria-label={t('previous')}
        onClick={() => set((idx + project.images.length - 1) % project.images.length)}
      >
        <ChevronLeft />
      </button>
      <span>
        0{idx + 1} / 0{project.images.length}
      </span>
      <button aria-label={t('following')} onClick={() => set((idx + 1) % project.images.length)}>
        <ChevronRight />
      </button>
    </div>
  )
  return (
    <div
      className={'preview ' + project.slug}
      onPointerMove={move}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty('--rx')
        e.currentTarget.style.removeProperty('--ry')
      }}
    >
      <button
        aria-label={t('zoom') + ' · ' + project.name}
        className="open"
        onClick={() => dialog.current.showModal()}
      >
        <span className={project.mobile ? 'phone' : 'computer'}>
          <img key={idx} src={image} alt={copy.captions[idx]} loading="lazy" />
        </span>
        <Maximize2 size={20} />
      </button>
      {controls}
      <dialog
        ref={dialog}
        aria-label={project.name + ' · ' + t('images')}
        data-lenis-prevent=""
        onClick={(e) => {
          if (e.currentTarget === e.target) dialog.current.close()
        }}
      >
        <button className="close" onClick={() => dialog.current.close()} aria-label={t('close')}>
          <X />
        </button>
        <img src={image} alt={copy.captions[idx]} loading="lazy" />
        <p>{copy.captions[idx]}</p>
        {controls}
      </dialog>
    </div>
  )
}
function Tags({ project }) {
  return (
    <div className="tags">
      {project.tags.map((s) => (
        <span key={s}>{s}</span>
      ))}
    </div>
  )
}
function Sources({ project }) {
  const { t } = useTranslation()
  return (
    <div className="sources">
      <a href={profile.github + '/' + project.repo}>
        GitHub <ArrowUpRight size={17} />
      </a>
      {Object.entries(project.links).map(([type, href]) => (
        <a key={type} href={href}>
          {t(type)} <ArrowUpRight size={17} />
        </a>
      ))}
    </div>
  )
}
export function Projects({ still }) {
  const { t, i18n } = useTranslation()
  return (
    <section id="projects" className="section frame">
      <h2 className="reveal">
        {t('projects')}
        <em>.</em>
      </h2>
      {projects.map((project, i) => {
        const copy = t('work.' + i, { returnObjects: true })
        return (
          <article className="project reveal" key={project.slug}>
            <Preview {...{ project, copy, still }} />
            <div>
              <span className="tag">
                0{i + 1} / {copy.type}
              </span>
              <h3>{project.name}</h3>
              <p>{copy.description}</p>
              <Tags project={project} />
              <Link className="btn magnetic" to={'/' + i18n.language + '/projects/' + project.slug}>
                {t('more')} <ArrowUpRight size={18} />
              </Link>
              <Sources project={project} />
            </div>
          </article>
        )
      })}
    </section>
  )
}
export function Detail({ index, still }) {
  const { t, i18n } = useTranslation(),
    project = projects[index],
    next = projects[(index + 1) % projects.length]
  const copy = t('work.' + index, { returnObjects: true })
  return (
    <article className="frame detail">
      <Link className="textlink" to={'/' + i18n.language + '#projects'}>
        <ArrowLeft size={18} /> {t('all')}
      </Link>
      <h1>
        {project.name}
        <em>.</em>
      </h1>
      <span className="tag">{copy.type}</span>
      <div className="summary">
        <Preview {...{ project, copy, still }} />
        <div>
          <h2>{t('overview')}</h2>
          <p>{copy.description}</p>
          <Tags project={project} />
          <Sources project={project} />
        </div>
      </div>
      {['problem', 'solution', 'contribution', 'architecture', 'features'].map((k) => (
        <div className="double detail-row reveal" key={k}>
          <h2>{t(k)}</h2>
          {k === 'features' ? (
            <ul>
              {copy.features.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          ) : (
            <p>{copy[k]}</p>
          )}
        </div>
      ))}
      <div className="gallery reveal">
        <h2>{t('images')}</h2>
        {project.images.map((name, i) => (
          <figure key={name}>
            <a href={'/images/' + name + '.webp'}>
              <img loading="lazy" src={'/images/' + name + '.webp'} alt={copy.captions[i]} />
            </a>
            <figcaption>{copy.captions[i]}</figcaption>
          </figure>
        ))}
      </div>
      <Link className="next" to={'/' + i18n.language + '/projects/' + next.slug}>
        <span className="tag">{t('next')}</span>
        {next.name}
        <ArrowRight />
      </Link>
      <Socials />
    </article>
  )
}
