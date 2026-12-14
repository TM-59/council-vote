# Copyright 2026 TM-59
"""Write web/vectors.json: the three councils and the Python ballots for every agenda.

The static browser version (web/rules.mjs) re-implements the councils in JavaScript.
`node --test web/rules.test.mjs` checks it against this file, and tests/test_web_vectors.py checks
that the file still matches the Python domain, so the two rule sets cannot drift apart.
"""

import json
import sys
from pathlib import Path

from council_vote.domain import COUNCILS, Agenda, VoteCounter

OUT = Path(__file__).resolve().parent.parent / "web" / "vectors.json"


def agenda_key(agenda: Agenda) -> str:
    """Write an agenda as three flags lamps/gate/bell, for example "101"."""
    return "".join("1" if flag else "0" for flag in (agenda.lamps, agenda.gate, agenda.bell))


def vectors() -> list[dict[str, object]]:
    """For each council: its name, seats with public conditions, and the result of all 8 agendas."""
    councils: list[dict[str, object]] = []
    for council in COUNCILS:
        results: dict[str, object] = {}
        for agenda in Agenda.all():
            ballots = council.ballots(agenda)
            tally = VoteCounter.tally(ballots)
            results[agenda_key(agenda)] = {
                "ballots": [b.value for b in ballots],
                "yes": tally.yes,
                "no": tally.no,
                "abstain": tally.abstain,
                "approved": tally.approved,
            }
        councils.append(
            {
                "name": council.name,
                "seats": [{"id": s.seat_id, "condition": s.condition()} for s in council.seats],
                "results": results,
            }
        )
    return councils


def render() -> str:
    """Return the file content: one council per entry, sorted keys."""
    return json.dumps(vectors(), indent=1, sort_keys=True, ensure_ascii=False) + "\n"


if __name__ == "__main__":
    OUT.write_text(render(), encoding="utf-8")
    sys.stdout.write(f"wrote {OUT.name}: {len(COUNCILS)} councils x 8 agendas\n")
