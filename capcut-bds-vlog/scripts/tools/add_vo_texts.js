// Step 1 of the TTS workflow: put each voice-over line as a small text clip on a track "VO_TTS"
// (from 100 s on, 12 s apart) so all lines can be selected at once in CapCut and read with one voice.
// usage: node add_vo_texts.js "<CapCut project>" <vo_lines.js|json>
//   vo_lines: [{ id: 'v1', text: '…' }, …]   — keep each line short (one breath, ≤ ~6 s spoken)
const path = require('path');
const crypto = require('crypto');
const io = require('../lib/draftio');
const env = require('../lib/env');
const [proj, linesFile] = process.argv.slice(2);
if (!proj || !linesFile) { console.log('usage: node add_vo_texts.js "<project>" <vo_lines.js>'); process.exit(1); }
const dir = io.projectDir(proj);
const j = io.read(dir);
const lines = require(path.resolve(linesFile));
const uid = () => crypto.randomUUID().toUpperCase(); const clone = o => JSON.parse(JSON.stringify(o));
const tpl = require(env.ASSETS + '/template_draft.json');
const segT = tpl.tracks.find(t => t.type === 'text').segments[0];
const matT = tpl.materials.texts.find(m => m.id === segT.material_id);
j.tracks = j.tracks.filter(t => t.name !== 'VO_TTS');
const tr = { id: uid(), type: 'text', segments: [], flag: 0, attribute: 0, name: 'VO_TTS', is_default_name: false };
const FONT = env.fontPath('SVN-Helvetica Neue Bold.ttf');
const START = 100;
lines.forEach((l, i) => {
  const m = clone(matT); m.id = uid(); const t = l.text.normalize('NFC');
  m.content = JSON.stringify({ styles: [{ fill: { alpha: 1, content: { render_type: 'solid', solid: { alpha: 1, color: [1, 1, 1] } } }, font: { id: '', path: FONT }, range: [0, t.length], size: 6 }], text: t });
  m.font_size = 6; m.line_max_width = 0.85; j.materials.texts.push(m);
  const s = clone(segT); s.id = uid(); s.material_id = m.id; s.extra_material_refs = [];
  s.target_timerange = { start: Math.round((START + i * 12) * 1e6), duration: 8e6 };
  s.clip.scale = { x: 1, y: 1 }; s.uniform_scale = { on: true, value: 1 }; s.clip.transform = { x: 0, y: -0.8 }; s.clip.rotation = 0;
  tr.segments.push(s);
});
j.tracks.push(tr);
j.duration = Math.max(j.duration, Math.round((START + lines.length * 12) * 1e6));
const b = io.write(dir, j);
console.log(`added ${lines.length} VO texts from ${START}s (track VO_TTS). backup: ${b}
Next in CapCut: open project → select all VO_TTS clips → right panel "Chuyển văn bản thành giọng nói" → pick voice → "Bắt đầu đọc" → Ctrl+S → close editor → run collect_tts.js`);
