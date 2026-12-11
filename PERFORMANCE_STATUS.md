# PERFORMANCE STATUS — persistent tracker

Branch `agent/night-browser`, worktree
`/home/caua/Documentos/Projetos-Pessoais/caustic-browser--agent-night`.
Base `aa99bec`; verified commits `6f93b96`, `4810ca4`, `74211c7` preserved.
`main` untouched. This file is updated after every verified task.
`cc4d68e` is the recovery commit that made batches 1 and 2 verified work; see
`PERFORMANCE_FINAL_REPORT.md` for hashes, measurements and gates.

**Status values:** `VERIFIED_DONE`, `TODO`, `IN_PROGRESS`, `BLOCKED`, `NOT_APPLICABLE`.
**Evidence basis:** `VERIFIED_PRESENT` (site re-read), `UNCHANGED_SINCE_AUDIT` (file
byte-identical to `aa99bec`; audit marked *confirmed*), `HYPOTHESIS` (needs measurement).

`git diff --stat aa99bec..HEAD` touches only `src/page/page.cst` (one line),
`src/ui/browser.cst`, `src/ui/page_view.cst`, two test fixtures and the NIGHT documents.

## Already verified before this plan

| Item | Status | Evidence |
|---|---|---|
| F10.1 field change counter replaces per-loop hash | VERIFIED_DONE | `6f93b96`; `_field_changed` `src/ui/browser.cst:1414`; `_ed_changed` path `:1520`; `editor_reads()` `:1519`; `tests/check/field.html`; `_field_checks` `:2675`; `browser: all checks pass` exit 0 |
| F11.1 identical hint not marked/reshaped | VERIFIED_DONE | `6f93b96`; `_same_hint` `src/ui/page_view.cst:658`; owned `hint_own`; counters `:700`; `_hint_checks` `src/ui/browser.cst:2629`; same-buffer link regression |
| S21 duplicate `_sheets_now` in `_js_computed` | VERIFIED_DONE | `6f93b96`; `src/page/page.cst:1472` calls once; `tests/check/computed.html`; `_computed_checks` `:2712` |
| Regression counters/fixtures infrastructure | VERIFIED_DONE | `hint_marks`, `hint_shapes`, `editor_reads`; `tests/check/field.html`, `tests/check/computed.html`; `4810ca4` documents |
| Post-commit artifact verification | VERIFIED_DONE | `74211c7`; tokenizer 7032, paint pass, browser `--check` pass, exit 0 |

## F1 — full restyle/layout/paint per change

