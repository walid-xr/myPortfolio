import { profile } from './config/profile.js'
import { projects } from './config/projects.js'
export function metadata(lang, i, data, domain) {
  const project = projects[i],
    item = data.work[i],
    suffix = project ? '/projects/' + project.slug : ''
  const url = (l) => domain + '/' + l + suffix
  const title = project ? project.name + ' | ' + profile.name : i === -2 ? data.missing : data.title
  const description = item?.description || data.description.replace('{{city}}', profile.city)
  const tags = {
    description,
    robots: i === -2 ? 'noindex' : 'index,follow',
    'og:title': title,
    'og:description': description,
    'og:locale': lang === 'fr' ? 'fr_MA' : 'en_US',
    'og:type': project ? 'article' : 'website',
    'og:image': domain + '/images/' + (project?.images[0] || 'social') + '.webp',
    'twitter:card': 'summary_large_image',
  }
  const links = [
    { rel: 'alternate', hreflang: 'fr', href: url('fr') },
    { rel: 'alternate', hreflang: 'en', href: url('en') },
    { rel: 'alternate', hreflang: 'x-default', href: url('fr') },
  ]
  if (domain && i !== -2) {
    tags['og:url'] = url(lang)
    links.push({ rel: 'canonical', href: url(lang) })
  }
  const person = {
    '@type': 'Person',
    name: profile.name,
    jobTitle: data.roles[0],
    sameAs: [profile.github, profile.linkedin],
    address: { '@type': 'PostalAddress', addressLocality: profile.city, addressCountry: 'MA' },
  }
  const schema = {
    '@context': 'https://schema.org',
    ...(project
      ? {
          '@type': 'SoftwareSourceCode',
          name: project.name,
          description,
          codeRepository: profile.github + '/' + project.repo,
          contributor: person,
        }
      : person),
  }
  return { title, tags, links: i === -2 ? [] : links, schema }
}
export function setMeta(lang, index, data) {
  const meta = metadata(lang, index, data, (import.meta.env.VITE_SITE_URL || '').replace(/\/$/, ''))
  document.title = meta.title
  document.head.querySelectorAll('[data-page]').forEach((el) => el.remove())
  function append(type, attrs, body = '') {
    const el = document.createElement(type)
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v))
    el.dataset.page = ''
    el.textContent = body
    document.head.append(el)
  }
  for (const [k, v] of Object.entries(meta.tags))
    append('meta', { [k.startsWith('og:') ? 'property' : 'name']: k, content: v })
  meta.links.forEach((l) => append('link', l))
  append('script', { type: 'application/ld+json' }, JSON.stringify(meta.schema))
}
