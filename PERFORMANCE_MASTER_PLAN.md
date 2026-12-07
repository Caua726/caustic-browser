# PERFORMANCE MASTER PLAN — caustic-browser

**Purpose.** Implementation-ready specification for every remaining finding of the original
audit, for a coding agent with no conversation history.

**Original audit recovered from.** Session transcript
`/home/caua/.claude/projects/-home-caua-Documentos-Projetos-Pessoais-caustic-browser/567178b7-be61-4fe4-96bd-b46539f2c1c9.jsonl`,
assistant message at line 1615: `# Performance audit — caustic-browser at aa99bec`
(54,956 characters). It was read in full for this plan. It is **not stored in the
repository**; all findings, line references and reasoning below come from that text plus
the current-source checks listed in §2. No benchmark was run for this plan.

**Branch and worktree.** `agent/night-browser` in
`/home/caua/Documentos/Projetos-Pessoais/caustic-browser--agent-night`. Base commit
`aa99bec51b39e0429c7899a9fe8f39237b0eb664` (`main`, untouched). Existing commits to
preserve: `6f93b96`, `4810ca4`, `74211c7`. Never merge, rebase, push or modify `main`.

**Scope rule for this document.** It describes work; it does not authorize touching
sibling repositories, `main`, or the pinned dependency. Any implementation must stay on
this branch/worktree unless the user later authorizes otherwise.

---

## 1. Coverage and reading key

The audit contains:

- **19 numbered findings**, F1–F19.
- **30 secondary findings** in its compact table (numbered S1–S30 here, in the table's
  original order).
- **7 architectural observations** (A1–A7).
- **8 hypotheses** requiring measurement (H1–H8).
- A verification plan (audit §8) and a suggested order (audit §9).

Each subtask below gets an ID (`F1.1`, `S4`, …), a status basis, and acceptance
criteria. Status vocabulary:

| Mark | Meaning |
|---|---|
| **VERIFIED_PRESENT** | The current source was read and the described code still exists. |
| **UNCHANGED_SINCE_AUDIT** | The file is byte-identical to `aa99bec` (`git diff --stat` shows no change), and the audit marked the finding *confirmed*. |
| **PARTIAL** | Part of the problem is fixed and verified; the remaining subissues are listed. |
| **UNVERIFIED** | Not inspected in the current tree; the claim rests only on the audit. |
| **HYPOTHESIS** | The audit itself marked it as needing measurement. |

`git diff --stat aa99bec..HEAD` changes only: `src/page/page.cst` (one deleted line),
`src/ui/browser.cst`, `src/ui/page_view.cst`, `tests/check/field.html`,
`tests/check/computed.html`, plus the three NIGHT documents. Therefore **every finding
located only in other files remains present exactly as audited**, provided the audit
marked it *confirmed*. Findings in the three changed source files were re-read at the
sites listed in §2.

---

## 2. What was actually checked in the current tree

Line numbers are current for `agent/night-browser` at `74211c7`.

| Area | Verified site |
|---|---|
| Full pipeline | `page.refresh` `src/page/page.cst:2441`; `relayout` `:2086`; `layout.run` `src/layout/layout.cst:275`; `paint.paint` `src/paint/paint.cst:1477` |
| State invalidation | `_flag_chain` `src/page/page.cst:2384`; `set_focus` `:2415`; gate in `_style_again` `:2234` |
| `:has` / containers | `saw_has` `src/css/sheet.cst:93,414`; `Engine.containers` `src/css/style.cst:95,128,163`; 3-round loop `src/page/page.cst:2110` |
| Display list | `Cmd` `src/paint/display_list.cst:85`; `_hash` `:340`; `snap` `:379`; `changes` `:615`; `paint.paint` clears and walks everything `src/paint/paint.cst:1490-1493` |
| Hit testing | `_hit_add` `src/paint/paint.cst:178` (arena alloc); `hit` scans backwards `:229` |
| Animation frame | `_motion_due` unconditionally snapshots `src/ui/browser.cst:1146`; `pg.tick` rebuilds list `src/page/page.cst:2259`; `_retire_paint` `:2168` |
| Geometry reads | `_js_rect` `src/page/page.cst:1338` (style + relayout + `p.dirty=1`); `_js_computed` `:1468`; `_js_layout` `:1436`; `layout.box_of` `src/layout/layout.cst:294` |
| DOM lookup | `h_by_id` `src/motor/host.cst:132` DFS; `h_query` `:89`; `n_query_all` allocates 16384 pointers `src/motor/rt/dom.cst:990` |
| Field | `_follow_editor` `src/ui/browser.cst:1520` now reads only on `_ed_changed`, still sets `_ed_pg.dirty=1` |
| Hint | `_same_hint`/`set_hint` `src/ui/page_view.cst:658-698`; `_draw_hint` still calls `txt.lay_plain` per paint `:1702-1718`; counters `:700-701` |
| Per-element style | `_fresh` `src/css/style.cst:1383`; `_walk` computes both pseudos `:1460`; inline reparse `:1424`; `_age` full walk `:1516`; `_element_trans` loops all properties `src/page/anim.cst:271` |
| Text | `measure.text_width` caches width only `src/layout/measure.cst:97`; `_laid_run` hashes all bytes `src/ui/page_view.cst:1315`; `_break_word` measures prefixes `src/layout/flow.cst:1358`; `_set_text` copies and over-allocates `n*8+1` `src/layout/build.cst:43` |
| GC | `alloc` triggers synchronous collect `src/motor/rt/gc.cst:179`; `gc_sweep_seg` zeroes cells `:108`; `gc_stack_range` byte scan `:287`; `gc_collect` `:431` |
| Regex | `rx_run` `src/motor/rt/regex.cst:928`; only stack/size limits (`RXS_MAX` `:911`, native stack `:1496`); no step counter |
| DOM memory | document arena never frees `src/dom/dom.cst:163`; `set_attr` always allocates a new copy `:347` |
| JIT/page cache | `_page_load` 64-slot ring without close `src/motor/host.cst:967`; `_for_each_cached` linear group scan `:1024`; `_cache_trim` `:1073`; `parses` translates `:1844` |
| Fonts/pseudos | `_walk` computes `::before`, `::after`, `::placeholder` for every displayed element |
| Duplicate sheets pass | `_js_computed` now calls `_sheets_now` once `src/page/page.cst:1472` |

Places marked **UNVERIFIED** are those the audit cites in files not re-read here; the
byte-identical argument above still applies, but the planner did not re-open them.

---

## 3. Dependency and environment constraints (apply to all work)

- `Causticfile` is pinned to `caustic-media` tag `v0.0.7`, which **lacks**
  `text/sfnt/woff.cst`; HEAD cannot build from the pinned dependency alone.
- The last verified build used the recorded snapshot in `NIGHT_PROGRESS.md`
  (media `c893bd7` + 5-file delta, net `e85686e`, av `1130f7e`, compact `a7ad941`,
  image `3cb6451`, crypto `6915030`, unicode `f6349a0`). Preserve those exact values in
  every environment report. Do not modify sibling repositories.
- Heavy work: one build/test/benchmark at a time; `-j 4`; memory cap 2.5 GiB
  (`memory.high` 2 GiB); unlimited swap/pids; 1 CPU. Capture the real exit status
  (`set -o pipefail`) for every build, test and benchmark; never infer PASS from a
  wrapper's zero.
- UI tests: `env -u WAYLAND_DISPLAY xvfb-run -a …`.

---

## 4. Findings and subtasks

### F1 — Every local change rebuilds all styles/boxes and the whole display list

**Status:** VERIFIED_PRESENT (pipeline sites) · Priority **P0** · Risk high · Gain very high.

**Problem.** Any DOM/style change runs full style, full layout and full paint. There is
incremental style (`style_touched`) but no paint-only path and no incremental layout.

