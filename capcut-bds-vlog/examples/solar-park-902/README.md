# Example: Solar Park 902 (v2, voice-led, 80.8 s)

Files:
- `build.js`: the full edit (timeline, texts, audio). Start new edits from a copy.
- `media.json`: footage log from `probe_footage.js`, plus the hand-added AI clip `AI`.
- `vo_lines.js`: 16 voice-over lines trimmed from the user's script (sections hook / moc / trolai / nhannha / camxuc / ket).
- `tts.json`: collected CapCut TTS materials (voice "Chàng Trai Điềm Đạm"). Only valid for the CapCut project "Solar Park 902" on the
  original PC, because the wav files live in that project's textReading folder.

Structure and timings:

| Section | Time | Content |
|---|---|---|
| A | 0–4.6 | AI building drop (slow-motion touchdown) |
| B | 4.6–13.9 | Presenter in front of the tower, VO v1–v3 |
| C | 13.9–28.2 | Archive photo IMG_4067 ×3 crops on a blurred background, then views, VO v4–v6 |
| D | 28.2–39.0 | Coming back: tower, lobby, VO v7–v9 |
| E | 39.0–47.8 | Handover: welcome, desks, signing, sign, VO v10–v11 |
| F | 47.8–61.6 | Corridor, floor 9, at the door G3·0902, opening it, VO v12 |
| G | 61.6–80.8 | Balcony, view, night fade-out, VO v13–v16 |

Cut-outs (big words behind the presenter): 4009 @4.9, 4039 @28.5 and @31.7, 4019 @52.4, 4013 @65.3.

The edit was built in this order: AI clip made in CapCut AI, then `add_vo_texts`, then TTS in the UI, then `collect_tts`, then `build.js`, then `install_draft`, then Xoá tự động on the 5 cut-outs.
