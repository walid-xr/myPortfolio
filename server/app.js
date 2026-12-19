import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import { rateLimit } from 'express-rate-limit'
import { contactSchema, contactService } from './services/contact.js'
import { createGithub } from './services/github.js'
const messages = {
  sent: ['Message envoyé.', 'Message sent.'],
  invalid: ['Vérifiez les champs du formulaire.', 'Please check the form fields.'],
  limited: ['Trop de tentatives. Réessayez plus tard.', 'Too many attempts. Try again later.'],
  large: ['Message trop long.', 'Message too long.'],
  unavailable: [
    'Service indisponible. Contactez-moi par e-mail.',
    'Service unavailable. Contact me by email.',
  ],
  stored: ['Message enregistré, notification non envoyée.', 'Message saved, notification failed.'],
}
function reply(req, res, status, code, fields) {
  const en = req.acceptsLanguages('fr', 'en') === 'en'
  res
    .set('Content-Language', en ? 'en' : 'fr')
    .status(status)
    .json({ code, message: messages[code][Number(en)], fields })
}
export function createApp({
  env = process.env,
  contact = contactService(env),
  github = createGithub({ env }),
} = {}) {
  const app = express()
  app.disable('x-powered-by')
  if (Number(env.TRUST_PROXY) > 0) app.set('trust proxy', Number(env.TRUST_PROXY))
  const origins = (
    env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:8080'
  )
    .split(',')
    .map((s) => s.trim())
  app.use(helmet(), cors({ origin: origins, methods: ['GET', 'POST'] }))
  app.get('/api/health', (_req, res) => res.json({ ok: true, contact: contact.ready() }))
  const limit = (max) =>
    rateLimit({
      limit: max,
      windowMs: 15 * 60 * 1000,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      handler: (req, res) => reply(req, res, 429, 'limited'),
    })
  app.get('/api/github', limit(90), async (_req, res) => {
    const data = await github()
    res.set('Cache-Control', 'public, max-age=' + (data.fallback ? 60 : 300)).json(data)
  })
  app.post('/api/contact', limit(5), express.json({ limit: '16kb' }), async (req, res) => {
    const input = contactSchema.safeParse(req.body)
    if (!input.success)
      return reply(req, res, 400, 'invalid', [
        ...new Set(input.error.issues.map((i) => i.path[0]).filter(Boolean)),
      ])
    if (!contact.ready()) return reply(req, res, 503, 'unavailable')
    const { name, email, subject, message } = input.data
    const fields = { name, email, subject, message }
    const record = await contact.save(fields)
    try {
      await contact.notify(fields)
    } catch {
      return reply(req, res, 502, 'stored')
    }
    try {
      record.notified = true
      await record.save()
    } catch {
      console.error('Notification sent but status update failed')
    }
    return reply(req, res, 201, 'sent')
  })
  app.use((err, req, res, _next) => {
    if (err.status === 413) return reply(req, res, 413, 'large')
    if (err.status === 400) return reply(req, res, 400, 'invalid')
    return reply(req, res, 503, 'unavailable')
  })
  return app
}