**Root cause and sites.** `page.refresh` (`src/page/page.cst:2441`) → `_style_again` +
`relayout` (`:2086`); `relayout` retires box/paint arenas (`_retire_boxes` `:2163`,
`_retire_paint` `:2168`), runs `layout.run` (`src/layout/layout.cst:275`) over the whole
DOM (`build.build` `src/layout/build.cst:1075`, `flow.root_layout`, `place_again`) and ends
with `paint.paint` (`src/page/page.cst:2131`). `paint.paint` clears the list and walks every
box (`src/paint/paint.cst:1477-1494`). Trigger: `host._touch` (`src/motor/host.cst:191`)
sets `jshost.dirty`; `page.js_step` (`src/page/page.cst:1934`) and
`browser._follow_view` (`src/ui/browser.cst:1050`) call `_restyle`/`_restyle_frames`
(`:1070`, `:1085`).

**Evidence.** Audit *confirmed*; `relayout` re-read and still unconditional; no paint-only
branch exists. Cost arithmetic (from struct sizes) is in the audit: ~3.5 KB per `Style`,
~608 B per `Box`, ~280 B per command.

#### F1.1 — Separate “style changed” from “geometry changed” (paint-only fast path)
- **Implementation.** During `_apply`/`_compute` (`src/css/style.cst:808`, `:1407`) record
  a per-document bit `geometry_dirty` when a layout-affecting property changes: display,
  position, float, width/height/min/max, margins, padding, border widths/styles,
  font-size/family/weight/style, line-height, white-space, letter/word-spacing, flex/grid/
  table properties, vertical-align, overflow, `content`, and `box-sizing`. `transform`,
  `opacity`, `color`, `background-*`, `box-shadow`, `border-radius`, `outline`, `cursor`
  do **not** count. In `refresh`, if `geometry_dirty == 0`, call `pg.repaint` (`:2712`)
  instead of `relayout`.
- **Invariants.** A property must be classified conservatively: unknown ⇒ geometry.
  `display:none` toggles, `content`, and any change that adds/removes a box ⇒ geometry.
  Text edits always count as geometry until F14 proves otherwise.
- **Failure modes.** Wrong classification shows stale geometry; mitigate with a debug
  counter and a shadow full-layout mode (`CAUSTIC_FORCE_LAYOUT=1`) used by tests.
- **Milestone.** Switch one property class (`color`/`background-color`) behind a flag;
  compare `layout.run`/`paint.paint` counters and screenshot parity.
- **Tests.** Fixture toggling `.a { color: red }` vs `.a { width: 10px }`; assert
  `layout_runs` stays 1 for color and increments for width. Add counters
  `style_full`, `style_inc`, `layout_runs`, `paint_runs`.
- **Impact.** Removes full layout from hover/class/color changes. **Acceptance:** on a
  10k-element page, toggling a color class 60× produces no additional `layout.run`.

#### F1.2 — Incremental layout by dirty subtree
- **Implementation.** Adopt dirty bits on boxes/elements (`needs_layout`, `needs_reflow`,
  `descendants_dirty`). Rebuild only affected subtrees in `build.build`; re-run line
  breaking/positioning only for affected formatting contexts; reuse unaffected
  `flow`/`flex`/`grid`/`table` results. Start block-only with a full-layout fallback when
  floats, absolute/fixed, flex, grid, tables, or container queries are involved.
- **Invariants.** Margin collapsing depends on previous siblings and parent; floats can
  affect following blocks; absolute/fixed positioning depends on containing blocks;
  percentage sizes depend on ancestors; intrinsic sizing can depend on descendants.
  The dirty set must include the nearest formatting-context root and all following
  siblings whose position depends on changed margins/floats.
- **Milestones.** (a) dirty-set computation + counter, full layout still executed;
  (b) block-only subtree rebuild with fallback; (c) flex/grid/table opt-in.
- **Tests.** Differential fixtures: random DOM/style mutations, compare box tree against a
  forced full layout (geometry equality within 0.01 px). Include margin collapse, float
  clear, absolute, inline wrapping, nested flex/grid.
- **Impact.** Largest architectural win. **Acceptance:** block-only fixtures match full
  layout exactly and `layout.visited_boxes` drops below 20% for a leaf text change.

#### F1.3 — Reuse boxes and style slots across restyles
- **Implementation.** Replace arena-retire-per-layout with a free list keyed by box kind
  and style slot reuse keyed by node; keep generation tags for stale pointers.
- **Invariants.** The visible display list and frames may point into old boxes/styles;
  generation checks must prevent use-after-retire. `list_made` (`:2175`) is the existing
  lifetime boundary.
- **Tests.** Navigate/restyle loops with leak checks (`/proc/PID/statm`) and stale-pointer
  assertions under a debug build.
- **Impact.** Cuts mmap/page-fault churn. **Acceptance:** steady-state restyle performs no
  new arena `mmap` and RSS is flat over 1000 restyles.

---

### F2 — Hover/focus/active/target force a full-document restyle

**Status:** VERIFIED_PRESENT · Priority **P0** · Risk low–medium · Gain very high.

**Problem.** `_flag_chain` sets `doc.style_full = 1` whenever `state_matters` says a state
selector could match; `set_focus` does the same. `_style_again`'s incremental path is
disabled by `style_full`.

**Sites.** `src/page/page.cst:2384-2397`, `:2415-2437`, `:2234`.

#### F2.1 — `style.invalidate_state(node)` using the existing `sd` machinery
- **Implementation.** For each changed element, set `n.sd |= 1`, set ancestors
  `sd |= 2`, and let `_walk_touched` propagate “later siblings” (`src/css/style.cst:1540`).
  Replace the `style_full = 1` assignments in `_flag_chain`/`set_focus` with this call.
- **Invariants.** Selectors that look up the tree (`:has`), sibling combinators, and shadow
  slots can see the change; gate on `saw_has`/`containers` (F3) and on shadow trees.
  `:focus-within` propagation must reach all ancestors, as `set_focus` already does.
- **Tests.** Count `style_document` calls while hovering each link: expect 1 initial only.
  Fixtures: `a:hover`, `.x:hover .y`, `li:first-child:hover + li`, `:focus-within`,
  shadow/slotted content, `:has(:hover)` (must take the safe path).
- **Impact.** Removes a full restyle + layout + paint per link crossed. **Acceptance:** a
  page with 100 links hovered over produces `style_document` once; per-element counts equal
  only the affected subtrees.

#### F2.2 — Fallback gating
- **Implementation.** Keep `style_full` only when the page has `:has`, slotted/part rules,
  or state rules that cannot be represented by the `sd` walk. Record the reason in a
  counter so tests can prove which path ran.
- **Tests.** A page with `:has(:hover)` must still restyle fully and remain correct; a
  no-`:has` page must not.

---

### F3 — `:has` is process-global; container queries disable incremental style and repeat rounds

**Status:** VERIFIED_PRESENT · Priority **P0/P1** · Risk low (gating) / high (proper).

**Sites.** `saw_has` module global `src/css/sheet.cst:93`, set at `:414`, never reset;
`_style_again` gate `src/page/page.cst:2234`; `Engine.containers` `src/css/style.cst:95`,
set at `:163`; container loop `src/page/page.cst:2110-2121` (up to 3 extra full rounds).

#### F3.1 — Move `saw_has` per document/page
- **Implementation.** Add `saw_has` to `style.Engine` or `Page`, set by `sheet.parse` when a
  `:has` selector is parsed for that document, reset on navigation. Remove the global.
- **Invariant.** A page without `:has` must never inherit another page's flag.
- **Tests.** Load `:has` page, then a plain page in the same process; assert
  `style_document` runs once on the second page (initial only) and incremental style is
  used for a class change.
- **Impact.** Restores incremental style for every page after a `:has` page.

#### F3.2 — Targeted `:has` invalidation
- **Implementation.** Invalidate only ancestors of changed nodes plus their subtrees, or
  memoize `:has` results per `(node, selector, style_gen)`; add a bottom-up pass for `:has`
  candidates. Minimum viable: cache negative results per restyle generation.
