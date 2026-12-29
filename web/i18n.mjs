// Copyright 2026 TM-59
// The words of the browser version in English and Japanese. web/i18n.test.mjs compares the numbers with web/rules.mjs.
import { condition } from './rules.mjs'

const CLAUSES = { lamps: '灯り', gate: '門', bell: '鐘' }
const BALLOTS = { yes: '賛成', no: '反対', abstain: '棄権' }
const COUNCILS = { 'Harbour Wardens': '港の評議会', 'Night Watch': '夜警の評議会', 'Guild Elders': '職人組合の評議会' }
const SEATS = {
  warden: '港番',
  pilot: '水先人',
  chandler: '船具屋',
  ferryman: '渡し守',
  clerk: '書記',
  captain: '隊長',
  lamplighter: '点灯夫',
  gatekeeper: '門番',
  ringer: '鐘つき',
  recruit: '新入り',
  mason: '石工',
  weaver: '織工',
  smith: '鍛冶屋',
  scribe: '写字生',
  elder: '長老',
}
const needsJa = (requirement) => requirement.map(([clause, on]) => `${CLAUSES[clause]}が${on ? 'あり' : 'なし'}`).join('、')
const conditionJa = (seat) => {
  const yes = seat.yesIf.length ? `${needsJa(seat.yesIf)}なら賛成` : 'いつも賛成'
  return seat.abstainsIf ? `${needsJa(seat.abstainsIf)}なら棄権。それ以外は、${yes}` : yes
}

export const WORDS = {
  en: {
    help: 'Help',
    records: 'Records',
    other: '日本語',
    lead: "Choose which of the three clauses to switch on, then put the agenda to the council. Each seat's condition is public. An agenda passes with at least three yes-or-no votes and more yes than no. Pass all three councils; each council allows two attempts.",
    vote: 'Put the agenda to the vote',
    again: 'Start a new session',
    council: (i, n, name) => `Council ${i} of ${n}: ${name}`,
    seat: (id) => id,
    condition,
    ballot: (b) => b,
    clause: (c, on) => `${c} ${on ? 'on' : 'off'}`,
    last: (name, v) =>
      `Last vote (${name}): ${v.yes} yes, ${v.no} no, ${v.abstain} abstain${v.quorum ? '' : ' (no quorum)'}: ${v.approved ? 'passed' : 'failed'}.`,
    won: 'Every council passed your agendas. You win!',
    lost: (name) => `${name} rejected two agendas. The session is lost.`,
    attempts: (n) => `${n} ${n === 1 ? 'attempt' : 'attempts'} left at this council`,
  },
  ja: {
    help: '遊び方',
    records: '記録',
    other: 'English',
    lead: '3 つの条項のどれを入れるかを選び、議案を評議会に出す。席ごとの条件は全部見える。賛成と反対が合わせて 3 票以上あり、賛成の方が多ければ通る。3 つの評議会を全部通せば勝ち。1 つの評議会で試せるのは 2 回。',
    vote: 'この議案で採決する',
    again: '最初からやり直す',
    council: (i, n, name) => `評議会 ${i} / ${n}: ${COUNCILS[name]}`,
    seat: (id) => SEATS[id],
    condition: conditionJa,
    ballot: (b) => BALLOTS[b],
    clause: (c, on) => `${CLAUSES[c]} ${on ? 'あり' : 'なし'}`,
    last: (name, v) =>
      `前の採決(${COUNCILS[name]}): 賛成 ${v.yes}、反対 ${v.no}、棄権 ${v.abstain}${v.quorum ? '' : '(票が足りない)'}。${v.approved ? '通った' : '通らなかった'}。`,
    won: '3 つの評議会を全部通した。勝ち!',
    lost: (name) => `${COUNCILS[name]}で 2 回とも通らなかった。この回は負け。`,
    attempts: (n) => `この評議会であと ${n} 回`,
  },
}

