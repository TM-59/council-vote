// Copyright 2026 TM-59
// The screen of the static browser version: switch clauses, put the agenda to the vote, read each seat.
// The session is saved on this device as the list of agendas put to the vote, and replayed on reload.
import { CLAUSES, COUNCILS, condition, createSession, passingAgendas } from './rules.mjs'

const $ = (id) => document.getElementById(id)
const KEY = 'council-vote.session.v1'
let session = createSession()
let agenda = { lamps: false, gate: false, bell: false }

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(session.state().history.map((h) => h.agenda)))
  } catch {
    /* storage refused: the session still plays, it just is not restored */
  }
}
function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '[]')
    if (Array.isArray(saved)) for (const a of saved) session.resolve(a)
  } catch {
    session = createSession()
  }
}

const clauseButtons = CLAUSES.map((c) => {
  const b = document.createElement('button')
  b.type = 'button'
  b.dataset.clause = c
  b.addEventListener('click', () => {
    agenda = { ...agenda, [c]: !agenda[c] }
    render()
  })
  $('clauses').append(b)
  return b
})
$('vote').addEventListener('click', () => {
  if (session.state().outcome) return
  session.resolve(agenda)
  save()
  render()
})
$('again').addEventListener('click', () => {
  session = createSession()
  agenda = { lamps: false, gate: false, bell: false }
  save()
  render()
})

function render() {
  const s = session.state()
  const last = s.history.at(-1)
  const shown = s.outcome ? last.council : s.council
  const council = COUNCILS[shown]
  $('council').textContent = `Council ${shown + 1} of ${COUNCILS.length}: ${council.name}`
  const ballots = last && last.council === shown ? last.ballots : null
  $('seats').innerHTML = ''
  council.seats.forEach((seat, i) => {
    const li = document.createElement('li')
    const who = document.createElement('div')
    who.innerHTML = `<b>${seat.id}</b><span class="cond">${condition(seat)}</span>`
    const b = document.createElement('span')
    b.className = `ballot ${ballots ? ballots[i] : ''}`
    b.textContent = ballots ? ballots[i] : ''
    li.append(who, b)
    $('seats').append(li)
  })
  clauseButtons.forEach((b) => {
    const c = b.dataset.clause
    b.setAttribute('aria-pressed', String(agenda[c]))
    b.textContent = `${c} ${agenda[c] ? 'on' : 'off'}`
    b.disabled = Boolean(s.outcome)
  })
  $('vote').disabled = Boolean(s.outcome)
  $('result').textContent = last
    ? `Last vote (${COUNCILS[last.council].name}): ${last.yes} yes, ${last.no} no, ${last.abstain} abstain` +
      `${last.quorum ? '' : ' (no quorum)'}: ${last.approved ? 'passed' : 'failed'}.`
    : ''
  $('status').className = s.outcome || ''
  $('status').textContent =
    s.outcome === 'won'
      ? 'Every council passed your agendas. You win!'
      : s.outcome === 'lost'
        ? `${COUNCILS[last.council].name} rejected two agendas. The session is lost.`
        : `${s.attemptsLeft} ${s.attemptsLeft === 1 ? 'attempt' : 'attempts'} left at this council`
}

// Hook for the automated touch check (a headless browser taps the screen): the goal is a won session;
// hint() is the centre of the next button: switch clauses to the first passing agenda, then vote.
const centre = (el) => {
  el.scrollIntoView({ block: 'center' }) // on a short landscape screen the buttons sit below the fold
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}
window.__tmGate = {
  goal: () => session.state().outcome === 'won',
  hint: () => {
    const s = session.state()
    if (s.outcome) return centre($('again'))
    const want = passingAgendas(COUNCILS[s.council])[0]
    const differ = clauseButtons.find((b) => agenda[b.dataset.clause] !== want[b.dataset.clause])
    return centre(differ || $('vote'))
  },
}
restore()
render()
