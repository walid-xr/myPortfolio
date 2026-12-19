import { contactSchema } from '../../server/services/contact-schema.js'
import { profile } from '../src/config/profile.js'

const origin = 'https://walidcharoune.pages.dev'
const maxBytes = 16 * 1024
const windowMs = 15 * 60 * 1000

// Count bytes as they arrive, including when there is no Content-Length.
async function readBody(request) {
  if (Number(request.headers.get('Content-Length')) > maxBytes) return null
  const reader = request.body?.getReader()
  if (!reader) throw Error('Missing form data')
  const bytes = new Uint8Array(maxBytes)
  let size = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (size + value.length > maxBytes) {
      await reader.cancel()
      return null
    }
    bytes.set(value, size)
    size += value.length
  }
  return contactSchema.safeParse(JSON.parse(new TextDecoder().decode(bytes.subarray(0, size))))
}

// A short-lived, bounded limit per Worker instance. FormSubmit also filters spam.
export function createPagesContact({ send = fetch, now = Date.now } = {}) {
  const attempts = new Map()
  return async function contact(request) {
    const reply = (status, code, fields, headers = {}) =>
      Response.json(
        { code, fields },
        { status, headers: { 'Cache-Control': 'no-store', ...headers } },
      )
    if (request.method !== 'POST') return reply(405, 'invalid', undefined, { Allow: 'POST' })
    if (request.headers.get('Origin') !== origin) return reply(403, 'invalid')
    if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json')
      return reply(415, 'invalid')

    const time = now()
    for (const [key, entry] of attempts) {
      if (entry.until > time) break
      attempts.delete(key)
    }
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
    if (!attempts.has(ip)) {
      if (attempts.size >= 4096) attempts.delete(attempts.keys().next().value)
      attempts.set(ip, { count: 0, until: time + windowMs })
    }
    const entry = attempts.get(ip)
    if (++entry.count > 5)
      return reply(429, 'limited', undefined, {
        'Retry-After': String(Math.ceil((entry.until - time) / 1000)),
      })

    let input
    try {
      input = await readBody(request)
    } catch {
      return reply(400, 'invalid')
    }
    if (!input) return reply(413, 'large')
    if (!input.success) {
      const fields = input.error.issues.map((issue) => issue.path[0]).filter(Boolean)
      return reply(400, 'invalid', [...new Set(fields)])
    }

    const { name, email, subject, message } = input.data
    const timeout = new AbortController()
    const timer = setTimeout(() => timeout.abort(), 45000)
    try {
      const response = await send('https://formsubmit.co/ajax/' + profile.email, {
        method: 'POST',
        redirect: 'error',
        signal: timeout.signal,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Origin: origin,
          Referer: origin + '/',
        },
        // The visitor's email becomes Reply-To. Never forward arbitrary routing fields.
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
          _subject: '[Portfolio] ' + subject,
          _template: 'table',
        }),
      })
      if (response.status === 429) return reply(429, 'limited')
      if (!response.ok) return reply(502, 'failed')
      const result = await response.json()
      if (result.success !== true && result.success !== 'true') return reply(503, 'unavailable')
      return reply(201, 'sent')
    } catch {
      return reply(502, 'failed')
    } finally {
      clearTimeout(timer)
    }
  }
}
