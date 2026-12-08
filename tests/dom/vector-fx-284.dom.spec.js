/* vector-fx-284.dom.spec.js — 284 RPQA-NEW-VECTOR-STROKE-FX-01 나눔 ⓐ(지디 261205): 벡터(census 69)에 표준 Effects(＋ 메뉴 = 그림자 · 반사)만.
 * ⛔외곽선·새 저장 키 0(외곽선 = 새 줄 VECTOR-OUTLINE-STROKE-01 · 재료 가지 ng/0914-vector-stroke-fx). 그림자 = 옛 fxShadow* 키 · 그리는 자리 = .vb-inner(블럭 뿌리 ⛔ — 선택 테두리에 번짐).
 * 길 = 진짜 클릭(벡터 고르기 · ＋ · 메뉴) · 저장 serializeProject · 다시 열기 applyProjectData · ⌘Z·⇧⌘Z 진짜 키. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const FILL_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2 2h20v20H2z" fill="#000000"/></svg>';
const LINE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2 12h20" stroke="#000000" stroke-width="2" fill="none"/></svg>';

async function scene(page, svg) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); return window.addSection(); });
  await page.evaluate((svg) => { const s = document.querySelector('#canvas .section-block'); s.id = 'sV'; window.deselectAll(); window.selectSection(s);
    const b = window.addVectorBlock(svg); b.id = 'V'; window.deselectAll(); window.clearHistory?.(); }, svg);
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom));
  return errs;
}
async function pick(page) {
  const r = await page.evaluate(() => { const e = document.getElementById('V'); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
  await page.mouse.click(r[0], r[1]);
  await expect.poll(() => page.evaluate(() => !!document.getElementById('vb-w')), '[전제] 벡터 패널').toBe(true);
}
const hasPlus = (page) => expect(page.locator('#vb-fx-add'), '★Effects 고르개 있음(13108 E1 · 옛 ＋ 단추)').toHaveCount(1, { timeout: 3000 });
const { addFx: _addFx, openFxBody } = require('./_fx-add.js');
const addFx = (page, k) => _addFx(page, 'vb', k);   // ★기대 바뀜(C7 ④ · 현빈 13108 E1 · comp2): Effects 머리 [+]·메뉴 걷음 → 펼친 몸 맨 위 고르개 #P-fx-add
const shadowState = (page) => page.evaluate(() => { const b = document.getElementById('V'), i = b?.querySelector('.vb-inner');
  return { inner: /drop-shadow/.test(i?.style.filter || ''), root: b?.style.filter || '', key: b?.dataset.fxShadow ?? null }; });
const savedV = (page) => page.evaluate(() => { const d = JSON.parse(window.serializeProject()), p = d.pages.find((x) => x.id === d.currentPageId) || d.pages[0];
  const t = document.createElement('template'); t.innerHTML = p.canvas; const v = t.content.getElementById('V'); return v ? v.outerHTML : null; });

test('F1 ★칠만 벡터 — Effects 절 + 머리 ＋(표준 · data-std-form) · 메뉴 = 그림자·반사 · Stroke 절 = 외곽선 ＋ 꺼짐(433)', async ({ page }) => {
  const errs = await scene(page, FILL_SVG); await pick(page);
  expect(await page.evaluate(() => { const s = document.querySelector('#panel-right .prop-section[data-sec="effects"]'); return s ? { std: s.hasAttribute('data-std-form') } : null; }), '★Effects 절(std 꼴)').toEqual({ std: true });
  await hasPlus(page);
  await openFxBody(page, 'vb');
  expect(await page.evaluate(() => [...document.getElementById('vb-fx-add').options].map((o) => o.value).filter(Boolean).sort()), '★효과 고르개 = 그림자·반사(13108 E1)').toEqual(['reflect', 'shadow']);
  /* ★기대 바뀜(VECTOR-OUTLINE-STROKE-01 433 · 지디 261206 착수 OK) — 칠만 벡터에 표준 Stroke 절 + ＋(외곽선 · 꺼진 채 = 키 0) · 이 줄은 Effects 만 잰다 */
  expect(await page.evaluate(() => { const s = document.querySelector('#panel-right .prop-section[data-sec="stroke"]'), i = document.getElementById('vb-stroke-on'); return s ? { plus: !!i, on: !!i?.checked } : null; }), '칠만 벡터 Stroke 절 = 외곽선 ＋(꺼짐)').toEqual({ plus: true, on: false });
  expect(errs).toEqual([]);
});

