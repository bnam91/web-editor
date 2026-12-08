/* grid-outline-width-key — 0.9.14 294 GRID-OUTLINE-WIDTH-KEY-01(현빈 11505 «스프레드시트 기준으로 정해라»).
 * 블럭 외곽선 굵기·색이 칸 테두리를 따라만 가서 «바깥만 굵게» · «바깥 굵게 + 안 얇게» 가 안 됐다(grid-block.js _gridBlockOutline).
 * 새 키 blockOutlineWidth · blockOutlineColor — 비면 = 옛 그대로(칸 테두리 따름 · 칸 끔이면 1px) · 옛 문서 바이트 무변(E0 픽스처가 지킴).
 * 스프레드시트 «바깥 테두리»: 바깥 선이 그 변의 칸 가장자리를 «대신»한다 — 키가 있고 · 배경 끔 · 그 변을 따라 칸이 이어져 있을 때(간격 0) 바깥 칸의 그 변 = 0.
 *   W1 바깥만 굵게(칸 끔) · W2 바깥 굵게 + 안 얇게(바깥 칸 변 = 0 · 안쪽 선 1px) · W3 키 없음 = 옛 그대로(두 겹)
 *   W4 값 잣대·지움 · W5 간격 있으면 칸 상자 그대로 · W6 배경 켬 = 선은 .grd-edge 에 새 굵기 · 칸 그대로 · W7 합친 칸 바깥 · W8 되돌림 명부 */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadGrid, cellStyle, sides, FIX } = require('./_grid-ifg-harness.js');

const L1 = '1px solid #b3b1ae';
async function grid(extra = {}, cell = { cellBorderWidth: 1, cellBorderColor: '#b3b1ae', cellBorderStyle: 'solid' }) {
  const { G } = await loadGrid();
  const { block } = G.makeGridBlock(FIX());
  G.updateGridBlock(block.id, { gap: 0 });
  const r = G.updateGridBlock(block.id, { ...cell, ...extra });
  assert.equal(r.ok, true, `★판을 못 깔았다 — ${r.code}: ${r.message}`);
  return { G, block };
}
const T = (b) => ({ top: b.style.borderTop, right: b.style.borderRight, bottom: b.style.borderBottom, left: b.style.borderLeft });

test('W1 바깥만 굵게 — 칸 테두리 0 · 외곽선 사방 3px 빨강 → 블럭 네 변 3px 빨강 · 칸 선 없음', async () => {
  const { block } = await grid({ blockOutline: 'all', blockOutlineWidth: 3, blockOutlineColor: '#ff0000' }, { cellBorderWidth: 0 });
  assert.deepEqual(T(block), { top: '3px solid #ff0000', right: '3px solid #ff0000', bottom: '3px solid #ff0000', left: '3px solid #ff0000' });
  assert.deepEqual(sides(cellStyle(block, 0, 0)), { top: null, left: null, right: null, bottom: null });
});

test('W2 바깥 굵게 + 안 얇게 — 칸 1px · 외곽선 3px → 바깥 칸의 바깥 변 = 0 · 안쪽 선 1px 그대로', async () => {
  const { block } = await grid({ blockOutline: 'all', blockOutlineWidth: 3, blockOutlineColor: '#111111' });
  assert.equal(block.style.borderTop, '3px solid #111111');
  assert.deepEqual(sides(cellStyle(block, 0, 0)), { top: '0', left: '0', right: L1, bottom: L1 });
  assert.deepEqual(sides(cellStyle(block, 0, 1)), { top: '0', left: '0', right: '0', bottom: L1 });
  assert.deepEqual(sides(cellStyle(block, 1, 0)), { top: '0', left: '0', right: L1, bottom: '0' });
  assert.deepEqual(sides(cellStyle(block, 1, 1)), { top: '0', left: '0', right: '0', bottom: '0' });
});