/** The text of the how-to-play page (web/help.js draws it). */
export const HELP = {
  en: {
    goal: ['Get an agenda through all 3 councils.', 'An agenda is your choice of 3 clauses: lamps, gate and bell, each on or off.'],
    first: [
      'Press "lamps off". It turns to "lamps on".',
      'Press "Put the agenda to the vote". The first council passes it, 3 yes to 2 no.',
      'At the next council, read the line under each name and count the yes votes before you press.',
    ],
    loop: [
      'Read what each of the 5 seats wants',
      'Switch the clauses on or off',
      'Count the votes in your head: more yes than no?',
      'Put it to the vote. If it passes, the next council sits',
    ],
    controls: [
      ['Switch a clause', 'Click lamps, gate or bell', 'Tap lamps, gate or bell'],
      ['Vote', 'Click "Put the agenda to the vote"', '"Put the agenda to the vote"'],
      ['Start over', 'Click "Start a new session"', '"Start a new session"'],
      ['Change the language', 'Button to the right of "Help"', 'Button to the right of "Help"'],
    ],
    lose: [
      'Each council allows 2 attempts. Fail both and the session is lost.',
      'After a failed vote, look at the result on the right of each seat. Find a seat you can turn to yes.',
      'You cannot please everyone. 3 of the 5 seats are always enough.',
      'There are only 8 agendas. Every council passes at least 2 of them.',
      'The conditions never change, so what you learned works in the next session. You can close the page and come back.',
    ],
    unique: [
      ['yes if lamps on and gate on', 'The seat votes yes only when both are true. Otherwise it votes no.'],
      ['abstains if …', 'This is checked first. The seat then gives no vote at all, neither yes nor no.'],
      ['Quorum', 'At least 3 seats must vote yes or no. A tie does not pass.'],
      ['Agenda', 'The clauses stay as you set them when the next council sits. Change them before you vote.'],
    ],
  },
  ja: {
    goal: ['3 つの評議会で、議案を全部通す。', '議案は、灯り・門・鐘の 3 つの条項を入れるか外すかの組み合わせ。'],
    first: [
      '「灯り なし」を押す。「灯り あり」に変わる。',
      '「この議案で採決する」を押す。賛成 3・反対 2 で、1 つ目の評議会を通る。',
      '次の評議会では、名前の下の条件を読み、賛成の数を数えてから押す。',
    ],
    loop: ['5 つの席が何を求めているかを読む', '条項を入れる、または外す', '頭の中で数える。賛成の方が多いか', '採決する。通れば次の評議会になる'],
    controls: [
      ['条項を替える', '灯り・門・鐘をクリック', '灯り・門・鐘を押す'],
      ['採決する', '「この議案で採決する」をクリック', '「この議案で採決する」'],
      ['最初から', '「最初からやり直す」をクリック', '「最初からやり直す」'],
      ['言語を替える', '上の「English」', '上の「English」'],
    ],
    lose: [
      '1 つの評議会で試せるのは 2 回。2 回とも通らなければ負け。',
      '通らなかったら、席の右に出た結果を見る。賛成に変えられる席を探す。',
      '全員を満足させなくてよい。5 席のうち 3 席が賛成なら必ず通る。',
      '議案は全部で 8 通りしかない。どの評議会にも、通る議案が 2 つ以上ある。',
      '条件は毎回同じなので、覚えた事は次の回でも使える。閉じても続きから遊べる。',
    ],
    unique: [
      ['灯りがあり、門がありなら賛成', '両方とも合った時だけ賛成する。1 つでも違えば反対する。'],
      ['…なら棄権', '先に確かめる条件。合えば、賛成にも反対にも数えない。'],
      ['必要な票', '賛成と反対を合わせて 3 票以上。同じ数では通らない。'],
      ['議案', '次の評議会になっても、条項は前のまま。採決の前に選び直す。'],
    ],
  },
}

const CARD = '#1f1c18'
const LINE = '#8f8472'
const ON = '#e0a43c'
const YES = '#5cc98a'
const NO = '#ff8a7a'
const seats = (y, colours) => colours.map((c, i) => `<circle cx="${8 + i * 12}" cy="${y}" r="4.5" fill="${c}"/>`).join('')
const switches = (y, on) =>
  on.map((s, i) => `<rect x="${6 + i * 18}" y="${y}" width="16" height="10" rx="5" fill="${s ? ON : CARD}" stroke="${s ? ON : LINE}"/><circle cx="${(s ? 17 : 11) + i * 18}" cy="${y + 5}" r="3" fill="${s ? CARD : LINE}"/>`).join('')

/** One picture per step of the round. */
export const ICONS = [
  `${seats(8, Array(5).fill(LINE))}${[8, 20, 32, 44, 56].map((x) => `<path d="M${x - 4} 20h8m-8 6h8m-8 6h5" stroke="${LINE}" stroke-width="2"/>`).join('')}`,
  switches(15, [1, 0, 0]),
  `${seats(20, [YES, NO, YES, NO, YES])}`,
  `${seats(10, [YES, NO, YES, NO, YES])}<path d="m22 28 6 6 14-14" fill="none" stroke="${YES}" stroke-width="4"/>`,
]

