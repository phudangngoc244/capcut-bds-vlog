---
name: capcut-bds-vlog
description: Edit vertical (9:16) real-estate / project vlogs directly inside CapCut desktop by generating the project's draft JSON — cut & trim footage, B-roll and archive photos, transitions, animated Vietnamese titles (big words behind the presenter via background removal, auto-fit so nothing overflows), CapCut text-to-speech voice-over with music ducking, SFX, and AI shots (e.g. a building dropping onto an empty lot). Use when the user asks to "dựng video", "edit trong CapCut", "dựng vlog bất động sản / nhận nhà / dự án", add TTS voice, SFX, text motion, or rebuild a CapCut project from a script.
---

# CapCut BĐS vlog builder

CapCut desktop (9.x, Windows) stores each project as plain JSON. This skill writes that JSON with a
builder library, then uses the CapCut UI (computer use) only for what has to run inside CapCut:
background removal, text-to-speech, CapCut AI generations, and the final listen/export.

Paths below: `SK` = this skill folder (the folder containing this file). Scripts need Node ≥ 22 (`node:sqlite`),
ffmpeg ≥ 8 with the `whisper` filter, and `npm install` done in `SK/scripts` (setup.ps1 does all of it).
Check the machine first: `node "SK/scripts/lib/env.js"` (prints the CapCut draft folder, cache, fonts, Whisper model).

Read before working:
- `reference/workflow-notes.md` — style rules (pacing, text, layering, SFX, ducking) and every pitfall met so far. **Read it every time.**
- `reference/capcut-ui.md` — where things are in the CapCut UI and how to drive it with computer use.
- `reference/draft-format.md` — draft JSON internals, only when changing the library.
- `examples/solar-park-902/build.js` — a complete, working edit. New edits start as a copy of it.

## Workflow

Ask once at the start (AskUserQuestion): permission to control CapCut via computer use (and that the user won't touch
CapCut while you operate it), target length (default 60–90 s), the CapCut project name. Work in a per-video work folder
inside the user's video project folder, e.g. `<video project>/_edit/` (not the skill folder, not a temp dir).

1. **Inputs.** Footage folder, sample/reference video, script. A Google Sheet script can be read via
   `https://docs.google.com/spreadsheets/d/<id>/export?format=xlsx` (shared link) and parsed with the `xlsx` package in `SK/scripts`.
2. **Log the footage.** `node SK/scripts/tools/probe_footage.js "<footage>" "<work>"` → `media.json` + `thumbs/*.jpg`
   (6–12 labelled frames per clip). Look at the thumbnails and write `<work>/shotlist.md`: clip → what is in it, good source ranges,
   whether the presenter talks/stands centered (cut-out candidate). AI or extra clips: add entries to media.json by hand.
3. **Find real speech.** `node SK/scripts/tools/transcribe.js "<work>"` (Whisper large-v3-turbo, Vietnamese). Only clips with real
   speech matter; ambient clips produce hallucinated "subscribe…" lines — ignore them.
4. **Study the sample video** (extract ~1 fps frames with ffmpeg, view a few): text sizes/colors/positions, cut rhythm, how titles move.
5. **Write the voice-over** `<work>/vo_lines.js` (`[{id:'v1', sec:'hook', text:'…'}]`) from the user's script: one breath per line
   (≈ 2–5 s spoken), trim/merge sentences so the VO fits the footage (rule of thumb: VO ≈ 70 % of the video length; the TTS voice reads
   ≈ 4.5 words/s). Keep brand names as the voice must say them (e.g. "Sola Park", not "Solar Park"). Tell the user what was cut.
6. **TTS (CapCut UI).** Project must exist in CapCut (create an empty one if needed, then close the editor).
   `node SK/scripts/tools/add_vo_texts.js "<project>" "<work>/vo_lines.js"` → open the project → select all clips on the
   `VO_TTS` text track → right panel **Chuyển văn bản thành giọng nói** → filter Vietnamese male → **Chàng Trai Điềm Đạm**
   (or what the user wants) → **Bắt đầu đọc** → wait → Ctrl+S → close editor →
   `node SK/scripts/tools/collect_tts.js "<project>" "<work>/tts.json" "<work>/vo_lines.js"` (exact durations).
7. **Optional AI shot** (e.g. building falls onto an empty lot): see `reference/capcut-ui.md` → CapCut AI. Save the mp4 into the
   video project folder and add it to media.json.
