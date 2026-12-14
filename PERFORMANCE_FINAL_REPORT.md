# Performance final report — caustic-browser, branch `agent/night-browser`

Source: "Performance audit — caustic-browser at aa99bec" (63 F1–F19 subissues + 30 S1–S30 findings − 9 duplicates = **84 unique items**), with `PERFORMANCE_MASTER_PLAN.md`, `PERFORMANCE_TEST_PLAN.md` and the per-item log in `PERFORMANCE_STATUS.md` (evidence, fixture and commit for every row).

## Counts

Unique items, the nine duplicates taken out (S1=F12.4, S4=F5.4, S5=F5.3, S6=F15.2, S15=F12.3, S18=F15.3, S19=F9.2, S22=F18.3, S28=F19.2):

| Status | Items |
|---|---|
| VERIFIED_DONE | 63 |
| FIXED | 15 |
| NOT_APPLICABLE | 6 |
| Total | 84 |

`NOT_APPLICABLE`, with evidence in the row: F4.3, F14.1, F16.3, F16.4, S3, S8. Open: none.

## Gates (2026-11-25, the last commit of code: after A1 and A5)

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
| One colour among 3000 rows, whole restyle | 9.5 ms | 0.79 ms |
| One text among 3000 rows, whole restyle | 8.2 ms | 3.7 ms |
| Same-value `el.style.color` writes reaching the DOM | 1000 | 0 |

## Commits for this audit

In main, after `aa99bec`; each row of the status names its own.

## Open items and exact prerequisites

- **S27, and a build from a fresh checkout**: closed. caustic-compact v0.3.0 and the main of caustic-net and caustic-av are on GitHub; a fresh clone builds from there with nothing overridden.
- **Hashes** in these documents are of a branch that is gone; on main the same commits have others and are found by subject: table at the end.
- A1-A7 and H1-H8: last table of the status. A1, A2, A4-A7 done; A3 was tried and not kept; H1-H8 measured.
- Open and not of performance: N2 (`getBoundingClientRect` of an inline element), N3 (inline `onload` of `<img>`).
- **F1.2**: a box over half as tall as the page is laid out whole (more was tried, with no gain).
- caustic-compact's zstd and brotli still take a whole body's lengths at their word when it ends early; the browser's streamed prefixes do not go through that.

## Dependencies

media v0.0.9, compact v0.3.0, image and unicode v0.2.0; net and av from their main. No local path and no override is left in `Causticfile`.

## Hashes and subjects

