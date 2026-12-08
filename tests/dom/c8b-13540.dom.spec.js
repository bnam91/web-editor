/* c8b-13540.dom.spec.js — C8b 현빈 13540 빨강(짠 손 = srv-탑-c8b-test · 고칠 손 = srv-탑-c8b-fix · 앱 손 0) · 바탕 9cb66a7b9
 *   ④ 페이지 Bulk alignment = 받은 시험 셋(063008893 의 3a49e418f · 6e780ad58 · 72d11613b · 9cb66a7b9 빨강 확인) — 여기 새 시험 0
 *   ① F1 글(04) · F2 섹션 — Fill 머리 토글 = 접기/펴기만(칠·블럭 바이트 무변 · data-fill-hidden 0) · F3 잠시 숨김 = 눈(-eye) 보임·눌림 · ⌘Z 한 번
 *   ⑨ S1 글(04) · S2 에셋 — Stroke 절 = 처음부터 펼침 · 선 없는 블럭 = 굵기 0 · 머리 토글 = 접기/펴기만 · 0 = 없음 · 새 블럭 stroke 키 0(새 저장 키·기본 선 0)
 *   ⑩ P1 섹션 Layout 정렬 = 보이는 활성 단추 3(흐린 세로 3 0)
 * 양성대조 = 각 시험 안 «바꾸면 그림이 바뀜»(눈 → 글자 칠 투명 · 굵기 2 → 선 그려짐) 줄. 기다림 = 값·요소 조건(고정 sleep 0). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { showComp, rpTab } = require('./_comp-tab.js');

async function scene(page, make, cls, ready) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, cls }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'c8s'; window.deselectAll(); window.selectSection(sec);
    if (make) { await (0, eval)('window.' + make); const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'c8b'; b.scrollIntoView({ block: 'center' }); window.deselectAll(); window.selectBlock('c8b'); }
    window.clearHistory?.();
  }, { make, cls });
  await page.locator(ready || '#panel-right .prop-section[data-sec]').first().waitFor({ state: 'attached' });
  return errs;
}
const vis = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return !e ? 'none' : e.getClientRects().length ? 'vis' : 'hid'; }, sel);
const html = (page, sel) => page.evaluate((s) => document.querySelector(s).outerHTML, sel);
const hitOk = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === e || e.contains(h)); }, sel);
const secBody = (secSel) => `${secSel} > .prop-sec-body`;
/* 새 블럭 stroke 저장 키 — 블럭과 속의 data-*stroke* 속성 · 인라인 text-stroke(⑨ 새 키·기본 선 0) */
const strokeKeys = (page) => page.evaluate(() => { const b = document.getElementById('c8b'); const out = [];
  for (const e of [b, ...b.querySelectorAll('*')]) { for (const a of e.attributes) if (/^data-.*stroke/i.test(a.name)) out.push(a.name); if (/text-stroke/i.test(e.getAttribute('style') || '')) out.push('style:text-stroke'); }
  return out; });
const unfocus = (page) => page.evaluate(() => document.activeElement?.blur?.());

/* ── ① Fill 머리 토글 = 접기/펴기만 ─────────────────────────────── */
const txtInk = (page) => page.evaluate(() => { const e = document.querySelector('#c8b .tb-body'); const cs = getComputedStyle(e); return { color: cs.color, fill: cs.webkitTextFillColor }; });

