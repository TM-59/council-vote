# Requirements (M1–M3)

- REQ-HEALTH: GET /health/ returns status ok as JSON; other methods are rejected.
- REQ-CORE: domain/application import without frameworks; adapters point inward.
- REQ-CHECK: local make checks save native JUnit and a summary, including failures.

Test names carry requirement IDs. Import Linter also enforces REQ-CORE.
REQ-CHECK is verified with isolated failure/timeout runs during scaffold acceptance.

M2, the pure domain (standard library only):

- REQ-VOTE: an agenda is approved only with at least three non-abstaining ballots and more yes than no; a tie is rejected.
- REQ-AGENDA: an agenda is an immutable value of three true/false clauses; eight exist.
- REQ-SEAT: a seat's public condition yields exactly one ballot; abstaining is checked first.
- REQ-COUNCIL: a council has five distinct seats; the three fixed councils have 3, 2 and 2 passing agendas, found by enumeration.
- REQ-SESSION: two attempts per council; approval advances and restores attempts; three approvals win; running out loses; finished sessions and invalid agendas change nothing.

M3, application and persistence:

- REQ-USECASE: start a session, resolve an agenda through the domain, and read a session without coupling the application to Django.
- REQ-PERSISTENCE: SQLite stores the session state and complete resolution history; a fresh process can restore them.
- REQ-ATOMIC: invalid agendas and finished sessions do not write; a concurrent stale update is rejected without overwriting the committed state.

## M4: the static browser version (#4)

- REQ-WEB-RULES: `web/rules.mjs` gives the same ballots and tallies as the Python domain for all 8
  agendas of the 3 councils and the same public conditions (`web/vectors.json`); passing every council
  wins, two failed agendas at one council lose, malformed agendas change nothing (`node --test web/rules.test.mjs`).
- REQ-WEB-VECTORS: `web/vectors.json` is exactly what the Python domain writes (`tests/test_web_vectors.py`).
- REQ-WEB-SCREEN: one screen plays a session by touch or keyboard on iPhone-sized portrait and landscape
  screens (text 14 CSS px or more, tap targets 44 CSS px or more, no horizontal scroll), measured with an
  automated touch check in a headless browser; the session is restored from the device after a reload.
