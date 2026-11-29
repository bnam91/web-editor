/* r20-w1 — 미카사 20판 B(탑 261127) 224 ◑ 둘
 *   P  그래프 원형 «강하게» 그림자: 패널 X·Y·Blur = 2·2·4 인데 화면 = 0·30·80(css/editor-graph.css:329 프리셋)
 *      판정 = 한 값(따로 사는 값 아님): 프리셋 키 dataset.dropShadow 가 CSS filter 를 고르고(editor-graph.css:328-329),
 *      덮어쓰기 키 pieShadowX/Y/Blur/Color 가 있으면 같은 filter 를 인라인으로 «갈음»(drag-utils.js _pieShadowFilterStyle) ⇒ 패널은 보이는 값을 읽어야
 *   M  목업 패널 기기 이름(«iPhone»)이 잘림 → 이름 칸 안에 다 보임 + title
 * 레이아웃 px(offset·scroll 값)·계산 스타일로 잰다 — 화면 px 는 줌 배율을 탄다(dom-screen-px-census Z3) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function pie(page, extra) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const id = await page.evaluate((extra) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="sG" data-section="1"><div class="section-hitzone"></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:40px"></div></div></div>');
    window.rebindAll?.(); window.applyZoom?.(100);
    window.selectSection(document.getElementById('sG')); window.addGraphBlock({ chartType: 'pie' });
    const g = [...document.querySelectorAll('#sG .graph-block')].pop();
    for (const [k, v] of Object.entries(extra)) g.dataset[k] = v;
    window.renderGraph(g); window.showGraphProperties(g);
    return g.id;
  }, extra);
  return { errs, id };
}
/* 보이는 그림자 = .grb-pie-svg 계산 filter 의 drop-shadow 세 수(x y blur) */
const seen = (page, id) => page.evaluate((id) => {
  const f = getComputedStyle(document.querySelector(`#${id} .grb-pie-svg`)).filter;
  const n = [...f.replace(/rgba?\([^)]*\)/, '').matchAll(/(-?[\d.]+)px/g)].map((m) => +m[1]);
  return { x: n[0], y: n[1], blur: n[2], raw: f };
}, id);
const panelVals = (page) => page.evaluate(() => ({ x: +document.getElementById('grb-pie-sh-x-number')?.value, y: +document.getElementById('grb-pie-sh-y-number')?.value, blur: +document.getElementById('grb-pie-sh-blur-number')?.value }));

for (const preset of ['soft', 'strong']) {
  test(`P1 원형 «${preset}» 덮어쓰기 없음 — 패널 X·Y·Blur = 화면에 보이는 그림자`, async ({ page }) => {
    const { errs, id } = await pie(page, { dropShadow: preset });
    const s = await seen(page, id);
    expect(s.raw, '전제: 프리셋 그림자가 그려졌다').toContain('drop-shadow');
    expect(await panelVals(page), `★패널 = 보이는 값 ${s.raw}`).toEqual({ x: s.x, y: s.y, blur: s.blur });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('P2 원형 «강하게» — 패널에서 X 하나만 바꾸면 Y·Blur 는 보이던 값 그대로(2·4 로 튀지 않음) · 저장 키 = pieShadowX', async ({ page }) => {
  const { errs, id } = await pie(page, { dropShadow: 'strong' });
  const before = await seen(page, id);
  await page.fill('#grb-pie-sh-x-number', '5'); await page.press('#grb-pie-sh-x-number', 'Enter');
  await expect.poll(() => page.evaluate((i) => document.getElementById(i).dataset.pieShadowX ?? null, id), '★키 pieShadowX 에 씀(새 키 0)').toBe('5');
  const after = await seen(page, id);
  expect({ x: after.x, y: after.y, blur: after.blur }, `★Y·Blur 그대로 ${before.raw} → ${after.raw}`).toEqual({ x: 5, y: before.y, blur: before.blur });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* P3(탑 20:1x · 224 남은 결정 = 넓힘 · FigCraft «숫자 칸은 보이는 값을 그대로 담는다») — 옛 Y·Blur 상한(그림자 공용 범위)이 프리셋 수보다 작아
 *   보이는 값을 칸에 다시 넣으면(Enter) 상한으로 깎여 그림자가 바뀌었다 ⇒ 상한 ≥ 보이는 값 · 다시 넣어도 보이는 그림자 그대로 · 키 pieShadowY/Blur(새 키 0) */
for (const preset of ['soft', 'strong']) {
  test(`P3 원형 «${preset}» — Y·Blur 칸 상한이 보이는 값을 담는다 · 보이는 값을 다시 넣어도 그림자 그대로`, async ({ page }) => {
    const { errs, id } = await pie(page, { dropShadow: preset });
    const s = await seen(page, id);
    const max = await page.evaluate(() => ({ y: +document.getElementById('grb-pie-sh-y-number').max, blur: +document.getElementById('grb-pie-sh-blur-number').max }));
    expect(max.y >= s.y && max.blur >= s.blur, `★상한 ${JSON.stringify(max)} ≥ 보이는 값 ${s.raw}`).toBe(true);
    for (const [f, k] of [['y', 'pieShadowY'], ['blur', 'pieShadowBlur']]) {
      await page.fill(`#grb-pie-sh-${f}-number`, String(s[f])); await page.press(`#grb-pie-sh-${f}-number`, 'Enter');
      await expect.poll(() => page.evaluate(([i, k]) => document.getElementById(i).dataset[k] ?? null, [id, k]), `★키 ${k}`).toBe(String(s[f]));
    }
    const after = await seen(page, id);
    expect({ x: after.x, y: after.y, blur: after.blur }, `★그림자 그대로 ${s.raw} → ${after.raw}`).toEqual({ x: s.x, y: s.y, blur: s.blur });
    expect(await panelVals(page), '★칸 = 보이는 값').toEqual({ x: s.x, y: s.y, blur: s.blur });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('M1 목업 패널 — 기기 이름(iPhone)이 칸 안에 다 보임(scrollWidth ≤ clientWidth) · title 있음', async ({ page }) => {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection?.(sec);
    window.addDeviceMockupBlock('iphone', 360); window.showMockupProperties(document.querySelector('#canvas .mockup-block'));
  });
  await expect(page.locator('#mkp-device-select')).toHaveCount(1);   // ★기대 바뀜(rpqa A3 · 지디 261128 g3#21 — 기기 = Type 띠 select 한 줄 #mkp-device-select · 옛 «이름 + [변경]»(새 목업 넣기 창) 걷음)
  const r = await page.evaluate(() => {
    const el = document.getElementById('mkp-device-select');   // select 칸 = 고른 이름이 칸 안에(select 폭 = 줄 끝까지) · title = «기기»
    return el && { sw: el.scrollWidth, cw: el.clientWidth, title: (el.options[el.selectedIndex]?.textContent || '') + ' ' + el.title };
  });
  expect(r, '★이름 칸이 있다').toBeTruthy();
  expect(r.sw, `★안 잘림 ${JSON.stringify(r)}`).toBeLessThanOrEqual(r.cw);
  expect(r.title, '★title 에 이름').toContain('iPhone');
  expect(errs, errs.join(' | ')).toEqual([]);
});
