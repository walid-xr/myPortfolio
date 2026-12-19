import test from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server-core'
import { createApp } from '../app.js'
import { createGithub } from '../services/github.js'
import { contactService } from '../services/contact.js'
import Message from '../models/Message.js'

const sample = {
  name: 'Sample Person',
  email: 'example@example.org',
  subject: 'Test request',
  message: 'Testing this application.',
}
const send = (app, data = sample) => request(app).post('/api/contact').send(data)
const testContact = {
  ready: () => true,
  save: async () => ({ save: async () => {} }),
  notify: async () => {},
}
test('health and missing configuration', async () => {
  const app = createApp({ env: {} })
  await request(app).get('/api/health').expect(200, { ok: true, contact: false })
  const response = await send(app).set('Accept-Language', 'en').expect(503)
  assert.equal(response.body.code, 'unavailable')
  assert.match(response.body.message, /email/)
})
test('rejects injections, malformed or oversized requests and spam', async () => {
  const app = createApp({ contact: testContact })
  await send(app, { ...sample, subject: 'test\r\nBcc: spam' }).expect(400)
  await send(app, { ...sample, website: 'spam' }).expect(400)
  await send(app, { ...sample, email: { $ne: null } }).expect(400)
  await send(app, { ...sample, message: 'a'.repeat(18000) }).expect(413)
  await request(app).post('/api/contact').type('json').send('{').expect(400)
  await send(app).expect(429)
})
test('validates fields and uses French by default', async () => {
  const result = await send(createApp(), {}).expect(400)
  assert.equal(result.headers['content-language'], 'fr')
  assert.equal(result.body.fields.length, 4)
})
test('successful notification uses sanitized content', async () => {
  let saved, notified
  const app = createApp({
    contact: {
      ...testContact,
      save: async (value) => {
        saved = value
        return { save: async () => {} }
      },
      notify: async (value) => {
        notified = value
      },
    },
  })
  const r = await send(app, {
    ...sample,
    name: '  Sample Person ',
    message: 'Testing this\u0000 application.',
  }).expect(201)
  assert.deepEqual(saved, sample)
  assert.deepEqual(notified, sample)
  assert.equal(r.body.code, 'sent')
})
test('SMTP and database failures have different responses', async () => {
  const fail = async () => {
    throw Error('private details')
  }
  const a = await send(createApp({ contact: { ...testContact, notify: fail } })).expect(502)
  const b = await send(createApp({ contact: { ...testContact, save: fail } })).expect(503)
  assert.equal(a.body.code, 'stored')
  assert.equal(b.body.code, 'unavailable')
  assert.ok(!JSON.stringify(b.body).includes('private details'))
})
test('GitHub allowlist, cache and private repository filter', async () => {
  let calls = 0
  const github = createGithub({
    env: { GITHUB_REPOS: 'Monasebty,Secret' },
    request: async (path) => {
      calls++
      const list = [
        { name: 'Monasebty', size: 8, language: 'Dart' },
        { name: 'Secret', size: 9, private: true },
        { name: 'Other', size: 9 },
      ]
      return Response.json(path.includes('repos?') ? list : { public_repos: 2 })
    },
  })
  const app = createApp({ github })
  const [a] = await Promise.all([request(app).get('/api/github'), github()])
  await github()
  assert.equal(calls, 2)
  assert.equal(a.body.repos.length, 1)
  assert.equal(a.body.fallback, false)
})
test('GitHub upstream limit or timeout returns a filtered snapshot', async () => {
  for (const fn of [
    async () => new Response('', { status: 429 }),
    async () => {
      throw Error('timeout')
    },
  ]) {
    const data = await createGithub({ env: { GITHUB_REPOS: 'SaharaStore-TP' }, request: fn })()
    assert.equal(data.fallback, true)
    assert.equal(data.repos.length, 1)
  }
})
test(
  'isolated MongoDB write with mocked mail delivery',
  { skip: !process.env.MONGOMS_SYSTEM_BINARY },
  async () => {
    const db = await MongoMemoryServer.create({ instance: { ip: '127.0.0.1', launchTimeout: 90000 } })
    try {
      await mongoose.connect(db.getUri('portfolio_test'))
      const contact = { ...contactService({}), ready: () => true, notify: async () => {} }
      await send(createApp({ contact })).expect(201)
      const record = await Message.findOne().lean()
      assert.equal(record.email, sample.email)
      assert.equal(record.notified, true)
    } finally {
      await mongoose.disconnect()
      await db.stop()
    }
  },
)