8. **Write `<work>/build.js`** (copy the example; adjust `require` paths to `SK/scripts/lib/capcut`). The timeline is voice-led:
   place `vo()` lines per section, then fill the main track with `main()/mainUntil()` so cuts land between VO lines; add `cutout()`
   copies of presenter shots, texts tied to VO fractions with `at(id, f)`, `music()`, `autoSfx()`, special `sfx()`.
   Run `node build.js "<work>/out_draft.json"`. Read the summary: `fitted` lists titles that were shrunk to fit the frame —
   if a big word shrank below ~1.3, shorten it.
9. **Install.** Editor must be closed (home screen OK): `node SK/scripts/tools/install_draft.js "<project>" "<work>/out_draft.json"`
   (auto-backup in `<CapCut project>/_claude_backups/`). Keep the work folder; rebuilding = edit build.js → build → install.
10. **Finish in CapCut.** Open the project. For every clip on the cut-out video track (the video track above the text tracks):
    select → **Video → Xoá nền → Xoá tự động**, wait for the progress to finish. Ctrl+S, close editor, then
    `node SK/scripts/tools/check_draft.js "<project>"` must report every cut-out ✓ and no missing files.
11. **Verify.** Reopen, scrub to key moments (titles, behind-presenter words, ending) and zoom the preview; check nothing overflows
    and the presenter's face is never covered. Ideally play through once with sound. Export is done by the user (Xuất → 1080p, 30 fps)
    unless they ask you to.

After the user's feedback, change build.js and reinstall. Manual tweaks made in the CapCut UI are lost on reinstall, but:
TTS audio is reused through tts.json, and install_draft.js copies the background-removal mask onto cut-outs of a file that was already
matted (it prints how many still need **Xoá tự động**; confirm with check_draft.js and by looking at the preview — this carry-over
has not been verified across every CapCut version; if a cut-out shows its background, just run Xoá tự động on it again).
If the user changed things by hand in CapCut, ask before reinstalling over them.

## Builder API (`SK/scripts/lib/capcut.js`)

```js
const { createEdit } = require('SK/scripts/lib/capcut');
const E = createEdit({ media, tts, assetDir /* SFX copied here */, canvas: {w:1080,h:1920}, styles?, inPools?, outPool?, transitions? });
E.main(name, s0, s1, { speed, trans /* name | null */, tdur /* default: auto, scaled to clip length */, blur /* photo on blurred bg */, scale, x, y, anims, vol, fit }) // → start time
E.mainUntil(name, s0, untilTime, opts)   // fill main track up to a timeline time
E.cutout(name, s0, s1, atTime, opts)     // presenter copy above back-texts (needs Xoá nền in UI)
E.overlay(name, s0, s1, atTime, opts)    // B-roll overlay track
E.vo(id, atTime) → end time;  E.V[id] = {s,e,d};  E.at(id, fraction) → time inside a VO line;  E.now() → main track end
E.clipAudio(key, s0, s1, atTime, vol, opts)  // an arbitrary slice of a longer file (real recording, kept full-length so it's draggable)
E.text(t0, t1, str, 'big'|'wh'|'sc', y, { back /* behind presenter */, scale, rot, x, inA, outA, loop, noSfx })
E.layout.presenter(headY) → {small, big, script} y-positions;  E.layout.noPresenter
E.music(key, { low: .14, high: .6, start })   E.autoSfx({ from })   E.sfx(key, t, vol, maxLen)
E.save(file)   // builds draft + copies used SFX to assetDir + prints summary
```
For a real recorded line (not TTS), write a small `rvo(id, atTime)` in build.js around `clipAudio` — see "Several sentences in one
recorded take" and "Using real on-camera speech instead of TTS" in `reference/workflow-notes.md` for the pattern (full file kept as
the asset with the sentence picked out via `s0`/`s1`, optionally a `lines` array for a multi-sentence take) and for when to use the
clip's own on-camera audio instead of a separate recording.
Media names = file names without extension (from media.json). SFX/music keys: `assets/sfx/sfx.json`
(swish, whoosh, whoosh2, wind, pop, click, ding, shutter, impact, boom, sparkle, music_inspiring); any absolute audio path also works
with `opts.audioDur[path]`. Effect names (transitions, text in/out/loop, video anims) are the Vietnamese CapCut titles:
`node SK/scripts/tools/find_effect.js out "mờ"`. Missing effects are downloaded by CapCut on open. `[PRO]` effects need CapCut Pro to export —
prefer free ones unless the user has Pro. If a name is missing, open that panel in CapCut once, quit, and run `tools/build_catalog.js`.