- **Invariants.** `:has` may look down from an unrelated ancestor; a conservative ancestor
  walk is required. Memoization must die on tree mutations (`tree_gen`).
- **Tests.** Declarative corpus: `div:has(> .a)`, `div:has(.b)`, nested universal `:has`,
  mutations adding/removing descendants; compare full vs incremental computed styles.
- **Acceptance.** Same computed styles as full restyle on the corpus; `:has` page no longer
  forces full restyles for state changes when F2.2 allows the safe path.

#### F3.3 — Container-query caching and one stable round
- **Implementation.** Cache each query's boolean per container per layout generation; only
  restyle/relayout containers whose size changed; stop after one stable round. Keep the
  3-round loop only as a cyclic-sizing fallback under a flag.
- **Invariants.** A container's size can depend on its contents; a query changing styles can
  change the size. Detect oscillation and fall back deterministically.
- **Tests.** Count `layout.run` per DOM change on a container-query page: expect 1 in the
  stable case. Fixture with a query that changes padding (feedback) must converge and match
  the full path.
- **Impact.** Removes 2–4× full style+layout per change.

---

### F4 — Display list and hit list are whole-document with no spatial index

**Status:** VERIFIED_PRESENT · Priority **P1** · Risk high · Gain high.

**Sites.** `paint.paint` emits for all boxes (`src/paint/paint.cst:1477`);
`page_view._paint` iterates every command and culls only at draw (`src/ui/page_view.cst:1793`);
`hit` scans the full array backwards (`src/paint/paint.cst:229`); `_hit_add` per box/text
(`:178`, `:1091`); `_fixed_after_shift` (`src/ui/page_view.cst:315`) and `_images_moved`
(`src/ui/browser.cst:1103`) scan the list.

#### F4.1 — Tile the display list
- **Implementation.** Fixed 512×512 tiles; per tile store `(start,end)` ranges into the
  command array (or a command-index array) plus enclosing clip/transform ranges. Partial
  repaint intersects only tiles touched by the damage rect. Preserve paint order and
  `CLIP`/`UNCLIP`/`MOVED` nesting by storing the enclosing range rather than reordering.
- **Invariants.** Commands crossing tile boundaries must appear in every intersecting tile;
  clips/transforms apply in order; fixed-position commands are in a separate always-visible
  set; scrolling translates tiles or invalidates them consistently with pixel-shift.
- **Milestones.** (a) build tile index in parallel with the flat list, unused;
  (b) use it for `_fixed_after_shift`/`_images_moved`; (c) use it for partial repaint;
  (d) use it for hit testing (F4.2).
- **Tests.** Assert every tile query returns the same candidate set as a brute-force scan
  for randomized boxes/clips. Pixel parity for a caret blink and hint repaint.
- **Acceptance:** partial repaint on a 50k-command page iterates <5% of commands.

#### F4.2 — Spatial hit index
- **Implementation.** One tile query plus fixed/transformed items; for transformed elements,
  keep their inverse-matrix bounds in the tile they cover. Search candidates in paint order.
- **Invariants.** Hit order equals reverse paint order; `pointer-events:none`, visibility,
  rounded corners, and scroll offsets keep their current semantics (`hit`, `_in_corners`).
- **Tests.** Differential test against the linear `hit` on randomized points for a page with
  overlapping boxes, transforms, fixed elements, clips, rounded corners.
- **Acceptance:** pointer move does not scan commands outside the point's tiles; identical
  hit results.

#### F4.3 — Viewport-cull list construction
- **Implementation.** Build commands for viewport + margin, cache offscreen tiles across
  scrolls. Requires F4.1 and interacts with F5.
- **Invariants.** Layout remains whole-document; only command emission is culled. Offscreen
  tiles must be regenerated when styles/DOM change.
- **Tests.** Scroll a long page; assert command count per frame is bounded and content is
  identical to the uncalled build at the same scroll offset.
- **Acceptance:** list memory and per-frame construction scale with viewport, not document.

---

### F5 — Animation frame does unnecessary whole-document work

**Status:** VERIFIED_PRESENT · Priority **P1** · Risk medium · Gain high.

**Sites.** `_motion_due` unconditional `dl.snap` (`src/ui/browser.cst:1146`); `pg.tick`
retires arenas, resets hits, repaints (`src/page/page.cst:2259-2279`);
`dl.snap` copies every `Cmd` and hashes all text (`src/paint/display_list.cst:379-424`);
`_retire_paint` re-mmaps (`src/page/page.cst:2168-2172`); hits allocated from that arena
(`src/paint/paint.cst:184-190`); `_images_moved` scans twice (`src/ui/browser.cst:1103`).

#### F5.1 — Conditional snapshot
- **Implementation.** Run `anim.tick` first (it writes), compute `anim.area`; only snapshot
  when the area is full or when the fallback path will need the old list. When the area is
  local, skip `dl.snap` entirely and use `set_list_part`.
- **Invariants.** The snapshot is the only old-list copy used by `set_list_changed`;
  skipping it is valid only when the partial path is taken. If the list was rebuilt, the
  snapshot must be taken **before** overwriting.
- **Tests.** Counter `snap_bytes`/`snap_calls`; a transform animation on a long page must
  take the partial path with zero snapshots; a structural animation must still snapshot.
- **Acceptance:** no `dl.snap` on local-area frames; identical pixels.

#### F5.2 — Patch `MOVED`/`RECT` in place
- **Implementation.** For transform/opacity/color/radius animations, update the existing
  command fields (matrix, color, alpha) at stable indices; re-emit only on structural
  change. Keep a map from animated element/box to command index.
- **Invariants.** Stacking contexts, clips, and `MOVED` grouping must not be reordered;
  the snapshot design stores copies, so in-place patching must also record the new hash.
- **Tests.** Pixel parity against full rebuild for transform/opacity/color animations;
  randomized keyframes.
- **Acceptance:** animation frame emits O(animated elements) commands, not O(document).

#### F5.3 — Reusable hit/transient buffers
- **Implementation.** Page-owned, capacity-grown buffers for hits, matrices, gradients,
  stack items; reset counts instead of unmapping. Only changed entries need updates.
- **Invariants.** Buffers must not be shared across pages/frames while a paint is in
  flight; generation ownership stays with the page.
- **Tests.** `page-faults/frame` and RSS over a 60 s animation; hit results unchanged.
- **Acceptance:** steady-state frames allocate no new pages from the paint arena.

#### F5.4 — Track moved images
- **Implementation.** Maintain a small list of images with `moved=1` when their frame
  advances; clear it per frame; `_images_moved` iterates that list instead of the full list.
- **Tests.** GIF animation near the fold; counter `list_scans` == 1 per frame.
- **Acceptance:** no full-list scans per frame.

---

### F6 — Load path: no streaming/preload, no HTTP cache, scripts wait for the slowest

**Status:** UNCHANGED_SINCE_AUDIT (audit *confirmed*; loader files unchanged) · Priority
**P1** (load) · Risk high · Gain very high.

**Sites.** Whole document buffered before parse: `src/loader/fetcher.cst:575` sets `sink`
only for Fetch API, `:648` `net.get` fills a `Resource`, then `_doc_arrived`
(`src/page/page.cst:1105`) runs `tree.parse` and `_ask_sheets`/`_ask_scripts`;
`tree.parse` one-shot (`src/html/tree.cst:2176`); images discovered after first style
(`_load_images` `:604`); scripts run only when `scripts_out == 0` (`_all_in` `:1293`,
`_scripts_go` `:1299`); no browser-level HTTP cache; history stores URLs only
(`src/ui/browser.cst:443`, `:583`).

#### F6.1 — Preload scanner
- **Implementation.** Scan raw HTML chunks for `<link rel=stylesheet>`, `<script src>`,
  `<img src/srcset>`, `<source>`, `poster`, `<video src>`; enqueue fetches immediately.
  Do not change the tree builder.
- **Invariants.** False positives are allowed (wasted fetches) but must not poison the
  cache or execute anything; honor `<base>` once seen; skip content inside comments/scripts
  conservatively.
