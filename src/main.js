import Phaser from 'phaser'
import './style.css'
import { asset } from './files.js'
import { images, Painter } from './paint.js'
import { Floor, Search, Patrol, follow, distance } from './house.js'
import { Sound, speech } from './sound.js'
import { Chase, position, lockers, gaps, chairs } from './maze.js'
import {
  old,
  chapters,
  rooms,
  entry,
  newStory,
  items,
  score,
  together,
  ending,
  shadowClues,
  calm,
} from './story.js'
import { endings, outsideAction } from './finale.js'

const $ = (sel) => document.querySelector(sel)
const view = $('#view'),
  overlay = $('#overlay'),
  stage = $('#stage')
const fit = () =>
  (stage.style.transform =
    'translate(-50%,-50%) scale(' + Math.min(innerWidth / 1440, innerHeight / 810) + ')')
fit()
addEventListener('resize', fit)
const read = (k, fallback = null) => {
  try {
    return JSON.parse(localStorage.getItem('bh1.' + k)) ?? fallback
  } catch {
    return fallback
  }
}
const save = (k, data) => {
  try {
    localStorage.setItem('bh1.' + k, JSON.stringify(data))
  } catch {
    $('#toast').textContent = '無法寫入存檔。請允許本機儲存。'
  }
}
const button = (id, name, classes = '') => `<button class="${classes}" data-id="${id}">${name}</button>`
const pic = (name, cls = '') => `<img class="${cls}" alt="" src="${asset('art/' + name + '.png')}">`
const num = (n) => String(n).padStart(2, '0')
const kbd = (k) => `<kbd>${k}</kbd>`
const tools = () =>
  `<aside>${button('bag', kbd('B') + ' 線索')}${button('pause', 'Ⅱ　暫停')}${button('full', '⛶', 'expand')}</aside>`
const titleBlock = (s, name) =>
  `<div class="loc"><small>第${'〇一二三四'[s.chapter]}章　 /　${chapters[s.chapter]}</small><h2>${name}</h2></div>`
const dialogues = {
  bell: [...old.ch1CharacterDoor, '我｜這個鈴早就壞了。我還是把指頭放了上去。'],
  coat: ['旁白｜衣架上掛著她的舊雨衣。袖口縫起來的地方，沾了點泥。', '我｜剛才有人穿過它。'],
  scratch: [
    ...old.ch1HallwayWall,
    '我｜一長一短，再一長一短。是我用髮夾刻的。每等過一個晚上，我就刻一條。',
  ],
  locked: ['旁白｜門從另一側鎖住。', '我｜媽媽？', '旁白｜沒有人回答。'],
  rice: [
    '旁白｜桌下躺著一雙筷子。她撿起來，沿著桌邊對齊。',
    '我｜一定要擺正，不然他會……',
    '旁白｜手停下了。她故意把其中一支往旁邊挪了一點。',
  ],
  school: [
    '作文簿｜我的家，有三個人。一個人說話的時候，兩個人要聽。',
    '我｜後面被橡皮擦磨破了。我記得老師曾經問過我，為什麼。',
    '我｜那時候我說，因為我的鉛筆太尖。',
  ],
  scribble: [
    '旁白｜紙上畫著一間房，屋頂有太陽，地上有三個人。',
    '我｜大家都沒有嘴巴。',
    '旁白｜用指甲刮開蠟筆的黑色，底下有一行歪斜的字。',
    '蠟筆字｜六月十八，記得要許願。',
  ],
  mirror: [
    '旁白｜她抹掉霧氣。鏡子裡的孩子慢了一拍，手還停在半空。',
    '我｜對不起。我把妳留在這裡好久了。',
    '旁白｜她們一同眨了眨眼。這次，沒有誰慢下來。',
  ],
  tear: [...old.ch2WallCrack, ...old.ch2CharacterCrackedWall],
  window: [
    '旁白｜氣窗向外推開了一條縫。外面有消防梯，鎖扣缺了半圈黃銅漆。',
    '我｜這裡跟後門用同一把鑰匙。繞回上方爬氣窗，或從右下方走後門。',
    '我｜停電了。得去左上角的配電間開總閘，電子鑰匙櫃才會通電。',
  ],
  plan: [
    '旁白｜鉛筆畫的箭頭從左下角出發，繞過幾排沉重的家具。',
    '我｜左上角開總閘，右上角拿鑰匙。後門在右下角，氣窗在上方。',
    '我｜白襯衫，灰頭髮……爸爸在樓梯口。藍黑色陰影裡，慢慢走他才不容易看見我。',
    '媽媽・字跡｜藍色衣櫃可以躲，牆縫他過不去。真的太近，就用相機閃光燈。',
  ],
  listen: [
    '旁白｜小安照著記憶敲了三下。門板輕輕往外彈。',
    '媽媽｜小安？怎麼還不走？',
    '我｜我找到妳的卡片了。跟我走。',
    '媽媽｜我的腳扭到了。妳要扶著我，就會慢很多。',
    '旁白｜走廊另一頭，燈一盞接一盞熄掉。',
  ],
}
const directions = { d: 0, arrowright: 0, s: 1, arrowdown: 1, a: 2, arrowleft: 2, w: 3, arrowup: 3 }
const advance = ['e', 'enter', ' ']
const valid = (s) =>
  s &&
  (rooms[s.room] || s.room === 'maze') &&
  Array.isArray(s.bag) &&
  s.bag.every((id) => items[id]) &&
  s.flags &&
  s.decisions &&
  chapters[s.chapter]
