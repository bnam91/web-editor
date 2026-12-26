/* newgrid-39b-cell-side-border-paste-red-f4 — 0.9.16 B 39행 곁 «면별 테두리 붙인 직후 안 그려짐» 빨 먼저(f4 · 지디 GO · 탑 261225 · 바탕 49969e252 + 60a74cb36 · 앱 0)
 *   원문(미카사3 실앱 HID): 새 그리드 칸 A 면별 테두리(위 6 · 오른 1 · 아래 3 · 왼 2 · dashed · 빨강) → 칸 A ⌘C → 칸 B ⌘V
 *     = 칸 B 저장 키는 다 옴 · 붙인 «직후» 그려진 테두리 0(computed 0px/none · 두 번 같음)
 *   장면 = _ng-clip-scene 2×2 · 베낄 칸 r1c0 · 붙일 칸 r1c1(둘 다 빈 칸 · 39 R1 과 같은 자리)
 *   꾸밈 심기 = 프레임 패널 applyBorder 가 쓰는 그대로(dataset borderWidth·borderStyle·borderColor + strokeWidthTop/Right/Bottom/Left · inline border + 4값 borderWidth)
 *     — 패널 면별 팝오버 손길은 이 줄 몫 아님(붙이기 몫) · [전제] 베낀 칸 computed = 심은 값
 *   ⌘C/⌘V = page.keyboard(진짜 키 길 · OS 클립 막음 · 39 R1 꼴) · 칸 고름 = 진짜 클릭 둘(pickCell) · 붙인 뒤 잼 = 한 번(기다림 고리 0)
 *   [전제] 붙임 일어남 = 붙인 칸 테두리 저장 키 = 베낀 칸 키(원문 «키는 다 옴»)
 *   P1 붙인 직후 붙인 칸 computed border-top/right/bottom/left width·style·color = 6/1/3/2 · dashed · rgb(255, 0, 0)   (빨 기대)
 *   K1 [대조] 고른 테두리(4 · dotted · 초록 #00aa00 · 면별 키 0) 같은 길 = 붙인 직후 같은 잼 초
 *   P2 [지키기] P1 붙인 뒤 저장→다시 열기(serializeProject → applyProjectData) = 같은 잼(지금 초 기대)
 * 안 잰 것: 패널 면별 팝오버 손길 · 여러 칸 범위 · 다른 그리드 · ⌘Z · 내보내기. */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { frames2, settle, scene, pickCell } = require('./_ng-clip-scene.js');

const KEYS = ['borderWidth', 'borderStyle', 'borderColor', 'strokeWidthTop', 'strokeWidthRight', 'strokeWidthBottom', 'strokeWidthLeft'];
const SIDES = ['top', 'right', 'bottom', 'left'];
const shown = (page, id) => page.evaluate(({ id, SIDES }) => { const cs = getComputedStyle(document.getElementById(id)); const o = {};
  for (const s of SIDES) o[s] = `${cs.getPropertyValue(`border-${s}-width`)} ${cs.getPropertyValue(`border-${s}-style`)} ${cs.getPropertyValue(`border-${s}-color`)}`; return o; }, { id, SIDES });
const keysOf = (page, id) => page.evaluate(({ id, KEYS }) => { const d = document.getElementById(id).dataset; return Object.fromEntries(KEYS.map((k) => [k, d[k] ?? null])); }, { id, KEYS });
const key = async (page, k) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press(k); await frames2(page); await frames2(page); };
const plant = (page, id, b) => page.evaluate(({ id, b }) => { const k = document.getElementById(id);   // = prop-frame.js applyBorder 가 쓰는 꼴
  k.dataset.borderWidth = String(b.w); k.dataset.borderStyle = b.s; k.dataset.borderColor = b.c;
  if (b.sides) { k.dataset.strokeWidthTop = String(b.sides[0]); k.dataset.strokeWidthRight = String(b.sides[1]); k.dataset.strokeWidthBottom = String(b.sides[2]); k.dataset.strokeWidthLeft = String(b.sides[3]); }
  k.style.border = `${b.w}px ${b.s} ${b.c}`; if (b.sides) k.style.borderWidth = b.sides.map((x) => `${x}px`).join(' ');
  window.pushHistory?.(); }, { id, b });
const SIDE_B = { w: 6, s: 'dashed', c: '#ff0000', sides: [6, 1, 3, 2] };
const SIDE_WANT = { top: '6px dashed rgb(255, 0, 0)', right: '1px dashed rgb(255, 0, 0)', bottom: '3px dashed rgb(255, 0, 0)', left: '2px dashed rgb(255, 0, 0)' };
const EVEN_B = { w: 4, s: 'dotted', c: '#00aa00' };
const EVEN_WANT = Object.fromEntries(SIDES.map((s) => [s, '4px dotted rgb(0, 170, 0)']));

async function copyPaste(page, b, want) {
  const s = await scene(page);
  const src = s.cells[2], dst = s.cells[3];
  await plant(page, src, b); await settle(page);
  expect(await shown(page, src), '[전제] 베낀 칸 computed = 심은 테두리').toEqual(want);
  await pickCell(page, s, 2); await key(page, 'Meta+c');
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await frames2(page);
  await pickCell(page, s, 3); await key(page, 'Meta+v');
  const after = await shown(page, dst);   // 붙인 «직후» 한 번
  expect(await keysOf(page, dst), '[전제] 붙임 일어남 = 붙인 칸 테두리 저장 키 = 베낀 칸 키').toEqual(await keysOf(page, src));
  return { s, src, dst, after };
}

test('P1 면별 테두리(6/1/3/2 dashed 빨강) 칸 ⌘C → 다른 칸 ⌘V = 붙인 직후 그려짐', async ({ page }) => {
  const r = await copyPaste(page, SIDE_B, SIDE_WANT);
  expect(r.after, '39행 곁 면별 테두리 붙인 직후 붙인 칸 computed').toEqual(SIDE_WANT);
  expect(r.s.errs).toEqual([]);
});
test('K1 [대조] 고른 테두리(4 dotted 초록) 같은 길 = 붙인 직후 그려짐', async ({ page }) => {
  const r = await copyPaste(page, EVEN_B, EVEN_WANT);
  expect(r.after, '[대조] 고른 테두리 붙인 직후 붙인 칸 computed').toEqual(EVEN_WANT);
  expect(r.s.errs).toEqual([]);
});
test('P2 [지키기] 면별 테두리 붙인 뒤 저장→다시 열기 = 그려짐', async ({ page }) => {
  const r = await copyPaste(page, SIDE_B, SIDE_WANT);
  await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); }); await settle(page);
  expect(await shown(page, r.dst), '39행 곁 면별 테두리 붙인 뒤 다시 열기 computed').toEqual(SIDE_WANT);
  expect(r.s.errs).toEqual([]);
});