| ID | Subtask | Status | Evidence / next step |
|---|---|---|---|
| F1.1 | Paint-only fast path when no geometry property changed | VERIFIED_DONE | Paint-only path: `refresh`→`_kept_boxes` (`src/page/page.cst`), `same_for_layout` (`src/css/style.cst`), `same_as_laid_out` parity in `_state_checks`; bench 1310 hovers: layouts 1311→0, CPU/hover 44.5→14.0 ms (`CAUSTIC_SLOW=1` A/B). Commit: `cc4d68e`. |
| F1.2 | Incremental layout by dirty subtree | TODO | VERIFIED_PRESENT: whole-DOM `build.build` `src/layout/build.cst:1075`, arena retire `src/page/page.cst:2163`. Requires differential box-tree tests. |
| F1.3 | Reuse boxes/style slots across restyles | PARTIAL | Done: keeping the boxes across a restyle that changes nothing layout reads (F1.1's `_kept_boxes`) cost more than laying out again, 27 ms vs 22 ms on the 3000-row page, 2/3 of it in `_same_boxes` asking `same_for_layout` of every box. Styling already compared each restyled element's new style (and `::before`/`::after`) with its old one to decide `engine.reflow`; it now notes the old one on the new (`Style.layout_as`), and `_same_boxes` takes that answer for a box whose style is its element's own (or a pseudo-element's), passing the element down to text boxes that share it (`known_same_for_layout`: pointer-equal, both alive in the same pass; anonymous boxes' fresh styles are compared as before). 32 colour writes: kept-boxes time 877 → 394 ms, 744041 answers taken. Not done: the fresh box tree is still built to compare (8.8 ms); skipping it needs every box input that is not a style (form values, images, counters) to count as a change. Gates, motor suite, bands green; slow-mode failures unchanged. `39d527b`. |

## F2 — state changes force full-document restyle

| ID | Subtask | Status | Evidence / next step |
|---|---|---|---|
| F2.1 | `style.invalidate_state` via `sd` walk | VERIFIED_DONE | `_state_changed` marks `sd` (bit 4 subtree / bit 1 with siblings) instead of `style_full`; `state_matters_for` per flag; nested `:is()/:host()/::slotted()` via `_selector_matters`; `tests/check/state.html`, `rows.html`, `nested.html`. `cc4d68e`. |
| F2.2 | Conservative fallback gating (`:has`, shadow, slots) | VERIFIED_DONE | `_has_has` gate keeps `:has()` pages on full restyle (`tests/check/has.html`), shadow hosts walk their tree in `_walk_touched`; `:host(:hover)`, `::slotted(:hover)` checks in `_nested_checks`. `cc4d68e`. |

## F3 — `:has` global; container queries disable incremental style

| ID | Subtask | Status | Evidence / next step |
|---|---|---|---|
| F3.1 | Per-document `saw_has` | VERIFIED_DONE | `Engine.has_has` per document, set in `_index`; `has.html` then `state.html` proves a `:has()` page no longer forces full restyle on the next. `cc4d68e`. |
| F3.2 | Targeted `:has` invalidation/memoization | FIXED | Memoization: F13.2. Targeted invalidation: while styling, each element notes which `:has()` it was asked (bits over a per-styling list of up to 64) and what each answered (`Node.has_era/has_asked/has_true`, stamped with the full styling's era). Before a partial restyle, `style.has_targeted` walks the marked paths and asks again the noted `:has()` of every element on them and of every earlier sibling of those; one that answers differently is marked as changed — with its subtree only (`sd` 4), or with its later siblings too (`sd` 1) when a rule with `:has()` also has `+` or `~` (`Engine.has_sibling`). Any evaluation of a selector reaches `:has()` only at an ancestor or earlier sibling(-of-ancestor) of its subject, so the subject is under what is marked. More than 64 kinds, a frame styled in between, or slow mode: all of it, as before. 3000-row page with `.card:has(.hot)`, 31 class toggles (A/B against the parent commit, 2 runs each): styling 819/787 ms → 11/10 ms. `tests/check/hasinv.html` (`:has(.x)` deep, `:has(+ .x)`, `:has(> .x)` removed with a dependent descendant, `:not(:has())`, an unrelated change flipping nothing; no full restyle; layout equals one from nothing) and `hasinv2.html` (descendant-only: 3 elements styled, the next sibling untouched); `has.html` now expects hover to style only a part. Also fixed: the F5.2 patch check left `CAUSTIC_SLOW` off for every check after it (`set_slow(0)` instead of restoring); slow mode now has 47 counter-expectation failures, each a fast-path expectation. Gates, motor suite, bands green. `4dcc907`. |
| F3.3 | Container-query cache and one stable round | VERIFIED_DONE | `_container_holds` notes each (query, container) answer once per full styling (`_cq_*`, 4096, reset in `style_document`; container pages always restyle fully). After a layout, the round loop restyles and lays out again only if `note_containers` saw a size change AND `style.cq_same()` finds an answer that differs (the only layout input styles read; no cq units exist). Oscillating cases keep the 3-round bound. `tests/check/cq.html` (width queries + a named container; content added 5 times): layouts 9 → 5; list same as the slow path. `08f343f`. |

## F4 — whole-document list and hit list

| ID | Subtask | Status | Evidence / next step |
|---|---|---|---|
| F4.1 | Tile display list with command ranges | VERIFIED_DONE | `page_view` keeps, per view (in a module table: the widget data is the toolkit's 256 bytes, all used), an index of the list by 256 px bands of the page, rebuilt when the list is made anew (`dl.List.era`, new on every `clear`/`init`) or its count changes. Commands are banded with exactly the bounds `_paint` culls with; CLIP/UNCLIP/MOVED/UNMOVED, everything inside a transform, fixed commands, TEXT and anything over 64 bands or not at a non-negative height go in an always-looked-at list, so clips and transforms nest as before. A painting merges the always list with the bands it covers (up to 15, else all), in list order, each command once; the CLIP skip walks that order; slow mode walks everything. Scrolling the 3000-row page (15001 commands) across 39 tile paintings: 27.8 → 17.3 ms (713 → 444 µs a tile; a 1501-command page costs 312 µs). `tests/bands.sh` (Xvfb screenshots, same binary, `CAUSTIC_SLOW=1`; fixed bar, box-shadows, rotated boxes, overflow clips, a 40000 px tall stripe, negative margin, text decorations, four scroll positions): 0 pixels differ at every position; `_bands_checks`: 116 of 1673 commands looked at per painting. Gates + motor suite green; slow-mode failures unchanged. `5613970`. |
| F4.2 | Spatial hit index | VERIFIED_DONE | `paint.hit` keeps an index of the hit list by 128px bands (`Ctx.hix_*`, made lazily per painting via `hits_gen`); fixed, transformed, negative or >64-band items stay in an always-asked list, merged last-first so paint order is kept. `tests/check/hits.html` (400 rows + fixed/rotated/clipped/tall): ~7k points at 3 scroll positions, identical node/box/text vs the full scan; items looked at 5,788,481 → 92,873. `b16acc7`. |
| F4.3 | Viewport-cull list construction | NOT_APPLICABLE | Measured on a 15001-command page (`build/bench_rows.html`, 10 body-style changes): building the display list (`paint.paint`) is 4.1 ms of 29.8 ms per change (14%); the rest is styling and layout (F1.x). Culling construction to the viewport would make every scroll a list rebuild instead of a blit or a band repaint (F4.1/F11.3 already limit drawing to what each tile meets, 11 of 604 commands), and hit testing, find-in-page and anchors read the whole-page list. Boxes carry no overflow extents to cull by. Instrumentation reverted. |

## F5 — animation frame whole-document work

| ID | Subtask | Status | Evidence / next step |
|---|---|---|---|
| F5.1 | Conditional snapshot (skip when area local) | VERIFIED_DONE | `_motion_due` copies the list only when the last frame could not say where it changed (`_motion_local`); a wrong guess draws the whole page (`pv.set_list`). `tests/check/spin.html` 40 frames: list copies 40→0 (`CAUSTIC_SLOW=1` A/B). `4f2edeb`. |
| F5.2 | Patch `MOVED`/`RECT` commands in place | VERIFIED_DONE | Transforms in place: painting records, per context, each `MOVED` written with nothing transformed or clipped around it (`MovedRec`: box, list index, matrix, total, inverse; marked nested when another transform is painted inside). `anim.tick` notes whether the frame wrote only `transform` (transitions on `P_TRANSFORM`, keyframes whose animatable properties are all transform) and on which boxes (`transformed`); `page.tick` then rewrites those matrices, totals and the inverse every hit item under them shares (`paint.patch_moved`) and returns without painting; anything else (another property, a pseudo-element, nesting, an outer clip, a non-invertible matrix, `transform: none`, a list painted since, slow mode) paints as before. `tests/check/patch.html`: six spinning frames written in place, each list hash-for-hash and 32 hit points identical to painting it all in slow mode at the same instant (`pg.tick_at`); with an opacity animation added, nothing is patched and lists still match. 3000-row page with one spinner (15004 commands, `build/bench_spinbig.html`, 30 frames): 4464 → 19 µs CPU per frame. Gates + motor suite green; slow-mode failures unchanged except this counter (made slow-aware). `8449aa4`. |
| F5.3 | Reusable hit/transient buffers | VERIFIED_DONE | Hit list in a per-`Ctx` mmap buffer (`hbuf`/`hcap`) reused by every painting, freed with a frame (`paint.free_hits`); spin: hit-list growths 0 over 41 frames. `4f2edeb`. |
| F5.4 | Track moved images in a list | VERIFIED_DONE | `dl.List` notes its IMAGE commands (`make_image`, `images`, `image_at`; `img_all` fallback); `_images_moved` looks only at them; `spin.html` check: index equals the IMAGE commands. `4f2edeb`. |

## F6 — load path

| ID | Subtask | Status | Evidence / next step |
|---|---|---|---|
| F6.1 | Preload scanner | VERIFIED_DONE | When a document arrives with sheets still on their way, `_preload_images` asks at once for every `<img>` with no `loading` attribute (those `_load_images` fetches even hidden, so nothing extra is fetched), by the address `source.pick` gives at that viewport, skipping `data:`; `_load_images` later finds them (`_find`) and watchers fire `load` for answers already in. `tests/preload.sh` (Python server holding the sheet 1.5 s, logging request times; same binary, `CAUSTIC_SLOW=1` for the old path): picture asked at 18 ms with the sheet vs 1513 ms after it; the hidden picture still fetched; a lazy one not asked before layout. Not a byte scanner during download: documents are parsed whole on arrival (F6.2), so the parsed tree is scanned instead. Gates + motor suite green. `98840c1`. |
| F6.2 | Incremental/chunked parse | TODO | UNCHANGED_SINCE_AUDIT: `tree.parse` one-shot. |
| F6.3 | Run scripts as they arrive | TODO | UNCHANGED_SINCE_AUDIT: `_all_in` `src/page/page.cst:1293`, `_scripts_go` `:1299`. |
| F6.4 | HTTP cache + back/forward restore | VERIFIED_DONE | An answer cache in the fetcher (`Kept`, 256 entries, 64 MiB, 8 MiB each, least recently used first, own mutex). `net._freshness` reads the answer once: -1 (not kept) for anything but a 200, `Vary`, `Set-Cookie` or `no-store`; 0 (kept, not used without asking) for no `Cache-Control` or `no-cache`; else the explicit `max-age` (capped at a year). Kept only for a plain GET that came from where it was asked (no redirect). A fresh answer is served without the network (status, type, X-Frame-Options and frame-ancestors restored; fonts unwrapped and images decoded from it as before); a document kept past its age is used only when going back or forward (`fetcher.next_kept_mode` 1, from `GO_HISTORY`), and loading again skips the cache (mode 2, `GO_RELOAD`). `tests/cache.sh` (Python server, same binary, `CAUSTIC_SLOW=1` / `CAUSTIC_NO_CACHE=1` for the old path): `max-age=600` picture asked 1× vs 2× by a page and its frame, `no-store` picture 2× both ways, the frame shows both; history (focused check `CAUSTIC_CHECK_KEPT`): page without cache headers asked 2× vs 4× over open → away → back → … → back → reload, `no-store` page 3× both ways. Gates + motor suite + preload green. `72e274e`. |
| F6.5 | Preconnect | VERIFIED_DONE | Two parts. Connection reuse, the prerequisite: the browser never handed caustic-net's `connpool` to its fetches, so every HTTP/1.1 request dialed (and over https handshook) anew although `_recycle` and the reused-socket retry were already in `net._script_once`/`_follow`; now one process-wide pool (64 entries, six per host, 20 s idle) is set on each `Fetch` (`net._setup`, run by `fetcher.start` before the workers). Preconnect: `<link rel=preconnect>` to another origin (up to eight a page, scanned when the document arrives) queues a job that only opens the connection: for https `h2.acquire` (HTTP/2 kept as the origin's connection, or the HTTP/1.1 socket put in the pool), for http a dial into the pool; nothing is sent. `tests/pool.sh` (keep-alive Python servers logging connections and requests on one monotonic clock; same binary, `CAUSTIC_SLOW=1` / `CAUSTIC_NO_POOL=1` for the old path): twelve pictures asked one after another, 13 requests over 1 connection vs 13; with the sheet held 1.5 s, the other origin connected at 7 ms vs 1509 ms and its picture came over that same connection. Not measured over TLS (no TLS test server here); the https path reuses `h2.acquire` and `tls_client` as fetches do. Gates + motor suite + preload + cache green. `2b57464`. |

## F7 — image decoding

| ID | Subtask | Status | Evidence / next step |
|---|---|---|---|
| F7.1 | Decode on fetcher worker | VERIFIED_DONE | `fetcher.get_image`: the worker decodes (`Job.dimg`), the page takes it in `_image_arrived` (`dimg_kept`; untaken freed in `fetcher.free`); SVG still read on the page thread. The decoders keep global tables, so every decode/encode holds `image.lock` (canvas encoders too). `tests/check/decode.html` (2 PNG, 1 JPEG): right sizes and first pixel, page-thread decodes 3→0 (`CAUSTIC_SLOW=1` A/B). `859c1a9`. |
| F7.2 | Downscale to layout size | VERIFIED_DONE | Without changing caustic-image: a still picture whose box (× device scale) is under a quarter of its size goes to the card at twice the box (`paint/shrink.cst`: alpha-weighted box filter, unit-tested in `test_paint`), and is uploaded again, bigger, when its box outgrows that; `naturalWidth` and the decoded/kept file are untouched (canvas still gets full pixels via `pixels_of`). Decode itself stays full-size (scaled JPEG decoding would need caustic-image). `tests/check/shrink.html` (600×600 in a 50×50 box): texture 101 px wide (~40 KB vs 1.44 MB), 600 once the box is 400. `467fb96`. |
| F7.3 | Free pixels after upload | VERIFIED_DONE | A still picture of ≥256 KiB RGBA whose file is under half that keeps its file (`image.keep_file`, on the fetcher thread and for `data:`); once uploaded (`page_view._image`) its RGBA is unmapped (`image.let_go`). Every other reader goes through `image.pixels_of`, which decodes again from the file: re-upload after a texture is released, `_mask_image`, canvas `source_image`. Animated, live (canvas/video) and SVG pictures are never let go. `tests/check/letgo.html` (600×600 PNG, 476-byte file): 1,440,000 bytes let go after paint; a canvas `drawImage` then reads the same pixels (made again once). `3b11b96`. |
| F7.4 | No `data:` decode inside layout | VERIFIED_DONE | A `data:` picture first met by layout or paint is noted (`p.data_due`) and decoded by `data_step` from `_follow_view` (frames too), which marks the page; `tests/check/datapaint.html` (a `::before` background): decoded after paint, then painted. `_load_images` (before layout) still decodes what it finds. `859c1a9`. |

## F8 — geometry reads

| ID | Subtask | Status | Evidence / next step |
|---|---|---|---|
| F8.1 | Paint-less measurement layout | VERIFIED_DONE | `relayout(.., null)` for a script's measurement skips paint (`_measure_list`; slow mode keeps old); hits painted lazily in `hit_at` (`unpainted`); `tests/check/measure.html` 40 class+rect asks: lists painted 43→2 (`CAUSTIC_SLOW=1` A/B), layouts 42. `a0ef555`. |
| F8.2 | Reuse measurement layout for visible list | VERIFIED_DONE | `refresh` paints the measured boxes when nothing restyled/moved since (`n_measured_kept`, count 6), list parity `same_as_laid_out`. `a0ef555`. |
| F8.3 | Node→box map | VERIFIED_DONE | Node→box index per `layout.run` (`_index`, `Node.box_ix/box_gen`, `Box.ix_gen`); `box_walks` 0 in measure check; `build/bench_rect.html` 10000 rects on 20000 spans 50.7 s→42 ms (with the sheet-scan fix below). `a0ef555`. |

## F9 — DOM lookups

| ID | Subtask | Status | Evidence / next step |
|---|---|---|---|
| F9.1 | Lazy id/class/tag indexes | VERIFIED_DONE | Lazy id index in `h_by_id` (`src/motor/host.cst`), built on the second ask with `dom.tree_gen` unchanged, first element in tree order per id; `add_attr` now bumps `tree_gen`; `tests/check/ids.html` (dupes, remove, insert, id change); `build/bench_ids.html` 20000 lookups / 5000 elements: 670→12 ms. Class/tag indexes not built: qSA/`getElementsBy*` go through selectors (see F13.3). `658d3d8`. |
| F9.2 | Growable qSA buffer, no truncation | VERIFIED_DONE | `h_query_all` with cap 0 fills a host-owned growable list, one pass, no 16384 truncation and no 128 KiB GC buffer per call; `tests/check/query.html` 20000 matches in order. `658d3d8`. |
| F9.3 | Node→box map | VERIFIED_DONE | Same as F8.3. `a0ef555`. |

## F10 — field typing

| ID | Subtask | Status | Evidence / next step |
|---|---|---|---|
| F10.1 | Change counter instead of hashing | VERIFIED_DONE | `6f93b96`; see table above. |
| F10.2 | Dirty only when value/DOM changed | VERIFIED_DONE | `_follow_editor` marks the page only when `pg.typing_shows` (a rule reads `[value]`/`:empty` — `Engine.asks_value` — or the `input` handler touched the DOM, or slow mode); close still marks it. `tests/check/field2.html`: 5 keys, layouts 5→0 (`CAUSTIC_SLOW=1` A/B); listener case in `field.html` still lays out. `3d0e8b3`. |
| F10.3 | Paint-only field redraw | VERIFIED_DONE | Listener-free typing paints nothing of the page (`_n(3)` unchanged), only the field widget; on close the list equals a fresh layout. `3d0e8b3`. |

## F11 — hint

| ID | Subtask | Status | Evidence / next step |
|---|---|---|---|
| F11.1 | Byte compare, no redundant damage | VERIFIED_DONE | `6f93b96`; see table above. |
| F11.2 | One-entry shaped hint cache | VERIFIED_DONE | `_hint_run` cache keyed by (widget, `_hint_gen`, width, scale, theme), owned bytes only; check: 2 repaints, 0 reshapes. `cc4d68e`. |
| F11.3 | Tile repaint | VERIFIED_DONE | What was asked is in place once F4.1 is: a change in part of the page already repaints only that area (`set_list_part` → `tree.blink`, union of areas; scrolling moves pixels and repaints the strip), and that painting now looks only at the commands in the bands it covers. `tests/check/tilepart.html` (600 rows, one 40 px spinner): 20 frames, 20 paintings of the spinner's area, 11 of 604 commands looked at per painting (all 604 before F4.1). `5613970`. |

## F12 — per-element style fixed costs

| ID | Subtask | Status | Evidence / next step |
|---|---|---|---|
| F12.1 | Pseudo-element gating/index | VERIFIED_DONE | Pseudo-element index `pbuckets`/`puniversal` + `_try_names`; check: pseudo tries 234→2 per full restyle. `cc4d68e`. |
| F12.2 | Transition/animation document flags | VERIFIED_DONE | `_may_transition` gate in `_element_trans`; check: transition scans 15→0. `cc4d68e`. |
| F12.3 | Inline-style parse cache | VERIFIED_DONE | Parsed style attribute kept on the node (`inl_*`) for the same bytes, base and style-arena era; `nth.html` hover reuses it, a changed attribute is parsed again. `e667616`. |
| F12.4 | `_age`/`after_restyle` limited to dirty subtrees | VERIFIED_DONE | `_age` half: see `cc4d68e`. `anim.after_restyle` half: after a partial restyle, `after_restyle_part` looks only at the elements `style_touched` went over (`style.touched_*`), plus those with a run or a transition, in document order (`_in_order`), each only if the whole-document walk would reach it (`_reached`); shadow trees or >4096 elements fall back to the full walk. `tests/check/animpart.html` (3 runs, a hover transition, 400 elements): 4 elements looked at vs 409, same runs and transitions as the old walk. `da15c8b`. |

## F13 — selector matching

| ID | Subtask | Status | Evidence / next step |
|---|---|---|---|
| F13.1 | Sibling position cache | VERIFIED_DONE | `_position` reads the previous sibling's cached place (`Node.nth_pos/nth_tpos`, parent `kids`, keyed by `dom.tree_gen`); `tests/check/nth.html` 300 items: sibling walks 1200→1 (`CAUSTIC_SLOW=1` A/B), odd/even/last right before and after inserting first. Last-of-type still walks. `e667616`. |
| F13.2 | `:has` memoization/bottom-up | VERIFIED_DONE | `_one_below` (descendant `:has()`) keeps each (element, relative selector) answer for the rest of the styling pass (direct-mapped 16384, stamped with `_pass`, only while `_styling` — set inside `style_document`/`style_touched`, so `matches()`/qSA outside styling never read it). `tests/check/hasdeep.html` (150-deep chain under `div:has(.x)`, plus `:has(> )`, `:has(+ )`): subtrees looked under 11,326 → 151; list identical to the slow restyle. `d451bd7`. |
| F13.3 | Attribute/state buckets | VERIFIED_DONE | `_index` puts a rule whose rightmost compound names no id/class/type but an attribute into `abuckets` (256, by the attribute name without case, `_ahash`); `_try_attrs` tries the buckets of the element's own attributes (all of them in slow mode, as the universal list did). Operators/flags still checked by `_match_from`; cascade order comes from `_cascades_before` (seq), not from the order found. State-only compounds stay in `e.dynamic`. `tests/check/attrs.html` (500 `[data-aN]` + `[x i]`, `[hidden]`, `[title~=]`, 2000 elements): full restyle tries 1,022,415 → 15,674; display list identical to the slow restyle. `12ea8ea`. |

## F14 — text

| ID | Subtask | Status | Evidence / next step |
|---|---|---|---|
| F14.1 | Reuse shaped runs measure→paint | NOT_APPLICABLE | Evidence (tried, measured, reverted): layout measures one word at a time (`M[Shaped] M[once,] M[shown]…`, plus font probes `x`, `xx`, `x x`), painting shapes whole lines (`P[Shaped once, shown many times]`); with layout's runs kept in a 256-slot table and taken over by `_laid_run` on a match, `tests/check` painted 137 runs and took 0 of 2459 measured ones. Joining word runs into a line would change shaping across the spaces (kerning, ligatures, bidi, Arabic joining), and drawing words separately at measured offsets moves glyphs by the kerning difference. A word-run cache that lines are assembled from (Blink's CachingWordShaper model) needs a caustic-media API to append a shaped run to another at an offset (`txt.append(dst *Run, src *Run, dx f64)` with bidi/joining fallback to whole-line shaping); not edited here (sibling repo). |
| F14.2 | Text hash once in `Cmd` | VERIFIED_DONE | `Cmd.th`: a text command's hash worked out once (`_th`), used by `_hash` (snap, `changes`, `same_lists`) and `_laid_run` (`dl.text_hash`); `test_paint`: a third comparison hashes no text (`text_hashes`), other text still differs. Timing not taken: load average 19 at the time. `daa9115`. |
| F14.3 | Linear `_break_word` | VERIFIED_DONE | `_most_that_fit`: doubling then halving over whole letters instead of measuring every prefix (slow mode keeps the old loop); `tests/check/breaking.html` (break-all, anywhere, multibyte) lays out and paints the same list as the old way (`_same_as_slow`, `style.set_slow`); `build/bench_break.html` 200000-char word at 900px: 105–150→5–12 ms. `daa9115`. |
| F14.4 | `_set_text` alias + `n*8+1` fix | VERIFIED_DONE | `_set_text` aliases DOM bytes when output would be identical (no tab/CR/collapse/transform), cap `n + 7*tabs + 1`; counters `text_kept`/`text_copied`; `tiles.html` `<pre>` check. `cc4d68e`. |

## F15 — display-list layout

| ID | Subtask | Status | Evidence / next step |
|---|---|---|---|
| F15.1 | Compact `Cmd`/`Snap` | TODO | VERIFIED_PRESENT: `Cmd` `src/paint/display_list.cst:85`; `snap` `:379`. |
| F15.2 | Clamp tiles; modulo normalization | VERIFIED_DONE | `tile.first_tile` closed form (unit tests incl. -1e9, 1e300); >64 tiles become one repeating IMAGE/GRADIENT command (`rw`/`rh`), rasterized only where visible (`_repeat` in `page_view.cst`); 50000px fixture: 1 command instead of 4096 truncated. `cc4d68e`. |
| F15.3 | Never silently drop visible tiles | VERIFIED_DONE | No visible tile dropped: Xvfb pixel A/B, top region AE=0, old path left blank rows past tile 4096, new path fills them (`build/px/`). `cc4d68e`. |

## F16 — GC

| ID | Subtask | Status | Evidence / next step |
|---|---|---|---|
| F16.1 | Nursery/young generation | TODO | Not an external blocker: the compiler that would emit the barrier is in this repo (`src/motor/jsc.cst`). Evaluated, not done: a missed barrier in a conservative, non-moving collector frees a live object (use-after-free), and stores to the heap are made directly by compiled code (inline-cache slot writes such as `jsc.cst:3639`, closure environments) and at ~494 indexed stores across `src/motor/rt/*.cst`; every one needs the barrier and a test that would catch it missing. Measured pauses today (`build/gcstk.html`, 300k short-lived objects): 7.0–9.0 ms per collection; F8.x already sweeps lazily and sizes the heap from what is alive. A non-moving young generation (sticky mark bits) would also need a remembered set fed by that barrier. |
| F16.2 | Incremental marking + write barrier | TODO | Not an external blocker: the compiler that would emit the barrier is in this repo (`src/motor/jsc.cst`). Evaluated, not done: a missed barrier in a conservative, non-moving collector frees a live object (use-after-free), and stores to the heap are made directly by compiled code (inline-cache slot writes such as `jsc.cst:3639`, closure environments) and at ~494 indexed stores across `src/motor/rt/*.cst`; every one needs the barrier and a test that would catch it missing. Measured pauses today (`build/gcstk.html`, 300k short-lived objects): 7.0–9.0 ms per collection; F8.x already sweeps lazily and sizes the heap from what is alive. Incremental marking needs the same barrier (snapshot-at-the-beginning or Dijkstra) plus a way to resume marking between tasks. |
| F16.3 | Word-aligned stack scan/stack maps | NOT_APPLICABLE | Measured (temporary timing in `gc_stack_range`, `build/gcstk.html`, 300k short-lived objects under 0, 50 and 400 frames of recursion): stack scanning is 57 µs of 9023 µs of collection (0.6%), 59 of 7041 (0.8%), 174 of 8070 (2.2%) at 187 KB of stack. A word-aligned scan would save at most 7/8 of that, and is unsound here: the Caustic compiler (external, not edited) packs locals smaller than a word, so a pointer can sit at any byte (why `1e6adec` made it byte-wise). Stack maps would have to come from that compiler. Instrumentation reverted. |
| F16.4 | Sweep/segment policy (`madvise`) | NOT_APPLICABLE | Evidence: `seg_give` (`src/motor/rt/gc.cst`) already returns segments with `madvise(MADV_DONTNEED)` (syscall 28, advice 4), not `munmap`, keeping `GC_KEEP_SEGS` dirty ones for reuse; sweeping is already lazy per size class (`gc_unswept`, swept when that size is next wanted), so zeroing dead cells is spread over allocation as the plan asks. `0d927ce`. |
| F16.5 | Max pause/histogram instrumentation | VERIFIED_DONE | `gc_collect` keeps microseconds per pause: `gc_us_total`, `gc_us_max`, and `gc_pauses` (<1, <4, <16, <64, ≥64 ms); `__gcInfo()` returns them after count/live/ms. `tests/check/gcpause.html`: 300k allocations → 3 collections, max 4.3 ms, histogram sums to the count. `233624f`. |

## F17 — regex budget

| ID | Subtask | Status | Evidence / next step |
|---|---|---|---|
| F17.1 | Step budget with error/fallback | VERIFIED_DONE | `rx_steps` counts every return to an earlier choice in `rx_run`, reset per `rx_search` (across all start positions); past `RX_STEPS` = 50M the stack is released and `RangeError: Maximum regular expression backtracking exceeded` is thrown. `tests/check/regex.html`: `/(a+)+$/` on 40 a's + `!` stops in 3.3 s (unbounded before), 4 ordinary patterns match as Node. Motor suite 17/17 + media. `f6f35f4`. |
| F17.2 | Linear-time fallback engine | FIXED | Not a second engine: memoized backtracking (the bit-state idea). Past 200k goings back in one search, `rx_run` keeps a bit per (instruction, byte position) — `r.n × (len+1)` bits, at most 64 MiB, kept for all start positions of the search — and a place already entered fails at once: what is tried, and in what order, is what plain backtracking would try less what could only fail again, so the match and its captures are the same, in O(pattern × text). Only for patterns with no back reference and no lookaround; places where a loop's start mark equals the position (an iteration so far empty, where `RX_CHECK` would answer differently) are not remembered. Others still stop at the 50M budget with `RangeError`. 13 catastrophic patterns (nested quantifiers, alternation, lazy, `i`, `u`, empty loops), `tests/regex/run.sh` against Node v24: all the same; before, 5 threw `RangeError` and the 13 took 18.9 s (Node 17.8 s); now 0.17 s. `tests/check/regex.html`: `(a+)+$` on 40 a's + `!` → `false` (was `RangeError`), `(a+)+\1$` still stops, captures after pruning. Gates + motor suite green. `f601581`. |

## F18 — DOM mutation memory

| ID | Subtask | Status | Evidence / next step |
|---|---|---|---|
| F18.1 | In-place attribute capacity | PARTIAL | Done: `h_set_attr` returns early when the attribute already holds the same bytes (no arena copy, no `_touch`; `<img src>` still re-runs `h_img`; MutationObserver records come from the runtime and still fire). `tests/check/samewrite.html`: 40 same-value writes not copied, elements styled 18→12, values and observer unchanged. Not done: reusing a value's memory in place — the inline-style cache (`inl_src`), `svg.signature` and display-list text all rely on a value never changing where it is; needs a per-attribute generation first. `0d927ce`. |
| F18.2 | Per-node buffers for id/class/style | FIXED | `style`, `class` and `id` values are written where they are when they fit, and given half again as much room plus 16 bytes when they do not (`dom.set_attr`; `Attr.cap`). What kept a value by its address now also keys on `Attr.era`, bumped by every write: the inline-style cache (`Node.inl_aera`) and `svg.signature`; display-list text never points at these three (they are not shown). 5000 alternating writes (`className`, `style.color` with same-length `red`/`tan`, `id`): 37011 → 47 bytes of document memory, 5000 written in place. `tests/check/inplace.html`: values read back, `getAttribute`, `getElementById`, computed colour `tan` written over `red` in the same bytes, widths and heights from class and id, and the layout equals one from nothing. Off in `CAUSTIC_SLOW` (counter-expectation fails there). Gates + motor suite green. `1d3857f`. |
| F18.3 | CSSOM parsed declaration list | PARTIAL | Same change as S22. `f847af7`. |

## F19 — JIT images/cache/parses

| ID | Subtask | Status | Evidence / next step |
|---|---|---|---|
| F19.1 | Retire page images | VERIFIED_DONE | A page's runtime is given back when the page goes (`page.unload` → `jshost.retire`, marked dying; `retire_dying` from the browser's `_service`, where no script runs; navigation from script is already deferred via `nav_wanted`). The runtime's `js_retire` unmaps its 64 GiB heap reservation and side tables (segs, wrapper/transition/intern/name/lazy tables, interpreter blocks and ring, JSON buffer); the host unmaps the image with its eval room and the mapped file, drops that image's eval answers, and the 64-slot table reuses free places (before, `loaded_n % 64` overwrote a slot without unmapping). The page's `js_*` entry points are zeroed at unload (every host entry already ignores 0). A/B (`CAUSTIC_KEEP_RUNTIMES=1`, same binary), `tests/check/navleak.html`, 25 visits alternating with `ids.html`: mappings +340 → +32, address space +3.2 TiB → +3.2 GiB, 0 → 79 runtimes given back; 80 visits: mappings +13/visit → +0.9/visit (before, about 2000 script pages exhaust the 128 TiB user address space and `gc_init` fails). RSS swings 120–650 MB in both modes with no trend, so it is not used as the gate. Gates + motor suite green. `4f4a2fe`. |
| F19.2 | Hash cache groups | VERIFIED_DONE | `cache_trim_in`: groups found by key hash (`_group`, 32768 slots), bytes summed per group, groups merge-sorted by newest time, the oldest marked until under the limit, their files unlinked in one more pass: 2 directory reads instead of 1 + 2 per script dropped (and O(files) lookup instead of O(files × groups)). `tests/cache_trim.sh` (300 scripts, 600 files, limit 300 kB): new 2 passes, old (`CAUSTIC_SLOW=1`) 301, identical files left, under the limit. `browser --trim-cache DIR BYTES`. `2ed65d8`. |
| F19.3 | Remove `parses()` double translation | VERIFIED_DONE | `parses` keeps its verdict by the text's FNV hash and length (4096 slots, in the process), so a script seen before — page reloaded, shared library — is not translated just to see if it parses. Grouping and order unchanged (same verdicts). `tests/check/parsed.html` (3 scripts that parse, 1 that does not): first load 4 trial translations, loaded again 0 (`CAUSTIC_SLOW=1`: 4 and 4); the bad script still left out. Not done: the first load's double translation (would need the compiler to report which grouped script failed). `090e7b0`. |