test('F1 ① 글(04) Fill 머리 토글 = 접기/펴기만 — 칠·블럭 바이트 무변 · data-fill-hidden 0 · 몸 숨김/보임', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('body')", 'text-block', '#txt-fill-toggle');
  const S = '#panel-right .prop-section[data-sec="fill"]';
  const b0 = await html(page, '#c8b'), ink0 = await txtInk(page);
  expect(await vis(page, secBody(S)), '[전제] Fill 몸 처음 보임').toBe('vis');
  await page.locator('#txt-fill-toggle').click();
  await expect(page.locator('#txt-fill-toggle'), '접힘 = aria-expanded false').toHaveAttribute('aria-expanded', 'false');
  await expect.poll(() => vis(page, secBody(S)), { message: '접힘 = 몸 숨음' }).toBe('hid');
  expect(await page.evaluate(() => document.getElementById('c8b').getAttribute('data-fill-hidden')), '★접기가 칠을 빼지 않음(data-fill-hidden 0 · 현빈 13540)').toBe(null);
  expect(await txtInk(page), '★접어도 글자 칠 그대로').toEqual(ink0);
  expect(await html(page, '#c8b'), '★접어도 블럭 바이트 무변').toBe(b0);
  await page.locator('#txt-fill-toggle').click();
  await expect(page.locator('#txt-fill-toggle')).toHaveAttribute('aria-expanded', 'true');
  await expect.poll(() => vis(page, secBody(S)), { message: '펴면 몸 보임' }).toBe('vis');
  expect(await html(page, '#c8b'), '★펴도 블럭 바이트 무변').toBe(b0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F2 ① 섹션 Fill 머리 토글 = 접기/펴기만 — 섹션 배경·data-fill-hidden 무변', async ({ page }) => {
  const errs = await scene(page, null, null, '#sec-fill-toggle');
  const S = '#panel-right .prop-section[data-sec="fill"]';
  const bg = () => page.evaluate(() => { const s = document.getElementById('c8s'); const cs = getComputedStyle(s); return { hid: s.getAttribute('data-fill-hidden'), style: s.getAttribute('style'), bg: cs.backgroundColor, img: cs.backgroundImage }; });
  const s0 = await bg();
  await page.locator('#sec-fill-toggle').click();
  await expect(page.locator('#sec-fill-toggle')).toHaveAttribute('aria-expanded', 'false');
  await expect.poll(() => vis(page, secBody(S)), { message: '접힘 = 몸 숨음' }).toBe('hid');
  expect(await bg(), '★접어도 섹션 배경·키 그대로(data-fill-hidden 0)').toEqual(s0);
  await page.locator('#sec-fill-toggle').click();
  await expect(page.locator('#sec-fill-toggle')).toHaveAttribute('aria-expanded', 'true');
  expect(await bg(), '★펴도 그대로').toEqual(s0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F3 ① 글(04) 잠시 숨김 = 눈(#txt-fill-eye) — Design 에서 보임·눌림 · 누르면 글자 칠 숨김 · ⌘Z 한 번에 돌아옴', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('body')", 'text-block', '#txt-fill-eye');
  await rpTab(page, 'design');
  const ink0 = await txtInk(page);
  expect(ink0.fill, '[전제] 처음 글자 칠 보임').not.toBe('rgba(0, 0, 0, 0)');
  expect(await vis(page, '#txt-fill-eye'), '★눈 = Design 에서 보임(지금 std-form css 로 숨음)').toBe('vis');
  expect(await hitOk(page, '#txt-fill-eye'), '★눈 = 눌림(가운데 점 = 눈)').toBe(true);
  await page.locator('#txt-fill-eye').click();
  await expect.poll(() => page.evaluate(() => document.getElementById('c8b').getAttribute('data-fill-hidden')), { message: '눈 = 숨김 키' }).toBe('1');
  await expect.poll(() => txtInk(page).then((i) => i.fill), { message: '양성대조 — 눈 누르면 글자 칠 투명' }).toBe('rgba(0, 0, 0, 0)');
  await unfocus(page);
  await page.keyboard.press('Meta+z');
  await expect.poll(() => page.evaluate(() => document.getElementById('c8b')?.getAttribute('data-fill-hidden') ?? null), { message: '★⌘Z 한 번 = 숨김 풀림' }).toBe(null);
  await expect.poll(() => txtInk(page), { message: '★⌘Z 한 번 = 칠 돌아옴' }).toEqual(ink0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── ⑨ Stroke = 늘 펼침 · 끔 = 굵기 0 · 토글 = 접기/펴기만 ─────────────────── */
async function strokeCase(page, { secSel, wSel, drawn, label }) {
  const fold = page.locator(`[data-fold-for="${secSel.slice(1)}"]`);
  expect(await strokeKeys(page), `★${label} 새 블럭 = stroke 저장 키 0(새 키·기본 선 0)`).toEqual([]);
  expect(await vis(page, wSel), `★${label} Stroke 절 처음 펼침 — 굵기 칸 보임(지금 접힘 = 끔)`).toBe('vis');
  if (await fold.count()) await expect(fold, `★${label} 머리 토글 처음 펼침`).toHaveAttribute('aria-expanded', 'true');
  expect(await page.locator(wSel).inputValue(), `★${label} 선 없는 블럭 = 굵기 0`).toBe('0');
  expect(await drawn(page), `[전제] ${label} 선 안 그려짐`).toBe(false);
  const b0 = await html(page, '#c8b');
  if (await fold.count()) {
    await fold.click();
    await expect(fold).toHaveAttribute('aria-expanded', 'false');
    await expect.poll(() => vis(page, wSel), { message: `${label} 접힘 = 몸 숨음` }).toBe('hid');
    expect(await html(page, '#c8b'), `★${label} 접기 = 블럭 바이트 무변(켬/끔 아님)`).toBe(b0);
    await fold.click();
    await expect(fold).toHaveAttribute('aria-expanded', 'true');
    await expect.poll(() => vis(page, wSel)).toBe('vis');
    expect(await html(page, '#c8b'), `★${label} 펴기 = 블럭 바이트 무변(기본 선 안 생김)`).toBe(b0);
  }
  await page.locator(wSel).fill('2'); await page.locator(wSel).dispatchEvent('change');
  await expect.poll(() => drawn(page), { message: `양성대조 — ${label} 굵기 2 = 선 그려짐` }).toBe(true);
  await page.locator(wSel).fill('0'); await page.locator(wSel).dispatchEvent('change');
  await expect.poll(() => drawn(page), { message: `★${label} 굵기 0 = 없음` }).toBe(false);
  expect(await page.locator(wSel).inputValue(), `★${label} 0 이 칸에 남음(하한에 안 잘림)`).toBe('0');
  expect(await vis(page, wSel), `★${label} 0 이어도 절 펼침 그대로`).toBe('vis');
}

test('S1 ⑨ 글(04) Stroke — 늘 펼침 · 굵기 0 · 머리 토글 = 접기/펴기만 · 0 = 없음 · 새 키 0', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('body')", 'text-block', '#txt-stroke-section');
  await rpTab(page, 'design');
  await strokeCase(page, { secSel: '#txt-stroke-section', wSel: '#txt-stroke-w-number', label: '글',
    drawn: (p) => p.evaluate(() => { const e = document.querySelector('#c8b .tb-body'); const cs = getComputedStyle(e); return (parseFloat(cs.webkitTextStrokeWidth) || 0) > 0 || /url\(/.test(cs.filter || ''); }) });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('S2 ⑨ 에셋 Stroke — 늘 펼침 · 굵기 0 · 머리 토글 = 접기/펴기만 · 0 = 없음 · 새 키 0', async ({ page }) => {
  const errs = await scene(page, "addAssetBlock('standard')", 'asset-block', '#asset-stroke-section');
  await rpTab(page, 'design');
  await strokeCase(page, { secSel: '#asset-stroke-section', wSel: '#asset-stroke-num', label: '에셋',
    drawn: (p) => p.evaluate(() => (parseFloat(getComputedStyle(document.getElementById('c8b')).borderTopWidth) || 0) > 0) });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── ⑩ 섹션 Layout 정렬 = 활성 3 ───────────────────────────────── */
test('P1 ⑩ 섹션 Layout 정렬 = 보이는 활성 단추 3 · 흐린 단추 0', async ({ page }) => {
  const errs = await scene(page, null, null, '#sec-align-left');
  const r = await page.evaluate(() => { const s = document.querySelector('#panel-right .prop-section[data-sec="layout"]');
    const bs = [...s.querySelectorAll('.prop-align-group button')].filter((b) => b.getClientRects().length);
    return { on: bs.filter((b) => !b.disabled && b.getAttribute('aria-disabled') !== 'true').map((b) => b.id || b.getAttribute('aria-label')), off: bs.filter((b) => b.disabled || b.getAttribute('aria-disabled') === 'true').length }; });
  expect(r.on, '[전제] 가로 정렬 셋 살아 있음').toEqual(expect.arrayContaining(['sec-align-left', 'sec-align-center', 'sec-align-right']));
  expect(r, '★보이는 정렬 단추 = 활성 3 · 흐린 것 0(현빈 13540 ⑩)').toEqual({ on: ['sec-align-left', 'sec-align-center', 'sec-align-right'], off: 0 });
  expect(errs, errs.join(' | ')).toEqual([]);
});

