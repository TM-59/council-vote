// Copyright 2026 TM-59
// node --test web/i18n.test.mjs : the numbers, votes and button names on the how-to-play page are the ones of the game.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { HELP, ICONS, WORDS } from './i18n.mjs'
import { ATTEMPTS_PER_COUNCIL, CLAUSES, COUNCILS, condition, createSession, passingAgendas, QUORUM, tally } from './rules.mjs'

const JAPANESE = /[぀-ヿ一-鿿]/
const all = (lang) => JSON.stringify(HELP[lang])
const says = (what, en, ja) => {
  assert.ok(all('en').includes(en), `en: ${what}: ${en}`)
  assert.ok(all('ja').includes(ja), `ja: ${what}: ${ja}`)
}

test('both languages have the same words and the same rows, and one picture per step', () => {
  assert.deepEqual(Object.keys(WORDS.ja), Object.keys(WORDS.en))
  for (const id of Object.keys(HELP.en)) assert.equal(HELP.ja[id].length, HELP.en[id].length, id)
  assert.equal(ICONS.length, HELP.en.loop.length)
  assert.doesNotMatch(all('en'), JAPANESE)
})

test('the first vote goes as the page says', () => {
  const v = createSession().resolve({ lamps: true, gate: false, bell: false })
  assert.equal(v.approved, true)
  says('vote', `${v.yes} yes to ${v.no} no`, `賛成 ${v.yes}・反対 ${v.no}`)
  says('clause off', `\\"${WORDS.en.clause('lamps', false)}\\"`, `「${WORDS.ja.clause('lamps', false)}」`)
  says('clause on', `\\"${WORDS.en.clause('lamps', true)}\\"`, `「${WORDS.ja.clause('lamps', true)}」`)
})

test('councils, attempts, quorum, seats and agendas', () => {
  says('councils', `all ${COUNCILS.length} councils`, `${COUNCILS.length} つの評議会`)
  says('attempts', `allows ${ATTEMPTS_PER_COUNCIL} attempts`, `試せるのは ${ATTEMPTS_PER_COUNCIL} 回`)
  says('quorum', `At least ${QUORUM} seats must vote`, `合わせて ${QUORUM} 票以上`)
  says('agendas', `only ${2 ** CLAUSES.length} agendas`, `全部で ${2 ** CLAUSES.length} 通り`)
  const least = Math.min(...COUNCILS.map((c) => passingAgendas(c).length))
  says('passing', `passes at least ${least} of them`, `通る議案が ${least} つ以上`)
  for (const c of COUNCILS) assert.equal(c.seats.length, 5)
  assert.equal(tally(['yes', 'yes', 'yes', 'no', 'no']).approved, true)
  assert.equal(tally(['yes', 'yes', 'no', 'no', 'abstain']).approved, false)
})

test('every seat, condition and council has Japanese words, and the example is a real one', () => {
  const seen = new Set()
  for (const c of COUNCILS) {
    assert.match(WORDS.ja.council(1, 3, c.name), JAPANESE)
    assert.ok(!WORDS.ja.council(1, 3, c.name).includes('undefined'))
    for (const s of c.seats) {
      assert.match(WORDS.ja.seat(s.id), JAPANESE)
      assert.ok(!WORDS.ja.condition(s).includes('undefined'))
      assert.equal(WORDS.en.condition(s), condition(s))
      seen.add(`${condition(s)}|${WORDS.ja.condition(s)}`)
    }
  }
  assert.ok(seen.has(`${HELP.en.unique[0][0]}|${HELP.ja.unique[0][0]}`))
})

test('the buttons have the names on the screen', () => {
  for (const id of ['vote', 'again']) says(id, `\\"${WORDS.en[id]}\\"`, `「${WORDS.ja[id]}」`)
  says('language', `\\"${WORDS.en.help}\\"`, `「${WORDS.ja.other}」`)
})
