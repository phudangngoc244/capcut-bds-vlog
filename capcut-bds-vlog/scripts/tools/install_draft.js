// Install a generated draft into a CapCut project (backs up the current one first).
// usage: node install_draft.js "<CapCut project name or folder>" <draft.json> [backupDir]
const fs = require('fs');
const io = require('../lib/draftio');
const [proj, file, backupDir] = process.argv.slice(2);
if (!proj || !file) { console.log('usage: node install_draft.js "<project>" <draft.json> [backupDir]'); process.exit(1); }
const dir = io.projectDir(proj);
const draft = JSON.parse(fs.readFileSync(file, 'utf8'));
// keep the project's own identity fields so CapCut treats it as the same project
const cur = io.read(dir);
for (const k of ['id', 'name', 'create_time']) if (cur[k] !== undefined) draft[k] = cur[k];
// carry over background removal: CapCut's mask is stored per source file (<project>/matting/<hash>), so a rebuilt
// cut-out clip of the same file can reuse it. Cut-out track = any video track placed above a text track.
const crypto = require('crypto');
const done = {}; for (const v of cur.materials.videos || []) if (v.matting && v.matting.flag && v.matting.path) done[v.path] = v.matting;
let seenText = false, carried = 0, todo = 0;
const vids = {}; for (const v of draft.materials.videos) vids[v.id] = v;
for (const t of draft.tracks) {
  if (t.type === 'text') seenText = true;
  if (t.type !== 'video' || !seenText) continue;
  for (const s of t.segments) {
    const v = vids[s.material_id];
    if (done[v.path]) { v.matting = Object.assign(JSON.parse(JSON.stringify(done[v.path])), { custom_matting_id: crypto.randomUUID().toUpperCase() }); carried++; } else todo++;
  }
}
const b = io.write(dir, draft, { backupDir });
console.log('backup  ', b);
console.log('written ', io.draftFiles(dir).join('\n         '));
console.log('duration', (draft.duration / 1e6).toFixed(2) + 's');
console.log(`cut-outs: ${carried} reuse an existing background-removal mask, ${todo} still need "Xoá nền → Xoá tự động" in CapCut`);
