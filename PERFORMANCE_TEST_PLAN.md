# PERFORMANCE TEST PLAN — caustic-browser

Companion to `PERFORMANCE_MASTER_PLAN.md` and `PERFORMANCE_STATUS.md`.

**Rules.** Capture the real exit status of every build, test and benchmark
(`set -o pipefail` whenever piped). Never call PASS from a wrapper or pipeline's zero.
Run one heavy process at a time under the enforced limits (2.5 GiB `memory.max`, 2 GiB
`memory.high`, 1 CPU, unlimited swap/pids). UI runs use
`env -u WAYLAND_DISPLAY xvfb-run -a`. No wall-clock claim without a stated method and
variance.

---

## 1. Dependency snapshot and reproducibility limitation

`Causticfile` is pinned to `caustic-media` tag `v0.0.7`, which **does not contain**
`text/sfnt/woff.cst`; HEAD therefore cannot build from the pinned dependency alone.
`origin/main` of caustic-media also lacks it. The last verified build used a recorded local
snapshot (build-only, read-only):

- caustic-browser: `aa99bec51b39e0429c7899a9fe8f39237b0eb664` (`agent/night-browser`)
- caustic-media: `c893bd7e24c9e615c2f6119ea275d62b03d0b3d6` + delta
  - `woff.cst` `cd38529f6a9474e77d59d48258c1d2f0121670d11b030b8892de91215b9a24d7`
  - `woff_test.cst` `8b01fa7a172c49ba2c5b702b60bc2cdd2a2fbdaa15c1e0522411d142123f3a47`
  - `fonts.cst` `5d575f4de0bea5a57b66b44dff282ba91ae269a38710e01e289c112ebdc36e12`
  - `fonts_test.cst` `8a939d55c5bcc50c2bd8e539661450aa3cf16a0b8435aec5efa9be3749a3db28`
  - `scan.cst` `3df5e296e9557c796da50c5590d9759f2d1541eb141b4c1e5a67c7882715d229`
- caustic-net `e85686e0447f0dde349be50035b5a9ef45b646e5`
- caustic-av `1130f7ef40892cf3ff5cb83ec3c3b9ab7ff20017`
- caustic-compact `a7ad941` (tag v0.1.0; local HEAD `dfef139` is WIP)
- caustic-image `3cb6451` (tag v0.1.0; local HEAD `f6296f0` fails to compile)
- caustic-crypto `6915030`; caustic-unicode `f6349a0` (tag v0.2.0; local HEAD behind and
  missing `ucd/tables/isc.cst`)

The temporary `../caustic-media` dependency override was reverted before `6f93b96`.
Reproducibility status: **a clean CI checkout cannot build HEAD until the `woff` work is
published or the dependency pin changes**. Every test run must record which snapshot it
used. Do not modify sibling repositories.

If the snapshot is unavailable, the correct outcome is **UNVERIFIED**, not PASS.

---

## 2. Regression gates

Run after every committed milestone, in this order, with true exit status:

```sh
cd /home/caua/Documentos/Projetos-Pessoais/caustic-browser--agent-night
set -o pipefail

caustic-mk build test_tok   && ./build/test_tok          # expect: 7032 html5lib cases pass
caustic-mk build test_paint && ./build/test_paint        # expect: paint: all checks pass
caustic-mk run test-opt                                  # expect: green at -O1 and -O2
caustic-mk run test-ui                                   # builds browser, runs --check under Xvfb
                                                         # expect: browser: all checks pass, exit 0
caustic-mk run test                                      # full gate
```

`Causticfile` targets/scripts (current):

- `test`: `test_tok`, `test_paint`, `test-ui`, echo `test: tokenizer green, paint green,
  window green`.
- `test-ui`: `caustic-mk build browser` then
  `env -u WAYLAND_DISPLAY xvfb-run -a ./build/browser --check`.
- `test-opt`: tokenizer at `-O1` and `-O2`.
- `test-ci`: tokenizer `-O0/-O1/-O2` + paint (window not built).

A milestone is not commit-ready if any gate fails or if the build/test could not run.

---

## 3. Existing deterministic evidence

