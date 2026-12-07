# Night progress

- Environment validated: cgroup 1 GiB / 256 pids, 45 GB free, branch and worktree
  created from `aa99bec` without touching `main`.
- Baseline `build/test_tok`: built, ran: `tokenizer: 7032 html5lib cases pass`.
- Baseline `build/test_paint`: built, ran: `paint: all checks pass`.
- Audit F10/F11 located in prior-session transcript; call paths confirmed in source.
- Limits re-checked after policy update: memory.max 2.5 GiB, memory.high 2 GiB,
  memory.swap.max unlimited, cpu.max 1 CPU, pids.max unlimited; no OOM events.
- Dependency blocker: HEAD imports `caustic-media/text/sfnt/woff.cst`, absent from pinned
  tag v0.0.7 and upstream main. User authorized building against the local sibling,
  including its uncommitted woff/font work. The Causticfile is locally overridden
  (`depend "caustic-media" in "../caustic-media"`, uncommitted, to be reverted before
  commit) and the authorized 5-file delta was applied inside `.caustic/deps` (build
  artifact only; the sibling was not modified).
- Dependency consistency (authorized build-only, read-only local sibling use). Fixed
  snapshot recorded from `.caustic/deps` clones; no sibling was modified:
  - caustic-browser: aa99bec51b39e0429c7899a9fe8f39237b0eb664 (branch agent/night-browser)
  - caustic-av: 1130f7ef40892cf3ff5cb83ec3c3b9ab7ff20017
  - caustic-media: c893bd7e24c9e615c2f6119ea275d62b03d0b3d6 + delta
    woff.cst cd38529f6a9474e77d59d48258c1d2f0121670d11b030b8892de91215b9a24d7
    woff_test.cst 8b01fa7a172c49ba2c5b702b60bc2cdd2a2fbdaa15c1e0522411d142123f3a47
    fonts.cst 5d575f4de0bea5a57b66b44dff282ba91ae269a38710e01e289c112ebdc36e12
    fonts_test.cst 8a939d55c5bcc50c2bd8e539661450aa3cf16a0b8435aec5efa9be3749a3db28
    scan.cst 3df5e296e9557c796da50c5590d9759f2d1541eb141b4c1e5a67c7882715d229
  - caustic-net: e85686e0447f0dde349be50035b5a9ef45b646e5
  - caustic-compact: a7ad941 (tag v0.1.0); local HEAD dfef139 is WIP for this compiler
  - caustic-crypto: 6915030 (upstream main); local 8c8adcd is behind/diverged
  - caustic-image: 3cb6451 (tag v0.1.0); local HEAD f6296f0 fails to compile
    (`formats/jpeg.cst:1367: declaracao duplicada 'i'`)
  - caustic-unicode: f6349a0 (tag v0.2.0), not local HEAD dc50244: local is behind
    upstream and lacks `src/ucd/tables/isc.cst`, which media's shapers import. The
    tag is the version media itself resolves in `../caustic-media/.caustic/deps`.
- Note: the media delta is a fixed copy inside `.caustic/deps`; later changes in the
  sibling cannot alter this build snapshot.
- Baseline browser: built (`build/browser`, exit 0) and
  `env -u WAYLAND_DISPLAY xvfb-run -a ./build/browser --check` printed
  `browser: all checks pass`, exit 0.
- Instrumented reproduction (counters + `tests/check/field.html`, before patches):
  `--check` exit 3, with exactly:
  `FAIL an unchanged hint is not marked again`
  `FAIL an idle field is not read again`
  `FAIL and is not read again`
- Patches applied: F11 byte-compare early return in `page_view.set_hint`; F10
  widget `signal.CHANGED` flag replacing the per-loop text hash in `_follow_editor`.
- After patches: `browser: all checks pass` (exit 0), including new
  "an unchanged hint is not shaped again".
- Full regression `caustic-mk run test` (tokenizer 7032 cases, paint, window
  `--check`) exit 0: `test: tokenizer green, paint green, window green`.
- Independent review round 1 found a HIGH aliasing bug in the first F11 fix: the caller
  rewrites `Doc.link` in place, so comparing `d.hint` against the new pointer compared
  the buffer with itself. Fixed by heap-owning the hint bytes (`mmap_anon`, freed in a
  new `_destroy`) and adding a same-buffer regression check.
- Review round 2 found `mmap_anon` failure returns `(u8*)-1`, not null. Normalized to
  null on failure (`<= 0`) and guards use `> 0`; fallback marks every hint, never misses.
- Additional audit item (secondary table): `_js_computed` called `_sheets_now` twice.
  Removed the duplicate. Guard: `tests/check/computed.html` inserts a more-specific rule
  from script and reads it back in the same turn; `--run` prints `rgb(4, 5, 6)` and
  `_computed_checks` asserts it. This is the one additional finding implemented; the
  other candidates either need forbidden architecture work or have no deterministic
  behavioral check (see NIGHT_REPORT).
- Widget-data cap noted: `Data` is exactly the toolkit's 256-byte stride; the hint bytes
  are heap-owned rather than an in-struct array for that reason.
- Final independent review (round 3): clean, no new or remaining correctness findings.
  Confirmed one `_sheets_now` pass is complete, the computed fixture discriminates the
  path (`rgb(1, 2, 3)` without the sync), and the mmap/destroy lifetime is safe.
- Committed on `agent/night-browser`: `6f93b96` — 5 files, 205 insertions, 21 deletions;
  docs in `4810ca4`. `main` remains at `aa99bec`; nothing was merged, rebased or pushed.
- Post-commit verification of the built artifacts:
  `tokenizer: 7032 html5lib cases pass`, `paint: all checks pass`,
  `browser: all checks pass` (exit 0). Worktree clean; `main` untouched.
- Final cgroup: memory.current ~0.43 GiB / 2.5 GiB, no OOM/max/high events; 44 GB free.
