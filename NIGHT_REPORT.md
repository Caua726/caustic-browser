# NIGHT REPORT — bounded caustic-browser performance fixes

Branch `agent/night-browser` (created from `main` at `aa99bec` because no night branch
existed; `main` was never touched). Worktree:
`/home/caua/Documentos/Projetos-Pessoais/caustic-browser--agent-night`.

## Commit

`6f93b96` on `agent/night-browser` — 5 files changed, 205 insertions(+), 21 deletions(-):
`src/ui/page_view.cst`, `src/ui/browser.cst`, `src/page/page.cst`,
`tests/check/field.html`, `tests/check/computed.html`. Documentation is in `4810ca4`.
`main` stayed at `aa99bec`; the worktree was clean after the commits.

Post-commit verification of the built artifacts (same source, binary built before the
temporary dependency line was reverted): tokenizer 7032/7032, paint all pass, window
`--check` all pass, exit 0.

## Verified patches

1. **F11 — identical-link hint invalidated and reshaped on every motion.**
   `_moved_in` calls `set_hint` on every pointer motion over a link, and `set_hint`
   marked the hint dirty without comparing the bytes; the next paint re-ran
   `txt.lay_plain`. `page_view.set_hint` now keeps its own copy of the hint bytes
   (`mmap_anon(HINT_MAX)`, freed by a new destroy hook) and returns without damage,
   blink, or reshaping when the new bytes equal the copy. The copy is required because
   `_moved_in` rewrites `Doc.link` in place; the first review round caught that comparing
   against the caller pointer was a self-comparison.
   Regression: `_hint_checks` asserts an unchanged hint is marked once, not marked or
   shaped again, that a reused buffer still distinguishes two same-length links, and
   that clearing is one mark.

2. **F10 — field text hashed every loop iteration.**
   `_follow_editor` read and FNV-hashed the entire open field text on every loop when the
   page had JS. It now connects the toolkit's existing `signal.CHANGED` and reads the
   text only when the signal fired; the same `forms.set_value` → `input` → dirty →
   `js_clear`/`_keep_js` sequence runs on real edits, preserving DOM events, the value
   attribute, and CSS state semantics.
   Regression: `tests/check/field.html` + `_field_checks` open a real field, assert idle
   loops do not read the text, one input event and the typed value reach the page, and no
   second event fires without a change.

3. **Counters/fixtures (task 3).**
   `_hint_marks`, `_hint_shapes`, `_ed_reads` and their getters are asserted by
   `--check`; before the patches the instrumented build failed exactly:
   `an unchanged hint is not marked again`, `an idle field is not read again`,
   `and is not read again`.

4. **One additional audit item (task 4).**
   Secondary finding: `_js_computed` called `_sheets_now` twice back-to-back. Removed the
   duplicate. `tests/check/computed.html` inserts a more-specific rule from script and
   reads it back in the same turn; `--run` prints `data-color="rgb(4, 5, 6)"` and
   `_computed_checks` asserts it. The second candidate from the audit (`dl.count` in the
   paint loop) is a micro with no deterministic behavioral check; broader items
   (snapshot deferral, pseudo-element gating, per-frame arenas) cross the forbidden
   architecture/CSS-invalidation/display-list scope, so they were not implemented.

## Verification

All commands ran with a checked exit status (`set -o pipefail` where piped):

- `caustic -O1` tokenizer: `tokenizer: 7032 html5lib cases pass`.
- `caustic-mk run test-opt`: `test-opt: tokenizer green at -O1 and -O2`.
- `caustic-mk run test` (final): tokenizer, paint, and window `--check` all green;
  `test: tokenizer green, paint green, window green`, exit 0.
- Before patches, instrumented `--check` exit 3 with the three failures listed above.
- After patches, `browser: all checks pass`, exit 0, including the new hint-shape,
  same-buffer link, field-event, idle-read, and computed-style checks.
- `browser --run tests/check/computed.html`: `data-color="rgb(4, 5, 6)"`.

## Reproducibility and dependency limitation

`main`/HEAD cannot build from the pinned dependency alone: `src/loader/net.cst` imports
`caustic-media/text/sfnt/woff.cst`, which is absent from tag `v0.0.7` (and from upstream
`origin/main`); it exists only as local work in the sibling checkout. The user authorized
build-only, read-only use of the local siblings. The exact snapshot used:

- browser: `aa99bec51b39e0429c7899a9fe8f39237b0eb664`
- caustic-media: `c893bd7e24c9e615c2f6119ea275d62b03d0b3d6` + delta
  (`woff.cst` cd38529f…, `woff_test.cst` 8b01fa7a…, `fonts.cst` 5d575f4d…,
  `fonts_test.cst` 8a939d55…, `scan.cst` 3df5e296…)
- caustic-net `e85686e0447f0dde349be50035b5a9ef45b646e5`
- caustic-av `1130f7ef40892cf3ff5cb83ec3c3b9ab7ff20017`
- caustic-compact `a7ad941` (tag v0.1.0; local HEAD is WIP for this compiler)
- caustic-image `3cb6451` (tag v0.1.0; local HEAD fails to compile)
- caustic-crypto `6915030`, caustic-unicode `f6349a0` (tag v0.2.0; local HEAD lacks
  `ucd/tables/isc.cst`)

The temporary local `caustic-media` dependency line in `Causticfile` was reverted before
the commit. No sibling repository was modified. Builds therefore require the recorded
snapshot; a clean CI checkout still depends on upstream publishing the `woff` work.

## Limitations

- No wall-clock performance benchmark was claimed; the evidence is deterministic
  work-count assertions (marks, shapes, text reads) plus behavior checks. Timing under
  Xvfb/software rendering is not representative.
- `Data` now sits exactly at the toolkit's 256-byte widget-data stride; heap ownership of
  the hint bytes is deliberate. A comment records the cap.
- The `--check` fixture paths are cwd-relative (`tests/check/*.html`); they work under
  `caustic-mk run test-ui`, which runs from the project root, but not from an arbitrary
  cwd.
- Independent review (read-only subagent) was used; findings were fixed and re-reviewed.
  No merge, rebase, push, or change to `main` was performed.