- **Tests.** Timeline fixture with delayed subresources: assert first subresource request
  occurs before parse completion; compare request order and bytes with a baseline.
- **Acceptance:** subresource requests start while the document body is still arriving.

#### F6.2 — Incremental/chunked parse
- **Implementation.** Make `tokenizer` resumable across chunks (it already holds state;
  `tok_init` currently preprocesses the whole input) and let `tree.parse` append. Keep the
  one-shot path for `document.write` correctness.
- **Invariants.** Tokenizer state (text/comment/raw text) must survive chunk boundaries;
  encoding BOM and entities split across chunks must work.
- **Tests.** Tokenizer corpus split at every byte boundary must produce the same tokens;
  tree parity for split documents.
- **Acceptance:** DOM identical for 1-byte chunking; parse starts at first chunk.

#### F6.3 — Run scripts in arrival order
- **Implementation.** Execute non-module, non-`document.write` scripts as they arrive,
  respecting parser order and `defer`/`async`; retain the “all in” fallback for modules and
  `document.write`.
- **Invariants.** Execution order, `DOMContentLoaded`/`load` timing, and `async` semantics.
- **Tests.** Scripts with artificial delays: assert start times overlap downloads; event
  ordering fixture.
- **Acceptance:** total load time no longer equals the sum of script latencies.

#### F6.4 — HTTP cache and back/forward
- **Implementation.** Memory + disk cache honoring `Cache-Control`, `ETag`/`Last-Modified`
  revalidation, `Vary`; back/forward restores from cache. First verify whether
  `caustic-net` already caches; if so, expose/revalidate rather than duplicate.
- **Invariants.** No cache for non-GET, unverifiable HTTPS, or `no-store`; Vary correctness;
  cookie/auth isolation.
- **Tests.** Repeat-load byte counts and conditional requests; navigation back/forward must
  not refetch a fresh resource.
- **Acceptance:** zero body bytes on a fresh repeat load.

#### F6.5 — Preconnect
- **Implementation.** Preconnect to origins discovered in HTML/CSS (links, scripts, images,
  fonts).
- **Tests.** Connection/TLS counts per page via `CAUSTIC_JS_TRACE=1`/packet capture.
- **Acceptance:** one TLS handshake per origin.

---

### F7 — Image decoding at full resolution on the UI thread

**Status:** UNCHANGED_SINCE_AUDIT · Priority **P1** · Risk medium · Gain high.

**Sites.** `_image_arrived` calls `image.decode` (`src/page/page.cst:2008` →
`src/loader/image.cst:82`) in the fetcher completion callback on the UI thread
(`browser._fetched` `:1014`, `_answer` `:922`); `decode` allocates `w*h*4` and converts
every pixel; `data:` decodes synchronously in `_fetch_image` (`:529`) called from layout via
`build._image_at` (`src/layout/build.cst:701`); pixels kept for page lifetime
(`Loaded.img.pixels`, freed in `unload` `:215`).

#### F7.1 — Decode on the fetcher worker
- **Implementation.** Move `image.decode` to the worker; hand back a completed `dl.Image`.
  The byte buffer and image struct are self-contained.
- **Invariants.** Ownership of the decoded pixels; failure paths; no toolkit object touched
  off the UI thread.
- **Tests.** Decode-heavy fixture: main-thread stall counter (`image_decode_main_ms`) == 0;
  identical pixels.
- **Acceptance:** no decode in the UI thread profile.

#### F7.2 — Downscale to layout size
- **Implementation.** Use `srcset`/`sizes`/`width`/`height`; decode to a bounded multiple
  of the target or a cap, refine after first layout. Keep intrinsic size separately.
- **Invariants.** `naturalWidth/Height` semantics unchanged; aspect ratio preserved; quality
  acceptable for CSS scaling.
- **Tests.** 12 MP image displayed at 50×50: RSS and decode time drop; `naturalWidth`
  unchanged; pixel comparison with downscaled reference.
- **Acceptance:** decoded bytes ≤ 4× displayed pixels when target known.

#### F7.3 — Free pixels after texture upload
- **Implementation.** Release `pixels` for static images after upload; re-decode on demand;
  retain for animated images, canvas, masks.
- **Invariants.** Any later consumer must use the texture, not pixels; cache eviction and
  re-decode must not leak.
- **Tests.** Image-heavy page RSS over navigation; scroll offscreen/onscreen; pixel parity.
- **Acceptance:** static-image RGBA does not accumulate with page lifetime.

#### F7.4 — Remove `data:` decode from layout
- **Implementation.** Fetch/decode asynchronously; relayout when ready.
- **Invariants.** Layout must have a placeholder with correct intrinsic size early; no
  synchronous stall.
- **Tests.** Large inline image: layout time bounded; final pixels identical.
- **Acceptance:** `build._image_at` never calls `decode`.

---

### F8 — JS geometry reads do full layout and full paint, twice per batch

**Status:** VERIFIED_PRESENT · Priority **P1** · Risk low–medium · Gain high.

**Sites.** `_js_rect` (`src/page/page.cst:1338-1358`) does `_style_again` + `relayout(...,
&p.js_list)` then sets `p.dirty=1`; `relayout` always ends with `paint.paint` (`:2131`);
`_follow_view` (`src/ui/browser.cst:1050-1065`) then restyles/relayouts the visible list;
`_js_computed` (`:1468`) similarly triggers style and later layout via `_js_layout`
(`:1436`).

#### F8.1 — Paint flag on `relayout`
- **Implementation.** Add `want_paint` (or a separate `measure_layout`); measurement passes
  0 and skips `paint.paint`, hit reset, `_sync_frames` only if needed.
- **Invariants.** Layout never needs the display list or hits. `p.laid_gen = p.style_gen`
  after measurement to prevent a second layout.
- **Tests.** `layout_runs`/`paint_runs` during a `className + getBoundingClientRect` loop:
  expect layout once per dirty batch and zero measurement paints.
- **Acceptance:** half of today's layout/paint counts.

#### F8.2 — Reuse measurement layout for the visible list
- **Implementation.** Paint into `d.list` from the measurement result or reuse `p.js_list`
  (same coordinates/viewport) instead of laying out again.
- **Invariants.** The toolkit must not be drawing while the list is replaced; dispatch
  happens outside drawing. Arena lifetime must match the list.
- **Tests.** Pixel parity; list identity/ownership assertions.
- **Acceptance:** one `layout.run` per write+read batch.

#### F8.3 — O(1) geometry via node→box
- **Implementation.** Build a node→box map during `build.build`, rebuilt per layout.
- **Tests.** 10k `getBoundingClientRect` calls on 20k nodes; counter `box_of_visits`.
- **Acceptance:** geometry query O(1), no tree scan.

---

### F9 — `getElementById`/`querySelector(All)` are O(document); qSA allocates 128 KB

**Status:** UNCHANGED_SINCE_AUDIT · Priority **P1** · Risk medium · Gain high.

**Sites.** `h_by_id` full DFS (`src/motor/host.cst:132`); `h_query`/`h_query_all` DFS
(`:89`, `:144`); `n_query_all` always allocates `16384*8 = 128 KB` (`src/motor/rt/dom.cst:990`),
above `MAX_SMALL` so it becomes a 1 MB large segment (`gc.cst:11,167`); `layout.box_of`
recursive (`src/layout/layout.cst:294`); `_sync_frames` uses `box_of` per iframe per layout
(`src/page/page.cst:2658`).

#### F9.1 — Lazy id/class/tag indexes
- **Implementation.** `Document` holds `id→node` hash and optional `class→nodes`/`tag→nodes`
  indexes, built lazily, invalidated by `tree_gen` (already bumped in `dom.set_attr`).
- **Invariants.** Duplicate ids return the first in document order; mutations on any node
  invalidate (cheap generation check); shadow trees have their own scope.
- **Tests.** 10k `getElementById` calls; randomized DOM mutations vs brute-force results.
- **Acceptance:** lookup O(1) average, index rebuild only after mutation.

