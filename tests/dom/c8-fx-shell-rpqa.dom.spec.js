/* c8-fx-shell-rpqa.dom.spec.js — C8 D 짝 빨강(Effects·Stroke · 고친 손 쟝 · 짠 손 fill · 탑 261208) — 앱 손 0 · 시험만 · 바탕 C7c ce86d12d8
 *   공용 효과 줄 껍데기 = _effects-section.js effectRowHTML(.ui-fx-row[data-part=effect-row] > .ui-fx-row-head(펼침 단추 data-part=fx-open) + .ui-fx-row-body)
 *   D1 글 스티커 그림자(prop-sticker.js:382 · stk-t-sh-*) = 효과 줄 껍데기 안 · 칸 id 그대로 · X 바꾸면 글 text-shadow 바뀜
 *   D2 글로우 스티커(prop-sticker-glow.js · stk-glow-*) = 효과 줄 껍데기 안 · 칸 id 그대로 · 세기 바꾸면 그림(feFuncA slope) 바뀜
 *   D3 슬라이드 칸 그림자 select(prop-slide.js:54 · #sld-cell-shadow) = 효과 줄 껍데기 안 · 바꾸면 칸 box-shadow 바뀜
 *   D4 글 그림자 색 칸(prop-text-template.js:399 · txt-shadow-color/-hex/-alpha) = colorFieldHTML 꼴(견본·hex·알파 — 공용 window.colorFieldHTML 산출(옛 id 그대로 = ids { color: txt-shadow-color · hex: txt-shadow-color-hex })과 태그·class·id·aria(알파 «Opacity») 같음 · 값·style 뺌)
 *      · hex 바꾸면 글 text-shadow 색 바뀜
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/c8-fx-shell-rpqa.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { openBlock } = require('./_c7-scene.js');
const { addFx } = require('./_fx-add.js');

/* 그 칸이 공용 효과 줄 껍데기 안인가 · 껍데기 머리에 펼침 단추 */
const inRow = (page, sel) => page.evaluate((sel) => { const e = document.querySelector(sel); const row = e && e.closest('.ui-fx-row[data-part="effect-row"]');
  return { has: !!e, row: !!row, open: !!row && !!row.querySelector(':scope > .ui-fx-row-head [data-part="fx-open"]'), inBody: !!row && !!e.closest('.ui-fx-row-body') }; }, sel);
const openRow = async (page, sel) => { const b = await page.evaluate((sel) => { const row = document.querySelector(sel)?.closest('.ui-fx-row'); const body = row && row.querySelector('.ui-fx-row-body'); return !!body && body.hidden; }, sel);
  if (b) await page.evaluate((sel) => document.querySelector(sel).closest('.ui-fx-row').querySelector('[data-part="fx-open"]').click(), sel); };
