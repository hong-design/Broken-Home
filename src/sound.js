import { asset } from './files.js'
import voices from './voices.json' with { type: 'json' }
export const speech = voices
// The supplied MP3s are streamed. Only short non-musical cues use oscillators.
export const tracks =
  'danger panic shadow drawer clock closet paper pick page key glass walk heavy step bang door unlock past fear chase box gentle piano calm pant roar drop flicker slam scrape fall scream'.split(
    ' ',
  )
tracks.push(...Object.values(voices).map((v) => v[0]))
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
    if (this.voice && this.live.has(this.voice)) {
      if (this.paused && !this.voice.paused) {
        this.heldVoice = true
        this.voice.pause()
      }
      if (!this.paused && this.heldVoice) {
        this.heldVoice = false
        this.voice.play().catch(() => {})
      }
    }
    const level = (this.options.volume / 100) * (this.paused ? 0.12 : 1)
    if (this.bus) this.bus.gain.value = level
    for (const a of this.live)
      a.volume = Math.min(
        1,
        a.gain * level * (a === this.loops.music && this.live.has(this.voice) ? 0.34 : 1),
      )
  }
  play(id, gain = 0.55, limit = 0, loop = false) {
    if (!id || !this.ctx || !this.assets[id]) return
    const a = new Audio(this.assets[id])
    a.loop = loop
    a.gain = gain
    if (loop && id === 'heavy') {
      const source = this.ctx.createMediaElementSource(a)
      a.pan = this.ctx.createStereoPanner()
      source.connect(a.pan).connect(this.ctx.destination)
    }
    this.live.add(a)
    this.sync()
    a.onended = () => {
      this.live.delete(a)
      this.sync()
    }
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
  speak(id) {
    this.stop(this.voice)
    this.voice = id ? this.play(id, 0.95) : null
    this.sync()
  }
  pursuit(pan, level) {
    this.loop('enemy', 'heavy', level)
    const track = this.loops.enemy
    if (track?.pan) track.pan.pan.setTargetAtTime(pan, this.ctx.currentTime, 0.04)
  }
  music(id) {
    this.loop('music', id, 0.33)
  }
  quiet() {
    for (const id of ['enemy', 'walk', 'danger', 'clock', 'pant']) this.loop(id, null)
  }
  // Soft filtered rain on the eaves, damped inside a cupboard.
  weather(id, hidden) {
    if (!this.ctx) return
    const ctx = this.ctx
    if (!this.rain) {
      const buf = ctx.createBuffer(2, ctx.sampleRate * 4, ctx.sampleRate)
      for (let ch = 0; ch < 2; ch++) {
        const samples = buf.getChannelData(ch)
        let prev = 0
        for (let i = 0; i < samples.length; i++) {
          prev = 0.945 * prev + 0.055 * (Math.random() * 2 - 1)
          samples[i] = prev
        }
      }
      const src = ctx.createBufferSource()
      src.buffer = buf
      src.loop = true
      this.rain = ctx.createGain()
      this.rain.gain.value = 0
      src.connect(this.rain).connect(this.bus)
      src.start()
    }
    const level = hidden
      ? 0.018
      : ({ title: 0.13, foyer: 0.16, outside: 0.21, maze: 0.025, shadow: 0.06, rebirth: 0 }[id] ?? 0.075)
    if (this.wet !== level) {
      this.wet = level
      this.rain.gain.setTargetAtTime(level, ctx.currentTime, 0.4)
    }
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
  knock(wrong = false) {
    for (const t of wrong ? [0, 0.21, 0.42, 0.63] : [0, 0.21, 0.66])
      this.tone(210, 0.26, 0.35, 58, t, 0.38, 'triangle')
  }
  phone() {
    for (const t of [0, 0.27, 1.2, 1.47]) this.tone(780, 0.26, 0.1, 785, t, -0.2, 'triangle')
  }
  siren() {
    for (let i = 0; i < 4; i++)
      this.tone(i % 2 ? 890 : 530, 0.85, 0.075, i % 2 ? 530 : 890, i * 0.51, 0.55 - i * 0.32)
  }
}