## Secondary findings

| ID | Subtask | Status | Evidence / next step |
|---|---|---|---|
| S1 | Limit `_age` to dirty subtrees | VERIFIED_DONE | Same as F12.4 `_age` half: incremental restyle no longer ages the whole DOM. `cc4d68e`. |
| S2 | Avoid periodic full restyle / arena reclaim | VERIFIED_DONE | Fixed 512-restyle limit replaced by arena-size cap `st_cap` (2× full + 8 MiB); bench: full restyles 2→1 over 1310 hovers. `cc4d68e`. |
| S3 | Avoid double layout when scrollbar appears | NOT_APPLICABLE | Evidence: `_settle_bar` (`src/page/page.cst`) already predicts from history — `bar_on` persists across layouts and navigations (never reset), so a second layout happens only when the bar really appears or goes. Remaining cost is inherent (the width changes). `1b6e21f`. |
| S4 | Track moved images instead of list scan | VERIFIED_DONE | Same as F5.4. `4f2edeb`. |
| S5 | Reusable hit buffer | VERIFIED_DONE | Same as F5.3. `4f2edeb`. |
| S6 | Background tiles click/viewport clamp; modulo position | VERIFIED_DONE | Same as F15.2. `cc4d68e`. |
| S7 | SVG cache key includes subtree revision | VERIFIED_DONE | SVG texture key includes `svg.signature` (attributes by value pointer/length, text, the 12 style values render reads; `tree_gen` when a `<use>` is inside); `tests/check/svg.html`: fill changed → drawn again (old key: not, stale), unchanged repaint → not. `d8ad98e`. |
| S8 | Schedule relayout after webfont arrives | NOT_APPLICABLE | Evidence: every non-document arrival, fonts included, sets `d.pictures_due` (`src/ui/browser.cst` after `pg.arrived`), and `_show_pictures` lays the page out; `_kept_boxes` refuses kept boxes when `fonts_seen` changed. A relayout after a font is scheduled. `1b6e21f`. |
| S9 | Viewport-based lazy image deferral | VERIFIED_DONE | Visible `<img loading=lazy>` wait in `p.lazy` (`Node.lazy_era`), not fetched by layout either (`_image_box`); `_follow_view` → `pg.lazy_near` asks for those within a window height of what shows; `tests/check/lazy.html`: far one not asked until scrolled near, then shown; eager one asked at once. `1b6e21f`. |
| S10 | URL hash map for image lookup | VERIFIED_DONE | Per-page open-addressed table of images by URL hash (`img_tab`, 1024 places for ≤512 images, `Loaded.h`); `tests/check/images.html` 301 pictures / 300 addresses: one `Loaded` per address, 331 places looked at for a full restyle+layout (a list walk was ~150 compares per lookup). `814e402`. |
| S11 | Node→watch map for `_img_watch` | VERIFIED_DONE | `<img>` keeps its watch (`Node.watch`, guarded by `watch_era == p.era`); 301 load events heard, same as `CAUSTIC_SLOW=1`. `814e402`. |
| S12 | Cache parsed `sizes` | VERIFIED_DONE | `_slot` keeps what `sizes` came to in a 256-slot table keyed by its text's FNV hash, length and window size (`SizesKept`); media conditions only depend on the window. `tests/check/sizes.html` (200 pictures sharing one `sizes`): 5 layouts read it 1000 → 0 times; display list same as slow path. `55ba60b`. |
| S13 | iframe counter / reuse frames list | VERIFIED_DONE | `_has_iframe` answers per `dom.tree_gen` (`ifr_gen`/`ifr_has`); `_win_ready` and `_sync_frames` use it, `_sync_frames` skips its document walk with no frame; 10 layouts: scans 10→0; `tests/check/frame.html` still gets its frame. `d8ad98e`. |
| S14 | Cheaper event dispatch | VERIFIED_DONE | `js_dispatch` returns before making the event when nobody can hear its type: no `addEventListener` for it (`heard`, 64 types, then all) and no `on<type>` name ever interned (`interned_has`; an own on-property needs its interned key). `listeners_run` makes `"on"+type` once per type (`on_name`) instead of once per ancestor. `tests/check/unheard.html`: unheard moves run nothing, an on-property still fires, a listener added later receives moves; 2000 moves: 3 ms unheard vs 12 ms delivered. Motor suite 17/17 + media. Also fixed path lengths passed to `open_address` by 6 earlier checks (n+1, harmless NUL). `46caf87`. |
| S15 | Inline-style parse cache | VERIFIED_DONE | Same as F12.3. `e667616`. |
| S16 | Hash-map `var()` expansion/cache | VERIFIED_DONE | Long (≥24) custom-property chains get a hash index on their second lookup (4-slot cache keyed by chain head and era); `tests/check/vars.html` 600 vars: nearest wins, override, fallback; `build/bench_vars.html` 2000 vars × 3000 elements, full restyle+layout 138–202→76–103 ms (combined with F13.1/S17/F12.3). `e667616`. |
| S17 | Non-quadratic match sort | VERIFIED_DONE | More than 32 matches are merge-sorted (stable, same `_cascades_before`); `nth.html` 41 rules on one element: last-of-equal and more-specific win, `merges` counter. `e667616`. |
| S18 | Do not silently drop visible tiles | VERIFIED_DONE | Same as F15.3. `cc4d68e`. |
| S19 | Grow qSA buffer, remove 16384 cap | VERIFIED_DONE | Same as F9.2. `658d3d8`. |
| S20 | Hoist `dl.count` in `_paint` | VERIFIED_DONE | `ncmd` hoisted out of `_paint` loop. `cc4d68e`. |
| S21 | Remove duplicate `_sheets_now` | VERIFIED_DONE | `6f93b96`; `src/page/page.cst:1472`. |
| S22 | CSSOM parsed declaration list | PARTIAL | Done in `style_write`: when the property is declared once, writing its current value returns without touching the attribute, and another value replaces it where it is (one concat, order kept as Chromium keeps it) instead of cutting it out and appending; duplicates keep the old path. `tests/check/cssom.html`: 7 values read back identical to Chromium headless; 1000 same-value writes → 0 attribute writes, 101 in place. Motor suite 17/17 + media. Not done: a parsed declaration list per element (the attribute text stays the source of truth; each write still reads it). `f847af7`. |
| S23 | Cache `document.all`/`title`/`styleSheets` | VERIFIED_DONE | `__treeGen()` (native, `dom.tree_gen`: nodes in/out, attributes) lets the prelude keep `document.all`'s list, the `<title>` element (its text still read each time) and the `document.styleSheets` object (now the same object while nothing changes, as in Chromium). `tests/check/docall.html`: 11 results identical to Chromium headless; 300 reads of all three: 2 ms cached vs 51 ms when each read follows a change (the old cost). Motor suite 17/17 + media. `b701cae`. |
| S24 | Canvas present without full copy/upload | VERIFIED_DONE | Without changing caustic-media: each canvas keeps the rectangle drawing touched (`_drawn_on` from `_emit`, `_put_data`, `_size`); `_straighten` converts only those rows and hands the rectangle to the picture (`up_*`), and `page_view._image` sends only it with `texture.upload_region` (whole after a resize or in slow mode). `toDataURL` converts all of it into its own buffer. `tests/check/canvasdirty.html` (800×600, ten small drawings): 6,250 pixels converted vs 4,800,000, 8 region uploads, what the window has equals a full conversion; motor canvas suite same as Chromium. Found on the way and fixed: `js_event` wiped `jshost.dirty`, so what the first scripts changed was lost when the load event fired in the same step (a canvas drawn at load never showed) — now kept (check: the canvas shows without another layout). `d45ba81`. |
| S25 | WASM tier-up for hot functions | TODO | `src/motor/rt/wasm_exec.cst`, `wasm.cst`. |
| S26 | Parallel/early compile; reuse stacks | PARTIAL | Stacks: `h_eval` mapped and unmapped a 64 MiB stack for every `eval`/`new Function`; the outermost one's stack is now kept (`_eval_stack`, `_eval_depth`; one inside another still maps its own; fresh each time in `CAUSTIC_SLOW`). 400 `eval` of a small expression, 12 runs each, fresh and reused profiles alternated: kept 23–30 ms in all 12; a fresh stack (the old way) 70–81 ms in 9 of 12 and ~30 ms in 3 (the cost is the kernel faulting the touched part of a new mapping, which varies with where it lands). Errors thrown and syntax errors inside eval leave it reusable (still fast after 300). `tests/check/evalstack.html`: 300 errors caught, nested eval 13, sum 165050, as Node. Parallel compile already existed (`_pieces_ahead`, `_promote_ahead`, at low priority on part of the CPUs). Not done: compiling a page's scripts before their turn, which needs scripts to be known as they arrive (F6.3). Gates + motor suite green. `S26-es`. |
| S27 | Per-call decoder state/pool | BLOCKED_EXTERNAL | The lock is required today: `caustic-compact/formats/inflate.cst` keeps 8 module-level mutable globals and `formats/zstd.cst` 23, shared by every caller, so two workers decoding at once would corrupt each other. Needed in caustic-compact (not edited here): a state struct per call, e.g. `stream.decode_with(st as *DecodeState, enc, src, n, out, limit)` with inflate/zstd tables inside `DecodeState`; then `caustic-net/client/decode.decode_body` takes it and `src/loader/net.cst` drops `fetch._decode_lock` around `decode_body` (lines ~530, 628, 754) using a state per worker. |
| S28 | Hash-based cache trim | VERIFIED_DONE | Same change as F19.2. `2ed65d8`. |
| S29 | Hash map for `_made_slot` | VERIFIED_DONE | `_made_slot` looks at most `MADE_NEAR` = 32 places from the key's hash instead of all 256 (worst case 8× fewer; with few textures the old scan from 0 was already short). `d8ad98e`. |
| S30 | Larger/2-way `_laid` cache | VERIFIED_DONE | `_laid` is two-way: a pair of places per key, the least recently used given up (`used`, `_laid_clock`). List/pixel parity via all checks. `d8ad98e`. |

