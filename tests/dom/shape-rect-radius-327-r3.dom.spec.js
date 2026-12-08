/* shape-rect-radius-327-r3.dom.spec.js — 327⑤ 지디 리뷰 2회차(~/.gd-work/reviews/327-5-r2-261202.md) 재현
 *   W1 ① Figma JSON — 둥근 사각형 path 에 캔버스 id(fill="url(#grad-…)" · filter="url(#fxsh-…)") 안 남김 → 내보내기 정의(id="g")를 물려받음 · 선형·원뿔·그림자
 *        (받는 쪽 끝까지 = 유닛 figma-stroke-border-4-3 B7r3: 그 JSON 꼴 → svg 안 path 칠 = url(#g))
 *   W2 ② 반경 0 에서 모서리 따로만 고침 → data-shape-radius(대표값 = 최대) 같이 씀
 *   W3 ③ 24 → 0 되돌림 = 블럭 바이트(저장 꼴) 처음 그대로(빈 style="" 0) — 바닥 초록(앱 도형은 늘 인라인 style · 재현 불가 · 지킴 칸)
 *   W4 ④ --shape-r = 그린 path 와 같은 깎은 값(모서리마다 짧은 변 절반)
 *   W5 ⑤(P) 숨은 동안 크기 = 자기 상자 먼저(감싸개 없이 free 프레임에 절대 배치된 도형) — 빨강이면 결함 · 초록이면 «결함 아님» 근거
 *   W6 ⑥(P) 둥근 에셋 → 사각형 바꾸기 = 둥글기가 새 키(data-shape-radius)로 · 감싸개 옛 data-radius 0 — 같은 규칙
 * 빨강 기대: 바닥 40683b147 = W1·W2·W3·W4 빨강 · W5·W6 = 잼. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const W = 300, H = 160;
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ W, H }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    window.addShapeBlock('rectangle');
    const b = [...sec.querySelectorAll('.shape-block')].pop();
    window.updateShapeBlock(b.id, { width: W, height: H, shapeStrokeWidth: 0 });
    window.__rr = b.id; window.deselectAll(); window.selectBlock(b.id); window.showShapeProperties?.(b);
  }, { W, H });
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-section[data-sec="appearance"]'));
  return errs;
}
const raf2 = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const setNum = async (page, id, v) => { await page.fill('#' + id, String(v)); await page.dispatchEvent('#' + id, 'change'); await raf2(page); };
const reopen = (page) => page.evaluate(() => { window.selectBlock(window.__rr); window.showShapeProperties(document.getElementById(window.__rr)); });
/* 블럭 바이트 = 고름 풂(손잡이 등 편집 UI 0) 뒤 outerHTML */
const bytes = (page) => page.evaluate(() => { window.deselectAll?.(); return document.getElementById(window.__rr).outerHTML; });
const figShape = (page) => page.evaluate(() => { const id = window.__rr; let hit = null; const walk = (o) => { if (!o || typeof o !== 'object' || hit) return; if (o.type === 'shape' && o.id === id) { hit = o; return; } Object.values(o).forEach(walk); }; walk(window.buildFigmaExportJSON(null)); return hit; });

