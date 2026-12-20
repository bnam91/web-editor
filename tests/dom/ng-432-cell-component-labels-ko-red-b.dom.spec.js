/* ng-432-cell-component-labels-ko-red-b.dom.spec.js — #432 NEWGRID-CELL-COMPONENT-LABELS-KO-01(#416 곁) 새 그리드 칸 패널 낱말(지디 OK · 탑-b 261220 · imac-탑-b-빨 · 앱 0 · 바탕 ng d395b56bb · 고칠 손 s0pos)
 *   표 = hub-0915/LABEL-DISAMBIG-0915-EN.md NG1~NG4(:1129~1132)
 *     NG1 칸 머리 Cell r·c · r×c merged · Merge right · Merge down · Unmerge · Merge cells (N)
 *     NG2 Grid 절 Remove/Add/Select block background · Column ratio · Equalize · Row height · Row N height · Column gap / Row gap
 *     NG3 Fill Background opacity · Size · Custom · Position · Edit background image · Flip horizontal · Image · Choose image…
 *     NG4 섹션 밖 «Not inside a section — nothing to punch through»(보이는 글)
 *   R1 빈 칸(2·1) 하나 진짜 클릭 고름(그리드 → 같은 칸 둘째 클릭 · [전제] 패널 = 칸 패널) → Component·Design 탭 보이는 글 한글 0 · NG1 단추 글 = 표 영어(머리 좌표 = 바탕 이미 «A•2» · 단언 0)
 *   R2 «오른쪽과 합치기» 단추 진짜 클릭 → 합친 칸 고른 채 두 탭 보이는 글 한글 0 · 머리 «1×2 merged» · «Unmerge»
 *   R3 섹션 밖 그리드(호스트를 섹션 밖 캔버스 바로 아래로) 고름 → 두 탭 보이는 글 한글 0
 *   ★지디 판 덧: 표 밖 낱말 Cell lines · Cell border · Outer border · Top/Right/Bottom/Left · Columns · Rows(R3) · 칸 머리 «Cell A•2» 꼴(R1·R2) · R4 글 고른 빵부스러기 끝 «Block»
 *   R5(지디 덧 · 바탕 ng d83b419a9) 그리드 고름 → 칸 선 이어짐 select 둘(#ss-gl-col-span·#ss-gl-row-span) = Per cell / Continuous
 *   보이는 글 = #panel-right 안 글 마디 중 그 부모가 화면에 그려진 것(getClientRects · visibility) — title·placeholder 는 #393 몫(안 봄) · 한글 묶음은 로그로 다 찍음 */
const { test, expect } = require('@playwright/test');
const { frames2, settle, scene, pickHost, pickCell } = require('./_ng-clip-scene.js');
const { rpTab } = require('./_comp-tab.js');

const HANGUL = /[ㄱ-ㆎ가-힣]/;
const shown = (page) => page.evaluate(() => { const out = []; const w = document.createTreeWalker(document.getElementById('panel-right'), NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { const t = n.textContent.replace(/\s+/g, ' ').trim(); const p = n.parentElement; if (!t || !p || !p.getClientRects().length || getComputedStyle(p).visibility === 'hidden') continue; out.push(t); }
  return out; });
async function bothTabs(page) {
  const seen = {};
  for (const k of ['component', 'design']) { await rpTab(page, k); await settle(page);
    seen[k] = { on: await page.evaluate((k) => document.querySelector(`#panel-right .prop-panel-tabs [data-rp-tab="${k}"]`)?.getAttribute('aria-selected') ?? 'no-tabs', k), text: await shown(page) }; }
  return seen;
}
const korean = (seen) => Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, v.text.filter((t) => HANGUL.test(t))]));

