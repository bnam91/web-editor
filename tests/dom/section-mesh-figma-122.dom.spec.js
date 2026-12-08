/* section-mesh-figma-122.dom.spec.js — 0.9.14 122행 SECTION-MESH-FIGMA-NOT-EXPORTED-01 ⒜(지디 261202 GO · ~/JJ-122-REC.md §4)
 *   옛: 섹션 배경 메시(data-bg-mesh · data-bg-mesh-geo)가 Figma JSON 에 안 실림 — 섹션은 평균색(background) 한 장.
 *   새: buildFigmaExportJSON 섹션에 bgMesh = { base, layers[{x,y,rx,ry,stops[{color,offset,opacity}]}×4] }(TL·TR·BR·BL) · 렌더러가 칠 5겹으로(유닛 figma-section-mesh-122).
 * 칸
 *   F1 메시 섹션 → bgMesh 4겹 · base = 화면 backgroundColor = background(옛 플러그인 폴백 색) · TL 겹 = 기본 자리·정지점
 *   F2 모서리 자리를 옮긴 겹(setMeshCornerGeo) → 그 겹 x·y·rx·ry
 *   F3 [바이트] 메시 없는 섹션 = 'bgMesh' 키 0 ∧ 섹션 JSON 글자가 «메시 빌더를 끈» 빌드와 한 글자도 같다 · 메시 섹션도 bgMesh 만 빼면 같다
 *   F4 [음성] 그림 + 메시 = bgMesh 없음(그림이 주인 · _applySectionBg 와 같은 규칙)
 *   F5 메시 + 노트 = bgMesh 있음 · bgNoteSvg 없음(옛 줄 지킴)
 *   F6 [저장 무변] 내보내기 빌드 앞뒤 저장 글자(getSerializedCanvas) 같음 · 저장본에 새 속성 0(data-bg-mesh 만)
 * 빨강(바닥 e3b983f8c) 짐작: F1·F2·F5 · 초록(지킴) 짐작: F3·F4·F6
 * ⛔고정 대기 0 · ⛔아이맥에서 돌리지 않음(대성 srv). 실행: npx playwright test --config=tests/dom/playwright.dom.config.js section-mesh-figma-122 --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const raf2 = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const COLS = ['#f5f5f5', '#d9d9d9', '#a8a8a8', '#e6e6e6'];
const PNG1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

async function setup(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    const c = document.getElementById('canvas');
    c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const out = [];
    for (let i = 0; i < 2; i++) { await window.addSection(); out.push([...c.querySelectorAll('.section-block')].pop()?.id || null); }
    return out;
  });
  await raf2(page);
  return { errs, A: ids[0], B: ids[1] };
}
/** 메시 켜기 — 선례 section-mesh-gradient-v1 :262(dataset 정본 + applySectionBg 한 자리) */
const meshOn = (page, id, cols = COLS) => page.evaluate(([i, c]) => { const el = document.getElementById(i); el.dataset.bgMesh = c.join('|'); window.applySectionBg(el); }, [id, cols]);
/** 빌드 → 두 섹션 JSON(+ 원하면 메시 빌더를 잠깐 끈 빌드) */
const build = (page, ids, { noMesh = false } = {}) => page.evaluate(([a, b, off]) => {
  window.flushCurrentPage?.();
  const keep = window.sectionMeshCss;
  if (off) window.sectionMeshCss = undefined;
  try {
    const j = window.buildFigmaExportJSON(null);
    const f = (id) => j.sections.find((s) => s.id === id) || null;
    return { a: f(a), b: f(b) };
  } finally { window.sectionMeshCss = keep; }
}, [ids.A, ids.B, noMesh]);

test('F1 메시 섹션 → bgMesh 4겹 · base = 화면 바탕색 = background · TL 겹 기본', async ({ page }) => {
  const { errs, A, B } = await setup(page);
  await meshOn(page, A);
  await raf2(page);
  const live = await page.evaluate((i) => getComputedStyle(document.getElementById(i)).backgroundColor, A);
  const { a } = await build(page, { A, B });
  expect(a, '[전제] A 가 JSON 에 있다').toBeTruthy();
  expect(a.bgMesh?.layers?.length, 'bgMesh 4겹').toBe(4);
  expect(a.bgMesh.base, 'base = 화면 바탕색(네 색 평균)').toBe(live);
  expect(a.background, 'background = 같은 색(옛 플러그인 폴백)').toBe(live);
  expect(a.bgMesh.layers[0]).toEqual({ x: 0, y: 0, rx: 100, ry: 100, stops: [{ color: COLS[0], offset: 0, opacity: 1 }, { color: COLS[0], offset: 0.72, opacity: 0 }] });
  expect(a.bgMesh.layers.map((l) => [l.x, l.y, l.stops[0].color])).toEqual([[0, 0, COLS[0]], [100, 0, COLS[1]], [100, 100, COLS[2]], [0, 100, COLS[3]]]);
  expect(errs, JSON.stringify(errs)).toEqual([]);
});

