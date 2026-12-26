// Original house layout. Wall spans are inclusive. Every mover follows the same
// cell graph except for narrow passages and overturned furniture.
export const cols = 29,
  rows = 17,
  cell = 39,
  left = 26,
  top = 88
export const directions = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
]
export const tile = (x, y) => y * cols + x
export const xy = (t) => [t % cols, Math.floor(t / cols)]
export const neighbors = (t) => [t + 1, t + cols, t - 1, t - cols]
export const start = tile(2, 14),
  fuse = tile(2, 2),
  brass = tile(26, 3),
  exit = tile(27, 14),
  windowExit = tile(17, 1)
export const shadows = new Set(
  [
    [3, 7],
    [4, 8],
    [5, 7],
    [6, 7],
    [8, 2],
    [8, 3],
    [8, 4],
    [12, 5],
    [13, 5],
    [14, 5],
    [15, 5],
    [17, 3],
    [18, 3],
    [19, 3],
    [23, 4],
    [23, 5],
    [24, 5],
    [21, 7],
    [22, 7],
    [23, 7],
    [27, 9],
    [27, 10],
    [27, 11],
    [15, 11],
    [15, 12],
    [15, 13],
    [11, 14],
    [11, 15],
    [1, 13],
    [1, 14],
    [1, 15],
  ].map((p) => tile(...p)),
)
export const lockers = [tile(5, 1), tile(9, 8), tile(2, 10), tile(24, 6), tile(19, 14)]
export const gaps = [tile(7, 3), tile(16, 12), tile(22, 3), tile(5, 11)]
export const chairs = [tile(4, 7), tile(13, 3), tile(19, 7), tile(25, 11)]
const patrol = [
  [18, 8],
  [25, 4],
  [24, 13],
  [14, 11],
  [8, 5],
  [3, 5],
  [14, 1],
  [21, 4],
].map((p) => tile(...p))
export const layout = Array(cols * rows).fill('.')
function wall(x, y, w, h, material = '#') {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) layout[tile(i, j)] = material
}
wall(0, 0, cols, 1)
wall(0, 16, cols, 1)
wall(0, 0, 1, rows)
wall(28, 0, 1, rows)
wall(7, 1, 1, 5)
wall(1, 6, 3, 1)
wall(5, 6, 6, 1)
wall(16, 1, 1, 7)
wall(16, 4, 1, 1, '.')
wall(12, 6, 4, 1)
wall(22, 1, 1, 5)
wall(17, 6, 2, 1)
wall(20, 6, 3, 1)
wall(26, 6, 2, 1)
wall(1, 8, 2, 1)
wall(5, 8, 4, 1)
wall(11, 8, 5, 1)
wall(20, 8, 5, 1)
wall(26, 8, 2, 1)
wall(8, 9, 1, 5)
wall(8, 11, 1, 1, '.')
wall(1, 11, 5, 1)
wall(10, 10, 4, 1)
wall(16, 10, 1, 6)
wall(16, 14, 1, 1, '.')
wall(18, 10, 3, 1)
wall(22, 10, 1, 4)
wall(23, 12, 2, 1)
wall(26, 12, 2, 1)
wall(10, 12, 1, 3)
wall(12, 13, 3, 1)
wall(18, 12, 3, 1)
for (const [x, y, w, h] of [
  [3, 3, 2, 2],
  [9, 2, 2, 3],
  [13, 2, 2, 1],
  [18, 2, 3, 1],
  [19, 4, 2, 1],
  [24, 2, 1, 2],
  [25, 5, 2, 1],
  [4, 9, 2, 1],
  [4, 13, 2, 2],
  [12, 15, 2, 1],
  [18, 9, 1, 1],
  [24, 9, 2, 1],
  [24, 14, 2, 1],
])
  wall(x, y, w, h, 'T')
