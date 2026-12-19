import { writeFileSync } from 'node:fs'
import { build } from 'vite'

process.env.VITE_SITE_URL = 'https://walidcharoune.pages.dev'
process.env.VITE_API_URL = ''
process.env.VITE_CONTACT_MODE = 'formsubmit'
process.env.VITE_PUBLIC_GITHUB_FALLBACK = 'true'
process.env.PAGES_CLEAN_URLS = 'true'
await build()
await import('./seo.mjs')

// Bundle the two Pages endpoints separately from the browser code.
await build({
  configFile: false,
  publicDir: false,
  build: {
    emptyOutDir: false,
    lib: { entry: 'scripts/pages-worker.js', formats: ['es'], fileName: () => '_worker.js' },
  },
})
writeFileSync('dist/_routes.json', JSON.stringify({ version: 1, include: ['/api/*'], exclude: [] }))
