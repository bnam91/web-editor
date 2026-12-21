/* shape-quad-rotated-340-red.dom.spec.js — #340 SHAPE-MORPH-ROTATED-DISABLED-01 빨(intel-탑-b-245 · 탑-b 261217 · 바탕 = f3 가지 tp/0915-shape-quad-fix-f3 e47c9e9d6(train 아님) · 앱 0)
 *   원문: 돌린(회전 ≠ 0) 에셋·도형은 «모양 바꾸기»가 안 됨(메뉴 흐림) — Figma 는 돌린 것도 됨
 *     · 샤샤 REVIEW-e47c9e9d6 10번: 회전 ≠ 0 이면 꼭짓점 손잡이·끌기 셈 = getBoundingClientRect(둘러싼 상자) 기준 (#331 덧 · 돈 사변형 AABB 어긋남 같은 뿌리)
 *   R1 [지킴 · 기대 갈음 261219 = 흐림 유지(현빈 판 전)] — 옛 [빨?](f3 e47c9e9d6 ×1 = 초 · 메뉴 흐림 재현 0) 회전 30° 에셋·rectangle 도형 우클릭 → «모양 바꾸기(꼭짓점 편집)» 보이고 흐림 아님(쓸 수 있음) · 누르면 편집 들어감(패널 «모양 편집 중»)
 *   R2 [빨] 들어간 뒤 꼭짓점 손잡이 넷 가운데 = 돌린 «실제» 모서리 위(±2px) — 실제 모서리 = 몸 안 0 크기 탐침(left/top %)의 화면 점(변환 그대로 따름)
 *   K  [대조] 회전 0 = 옛 그대로: 메뉴 보임 · 손잡이 넷 = 모서리 위(±2px)
 *   ★고름·우클릭·메뉴 = page.mouse 진짜 · 회전 차림만 evaluate(applyRotation 같은 문) · 고정 대기 0
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 tests/dom/shape-quad-rotated-340-red.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const ITEM = 'Edit shape (points)'; // ★기대 바뀜(#424 우클릭 메뉴 영어 73a5604be · 낱말만)

async function scene(page, kind, deg) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  await page.evaluate(() => window.applyZoom?.(100)); await waitZoomSettled(page, 100);
  await page.evaluate(async ({ kind, deg }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const b0 = new Set(c.querySelectorAll('.asset-block, .frame-block'));
    if (kind === 'asset') window.addAssetBlock(); else window.addShapeBlock('rectangle');
    const b = [...c.querySelectorAll(kind === 'asset' ? '.asset-block' : '.frame-block')].find((e) => !b0.has(e) && (kind === 'asset' || e.querySelector('.shape-block')));
    b.id = 'qB';
    if (deg) { if (kind === 'asset') { b.dataset.rotation = String(deg); window._applyAbRotation(b); } else window.applyShapeRotation(b.querySelector('.shape-block'), deg); }   // 회전 손잡이·패널이 쓰는 같은 문
    window.deselectAll(); window.clearHistory?.(); window.pushHistory?.();
    b.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, { kind, deg });
  await f2(page);
  return errs;
}
const body = "(() => { const b = document.getElementById('qB'); return b.querySelector('.shape-block') || b; })()";
const center = (page) => page.evaluate((body) => { const r = (0, eval)(body).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, body);
/* 실제 모서리(화면) — 몸 안 0 크기 탐침 넷(nw ne se sw) · 변환을 그대로 따름 */
const corners = (page) => page.evaluate((body) => { const el = (0, eval)(body);
  return [[0, 0], [100, 0], [100, 100], [0, 100]].map(([x, y]) => { const p = document.createElement('i'); p.style.cssText = `position:absolute;left:${x}%;top:${y}%;width:0;height:0;margin:0;padding:0;border:0`;
    el.appendChild(p); const r = p.getBoundingClientRect(); p.remove(); return [Math.round(r.left * 10) / 10, Math.round(r.top * 10) / 10]; }); }, body);
const handles = (page) => page.evaluate(() => [0, 1, 2, 3].map((i) => { const h = document.querySelector(`#ss-handles-overlay .shape-quad-vertex[data-i="${i}"]`); if (!h) return null;
  const r = h.getBoundingClientRect(); return [Math.round((r.left + r.width / 2) * 10) / 10, Math.round((r.top + r.height / 2) * 10) / 10]; }));
