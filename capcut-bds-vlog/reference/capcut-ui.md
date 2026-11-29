# Driving the CapCut desktop UI (Vietnamese UI, CapCut 9.9)

Coordinates change with monitor and window size — always take a screenshot first and find elements visually.
Load computer-use tools in one ToolSearch call, `request_access` for **CapCut** (and File Explorer if a file dialog is needed).
Ask the user not to touch CapCut while you operate it. Maximize the editor window. If the user has several monitors, use
`switch_display` to the one where CapCut is.

## Home screen / projects
- Home shows project thumbnails; click one to open the editor. New project: **Tạo dự án** (then close the editor at once so the folder exists;
  rename it on the home screen via the "…" on the thumbnail).
- Close the editor: the X at the top-right of the editor window → returns to home (CapCut saves the draft then). Ctrl+S saves without closing.
- After installing a draft with install_draft.js, open the project from home; CapCut downloads any missing transitions/animations (a few seconds).

## Timeline basics
- Timecode of the playhead is shown above the timeline (zoom on it to read). Click on the ruler to move the playhead; scale changes between
  sessions — calibrate px/s by clicking two points and reading the timecode.
- Track order on screen = layer order (top = front). Cut-out track sits above the "back" text tracks and below the front texts.

## Background removal (cut-outs)
Select the clip on the cut-out track → right panel **Video** tab → sub-tab **Xoá nền** → toggle **Xoá tự động**. A progress bar runs
(10–60 s per clip). Do it for each cut-out clip, then Ctrl+S. Verify with `check_draft.js` (flag ✓) and on the preview (words visible behind the head).

## Text-to-speech
1. `add_vo_texts.js` puts the lines on the track **VO_TTS** from 100 s on.
2. In the editor, select every clip on that track (click the first, Shift+click the last, or drag a box).
3. Right panel tab **Chuyển văn bản thành giọng nói** (Text to speech) → voice filter → Vietnamese / male → **Chàng Trai Điềm Đạm**
   (also OK: "Chàng trai – Nhẹ nhàng") → **Bắt đầu đọc**. Audio clips appear under the texts after a while.
4. Ctrl+S, close the editor, run `collect_tts.js`. The final build drops the helper texts and places the audio at the right times.

## SFX / music library
Left panel **Âm thanh** → **Hiệu ứng âm thanh** (SFX) or **Nhạc**; search box at the top; the download arrow on an item caches it into
`<CapCut cache>/music/<md5>.mp3` (find the newest file there to get it). Bundled SFX already cover the usual needs (assets/sfx/sfx.json).

## CapCut AI (image / video)
Left panel **AI** (or "Tạo bằng AI"): **Tạo hình ảnh bằng AI** and **Tạo video bằng AI**.
- Image: type the prompt, add a reference image (file dialog: Ctrl+A in the file-name box, type the full path, click Open), generate, download.
- Video: add frames ("+" → choose image): frame 1 = empty lot, frame 2 = real building. Dragging does not reorder frames — delete and
  re-add instead. Choose model **Dreamina Seedance 2.0 Fast**, 9:16, ~5 s, type the prompt, generate (a credit confirmation pops up —
  ask the user before spending credits the first time). When finished, right panel **Tác vụ tạo** → download icon → save as mp4 into the
  video project folder (generated media inside the project is encrypted, so always download).
- The first time, CapCut asks to accept AI terms — ask the user before clicking accept.

## Export (only if the user asks)
**Xuất** (top-right) → name, folder, 1080p, 30 fps, H.264 → Xuất. PRO effects/voices block export on a free account.
