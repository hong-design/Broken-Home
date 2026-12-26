import { asset } from './files.js'
// The supplied MP3s are streamed. Only short non-musical cues use oscillators.
export const tracks =
  'danger panic shadow drawer clock closet paper pick page key glass walk heavy step bang door unlock past fear chase box gentle piano calm'.split(
    ' ',
  )
export class Sound {
  constructor(options) {
    this.options = options
    this.assets = Object.fromEntries(
      tracks.map((id) => [id, new URL(asset('audio/' + id + '.mp3'), document.baseURI).href]),
    )
    this.live = new Set()
    this.loops = {}
  }
  unlock() {
    if (!this.ctx) {
      this.ctx = new AudioContext()
      this.bus = this.ctx.createGain()
      this.bus.connect(this.ctx.destination)
      this.sync()
    }
    if (this.ctx.state === 'suspended') this.ctx.resume()
  }
  sync() {
    const level = (this.options.volume / 100) * (this.paused ? 0.12 : 1)
    if (this.bus) this.bus.gain.value = level
    for (const a of this.live) a.volume = Math.min(1, a.gain * level)
  }
  play(id, gain = 0.55, limit = 0, loop = false) {
    if (!id || !this.ctx || !this.assets[id]) return
    const a = new Audio(this.assets[id])
    a.loop = loop
    a.gain = gain
    this.live.add(a)
    this.sync()
    a.onended = () => this.live.delete(a)
    a.play().catch((e) => {
      this.live.delete(a)
      if (e.name !== 'AbortError') console.warn(id, e.message)
    })
    if (limit) setTimeout(() => this.stop(a), limit)
    return a
  }
  stop(a) {
    if (a) {
      a.pause()
      this.live.delete(a)
    }
  }
  loop(slot, id, gain) {
    const old = this.loops[slot]
    if (old && old.src === this.assets[id]) {
      if (old.gain !== gain) {
        old.gain = gain
        this.sync()
      }
      return
    }
    this.stop(old)
    this.loops[slot] = this.play(id, gain, 0, true)
  }
  music(id) {
    this.loop('music', id, 0.33)
  }
  quiet() {
    for (const id of ['enemy', 'walk', 'danger', 'clock']) this.loop(id, null)
  }
  tone(hz, length, gain, to = hz, delay = 0, pan = 0, type = 'sine') {
    const c = this.ctx
    if (!c) return
    const t = c.currentTime + delay,
      o = c.createOscillator(),
      g = c.createGain(),
      p = c.createStereoPanner()
    o.type = type
    o.frequency.setValueAtTime(hz, t)
    o.frequency.exponentialRampToValueAtTime(to, t + length)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(gain, t + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, t + length)
    p.pan.value = pan
    o.connect(g).connect(p).connect(this.bus)
    o.start(t)
    o.stop(t + length + 0.02)
  }
  beat(power = 0.5, pan = 0) {
    this.tone(110, 0.25, power, 42, 0, pan)
    this.tone(94, 0.28, power * 0.75, 43, 0.17, pan)
  }
  knock() {
    for (const t of [0, 0.21, 0.66]) this.tone(210, 0.26, 0.35, 58, t, 0.38, 'triangle')
  }
  phone() {
    for (const t of [0, 0.27, 1.2, 1.47]) this.tone(780, 0.26, 0.1, 785, t, -0.2, 'triangle')
  }
  siren() {
    for (let i = 0; i < 4; i++)
      this.tone(i % 2 ? 890 : 530, 0.85, 0.075, i % 2 ? 530 : 890, i * 0.51, 0.55 - i * 0.32)
  }
}
