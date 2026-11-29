// Scan a footage folder: write media.json (duration, size, audio) and contact-sheet thumbnails for choosing shots.
// usage: node probe_footage.js "<footage dir>" "<work dir>" [--no-thumbs]
//   <work dir>/media.json, <work dir>/thumbs/<clip>_NN.jpg (labelled with clip name + second)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const [dir, work] = process.argv.slice(2);
if (!dir || !work) { console.log('usage: node probe_footage.js "<footage dir>" "<work dir>" [--no-thumbs]'); process.exit(1); }
const thumbs = !process.argv.includes('--no-thumbs');
const VID = /\.(mov|mp4|m4v|mkv|avi)$/i, IMG = /\.(jpe?g|png|heic|webp)$/i;
const FONT = 'C\\:/Windows/Fonts/arial.ttf';   // drawtext needs an explicit fontfile (crashes without one)
fs.mkdirSync(work + '/thumbs', { recursive: true });
const media = fs.existsSync(work + '/media.json') ? JSON.parse(fs.readFileSync(work + '/media.json', 'utf8')) : {};
for (const f of fs.readdirSync(dir).sort()) {
  if (!VID.test(f) && !IMG.test(f)) continue;
  const p = path.join(dir, f).replace(/\\/g, '/'); const name = f.replace(/\.\w+$/, '');
  const j = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height:stream_side_data=rotation:stream_tags=rotate', '-of', 'json', p], { encoding: 'utf8' }));
  const v = j.streams.find(s => s.codec_type === 'video') || {};
  let w = v.width, h = v.height;
  const rot = Math.abs(+((v.side_data_list || []).find(x => x.rotation !== undefined) || {}).rotation || +(v.tags || {}).rotate || 0);
  if (rot === 90 || rot === 270) [w, h] = [h, w];
  const isImg = IMG.test(f);
  media[name] = { path: p, type: isImg ? 'photo' : 'video', dur: isImg ? 0 : +(+j.format.duration).toFixed(4), w, h, audio: j.streams.some(s => s.codec_type === 'audio') };
  if (thumbs) {
    const d = media[name].dur; const n = isImg ? 1 : d > 40 ? 12 : 6;
    for (let i = 0; i < n; i++) {
      const t = isImg ? 0 : d * (i + 0.5) / n;
      const out = `${work}/thumbs/${name}_${String(i).padStart(2, '0')}.jpg`;
      try {
        execFileSync('ffmpeg', ['-v', 'error', '-y', ...(isImg ? [] : ['-ss', String(t)]), '-i', p, '-frames:v', '1', '-vf',
          `scale=-2:320,drawtext=fontfile='${FONT}':text='${name} ${Math.round(t)}s':fontcolor=yellow:fontsize=18:box=1:boxcolor=black@0.6:x=4:y=4`, out]);
      } catch (e) { console.warn('thumb failed', name, t); }
    }
  }
  console.log(name.padEnd(14), media[name].type, String(media[name].dur).padStart(8) + 's', w + 'x' + h, media[name].audio ? 'audio' : '');
}
fs.writeFileSync(work + '/media.json', JSON.stringify(media, null, 1));
console.log('→', work + '/media.json', Object.keys(media).length, 'items');
