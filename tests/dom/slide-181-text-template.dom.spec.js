/* slide-181-text-template.dom.spec.js — #181 AUDIT1128-NUMFIELD-SLIDER-UNIFY-01 = B8 Q1(현빈 12572 · 지디 판정 ⓑ + ⓒ) · 범위 26 안 글 템플릿 4칸만
 *   칸 넷 = 글 그림자 X·Y·Blur(#txt-shadow-x/y/blur-number · Effects 그림자 카드) · 아이콘텍스트 아이콘 세로(#itb-dy-number)
 *   R1 평소 = 그 칸 줄에 range 0(늘 보이는 슬라이더 걷음)
 *   R2 ⓒ 숫자 칸 아이콘(…-scrub) 좌우 끌기 = 값 바뀜 + 이력 한 칸
 *   R3 ⓑ 그 절 머리 슬라이드 모드 단추(.ui-lay-slide) 켜면 그 칸 줄마다 range 1 · 끄면 0
 *   R4 [지킴] 슬라이드 모드를 켰다 꺼도 블럭 저장 바이트(outerHTML) 같음 · 칸 id 그대로
 *   (공용 부품 기본 꼴 바이트 무변 = 유닛 layout-slot-slide-bytes 가 잼)
 * 장면 = txt-fx-shadow-t401 · icontext-icon-size-valign 그대로 · 고정 대기 0
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect, settledRect } = require('./_root-harness.js');
const rpTabIf = async (page, k) => { const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${k}"]`); if (await t.count() && !(await t.isDisabled()) && (await t.getAttribute('aria-selected')) !== 'true') { await t.click(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); } };   // 차례 5 Component 틀(pos f41843736·ad894f04b) — 탭 없는 패널엔 아무 일 0

async function boot(page) {
  const errs = await bootApp(page);
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  return errs;
}
async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await boot(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="eS" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="eI">
      <div class="gap-block" data-type="gap" style="height:60px"></div><div class="row" id="eR1" data-layout="stack"></div>
      <div class="gap-block" data-type="gap" style="height:40px"></div><div class="row" id="eR3" data-layout="stack"></div>
      <div class="gap-block" data-type="gap" style="height:260px"></div></div></div>`);
    const { block: tb } = window.makeTextBlock('h1'); const tf = window._makeTextFrame();
    window.applyTextOpts(tb, tf, {}, 'h1'); tf.appendChild(tb); tb.id = 'eT'; tf.id = 'eTF';
    const h = tb.querySelector('[class^="tb-"]'); h.textContent = '███'; h.style.color = '#2d6fe8'; h.style.fontSize = '80px'; h.style.lineHeight = '1';
    document.getElementById('eR1').appendChild(tf);
    const { block: sb } = window.makeShapeBlock('rectangle'); sb.id = 'eSh';
    const ss = document.createElement('div'); ss.className = 'frame-block'; ss.id = 'eShF';
    ss.dataset.width = '100'; ss.dataset.height = '100'; ss.style.width = '100px'; ss.style.height = '100px';
    ss.appendChild(sb); document.getElementById('eR3').appendChild(ss);
    window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
  });
  await page.waitForFunction(() => !!document.querySelector('#eT [class^="tb-"]') && !!document.getElementById('eSh'));
  return errs;
}

const PANEL_OF = { eT: 'txt', eSh: 'shape' };
/** 블럭을 진짜 마우스로 고른다 — 그 블럭의 Effects 절이 뜰 때까지(안 뜨면 다시 누른다). */
const pick = async (page, id) => {
  await expect(async () => {
    await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center' }), id);
    const p = await waitStableRect(page, '#' + id).then((q) => [q.left + 6, q.top + q.height / 2]);
    await page.evaluate(() => { window.deselectAll?.(); ['txt', 'shape'].forEach(P => document.getElementById(`${P}-fx-section`)?.remove()); });
    await page.mouse.click(p[0], p[1]);
    await page.waitForFunction(([id, P]) => document.getElementById(id).classList.contains('selected') && !!document.getElementById(`${P}-fx-section`), [id, PANEL_OF[id]], { timeout: 3000 });
  }).toPass({ timeout: 20000 });
};
const choose = async (page, P, key) => {
  if (await page.locator(`#${P}-fx-add-btn`).count()) { await page.click(`#${P}-fx-add-btn`); await page.click(`#${P}-fx-menu [data-fx="${key}"]`); return; }
  const sel = page.locator(`#${P}-fx-add`);
  await sel.scrollIntoViewIfNeeded();
  await sel.click();
  await sel.selectOption(key);
};

const SEC = `<div class="section-block" data-section="1" id="sI"><div class="section-hitzone"></div>
  <div class="section-inner" style="padding-left: 60px; padding-right: 60px;" data-padding-x="60"></div></div>`;
