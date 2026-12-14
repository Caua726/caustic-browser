# Performance final report — caustic-browser, branch `agent/night-browser`

Source: "Performance audit — caustic-browser at aa99bec" (63 F1–F19 subissues + 30 S1–S30 findings − 9 duplicates = **84 unique items**), with `PERFORMANCE_MASTER_PLAN.md`, `PERFORMANCE_TEST_PLAN.md` and the per-item log in `PERFORMANCE_STATUS.md` (evidence, fixture and commit for every row).

## Counts

Rows in `PERFORMANCE_STATUS.md`: 93, the 84 unique items plus 9 duplicate S-rows, each pointing at the F-row it duplicates.

| Status | Rows |
|---|---|
| VERIFIED_DONE | 71 |
| FIXED | 16 |
| NOT_APPLICABLE | 6 |

`NOT_APPLICABLE`, with evidence in the row: F4.3, F14.1, F16.3, F16.4, S3, S8. Open: none.

## Gates (2026-11-25, `build/r84_all.txt`, the last commit of code; the one before it in a fresh clone of main with every dependency from GitHub)

- `browser --check`, `test_paint`, html5lib tokenizer, `test-opt` at -O1 and -O2: pass.
- `CAUSTIC_SLOW=1 --check`: the same 51 expected differences as before this work.
- `tests/motor/run.sh`: 18 the same. Servers: cache, cache_trim, tree (7090 documents), bands, preload, pool, order, write, ahead, stream, gc, decode, part: pass. (`waapi` had come out short in some runs: an animation's end could be lost, a bug from before the audit, fixed here.)
- Every row of the status that is not `NOT_APPLICABLE` names a commit of this branch that changes code or tests (87 of 87, by script); 59 name a test or suite that is in the tree and run, the others are covered by checks their commits added to `browser --check` or by it as a whole (S20, a call taken out of a loop, has none of its own).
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

- **S27, and a build from a fresh checkout**: closed. caustic-compact v0.3.0 and the main of caustic-net and caustic-av are on GitHub; a fresh clone builds from there with nothing overridden.
- **Hashes** in these documents are those of `agent/night-browser`. On main the same commits have others (put on top of it, and dated again by the daily publication): they are found by subject.
- A3 was tried and not kept; A4 uses vector instructions where a loop is plain enough; H5-H8 measured: last table of the status.
- **F1.2**: a box over half as tall as the page is laid out whole (more was tried, with no gain).
- caustic-compact's zstd and brotli still take a whole body's lengths at their word when it ends early; the browser's streamed prefixes do not go through that.

## Dependencies

media v0.0.9, compact v0.3.0, image and unicode v0.2.0; net and av from their main. No local path and no override is left in `Causticfile`.
