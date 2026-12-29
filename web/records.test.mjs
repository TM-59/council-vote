// Copyright 2026 TM-59
// node --test web/records.test.mjs : verifies records catalog, percentage rules, non-leakage, reachability, and storage.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { RECORDS_TEXT } from './i18n.mjs'
import {
  ALL_IDS,
  buildRecordsView,
  buttonLabel,
  emptyRecords,
  encodeRecords,
  observeSession,
  parseRecords,
  percentOf,
  unlockId,
} from './records.mjs'
import { COUNCILS, createSession, passingAgendas } from './rules.mjs'

test('catalog IDs are unique and every item has EN and JA text', () => {
  assert.equal(new Set(ALL_IDS).size, ALL_IDS.length)
  assert.equal(ALL_IDS.length, 11)
  for (const lang of ['en', 'ja']) {
    for (const id of ALL_IDS) {
      const item = RECORDS_TEXT[lang].items[id]
      assert.ok(item && item.name && item.desc && item.hint, `${lang}: ${id}`)
    }
  }
})

test('percent is 0% fresh, at most 99% with one left, and 100% when complete', () => {
  const rec = emptyRecords()
  assert.equal(percentOf(rec), 0)
  assert.equal(buttonLabel(rec, 'en'), 'Records 0%')
  assert.equal(buttonLabel(rec, 'ja'), `${RECORDS_TEXT.ja.title} 0%`)
  for (const id of ALL_IDS.slice(0, -1)) unlockId(rec, id)
  assert.ok(percentOf(rec) > 0 && percentOf(rec) <= 99)
  unlockId(rec, ALL_IDS[ALL_IDS.length - 1])
  assert.equal(percentOf(rec), 100)
})

test('locked view never leaks real titles or descriptions in EN or JA', () => {
  const rec = emptyRecords()
  for (const lang of ['en', 'ja']) {
    const view = buildRecordsView(rec, lang)
    assert.equal(view.pct, 0)
    const serialized = JSON.stringify(view)
    for (const id of ALL_IDS) {
      const { name, desc } = RECORDS_TEXT[lang].items[id]
      assert.ok(!serialized.includes(name), `${lang}: leaked name for ${id}: ${name}`)
      assert.ok(!serialized.includes(desc), `${lang}: leaked desc for ${id}: ${desc}`)
    }
  }
})

test('real sessions reach 100% and restored sessions backfill automatically', () => {
  const rec = emptyRecords()

  // Session 1: clean sweep with unanimous council 0 (5 yes), strong council 1, abstains council 2
  const s1 = createSession()
  s1.resolve({ lamps: true, gate: true, bell: false }) // 5 yes unanimous
  s1.resolve(passingAgendas(COUNCILS[1])[0])
  s1.resolve({ lamps: false, gate: true, bell: true }) // 3 yes 1 no 1 abstain
  observeSession(rec, s1.state())

  // Session 2: tie fail (2-2-1) then pass on 2nd hearing
  const s2 = createSession()
  s2.resolve({ lamps: false, gate: true, bell: false }) // 2 yes 2 no 1 abstain tie
  s2.resolve({ lamps: true, gate: true, bell: false }) // pass on 2nd attempt
  observeSession(rec, s2.state())

  // Session 3: lose a session with 2 rejections
  const s3 = createSession()
  s3.resolve({ lamps: false, gate: false, bell: false })
  s3.resolve({ lamps: false, gate: false, bell: false })
  observeSession(rec, s3.state())

  assert.equal(percentOf(rec), 100, `missing: ${ALL_IDS.filter((id) => !rec.unlocked.includes(id))}`)

  // Old saved session backfill test
  const fresh = emptyRecords()
  assert.ok(observeSession(fresh, s1.state()))
  assert.ok(percentOf(fresh) > 0)
  assert.ok(fresh.unlocked.includes('council.0'))
  assert.ok(fresh.unlocked.includes('vote.unanimous'))
})

test('unknown IDs are preserved and malformed JSON is handled safely', () => {
  const rec = parseRecords('{"v":1,"unlocked":["future.council"],"seen":[]}')
  assert.equal(percentOf(rec), 0)
  unlockId(rec, 'council.0')
  const round = parseRecords(encodeRecords(rec))
  assert.ok(round.unlocked.includes('future.council'))
  assert.ok(round.unlocked.includes('council.0'))

  const broken = parseRecords('{bad json')
  assert.equal(percentOf(broken), 0)
})