#### F9.2 — Growable `querySelectorAll` buffer
- **Implementation.** Start at 64 entries (stack/arena), grow to result count; or count
  first and fill caller arena. Never allocate 128 KB for one result; never truncate.
- **Invariants.** Results still a static NodeList snapshot; order unchanged; GC visibility
  of the buffer.
- **Tests.** qSA returning 0/1/100/20000 nodes: allocation bytes counter; full result count
  (remove the 16384 truncation).
- **Acceptance:** allocation proportional to results; no silent cap.

#### F9.3 — Node→box map
- Shared with F8.3; one implementation.

---

### F10 — Typing on a JS page triggers full relayout; field hashed per loop

**Status:** PARTIAL · Priority **P1** · Risk low · Gain high (interactive).

**Sites.** `_follow_editor` (`src/ui/browser.cst:1520`). **Fixed:** per-loop FNV hash
replaced by `_ed_changed`, set by the toolkit `signal.CHANGED` callback `_field_changed`
(`:1414`), with regression `tests/check/field.html` and `_field_checks` (`:2675`).
**Remaining:** every real edit still sets `_ed_pg.dirty = 1` (`:1531`), which runs the full
pipeline through F1; and the page is marked dirty even when no listener changed the DOM.

#### F10.1 — Change counter instead of hashing — **VERIFIED_DONE**
- Evidence: commit `6f93b96`; `_ed_reads` counter (`editor_reads()` `:1519`);
  `_field_checks` asserts idle loops do not read and one edit produces one read/event.

#### F10.2 — Dirty only when the value/DOM actually changed
- **Implementation.** After `forms.set_value`, mark `_ed_pg.dirty` only if the value changed
  (set_value can report it) or the `input` handler left `jshost.dirty == 1` /
  `pg.js_changed()`. Otherwise repaint just the field overlay.
- **Invariants.** `input` must still fire on every user edit even when the value string is
  unchanged in the DOM (e.g. maxlength); DOM events and `beforeinput` semantics preserved.
- **Tests.** Type into a field with no listener: `layout_runs` stays flat; with a listener
  that writes the DOM, one relayout per change.
- **Acceptance:** keystrokes on a listener-free field cause no page relayout.

#### F10.3 — Paint-only path for the field
- Depends on F1.1/F2. Use the field overlay's own invalidation; do not restyle the page.
- **Acceptance:** typing changes only the editor rectangle.

---

### F11 — Hint dirtied on every mousemove over the same link

**Status:** PARTIAL · Priority **P2** · Risk low · Gain medium.

**Sites.** `_moved_in` calls `set_hint` per motion (`src/ui/browser.cst:2154`);
`set_hint` (`src/ui/page_view.cst:669`) now owns its bytes and returns early for identical
hints; `_draw_hint` (`:1702`) still shapes on every paint.

#### F11.1 — Compare hint bytes; skip damage/blink — **VERIFIED_DONE**
- Evidence: `_same_hint` (`:658`), owned `hint_own` buffer (`mmap_anon(HINT_MAX)`, destroy
  hook `:136`), `hint_marks()`/`hint_shapes()` counters (`:700`); `_hint_checks`
  (`src/ui/browser.cst:2629`) asserts one mark per change, no re-mark/reshape for identical
  bytes, same-buffer A→B distinction, single clear. Commit `6f93b96`.

#### F11.2 — Cache the shaped hint run
- **Implementation.** One-entry cache keyed by hint bytes + font/style; reuse the shaped
  run in `_draw_hint` instead of `txt.lay_plain` (`:1713`) on each paint.
- **Invariants.** Invalidate on theme/font-size/width change; hint bytes are already copied.
- **Tests.** `hint_shapes` stays constant across repeated paints of an unchanged hint
  (force repaint via caret blink); resize invalidates.
- **Acceptance:** hint shaped once per distinct hint/geometry.

#### F11.3 — Tile repaint
- Depends on F4.1/F4.2; with a tile index the hint repaint touches one tile.
- **Acceptance:** hint damage does not iterate the whole list.

---

### F12 — Per-element style fixed costs

**Status:** VERIFIED_PRESENT (style/anim unchanged) · Priority **P1** · Risk medium ·
Gain medium–high.

**Sites.** `_fresh` copies 3552 B + inherited props per element (`src/css/style.cst:1383`);
`_walk` computes `::before`/`::after` for every displayed element (`:1460`) and placeholder
for inputs (`:1462`); `_collect`/`_try_list` scan all buckets per pseudo (`:702`, `:680`);
inline style reparsed per element (`:1424`); `after_restyle` walks the document
(`src/page/anim.cst:519`) and `_element_trans` loops all properties (`:271`); `_age` walks
the whole DOM (`src/css/style.cst:1516`), `_settled` subtrees (`:1528`).

#### F12.1 — Pseudo-element gating/index
- **Implementation.** Track whether the engine has any pseudo-element rule; skip
  `_compute(::before/::after)` when none. Better: index pseudo rules separately or store a
  pseudo bit and per-pseudo heads.
- **Invariants.** `content` changes and stylesheet add/remove recompute the flag.
- **Tests.** Counter `pseudo_collects`; a page without pseudo rules must be 0; a page with
  one `::before` still matches.
- **Acceptance:** no pseudo bucket scans when no pseudo rule exists.

#### F12.2 — Transition/animation document flags
- **Implementation.** During `_settle`, record `has_transition`/`has_animation`; skip
  `_element_trans`/`_element_run` and `anim._walk` when false. Update when
  `transition-duration`/`animation-name` changes or stylesheets change.
- **Invariants.** A transition can appear via a state or class change; flags must be
  recomputed before animation processing in the same restyle.
- **Tests.** `element_trans_iterations` == 0 on a page with initial `none`; a single
  transition rule enables exactly the affected elements.
- **Acceptance:** no 148-property loop on transition-free pages.

#### F12.3 — Inline-style parse cache
- **Implementation.** Cache parsed declarations by `(value pointer, length, tree_gen)` within
  a restyle generation; attribute writes are already `tree_gen`-visible.
- **Invariants.** Style text can be mutated in place only through `set_attr`, which bumps
  `tree_gen`; pointer+length alone is insufficient without generation.
- **Tests.** Counter `inline_parses`; 10k elements sharing the same inline style parse once.
- **Acceptance:** one parse per distinct inline value per generation.

#### F12.4 — Limit `_age`/`after_restyle` to dirty subtrees
- **Implementation.** Walk only nodes reachable from `sd` roots (plus ancestors/siblings
  required by `_walk_touched`); with F12.2, skip animation walks entirely when flags are 0.
- **Invariants.** `old_style` must exist for every node whose style may be replaced; the
  `sd` walk's later-sibling propagation defines the safe set.
- **Tests.** `age_visits` on a one-element change; compare computed styles with full path.
- **Acceptance:** O(size of dirty subtree), not O(document).

---

### F13 — Selector matching: `:nth-child`, `:has`, attribute selectors

**Status:** UNCHANGED_SINCE_AUDIT · Priority **P2** · Risk low–medium · Gain medium.

**Sites.** `_position` counts siblings (`src/css/style.cst:390`), called from
`_match_simple` (`:462-517`); `:has` calls `_has_one`/`_one_below` (`:412-445`);
`_index` (`:173`) has no attribute bucket, so `S_ATTR` and state-only compounds land in
`universal` (`_collect` `:702-733`).

#### F13.1 — Sibling position cache
- **Implementation.** Per parent per `tree_gen`, two arrays: child index and index-of-type;
  `:nth-*` becomes O(1). Invalidate on tree mutation or rebuild per style pass.
- **Invariants.** Text nodes vs elements; `:only-of-type` uses the same cache.
- **Tests.** 10k-row `tr:nth-child(odd)` table; counter `position_steps`.
- **Acceptance:** style time linear in rows.

