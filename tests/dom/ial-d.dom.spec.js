/* ial-d.dom.spec.js — 0.9.13 234 NEW-현빈QA-IAL-ALL-BLOCKS-01 «IAL 은 모든 블럭»(현빈 00:57) · 대성 몫 = table · innercard · canvas(카드)
 * 공용 부품(overlay-float · _helpers overlayToggleBtnHTML · IAL_TITLE)은 «부르기만» — 탑 브리프 task-ial234 · 모범 tests/dom/icon-overlay.dom.spec.js(I1·I5·I6·I7).
 * 블럭마다 진짜 마우스로:
 *   I1 단추 → data-overlay-block=true · 자리 그대로(|Δ|≤1) · 보이는 폭·높이 그대로(233 ② 교훈) · 다시 누르면 원래 자리 · style·dataset 처음 그대로
 *   I5 저장(serializeProject) → 다시 열기(applyProjectData) → 떠 있고 자리 그대로
 *   I7 토글 = ⌘Z 한 걸음(되돌리면 흐름 · 자리 그대로)
 *   X1 패널 X/Y 300/200 → HTML 내보내기 글에 absolute + left 300 / top 200 · Figma JSON 노드 x/y · PNG 캡처 클론의 자리(모델 px)
 * 재현(빨강 기대) = 바탕 885677bf2(단추 없음) · 고정 대기 0(rAF·poll). */
const { test, expect } = require('@playwright/test');
const { bootApp, waitHitRect, waitStableRect } = require('./_root-harness.js');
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
  /* 누를 점 = 그 블럭이 «맨 위»인 곳(떠 있는 다른 블럭이 덮은 자리 피함) — 왼위 모서리부터 격자로 찾음 */
  await waitStableRect(page, '#' + id);   // 흔들림 굳힘(TRIAGE2 I1·X1 · 단추 없음) — 줌 60·스크롤이 멎은 뒤 점을 잼(옛: raf 한 번 뒤 · 빗나간 누름 = 패널 안 열림)
  const pt = await page.evaluate((id) => { const el = document.getElementById(id), r = el.getBoundingClientRect();
    for (let fy = 0.05; fy < 1; fy += 0.1) for (let fx = 0.03; fx < 1; fx += 0.1) { const x = r.left + Math.max(6, r.width * fx), y = r.top + Math.max(6, r.height * fy); const h = document.elementFromPoint(x, y); if (h && el.contains(h)) return [x, y]; }
    return [r.left + Math.min(12, r.width / 4), r.top + Math.min(12, r.height / 4)]; }, id);
  await waitHitRect(page, '#' + id, { at: pt });   // 누를 점 임자 = 그 블럭(누름 한 번)
  await page.mouse.click(pt[0], pt[1]); await raf(page);
  await expect.poll(() => page.evaluate((s) => !!document.querySelector(s), `#${k.p}-float-toggle`), { message: `${k.name} 패널에 IAL 단추(#${k.p}-float-toggle)` }).toBe(true);
}
const toggle = async (page, k) => { await page.click(`#${k.p}-float-toggle`); await raf(page); };

const marg = (page, id) => page.evaluate((id) => { const e = document.getElementById(id), cs = getComputedStyle(e), sec = e.closest('.section-block'); const k = sec.getBoundingClientRect().width / sec.offsetWidth;
  return { ml: Math.round(parseFloat(cs.marginLeft)), mr: Math.round(parseFloat(cs.marginRight)), x: Math.round((e.getBoundingClientRect().left - sec.getBoundingClientRect().left) / k), w: Math.round(e.getBoundingClientRect().width / k), float: e.dataset.overlayBlock === 'true', style: e.getAttribute('style') || '', ds: JSON.stringify({ ...e.dataset }) }; }, id);

