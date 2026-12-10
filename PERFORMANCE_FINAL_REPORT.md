# Performance final report — caustic-browser, branch `agent/night-browser`

Source: "Performance audit — caustic-browser at aa99bec" (63 F1–F19 subissues + 30 S1–S30 findings − 9 duplicates = **84 unique items**), with `PERFORMANCE_MASTER_PLAN.md`, `PERFORMANCE_TEST_PLAN.md` and the per-item log in `PERFORMANCE_STATUS.md` (evidence, fixture and commit for every row).

## Counts

Rows in `PERFORMANCE_STATUS.md`: 93 (the 84 unique items plus the 9 duplicate S-rows, each pointing at the F-row it duplicates).

| Status | Rows |
|---|---|
| VERIFIED_DONE | 60 |
| PARTIAL | 5 |
| NOT_APPLICABLE | 3 |
| BLOCKED_EXTERNAL | 1 |
| TODO | 24 |

`NOT_APPLICABLE` rows carry the code evidence that the issue no longer exists or never did (S3, S8, F16.4). `PARTIAL` rows say what was done and what is left.

## Gates (last run, `build/gates.sh`, on the final commit)

- `browser --check` under Xvfb: all checks pass (each new fixture below is one of them).
- `tests/test_paint.cst`: all checks pass.
- html5lib tokenizer: 7032 cases pass; `test-opt`: tokenizer green at -O1 and -O2.
- `tests/motor/run.sh` (JS/DOM against Chromium/Node expectations): 17/17 same + media "as the spec says", run after every change to `src/motor/`.
- `tests/cache_trim.sh`: same files left as the old trim, under the limit.

A/B is done in the same binary: `CAUSTIC_SLOW=1` (or `style.set_slow` inside `--check`) restores every old path, and each check compares the result (display list, styles, hit answers, file sets) between the two. For JS-runtime changes that have no slow switch, results are compared with Chromium headless or Node on the same fixture.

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

## Commits for this audit (`aa99bec..HEAD`)

- `f847af7 p` rf: el.style.x set to what it is writes nothing, and another value goes where the declaration was
- `d451bd7 p` rf: what :has() finds under an element is kept for the rest of a styling, so each part of the page is looked under once
- `08f343f p` rf: a container whose new size changes no query's answer is not styled and laid out again
- `12ea8ea p` rf: a rule that names only an attribute is tried on the elements that have it, not on every element
- `090e7b0 p` rf: whether a script parses is kept by its text, so a page loaded again does not translate each script just to find out
- `46caf87 p` rf: an event of a type nobody listens for is not made and sent through every ancestor, and on-names are made once per type
- `b701cae p` rf: document.all, the title element and document.styleSheets are kept while the tree does not change
- `0d927ce p` rf: an attribute written with what it already holds is not copied or styled again
- `2ed65d8 p` rf: the compiled-script cache is trimmed in two reads of its directory, scripts found by their key's hash and the oldest chosen at once
- `55ba60b p` rf: what a picture's sizes comes to is kept by its text and the window, not read again for each picture at each layout
- `233624f p` rf: each collection's pause is kept, the longest and how many of each length, not only the time all of them took
- `f6f35f4 p` rf: a regular expression that would go back without end stops with a RangeError after fifty million tries, instead of holding the page
- `b16acc7 p` rf: what is at a point is looked for among the painted items in its band of the page, not all of them
- `859c1a9 p` rf: pictures are decoded on the threads that fetch them, one decoder at a time, and a data: picture met while laying out or painting is decoded after
- `1b6e21f p` rf: a lazy picture far from what shows is asked for when scrolling brings it near, not when the page loads or is laid out
- `d8ad98e p` rf: a drawing is drawn again when what it is made of changed and not otherwise, a document is looked through for an iframe once per change, kept textures are found near their key, and laid-out runs have two places each
- `814e402 p` rf: an image is found by its address's hash, and an <img> keeps its own watch, instead of lists gone through for each
- `daa9115 p` rf: a long word is broken by doubling and halving instead of measuring every length, and a text command's text is hashed once
- `4f2edeb p` rf: a frame of something moving copies the list only when it cannot say where it changed, the hit list keeps its memory between paintings, and pictures that changed are found among the list's pictures only
- `e667616 p` rf: :nth-*() answer from the sibling before, many matches are merged instead of insertion-sorted, a style attribute is parsed once per styling of all of it, and var() among thousands of custom properties is found by name
- `3d0e8b3 p` rf: typing into a field lays out and paints nothing of the page unless a rule reads [value] or :empty or the page's script changed something
- `a0ef555 p` rf: a script measuring the page lays it out without painting, what is then shown is painted from that layout, an element's box is found without walking the boxes, and the sheets are not looked for in the whole document at every ask
- `658d3d8 p` rf: getElementById asked again of an unchanged tree answers from an index of its ids, and querySelectorAll finds every match, past 16384, with nothing allocated for a buffer
- `cc4d68e p` rf: what a person does styles only the part it reaches and lays nothing out when only paint changes; thousands of tiles are one command that loses none
- `672d4db p` rf: plan every remaining audit finding, with status and test gates
- `74211c7 n` ght: record post-commit verification
- `4810ca4 n` ght: tasks, progress and report for the bounded performance fixes
- `6f93b96 n` ght: an unchanged hint is not repainted or reshaped, a field is read only when its text changed, and one sheet pass serves getComputedStyle

