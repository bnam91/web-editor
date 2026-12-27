/* std0914-f6d-rest.dom.spec.js — 0.9.14 ⑥-d 남은 둘(F6D-REST-BEFORE-AFTER.md · 고침 7dc0e6379 prop-text-template.js)
 *  ① 06 태그 «배경색»(label-bg-*) = Component Type 절 · 11 말풍선 «배경색»(bubble-bg-*) = Component Bubble 절 · 둘 다 Design Fill 엔 없음 ·
 *     Design 에서 숨고 Component 에서 보이고 눌림(_comp-tab.js showComp 단언 넷) · 값 바꾸면 캔버스(블럭 DOM)가 바뀜
 *  ② 13 라이너 Typography = 표준 몸 — 글자크기 = 표준 Font 줄 크기 자리 · 자간 = LS 열 · 옛 슬롯 줄(#lnr-typo-slots «Size/Spacing» 라벨) 걷힘 ·
 *     곡선이 못 받는 꾸밈(B I U S 형광펜 · 줄간격) = 흐림 + 까닭 · 크기 바꾸면 캔버스 바뀜  (② = 코드 손 0 → 바탕·고침 둘 다 초록 = 지킴)
 *  양성대조: Z0 칸을 뺀 판 → showComp 빨강 · 바탕 5c6e16687 → ① 넷 빨강(배경색이 Design Fill 에 있음)
 * 실행: npx playwright test -c tests/dom/playwright.dom.config.js tests/dom/std0914-f6d-rest.dom.spec.js --workers=1 --retries=0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { showComp, rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, add) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (add) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); window.applyZoom?.(100);
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); await (0, eval)(add);
    const b = [...sec.querySelectorAll('.text-block')].pop(); b.id = 'f6B'; window.deselectAll();
    b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
    b.dispatchEvent(new MouseEvent('mousedown', o)); b.dispatchEvent(new MouseEvent('mouseup', o)); b.dispatchEvent(new MouseEvent('click', o));
  }, add);
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-section[data-sec]'), null, { timeout: 10000 }); await raf(page);
  return errs;
}
const snap = (page) => page.evaluate(() => { const b = document.getElementById('f6B'); return b.innerHTML + '|' + b.getAttribute('style') + '|' + JSON.stringify({ ...b.dataset }); });
const setVal = (page, sel, v) => page.evaluate(([s, v]) => { const e = document.querySelector(s); e.value = String(v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [sel, v]);
const secOf = (page, id) => page.evaluate((id) => document.getElementById(id)?.closest('.prop-section[data-sec]')?.dataset.sec ?? null, id);
async function moved(page, sel, what, fx) {
  await rpTab(page, 'design'); await raf(page);
  const loc = await showComp(page, sel, { what });
  if (fx) { const a = await snap(page); await fx(page, loc); await raf(page); const b = await snap(page); expect(b, `★${what} — 값 바꾸면 캔버스가 바뀐다`).not.toBe(a); }
}
/* Design Fill 절 안에 그 칸들이 하나도 없다 */
const notInFill = (page, ids, what) => page.evaluate((ids) => ids.filter((i) => !!document.querySelector(`#panel-right .prop-section[data-sec="fill"] #${i}`)), ids)
  .then((r) => expect(r, `★${what} — Design Fill 에 남은 배경색 칸`).toEqual([]));

