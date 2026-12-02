# Style rules and lessons (Solar Park 902, Nov 2026)

## Look & pacing (vertical TikTok real-estate vlog)
- 9:16, 1080×1920, 60–90 s. Cuts every 1.5–3.5 s on B-roll, longer (4–7 s) on presenter shots. All clip audio muted (vol 0) when a
  voice-over is used; keep clip audio only for real on-camera speech you want (then don't overlap TTS on it).
- Voice-led editing: place VO lines first, then cut the picture to them. Small gaps 0.2–0.5 s between lines, ~0.15–0.7 s lead-in after a cut.
- Section structure that worked: hook (strong visual first — e.g. AI building drop — then presenter) → milestone/archive → coming back
  → procedure/handover → emotional moment (door opening) → ending (balcony/view, night shot fading out, big brand title).
- Only one archive photo? Use it 2–3 times with different crops (`scale` 2–2.3, x/y offset) on a blurred background (`blur: true`),
  each with a camera shutter SFX.

## Text
- Three styles: `big` gold #FFC62E heavy with dark stroke (key word of the line, CAPS), `wh` white bold (lead-in phrase above),
  `sc` light-blue script, rotated −5…−6° (emotional tail). 2–3 texts per VO line, timed to word fractions with `at(id, f)`.
- Never let text overflow: the builder measures with the real font and caps width at 84 % of the frame. If `fitted` shows a big word
  below ~1.3 scale, shorten the text instead of accepting tiny letters. Long `wh` lines (> 25 chars) shrink too.
- Vary animations: the builder rotates through pools of in/out animations so consecutive texts never share an exit (the user
  disliked every text leaving with the same zoom-out). Use `loop: 'Nhịp tim'` / `'Nảy nhẹ'` for the single most important word.
- Big words **behind the presenter**: `back: true` + a `cutout()` copy of the same shot (same source range, offset +0.3 s, ending 0.3 s
  before the cut) on the cut-out track, then **Xoá tự động** in CapCut. Put back-text at `layout.presenter(headY).big` so it sits
  behind the head/shoulders, small text above, script below. Never put front text over the face.
- On shots without a presenter use `layout.noPresenter` (upper-middle of frame).

## Audio
- Music: one track (CapCut "Inspiring Cinematic Story" bundled), 0.6 where there is no voice, ducked to 0.14 under voice
  (merged spans, 0.2 s before / 0.25 s after, 0.2 s fades), 0.6 s fade-in, 2.5 s fade-out.
- TTS voice volume 1.15. Vietnamese male voice that sounds good: **Chàng Trai Điềm Đạm** (tone_speaker ICL_uranus_vi_male_jtcf).
- SFX: whoosh/swish on every transition (vol 0.28–0.4, started 0.3–0.9 s before the cut), pop on big words, low impact for
  behind-presenter words, click on script words, shutter on photos, ding on a key number (apartment code), click on door opening,
  sparkle at the end, wind + boom + impact for the AI building drop (touchdown).

## AI building-drop shot
- Take an end frame of the real building from the footage (same angle as the presenter shot that follows), generate an "empty lot"
  version with CapCut AI image (edit-with-reference; keep camera angle, remove all buildings), then CapCut AI video with first frame =
  empty lot, last frame = real building, model **Seedance 2.0 Fast** (≈ 65 credits; Seedance 2.5 costs 480–1180).
- Prompt that worked (English): "Cinematic real-estate shot, locked-off camera, low angle looking up. It starts on an empty dirt lot under
  a bright blue sky. Suddenly a massive modern high-rise apartment tower drops straight down from the sky at high speed, slams into the
  ground with a heavy impact, the camera shakes slightly, a burst of dust spreads out along the ground and quickly settles, revealing the
  finished tower, its lobby, palm trees and the white sculpture exactly as in the final frame. Photorealistic, natural daylight, no text, no people."
- In the edit, slow the touchdown (0.45–1.05 s at speed 0.6), show the brand title right after touchdown, and do not reveal the building
  earlier in the video (no tilt-up of the tower before the drop).

## Using real on-camera speech instead of TTS/recordings
When a shot already has the presenter speaking the script on camera (check `tools/transcribe.js` output for real sentences, not the
"subscribe…" hallucination), prefer its own audio over TTS or a separate recording:
- Give that `main()` call `vol: 1` (not the default 0) so the clip's own sound plays.
- Don't cut away to other footage mid-sentence — split the AUDIO path (another take, a cutaway) only if you can also pull the
  original clip's audio out as its own continuous layer; otherwise keep ONE continuous shot for the whole line, like any other sync-sound take.
- `vo()`/`at()` assume a line's duration comes from `tts`/`recordings.json`; a real-audio line doesn't have that, so just use the
  clip's own start time (the `main()` return value) as a local offset and add the transcript's own timestamps directly:
  `text(clipStart + 1.2, clipStart + 2.4, 'GẮN BÓ', 'big', ..., { back: true })`. `cutout()` for a back-text word takes the same
  offsets. Re-running transcribe.js after any trim keeps these timestamps accurate.

## Speeding up a recorded voice line
`ffmpeg -af atempo=1.2` (range 0.5–2.0, chain two calls to go further) shortens a line while keeping pitch natural — verify with
`transcribe.js` that it still transcribes the same text. Since every cut tied to that line is driven by `V[id].s/.e`, re-running
build.js with the new (shorter) duration in recordings.json automatically pulls in every dependent main()/mainUntil()/text() call —
no manual re-timing needed, just re-build and skim the printed summary for anything that went too short or negative.

## Manual background-removal touch-ups: don't attempt via computer-use
CapCut's "Xóa tuỳ chỉnh" (custom/manual brush) mode under Xoá nền needs continuous mouse-feedback (seeing the brush cursor and the
live mask as you drag) that a screenshot-then-act loop can't reliably provide — a single blind drag on the preview canvas triggered
an unrelated transform/duplicate instead of painting, with no visible confirmation the right tool was even armed. If "Xoá tự động"
leaves visible errors (common on dark clothing against a dark background), don't try to brush-correct it yourself: name the exact
clip and timestamp to the user and let them fix it in the UI, where they get the real-time feedback this needs. Always verify with
`git diff`-style re-opening (or just re-run check_draft.js) that an aborted attempt didn't get saved — close CapCut without Ctrl+S if unsure.

