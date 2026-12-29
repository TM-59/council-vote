// Copyright 2026 TM-59
// Records catalog, independent storage, and DOM overlay for the static browser version.
// Locked entries expose only "???" and a hint; real titles and descriptions are never placed in locked view models.
import { RECORDS_TEXT, WORDS } from './i18n.mjs'

export const RECORDS_KEY = 'council-vote.collection.v1'
export const RECORDS_VERSION = 1

export const SHELVES = [
  { id: 'councils', items: ['council.0', 'council.1', 'council.2'] },
  { id: 'outcomes', items: ['vote.clean_sweep', 'vote.second_try', 'vote.unanimous', 'vote.tie_fail'] },
  { id: 'agendas', items: ['agenda.strong', 'agenda.abstains', 'agenda.rejection', 'agenda.victory'] },
]

export const ALL_IDS = SHELVES.flatMap((s) => s.items)

export function calcPercent(got, total) {
  if (total <= 0 || got <= 0) return 0
  if (got >= total) return 100
  return Math.min(99, Math.floor((got * 100) / total))
}

export function emptyRecords() {
  return { v: RECORDS_VERSION, unlocked: [], seen: [] }
}

export function parseRecords(raw) {
  if (typeof raw !== 'string' || !raw) return emptyRecords()
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return emptyRecords()
    const clean = (arr) => {
      if (!Array.isArray(arr)) return []
      const out = []
      for (const x of arr) {
        if (typeof x === 'string' && x && !out.includes(x)) out.push(x)
      }
      return out
    }
    return { v: RECORDS_VERSION, unlocked: clean(parsed.unlocked), seen: clean(parsed.seen) }
  } catch {
    return emptyRecords()
  }
}

export function encodeRecords(rec) {
  return JSON.stringify({ v: RECORDS_VERSION, unlocked: rec.unlocked, seen: rec.seen })
}

export function unlockId(rec, id) {
  if (!id || rec.unlocked.includes(id)) return false
  rec.unlocked.push(id)
  return true
}

export function countsOf(rec) {
  let got = 0
  for (const id of ALL_IDS) {
    if (rec.unlocked.includes(id)) got += 1
  }
  return { got, total: ALL_IDS.length }
}

export function percentOf(rec) {
  const { got, total } = countsOf(rec)
  return calcPercent(got, total)
}

export function hasNew(rec) {
  return ALL_IDS.some((id) => rec.unlocked.includes(id) && !rec.seen.includes(id))
}

export function markViewed(rec) {
  let changed = false
  for (const id of rec.unlocked) {
    if (!rec.seen.includes(id)) {
      rec.seen.push(id)
      changed = true
    }
  }
  return changed
}

/** Observes a full session state (used both after a vote and when backfilling from saved sessions). */
export function observeSession(rec, state) {
  if (!state || !Array.isArray(state.history)) return false
  let changed = false
  const failedAt = new Set()
  for (const h of state.history) {
    if (h.approved) {
      changed = unlockId(rec, `council.${h.council}`) || changed
      if (failedAt.has(h.council)) changed = unlockId(rec, 'vote.second_try') || changed
      if (h.yes === 5 && h.no === 0) changed = unlockId(rec, 'vote.unanimous') || changed
      if (h.yes >= 4) changed = unlockId(rec, 'agenda.strong') || changed
      if (h.abstain >= 1) changed = unlockId(rec, 'agenda.abstains') || changed
    } else {
      failedAt.add(h.council)
      if (h.quorum && h.yes === h.no) changed = unlockId(rec, 'vote.tie_fail') || changed
    }
  }
  if (state.outcome === 'won') {
    changed = unlockId(rec, 'agenda.victory') || changed
    if (state.history.every((h) => h.approved)) changed = unlockId(rec, 'vote.clean_sweep') || changed
  } else if (state.outcome === 'lost') {
    changed = unlockId(rec, 'agenda.rejection') || changed
  }
  return changed
}

export function buttonLabel(rec, lang) {
  const w = WORDS[lang] ?? WORDS.en
  return `${w.records} ${percentOf(rec)}%`
}