These already exist and must be extended, not replaced:

| Signal | Where | Meaning |
|---|---|---|
| `hint_marks()` | `src/ui/page_view.cst:700` | times a hint was marked for repaint |
| `hint_shapes()` | `:701` | times the hint was shaped |
| `editor_reads()` | `src/ui/browser.cst:1519` | times the field text was read |
| `--check` assertions | `src/ui/browser.cst:2629,2675,2712,2724` | hint, field, computed-style, general |
| `tests/check/field.html` | fixture | input listener / value / event check |
| `tests/check/computed.html` | fixture | script-inserted rule visible to `getComputedStyle` |
| `CAUSTIC_JS_TIMES=1` | `src/page/page.cst:2202` | cumulative style/layout microseconds every 16 ops |
| `CAUSTIC_JS_TRACE=1` | `src/page/page.cst:1796` | network notes |
| `gc_ms_total` | `src/motor/rt/gc.cst:453` | cumulative GC time |

Baseline results already recorded: instrumented pre-patch `--check` failed exactly the
three intended assertions (exit 3); post-patch all pass; tokenizer 7032; paint pass;
window pass.

---

## 4. Counters to add (Stage 0)

All counters should be process-global, readable by `--check`, and compiled in at `-O2`
without measurable cost (an increment on an already-cold path).

| Counter | Site | Proves |
|---|---|---|
| `style_full_n`, `style_inc_n` | `_style_again` `src/page/page.cst:2229` | F1/F2/F3 |
| `style_document_n` | `style.style_document` `src/css/style.cst:1473` | F2/F3 |
| `layout_runs`, `paint_runs` | `relayout` `src/page/page.cst:2086`; `paint.paint` | F1/F8 |
| `layout_boxes_visited` | `build.build` `src/layout/build.cst:1075` | F1.2 |
| `pseudo_collects` | `_walk` `src/css/style.cst:1455` | F12.1 |
| `element_trans_iters` | `_element_trans` `src/page/anim.cst:271` | F12.2 |
| `inline_parses` | `_compute` `src/css/style.cst:1424` | F12.3/S15 |
| `age_visits`, `settled_visits` | `_age`/`_settled` `:1516,1528` | F12.4/S1 |
| `position_steps` | `_position` `:390` | F13.1 |
| `universal_tests` | `_collect` `:702` | F13.3 |
| `lay_plain_calls`, `text_bytes_hashed` | `_laid_run`/`_hash` | F14.1/F14.2 |
| `snap_calls`, `snap_bytes` | `dl.snap` `src/paint/display_list.cst:379` | F5.1 |
| `list_scan_steps` | `_images_moved`, `_fixed_after_shift`, `_paint` | F4/F5.4/S4 |
| `hit_tests` | `paint.hit` `src/paint/paint.cst:229` | F4.2 |
| `box_of_visits` | `layout.box_of` `:294` | F8.3/F9.3 |
| `qsa_bytes`, `qsa_results` | `n_query_all` `src/motor/rt/dom.cst:990` | F9.2/S19 |
| `image_decode_main_ms`, `image_bytes` | `_image_arrived`/`decode` | F7 |
| `tiles_emitted`, `tiles_dropped` | `_tiles` `src/paint/paint.cst:265` | F15.2/F15.3/S18 |
| `gc_max_ms`, pause histogram | `gc_collect` `src/motor/rt/gc.cst:431` | F16.5 |
| `regex_steps` | `rx_run` `src/motor/rt/regex.cst:928` | F17.1 |
| `dom_alloc_bytes` | `dom.alloc` `src/dom/dom.cst:163` | F18 |
| `cache_group_steps` | `_for_each_cached` `src/motor/host.cst:1024` | F19.2 |

A counter that cannot be asserted deterministically must not be used as the sole
acceptance evidence.

---

## 5. Synthetic workloads

Place disposable pages under `build/` (per project rule: no `/tmp`, no caches). Keep
fixtures small enough to commit only when they are regression tests; load generators stay
out of the repository.

1. **Hover / state (F2, F3).** 10k `<div>` with one `a:hover { color: … }`; pointer across
   100 links. Expect today: one full restyle per link. Target: `style_document_n` == 1,
   `style_inc_n` == number of state changes.
