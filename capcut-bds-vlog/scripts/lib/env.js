// Locates everything machine-specific: CapCut draft root, cache, fonts, whisper model.
// Order: environment variables > config.json (written by setup.ps1) > CapCut's own globalSetting > defaults.
const fs = require('fs');
const path = require('path');

const SKILL = path.resolve(__dirname, '..', '..');           // .../capcut-bds-vlog
const ASSETS = path.join(SKILL, 'assets');
const LOCAL = process.env.LOCALAPPDATA || path.join(require('os').homedir(), 'AppData', 'Local');
const slash = p => p && p.replace(/\\/g, '/');

let cfg = {};
try { cfg = JSON.parse(fs.readFileSync(path.join(SKILL, 'config.json'), 'utf8')); } catch (e) { }

function capcutGlobal() {
  const f = path.join(LOCAL, 'CapCut', 'User Data', 'Config', 'globalSetting');
  const out = {};
  try {
    for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^(\w+)=(.*)$/); if (m) out[m[1]] = m[2].replace(/\\\\/g, '\\');
    }
  } catch (e) { }
  return out;
}
const G = capcutGlobal();
const USERDATA = slash(process.env.CAPCUT_USERDATA || cfg.capcutUserData || path.join(LOCAL, 'CapCut', 'User Data'));
const DRAFTS = slash(process.env.CAPCUT_DRAFTS || cfg.draftsDir || G.currentCustomDraftPath || path.join(USERDATA, 'Projects', 'com.lveditor.draft'));
const CACHE = slash(process.env.CAPCUT_CACHE || cfg.cacheDir || G.currentCachePath || path.join(USERDATA, 'Cache'));

const FONT_DIRS = [path.join(LOCAL, 'Microsoft', 'Windows', 'Fonts'), 'C:/Windows/Fonts', path.join(ASSETS, 'fonts')].map(slash);
function fontPath(file) {
  for (const d of FONT_DIRS) { const p = d + '/' + file; if (fs.existsSync(p)) return p; }
  throw new Error('Font not found: ' + file + ' (install it or put it in assets/fonts)');
}

const WHISPER = slash(process.env.WHISPER_MODEL || cfg.whisperModel || path.join(SKILL, '..', 'models', 'ggml-large-v3-turbo.bin'));

module.exports = {
  SKILL: slash(SKILL), ASSETS: slash(ASSETS), USERDATA, DRAFTS, CACHE,
  EFFECT_CACHE: CACHE + '/effect/', MUSIC_CACHE: CACHE + '/music/',
  FONT_DIRS, fontPath, WHISPER, cfg,
  projectDir: name => DRAFTS + '/' + name,
};

if (require.main === module) console.log(JSON.stringify(module.exports, (k, v) => typeof v === 'function' ? undefined : v, 2));
