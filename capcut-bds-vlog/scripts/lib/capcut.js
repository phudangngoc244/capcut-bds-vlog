// CapCut 9.x draft builder — generalized from the Solar Park 902 v2 edit.
// It builds a complete draft_content.json from a few calls: main-track clips with transitions,
// cut-out presenter copies, auto-fitted animated text (front of / behind the presenter), TTS voice-over,
// music with ducking under the voice, and SFX. Write the result with tools/install_draft.js.
//
//   const { createEdit } = require('<skill>/scripts/lib/capcut');
//   const E = createEdit({ media, tts, assetDir });
//   E.main('IMG_0001', 0.4, 3.2);  E.vo('v1', E.now() + 0.2);  E.text(t0, t1, 'TITLE', 'big', 0.12);
//   E.music('music_inspiring');  E.autoSfx();  E.save('out_draft.json');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const env = require('./env');
const { em } = require('./measure');

const clone = o => JSON.parse(JSON.stringify(o));
const uid = () => crypto.randomUUID().toUpperCase();
const us = s => Math.round(s * 1e6);
const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

const CATALOG = JSON.parse(fs.readFileSync(env.ASSETS + '/effects_catalog.json', 'utf8'));
const SFX_INDEX = JSON.parse(fs.readFileSync(env.ASSETS + '/sfx/sfx.json', 'utf8'));

// effect types in the catalog: 19 transition, 18 text animation (anim in/out/loop), 13 video animation (video_in/out/group)
function eff(type, title, anim) {
  const m = CATALOG.filter(e => e.type == type && e.title === title && (!anim || e.anim === anim));
  if (!m.length) throw new Error(`Effect not found: type ${type} "${title}" ${anim || ''} — search with tools/find_effect.js`);
  return m.find(x => !x.vip) || m[0];
}

// ---- default look (matches the sample TikTok real-estate vlog style)
const DEFAULT_STYLES = {
  big: { font: 'SVN-Helvetica Neue Heavy.ttf', color: '#FFC62E', stroke: '#4A2E00', sw: 0.06, size: 15, scale: 2.4, kpx: 70 },
  wh: { font: 'SVN-Helvetica Neue Bold.ttf', color: '#FFFFFF', sw: 0, size: 15, scale: 1.15, kpx: 70 },
  sc: { font: 'SVN-Mercury Script Bold.otf', color: '#A9DCFF', sw: 0, size: 15, scale: 1.9, kpx: 97 },
};
const DEFAULT_IN = {
  big: ['Đặt xuống', 'Rơi xuống', 'Bật vào đột ngột', 'Bùm xuất hiện', 'Bật nảy dựng đứng', 'Mờ thu phóng hiện ra'],
  wh: ['Lướt mờ', 'Hiện sang phải', 'Trượt hoạt hình', 'Bật văn bản', 'Kéo giãn tuần tự', 'Sóng hướng lên', 'Bay lên'],
  sc: ['Gõ chữ hiện ra từ giữa', 'Hé lộ dần', 'Mờ dần hiện ra', 'Hiện sang phải'],
};
const DEFAULT_OUT = ['Thổi bay', 'Kéo lên', 'Trượt xuống', 'Bay ra', 'Xoay ra', 'Mờ lệch', 'Văn bản kéo giãn', 'Rơi xuống', 'Mờ dần khi nhảy',
  'Bật nảy pop', 'Lau trượt mượt', 'Pixel kéo giãn', 'Mờ dần & trồi lên', 'Kéo trái', 'Siêu zoom', 'Hàng đợi trượt ra', 'Kéo xuống', 'Mờ dần biến mất'];
const DEFAULT_TRANS = ['Kéo vào', 'Lia phải', 'Làm mờ trượt', 'Trượt và làm mờ', 'Zoom nhịp', 'Làm mờ xuyên tâm', 'Thu phóng kéo', 'Nháy trắng', 'Kéo ra', 'Thu phóng trung tâm'];

// Vertical text positions (CapCut y: +1 top … -1 bottom). Presenter shots: words sit around the head height h.
const layout = {
  presenter: h => ({ small: h + 0.34, big: h + 0.10, script: h - 0.22 }),
  noPresenter: { small: 0.62, big: 0.45, script: 0.30 },
};

