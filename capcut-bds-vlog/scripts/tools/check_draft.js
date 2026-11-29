// Sanity-check a CapCut project after installing / after the UI steps.
// usage: node check_draft.js "<CapCut project>"
// Reports: missing media/fonts/audio files, background-removal status of cut-out clips, TTS presence, track layout.
const fs = require('fs');
const io = require('../lib/draftio');
const dir = io.projectDir(process.argv[2] || '');
const j = io.read(dir);
const M = j.materials; const vid = {}; for (const v of M.videos) vid[v.id] = v; const aud = {}; for (const a of M.audios) aud[a.id] = a;
const fix = p => (p || '').replace(/##_draftpath_placeholder_[^#]+_##/, dir);
let problems = 0; const warn = s => { problems++; console.log('  ✗ ' + s); };
console.log('Project', dir, '—', (j.duration / 1e6).toFixed(2) + 's,', j.canvas_config.width + 'x' + j.canvas_config.height);
const missing = new Set();
for (const v of M.videos) if (v.path && !fs.existsSync(fix(v.path))) missing.add(v.path);
for (const a of M.audios) if (a.path && !fs.existsSync(fix(a.path))) missing.add(a.path);
for (const t of M.texts) if (t.font_path && !fs.existsSync(t.font_path)) missing.add('font ' + t.font_path);
missing.forEach(p => warn('missing ' + p));
let seenText = false;
j.tracks.forEach((t, i) => {
  const n = t.segments.length;
  let line = `  track ${i} ${t.type}${t.name ? ' "' + t.name + '"' : ''}: ${n} segs`;
  if (t.type === 'text') seenText = true;
  if (t.type === 'video' && seenText) {   // a video track above text tracks = cut-out presenter layer
    const st = t.segments.map(s => (s.target_timerange.start / 1e6).toFixed(2) + (vid[s.material_id].matting && vid[s.material_id].matting.flag ? '✓' : '✗'));
    line += '  cut-outs: ' + st.join(' ');
    t.segments.forEach(s => { if (!(vid[s.material_id].matting && vid[s.material_id].matting.flag)) warn(`cut-out at ${(s.target_timerange.start / 1e6).toFixed(2)}s has NO background removal → CapCut: select clip → Video → Xoá nền → Xoá tự động`); });
  }
  if (t.type === 'audio' && t.segments.some(s => aud[s.material_id] && aud[s.material_id].type === 'text_to_audio')) line += '  (voice-over)';
  if (t.name === 'VO_TTS') line += '  ← helper texts, removed when the final draft is installed';
  console.log(line);
});
console.log(problems ? `${problems} problem(s)` : 'OK — no problems found');
