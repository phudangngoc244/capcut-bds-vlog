// Solar Park 902 — voice-led real-estate handover vlog (80.8 s, 9:16). Reference example for the builder.
// Script: Mở đầu (AI building drop + presenter) → Dấu mốc 1 tháng (archive photo) → Trở lại (lobby)
//         → Nhận nhà (procedures) → Khoảnh khắc cảm xúc (opening the door) → Kết (balcony / view).
// run:  node build.js [out.json]   then   node ../../scripts/tools/install_draft.js "Solar Park 902" out.json
const path = require('path');
const { createEdit } = require('../../scripts/lib/capcut');
const OUT = process.argv[2] || path.join(__dirname, 'out_draft.json');
const PROJECT_DIR = 'E:/@VLOG/PROJECT/Chinh 902 Solar Park';

const E = createEdit({
  media: require('./media.json'),          // from tools/probe_footage.js (+ the AI clip added by hand)
  tts: require('./tts.json'),              // from tools/collect_tts.js (voice "Chàng Trai Điềm Đạm")
  assetDir: PROJECT_DIR + '/_capcut_assets', // SFX/music used by the edit are copied here
});
const { main, mainUntil, cutout, vo, V, at, text, sfx, now, layout } = E;

// ================= TIMELINE (voice drives the cut points) =================
// A — AI building drop: slow-motion around the touchdown
const PIECES = [[0.0, 0.45, 1.0], [0.45, 1.05, 0.6], [1.05, 4.2, 1.0]];
PIECES.forEach(([a, b, sp], i) => main('AI', a, b, { speed: sp, trans: i === 2 ? 'Thu phóng trung tâm' : null }));
const LAND = 0.45 + (0.95 - 0.45) / 0.6;   // touchdown on the timeline
const A_END = now();
// B — hook: presenter in front of the tower, then tilt-up
let e = vo('v1', A_END + 0.15); e = vo('v2', e + 0.2); e = vo('v3', e + 0.3);
const B1 = mainUntil('IMG_4009', 0.4, V.v3.s - 0.05, { trans: 'Làm mờ trượt' });
const B2 = mainUntil('IMG_4039', 14.4, V.v3.e + 0.55, { trans: 'Nháy trắng', tdur: 0.3 });
// C — milestone: one archive photo shown as 3 crops on a blurred background, then views
const C0 = now();
e = vo('v4', C0 + 0.25); e = vo('v5', e + 0.2); e = vo('v6', e + 0.35);
const photoEnd = V.v6.s - 0.05; const pd = (photoEnd - C0) / 3;
const C1 = main('IMG_4067', 0, pd, { blur: true, trans: 'Zoom nhịp', anims: [{ title: 'Lấy nét bật lên', anim: 'in', dur: 0.5 }] });
const C2 = main('IMG_4067', 0, pd, { blur: true, scale: 2.3, x: -0.35, y: 0.05, trans: 'Lia phải' });
const C3 = main('IMG_4067', 0, photoEnd - now(), { blur: true, scale: 2.0, x: 0.25, y: -0.35, trans: 'Trượt và làm mờ' });
main('IMG_4016', 1.0, 3.6);
mainUntil('IMG_4025', 12.6, V.v6.e + 0.45);
// D — coming back: presenter at the tower, walking into the lobby
const D0 = now();
e = vo('v7', D0 + 0.2); e = vo('v8', e + 0.2); e = vo('v9', e + 0.25);
const D1 = mainUntil('IMG_4039', 0.3, V.v8.s - 0.05, { trans: 'Kéo vào' });
const D2 = mainUntil('IMG_4039', 6.0, V.v9.s - 0.05, { trans: 'Lia phải' });
const D3 = main('IMG_3987', 1.0, 3.0, { trans: 'Trượt và làm mờ' });
mainUntil('IMG_4050', 0.5, V.v9.e + 1.0);
// E — handover: welcome, procedures, signing
const E0 = now();
e = vo('v10', E0 + 0.15); e = vo('v11', e + 0.3);
main('IMG_3982', 0.5, 2.4);
main('IMG_3983', 0.2, 2.1);
main('IMG_3984', 0.8, 2.8);
mainUntil('IMG_3985', 0.3, V.v11.e + 0.35);
const E5 = main('IMG_4034', 8.0, 9.9);
// F — emotional moment: corridor, floor 9, at the door, opening it
const F0 = now();
e = vo('v12', F0 + 0.7);
main('IMG_4056', 2.0, 4.4);
main('IMG_4033', 9.0, 10.9);
const F3 = main('IMG_4019', 0.0, Math.max(3.2, V.v12.e + 0.6 - now()), { trans: 'Mờ' });
const F4 = main('IMG_4012', 6.5, 10.0, { trans: 'Lia phải' });
const F5 = main('IMG_4012', 22.5, 25.3);
// G — ending: balcony / looking out, night
const G0 = now();
e = vo('v13', G0 + 0.2); e = vo('v14', e + 0.5); e = vo('v15', e + 0.3); e = vo('v16', e + 0.5);
mainUntil('IMG_4019', 15.6, V.v14.s);
const G2 = mainUntil('IMG_4013', 14.6, V.v15.s);
const G3 = main('IMG_4012', 41.0, 41.0 + (V.v16.s - now()) / 2);
mainUntil('IMG_4016', 4.5, V.v16.s);
main('IMG_4029', 2.0, 4.6);
main('IMG_4061', 0.0, 5.7, { trans: null, anims: [{ title: 'Mờ dần', anim: 'out', dur: 1.2 }] });
const TOTAL = now();