2. **Container / `:has` (F3).** Page A with `:has`, then page B without it, same process.
   Page C with one `@container` rule and a class change. Target: B uses incremental style;
   C has `layout_runs` == 1 per change.
3. **Color vs geometry (F1.1).** Toggle `.c { color }` 60×/s vs `.g { width }` 60×/s.
   Target: color path `layout_runs` flat, `paint_runs` increments; geometry path both
   increment.
4. **Geometry read loop (F8/F9).** `for (i=0;i<10000;i++){ el.className=…;
   el.getBoundingClientRect(); }` on a 20k-node page. Target: one layout per batch;
   `box_of_visits` O(1) per query.
5. **qSA allocation (F9.2).** `querySelectorAll("#only")` on 20k nodes, 10k calls. Target:
   `qsa_bytes` proportional to results; no 1 MB segment zeroing.
6. **Table selectors (F13.1).** 10k rows with `tr:nth-child(odd)`. Target:
   `position_steps` linear, not quadratic.
7. **Text (F14).** 1 MB `<pre>`; 10 KB base64 with `word-break: break-all`; text-heavy
   paragraph page. Target: shaping once per run, copied bytes near zero for unchanged
   preformatted text, linear break time.
8. **Animation (F5, F15).** One `transform` animation and one `opacity` animation on a
   long page; a 10 px repeating background on a 5000 px document; extreme negative
   `background-position`. Target: no snapshot on local frames, tile count bounded, no hang.
9. **Images (F7).** 100 large images; 12 MP displayed at 50×50; large `data:` URI.
   Target: no main-thread decode, bounded RSS, layout not stalled.
10. **GC / JS (F16, F9, S14).** Allocation loop; 10k events dispatched; 10k
    `getElementById`. Target: pause histogram bounded; lookup and dispatch costs linear or
    O(1).
11. **Regex (F17).** `/(a+)+$/.test("a".repeat(30)+"b")` with a watchdog. Target: error
    within the step budget, no hang.
12. **Load (F6).** Delayed HTML chunks and subresources; repeat visit; back/forward.
    Target: subresource requests before parse completes; zero body bytes on fresh repeat;
    no refetch on history navigation.
13. **Memory (F18, F19).** 100k `className`/`style.color`/`textContent` writes; 100
    navigations. Target: flat RSS/arena bytes and flat `/proc/PID/maps`.

---

## 6. Measurement protocol

- **Deterministic first.** Prefer counters and exact equality. A change with no counter
  delta is not demonstrated, regardless of perceived speed.
- **Timing.** `CAUSTIC_JS_TIMES=1 ./build/browser URL 2> times.log`; derive style/layout
  averages only after the same operation count. For CPU: `perf stat -e
  page-faults,cycles,instructions,branches,branch-misses,cache-misses` and
  `perf record -g` around one interaction. State CPU, load, and run count.
- **Memory.** `/proc/PID/statm`, `smaps_rollup`, `pmap -x`; sample at the same point in
  the workload.
- **Whole-page rule.** Compare the same page, whole process, real DOM, same machine; never
  an internal slice (project rule).
- **Variance.** Repeat at least 5 times for timings; report median and range. Do not claim
  a gain smaller than the observed variance.
- **Correctness parity.** Every fast path is compared with the forced-full path
  (`CAUSTIC_FORCE_FULL=1` or equivalent) using computed styles, box geometry, hit results,
  DOM events, and pixels.

---

## 7. Visual / pixel comparison

There is **no committed screenshot-comparison harness** in this tree. Do not claim one
exists. Until one is built:

- Use `browser --run PAGE` to dump the resulting DOM and compare exact text (existing
  mechanism; see `_run_check` `src/ui/browser.cst:1168`).
- Use `browser --check` assertions for geometry/color values.
- For real pixel comparison, build a new test target that renders a page offscreen under
  Xvfb, reads the framebuffer, and compares against a checked-in reference with a stated
  tolerance. This harness must be added before any change whose only evidence would be
  visual. Mark such changes UNVERIFIED until then.

