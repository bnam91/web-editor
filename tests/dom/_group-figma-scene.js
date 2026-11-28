/* _group-figma-scene — t13B-03(현빈 261119 «그룹 = 피그마식») DOM 시험 공용 장면. 쓰는 곳: tests/dom/group-*.dom.spec.js (t13B-03 머리말).
 * 장면: 섹션 › 자유 프레임 R › [ G(그룹 · 아래 넷을 품음) · B(그룹 밖 다른 프레임) ]
 *   G › [ 글자 T(글자 래퍼 TU) · 도형 S(래퍼 SW) · 자식 프레임 K ]  ·  group:false 면 G 는 같은 꼴 «일반 프레임»(대조).
 * 그룹 표식은 만든 «뒤» 달고 저장→열기로 다시 태운다(다시 연 판 = 실사용 꼴 · 모든 처리기가 HTML 에서 다시 묶인다).
 * 배율 60 고정 + 멎음 대기(waitZoomSettled). ⛔고정 시간 대기 없음 — 조건 대기만. */
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const FR = '.frame-block:not([data-text-frame])';
const ZOOM = 60;
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const reopen = (page) => page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); });

async function scene(page, { group = true } = {}) {
  await page.setViewportSize({ width: 1500, height: 1600 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async (FR) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.__sec = sec.id;
    const into = (par, sel, fn) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = par ? document.getElementById(par) : null;
      const b = new Set(sec.querySelectorAll(sel)); fn(); const e = [...sec.querySelectorAll(sel)].find((x) => !b.has(x)); window.deselectAll(); window._activeFrame = null; return e; };
    const place = (el, l, t) => { el.style.left = l + 'px'; el.style.top = t + 'px'; el.dataset.offsetX = String(l); el.dataset.offsetY = String(t); };
    const R = into(null, FR, () => window.addFrameBlock()).id;
    const G = into(R, FR, () => window.addFrameBlock()).id;
    const B = into(R, FR, () => window.addFrameBlock()).id;
    for (const [i, w, h] of [[R, 1000, 1300], [G, 480, 380], [B, 480, 300]]) window.updateFrameBlock(i, { width: w, height: h });
    place(document.getElementById(G), 40, 120); place(document.getElementById(B), 40, 860);
    const T = into(G, '.text-block', () => window.addTextBlock('body'));
    const TU = T.closest('.frame-block[data-text-frame]') || T;
    TU.style.width = '200px'; if (TU.dataset.width) TU.dataset.width = '200'; place(TU, 40, 40);
    const S = into(G, '.shape-block', () => window.addShapeBlock('rectangle'));
    const SW = S.closest('.frame-block'); place(SW, 280, 40);
    const K = into(G, FR, () => window.addFrameBlock()); window.updateFrameBlock(K.id, { width: 160, height: 100 }); place(K, 280, 220);
    return { R, G, B, T: T.id, TU: TU.id, S: S.id, SW: SW.id, K: K.id };
  }, FR);
  if (group) await page.evaluate((G) => { document.getElementById(G).dataset.group = 'true'; }, ids.G);
  await reopen(page);
  await page.evaluate((z) => window.applyZoom(z), ZOOM); await waitZoomSettled(page, ZOOM);
  await page.evaluate((G) => document.getElementById(G).scrollIntoView({ block: 'center' }), ids.G); await raf(page);
  return { errs, ...ids };
}

/* 한 요소의 지금 — 부모 프레임 · 인라인 자리 · 화면 사각형 */
const st = (page, id) => page.evaluate(({ id, FR }) => { const e = document.getElementById(id); const r = e.getBoundingClientRect();
  return { par: e.parentElement?.closest(FR)?.id || null, left: parseFloat(e.style.left) || 0, top: parseFloat(e.style.top) || 0,
    w: e.offsetWidth, h: e.offsetHeight, sel: e.classList.contains('selected'), x: r.left, y: r.top, r: r.right, b: r.bottom, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; }, { id, FR });
const scale = (page) => page.evaluate(() => parseFloat(document.getElementById('canvas-scaler')?.style.transform?.match(/scale\(([^)]+)\)/)?.[1] || 1));
/* 누를 점의 맨 위 요소가 «그 프레임 소속»인가 — 덮개 밑 자식은 pointer-events:none 이라 프레임 자신이 맞는다(그래도 소속은 참) */
const hitIn = (page, x, y, id) => page.evaluate(({ x, y, id }) => !!document.elementFromPoint(x, y)?.closest('#' + id), { x, y, id });

const STEPS = 10;
async function drag(page, x, y, tx, ty) {
  await page.mouse.move(x, y); await page.mouse.down();
  for (let i = 1; i <= STEPS; i++) { await page.mouse.move(x + (tx - x) * i / STEPS, y + (ty - y) * i / STEPS); await raf(page); }
  await page.mouse.up(); await raf(page);
}
/* 더블클릭 진입 ＋ 자식 고르기(B안 · drag-utils R1). 이미 골라져 있으면 누르지 않는다(둘째 더블클릭은 편집이다). */
async function enterPick(page, id) {
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; window._enteredFrame = null; });
  for (let i = 0; i < 3; i++) { const s = await st(page, id); if (s.sel) return true; await page.mouse.dblclick(s.cx, s.cy); await raf(page); }
  return (await st(page, id)).sel;
}
/* 바깥 프레임 R 에 «들어간다»(여백 더블클릭) — B안 덮개(현빈 261107)라 안 들어간 R 의 자손(G·B)은 한 번 클릭으로 안 눌린다. 피그마로 치면 «G 가 보이는 맨 위 층». */
async function enterR(page, s) {
  const r = await st(page, s.R);
  await page.mouse.dblclick(r.x + (r.r - r.x) * 0.9, r.y + (r.b - r.y) * 0.5); await raf(page);
  await page.waitForFunction((id) => document.getElementById(id).classList.contains('frame-entered'), s.R);
}
const blurAll = (page) => page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); });

module.exports = { FR, ZOOM, raf, reopen, scene, st, scale, hitIn, drag, enterPick, enterR, blurAll };
