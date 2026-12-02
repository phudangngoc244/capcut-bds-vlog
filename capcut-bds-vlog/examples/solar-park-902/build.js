// Solar Park 902 — v4 rebuild, new script: Hook (+ the "also a buyer" line over the signing-event clip) → Trở lại →
// Trải nghiệm thực tế (sảnh/lễ tân, thang máy, apartment features, view) → Kết. Real recorded voice throughout (sped 1.25x,
// full original files kept as the asset so every clip stays draggable in CapCut), gentle SFX, rich text only in the Hook.
const path = require('path');
const { createEdit } = require('../../scripts/lib/capcut');   // adjust if this example is copied elsewhere
const OUT = process.argv[2] || path.join(__dirname, 'out_draft.json');
const PROJECT_DIR = 'E:/@VLOG/PROJECT/Chinh 902 Solar Park';
const REC = {}; for (const r of require('./recordings.json')) REC[r.id] = r;
const audioDur = {}; for (const id in REC) audioDur[REC[id].path] = REC[id].full;

const E = createEdit({
  media: require('./media.json'),
  tts: [],
  assetDir: PROJECT_DIR + '/_capcut_assets',
  audioDur,
});
const { main, mainUntil, cutout, V, text, sfx, clipAudio, now, layout } = E;

// real recorded voice: place the [s0,s1) slice of the FULL (sped-up) recording, rest of the file left as draggable
// handle in CapCut. Registers V[id] and returns per-sentence absolute timestamps for text sync.
function rvo(id, atTime) {
  const r = REC[id];
  const d = r.s1 - r.s0;
  clipAudio(r.path, r.s0, r.s1, atTime, 1.1, { track: 'vo', fadeIn: 0.05, fadeOut: 0.05 });
  V[id] = { s: atTime, e: atTime + d, d };
  const lines = (r.lines || [{ s0: r.s0, s1: r.s1, text: r.text }]).map(ln => ({ s: atTime + (ln.s0 - r.s0), e: atTime + (ln.s1 - r.s0), text: ln.text }));
  return { id, end: V[id].e, lines };
}
// gentle, light SFX only — a soft whoosh on cuts, soft pop/click/ding as accents
function softCut(t) { sfx('swish', t - 0.22, 0.17, 0.6); }
function softPop(t) { sfx('pop', t, 0.18); }
function softClick(t) { sfx('click', t + 0.03, 0.13); }
function softDing(t) { sfx('ding', t, 0.16, 0.35); }
// one small label (used for every sub-topic in section 3 — intro keeps the richer treatment, this section doesn't)
function label(str, t0, t1) { text(t0, t1, str, 'wh', 0.62, { scale: 0.62, inA: 'Mờ dần hiện ra', outA: 'Mờ dần', noSfx: true }); softDing(t0); }

// ================= TIMELINE =================
// A — building drop
const PIECES = [[0.0, 0.45, 1.0], [0.45, 1.05, 0.6], [1.05, 4.2, 1.0]];
PIECES.forEach(([a, b, sp], i) => main('AI', a, b, { speed: sp, trans: i === 2 ? 'Thu phóng trung tâm' : null, tdur: 1.0 }));
const LAND = 0.45 + (0.95 - 0.45) / 0.6;
const A_END = now();

// B — Hook: IMG_4009 has the real on-camera speech for the first part (no TTS), then the new signing-event clip
// carries the "also a buyer" line (r76).
// transcript (source-relative): [0-2.16] Có một dự án mà mình từng gắn bó | [2.16-3.46] Từng dành rất nhiều tâm huyết
//   | [3.46-6.02] Và cũng là một trong những dấu mốc đáng nhớ trong sự nghiệp của mình | [6.02-7.56] Đó chính là Sola Park
const b0 = main('IMG_4009', 0, 7.6, { trans: 'Làm mờ trượt', tdur: 1.0, vol: 1 });
const hR76 = rvo('r76', now() + 0.25);
const bSign = main('IMG_signing', 0, 7.63, { trans: 'Nháy trắng', tdur: 0.7 });
main('IMG_4039', 14.4, 16.4, { trans: 'Kéo vào', tdur: 0.7 });   // silent tilt-up, a brief visual button into "Trở lại"

