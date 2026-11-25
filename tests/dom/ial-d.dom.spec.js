/* ial-d.dom.spec.js — 0.9.13 234 NEW-현빈QA-IAL-ALL-BLOCKS-01 «IAL 은 모든 블럭»(현빈 00:57) · 대성 몫 = table · innercard · canvas(카드)
 * 공용 부품(overlay-float · _helpers overlayToggleBtnHTML · IAL_TITLE)은 «부르기만» — 탑 브리프 task-ial234 · 모범 tests/dom/icon-overlay.dom.spec.js(I1·I5·I6·I7).
 * 블럭마다 진짜 마우스로:
 *   I1 단추 → data-overlay-block=true · 자리 그대로(|Δ|≤1) · 보이는 폭·높이 그대로(233 ② 교훈) · 다시 누르면 원래 자리 · style·dataset 처음 그대로
 *   I5 저장(serializeProject) → 다시 열기(applyProjectData) → 떠 있고 자리 그대로
 *   I7 토글 = ⌘Z 한 걸음(되돌리면 흐름 · 자리 그대로)
 *   X1 패널 X/Y 300/200 → HTML 내보내기 글에 absolute + left 300 / top 200 · Figma JSON 노드 x/y · PNG 캡처 클론의 자리(모델 px)
 * 재현(빨강 기대) = 바탕 885677bf2(단추 없음) · 고정 대기 0(rAF·poll). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

const KINDS = [
  { name: 'table', add: 'addTableBlock', cls: 'table-block', p: 'tbl' },
  { name: 'innercard', add: 'addInnerCardBlock', cls: 'innercard-block', p: 'icd' },
  { name: 'canvas', add: 'addCanvasBlock', cls: 'canvas-block', p: 'cvb' },
];

async function scene(page, k) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async (k) => {
    window.applyZoom?.(60);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); sec.id = sec.id || 'ialS'; window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const b = new Set(document.querySelectorAll('.' + k.cls)); await window[k.add]();
    const el = [...document.querySelectorAll('.' + k.cls)].find((x) => !b.has(x));
    window.deselectAll(); window.clearHistory?.(); el.scrollIntoView({ block: 'center' });
    return el.id;
  }, k);
  await raf(page);
  return { errs, id };
}
const geo = (page, id) => page.evaluate((id) => {
  const g = document.getElementById(id), sec = g.closest('.section-block'); const s = sec.getBoundingClientRect(), b = g.getBoundingClientRect(), k = s.width / sec.offsetWidth;
  return { x: Math.round((b.left - s.left) / k), y: Math.round((b.top - s.top) / k), w: Math.round(b.width / k), h: Math.round(b.height / k), float: g.dataset.overlayBlock === 'true',
    style: g.getAttribute('style') || '', ds: JSON.stringify({ ...g.dataset }), ox: g.dataset.offsetX, oy: g.dataset.offsetY };
}, id);
async function openPanel(page, k, id) {
  const pt = await page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left + Math.min(12, r.width / 4), r.top + Math.min(12, r.height / 4)]; }, id);
  await page.mouse.click(pt[0], pt[1]); await raf(page);
  await expect.poll(() => page.evaluate((s) => !!document.querySelector(s), `#${k.p}-float-toggle`), { message: `${k.name} 패널에 IAL 단추(#${k.p}-float-toggle)` }).toBe(true);
}
const toggle = async (page, k) => { await page.click(`#${k.p}-float-toggle`); await raf(page); };

for (const k of KINDS) {
  test(`I1 ${k.name} — 단추로 띄움: 자리·보이는 크기 그대로 · 다시 누르면 처음 자리 · style·dataset 그대로`, async ({ page }) => {
    const { errs, id } = await scene(page, k);
    const g0 = await geo(page, id);
    await openPanel(page, k, id); await toggle(page, k);
    const g1 = await geo(page, id);
    expect(g1.float, '떠 있음').toBe(true);
    expect([Math.abs(g1.x - g0.x) <= 1, Math.abs(g1.y - g0.y) <= 1], `자리 ${g0.x},${g0.y} → ${g1.x},${g1.y}`).toEqual([true, true]);
    expect([Math.abs(g1.w - g0.w) <= 1, Math.abs(g1.h - g0.h) <= 1], `크기 ${g0.w}×${g0.h} → ${g1.w}×${g1.h}`).toEqual([true, true]);
    await toggle(page, k);
    const g2 = await geo(page, id);
    expect(g2.float).toBe(false);
    expect([Math.abs(g2.x - g0.x) <= 1, Math.abs(g2.y - g0.y) <= 1], '처음 자리').toEqual([true, true]);
    expect({ style: g2.style, ds: g2.ds }, '끄면 저장 바이트(style·dataset) 처음 그대로').toEqual({ style: g0.style, ds: g0.ds });
    expect(errs).toEqual([]);
  });

  test(`I5 ${k.name} — 저장·다시 열기 뒤에도 떠 있고 자리 그대로`, async ({ page }) => {
    const { errs, id } = await scene(page, k);
    await openPanel(page, k, id); await toggle(page, k);
    const g0 = await geo(page, id);
    await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); });
    await expect.poll(() => page.evaluate((id) => !!document.getElementById(id), id)).toBe(true); await raf(page);
    await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center' }), id); await raf(page);
    const g1 = await geo(page, id);
    expect({ float: g1.float, ox: g1.ox, oy: g1.oy }).toEqual({ float: true, ox: g0.ox, oy: g0.oy });
    expect([Math.abs(g1.x - g0.x) <= 1, Math.abs(g1.y - g0.y) <= 1], '자리').toEqual([true, true]);
    expect(errs).toEqual([]);
  });

  test(`I7 ${k.name} — 토글 = ⌘Z 한 걸음`, async ({ page }) => {
    const { errs, id } = await scene(page, k);
    const g0 = await geo(page, id);
    await openPanel(page, k, id); await toggle(page, k);
    expect((await geo(page, id)).float).toBe(true);
    await page.evaluate(() => document.activeElement?.blur()); await page.keyboard.press('Meta+z');
    await expect.poll(async () => (await geo(page, id)).float).toBe(false);
    const g1 = await geo(page, id);
    expect([Math.abs(g1.x - g0.x) <= 1, Math.abs(g1.y - g0.y) <= 1], '되돌리면 처음 자리').toEqual([true, true]);
    expect(errs).toEqual([]);
  });

  test(`X1 ${k.name} — X/Y 300/200 → HTML·Figma JSON·PNG 클론 자리`, async ({ page }) => {
    const { errs, id } = await scene(page, k);
    await openPanel(page, k, id); await toggle(page, k);
    await page.fill(`#${k.p}-x-number`, '300'); await page.press(`#${k.p}-x-number`, 'Enter');
    await page.fill(`#${k.p}-y-number`, '200'); await page.press(`#${k.p}-y-number`, 'Enter'); await raf(page);
    const g = await geo(page, id);
    expect([g.ox, g.oy], '전제 — 패널 X/Y 가 모델에').toEqual(['300', '200']);
    const r = await page.evaluate(async (id) => {
      const html = await new Promise((res) => { const o = URL.createObjectURL; URL.createObjectURL = function (b) { URL.createObjectURL = o; if (b instanceof Blob && /html/.test(b.type)) b.text().then(res); return o.call(URL, b); };
        const oc = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { HTMLAnchorElement.prototype.click = oc; return; } return oc.call(this); };
        Promise.resolve(window.exportHTMLFile()).catch((e) => res('ERR ' + e)); });
      const d = new DOMParser().parseFromString(html, 'text/html'); const he = d.getElementById(id);
      let fn = null; const walk = (n) => { if (!n || typeof n !== 'object' || fn) return; if (Array.isArray(n)) return n.forEach(walk); if (n.id === id) { fn = n; return; } Object.values(n).forEach(walk); };
      walk(window.buildFigmaExportJSON());
      const ex = await import('/js/io/export-image.js'); const g = document.getElementById(id), sec = g.closest('.section-block');
      document.getElementById('__ialclone')?.remove();
      const clone = await ex.prepareCloneForCapture(sec, 860, true); ex.renderComponentsInClone?.(clone); clone.id = '__ialclone';
      const cg = clone.querySelector(`#${CSS.escape(id)}`) || clone.querySelector(`[data-orig-id="${id}"]`);
      const cr = clone.getBoundingClientRect(), gr = cg?.getBoundingClientRect(), kk = cr.width / 860;
      const png = gr ? { x: Math.round((gr.left - cr.left) / kk), y: Math.round((gr.top - cr.top) / kk) } : null;
      clone.remove();
      return { html: he ? { pos: he.style.position, left: he.style.left, top: he.style.top } : null, figma: fn ? { x: fn.x, y: fn.y, overlay: fn.overlay ?? fn.floating ?? fn.ial ?? null } : null, png };
    }, id);
    console.log(`[X1 ${k.name}]`, JSON.stringify(r));
    expect(r.html, 'HTML 내보내기에 그 블럭이 absolute 300/200').toEqual({ pos: 'absolute', left: '300px', top: '200px' });
    expect(r.figma && [r.figma.x, r.figma.y], 'Figma JSON 노드 x/y = 모델 좌표').toEqual([300, 200]);
    expect(r.png && [Math.abs(r.png.x - 300) <= 2, Math.abs(r.png.y - 200) <= 2], `PNG 클론 자리 ${JSON.stringify(r.png)}`).toEqual([true, true]);
    expect(errs).toEqual([]);
  });
}
