/* group-layer-review — 76행 t13B-03 지디 리뷰(261126) 다섯 칸을 «진짜 ⌘G 그룹» 장면으로 잰다(가짜 dataset.group 장면 아님).
 * 장면: 섹션 › [자유 프레임 R › 그룹 G(K1·K2 를 레이어 줄 클릭 ＋ ⇧클릭 → ⌘G 로 묶음)] · 흐름 글자 TA·TB · 흐름 프레임 F(30° 회전 · rotMarginY) · 섹션 직속 스티커 ST(정본 dataset.x/y) → 저장→열기.
 *   V1 ① 스티커 ST 를 레이어로 G 에 = 부모 G · 화면 자리 그대로 · ⌘Z 한 번 = 섹션 옛 자리 · ⌘⇧Z = 그 자리 · 열기 뒤에도 그대로(정본째 옮김).
 *   V2 ② TA·TB 둘 다 골라(레이어 ⇧클릭) G 에 = 둘 다 화면 자리 그대로(뒤 것이 앞 것 높이만큼 안 어긋남).
 *   V3 ③ 흐름 글자 TA 를 G 에 = dataset.width 가 style 폭과 같다 · 열기 뒤 폭 그대로.  흐름 회전 프레임 F 를 G 에 = 회전 마진 걷힘 · 중심 화면 자리 그대로 · 열기 뒤 그대로.
 *   V4 ④ 섹션 직속 흐름 그룹(TA·TB ⌘G)에서 진입한 글자를 오른쪽으로 끌어도 그 그룹 폭·max-width 무변(섹션 밖으로 안 나감).
 *   V5 ⑤ G 를 고른 채 단추에 초점 · Enter = 단추 몫(선택은 G 그대로 · 자식으로 안 내려감).
 * 양성대조: 2300950b0(리뷰 전 판)의 js/panels/layer-panel-items.js·js/frame-geometry.js·js/editor.js 로 = V1·V2·V3·V4·V5 빨강(같은 대본 · 커밋 본문). */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const FR = '.frame-block:not([data-text-frame])';
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const reopen = async (page) => { await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.buildLayerPanel?.(); }); await raf(page); };
const openRows = (page) => page.evaluate(() => document.querySelectorAll('#layer-panel-body .collapsed').forEach((el) => el.classList.remove('collapsed')));
const tagRow = (page, id, tag) => page.evaluate(({ id, tag }) => {
  document.getElementById(tag)?.removeAttribute('id');
  const it = [...document.querySelectorAll('#layer-panel-body .layer-item, #layer-panel-body .layer-row-group')].find((el) => el._dragTarget?.id === id);
  const row = it?.classList.contains('layer-row-group') ? it.querySelector(':scope > .layer-row-header') : it;
  if (row) row.id = tag; return !!row;
}, { id, tag });
async function clickRow(page, id, mod) {
  await openRows(page); expect(await tagRow(page, id, 'lpClick'), `[전제] ${id} 줄`).toBe(true);
  if (mod) await page.keyboard.down(mod);
  await page.locator('#lpClick').click({ position: { x: 40, y: 6 } });
  if (mod) await page.keyboard.up(mod);
  await raf(page);
}
async function dragRow(page, from, to) {
  await openRows(page);
  expect(await tagRow(page, from, 'lpFrom'), `[전제] ${from} 줄`).toBe(true);
  expect(await tagRow(page, to, 'lpTo'), `[전제] ${to} 줄`).toBe(true);
  await page.locator('#lpFrom').dragTo(page.locator('#lpTo'), { targetPosition: { x: 30, y: 2 } });
  await raf(page);
}
/* R 기준 화면 상자(중심) — 흐름 블럭이 빠져도 R 은 안 움직인다(R 이 위) */
const at = (page, id, base) => page.evaluate(({ id, base, FR }) => {
  const e = document.getElementById(id), r = e.getBoundingClientRect(), b = document.getElementById(base).getBoundingClientRect();
  return { par: e.parentElement?.closest(FR)?.id || e.parentElement?.id || null, cx: Math.round(r.left + r.width / 2 - b.left), cy: Math.round(r.top + r.height / 2 - b.top), w: Math.round(r.width), h: Math.round(r.height) };
}, { id, base, FR });
const near = (a, b, d = 2) => Math.abs(a - b) <= d;
const same = (a, b) => near(a.cx, b.cx) && near(a.cy, b.cy);

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1800 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async (FR) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.__sec = sec.id;
    const into = (par, sel, fn) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = par ? document.getElementById(par) : null;
      const b = new Set(sec.querySelectorAll(sel)); fn(); const e = [...sec.querySelectorAll(sel)].find((x) => !b.has(x)); window.deselectAll(); window._activeFrame = null; return e; };
    const place = (el, l, t) => { el.style.left = l + 'px'; el.style.top = t + 'px'; el.dataset.offsetX = String(l); el.dataset.offsetY = String(t); };
    const R = into(null, FR, () => window.addFrameBlock()).id;
    window.updateFrameBlock(R, { width: 900, height: 500 });
    const K1 = into(R, FR, () => window.addFrameBlock()), K2 = into(R, FR, () => window.addFrameBlock());
    for (const [k, l] of [[K1, 40], [K2, 280]]) { window.updateFrameBlock(k.id, { width: 160, height: 100 }); place(k, l, 40); }
    window.selectSection(sec);
    const TA = into(null, '.text-block', () => window.addTextBlock('body'));
    const TB = into(null, '.text-block', () => window.addTextBlock('body'));
    const F = into(null, FR, () => window.addFrameBlock()); window.updateFrameBlock(F.id, { width: 200, height: 120, rotateDeg: 30 });
    window.applyFrameRotationMargin?.(F);
    window.selectSection(sec); window.addStickerBlock({ count: '1', x: 600, y: 60 });
    const ST = sec.querySelector('.sticker-block');
    window.deselectAll();
    const unit = (t) => t.closest('.frame-block[data-text-frame]') || t;
    return { R, K1: K1.id, K2: K2.id, TA: TA.id, TAU: unit(TA).id, TB: TB.id, TBU: unit(TB).id, F: F.id, ST: ST.id };
  }, FR);
  await reopen(page);
  await page.evaluate(() => { window.applyZoom(60); window.clearHistory?.(); }); await waitZoomSettled(page, 60);
  await page.evaluate((R) => document.getElementById(R).scrollIntoView({ block: 'start' }), ids.R); await raf(page);
  // 진짜 ⌘G — 레이어 줄 클릭 ＋ ⇧클릭 → ⌘G
  await clickRow(page, ids.K1); await clickRow(page, ids.K2, 'Shift');
  await page.keyboard.press('Meta+g'); await raf(page);
  const G = await page.evaluate((K1) => document.getElementById(K1).parentElement.closest('.frame-block[data-group="true"]')?.id || null, ids.K1);
  expect(G, '[전제] ⌘G 로 진짜 그룹').not.toBe(null);
  await page.evaluate(() => { window.deselectAll(); window.buildLayerPanel?.(); window.clearHistory?.(); window.pushHistory?.('장면'); }); await raf(page);
  return { errs, G, ...ids };
}

