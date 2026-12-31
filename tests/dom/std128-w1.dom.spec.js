/* std128-w1 — 매트릭스 128 W1 묶음(탑 261126 · 현빈 22:06 «128칸도 0.9.13 에 최대한» · ~/tp-briefs/task-std128.md · MATRIX.md ③ 각주)
 *   칸 하나 = 그 절을 공용 부품으로 — 슬라이더 = 표준 Layout 슬롯 숫자(layoutSlotNumberHTML · 라벨 끌기 · L-4 «옛 슬라이더 걷음» 꼴) · prop-hint 문장 = title 툴팁
 *   C1 Asset special(Collab)  C2 Shape kind(별)  C3 Shape effects(가림 강도·Inner shadow)  C4 Zoom effects  C5 Modal content
 *   C6 IconCircle content(hint·괄호)  C7 Zoom content(hint)  C8 Gradient fill(hint)
 * ⛔저장 키·숫자 칸 id·범위 무변 — 칸에 값 → 같은 dataset 키로 간다(C1·C2·C4·C5 에서 잰다).
 * 양성대조: 각 패널 파일을 옛 꼴(input[type=range] 줄 · prop-hint)로 되돌리면 그 칸 빨강. */
const { test, expect } = require('@playwright/test');
const { showComp, rpTabFor } = require('./_comp-tab.js');   // ★기대 바뀜(C6b 넓은 판 가름 · 366 C 차례 5 — 그 칸 = Component 절 · Design 보기 숨김 → 탭 열고 누름 · 탑 261208)
const fs = require('fs');
const path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');

/* 끔 판(f8 가름 261231 · s0pos): dstd FAMILY 다 false 로 낸 apply.js(앱 파일 손 0 · overlay) = 옛 한글 갈래 */
const offOverlay = () => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/: true/g, ': false'))]]);
const allOff = (page) => page.evaluate(() => Object.values(window.dstdApply?.FAMILY || { x: 1 }).every((v) => v === false));
async function scene(page, add, opts) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page, opts);   // opts 없음 = undefined = 하네스 옛 길 그대로 · 부름 글 하나(203 래칫)
  await page.evaluate(async (add) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection?.(sec);
    await (0, eval)(`(async () => { ${add} })()`);   // 간접 eval = 전역 «스크립트»라 맨 위 await 가 SyntaxError(C9·C11 이 잰 적 없던 까닭 · srv 261127) ⇒ async 함수로 싸서 부름
  }, add);
  return errs;
}
/* 절 하나 안 — 슬라이더 수 · hint 수 · 숫자 칸이 표준 슬롯(data-part=layout + 끌기 손잡이)인가 */
const secLook = (page, sel, ids = []) => page.evaluate(([sel, ids]) => {
  const s = document.querySelector(sel);
  return s && { range: s.querySelectorAll('input[type=range]').length, hint: s.querySelectorAll('.prop-hint').length,
    slot: ids.filter((id) => !!document.getElementById(id)?.closest('[data-part="layout"]') && !!document.getElementById(id + '-scrub')) };
}, [sel, ids]);
const setNum = async (page, id, v) => { await page.fill('#' + id, String(v)); await page.press('#' + id, 'Enter'); };
const ds = (page, pick, key) => page.evaluate(([pick, key]) => (0, eval)(pick)?.dataset[key] ?? null, [pick, key]);

