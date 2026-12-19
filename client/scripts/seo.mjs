import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { loadEnv } from 'vite'
import { metadata } from '../src/meta.js'
import { projects } from '../src/config/projects.js'
const html = readFileSync('dist/index.html', 'utf8')
const domain = (loadEnv('production', '..').VITE_SITE_URL || '').replace(/\/$/, '')
if (domain && new URL(domain).origin !== domain)
  throw Error('VITE_SITE_URL must be an origin without a path')
const urls = []
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
for (const lang of ['fr', 'en']) {
  const data = JSON.parse(readFileSync('src/locales/' + lang + '.json', 'utf8'))
  for (let i = -1; i < projects.length; i++) {
    const path = '/' + lang + (i >= 0 ? '/projects/' + projects[i].slug : '')
    const { title, tags, links, schema } = metadata(lang, i, data, domain)
    const head = [
      '<title>' + escape(title) + '</title>',
      ...Object.entries(tags).map(
        ([k, v]) =>
          '<meta data-page ' +
          (k.startsWith('og:') ? 'property' : 'name') +
          '="' +
          k +
          '" content="' +
          escape(v) +
          '"/>',
      ),
      ...links.map(
        (l) =>
          '<link data-page ' +
          Object.entries(l)
            .map(([k, v]) => k + '="' + escape(v) + '"')
            .join(' ') +
          '/>',
      ),
      '<script data-page type="application/ld+json">' +
        JSON.stringify(schema).replaceAll('<', '\\u003c') +
        '</script>',
    ].join('\n')
    const doc = html
      .replace('lang="fr"', 'lang="' + lang + '"')
      .replace(/<title>.*?<\/title>/, head)
    const file = 'dist' + path + (process.env.PAGES_CLEAN_URLS === 'true' ? '.html' : '/index.html')
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, doc)
    if (lang === 'fr' && i === -1) writeFileSync('dist/index.html', doc)
    urls.push('<url><loc>' + escape(domain + path) + '</loc></url>')
  }
}
writeFileSync(
  'dist/robots.txt',
  'User-agent: *\nAllow: /\nDisallow: /api/\n' +
    (domain ? 'Sitemap: ' + domain + '/sitemap.xml\n' : ''),
)
writeFileSync(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.join('\n') +
    '\n</urlset>',
)
