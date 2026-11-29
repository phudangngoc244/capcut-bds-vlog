// Read / back up / write a CapCut project's draft files.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const env = require('./env');

function projectDir(name) {
  const d = fs.existsSync(name) ? name : env.projectDir(name);
  if (!fs.existsSync(d + '/draft_content.json')) throw new Error('CapCut project not found: ' + d + '\nCreate the project in CapCut first (New project → close editor) or check the name.');
  return d.replace(/\\/g, '/');
}
// CapCut keeps identical copies in the project root and in Timelines/<id>/ (+ .bak and template-2.tmp)
function draftFiles(dir) {
  const out = [];
  const add = d => { for (const f of ['draft_content.json', 'draft_content.json.bak', 'template-2.tmp']) if (f === 'draft_content.json' || fs.existsSync(d + '/' + f)) out.push(d + '/' + f); };
  add(dir);
  const tl = dir + '/Timelines';
  if (fs.existsSync(tl)) for (const t of fs.readdirSync(tl)) if (fs.statSync(tl + '/' + t).isDirectory() && fs.existsSync(tl + '/' + t + '/draft_content.json')) add(tl + '/' + t);
  return out;
}
const read = dir => JSON.parse(fs.readFileSync(dir + '/draft_content.json', 'utf8'));
function capcutRunning() {
  try { return /CapCut\.exe/i.test(execSync('tasklist /FI "IMAGENAME eq CapCut.exe" /NH', { encoding: 'utf8' })); } catch (e) { return false; }
}
function backup(dir, backupDir) {
  const ts = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 23);
  const bd = (backupDir || dir + '/_claude_backups').replace(/\\/g, '/');
  fs.mkdirSync(bd, { recursive: true });
  const f = bd + '/draft_content_' + ts + '.json';
  fs.copyFileSync(dir + '/draft_content.json', f);
  return f;
}
function write(dir, draft, o = {}) {
  // CapCut overwrites the draft when the editor saves/closes, so the project editor must be closed (home screen is fine).
  if (capcutRunning()) console.warn('NOTE: CapCut is running — make sure this project is NOT open in the editor (home screen is OK).');
  const b = backup(dir, o.backupDir);
  const s = typeof draft === 'string' ? draft : JSON.stringify(draft);
  JSON.parse(s);
  for (const f of draftFiles(dir)) fs.writeFileSync(f, s);
  return b;
}
module.exports = { projectDir, draftFiles, read, write, backup, capcutRunning };