test('C1 Asset Collab — 갯수·간격·X 크기 = 표준 슬롯 숫자(슬라이더 0) · 칸 → 같은 키', async ({ page }) => {
  const errs = await scene(page, "window.addAssetBlock('logo'); window.showAssetProperties(document.querySelector('#canvas .asset-block'))");
  await page.evaluate(() => { const t = document.getElementById('asset-collab-toggle'); t.checked = true; t.dispatchEvent(new Event('change', { bubbles: true })); });
  await expect(page.locator('#asset-collab-gap-num')).toHaveCount(1);
  await showComp(page, '#asset-collab-gap-num');
  const ids = ['asset-collab-count-num', 'asset-collab-gap-num', 'asset-collab-xsize-num'];
  expect(await secLook(page, '#asset-collab-section', ids), '★Collab 절 슬라이더 0 · 숫자 셋 = 표준 슬롯').toEqual({ range: 0, hint: 0, slot: ids });
  await setNum(page, 'asset-collab-gap-num', 30);
  await expect.poll(() => ds(page, "document.querySelector('#canvas .asset-block')", 'collabGap')).toBe('30');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C2 Shape 별 kind — 꼭짓점·통통함·둥글기 = 표준 슬롯 숫자(슬라이더 0) · 칸 → starPoints', async ({ page }) => {
  const errs = await scene(page, "window.addShapeBlock('star')");
  await expect(page.locator('#shape-star-num')).toHaveCount(1);
  await showComp(page, '#shape-star-num');   // ★기대 바뀜(④ f4 켬 · COMP_TAB_FAMILY.f4 · 현빈 13590): 별 Kind 절 = Component — Design 보기 숨김 → 탭 열고 누름(C1 과 같은 꼴 · 숨음→보임 단언 포함)
  const ids = ['shape-star-num', 'shape-star-inner-num', 'shape-star-round-num'];
  expect(await secLook(page, '.prop-section[data-sec="kind"]', ids)).toEqual({ range: 0, hint: 0, slot: ids });
  await setNum(page, 'shape-star-num', 7);
  await expect.poll(() => ds(page, "[...document.querySelectorAll('#canvas .shape-block')].pop()", 'starPoints')).toBe('7');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C3 Shape effects — 가림 강도 = 표준 슬롯 숫자(Inner shadow 는 그림자 카드로 흡수)(Effects 몸 슬라이더 0)', async ({ page }) => {
  const errs = await scene(page, "window.addShapeBlock('ellipse')");
  // ★기대 바뀜(78 t13B-05 W4 6b1bf2ef7 · 현빈 D1): 원 옛 «Inner shadow» 토글·세기 칸 = 그림자 카드 Inner 줄로 흡수 — 그 패널은 ellipse-inner-shadow-convert E4 가 잰다 · 여기선 걷힘만
  expect(await page.evaluate(() => !!document.getElementById('shape-ellipse-shadow-toggle')), '옛 토글 걷힘').toBe(false);
  await page.evaluate(() => { const t = document.getElementById('shape-redact-toggle'); t.checked = true; t.dispatchEvent(new Event('change', { bubbles: true })); });
  await expect(page.locator('#shape-redact-blur-num')).toHaveCount(1);
  expect(await secLook(page, '.prop-section[data-sec="effects"]', ['shape-redact-blur-num'])).toMatchObject({ range: 0, slot: ['shape-redact-blur-num'] });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C4 Zoom effects — 벌림·최대 농도·농도 곡선 = 표준 슬롯 숫자(슬라이더 0) · 칸 → maxop', async ({ page }) => {
  const errs = await scene(page, 'window.addZoomBlock()');
  await expect(page.locator('#zm-maxop-num')).toHaveCount(1);
  const ids = ['zm-spread-num', 'zm-maxop-num', 'zm-curve-num'];
  expect(await secLook(page, '.prop-section[data-sec="effects"]', ids)).toMatchObject({ range: 0, slot: ids });
  await setNum(page, 'zm-maxop-num', 37);
  await expect.poll(() => ds(page, "document.querySelector('#canvas .zoom-block')", 'maxop')).toBe('37');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C5 Modal content — 아이콘 크기 = 표준 슬롯 숫자(슬라이더 0) · 칸 → iconSize', async ({ page }) => {
  const errs = await scene(page, "window.addModalBlock({ variant: 'icon' }); window.showModalProperties([...document.querySelectorAll('#canvas .modal-block')].pop())");
  await expect(page.locator('#mdl-isize-number')).toHaveCount(1);
  expect(await secLook(page, '.prop-section[data-sec="content"]', ['mdl-isize-number'])).toMatchObject({ range: 0, slot: ['mdl-isize-number'] });
  await rpTabFor(page, '#mdl-isize-number', 'component');   // ★전제 바뀜(⑥ 깃발 f6 켬 13590 — 모달 content 절 = Component 탭 · Design 보기 숨김 → fill 이 보임 기다리다 시간 넘김)
  await setNum(page, 'mdl-isize-number', 40);
  await expect.poll(() => ds(page, "[...document.querySelectorAll('#canvas .modal-block')].pop()", 'iconSize')).toBe('40');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C6 IconCircle content — prop-hint 0(title 로) · 블럭 넣기 낱말 괄호 0', async ({ page }) => {
  const errs = await scene(page, 'window.addIconCircleBlock()');
  await expect(page.locator('#icb-kid-add-kind')).toHaveCount(1);
  expect((await secLook(page, '.prop-section[data-sec="content"]')).hint, '★content hint 0').toBe(0);
  expect(await page.locator('#icb-upload-btn').getAttribute('title'), '★안내 = title(켬 영어 글자째 · f8 가름 261231 · 끔 = C6-off)').toBe('Or drag a file onto the block');
  expect(await page.evaluate(() => [...document.getElementById('icb-kid-add-kind').options].some((o) => /[()]/.test(o.textContent))), '★괄호 낱말 0').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C7 Zoom content · C8 Gradient fill — prop-hint 0(안내 = title)', async ({ page }) => {
  const errs = await scene(page, 'window.addZoomBlock()');
  await expect(page.locator('#zm-img-drop')).toHaveCount(1);
  expect((await secLook(page, '.prop-section[data-sec="content"]')).hint, '★Zoom content hint 0').toBe(0);
  expect(await page.locator('#zm-img-drop').getAttribute('title')).toContain('도형');
  await page.evaluate(async () => { await window.addGradientBlock(); window.showGradientProperties([...document.querySelectorAll('#canvas .gradient-block')].pop()); });
  await expect(page.locator('#grad-stops-bar')).toHaveCount(1);
  expect((await secLook(page, '.prop-section[data-sec="fill"]')).hint, '★Gradient fill hint 0').toBe(0);
  expect(await page.locator('#grad-stops-bar').getAttribute('title')).toContain('중간색');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C9 Mockup kind·content — 라벨 자리 = 이름(기기·섹션) · 손짠 인라인 색(#888·#111) 0 · 단추 = prop-action-btn', async ({ page }) => {
  const errs = await scene(page, "await window.addDeviceMockupBlock('iphone', 360); window.showMockupProperties(document.querySelector('#canvas .mockup-block'))");
  await expect(page.locator('#mkp-device-select')).toHaveCount(1);   // ★기대 바뀜(rpqa A3 · 지디 261128 g3#21 — 기기 = Type 띠 select 한 줄 #mkp-device-select · 옛 «이름 + [변경]»(새 목업 넣기 창) 걷음)
  const r = await page.evaluate(() => {
    const k = document.querySelector('.prop-section[data-sec="kind"]'), c = document.querySelector('.prop-section[data-sec="content"]');
    const inl = [k, c].flatMap((s) => [...s.querySelectorAll('[style]')].filter((e) => /#888|#111|#333|#ddd/i.test(e.getAttribute('style'))).map((e) => e.id || e.tagName));
    return { kindLabel: k.querySelector('#mkp-device-select option:checked')?.textContent.trim(), secLabel: document.getElementById('mkp-sec-id-input')?.closest('.prop-row')?.querySelector('.prop-label')?.textContent.trim() ?? null,
      inl, btn: ['mkp-capture-btn'].every((id) => document.getElementById(id)?.classList.contains('prop-action-btn')) };
  });
  expect(r).toEqual({ kindLabel: 'iPhone', secLabel: '섹션', inl: [], btn: true });   // ★기대 바뀜(r20 미카사 20판 B · 탑 261127): 라벨 칸 = 기기 이름(«기기» 는 title) — 옛 «기기» + 값 span 은 이름이 잘렸다
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C10 Zoom typography — 정렬 = 표준 정렬 단추(aria-label · 그림) · 안내 날 span 0(= 글자 줄 title)', async ({ page }) => {
  const errs = await scene(page, 'window.addZoomBlock()');
  await expect(page.locator('#zm-txa-group')).toHaveCount(1);
  const r = await page.evaluate(() => {
    const t = document.querySelector('.prop-section[data-sec="typography"]');
    return { btns: [...document.querySelectorAll('#zm-txa-group .prop-align-btn')].map((b) => [b.dataset.txa, !!b.getAttribute('aria-label'), !!b.querySelector('svg')]),
      span: [...t.querySelectorAll('span[style]')].filter((e) => /font-size:\s*10px/.test(e.getAttribute('style'))).length,
      title: document.getElementById('zm-tx-on')?.closest('.prop-row')?.title || '' };
  });
  expect(r.btns).toEqual([['left', true, true], ['center', true, true], ['right', true, true]]);
  expect(r.span, '★안내 날 span 0').toBe(0);
  expect(r.title).toContain('더블클릭');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C11 Gradient 타입 낱말 괄호 0 · Mockup·Zoom Appearance 머리 엔드슬롯(눈 = 보류 표식)', async ({ page }) => {
  const errs = await scene(page, "await window.addDeviceMockupBlock('iphone', 360); window.showMockupProperties(document.querySelector('#canvas .mockup-block'))");
  const eye = () => page.evaluate(() => document.querySelector('.prop-section[data-sec="appearance"] .prop-sec-head .ui-app-eye')?.getAttribute('aria-disabled') ?? null);
  await expect.poll(eye, '★Mockup Appearance 머리 눈').toBe('true');
  await page.evaluate(() => { window.addZoomBlock(); window.showZoomProperties?.(document.querySelector('#canvas .zoom-block')); });
  await expect(page.locator('#zm-txa-group')).toHaveCount(1);
  await expect.poll(eye, '★Zoom Appearance 머리 눈').toBe('true');
  await page.evaluate(async () => { await window.addGradientBlock(); window.showGradientProperties([...document.querySelectorAll('#canvas .gradient-block')].pop()); });
  await expect(page.locator('#grad-style')).toHaveCount(1);
  expect(await page.evaluate(() => [...document.getElementById('grad-style').options].map((o) => o.textContent.trim())), '★괄호 낱말 0').toEqual(['Linear', 'Radial']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C6-off 깃발 끔 — IconCircle content prop-hint 0 · 올리기 단추 title = 옛 «…드래그»', async ({ page }) => {
  const errs = await scene(page, 'window.addIconCircleBlock()', { overlay: offOverlay() });
  expect(await allOff(page), '[전제] FAMILY 다 false').toBe(true);
  await expect(page.locator('#icb-kid-add-kind')).toHaveCount(1);
  expect((await secLook(page, '.prop-section[data-sec="content"]')).hint, '★content hint 0').toBe(0);
  expect(await page.locator('#icb-upload-btn').getAttribute('title'), '★끔 안내 = 옛 한글 title').toContain('드래그');
  expect(errs, errs.join(' | ')).toEqual([]);
});