## Found while implementing (not in the original audit)

| ID | Finding | Status | Evidence |
|---|---|---|---|
| N1 | `_sheets_now` never cleared `sheets_touched` (the full pass also finds scripts), so every geometry/computed-style read after any sheet or script touch walked the whole document | VERIFIED_DONE | `sheets_touched = 2` = sheets seen; `sheets_scans` counter 0 in measure check; `build/bench_rect2.html` 500 rects / 20000 divs 8757 ms→<1 ms. `a0ef555`. |
| N2 | `getBoundingClientRect` of an inline element returns 0 (no box of its own) | OPEN (correctness, not performance) | `build/bench_rect.html` `w=0`, before and after. |
| N5 | Every attribute write moved `dom.tree_gen`, and the paint-only path (F1.1) requires the boxes' `laid_tree` to equal it: a script writing `element.style.*`, `className` or `id` always laid the whole page out, even for a colour | FIXED | `dom.box_gen` moves with every change except writing or removing `style`, `class` or `id` (layout reads none of them directly; what they change reaches the boxes through styles, which set `engine.reflow` when it is something layout reads, and `_kept_boxes` still rebuilds the boxes and compares them before keeping a layout). `laid_tree` is that count (`tree_gen` in slow mode). 3000-row page, 32 `body.style.color` writes by timer (`CAUSTIC_JS_TIMES`): 32 → 1 layouts (the first), styling 1273 → 725 ms. `tests/check/styleonly.html`: colour by style and by class lay nothing out and paint what a layout from nothing paints; a class, an id and a style that change a size are laid out with the new size. Gates + motor suite green; slow-mode failures unchanged. `0478438`. |
| N4 | `js_event` cleared what the first scripts changed when the load event followed them in the same step: a page changed by its first scripts was not laid out again | FIXED | `js_event` keeps the earlier change (`src/page/page.cst`); check in `_canvas_dirty_checks`. `d45ba81`. |
| N3 | Inline `onload`/`onerror` attributes on `<img>` never fire (listeners do); a missing file gets no `error` | OPEN (correctness, not performance) | first `tests/check/images.html` drafts: 0 events in both modes. |

## Summary at plan creation

- Main findings: **19**. Subtasks: **63**.
- Secondary findings: **30**.
- Architectural options: **7** (A1–A7); hypotheses: **8** (H1–H8).
- VERIFIED_DONE: **3** subtasks (F10.1, F11.1, S21) plus the counter/fixture
  infrastructure.
- In progress: none.
- Blocked: none at planning time. Build verification depends on the recorded local
  dependency snapshot; see `PERFORMANCE_TEST_PLAN.md`.
