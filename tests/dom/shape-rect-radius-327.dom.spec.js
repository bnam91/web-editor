/* shape-rect-radius-327.dom.spec.js — 327 ⑤ 도형 사각형 Corner radius(지디 261201 OK · 새 키 data-shape-radius + data-shape-radius-tl/tr/br/bl · ★기대 바뀜 리뷰 1회차 ①: 옛 data-radius = Offset Path 것)
 *   키 없음 = 옛 바이트(<rect … rx="0"/>) · 산출물 길마다 한 칸(탑 261201): 캔버스 · 크기 바꿈 · 모서리 따로 · ⌘Z · 저장 왕복 · 복제 · 붙여넣기 · MCP · Figma JSON · PNG
 *   모서리 판정 = 그려진 SVG 의 isPointInFill(px → viewBox 환산 · 늘임 viewBox 라 축마다) — «원형 모서리»면 대각선 안쪽 점은 칠 안 · 모서리 꼭짓점은 칠 밖
 *   ⚠️한계(근거에 적음): 줌 빛줄기 실루엣은 둥근 모서리를 모른다(overlay-handles.js:4150 결함 주석 · 이 칸 밖)
 * 빨강 기대: 바닥 = Q1~Q10 빨강(사각형 Appearance 에 Corner radius 없음 · 키 없음) · Q0 초록(옛 바이트 지킴). */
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
/** 그려진 도형(path·rect)의 칠 안인가 — px 좌표(블럭 왼위 기준) · id 없으면 지금 도형 */
const inFill = (page, pts, id) => page.evaluate(({ pts, id }) => {
  const b = document.getElementById(id || window.__rr), svg = b.querySelector('svg.shape-svg'), g = svg.querySelector('path, rect');
  const w = svg.clientWidth, h = svg.clientHeight, vb = svg.viewBox.baseVal;
  return pts.map(([x, y]) => g.isPointInFill(new DOMPoint(vb.x + x * vb.width / w, vb.y + y * vb.height / h)));
}, { pts, id });
/* 모서리 r 의 꼭짓점 밖(2,2) · 원호 안쪽 대각선(r(1-1/√2)+3) · 윗변 가운데 · 한가운데 */
const probe = (r, w = W, h = H) => [[2, 2], [r * (1 - Math.SQRT1_2) + 3, r * (1 - Math.SQRT1_2) + 3], [w / 2, 1], [w / 2, h / 2], [w - 2, 2]];
const setNum = async (page, id, v) => { await page.fill('#' + id, String(v)); await page.dispatchEvent('#' + id, 'change'); await raf2(page); };
const ds = (page, id) => page.evaluate((id) => { const d = { ...document.getElementById(id || window.__rr).dataset }; return Object.fromEntries(Object.entries(d).filter(([k]) => /^shapeRadius/.test(k))); }, id);
const inner = (page, id) => page.evaluate((id) => document.getElementById(id || window.__rr).querySelector('svg.shape-svg').innerHTML, id);