/** Builds a redacted view model for the overlay. Locked entries never include real names or descriptions. */
export function buildRecordsView(rec, lang) {
  const code = lang in RECORDS_TEXT ? lang : 'en'
  const text = RECORDS_TEXT[code]
  const { got, total } = countsOf(rec)
  const pct = calcPercent(got, total)
  const shelves = SHELVES.map((sh) => {
    let shGot = 0
    const items = sh.items.map((id) => {
      const unlocked = rec.unlocked.includes(id)
      const isNew = unlocked && !rec.seen.includes(id)
      const meta = text.items[id]
      if (unlocked) {
        shGot += 1
        return {
          id,
          shelf: sh.id,
          unlocked: true,
          isNew,
          title: meta.name,
          text: meta.desc,
          aria: `${meta.name}: ${meta.desc}`,
        }
      }
      return {
        id,
        shelf: sh.id,
        unlocked: false,
        isNew: false,
        title: '???',
        text: meta.hint,
        aria: text.lockedAria(meta.hint),
      }
    })
    return {
      id: sh.id,
      title: text.shelves[sh.id],
      got: shGot,
      total: sh.items.length,
      pct: calcPercent(shGot, sh.items.length),
      items,
    }
  })
  return {
    lang: code,
    title: text.title,
    close: text.close,
    newLabel: text.newLabel,
    got,
    total,
    pct,
    shelves,
  }
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function iconSvg(shelf, unlocked) {
  const fg = unlocked ? '#f3eee6' : '#12110f'
  const acc = unlocked ? '#e0a43c' : '#12110f'
  const ok = unlocked ? '#5cc98a' : '#12110f'
  let body = ''
  if (shelf === 'councils') {
    body =
      `<path d="M8 29h24M11 29V17M20 29V17M29 29V17M7 17l13-8 13 8z" fill="none" stroke="${acc}" stroke-width="2.4" stroke-linejoin="round"/>`
  } else if (shelf === 'outcomes') {
    body =
      `<circle cx="11" cy="14" r="3.5" fill="${ok}"/><circle cx="20" cy="14" r="3.5" fill="${ok}"/><circle cx="29" cy="14" r="3.5" fill="${acc}"/>` +
      `<path d="M12 27l5 5 11-11" fill="none" stroke="${fg}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`
  } else {
    body =
      `<rect x="9" y="10" width="22" height="20" rx="3" fill="none" stroke="${fg}" stroke-width="2.4"/>` +
      `<path d="M14 16h12M14 21h12M14 26h8" stroke="${acc}" stroke-width="2.4" stroke-linecap="round"/>`
  }
  const lock = unlocked
    ? ''
    : '<rect x="26" y="25" width="10" height="9" rx="2" fill="#12110f" stroke="#e6dfd2" stroke-width="1.5"/>' +
      '<path d="M28.5 25v-2.5a2.5 2.5 0 0 1 5 0V25" fill="none" stroke="#e6dfd2" stroke-width="1.5"/>'
  return `<svg class="cvoterec-svg" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">${body}${lock}</svg>`
}

export function loadStoredRecords() {
  try {
    return parseRecords(localStorage.getItem(RECORDS_KEY))
  } catch {
    return emptyRecords()
  }
}

export function saveStoredRecords(rec) {
  try {
    localStorage.setItem(RECORDS_KEY, encodeRecords(rec))
  } catch {
    // Storage may be unavailable; keep playing.
  }
}

/** Mounts the modal overlay and returns open / close / isOpen controls. */
export function mountRecords({ getRecords, getLang, onViewed }) {
  let overlay = null
  let openFlag = false

  function ensureOverlay() {
    if (overlay) return overlay
    const st = document.createElement('style')
    st.id = 'cvoterec-style'
    st.textContent =
      '#cvote-records{position:fixed;inset:0;z-index:9000;background:rgba(18,17,15,.97);color:#f3eee6;overflow:auto;' +
      'font:16px/1.5 system-ui,-apple-system,sans-serif;padding:16px;box-sizing:border-box;touch-action:pan-y}' +
      '#cvote-records[hidden]{display:none}' +
      '.cvoterec-inner{max-width:860px;margin:0 auto;padding-bottom:28px}' +
      '.cvoterec-bar{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px}' +
      '.cvoterec-h{margin:0;font-size:22px;color:#e0a43c}' +
      '.cvoterec-close{font:inherit;font-size:16px;font-weight:700;min-height:48px;min-width:96px;padding:8px 18px;' +
      'border-radius:10px;border:2px solid #e0a43c;background:#e0a43c;color:#1c1405;cursor:pointer}' +
      '.cvoterec-summary{border:1px solid #3a342c;border-radius:12px;padding:12px 14px;background:#1f1c18;margin-bottom:16px}' +
      '.cvoterec-summary-row{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px}' +
      '.cvoterec-pct{font-size:26px;font-weight:700;color:#e0a43c}' +
      '.cvoterec-count{font-size:16px;color:#b8ad9c}' +
      '.cvoterec-meter{height:10px;border-radius:999px;background:#342e26;overflow:hidden}' +
      '.cvoterec-fill{display:block;height:100%;background:#e0a43c}' +
      '.cvoterec-shelf{margin-top:20px}' +
      '.cvoterec-shelf-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:6px}' +
      '.cvoterec-shelf-head h3{margin:0;font-size:18px;color:#f3eee6}' +
      '.cvoterec-shelf-stat{font-size:15px;color:#b8ad9c}' +
      '.cvoterec-grid{list-style:none;margin:12px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}' +
      '.cvoterec-card{display:flex;align-items:flex-start;gap:12px;border:1px solid #3a342c;border-radius:12px;padding:12px;background:#1f1c18}' +
      '.cvoterec-card.locked{border-style:dashed;border-color:#574f43;background:#171512}' +
      '.cvoterec-icon{flex:0 0 48px;width:48px;height:48px;border-radius:12px;display:grid;place-items:center;' +
      'background:#2e2820;border:1px solid #e0a43c}' +
      '.cvoterec-icon.locked{background:#8f8578;border:2px solid #c6bcad}' +
      '.cvoterec-svg{display:block;width:40px;height:40px}' +
      '.cvoterec-body{min-width:0;flex:1}' +
      '.cvoterec-title-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px}' +
      '.cvoterec-title{font-size:16px;font-weight:700;color:#f3eee6}' +
      '.cvoterec-new{font-size:14px;font-weight:700;background:#5cc98a;color:#12110f;border-radius:6px;padding:0 6px}' +
      '.cvoterec-text{margin:4px 0 0;font-size:14px;color:#d0c5b4}'
    document.head.appendChild(st)

    overlay = document.createElement('div')
    overlay.id = 'cvote-records'
    overlay.setAttribute('role', 'dialog')
    overlay.setAttribute('aria-modal', 'true')
    overlay.hidden = true
    overlay.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('.cvoterec-close')) close()
    })
    document.body.appendChild(overlay)
    window.addEventListener('keydown', (e) => {
      if (openFlag && e.key === 'Escape') {
        e.preventDefault()
        close()
      }
    })
    return overlay
  }

  function renderView(view) {
    let html =
      `<div class="cvoterec-inner">` +
      `<div class="cvoterec-bar"><h2 class="cvoterec-h">${esc(view.title)}</h2>` +
      `<button type="button" class="cvoterec-close">${esc(view.close)}</button></div>` +
      `<div class="cvoterec-summary"><div class="cvoterec-summary-row">` +
      `<span class="cvoterec-pct">${view.pct}%</span>` +
      `<span class="cvoterec-count">${view.got} / ${view.total}</span></div>` +
      `<div class="cvoterec-meter" role="progressbar" aria-valuenow="${view.pct}" aria-valuemin="0" aria-valuemax="100">` +
      `<span class="cvoterec-fill" style="width:${view.pct}%"></span></div></div>`
    for (const sh of view.shelves) {
      html +=
        `<section class="cvoterec-shelf" data-shelf="${esc(sh.id)}">` +
        `<div class="cvoterec-shelf-head"><h3>${esc(sh.title)}</h3>` +
        `<span class="cvoterec-shelf-stat">${sh.got} / ${sh.total} · ${sh.pct}%</span></div>` +
        `<div class="cvoterec-meter" aria-hidden="true"><span class="cvoterec-fill" style="width:${sh.pct}%"></span></div>` +
        `<ul class="cvoterec-grid">`
      for (const card of sh.items) {
        const lk = card.unlocked ? '' : ' locked'
        html +=
          `<li class="cvoterec-card${lk}" data-record-id="${esc(card.id)}" aria-label="${esc(card.aria)}">` +
          `<div class="cvoterec-icon${lk}">${iconSvg(card.shelf, card.unlocked)}</div>` +
          `<div class="cvoterec-body"><div class="cvoterec-title-row"><span class="cvoterec-title">${esc(card.title)}</span>` +
          (card.isNew ? `<span class="cvoterec-new">${esc(view.newLabel)}</span>` : '') +
          `</div><p class="cvoterec-text">${esc(card.text)}</p></div></li>`
      }
      html += `</ul></section>`
    }
    html += `</div>`
    return html
  }

  function open() {
    const rec = getRecords()
    const view = buildRecordsView(rec, getLang())
    const el = ensureOverlay()
    el.lang = view.lang
    el.setAttribute('aria-label', view.title)
    el.innerHTML = renderView(view)
    el.hidden = false
    openFlag = true
    if (markViewed(rec) && onViewed) onViewed()
  }

  function close() {
    if (!openFlag) return
    if (overlay) overlay.hidden = true
    openFlag = false
  }

  return { open, close, isOpen: () => openFlag }
}