## Several sentences in one recorded take
A single recording often reads a whole paragraph (sảnh + lễ tân, or bếp + điều hòa + vệ sinh). Don't split it into separate
recordings — keep it one `clipAudio()` slice (one continuous take, one audio asset) and add a `"lines":[{s0,s1,text}]` array to its
`recordings.json` entry, times in the **same time-base as the file itself** (i.e. already divided by the speed factor, matching
`s0`/`s1`). Then `rvo(id, atTime)` returns `{end, lines:[{s,e,text}]}` with each line's absolute timeline position, so you can cut the
picture and place a label on each sentence while the voice keeps running underneath, unbroken, across all the cutaways.

## When the script changes shape, rebuild the section outright
A revised script rarely just swaps sentences — it reshapes whole sections (a milestone section can vanish, an amenities tour can appear
in its place). Don't try to patch the old section's structure to fit; delete it and write the new section fresh against the new
recordings, re-picking footage from scratch for each line. Carry forward only what still matches 1:1 (e.g. the hook and "trở lại"
real-camera audio, if the new script still says the same thing there). Drop every recording/material the new script no longer uses —
don't leave old `rXX` entries around "just in case".
- When the user hands you one specific new footage file for one specific new line, look at what that clip actually shows before
  picking a spot for it — it's usually an exact, obvious match (a clip of someone signing papers, given alongside a line about also
  being a buyer, is the signing itself — use the whole clip, don't go hunting for something else).

## If text feels cluttered or "crowds the face"
This is almost always a *count* problem before it's a *position* problem. First cut: one standout word per beat, not one per clause —
drop the small lead-in and script-tail captions around it entirely for that stretch (the spoken line alone carries the rest; a dense
run of word → BIG WORD → word → BIG WORD → script in 7–8 s is the complaint, not any single word's placement). Only after thinning it
out, if a `back:true` word still sits too close to the face in that particular shot, nudge its own `y` down (e.g. `layout.presenter(h).big - 0.25`
for that call only) rather than changing the shared `layout.presenter` default, since the right offset depends on where the head sits
in that specific shot.

## Transition length, scaled to the clip
`autoTdur(clipDurationSeconds)` in capcut.js is now the default `tdur` whenever a transition is requested without one: ~35% of the
clip's own on-screen length, clamped to 0.35–1.0 s. A long clip reads calmer with a full 1 s cross-cut; a 1.5 s clip would lose most of
itself to a 1 s transition, so it's capped down automatically. Pass an explicit `tdur` only to override this per cut.

## Pitfalls met
- Music bed shorter than the video: `E.music()` now loops the track from its start rather than requesting an out-of-range
  source position (which CapCut would reject). Still prefer a music file at least as long as the video when one is available.
- Don't leave the editor open across a turn boundary — if you reinstall the draft while the project is still open in CapCut,
  the stale in-memory version can get written back over your new file on its next autosave. Fully close CapCut
  (`taskkill /F /IM CapCut.exe /T`) before `install_draft.js`, and again after any verification pass in the UI, before ending the turn.
- CapCut overwrites the draft when the editor closes → write only with the editor closed; reopen to see changes.
- Clip durations: use media.json (ffprobe); `mainUntil` clamps to the clip's real length.
- Footage 2052×3560 is slightly wider than 9:16 → builder auto-scales near-9:16 clips to cover (no black bars).
- Whisper on silent clips hallucinates; ffmpeg's whisper filter path parser breaks on `E:` → run from the model folder with relative paths,
  output `-f null NUL` on Windows. drawtext crashes without `fontfile=`.
- Ripple-inserting into an existing draft (shifting segments) is error-prone — e.g. the music must also shift `source_timerange.start`
  or it repeats. Rebuilding the whole draft from build.js is simpler and repeatable.
- TTS reads numbers/English oddly: write "2 năm", brand names as pronounced ("Sola Park"). Check durations in tts.json; the voice is faster
  than a human, so the script usually needs ~20–30 % trimming, not more.
- No footage for something the script says (e.g. receiving keys)? Use the closest real moment (standing at the door, opening it) and tell the user.
- Windows focus: the Claude app or Explorer can steal focus between computer-use steps; re-focus CapCut (click its title bar or open_application) before keys.
- CapCut's Save dialog sometimes ignores Enter after typing a path → Ctrl+A, type the full path, click Save.
