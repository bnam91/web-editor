/* ng-177-merge-btn-dim-reason-red.dom.spec.js — #177 NEWGRID-MERGE-BTN-DIM-NO-REASON-01 빨 먼저(192 앞 · intel-탑-b-ov · 탑-b 261219 · 바탕 ng ea330a804 · 앱 0)
 *   원문: 새 그리드 칸 «합치기·풀기» 단추가 흐려질 때 까닭 글 0(title · aria-describedby · 툴팁)
 *   앱(prop-frame.js 칸 줄): 오른쪽과/아래와 합치기 = 막는 까닭 'span'(크기 다른 칸)만 title · 'end'(이웃 없음)는 title 0 · 풀기(1×1) = disabled 만
 *   장면: _ng-clip-scene 2×2 · 칸 진짜 클릭(pickCell = 그리드 → 칸) → Design/Component 칸 줄 단추를 읽음
 *   R1 끝 열 칸(0·1) 고름 = «오른쪽과 합치기» 흐림 · 까닭 글 있음
 *   R2 1×1 칸(0·0) 고름 = «풀기» 흐림 · 까닭 글 있음
 *   R3 아래 행 합친 뒤 칸(0·0) 고름 = «아래와 합치기» 흐림 · 까닭 글 있음(앱 'span' title 길)
 *   K1 [대조] 칸 진짜 클릭 = 고른 것 = 그 칸(data-grid-cell) · 단추 없음이 «안 골라짐» 탓 아님을 가름
 *   ×1 ea330a804·52fe2cf3d: 칸 줄 단추 셋 다 DOM 에 없음 = prop-frame.js kind 절 삼항 우선순위(`_gm || _gcell ? '' : `…` + (… _gcell ? _gcellHtml : ''))` → 칸이면 절 통째 '') · 고칠 손 = 칸 줄 그리기 + 까닭 글 둘 다
 *   까닭 글 = title 또는 aria-describedby 가 가리키는 글(빈 글 아님) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { frames2, settle, scene, pickCell } = require('./_ng-clip-scene.js');

const btn = (page, id) => page.evaluate((id) => { const b = document.getElementById(id); if (!b) return null;
  const d = (b.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean).map((x) => document.getElementById(x)?.textContent.trim() || '').join(' ');
  return { dim: b.disabled || b.getAttribute('aria-disabled') === 'true', why: (b.title || '').trim() || d.trim() || '' }; }, id);
const expectWhy = (v, name) => expect({ dim: v?.dim, hasWhy: !!v?.why }, `${name}(받음 ${JSON.stringify(v)})`).toEqual({ dim: true, hasWhy: true });

test('R1 ★끝 열 칸 고름 = «오른쪽과 합치기» 흐림 + 까닭 글', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s, 1);
  const v = await btn(page, 'ss-gcell-merge-right');
  console.log('#177 R1', JSON.stringify(v));
  expectWhy(v, 'R1 오른쪽과 합치기');
  expect(s.errs).toEqual([]);
});

test('R2 ★1×1 칸 고름 = «풀기» 흐림 + 까닭 글', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s, 0);
  const v = await btn(page, 'ss-gcell-unmerge');
  console.log('#177 R2', JSON.stringify(v));
  expectWhy(v, 'R2 풀기');
  expect(s.errs).toEqual([]);
});

test('R3 아래가 합친 칸(크기 다름) = «아래와 합치기» 흐림 + 까닭 글', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate((h) => { window.frameGridMerge(document.getElementById(h), 1, 0, 1, 1); window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; }, s.host);
  await settle(page); await frames2(page);
  await pickCell(page, s, 0);
  const v = await btn(page, 'ss-gcell-merge-down');
  console.log('#177 R3', JSON.stringify(v));
  expectWhy(v, 'R3 아래와 합치기');
  expect(s.errs).toEqual([]);
});

test('K1 [대조] 칸 진짜 클릭 = 고른 것 = 그 칸', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s, 1);
  const v = await page.evaluate(() => { const e = window._activeFrame; return { cell: e?.dataset?.gridCell === 'true', grid: e?.parentElement?.dataset?.layout === 'grid' }; });
  expect(v, '#177 K1 고른 것').toEqual({ cell: true, grid: true });
  expect(s.errs).toEqual([]);
});