const setNum = async (page, sel, v) => { await page.evaluate(([sel, v]) => { const e = document.querySelector(sel); e.value = String(v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [sel, v]); };

test('D1 글 스티커 그림자 = 효과 줄 껍데기 · id 그대로 · X 바꾸면 text-shadow 바뀜', async ({ page }) => {
  const errs = await openBlock(page, "addStickerBlock({shape:'text'})", 'sticker-block');
  const r = await inRow(page, '#stk-t-sh-x-num');
  console.log('D1', JSON.stringify(r));
  expect.soft(r, '★stk-t-sh-* = effectRowHTML 껍데기 몸 안(머리 펼침 단추)').toEqual({ has: true, row: true, open: true, inBody: true });
  if (r.has) { await openRow(page, '#stk-t-sh-x-num');
    const ts = () => page.evaluate(() => { const b = window.__ccT; return [b, ...b.querySelectorAll('*')].map((e) => getComputedStyle(e).textShadow).join(';'); });
    const a = await ts(); const v = Number(await page.locator('#stk-t-sh-x-num').inputValue()) || 0;
    await setNum(page, '#stk-t-sh-x-num', v === 7 ? 3 : 7);
    await expect.poll(ts, { message: '[지킴] X 바꾸면 글 text-shadow 바뀜' }).not.toBe(a); }
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('D2 글로우 스티커 = 효과 줄 껍데기 · id 그대로 · 세기 바꾸면 그림 바뀜', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { const c = document.getElementById('canvas'); c.innerHTML = '<div class="section-block" id="secG" style="position:relative;height:320px;background:#101018"><div class="section-inner"></div></div>';
    window.rebindAll?.(); const b = window.makeStickerBlock({ shape: 'glow', fxKind: 'star' }); document.getElementById('secG').appendChild(b); window.__ccT = b; window._selectSticker?.(b); });
  await page.waitForFunction(() => !!document.getElementById('stk-glow-int-num'), null, { timeout: 10000 });
  const r = await inRow(page, '#stk-glow-int-num');
  console.log('D2', JSON.stringify(r));
  expect.soft(r, '★stk-glow-* = effectRowHTML 껍데기 몸 안(머리 펼침 단추)').toEqual({ has: true, row: true, open: true, inBody: true });
  await openRow(page, '#stk-glow-int-num');
  const slope = () => page.evaluate(() => window.__ccT.querySelector('feFuncA')?.getAttribute('slope') ?? null);
  const a = await slope();
  await setNum(page, '#stk-glow-int-num', 20);
  await expect.poll(slope, { message: '[지킴] 세기 바꾸면 그림(feFuncA slope) 바뀜' }).not.toBe(a);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('D3 슬라이드 칸 그림자 select = 효과 줄 껍데기 · 바꾸면 칸 box-shadow 바뀜', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.selectSection(c.querySelector('.section-block')); const made = window.addSlideBlock(); window.__sb = made.block;
    const cell = made.block.querySelectorAll('.sld-cell')[1]; window.__cell = cell; window.deselectAll?.(); cell.classList.add('selected'); window.showFrameProperties(cell); });   // 칸 패널 = 프레임 패널 + slideCellPanelParts(prop-slide.js:241)
  await page.waitForFunction(() => !!document.getElementById('sld-cell-shadow'), null, { timeout: 10000 });
  const r = await inRow(page, '#sld-cell-shadow');
  console.log('D3', JSON.stringify(r));
  expect.soft(r, '★#sld-cell-shadow = effectRowHTML 껍데기 몸 안(머리 펼침 단추)').toEqual({ has: true, row: true, open: true, inBody: true });
  await openRow(page, '#sld-cell-shadow');
  const bs = () => page.evaluate(() => getComputedStyle(window.__cell).boxShadow);
  const a = await bs(), cur = await page.locator('#sld-cell-shadow').inputValue();
  await page.selectOption('#sld-cell-shadow', cur === 'strong' ? 'soft' : 'strong');
  await expect.poll(bs, { message: '[지킴] 그림자 바꾸면 칸 box-shadow 바뀜' }).not.toBe(a);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('D4 글 그림자 색 칸 = colorFieldHTML 꼴 · hex 바꾸면 text-shadow 색 바뀜', async ({ page }) => {
  const errs = await openBlock(page, "addTextBlock('body')", 'text-block');
  await addFx(page, 'txt', 'shadow');
  await page.waitForFunction(() => !!document.getElementById('txt-shadow-color-hex'), null, { timeout: 10000 });
  const r = await page.evaluate(() => {
    const live = document.getElementById('txt-shadow-color-hex').closest('.prop-color-field');
    const t = document.createElement('div'); t.innerHTML = window.colorFieldHTML({ idPrefix: 'txt-shadow-color', ids: { color: 'txt-shadow-color', hex: 'txt-shadow-color-hex' }, hex: '#000000', alpha: 50, label: document.getElementById('txt-shadow-color-hex').getAttribute('aria-label') || 'Color' });
    const sig = (root) => [root, ...root.querySelectorAll('*')].map((e) => e.tagName + '.' + [...e.classList].sort().join('.') + '#' + (e.id || '') + '[' + [...e.attributes].map((a) => a.name).filter((n) => !['value', 'style', 'class', 'id'].includes(n)).sort().join(',') + ']' + (e.classList.contains('prop-color-alpha-input') ? '{' + e.getAttribute('aria-label') + '}' : ''));
    return { live: sig(live), ref: sig(t.querySelector('.prop-color-field')) };
  });
  console.log('D4', JSON.stringify(r.live));
  expect.soft(r.live, '★글 그림자 색 칸 = colorFieldHTML 산출 꼴(태그·class·id·속성 이름 · 알파 aria «Opacity»)').toEqual(r.ref);
  const ts = () => page.evaluate(() => { const b = window.__ccT; return [b, ...b.querySelectorAll('*')].map((e) => getComputedStyle(e).textShadow).join(';'); });
  const a = await ts();
  const hx = page.locator('#txt-shadow-color-hex'); await hx.fill('FF0000'); await hx.press('Enter');
  await expect.poll(ts, { message: '[지킴] hex 바꾸면 글 text-shadow 색 바뀜' }).not.toBe(a);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