// cut-out presenter copies (same source range as the main clip, inset 0.3 s) → big words go behind the presenter
cutout('IMG_4009', 0.7, 0.4 + (B2 - B1) - 0.35, B1 + 0.3);
cutout('IMG_4039', 0.6, 0.3 + (D2 - D1) - 0.3, D1 + 0.3);
cutout('IMG_4039', 6.3, 6.0 + (D3 - D2) - 0.3, D2 + 0.3);
cutout('IMG_4019', 0.3, (F4 - F3) - 0.3, F3 + 0.3);
cutout('IMG_4013', 14.9, 14.6 + (G3 - G2) - 0.3, G2 + 0.3);

// ================= TEXT =================  styles: big (gold heavy), wh (white bold), sc (blue script)
const pB = layout.presenter(0.02), pD = layout.presenter(-0.20), pF = layout.presenter(0.10), pG = layout.presenter(0.10), N = layout.noPresenter;
// A
text(LAND + 0.05, A_END - 0.05, 'THE SOLA PARK', 'big', 0.12, { inA: 'Đặt xuống' });
text(LAND + 0.6, A_END - 0.05, 'Imperia Smart City', 'sc', -0.02, { rot: -5 });
// B — v1..v3
text(at('v1', 0), at('v1', 0.45), 'Có một dự án', 'wh', pB.small);
text(at('v1', 0.38), at('v1', 0.72), 'GẮN BÓ', 'big', pB.big, { back: true });
text(at('v1', 0.6), V.v1.e + 0.15, 'từng dành rất nhiều', 'wh', pB.small);
text(at('v1', 0.74), V.v1.e + 0.15, 'TÂM HUYẾT', 'big', pB.big, { back: true });
text(at('v2', 0.2), V.v2.e, 'một dấu mốc', 'wh', pB.small);
text(at('v2', 0.42), V.v2.e, 'ĐÁNG NHỚ', 'big', pB.big, { back: true });
text(at('v2', 0.65), V.v2.e, 'trong sự nghiệp', 'sc', pB.script, { rot: -6 });
text(V.v3.s, V.v3.e + 0.5, 'Đó chính là', 'wh', 0.30);
text(at('v3', 0.45), V.v3.e + 0.5, 'SOLA PARK!', 'big', 0.12, { loop: 'Nhịp tim' });
// C — v4..v6
text(C0 + 0.1, C2, 'Tư liệu ngày mở bán', 'wh', -0.62);
text(at('v4', 0.05), V.v4.e, 'Thời điểm', 'wh', N.small);
text(at('v4', 0.2), V.v4.e, 'MỞ BÁN', 'big', N.big);
text(at('v4', 0.55), V.v4.e + 0.1, 'một dấu ấn đặc biệt', 'sc', N.script, { rot: -6 });
text(at('v5', 0.1), at('v5', 0.62), 'gần như toàn bộ giỏ hàng', 'wh', N.small);
text(at('v5', 0.25), at('v5', 0.62), 'BÁN HẾT', 'big', N.big);
text(at('v5', 0.62), V.v5.e + 0.3, 'chưa tới', 'wh', N.small);
text(at('v5', 0.68), V.v5.e + 0.3, '1 THÁNG', 'big', N.big, { scale: 1.2, loop: 'Nhịp tim' });
text(at('v6', 0.18), at('v6', 0.6), 'chính mình cũng chọn', 'wh', N.small);
text(at('v6', 0.3), at('v6', 0.6), 'SOLA PARK', 'big', N.big);
text(at('v6', 0.6), V.v6.e + 0.35, 'một căn hộ', 'wh', N.small);
text(at('v6', 0.66), V.v6.e + 0.35, 'cho riêng mình', 'sc', N.big - 0.04, { rot: -6 });
// D — v7..v9
text(at('v7', 0), V.v7.e, 'Hôm nay, sau', 'wh', pD.small);
text(at('v7', 0.3), V.v7.e + 0.1, '2 NĂM', 'big', pD.big, { scale: 1.25, loop: 'Nhịp tim', back: true });
text(at('v7', 0.62), V.v7.e + 0.1, 'quay trở lại', 'sc', pD.script, { rot: -6 });
text(at('v8', 0.2), V.v8.e, 'không phải với vai trò', 'wh', pD.small);
text(at('v8', 0.5), V.v8.e + 0.05, 'GIÁM ĐỐC DỰ ÁN', 'big', pD.big, { back: true });
text(at('v9', 0.0), at('v9', 0.5), 'mà là một người', 'wh', N.small);
text(at('v9', 0.22), V.v9.e + 0.3, 'CHỦ NHÀ', 'big', N.big, { loop: 'Nảy nhẹ' });
text(at('v9', 0.55), V.v9.e + 0.3, 'nhận bàn giao căn hộ', 'sc', N.script, { rot: -6 });
// E — v10, v11
text(V.v10.s, V.v10.e + 0.25, 'CẢM XÚC', 'big', N.big);
text(at('v10', 0.4), V.v10.e + 0.25, 'rất đặc biệt', 'sc', N.script, { rot: -6 });
text(at('v11', 0.12), at('v11', 0.55), 'từ những căn nhà trên bản vẽ', 'wh', N.small);
text(at('v11', 0.58), V.v11.e + 0.3, 'đến hôm nay', 'wh', N.small);
text(at('v11', 0.62), V.v11.e + 0.3, 'HIỆN HỮU', 'big', N.big);
text(E5 + 0.1, F0 - 0.05, 'BÀN GIAO', 'big', 0.55, { inA: 'Đặt xuống' });
// F — v12, door
text(at('v12', 0.12), at('v12', 0.48), 'chính thức cầm trên tay', 'wh', N.small);
text(at('v12', 0.42), at('v12', 0.74), 'CHÌA KHÓA', 'big', N.big);
text(at('v12', 0.72), V.v12.e + 0.2, 'chờ đợi suốt 2 năm', 'sc', N.script, { rot: -6 });
const gT0 = Math.max(F3 + 0.2, V.v12.e + 0.25);
text(gT0, F4 - 0.05, 'căn hộ', 'wh', pF.small);
text(gT0 + 0.15, F4 - 0.05, 'G3 · 0902', 'big', pF.big, { back: true, loop: 'Nhịp tim' });
text(F4 + 0.3, F5 + 1.5, 'mở cửa tổ ấm', 'sc', N.script, { rot: -6 });
// G — v13..v16
text(at('v13', 0), V.v13.e + 0.2, '2 năm, đủ để', 'wh', N.small);
text(at('v13', 0.62), V.v13.e + 0.4, 'HÁI QUẢ', 'big', N.big, { loop: 'Nảy nhẹ' });
text(at('v14', 0), at('v14', 0.45), '2 năm trước', 'wh', pG.small);
text(at('v14', 0.4), V.v14.e + 0.15, 'ĐỒNG HÀNH', 'big', pG.big, { back: true });
text(at('v14', 0.62), V.v14.e + 0.15, 'đưa Sola Park đến khách hàng', 'sc', pG.script, { rot: -5 });
text(at('v15', 0), at('v15', 0.45), '2 năm sau', 'wh', N.small);
text(at('v15', 0.45), V.v15.e + 0.3, 'NHẬN NHÀ', 'big', N.big);
text(at('v15', 0.6), V.v15.e + 0.3, 'tại chính nơi này', 'sc', N.script, { rot: -6 });
text(V.v16.s + 0.05, TOTAL - 0.1, 'SOLA PARK', 'big', 0.58, { inA: 'Đặt xuống', outA: 'Mờ dần' });
text(at('v16', 0.2), TOTAL - 0.1, 'một hành trình đáng nhớ', 'sc', 0.44, { rot: -6, outA: 'Mờ dần' });
text(at('v16', 0.5), TOTAL - 0.1, 'từ người đồng hành', 'wh', 0.30, { outA: 'Mờ dần' });
text(at('v16', 0.75), TOTAL - 0.1, 'đến chủ nhân thực sự', 'wh', 0.22, { outA: 'Mờ dần' });

// ================= AUDIO =================
E.music('music_inspiring', { low: 0.14, high: 0.6 });   // ducked to 0.14 under the voice, 0.6 elsewhere
E.autoSfx({ from: A_END + 0.1 });                       // whoosh on transitions, pop/impact/click on text
sfx('wind', 0.0, 0.6, 1.5); sfx('boom', LAND - 0.05, 0.85, 3.2); sfx('impact', LAND, 0.5, 1.6);
[C1, C2, C3].forEach(t => sfx('shutter', t + 0.05, 0.45));
sfx('ding', gT0 + 0.1, 0.45); sfx('click', F4 + 0.2, 0.5); sfx('sparkle', V.v16.s + 0.1, 0.4);

E.save(OUT);
