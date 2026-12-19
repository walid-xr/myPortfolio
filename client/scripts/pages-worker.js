import { createGithub } from '../../server/services/github.js'
import { createPagesContact } from './pages-contact.js'

// Fetch only the public project selection, without credentials.
const github = createGithub({ env: {} })
const contact = createPagesContact()

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname
    if (!path.startsWith('/api/')) return env.ASSETS.fetch(request)
    if (path === '/api/contact') return contact(request)
    if (path !== '/api/github') return Response.json({ code: 'unavailable' }, { status: 404 })
    if (request.method !== 'GET')
      return new Response(null, { status: 405, headers: { Allow: 'GET' } })
    const data = await github()
    return Response.json(data, {
      headers: { 'Cache-Control': data.fallback ? 'public, max-age=60' : 'public, max-age=900' },
    })
  },
}