// D — Trở lại: IMG_4039 also has real on-camera speech — one continuous take, audio on.
// transcript: [0-3.0] Hôm nay sau 2 năm trở lại với Sola Park | [3.0-6.0] Lần này mình không trở lại với vai trò giám đốc dự án
//   | [6.0-8.0] Mà trở lại với một vai trò hoàn toàn khác (no on-screen text here) | [8.0-9.98] Là một người chủ nhà
//   | [9.98-13.26] đến nhận căn hộ của chính mình
const d0 = main('IMG_4039', 0, 13.3, { trans: 'Kéo vào', tdur: 0.7, vol: 1 });
const D3 = main('IMG_3987', 1.0, 3.0, { trans: 'Trượt và làm mờ', tdur: 0.7 });   // walking into the lobby — bridges into section 3

// H — Trải nghiệm thực tế: sảnh/lễ tân → thang máy → inside the apartment → view. No TTS, all real recorded voice.
// transitions here are kept proportional to each clip's own length (many of these shots are short) so a slower,
// gentler cut never eats more than a third or so of a clip.
const H0 = now();
const hR77 = rvo('r77', H0 + 0.3);                                  // sảnh đón + lễ tân
const Hlobby = main('IMG_4050', 0, hR77.end - H0 - 0.3 + 0.4, { trans: 'Zoom nhịp', tdur: 1.0 });

const hR78 = rvo('r78', hR77.end + 0.25);                           // thang máy
const Hlift1 = mainUntil('IMG_4056', 0.5, hR78.lines[1].e + 0.1, { trans: 'Lia phải', tdur: 1.0 });
const Hlift2 = mainUntil('IMG_4033', 2.0, hR78.end + 0.3, { trans: 'Mờ', tdur: 0.9 });

const hR79 = rvo('r79', hR78.end + 0.3);                            // "và đây chính là căn hộ của mình"
const Hdoor = main('IMG_4019', 0.0, hR79.end - hR79.lines[0].s + 0.3, { trans: 'Kéo vào', tdur: 0.6 });
cutout('IMG_4019', 0.2, (hR79.end - hR79.lines[0].s + 0.3) - 0.2, Hdoor + 0.2);

const hR80 = rvo('r80', hR79.end + 0.3);                            // bếp / điều hòa / vệ sinh
const Hkitchen = mainUntil('IMG_4017', 0.8, hR80.lines[0].e + 0.15, { trans: 'Zoom nhịp', tdur: 0.5 });
const Hac = mainUntil('IMG_4023', 1.0, hR80.lines[1].e + 0.15, { trans: 'Lia phải', tdur: 0.5 });
const Hbath = mainUntil('IMG_4014', 6.4, hR80.end + 0.3, { trans: 'Trượt và làm mờ', tdur: 0.8 });

const hR81 = rvo('r81', hR80.end + 0.3);                            // Smart Home
const Hsmart = main('IMG_4015', 1.5, 1.5 + hR81.end - hR81.lines[0].s + 0.3, { trans: 'Mờ', tdur: 1.0 });

const hR82 = rvo('r82', hR81.end + 0.3);                            // view
const Hview1 = mainUntil('IMG_4016', 1.0, hR82.lines[0].e + 0.1, { trans: 'Trượt và làm mờ', tdur: 0.6 });
const Hview2 = mainUntil('IMG_4025', 13.6, hR82.lines[1].e + 0.1, { trans: 'Kéo vào', tdur: 0.6 });
const Hview3 = mainUntil('IMG_4012', 140.8, hR82.end + 0.4, { trans: 'Zoom nhịp', tdur: 0.7 });
const H_END = now();

// G — Kết: real voice r83 over the balcony, closing on a night skyline + brand title
const G0 = H_END;
const hR83 = rvo('r83', G0 + 0.3);
const Gb1 = mainUntil('IMG_4013', 30.0, hR83.end + 0.6, { trans: 'Kéo vào', tdur: 1.0 });
main('IMG_4061', 0.3, 4.2, { trans: 'Mờ', tdur: 0.6 });   // night view — a quiet beat, no narration
const TOTAL = now();

// ================= TEXT =================  big=gold heavy, wh=white bold, sc=blue script
const pB = layout.presenter(0.02), pD = layout.presenter(-0.20), N = layout.noPresenter;