async function setupItb(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  await bootApp(page);
  return page.evaluate((h) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', h); window.rebindAll?.();
    window.selectSection(document.getElementById('sI'));
    window.addIconTextBlock();
    const b = document.querySelector('#sI .icon-text-block');
    window.updateIconTextBlock(b.id, { text: '첫 줄 글입니다 아주 길게 써서 여러 줄로 감기게 만든다 첫 줄 글입니다 아주 길게 써서 여러 줄로 감기게 만든다 첫 줄 글입니다 아주 길게 써서 여러 줄로' });
    b.style.width = '700px';
    window.clearHistory?.();
    return b.id;
  }, SEC).then(async (id) => {
    /* ★서체가 늦게 오면 글이 다시 감겨 높이가 바뀐다(실측 154↔205px) — 자리를 재는 칸이라 «다 온 뒤»에서 시작한다(고정 대기 0). */
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction((id) => { const t = document.querySelector(`#${id} .itb-text`); const h = t.offsetHeight; const ok = window.__itbH === h; window.__itbH = h; return ok; }, id, { polling: 'raf' });
    return id;
  });
}
async function selectItb(page, id) {
  await page.evaluate(() => window.deselectAll?.());
  const r = await waitStableRect(page, `#${id} .itb-text`); await page.mouse.click(r.cx, r.cy);
  await expect(page.locator('#itb-icon-size-number')).toHaveCount(1, { timeout: 3000 });
}

const rowsRange = (page, ids) => page.evaluate((ids) => ids.map((id) => { const n = document.getElementById(id); const r = n && n.closest('.prop-row'); return r ? r.querySelectorAll('input[type=range]').length : -1; }), ids);
const histLen = (page) => page.evaluate(() => window.historyPos ?? -1);
async function scrub(page, id, dx) {
  const h = page.locator(`#${id}-scrub`); await expect(h, `★ⓒ 끌기 손잡이 #${id}-scrub 없음`).toHaveCount(1);
  const b = await h.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2 + dx, b.y + b.height / 2, { steps: 6 }); await page.mouse.up();
}
/* 단추 = 그 칸이 Layout 묶음(.prop-sec-group) 안이면 묶음 머리(㉑ 그대로) · 밖이면 그 절 머리(#181 opt-in) */
async function slideBtnOf(page, id) { return page.evaluate((id) => { const n = document.getElementById(id); const g = n && n.closest('.prop-sec-group'); const s = n && n.closest('.prop-section[data-sec]'); const b = (g && g.querySelector(':scope > .prop-sec-head .ui-lay-slide')) || (s && s.querySelector(':scope > .prop-sec-head .ui-lay-slide')); if (!b) return null; b.setAttribute('data-t181', '1'); return true; }, id); }

const SH = ['txt-shadow-x-number', 'txt-shadow-y-number', 'txt-shadow-blur-number'];
test('T1 글 그림자 X·Y·Blur — 평소 range 0 · 끌기 = 값·이력 한 칸 · 슬라이드 모드 켬 range 3 · 끔 0 · 저장 바이트 같음', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => { try { localStorage.removeItem('goditor.laySlideMode'); } catch (e) {} });
  await pick(page, 'eT');
  await choose(page, 'txt', 'shadow');
  await expect(page.locator('#txt-shadow-x-number')).toBeVisible();
  expect.soft(await rowsRange(page, SH), '★R1 평소 그 칸 줄에 range 가 있다(늘 보이는 슬라이더)').toEqual([0, 0, 0]);
  const v0 = await page.locator('#txt-shadow-x-number').inputValue(), h0 = await histLen(page);
  await scrub(page, 'txt-shadow-x-number', 6);
  await expect.poll(() => page.locator('#txt-shadow-x-number').inputValue(), { message: '★R2 끌어도 값이 안 바뀜' }).not.toBe(v0);
  await expect.poll(() => histLen(page), { message: '★R2 끌기 = 이력 한 칸' }).toBe(h0 + 1);
  const bytes0 = await page.evaluate(() => document.getElementById('eT').outerHTML);
  expect(await slideBtnOf(page, 'txt-shadow-x-number'), '★R3 그 절 머리에 슬라이드 모드 단추 없음').toBe(true);
  await page.click('[data-t181="1"]');
  await expect.poll(() => rowsRange(page, SH), { message: '★R3 켜면 칸 줄마다 range 1' }).toEqual([1, 1, 1]);
  await page.click('[data-t181="1"]');
  await expect.poll(() => rowsRange(page, SH), { message: '★R3 끄면 0' }).toEqual([0, 0, 0]);
  expect.soft(await page.evaluate(() => document.getElementById('eT').outerHTML), '★R4 슬라이드 모드 켬/끔이 블럭 바이트를 바꿈').toBe(bytes0);
  expect(errs).toEqual([]);
});

