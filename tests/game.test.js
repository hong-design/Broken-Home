import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { newStory, rooms, items, ending, score, entry } from '../src/story.js'
import * as m from '../src/maze.js'
import { tracks } from '../src/sound.js'
import { images } from '../src/paint.js'
import { endings } from '../src/finale.js'

test('all room doors, item art, scene art and sound files exist', () => {
  for (const r of Object.values(rooms)) {
    assert.ok(r.intro.length > 0)
    assert.ok(images.includes(r.image) || r.image === 'city')
    for (const pt of r.spots) {
      if (pt.type === 'item') assert.ok(items[pt.id])
      if (pt.type === 'door') assert.ok(rooms[pt.id] || ['end', 'maze'].includes(pt.id))
    }
  }
  for (const id of entry.slice(1)) assert.ok(rooms[id])
  for (const id of images) assert.ok(existsSync('public/art/' + id + '.png'))
  for (const it of Object.values(items)) assert.ok(images.includes(it.icon))
  const mp3 = [...tracks]
  assert.deepEqual(
    mp3.sort(),
    readdirSync('public/audio')
      .map((s) => s.replace('.mp3', ''))
      .sort(),
  )
  for (const it of Object.values(items)) assert.ok(mp3.includes(it.sound))
})
test('four endings, boundary conditions and precedence', () => {
  const s = newStory()
  s.bag = ['diary', 'photo', 'fish', 'help']
  s.decisions = {
    report: 'police',
    care: 'therapy',
    company: 'mother',
    support: 'mother',
    letter: 'keep',
  }
  assert.equal(ending(s), 'pursuit')
  s.bag.push('record', 'mobile')
  assert.equal(score(s), 5)
  assert.equal(ending(s), 'rebirth')
  s.decisions.letter = 'release'
  s.fear = 45
  assert.equal(ending(s), 'shadow')
  s.fear++
  assert.equal(ending(s), 'rebirth')
  s.fear = 0
  s.decisions.company = 'alone'
  assert.equal(ending(s), 'rebirth')
  s.decisions.report = 'private'
  assert.equal(ending(s), 'wound')
  assert.equal(Object.keys(endings).length, 4)
})
test('all floor cells and props reachable, hunter can route around gaps', () => {
  for (const [t, v] of m.layout.entries()) {
    if (v !== '.' || t === m.start) continue
    assert.ok(m.path(m.start, t).length, 'isolated ' + m.xy(t))
    if (!m.gaps.includes(t)) assert.ok(m.path(m.start, t, new Set(), true).length)
  }
  for (const t of [...m.gaps, ...m.lockers, ...m.chairs, m.exit, m.brass, m.fuse])
    assert.ok(m.walkable(t))
  for (const t of m.gaps) assert.equal(m.walkable(t, true), false)
})
test('collision, escape order, hide, stun and furniture expiry', () => {
  const a = new m.Chase()
  a.step(0.02, 3)
  a.step(0.23, 3)
  a.step(0.23, 3)
  assert.equal(a.you.t, m.tile(2, 12))
  a.you.t = m.lockers[0]
  a.use()
  assert.ok(a.hidden)
  a.use()
  assert.ok(!a.hidden)
  a.you.t = m.chairs[0]
  a.use()
  assert.ok(a.blocks.has(a.you.t))
  a.fire()
  assert.equal(a.flash, 1)
  assert.ok(a.freeze > 0)
  for (let i = 0; i < 144; i++) a.step(0.05, -1)
  assert.equal(a.blocks.size, 0)
  const b = new m.Chase()
  b.you.t = m.exit - 1
  b.step(0.03, 0)
  assert.equal(b.result, undefined)
  b.safe = 0
  b.him.cool = 0
  b.you.t = b.you.from = b.him.t
  b.step(0.03, -1)
  assert.equal(b.result, 'caught')
})
for (const along of [false, true]) {
  test('play maze by movement, ' + (along ? 'together' : 'alone'), () => {
    const a = new m.Chase(along, 0, () => 0.23)
    for (const dest of [m.fuse, m.brass, m.exit]) {
      for (const t of m.path(a.you.t, dest)) {
        const dir = m.neighbors(a.you.t).indexOf(t)
        for (let i = 0; i < 22 && a.you.t !== t; i++) {
          if (a.distance < 3.5 && !a.freeze) a.fire()
          a.step(1 / 60, dir)
        }
        assert.equal(a.you.t, t)
      }
    }
    assert.ok(a.power && a.key)
    assert.equal(a.result, 'escaped')
  })
}