test('W2b 한 변만(위) — 위 변만 칸 대신 · 나머지 바깥 칸 변은 칸 선 그대로', async () => {
  const { block } = await grid({ blockOutline: 'top', blockOutlineWidth: 2 });
  assert.equal(block.style.borderTop, '2px solid #b3b1ae', '색 키 없음 = 칸 색');
  assert.equal(block.style.borderLeft, '');
  assert.deepEqual(sides(cellStyle(block, 0, 0)), { top: '0', left: L1, right: L1, bottom: L1 });
  assert.deepEqual(sides(cellStyle(block, 1, 0)), { top: '0', left: L1, right: L1, bottom: L1 });
});

test('W3 [지킴] 새 키 없음 = 옛 그대로 — 외곽선 = 칸 굵기·색 · 바깥 칸 변도 그대로(두 겹)', async () => {
  const { block } = await grid({ blockOutline: 'all' });
  assert.deepEqual(T(block), { top: L1, right: L1, bottom: L1, left: L1 });
  assert.deepEqual(sides(cellStyle(block, 0, 0)), { top: L1, left: L1, right: L1, bottom: L1 });
  const { block: b0 } = await grid({ blockOutline: 'all' }, { cellBorderWidth: 0 });
  assert.equal(b0.style.borderTop, '1px solid #d0d0d0', '칸 끔 = 1px 기본색(옛 그대로)');
  assert.equal(b0.dataset.blockOutlineWidth, undefined);
});

test('W4 값 잣대 — 굵기 0~20 정수 · 색 = 칸 색과 같은 잣대 · null/\'\' = 키 지움(옛 뜻) · 틀리면 거절·무변', async () => {
  const { G, block } = await grid({ blockOutline: 'all', blockOutlineWidth: 4, blockOutlineColor: '#00ff00' });
  for (const bad of [-1, 21, 'abc', NaN]) {
    const r = G.updateGridBlock(block.id, { blockOutlineWidth: bad });
    assert.equal(r.ok, false, `거절해야 함: ${bad}`); assert.equal(r.code, 'INVALID');
  }
  assert.equal(G.updateGridBlock(block.id, { blockOutlineColor: 'url(x)' }).ok, false);
  assert.equal(block.dataset.blockOutlineWidth, '4'); assert.equal(block.dataset.blockOutlineColor, '#00ff00');
  assert.equal(G.updateGridBlock(block.id, { blockOutlineWidth: 2.6 }).ok, true);
  assert.equal(block.dataset.blockOutlineWidth, '3');
  assert.equal(G.updateGridBlock(block.id, { blockOutlineWidth: null, blockOutlineColor: '' }).ok, true);
  assert.equal(block.dataset.blockOutlineWidth, undefined); assert.equal(block.dataset.blockOutlineColor, undefined);
  assert.equal(block.style.borderTop, L1, '지우면 칸 따름으로');
  assert.deepEqual(sides(cellStyle(block, 0, 0)), { top: L1, left: L1, right: L1, bottom: L1 }, '지우면 칸 바깥 변도 옛 그대로');
});

test('W5 간격 있으면 칸은 따로 상자 — 바깥 칸 변 그대로', async () => {
  const { G, block } = await grid({ blockOutline: 'all', blockOutlineWidth: 3 });
  assert.equal(G.updateGridBlock(block.id, { gap: 12 }).ok, true);
  assert.deepEqual(sides(cellStyle(block, 0, 0)), { top: L1, left: L1, right: L1, bottom: L1 });
});

