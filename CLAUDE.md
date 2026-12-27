# Council Vote contribution rules

- Python 3.14, uv, Django, standard ORM and migrations. No dependency major caps.
- M1 establishes vocabulary, package boundaries and verification only.
- Domain uses the standard library; application coordinates domain objects and ports.
- Infrastructure implements ports; presentation translates requests and templates.
- Only composition wires concrete adapters. Keep framework imports out of the core.
- Run `make check`; keep results, databases and credentials untracked.
- One issue and one small pull request per purpose. No generated author signatures.
- CI runs only lint, typing, import contracts and unit tests on pull requests.
- No containers, external artwork or external model services. The only deployment is the static browser
  version (`web/`, `make web` → `dist/`), which the owner's private site builds and serves behind an
  owner-only gate (M4 #4, 2026-12-14); this repository has no deploy script of its own.
- The words of the browser version live in `web/i18n.mjs` (English and Japanese); `web/i18n.test.mjs` compares the
  how-to-play text with the rules. `web/help.js` is a shared file: do not edit the copy.
- `web/rules.mjs` mirrors the domain rules in JavaScript. Change a rule in both places in the same pull
  request and regenerate `web/vectors.json` (`scripts/web_vectors.py`); `tests/test_web_vectors.py` and
  `node --test web/rules.test.mjs` fail on any drift.
- Keep `docs/theory` in step with the code: a new rule gets a page section, a figure and a table
  row in the same pull request; `make theory-figs` and `make theory-check` must pass, and the
  README's statement count (9) must match the table.
- Style: `make fmt` rewrites, `make check-style` = `make lint` (Ruff format check + every Ruff rule) and
  `make typecheck` (mypy strict). No ignore files, excludes or inline suppressions; fix the code. The only
  rules left out are the pairs Ruff marks incompatible (D203/D213, COM812) and S101 in tests (pytest asserts).
- Story playback controls (#14): there are no screens or story scenes. A pull request that adds a timed
  story scene adds skip, 2x fast-forward, 0.5x slow, pause and resume in the same pull request.

## Branches

- Work branch → pull request into `dev` (development and checks) → production only through a pull request from `dev` into `main` (merge commit). `main` is protected: pull request required, no force push, no deletion. Do not push to `main` directly.