| Hash cited | Subject (the same in main) |
|---|---|
| `0478438` | perf: a script writing style, class or id lays the page out only when layout reads what changed |
| `08a39e9` | perf: bodies are decompressed several at once; dependencies at versions that agree |
| `08f343f` | perf: a container whose new size changes no query's answer is not styled and laid out again |
| `090e7b0` | perf: whether a script parses is kept by its text, so a page loaded again does not translate each script just to find out |
| `0d927ce` | perf: an attribute written with what it already holds is not copied or styled again |
| `12c7b91` | perf: boxes made again only for the elements styled again; an attribute restyles its own element |
| `12ea8ea` | perf: a rule that names only an attribute is tried on the elements that have it, not on every element |
| `18e92db` | fix: what boxes show besides styles is looked at again before keeping them |
| `1b6bc31` | perf: el.style through declarations taken apart once; data- and aria- written in place |
| `1b6d596` | fix: the beginning of a compressed page is undone by decoders that stop at its end |
| `1b6e21f` | perf: a lazy picture far from what shows is asked for when scrolling brings it near, not when the page loads or is laid out |
| `1d3857f` | perf: style, class and id written over and over are written where they are |
| `1e6adec` | memory collected under a call: a stack is read at every byte, since locals smaller than a word put those after them off the boundary and an array of arguments could be taken while still in use |
| `20556a9` | build: dependencies by name and version, none by a local path |
| `233624f` | perf: each collection's pause is kept, the longest and how many of each length, not only the time all of them took |
| `2a07905` | perf: a page is parsed, shown and its scripts run while it comes |
| `2b57464` | perf: connections are kept for the next request to the same origin, and <link rel=preconnect> opens one ahead |
| `2ed65d8` | perf: the compiled-script cache is trimmed in two reads of its directory, scripts found by their key's hash and the oldest chosen at once |
| `2f507ec` | perf: gradients from a packed ramp, and a canvas one without a call per pixel |
| `32f3da5` | perf: a block of lines that stays as big is laid out again by itself |
| `39d527b` | perf: keeping a page's boxes across a restyle takes styling's word that a style lays out the same |
| `3b11b96` | perf: a big still picture keeps its file and lets its pixels go once the card has them, making them again for whatever asks after |
| `3d0e8b3` | perf: typing into a field lays out and paints nothing of the page unless a rule reads [value] or :empty or the page's script changed something |
| `467fb96` | perf: a picture far bigger than its box goes to the card at twice the box's size, and again bigger when the box grows |
| `46caf87` | perf: an event of a type nobody listens for is not made and sent through every ancestor, and on-names are made once per type |
| `4810ca4` | night: tasks, progress and report for the bounded performance fixes |
| `4a22202` | perf: a display list command holds only what its kind needs: 288 -> 192 bytes |
| `4dcc907` | perf: on a page with :has(), a change styles only what it flips and what follows from that |
| `4ee651b` | async runs when it comes, defer after those in their turn |
| `4f2edeb` | perf: a frame of something moving copies the list only when it cannot say where it changed, the hit list keeps its memory between paintings, and pictures that changed are found among the list's pictures only |
| `4f4a2fe` | perf: a page's script runtime, its heap and its code are given back when the page goes |
| `55ba60b` | perf: what a picture's sizes comes to is kept by its text and the window, not read again for each picture at each layout |
| `5613970` | perf: painting part of a page looks only at the commands in the bands it covers |
| `5a63d26` | perf: compiled WebAssembly keeps its stack and locals in variables |
| `60c2dfc` | perf: what changes size inside flex, grid, tables or columns is laid out with the box around it |
| `658d3d8` | perf: getElementById asked again of an unchanged tree answers from an index of its ids, and querySelectorAll finds every match, past 16384, with nothing allocated for a buffer |
| `679fc48` | perf: blocks put in or taken out are laid out with their neighbours only |
| `68890fc` | perf: an opaque canvas is made ready for the window with vector instructions |
| `6b7488c` | perf: the first block of its parent is laid out in part too |
| `6f93b96` | night: an unchanged hint is not repainted or reshaped, a field is read only when its text changed, and one sheet pass serves getComputedStyle |
| `70c268b` | perf: a hot WebAssembly function is compiled to native code beside the page |
| `720ed6e` | perf: pages with shadow trees or container queries are styled and laid out in part too |
| `72e274e` | perf: answers that say they stay good are not asked for again, and a page gone back to comes from what was kept |
| `74211c7` | night: record post-commit verification |
| `80c9b7f` | perf: a line of text has four places to be kept in; the caches of lines and pictures are tested |
| `814e402` | perf: an image is found by its address's hash, and an <img> keeps its own watch, instead of lists gone through for each |
| `8449aa4` | perf: a frame that only turns things writes their matrices into the list instead of painting it all |
| `84e050a` | perf: scripts that wait for one before them are compiled meanwhile |
| `859c1a9` | perf: pictures are decoded on the threads that fetch them, one decoder at a time, and a data: picture met while laying out or painting is decoded after |
| `8b83923` | perf: a block of lines that changes height moves what is under it, and no more is laid out |
| `9506b15` | perf: generations, and marking a little at a time, with the system's write tracking as barrier |
| `98840c1` | perf: a page's pictures are asked for while its sheets are still coming |
| `a0ef555` | perf: a script measuring the page lays it out without painting, what is then shown is painted from that layout, an element's box is found without walking the boxes, and the sheets are not looked for in the whole document at every ask |
| `aa99bec` | translateZ, scaleZ, perspective and matrix3d are transforms too, flat on the page: a rule that uses one is no longer dropped whole, as YouTube's open menu drawer was |
| `b16acc7` | perf: what is at a point is looked for among the painted items in its band of the page, not all of them |
| `b701cae` | perf: document.all, the title element and document.styleSheets are kept while the tree does not change |
| `b772cfa` | perf: a canvas is made ready for the window two pixels at a time |
| `bf4be01` | perf: a cell or a flex row's item that asks for the same is laid out alone |
| `c9f3105` | perf: scripts run in order as they come, not when all have |
| `cc4d68e` | perf: what a person does styles only the part it reaches and lays nothing out when only paint changes; thousands of tiles are one command that loses none |
| `cd29252` | the parser can stop where its input ran out and go on |
| `d1d08cf` | perf: an element like the one before it takes its style |
| `d451bd7` | perf: what :has() finds under an element is kept for the rest of a styling, so each part of the page is looked under once |
| `d45ba81` | perf: a canvas sends the window only the part drawn on since it last did; what the first scripts change is no longer lost when the load event follows them |
| `d8ad98e` | perf: a drawing is drawn again when what it is made of changed and not otherwise, a document is looked through for an iframe once per change, kept textures are found near their key, and laid-out runs have two places each |
| `da15c8b` | perf: after a part of the page is styled, animations look at that part and what already moves, not at every element |
| `daa9115` | perf: a long word is broken by doubling and halving instead of measuring every length, and a text command's text is hashed once |
| `daacb20` | document.write goes where the script is |
| `db817bf` | fix: an animation that ends while it is being looked at still says so |
| `e667616` | perf: :nth-*() answer from the sibling before, many matches are merged instead of insertion-sorted, a style attribute is parsed once per styling of all of it, and var() among thousands of custom properties is found by name |
| `f33d045` | Web Animations: el.animate, Animation, KeyframeEffect and the timeline, values written over a page's rules; computed numbers to four places and alpha as short as it goes; setProperty with a priority; a handler in its place among the listeners |
| `f467959` | perf: eval and new Function reuse the stack the last one ran on |
| `f601581` | perf: a regular expression that would go back without end remembers where it failed |
| `f6f35f4` | perf: a regular expression that would go back without end stops with a RangeError after fifty million tries, instead of holding the page |
| `f847af7` | perf: el.style.x set to what it is writes nothing, and another value goes where the declaration was |
| `ce118ac` | perf: a change of look or of a part of the layout writes again only what it changed in the list |
