/* cmp-figma-fmt-renderer.test.mjs — B3(대성 261125 · PLAN-cmp-B-261125 「산출」): 컴패리전 칸 서식 키 11 → Figma 렌더러
 *   Figma JSON 글 칸에 실린 키(fontFamily·fontSize·fontWeight·fontStyle·textDecoration·lineHeight·letterSpacing·textAlign·cellVAlign·textColor·cellBg)를
 *   렌더러 비교 절이 칸마다 적용 · 칸 키 > 칼럼 기본(글자색·가운데) · ⛔키 없는 비교 = 명령열 바이트 무변(F0)
 *   F0 [지킴] 키 없는 비교(글·그림 칸 · featured) = 바탕 base/cmp-d10c369b7 에서 뜬 sha256
 *   F1 크기·굵기·글꼴·기울임 — create_text fontSize/fontWeight · set_font_name(기울임 글꼴 없으면 바로 선 글꼴 · Noto 폴백 아님)
 *   F2 밑줄/취소선 → set_text_decoration UNDERLINE / STRIKETHROUGH · 둘 다 = UNDERLINE(Figma 는 하나만)
 *   F3 줄간 배 → set_line_height (배×크기 px) · 자간 px → set_letter_spacing PIXELS
 *   F4 가로 left/right → LEFT/RIGHT · 칸 안 여백 12 · 세로 top/bottom → 칸 위/아래 끝
 *   F5 글자색 → fontColor · 칸 바탕 → 칸 크기 사각(글보다 먼저 = 뒤)
 *   자 = 진짜 sangpe_to_figma.mjs + 가짜 figma_cmd.mjs(명령을 받아 적음 · load_font_async = 성공 · 단 «Italic» 은 ItalFont 만)
 *   양성대조(CTL) = sangpe_to_figma.mjs 를 바탕으로 → F1~F5 빨강 · F0 초록 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkTmpRoot } from './_tmproot.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const FAKE = `import { appendFileSync } from 'fs';
const a = process.argv; const cmd = a[a.indexOf('--command') + 1]; const p = JSON.parse(a[a.indexOf('--params') + 1]);
const id = 'n' + process.hrtime.bigint();
appendFileSync(process.env.FAKE_LOG, JSON.stringify({ cmd, params: p, id }) + '\\n');
const ok = cmd !== 'load_font_async' || !/Italic/.test(p.style || '') || p.family === 'ItalFont';
console.log(JSON.stringify(cmd === 'get_document_info' ? { children: [] } : cmd === 'load_font_async' ? (ok ? { success: true, id } : { success: false }) : { id }));`;
function render(blocks) {
  const dir = mkTmpRoot('renderer-cmp-fmt-');
  const src = path.join(ROOT, 'figma-renderer');
  for (const f of fs.readdirSync(src)) if (f.endsWith('.mjs')) fs.copyFileSync(path.join(src, f), path.join(dir, f));
  fs.writeFileSync(path.join(dir, 'figma_cmd.mjs'), FAKE);
  const json = path.join(dir, 'd.json'), log = path.join(dir, 'l.log');
  fs.writeFileSync(json, JSON.stringify({ meta: { canvasWidth: 860, theme: { sectionGap: 100 } }, sections: [{ id: 's', name: 's', background: '#ffffff', paddingBottom: 0, minHeight: 0, blocks }] }));
  const r = spawnSync('node', [path.join(dir, 'sangpe_to_figma.mjs'), 'CH', json], { encoding: 'utf8', env: { ...process.env, FAKE_LOG: log } });
  assert.equal(r.status, 0, r.stderr);
  return fs.readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
}
function digest(list) {
  const ix = new Map(list.map((c, i) => [c.id, i]));
  return crypto.createHash('sha256').update(JSON.stringify(list.map((c) => {
    const p = { ...c.params }; for (const k of ['parentId', 'nodeId']) if (p[k] != null) p[k] = ix.has(p[k]) ? `#${ix.get(p[k])}` : '#out';
    return [c.cmd, p];
  }))).digest('hex');
}
/* 비교 블럭 · 칼럼 0 = 보통 · 칼럼 1 = featured · 칸 (0,1) 에 서식 키 */
const CMP = (fmt) => ({ type: 'comparison', id: 'cp', featured: 1, compW: 720, padX: 0, padY: 0, overlap: 32, rowHeights: [], titleFont: 38, rowFont: 32, headerH: 72, rowH: 74, rowGap: 12, radius: 20, featScale: 1.2,
  cols: [{ title: 'A', bg: '', text: '', rows: [{ type: 'text', text: '가' }, { type: 'text', text: '나', ...(fmt || {}) }, { type: 'image', imgSrc: '', imgFit: 'cover', text: '' }] },
         { title: 'B', bg: '', text: '', rows: [{ type: 'text', text: '다' }, { type: 'text', text: '라' }, { type: 'text', text: '마' }] }] });
