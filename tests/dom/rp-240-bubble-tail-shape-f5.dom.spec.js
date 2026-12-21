/* rp-240-bubble-tail-shape-f5.dom.spec.js — 우측패널 RP-NEXT15 #240(T2-15510-12 «꼬리=브릿지 tail → 곡률·너비 조절. 모양 역직각삼각형도») 빨 먼저 · 시험 손 f5 ≠ 고칠 손 f6 · 앱 0 · train c2ad9aff0 위로 이음(261219 · 지디 판 ⓐ 새 키 셋 · 고칠 손 f7)
 *   자 = 브릿지 Tail 절(prop-bridge.js:46-67 — 모양 select + 표준 슬롯 숫자 «너비»·«곡률») — 말풍선 패널에도 그 꼴:
 *   모양 고르개(역직각삼각형 갈래 있음) · 너비 숫자 · 곡률 숫자(라벨 한/영 둘 다 받음)
 *   [지킴] 키 없는 옛 문서 = 지금 꼴(꼬리 19×16 · 기본값 = 지금 값) · 고르고 풀기 저장 바이트 같음
 *   [지킴] 너비 바꾸면 꼬리 너비 바뀜 · 곡률·모양 바꾸면 꼬리 path 바뀜 */
const { test, expect } = require('@playwright/test');
const { openBlock, raf } = require('./_golden0915.js');

const W = /^(너비|Width|Tail width)$/i, A = /^(곡률|Curvature|Curve|Arc)$/i, TRI = /역\s*직각|right[\s-]*(angle|triangle)/i;
const find = (page) => page.evaluate(({ W, A, TRI }) => {
  const [w, a, t] = [new RegExp(W, 'i'), new RegExp(A, 'i'), new RegExp(TRI, 'i')];
  const rows = [...document.querySelectorAll('#panel-right .prop-row')].filter((r) => r.getClientRects().length);
  const lab = (r) => (r.querySelector('.prop-label, .prop-field-label')?.textContent || '').trim();
  const num = (re) => rows.find((r) => re.test(lab(r)) && r.querySelector('input[type="number"]'))?.querySelector('input[type="number"]')?.id || null;
  const sel = [...document.querySelectorAll('#panel-right select')].find((s) => s.getClientRects().length && [...s.options].some((o) => t.test(o.textContent) || t.test(o.value)));
  return { width: num(w), arc: num(a), shape: sel?.id || null, triVal: sel ? [...sel.options].find((o) => t.test(o.textContent) || t.test(o.value)).value : null,
    secs: [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].filter((s) => s.getClientRects().length).map((s) => `${s.dataset.sec}:${s.querySelector('.prop-sec-title-text')?.textContent.trim() || ''}`) };
}, { W: W.source, A: A.source, TRI: TRI.source });
const tail = (page) => page.evaluate(() => { const t = window.__gT.querySelector('.tb-bubble-tail'); return { w: Math.round(t.getBoundingClientRect().width * 10) / 10, d: [...t.querySelectorAll('path, polygon')].map((p) => p.getAttribute('d') || p.getAttribute('points')).join('|') }; });
async function put(page, id, v) { const n = page.locator('#' + id); await n.fill(String(v)); await n.dispatchEvent('input'); await n.dispatchEvent('change'); await raf(page); }

/* [지킴] 키 없는 옛 문서 = 고르고 풀기만 해도 저장 바이트 같음(지디 261219 · 새 키는 손댄 때만) */
async function bytesSame(page) {
  const s0 = await page.evaluate(() => { window.deselectAll(); return window.serializeProject(); });
  await page.evaluate(() => { const b = window.__gT; if (window.selectBlock) window.selectBlock(b); else b.click(); });
  await raf(page);
  return page.evaluate((a) => { window.deselectAll(); return a === window.serializeProject(); }, s0);
}
test('#240 [지킴] 키 없는 옛 문서 = 꼬리 지금 꼴(19×16) · 저장 바이트 같음', async ({ page }) => {
  const errs = await openBlock(page, "addSpeechBubbleBlock('left')", 'text-block'); await raf(page);
  const sz = await page.evaluate(() => { const cs = getComputedStyle(window.__gT.querySelector('.tb-bubble-tail')); return [cs.width, cs.height]; });
  expect(sz, '[지킴] 꼬리 기본 꼴 = 19×16(지금 값)').toEqual(['19px', '16px']);
  expect(await bytesSame(page), '[지킴] 옛 문서 바이트 무변').toBe(true);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
test('#240 말풍선 꼬리 = 모양(역직각삼각형)·너비·곡률 칸 + 바꾸면 꼬리 바뀜', async ({ page }) => {
  const errs = await openBlock(page, "addSpeechBubbleBlock('left')", 'text-block'); await raf(page);
  const f = await find(page);
  console.log('BUB-TAIL-PANEL', JSON.stringify(f));
  expect(await page.evaluate(() => !!window.__gT.querySelector('.tb-bubble-tail')), '[전제] 말꼬리 있음').toBe(true);
  expect.soft(f.width, '★꼬리 너비 숫자 칸(라벨 너비/Width · #240)').not.toBeNull();
  expect.soft(f.arc, '★꼬리 곡률 숫자 칸(라벨 곡률/Curvature)').not.toBeNull();
  expect.soft(f.shape, '★꼬리 모양 고르개에 역직각삼각형 갈래').not.toBeNull();
  if (f.width) { const a = await tail(page); await put(page, f.width, 40); await expect.poll(() => tail(page).then((x) => x.w), { message: '[지킴] 너비 바꾸면 꼬리 너비 바뀜' }).not.toBe(a.w); }
  if (f.arc) { const a = await tail(page); await put(page, f.arc, 30); await expect.poll(() => tail(page).then((x) => x.d), { message: '[지킴] 곡률 바꾸면 꼬리 꼴 바뀜' }).not.toBe(a.d); }
  if (f.shape) { const a = await tail(page); await page.locator('#' + f.shape).selectOption(f.triVal); await raf(page); await expect.poll(() => tail(page).then((x) => x.d), { message: '[지킴] 역직각삼각형 고르면 꼬리 꼴 바뀜' }).not.toBe(a.d); }
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