#### F13.2 — `:has` memoization / bottom-up
- **Implementation.** Memoize per `(node, selector, generation)` per restyle; invert the
  search (index candidates by the rightmost selector inside `:has`) or walk bottom-up once
  for all `:has` rules. Minimum: cache negative results.
- **Invariants.** Tree mutations invalidate; layout changes that alter descendant structure
  invalidate; shadow boundaries respected.
- **Tests.** Nested universal `:has` corpus; computed-style parity with full matching.
- **Acceptance:** no subtree rescan per element for the same selector.

#### F13.3 — Attribute/state buckets
- **Implementation.** Add an attribute-name bucket (`[data-x]`, `[aria-*]`, `[hidden]`)
  and keep state-only compounds in the dynamic list (`e.dynamic` already exists).
- **Invariants.** Attribute selectors with operators still filter after bucketing; dynamic
  states cannot be pre-bucketed.
- **Tests.** 500 attribute selectors: counter `universal_tests` per element.
- **Acceptance:** no universal scan for attribute-name-only selectors.

---

### F14 — Text: double shaping, repeated hashing, quadratic `break-all`

**Status:** VERIFIED_PRESENT (layout/page_view unchanged aside from hint) · Priority
**P2** · Risk medium · Gain medium.

**Sites.** Layout measures per word via `measure.text_width`
(`src/layout/measure.cst:97`), keeping only width/height/ascent; paint shapes per line via
`_laid_run` (`src/ui/page_view.cst:1315`); `_laid_run` hashes all bytes even on hit
(`:1315-1335`); `dl._hash` hashes text (`src/paint/display_list.cst:340`), `snap` (`:379`)
and `changes` (`:615`) hash again; `_break_word` measures every prefix
(`src/layout/flow.cst:1358`); `_set_text` copies every text node and allocates `n*8+1`
(`src/layout/build.cst:43-48`).

#### F14.1 — Reuse shaped runs between measure and paint
- **Implementation.** Measurement returns/caches a shaping handle keyed by text+font; paint
  reuses it. One shaping per run per font.
- **Invariants.** Shaped runs must outlive the list (arena lifetime already exists for HTML
  commands); width/height/ascent remain available.
- **Tests.** `lay_plain_calls` per word/line; text-heavy page halves shaping.
- **Acceptance:** one shape per run, not two.

#### F14.2 — Hash text once at command emission
- **Implementation.** Store the text hash in `Cmd`; `snap`/`changes`/`_laid_run` reuse it.
- **Invariants.** The command is rewritten on every paint, so the stored hash is current;
  patched commands (F5.2) must update it.
- **Tests.** `text_bytes_hashed` per restyle/frame; zero rehash on unchanged text.
- **Acceptance:** hash passes per restyle drop from 2–3 to 1.

#### F14.3 — Linear `_break_word`
- **Implementation.** Binary-search prefix widths or use glyph advances from one shaping
  pass, instead of measuring every prefix.
- **Invariants.** Break positions identical to the current algorithm for whitespace,
  `break-all`, `break-word`, `anywhere`; CJK and combining marks respected.
- **Tests.** 10 KB base64 with `word-break: break-all`; line-break parity corpus.
- **Acceptance:** O(k log k) or O(k), not O(k²).

#### F14.4 — `_set_text` fast path and allocation fix
- **Implementation.** Scan once; if no whitespace collapse, case transform, CR/tab change is
  needed, alias the DOM bytes (with a generation/ownership tag) instead of copying. Fix
  `n*8+1` to `n + tabs*7 + 1`.
- **Invariants.** Aliased bytes must stay valid for the box/list lifetime (DOM arena is
  page-lifetime); transforms that do change bytes still copy.
- **Tests.** 1 MB `<pre>` page: `text_bytes_copied` near zero when unchanged; RSS and time
  drop; pixel parity.
- **Acceptance:** no copy for unchanged preformatted text; correct tab expansion.

---

### F15 — Display list data layout, tiling, snapshot size

**Status:** VERIFIED_PRESENT · Priority **P2** · Risk medium–high · Gain medium.

**Sites.** `Cmd` is a wide struct (`src/paint/display_list.cst:85-115`); `Snap` stores a full
`Cmd`, hash, and six matrix floats (`:379-424`); `_tiles` emits up to `MAX_TILES` IMAGE
commands (`src/paint/paint.cst:265-329`), normalizes positions with `while` loops
(`:298-305`), and silently stops at the cap.

#### F15.1 — Compact `Cmd`/`Snap`
- **Implementation.** Tagged union/struct-of-arrays, or index rare fields in side tables;
  `Snap` stores only diff-relevant fields (kind, geometry, color/alpha, radius, fixed,
  leading, pointers, hash).
- **Invariants.** Accessors hide the layout change; hash equality must remain exact; every
  producer/consumer migrated.
- **Tests.** `sizeof(Cmd)`, `sizeof`-equivalent traffic per snap, pixel parity, full
  `dl.changes` corpus.
- **Acceptance:** list/snapshot bytes per command roughly halved; identical diffs.

#### F15.2 — Clamp/repeat tiles; modulo normalization
- **Implementation.** Emit only tiles intersecting the clip/viewport; optionally one
  texture-repeat command if the toolkit supports it. Replace `while` normalization with
  `fmod`-style math.
- **Invariants.** Background-position semantics for negative/extreme values; clip nesting;
  `background-size: cover/contain/auto` untouched.
- **Tests.** 10 px repeating background on a 5000 px document; extreme positions
  (`-1e9px`) terminate; pixel comparison of tiled output.
- **Acceptance:** tile count bounded by visible area; no hang on extreme values.

#### F15.3 — Never silently drop visible tiles
- **Implementation.** Clamp to clip; keep the 4096 cap only as a safety valve that is
  logged/counted.
- **Tests.** Fixture exceeding the old cap must paint all visible tiles.
- **Acceptance:** `tiles_dropped` == 0 for visible content.

---

### F16 — Stop-the-world GC with per-byte conservative stack scan

**Status:** UNCHANGED_SINCE_AUDIT · Priority **P2/P3** · Risk high · Gain jank.

**Sites.** `alloc` synchronously calls `gc_collect` (`src/motor/rt/gc.cst:179-195`);
`gc_sweep` scans every segment (`:302`); `gc_sweep_seg` zeroes free cells (`:108`);
`gc_stack_range` scans one byte at a time (`:287`); `gc_try` tests every word (`:238`);
`gc_collect` (`:431`) has cumulative `gc_ms_total` only.

#### F16.1 — Nursery/young generation
- **Implementation.** Bump-allocated nursery with scavenging; promote survivors. Most JS
  garbage dies young.
- **Invariants.** Conservative roots must scan nursery and old gen; interior pointers;
  finalization/weak tables.
- **Tests.** Allocation loop: p50/p99 pause distribution before/after; live-heap parity.
- **Acceptance:** p99 pause bounded and independent of live old-gen size for short-lived
  workloads.

#### F16.2 — Incremental marking + write barrier
- **Implementation.** Tri-color marking with a write barrier, bounded slices per allocation
  quantum.
- **Invariants.** Barrier on every heap store (generated code + runtime); no floating
  garbage beyond one cycle.
- **Tests.** Randomized object graph mutation with a checker; pause histogram.
- **Acceptance:** max pause below a fixed budget (e.g. 5 ms) on tested pages.

#### F16.3 — Word-aligned stack scanning / stack maps
- **Implementation.** If the code generator guarantees pointer slots, scan words; otherwise
  emit stack maps for compiled JS. Keep byte scanning as a fallback.
- **Invariants.** Any pointer stored in a sub-word local must still be found; validate with
  an adversarial test.
- **Tests.** `gc_stack_range` step count; live-object leak test after forced GC.
- **Acceptance:** 8× fewer stack reads with no missed roots.

#### F16.4 — Sweep/segment policy
- **Implementation.** Avoid full-cell zeroing where possible (zero on allocation), use
  `madvise(MADV_DONTNEED)` instead of `munmap` for freed large segments.
- **Tests.** Page faults and RSS during allocation/sweep cycles.
- **Acceptance:** fewer mmap/munmap and page faults at equal heap size.

