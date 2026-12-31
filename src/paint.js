import * as M from './maze.js'
import { rooms } from './story.js'
export const images =
  'master living kitchen bath empty hall lamp escape foyer night child crack parents girl friend phone letter pieces glass closet book plan xiaoan adult relief father mother gift fish mobile tape dent help document'.split(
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
// Sample only the border-connected paper, keeping the white shirt intact.
function isolate(img) {
  const w = img.width,
    h = img.height,
    a = surface(w, h),
    c = a.getContext('2d')
  c.drawImage(img, 0, 0)
  const rgba = c.getImageData(0, 0, w, h),
    p = rgba.data,
    q = []
  function visit(n) {
    if (n < 0 || n >= w * h) return
    const i = n * 4
    if (p[i + 3] && Math.min(p[i], p[i + 1], p[i + 2]) >= 226) {
      p[i + 3] = 0
      q.push(n)
    }
  }
  for (let j = 0; j < h; j++) {
    visit(j * w)
    visit(j * w + w - 1)
  }
  for (let i = 0; i < w; i++) {
    visit(i)
    visit((h - 1) * w + i)
  }
  for (let i = 0; i < q.length; i++) {
    const n = q[i]
    visit(n - 1)
    visit(n + 1)
    visit(n - w)
    visit(n + w)
  }
  // Suppress the fine white fringe on the edges of dark hair and sleeves.
  const alpha = rgba.data.slice()
  for (let n = w; n < w * (h - 1); n++) {
    const i = n * 4
    if (p[i + 3] && (!alpha[i - 1] || !alpha[i + 7] || !alpha[i + 3 - w * 4] || !alpha[i + 3 + w * 4]))
      p[i + 3] = Math.min(255, Math.max(0, 5 * (226 - Math.min(p[i], p[i + 1], p[i + 2]))))
  }
  c.putImageData(rgba, 0, 0)
  return a
}
function portrait(c, img, x, y, h, kind = 'girl', light = 1) {
  c.save()
  dot(c, x, y, h * 0.2, '#0505099b', h * 0.036)
  c.filter = 'brightness(' + light + ') saturate(.88)'
  const w = (h * img.width) / img.height
  c.drawImage(img, x - w / 2, y - h, w, h)
  c.restore()
}
function snapshot() {
  const img = surface(490, 352),
    c = img.getContext('2d'),
    rand = seed(618)
  const sky = c.createLinearGradient(0, 0, 0, 225)
  sky.addColorStop(0, '#88a4a0')
  sky.addColorStop(1, '#f1c28c')
  box(c, 0, 0, 490, 352, sky)
  dot(c, 318, 98, 46, '#ffefbf')
  glow(c, 318, 98, 130, '#ffdc889b')
  for (let i = 0; i < 45; i++)
    dot(c, rand() * 490, rand() * 92, 32 + rand() * 37, '#ffe1bd35', rand() * 4)
  for (let j = 0; j < 3; j++)
    for (let x = 0; x < 490; x++) {
      const y = 136 + 43 * j + 28 * Math.sin(x * 0.016 - 2 * j) + 7 * Math.cos(x * 0.05 + j) + rand() * 5
      box(c, x, y, 1, 250, ['#958e79', '#6f7662', '#495544'][j])
    }
  for (let i = 0; i < 34; i++)
    dot(c, rand() * 490, 210 + rand() * 56, 14 + rand() * 30, rand() > 0.5 ? '#716537' : '#4d4b2f')
  box(c, 0, 276, 490, 76, '#998364')
  for (let i = 0; i < 700; i++) box(c, rand() * 490, 279 + rand() * 70, rand() * 9, 2, '#e1c1942b')
  for (let j = 0; j < 8; j++) box(c, 29 + j * 68, 220, 5, 70, '#564337')
  box(c, 0, 222, 490, 7, '#573e31')
  box(c, 0, 222, 490, 2, '#ceaf89')
  box(c, 0, 256, 490, 3, '#73523b')
  return img
}
function clinic(c) {
  veil(c, 0, 0, 1440, 0, '#232631', '#725959', '#c09174', '#52454a')
  box(c, 0, 510, 1440, 300, '#44353a')
  for (let i = 0; i < 8; i++) line(c, 0, 516 + i * 36, 1440, 516 + i * 36, '#251d2690', 2)
  box(c, 302, 72, 650, 310, '#4d3a3b')
  box(c, 315, 85, 624, 283, '#dbc19e')
  for (let i = 0; i < 13; i++) box(c, 315, 86 + i * 21, 624, 8, '#68515394')
  for (let x of [510, 729]) box(c, x, 85, 12, 285, '#604e48')
  box(c, 275, 366, 698, 19, '#38282b')
  glow(c, 655, 242, 336, '#ffdf8799')
  for (const [x, y] of [
    [575, 312],
    [586, 302],
    [592, 325],
    [609, 290],
    [612, 308],
    [626, 301],
    [633, 319],
  ]) {
    line(c, 605, 343, x, y, '#485237', 2)
    dot(c, x - 6, y, 9, '#59663e', 5)
    dot(c, x + 6, y - 4, 8, '#78814e', 5)
    line(c, x - 8, y, x + 7, y - 4, '#b7ad6c', 1)
  }
  box(c, 584, 336, 43, 30, '#804936')
  box(c, 579, 333, 53, 7, '#ac6644')
  box(c, 587, 340, 7, 25, '#dc966e66')
  for (let x of [455, 826]) {
    dot(c, x, 597, 130, '#160f1992', 23)
    for (let side of [-1, 1]) line(c, x + side * 63, 437, x + side * 84, 600, '#261e28', 13)
    box(c, x - 87, 321, 174, 147, '#34282d')
    box(c, x - 78, 330, 156, 128, '#826453')
    box(c, x - 92, 457, 184, 32, '#372530')
    box(c, x - 92, 457, 184, 19, '#bd8f6f')
    box(c, x - 92, 457, 184, 2, '#ffcc95')
  }
  veil(c, 0, 0, 0, 810, '#190f1c99', 'transparent', 'transparent', '#140e1c')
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
  if (dawn) {
    // The timetable now occupies the old telephone recess.
    box(c, 305, 303, 102, 171, '#afa78e')
    box(c, 310, 309, 92, 18, '#46645d')
    for (let i = 0; i < 7; i++) {
      const y = 341 + 18 * i
      line(c, 325, y, 325, y + 13, '#72403b', 2)
      dot(c, 325, y, 4, '#914335')
      box(c, 337, y - 2, 23 + ((i * 21) % 37), 4, '#63625b')
      box(c, 383, y - 2, 13, 4, '#7f7257')
    }
  }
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
    if (M.shadows.has(t)) {
      box(c, x, y, S, S, '#071329cb')
      for (let k = 3; k < S; k += 10) line(c, x + k, y, x + Math.max(0, k - 6), y + S, '#7cacc92e', 2)
    }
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
function figure(c, art, pos, who, t, walking, flip = false, offset = 0) {
  const [x, y] = pos
  const [name, color, height] = {
    father: ['爸爸', '#ff7060', 74],
    mother: ['媽媽', '#ffbfe5', 62],
    xiaoan: ['小安', '#8cf6fa', 55],
  }[who]
  const px = M.left + (x + 0.5) * M.cell + offset,
    py = M.top + (y + 0.5) * M.cell
  c.save()
  c.translate(px, py)
  c.shadowBlur = 10
  c.shadowColor = color
  dot(c, 0, 12, 17, color, 6)
  dot(c, 0, 12, 14, '#161423', 4)
  c.save()
  if (flip) c.scale(-1, 1)
  c.rotate(walking ? Math.sin(t * 14) * 0.04 : 0)
  const h = height + (walking ? Math.sin(t * 24) * 1.8 : 0)
  const w = (h * art[who].width) / art[who].height
  c.drawImage(art[who], -w / 2, 15 - h, w, h)
  c.restore()
  c.shadowBlur = 0
  c.font = 'bold 15px "Microsoft JhengHei"'
  c.textAlign = 'center'
  const width = 40
  let u = who === 'mother' ? -16 : who === 'xiaoan' ? 8 : 0
  const v = who === 'mother' ? 35 : 17 - height - 6
  box(c, u - width / 2, v - 15, width, 20, '#070a10ec')
  c.fillStyle = color
  c.fillText(name, u, v)
  c.restore()
}
function chase(c, m, t, soft, art) {
  const [px, py] = M.position(m.you)
  const lamp = c.createRadialGradient(
    M.left + (px + 0.5) * 39,
    M.top + (py + 0.5) * 39,
    70,
    M.left + (px + 0.5) * 39,
    M.top + (py + 0.5) * 39,
    395,
  )
  lamp.addColorStop(0, '#ffe6c41c')
  lamp.addColorStop(1, '#06081155')
  box(c, M.left, M.top, M.cell * M.cols, M.cell * M.rows, lamp)
  for (const k of M.lockers) marker(c, k, '藏', '#95d9e1')
  for (const k of M.gaps) marker(c, k, '隙', '#d8c4a3')
  for (const k of M.chairs) marker(c, k, m.blocks.has(k) ? '擋' : '椅', '#d8a471')
  marker(c, M.fuse, m.power ? '開' : '閘', m.power ? '#afc3b3' : '#ffdc84', !m.power)
  marker(c, M.brass, m.key ? '空' : '鑰', m.key ? '#afc3b3' : '#ffdc84', m.power && !m.key)
  marker(c, M.windowExit, '窗', '#9af4b6', m.key)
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
  const [mx, my] = M.position(m.mom)
  if (m.along && !m.hidden) {
    const X = (u) => M.left + M.cell * (u + 0.5),
      Y = (u) => M.top + M.cell * (u + 0.5)
    line(c, X(mx), Y(my), X(x), Y(y), '#ffd9ed88', 2)
    figure(c, art, [mx, my], 'mother', t, m.foot, mx > x, Math.abs(mx - x) < 0.6 ? -14 : 0)
  }
  figure(c, art, [a, b], 'father', t, !m.freeze && m.running, a > x)
  if (!m.hidden)
    figure(c, art, [x, y], 'xiaoan', t, m.foot, mx > x, m.along && Math.abs(mx - x) < 0.6 ? 9 : 0)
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
    this.cast = {}
    for (const key of ['xiaoan', 'mother', 'father']) {
      this.art[key] = isolate(this.art[key])
      this.cast[key] = this.art[key].toDataURL()
    }
    this.snapshot = snapshot()
    this.bg = surface()
    const r = seed(95)
    this.dust = Array.from({ length: 126 }, () => [r() * W, r() * H, 0.35 + r() * 1.6])
  }
  backdrop(id, adult) {
    const c = this.bg.getContext('2d'),
      art = this.art,
      room = rooms[id]
    c.save()
    box(c, 0, 0, W, H, '#090b10')
    if (id === 'title') {
      c.filter = 'brightness(1.53) saturate(.83)'
      c.drawImage(art.foyer, -185, -193, 2980, 1277)
      c.filter = 'none'
      portrait(c, art.xiaoan, 988, 778, 426, 'girl', 0.84)
      veil(c, 0, 0, 1310, 0, '#06080dfb', '#090a11e5', '#090b1380', 'transparent', '#06081450')
      veil(c, 0, 0, 0, H, '#06070fb0', 'transparent', 'transparent', '#06070f48', '#05070dfe')
      crack(c, 1357, 107, 0.94, '#d6e0f02c')
      crack(c, 24, 691, 0.7, '#b0bbc127')
    } else if (id === 'maze') {
      floorplan(c)
      const r = seed(88)
      // Worn floorboards, trailing footprints and the light from the two exits.
      for (let n = 0; n < 16; n++) {
        const x = 174 + n * 33,
          y = 384 + Math.sin(n * 2) * 7
        dot(c, x, y, 6, '#27141966', 3)
        dot(c, x - 9, y, 2, '#27141966', 3)
      }
      for (let i = 0; i < 5; i++) {
        const x = 697 + i * 10
        line(c, x, 119, x - 83, 233, '#bddcf016', 5)
      }
      for (let t of [M.tile(12, 9), M.tile(5, 2), M.tile(20, 14), M.tile(26, 7)]) {
        const [a, b] = M.xy(t)
        for (let n = 0; n < 12; n++) {
          const x = M.left + M.cell * a + r() * 58,
            y = M.top + M.cell * b + r() * 24
          line(c, x, y, x + r() * 10, y + r() * 7, '#ecd4b93e', 1.6)
        }
      }
    } else if (['outside', 'wound', 'pursuit', 'shadow', 'rebirth'].includes(id)) {
      if (id === 'shadow') {
        shore(c)
        portrait(c, art.relief, 978, 708, 434, 'adult', 1.05)
        portrait(c, art.mother, 1140, 713, 413, 'mother', 0.91)
      } else if (id === 'rebirth') {
        breakfast(c)
        portrait(c, art.relief, 760, 648, 500, 'adult', 1.03)
      } else if (id === 'outside') {
        city(c, adult)
        if (adult) {
          glow(c, 915, 282, 420, '#ffcf8d32')
          c.drawImage(art.letter, 1008, 259, 119, 119)
        } else {
          c.save()
          c.translate(526, 315)
          c.rotate(-0.07)
          box(c, -46, -53, 92, 108, '#aca18d')
          box(c, -23, -59, 46, 14, '#e5d7a994')
          for (let j = 0; j < 6; j++) box(c, -33, -34 + j * 13, j % 3 ? 64 : 41, 3, '#564945')
          c.restore()
          c.drawImage(art.phone, 278, 311, 155, 155)
          c.drawImage(art.letter, 807, 469, 110, 110)
          c.drawImage(art.book, 546, 488, 129, 129)
        }
      } else if (id === 'wound') {
        c.filter = 'brightness(1.85)'
        c.drawImage(art.lamp, -1508, -154, 3250, 1392)
        c.filter = 'none'
        portrait(c, art.adult, 1032, 753, 465, 'adult', 0.78)
        glow(c, 1008, 250, 257, '#fab98832')
      } else {
        c.filter = 'brightness(1.65)'
        c.drawImage(art.night, 20, -225, 3110, 1332)
        c.filter = 'none'
        portrait(c, art.father, 1156, 746, 607, 'man', 0.14)
        portrait(c, art.adult, 921, 758, 480, 'adult', 0.57)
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
      veil(c, 0, 0, 0, H, '#090b10', '#090b10bb', 'transparent', 'transparent', '#090b10bb', '#090b10')
    }
    c.restore()
  }
  draw(g, t) {
    const c = this.c,
      id = g.background
    if (!id) return
    const location = id === 'outside' && g.adult ? 'dawn' : id
    if (location !== this.current) {
      this.current = location
      this.backdrop(id, g.adult)
      if (!g.opt.soft)
        document.querySelector('#world').animate([{ opacity: 0.06 }, { opacity: 1 }], { duration: 530 })
    }
    const room = rooms[id],
      soft = g.opt.soft
    const fear = room && g.s.chapter === 2 ? Math.max(g.s.fear, g.s.anxiety, g.s.sadness) / 100 : 0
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
    if (id === 'outside' && g.therapyRoom) {
      clinic(c)
      glow(c, 450, 235, 338, '#ffe0a433')
      if (g.actor === '媽媽' || g.actor === '小芹') {
        const mother = g.actor === '媽媽'
        portrait(
          c,
          mother ? this.art.mother : this.art.friend,
          839,
          591,
          mother ? 462 : 500,
          'support',
          0.89,
        )
      } else if (g.actor === '我・錄音' || g.actor === '媽媽・錄音') {
        c.save()
        c.globalAlpha = 0.55
        portrait(c, this.art.xiaoan, 836, 586, 342, 'girl', 0.84)
        c.restore()
      }
      if (g.actor?.startsWith('爸爸')) {
        c.save()
        c.globalAlpha = 0.42
        c.filter = 'blur(12px) brightness(.12)'
        c.drawImage(this.art.father, 752, 117, 158, 462)
        c.restore()
      }
    }
    if (id === 'maze') chase(c, g.maze, t, soft, this.art)
    else if (id === 'title') {
      glow(c, 988, 142, 288, 'rgba(255,177,99,' + (0.15 + Math.sin(t * 3) * 0.034) + ')')
      if (!soft) {
        const darkness = 0.5 + 0.5 * Math.sin(t * 0.53)
        c.save()
        c.globalAlpha = 0.23 * darkness
        c.filter = 'blur(7px) brightness(.08)'
        c.drawImage(this.art.father, 1018, 183, 187, 600)
        c.restore()
      }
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
    if (room && g.floor && !g.hiding) {
      const p = g.floor.player
      const h = room.top ? 92 + (p.y - 350) * 0.095 : 212
      const search = g.search
      if (g.mode === 'explore' && search?.away <= 0) {
        const father = search.father
        glow(c, father.x, father.y - h * 0.44, h, '#b5231b44')
        portrait(c, this.art.father, father.x, father.y, h * 1.35, 'father', 0.65)
      }
      glow(c, p.x, p.y - h * 0.48, h * 1.35, '#fae0bd22')
      c.save()
      c.translate(p.x, p.y)
      if (g.facing < 0) c.scale(-1, 1)
      if (g.moving) c.rotate(0.03 * Math.sin(t * 14))
      portrait(
        c,
        this.art.xiaoan,
        0,
        0,
        h + (g.moving ? 2.5 * Math.sin(t * 21) : 0.7 * Math.sin(t * 3)),
        'girl',
        0.94,
      )
      c.restore()
      if (g.mode === 'explore') {
        dot(c, p.x, p.y + 3, 11, '#9aeeee99', 2)
        if (g.s.chapter === 2 && g.cool > 0) {
          c.save()
          c.strokeStyle = '#9ee9dfaa'
          c.lineWidth = 2
          c.beginPath()
          c.arc(p.x, p.y - h * 0.44, h * 0.55 + Math.sin((g.cool * pi) / 4) * 45, 0, pi * 2)
          c.stroke()
          c.restore()
        }
      }
      if (id === 'escape' && g.s.flags.listen) {
        portrait(c, this.art.mother, Math.max(74, p.x - 85), 554, 233, 'mother', 0.85)
      }
      if (fear) {
        if (id === 'loop' || g.dip > 0 || fear > 0.6) {
          c.save()
          c.globalAlpha = Math.min(0.66, 0.09 + fear * 0.38 + (g.dip || 0) * 0.6)
          c.filter = 'blur(8px) brightness(.08)'
          const z = id === 'loop' ? 220 + p.x * 0.18 : 275
          c.drawImage(this.art.father, id === 'loop' ? 1160 : 855, 551 - z, z * 0.36, z)
          c.restore()
        }
        if (!soft && g.dip > 0) box(c, 0, 0, W, H, 'rgba(2,4,10,' + g.dip + ')')
        if (!soft && fear > 0.42) {
          for (let y = 125; y < 640; y += 7) {
            const delta = 8 * fear * Math.sin(t * 2 + y * 0.033)
            c.drawImage(c.canvas, 12, y, W - 24, 7, 12 + delta, y, W - 24, 7)
          }
        }
        box(c, 0, 0, W, H, 'rgba(11,17,40,' + g.s.sadness * 0.002 + ')')
      }
    }
    if (id === 'outside' && g.adult && g.mode === 'talk' && !g.icon) {
      const x = g.therapyRoom ? 382 : 698
      glow(c, x, 264, 296, '#fde1ba33')
      c.save()
      c.shadowColor = '#1b111acd'
      c.shadowBlur = 23
      const h = 1090,
        w = (h * this.art.adult.width) / this.art.adult.height
      const face = g.full === '小安，妳已經可以從桌子底下出來了。' ? this.art.relief : this.art.adult
      c.drawImage(face, x - w / 2, 44 + (soft ? 0 : 1.5 * Math.sin(t * 2.4)), w, h)
      c.restore()
    }
    if (id === 'outside' && g.mode === 'explore' && g.adult) {
      portrait(c, this.art.adult, 762, 698, 405, 'adult', 1)
      if (g.s.decisions.support === 'mother') portrait(c, this.art.mother, 560, 695, 391, 'mother', 0.85)
      if (g.s.decisions.support === 'friend') portrait(c, this.art.friend, 503, 705, 403, 'friend', 0.88)
    }
    if (id === 'outside' && g.mode === 'explore' && !g.adult) {
      portrait(c, this.art.xiaoan, 754, 696, 277, 'girl', 0.86)
      if (g.s.decisions.company === 'mother') portrait(c, this.art.mother, 966, 696, 300, 'mother', 0.83)
      if (g.s.decisions.call) portrait(c, this.art.friend, 480, 709, 308, 'friend', 0.82)
    }
    if (id !== 'maze' && !soft) {
      for (const [x, y, r] of this.dust) {
        if (id === 'outside' && !g.therapyRoom && !g.adult) {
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
      portrait(c, this.art.father, 1020, 726, 607, 'man', 0.1)
      c.globalAlpha = 1
    }
    if (g.mode === 'talk') {
      const age = t - g.memoryStart
      const memory = g.icon === 'parents'
      const recalled =
        g.s.chapter < 3 &&
        (g.icon || g.actor?.includes('回憶') || g.actor === '聲音' || g.actor === '爸爸')
      if (recalled && !memory) {
        const role = g.actor.startsWith('媽媽')
          ? 'mother'
          : g.actor === '聲音' || g.actor.startsWith('爸爸') || g.icon === 'book' || g.icon === 'dent'
            ? 'father'
            : 'xiaoan'
        c.save()
        c.filter = 'blur(' + (g.s.chapter === 2 ? 11 : 5) + 'px) brightness(.19)'
        c.globalAlpha = 0.6
        c.drawImage(this.art[role], 954 + 9 * Math.sin(t * 0.65), 116, 181, 510)
        c.restore()
      }
      if (memory) {
        c.save()
        c.translate(717, 302 + (soft ? 0 : Math.max(0, 1 - age) * 80))
        c.rotate(-0.048)
        const split = soft ? 0 : Math.min(1, Math.max(0, (age - 1.3) * 0.5))
        for (const side of [-1, 1]) {
          c.save()
          c.translate(side * split * 20, side * split * 12)
          if (side === 1) c.rotate(split * 0.13)
          c.beginPath()
          c.moveTo(60, -228)
          for (let i = 0; i <= 22; i++) c.lineTo(60 + Math.sin(i * 17) * 7, -228 + i * 21)
          c.lineTo(side * 310, 240)
          c.lineTo(side * 310, -228)
          c.closePath()
          c.clip()
          box(c, -264, -210, 528, 420, '#d8c7a6')
          c.drawImage(this.snapshot, -245, -192)
          portrait(c, this.art.mother, -141, 142, 299, 'mother', 1)
          portrait(c, this.art.xiaoan, -38, 143, 226, 'girl', 1)
          portrait(c, this.art.father, 157, 141, 321, 'father', 1 - split * 0.73)
          box(c, -245, -192, 490, 352, '#92592423')
          c.restore()
        }
        c.fillStyle = '#554435'
        c.font = '20px Georgia'
        c.fillText('06  /  18', -219, 194)
        c.restore()
      }
      if (id === 'escape' && (!g.icon || g.icon === 'plan')) {
        if (g.actor === '媽媽' || g.actor === '我' || g.actor === '爸爸') {
          const who = g.actor === '媽媽' ? 'mother' : g.actor === '爸爸' ? 'father' : 'xiaoan'
          portrait(c, this.art[who], g.actor === '我' ? 470 : 968, 600, 490, who, 0.92)
        }
      }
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
      const h = g.search
      portrait(c, this.art.father, 720 + (1 - 2 * h.progress) * 955 * h.direction, 680, 540, 'man', 0.37)
      for (let j = 0; j < 4; j++) box(c, 0, 330 + 45 * j, W, 10, '#050607cf')
      box(c, 0, 0, W, 318, '#060608')
      box(c, 0, 486, W, 325, '#060608')
    }
    c.restore()
  }
}