test('F2 모서리 자리를 옮긴 겹 → 그 겹 x·y·rx·ry', async ({ page }) => {
  const { errs, A, B } = await setup(page);
  await meshOn(page, A);
  await page.evaluate((i) => window.setMeshCornerGeo(document.getElementById(i), 2, { x: 70, y: 60, rx: 45.5, ry: 120 }), A);
  const { a } = await build(page, { A, B });
  expect(a.bgMesh?.layers?.[2], 'BR 겹 자리').toMatchObject({ x: 70, y: 60, rx: 45.5, ry: 120 });
  expect(a.bgMesh.layers[0], '안 옮긴 TL 겹은 기본').toMatchObject({ x: 0, y: 0, rx: 100, ry: 100 });
  expect(errs, JSON.stringify(errs)).toEqual([]);
});

test('F3 [바이트] 메시 없는 섹션 JSON = 메시 빌더를 끈 빌드와 한 글자도 같다 · 메시 섹션도 bgMesh 만 다름', async ({ page }) => {
  const { errs, A, B } = await setup(page);
  await meshOn(page, A);
  const on = await build(page, { A, B }), off = await build(page, { A, B }, { noMesh: true });
  expect('bgMesh' in on.b, '메시 없는 B 에 bgMesh 키 0').toBe(false);
  expect(JSON.stringify(on.b), 'B 섹션 JSON 글자 같음').toBe(JSON.stringify(off.b));
  const { bgMesh, ...rest } = on.a;
  expect(JSON.stringify(rest), 'A 도 bgMesh 만 빼면 같음').toBe(JSON.stringify(off.a));
  expect(errs, JSON.stringify(errs)).toEqual([]);
});

test('F4 [음성] 그림 + 메시 = bgMesh 없음(그림이 주인)', async ({ page }) => {
  const { errs, A, B } = await setup(page);
  await meshOn(page, A);
  await page.evaluate(([i, src]) => { const el = document.getElementById(i); el.dataset.bgImg = src; window.applySectionBg(el); }, [A, PNG1]);
  const { a } = await build(page, { A, B });
  expect(a.bgImage, '[전제] 그림이 실림').toBeTruthy();
  expect('bgMesh' in a, '그림이 있으면 bgMesh 0').toBe(false);
  expect(errs, JSON.stringify(errs)).toEqual([]);
});

test('F5 메시 + 노트 = bgMesh 있음 · bgNoteSvg 없음(메시가 이김 · 옛 줄)', async ({ page }) => {
  const { errs, A, B } = await setup(page);
  await meshOn(page, A);
  await page.evaluate((i) => { const el = document.getElementById(i); el.dataset.bgNote = 'lines|28|#9ca3af|1|100'; window.applySectionBg(el); }, A);
  const { a } = await build(page, { A, B });
  expect(a.bgMesh?.layers?.length, 'bgMesh 4겹').toBe(4);
  expect('bgNoteSvg' in a, '노트 SVG 0').toBe(false);
  expect(errs, JSON.stringify(errs)).toEqual([]);
});

test('F6 [저장 무변] 빌드 앞뒤 저장 글자 같음 · 저장본엔 data-bg-mesh 하나뿐', async ({ page }) => {
  const { errs, A, B } = await setup(page);
  await meshOn(page, A);
  const r = await page.evaluate(() => {
    const before = String(window.getSerializedCanvas?.() || '');
    window.flushCurrentPage?.(); window.buildFigmaExportJSON(null);
    return { before, after: String(window.getSerializedCanvas?.() || '') };
  });
  expect(r.before.length, '[전제] 저장 글자 있음').toBeGreaterThan(0);
  expect(r.after, '빌드가 저장 글자를 안 바꿈').toBe(r.before);
  expect(r.before.split('data-bg-mesh=').length - 1, 'data-bg-mesh 1개').toBe(1);
  expect(/data-bg-mesh-(?!geo)|bg-mesh-paint|data-figma/i.test(r.before), '새 저장 속성 0').toBe(false);
  expect(errs, JSON.stringify(errs)).toEqual([]);
});
