// Copyright 2026 TM-59
// The screen of the static browser version: switch clauses, put the agenda to the vote, read each seat.
// The session is saved on this device as the list of agendas put to the vote, and replayed on reload.
import { HELP, ICONS, WORDS } from './i18n.mjs'
import {
  buttonLabel,
  hasNew,
  loadStoredRecords,
  mountRecords,
  observeSession,
  percentOf,
  saveStoredRecords,
} from './records.mjs'
import { CLAUSES, COUNCILS, createSession, passingAgendas } from './rules.mjs'

const $ = (id) => document.getElementById(id)
const KEY = 'council-vote.session.v1'
let session = createSession()
let agenda = { lamps: false, gate: false, bell: false }
const records = loadStoredRecords()

// The language: the last choice, else the browser's. Storage can be blocked, then the choice lasts for this visit.
const LANG_KEY = 'council-vote-lang'
let lang = navigator.language.startsWith('ja') ? 'ja' : 'en'
try {
  lang = localStorage.getItem(LANG_KEY) ?? lang
} catch {
  // Blocked storage: keep the browser's language
}
if (!(lang in WORDS)) lang = 'en'
const setLang = (code) => {
  lang = code
  try {
    localStorage.setItem(LANG_KEY, code)
  } catch {
    // Blocked storage: the choice still holds until the page closes
  }
  render()
}
$('lang').addEventListener('click', () => setLang(lang === 'ja' ? 'en' : 'ja'))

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
  if (observeSession(records, session.state())) saveStoredRecords(records)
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
  if (observeSession(records, session.state())) saveStoredRecords(records)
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
  const w = WORDS[lang]
  document.documentElement.lang = lang
  document.documentElement.dataset.recordsPct = String(percentOf(records))
  $('records').textContent = buttonLabel(records, lang)
  $('records').classList.toggle('has-new', hasNew(records))
  $('lang').textContent = w.other
  for (const id of ['help', 'lead', 'vote', 'again']) $(id).textContent = w[id]
  const s = session.state()
  const last = s.history.at(-1)
  const shown = s.outcome ? last.council : s.council
  const council = COUNCILS[shown]
  $('council').textContent = w.council(shown + 1, COUNCILS.length, council.name)
  const ballots = last && last.council === shown ? last.ballots : null
  $('seats').innerHTML = ''
  council.seats.forEach((seat, i) => {
    const li = document.createElement('li')
    const who = document.createElement('div')
    who.innerHTML = `<b>${w.seat(seat.id)}</b><span class="cond">${w.condition(seat)}</span>`
    const b = document.createElement('span')
    b.className = `ballot ${ballots ? ballots[i] : ''}`
    b.textContent = ballots ? w.ballot(ballots[i]) : ''
    li.append(who, b)
    $('seats').append(li)
  })
  clauseButtons.forEach((b) => {
    const c = b.dataset.clause
    b.setAttribute('aria-pressed', String(agenda[c]))
    b.textContent = w.clause(c, agenda[c])
    b.disabled = Boolean(s.outcome)
  })
  $('vote').disabled = Boolean(s.outcome)
  $('result').textContent = last ? w.last(COUNCILS[last.council].name, last) : ''
  $('status').className = s.outcome || ''
  $('status').textContent =
    s.outcome === 'won' ? w.won : s.outcome === 'lost' ? w.lost(COUNCILS[last.council].name) : w.attempts(s.attemptsLeft)
}

const recordsModal = mountRecords({
  getRecords: () => records,
  getLang: () => lang,
  onViewed: () => {
    saveStoredRecords(records)
    render()
  },
})
$('records').addEventListener('click', () => recordsModal.open())

// The how-to-play page (help.js, a shared file copied unchanged). Nothing moves by itself in this game, so
// there is no clock to stop: help.js keeps the keys away from the page while it is open.
const help = window.TmHelp.mount({
  text: HELP,
  icons: ICONS,
  lang: () => lang,
  setLang,
  button: () => $('help'),
  pause: () => {},
  place: () => [session.state(), agenda],
  clock: () => session.state().history.length,
  play: () => {},
})
$('help').addEventListener('click', help.open)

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