test('W6 배경 켬 — 선은 .grd-edge 가 새 굵기로 · 블럭 자기 변 = 투명 같은 굵기 · 칸 바깥 변 그대로', async () => {
  const { G, block } = await grid({ blockOutline: 'all', blockOutlineWidth: 5, blockOutlineColor: '#0000ff' });
  assert.equal(G.updateGridBlock(block.id, { blockBg: { on: true, color: '#eeeeee' } }).ok, true);
  assert.equal(block.style.borderTop, '5px solid transparent');
  assert.match(block.innerHTML, /class="grd-edge"[^>]*border-top:5px solid #0000ff/);
  assert.deepEqual(sides(cellStyle(block, 0, 0)), { top: L1, left: L1, right: L1, bottom: L1 });
});

test('W7 합친 칸 — 맨 아래 행까지 걸친 칸도 아래 바깥 변 = 0', async () => {
  const { G, block } = await grid({ blockOutline: 'all', blockOutlineWidth: 3 });
  assert.equal(G.updateGridBlock(block.id, { merges: [{ r: 0, c: 0, rs: 2, cs: 1 }] }).ok, true);
  const m = String(block.innerHTML).match(/<div class="grd-cell[^"]*" data-r="0" data-c="0" data-rs="2" style="([^"]*)"/);   // 합친 칸은 data-rs 가 style 앞에 선다(cellStyle 겨냥 밖)
  assert.ok(m, '★합친 칸(0,0)을 못 찾았다');
  assert.deepEqual(sides(m[1]), { top: '0', left: '0', right: L1, bottom: '0' });
});

test('W8 되돌림 명부 — RENDER_ERROR 롤백 스냅샷(before)에 새 두 키', async () => {
  const fs = require('fs'); const path = require('path');
  const src = fs.readFileSync(path.join(__dirname, '../../js/blocks/grid-block.js'), 'utf8');
  const before = src.slice(src.indexOf('const before = {'), src.indexOf('const restore = (snap)'));
  assert.match(before, /blockOutlineWidth: block\.dataset\.blockOutlineWidth/);
  assert.match(before, /blockOutlineColor: block\.dataset\.blockOutlineColor/);
});

/* ── 적대 리뷰 1회차(929ac586c) 고침 [양성] — M1 · L1 · M2 · L2/L3 ── */
test('R1 [M1] 굵기 0 = 키 지움(옛 그대로) — 바깥 변이 사라지지 않고 칸도 안 잘림', async () => {
  const { G, block } = await grid({ blockOutline: 'all', blockOutlineWidth: 3 });
  const r = G.updateGridBlock(block.id, { blockOutlineWidth: 0 });
  assert.equal(r.ok, true);
  assert.equal(block.dataset.blockOutlineWidth, undefined, '0 = 키 없음');
  assert.equal(block.style.borderTop, L1, '칸 따름으로');
  assert.deepEqual(sides(cellStyle(block, 0, 0)), { top: L1, left: L1, right: L1, bottom: L1 });
});

test('R2 [L1] 저장값 \'\' · \' \' · \'0\' = 키 없음으로 읽음(굵기 0 선·칸 자르기 없음)', async () => {
  const { G, block } = await grid({ blockOutline: 'all' });
  for (const v of ['', ' ', '0']) {
    block.dataset.blockOutlineWidth = v; G.renderGridBlock(block);
    assert.equal(block.style.borderTop, L1, `값 ${JSON.stringify(v)}`);
    assert.deepEqual(sides(cellStyle(block, 0, 0)), { top: L1, left: L1, right: L1, bottom: L1 }, `값 ${JSON.stringify(v)} — 칸 안 잘림`);
  }
});

/* R3 [M2] 자식 그릇 = DOM K4(가짜 DOM 은 childNodes·셸 갈이를 못 흉내) */
test('R4 [L2·L3] 패널 굵기·색 입력 = updateGridBlockRaw(검사 · noHistory) + _grdSyncLineMark — dataset 직접 쓰기 없음', async () => {
  const fs = require('fs'); const path = require('path');
  const src = fs.readFileSync(path.join(__dirname, '../../js/props/prop-grid.js'), 'utf8');
  const { sliceBlock } = require('./_slice-block.js');
  const body = sliceBlock(src, 'function _grdWireOutlineSection(', '외곽선 배선 함수');
  assert.doesNotMatch(body, /block\.dataset\[k\] = String\(v\)/, '검사를 건너 dataset 에 바로 쓴다');
  assert.match(body, /updateGridBlockRaw\?\.\(block\.id, \{ \[k\]: v \}, \{ noHistory: true, keepPanel: true \}\)/);   // 리뷰 2회차 H1 — keepPanel(입력 중 패널 갈이 금지)
  assert.match(body, /_grdSyncLineMark/);
});
