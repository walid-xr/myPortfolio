import test from 'node:test'
import assert from 'node:assert/strict'
import { createPagesContact } from '../../client/scripts/pages-contact.js'
import { profile } from '../../client/src/config/profile.js'

const origin = 'https://walidcharoune.pages.dev'
const sample = {
  name: 'Test Visitor',
  email: 'visitor@example.org',
  subject: 'Demande de devis',
  message: 'Un message pour le portfolio.',
  website: '',
}
function submission(body = sample, headers = {}) {
  return new Request(origin + '/api/contact', {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

test('Pages contact forwards just the allowed fields to Walid and checks the provider result', async () => {
  let received
  const handler = createPagesContact({
    send: async (url, init) => {
      received = { url, data: JSON.parse(init.body) }
      return Response.json({ success: 'true' })
    },
  })
  const res = await handler(submission())
  assert.equal(res.status, 201)
  assert.equal((await res.json()).code, 'sent')
  assert.equal(received.url, 'https://formsubmit.co/ajax/' + profile.email)
  assert.deepEqual(received.data, {
    name: sample.name,
    email: sample.email,
    subject: sample.subject,
    message: sample.message,
    _subject: '[Portfolio] ' + sample.subject,
    _template: 'table',
  })
})

test('Pages contact never reports success on activation, upstream failure or invalid responses', async () => {
  for (const [send, status] of [
    [async () => Response.json({ success: 'false' }), 503],
    [async () => Response.json({ success: false }), 503],
    [async () => new Response('Unexpected HTML'), 502],
    [async () => new Response(null, { status: 429 }), 429],
    [async () => Response.json({ success: true }, { status: 500 }), 502],
    [
      async () => {
        throw Error('Network error')
      },
      502,
    ],
  ]) {
    const result = await createPagesContact({ send })(submission())
    assert.equal(result.status, status)
    assert.notEqual((await result.json()).code, 'sent')
  }
})

test('Pages blocks third-party forms, header injection, spam and oversized requests before sending', async () => {
  let sent = 0
  const handler = createPagesContact({
    send: async () => {
      sent++
    },
  })
  assert.equal((await handler(new Request(origin + '/api/contact'))).status, 405)
  assert.equal((await handler(submission(sample, { Origin: 'https://example.org' }))).status, 403)
  assert.equal((await handler(submission(sample, { 'Content-Type': 'text/plain' }))).status, 415)
  for (const invalid of [
    { subject: 'Hi\r\nBcc: x' },
    { website: 'spam' },
    { _cc: 'x@example.org' },
  ]) {
    assert.equal((await handler(submission({ ...sample, ...invalid }))).status, 400)
  }
  assert.equal((await handler(submission('{'))).status, 400)
  assert.equal((await handler(submission('x'.repeat(16385)))).status, 413)
  assert.equal(sent, 0)
})

test('Pages throttles repeated attempts from one visitor and resets after 15 minutes', async () => {
  let time = 0
  const handler = createPagesContact({
    now: () => time,
    send: async () => Response.json({ success: true }),
  })
  for (let i = 0; i < 5; i++) assert.equal((await handler(submission())).status, 201)
  assert.equal((await handler(submission())).status, 429)
  assert.equal((await handler(submission(sample, { 'CF-Connecting-IP': '192.0.2.2' }))).status, 201)
  time += 900000
  assert.equal((await handler(submission())).status, 201)
})