class Game {
  constructor(scene) {
    this.opt = { volume: 62, soft: false, ...read('options', {}) }
    this.painter = new Painter(scene)
    this.sound = new Sound(this.opt)
    this.s = newStory()
    this.cursor = { x: 720, y: 410 }
    this.held = []
    this.pulse = 0
    this.shock = 0
    this.cool = 0
    this.keys = new Set()
    this.clock = 0
    this.patrol = new Patrol()
    this.mode = ''
    this.panel = ''
    this.menu()
    addEventListener('keydown', (e) => this.key(e))
    addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase()
      this.keys.delete(k)
      this.held = this.held.filter((x) => x !== k)
    })
    addEventListener('blur', () => {
      this.clearKeys()
      if (!this.panel && !['menu', 'ending', 'fail'].includes(this.mode)) this.open('pause')
    })
    stage.addEventListener('click', (e) => {
      this.sound.unlock()
      const b = e.target.closest('button')
      if (b && !b.disabled) {
        b.blur()
        this.action(b.dataset.id)
      } else if (!this.panel && this.mode === 'talk') this.next()
    })
    stage.addEventListener('pointermove', (e) => {
      const b = e.target.closest('button')
      if (b && b !== this.hover) {
        this.hover = b
        let buttons = this.buttons(),
          i = buttons.indexOf(b)
        if (i !== -1) this.focus(i)
        if (this.mode === 'explore' && !this.panel) {
          const pt = this.spots.find((p) => p.id === b.dataset.id)
          if (pt) {
            this.cursor = { x: pt.x, y: pt.y }
          }
        }
      }
      if (!b) this.hover = null
    })
    overlay.oninput = (e) => {
      if (e.target.type === 'range') {
        this.opt.volume = Number(e.target.value)
        this.sound.sync()
        save('options', this.opt)
        $('#vol').textContent = this.opt.volume + ' %'
      }
    }
  }
  clearKeys() {
    this.held = []
    this.nudge = null
    this.keys.clear()
    this.tap = -1
  }
  tip(msg, ms = 3000) {
    clearTimeout(this.toastTimer)
    const t = $('#toast')
    t.textContent = msg
    t.classList.add('on')
    this.toastTimer = setTimeout(() => t.classList.remove('on'), ms)
  }
  buttons() {
    return [
      ...(this.panel ? overlay : view).querySelectorAll(
        'button:not(:disabled):not(aside *):not(.skipnav)',
      ),
    ]
  }
  focus(i = 0) {
    const bs = this.buttons()
    if (!bs.length) return
    this.index = (i + bs.length) % bs.length
    if (this.mode === 'explore' && !this.panel) {
      const target = this.spots.find((pt) => pt.id === bs[this.index].dataset.id)
      if (target) this.cursor = { x: target.x, y: target.y }
    }
    bs.forEach((b, j) => b.classList.toggle('sel', j === this.index))
  }
  show(mode, html) {
    if (mode !== 'explore') $('#toast').classList.remove('on')
    this.mode = mode
    stage.dataset.age = this.adult ? 'adult' : 'teen'
    this.moving = false
    this.walkTo = null
    stage.dataset.walking = 'no'
    if (mode !== 'talk' && mode !== 'order') this.sound.speak()
    if (mode !== 'explore') this.sound.loop('walk', null)
    stage.dataset.mode = mode
    stage.dataset.room = this.background
    view.innerHTML = html
    this.hover = null
    this.index = 0
    this.focus()
    if (!['maze', 'explore', 'hide'].includes(mode)) this.sound.quiet()
  }
  menu() {
    this.clearKeys()
    this.close()
    this.sound.quiet()
    this.sound.music('box')
    this.background = 'title'
    this.therapyRoom = false
    this.adult = false
    this.risk = 0
    this.hiding = false
    this.shock = 0
    const s = read('save'),
      has = valid(s),
      ends = read('ends', [])
    this.show(
      'menu',
      `<div class="logo"><h1>破<span>碎</span>之家</h1><div><i></i>BROKEN HOME<i></i></div></div>
    <nav>${has ? button('continue', '繼續遊戲 <small>第' + '〇一二三四'[s.chapter] + '章</small>') : ''}
    ${button('new', '開始遊戲')}${button('help', '操作教學')}${button('options', '遊戲設定')}${button('archive', '結局回望 <small>' + ends.length + ' / 4</small>')}</nav>
    <aside>${button('full', '⛶', 'expand')}</aside>
    <footer><span>${kbd('↑ ↓')} 選擇　 ${kbd('E')} 確認</span><span>含家庭暴力與創傷描寫　 ·　 建議佩戴耳機</span></footer>`,
    )
  }
  newGame() {
    this.s = newStory()
    this.patrol = new Patrol()
    this.patrolTime = 28
    this.floor = null
    save('chapters', {})
    this.enter('foyer', 1)
  }
  checkpoint() {
    save('save', this.s)
  }
  open(panel, from = '') {
    this.clearKeys()
    this.prevPanel = from
    if (!this.panel) this.previousFocus = this.index
    this.panel = panel
    this.sound.paused = this.mode !== 'menu'
    this.sound.sync()
    const back = button('back', '返回　 Esc', 'back')
    let title = '',
      html = ''
    if (panel === 'pause') {
      title = '暫停'
      html =
        button('back', '繼續遊戲') +
        button('help', '操作教學') +
        button('options', '遊戲設定') +
        button('load', '讀取最近存檔') +
        button('home', '回主選單') +
        '<p>自動保存已完成的調查與選擇。追逐從入口重試。</p>'
    } else if (panel === 'options') {
      title = '遊戲設定'
      html =
        `<label>主音量　<span id="vol">${this.opt.volume} %</span><input aria-label="主音量" type="range" value="${this.opt.volume}" min="0" max="100"></label><p>← → 調整音量，按 M 靜音</p>` +
        button('soft', '減少晃動與閃光　' + (this.opt.soft ? '開' : '關')) +
        button('full', '切換全螢幕　F11') +
        back
    } else if (panel === 'help') {
      title = '操作教學'
      html =
        `<div class="help"><p><b>調查</b>　方向鍵或 WASD 走近，E 調查。也可直接點光點，或 Tab 選取後按 E。白色是物件，金色是出口，藍色可以躲藏。</p>
     <p><b>對話</b>　點擊、E、空白或 Enter 快進文字及翻頁。B 檢視線索，Esc 暫停。F11 全螢幕。</p>
     <p><b>危險</b>　腳步逼近時，走近藍色藏身處按 E。等他走遠再離開。記憶中按 Q 深呼吸，平復恐懼、焦慮和抑鬱。</p>
     <p><b>追逐</b>　WASD 或方向鍵移動，Shift 跑，F 閃光。到「藏」按 E 躲藏或離開，在「椅」按 E 推倒。可穿過「隙」。</p>
     <p><b>存檔</b>　每次調查後自動保存。結局後可以從已到過的章節重新選擇。</p></div>` + back
    } else if (panel === 'archive') {
      title = '結局回望'
      const list = read('ends', [])
      html =
        Object.entries(endings)
          .map(([id, e]) =>
            list.includes(id)
              ? button('see-' + id, e.n + '　' + e.title)
              : '<p>◇　' + e.n + '　尚未解鎖</p>',
          )
          .join('') +
        button('clues', '隱藏結局提示　·　含劇透') +
        (Object.keys(read('chapters', {})).length ? button('chapters', '重返章節') : '') +
        back
    } else if (panel === 'clues') {
      title = '那封沒寄出的信'
      const inGame = this.mode !== 'menu'
      html =
        '<div class="route-list">' +
        shadowClues(this.s)
          .map(
            ([done, name, detail]) =>
              `<div class="${inGame && done ? 'ready' : ''}"><strong>${inGame && done ? '✓' : '◇'}　${name}</strong><span>${detail}</span></div>`,
          )
          .join('') +
        '</div>' +
        back
    } else if (panel === 'confirm') {
      title = '從頭開始？'
      html =
        '<p>將更新目前進度與章節存檔，已解鎖的結局會保留。</p>' +
        button('back', '保留進度') +
        button('reset', '重新開始')
    } else if (panel === 'chapters') {
      title = '重返記憶'
      html =
        '<p>從章節開頭的狀態重新選擇，更新後續進度。</p>' +
        Object.keys(read('chapters', {}))
          .map((n) => button('chapter-' + n, num(n) + '　' + chapters[n]))
          .join('') +
        back
    } else if (panel === 'bag') {
      title = '隨身線索　·　證據 ' + score(this.s)
      html =
        '<div class="bag">' +
        (this.s.bag.map((k) => button('item-' + k, pic(items[k].icon) + items[k].name)).join('') ||
          '<p>還沒有收進口袋的東西。</p>') +
        '</div>' +
        button('clues', '隱藏結局進度　·　含劇透') +
        back
    } else if (panel.startsWith('item-')) {
      const it = items[panel.slice(5)]
      title = it.name
      html =
        pic(it.icon, 'object') +
        '<p>' +
        it.description +
        '</p><p>證據　+' +
        it.evidence +
        '</p>' +
        (it.lines.some((l) => speech[l.split('｜')[1]]) ? button('replay', '▶　重聽這段記憶') : '') +
        back
    }
    overlay.innerHTML = `<div class="modal ${panel}"><small>B R O K E N　 H O M E</small><h2>${title}</h2>${html}</div>`
    this.focus()
  }
  close() {
    this.panel = ''
    this.prevPanel = ''
    this.clearKeys()
    overlay.innerHTML = ''
    this.sound.paused = false
    this.sound.sync()
    this.focus(this.previousFocus || 0)
  }
  key(e) {
    const k = e.key.toLowerCase()
    if (e.ctrlKey || e.altKey || e.metaKey) return
    if (k in directions || advance.includes(k) || k === 'tab' || k === 'f11' || k === 'backspace')
      e.preventDefault()
    if (e.repeat) return
    this.sound.unlock()
    this.keys.add(k)
    if (this.mode === 'menu') this.sound.music('box')
    if (k === 'f11') return this.action('full')
    if (k === 'm') return this.action('mute')
    if (k === 'escape') {
      if (this.panel) return this.action('back')
      if (this.mode === 'lock' || this.mode === 'order') return this.explore()
      if (!['menu', 'ending', 'fail'].includes(this.mode)) this.open('pause')
      return
    }
    if (k === 'b' && (this.panel === 'bag' || this.panel.startsWith('item-'))) return this.close()
    if (!this.panel) {
      if (k === 'b' && ['maze', 'explore', 'lock', 'order'].includes(this.mode))
        return this.action('bag')
      if (k === 'q' && this.mode === 'explore' && this.s.chapter === 2) return this.breathe()
      if (this.mode === 'explore' && this.floor && k in directions) {
        this.walkTo = null
        stage.dataset.walking = 'no'
        this.nudge = k
        return
      }
      if (this.mode === 'maze') {
        if (k in directions) {
          this.held.push(k)
          this.tap = directions[k]
        }
        if (k === 'e') this.maze.use()
        if (k === 'f') this.maze.fire()
        return
      }
      if (this.mode === 'talk' && advance.includes(k)) return this.next()
      if (this.mode === 'lock' && /^[0-9]$/.test(k)) return this.action(k)
      if (this.mode === 'lock' && k === 'backspace') return this.action('del')
    }
    if (this.panel === 'options' && ['arrowleft', 'arrowright'].includes(k)) {
      const a = $('input')
      a.value = Number(a.value) + (k === 'arrowleft' ? -5 : 5)
      a.dispatchEvent(new Event('input', { bubbles: true }))
      return
    }
    if (k in directions || k === 'tab')
      this.focus(this.index + ([2, 3].includes(directions[k]) || e.shiftKey ? -1 : 1))
    if (advance.includes(k)) this.buttons()[this.index]?.click()
  }
  action(id) {
    if (!id) return
    this.sound.unlock()
    if (id === 'full') {
      const p = document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen()
      p.catch(() => this.tip('無法切換全螢幕，請使用視窗縮放。'))
      return
    }
    if (id === 'mute') {
      this.opt.volume = this.opt.volume ? 0 : 62
      this.sound.sync()
      save('options', this.opt)
      if (this.panel === 'options') this.open('options', this.prevPanel)
      this.tip('音量　' + this.opt.volume + ' %', 1200)
      return
    }
    this.sound.tone(390, 0.056, 0.035, 160)
    if (id === 'replay') {
      const it = items[this.panel.slice(5)]
      const was = this.mode
      this.close()
      const restore = () => {
        if (was === 'maze') return this.returnMaze()
        if (was === 'lock') return this.lock()
        if (was === 'order') return this.order()
        this.explore()
      }
      return this.say(it.lines, restore, it.icon)
    }
    if (id === 'back') {
      return this.prevPanel ? this.open(this.prevPanel) : this.close()
    }
    if (id === 'soft') {
      this.opt.soft = !this.opt.soft
      save('options', this.opt)
      return this.open('options', this.prevPanel)
    }
    if (id === 'read') return this.begin()
    if (id === 'home') {
      this.menu()
      return
    }
    if (
      ['options', 'help', 'pause', 'archive', 'chapters', 'bag', 'clues'].includes(id) ||
      id.startsWith('item-')
    ) {
      if (this.mode === 'menu') this.sound.music('box')
      if (id === 'bag') this.sound.play('page')
      return this.open(id, this.panel)
    }
    if (id.startsWith('see-')) {
      this.close()
      return this.endScreen(id.slice(4), true)
    }
    if (id === 'new' || id === 'reset') {
      if (id === 'new' && valid(read('save'))) return this.open('confirm')
      this.close()
      return this.newGame()
    }
    if (id === 'continue' || id === 'load' || id.startsWith('chapter-')) {
      this.close()
      let s = read('save')
      if (id.startsWith('chapter-')) {
        const n = Number(id.slice(8)),
          states = read('chapters', {})
        s = states[n]
        for (const k in states) if (Number(k) > n) delete states[k]
        save('chapters', states)
      }
      if (!valid(s)) return this.menu()
      this.s = { anxiety: 8, sadness: 5, ...s }
      this.floor = null
      this.patrol = new Patrol()
      this.patrolTime = 28
      return this.enter(s.room)
    }
    if (id === 'retry') {
      if (this.s.room === 'maze') return this.startMaze()
      if (this.s.chapter === 2) Object.assign(this.s, { fear: 34, anxiety: 20, sadness: 14 })
      this.search = null
      this.floor = new Floor(this.s.room)
      this.s.mistakes++
      return this.explore()
    }
    if (this.mode === 'choice') return this.options.find((o) => o[0] === id)?.[3]()
    if (this.mode === 'talk') return this.next()
    if (this.mode === 'hide') {
      if (!this.search.passed) {
        this.tip('再等一下，讓腳步走遠。', 1200)
        return
      }
      const first = this.s.room === 'living' && !this.s.flags.first
      if (first) this.s.flags.first = true
      this.s.flags.alert = false
      this.search = null
      this.patrolTime = 22 + Math.random() * 18
      this.patrol = new Patrol()
      this.patrol.last = this.s.room
      this.patrol.time = 6 + Math.random() * 4
      this.hiding = false
      this.risk = 0
      this.sound.quiet()
      this.sound.play('closet')
      this.say(
        first
          ? [
              ...old.ch1Cabinet,
              '旁白｜透過百葉縫，她看著那雙鞋轉向走廊。門關上了。',
              '我｜找到日記和合照，再去看看我的房間。',
            ]
          : ['旁白｜他在門外站了一會兒。遠處電話響了，腳步聲漸漸消失。', '我｜趁現在。'],
        () => this.explore(),
      )
      return
    }
    if (id === 'cancel') return this.explore()
    if (this.mode === 'lock') return this.digit(id)
    if (this.mode === 'order') return this.order(id)
    if (this.mode === 'explore') {
      if (id === 'breathe') return this.breathe()
      const pt = this.spots.find((p) => p.id === id)
      if (!pt) return
      if (!this.floor) return this.interact(pt)
      if (this.s.flags.alert && pt.type !== 'hide') return this.tip('先躲進藍色的藏身處！')
      if (distance(this.floor.player, this.floor.near(pt)) < 42) return this.interact(pt)
      this.walkTo = { pt, route: this.floor.path(this.floor.player, pt) }
      stage.dataset.walking = 'yes'
    }
  }
  say(lines, after, icon = '') {
    this.lines = lines
    this.line = 0
    this.after = after
    this.icon = icon
    this.memoryStart = this.clock
    this.renderLine()
  }
  renderLine() {
    const [name, text] = this.lines[this.line].split('｜')
    this.full = text
    this.actor = name
    const spoken = speech[text]
    if (name === '心理師' || text.includes('空椅子當作爸爸')) this.therapyRoom = true
    if (
      text.includes('兩下，停一停，再一下') ||
      text.includes('牆後有人在敲') ||
      text.includes('敲出那三下')
    )
      this.sound.knock()
    this.sound.speak(spoken?.[0])

    if (text.includes('撞擊') || text.includes('椅腳刮過') || text.includes('拖椅子'))
      this.sound.play('scrape', 0.43)
    if (text.includes('巨響') || text.includes('倒下') || text.includes('摔了椅子'))
      this.sound.play('drop', 0.47)
    if (text.includes('燈光閃') || text.includes('一盞接一盞')) this.sound.play('flicker', 0.48)
    if (text.includes('門已經合上') || text.includes('鐵門闔上')) this.sound.play('slam', 0.54)
    if (text.includes('掌心輕輕敲')) this.sound.knock()
    if (text.includes('四下，連著敲')) this.sound.knock(true)
    if (text.includes('誰在外面')) this.shock = 0.84
    if (text.includes('空白的十秒鐘')) this.sound.play('pant', 0.18, 3600)
    this.chars = spoken ? text.length : 0
    const replay = this.adult && !!this.icon
    const speaker =
      name === '主角' || name === '我'
        ? replay
          ? '小安・回憶'
          : this.adult
            ? '小安・成年'
            : '小安'
        : name.startsWith('我・')
          ? name.replace('我・', '小安・')
          : name
    if (name === '聲音' && !spoken) {
      this.shock = 0.72
      this.sound.play('shadow', 0.34, 1300)
    }
    const scene = replay
      ? ''
      : this.therapyRoom
        ? '諮商室'
        : this.adult && this.s.room === 'outside' && this.background === 'outside'
          ? '老車站'
          : ''
    this.show(
      'talk',
      `<div class="cinema"></div>${scene ? `<div class="timeline">八 年 後　 /　${scene}</div>` : ''}${this.icon && this.icon !== 'parents' ? pic(this.icon, 'insert ' + this.icon) : ''}
    <section class="dialog"><div class="speaker">${speaker}${spoken ? '　◖))' : ''}</div><div id="line">${spoken ? text : ''}</div>
    <div class="turn">${num(this.line + 1)}　/　${num(this.lines.length)}　　 ${kbd('E')}　繼續　▾</div></section>
    <aside>${button('pause', 'Ⅱ　暫停')}</aside>`,
    )
  }
  next() {
    if (this.chars < this.full.length) {
      this.chars = this.full.length
      $('#line').textContent = this.full
      return
    }
    if (++this.line >= this.lines.length) {
      this.after()
      return
    }
    this.renderLine()
  }
  choose(question, sub, options) {
    this.options = options
    this.show(
      'choice',
      `<div class="shade"><section class="choice"><small>抉　擇</small><h2>${question}</h2><p>${sub}</p>
     ${options.map(([id, name, desc]) => button(id, name + '<small>' + desc + '</small>')).join('')}</section></div><aside>${button('pause', 'Ⅱ　暫停')}</aside>`,
    )
  }
  enter(id, chapter = 0) {
    const s = this.s
    this.clearKeys()
    this.therapyRoom = false
    this.adult = id === 'outside' && !!s.decisions.care
    this.sound.quiet()
    this.hiding = false
    this.risk = 0
    this.shock = 0
    this.cool = 0
    this.echo = 0
    this.search = null
    const previous = this.floor?.id
    this.floor =
      rooms[id] && id !== 'outside'
        ? new Floor(
            id,
            rooms[id].spots.find((p) => p.id === previous && p.type === 'door'),
          )
        : null
    this.nudge = null
    this.flicker = 5
    this.background = id
    s.room = id
    if (chapter) {
      s.chapter = chapter
      s.mistakes = 0
      if (chapter === 2) Object.assign(s, { fear: 16, anxiety: 10, sadness: 8 })
      const states = read('chapters', {})
      states[chapter] = s
      save('chapters', states)
    }
    this.checkpoint()
    this.sound.music(id === 'maze' ? 'chase' : ['', 'fear', 'past', 'fear', 'piano'][s.chapter])
    if (id === 'maze') return this.startMaze()
    const room = rooms[id]
    if (!s.flags['seen' + id]) {
      const begin = () =>
        this.say(room.intro, () => {
          s.flags['seen' + id] = true
          if (id === 'living' && !s.flags.first) s.flags.alert = true
          this.explore()
        })
      if (entry[s.chapter] === id) {
        this.show(
          'chapter',
          `<div class="chapter"><small>第　${'〇一二三四'[s.chapter]}　章</small><h2>${chapters[s.chapter]}</h2><p>${['', '23　︰　47', '六 月　十 八 日', '00　︰　13', '00　︰　28'][s.chapter]}</p>${button('read', '進入章節　→')}</div>`,
        )
        this.begin = begin
      } else begin()
    } else this.explore()
  }
  goal() {
    const s = this.s,
      f = s.flags,
      d = s.decisions,
      has = (id) => s.bag.includes(id)
    if (f.alert) return '快躲進藍色標記的藏身處'
    if (s.chapter === 1) {
      if (s.room === 'foyer') return '推開透著燈光的家門'
      if (!has('diary') || !has('photo'))
        return '在客廳找到日記和合照　' + (+has('diary') + +has('photo')) + ' / 2'
      return has('fish') ? '在我的臥室翻開月曆' : '穿過走廊，尋找臥室的布魚'
    }
    if (s.chapter === 2) {
      if (Math.max(s.fear, s.anxiety, s.sadness) >= 74) return '呼吸變得急促，按 Q 調息'
      if (has('help')) return '可繼續調查，或走到走廊盡頭'
      return has('present') ? '用生日打開主臥室的抽屜' : '在我的臥室尋找生日禮物'
    }
    if (s.chapter === 3)
      return !f.window ? '確認氣窗能否通過' : !f.listen ? '回應門後的敲門聲' : '查看平面圖，從側門離開'
    return !d.call
      ? '用紅色電話聯絡小芹'
      : !d.report
        ? '與小芹談談求助與報案'
        : !d.care
          ? '準備好了，就翻開八年後的來信'
          : !d.letter
            ? '寫一封信給那年的自己'
            : '到站牌搭上第一班車'
  }
  explore() {
    this.therapyRoom = false
    this.adult = this.s.room === 'outside' && !!this.s.decisions.care
    const s = this.s,
      room = rooms[s.room]
    this.background = s.room
    this.risk = 0
    this.shock = 0
    this.sound.quiet()
    if (s.chapter === 2 && Math.max(s.fear, s.anxiety, s.sadness) >= 100) {
      this.checkpoint()
      return this.fail('記憶湧了上來', '深呼吸一下。已收下的物件都還在。')
    }
    this.checkpoint()
    this.spots = room.spots
    if (s.chapter === 4) {
      const d = s.decisions
      this.spots = room.spots.filter((p) =>
        !this.adult
          ? ['call', 'report', 'legal', 'care'].includes(p.id)
          : ['letter', 'end'].includes(p.id) || (!d.report && p.id === 'report'),
      )
    }
    const second = s.chapter === 2
    if (s.flags.alert && !this.search) {
      this.search = new Search(this.floor, s.mistakes, !s.flags.first)
      this.sound.play(s.flags.first ? 'step' : 'roar', 0.48, 1700)
    }
    if (second) this.sound.loop('clock', 'clock', 0.18)
    const points = this.spots
      .map((p) => {
        const done =
          s.bag.includes(p.id) ||
          s.flags[p.id] ||
          s.decisions[p.id] ||
          (p.id === 'drawer' && s.bag.includes('help')) ||
          (p.id === 'audio' && s.bag.includes('record'))
        return `<button data-id="${p.id}" aria-label="${p.name}" class="point ${p.type} ${done ? 'done' : ''}" style="left:${p.x}px;top:${p.y}px"><i></i><span>${p.name}</span></button>`
      })
      .join('')
    this.show(
      'explore',
      titleBlock(s, this.adult ? '老車站・八年後' : room.name) +
        tools() +
        points +
        `<div class="evidence">證據　${num(score(s))}</div>
       ${
         second
           ? `<div class="fear">${[
               ['恐懼', s.fear],
               ['焦慮', s.anxiety],
               ['抑鬱', s.sadness],
             ]
               .map(
                 ([label, val]) => label + '　' + val + '<meter value="' + val + '" max="100"></meter>',
               )
               .join('')}${button('breathe', 'Q　深呼吸', 'skipnav')}</div>`
           : ''
       }
       <div id="alert"></div><footer><strong>◇　${this.goal()}</strong><span>${this.floor ? 'WASD 移動　Tab 選取' : '方向鍵 選取'}　 E 調查　 Esc 暫停</span></footer>`,
    )
    const i = this.spots.findIndex((p) =>
      s.flags.alert
        ? p.type === 'hide'
        : !s.bag.includes(p.id) && !s.flags[p.id] && !s.decisions[p.id] && p.type !== 'hide',
    )
    this.focus(i < 0 ? 0 : i)
    if (s.chapter === 2 && s.fear >= 74) this.sound.play('panic', 0.38, 2300)
  }
  interact(p) {
    if (!p) return
    const { id, type } = p,
      s = this.s
    this.cursor = { x: p.x, y: p.y }
    if (type === 'hide') {
      this.hiding = true
      this.search ??= new Search(this.floor, s.mistakes)
      this.search.hide()
      this.sound.loop('pant', 'pant', 0.38)
      this.sound.play('closet')
      this.sound.loop('enemy', 'heavy', 0.7)
      this.show(
        'hide',
        '<section class="hush"><h2>不要出聲……</h2>' + button('out', '等待腳步走遠') + '</section>',
      )
      return
    }
    if (s.flags.alert) return this.tip('腳步正逼近。先躲起來！')
    if (s.chapter === 4) return outsideAction(this, id)
    if (type === 'item') return this.collect(id)
    if (type === 'door') return this.travel(id)
    if (id === 'drawer') {
      if (s.bag.includes('help')) return this.open('item-help', 'bag')
      this.pin = ''
      return this.lock()
    }
    if (id === 'audio') {
      if (s.bag.includes('record')) return this.open('item-record', 'bag')
      if (!s.bag.includes('mobile')) return this.tip('還缺一支手機。回我的臥室找找。')
      this.sequence = []
      return this.order()
    }
    if (id === 'listen' && !s.flags.listen) {
      this.sound.knock()
      const wrong = () => {
        this.shock = 1.2
        this.sound.play('step', 0.62, 2600)
        this.say(
          [
            '旁白｜門後忽然安靜下來。木地板在身後響了一聲。',
            '我｜不對。想想那張摺起來的照片，那條很長的隧道。',
            '媽媽・回憶｜兩下，停一停，再一下。我會敲回去。',
          ],
          () => this.explore(),
        )
      }
      return this.choose('我該怎麼回應她？', '門後傳來我們小時候約好的暗號。', [
        ['fast', '連敲三下', '咚、咚、咚。', wrong],
        [
          'answer',
          '敲兩下，停一下，再敲一下',
          '咚、咚。……咚。',
          () => {
            this.sound.knock()
            this.say(dialogues.listen, () => {
              s.flags.listen = true
              this.explore()
            })
          },
        ],
        ['slow', '隔很久，敲兩下', '咚。……咚。', wrong],
      ])
    }
    if (!s.flags[id] && ['mirror', 'tear', 'scratch'].includes(id)) {
      this.shock = 1
      this.sound.play('shadow')
    }
    this.say(
      dialogues[id],
      () => {
        if (!s.flags[id] && s.chapter === 2) {
          s.fear = Math.min(99, s.fear + 8)
          if (id === 'mirror') s.sadness = Math.min(100, s.sadness + 16)
          else s.anxiety = Math.min(100, s.anxiety + 12)
        }
        s.flags[id] = true
        this.explore()
      },
      id === 'plan' ? 'plan' : '',
    )
  }
  collect(id) {
    const s = this.s,
      it = items[id]
    if (s.bag.includes(id)) return this.open('item-' + id, 'bag')
    this.sound.play(it.sound, 0.55, 4100)
    if (id === 'mobile' || id === 'record') this.shock = 1.3
    const join = (id === 'help' && s.bag.includes('file')) || (id === 'file' && s.bag.includes('help'))
    this.say(
      [
        ...it.lines,
        ...(join
          ? [
              '旁白｜把兩片紙湊在一起，斷開的藍色印章成了一個圓。',
              '我｜姓名、日期、案號。這次我會把它收好。',
            ]
          : []),
      ],
      () => {
        s.bag.push(id)
        if (id === 'glass' || id === 'fish' || id === 'menuNote') s.flags.alert = true
        if (id === 'record') s.flags.audio = true
        if (id === 'help') {
          s.flags.drawer = true
          s.bag.push('stub')
        }
        if (join) {
          s.bag = s.bag.filter((k) => k !== 'stub')
          s.flags.joined = true
        }
        if (id === 'glass') s.flags.crunch = true
        if (s.chapter === 2) {
          s.anxiety = Math.min(100, s.anxiety + (id === 'mobile' || id === 'record' ? 22 : 9))
          s.sadness = Math.min(100, s.sadness + (['present', 'apology', 'file'].includes(id) ? 18 : 7))
        }
        s.fear = Math.min(100, s.fear + it.fear)
        this.sound.play('pick')
        this.tip('已收下　' + it.name + (it.evidence ? '　·　證據 +' + it.evidence : ''), 2200)
        this.explore()
      },
      it.icon,
    )
  }
  travel(id) {
    const s = this.s,
      f = s.flags,
      has = (k) => s.bag.includes(k)
    const go = () => {
      this.sound.play('door', 0.5, 1900)
      this.enter(id)
    }
    if (id === 'living' && s.room === 'foyer') return this.say(old.ch1DoorEnter, go)
    if (id === 'hall' && s.room === 'living' && (!has('diary') || !has('photo')))
      return this.tip('還缺日記或合照。調查桌上和書架旁的光點。')
    if (id === 'memory') {
      if (!has('fish')) return this.tip('先在床頭找一找。')
      return this.say(
        [
          ...old.ch1Exit,
          '旁白｜月曆上一格一格的日子接連掉了下來。最後一格碰到地板時，傳來拆禮物的聲音。',
        ],
        () => this.enter('memory', 2),
      )
    }
    if (id === 'escape') {
      if (!has('help')) {
        this.sound.play('step', 0.65, 3250)
        this.shock = 1
        return this.say(
          [...old.ch2HallwayEnd, '我｜第幾次經過這盞燈了？我得先打開主臥室的抽屜。'],
          () => {
            s.fear = Math.min(99, s.fear + 6)
            this.enter('memory')
          },
        )
      }
      return this.choose(
        '扭開走廊盡頭的鎖？',
        '恐懼 ' +
          s.fear +
          '　焦慮 ' +
          s.anxiety +
          '　抑鬱 ' +
          s.sadness +
          '。' +
          (!has('record')
            ? '還有三段聲音沒接好。把臥室的手機帶到洗手間，才聽得見最後那句話。'
            : !calm(s)
              ? '錄音已經接好了。可以先按 Q 調息，也能在日後的諮商中練習。'
              : '錄音已復原。日後，也許能請信任的人陪我再聽一次。'),
        [
          [
            'leave',
            '回到今晚',
            '帶著手裡的線索離開',
            () =>
              this.say([...old.ch2Shadow, ...old.ch2CharacterMemoryHallway, ...old.ch2Exit], () =>
                this.enter('escape', 3),
              ),
          ],
          ['stay', '再留一下', '整理錄音，或按 Q 讓呼吸平復', () => this.explore()],
        ],
      )
    }
    if (id === 'maze') {
      if (!f.listen) return this.tip('門後傳來熟悉的敲門聲。先回應她。')
      return this.choose('門只能從裡面打開一次。', '媽媽握住我的手。', [
        ['mother', '扶媽媽一起走', '腳步慢一些。她會陪我走到門外。', () => this.company('mother')],
        ['alone', '先出去找人接應', '跑得快一些。媽媽會留在這裡等接應。', () => this.company('alone')],
      ])
    }
    go()
  }
  company(v) {
    this.say(
      v === 'mother'
        ? [
            '我｜妳靠著我。走到轉角再換手。',
            '媽媽｜那條路很暗。要是看不見我，就敲兩下。',
            '我｜然後等一下，再敲一下。記得的。',
          ]
        : [
            '我｜我先去找出口，再請人到樓梯間接妳。',
            '媽媽｜告訴值班的人，我在幾樓。妳不要再折回來。',
            '旁白｜她放開母親的手。伸出去想再握一次，門已經合上了。',
          ],
      () => {
        this.s.decisions.company = v
        this.s.decisions.guilt = v === 'alone'
        this.sound.play('roar', 0.57)
        if (v === 'mother') this.sound.play('vrun', 0.72, 3600)
        this.enter('maze')
      },
    )
  }
  lock() {
    this.show(
      'lock',
      `<div class="shade"><section class="pad"><small>主臥室　/　抽屜</small><h2>小安的生日</h2>
     <p>月　月　 日　日　 ·　 ${this.s.bag.includes('present') ? '禮物上刻著六月十八日' : '我的臥室裡，也許還有那份禮物。'}</p>
     <div class="slots">${this.pin.padEnd(4, '─').split('').join('　')}</div><div class="digits">
     ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'del', 0, 'cancel'].map((v) => button(v, v === 'del' ? '退格' : v === 'cancel' ? '離開' : v)).join('')}</div></section></div>${tools()}`,
    )
  }
  digit(id) {
    this.sound.tone(180, 0.12, 0.1, 62)
    if (id === 'del') this.pin = this.pin.slice(0, -1)
    else if (/^[0-9]$/.test(id)) this.pin += id
    if (this.pin.length === 4) {
      if (this.pin === '0618') {
        this.sound.play('drawer', 0.45, 2600)
        return this.collect('help')
      }
      this.pin = ''
      this.sound.play('bang', 0.28)
      this.tip('鎖沒開。先月份、再日期，各兩位。')
      this.s.fear = Math.min(99, this.s.fear + 4)
      this.s.anxiety = Math.min(99, this.s.anxiety + 8)
    }
    this.lock()
  }
  order(id) {
    const tracks = {
      b: '20︰06　椅腳倒地，父親的聲音',
      c: '22︰18　兩個人低聲說話',
      a: '19︰12　晚餐前，窗外的雨',
    }
    if (tracks[id] && !this.sequence.includes(id)) {
      this.sequence.push(id)
      if (id === 'b') this.sound.play('fall', 0.3)
      this.sound.speak({ a: 'vrain', b: 'vdemand', c: 'vair' }[id])
      this.tip(
        {
          a: '「外面下雨了。媽媽，可以吃飯了嗎？」',
          b: '「你又想怎樣？」',
          c: '「小安，過來。看著我，先吸氣。」',
        }[id],
        3200,
      )
    }
    if (this.sequence.length === 3) {
      if (this.sequence.join('') === 'abc') return this.collect('record')
      this.sequence = []
      this.tip('時間順序不對，再聽一遍。')
    }
    this.show(
      'order',
      `<div class="shade"><section class="choice"><small>磁帶　 /　${this.sequence.length}　·　3</small><h2>讓聲音回到那個晚上</h2>
    <p>從最早到最晚，依序接上三段錄音。</p>${Object.entries(tracks)
      .map(([k, v]) => (this.sequence.includes(k) ? '<p>✓　' + v + '</p>' : button(k, v)))
      .join('')}${button('cancel', '先離開')}</section></div>${tools()}`,
    )
  }
  breathe() {
    if (this.cool > 0) return this.tip('慢慢來，再等 ' + Math.ceil(this.cool) + ' 秒。', 900)
    const relief = Math.min(28, this.s.fear)
    this.cool = 4
    this.sound.play('pant', 0.26, 3600)
    this.s.anxiety = Math.max(0, this.s.anxiety - 26)
    this.s.sadness = Math.max(0, this.s.sadness - 19)
    this.s.fear -= relief
    this.sound.beat(0.2)
    this.explore()
    this.tip('吸氣……　慢慢吐氣。　恐懼 −' + relief + '　焦慮與抑鬱減輕', 2600)
  }
  startMaze() {
    this.background = 'maze'
    this.floor = null
    this.clearKeys()
    this.maze = new Chase(together(this.s), this.s.mistakes)
    this.shock = 0
    this.risk = 0
    this.pulse = 0
    this.sound.music('chase')
    this.returnMaze()
  }
  returnMaze() {
    const card = (id, name) =>
      `<span class="cast ${id}"><img src="${this.painter.cast[id]}">${name}</span>`
    this.show(
      'maze',
      titleBlock(this.s, '後門前的長夜') +
        tools() +
        `<section class="maphud"><div class="roles">${card('xiaoan', '小安')}${together(this.s) ? card('mother', '媽媽') : ''}${card('father', '爸爸')}</div><hr><small>逃生路線</small>
   <div id="route"></div><hr><p class="ice">藏　衣櫃　E</p><p>隙　窄縫</p><p>椅　推倒　E</p><p class="ice">暗處　慢行隱蔽</p><hr>
   <p>Shift　奔跑</p><meter id="stamina" max="100" value="100"></meter>
   <p id="flash"></p><hr><p id="risk"></p><small>${together(this.s) ? '媽媽跟著我逃' : '獨自前進'}</small></section>
   <footer><strong id="cue">從左下角出發　·　移動後開始</strong><span>WASD 或方向鍵 移動　　Esc 暫停</span></footer>`,
    )
    this.mazeHud()
  }
  mazeHud() {
    const m = this.maze
    const route = $('#route')
    const idx = m.key ? 2 : m.power ? 1 : 0
    if (route.dataset.step !== String(idx)) {
      route.innerHTML = ['左上　開總閘', '右上　取鑰匙', '後門或上方氣窗']
        .map(
          (v, i) =>
            '<p class="' + (i === idx ? 'active' : '') + '">' + (i < idx ? '✓' : '◇') + ' ' + v + '</p>',
        )
        .join('')
      route.dataset.step = idx
    }
    $('#stamina').value = m.stamina
    $('#flash').textContent = 'F　閃光 × ' + m.flash
    const state = m.freeze
      ? '暫時眩暈'
      : m.hidden
        ? '已藏好'
        : m.hunt
          ? m.rage
            ? '爸爸暴走中'
            : '爸爸追來了'
          : m.distance < 5
            ? '腳步接近'
            : m.dark
              ? '藏在陰影裡'
              : '爸爸巡邏中'
    $('#risk').textContent = state
    $('#risk').className = this.risk > 0.42 ? 'red' : ''
    const p = m.you.t
    $('#cue').textContent = !m.running
      ? '從左下角出發　·　移動後開始'
      : m.hidden
        ? '按 E 離開衣櫃'
        : lockers.includes(p)
          ? '按 E 躲進衣櫃'
          : chairs.includes(p)
            ? '按 E 推倒椅子'
            : gaps.includes(p)
              ? '他鑽不過這裡'
              : '避開白襯衫的爸爸　·　F 閃光'
    // Tile positions also allow input-only playback tests to wait for a turn.
    stage.dataset.player = p
    stage.dataset.hunter = m.him.t
    stage.dataset.mother = m.along ? m.mom.t : ''
    stage.dataset.state = state
  }
  fail(title, hint) {
    this.clearKeys()
    this.hiding = false
    this.risk = 0
    this.shock = 0
    this.sound.quiet()
    this.sound.play('bang')
    this.show(
      'fail',
      `<div class="shade"><section class="choice"><small>深　呼　吸</small><h2>${title}</h2><p>${hint}</p>${button('retry', '重新挑戰')}${button('home', '回主選單')}</section></div>`,
    )
  }
  finish() {
    this.therapyRoom = false
    this.adult = true
    const id = ending(this.s)
    this.background = id
    this.sound.music(['rebirth', 'shadow'].includes(id) ? 'gentle' : id === 'pursuit' ? 'fear' : 'calm')
    const d = this.s.decisions
    const done = () => {
      const list = read('ends', [])
      if (!list.includes(id)) save('ends', [...list, id])
      this.endScreen(id)
    }
    const lines = endings[id].lines
    if (id === 'pursuit') {
      this.sound.phone()
      this.say(lines.slice(0, 4), () => {
        this.sound.knock(true)
        this.choose('門鎖在動。', '她握住手機，退到離門遠一點的地方。', [
          [
            'emergency',
            '撥電話求援',
            '把地址一個字一個字念清楚',
            () => {
              this.sound.siren()
              this.say(lines.slice(4), done)
            },
          ],
          [
            'neighbor',
            '打給值班室',
            '請樓下的人聯絡警方',
            () => {
              this.sound.phone()
              this.say(
                [
                  '我｜有人在轉我家的門把。請幫我報警。',
                  '值班員｜我在線上。妳聽得見我嗎？',
                  '旁白｜門鎖不再轉了。腳步聲還在外面。',
                  '我｜聽得見。請不要掛斷。',
                ],
                done,
              )
            },
          ],
        ])
      })
      return
    }
    const prefix = ['旁白｜第一班車靠站。小安把信收進外套口袋，自己挑了一個靠窗的座位。']
    if (d.pressure === 'mute')
      prefix.push('旁白｜她把群組留在靜音，直到有一天，看到自己的姓氏也不再害怕。')
    if (d.guilt)
      prefix.push(
        id === 'wound'
          ? '我｜夢裡，總是我鬆開她的手。醒來，餐桌上只有一雙筷子。'
          : '我｜很多天以後，我才敢問媽媽，能不能再牽一次她的手。',
      )
    if (id === 'wound' && d.care === 'therapy')
      prefix.push('我｜諮商室很亮，夢裡的走廊卻還是黑的。我約了下一次。')
    if (id === 'shadow' && d.support === 'friend')
      prefix.push('小芹｜妳約到媽媽了嗎？那我再幫妳們帶兩條毛巾。')
    this.say([...prefix, ...lines], done)
  }
  endScreen(id, replay = false) {
    const e = endings[id]
    this.background = id
    this.risk = 0
    this.shock = 0
    this.show(
      'ending',
      `<section class="end"><small>${id === 'shadow' ? '隱 藏 ' : ''}結 局　 /　 ${e.n}</small><h2>${e.title}</h2><p>${e.quote}</p>
   ${replay ? '' : button('chapters', '重返章節') + button('new', '重新開始')}${button('home', '回主選單')}</section>`,
    )
  }
  walkRoom(dt) {
    const s = this.s,
      f = this.floor,
      p = f.player,
      was = { ...p }
    const manual = (k) => this.keys.has(k) || this.nudge === k
    const move = (d) => Number(Object.keys(directions).some((k) => directions[k] === d && manual(k)))
    const dx = move(0) - move(2),
      dy = move(1) - move(3)
    this.nudge = null
    const speed =
      (rooms[s.room].top ? 272 : 385) *
      (s.chapter === 2 ? 1 - (0.002 * s.fear + 0.002 * s.anxiety + 0.001 * s.sadness) : 1)
    let arrive = false
    if (dx || dy) f.walk(dx, dy, speed * dt)
    else if (this.walkTo) arrive = follow(p, this.walkTo.route, speed * dt)
    this.moving = distance(was, p) > 0.1
    if (this.moving) {
      if (Math.abs(p.x - was.x) > 0.1) this.facing = Math.sign(p.x - was.x)
      if (!this.walkTo) {
        const distances = this.spots.map((pt) =>
          s.flags.alert && pt.type !== 'hide' ? Infinity : distance(f.near(pt), p),
        )
        const nearest = distances.indexOf(Math.min(...distances))
        if (this.index !== nearest) this.focus(nearest)
      }
      this.cursor = { x: p.x, y: p.y - 28 }
    }
    this.sound.loop('walk', this.moving ? 'walk' : null, 0.23)
    if (s.chapter === 1 && s.room !== 'foyer') {
      if (s.room === 'living' && !s.flags.crunch && distance(p, { x: 549, y: 424 }) < 26) {
        s.flags.crunch = true
        this.sound.play('glass', 0.84, 2100)
        this.tip('喀嚓。鞋底壓碎了玻璃。', 2000)
        if (!s.flags.alert && this.walkTo?.pt.id !== 'glass') {
          s.flags.alert = true
          return this.explore()
        }
        if (this.search) this.search.away = Math.min(4.5, this.search.away)
      }
      if (!s.flags.alert) {
        const action = this.patrol.advance(dt, s.room)
        this.patrolTime = Math.max(0, (this.patrolTime ?? 22) - dt)
        this.echo = Math.max(0, (this.echo || 0) - dt)
        if (action) {
          this.echo = 2.4
          this.sound.play('door', 0.17, 1300)
        }
        if (!this.patrolTime && this.patrol.room === s.room) {
          s.flags.alert = true
          return this.explore()
        }
        if (this.echo > 0) {
          const sign = this.patrol.side(s.room, p.x)
          this.sound.pursuit(0.8 * sign, this.echo * 0.115)
          $('#alert').textContent = (sign < 0 ? '左側' : '右側') + '的門響了一下'
        } else {
          this.sound.loop('enemy', null)
          $('#alert').textContent = ''
        }
      }
      if (this.search) {
        const h = this.search
        const caught = h.step(dt)
        this.risk = h.risk
        this.sound.pursuit(h.pan, 0.13 + 0.75 * this.risk)
        const side = h.pan < 0 ? '左' : '右'
        $('#alert').textContent =
          h.away > 0
            ? '爸爸的腳步從' + side + '側靠近'
            : this.risk > 0.85
              ? '爸爸就在身後！'
              : '爸爸正在搜查' + side + '側'
        if (caught) return this.fail('爸爸找到我了', '點藍色標記，或走到附近按 E。等腳步聲走遠再離開。')
      }
    } else if (s.chapter === 2) {
      this.risk = s.fear * 0.006 + s.anxiety * 0.002
      this.flicker -= dt
      if (this.flicker <= 0) {
        this.sound.play('flicker', 0.25)
        this.dip = 0.65
        this.flicker = 7 + Math.random() * 5 - s.anxiety * 0.035
      }
      const b = $('[data-id="breathe"]')
      b.textContent = this.cool > 0 ? '調息　' + Math.ceil(this.cool) + ' 秒' : 'Q　深呼吸'
    }
    if (arrive) {
      const pt = this.walkTo.pt
      this.walkTo = null
      this.moving = false
      stage.dataset.walking = 'no'
      this.sound.loop('walk', null)
      this.interact(pt)
    }
  }
  update(dt) {
    if (this.panel) return
    this.clock += dt
    this.shock = Math.max(0, this.shock - dt)
    this.cool = Math.max(0, this.cool - dt)
    this.pulse -= dt
    if (this.mode === 'talk' && this.chars < this.full.length) {
      this.chars += dt * 23
      $('#line').textContent = this.full.slice(0, this.chars)
    }
    this.dip = Math.max(0, (this.dip || 0) - dt)
    if (this.mode === 'explore' && this.floor) this.walkRoom(dt)
    if (this.mode === 'hide' && !this.search.passed) {
      const h = this.search
      h.past(dt)
      this.risk = h.risk
      this.sound.pursuit(h.pan, 0.12 + h.risk * 0.77)
      if (h.progress > 0.45 && !h.paused) {
        h.paused = true
        this.sound.play('scrape', 0.33)
      }
      if (h.passed) {
        this.risk = 0
        this.sound.quiet()
        this.sound.play('slam', 0.45)
        $('[data-id="out"]').textContent = '腳步走遠了　·　E 離開'
      }
    }
    if (this.mode === 'maze') {
      const m = this.maze
      m.step(dt, directions[this.held.at(-1)] ?? this.tap, this.keys.has('shift'))
      if (!m.you.cool || m.you.cool === m.you.period) this.tap = -1
      const r = (this.risk = m.hidden || m.freeze ? 0 : Math.max(0, 1 - m.distance / 10))
      this.sound.loop('walk', m.foot ? 'walk' : null, 0.36)
      if (m.running && !m.freeze)
        this.sound.pursuit(
          Math.max(-1, Math.min(1, (position(m.him)[0] - position(m.you)[0]) / 7)),
          0.09 + 0.73 * r,
        )
      else this.sound.loop('enemy', null)
      this.sound.loop('pant', m.sprint && m.foot ? 'pant' : null, 0.3)
      this.sound.loop('danger', r > 0.48 ? 'danger' : null, 0.29)
      for (const [msg, sound] of m.events.splice(0)) {
        this.tip(msg, 1750)
        this.sound.play(sound, 0.49, 1800)
      }
      this.mazeHud()
      if (m.result) {
        this.sound.quiet()
        this.risk = 0
        this.clearKeys()
        if (m.result === 'caught') {
          this.s.mistakes++
          this.checkpoint()
          return this.fail('腳步追上了我', '保留先前的選擇。用 F 爭取時間，在藍色衣櫃按 E 躲藏。')
        }
        this.s.decisions.exit = m.egress
        this.sound.play('unlock', 0.52, 3100)
        return this.say(
          [
            m.egress === 'window'
              ? '旁白｜氣窗的鎖彈開了。她把鑰匙繫回手腕，踩住消防梯的第一階。'
              : '旁白｜黃銅鑰匙在鎖孔裡卡了一下。她往上提起門把，冷風從門縫擠了進來。',
            together(this.s) ? '媽媽｜別鬆手。就剩這一階了。' : '我｜到了樓下就去找人。我答應過她。',
            m.egress === 'window'
              ? '旁白｜窗扇撞回牆上。爸爸在樓上喊她，這次她沒有回頭。'
              : '旁白｜鐵門闔上。第一次，那個人被留在了門裡。',
          ],
          () => this.enter('outside', 4),
        )
      }
    }
    this.sound.weather(this.background, this.hiding)
    if (this.risk > 0.13 && this.pulse <= 0) {
      this.sound.beat(
        0.16 + this.risk * 0.5,
        this.mode === 'maze'
          ? Math.sign(position(this.maze.him)[0] - position(this.maze.you)[0]) * 0.6
          : 0.42,
      )
      this.pulse = 1.05 - 0.57 * this.risk
    }
    this.painter.draw(this, this.clock)
  }
}
class Home extends Phaser.Scene {
  preload() {
    this.load.on('progress', (v) => {
      $('#progress').textContent = Math.round(v * 100) + '%'
    })
    this.load.on('loaderror', (f) => {
      console.error('Missing asset', f.key)
    })
    for (const id of images) this.load.image(id, asset('art/' + id + '.png'))
  }
  create() {
    this.story = new Game(this)
  }
  update(t, delta) {
    this.story?.update(Math.min(0.075, delta / 1000))
  }
}
new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'world',
  width: 1440,
  height: 810,
  backgroundColor: '#090b11',
  audio: { noAudio: true },
  scene: Home,
  banner: false,
  scale: { mode: Phaser.Scale.NONE },
  input: { keyboard: false },
})