/* 메뉴 줄 상태 — 보임 · 흐림(disabled/aria-disabled/.disabled/opacity<1/pointer-events none) */
const itemState = (page) => page.evaluate((ITEM) => { const m = document.getElementById('block-context-menu'); if (!m || !m.getClientRects().length) return 'menu-closed';
  const it = [...m.children].find((e) => e.textContent.replace(/\s+/g, ' ').trim().startsWith(ITEM)); if (!it || !it.getClientRects().length) return 'hidden';
  const cs = getComputedStyle(it); return (it.disabled || it.getAttribute('aria-disabled') === 'true' || it.classList.contains('disabled') || +cs.opacity < 1 || cs.pointerEvents === 'none') ? 'dim' : 'ok'; }, ITEM);

async function openAndEnter(page) {
  const c = await center(page);
  await page.mouse.click(c.x, c.y); await f2(page);
  await page.mouse.click(c.x, c.y, { button: 'right' }); await f2(page);
  const st = await itemState(page);
  if (st === 'ok') { await page.locator('#block-context-menu > *', { hasText: ITEM }).first().click(); await f2(page); }
  const editing = await page.evaluate(() => (document.getElementById('panel-right')?.innerText || '').includes('모양 편집 중'));
  return { st, editing };
}
const near = (a, b) => !!a && !!b && a.every((p, i) => p && Math.abs(p[0] - b[i][0]) <= 2 && Math.abs(p[1] - b[i][1]) <= 2);

for (const kind of ['asset', 'shape']) {
  /* ★R1 기대 갈음(#331 train 머지 · 지디 261219 · 현빈 «돌린 도형 모양 바꾸기» 판 아직) — 0.9.15 = 지금 동작 «흐림 유지»(#331 R1 e98734833 · 176 규약 = 보이되 흐림 · 까닭 title · 눌러도 일 0)로 지킴
     · 옛 기대 {st:'ok', editing:true}(Figma 꼴) = 현빈 판 «됨» 오면 되살림 · 단언 지움 0 */
  /* ★기대 바뀜(현빈 #340 0.9.15 구현 · 뜻 바뀜 · 탑 261219) — 옛 기대 {st:'ok', editing:true}(Figma 꼴) 되살림 · 바로 앞 지킴 = {st:'dim', editing:false}(f85010d37) */
  test(`R1 [빨] ${kind} 회전 30° 우클릭 «${ITEM}» = 산 · 누르면 편집 들어감`, async ({ page }) => {
    const errs = await scene(page, kind, 30);
    expect(await page.evaluate(() => { const b = document.getElementById('qB'); return getComputedStyle(b.querySelector('.shape-block') || b).transform; }), '[전제] 몸 회전 걸림').not.toBe('none');
    const r = await openAndEnter(page);
    expect(r, `R1 ${kind} 30° 메뉴 줄 ${r.st} · 편집 ${r.editing}`).toEqual({ st: 'ok', editing: true });   // ★기대 바뀜(현빈 #340 · 바로 앞 = { st: 'dim', editing: false })
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test(`R2 [빨] ${kind} 회전 30° 꼭짓점 손잡이 넷 = 돌린 실제 모서리 위(±2px)`, async ({ page }) => {
    const errs = await scene(page, kind, 30);
    const r = await openAndEnter(page);
    if (r.st === 'ok' && !r.editing) throw new Error('[전제] 메뉴는 됨 · 편집 안 들어감');
    if (r.st !== 'ok') await page.evaluate(() => { document.getElementById('block-context-menu')?.style && (document.getElementById('block-context-menu').style.display = 'none'); window.shapeQuadEnter(document.getElementById('qB')); });   // R1 과 따로 R2 를 잼(메뉴 흐림이어도 손잡이 자리는 잼)
    await f2(page);
    const [h, k] = [await handles(page), await corners(page)];
    expect(near(h, k), `R2 ${kind} 30° 손잡이 ${JSON.stringify(h)} · 실제 모서리 ${JSON.stringify(k)}`).toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test(`K [대조] ${kind} 회전 0 = 메뉴 보임 · 손잡이 넷 = 모서리 위`, async ({ page }) => {
    const errs = await scene(page, kind, 0);
    const r = await openAndEnter(page);
    expect(r, `K ${kind} 0° 메뉴 줄`).toEqual({ st: 'ok', editing: true });
    const [h, k] = [await handles(page), await corners(page)];
    expect(near(h, k), `K ${kind} 0° 손잡이 ${JSON.stringify(h)} · 모서리 ${JSON.stringify(k)}`).toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
