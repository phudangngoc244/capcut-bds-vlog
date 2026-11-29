// Search the effect catalog by (part of) its Vietnamese title.
// usage: node find_effect.js <kind> [text]     kind: trans | in | out | loop | vin | vout | vgroup
//   e.g. node find_effect.js out "mờ"     node find_effect.js trans
const { CATALOG } = require('../lib/capcut');
const [kind, q] = process.argv.slice(2);
const K = { trans: [19], in: [18, 'in'], out: [18, 'out'], loop: [18, 'loop'], vin: [13, 'video_in'], vout: [13, 'video_out'], vgroup: [13, 'video_group'] }[kind];
if (!K) { console.log('usage: node find_effect.js trans|in|out|loop|vin|vout|vgroup [text]'); process.exit(1); }
const norm = s => (s || '').normalize('NFC').toLowerCase();
const r = CATALOG.filter(e => e.type == K[0] && (!K[1] || e.anim === K[1]) && (!q || norm(e.title).includes(norm(q))));
console.log(r.map(e => (e.vip ? '[PRO] ' : '      ') + e.title + '   (' + e.id + ')').join('\n'));
console.log(r.length + ' results' + (r.some(e => e.vip) ? ' — [PRO] needs a CapCut Pro account to export' : ''));