test('327⑤ Q0 키 없음 = 옛 바이트(rect rx=0 · radius 키 0)', async ({ page }) => {
  const errs = await scene(page);
  expect(await inner(page)).toBe('<rect x="0" y="0" width="100" height="100" rx="0"></rect>');
  expect(await ds(page)).toEqual({});
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('327⑤ Q1 패널 — 사각형 Appearance = Opacity | Corner radius + 모서리 따로 · 원엔 없음', async ({ page }) => {
  const errs = await scene(page);
  const app = page.locator('#panel-right .prop-section[data-sec="appearance"]');
  await expect(app.locator('#shape-radius-number'), '★Corner radius 칸').toHaveCount(1);
  await expect(app.locator('#shape-corners'), '★모서리 따로 단추').toHaveCount(1);
  await page.evaluate(() => { window.updateShapeBlock(window.__rr, { shapeType: 'ellipse' }); window.showShapeProperties(document.getElementById(window.__rr)); });
  await expect(page.locator('#shape-radius-number'), '원 = 칸 없음').toHaveCount(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('327⑤ Q2 캔버스 — 24 = 원형 모서리(꼭짓점 밖·원호 안) · 0 = 키 지움 + 옛 바이트 · ⌘Z 한 번', async ({ page }) => {
  const errs = await scene(page);
  const base = await inner(page);
  /* ★기대 바뀜(리뷰 2회차 ③ · 탑): 0 되돌림 = svg 속만이 아니라 블럭 바이트 전체(고름 풂 · 손잡이 0) — 빈 style="" 도 잡는다 */
  const blockBytes = () => page.evaluate(() => { window.deselectAll?.(); const h = document.getElementById(window.__rr).outerHTML; window.selectBlock(window.__rr); window.showShapeProperties(document.getElementById(window.__rr)); return h; });
  const b0 = await blockBytes();
  expect(await inFill(page, probe(24)), '[전제] 모서리 없음 = 꼭짓점도 칠').toEqual([true, true, true, true, true]);
  await setNum(page, 'shape-radius-number', 24);
  expect(await ds(page), '★키 data-shape-radius').toEqual({ shapeRadius: '24' });
  expect(await inFill(page, probe(24)), '★꼭짓점 밖 · 원호 안 · 변 · 가운데 · 오른위 밖').toEqual([false, true, true, true, false]);
  await page.evaluate(() => window.undo()); await raf2(page);
  expect(await ds(page), '★⌘Z 한 번 = 키 없음').toEqual({});
  expect(await inner(page), '★⌘Z 뒤 옛 바이트').toBe(base);
  await setNum(page, 'shape-radius-number', 24); await setNum(page, 'shape-radius-number', 0);
  expect(await ds(page), '★0 = 키 지움').toEqual({});
  expect(await inner(page), '★0 = 옛 바이트').toBe(base);
  expect(await blockBytes(), '★0 = 블럭 바이트 처음 그대로(빈 style 0)').toBe(b0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('327⑤ Q3 크기 바꿈 — 넓혀도 모서리 원형 그대로(늘임 viewBox 환산 다시)', async ({ page }) => {
  const errs = await scene(page);
  await setNum(page, 'shape-radius-number', 24);
  await page.evaluate(() => window.updateShapeBlock(window.__rr, { width: 600, height: 120 }));
  await raf2(page); await raf2(page);
  expect(await inFill(page, probe(24, 600, 120)), '★600×120 에서도 꼭짓점 밖 · 원호 안').toEqual([false, true, true, true, false]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('327⑤ Q4 모서리 따로 — 왼위 0 · 나머지 24 = 키 넷 · 왼위만 각짐', async ({ page }) => {
  const errs = await scene(page);
  await setNum(page, 'shape-radius-number', 24);
  await page.click('#shape-corners');
  await setNum(page, 'shape-radius-number-tl', 0);
  expect(await ds(page), '★한 값 + 네 키').toEqual({ shapeRadius: '24', shapeRadiusTl: '0', shapeRadiusTr: '24', shapeRadiusBr: '24', shapeRadiusBl: '24' });
  const [tl, , , , tr] = await inFill(page, probe(24));
  expect([tl, tr], '★왼위 = 칠(각짐) · 오른위 = 밖(둥긂)').toEqual([true, false]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('327⑤ Q5 저장 왕복 — 다시 열면 같은 모서리 · 연 뒤 크기 바꿈도 원형', async ({ page }) => {
  const errs = await scene(page);
  await setNum(page, 'shape-radius-number', 24);
  const saved = await page.evaluate(() => { const sec = document.querySelector('#canvas .section-block'); const o = window.serializeSectionClone ? window.serializeSectionClone(sec) : sec.outerHTML; return typeof o === 'string' ? o : o.outerHTML; });
  expect(saved, '[전제] 저장본에 키').toContain('data-shape-radius="24"');
  await page.evaluate((html) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); c.insertAdjacentHTML('beforeend', html); window.rebindAll?.(); }, saved);
  await raf2(page);
  expect(await inFill(page, probe(24)), '★다시 연 뒤').toEqual([false, true, true, true, false]);
  await page.evaluate(() => window.updateShapeBlock(window.__rr, { width: 500, height: 200 })); await raf2(page); await raf2(page);
  expect(await inFill(page, probe(24, 500, 200)), '★연 뒤 크기 바꿈').toEqual([false, true, true, true, false]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('327⑤ Q6 복제·붙여넣기 — 사본도 같은 키·모서리 · 사본 크기 바꿈도 원형', async ({ page }) => {
  const errs = await scene(page);
  await setNum(page, 'shape-radius-number', 24);
  const ids = await page.evaluate(async () => {
    const before = new Set([...document.querySelectorAll('#canvas .shape-block')].map((b) => b.id));
    window.selectBlock(window.__rr); window.duplicateInPlace?.();
    const dup = [...document.querySelectorAll('#canvas .shape-block')].find((b) => !before.has(b.id));
    window.selectBlock(window.__rr); window.copySelected?.(); await window.pasteClipboard?.();
    const after = [...document.querySelectorAll('#canvas .shape-block')].map((b) => b.id).filter((id) => !before.has(id) && id !== dup?.id);
    return { dup: dup?.id || null, paste: after[0] || null };
  });
  expect(ids.dup, '[전제] 복제됨').toBeTruthy();
  expect(ids.paste, '[전제] 붙여넣어짐').toBeTruthy();
  for (const id of [ids.dup, ids.paste]) {
    expect(await ds(page, id), `★${id} 키`).toEqual({ shapeRadius: '24' });
    await page.evaluate((id) => window.updateShapeBlock(id, { width: 420, height: 140 }), id); await raf2(page); await raf2(page);
    expect(await inFill(page, probe(24, 420, 140), id), `★${id} 크기 바꿈 뒤 원형`).toEqual([false, true, true, true, false]);
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('327⑤ Q7 MCP updateShapeBlock({ shapeRadius }) = 같은 키 · 0 = 지움', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(() => window.updateShapeBlock(window.__rr, { shapeRadius: 16 }));
  expect(r?.ok, JSON.stringify(r)).toBe(true);
  expect(await ds(page), '★같은 키').toEqual({ shapeRadius: '16' });
  await raf2(page);
  expect(await inFill(page, probe(16)), '★그림').toEqual([false, true, true, true, false]);
  await page.evaluate(() => window.updateShapeBlock(window.__rr, { shapeRadius: 0 }));
  expect(await ds(page), '★0 = 지움').toEqual({});
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('327⑤ Q8 Figma JSON — 둥근 사각형 = radius(+corners) + 캔버스가 그린 path · 키 없음 = 옛 꼴', async ({ page }) => {
  const errs = await scene(page);
  const find = () => page.evaluate(() => { const id = window.__rr; let hit = null; const walk = (o) => { if (!o || typeof o !== 'object' || hit) return; if (o.type === 'shape' && o.id === id) { hit = o; return; } Object.values(o).forEach(walk); }; walk(window.buildFigmaExportJSON(null)); return hit; });
  const plain = await find();
  expect(plain, '[전제] 도형이 JSON 에').toBeTruthy();
  expect(['radius' in plain, 'corners' in plain, 'shapeInner' in plain], '★키 없음 = 옛 꼴').toEqual([false, false, false]);
  await setNum(page, 'shape-radius-number', 24);
  const round = await find();
  expect(round.radius, '★radius').toBe(24);
  expect(round.shapeInner, '★캔버스 path 그대로').toBe(await inner(page));
  expect(round.shapeInner).toMatch(/^<path /);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('327⑤ Q9 PNG(html2canvas) — 모서리 꼭짓점 = 바탕 · 가운데 = 칠', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => window.updateShapeBlock(window.__rr, { shapeColor: '#0000ff' }));
  const shot = () => page.evaluate(async () => {
    const b = document.getElementById(window.__rr); window.deselectAll?.();
    const cv = await window.html2canvas(b, { scale: 1, backgroundColor: '#ff0000', logging: false });
    const g = cv.getContext('2d'), px = (x, y) => [...g.getImageData(x, y, 1, 1).data].slice(0, 3);
    return { corner: px(1, 1), mid: px(Math.floor(cv.width / 2), Math.floor(cv.height / 2)) };
  });
  expect((await shot()).corner, '[전제] 모서리 없음 = 꼭짓점도 칠').toEqual([0, 0, 255]);
  await page.evaluate(() => { window.selectBlock(window.__rr); window.showShapeProperties(document.getElementById(window.__rr)); });   // 찍기 전 고름 풂(선택 외곽선 빼기) → 패널 다시
  await setNum(page, 'shape-radius-number', 24);
  const s = await shot();
  expect(s.corner, '★꼭짓점 = 바탕(빨강)').toEqual([255, 0, 0]);
  expect(s.mid, '★가운데 = 칠').toEqual([0, 0, 255]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('327⑤ Q10 단독 HTML(exportHTMLFile) — 내보낸 HTML 에 키 + 캔버스 path 그대로', async ({ page }) => {
  const errs = await scene(page);
  await setNum(page, 'shape-radius-number', 24);
  const d = await inner(page);
  const [dh] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.evaluate(() => { window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.exportHTMLFile(); return null; })]);
  const html = require('fs').readFileSync(await dh.path(), 'utf8');
  expect(html, '★키').toContain('data-shape-radius="24"');
  expect(html.includes(d.replace(/"/g, '"')), '★캔버스 path 그대로').toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
