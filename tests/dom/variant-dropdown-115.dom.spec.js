/* variant-dropdown-115.dom.spec.js — 115 RP-VARIANT-DROPDOWN-01 + 116 RP-VARIANT-NOT-IN-HEADER-01(시안 20·21 · FigCraft component_panel.rs:730-745)
 *   V1 Kind 절의 변형 고르기 = «라벨 + 드롭다운» 한 줄(select.prop-select · 세그먼트 단추 묶음 0) · 지금 값이 골라져 있다
 *   V2 드롭다운을 바꾸면 옛 단추와 같은 저장 키에 쓴다(키 무변)
 *   V3(116) 변형 고르기는 머리 줄(.prop-block-label)로 안 올라간다 — Kind 절(머리 바로 아래 띠)에 남는다
 *   패널 = step(방향·스타일) · zoom(모양) · banner02(변형) · infocard(변형) · radial(모양 = 원·호·3~8각 · 마커 · 칸 모양) · grid 인포그래픽(프리셋)
 *   ⛔text-template 의 종류 단추(Text/Quote …) = «종류 바꾸기» → 117(머리 이름 메뉴) 몫 · 여기서 안 잰다
 * 빨강 기대: 바닥 463b8b3f2 = V1·V2 6 패널 빨강(select 없음) · V3 초록(이미 머리 밖). */
const { test, expect } = require('@playwright/test');
const { rpTabFor } = require('./_comp-tab.js');
const RPTF_TAB = { "#panel-right select#bn2-variant": 'component', "#panel-right select#grd-ifg-preset": 'component', "#panel-right select#ifc-variant": 'component', "#panel-right select#rdl-marker": 'component', "#panel-right select#rdl-shape": 'component', "#panel-right select#stb-orient": 'component', "#panel-right select#stb-style": 'component', "#panel-right select#zm-shape": 'component' };   // ② 변수 셀렉터 기대 탭(규칙 = 절 이름 · 녹음 612edbddf) · 없는 셀렉터 = undefined → 빨강
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

async function scene(page, make, sel) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, sel }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    await (0, eval)(make);
    const b = [...sec.querySelectorAll(sel)].pop(); b.id = 'v115B';
    window.deselectAll(); window.selectBlock(b.id);
  }, { make, sel });
  return errs;
}
const ds = (page) => page.evaluate(() => ({ ...document.getElementById('v115B').dataset }));

/* [이름, 만들기, 블럭 셀렉터, [[select id, 라벨, 바꿀 값, (ds) => 저장된 값]…]] */
const PANELS = [
  ['step', 'window.addStepBlock()', '.step-block', [
    ['stb-orient', '방향', 'horizontal', (d) => d.stepOrient],
    ['stb-style', '스타일', 'card', (d) => d.stepStyle]]],
  ['zoom', 'window.addZoomBlock()', '.zoom-block', [
    ['zm-shape', '모양', 'circle', (d) => d.shape]]],
  ['banner02', 'window.addBanner02Block()', '.banner02-block', [
    ['bn2-variant', '변형', '@other', (d) => d.variant]]],
  ['infocard', 'window.addInfoCardBlock()', '.infocard-block', [
    ['ifc-variant', '변형', 'price', (d) => d.variant]]],
  ['radial', 'window.addRadialBlock()', '.radial-block', [
    ['rdl-shape', '모양', 'arc', (d) => d.shape],
    ['rdl-marker', '마커', 'dot', (d) => d.marker]]],
  ['grid-ifg', 'window.addInfographicBlock()', '.grid-block', [
    ['grd-ifg-preset', 'Preset', 'lines', (d) => d.ifgPreset]]],   // ★기대 바뀜(s0pos e8513a0e3 · 옛 그리드 패널 낱말 영어 · 지디 15:1x · 단언 수 같음)
];

/* V1 켬 길(장부 ⑧ · g6-onlyon14-ledger 9~13 만) — 묶음 = apply.js FAMILY_SEL · 옮긴 자리 · 표준 짝 이름표(sections.js lbl-shape·lbl-variant·lbl-preset) */
const V1_FAM = { step: 'card', zoom: 'frame', banner02: 'frame', infocard: 'card', radial: 'shape', 'grid-ifg': 'chart' };
const V1_ON_HOME = { 'stb-orient': 'special', 'rdl-marker': 'special' };   /* rdl-marker = 장부 ⑪(0d5c2809) Kind → special:Radial */
const V1_ON_LABEL = { 'zm-shape': 'Shape', 'bn2-variant': 'Variant', 'rdl-shape': 'Shape', 'grd-ifg-preset': 'Preset', 'stb-style': 'Style', 'rdl-marker': 'Marker' };   /* stb-style «Style» · rdl-marker «Marker» = 장부 ⑪ */

