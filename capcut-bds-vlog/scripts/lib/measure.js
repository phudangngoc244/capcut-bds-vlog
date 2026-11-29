// Measures text in em units with the real font file, so titles can be auto-scaled to stay inside the 9:16 frame.
// CLI: node measure.js "<font file>" "<text>" [...]
const ot = require('opentype.js');
const fs = require('fs');
const { fontPath } = require('./env');
const cache = {};
function font(f) {
  if (!cache[f]) { const b = fs.readFileSync(fontPath(f)); cache[f] = ot.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }
  return cache[f];
}
function em(f, s) { const bb = font(f).getPath(s.normalize('NFC'), 0, 0, 1).getBoundingBox(); return { w: bb.x2 - bb.x1, h: bb.y2 - bb.y1 }; }
module.exports = { em };
if (require.main === module) for (let i = 2; i < process.argv.length; i += 2) console.log(process.argv[i + 1], JSON.stringify(em(process.argv[i], process.argv[i + 1])));
