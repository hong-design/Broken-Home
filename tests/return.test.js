import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Floor, Search, Patrol, follow, distance } from '../src/house.js'
import { newStory, rooms, ending } from '../src/story.js'
import * as m from '../src/maze.js'
import { readFileSync } from 'node:fs'
import { speech } from '../src/sound.js'
test('each investigation and hiding point is accessible by walking', () => {
  for (const [name, room] of Object.entries(rooms)) {
    if (name === 'outside') continue
    const floor = new Floor(name)
    for (const from of [floor.player, ...room.spots.map((p) => floor.near(p))]) {
      for (const point of room.spots) {
        const p = { ...from }
        const route = floor.path(from, point)
        for (const node of route) assert.ok(floor.free(node.x, node.y))
        for (let i = 0; i < 400 && route.length; i++) follow(p, route, 6)
        assert.deepEqual(p, floor.near(point))
      }
    }
  }
  const living = new Floor('living')
  assert.ok(
    living.path(living.player, rooms.living.spots[0]).every((n) => distance(n, { x: 549, y: 424 }) > 28),
  )
  living.player = { x: 647, y: 409 }
  living.walk(1, 0, 5)
  assert.equal(living.player.x, 647)
})
test('father searches each room, passes the hiding place in stereo and changes rooms', () => {
  for (const name of ['living', 'hall', 'child', 'kitchen'])
    for (const rng of [() => 0, () => 0.99]) {
      const s = new Search(new Floor(name), 0, false, rng)
      let caught = false
      for (let i = 0; i < 1000 && !caught; i++) caught = s.step(0.05)
      assert.ok(caught, name)
      s.hide()
      const side = s.pan
      for (let i = 0; i < 150 && !s.passed; i++) s.past(0.05)
      assert.equal(s.passed, true)
      assert.equal(side, -s.pan)
    }
  const p = new Patrol(() => 0)
  assert.equal(p.advance(10, 'kitchen'), 'enter')
  assert.equal(p.advance(10, 'kitchen'), 'pass')
  assert.equal(p.room, 'hall')
})
test('high distress, companion, friend and disclosure each affect outcomes', () => {
  const s = newStory()
  s.bag = ['diary', 'mobile', 'record']
  s.decisions = {
    care: 'therapy',
    company: 'alone',
    report: 'police',
    support: 'friend',
    letter: 'face',
  }
  assert.equal(ending(s), 'shadow')
  s.decisions.support = 'none'
  assert.equal(ending(s), 'rebirth')
  for (const k of ['fear', 'anxiety', 'sadness']) {
    s[k] = 75
    assert.equal(ending(s), 'wound')
    s[k] = 0
  }
  s.decisions.report = 'private'
  assert.equal(ending(s), 'wound')
  s.decisions.company = 'mother'
  s.decisions.support = 'mother'
  assert.equal(ending(s), 'shadow')
  s.bag = ['diary', 'record']
  s.decisions.report = 'police'
  assert.equal(ending(s), 'pursuit')
  s.bag.push('backup')
  assert.equal(ending(s), 'shadow')
})
test('shadow cover reduces detection, sprinting exposes the player, sustained pursuit triggers a roar', () => {
  const chase = new m.Chase(true, 0, () => 0)
  assert.notEqual(chase.mom.t, chase.you.t)
  chase.step(0.01, 3)
  assert.equal(chase.mom.t, m.start)
  const enter = (a, t) => Object.assign(a, { t, from: t, cool: 0 })
  enter(chase.you, m.tile(17, 3))
  enter(chase.him, m.tile(21, 3))
  chase.safe = 0
  chase.step(0.05, -1)
  assert.ok(chase.dark && !chase.hunt)
  chase.step(0.05, 0, true)
  assert.ok(!chase.dark && chase.hunt)
  chase.tracked = 1.53
  chase.step(0.05, -1)
  assert.ok(chase.rage > 0 && chase.events.some((e) => e[1] === 'roar'))
  chase.fire()
  assert.ok(!chase.rage)
})
test('both escape routes work with the key, window is locked before collection', () => {
  const c = new m.Chase()
  c.you.t = c.you.from = m.windowExit + 1
  c.step(0.03, 2)
  assert.equal(c.result, undefined)
  for (const t of [m.exit, m.windowExit]) {
    const e = new m.Chase(true)
    e.key = e.power = true
    e.you.t = e.you.from = t === m.exit ? t - 1 : t + 1
    e.step(0.03, t === m.exit ? 0 : 2)
    assert.equal(e.result, 'escaped')
    assert.equal(e.egress, t === m.exit ? 'door' : 'window')
  }
})
test('all dialogue clips point to nonempty MP3 files', () => {
  for (const [key] of Object.values(speech))
    assert.ok(readFileSync('public/audio/' + key + '.mp3').length > 1024)
})
