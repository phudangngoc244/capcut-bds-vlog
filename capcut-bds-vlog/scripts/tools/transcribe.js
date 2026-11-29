// Transcribe Vietnamese speech in every clip with audio (ffmpeg 8+ "whisper" filter + whisper.cpp model).
// usage: node transcribe.js "<work dir>" [clipName ...]      (reads <work dir>/media.json, writes <work dir>/srt/<clip>.json)
// Silent / ambient clips make Whisper hallucinate ("Hãy subscribe cho kênh…", "Cảm ơn các bạn đã theo dõi") — ignore those.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const env = require('../lib/env');
const [work, ...only] = process.argv.slice(2);
if (!work) { console.log('usage: node transcribe.js "<work dir>" [clip ...]'); process.exit(1); }
if (!fs.existsSync(env.WHISPER)) { console.error('Whisper model missing: ' + env.WHISPER + ' — run setup.ps1'); process.exit(1); }
const media = JSON.parse(fs.readFileSync(work + '/media.json', 'utf8'));
fs.mkdirSync(work + '/srt', { recursive: true });
const modelDir = path.dirname(env.WHISPER), model = path.basename(env.WHISPER);
const HALLU = /subscribe|đăng ký kênh|theo dõi kênh|cảm ơn các bạn đã (xem|theo dõi)|ghiền mì gõ|like và share/i;
for (const [name, m] of Object.entries(media)) {
  if (!m.audio || m.type !== 'video' || (only.length && !only.includes(name))) continue;
  const tmp = `tr_${process.pid}.json`;
  // run from the model folder with relative paths: the filter's option parser chokes on "E:" drive colons
  try {
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', m.path, '-map', '0:a:0', '-vn', '-af',
      `aresample=16000,whisper=model=${model}:language=vi:queue=20:destination=${tmp}:format=json:use_gpu=true`, '-f', 'null', 'NUL'], { cwd: modelDir, stdio: ['ignore', 'ignore', 'pipe'] });
  } catch (e) { console.warn(name, 'ffmpeg failed:', String(e.stderr || e).slice(0, 300)); continue; }
  const raw = fs.existsSync(path.join(modelDir, tmp)) ? fs.readFileSync(path.join(modelDir, tmp), 'utf8') : '';
  fs.rmSync(path.join(modelDir, tmp), { force: true });
  const segs = raw.split(/\r?\n/).filter(Boolean).map(l => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean)
    .map(s => ({ s: +(s.start / 1000).toFixed(2), e: +(s.end / 1000).toFixed(2), text: (s.text || '').trim() }));
  fs.writeFileSync(`${work}/srt/${name}.json`, JSON.stringify(segs, null, 1));
  const txt = segs.map(s => s.text).join(' ');
  console.log(`${name}${HALLU.test(txt) ? '  [likely no real speech]' : ''}\n  ` + segs.map(s => `[${s.s}-${s.e}] ${s.text}`).join('\n  '));
}
