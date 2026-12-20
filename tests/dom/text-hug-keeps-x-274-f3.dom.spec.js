/* text-hug-keeps-x-274-f3 — #274 빨 덧(네갭 REVIEW-7bd5134e6 짚음 · 탑 261219 · f3 빨 손 · 고칠 손 f7 · 앱 0 · 바탕 f7 7bd5134e6)
 *   흐름 flex 부모(섹션 안 frame-block · align-items stretch) 안 가운데·오른 정렬 제목 → 패널 #txt-ratio(Hug) 진짜 누름 = 글 x 그대로(±1px · Figma hug = 자리 그대로)
 *   짐작: fit-content 로 블럭이 줄며 행 왼끝에 붙어 글이 왼쪽으로 튐
 *   H1 [빨] center · H2 [빨] right · HL [대조] left = 그대로(원래 왼끝)
 *   고정 대기 0(rAF)
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const glyphX = (page) => page.evaluate(() => { const t = document.getElementById('hT'); const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.textContent.trim() ? 1 : 3 }); const n = w.nextNode(); if (!n) return null;
  const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); return { l: Math.round(b.left * 10) / 10, r: Math.round(b.right * 10) / 10 }; });
/* 흔들림 굳힘(f8 문 r274b·c · 261219): HL 대조도 «누르기 전» x 가 판마다 403.7↔420 → 잼 앞에 글꼴 실림 + 배율 멎음 + 글 상자 두 번 같을 때까지(조건 대기 · 고정 대기 0) */
async function steadyX(page) {
  await page.evaluate(() => document.fonts.ready); await waitZoomSettled(page, 100);
  /* 글 상자 두 판 같음 = rAF 마다 지금 읽은 값을 앞 판 값과 견줌(술어 = 참일 때만 풀림 · P2) */
  await page.evaluate(() => { window.__hugPrev = null; });
  await page.waitForFunction(() => { const t = document.getElementById('hT'); const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.textContent.trim() ? 1 : 3 }); const n = w.nextNode(); if (!n) return false;
    const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); const v = Math.round(b.left * 10) + ',' + Math.round(b.right * 10);
    const same = v === window.__hugPrev; window.__hugPrev = v; return same; }, null, { polling: 'raf' });
  return glyphX(page);
}
async function mclick(page, sel) { const c = await page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
  expect(c, `[전제] ${sel} 있음`).not.toBeNull(); await page.mouse.click(c[0], c[1]); await f2(page); }
for (const [id, al, red] of [['H1', 'center', true], ['H2', 'right', true], ['HL', 'left', false]]) {
  test(`${id} ${red ? '[빨]' : '[대조]'} #274 흐름 ${al} 제목 Hug 누름 = 글 x 그대로`, async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 1100 });
    const errs = await bootApp(page);
    await page.evaluate(async () => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
      const b0 = new Set(c.querySelectorAll('.text-block')); window.addTextBlock('h2'); const t = [...c.querySelectorAll('.text-block')].find((e) => !b0.has(e)); t.id = 'hT'; window.deselectAll(); window.selectBlock?.('hT') ?? window.showTextProperties(t); });
    await f2(page);
    const pre = await page.evaluate(() => { const t = document.getElementById('hT'); const up = []; for (let e = t; e && up.length < 5; e = e.parentElement) up.push(`${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]}[${getComputedStyle(e).display}/${getComputedStyle(e).position}]`);
      const par = t.parentElement; return { ok: !!par && getComputedStyle(par).display === 'flex' && !t.closest('[data-free-layout="true"]') && getComputedStyle(t).position !== 'absolute', up }; });
    expect(pre.ok, `[전제] 흐름 flex 부모(섹션 안 frame-block) 안 · 자유배치·띄움 아님 ${JSON.stringify(pre.up)}`).toBe(true);
    await mclick(page, `#panel-right #txt-align-group [data-align="${al}"]`);
    const x0 = await steadyX(page);
    await mclick(page, '#panel-right #txt-ratio');
    expect(await page.evaluate(() => document.getElementById('hT').dataset.hug), '[전제] Hug 켜짐(data-hug)').toBe('true');
    const x1 = await steadyX(page);
    expect({ dl: Math.abs(x1.l - x0.l) <= 1, dr: Math.abs(x1.r - x0.r) <= 1 }, `#274 ${id} ${al} Hug 앞 ${JSON.stringify(x0)} 뒤 ${JSON.stringify(x1)}`).toEqual({ dl: true, dr: true });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