test('R1 ★칸 하나 고름 → Component·Design 보이는 글 한글 0 · 칸 머리 NG1 영어', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s, 2);   // 칸 2·1 = 빈 칸(장면 글은 칸 1·1·1·2 · 가운데 클릭이 글을 고르면 칸 패널 아님 · ×1 첫 판)
  expect(await page.evaluate(() => !!document.getElementById('ss-gcell-at')), '[전제] 오른 패널 = 칸 패널(칸 머리 #ss-gcell-at 있음)').toBe(true);
  const seen = await bothTabs(page); const ko = korean(seen); console.log('#432 R1', JSON.stringify(seen));
  const at = await page.evaluate(() => document.getElementById('ss-gcell-at')?.textContent.trim() ?? null);
  expect(at, '★칸 머리 = «Cell A•2» 꼴(좌표 그대로 · 지디 판)').toMatch(/^Cell [A-Z]+•\d+$/);
  const all = [...seen.component.text, ...seen.design.text].join(' | ');
  /* 칸 머리 좌표 = 바탕에서 이미 «A•2»(한글 아님 · ×1 둘째 판) → NG1 «Cell r·c» 단언 0(머리 좌표 꼴은 표 밖 · 한글 0 만) */
  expect({ right: /Merge right/.test(all), down: /Merge down/.test(all), unmerge: /Unmerge/.test(all) }, `★R1 칸 단추 = NG1 영어(Merge right · Merge down · Unmerge)`).toEqual({ right: true, down: true, unmerge: true });
  expect(ko, `★R1 칸 하나 두 탭 보이는 글 한글 0 ${JSON.stringify(ko)}`).toEqual({ component: [], design: [] });
  expect(s.errs).toEqual([]);
});
test('R2 ★합친 칸(오른쪽과 합치기 진짜 클릭) → 두 탭 보이는 글 한글 0 · «1×2 merged» · «Unmerge»', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s, 2);   // 칸 2·1 = 빈 칸(장면 글은 칸 1·1·1·2 · 가운데 클릭이 글을 고르면 칸 패널 아님 · ×1 첫 판)
  expect(await page.evaluate(() => !!document.getElementById('ss-gcell-at')), '[전제] 오른 패널 = 칸 패널(칸 머리 #ss-gcell-at 있음)').toBe(true);
  await rpTab(page, 'component'); await settle(page);
  const b = await page.evaluate(() => { const e = document.getElementById('ss-gcell-merge-right'); if (!e || !e.getClientRects().length) { const d = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="design"]'); return { tabHint: !!d, at: null }; }
    e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, o = document.elementFromPoint(x, y); return { x, y, own: o === e || e.contains(o), dis: e.disabled }; });
  if (!b.x) { await rpTab(page, 'design'); await settle(page); Object.assign(b, await page.evaluate(() => { const e = document.getElementById('ss-gcell-merge-right'); if (!e || !e.getClientRects().length) return { at: null };
    e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, o = document.elementFromPoint(x, y); return { x, y, own: o === e || e.contains(o), dis: e.disabled }; })); }
  expect(b.x && b.own && !b.dis, `[전제] 오른쪽과 합치기 단추 보임 · 켜짐 · 점 임자 = 그 단추 ${JSON.stringify(b)}`).toBe(true);
  await page.mouse.click(b.x, b.y); await frames2(page); await settle(page);
  const m = await page.evaluate((host) => { const a = window._activeFrame; const g = window.readFrameGrid(document.getElementById(host)); const k = g.cells.find((x) => x.el === a); return k ? { rs: k.rs, cs: k.cs } : { active: a?.id || null }; }, s.host);
  expect(m, '[전제] 합친 칸(1×2) 고른 채').toEqual({ rs: 1, cs: 2 });
  const seen = await bothTabs(page); const ko = korean(seen); console.log('#432 R2', JSON.stringify(seen));
  const at = await page.evaluate(() => document.getElementById('ss-gcell-at')?.textContent.trim() ?? null);
  expect(at, '★칸 머리 = «Cell A•2» 꼴(좌표 그대로 · 지디 판)').toMatch(/^Cell [A-Z]+•\d+$/);
  const all = [...seen.component.text, ...seen.design.text].join(' | ');
  expect({ merged: /1×2 merged/.test(all), unmerge: /Unmerge/.test(all) }, '★R2 합친 칸 머리 = «1×2 merged» · «Unmerge»').toEqual({ merged: true, unmerge: true });
  expect(ko, `★R2 합친 칸 두 탭 보이는 글 한글 0 ${JSON.stringify(ko)}`).toEqual({ component: [], design: [] });
  expect(s.errs).toEqual([]);
});
test('R3 ★섹션 밖 그리드 고름 → 두 탭 보이는 글 한글 0(NG4 «Not inside a section — nothing to punch through»)', async ({ page }) => {
  const s = await scene(page);
  /* 장면: 호스트를 섹션 밖 캔버스 바로 아래로(섹션 다음 형제) — 실앱 길 짐작 0 · 꼴만 */
  const out = await page.evaluate((host) => { const h = document.getElementById(host), sec = h.closest('.section-block'); sec.after(h); window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null;
    h.scrollIntoView({ block: 'center', behavior: 'instant' }); return !h.closest('.section-block'); }, s.host);
  expect(out, '[전제] 그리드 = 섹션 밖').toBe(true);
  await settle(page);
  await pickHost(page, s, 0);
  const seen = await bothTabs(page); const ko = korean(seen); console.log('#432 R3', JSON.stringify(seen));
  const has = (arr, w) => arr.includes(w);   // 표 밖 낱말(지디 판) — 보이는 글 마디 통째로 같음
  expect({ comp: ['Cell lines', 'Cell border', 'Outer border', 'Top', 'Right', 'Bottom', 'Left'].filter((w) => !has(seen.component.text, w)), design: ['Columns', 'Rows'].filter((w) => !has(seen.design.text, w)) },
    '★R3 표 밖 낱말 영어(Cell lines · Cell border · Outer border · Top/Right/Bottom/Left · Columns · Rows) 빠진 것 0').toEqual({ comp: [], design: [] });
  expect(ko, `★R3 섹션 밖 그리드 두 탭 보이는 글 한글 0 ${JSON.stringify(ko)}`).toEqual({ component: [], design: [] });
  expect(s.errs).toEqual([]);
});
test('R4 ★칸 안 글 고름(칸 1·1 가운데 둘째 클릭 = 글) → 빵부스러기 끝 «Block»(지디 판) · 두 탭 한글 0', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s, 0);
  expect(await page.evaluate((c) => { const e = document.querySelector('#canvas .text-block.selected'); return !!e && document.getElementById(c).contains(e); }, s.cells[0]), '[전제] 칸 1·1 안 글 블럭 고름(.text-block.selected)').toBe(true);
  const seen = await bothTabs(page); const ko = korean(seen); console.log('#432 R4', JSON.stringify(seen));
  const t = seen.component.text, i = t.lastIndexOf('›');
  expect(i >= 0 ? t[i + 1] : null, '★R4 빵부스러기 끝 = «Block»').toBe('Block');
  expect(ko, `★R4 글 고른 두 탭 보이는 글 한글 0 ${JSON.stringify(ko)}`).toEqual({ component: [], design: [] });
  expect(s.errs).toEqual([]);
});
/* R5(지디 덧 · 탑-b 261220 · 바탕 ng d83b419a9): 그리드 고름 → Column gap·Row gap 옆 이어짐 select(#ss-gl-col-span · #ss-gl-row-span) 보이는 값·고를 것 = «Per cell / Continuous»(지금 «칸마다 / 이어서») */
test('R5 ★그리드 고름 → 칸 선 이어짐 select 둘 = Per cell / Continuous(보이는 값·고를 것)', async ({ page }) => {
  const s = await scene(page);
  await pickHost(page, s, 2);
  const read = () => page.evaluate(() => ['ss-gl-col-span', 'ss-gl-row-span'].map((id) => { const e = document.getElementById(id); if (!e) return { id, there: false };
    return { id, vis: !!e.getClientRects().length, shown: e.options[e.selectedIndex]?.text ?? null, opts: [...e.options].map((o) => o.text) }; }));
  let got = null;
  for (const k of ['component', 'design']) { await rpTab(page, k); await settle(page); got = await read(); if (got.every((x) => x.vis)) break; }
  console.log('#432 R5', JSON.stringify(got));
  expect(got.map((x) => x.vis), `[전제] 이어짐 select 둘 보임(어느 탭) ${JSON.stringify(got)}`).toEqual([true, true]);
  expect(got.map((x) => ({ shown: x.shown, opts: x.opts })), '★R5 보이는 값 = Per cell · 고를 것 = Per cell / Continuous')
    .toEqual([{ shown: 'Per cell', opts: ['Per cell', 'Continuous'] }, { shown: 'Per cell', opts: ['Per cell', 'Continuous'] }]);
  expect(s.errs).toEqual([]);
});
