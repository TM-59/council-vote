# Records Page (`web/records.mjs`)

## Shelves and Catalog (11 items)

| Shelf | Count | Entries |
|---|---:|---|
| Councils Passed (`councils`) | 3 | Harbour Wardens, Night Watch, Guild Elders |
| Voting Outcomes (`outcomes`) | 4 | Uncontested Session (0 rejections), Second Hearing (pass on 2nd try), Unanimous Vote (5-0), Deadlock (2-2 split) |
| Session Feats (`agendas`) | 4 | Decisive Margin (>= 4 yes), Quiet Consent (pass with abstention), Voted Down (session lost), Full Mandate (session won) |

## Storage and Backfill

- Storage key: `localStorage['council-vote.collection.v1']` (independent from `council-vote.session.v1` and `council-vote-lang`).
- Backfill: Restoring an existing `council-vote.session.v1` replays its agenda history and calls `observeSession`, automatically unlocking any records already earned.
- Percentage: `0%` when empty, `100%` when all 11 items are unlocked, and `Math.min(99, Math.floor(got * 100 / total))` while any item remains locked.
- Resilience: Unknown IDs are preserved across saves; malformed JSON falls back cleanly to an empty record.

## Locked Redaction and Rendering

- `buildRecordsView` places only `"???"` and a non-spoiler hint on locked cards; real titles and descriptions are omitted from locked view models.
- All icons and lock symbols are drawn with geometric inline SVG (no emoji).
- The overlay opens from the header Records button and closes with the Close button or `Escape`.

## Verification

```bash
make web
node --test web/rules.test.mjs web/i18n.test.mjs web/records.test.mjs
```
