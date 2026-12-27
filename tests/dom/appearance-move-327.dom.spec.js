/* appearance-move-327.dom.spec.js — 327 APPEARANCE-FIGCRAFT-CLEANUP-01 ①~④(지디 261201 · 탑 판정 · 저장 키 무변 = 자리·라벨만)
 *   M1 «내용 자르기» → Padding 든 절 맨 아래 한 줄 «Clip content»(Figma = 패딩 바로 아래) — 에셋·래디얼·프레임 · 키 dataset.clipContent 그대로(켬 기본 → 끔 'false' · computed overflow 양쪽) · ⌘Z 한 번
 *   M3 라벨 태그 Tag Style 단추 6 → Kind 절 «Style» 드롭다운(115 꼴) · 고르면 옛 단추와 같은 인라인 꼴(키 = 그려진 모양) · ⌘Z 한 번
 *   M4 카드 cvb «이미지 모양» → Content 절 · 키 data-img-shape 그대로
 *   공통 — Appearance 절에 옮긴 줄이 안 남는다
 * 빨강 기대: 바닥 1a85e808b = M1(셋)·M3·M4 빨강(옛 자리 Appearance). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab, rpTabFor, showComp } = require('./_comp-tab.js');   // 차례 5 Component 틀 공용 도우미(Design 숨음 + Component 보이고 눌림 · 지디 C7 조건)
/* ★기대 바뀜(차례 5 · pos ad894f04b — Type 띠(kind) = Design 숨김 · Component 에서만): 타입 단추 = «Design 숨음 + Component 보이고 눌림» 단언 뒤 누름 → Design 으로 돌아옴(뒤 칸은 옛 길 그대로) */
const typeClick = async (page, sel) => { await (await showComp(page, sel, { what: `타입 단추 ${sel}` })).click(); await rpTab(page, 'design'); };

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEUlEQVR4nGM4YWODFTEMLQkAZZlQAVIPr1MAAAAASUVORK5CYII=';   // 8×8 빨강(만든 것)
async function scene(page, make, cls, after = '') {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, cls, after }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    await (0, eval)('window.' + make);
    const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'm327B';
    window.deselectAll(); window.selectBlock(b.id);
    if (after) await (0, eval)(after);   // 패널을 그 블럭 것으로(프레임 = showFrameProperties · 에셋 = 그림 넣고 다시 — 자르는 래퍼는 그림 있을 때만)
  }, { make, cls, after });
  await page.locator('#panel-right .prop-section[data-sec]').first().waitFor({ state: 'attached' });
  /* ★기대 바뀜(차례 5 · ad894f04b) — DOM 첫 절 = kind 띠(Design 숨김) → 띠는 «Design 숨음 + Component 보임» 단언 · 그 뒤 Design 에서 보이는 절 하나 이상 */
  if (await page.locator('#panel-right .prop-kind-band').count() && await page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]:not([disabled])').count()) {   // 탭 줄 범위 밖(radial 등 · 탭 없음) = 띠 그대로 보임 = 손 0
 await showComp(page, '#panel-right .prop-kind-band', { what: 'kind 띠' }); await rpTab(page, 'design'); }
  await page.locator('#panel-right .prop-section[data-sec]:visible').first().waitFor();
  return errs;
}
const secOf = (page, sel) => page.evaluate((sel) => document.querySelector(sel)?.closest('#panel-right .prop-section[data-sec]')?.dataset.sec || null, sel);