test('V1 ① 스티커를 레이어로 그룹에 = 화면 자리 그대로 · 열기 뒤에도 · ⌘Z 한 번', async ({ page }) => {
  const s = await scene(page);
  const a0 = await at(page, s.ST, s.R);
  await dragRow(page, s.ST, s.K1);
  await expect.poll(async () => (await at(page, s.ST, s.R)).par, '부모 G').toBe(s.G);
  const a1 = await at(page, s.ST, s.R);
  expect(same(a1, a0), `화면 ${JSON.stringify(a0)} → ${JSON.stringify(a1)}`).toBe(true);
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => { const a = await at(page, s.ST, s.R); return [a.par !== s.G, same(a, a0)]; }, '⌘Z 한 번 = 섹션 옛 자리').toEqual([true, true]);
  await page.keyboard.press('Meta+Shift+z');
  await expect.poll(async () => { const a = await at(page, s.ST, s.R); return [a.par, same(a, a0)]; }, '⌘⇧Z = 그룹 안 같은 자리').toEqual([s.G, true]);
  await reopen(page);
  const a2 = await at(page, s.ST, s.R);
  expect([a2.par, same(a2, a0)], `열기 뒤 ${JSON.stringify(a2)}`).toEqual([s.G, true]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('V2 ② 흐름 글자 둘을 함께 그룹에 = 둘 다 화면 자리 그대로', async ({ page }) => {
  const s = await scene(page);
  const a0 = await at(page, s.TAU, s.R), b0 = await at(page, s.TBU, s.R);
  await clickRow(page, s.TAU); await clickRow(page, s.TBU, 'Shift');
  await dragRow(page, s.TAU, s.K1);
  await expect.poll(async () => [(await at(page, s.TAU, s.R)).par, (await at(page, s.TBU, s.R)).par], '둘 다 G').toEqual([s.G, s.G]);
  const a1 = await at(page, s.TAU, s.R), b1 = await at(page, s.TBU, s.R);
  expect([same(a1, a0), same(b1, b0)], `TA ${JSON.stringify(a0)}→${JSON.stringify(a1)} · TB ${JSON.stringify(b0)}→${JSON.stringify(b1)}`).toEqual([true, true]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('V3 ③ 흐름 글자·회전 프레임을 그룹에 = 폭 정본·회전 마진 · 열기 뒤 그대로', async ({ page }) => {
  const s = await scene(page);
  expect(await page.evaluate((F) => document.getElementById(F).dataset.rotMarginY != null, s.F), '[전제] F 회전 마진').toBe(true);
  const t0 = await at(page, s.TAU, s.R);
  await dragRow(page, s.TAU, s.K1);
  await expect.poll(async () => (await at(page, s.TAU, s.R)).par).toBe(s.G);
  const ds = await page.evaluate((id) => { const e = document.getElementById(id); return { sw: e.style.width, dw: e.dataset.width ?? null, ow: e.offsetWidth }; }, s.TAU);
  expect(ds.dw === null || ds.dw + 'px' === ds.sw, `dataset.width ${ds.dw} · style ${ds.sw}`).toBe(true);
  const f0 = await at(page, s.F, s.R);
  await dragRow(page, s.F, s.K1);
  await expect.poll(async () => (await at(page, s.F, s.R)).par).toBe(s.G);
  const f1 = await at(page, s.F, s.R);
  const fm = await page.evaluate((F) => { const e = document.getElementById(F); return { mt: e.style.marginTop || '', rm: e.dataset.rotMarginY ?? null }; }, s.F);
  expect([same(f1, f0), fm.rm, parseFloat(fm.mt) || 0], `F ${JSON.stringify(f0)}→${JSON.stringify(f1)} · ${JSON.stringify(fm)}`).toEqual([true, null, 0]);
  await reopen(page);
  const t2 = await at(page, s.TAU, s.R), f2 = await at(page, s.F, s.R);
  expect([same(t2, t0), near(t2.w, t0.w), same(f2, f0)], `열기 뒤 TA ${JSON.stringify(t2)} · F ${JSON.stringify(f2)}`).toEqual([true, true, true]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('V4 ④ 섹션 직속 흐름 그룹은 끌어도 폭·max-width 무변', async ({ page }) => {
  const s = await scene(page);
  await clickRow(page, s.TAU); await clickRow(page, s.TBU, 'Shift');
  await page.keyboard.press('Meta+g'); await raf(page);
  const FG = await page.evaluate((id) => { const g = document.getElementById(id).parentElement.closest('.frame-block[data-group="true"]'); return g && getComputedStyle(g).position !== 'absolute' ? g.id : null; }, s.TAU);
  expect(FG, '[전제] 흐름 그룹').not.toBe(null);
  const w0 = await page.evaluate((id) => { const g = document.getElementById(id); return [g.style.width, g.style.maxWidth, g.offsetWidth]; }, FG);
  await page.evaluate(() => window.deselectAll());
  const t = await at(page, s.TA, s.R), rb = await page.evaluate((R) => document.getElementById(R).getBoundingClientRect().toJSON(), s.R);
  const x = rb.left + t.cx, y = rb.top + t.cy;
  for (let i = 0; i < 3 && !(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.TA)); i++) { await page.mouse.dblclick(x, y); await raf(page); }
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.TA), '[전제] 진입 ＋ 글자').toBe(true);
  await page.mouse.move(x, y); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(x + 30 * i, y); await raf(page); }
  await page.mouse.up(); await raf(page);
  const w1 = await page.evaluate((id) => { const g = document.getElementById(id); return [g.style.width, g.style.maxWidth, g.offsetWidth]; }, FG);
  expect(w1, '흐름 그룹 상자 무변').toEqual(w0);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('V5 ⑤ 그룹을 고른 채 단추 초점 Enter = 단추 몫(선택 그대로)', async ({ page }) => {
  const s = await scene(page);
  await clickRow(page, s.G);
  const picked = () => page.evaluate(() => { const a = [...document.querySelectorAll('#canvas .selected')]; return a.filter((x) => !a.some((y) => y !== x && x.contains(y))).map((e) => e.id).sort(); });
  await expect.poll(picked, '[전제] G 만').toEqual([s.G]);
  await page.evaluate(() => { const b = document.createElement('button'); b.id = 'zzBtn'; b.textContent = 'x'; b.onclick = () => { window.__btn = (window.__btn || 0) + 1; }; document.body.appendChild(b); b.focus(); });
  await page.keyboard.press('Enter'); await raf(page);
  expect([await picked(), await page.evaluate(() => window.__btn || 0)], '선택 G 그대로 · 단추 눌림').toEqual([[s.G], 1]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});