## Open items and exact prerequisites

- **F1.2** (TODO) — Incremental layout by dirty subtree. Incremental layout by dirty subtree: needs per-box dirty bits and a differential box-tree test (fresh layout vs incremental on every check fixture); layout currently rebuilds the whole tree (`build.build`) and frees the box arena per layout.
- **F1.3** (TODO) — Reuse boxes/style slots across restyles. Reusing boxes/style slots across restyles depends on F1.2 (boxes would outlive the arena retired in `_retire_boxes`).
- **F3.2** (PARTIAL) — Targeted `:has` invalidation/memoization. Targeted `:has` invalidation: reverse dependency tracking from a changed subtree to the ancestors whose `:has` answer it can flip.
- **F4.1** (TODO) — Tile display list with command ranges. Tiled display list: needs command ranges per tile in `display_list.cst` and a tiled `page_view._paint`; F4.3 and F11.3 depend on it.
- **F4.3** (TODO) — Viewport-cull list construction. Depends on F4.1.
- **F5.2** (TODO) — Patch `MOVED`/`RECT` commands in place. Patching MOVED/RECT commands in place needs the list to own its commands across frames (today `dl.snap` is the diff base); depends on F15.1.
- **F6.1** (TODO) — Preload scanner. Preload scanner: a token-level pass over the document bytes in `_doc_arrived` issuing fetches for `<link rel=stylesheet>`/`<script src>`/`<img>` before tree building; needs fetch de-duplication by URL in `fetcher`.
- **F6.2** (TODO) — Incremental/chunked parse. Chunked parse: `tree.parse` is one-shot; needs a resumable tokenizer/tree-builder state (the tokenizer suite must stay green).
- **F6.3** (TODO) — Run scripts as they arrive. Running scripts as they arrive depends on F6.2 (parser-blocking semantics).
- **F6.4** (TODO) — HTTP cache + back/forward restore. HTTP cache: H3 confirmed there is none in caustic-net or the loader; needs a disk cache with Cache-Control/ETag revalidation in `fetcher`.
- **F6.5** (TODO) — Preconnect. Preconnect: `h2.acquire`/`release` in a warm-up job is enough in code, but verification needs a local TLS+h2 test server (tests only have plain HTTP).
- **F7.2** (TODO) — Downscale to layout size. Downscaling at decode needs scaled decoding in caustic-image (JPEG DCT scaling) — sibling repo; post-decode downscaling would break canvas `drawImage` at full resolution.
- **F7.3** (TODO) — Free pixels after upload. Freeing pixels after upload needs the compressed bytes kept to re-decode (canvas `drawImage`/`getImageData`, masks and context loss read `pixels`).
- **F11.3** (TODO) — Tile repaint. Depends on F4.1.
- **F12.4** (PARTIAL) — `_age`/`after_restyle` limited to dirty subtrees. The remaining half is `anim.after_restyle` walking the whole document; needs the list of elements restyled in the pass.
- **F14.1** (TODO) — Reuse shaped runs measure→paint. Reusing shaped runs from measure to paint: `measure.text_width` keeps only widths; needs a shaped-run cache keyed by (font, size, text pointer/len, generation) shared with `page_view._laid_run`.
- **F15.1** (TODO) — Compact `Cmd`/`Snap`. Compact `Cmd`/`Snap`: a layout change of the command struct used by paint, page_view and render; needs a byte-identical render comparison harness first.
- **F16.1** (TODO) — Nursery/young generation. Nursery: needs a write barrier emitted by the vendored compiler (`src/motor/caustic`) on every pointer store, then a copying young space.
- **F16.2** (TODO) — Incremental marking + write barrier. Incremental marking: same write-barrier prerequisite as F16.1.
- **F16.3** (TODO) — Word-aligned stack scan/stack maps. Word-aligned stack scan: the vendored codegen packs locals smaller than a word, leaving pointers unaligned (`gc.cst` comment, commit 1e6adec); needs aligned pointer slots or stack maps from the compiler.
- **F16.4** (NOT_APPLICABLE) — Sweep/segment policy (`madvise`). Evidence: `seg_give` (`src/motor/rt/gc.cst`) already returns segments with `madvise(MADV_DONTNEED)` (syscall 28, advice 4), not `munmap`, keeping `GC_KEEP_SEGS` dirty ones for reuse; sweeping is already lazy per size class (`gc_unswept`, swept when that size is next wanted), so zeroing dead cells is
- **F17.2** (TODO) — Linear-time fallback engine. Linear-time fallback engine: optional per plan; F17.1 already bounds the time.
- **F18.1** (PARTIAL) — In-place attribute capacity. Reusing an attribute value in place needs a per-attribute generation, as the inline-style cache, `svg.signature` and display-list text rely on values never changing in place.
- **F18.2** (TODO) — Per-node buffers for id/class/style. Per-node buffers for id/class/style: same prerequisite as F18.1.
- **F18.3** (PARTIAL) — CSSOM parsed declaration list. A parsed declaration list per element: the attribute text would stop being the single source of truth; needs CSSOM serialization from the list.
- **F19.1** (TODO) — Retire page images. Retiring page images: needs a runtime export that unmaps the GC heap, segments and timers of a page image, and a safe point with no JS of that image on the stack (a frame can remove itself from script).
- **S3** (NOT_APPLICABLE) — Avoid double layout when scrollbar appears. Evidence: `_settle_bar` (`src/page/page.cst`) already predicts from history — `bar_on` persists across layouts and navigations (never reset), so a second layout happens only when the bar really appears or goes. Remaining cost is inherent (the width changes). `1b6e21f`.
- **S8** (NOT_APPLICABLE) — Schedule relayout after webfont arrives. Evidence: every non-document arrival, fonts included, sets `d.pictures_due` (`src/ui/browser.cst` after `pg.arrived`), and `_show_pictures` lays the page out; `_kept_boxes` refuses kept boxes when `fonts_seen` changed. A relayout after a font is scheduled. `1b6e21f`.
- **S22** (PARTIAL) — CSSOM parsed declaration list. Same as F18.3.
- **S24** (TODO) — Canvas present without full copy/upload. Canvas present without full copy: the renderer expects straight alpha; needs a premultiplied texture upload path in caustic-media render (sibling) or a shader conversion.
- **S25** (TODO) — WASM tier-up for hot functions. WASM tier-up (A6): translate hot WASM functions through the vendored compiler; large, unmeasured gain (no WASM-heavy benchmark page).
- **S26** (TODO) — Parallel/early compile; reuse stacks. Parallel/early compile (A7): units are compiled in a forked process today; parallel compile needs several compile processes and ordering of results.
- **S27** (BLOCKED_EXTERNAL) — Per-call decoder state/pool. Blocked on caustic-compact (sibling): inflate/zstd keep module-level state; needs `DecodeState` per call (API in `PERFORMANCE_STATUS.md`).