/* ① 지디 (가) — 여러 줄 본문 Hug 전후 줄 간격 같음(line-height 손 0 · 지금 짐작 = Hug 가 line-height:normal 로 바꿈 → 줄 간격 바뀜) */
test('L1 [빨] #274 여러 줄 본문 Hug 누름 = 줄 간격 그대로(±1px)', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const b0 = new Set(c.querySelectorAll('.text-block')); window.addTextBlock('body'); const t = [...c.querySelectorAll('.text-block')].find((e) => !b0.has(e)); t.id = 'hT';
    const ed = t.querySelector('.tb-body') || t.querySelector('[contenteditable]'); ed.innerHTML = '첫째 줄 글입니다<br>둘째 줄 글입니다<br>셋째 줄 글입니다'; window.deselectAll(); window.selectBlock?.('hT') ?? window.showTextProperties(t); });
  await f2(page);
  const lines = () => page.evaluate(() => { const ed = document.querySelector('#hT .tb-body') || document.querySelector('#hT [contenteditable]'); const r = document.createRange(); r.selectNodeContents(ed);
    const tops = [...new Set([...r.getClientRects()].map((b) => Math.round(b.top * 10) / 10))].sort((a, b) => a - b); return { tops, lh: getComputedStyle(ed).lineHeight }; });
  await page.evaluate(() => document.fonts.ready); await f2(page); await f2(page);   // 글꼴·줄 상자 자리 잡은 뒤 잼(첫 잼이 덜 그려진 판을 읽은 적 있음)
  /* 흔들림 굳힘(TRIAGE2 L1 · 간격 52.5 vs 57.6) — 고정 두 틀 대신: 글꼴 다 실림 + 줄 자리가 두 번 잇달아 같을 때까지 */
  { let prev = null; await expect.poll(async () => { const s = JSON.stringify(await page.evaluate(async () => { await document.fonts.ready; return document.fonts.status; }) === 'loaded' && await lines()); const same = s === prev && s !== 'false'; prev = s; return same; }, { intervals: [100, 100, 200], message: '[전제] 글꼴·줄 상자 멎음' }).toBe(true); }
  const a = await lines();
  expect(a.tops.length, `[전제] 세 줄(${JSON.stringify(a)})`).toBe(3);
  // 전제 허용 ±1.5: 줄 상자 top 은 서브픽셀로 반올림돼 간격이 lh 보다 1px 남짓 작게 잡힘(f8 r274d · 56.6 vs 57.6) · 본 단언(앞뒤 간격 같음 ±1)은 그대로
  expect(Math.abs((a.tops[1] - a.tops[0]) - parseFloat(a.lh)) <= 1.5, `[전제] 앞 줄 간격 = line-height ±1.5(${JSON.stringify(a)})`).toBe(true);
  await mclick(page, '#panel-right #txt-ratio');
  expect(await page.evaluate(() => document.getElementById('hT').dataset.hug), '[전제] Hug 켜짐').toBe('true');
  await f2(page);
  const b = await lines();
  const gap = (x) => [x.tops[1] - x.tops[0], x.tops[2] - x.tops[1]];
  expect(gap(b).map((g, i) => Math.abs(g - gap(a)[i]) <= 1), `#274 L1 줄 간격 앞 ${JSON.stringify(gap(a))}(${a.lh}) 뒤 ${JSON.stringify(gap(b))}(${b.lh})`).toEqual([true, true]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