test('T2 아이콘텍스트 아이콘 세로 — 평소 range 0 · 끌기 = 값·이력 한 칸 · 슬라이드 모드 켬 range 1 · 끔 0 · 저장 바이트 같음', async ({ page }) => {
  const id = await setupItb(page);
  await page.evaluate(() => { try { localStorage.removeItem('goditor.laySlideMode'); } catch (e) {} });
  await selectItb(page, id);
  await rpTabIf(page, 'component');   // ★기대 바뀜(차례 5 · pos f41843736) — Icon Y = Content 절 = Component(현빈 12601 366 A · prop-text-template.js _itbIconY)
  await expect(page.locator('#itb-dy-number')).toHaveCount(1);
  await expect(page.locator('#itb-dy-number-scrub'), '★Icon Y 끌기 손잡이 = Component 에서 보임').toBeVisible();
  expect.soft(await rowsRange(page, ['itb-dy-number']), '★R1 평소 range 있음').toEqual([0]);
  const v0 = await page.locator('#itb-dy-number').inputValue(), h0 = await histLen(page);
  await scrub(page, 'itb-dy-number', 6);
  await expect.poll(() => page.locator('#itb-dy-number').inputValue(), { message: '★R2 끌어도 값이 안 바뀜' }).not.toBe(v0);
  await expect.poll(() => histLen(page), { message: '★R2 끌기 = 이력 한 칸' }).toBe(h0 + 1);
  const bytes0 = await page.evaluate((id) => document.getElementById(id).outerHTML, id);
  expect(await slideBtnOf(page, 'itb-dy-number'), '★R3 그 절 머리에 슬라이드 모드 단추 없음').toBe(true);
  await page.click('[data-t181="1"]');
  await expect.poll(() => rowsRange(page, ['itb-dy-number']), { message: '★R3 켜면 range 1' }).toEqual([1]);
  await page.click('[data-t181="1"]');
  await expect.poll(() => rowsRange(page, ['itb-dy-number']), { message: '★R3 끄면 0' }).toEqual([0]);
  expect.soft(await page.evaluate((id) => document.getElementById(id).outerHTML, id), '★R4 슬라이드 모드 켬/끔이 블럭 바이트를 바꿈').toBe(bytes0);
});
/* T3(태양 리뷰 · 지디 판 · Layout 묶음 규칙 v1.20): 절 머리에 공용 접기 토글(.ui-fold)이 있으면 슬라이드 모드 단추 = 접기 «왼쪽»(Effects 글 그림자 카드) */
test('T3 Effects 머리 — 슬라이드 단추가 접기 토글 왼쪽', async ({ page }) => {
  await setup(page);
  await pick(page, 'eT');
  await choose(page, 'txt', 'shadow');
  await expect(page.locator('#txt-shadow-x-number')).toBeVisible();
  const r = await page.evaluate(() => { const s = document.getElementById('txt-shadow-x-number').closest('.prop-section[data-sec]'); const h = s && s.querySelector(':scope > .prop-sec-head');
    const kids = h ? [...h.children] : []; const sl = kids.findIndex((k) => k.classList.contains('ui-lay-slide')), fo = kids.findIndex((k) => k.classList.contains('ui-fold'));
    return { sl, fo }; });
  console.log('[T3]', JSON.stringify(r));
  expect(r.fo, '접기 토글 없음(fold 판 아님)').toBeGreaterThan(-1);
  expect(r.sl, '★T3 슬라이드 단추가 접기 오른쪽').toBeLessThan(r.fo);
});
/* T4(12601 · 탑 판 «10 Icon Y → Component» · A ext 몫): Icon Y 줄(#itb-dy-number · #181 꼴) = Content 절(방향 줄 아래) · Layout 절엔 Gap 만 · 슬라이드 단추 = 그 Content 절 머리 */
test('T4 아이콘글 Icon Y = Content 절 · 슬라이드 단추 따라감', async ({ page }) => {
  const id = await setupItb(page);
  await selectItb(page, id);
  await expect(page.locator('#itb-dy-number')).toHaveCount(1);
  const r = await page.evaluate(() => { const n = document.getElementById('itb-dy-number'); const s = n && n.closest('.prop-section[data-sec]');
    const dir = document.getElementById('itb-dir-group'); const gap = document.getElementById('itb-gap-number');
    return { sec: s && s.dataset.sec, sameAsDir: !!(s && dir && s.contains(dir)), gapSec: gap && gap.closest('.prop-section[data-sec]')?.dataset.sec, slideHere: !!(s && s.querySelector(':scope > .prop-sec-head .ui-lay-slide')) }; });
  console.log('[T4]', JSON.stringify(r));
  expect(r).toEqual({ sec: 'content', sameAsDir: true, gapSec: 'layout', slideHere: true });
});
