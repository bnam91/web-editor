/* ial-outline-233.dom.spec.js — 0.9.13 233 NEW-현빈QA-IAL-OUTLINE-BLUE-PURPLE-MIX-01 + 234 곁 ②(미카사 휴먼QA 01) · 지디 판정 261126
 *   ⓐ 떠 있는(IAL) 블럭을 고른 동안 섹션 파랑 테두리(css/editor-canvas.css:360 .section-block.selected::after · z 90)를 안 그린다
 *      — 보라 블럭이 섹션 가장자리에 닿으면 파랑 선이 가로질러 «섞여 보임»(현빈 원형 도형). 판정 = (가) 떠 있을 때만(지디 261126).
 *      흐름 블럭을 고를 때 섹션 테두리는 그대로(음성대조).
 *   ⓑ 떠 있는 블럭의 손잡이 = 테두리와 같은 보라(selVariant sticker · overlay-handles.js syncHandleSelVariant) — 빠진 손잡이 여섯 갈래:
 *      ss-resize/ss-radius(프레임·배너) · icon-handle(iconify) · mdl-radius/mdl-overlay(모달) · crt-overlay(cert) · vector-overlay(벡터)
 *   ② 프레임 IAL 켜면 폭이 바뀜(흐름에선 max-width:100% 가 깎던 px 폭이 떠서 풀림 · 796→860) — FigCraft/Figma: IAL 은 크기 안 바꿈
 * 빨강 기대: f93500071 = A1 · B1(여섯 블럭) · W1 빨강 / A0(음성대조) 초록. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const BLUE = /45, 111, 232/;
async function make(page, mk) {
  return page.evaluate(async (mk) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const before = new Set(c.querySelectorAll('*'));
    const [fn, arg] = mk.split(':'); const r = arg ? window[fn](arg) : window[fn](); if (r && r.then) await r;
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const fr = [...c.querySelectorAll('[class*="-block"]')].filter((e) => !before.has(e) && !e.classList.contains('section-block'));
    const b = fr.filter((e) => !fr.some((o) => o !== e && o.contains(e)))[0]; if (!b.id) b.id = 'ialB';
    b.scrollIntoView({ block: 'center' }); window.deselectAll(); return b.id;
  }, mk);
}
async function pick(page, id) {
  const r = await page.evaluate((id) => { const b = document.getElementById(id).getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + Math.min(b.height / 2, 30) }; }, id);
  await page.mouse.click(r.x, r.y);
  await page.waitForSelector('#panel-right [aria-label="Ignore Auto Layout"]', { state: 'visible' });
}
async function ial(page, want) {
  const sel = '#panel-right [aria-label="Ignore Auto Layout"]';
  const on = await page.getAttribute(sel, 'aria-pressed');
  if ((on === 'true') !== want) await page.click(sel);
  await expect.poll(() => page.getAttribute(sel, 'aria-pressed')).toBe(String(want));
}
const secOutline = (page, id) => page.evaluate((id) => { const s = document.getElementById(id).closest('.section-block'); const cs = getComputedStyle(s, '::after'); return { selected: s.classList.contains('selected'), style: cs.outlineStyle, width: cs.outlineWidth, color: cs.outlineColor }; }, id);

test('A0 [음성대조] 흐름 블럭 고름 = 섹션 파랑 테두리 그대로', async ({ page }) => {
  const errs = await bootApp(page);
  const id = await make(page, 'addShapeBlock:ellipse'); await pick(page, id);
  const o = await secOutline(page, id);
  expect(o.selected).toBe(true);
  expect(o.style, '흐름 = 섹션 테두리 있음').not.toBe('none');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('A1 ⓐ 떠 있는 원형 도형 고름 = 섹션 파랑 테두리 안 그림 · 끄면 다시', async ({ page }) => {
  const errs = await bootApp(page);
  const id = await make(page, 'addShapeBlock:ellipse'); await pick(page, id); await ial(page, true);
  await expect.poll(async () => (await secOutline(page, id)).style, { message: '★떠 있는 블럭 고름 = 섹션 테두리 none' }).toBe('none');
  await ial(page, false);
  await expect.poll(async () => (await secOutline(page, id)).style, { message: 'IAL 끄면 섹션 테두리 다시' }).not.toBe('none');
  expect(errs, errs.join(' | ')).toEqual([]);
});

for (const mk of ['addIconifyBlock', 'addModalBlock', 'addFrameBlock', 'addVectorBlock', 'addCertBlock', 'addBannerBlock']) {
  test(`B1 ⓑ ${mk} 떠 있으면 손잡이 = 보라(파랑 0) · 끄면 파랑`, async ({ page }) => {
    const errs = await bootApp(page);
    const id = await make(page, mk); await pick(page, id); await ial(page, true);
    const blueHandles = () => page.evaluate((re) => [...document.querySelectorAll('#ss-handles-overlay *')].filter((e) => { const cs = getComputedStyle(e); return e.getBoundingClientRect().width > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && new RegExp(re).test(cs.borderTopColor) && parseFloat(cs.borderTopWidth) > 0; }).map((e) => String(e.className).split(' ').slice(0, 2).join('.')), BLUE.source);
    await expect.poll(blueHandles, { message: `★${mk} 떠 있는데 파랑 손잡이` }).toEqual([]);
    await ial(page, false);
    await expect.poll(async () => (await blueHandles()).length, { message: '끄면 파랑 손잡이로 돌아옴(흐름 = 종전 파랑)' }).toBeGreaterThan(0);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('W1 ② 프레임 IAL 켜도 보이는 폭 그대로 · 끄면 저장 폭 바이트 그대로', async ({ page }) => {
  const errs = await bootApp(page);
  const id = await make(page, 'addFrameBlock'); await pick(page, id);
  const w0 = await page.evaluate((id) => { const b = document.getElementById(id); return { ow: b.offsetWidth, sw: b.style.width, dw: b.dataset.width ?? null, mw: b.style.maxWidth }; }, id);
  await ial(page, true);
  const w1 = await page.evaluate((id) => document.getElementById(id).offsetWidth, id);
  expect(w1, `★IAL 켬 폭 ${w0.ow} → ${w1}`).toBe(w0.ow);
  await ial(page, false);
  const w2 = await page.evaluate((id) => { const b = document.getElementById(id); return { ow: b.offsetWidth, sw: b.style.width, dw: b.dataset.width ?? null, mw: b.style.maxWidth }; }, id);
  expect(w2, 'IAL 끄면 폭·style.width·dataset.width·maxWidth 처음 그대로').toEqual(w0);
  expect(errs, errs.join(' | ')).toEqual([]);
});
