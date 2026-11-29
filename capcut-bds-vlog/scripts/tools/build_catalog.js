// Rebuild assets/effects_catalog.json from CapCut's local resource cache (effect names → IDs).
// CapCut only caches panels you have opened: in the editor open Chuyển cảnh (transitions), Văn bản → Hoạt ảnh (In/Out/Loop)
// and Video → Hoạt ảnh, scroll a little in each, close CapCut, then run:  node build_catalog.js [--replace]
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');
const env = require('../lib/env');
const root = env.CACHE + '/ressdk_db';
const file = env.ASSETS + '/effects_catalog.json';
const out = {};
if (!process.argv.includes('--replace') && fs.existsSync(file)) for (const e of JSON.parse(fs.readFileSync(file, 'utf8'))) out[e.id] = e;
const before = Object.keys(out).length;
for (const d of fs.existsSync(root) ? fs.readdirSync(root) : []) {
  const f = root + '/' + d + '/rp.db'; if (!fs.existsSync(f)) continue;
  let rows; try { rows = new DatabaseSync(f, { readOnly: true }).prepare('select response_body from http_cache').all(); } catch (e) { continue; }
  for (const r of rows) {
    let j; try { j = JSON.parse(r.response_body); } catch (e) { continue; }
    const d2 = j.data || {}; const catName = {}; for (const c of (d2.categories || [])) catName[c.id || c.category_id] = c.name || c.category_name;
    const addIt = (it, cid) => {
      const c = it.common_attr; if (!c || !c.effect_id || ![13, 18, 19].includes(+c.effect_type)) return;
      let vip = false; try { vip = !!JSON.parse(c.extra || '{}').is_vip; } catch (e) { }
      const o = out[c.effect_id] || (out[c.effect_id] = { id: c.effect_id, title: c.title, type: c.effect_type, vip, md5: c.md5, anim: (it.text_animation || it.video_animation || {}).animation_type || (it.animation || {}).animation_type, cats: [] });
      if (cid && catName[cid] && !o.cats.includes(catName[cid])) o.cats.push(catName[cid]);
    };
    const cr = d2.category_resources || {};
    for (const cid in cr) for (const it of cr[cid].effect_item_list || []) addIt(it, cid);
    const walk = o => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach(walk); return; } if (o.common_attr) addIt(o, null); for (const k in o) walk(o[k]); };
    if (!d2.category_resources) walk(j);
  }
}
const all = Object.values(out);
fs.writeFileSync(file, JSON.stringify(all));
const c = {}; for (const e of all) c[e.type] = (c[e.type] || 0) + 1;
console.log(`catalog: ${all.length} effects (${all.length - before} new) — transitions ${c[19] || 0}, text anims ${c[18] || 0}, video anims ${c[13] || 0}`);
