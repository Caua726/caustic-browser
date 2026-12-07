# Night tasks — bounded performance fixes

Branch: `agent/night-browser` (created from `main` @ `aa99bec` because no night branch
existed; `main` itself was not modified).
Worktree: `/home/caua/Documentos/Projetos-Pessoais/caustic-browser--agent-night`
(sibling of the original checkout, persistent disk, so `../caustic-av` resolves).

Audit source: read-only extraction from a prior session transcript
(`~/.claude/projects/-home-caua-Documentos-Projetos-Pessoais-caustic-browser/567178b7-...jsonl`),
section F10/F11. The audit is evidence, not authority to change architecture.

## Environment validation

- Cgroup: `run-p1643027-i14230810.scope`, `memory.max` = 1 GiB, `memory.current`
  ≈ 0.58 GiB at start; `pids.max` = 256.
- System: 1 CPU visible, but host `nproc` exposure is external; builds are serial.
- Disk: 45 GB free on `/` at start.
- No other process/worktree used the target path or branch before creation.
- No resource limit was bypassed.

## Authorized backlog

1. **F11** — avoid redundant identical-link hint invalidation and reshaping.
   - `src/ui/browser.cst` `_moved_in` calls `set_hint` on every motion over a link.
   - `src/ui/page_view.cst` `set_hint` always marks `_hint_dirty` and blinks the widget,
     without comparing the bytes; `_draw_hint` re-shapes the text on every paint.
2. **F10** — remove unnecessary field-text hashing and dirty work, preserving DOM
   events and editing semantics.
   - `src/ui/browser.cst` `_follow_editor` hashes the whole field text every loop
     iteration when the page has JS, then sets `_ed_pg.dirty = 1` unconditionally on
     change.
3. **Counters/fixtures** — focused, deterministic checks for unnecessary restyle,
   relayout and repaint work.
4. **At most two additional small, localized audit findings**, only with deterministic
   verification.

## Status

- [x] Baseline: tokenizer 7032/7032, paint, browser `--check` all pass
- [x] F11 fix + verification (independent review pending)
- [x] F10 fix + verification (preserves input event/value semantics; dirty on real change)
- [x] Counters/fixtures (`_hint_marks`, `_hint_shapes`, `_ed_reads`, field fixture)
- [ ] Additional findings (max 2)
- [ ] NIGHT_REPORT.md
