import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { newStory, ending, shadowClues, items, rooms } from '../src/story.js'
import { outsideAction, endings } from '../src/finale.js'
import { speech } from '../src/sound.js'
const scenario = (overrides = {}) => ({
  ...newStory(),
  chapter: 4,
  room: 'outside',
  bag: ['diary', 'photo', 'mobile', 'record', 'help', 'fish'],
  decisions: { call: true, report: 'police', company: 'mother' },
  ...overrides,
})
function scene(s, inputs) {
  const lines = [],
    actions = [...inputs]
  const g = {
    s,
    sound: { knock() {}, play() {}, music() {}, beat() {} },
    say(text, next) {
      lines.push(...text)
      next()
    },
    choose(question, subtitle, options) {
      const action = actions.shift()
      const pick = options.find(([key]) => key === action)
      assert.ok(pick, question + ' ' + action)
      pick[3]()
    },
    explore() {},
    tip(msg) {
      assert.fail(msg)
    },
  }
  outsideAction(g, 'care')
  outsideAction(g, 'letter')
  assert.deepEqual(actions, [])
  assert.ok(lines.every((l) => l.split('｜').length === 2 && l.split('｜')[1]))
  assert.ok(lines.some((l) => l.includes('今年二十四歲')))
  assert.equal(g.adult, true)
  return lines.join('\n')
}
test('voice and subtitles name the same protagonist, including all three replaced recordings', () => {
  const dialogue =
    JSON.stringify([rooms, items, endings]) +
    ['main', 'counseling', 'finale', 'story', 'paint']
      .map((f) => readFileSync('src/' + f + '.js', 'utf8'))
      .join(' ')
  assert.doesNotMatch(dialogue + JSON.stringify(speech), /\u963f\u6f84/u)
  for (const id of ['vbirthday', 'vwait', 'vair', 'vname', 'vfree']) {
    const match = Object.keys(speech).find((line) => speech[line][0] === id)
    assert.ok(match.includes('小安'))
    assert.ok(dialogue.includes(match))
  }
})
test('grounding with a friend opens the empty-chair route after a solo escape with high distress', () => {
  const s = scenario({ fear: 86, anxiety: 90, sadness: 80 })
  s.decisions.company = 'alone'
  s.decisions.guilt = true
  const text = scene(s, ['therapy', 'ground', 'withFriend', 'face'])
  assert.match(text, /小芹｜我聽到了/)
  assert.match(text, /木地板/)
  assert.equal(s.fear, 86)
  assert.ok(shadowClues(s).every(([done]) => done))
  assert.equal(ending(s), 'shadow')
})
test('the family signal and a shared letter work even when disclosure is deferred', () => {
  const s = scenario({ anxiety: 85 })
  s.decisions.report = 'private'
  const text = scene(s, ['therapy', 'signal', 'withMom', 'release'])
  assert.match(text, /媽媽｜最後那句話/)
  assert.equal(ending(s), 'shadow')
})
test('no invented recordings or relatives when a player chooses to go alone', () => {
  const s = scenario({ bag: ['diary', 'help', 'fish', 'photo'] })
  const text = scene(s, ['therapy', 'pauseSession', 'bySelf', 'face'])
  assert.doesNotMatch(text, /按下播放|媽媽｜|一起把生日錄音聽到最後/)
  assert.equal(ending(s), 'pursuit')
})
test('one can pause in the session and still choose a letter when already calm', () => {
  const s = scenario({ fear: 45, anxiety: 59, sadness: 59 })
  scene(s, ['therapy', 'pauseSession', 'withFriend', 'release'])
  assert.equal(ending(s), 'shadow')
  for (const prop of ['fear', 'anxiety', 'sadness']) {
    s[prop]++
    assert.equal(ending(s), 'rebirth')
    s[prop]--
  }
})
test('the checklist does not preselect calm before leaving chapter two', () => {
  const s = newStory()
  for (const chapter of [1, 2, 3]) {
    s.chapter = chapter
    assert.equal(shadowClues(s)[1][0], chapter === 3)
  }
})
test('checklist and ending agree across counselor choices, evidence and mood', () => {
  for (const company of ['alone', 'mother'])
    for (const report of ['private', 'police'])
      for (const record of [true, false])
        for (const support of ['friend', 'mother', 'none', undefined])
          for (const care of ['therapy', 'later'])
            for (const practice of ['signal', 'ground', 'pause'])
              for (const letter of ['release', 'face', 'keep'])
                for (const fear of [45, 46, 80]) {
                  const s = scenario({
                    fear,
                    decisions: { company, report, care, practice, support, letter },
                  })
                  if (!record) s.bag = s.bag.filter((k) => k !== 'record')
                  const complete = shadowClues(s).every(([done]) => done)
                  assert.equal(ending(s) === 'shadow', complete)
                  if (company === 'alone' && support === 'mother') assert.ok(!complete)
                }
})
