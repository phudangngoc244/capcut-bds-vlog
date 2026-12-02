# Example: Solar Park 902 (v4, real recorded voice throughout, 89 s)

This is the build script as it stands after several rounds of real feedback — it's the best reference for the builder's
patterns, not a historical record (earlier v1–v3 revisions are gone; see `reference/workflow-notes.md` for what changed and why).

Files:
- `build.js`: the full edit. Start new edits from a copy; update the `require('C:/Users/.../capcut-bds-vlog/...')` path for the
  target machine's installed skill location.
- `media.json`: footage log from `probe_footage.js`, plus the AI building-drop clip and one hand-picked clip (`IMG_signing`)
  added because its content matched a specific new line in the script.
- `recordings.json`: real recorded voice lines (not TTS) — each entry is a slice (`s0`/`s1`) of a **full-length**, sped-up
  (`atempo=1.25`) original recording, so every clip stays draggable open in CapCut. Multi-sentence takes (e.g. "sảnh + lễ tân" in
  one breath) carry a `lines:[{s0,s1,text}]` array instead of a single `text`.

Structure (4-part script): Hook (building drop → presenter's own on-camera audio for the first lines → a hand-matched clip of
him signing a purchase form for "also one of the buyers") → Trở lại (second clip's own on-camera audio) → Trải nghiệm thực tế
(lobby/reception → elevator → opening the apartment door → kitchen/AC/bathroom brand call-outs → Smart Home → the view, each
line's own recording cut to matching footage) → Kết (closing line over the balcony, ending on a night skyline + brand title).

Two sections — the Hook and "Trở lại" — use the presenter's **own on-camera speech** (`main(name, s0, s1, { vol: 1, ... })`)
instead of a separate recording, because the real footage already had him saying that line; see "Using real on-camera speech
instead of TTS" in the workflow notes for the pattern (one continuous take, no cutting away mid-sentence, text synced to the
clip's own transcript timestamps).

Text is intentionally sparse: one or two standout words per beat, not one per clause — see "If text feels cluttered" in the
workflow notes for the rule this followed from direct user feedback. Transitions use the library's default (`autoTdur`): about
1 s on longer shots, automatically scaled down on short ones so a slower, gentler cut never swallows a brief cutaway.