function cell(fmt) {
  const all = render([CMP(fmt)]), byId = new Map(all.map((c) => [c.id, c]));
  const t = all.find((c) => c.cmd === 'create_text' && c.params.name === 'cmp_r_0_1');
  assert.ok(t, '칸 (0,1) 글 없음');
  const on = (cmd) => all.filter((c) => c.cmd === cmd && c.params.nodeId === t.id).map((c) => c.params);
  const card = byId.get(t.params.parentId).params;
  return { all, t: t.params, tIdx: all.indexOf(t), on, card };
}
/* 칸 (0,1) 자리 — 렌더러 식 그대로(헤더 72 · 행 74 · 간격 12) */
const ROW_TOP = 72 + 74 + 12, ROW_H = 74;

test('F0 [지킴] 키 없는 비교 = 명령열 바이트 무변', () => {
  /* 0.9.13 272 로 한 번 바뀜 — 바뀐 것 = 칸 글 굵기·글꼴 스타일만(보통 400 Regular · 강조 600 SemiBold · 옛 37ae3141… 과 명령 대조 = 그 줄들만) */
  assert.equal(digest(render([CMP()])), '511771d51b83e370b7fd271e52588239da242494df97fbcc3957db80940e2e5f');
});

test('F1 크기·굵기·글꼴·기울임 → create_text·set_font_name (기울임 글꼴 없으면 바로 선 같은 굵기)', () => {
  const a = cell({ fontSize: 20, fontWeight: 300, fontStyle: 'italic' });
  assert.deepEqual([a.t.fontSize, a.t.fontWeight], [20, 300]);
  assert.ok(a.all.some((c) => c.cmd === 'load_font_async' && c.params.family === 'Pretendard' && /Light Italic/.test(c.params.style)), '기울임을 먼저 찾아야');
  assert.deepEqual(a.on('set_font_name').at(-1), { nodeId: a.on('set_font_name').at(-1).nodeId, family: 'Pretendard', style: 'Light' });
  const b = cell({ fontFamily: "'ItalFont', serif", fontStyle: 'italic' });
  assert.deepEqual(b.on('set_font_name').map((p) => [p.family, p.style]).at(-1), ['ItalFont', 'Italic']);
});

test('F2 밑줄/취소선/둘 다 → UNDERLINE / STRIKETHROUGH / UNDERLINE', () => {
  const d = (v) => cell({ textDecoration: v }).on('set_text_decoration').map((p) => p.textDecoration);
  assert.deepEqual([d('underline'), d('line-through'), d('underline line-through')], [['UNDERLINE'], ['STRIKETHROUGH'], ['UNDERLINE']]);
});

test('F3 줄간 1.5 → set_line_height 크기×1.5 px · 자간 2 → set_letter_spacing 2 px', () => {
  const a = cell({ fontSize: 20, lineHeight: 1.5, letterSpacing: 2 });
  assert.deepEqual(a.on('set_line_height').map((p) => [p.lineHeight, p.unit]), [[30, 'PIXELS']]);
  assert.deepEqual(a.on('set_letter_spacing').map((p) => [p.letterSpacing, p.unit]), [[2, 'PIXELS']]);
});

test('F4 가로 left/right · 세로 top/bottom', () => {
  const l = cell({ textAlign: 'left' }), r = cell({ textAlign: 'right' });
  assert.deepEqual([l.t.textAlignHorizontal, l.t.x, l.t.width], ['LEFT', 12, l.card.width - 24]);
  assert.deepEqual([r.t.textAlignHorizontal, r.t.x, r.t.width], ['RIGHT', 12, r.card.width - 24]);
  const tp = cell({ cellVAlign: 'top', fontSize: 20 }), bt = cell({ cellVAlign: 'bottom', fontSize: 20 });
  assert.deepEqual([tp.t.y, bt.t.y], [ROW_TOP, ROW_TOP + ROW_H - 20]);
});