test('F2 ★그림자 ＋ → .vb-inner drop-shadow(블럭 뿌리 0) · fxShadow 키 · 저장·다시 열기 그대로 · ⌘Z·⇧⌘Z 한 칸씩(앞 편집 한 걸음 사이)', async ({ page }) => {
  await scene(page, FILL_SVG); await pick(page);
  await page.locator('#vb-w').fill('150'); await page.locator('#vb-w').press('Enter');
  await expect.poll(() => page.evaluate(() => document.getElementById('V').dataset.w), '[전제] 앞 편집 w 150').toBe('150');
  await hasPlus(page);
  await addFx(page, 'shadow');
  expect(await shadowState(page), '★그림자 = .vb-inner drop-shadow · 블럭 뿌리 filter 0 · fxShadow on').toEqual({ inner: true, root: '', key: 'on' });
  expect(await page.evaluate(() => { const d = JSON.parse(window.serializeProject()), p = d.pages.find((x) => x.id === d.currentPageId) || d.pages[0];
    const t = document.createElement('template'); t.innerHTML = p.canvas; const v = t.content.getElementById('V');
    return { key: v?.getAttribute('data-fx-shadow') || '', inner: /drop-shadow/.test(v?.querySelector('.vb-inner')?.getAttribute('style') || ''), root: /filter/.test(v?.getAttribute('style') || '') }; }),
    '★저장본 = fxShadow 키 · .vb-inner filter · 블럭 뿌리 filter 0').toEqual({ key: 'on', inner: true, root: false });
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press('Meta+KeyZ');
  expect({ ...(await shadowState(page)), w: await page.evaluate(() => document.getElementById('V').dataset.w) }, '★⌘Z 한 칸 = 그림자만 되돌림(w 150 남음)')
    .toEqual({ inner: false, root: '', key: null, w: '150' });
  await page.keyboard.press('Meta+Shift+KeyZ');
  expect(await shadowState(page), '★⇧⌘Z 한 칸 = 그림자 다시').toEqual({ inner: true, root: '', key: 'on' });
  await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); });
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom));
  expect(await shadowState(page), '★다시 열기 = 그림자 그대로').toEqual({ inner: true, root: '', key: 'on' });
});

test('F3 ★반사 ＋ → 반사 카드 · 선 있는 벡터도 Effects 절', async ({ page }) => {
  await scene(page, FILL_SVG); await pick(page);
  await hasPlus(page);
  await addFx(page, 'reflect');
  expect(await page.evaluate(() => !!document.querySelector('#panel-right [data-fx-type="reflect"]')), '★반사 카드').toBe(true);
  await scene(page, LINE_SVG); await pick(page);
  await hasPlus(page);
});

test('F4 [지킴] 옛 파일 바이트 무변 — 칠만·선 있는 벡터 · 패널 열고 닫아도 저장본 같음 · 새 키 0 · 선 있는 벡터 = 옛 Stroke 편집', async ({ page }) => {
  for (const svg of [FILL_SVG, LINE_SVG]) {
    await scene(page, svg);
    const s0 = await savedV(page);
    await pick(page); await page.evaluate(() => window.deselectAll());
    expect(await savedV(page), `★패널 열기만으로 저장본 안 바뀜(${svg === FILL_SVG ? '칠만' : '선 있음'})`).toBe(s0);
    expect(s0, '★외곽선 키 없음').not.toMatch(/data-vb-outline/);
  }
  await pick(page);
  expect(await page.evaluate(() => ({ plus: !!document.getElementById('vb-stroke-on'), width: !!document.getElementById('vb-stroke-w-num') })), '★선 있는 벡터 = 옛 편집(굵기 칸) · ＋ 없음').toEqual({ plus: false, width: true });
});

test('F5 ★좁은 리뷰 ① 뿌리에 옛 filter 든 벡터(옛 setFxShadow 꼴) — 그림자 켬 = 한 겹(.vb-inner 만) · ✕ = 0 겹', async ({ page }) => {
  await scene(page, FILL_SVG);
  await page.evaluate(() => { const b = document.getElementById('V'); b.style.filter = 'drop-shadow(2px 2px 4px rgba(0, 0, 0, 0.5))'; window.clearHistory?.(); });   // 장면: 옛 판이 블럭 뿌리에 남긴 filter(키 없음)
  await pick(page);
  await hasPlus(page);
  await addFx(page, 'shadow');
  const on = await shadowState(page);
  expect({ inner: on.inner, root: on.root, key: on.key }, '★켬 = 한 겹(.vb-inner drop-shadow · 뿌리 옛 filter 지움)').toEqual({ inner: true, root: '', key: 'on' });
  await page.locator('#vb-fxsh-del').click();
  const off = await shadowState(page);
  expect({ inner: off.inner, root: off.root }, '★✕ = 0 겹(.vb-inner · 뿌리 둘 다 filter 없음)').toEqual({ inner: false, root: '' });
});