test('327⑤r3 W1 ① Figma JSON — 선형·원뿔·그림자 둥근 사각형 path 에 캔버스 id 0 · 내보내기 정의 g 물려받음', async ({ page }) => {
  const errs = await scene(page);
  await setNum(page, 'shape-radius-number', 24);
  const stops = [{ color: '#ff0000', offset: 0 }, { color: '#0000ff', offset: 1 }];
  for (const [name, detail] of [['linear', { type: 'linear', angle: 90, stops, css: 'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)' }], ['conic', { type: 'conic', angle: 0, stops, css: 'conic-gradient(from 0deg, #ff0000 0%, #0000ff 100%)' }]]) {
    await page.evaluate((d) => window._applyShapeGradientFill(document.getElementById(window.__rr), d), detail); await raf2(page);
    expect(await page.evaluate(() => document.getElementById(window.__rr).querySelector('svg.shape-svg > path')?.getAttribute('fill') || ''), `[전제] ${name} 캔버스 path = 캔버스 id 칠`).toMatch(/url\(#grad-/);
    const j = await figShape(page);
    expect(j?.gradientDef || '', `[전제] ${name} 내보내기 정의 id g`).toMatch(/id="g"/);
    expect(j.shapeInner || '', `★${name} path 에 캔버스 칠 id 안 남음(물려받기)`).not.toMatch(/url\(#grad-/);
    expect(j.shapeInner).toMatch(/^<path /);
  }
  await page.evaluate(() => { const b = document.getElementById(window.__rr); window.fxTypesFor(b).find((x) => x.key === 'shadow').add(b); }); await raf2(page);
  /* 그림자 자리 = 로그(그라데 도형에선 path 에 filter 속성이 안 붙을 수 있다 · srv 고침 판 실측) · 단언 = 내보낸 path 에 filter= 0 */
  console.log('W1 shadow', JSON.stringify(await page.evaluate(() => { const b = document.getElementById(window.__rr), svg = b.querySelector('svg.shape-svg');
    return { pathFilter: svg.querySelector(':scope > path')?.getAttribute('filter') || '', svgFilter: svg.style.filter || '', blockFilter: b.style.filter || '', fx: b.dataset.fxShadows ? 'on' : (b.dataset.fxShadow || '') }; })));
  expect((await figShape(page)).shapeInner || '', '★그림자 filter id 안 남음').not.toMatch(/filter=/);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('327⑤r3 W2 ② 반경 0 에서 모서리 따로만 = data-shape-radius(최대) 같이', async ({ page }) => {
  const errs = await scene(page);
  await page.click('#shape-corners');
  await setNum(page, 'shape-radius-number-tl', 20);
  const k = await page.evaluate(() => { const d = document.getElementById(window.__rr).dataset; return { one: d.shapeRadius ?? null, tl: d.shapeRadiusTl ?? null }; });
  expect(k.tl, '[전제] 모서리 키').toBe('20');
  expect(k.one, '★대표 한 값 = 최대 20').toBe('20');
  expect(await page.evaluate(() => getComputedStyle(document.getElementById(window.__rr)).getPropertyValue('--shape-r').trim()), '★자름 변수').toMatch(/^20px/);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('327⑤r3 W3 ③ 24 → 0 = 블럭 바이트 처음 그대로(빈 style 0)', async ({ page }) => {
  const errs = await scene(page);
  /* 재현 판정(srv 바닥 40683b147): 이 칸 바닥 초록 — 앱이 도형 블럭에 늘 인라인 style 을 둔다(style 을 지워도 고름·다시 그림에서 되살아남 · 아래 로그) ⇒ removeProperty 뒤 빈 style="" 이 안 생김 = ③ 앱 길 재현 불가 · 고침(빈 style 치움)은 지킴 꼴 */
  const b0 = await bytes(page); await reopen(page);
  console.log('W3 style', JSON.stringify((b0.match(/ style="[^"]*"/) || [''])[0]));
  await setNum(page, 'shape-radius-number', 24); await setNum(page, 'shape-radius-number', 0);
  expect(await bytes(page), '★바이트 같음').toBe(b0);
  await reopen(page);
  await setNum(page, 'shape-radius-number', 24);
  await page.evaluate(() => window.updateShapeBlock(window.__rr, { shapeType: 'ellipse' }));
  await page.evaluate(() => window.updateShapeBlock(window.__rr, { shapeType: 'rectangle' })); await raf2(page);   // 종류 바꿈 = 같은 길(빈 style 치움)
  expect(await bytes(page), '★종류 바꿈 되돌림도 빈 style 0').not.toMatch(/ style=""/);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('327⑤r3 W4 ④ --shape-r = path 와 같은 깎은 값(짧은 변 절반)', async ({ page }) => {
  const errs = await scene(page);
  await setNum(page, 'shape-radius-number', 10);
  await page.click('#shape-corners');
  await setNum(page, 'shape-radius-number-tl', 200);
  const v = await page.evaluate(() => document.getElementById(window.__rr).style.getPropertyValue('--shape-r').trim());
  expect(v.split(/\s+/)[0], `★왼위 = min(200, ${H}/2) = 80px (잰 값 ${v})`).toBe('80px');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('327⑤r3 W5 ⑤(P) 숨은 동안 크기 = 자기 상자 먼저(감싸개 없이 free 프레임 절대 배치)', async ({ page }) => {
  const errs = await scene(page);
  /* 리뷰가 적은 꼴: free 프레임(600×400) 바로 안에 도형이 제 px 크기(300×160)로 절대 배치 · 감싸개 없음 */
  await page.evaluate(async () => { window.addFrameBlock(); const fr = [...document.querySelectorAll('#canvas .frame-block')].pop(); fr.dataset.freeLayout = 'true'; fr.style.width = '600px'; fr.style.height = '400px';
    const b = document.getElementById(window.__rr), wrap = b.parentElement; fr.appendChild(b); b.style.position = 'absolute'; b.style.left = '10px'; b.style.top = '10px'; b.style.width = '300px'; b.style.height = '160px'; if (wrap !== fr && wrap.classList.contains('frame-block') && !wrap.children.length) wrap.remove();
    fr.closest('.section-block').style.display = 'none'; window.updateShapeBlock(window.__rr, { shapeRadius: 24 }); });
  const d = await page.evaluate(() => document.getElementById(window.__rr).querySelector('svg.shape-svg > path')?.getAttribute('d') || '');
  expect(d, '[전제] 숨은 동안 path').toMatch(/^M/);
  /* 300×160 기준 = rx 24·100/300 = 8 · ry 24·100/160 = 15 · 바깥 프레임(600×400)으로 재면 A4 6 */
  expect(d, `★자기 상자 300×160 기준 호 A8 15 (잰 d ${d.slice(0, 60)})`).toMatch(/A8 15 /);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('327⑤r3 W6 ⑥(P) 둥근 에셋 → 사각형 = 둥글기가 새 키로 · 감싸개 옛 data-radius 0', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(async () => {
    window.addAssetBlock('standard'); const ab = [...document.querySelectorAll('#canvas .asset-block')].pop(); ab.style.borderRadius = '20px';
    window.convertAssetToRect(ab);
    const b = [...document.querySelectorAll('#canvas .shape-block')].pop(), ss = b.parentElement;
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    window.selectBlock(b.id); window.showShapeProperties(b);
    return { key: b.dataset.shapeRadius ?? null, wrapR: ss.dataset.radius ?? null, wrapBR: ss.style.borderRadius || '', panel: document.getElementById('shape-radius-number')?.value ?? null };
  });
  expect(r, '★새 키 20 · 감싸개 둥글기 0 · 패널 20').toEqual({ key: '20', wrapR: null, wrapBR: '', panel: '20' });
  expect(errs, errs.join(' | ')).toEqual([]);
});