test('F5 글자색 · 칸 바탕(칸 크기 · 글 뒤)', () => {
  const a = cell({ textColor: '#ff0000', cellBg: '#00ff00' });
  assert.deepEqual([a.t.fontColor.r, a.t.fontColor.g, a.t.fontColor.b], [1, 0, 0]);
  const bg = a.all.findIndex((c) => c.cmd === 'create_frame' && c.params.name === 'cmp_rbg_0_1');
  assert.ok(bg >= 0 && bg < a.tIdx, '바탕 사각이 글보다 먼저(뒤에 깔림)');
  const f = a.all[bg].params;
  assert.deepEqual([f.x, f.y, f.width, f.height, f.parentId], [0, ROW_TOP, a.card.width, ROW_H, a.t.parentId]);
  const fill = a.all.find((c) => c.cmd === 'set_fill_color' && c.params.nodeId === a.all[bg].id).params.color;
  assert.deepEqual([fill.r, fill.g, fill.b], [0, 1, 0]);
});

/* 0.9.13 272 FIGMA-CMP-CELL-FONT-ALWAYS-BOLD-01 — 칸 글 굵기 = 캔버스 굵기(comparison-block.js:584-591 보통 400 · 강조 600) ·
   create_text fontWeight 와 set_font_name style 이 같은 굵기(전엔 굵기 값과 상관없이 «Bold»). 아래 글(cap) 도 같다. */
const fontOf = (all, name) => {
  const t = all.find((c) => c.cmd === 'create_text' && c.params.name === name);
  assert.ok(t, `${name} 없음`);
  return [t.params.fontWeight, all.filter((c) => c.cmd === 'set_font_name' && c.params.nodeId === t.id).at(-1)?.params.style];
};
test('W1 키 없는 글 칸 굵기 = 캔버스(보통 400 Regular · 강조 600 SemiBold)', () => {
  const all = render([CMP()]);
  assert.deepEqual(fontOf(all, 'cmp_r_0_0'), [400, 'Regular']);
  assert.deepEqual(fontOf(all, 'cmp_r_1_0'), [600, 'SemiBold']);
});
test('W2 그림 칸 아래 글(cap)·서식 키 있는 칸의 굵기 기본값도 캔버스와 같다', () => {
  const b = CMP({ fontSize: 20 });
  b.cols[1].rows[2] = { type: 'image', imgSrc: '', imgFit: 'cover', text: '아래', cap: 1 };
  const all = render([b]);
  assert.deepEqual(fontOf(all, 'cmp_rc_1_2'), [600, 'SemiBold']);
  assert.deepEqual(fontOf(all, 'cmp_r_0_1'), [400, 'Regular']);
});

/* 0.9.13 273 — 그림 칸 위치·확대 → set_image_fill FILL 뒤 apply_image_transform CROP(표 칸 그림 6b76bf785 와 같은 식 · 플러그인 명령 이미 있음) */
const PNG1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const imgCell = (extra) => {
  const b = CMP(); b.cols[0].rows[2] = { type: 'image', imgSrc: PNG1, imgFit: 'cover', text: '', ...extra };
  const all = render([b]);
  const f = all.find((c) => c.cmd === 'create_frame' && c.params.name === 'cmp_img_0_2');
  assert.ok(f, '그림 틀 없음');
  return all.filter((c) => c.cmd === 'apply_image_transform' && c.params.nodeId === f.id).map((c) => c.params);
};
test('I1 imgX 20·imgY 80·imgScale 150 → CROP scale 1/1.5 · 자리 (1−1/s)·p', () => {
  const t = imgCell({ imgX: 20, imgY: 80, imgScale: 150 });
  assert.equal(t.length, 1);
  const s = 1.5;
  assert.equal(t[0].scaleMode, 'CROP');
  assert.ok(Math.abs(t[0].scale - 1 / s) < 1e-9 && Math.abs(t[0].translateX - (1 - 1 / s) * 0.2) < 1e-9 && Math.abs(t[0].translateY - (1 - 1 / s) * 0.8) < 1e-9, JSON.stringify(t[0]));
});
test('I2 키 없는 그림 칸 = 변환 명령 0(옛 그대로)', () => {
  assert.deepEqual(imgCell({}), []);
});