/** Text for the Records page (web/records.mjs). Locked hints never contain item titles or descriptions. */
export const RECORDS_TEXT = {
  en: {
    title: 'Records',
    close: 'Close',
    newLabel: 'NEW',
    lockedAria: (hint) => `Locked: ${hint}`,
    shelves: {
      councils: 'Councils Passed',
      outcomes: 'Voting Outcomes',
      agendas: 'Session Feats',
    },
    items: {
      'council.0': { name: 'Harbour Wardens', desc: 'Passed an agenda at the first council.', hint: 'Win approval at chamber #1' },
      'council.1': { name: 'Night Watch', desc: 'Passed an agenda at the second council.', hint: 'Win approval at chamber #2' },
      'council.2': { name: 'Guild Elders', desc: 'Passed an agenda at the third council.', hint: 'Win approval at chamber #3' },
      'vote.clean_sweep': { name: 'Uncontested Session', desc: 'Passed all three chambers with zero failed votes.', hint: 'Clear every chamber without a single rejection' },
      'vote.second_try': { name: 'Second Hearing', desc: 'Passed a chamber on the second attempt.', hint: 'Win approval after one failed vote in the same chamber' },
      'vote.unanimous': { name: 'Unanimous Vote', desc: 'Won all five seats with 5 yes and 0 no.', hint: 'Score 5 yes ballots on a single vote' },
      'vote.tie_fail': { name: 'Deadlock', desc: 'Reached quorum with equal yes and no votes.', hint: 'Record a 2-to-2 ballot split' },
      'agenda.strong': { name: 'Decisive Margin', desc: 'Passed an agenda with 4 or more yes votes.', hint: 'Pass a vote with at least 4 seats in favour' },
      'agenda.abstains': { name: 'Quiet Consent', desc: 'Passed an agenda while at least one seat abstained.', hint: 'Pass a vote that includes an abstention' },
      'agenda.rejection': { name: 'Voted Down', desc: 'Lost a session after two rejections at one chamber.', hint: 'Have a chamber reject two consecutive agendas' },
      'agenda.victory': { name: 'Full Mandate', desc: 'Completed an entire three-chamber session.', hint: 'Finish a session with all 3 chambers won' },
    },
  },
  ja: {
    title: '記録',
    close: '閉じる',
    newLabel: '新',
    lockedAria: (hint) => `まだ: ${hint}`,
    shelves: {
      councils: '通過した評議会',
      outcomes: '採決のかたち',
      agendas: '会期の節目',
    },
    items: {
      'council.0': { name: '港の評議会', desc: '1 つ目の評議会で議案を通した。', hint: '第 1 の会場で賛成多数を得る' },
      'council.1': { name: '夜警の評議会', desc: '2 つ目の評議会で議案を通した。', hint: '第 2 の会場で賛成多数を得る' },
      'council.2': { name: '職人組合の評議会', desc: '3 つ目の評議会で議案を通した。', hint: '第 3 の会場で賛成多数を得る' },
      'vote.clean_sweep': { name: '全勝通過', desc: '一度も否決されずに 3 つすべて通した。', hint: '失敗 0 回のまま 3 会場を制する' },
      'vote.second_try': { name: '再採決の突破', desc: '同じ評議会の 2 回目で議案を通した。', hint: '1 回否決された後の 2 回目で通す' },
      'vote.unanimous': { name: '全会一致', desc: '5 席すべてから賛成票を集めた。', hint: '賛成 5・反対 0 の採決を出す' },
      'vote.tie_fail': { name: '可否同数', desc: '賛成と反対が同数で否決になった。', hint: '賛成 2・反対 2 の採決を出す' },
      'agenda.strong': { name: '大差の可決', desc: '賛成 4 票以上で議案を通した。', hint: '4 席以上の賛成で可決を得る' },
      'agenda.abstains': { name: '棄権を含む可決', desc: '棄権が出た採決で議案を通した。', hint: '棄権 1 票以上の状態で可決を得る' },
      'agenda.rejection': { name: '否決の記録', desc: '同じ評議会で 2 回連続否決された。', hint: '2 回続けて否決され会期を終える' },
      'agenda.victory': { name: '完全可決', desc: '3 つの評議会をすべて通して勝利した。', hint: '全 3 会場を突破して勝利する' },
    },
  },
}
