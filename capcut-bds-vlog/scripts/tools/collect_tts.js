// Step 2 of the TTS workflow: after CapCut generated speech for the VO_TTS texts, collect the
// text_to_audio materials (+ exact durations) into tts.json for the builder.
// usage: node collect_tts.js "<CapCut project>" <out tts.json> [vo_lines.js]
//   With vo_lines, each audio is matched to its line by the text it was generated from; otherwise by time order (v1, v2…).
const fs = require('fs');
const path = require('path');
const io = require('../lib/draftio');
const [proj, out, linesFile] = process.argv.slice(2);
if (!proj || !out) { console.log('usage: node collect_tts.js "<project>" <tts.json> [vo_lines.js]'); process.exit(1); }
const dir = io.projectDir(proj);
const j = io.read(dir);
const am = {}; for (const a of j.materials.audios) am[a.id] = a;
const txt = {}; for (const m of j.materials.texts) { try { txt[m.id] = JSON.parse(m.content).text.normalize('NFC'); } catch (e) { } }
const segs = [];
for (const t of j.tracks) if (t.type === 'audio') for (const s of t.segments) if (am[s.material_id] && am[s.material_id].type === 'text_to_audio') segs.push(s);
segs.sort((a, b) => a.target_timerange.start - b.target_timerange.start);
const lines = linesFile ? require(path.resolve(linesFile)) : null;
const res = segs.map((s, i) => {
  const mat = am[s.material_id];
  let id = 'v' + (i + 1);
  if (lines) {
    // 1) exact helper-text match, 2) CapCut's short name ("Có một dự ..."), 3) same position
    const pre = (mat.name || '').replace(/\.\.\.$/, '').trim().normalize('NFC');
    const l = lines.find(l => l.text.normalize('NFC') === txt[mat.text_id])
      || (pre && lines.filter(l => l.text.normalize('NFC').startsWith(pre)).length === 1 && lines.find(l => l.text.normalize('NFC').startsWith(pre)))
      || (segs.length === lines.length && lines[i]);
    if (l) id = l.id; else console.warn('no line matched for audio', i, mat.name);
  }
  const wav = mat.path.replace(/##_draftpath_placeholder_[^#]+_##/, dir);
  if (!fs.existsSync(wav)) console.warn('missing audio file', wav);
  return { id, dur: s.target_timerange.duration / 1e6, voice: mat.tone_type, mat };
});
fs.writeFileSync(out, JSON.stringify(res, null, 1));
console.log(res.length, 'TTS lines, voice', res[0] && res[0].voice, '\n' + res.map(o => o.id + ':' + o.dur.toFixed(2)).join(' '));
console.log('total', res.reduce((a, b) => a + b.dur, 0).toFixed(1) + 's →', out);
console.log('NOTE: tts.json only works for drafts installed into THIS project (the wav files live in its textReading/ folder).');
