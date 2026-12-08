/* frame-grid-cell-size.dom.spec.js — 현빈 16:08 질문 실측(격리 실앱 261125 · ~/.gd-work/block-unify-mocks/cellsize-261125) 고침 거리 재현
 * 시트 «그리드=프레임모드» 26 GRID-FRAME-CELL-ASSET-BLEED-01 · 27 GRID-FRAME-CELL-SHAPE-OVERFLOW-01
 *   26: «패딩 제외(꽉 채움)» 에셋 = 음수 마진 + calc(100% + 2·padX)(block-factory.js applyExcludePadX) — 섹션 여백용인데 칸 안에서도 서서 칸을 좌우로 넘친다
 *   27: 칸보다 넓은 도형(래퍼 600px)이 칸에 그대로 600 — 칸을 넘친다(글·표·그리드·프레임은 칸 폭에 맞춰짐)
 * 자 = 블럭(바깥 단위) 사각형이 칸 사각형 안인가(좌우 1px 여유) · 저장값(인라인 style)은 무변이어야(칸에서 빼면 원래 크기로 — 실앱 실측 경로와 같게)
 *   ★현빈 13038 85(대성 261207 (가))가 «빼면 원래 크기»를 뒤집음 — 칸 밖에 놓는 순간 그려진 너비를 px 로 굳힘(높이 그대로) · 칸 안 동안 저장값 무변은 그대로(C26 단언 손 0) · 빼기 자 = frame-grid-9470-r2 V85 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addFrameGrid({ cols: 2, rows: 1 });
    const host = sec.querySelector('[data-layout="grid"]');
    window.deselectAll(); window._activeFrame = null;
    return { sec: sec.id, host: host.id, cells: [...host.children].filter((k) => k.dataset.gridCell === 'true').map((k) => k.id) };
  });
  await raf(page);
  return { errs, ...ids };
}
/* 칸 안 블럭의 바깥 단위(row/래퍼) 사각형 vs 칸 사각형 · 구조 한 줄(고침 자리 판단용) */
const fit = (page, id) => page.evaluate((id) => {
  const el = document.getElementById(id); const cell = el.closest('[data-grid-cell="true"]');
  const unit = el.closest('[data-grid-cell="true"] > *');
  const cr = cell.getBoundingClientRect(), br = el.getBoundingClientRect(), ur = unit.getBoundingClientRect();
  const path = []; for (let p = el; p && p !== cell; p = p.parentElement) path.unshift(p.tagName.toLowerCase() + '.' + [...p.classList].slice(0, 2).join('.'));
  return { inCell: br.left >= cr.left - 1 && br.right <= cr.right + 1 && ur.left >= cr.left - 1 && ur.right <= cr.right + 1, cellW: Math.round(cr.width), w: Math.round(br.width), unitW: Math.round(ur.width), over: [Math.round(cr.left - br.left), Math.round(br.right - cr.right)], path: path.join(' > '), style: { w: el.style.width, ml: el.style.marginLeft, uw: unit.style.width } };
}, id);