// A
text(LAND + 0.05, A_END - 0.05, 'THE SOLA PARK', 'big', 0.12, { inA: 'Đặt xuống' });
text(LAND + 0.6, A_END - 0.05, 'Imperia Smart City', 'sc', -0.02, { rot: -5 });
// B — hook: only a few standout words now, well spaced out in time, and sitting lower (chest height) so they
// never crowd the face. No small lead-ins or script tails here — the spoken line alone carries the rest.
const pBbig = pB.big - 0.28;   // chest height, clear of the face
text(b0 + 1.9, b0 + 4.6, 'TÂM HUYẾT', 'big', pBbig, { back: true });
text(b0 + 6.1, b0 + 8.3, 'SOLA PARK!', 'big', 0.12, { loop: 'Nhịp tim' });
cutout('IMG_4009', 1.7, 4.9, b0 + 1.7);
// the "also a buyer" line, over the signing clip — the whole point of this clip, so it keeps its two words,
// just given more room each and nothing else cluttering around them.
text(hR76.lines[0].s + 0.4, hR76.lines[1].s - 0.1, 'GIÁM ĐỐC DỰ ÁN', 'big', N.big, { back: false });
text(hR76.lines[1].s + 0.3, hR76.lines[1].e + 0.6, 'KHÁCH HÀNG', 'big', N.big - 0.16, { loop: 'Nhịp tim' });

// D — Trở lại: reduced to the key words only, timed to the real words
text(d0 + 0.0, d0 + 1.1, 'Hôm nay, sau', 'wh', pD.small);
text(d0 + 0.9, d0 + 2.1, '2 NĂM', 'big', pD.big, { scale: 1.2, loop: 'Nhịp tim', back: true });
text(d0 + 2.0, d0 + 3.4, 'quay trở lại', 'sc', pD.script, { rot: -6 });
text(d0 + 3.0, d0 + 4.4, 'không trở lại với', 'wh', pD.small);
text(d0 + 4.3, d0 + 6.3, 'GIÁM ĐỐC DỰ ÁN', 'big', pD.big, { back: true });
text(d0 + 7.8, d0 + 10.3, 'CHỦ NHÀ', 'big', N.big, { loop: 'Nảy nhẹ' });
text(d0 + 9.98, d0 + 13.5, 'đến nhận căn hộ', 'sc', N.script, { rot: -6 });
cutout('IMG_4039', 0.9, 6.3, d0 + 0.9);

// H — small labels only (brand names as simple tags), one big-gold moment for the emotional line
label('SẢNH ĐÓN', hR77.lines[0].s + 0.1, hR77.lines[0].e + 0.3);
label('LỄ TÂN', hR77.lines[1].s + 0.1, hR77.lines[1].e + 0.3);
label('THANG MÁY', hR78.lines[0].s + 0.1, hR78.lines[0].e + 0.3);
text(hR79.lines[0].s, hR79.end + 0.3, 'CĂN HỘ MÌNH', 'big', N.big, { loop: 'Nảy nhẹ' });
label('BOSCH', hR80.lines[0].s + 0.1, hR80.lines[0].e + 0.1);
label('DAIKIN', hR80.lines[1].s + 0.05, hR80.lines[1].e + 0.1);
label('TOTO · HANSGROHE', hR80.lines[2].s + 0.1, hR80.lines[2].e + 0.2);
label('SMART HOME', hR81.lines[0].s + 0.2, hR81.lines[0].s + 2.2);
label('VIEW CĂN HỘ', hR82.lines[0].s + 0.1, hR82.lines[0].e + 0.1);

// G — closing: brand + one short line
text(G0 + 0.15, TOTAL - 0.2, 'SOLA PARK', 'big', 0.56, { inA: 'Đặt xuống', outA: 'Mờ dần' });
text(hR83.end - 2.5, TOTAL - 0.2, 'một hành trình đáng nhớ', 'sc', 0.40, { rot: -6, outA: 'Mờ dần' });

// ================= AUDIO: gentle music + light SFX only =================
E.music('music_inspiring', { low: 0.15, high: 0.55 });
E.cuts.forEach(t => softCut(t));
softPop(b0 + 1.9);
softPop(hR76.lines[0].s + 0.4); softPop(hR76.lines[1].s + 0.3);
softPop(d0 + 0.9); softPop(d0 + 4.3);
softPop(hR79.lines[0].s);
sfx('wind', 0.0, 0.3, 1.3); sfx('boom', LAND - 0.05, 0.4, 2.8); sfx('impact', LAND, 0.28, 1.4);
sfx('sparkle', hR83.end - 2.0, 0.22);

E.save(OUT);
