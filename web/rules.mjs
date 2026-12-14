// Copyright 2026 TM-59
// The rules of src/council_vote/domain/model.py, for the static browser version (no server).
// web/rules.test.mjs checks the ballots, tallies and conditions against web/vectors.json, which the
// Python domain writes (scripts/web_vectors.py) and tests/test_web_vectors.py keeps in step.
export const QUORUM = 3
export const ATTEMPTS_PER_COUNCIL = 2
export const CLAUSES = ['lamps', 'gate', 'bell']

const on = (...c) => c.map((x) => [x, true])
const off = (...c) => c.map((x) => [x, false])
const seat = (id, yesIf, abstainsIf = null) => ({ id, yesIf, abstainsIf })

/** The three fixed councils of the Python domain. Every condition is public; nothing is random. */
export const COUNCILS = [
  {
    name: 'Harbour Wardens',
    seats: [
      seat('warden', on('lamps')),
      seat('pilot', on('lamps', 'gate')),
      seat('chandler', off('bell')),
      seat('ferryman', on('gate'), on('bell')),
      seat('clerk', [], off('lamps')),
    ],
  },
  {
    name: 'Night Watch',
    seats: [
      seat('captain', [...on('bell'), ...off('gate')]),
      seat('lamplighter', on('lamps'), off('lamps', 'bell')),
      seat('gatekeeper', off('gate')),
      seat('ringer', on('bell'), [...on('gate'), ...off('bell')]),
      seat('recruit', off('lamps'), on('lamps', 'gate')),
    ],
  },
  {
    name: 'Guild Elders',
    seats: [
      seat('mason', [...on('gate'), ...off('lamps')]),
      seat('weaver', [...on('lamps'), ...off('bell')], on('lamps', 'bell')),
      seat('smith', on('bell'), off('gate', 'bell')),
      seat('scribe', off('lamps', 'gate'), on('gate', 'bell')),
      seat('elder', on('gate', 'bell')),
    ],
  },
]

/** Whether every clause state of a requirement matches the agenda ({lamps, gate, bell}). */
export const holds = (requirement, agenda) => requirement.every(([c, s]) => agenda[c] === s)

/** A seat abstains when its abstain condition holds, otherwise votes yes when its yes condition holds. */
export function vote(s, agenda) {
  if (s.abstainsIf && holds(s.abstainsIf, agenda)) return 'abstain'
  return holds(s.yesIf, agenda) ? 'yes' : 'no'
}

/** The public condition in words, as the Python domain writes it. */
export function condition(s) {
  const words = (r) => r.map(([c, v]) => `${c} ${v ? 'on' : 'off'}`).join(' and ')
  let text = s.yesIf.length ? `yes if ${words(s.yesIf)}` : 'always yes'
  if (s.abstainsIf) text = `abstains if ${words(s.abstainsIf)}; otherwise ${text}`
  return text
}

/** Count ballots: quorum is at least three yes-or-no votes; approval needs quorum and more yes than no. */
export function tally(ballots) {
  const yes = ballots.filter((b) => b === 'yes').length
  const no = ballots.filter((b) => b === 'no').length
  const abstain = ballots.length - yes - no
  const quorum = yes + no >= QUORUM
  return { yes, no, abstain, quorum, approved: quorum && yes > no }
}

/** A session: which council sits, attempts left, the outcome and every resolved agenda. */
export function createSession(councils = COUNCILS) {
  const s = { council: 0, attemptsLeft: ATTEMPTS_PER_COUNCIL, outcome: null, history: [] }
  return {
    state: () => ({ ...s, history: [...s.history] }),
    resolve(agenda) {
      if (s.outcome) throw new Error('the session is over')
      if (!agenda || !CLAUSES.every((c) => typeof agenda[c] === 'boolean'))
        throw new Error('an agenda of three clauses is required')
      const a = { lamps: agenda.lamps, gate: agenda.gate, bell: agenda.bell }
      const ballots = councils[s.council].seats.map((x) => vote(x, a))
      const t = tally(ballots)
      const resolved = { council: s.council, agenda: a, ballots, ...t }
      s.history.push(resolved)
      if (t.approved) {
        if (s.council + 1 === councils.length) s.outcome = 'won'
        else {
          s.council++
          s.attemptsLeft = ATTEMPTS_PER_COUNCIL
        }
      } else if (--s.attemptsLeft === 0) s.outcome = 'lost'
      return resolved
    },
  }
}

/** The agendas a council approves, in the Python order (lamps, then gate, then bell; off before on). */
export function passingAgendas(council) {
  const all = []
  for (const lamps of [false, true])
    for (const gate of [false, true]) for (const bell of [false, true]) all.push({ lamps, gate, bell })
  return all.filter((a) => tally(council.seats.map((x) => vote(x, a))).approved)
}