test('C26 «패딩 제외» 에셋을 칸에 넣으면 칸 안에 든다 · 저장값(인라인 calc·음수 마진)은 그대로', async ({ page }) => {
  const { errs, cells } = await scene(page);
  const id = await page.evaluate((cell) => {
    window.state.pageSettings.padXExcludesAsset = true;   // 실앱 기본(꽉 채움) — 하네스엔 꺼져 있을 수 있다
    const k = document.getElementById(cell); window.deselectAll(); k.classList.add('selected'); window._activeFrame = k;
    const b = new Set(document.querySelectorAll('.asset-block')); window.addAssetBlock('wide'); return [...document.querySelectorAll('.asset-block')].find((x) => !b.has(x))?.id;
  }, cells[0]);
  await raf(page);
  const r = await fit(page, id);
  console.log('[C26]', JSON.stringify(r));
  expect(r.style.w, '[전제] 꽉 채움 저장값(calc) 이 섰다').toMatch(/calc\(100% \+/);
  expect(r.inCell, `칸 안에 든다(넘침 왼${r.over[0]}·오른${r.over[1]})`).toBe(true);
  expect(errs).toEqual([]);
});

/* C26b 기대 바뀜(현빈 13194 · 지디 96 정리 · 대성 261208): 13135 (가) «px 넓은 에셋 넘침 허용» 거둠 · 칸 장치 editor-blocks.css:268 max-width:100% 그대로(옛 문서 손 0)
   → px 로 칸보다 넓은 에셋도 칸 폭으로 줄어 그려짐 · 저장값(style.width 700px) 손 0 */
test('C26b px 로 칸보다 넓은 에셋(700px) = 칸 폭으로 줄어 그려짐 · 저장 700px 그대로(근거 13194)', async ({ page }) => {
  const { errs, cells } = await scene(page);
  const id = await page.evaluate((cell) => {
    const k = document.getElementById(cell); window.deselectAll(); k.classList.add('selected'); window._activeFrame = k;
    const b = new Set(document.querySelectorAll('.asset-block')); window.addAssetBlock(null); const a = [...document.querySelectorAll('.asset-block')].find((x) => !b.has(x));
    a.style.width = '700px'; a.style.height = '200px'; a.style.marginLeft = ''; a.style.marginRight = ''; return a.id;
  }, cells[0]);
  await raf(page);
  const r = await page.evaluate((id) => { const a = document.getElementById(id), k = a.closest('[data-grid-cell="true"]'), cs = getComputedStyle(k);   // 레이아웃 px 만(offsetWidth · clientWidth) — 화면 px 0(dom-screen-px-census Z3)
    return { w: a.offsetWidth, inner: Math.round(k.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)), cellW: k.offsetWidth, sw: a.style.width }; }, id);
  expect(r.cellW < 700, `[전제] 칸이 700 보다 좁음 ${JSON.stringify(r)}`).toBe(true);
  expect({ fits: r.w <= r.inner + 1, sw: r.sw }, `C26b 그려진 ${r.w} ≤ 칸 안 ${r.inner} · 저장 ${r.sw}`).toEqual({ fits: true, sw: '700px' });
  expect(errs).toEqual([]);
});

test('C27 칸보다 넓은 도형(600)을 칸에 넣으면 칸 폭에 맞춰 든다(비율 유지) · 저장 폭은 그대로', async ({ page }) => {
  const { errs, sec, cells } = await scene(page);
  const id = await page.evaluate(({ sec }) => {
    const s = document.getElementById(sec); window.deselectAll(); window.selectSection(s); window._activeFrame = null;
    const b = new Set(document.querySelectorAll('.shape-block')); window.addShapeBlock('rectangle'); const sh = [...document.querySelectorAll('.shape-block')].find((x) => !b.has(x));
    const w = sh.closest('.frame-block'); window.updateFrameBlock(w.id, { width: 600, height: 200 }); return sh.id;
  }, { sec });
  await raf(page);
  await page.evaluate(({ id, cell }) => { window.deselectAll(); window.selectBlock?.(id); window.copySelected(); window.deselectAll(); const k = document.getElementById(cell); k.classList.add('selected'); window._activeFrame = k; window.__b = new Set(document.querySelectorAll('.shape-block')); window.pasteClipboard(); }, { id, cell: cells[0] });
  await page.waitForFunction(() => [...document.querySelectorAll('.shape-block')].some((x) => !window.__b.has(x)));
  await raf(page);
  const pid = await page.evaluate(() => [...document.querySelectorAll('.shape-block')].find((x) => !window.__b.has(x)).id);
  const r = await fit(page, pid);
  const ratio = await page.evaluate((id) => { const w = document.getElementById(id).closest('[data-grid-cell="true"] > *'); const b = w.getBoundingClientRect(); return Math.round((b.width / b.height) * 100) / 100; }, pid);
  console.log('[C27]', JSON.stringify(r), 'ratio', ratio);
  expect(r.inCell, `칸 안에 든다(넘침 왼${r.over[0]}·오른${r.over[1]})`).toBe(true);
  expect(ratio, '비율 600:200 = 3 유지').toBeCloseTo(3, 1);
  expect(errs).toEqual([]);
});
