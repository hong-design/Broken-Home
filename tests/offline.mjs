import { images } from '../src/paint.js'
import { tracks } from '../src/sound.js'
import { chromium } from 'playwright-core'
import { strict as assert } from 'node:assert'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const file = pathToFileURL(resolve(process.argv[2] || 'release/BrokenHome.html')).href
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ offline: true, viewport: { width: 1024, height: 768 } })
const issues = []
page.on('pageerror', (err) => issues.push(err.message))
page.on('console', (m) => {
  if (m.type() === 'error') issues.push(m.text().slice(0, 250))
})
page.on('request', (r) => {
  if (/^https?:/.test(r.url())) issues.push(r.url())
})
try {
  await page.goto(file)
  await page.waitForSelector('nav')
  const media = await page.evaluate(async () => {
    const ctx = new AudioContext()
    let decoded = 0,
      images = 0
    for (const [key, url] of Object.entries(globalThis.brokenHomeFiles)) {
      if (key.endsWith('.png')) {
        const picture = new Image()
        picture.src = url
        await picture.decode()
        if (picture.naturalWidth > 0) images++
      } else {
        const bytes = await (await fetch(url)).arrayBuffer()
        const audio = await ctx.decodeAudioData(bytes)
        if (audio.duration > 0 && audio.getChannelData(0).some((v) => Math.abs(v) > 0.001)) decoded++
      }
    }
    await ctx.close()
    return { decoded, images }
  })
  assert.deepEqual(media, { decoded: tracks.length, images: images.length })
  console.log('Offline media', media)
  // Chromium media events report the playback pipeline without recording system sound.
  const client = await page.context().newCDPSession(page)
  await client.send('Media.enable')
  const players = new Set()
  client.on('Media.playerEventsAdded', ({ playerId, events }) => {
    if (events.some((e) => e.value.includes('kPlay'))) players.add(playerId)
  })
  const k = (key) => page.keyboard.press(key)
  await k('Enter')
  await k('Enter')
  for (let i = 0; i < 30 && (await page.locator('.dialog').count()); i++) await k('Space')
  await page.keyboard.down('d')
  await page.waitForTimeout(170)
  await page.keyboard.up('d')
  await page.locator('[data-id=living]').click()
  await page.waitForSelector('[data-mode=talk]')
  for (let i = 0; i < 30 && (await page.locator('.dialog').count()); i++) await k('e')
  await page.waitForSelector('[data-mode=explore][data-room=living]')
  await k('Escape')
  const timer = await page.locator('#alert').textContent()
  await page.waitForTimeout(1400)
  assert.equal(await page.locator('#alert').textContent(), timer)
  await k('Escape')
  await page.waitForSelector('[data-mode=fail]', { timeout: 36000 })
  await k('Enter')
  await page.waitForSelector('[data-mode=explore][data-room=living]')
  await k('e')
  await page.waitForSelector('[data-mode=hide]')
  await page.waitForTimeout(1200)
  console.log('Playback events from distinct audio players', players.size)
  assert(players.size >= 2)
  assert.deepEqual(issues, [])
  console.log('Paused timer, timeout, retry, keyboard hide, no external requests verified')
} finally {
  await browser.close()
}