for (const [name, make, sel, picks] of PANELS) {
  test(`115 V1 ${name} — Kind 절 = 라벨 + 드롭다운 · 세그먼트 0`, async ({ page }) => {
    const errs = await scene(page, make, sel);
    const kind = page.locator('#panel-right .prop-section[data-sec="kind"]');
    await expect(kind, '★Kind 절 있음').toHaveCount(1);
    // 115 좁힘(지디 ⓐ) — 변형 고르기만 드롭다운 · 스텝 정렬 단추(#stb-align-group)는 변형 아님 = 배치(C8 A e23037407 이 Kind 끝에 둠)
    await expect(kind.locator('.prop-type-group, .prop-align-group:not(#stb-align-group)'), '★Kind 절 변형 세그먼트 단추 묶음 0').toHaveCount(0);
    const on = await page.evaluate((f) => !!window.dstdApply?.FAMILY?.[f], V1_FAM[name]);
    for (const [id, label] of picks) {
      // 길만 갈래(장부 FAMILY-ON-0916.md ⑧ · g6-onlyon14-ledger 9~13) — 켬: #stb-orient 줄째 special:Step(Component 탭) · 넷 = Kind 그대로 · 라벨 = 표준 칸 짝 이름표 · 끔 = 옛 .prop-row > .prop-label
      const home = on && V1_ON_HOME[id] ? page.locator(`#panel-right .prop-section[data-sec="${V1_ON_HOME[id]}"]`) : kind;
      const s = home.locator(`select.prop-select#${id}`);
      await expect(s, `★${id} = ${on && V1_ON_HOME[id] ? V1_ON_HOME[id] : 'Kind'} 절 안 select`).toHaveCount(1);
      if (on && V1_ON_LABEL[id]) await expect(page.locator(`#panel-right .lrow[data-rid="${id}"] .labtxt`), `★${id} 라벨(표준 짝 이름표)`).toHaveText(V1_ON_LABEL[id]);
      else await expect(page.locator(`#panel-right .prop-row:has(> #${id}) > .prop-label`), `★${id} 라벨`).toHaveText(label);
      expect(await s.evaluate((el) => el.selectedIndex >= 0 && !!el.value), `★${id} 지금 값 골라짐`).toBe(true);
    }
    expect(errs, errs.join(' | ')).toEqual([]);
  });

  test(`115 V2 ${name} — 드롭다운 바꾸면 옛 저장 키에 씀`, async ({ page }) => {
    const errs = await scene(page, make, sel);
    // ★기대 바뀜(a95404185 COMP_TAB_FAMILY.f5 켬 · 현빈 13590 ⑤ 탭 표) — Kind 절(zm-shape 등) = Component 탭 칸 · Design 보기에선 숨음 → 진짜 마우스 전에 Component 탭(rpTab = 탭 없거나 흐림이면 무일)
    await rpTab(page, 'component');
    for (const [id, , to0, read] of picks) {
      const s = page.locator(`#panel-right select#${id}`);
      await expect(s, `★${id} 있음`).toHaveCount(1);
      const to = to0 !== '@other' ? to0 : await s.evaluate((el) => [...el.options].find((o) => !o.selected).value);
      await rpTabFor(page, `#panel-right select#${id}`, RPTF_TAB[`#panel-right select#${id}`]);   // ★기대 바뀜(0d3262457 f6 켬 · 13590)
      await s.selectOption(to);
      expect(read(await ds(page)), `★${id} → 저장 키`).toBe(to);
      await expect(page.locator(`#panel-right select#${id}`), `★${id} 다시 그린 패널도 그 값`).toHaveValue(to);
    }
    expect(errs, errs.join(' | ')).toEqual([]);
  });

  test(`116 V3 ${name} — 변형 고르기는 머리 줄로 안 올라감`, async ({ page }) => {
    const errs = await scene(page, make, sel);
    const head = page.locator('#panel-right .prop-block-label');
    await expect(head, '★머리 줄 있음').toHaveCount(1);
    await expect(head.locator('select, .prop-type-group, .prop-align-group, [data-variant], [data-shape], [data-orient], [data-ifg-pick]'), '★머리 줄 안 변형 고르기 0').toHaveCount(0);
    await expect(page.locator('#panel-right .prop-section[data-sec="kind"]')).toHaveCount(1);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('115 V2b radial — 모양 드롭다운 «5각» = 다각형 · 꼭짓점 5(옛 단추 data-shape="5" 와 같은 키)', async ({ page }) => {
  const errs = await scene(page, 'window.addRadialBlock()', '.radial-block');
  await rpTabFor(page, '#panel-right select#rdl-shape', 'component');   // ★기대 바뀜(0d3262457 f6 켬 · 13590)
  await page.locator('#panel-right select#rdl-shape').selectOption('5');
  const d = await ds(page);
  expect([d.shape, d.count]).toEqual(['poly', '5']);
  await expect(page.locator('#panel-right select#rdl-shape')).toHaveValue('5');
  expect(errs, errs.join(' | ')).toEqual([]);
});