test('I7c canvas — 켜고 ⌘Z 로 «꺼진» 캔버스 카드의 보이는 자리·폭·style = 켜기 전 그대로 · 재렌더 뒤도(미카사 10판 · 31f6d518a 계산 여백 178 → 0 · 자리 x 같음)', async ({ page }) => {
  const k = KINDS.find((x) => x.name === 'canvas');
  const { errs, id } = await scene(page, k);
  const m0 = await marg(page, id);
  await openPanel(page, k, id); await toggle(page, k);
  expect((await marg(page, id)).float).toBe(true);
  await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur(); }); await page.keyboard.press('Meta+z');
  await expect.poll(async () => (await marg(page, id)).float).toBe(false); await raf(page);
  const m1 = await marg(page, id);
  /* 자 = 보이는 자리 x·폭 + 인라인 style·dataset. ⛔계산 여백(getComputedStyle marginLeft)은 자로 안 씀 — 탐침(261126): .canvas-block{margin:0 auto} 의 auto 여백은
     renderCanvas 한 번만 불러도(IAL 없이 새 카드에서도) 218 → 0 으로 «읽힘»이 바뀌는데 보이는 x·폭·인라인 style 은 그대로 · 내보내기(Figma·PNG·HTML)는 계산 여백을 안 읽음 = 읽기 차이(옛부터) */
  expect({ x: m1.x, w: m1.w, style: m1.style, ds: m1.ds }, `보이는 자리·폭·style ${JSON.stringify(m0)} → ${JSON.stringify(m1)}`).toEqual({ x: m0.x, w: m0.w, style: m0.style, ds: m0.ds });
  /* 다시 그려도(재렌더) 같은가 — 꺼진 뒤 renderCanvas 한 번 */
  await page.evaluate((id) => window.renderCanvas?.(document.getElementById(id)) ?? window.renderCanvasBlock?.(document.getElementById(id)), id); await raf(page);
  const m2 = await marg(page, id);
  expect({ x: m2.x, w: m2.w, style: m2.style }, '재렌더 뒤 보이는 자리·폭·style').toEqual({ x: m0.x, w: m0.w, style: m0.style });
  expect(errs).toEqual([]);
});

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

  test(`I7b ${k.name} — 켜고 ⌘Z 한 걸음 뒤 보이는 폭·style·dataset 처음 그대로(띄울 때 굳힌 폭이 풀림)`, async ({ page }) => {
    /* 미카사 9판 곁(train/0913-i): 이너카드 IAL 켬 → ⌘Z 뒤 폭 716 → 860 · I7 은 자리만 쟀다 */
    const { errs, id } = await scene(page, k);
    const g0 = await geo(page, id);
    await openPanel(page, k, id); await toggle(page, k);
    expect((await geo(page, id)).float).toBe(true);
    await page.evaluate(() => document.activeElement?.blur()); await page.keyboard.press('Meta+z');
    await expect.poll(async () => (await geo(page, id)).float).toBe(false); await raf(page);
    const g1 = await geo(page, id);
    expect([g1.w, g1.h], `보이는 크기 ${g0.w}×${g0.h} → ${g1.w}×${g1.h}`).toEqual([g0.w, g0.h]);
    expect({ style: g1.style, ds: g1.ds }, '⌘Z 뒤 style·dataset 처음 그대로').toEqual({ style: g0.style, ds: g0.ds });
    expect(errs).toEqual([]);
  });

  test(`I8 ${k.name} — 먼저 띄운 이 블럭은 «다른 블럭» IAL 켬을 ⌘Z 한 걸음 되돌려도 폭·style 그대로(굳힌 폭 안 풀림)`, async ({ page }) => {
    /* 미카사 Q-234(train/0913-i f0e9b5a32 · 배율 40): 이너카드 켬(716 · style width 716px · overlayFrozenWidth 716px) → 캔버스 카드 켬 → ⌘Z 1번(tip 7→6)
       = 이너카드 화면 860 · style width:100% 로 풀림 · dataset 은 남음. I7b 는 한 블럭만 켜서 못 봤다. */
    const { errs, id } = await scene(page, k);
    const other = KINDS.find((x) => x.name === (k.name === 'innercard' ? 'canvas' : k.name === 'table' ? 'innercard' : 'table'));   // 둘째 블럭(B) — table 판은 innercard(canvas 카드 패널은 떠 있는 표 옆에서 단추가 늦게 섬 · 자 쪽)
    const oid = await page.evaluate(async (o) => { const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
      const b = new Set(document.querySelectorAll('.' + o.cls)); await window[o.add](); return [...document.querySelectorAll('.' + o.cls)].find((x) => !b.has(x)).id; }, other);
    await raf(page);
    await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center' }), id); await raf(page);
    await openPanel(page, k, id); await toggle(page, k);
    /* 떠서 흐름을 비우면 B 가 A 밑으로 올라와 통째로 덮일 수 있다(표 457 높이) → A 를 패널 Y 로 아래로 비켜 둔 뒤 잰다 */
    await page.fill(`#${k.p}-y-number`, '900'); await page.press(`#${k.p}-y-number`, 'Enter'); await raf(page);
    const a1 = await geo(page, id);
    expect(a1.float, '[전제] 이 블럭 떠 있음').toBe(true);
    await page.evaluate((id) => { window.deselectAll(); document.getElementById(id).scrollIntoView({ block: 'center' }); }, oid); await raf(page);
    await openPanel(page, other, oid); await toggle(page, other);
    expect((await geo(page, oid)).float, '[전제] 다른 블럭도 떠 있음').toBe(true);
    await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur(); }); await page.keyboard.press('Meta+z');
    await expect.poll(async () => (await geo(page, oid)).float, { message: '⌘Z 한 걸음 = 다른 블럭 켬만 되돌림' }).toBe(false);
    await raf(page);
    const a2 = await geo(page, id);
    expect(a2.float, '이 블럭은 그대로 떠 있음').toBe(true);
    expect([a2.w, a2.h], `보이는 크기 ${a1.w}×${a1.h} → ${a2.w}×${a2.h}`).toEqual([a1.w, a1.h]);
    expect({ style: a2.style, ds: a2.ds }, '굳힌 폭 style·dataset 그대로').toEqual({ style: a1.style, ds: a1.ds });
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
        Promise.resolve((window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile())).catch((e) => res('ERR ' + e)); });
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
