import * as M from './maze.js'
import { rooms } from './story.js'
export const images =
  'master living kitchen bath empty hall lamp escape foyer night child crack parents girl friend phone letter pieces glass closet book plan'.split(
    ' ',
  )
const W = 1440,
  H = 810,
  pi = Math.PI
function box(c, x, y, w, h, color) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}
function line(c, x, y, u, v, color, w = 1) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  c.strokeStyle = color
  c.lineWidth = w
  c.stroke()
}
function dot(c, x, y, r, color, ry = r) {
  c.fillStyle = color
  c.beginPath()
  c.ellipse(x, y, r, ry, 0, 0, pi * 2)
  c.fill()
}
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, 'transparent')
  box(c, x - r, y - r, r * 2, r * 2, g)
}
function veil(c, x, y, u, v, ...colors) {
  const g = c.createLinearGradient(x, y, u, v)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  box(c, 0, 0, W, H, g)
}
function surface(w = W, h = H) {
  const a = document.createElement('canvas')
  a.width = w
  a.height = h
  return a
}
function seed(n) {
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return n / 4294967296
  }
}
function crack(c, ox, oy, scale, ink) {
  let rand = seed(718)
  c.save()
  c.translate(ox, oy)
  c.scale(scale, scale)
  const ends = []
  for (let i = 0; i < 11; i++) {
    const ang = ((i + rand() * 0.7) * pi * 2) / 11,
      len = 70 + rand() * 490
    let x = 0,
      y = 0
    const ray = []
    for (let j = 1; j <= 7; j++) {
      let r = ang + (rand() - 0.5) * 0.17
      let a = (Math.cos(r) * len * j) / 7,
        b = (Math.sin(r) * len * j) / 7
      line(c, x, y, a, b, ink, (8 - j) * 0.24)
      if (j === 2 || j === 5)
        line(c, a, b, a + Math.cos(r + 0.6) * 60, b + Math.sin(r + 0.6) * 60, ink, 0.65)
      x = a
      y = b
      ray.push([a, b])
    }
    ends.push(ray)
  }
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 2; j++) if (rand() < 0.6) line(c, ...ends[i][j], ...ends[i + 1][j], ink, 0.7)
  c.restore()
}
function portrait(c, img, x, y, h, kind = 'girl', light = 1) {
  c.save()
  dot(c, x, y, h * 0.2, '#06040abd', h * 0.038)
  c.filter = 'brightness(' + light + ') saturate(.75)'
  if (kind === 'man') c.drawImage(img, 0, 0, 1370, 3508, x - h * 0.178, y - h, h * 0.39, h)
  else if (kind === 'mother') c.drawImage(img, 1400, 340, 1080, 3168, x - h * 0.17, y - h, h * 0.342, h)
  else c.drawImage(img, x - (h * img.width) / img.height / 2, y - h, (h * img.width) / img.height, h)
  c.restore()
}
function shore(c) {
  const r = seed(618)
  veil(c, 0, 0, 0, 810, '#33445e', '#ce8170', '#ffd6a0', '#586577', '#292935')
  for (let i = 0; i < 88; i++) {
    const x = r() * 1440,
      y = r() * 317
    dot(c, x, y, 26 + r() * 135, '#fff4ce10', 3 + r() * 8)
  }
  glow(c, 939, 300, 360, '#ffd990dd')
  dot(c, 939, 300, 70, '#fff3c8')
  for (let x = 0; x < 1440; x += 2) {
    let y = 345 + Math.sin(x / 65) * 7 + Math.sin(x / 32) * 4 + Math.sin(x / 8) * 2
    box(c, x, y, 2, 48, '#70526388')
  }
  box(c, 0, 372, 1440, 300, '#546579')
  for (let i = 0; i < 2900; i++) {
    const x = r() * 1440,
      y = 373 + r() * 290
    box(c, x, y, 8 + r() * 79, r() * 3, r() > 0.5 ? '#d5ced331' : '#33355144')
    if (Math.abs(x - 938) < 25 + r() * (y - 315) * 0.7) box(c, x, y, r() * 61, r() * 4, '#ffd9a793')
  }
  for (let [x, y, s] of [
    [789, 165, 1],
    [864, 182, 0.62],
    [831, 111, 0.73],
    [1173, 236, 0.6],
    [1200, 218, 0.43],
  ]) {
    c.beginPath()
    c.moveTo(x - 26 * s, y - 11 * s)
    c.quadraticCurveTo(x - 6 * s, y - 10 * s, x, y)
    c.quadraticCurveTo(x + 7 * s, y - 12 * s, x + 20 * s, y - 16 * s)
    c.strokeStyle = '#494052'
    c.lineWidth = 3 * s
    c.stroke()
  }
  for (let i = 0; i < 14; i++) {
    box(c, 27 + i * 117, 491, 9, 220, '#282532')
    box(c, 26 + i * 117, 491, 10, 3, '#edb58c')
  }
  box(c, 0, 493, 1440, 9, '#2d2834')
  box(c, 0, 490, 1440, 3, '#ffc395')
  box(c, 0, 589, 1440, 5, '#282632')
  box(c, 0, 664, 1440, 146, '#584752')
  box(c, 0, 665, 1440, 5, '#f5bd92')
  for (let i = 0; i < 60; i++) box(c, r() * 1440, 675 + r() * 125, 30 + r() * 155, 1, '#ffd59840')
}
function breakfast(c) {
  const r = seed(27)
  box(c, 0, 0, W, H, '#70534e')
  box(c, 690, 72, 611, 451, '#493b39')
  box(c, 706, 90, 577, 421, '#c0cfce')
  glow(c, 1083, 361, 435, '#fff7c3')
  for (let i = 0; i < 18; i++) {
    const h = 62 + r() * 118
    box(c, 706 + i * 32, 509 - h, 33, h, '#8e8b83a6')
    for (let j = 0; j < 3; j++) box(c, 712 + i * 32, 516 - h + j * 21, 16, 13, '#fff3c54c')
  }
  for (const x of [899, 1100]) box(c, x, 90, 12, 421, '#78564c')
  box(c, 706, 280, 577, 12, '#815c51')
  box(c, 657, 510, 685, 25, '#483637')
  box(c, 657, 510, 685, 4, '#ffe4b1')
  for (let i = 0; i < 6; i++) {
    const x = 1222 + 27 * i
    box(c, x, 31, 27, 540, i % 2 ? '#764039c9' : '#a86550cc')
    box(c, x, 31, 4, 535, '#ffdd9d55')
  }
  for (let i = 0; i < 22; i++) {
    const x = 1167 + r() * 95 - 56,
      y = 324 + r() * 111
    line(c, 1172, 475, x, y, '#585337', 3)
    dot(c, x, y, 15, i % 2 ? '#5a6543' : '#707647', 8 + r() * 14)
  }
  box(c, 1133, 428, 77, 81, '#a76445')
  box(c, 1126, 419, 91, 18, '#c38056')
  veil(c, 0, 0, W, 0, 'transparent', '#ffe0a23c')
  box(c, 0, 619, W, 191, '#836052')
  for (let i = 0; i < 110; i++) box(c, r() * 1440, 620 + r() * 185, r() * 180, r() * 3, '#4c343245')
  dot(c, 1022, 701, 156, '#34263288', 36)
  dot(c, 1027, 688, 137, '#e5c4ac', 33)
  dot(c, 1027, 681, 127, '#fff3ce', 31)
  dot(c, 1027, 678, 82, '#e9dec0', 27)
  dot(c, 1029, 672, 31, '#efab4a', 15)
  dot(c, 1022, 668, 12, '#ffdf7b', 4)
  for (const x of [849, 1225]) {
    dot(c, x, 643, 55, '#45333a77', 13)
    c.strokeStyle = '#c5977d'
    c.lineWidth = 11
    c.beginPath()
    c.arc(x + 42, 595, 22, 0, pi * 2)
    c.stroke()
    box(c, x - 40, 562, 80, 73, '#e2b28f')
    dot(c, x, 635, 40, '#e2b28f', 9)
    dot(c, x, 562, 40, '#fff0c5', 10)
    dot(c, x, 562, 35, '#604138', 7)
    dot(c, x, 607, 13, '#38747b', 7)
    dot(c, x + 6, 606, 2, '#ffdb87')
    line(c, x - 9, 608, x - 18, 601, '#38747b', 5)
    line(c, x - 9, 606, x - 18, 612, '#38747b', 5)
  }
  glow(c, 1020, 333, 320, '#ffeca94c')
}
function city(c, dawn) {
  const rand = seed(119)
  veil(
    c,
    0,
    0,
    0,
    H,
    ...(dawn
      ? ['#334058', '#b48379', '#ffdc9a', '#584854']
      : ['#0a101c', '#273546', '#5e5a65', '#121928']),
  )
  glow(c, 995, 318, 370, dawn ? '#ffca8888' : '#9caec52c')
  for (let l = 0; l < 3; l++) {
    for (let x = -30; x < W;) {
      const w = 45 + rand() * 136,
        y = 125 + l * 104 + rand() * 185
      box(c, x, y, w, 600, ['#27334680', '#1d2535b3', '#161c29'][l])
      box(c, x + 8, y - 13, w * 0.55, 15, '#1c273690')
      line(c, x + w * 0.48, y - 42, x + w * 0.48, y, '#192231bb', 2)
      for (let u = x + 10; u < x + w - 10; u += 21)
        for (let v = y + 9; v < 592; v += 28) {
          if (rand() < 0.28) box(c, u, v, 10, 14, rand() < 0.23 ? '#ecbc8190' : '#7894ad58')
        }
      x += w + 4
    }
  }
  box(c, 0, 558, W, 252, dawn ? '#554955' : '#242936')
  for (let i = 0; i < 1800; i++) {
    const x = rand() * W,
      y = 562 + rand() * 244
    box(c, x, y, rand() * 75, rand() * 2, rand() > 0.6 ? '#aebdd31a' : '#07091440')
  }
  for (let x of [91, 619, 1301]) {
    box(c, x, 317, 5, 266, '#0f141c')
    box(c, x - 22, 308, 48, 12, '#171d26')
    dot(c, x, 320, 19, '#ffedbf', 5)
    glow(c, x, 320, 133, '#ffbd6f77')
    for (let i = 0; i < 75; i++)
      box(c, x + rand() * 46 - 24, 570 + rand() * 210, rand() * 36, 2, '#ffdd8830')
  }
  box(c, 0, 687, W, 130, '#111622')
  box(c, 0, 689, W, 3, '#847779')
  for (let x of [249, 1133]) {
    box(c, x, 118, 19, 584, '#0d1019')
    box(c, x, 118, 2, 584, '#53515b')
  }
  box(c, 180, 112, 1034, 44, '#101521')
  box(c, 200, 149, 992, 8, '#585059')
  box(c, 532, 155, 310, 7, '#ffedc3')
  glow(c, 697, 157, 266, '#ffdca63b')
  for (let x of [479, 987]) box(c, x, 543, 20, 158, '#0c1017')
  for (let y = 455; y <= 544; y += 30) {
    box(c, 419, y, 650, 26, '#352931')
    box(c, 419, y, 650, 3, '#8b6a57')
  }
  box(c, 414, 589, 660, 21, '#201a21')
  box(c, 417, 586, 653, 5, '#a67d60')
  box(c, 294, 290, 125, 196, '#383641')
  box(c, 300, 298, 112, 181, '#181923')
  box(c, 1011, 238, 111, 182, '#bcae97')
  box(c, 1018, 248, 98, 27, '#72504e')
  for (let i = 0; i < 12; i++) box(c, 1023, 285 + i * 10, 44 + rand() * 37, 3, '#56505c')
}
function furniture(c, x, y, S, r) {
  box(c, x + 1, y + 3, S - 2, S, '#110f14')
  box(c, x + 2, y + 2, S - 4, S - 6, '#442e29')
  box(c, x + 4, y + 2, S - 8, S - 9, '#694d3d')
  box(c, x + 4, y + 2, S - 8, 2, '#97765a')
  for (let k = 0; k < 15; k++) box(c, x + 4 + r() * 16, y + 5 + r() * 21, r() * 14, 1, '#2f181a66')
  if (r() > 0.4) {
    box(c, x + 8, y + 6, 13, 18, '#afa28c91')
    box(c, x + 10, y + 8, 8, 2, '#291e2990')
  } else {
    dot(c, x + 18, y + 17, 9, '#342123')
    dot(c, x + 18, y + 14, 7, '#9c8974')
    dot(c, x + 18, y + 14, 5, '#453435')
  }
}
function floorplan(c) {
  const r = seed(28),
    S = M.cell
  c.save()
  c.translate(M.left, M.top)
  for (const [t, a] of M.layout.entries()) {
    const [i, j] = M.xy(t),
      x = i * S,
      y = j * S
    if (a === '#') {
      box(c, x, y, S, S, '#0b0d14')
      if (M.walkable(t + M.cols) || M.layout[t + M.cols] === 'T') {
        box(c, x, y + S - 12, S, 12, '#332f39')
        box(c, x, y + S - 12, S, 2, '#7f6a63')
        box(c, x, y + S - 3, S, 2, '#15151d')
      }
      if (M.walkable(t + 1)) box(c, x + S - 4, y, 4, S, '#655657')
      if (M.walkable(t - 1)) box(c, x, y, 3, S, '#564951')
      if (M.walkable(t - M.cols)) box(c, x, y, S, 3, '#837072')
      continue
    }
    let color =
      i <= 6 && j < 6
        ? '#5c5760'
        : i > 22 && j < 6
          ? '#56505a'
          : j === 7 || j === 11
            ? '#5e4741'
            : j >= 12
              ? '#544347'
              : '#5c4848'
    box(c, x, y, S, S, color)
    for (let l = 0; l < 3; l++) {
      box(c, x, y + l * 13, S, 12, 'rgba(10,12,27,' + r() * 0.18 + ')')
      box(c, x, y + l * 13, S, 1, '#251c24aa')
      if (r() > 0.38) box(c, x + (j % 2 ? 3 : 19), y + l * 13, 1, 13, '#291f2699')
    }
    for (let l = 0; l < 25; l++)
      box(c, x + r() * 25, y + r() * 37, r() * 14, 1, r() > 0.5 ? '#23182150' : '#c9bda224')
    if (M.layout[t - M.cols] === '#') box(c, x, y, S, 8, '#130f1f51')
    if (M.layout[t - 1] === '#') box(c, x, y, 5, S, '#100f1b44')
    if (a === 'T') furniture(c, x, y, S, r)
  }
  for (const [i, j, w, h] of [
    [8, 5, 7, 1],
    [17, 5, 4, 1],
    [10, 11, 5, 1],
    [23, 13, 4, 1],
    [1, 12, 6, 1],
  ]) {
    c.save()
    c.translate(i * S + 3, j * S + 4)
    const width = w * S - 6,
      height = h * S - 8
    box(c, 0, 0, width, height, '#57232a80')
    c.strokeStyle = '#bb956b88'
    c.strokeRect(3, 3, width - 6, height - 6)
    for (let x = 12; x < width - 12; x += 15) {
      line(c, x, 6, x + 6, 12, '#ae7d5180')
      line(c, x + 6, 12, x + 12, 6, '#ae7d5180')
    }
    c.restore()
  }
  for (const i of [M.fuse, M.brass, M.exit, M.start, M.tile(11, 7), M.tile(20, 4), M.tile(16, 9)]) {
    const [x, y] = M.xy(i)
    glow(c, x * S + 20, y * S + 20, 126, '#ffc67348')
  }
  c.restore()
}
function marker(c, t, txt, col, focus = false) {
  const [x, y] = M.xy(t),
    a = M.left + (x + 0.5) * M.cell,
    b = M.top + (y + 0.5) * M.cell
  if (focus) glow(c, a, b, 62, col + '88')
  box(c, a - 16, b - 16, 32, 32, '#151721')
  c.strokeStyle = col
  c.lineWidth = focus ? 2 : 1
  c.strokeRect(a - 16, b - 16, 32, 32)
  c.fillStyle = col
  c.font = 'bold 20px "Microsoft JhengHei"'
  c.textAlign = 'center'
  c.fillText(txt, a, b + 7)
}
function figure(c, pos, who, t, walking) {
  const [x, y] = pos
  c.save()
  c.translate(M.left + (x + 0.5) * M.cell, M.top + (y + 0.5) * M.cell)
  const enemy = who === 'man',
    mother = who === 'mother',
    coat = enemy ? '#160e19' : mother ? '#bd9aa9' : '#a5dddd'
  if (enemy) c.scale(1.23, 1.23)
  dot(c, 0, 6, 14, '#0a0b13a8', 11)
  const sway = walking ? Math.sin(t * 16) * 4 : 0
  for (const d of [-1, 1]) {
    dot(c, d * 5, 10 + d * sway, 4, '#17151c', 6)
    dot(c, d * 10, 3 - d * sway, 4, coat, 7)
  }
  dot(c, 0, 3, 10, coat, 11)
  dot(c, 0, -4, 11, enemy ? '#100d14' : '#211c26', 12)
  dot(c, 0, -1, 8, enemy ? '#170e14' : '#ebcdb5', 7)
  dot(c, 0, -9, 10, enemy ? '#0b0b0e' : '#251e29', 6)
  line(c, -8, -9, -2, -3, '#221b26', 4)
  for (let d of [-1, 1]) dot(c, d * 4, 0, 1.5, enemy ? '#ff4029' : '#221f2c')
  if (!enemy) {
    line(c, -5, -23, 0, -19, coat, 3)
    line(c, 5, -23, 0, -19, coat, 3)
  }
  c.restore()
}
function chase(c, m, t, soft) {
  for (const k of M.lockers) marker(c, k, '藏', '#95d9e1')
  for (const k of M.gaps) marker(c, k, '隙', '#d8c4a3')
  for (const k of M.chairs) marker(c, k, m.blocks.has(k) ? '擋' : '椅', '#d8a471')
  marker(c, M.fuse, m.power ? '開' : '閘', m.power ? '#afc3b3' : '#ffdc84', !m.power)
  marker(c, M.brass, m.key ? '空' : '鑰', m.key ? '#afc3b3' : '#ffdc84', m.power && !m.key)
  marker(c, M.exit, '門', '#9af4b6', m.key)
  const [x, y] = M.position(m.you),
    [a, b] = M.position(m.him)
  glow(
    c,
    M.left + M.cell * (a + 0.5),
    M.top + M.cell * (b + 0.5),
    96,
    m.freeze ? '#b0d4ec88' : '#ef281b9c',
  )
  glow(c, M.left + M.cell * (x + 0.5), M.top + M.cell * (y + 0.5), 88, '#f4dda853')
  if (m.along && !m.hidden && m.trail[0] !== m.you.t) figure(c, M.xy(m.trail[0]), 'mother', t, m.foot)
  figure(c, [a, b], 'man', t, !m.freeze && m.running)
  if (!m.hidden) figure(c, [x, y], 'girl', t, m.foot)
  else marker(c, m.you.t, '我', '#fff5d0', true)
  if (m.freeze > 3.3)
    box(c, 0, 0, W, H, 'rgba(218,229,255,' + (m.freeze - 3.3) * (soft ? 0.3 : 1.6) + ')')
}
export class Painter {
  constructor(scene) {
    this.tex = scene.textures.createCanvas('world', W, H)
    this.c = this.tex.context
    scene.add.image(0, 0, 'world').setOrigin(0)
    this.art = Object.fromEntries(images.map((k) => [k, scene.textures.get(k).getSourceImage()]))
    this.bg = surface()
    const r = seed(95)
    this.dust = Array.from({ length: 126 }, () => [r() * W, r() * H, 0.35 + r() * 1.6])
  }
  backdrop(id) {
    const c = this.bg.getContext('2d'),
      art = this.art,
      room = rooms[id]
    c.save()
    box(c, 0, 0, W, H, '#090b10')
    if (id === 'title') {
      c.filter = 'brightness(1.53) saturate(.83)'
      c.drawImage(art.foyer, -185, -193, 2980, 1277)
      c.filter = 'none'
      portrait(c, art.girl, 988, 778, 426, 'girl', 0.84)
      veil(c, 0, 0, 1310, 0, '#06080dfb', '#090a11e5', '#090b1380', 'transparent', '#06081450')
      veil(c, 0, 0, 0, H, '#06070fb0', 'transparent', 'transparent', '#06070f48', '#05070dfe')
      crack(c, 1357, 107, 0.94, '#d6e0f02c')
      crack(c, 24, 691, 0.7, '#b0bbc127')
    } else if (id === 'maze') {
      floorplan(c)
    } else if (['outside', 'wound', 'pursuit', 'shadow', 'rebirth'].includes(id)) {
      if (id === 'shadow') {
        shore(c)
        portrait(c, art.girl, 996, 713, 369, 'girl', 0.94)
        portrait(c, art.parents, 1140, 713, 413, 'mother', 0.91)
      } else if (id === 'rebirth') breakfast(c)
      else if (id === 'outside') {
        city(c, false)
        c.drawImage(art.phone, 278, 311, 155, 155)
        c.drawImage(art.letter, 807, 469, 110, 110)
        c.drawImage(art.book, 546, 488, 129, 129)
      } else if (id === 'wound') {
        c.filter = 'brightness(1.85)'
        c.drawImage(art.lamp, -1508, -154, 3250, 1392)
        c.filter = 'none'
        portrait(c, art.girl, 1032, 753, 388, 'girl', 0.61)
        glow(c, 1008, 250, 257, '#fab98832')
      } else {
        c.filter = 'brightness(1.65)'
        c.drawImage(art.night, 20, -225, 3110, 1332)
        c.filter = 'none'
        portrait(c, art.parents, 1015, 772, 593, 'man', 0.12)
        glow(c, 1008, 392, 292, '#e0362917')
      }
      if (id !== 'outside') veil(c, 0, 0, 1160, 0, '#090a10', '#090a10eb', '#070710ad', 'transparent')
      veil(c, 0, 0, 0, H, '#070916ce', 'transparent', 'transparent', '#080911e8')
    } else if (room?.top) {
      c.filter = 'blur(19px) brightness(1.15)'
      c.drawImage(art[room.image], -120, -280, 1660, 1245)
      c.filter = 'none'
      box(c, 0, 0, W, H, '#0b0d1590')
      c.filter = 'brightness(3.35) saturate(.88)'
      c.drawImage(art[room.image], 264, 60, 912, 684)
      c.filter = 'none'
      if (id === 'living') c.drawImage(art.glass, 487, 365, 127, 127)
      if (id === 'master' || id === 'memory')
        crack(c, id === 'master' ? 929 : 538, 166, 0.51, '#080711c2')
      veil(c, 0, 0, 0, H, '#080911aa', 'transparent', 'transparent', 'transparent', '#080911cb')
    } else if (room) {
      c.filter = 'brightness(1.92)'
      c.drawImage(art[room.image], 0, 85, 1440, 617)
      c.filter = 'none'
      if (id === 'loop') {
        c.globalAlpha = 0.3
        c.drawImage(art.crack, 0, 204, 1440, 378)
        c.globalAlpha = 1
      }
      const x = { foyer: 344, hall: 407, loop: 724, escape: 693 }[id]
      portrait(c, art.girl, x, id === 'foyer' ? 566 : 548, 211, 'girl', 0.75)
      veil(c, 0, 0, 0, H, '#090b10', '#090b10bb', 'transparent', 'transparent', '#090b10bb', '#090b10')
    }
    c.restore()
  }
  draw(g, t) {
    const c = this.c,
      id = g.background
    if (!id) return
    if (id !== this.current) {
      this.current = id
      this.backdrop(id)
      if (!g.opt.soft)
        document.querySelector('#world').animate([{ opacity: 0.06 }, { opacity: 1 }], { duration: 530 })
    }
    const room = rooms[id],
      soft = g.opt.soft
    const fear = room && g.s.chapter === 2 ? g.s.fear / 100 : 0
    const risk = g.risk || 0
    c.save()
    if (!soft && risk > 0.5) c.translate(Math.sin(t * 48) * risk * 3, Math.cos(t * 39) * risk * 2)
    if (!soft && fear > 0.45) {
      c.translate(720, 405)
      c.rotate(Math.sin(t * 1.9) * 0.015 * fear)
      c.scale(1.025, 1.025)
      c.translate(-720, -405)
    }
    c.drawImage(this.bg, 0, 0)
    if (id === 'maze') chase(c, g.maze, t, soft)
    else if (id === 'title') {
      glow(c, 988, 142, 288, 'rgba(255,177,99,' + (0.15 + Math.sin(t * 3) * 0.034) + ')')
    } else if (room?.top) {
      const p = g.cursor
      let light = c.createRadialGradient(p.x, p.y, 26, p.x, p.y, 475)
      light.addColorStop(0, '#ffe0a31d')
      light.addColorStop(0.36, '#20162815')
      light.addColorStop(1, '#03051259')
      box(c, 0, 0, W, H, light)
      if (fear > 0.32) {
        c.globalAlpha = fear * 0.6
        c.drawImage(this.art.crack, 264, 172, 912, 347)
        c.globalAlpha = 1
      }
    }
    if (id !== 'maze' && !soft) {
      for (const [x, y, r] of this.dust) {
        if (id === 'outside') {
          const v = (y + t * 320 * r) % H
          line(c, x, v, x - 6, v + 21 * r, '#d8edff33')
        } else dot(c, (x + t * r * 3) % W, (H + y - ((t * r * 4) % H)) % H, r * 0.81, '#ffedc64c')
      }
    }
    if (risk > 0)
      veil(
        c,
        0,
        0,
        W,
        0,
        'rgba(140,12,6,' + risk * 0.5 + ')',
        'transparent',
        'transparent',
        'rgba(140,12,6,' + risk * 0.5 + ')',
      )
    if (fear > 0.5 && !soft)
      box(c, 0, 0, W, H, 'rgba(22,9,18,' + (0.09 + Math.sin(t * 4.2) * 0.09) + ')')
    if (g.shock > 0) {
      if (!soft && g.shock > 0.86) box(c, 0, 0, W, H, '#02020aaf')
      c.globalAlpha = Math.min(soft ? 0.26 : 0.79, g.shock)
      portrait(c, this.art.parents, 1020, 726, 607, 'man', 0.1)
      c.globalAlpha = 1
    }
    if (g.hiding) {
      veil(
        c,
        0,
        0,
        0,
        H,
        '#030305ff',
        '#030305ff',
        '#030305ed',
        '#03030515',
        '#030305fa',
        '#030305ff',
        '#030305ff',
      )
      portrait(c, this.art.parents, 200 + g.hideTime * 225, 661, 454, 'man', 0.28)
      box(c, 0, 0, W, 318, '#060608')
      box(c, 0, 486, W, 325, '#060608')
    }
    c.restore()
  }
}
