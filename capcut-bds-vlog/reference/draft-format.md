# CapCut 9.x draft format (what the builder relies on)

- Project folder: `<drafts root>/<project name>/` — drafts root is `currentCustomDraftPath` in
  `%LOCALAPPDATA%/CapCut/User Data/Config/globalSetting` (default `.../User Data/Projects/com.lveditor.draft`).
- Files written (identical JSON): `draft_content.json`, `draft_content.json.bak`, `template-2.tmp`, and the same three inside
  `Timelines/<uuid>/`. Plain JSON, not encrypted (CapCut 9.9). `draft_meta_info.json` does not need updating.
- Times are microseconds. `segment.source_timerange` (in the media) and `target_timerange` (on the timeline);
  target duration = source duration / speed. Speed is set both in `segment.speed` and in the referenced `speeds` material.
- Each video segment references (extra_material_refs): speed, placeholder_info, canvas, sound_channel_mapping, material_color,
  vocal_separation, optional transition, optional material_animations. Audio: speed, placeholder_info, sound_channel_mapping,
  vocal_separation, optional audio_fade. Text: one material_animations.
- Transition material sits on the segment **before** the cut, `is_overlap: true`, `duration` µs; path `<cache>/effect/<id>/<md5>` —
  if missing CapCut downloads it by `effect_id` on open.
- material_animations.animations[]: `type` in/out/loop (text) or in/out/group (video, catalog anim `video_*`), `start` (out = segDur − dur), `duration`.
- Text material: `content` = JSON `{styles:[{fill, strokes?, shadows?, font:{path}, size, range:[0,len]}], text}`;
  `check_flag` 7 | 8 (stroke) | 32 (shadow). Position `clip.transform` x/y in −1…1 (y up), `clip.scale`, `clip.rotation` degrees.
  Visual width ≈ em_width(font) × kpx × scale px on a 1080-wide canvas (kpx 70 for SVN Helvetica Neue, 97 for SVN Mercury Script).
- Layering = order of `tracks[]` (first = bottom). The builder orders: main video, overlay video, back texts, cut-out video, front texts, audio.
- Photo: video material `type: 'photo'`, duration 10800000000. Blurred background: canvases material `type: 'canvas_blur', blur: 0.375`.
- Background removal: video material `matting.flag = 3`, `matting.path = <project>/matting/<hash>` (mask per source file).
- TTS audio material: `type: 'text_to_audio'`, path `##_draftpath_placeholder_<uuid>_##/textReading/<file>.wav` (relative to the project),
  `tone_type` voice name, `tone_speaker`, `resource_id`. Set `text_id: ''` when the helper text is removed.
- Local audio (SFX/music): audios material with `path` to any mp3, `type: 'music'`, `category_name: 'local'`.
- Effect catalog source: `<cache>/ressdk_db/*/rp.db`, table `http_cache` (JSON panel responses); types 19 transition, 18 text anim, 13 video anim.
- CapCut AI generations live encrypted in `<project>/ai_material/` — download them from the UI instead.