## Architectural options A1–A7

- **A1** (paint invalidation instead of snapshot/diff): partly realised — paint-only restyles (`_paint_only`), the hint/laid caches and SVG signatures avoid diffs for known changes; full invalidation depends on F4.1/F5.2.
- **A2** (style sharing): not implemented; F13.3/F13.2/F3.3 cut matching cost instead. Needs an opt-out analysis for sibling/positional/`:has` selectors (the engine already tracks `state_sibling`, `has_has`).
- **A3** (huge pages for arenas): not implemented; `perf`/dTLB counters are blocked here (`perf_event_paranoid`, not changed), so the gain cannot be measured.
- **A4** (SIMD raster): not implemented; raster lives largely in caustic-media (sibling).
- **A5** (tiled list with retained subtrees): see F4.1/F5.2/F15.1 prerequisites.
- **A6** (WASM tier-up): see S25.
- **A7** (parallel compile on arrival): F19.3 removed the reload half of the `parses()` gate; see S26.

## Hypotheses H1–H8

- **H1** (compile constant cost dominates many small scripts) — measured, refuted for that case: a 20-script page shows translate 0.0 ms, compile 0.0 ms, load 1.6 ms, run 12 ms (`CAUSTIC_JS_TIMES=1`); scripts run from the translator tree and the page image is reused.
- **H2** (GC pauses matter) — instrumented (F16.5): 300k allocations → 3 collections, longest 4.3 ms. Small on this fixture; real-site pauses not measured.
- **H3** (caustic-net caches HTTP) — refuted by inspection: no Cache-Control/ETag handling outside the HPACK static table and CORS header filtering.
- **H4** (h2 connection reuse) — confirmed in code (`h2.acquire` returns a pooled connection per host/port); handshake counts not measured (no TLS test server).
- **H5–H8** — not measured: they need representative SVG art (H5), media pages (H6), assembly inspection or `perf` (blocked, H7), and network access to real sites (H8).

## Dependency snapshot

The build used the temporary `Causticfile` override `depend "caustic-media" in "../caustic-media"` recorded in `PERFORMANCE_TEST_PLAN.md` (original pin: `https://github.com/Caua726/caustic-media` tag `v0.0.7`). It was never committed (every commit lists its paths) and is restored to the pinned line at the end of the work. No sibling repository was edited.
