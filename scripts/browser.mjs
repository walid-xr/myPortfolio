import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import assert from 'node:assert/strict'
import { readFile, mkdir } from 'node:fs/promises'
import { projects } from '../client/src/config/projects.js'
import { profile, sections } from '../client/src/config/profile.js'
const base = process.env.BROWSER_URL || 'http://localhost:5173'
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const issues = []
const sizes = [
  [360, 800],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
]
await mkdir('screenshots', { recursive: true })
async function setup(options) {
  const context = await browser.newContext(options)
  const page = await context.newPage()
  page.setDefaultTimeout(45000)
  page.on('pageerror', (e) => issues.push(e.message))
  page.on('console', (c) => {
    if (c.type() === 'error' && !/Failed to load resource.*503/.test(c.text()))
      issues.push(c.text().slice(0, 150))
  })
  return page
}
async function fits(page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  if (overflow > 1)
    issues.push(page.url() + ' overflows ' + overflow + 'px at ' + page.viewportSize().width)
}
async function audit(page) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  for (const v of result.violations)
    issues.push(
      v.id +
        ': ' +
        v.nodes
          .slice(0, 3)
          .map((n) => n.target.join(' '))
          .join(', '),
    )
}
try {
  const page = await setup({ reducedMotion: 'reduce' })
  await page.goto(base + '/')
  await page.locator('h1').waitFor()
  await page.locator('.intro').waitFor({ state: 'detached' })
  assert.equal(new URL(page.url()).pathname, '/fr')
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => document.fonts.ready)
    await fits(page)
    assert.equal(await page.locator('.live-scene').count(), 0)
    if ([360, 768, 1024].includes(width))
      await page.screenshot({ path: 'screenshots/' + width + '.png' })
    console.log(width, 'home checked')
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  await audit(page)
  for (const id of sections) {
    await page.locator('.desktop-links a[href$="#' + id + '"]').click()
    await page.waitForFunction(
      (i) => document.querySelector('.desktop-links a[aria-current]')?.hash === '#' + i,
      id,
    )
    if (id === 'projects') await page.screenshot({ path: 'screenshots/projects.png' })
  }
  console.log('Navigation, accessibility', issues)
  await page.click('.langs [lang="en"]')
  await page.waitForSelector('html[lang=en]')
  assert.ok(
    await page.locator('#contact').evaluate((el) => el.getBoundingClientRect().top < window.innerHeight),
  )
  await page.fill('form input[name=name]', 'Local test')
  await page.click('form [type=submit]')
  assert.equal(await page.locator('[aria-invalid=true]').count(), 3)
  await page.fill('[name=email]', 'test@example.org')
  await page.fill('[name=subject]', 'Local test')
  await page.fill('[name=message]', 'A local test. No email sent.')
  await page.route('**/api/contact', (route) =>
    route.fulfill({ status: 503, json: { code: 'unavailable' } }),
  )
  await page.click('form [type=submit]')
  await page.waitForSelector('[role=status] a[href^="mailto:"]')
  await page.goto(base + '/')
  await page.waitForSelector('html[lang=en]')
  await page.locator('h1').waitFor()
  assert.equal(new URL(page.url()).pathname, '/en')
  for (const l of ['en', 'fr']) {
    await page.locator('.langs [lang=' + l + ']').click()
    await page.waitForSelector('html[lang=' + l + ']')
    for (const selector of ['.place', '#about h2', '.bio p:first-child', '.horizon']) {
      assert.ok((await page.locator(selector).textContent()).includes(profile.city))
    }
    const heading = await page.locator('meta[name="description"]').getAttribute('content')
    assert.ok(heading.includes(profile.city))
    const person = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())
    assert.equal(person.address.addressLocality, profile.city)
    const location = await page.locator('.horizon small').textContent()
    assert.ok(location.includes(profile.latitude.toFixed(2)))
    assert.ok(location.includes(Math.abs(profile.longitude).toFixed(2)))
    for (const a of await page.locator('.cv>a').all())
      assert.equal(await a.getAttribute('href'), profile.cv[l])
    const download = page.waitForEvent('download')
    await page.click('.hero-actions .cv a')
    const file = await download
    assert.deepEqual(await readFile(await file.path()), await readFile('client/public' + profile.cv[l]))
    console.log(l, 'CV verified')
    await page.click('.compact button')
    assert.equal(await page.locator('.options a').count(), 2)
    await page.keyboard.press('Escape')
    for (const url of [profile.github, profile.linkedin, 'mailto:' + profile.email])
      assert.ok((await page.locator('.socials a[href="' + url + '"]').count()) >= 2)
    for (const p of projects) {
      await page.goto(base + '/' + l + '/projects/' + p.slug)
      await page.locator('.detail h1').waitFor()
      assert.ok((await page.title()).includes(p.name))
      await fits(page)
      await page.click('.detail .open')
      await page.waitForSelector('dialog[open]')
      await page.keyboard.press('Escape')
      if (l === 'en' && p.mobile) await audit(page)
      await page.setViewportSize({ width: 360, height: 800 })
      await fits(page)
      await page.click('.next')
      await page.waitForFunction((name) => !document.title.includes(name), p.name)
      await page.setViewportSize({ width: 1440, height: 900 })
    }
    await page.click('.detail .textlink')
    await page.waitForSelector('#projects')
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.click('.hamburger')
  await page.click('.mobile-nav a[href$="#expertise"]')
  await page.waitForSelector('.mobile-nav:not([open])', { state: 'attached' })
  await page.locator('.service button').nth(3).click()
  await page.locator('.filters button').nth(2).click()
  await page.locator('.skill-list button').last().click()
  assert.equal(await page.locator('.skill-info h4').innerText(), 'Dart')
  await page.locator('.arrows button').nth(1).click()
  assert.match(
    await page.locator('.smart-academic-assistant .open img').getAttribute('src'),
    /assignment/,
  )
  await page.context().close()
  console.log('Project pages, forms, language, skills, mobile menu checked', issues)
  const noGL = await setup({ viewport: { width: 1024, height: 768 } })
  await noGL.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith('webgl') ? null : get.call(this, type, ...args)
    }
  })
  await noGL.goto(base + '/en')
  await noGL.waitForSelector('h1')
  await noGL.waitForTimeout(1200)
  assert.equal(await noGL.locator('.scene canvas').count(), 0)
  assert.match(
    await noGL.locator('.panorama').evaluate((el) => getComputedStyle(el).backgroundImage),
    /dunes.webp/,
  )
  await noGL.context().close()
  const desktop = await setup({ viewport: { width: 1440, height: 900 } })
  await desktop.goto(base + '/fr')
  await desktop.waitForSelector('.live-scene.ready')
  await desktop.mouse.wheel(0, 400)
  await desktop.waitForFunction(() => scrollY >= 399)
  const scene = await desktop.locator('.panorama').boundingBox()
  assert.equal(scene.y, 0, 'Keep the monogram in view as the particles gather')
  const pause = desktop.locator('.pause')
  const button = await pause.boundingBox()
  await pause.click()
  assert.equal((await pause.boundingBox()).y, button.y)
  await pause.click()
  await desktop.click('.scroll')
  await desktop.waitForFunction(() => {
    const about = document.querySelector('#about').getBoundingClientRect()
    return Math.abs(about.top - document.querySelector('.mast').offsetHeight) < 3
  })
  await desktop.context().close()
  const mobile = await setup({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  await mobile.goto(base + '/fr')
  await mobile.waitForSelector('.live-scene.ready')
  await mobile.waitForTimeout(1800)
  await mobile.screenshot({ path: 'screenshots/mobile.png' })
  await fits(mobile)
  await mobile.tap('.pause')
  await mobile.tap('.audio')
  assert.equal(await mobile.locator('.audio').getAttribute('aria-pressed'), 'true')
  await mobile.tap('.audio')
  await mobile.tap('.hamburger')
  await mobile.screenshot({ path: 'screenshots/menu.png' })
  await mobile.tap('.mobile-nav a[href$="#projects"]')
  await mobile.waitForTimeout(1800)
  await mobile.screenshot({ path: 'screenshots/mobile-projects.png' })
  console.log('Motion, WebGL fallback and touch checked', issues)
  assert.deepEqual(issues, [])
} finally {
  await browser.close()
}