#### F16.5 — Pause instrumentation
- **Implementation.** Add max pause and a small histogram to `n_gc_info`.
- **Tests.** Readable from a page; used by F16 benchmarks.
- **Acceptance:** pause data available without a debugger.

---

### F17 — Regex has no step budget

**Status:** VERIFIED_PRESENT · Priority **P2** (hang risk) · Risk low · Gain robustness.

**Sites.** Backtracking VM `rx_run` (`src/motor/rt/regex.cst:928`); only explicit-stack
`RXS_MAX = 4M` (`:911`) and 7 MB native stack (`:1496`); no instruction/backtrack counter.

#### F17.1 — Step budget + error/fallback
- **Implementation.** Count steps in `rx_run` (e.g. 1e7 per test/exec/search call); throw a
  `SyntaxError`/`RegExp` timeout or fall back to a linear engine for non-backreference
  patterns.
- **Invariants.** Normal pages must not hit the budget; deterministic error; no partial
  match returned.
- **Tests.** `/(a+)+$/.test("a".repeat(30)+"b")` returns an error within a bound; regex
  suite unchanged.
- **Acceptance:** pathological patterns terminate within the budget.

#### F17.2 — Linear-time fallback engine (optional)
- **Implementation.** Pike VM/Thompson NFA for patterns without backreferences/lookbehind.
- **Tests.** Equivalence corpus; linear scaling on `(a|aa)+`.
- **Acceptance:** no exponential behavior for the supported subset.

---

### F18 — DOM mutation memory never reclaimed

**Status:** UNCHANGED_SINCE_AUDIT · Priority **P3** · Risk medium · Gain long-lived tabs.

**Sites.** Document arena never frees until unload (`src/dom/dom.cst:163-182`,
`free` `:227`); `set_attr` allocates a fresh value each call (`:347`); `h_set_attr`
(`src/motor/host.cst:315`) and `style_write` (`src/motor/rt/dom.cst:921`) go through it;
`_set_data` allocates a fresh text copy (`host.cst:234`); CSSOM writes rebuild the whole
inline style string.

#### F18.1 — In-place attribute capacity
- **Implementation.** Give `Attr` a capacity; update in place when the new value fits; reuse
  a small per-node buffer for `id`/`class`/`style`.
- **Invariants.** Old pointers may still be referenced (style parse cache, script-visible
  strings); any holder must copy or be invalidated. Keep a generation/ownership rule.
- **Tests.** 100k `el.className = …` / `setAttribute` loops: RSS flat; values correct.
- **Acceptance:** steady-state mutation does not grow the document arena.

#### F18.2 — Per-node attribute buffers
- **Implementation.** As above for the three hot attributes.
- **Tests.** Same loop split by attribute.
- **Acceptance:** no allocation for same-or-smaller values.

#### F18.3 — CSSOM parsed declaration list
- **Implementation.** Maintain a parsed declaration list for inline style; serialize only
  when read as text; avoid reparse in `_compute`.
- **Invariants.** `cssText`, `getPropertyValue`, priority, and duplicate-property semantics;
  attribute and CSSOM stay coherent.
- **Tests.** 10k `style.color` writes; recomputed style parity; `cssText` snapshots.
- **Acceptance:** writes are O(1) in the number of declarations; no serialization per write.

---

### F19 — JIT images never unmapped; cache maintenance quadratic; `parses()` translates twice

**Status:** UNCHANGED_SINCE_AUDIT · Priority **P2/P3** · Risk medium · Gain load/RSS.

**Sites.** `_page_load` 64-slot ring overwrites without `image.close`
(`src/motor/host.cst:967-985`); `_for_each_cached` scans files and linearly searches up to
16384 groups (`:1024-1104`), used by `_cache_trim` (`:1073`); `_run_scripts` calls
`jshost.parses` per script ≤32 KB (`src/page/page.cst:1252`, `parses` `host.cst:1844`), then
translates again (`host.cst:1735`, `:1530`).

#### F19.1 — Retire page images
- **Implementation.** Track page references per slot; unmap when no live page points at it;
  never unmap a slot still executed.
- **Invariants.** Running code may reference the image; reference counting or per-tab
  ownership required.
- **Tests.** 100 navigations: `/proc/PID/maps` count and RSS flat.
- **Acceptance:** no monotonic mapping growth after 64 loads.

#### F19.2 — Hash the cache groups
- **Implementation.** Replace the linear group search with a hash table; incremental trim.
- **Tests.** 10k cache files; trim time/counters.
- **Acceptance:** trim is O(files), not O(files × groups).

#### F19.3 — Remove the `parses()` double translation
- **Implementation.** Optimistic grouping with per-script fallback on compiler failure, or
  cache parseability by text hash.
- **Invariants.** Grouping must not change execution order or scoping; fallback must
  preserve errors.
- **Tests.** Warm cache repeat load with `CAUSTIC_JS_TIMES=1`: translate calls halved;
  script error fixture unchanged.
- **Acceptance:** one translation per script on a warm cache.

---

## 5. Secondary findings (S1–S30)

Each row preserves the audit's problem/fix. Statuses: all **UNCHANGED_SINCE_AUDIT** and
TODO except S21 (**VERIFIED_DONE**). Line references are the audit's; the files are
unchanged unless noted.

| ID | Area / site | Problem | Fix | Priority |
|---|---|---|---|---|
| S1 | Incremental restyle ages whole DOM — `src/css/style.cst:1516`; `src/page/page.cst:2237` | `_age` sets `old_style` on every element per restyle | walk only dirty subtrees | P1 |
| S2 | Periodic full restyle — `src/page/page.cst:2235-2246` | every 513th incremental restyle is full (arena reclaim) | reuse style slots/blocks; raise limit | P2 |
| S3 | Scrollbar relayout — `src/page/page.cst:2072-2085`, `2060-2068` | long page lays out twice when the bar appears | reserve bar width or predict from history | P2 |
| S4 | `_images_moved` scans twice — `src/ui/browser.cst:1103` | full list scan ×2 per frame if any GIF moves | track moved images in a list | P2 |
| S5 | Hit arena churn — `src/paint/paint.cst:184-190`; `src/page/page.cst:2168` | hit array re-mmap/zero per frame | page-owned reusable buffer | P2 |
| S6 | Background tiles — `src/paint/paint.cst:265-329` | up to MAX_TILES commands per repeat; `while` position loops; silent truncation | clip to viewport/texture repeat; modulo | P2 |
| S7 | SVG cache key — `src/ui/page_view.cst:1529` | keyed by node pointer + size; content changes stale | include subtree revision (`tree_gen`) | P2 (correctness) |
| S8 | Font arrival — `src/loader/webfont.cst:240-274`; `src/page/page.cst:1097` | `measure.forget()` but no relayout scheduled | mark page dirty + relayout after add | P2 (correctness) |
| S9 | Lazy images — `src/page/page.cst:604` | `loading=lazy` below fold still fetched | viewport-based deferral | P3 |
| S10 | Image lookup — `src/page/page.cst:516`, `:559`, `:604` | linear `_find` per image/background per layout/paint → O(N²) | URL hash map | P2 |
| S11 | `_img_watch` — `src/page/page.cst:626` | scans watcher list; re-picks `srcset`/`sizes` | node→watch map; re-pick only on attr/tree change | P2 |
| S12 | `srcset`/`sizes` parsing — `src/loader/img_source.cst` | media condition tokenized per image per pick | cache parsed `sizes` per attribute generation | P3 |
| S13 | `first_of("iframe")` — `src/page/page.cst:1899`; `:2658` | full DOM scan per tick while no frames exist | iframe counter/frames list | P2 |
| S14 | Event dispatch — `src/motor/rt/dom.cst:1449`, `:1526`, `:1476` | event object + path array per mousemove; `"on"+type` per ancestor | per-type listener counts; precompute `on`-name | P2 |
| S15 | Inline `style` cache — `src/css/style.cst:1424`; `src/css/sheet.cst:1507` | re-tokenize/parse per element per restyle | cache by value pointer+length+generation | P1 |
| S16 | `var()` expansion — `src/css/style.cst:976-1067` | token expansion + declaration parse per element per pass | hash-map vars; cache expansion per (decl, values) | P2 |
| S17 | Match sort — `src/css/style.cst:721-731` | insertion sort O(k²) per element | stable counting by tier/seq or merge sort | P2 |
| S18 | `_tiles` limit — `src/paint/paint.cst:265` | cap silently drops background | clamp to clip, don't drop | P2 (correctness) |
| S19 | qSA cap — `src/motor/rt/dom.cst:990` | 16384 results silently truncated | grow buffer/document limit | P2 (correctness) |
| S20 | `dl.count` in loop — `src/ui/page_view.cst:1793` | function call per command | hoist `n` | P3 micro |
| S21 | `_js_computed` — `src/page/page.cst:1472` | `_sheets_now` called twice | remove duplicate | **VERIFIED_DONE** (`6f93b96`) |
| S22 | CSSOM writes — `src/motor/rt/dom.cst:921` | every property write rebuilds the whole `style` string | parsed declaration list | P2 |
| S23 | `document.all`/`title`/`styleSheets` — `src/motor/prelude.js:433,449`; `src/motor/api_shadow.js:24,94` | qSA per access | cache/avoid | P3 |
| S24 | Canvas present — `src/paint/canvas2d.cst:183-231`; `src/ui/page_view.cst:1549` | full-canvas premultiply→straight copy + full upload per dirty frame | upload premultiplied/GPU path | P2 |
| S25 | WASM — `src/motor/rt/wasm_exec.cst`; `src/motor/rt/wasm.cst` | interpreter only | tier-up hot functions to native/Caustic | P3 |
| S26 | Compile sync/serial — `src/motor/host.cst:902-960`, `:1669`; `src/page/page.cst:1287` | fork+compile+wait per unit; 64 MB stack mmap per eval | precompile on arrival in parallel; reuse stacks | P2 |
| S27 | Decode mutex — `src/loader/net.cst:530,628,754` | body decompression serialized across workers | per-call decoder state/pool | P2 |
| S28 | `_cache_trim` — `src/motor/host.cst:1024-1104` | O(files × groups) in a background child | hash table, incremental trim | P3 |
| S29 | `_made_slot` — `src/ui/page_view.cst:1397` | linear scan of 256 entries per gradient/ring/SVG draw | small hash map | P3 |
| S30 | `_laid` cache — `src/ui/page_view.cst:1323` | 1024 direct-mapped entries | raise size or 2-way | P3 |

