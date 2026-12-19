/* rp-350-slide-cell-draggable-leak-f7 — #350 SLIDE-CELL-DRAGGABLE-LEAK-01 빨(원문 = 아이맥 허브 ORIG-0915-350-377.md 92a054c0 · 빨 손 f7 · 고칠 손 typo(#320 손) · 탑 261219 · 바탕 train 282b1a50f · 앱 0)
 *   원문: 슬라이드 칸 sldCell 도 같은 두 식(block-drag.js 프레임 mousedown · _onPressEnd 되켬)으로 draggable true 되켬 → 저장본에 샐 수
 *   R1 [빨] 슬라이드 더블클릭 둘(칸 진입) → 칸에 글 → 그 글 진짜 mouse down → up = 칸 draggable ≠ "true"(진입 뒤·누른 뒤 둘 다) · 저장본(getSerializedCanvas)의 그 칸 여는 태그에 draggable="true" 0
 *   K1 [대조] 슬라이드 밖 보통 흐름 프레임 안 글 같은 누름 = 프레임 draggable "true" 되켬(옛 그대로 · 흐름 프레임 HTML5 끌기 산 채)
 *   고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function boot(page) {
  await page.setViewportSize({ width: 1600, height: 1100 }); const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); });
  await f2(page); return errs;
}
/* 차림(손 길 아님) — slide = 새 슬라이드 첫 칸 / flow = 섹션 흐름 새 프레임 · 그 안 글 블럭 하나 · 고름 비움 */
const prep = (page, kind) => page.evaluate((kind) => {
  const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
  let host;
  if (kind === 'slide') { const b = new Set(document.querySelectorAll('.slide-block')); window.addSlideBlock(); const sl = [...document.querySelectorAll('.slide-block')].find((e) => !b.has(e)); host = sl.querySelector('.sld-cell'); }
  else { const b = new Set(document.querySelectorAll('#canvas .frame-block')); window.addFrameBlock(); host = [...document.querySelectorAll('#canvas .frame-block')].find((e) => !b.has(e) && !e.dataset.sldCell); }
  host.id = host.id || ('h350_' + kind);
  host.querySelectorAll(':scope > .text-block').forEach((t) => t.remove());
  /* 1판: _activeFrame 만으론 글이 섹션에 섬 → 섹션에 넣고 칸 안으로 옮긴 뒤 다시 묶음(로드 길 rebindAll) */
  window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const b0 = new Set(document.querySelectorAll('#canvas .text-block'));
  window.addTextBlock('body', { content: '칸 글 350' }); const nt = [...document.querySelectorAll('#canvas .text-block')].find((e) => !b0.has(e));
  if (nt) host.appendChild(nt.closest('.row') && nt.closest('.row').parentElement !== host ? nt.closest('.row') : nt);
  window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window._enteredFrame = null;
  const t = nt && host.contains(nt) ? nt : null;
  return { host: host.id, t: t && t.id, sld: host.dataset.sldCell === '1', drag0: host.getAttribute('draggable') };
}, kind);
const press = async (page, tid) => {
  const p = await page.evaluate((i) => { const e = document.getElementById(i); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, tid);
  await f2(page); await page.mouse.move(p[0], p[1]); await page.mouse.down(); await f2(page); await page.mouse.up(); await f2(page); await f2(page);
};
const savedOpenTag = (page, id) => page.evaluate((id) => { const s = window.getSerializedCanvas?.(); const html = typeof s === 'string' ? s : JSON.stringify(s || ''); const i = html.indexOf('id=\\"' + id + '\\"') >= 0 ? html.indexOf('id=\\"' + id + '\\"') : html.indexOf('id="' + id + '"');
  if (i < 0) return null; const a = html.lastIndexOf('<', i); return html.slice(a, html.indexOf('>', i) + 1).replace(/\\"/g, '"'); }, id);

/* R1 차림 = 사람 길(drag-guard-311 꼴): 슬라이드 더블클릭 = 고름 → 더블클릭 둘째 = 칸 진입(_activeFrame = sld-cell) → 그 칸에 글 넣음
   (2판 탐침: 앱 함수로 칸에 옮긴 글은 진입 전엔 맨 위가 .sld-track = 칸 누름 자체가 안 닿음 → 옛 판에서도 초(헛 초)) */
async function slideScene(page) {
  await page.evaluate(() => { const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null; const b = new Set(document.querySelectorAll('.slide-block')); window.addSlideBlock(); [...document.querySelectorAll('.slide-block')].find((e) => !b.has(e)).dataset.r350 = 'slide'; window.deselectAll(); });
  await f2(page);
  const pt = await page.evaluate(() => { const sl = document.querySelector('[data-r350="slide"]'); sl.scrollIntoView({ block: 'center' }); const r = sl.getBoundingClientRect(); return [r.left + r.width / 4, r.top + r.height / 2]; });
  await f2(page); await page.mouse.dblclick(pt[0], pt[1]); await f2(page); await page.mouse.dblclick(pt[0], pt[1]);
  await page.waitForFunction(() => !!window._activeFrame?.classList.contains('sld-cell'));
  return page.evaluate(() => { const host = window._activeFrame; host.id = host.id || 'h350_slide'; const b = new Set(document.querySelectorAll('.text-block')); window.addTextBlock('body', { content: '칸 글 350' });
    const t = [...document.querySelectorAll('.text-block')].find((e) => !b.has(e)); return { host: host.id, t: t && host.contains(t) ? t.id : null, sld: host.dataset.sldCell === '1', drag0: host.getAttribute('draggable') }; });
}
test('R1 [빨] #350 슬라이드 칸 안 글 누름 → 칸 draggable "true" 되켬 0 · 저장본에 0', async ({ page }) => {
  const errs = await boot(page); const s = await slideScene(page);
  expect({ sld: s.sld, t: !!s.t }, `[전제] 슬라이드 칸 진입 + 칸 안 글(${JSON.stringify(s)})`).toEqual({ sld: true, t: true });   // 3판: 옛 머리 9262fa57e = 진입·글 넣기 뒤 이미 draggable "true"(샘 = 누르기 전부터) → 본 단언으로 옮김
  await press(page, s.t);
  const after = await page.evaluate((i) => document.getElementById(i).getAttribute('draggable'), s.host);
  const tag = await savedOpenTag(page, s.host);
  expect({ before: s.drag0 === 'true', live: after === 'true', saved: !!tag && /draggable="true"/.test(tag) }, `#350 칸 draggable 진입 뒤=${s.drag0} · 누른 뒤=${after} · 저장 여는 태그 ${tag && tag.slice(0, 200)}`).toEqual({ before: false, live: false, saved: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('K1 [대조] 흐름 프레임 안 글 같은 누름 = 프레임 draggable "true"(옛 그대로)', async ({ page }) => {
  const errs = await boot(page); const s = await prep(page, 'flow');
  expect({ sld: s.sld, t: !!s.t }, `[전제] 흐름 프레임 + 글(${JSON.stringify(s)})`).toEqual({ sld: false, t: true });
  await press(page, s.t);
  expect(await page.evaluate((i) => document.getElementById(i).getAttribute('draggable'), s.host), '[지킴] 흐름 프레임 HTML5 끌기 산 채').toBe('true');
  expect(errs, errs.join(' | ')).toEqual([]);
});