for (const t of gaps) layout[t] = '.'
export const walkable = (t, hunter = false) => layout[t] === '.' && (!hunter || !gaps.includes(t))
export function path(from, to, avoid = new Set(), hunter = false) {
  if (from === to) return []
  const seen = new Map([[from, null]]),
    queue = [from]
  for (let i = 0; i < queue.length; i++) {
    for (const next of neighbors(queue[i])) {
      if (!walkable(next, hunter) || seen.has(next) || avoid.has(next)) continue
      seen.set(next, queue[i])
      if (next === to) {
        const route = []
        for (let v = next; v !== from; v = seen.get(v)) route.push(v)
        return route.reverse()
      }
      queue.push(next)
    }
  }
  return []
}
function agent(t) {
  return { t, from: t, cool: 0, period: 1 }
}
export function position(actor) {
  const [x, y] = xy(actor.t),
    [a, b] = xy(actor.from)
  const k = Math.max(0, actor.cool / actor.period)
  return [x + (a - x) * k, y + (b - y) * k]
}
function move(a, n, time) {
  a.from = a.t
  a.t = n
  a.period = time
  a.cool = time
}
function sight(a, b, avoid) {
  const [x, y] = xy(a),
    [u, v] = xy(b)
  const n = Math.max(Math.abs(x - u), Math.abs(y - v)) * 2
  for (let i = 1; i < n; i++) {
    const t = tile(Math.round(x + ((u - x) * i) / n), Math.round(y + ((v - y) * i) / n))
    if (!walkable(t, true) || avoid.has(t)) return false
  }
  return true
}
export class Chase {
  constructor(companion = false, retries = 0, rng = Math.random) {
    this.you = agent(start)
    this.him = agent(patrol[0])
    this.along = companion
    this.mom = agent(tile(1, 14))
    this.rng = rng
    this.rage = 0
    this.rest = 0
    this.tracked = 0
    this.dark = false
    this.running = false
    this.power = false
    this.key = false
    this.hidden = false
    this.flash = 2 + Math.min(2, retries)
    this.stamina = 100
    this.blocks = new Map()
    this.freeze = 0
    this.safe = 2
    this.hunt = 0
    this.last = start
    this.target = 1 + Math.floor(rng() * (patrol.length - 1))
    this.relief = Math.min(retries, 3) * 0.024
    this.distance = 16
    this.elapsed = 0
    this.events = []
    this.foot = false
    this.sprint = false
  }
  redirect() {
    this.target = (this.target + 1 + Math.floor(this.rng() * (patrol.length - 1))) % patrol.length
  }
  notify(msg, sfx) {
    this.events.push([msg, sfx])
  }
  use() {
    const t = this.you.t
    if (lockers.includes(t)) {
      this.hidden = !this.hidden
      this.hunt = 0
      if (!this.hidden) this.safe = 1.8
      else {
        this.redirect()
      }
      this.notify(this.hidden ? '屏住呼吸　·　按 E 離開' : '趁現在走。', 'closet')
    } else if (chairs.includes(t) && !this.blocks.has(t)) {
      this.blocks.set(t, 6)
      this.notify('椅子擋住了路，快走！', 'fall')
    } else this.notify('站在藍色衣櫃或棕色椅子上，再按 E。')
  }
  fire() {
    if (this.hidden) return
    if (!this.flash) {
      this.notify('閃光燈沒電了。')
      return
    }
    if (this.freeze > 0) return
    this.rage = 0
    this.tracked = 0
    this.flash--
    this.freeze = 3.6
    this.hunt = 0
    this.safe = 3.8
    this.notify('爸爸的腳步停了。', 'flicker')
  }
  step(dt, dir, sprint = false) {
    if (this.result) return
    if (dir >= 0) this.running = true
    if (!this.running) return
    const a = this.you,
      b = this.him
    this.elapsed += dt
    for (const k of ['freeze', 'safe', 'hunt', 'rage', 'rest']) this[k] = Math.max(0, this[k] - dt)
    for (const [k, v] of this.blocks) v > dt ? this.blocks.set(k, v - dt) : this.blocks.delete(k)
    a.cool = Math.max(0, a.cool - dt)
    this.mom.cool = a.cool
    this.sprint = sprint && this.stamina > 1 && !this.hidden && dir >= 0
    this.foot = false
    if (!this.hidden && dir >= 0) {
      const n = neighbors(a.t)[dir]
      this.foot = walkable(n) || a.cool > 0
      if (!a.cool && walkable(n)) {
        const before = a.t
        move(a, n, (this.along ? 0.202 : 0.178) * (this.sprint ? 0.63 : 1))
        if (this.along) move(this.mom, before, a.period)
        if (a.t === fuse && !this.power) {
          this.power = true
          this.notify('總閘已開　·　去右上方找黃銅鑰匙', 'bang')
        }
        if (a.t === brass && !this.key) {
          if (this.power) {
            this.key = true
            this.notify('鑰匙到手！往右下後門，或上方氣窗。', 'key')
          } else this.notify('電子櫃沒電。先去左上方扳總閘。')
        }
        if (a.t === exit || a.t === windowExit) {
          if (this.key) {
            this.egress = a.t === exit ? 'door' : 'window'
            this.result = 'escaped'
            return
          }
          this.notify('還缺右上方的黃銅鑰匙。')
        }
      }
    }
    this.stamina = Math.max(0, Math.min(100, this.stamina + (this.sprint && this.foot ? -32 : 18) * dt))
    const [x, y] = position(a),
      [u, v] = position(b)
    this.distance = Math.hypot(x - u, y - v)
    this.dark = shadows.has(a.t) && !this.sprint
    if (this.freeze > 0) return
    if (!this.hidden && !this.safe && !gaps.includes(a.t)) {
      if (this.distance < 0.72) {
        this.result = 'caught'
        return
      }
      if (
        (this.distance < (this.dark ? 2.5 : 8) && sight(a.t, b.t, this.blocks)) ||
        this.distance < (this.sprint ? 6 : this.dark ? 1.3 : 3.2)
      ) {
        if (!this.hunt) this.notify('爸爸發現我了！', 'scream')
        this.hunt = 3.7
        this.last = a.t
      }
    }
    this.tracked = this.hunt ? this.tracked + dt : 0
    if (this.tracked > 1.55 && !this.rest) {
      this.rage = 2.25
      this.rest = 10
      this.notify('爸爸怒吼著衝過來了！快閃光或躲藏', 'roar')
    }
    b.cool = Math.max(0, b.cool - dt)
    if (b.cool) return
    if (this.hunt && b.t === this.last) this.hunt = 0
    if (b.t === patrol[this.target]) this.redirect()
    const route = path(b.t, this.hunt ? this.last : patrol[this.target], this.blocks, true)
    if (route.length) move(b, route[0], (this.hunt ? (this.rage ? 0.167 : 0.228) : 0.34) + this.relief)
    else {
      this.hunt = 0
      this.redirect()
      b.cool = 0.15
    }
  }
}