function createEdit(opts) {
  const media = opts.media;                     // name -> { path, dur, w, h, type: 'video'|'photo', audio }
  const W = (opts.canvas && opts.canvas.w) || 1080, H = (opts.canvas && opts.canvas.h) || 1920;
  const SAFE_W = (opts.safeWidth || 0.84) * W;
  const STY = Object.assign({}, DEFAULT_STYLES, opts.styles);
  const IN = Object.assign({}, DEFAULT_IN, opts.inPools);
  const OUT = opts.outPool || DEFAULT_OUT;
  const TR = opts.transitions || DEFAULT_TRANS;
  const tpl = JSON.parse(fs.readFileSync(opts.template || env.ASSETS + '/template_draft.json', 'utf8'));
  const EFF = env.EFFECT_CACHE;

  const M = tpl.materials;
  const base = {
    vseg: tpl.tracks[0].segments[0], tseg: tpl.tracks[1].segments[0], aseg: tpl.tracks[2].segments[0],
    video: M.videos[0], audio: M.audios[0], text: M.texts[0], trans: M.transitions[0],
    speed: M.speeds[0], ph: M.placeholder_infos[0], canvas: M.canvases[0], scm: M.sound_channel_mappings[0],
    color: M.material_colors[0], vsep: M.vocal_separations[0], anim: M.material_animations[2],
  };
  const mats = {}; for (const k in M) mats[k] = Array.isArray(M[k]) ? [] : M[k];
  if (!mats.audio_fades) mats.audio_fades = [];
  const add = (kind, obj) => { mats[kind].push(obj); return obj.id; };

  function common(kinds, o = {}) {
    const refs = [];
    for (const k of kinds) {
      if (k === 'speed') refs.push(add('speeds', Object.assign(clone(base.speed), { id: uid(), speed: o.speed || 1 })));
      if (k === 'ph') refs.push(add('placeholder_infos', Object.assign(clone(base.ph), { id: uid() })));
      if (k === 'canvas') refs.push(add('canvases', Object.assign(clone(base.canvas), { id: uid() }, o.blur ? { type: 'canvas_blur', blur: 0.375 } : {})));
      if (k === 'scm') refs.push(add('sound_channel_mappings', Object.assign(clone(base.scm), { id: uid() })));
      if (k === 'color') refs.push(add('material_colors', Object.assign(clone(base.color), { id: uid() })));
      if (k === 'vsep') refs.push(add('vocal_separations', Object.assign(clone(base.vsep), { id: uid() })));
    }
    return refs;
  }
  function info(name) { const m = media[name]; if (!m) throw new Error('Unknown media "' + name + '" — add it to media.json'); return m; }
  function videoMaterial(name) {
    const m = info(name), v = clone(base.video);
    v.id = uid(); v.unique_id = crypto.randomBytes(16).toString('hex'); v.local_material_id = crypto.randomUUID();
    Object.assign(v, {
      type: m.type === 'photo' ? 'photo' : 'video', duration: m.type === 'photo' ? 10800000000 : us(m.dur),
      path: m.path.replace(/\\/g, '/'), width: m.w, height: m.h, has_audio: !!m.audio, material_name: path.basename(m.path),
    });
    if (v.matting) { v.matting = clone(v.matting); v.matting.flag = 0; v.matting.path = ''; }
    return add('videos', v);
  }
  // near-9:16 footage is scaled to cover (no thin black bars); very different ratios are left at fit
  function coverScale(name) {
    const m = info(name); const a = m.w / m.h, b = W / H;
    if (Math.abs(a - b) / b > 0.15) return 1;
    return Math.max(a / b, b / a);
  }
  function transMaterial(title, dur) {
    const e = eff(19, title); const t = clone(base.trans);
    Object.assign(t, { id: uid(), name: e.title, effect_id: e.id, resource_id: e.id, path: EFF + e.id + '/' + e.md5, duration: us(dur), is_overlap: true, category_id: '', category_name: '', request_id: '' });
    return add('transitions', t);
  }
  function animMaterial(list, segDur, kind) {
    const m = clone(base.anim); m.id = uid(); m.animations = [];
    for (const a of list) {
      const e = eff(kind === 'video' ? 13 : 18, a.title, kind === 'video' ? 'video_' + a.anim : a.anim);
      const d = us(a.dur);
      m.animations.push({
        id: e.id, type: a.anim, start: a.anim === 'out' ? segDur - d : 0, duration: d, path: EFF + e.id + '/' + e.md5, platform: 'all', resource_id: e.id,
        third_resource_id: '0', source_platform: 1, name: e.title,
        category_id: kind === 'video' ? '' : ({ in: 'ruchang', out: 'chuchang', loop: 'xunhuan' })[a.anim],
        category_name: kind === 'video' ? '' : ({ in: 'Vào', out: 'Ra', loop: 'Vòng lặp' })[a.anim],
        panel: kind === 'video' ? 'video' : '', material_type: kind === 'video' ? 'video' : 'sticker', anim_adjust_params: null, request_id: '',
      });
    }
    return add('material_animations', m);
  }
  const newTrack = (type, name = '') => ({ id: uid(), type, segments: [], flag: 0, attribute: 0, name, is_default_name: !name });
  const mainT = newTrack('video'), ovT = newTrack('video'), cutT = newTrack('video');

  // a longer, gentler cross-cut reads as calmer — but never let it eat more than ~35% of a short clip
  function autoTdur(clipDurSec) { return Math.min(1.0, Math.max(0.35, clipDurSec * 0.35)); }
  function videoSeg(track, name, s0, s1, T, o = {}) {
    const sp = o.speed || 1;
    const seg = clone(base.vseg);
    seg.id = uid(); seg.material_id = videoMaterial(name); seg.speed = sp;
    seg.source_timerange = { start: us(s0), duration: us(s1 - s0) };
    const d = us((s1 - s0) / sp);
    seg.target_timerange = { start: us(T), duration: d };
    seg.volume = o.vol ?? 0; seg.last_nonzero_volume = 1;
    seg.extra_material_refs = common(['speed', 'ph', 'canvas', 'scm', 'color', 'vsep'], { speed: sp, blur: o.blur });
    if (o.trans) seg.extra_material_refs.push(transMaterial(o.trans, o.tdur || autoTdur((s1 - s0) / sp)));
    if (o.anims) seg.extra_material_refs.push(animMaterial(o.anims, d, 'video'));
    const sc = (o.fit || info(name).type === 'photo' ? 1 : coverScale(name)) * (o.scale || 1);
    seg.clip.scale = { x: sc, y: sc }; seg.uniform_scale = { on: true, value: sc };
    seg.clip.transform = { x: o.x || 0, y: o.y || 0 };
    track.segments.push(seg);
    return T + (s1 - s0) / sp;
  }

  // ---- main track: clips are appended back to back; each gets the next transition from the rotation
  let T = 0, tri = 0; const cuts = [];
  function main(name, s0, s1, o = {}) {
    const st = T; o = Object.assign({}, o);
    if (o.trans === undefined) o.trans = TR[tri++ % TR.length];
    if (o.trans === null) delete o.trans;
    T = videoSeg(mainT, name, s0, s1, T, o);
    if (o.trans) cuts.push(T);
    return st;
  }
  // fill the main track from now until `until` (timeline seconds) with `name` starting at source s0
  function mainUntil(name, s0, until, o = {}) {
    const m = info(name); const dur = (until - T) * (o.speed || 1);
    const max = m.type === 'photo' ? 99 : m.dur - s0 - 0.05;
    return main(name, s0, s0 + Math.min(dur, max), o);
  }
  // a copy of the presenter shot on the cut-out track (enable "Xoá nền tự động" on it in CapCut afterwards)
  const cutout = (name, s0, s1, t, o = {}) => videoSeg(cutT, name, s0, s1, t, o);
  const overlay = (name, s0, s1, t, o = {}) => videoSeg(ovT, name, s0, s1, t, o);

  // ---- voice-over timing (tts: [{ id, dur, mat }] from tools/collect_tts.js)
  const TTS = opts.tts || [];
  const VD = {}; TTS.forEach(t => VD[t.id] = t.dur);
  const V = {};
  function vo(id, at) { if (!(id in VD)) throw new Error('No TTS line ' + id); V[id] = { s: at, e: at + VD[id], d: VD[id] }; return V[id].e; }
  const at = (id, f) => V[id].s + f * V[id].d;

  // ---- text
  let outIdx = 0; const inIdx = {}; const backTracks = [], frontTracks = [], texts = [];
  function text(t0, t1, str, style, y, o = {}) { texts.push({ t0, t1, str: str.normalize('NFC'), style, y, x: o.x || 0, ...o }); }
  function fitScale(st, str, want, rot) {
    const m = em(st.font, str); const r = Math.abs((rot || 0) * Math.PI / 180);
    const wpx = (m.w * Math.cos(r) + m.h * Math.sin(r)) * st.kpx * (W / 1080) + (st.sw > 0 ? 12 : 0);
    return Math.min(want, SAFE_W / wpx);
  }
  function buildText(o) {
    const st = STY[o.style]; if (!st) throw new Error('Unknown text style ' + o.style);
    const fp = env.fontPath(st.font);
    const m = clone(base.text); m.id = uid();
    const style = { fill: { alpha: 1.0, content: { render_type: 'solid', solid: { alpha: 1.0, color: hex2rgb(st.color) } } }, font: { id: '', path: fp }, range: [0, o.str.length], size: st.size, useLetterColor: true };
    if (st.sw > 0) style.strokes = [{ content: { render_type: 'solid', solid: { alpha: 1.0, color: hex2rgb(st.stroke) } }, width: st.sw }];
    style.shadows = [{ content: { render_type: 'solid', solid: { alpha: 0.75, color: [0, 0, 0] } }, diffuse: 0.18, distance: 6, angle: -45, alpha: 0.75 }];
    m.content = JSON.stringify({ styles: [style], text: o.str });
    Object.assign(m, {
      font_path: fp, font_size: st.size, text_color: st.color, text_size: 30,
      border_color: st.sw > 0 ? st.stroke : '', border_width: st.sw > 0 ? st.sw : 0.08, border_alpha: 1,
      has_shadow: true, shadow_color: '#000000', shadow_alpha: 0.75, shadow_smoothing: 0.18, shadow_distance: 6, shadow_angle: -45,
      background_color: '', background_alpha: 1, background_style: 0, check_flag: 7 | (st.sw > 0 ? 8 : 0) | 32, alignment: 1, line_max_width: 1.0, preset_id: '', preset_name: '',
    });
    add('texts', m);
    const seg = clone(base.tseg); seg.id = uid(); seg.material_id = m.id;
    const d = us(o.t1 - o.t0); seg.target_timerange = { start: us(o.t0), duration: d };
    const sc = fitScale(st, o.str, st.scale * (o.scale || 1), o.rot); o._scale = sc;
    seg.clip.scale = { x: sc, y: sc }; seg.uniform_scale = { on: true, value: sc };
    seg.clip.transform = { x: o.x, y: o.y }; seg.clip.rotation = o.rot || 0;
    const pool = IN[o.style] || IN.wh; inIdx[o.style] = inIdx[o.style] || 0;
    const inA = o.inA || pool[inIdx[o.style]++ % pool.length], outA = o.outA || OUT[outIdx++ % OUT.length];
    const anims = [{ title: inA, anim: 'in', dur: Math.min(o.style === 'big' ? 0.4 : 0.5, (o.t1 - o.t0) / 3) }];
    if (o.loop) anims.push({ title: o.loop, anim: 'loop', dur: 0.6 });
    anims.push({ title: outA, anim: 'out', dur: Math.min(0.4, (o.t1 - o.t0) / 4) });
    seg.extra_material_refs = [animMaterial(anims, d, 'text')];
    const list = o.back ? backTracks : frontTracks;
    let tr = list.find(tt => tt.segments.every(s => o.t0 >= s._t1 - 1e-6 || o.t1 <= s._t0 + 1e-6));
    if (!tr) { tr = newTrack('text'); list.push(tr); }
    seg._t0 = o.t0; seg._t1 = o.t1; tr.segments.push(seg);
  }

  // ---- audio
  const audioTracks = []; const usedAssets = new Set();
  function aseg(mat, s0, s1, T0, vol, o = {}) {
    const seg = clone(base.aseg); seg.id = uid(); seg.material_id = mat;
    seg.source_timerange = { start: us(s0), duration: us(s1 - s0) };
    seg.target_timerange = { start: us(T0), duration: us(s1 - s0) };
    seg.volume = vol; seg.last_nonzero_volume = vol;
    seg.extra_material_refs = common(['speed', 'ph', 'scm', 'vsep']);
    if (o.fadeIn || o.fadeOut) { const f = { id: uid(), type: 'audio_fade', fade_in_duration: us(o.fadeIn || 0), fade_out_duration: us(o.fadeOut || 0), fade_type: 0 }; mats.audio_fades.push(f); seg.extra_material_refs.push(f.id); }
    const key = o.track || 'sfx';
    let tr = audioTracks.find(t => t._key === key && t.segments.every(s => T0 >= s._t1 - 1e-6 || T0 + (s1 - s0) <= s._t0 + 1e-6));
    if (!tr) { tr = newTrack('audio'); tr._key = key; audioTracks.push(tr); }
    seg._t0 = T0; seg._t1 = T0 + (s1 - s0); tr.segments.push(seg);
  }
  const assetMat = {};
  function audioAsset(key) {          // key from assets/sfx/sfx.json, or an absolute path to any audio file
    if (assetMat[key]) return assetMat[key];
    let file, name, dur;
    if (SFX_INDEX[key]) { ({ file, name, dur } = SFX_INDEX[key]); usedAssets.add(file); file = opts.assetDir.replace(/\\/g, '/') + '/' + file; }
    else { file = key.replace(/\\/g, '/'); name = path.basename(file); dur = opts.audioDur && opts.audioDur[key]; if (!dur) throw new Error('Give opts.audioDur["' + key + '"] (seconds)'); }
    const a = clone(base.audio); Object.assign(a, { id: uid(), name, duration: us(dur), path: file, music_id: '', category_name: 'local', category_id: '', type: 'music' });
    assetMat[key] = { id: add('audios', a), dur };
    return assetMat[key];
  }
  function sfx(key, t, vol = 0.4, len) { const a = audioAsset(key); const L = Math.min(len || a.dur, a.dur); aseg(a.id, 0, L, Math.max(0, t), vol); }
  // place an arbitrary [s0,s1) range of a longer audio file — unlike sfx(), the source doesn't have to start at 0, so the file can
  // carry extra handle before/after the part actually used (e.g. a full recording sped up, trimmed only via source_timerange so the
  // person can still drag the clip's edges in CapCut to reveal more of it).
  function clipAudio(key, s0, s1, t, vol = 1, o = {}) { const a = audioAsset(key); aseg(a.id, s0, s1, Math.max(0, t), vol, o); }
  let musicCfg = null;
  function music(key, o = {}) { musicCfg = Object.assign({ key, low: 0.14, high: 0.6, start: 0, fadeIn: 0.6, fadeOut: 2.5, mergeGap: 1.2, pre: 0.2, post: 0.25 }, o); }
  let autoCfg = null;
  function autoSfx(o = {}) { autoCfg = Object.assign({ from: 0, cuts: true, texts: true }, o); }

  function now() { return T; }

  function build() {
    texts.forEach(buildText);
    const TOTAL = T;
    // voice-over
    for (const t of TTS) { if (!V[t.id]) continue; const a = clone(t.mat); a.id = uid(); a.text_id = ''; add('audios', a); aseg(a.id, 0, t.dur, V[t.id].s, opts.voVolume || 1.15, { track: 'vo' }); }
    // music bed ducked under merged voice spans
    if (musicCfg) {
      const mc = musicCfg; const MUS = audioAsset(mc.key);
      const voiced = [];
      for (const v of Object.values(V).sort((a, b) => a.s - b.s)) { const last = voiced[voiced.length - 1]; if (last && v.s - last.e < mc.mergeGap) last.e = Math.max(last.e, v.e); else voiced.push({ s: v.s, e: v.e }); }
      let mt = 0; const spans = [];
      for (const v of voiced) { if (v.s - mc.pre > mt) spans.push([mt, v.s - mc.pre, mc.high]); spans.push([Math.max(mt, v.s - mc.pre), v.e + mc.post, mc.low]); mt = v.e + mc.post; }
      spans.push([mt, TOTAL, mc.high]);
      // a span can run past the music file's own length (video longer than the track) — loop it from the top rather
      // than request an out-of-range source position, which CapCut would reject.
      function placeMusicSpan(t0, t1, vol, fadeIn, fadeOut) {
        let t = t0, s = (t0 + mc.start) % MUS.dur; if (s < 0) s += MUS.dur;
        let remain = t1 - t0, first = true;
        while (remain > 0.02) {
          const piece = Math.min(remain, MUS.dur - s);
          aseg(MUS.id, s, s + piece, t, vol, { track: 'music', fadeIn: first ? fadeIn : 0, fadeOut: remain - piece <= 0.02 ? fadeOut : 0 });
          t += piece; remain -= piece; s = 0; first = false;
        }
      }
      spans.forEach(([a, b, vol], i) => { if (b - a > 0.05) placeMusicSpan(a, b, vol, i === 0 ? mc.fadeIn : 0.2, i === spans.length - 1 ? mc.fadeOut : 0.2); });
    }
    // automatic SFX: whoosh on every transition, pop/impact on big words, click on script words
    if (autoCfg) {
      const wk = ['swish', 'whoosh2', 'swish', 'whoosh'];
      if (autoCfg.cuts) cuts.forEach((t, i) => { if (t < autoCfg.from) return; const k = wk[i % 4]; sfx(k, t - (k === 'swish' ? 0.3 : 0.9), k === 'swish' ? 0.4 : 0.28, k === 'swish' ? 0.78 : 1.6); });
      if (autoCfg.texts) for (const o of texts) { if (o.noSfx) continue; if (o.style === 'big') { if (o.back) sfx('impact', o.t0 + 0.12, 0.25, 0.8); else sfx('pop', o.t0, 0.4); } if (o.style === 'sc') sfx('click', o.t0 + 0.05, 0.25); }
    }
    // assemble: layer order = track order (main, overlay, back text, cut-out presenter, front text, audio)
    const tracks = [mainT, ovT, ...backTracks, cutT, ...frontTracks, ...audioTracks].filter(t => t.segments.length);
    let k = 0;
    for (const t of tracks) { for (const s of t.segments) { s.track_render_index = k; s.render_index = t.type === 'text' ? 14000 + k : (t.type === 'video' ? k : 0); delete s._t0; delete s._t1; } delete t._key; k++; }
    const out = clone(tpl); out.tracks = tracks; out.materials = mats; out.duration = us(TOTAL);
    out.canvas_config = { ratio: 'original', width: W, height: H, background: null };
    return { draft: out, total: TOTAL, summary: summary(TOTAL) };
  }
  function summary(TOTAL) {
    const f = x => x.toFixed(2);
    return [
      'TOTAL ' + f(TOTAL) + 's',
      'VO ' + Object.entries(V).map(([i, v]) => i + '@' + f(v.s) + '-' + f(v.e)).join(' '),
      'main ' + mainT.segments.map(s => mats.videos.find(v => v.id === s.material_id).material_name.replace(/\.\w+$/, '') + ':' + f(s.target_timerange.start / 1e6)).join(' '),
      'cutouts ' + cutT.segments.map(s => f(s.target_timerange.start / 1e6)).join(' '),
      `texts ${texts.length} (back tracks ${backTracks.length}, front tracks ${frontTracks.length})`,
      'fitted ' + texts.filter(o => o._scale < STY[o.style].scale * (o.scale || 1) - 1e-6).map(o => `"${o.str}"→${o._scale.toFixed(2)}`).join(', '),
    ].join('\n');
  }
  function save(file) {
    const r = build();
    fs.mkdirSync(opts.assetDir, { recursive: true });
    for (const f of usedAssets) { const dst = opts.assetDir + '/' + f; if (!fs.existsSync(dst)) fs.copyFileSync(env.ASSETS + '/sfx/' + f, dst); }
    fs.writeFileSync(file, JSON.stringify(r.draft));
    console.log(r.summary + '\nwritten ' + file);
    return r;
  }

  return { main, mainUntil, cutout, overlay, vo, V, at, text, sfx, clipAudio, music, autoSfx, now, build, save, layout, eff, cuts, info };
}

module.exports = { createEdit, layout, eff, CATALOG, SFX_INDEX, us, uid, clone };
