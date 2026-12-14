// Copyright 2026 TM-59
// node --test web/rules.test.mjs : the browser rules agree with the Python domain (web/vectors.json).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { COUNCILS, condition, createSession, passingAgendas, tally, vote } from './rules.mjs'

const vectors = JSON.parse(readFileSync(new URL('./vectors.json', import.meta.url), 'utf8'))
const agendaOf = (key) => ({ lamps: key[0] === '1', gate: key[1] === '1', bell: key[2] === '1' })

test('councils, seats and public conditions are the ones the Python domain describes', () => {
  assert.equal(vectors.length, COUNCILS.length)
  COUNCILS.forEach((c, i) => {
    assert.equal(c.name, vectors[i].name)
    assert.deepEqual(
      c.seats.map((s) => ({ condition: condition(s), id: s.id })),
      vectors[i].seats,
    )
  })
})

test('ballots and tallies agree with the Python domain for 3 councils x 8 agendas', () => {
  let checked = 0
  COUNCILS.forEach((c, i) => {
    for (const [key, want] of Object.entries(vectors[i].results)) {
      const ballots = c.seats.map((s) => vote(s, agendaOf(key)))
      const t = tally(ballots)
      assert.deepEqual(
        { ballots, yes: t.yes, no: t.no, abstain: t.abstain, approved: t.approved },
        want,
        `${c.name} ${key}`,
      )
      checked++
    }
  })
  assert.equal(checked, 24)
})

test('passing every council wins; two failed agendas at one council lose', () => {
  const won = createSession()
  for (const c of COUNCILS) assert.equal(won.resolve(passingAgendas(c)[0]).approved, true)
  assert.equal(won.state().outcome, 'won')
  assert.throws(() => won.resolve({ lamps: true, gate: true, bell: true }), /session is over/)

  const lost = createSession()
  const failing = { lamps: false, gate: false, bell: false }
  assert.equal(lost.resolve(failing).approved, false)
  assert.equal(lost.state().attemptsLeft, 1)
  lost.resolve(failing)
  assert.equal(lost.state().outcome, 'lost')
})

test('an agenda that is not three true/false clauses changes nothing', () => {
  const s = createSession()
  assert.throws(() => s.resolve({ lamps: 1, gate: true, bell: false }), /three clauses/)
  assert.deepEqual(s.state(), { council: 0, attemptsLeft: 2, outcome: null, history: [] })
})