---

## 6. Architectural observations (A1–A7)

- **A1 — Paint invalidation instead of snapshot/diff for known changes.** Compute affected
  border boxes during style change; keep list diff as a safety net. Depends on F1/F5.
- **A2 — Style sharing.** Cache computed styles keyed by (tag, class list, id, attributes,
  parent style identity, conservative state flags); opt out for positional/sibling/`:has`/
  ancestor-state selectors. Big cut on list/table pages.
- **A3 — Huge pages for arenas.** `madvise(MADV_HUGEPAGE)` on style/box/list arenas; measure
  page faults and dTLB misses.
- **A4 — SIMD raster loops.** `pixels.gradient` and `_straighten` are scalar per-pixel;
  specialize gradient kinds, vectorize 4-channel math (build targets znver3/AVX2).
- **A5 — Tiled display list with retained subtrees.** Combines F4/F5/F15 toward
  `content-visibility`-style skipping.
- **A6 — WASM tier-up using the existing compiler.** Translate hot WASM functions to
  Caustic/IR.
- **A7 — Parallel compile on arrival.** All script bytes are available before
  `_run_scripts`; pre-translate units in background processes (blocked by `parses()` gate,
  see F19.3).

None was measured; all are design options, not verified wins.

---

## 7. Hypotheses requiring measurement (H1–H8)

| ID | Hypothesis | How to measure |
|---|---|---|
| H1 | JIT compile constant cost dominates first load for many small scripts | `CAUSTIC_JS_TIMES=1` per unit; 20-script page |
| H2 | GC pauses matter on tested pages | add max/histogram (F16.5), allocation loop |
| H3 | `caustic-net` already caches HTTP responses | inspect sibling source/deps; packet capture |
| H4 | h2/HPACK and connection reuse effectiveness | connection count/TLS handshakes per page |
| H5 | One-off SVG/gradient raster costs tens of ms | time `svg.render`/`pixels.gradient` on representative art |
| H6 | Media pipeline (`src/media/player.cst`) costs on workers | profile media pages |
| H7 | Small helpers are not inlined, magnifying micro findings | inspect generated assembly/`perf` line attribution |
| H8 | Real element/command counts match assumptions | instrument `dl.count` and node count on YouTube etc. |

These must not be reported as facts until measured.

---

## 8. Dependency order and milestones

**Stage 0 — Instrumentation (no behavior change).** Counters listed in
`PERFORMANCE_TEST_PLAN.md`; deterministic `--check` fixtures. Must land first so every
later claim is measurable.

**Stage 1 — Low-risk interactive wins.** F2.1 → F2.2; F3.1; F8.1 → F8.2; F10.2; F11.2;
F12.1 → F12.2 → F12.3; S15; S21 (done). These are local and independently testable.

**Stage 2 — Paint/layout fast paths.** F1.1 (requires style-property classification);
F5.1 → F5.3 → F5.4; F9.1 → F9.2 → F8.3/F9.3; F13.1; F14.2; F15.2/F15.3; S4/S5/S6/S18.

**Stage 3 — Medium architectural.** F1.2 and F1.3; F4.1 → F4.2 → F4.3; F5.2; F7.1–F7.4;
F13.2/F13.3; F14.1/F14.3/F14.4; F15.1; F19.1–F19.3.

**Stage 4 — Load and architecture.** F6.1 → F6.2 → F6.3 → F6.4 → F6.5; A1/A2/A3/A5;
F16.1–F16.5; F17.1/F17.2; F18.1–F18.3; A4/A6/A7.

**Stage 5 — Hardening/cleanup.** S1–S3, S7–S17, S19–S30 not already covered; re-run all
gates; reconcile counters.

Every stage is independently shippable: build, run the full gate, compare counters and
pixels, then commit.

---

## 9. Global correctness invariants

1. **Main untouched.** All work on `agent/night-browser`; no merge/rebase/push.
2. **Behavior first.** No optimization lands without a differential correctness check
   against the unoptimized path (computed styles, box geometry, hit results, pixels, DOM
   events).
3. **Conservative fallback.** Every fast path needs a forced-slow switch
   (`CAUSTIC_FORCE_FULL=1` or equivalent) used by tests.
4. **Generation discipline.** Every cached index/style/box/list entry is tied to a
   generation (`tree_gen`, `style_gen`, `_gone_gen`, layout generation) and invalidated on
   mutation.
5. **Ownership discipline.** The visible list may point into retired arenas until
   `list_made`; no new cache may outlive its arena.
6. **Deterministic evidence.** Prefer counters and equality over wall-clock. Timings are
   only valid from the same machine, same page, whole process, with a stated variance.
7. **No silent truncation.** Any cap must report a counter; visible content must never be
   dropped.
8. **Resource limits.** One heavy process at a time; capture true exit status; if a command
   is blocked, record it and continue with an independent subtask.

---

## 10. Definition of done for the whole plan

- Every F/S subtask is VERIFIED_DONE or explicitly NOT_APPLICABLE/BLOCKED with evidence.
- `caustic-mk run test` and `run test-opt` green with true exit status, plus new fixtures.
- Counter reports show the intended drop for each optional path (e.g. hover causes no
  `style_document`; measurement causes no paint; unchanged hint reshapes zero times).
- No regression in tokenizer (7032 cases), paint, window `--check`, or DOM-event fixtures.
- Documentation updated with exact snapshot and any new limitation.