/* ── ① 06 태그 ── */
test('T06 태그 배경색 = Component Type · Design Fill 엔 없음 · 바꾸면 배경 바뀜', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('label')");
  await notInFill(page, ['label-bg-color', 'label-bg-hex', 'label-bg-none'], '06');
  /* ★기대 갈음(지디 261227 탑-b 8 갈래 ⑥ (가)): dc0b4e06e — 06 Tag 줄 열쇠 kind → special:Tag(Component 탭 Tag 절 · 다섯 칸) · 칸은 Component 탭 그대로 */
  expect(await page.evaluate(() => { const s = document.getElementById('label-bg-hex')?.closest('.prop-section[data-sec]'); return s ? `${s.dataset.sec}|${s.dataset.secState}|${s.dataset.secTab === 'design' ? 'design' : 'component'}` : null; }), '★06 배경색 = Component 탭 Tag 절(special:Tag)').toBe('special|special:Tag|component');
  expect(await page.evaluate(() => document.querySelectorAll('#label-bg-hex').length), 'id 하나').toBe(1);
  await moved(page, '#label-bg-hex', '06 배경색 hex', (p) => setVal(p, '#label-bg-hex', 'ff0000'));
  await moved(page, '#label-bg-none', '06 배경색 없음', async (p) => { await p.locator('#label-bg-none').click(); });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('T06b 태그 Design Fill = 글자색 표준 줄만 남음(빈 절 아님)', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('label')");
  await rpTab(page, 'design');
  expect(await page.evaluate(() => { const f = document.querySelector('#panel-right .prop-section[data-sec="fill"]'); return { vis: !!f?.getClientRects().length, row: !!f?.querySelector('.ui-fill .prop-color-field, .lrow[data-rid="color"] .prop-color-field'),   /* ★기대 바뀜(dstd 켬 · section-fill@main color 줄) */
      slot: !!f?.querySelector('[data-slot-kind="tag-bg"]') }; }),
    '★06 Fill = 글자색 줄 · tag-bg 슬롯 0').toEqual({ vis: true, row: true, slot: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── ① 11 말풍선 ── */
test('B11 말풍선 배경색 = Component Bubble · Design Fill 엔 없음 · 바꾸면 배경 바뀜', async ({ page }) => {
  const errs = await scene(page, "addSpeechBubbleBlock('left')");
  await notInFill(page, ['bubble-bg-color', 'bubble-bg-hex', 'bubble-bg-alpha'], '11');
  expect(await secOf(page, 'bubble-bg-hex'), '★11 배경색 = special(Bubble) 절').toBe('special');
  expect(await page.evaluate(() => document.getElementById('bubble-bg-hex')?.closest('#txt-bubble-section') != null), '★Bubble 절 안').toBe(true);
  await moved(page, '#bubble-bg-hex', '11 배경색 hex', (p) => setVal(p, '#bubble-bg-hex', '00ff00'));
  await moved(page, '#bubble-bg-alpha', '11 배경색 %', (p) => setVal(p, '#bubble-bg-alpha', 40));
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── ② 13 라이너 Typography = 표준 몸(지킴) ── */
test('L13 라이너 Typography 표준 몸: 크기·자간 표준 자리 · 옛 슬롯 라벨 걷힘 · 꾸밈 흐림+까닭 · 크기 바꾸면 캔버스 바뀜', async ({ page }) => {
  const errs = await scene(page, "addLinerBlock('arc-up')");
  await rpTab(page, 'design'); await raf(page);
  const r = await page.evaluate(() => { const ty = document.querySelector('#panel-right .prop-section[data-sec="typography"]'), fs = document.getElementById('lnr-fontsize'), ls = document.getElementById('lnr-letterspacing');
    const deco = ['bold', 'italic', 'underline', 'strike', 'highlight'].map((k) => ty?.querySelector(`[id$="-${k}-btn"]`)).filter(Boolean);
    return { std: /std$/.test(ty?.dataset.order || ''), fsIn: !!fs && ty.contains(fs), fsVis: !!fs?.getClientRects().length, lsCol: !!ls?.closest('#lnr-ls-col')?.closest('.prop-lhls-row'), oldSlots: !!document.getElementById('lnr-typo-slots'),
      oldLabel: [...(ty?.querySelectorAll('.prop-label') || [])].some((l) => /^(Size|Spacing)$/.test(l.textContent.trim()) && !l.closest('#lnr-ls-col') && !l.closest('.prop-icon-input')),
      inCurve: !!fs?.closest('#liner-controls-section'), deco: deco.length, decoOff: deco.every((e) => e.disabled && e.getAttribute('aria-disabled') === 'true' && /곡선/.test(e.title)),
      lhOff: (() => { const lh = ty?.querySelector('input[aria-label="줄간격"]'); return !!lh && (lh.disabled || lh.getAttribute('aria-disabled') === 'true') && /곡선/.test(lh.title); })() };   /* ★기대 바뀜(dstd 켬 · 숫자 칸 흐림 = readOnly + aria-disabled · 앱 #176) */
  });
  expect(r, '★13 Typography 표준 몸').toMatchObject({ fsIn: true, fsVis: true, oldSlots: false, oldLabel: false, inCurve: false, deco: 5, decoOff: true, lhOff: true });   /* ★기대 바뀜(dstd 켬 · std 차례 표지·#lnr-ls-col 줄 = 옛 꼴 · 자리·흐림·배선 그대로 잼) */
 
  const a = await snap(page); await setVal(page, '#lnr-fontsize', 44); await raf(page);
  expect(await snap(page), '★13 크기 → 캔버스 바뀜').not.toBe(a);
  const b = await snap(page); await setVal(page, '#lnr-letterspacing', 6); await raf(page);
  expect(await snap(page), '★13 자간 → 캔버스 바뀜').not.toBe(b);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 양성대조 — 옮긴 칸 하나를 일부러 뺀 판에서 showComp 가 빨강 */
test('Z0 양성대조: 말풍선 배경색 칸을 뺀 판 → showComp 빨강', async ({ page }) => {
  await scene(page, "addSpeechBubbleBlock('left')");
  await page.evaluate(() => document.getElementById('bubble-bg-hex').closest('.prop-color-field').remove());
  await expect(showComp(page, '#bubble-bg-hex', { what: '뺀 칸' })).rejects.toThrow();
});
