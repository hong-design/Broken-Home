// Feet travel on the floor. Objects on walls and furniture use the nearest reachable approach.
const floors = {
  living: [400, 300, 1080, 520, 460, 500, [650, 372, 898, 433]],
  child: [510, 337, 966, 528, 725, 525, [510, 337, 578, 452]],
  memory: [510, 337, 966, 528, 725, 525, [510, 337, 578, 452]],
  bath: [422, 343, 1050, 520, 720, 517],
  master: [415, 310, 1040, 534, 737, 531, [522, 310, 790, 448]],
  kitchen: [438, 355, 1050, 568, 590, 555, [645, 406, 866, 502]],
  hall: [84, 553, 1350, 553, 225, 553],
  loop: [84, 553, 1350, 553, 260, 553],
  escape: [88, 553, 1350, 553, 363, 553],
  foyer: [108, 570, 1330, 570, 350, 570],
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
export const distance = (p, q) => Math.hypot(p.x - q.x, p.y - q.y)
const step = 16
export class Floor {
  constructor(id, door) {
    this.id = id
    this.bounds = floors[id]
    const [l, t, r, b, x, y] = this.bounds
    this.nodes = []
    for (let i = l; i <= r; i += step)
      for (let j = t; j <= b; j += step) if (this.free(i, j)) this.nodes.push({ x: i, y: j })
    this.grid = new Map(this.nodes.map((p) => [p.x * 1000 + p.y, p]))
    this.player = door ? { ...this.near(door) } : { x, y }
  }
  free(x, y) {
    const [l, t, r, b, , , box] = this.bounds
    return (
      x >= l &&
      x <= r &&
      y >= t &&
      y <= b &&
      (!box || x < box[0] || y < box[1] || x > box[2] || y > box[3])
    )
  }
  near(pt) {
    return this.nodes.reduce((a, b) => (distance(a, pt) < distance(b, pt) ? a : b))
  }
  path(from, pt) {
    const start = this.near(from),
      end = this.near(pt)
    const prev = new Map([[start, null]]),
      q = [start]
    for (const p of q) {
      if (p === end) {
        const list = []
        for (let v = end; v; v = prev.get(v)) list.push(v)
        return list.reverse()
      }
      for (const dx of [-step, 0, step])
        for (const dy of [-step, 0, step]) {
          const n = this.grid.get((p.x + dx) * 1000 + p.y + dy)
          if (
            n &&
            this.id === 'living' &&
            pt.id &&
            pt.id !== 'glass' &&
            distance(n, { x: 549, y: 424 }) < 34 &&
            distance(start, { x: 549, y: 424 }) >= 34
          )
            continue
          if (n && !prev.has(n) && this.free(n.x, p.y) && this.free(p.x, n.y)) {
            prev.set(n, p)
            q.push(n)
          }
        }
    }
    throw Error('Disconnected floor ' + this.id)
  }
  walk(dx, dy, budget) {
    const [l, t, r, b] = this.bounds,
      p = this.player
    if (t === b && !dx) dx = dy
    const factor = budget / (Math.hypot(dx, t === b ? 0 : dy) || 1)
    const x = clamp(p.x + dx * factor, l, r),
      y = clamp(p.y + dy * factor, t, b)
    if (this.free(x, p.y)) p.x = x
    if (this.free(p.x, y)) p.y = y
  }
}
export function follow(p, route, budget) {
  while (route.length && budget > 0) {
    const dst = route[0],
      len = distance(p, dst)
    if (len <= budget) {
      Object.assign(p, dst)
      budget -= len
      route.shift()
    } else {
      p.x += ((dst.x - p.x) * budget) / len
      p.y += ((dst.y - p.y) * budget) / len
      break
    }
  }
  return route.length === 0
}
// A search begins outside a door, moves through the room, then passes the hiding spot.
export class Search {
  constructor(floor, retries, first = false, rng = Math.random) {
    this.floor = floor
    const [l, t, r, b] = floor.bounds
    const doors = {
      living: [
        [1070, 313],
        [418, 511],
      ],
      child: [[730, 518]],
      kitchen: [[595, 555]],
      hall: [
        [104, 553],
        [1310, 553],
        [602, 553],
      ],
    }
    const entries = doors[floor.id]
    const [x, y] = entries[first ? 0 : Math.floor(rng() * entries.length)]
    this.father = { ...floor.near({ x, y }) }
    this.direction = this.father.x < floor.player.x ? -1 : 1
    this.approach = (first ? 9 : 6 + rng() * 2) + Math.min(retries, 3) * 2
    this.away = this.approach
    this.route = floor.path(this.father, { x: rng() < 0.5 ? l : r, y: rng() < 0.5 ? t : b })
    this.patrol = first ? 3 : 1.8 + rng() * 1.8
    this.passed = false
    this.risk = 0
  }
  step(dt) {
    const p = this.floor.player
    if (this.away > 0) {
      this.away -= dt
      this.risk = 0.16 + 0.48 * (1 - this.away / this.approach)
      return
    }
    this.patrol -= dt
    if (this.patrol <= 0 && !this.route.length) this.route = this.floor.path(this.father, p)
    follow(this.father, this.route, dt * (this.patrol > 0 ? 102 : 188))
    const d = distance(p, this.father)
    this.risk = 0.61 + 0.39 * Math.max(0, 1 - d / 550)
    return d < 32
  }
  hide() {
    this.progress = 0
    this.passLength = 4.2 + Math.min(1.7, Math.max(0, this.away) * 0.2)
  }
  past(dt) {
    this.progress = Math.min(1, this.progress + dt / this.passLength)
    this.risk = Math.sin(Math.PI * this.progress)
    this.passed = this.progress >= 1
    return this.passed
  }
  get pan() {
    return this.progress != null
      ? this.direction * (1 - 2 * this.progress)
      : clamp((this.father.x - this.floor.player.x) / 360, -0.94, 0.94)
  }
}

// Off-screen patrol shares the same hallway as the player. A door crossing can
// be heard before the search, even when the player is in a different room.
export class Patrol {
  constructor(rng = Math.random) {
    this.rng = rng
    this.rooms = ['living', 'kitchen', 'child']
    this.room = 'hall'
    this.time = 8
    this.last = 'living'
  }
  advance(dt, playerRoom) {
    this.time -= dt
    if (this.time > 0) return false
    if (this.room === 'hall') {
      const options = this.rooms.filter((id) => id !== this.last)
      this.room = options[Math.floor(this.rng() * options.length)]
      this.last = this.room
      this.time = 6 + this.rng() * 7
    } else {
      this.room = 'hall'
      this.time = 5 + this.rng() * 3
    }
    return this.room === playerRoom ? 'enter' : 'pass'
  }
  side(playerRoom, x) {
    if (playerRoom === 'hall') return Math.sign({ living: 117, kitchen: 598, child: 926 }[this.last] - x)
    if (playerRoom === 'living') return 1
    return Math.sign((playerRoom === 'kitchen' ? 596 : 725) - x)
  }
}
