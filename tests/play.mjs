// Real Chromium input. No writes to game state, storage, or the clock.
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { strict as assert } from 'node:assert'
import * as M from '../src/maze.js'
const dest = resolve(process.env.SHOTS || 'output')
mkdirSync(dest, { recursive: true })
const url = process.env.GAME_URL || 'http://127.0.0.1:5185/'
const cdp = process.env.CDP
const browser = cdp ? await chromium.connectOverCDP(cdp) : await chromium.launch({ channel: 'chrome' })
const errors = [],
  results = []
async function play(route) {
  const full = route === 'shadow' || route === 'rebirth',
    both = route === 'shadow' || route === 'wound'
  const p = cdp
    ? browser.contexts()[0].pages()[0]
    : await browser.newPage({ viewport: { width: 1280, height: 720 } })
  p.setDefaultTimeout(7500)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url() + ' ' + r.status())
  })
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  if (!cdp) await p.goto(url)
  await p.waitForSelector('nav', { timeout: 20000 })
  const key = (k) => p.keyboard.press(k)
  const mode = () => p.locator('main').getAttribute('data-mode')
  const mark = async (n) => {
    await p.waitForTimeout(640)
    await p.screenshot({ path: resolve(dest, route + '-' + n + '.jpg'), quality: 92 })
  }
  const click = async (id) => {
    await p
      .locator('[data-id="' + id + '"]')
      .last()
      .click()
    await p.waitForFunction(() => document.querySelector('main').dataset.walking !== 'yes', null, {
      timeout: 12500,
    })
  }
  const talk = async () => {
    for (let n = 0; n < 70; n++) {
      if ((await mode()) !== 'talk') return
      await key('e')
    }
    throw Error('Dialogue did not close')
  }
  const doIt = async (...ids) => {
    for (const id of ids) {
      await click(id)
      await talk()
    }
  }
  const hide = async (id) => {
    await click(id)
    assert.equal(await mode(), 'hide')
    await key('e')
    assert.equal(await mode(), 'hide')
    if (id === 'cabinet' && route === 'shadow') {
      await p.waitForTimeout(1700)
      await mark('01-hiding')
    }
    await p.waitForSelector('button:has-text("腳步走遠了")', { timeout: 15000 })
    await key('e')
    await talk()
    assert.equal(await mode(), 'explore')
  }
  const report = (text) => console.log(route, text)
  const chapter = async (num) => {
    assert.equal(await mode(), 'chapter')
    report('chapter ' + num)
    await doIt('read')
  }
  try {
    await p.waitForTimeout(700)
    await mark('00-menu')
    await click('archive')
    await click('clues')
    assert.equal(await p.locator('.route-list>div').count(), 5)
    await key('Escape')
    await key('Escape')
    await click('help')
    await key('Escape')
    if (!cdp) {
      await click('full')
      await p.waitForFunction(() => !!document.fullscreenElement)
      await click('full')
      await p.waitForFunction(() => !document.fullscreenElement)
      await p.setViewportSize({ width: 1040, height: 720 })
      const rect = await p.locator('main').boundingBox()
      assert(Math.abs(rect.width / rect.height - 16 / 9) < 0.001)
      await p.setViewportSize({ width: 1280, height: 720 })
    }
    await click('options')
    await key('ArrowLeft')
    await click('soft')
    await click('soft')
    await click('back')
    await click('new')
    if (await p.locator('[data-id="reset"]').count()) await click('reset')
    await chapter(1)
    await doIt('living')
    await mark('01-living')
    await hide('cabinet')
    if (route === 'wound') {
      await doIt('glass')
      await hide('cabinet')
    }
    if (full) await doIt('wall')
    await doIt('diary')
    await click('photo')
    if (route === 'shadow') await mark('01-photo')
    await talk()
    await key('b')
    await click('item-diary')
    await key('Escape')
    await key('Escape')
    await key('Escape')
    await click('load')
    if (full) {
      await p.reload()
      await p.waitForSelector('nav', { timeout: 18000 })
      await click('continue')
    }
    await doIt('hall')
    if (route === 'shadow') {
      await doIt('kitchen', 'menuNote')
      await hide('pantry')
      await doIt('hall', 'scratch')
    }
    await doIt('child', 'fish')
    await hide(route === 'wound' ? 'wardrobe' : 'bed')
    await doIt('memory')
    await chapter(2)
    if (route === 'shadow') await mark('02-memory')
    await doIt('present')
    if (full) await doIt('mobile')
    await key('q')
    await doIt('loop')
    if (route === 'wound') await doIt('escape', 'loop')
    if (full) {
      await doIt('bath', 'file', 'audio')
      await doIt('b', 'c', 'a')
      assert.equal(await mode(), 'order')
      await doIt('a', 'b', 'c')
      await key('b')
      await click('item-record')
      await click('replay')
      await talk()
      await doIt('loop')
    }
    await doIt('master')
    if (full) await doIt('apology')
    await click('drawer')
    await mark('02-lock')
    for (const k of '0000') await key(k)
    assert.equal(await mode(), 'lock')
    for (const k of '0618') await key(k)
    await talk()
    await doIt('loop')
    if (full) {
      await p.waitForFunction(
        () => document.querySelector('[data-id="breathe"]')?.textContent.includes('深呼吸'),
        null,
        { timeout: 10000 },
      )
      await key('q')
    }
    if (route === 'shadow') {
      await key('b')
      await mark('02-bag')
      await click('clues')
      await mark('02-clues')
      await key('Escape')
      await key('Escape')
    }
    await doIt('escape', 'leave')
    await chapter(3)
    if (route === 'wound') await doIt('listen', 'fast')
    await doIt('window', 'listen', 'answer', 'plan', 'maze', both ? 'mother' : 'alone')
    assert.equal(await mode(), 'maze')
    await mark('03-maze')
    if (route === 'rebirth') {
      await key('b')
      await click('item-diary')
      await click('replay')
      await talk()
      assert.equal(await mode(), 'maze')
    }
    assert.equal(!!(await p.locator('main').getAttribute('data-mother')), both)
    await key('Escape')
    await key('Escape')
    const state = async () => p.locator('main').evaluate((el) => ({ ...el.dataset }))
    const walk = async (path, flash = true) => {
      for (const tile of path) {
        const s = await state()
        if (s.mode !== 'maze') break
        const u = Number(s.player),
          v = Number(s.hunter)
        const [x, y] = M.xy(u),
          [a, b] = M.xy(v)
        if (flash && Math.hypot(a - x, b - y) < 3.6 && s.state !== '暫時眩暈') await key('f')
        const dir = M.neighbors(u).indexOf(tile)
        assert(dir >= 0, 'turn input at ' + u + ' to ' + tile)
        await key(
          (both ? ['d', 's', 'a', 'w'] : ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'])[dir],
        )
        await p.waitForFunction((n) => {
          const s = document.querySelector('main').dataset
          return s.mode !== 'maze' || Number(s.player) === n
        }, tile)
      }
    }
    if (route === 'shadow' && !cdp) {
      await walk(M.path(M.start, M.lockers[2]))
      await mark('03-follow')
      await key('e')
      await p.waitForFunction(() => document.querySelector('main').dataset.state === '已藏好')
      await key('e')
      await walk(M.path(M.lockers[2], M.chairs[0]))
      await key('e')
      for (let n = 0; n < 70 && (await mode()) === 'maze'; n++) {
        const s = await state()
        const next = M.path(Number(s.player), Number(s.hunter))[0]
        if (next) await walk([next], false)
        else await p.waitForTimeout(100)
      }
      assert.equal(await mode(), 'fail')
      report('caught + retry')
      await mark('03-caught')
      await click('retry')
    }
    for (let attempt = 0; attempt < 4; attempt++) {
      for (const t of [M.fuse, M.brass, route === 'shadow' ? M.windowExit : M.exit]) {
        const s = await state()
        await walk(M.path(Number(s.player), t))
        if ((await mode()) !== 'maze') break
      }
      if ((await mode()) === 'talk') break
      assert.equal(await mode(), 'fail')
      await click('retry')
    }
    assert.equal(await mode(), 'talk')
    await talk()
    await chapter(4)
    await mark('04-outside')
    await doIt(
      'call',
      ...(route === 'shadow' ? ['legal', 'copy'] : []),
      'report',
      route === 'wound' ? 'muteFamily' : 'reply',
      route === 'wound' ? 'private' : 'police',
    )
    await click('care')
    assert.equal((await state()).age, 'adult')
    await key('e')
    await key('e')
    if (route === 'shadow') await mark('04-adult')
    await talk()
    await click(route === 'wound' ? 'later' : 'therapy')
    if (route === 'shadow') await mark('04-counseling')
    await talk()
    if (route !== 'wound') {
      if (route === 'shadow') await mark('04-practice')
      await doIt(
        route === 'shadow' ? 'signal' : route === 'rebirth' ? 'ground' : 'pauseSession',
        both ? 'withMom' : 'withFriend',
      )
    }
    if (route === 'shadow') {
      await mark('04-years')
      await key('b')
      await click('clues')
      assert.equal(await p.locator('.route-list>.ready').count(), 4)
      await mark('04-clues')
      await key('Escape')
      await key('Escape')
      await key('Escape')
      await click('load')
      assert.equal((await state()).age, 'adult')
    }
    await doIt('letter')
    if (route === 'shadow') await mark('04-letter')
    await doIt(route === 'shadow' ? 'release' : route === 'pursuit' ? 'face' : 'keep')
    if (route === 'shadow') {
      await key('b')
      await click('clues')
      assert.equal(await p.locator('.route-list>.ready').count(), 5)
      await mark('04-complete')
      await key('Escape')
      await key('Escape')
    }
    await doIt('end', ...(route === 'pursuit' ? ['emergency'] : []))
    assert.equal(await mode(), 'ending')
    assert.equal((await state()).room, route)
    await mark('05-ending')
    const result = await p.locator('h2').innerText()
    results.push({ route, result })
    report(result)
    await doIt('chapters', 'chapter-4')
    await chapter(4)
    await key('Escape')
    await click('home')
    await click('continue')
    assert.equal(await mode(), 'explore')
    if (!cdp) await p.close()
  } catch (e) {
    console.error(route, errors, await p.locator('body').innerText())
    await mark('error')
    throw e
  }
}
try {
  const routes = process.argv.slice(2)
  for (const r of routes.length ? routes : ['shadow', 'pursuit', 'rebirth', 'wound']) await play(r)
  assert.deepEqual(errors, [])
} finally {
  writeFileSync(resolve(dest, 'run.json'), JSON.stringify({ results, errors }, null, 2))
  await browser.close()
}