Pixel parity is required for: F4.1/F4.2 (tiling/hit), F5.2 (in-place animation), F7
(decoding/downscale), F11.2 (hint cache), F14 (text), F15 (list layout/tiles).

---

## 8. Per-finding verification matrix

| Finding | Deterministic assertion | Workload |
|---|---|---|
| F1.1 | `layout_runs` flat for color/background toggles; increments for width | Workload 3 |
| F1.2 | visited boxes < 20% for leaf change; box-tree equality with full layout | Workload 3 + differential fixtures |
| F1.3 | no new arena mmap across 1000 restyles; RSS flat | Workload 13 |
| F2.1/F2.2 | `style_document_n` == 1 across hover/focus sweep | Workload 1 |
| F3.1 | second page uses incremental style | Workload 2 |
| F3.2 | computed-style parity on `:has` corpus; no full restyle when safe | Workload 2 |
| F3.3 | `layout_runs` == 1 per stable container-query change | Workload 2 |
| F4.1/F4.2/F4.3 | tile candidate set == brute force; `hit_tests`/`list_scan_steps` bounded | Workloads 8/13 |
| F5.1–F5.4 | `snap_calls` == 0 on local frames; commands O(animated) | Workload 8 |
| F6.1–F6.5 | request timeline; repeat bytes; history no refetch | Workload 12 (network required) |
| F7.1–F7.4 | `image_decode_main_ms` == 0; decoded bytes bounded; RSS flat; no decode in `_image_at` | Workload 9 |
| F8.1–F8.3 | layout/paint counts halved; `box_of_visits` O(1) | Workload 4 |
| F9.1–F9.3 | 10k lookups linear/constant; `qsa_bytes` proportional; no cap | Workloads 5/10 |
| F10.2 | no layout for listener-free field edits | Field fixture extension |
| F10.3 | only editor rect damaged | Field fixture extension |
| F11.2 | `hint_shapes` constant across forced repaints | Hint fixture extension |
| F11.3 | repaint steps bounded by one tile | Workload 8 |
| F12.1 | `pseudo_collects` == 0 without pseudo rules | Fixture with/without `::before` |
| F12.2 | `element_trans_iters` == 0 without transitions/animations | Fixture |
| F12.3 | one `inline_parses` per distinct value per generation | Fixture |
| F12.4 | `age_visits` proportional to dirty subtree | Workload 1 |
| F13.1 | `position_steps` linear | Workload 6 |
| F13.2 | computed-style parity; no repeated subtree scan | `:has` corpus |
| F13.3 | `universal_tests` per element bounded | 500 attribute selectors |
| F14.1–F14.4 | `lay_plain_calls` halves; hashes once; break linear; copies near zero | Workload 7 |
| F15.1–F15.3 | bytes/command halved; tiles bounded; `tiles_dropped` == 0 | Workload 8 |
| F16.1–F16.5 | pause histogram/p99; no missed roots; fewer faults; data available | Workload 10 |
| F17.1/F17.2 | pathological regex errors within budget; suite parity | Workload 11 |
| F18.1–F18.3 | flat DOM arena/RSS; CSSOM parity | Workload 13 |
| F19.1–F19.3 | flat maps/RSS; trim O(files); translate calls halved | Workload 13 + warm-cache |
| S1–S30 | each maps to the matrix above or to its own counter | as noted |

---

## 9. Acceptance and commit gate

A milestone may be committed only when all hold:

1. The bottleneck is reproduced before the patch with a counter or exact fixture.
2. The targeted test fails before and passes after (where practical), with true exit
   status.
3. The full regression gate (`test`, `test-opt`, `test-ui`) passes or the failure is
   pre-existing and documented.
4. A forced-full differential check shows identical behavior, or the reason it cannot be
   run is documented.
5. `PERFORMANCE_STATUS.md` is updated with evidence and the commit hash.
6. No merge, rebase, push, reset, or change to `main`/siblings.

If a step is blocked by permissions, the dependency snapshot, missing tooling, or an
unverifiable correctness risk: record `BLOCKED` with the concrete reason, continue with an
independent task, and do not mark it done.
