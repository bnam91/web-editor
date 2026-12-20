/* frame-grid-webflow-cellpanel.dom.spec.js — 12248 ⓒ 칸 패널(현빈 12248 · 지디 261203 · 대성 브리프 ~/DS-12248-261203.md)
 *   칸을 고르면 «칸» 절(칸 r·c · 합치기/풀기)이 패널 맨 위 «같은 자리» — 어느 칸이든(빈 칸 · 글 든 칸 · 합친 칸) 같은 모양
 *   C1 칸 1·1 → 칸 머리(#ss-gcell-at)가 패널 절 중 «맨 앞» 절 안
 *   C2 칸 1·1 · 칸 2·2(글 든 칸) · 합친 칸 → 칸 머리의 패널 몸 기준 세로 자리가 모두 같다 · 셋 다 맨 앞 절
 *   C3 [지킴] 합치기 단추·풀기 그대로(id·글자) · 칸 절 안 숫자 칸 0(span 숫자 ⛔) · 합치기 동작(가려진 칸 내용 빠짐+알림)은 frame-grid-p2a Z3 가 지킴
 *   C4 [지킴] 칸 정렬 단추(Layout 몸)는 그대로 있다
 * 칸 고르기 = ⓐ 길(칸 빈 곳 한 번 클릭). ⛔고정 대기 0. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
    window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 40, rowGap: 40, cellPad: 24 }); const h = document.getElementById(id);
    const k = [...h.children].filter((x) => x.dataset.gridCell === 'true');
    window.deselectAll(); window._activeFrame = k[3]; window.addTextBlock('body', { content: '아래 오른 칸 글' });
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; window.clearHistory?.();
    return { host: id, c: k.map((x) => x.id) };
  });
  // 줌 넘김 끝까지(12fdeb516 W5 뿌리와 같은 까닭 · #canvas-scaler transition)
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
    Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));
  return { errs, ...ids };
}
const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
async function pickCell(page, id) {
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; }); await frames2(page);   // 고른 것 없음에서(옆 칸을 고른 채면 다른 칸 클릭 = 바로 그 칸 · 같은 층 — 지혜맥 9ddcbbdb5 C2 둘째 pickCell)
  const r = await waitStableRect(page, `#${id}`);
  const p = { x: r.left + 6, y: r.top + 6 };
  /* 9470 ①(현빈 12784 · 12248 ⓐ 뒤집음) — 칸 고르기 = 같은 점 두 번(첫 = 그리드 · 둘째 = 그 칸) · 덮개라 [전제] 는 자리로(그 칸 사각형 안 · 다른 칸 아님) */
  expect(await page.evaluate(({ x, y, id }) => { const b = document.getElementById(id).getBoundingClientRect(); return x > b.left && x < b.right && y > b.top && y < b.bottom; }, { ...p, id }), `[전제] 칸 빈 곳 = ${id} 안`).toBe(true);
  await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await page.evaluate((id) => document.getElementById(id).parentElement.classList.contains('selected'), id), '[전제] 첫 클릭 = 그리드').toBe(true);
  await page.mouse.click(p.x, p.y); await frames2(page);
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected') && window._activeFrame?.id === id, id), `[전제] ${id} 고름`).toBe(true);
}
/* 칸 절 = 칸 머리를 품은 패널 절 · 맨 위 = «이름표 상자» 안(패널 몸 첫 .prop-section = 머리 + Type 띠 · js/props/_panel-frame.js buildPanelHTML 끝) — 어느 절 제목 아래도 아님 · 패널 몸 기준 세로 자리
   (자 고침 · 첫 판은 «첫 .prop-section 이 칸 절 자체»로 재서 이름표 상자를 절로 셈 — 빨강 때 잰 절 = layout 묶음의 몸(.prop-sec-part)이라 이 자로도 빨강) */
const cellSec = (page) => page.evaluate(() => {
  const at = document.getElementById('ss-gcell-at'); if (!at) return null;
  const body = document.querySelector('#panel-right .panel-body');
  const secs = [...body.querySelectorAll('.prop-section')];
  const own = at.closest('.prop-section');
  return { first: !!secs[0]?.contains(at), sec: own?.dataset.sec || null, top: Math.round(at.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop),
    nums: own ? own.querySelectorAll('input[type="number"]').length : -1,
    btns: ['ss-gcell-merge-right', 'ss-gcell-merge-down', 'ss-gcell-unmerge'].map((i) => { const b = document.getElementById(i); return b && own?.contains(b) ? b.textContent.trim() : null; }) };
});

test('C1 칸 1·1 고름 → 칸 절이 패널 맨 앞 절', async ({ page }) => {
  const s = await scene(page); await pickCell(page, s.c[0]);
  const a = await cellSec(page);
  expect(a, '[전제] 칸 머리 있음').not.toBeNull();
  expect(a.first, `칸 절 = 맨 위 이름표 상자 안(지금 절 ${a.sec})`).toBe(true);
  expect(s.errs).toEqual([]);
});

test('C2 빈 칸 · 글 든 칸 · 합친 칸 = 칸 절 같은 자리 · 셋 다 맨 앞', async ({ page }) => {
  const s = await scene(page);
  await pickCell(page, s.c[0]); const a = await cellSec(page);
  await pickCell(page, s.c[3]); const b = await cellSec(page);
  await pickCell(page, s.c[0]); await page.evaluate(() => document.getElementById('ss-gcell-merge-right').click()); await frames2(page);
  await pickCell(page, s.c[0]); const m = await cellSec(page);
  expect(await page.evaluate((id) => document.getElementById(id).dataset.gcs, s.c[0]), '[전제] 합친 칸(1×2)').toBe('2');
  expect([a.first, b.first, m.first], '셋 다 맨 앞').toEqual([true, true, true]);
  expect([b.top, m.top], '같은 자리').toEqual([a.top, a.top]);
  expect(s.errs).toEqual([]);
});

test('C3 [지킴] 합치기·풀기 단추 그대로 · 칸 절 안 숫자 칸 0', async ({ page }) => {
  const s = await scene(page); await pickCell(page, s.c[0]);
  const a = await cellSec(page);
  expect(a.btns).toEqual(['Merge right', 'Merge down', 'Unmerge']);   // #432 낱말만(옛 오른쪽과 합치기·아래와 합치기·풀기)
  expect(a.nums, 'span 숫자 칸 ⛔').toBe(0);
  expect(s.errs).toEqual([]);
});

test('C4 [지킴] 칸 정렬 단추 그대로', async ({ page }) => {
  const s = await scene(page); await pickCell(page, s.c[0]);
  expect(await page.evaluate(() => ['ss-align-left', 'ss-align-hcenter', 'ss-align-right'].map((i) => !!document.getElementById(i)))).toEqual([true, true, true]);
  expect(s.errs).toEqual([]);
});
