# Performance final report — caustic-browser, branch `agent/night-browser`

Source: "Performance audit — caustic-browser at aa99bec" (63 F1–F19 subissues + 30 S1–S30 findings − 9 duplicates = **84 unique items**), with `PERFORMANCE_MASTER_PLAN.md`, `PERFORMANCE_TEST_PLAN.md` and the per-item log in `PERFORMANCE_STATUS.md` (evidence, fixture and commit for every row).

## Counts

Rows in `PERFORMANCE_STATUS.md`: 93, the 84 unique items plus 9 duplicate S-rows, each pointing at the F-row it duplicates.

| Status | Rows |
|---|---|
| VERIFIED_DONE | 71 |
| FIXED | 15 |
| NOT_APPLICABLE | 6 |
| BLOCKED_EXTERNAL | 1 |

`NOT_APPLICABLE`, with evidence in the row: F4.3, F14.1, F16.3, F16.4, S3, S8. Open: S27.

## Gates (last run, `build/r81_all.txt`, on the code of the last commit)

- `browser --check`, `test_paint`, html5lib tokenizer, `test-opt` at -O1 and -O2: pass.
- `CAUSTIC_SLOW=1 --check`: the same 51 expected differences as before this work.
- `tests/motor/run.sh`: 18 the same in 2 runs, 17 in 2 (`waapi` cut short under a load of 10 or more; the binary from before did the same in 1 of 2, alternating). Servers: bands, preload, pool, order, write, ahead, stream, gc, decode, part: pass.
- Every row of the status that is not `NOT_APPLICABLE` names a commit that is in this branch (checked by script).
- Most of the 20 minutes is the check sleeping (`_rounds` waits up to 20 ms each). Not changed.

## Measured results (counters; wall times were noisy, load average 8–19)

| Item | Old | New |
|---|---|---|
| Hover, CPU per link (`--bench`) | 44.5 ms | 14.0 ms |
| Hover, layouts | 1311 | 0 |
| `getElementById` repeated | 670 ms | 12 ms |
| Script geometry reads, lists painted | 43 | 2 |
| `getBoundingClientRect` among 20000 spans | 50.7 s | 42 ms |
| … among 20000 divs | 8757 ms | <1 ms |
| Typing, layouts per 5 keys | 5 | 0 |
| `:nth-*` sibling walks | 1200 | 1 |
| Restyle with 2000 `var()` | 138–202 ms | 76–103 ms |
| Animation frame list copies | 40 | 0 |
| Long-word line breaking | 105–150 ms | 5–12 ms |
| Iframe scans per 10 layouts | 10 | 0 |
| Image decodes on the page thread (3 images) | 3 | 0 |
| Hit test, items examined (~7k points) | 5,788,481 | 92,873 |
| `/(a+)+$/` on 40 a's + `!` | never ends | RangeError after 3.3 s |
| `sizes` evaluations, 5 layouts × 200 images | 1000 | 0 |
| Cache trim, directory passes (600 files) | 301 | 2 |
| `document.all`+`title`+`styleSheets`, 300 reads | 51 ms | 2 ms |
| 2000 unheard `mousemove` | 12 ms (delivered) | 3 ms |
| Script parse trials on reload (4 scripts) | 4 | 0 |
| Attribute-only rules tried, full restyle | 1,022,415 | 15,674 |
| Container page, layouts for 5 changes | 9 | 5 |
| `:has()` subtrees walked (150-deep chain) | 11,326 | 151 |
| Same-value `el.style.color` writes reaching the DOM | 1000 | 0 |

## Commits for this audit

`git log --oneline aa99bec..agent/night-browser`; each row of the status names its own.

## Open items and exact prerequisites

- **S27, and a build from a fresh checkout**: the code is done and verified with the parts below taken from local repositories. Needed on GitHub: caustic-compact `68cb570` on main, tagged `v0.3.0`; caustic-net main (7 commits ahead of origin; `fetch._decode_lock` and TLS 1.2 among them); caustic-av main (2 ahead). Without them `caustic-mk build browser` of a fresh checkout fails.
- **Merge into main**: not done. main's tree at `6b5b84f` is that of this branch's base `aa99bec` (its history was dated again by the daily publication), so `git rebase --onto main aa99bec` has nothing to conflict with. Merging before the tag exists would publish a Causticfile that cannot be resolved.
- **A4**: no vector instructions. A3 was tried and not kept, H5-H8 measured: last table of the status.
- **F1.2**: a box over half as tall as the page, and the first block where nothing comes before it up to the root, are laid out whole.
- caustic-compact's zstd and brotli still take a whole body's lengths at their word when it ends early; the browser's streamed prefixes do not go through that.

## Dependencies

media v0.0.9, compact v0.3.0 (to publish), image and unicode v0.2.0; net and av from their main. No local path and no override is left in `Causticfile`.