/* 자르는 자리(computed overflow 를 재는 요소) — asset-clip-toggle · frame-clip-toggle · circle-clip-q11 와 같은 자리 */
for (const [name, make, cls, id, ovSel, after] of [
  ['asset', "addAssetBlock('standard')", 'asset-block', 'asset-clip-toggle', '#m327B .asset-img-clip', `window.setAssetImageFromSrc(document.getElementById('m327B'), '${PNG}'); window.showAssetProperties(document.getElementById('m327B'));`],
  ['radial', 'addRadialBlock()', 'radial-block', 'rdl-clip-toggle', '#m327B .rdl-cell', ''],
  ['frame', 'addFrameBlock()', 'frame-block', 'ss-clip-toggle', '#m327B', "window.showFrameProperties(document.getElementById('m327B'));"],
]) {
  test(`327 M1 ${name} — «Clip content» = Padding 절 맨 아래 · 키 clipContent · ⌘Z 한 번`, async ({ page }) => {
    const errs = await scene(page, make, cls, after);
    await expect(page.locator('#' + id), '[전제] 패널에 그 체크').toHaveCount(1);
    /* ★기대 바뀜(dstd 표준 절 켬 85aabc7a7 · 계약 v2.1 A Layout 묶음 = 한 절 · 카탈로그 section-layout@main 줄 차례 … exclude-padding · clip-content(맨 끝)) — 옛 «Padding 절 맨 아래 .prop-row» 꼴 대신 Layout 표준 절 clip-content 줄(맨 끝) · 라벨·키·⌘Z 는 그대로 */
    const r = await page.evaluate((id) => {
      const c = document.getElementById(id), sec = c.closest('.prop-section[data-sec]'), row = c.closest('.prop-std > [data-rid]');
      return { doc: sec?.dataset.stdDoc ?? null, rid: row?.dataset.rid ?? null, last: !!row && !row.nextElementSibling, label: c.closest('label')?.textContent.trim() };
    }, id);
    expect(r.doc, '★Padding 든 절 = Layout 표준 절(size·layout·padding 한 절)').toBe('section-layout@main');
    expect(r.rid, '★표준 clip-content 줄').toBe('clip-content');
    expect(r.last, '★절 맨 아래 줄').toBe(true);
    expect(r.label, '★라벨 «Clip content»(FigCraft layout_panel.rs:79)').toBe('Clip content');
    expect(await page.locator('#panel-right .prop-section[data-sec="appearance"] [id$="-clip-toggle"]').count(), '★Appearance 에 안 남음').toBe(0);
    const axis = () => page.evaluate((ovSel) => ({ key: document.getElementById('m327B').dataset.clipContent ?? null, overflow: getComputedStyle(document.querySelector(ovSel)).overflow }), ovSel);
    const before = await axis();
    expect(before.key, '[전제] 기본 = 키 없음(CLIP_DEFAULTS 켬)').toBe(null);
    expect(['hidden', 'clip'], '[전제] 기본 = 자름(computed overflow)').toContain(before.overflow);
    await page.locator(`label:has(> #${id})`).click();
    const off = await axis();
    expect(off.key, '★끔 = 같은 키 clipContent').toBe('false');
    expect(off.overflow, '★끔이 먹었다(computed overflow)').toBe('visible');
    await page.evaluate(() => window.undo());
    expect(await axis(), '★⌘Z 한 번 = 전').toEqual(before);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('327 M3 라벨 태그 — Tag Style = Kind 절 드롭다운 · 고르면 옛 단추 꼴 · ⌘Z 한 번', async ({ page }) => {
  const errs = await scene(page, "addTextBlock('label')", 'text-block');
  const sel = page.locator('#label-shape-select');
  await expect(sel, '★드롭다운').toHaveCount(1);
  expect(await page.evaluate(() => { const s = document.querySelector('#label-shape-select')?.closest('.prop-section[data-sec]'); return s ? `${s.dataset.sec}|${s.dataset.secState}|${s.dataset.secTab === 'design' ? 'design' : 'component'}` : null; }), '★Component 탭 Tag 절(special:Tag)').toBe('special|special:Tag|component');   // ★기대 갈음(지디 261227 16 갈래 (가) · b14d25e1): 06 Tag 제 절(6e5ac5ad6 · bridge/text.js 'special:Tag')
  expect(await page.evaluate(() => [...document.getElementById('label-shape-select').options].map((o) => o.value).filter(Boolean)), '★여섯 꼴 그대로').toEqual(['pill', 'box', 'outline', 'circle', 'oval', 'text']);
  expect(await page.locator('#panel-right .prop-section[data-sec="appearance"] [id^="label-shape-"]').count(), '★Appearance 에 단추 안 남음').toBe(0);
  const look = () => page.evaluate(() => { const t = document.querySelector('#m327B .tb-label'); return { r: t.style.borderRadius, p: t.style.padding, bg: t.style.backgroundColor, bd: t.style.border, shape: t.dataset.shape ?? null }; });
  const before = await look();
  await showComp(page, '#label-shape-select', { what: 'Tag Style 드롭다운(Kind 띠 · ad894f04b)' });
  await sel.selectOption('box');
  expect(await look(), '★옛 «Box» 단추와 같은 꼴(8px · 11px 36px)').toEqual({ ...before, r: '8px', p: '11px 36px', shape: null });
  await expect(sel, '★고른 값 표시 = 그려진 모양').toHaveValue('box');
  await page.evaluate(() => window.undo());
  expect(await look(), '★⌘Z 한 번 = 전').toEqual(before);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('327 M4 카드 cvb — 이미지 모양 = Content 절 · 키 data-img-shape 그대로', async ({ page }) => {
  const errs = await scene(page, 'addCanvasBlock()', 'canvas-block');
  expect(await secOf(page, '#cvb-img-shape-group'), '★Content 절').toBe('content');
  expect(await page.locator('#panel-right .prop-section[data-sec="appearance"] #cvb-img-shape-group').count()).toBe(0);
  await rpTabFor(page, '#cvb-img-shape-group', 'component');   // ★전제 바뀜(⑥ f6 켬 13590): 카드 Content 절 = Component 탭 · Design 보기 숨김 → click 이 보임 기다리다 시간 넘김
  await page.locator('#cvb-img-shape-group [data-shape="circle"]').click();
  expect(await page.evaluate(() => document.getElementById('m327B').dataset.imgShape), '★같은 키').toBe('circle');
  expect(errs, errs.join(' | ')).toEqual([]);
});
