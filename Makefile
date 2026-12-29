.PHONY: sync test check serve theory-figs theory-check fmt lint typecheck check-style
sync:
	uv sync --locked --python 3.14
test:
	uv run --locked python scripts/check.py test
check:
	uv run --locked python scripts/check.py check
serve:
	mkdir -p test-results
	uv run --locked python manage.py migrate --noinput
	uv run --locked python manage.py runserver localhost:8000 --noreload
# Regenerates the drawn figures and the measured-values table of docs/theory (one command).
theory-figs:
	uv run --locked python scripts/theory_figs.py docs/theory/figures
# Fails when a statement of docs/theory has no figure, a link is broken, or a referenced name is gone.
theory-check:
	uv run --locked python scripts/theory_check.py
# Formatter, linter and type checker (versions pinned by uv.lock); no ignores.
fmt:
	uv run --locked ruff format .
	uv run --locked ruff check --fix .
lint:
	uv run --locked ruff format --check .
	uv run --locked ruff check .
typecheck:
	uv run --locked mypy
check-style: lint typecheck
# The static browser version (no server; M4 #4): check the JavaScript rules against the Python
# domain's vectors, then copy the page into dist/ (the site that serves the game runs `make web`).
.PHONY: web
web:
	node --test web/rules.test.mjs web/i18n.test.mjs web/records.test.mjs
	rm -rf dist
	mkdir -p dist
	cp web/index.html web/app.mjs web/rules.mjs web/i18n.mjs web/records.mjs web/help.js dist/
