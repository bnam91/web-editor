/* ial-0913-fix01-rest.dom.spec.js — 0.9.13 192행 IAL-0913-FIX-01 남은 칸(태양 워커 261126) · 근거 = handoff/IAL-RUNS/r1/notes.md
 *   같은 섹션 안 S5-2·S1-5·S3-4 는 ial-0913b I4·I5·I6 이 잰다. 여기는 1회차 손짓 «그대로»의 빈칸:
 *   X1 (S5-2 원장면) 떠 있는 R 이 «섹션 02» · 프레임 F 가 «섹션 01» — R 을 F 위에 놓음 → F 자식 · IAL 유지 · 놓은 자리 그대로 · 레이어 = 섹션 01 아래 · ⌘Z 한 번
 *   X2 (S1-5 [짐작] «그룹이 F 보다 넓어서») F 보다 넓은 떠 있는 그룹을 F 위에 놓음 → F 자식 · IAL 유지 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const mid = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id);
const rectOf = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }, id);
async function drag(page, [ax, ay], [bx, by]) {
  await page.mouse.move(ax, ay); await page.mouse.down();
  await page.mouse.move((ax + bx) / 2, (ay + by) / 2, { steps: 8 }); await page.mouse.move(bx, by, { steps: 8 });
  await page.mouse.up(); await raf(page);
}

test('X1 (S5-2) 섹션 02 의 떠 있는 R 을 섹션 01 프레임 F 위에 놓음 → F 자식 · IAL 유지 · 자리 그대로 · 레이어 섹션 01 아래 · ⌘Z 한 번', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s1 = await window.addSection(); s1.id = 's1'; const s2 = await window.addSection(); s2.id = 's2';
    window.applyZoom?.(50);
    window.deselectAll(); window.selectSection(s1); window.addFrameBlock();
    const f = [...s1.querySelectorAll('.frame-block:not([data-text-frame])')].find((x) => !x.dataset.group); f.id = 'fF';
    window.deselectAll(); window.selectSection(s2);
    const before = new Set(s2.querySelectorAll('.shape-block')); window.addShapeBlock('rectangle');
    const r = [...s2.querySelectorAll('.shape-block')].find((x) => !before.has(x)); r.id = 'rR';
    window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(r));
    window.deselectAll(); window.clearHistory?.(); window.buildLayerPanel();
  });
  await waitZoomSettled(page, 50);
  const pre = await page.evaluate(() => ({ f: document.getElementById('fF').closest('.section-block').id, r: window.OverlayFloat.posElOf(document.getElementById('rR')).parentElement.id }));
  expect(pre, '[전제] F 는 섹션 01 · R 은 섹션 02 직속 떠 있음').toEqual({ f: 's1', r: 's2' });
  const r0 = await rectOf(page, 'rR'), a = await mid(page, 'rR'), b = await mid(page, 'fF');
  await page.mouse.move(a[0], a[1]); await page.mouse.down();
  await page.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 8 }); await page.mouse.move(b[0], b[1], { steps: 8 });
  const rUp = await rectOf(page, 'rR'); await page.mouse.up(); await raf(page);   // 프레임 안 탄성으로 커서를 덜 따라갈 수 있다 ⇒ «놓기 직전 화면 자리»와 견준다(I5 와 같음)
  const r1 = await rectOf(page, 'rR');
  const got = await page.evaluate(() => {
    const r = document.getElementById('rR'), w = window.OverlayFloat.posElOf(r);
    const row = [...document.querySelectorAll('#layer-panel-body *')].find((i) => i._dragTarget === w || i._dragTarget === r);   // r._layerItem 은 흐름 때 옛 줄일 수 있다
    return { parent: w.parentElement.id, overlay: w.dataset.overlayBlock ?? null, layerSec: row?.closest?.('.layer-section')?.dataset.secId ?? null };
  });
  const want = rUp;
  console.log('[X1 실측]', JSON.stringify({ r0, rUp, r1, got }));
  expect(got, '★F 자식 · 떠 있음 · 레이어 줄 = 섹션 01 아래').toEqual({ parent: 'fF', overlay: 'true', layerSec: 's1' });
  expect([Math.abs(r1[0] - want[0]) <= 2, Math.abs(r1[1] - want[1]) <= 2, r1[2], r1[3]], `★놓은 자리 그대로(${want}) · 크기 그대로`).toEqual([true, true, r0[2], r0[3]]);
  await page.evaluate(() => window.undo()); await raf(page);
  expect(await page.evaluate(() => window.OverlayFloat.posElOf(document.getElementById('rR')).parentElement.id), '★⌘Z 한 번 = 섹션 02 직속').toBe('s2');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('X2 (S1-5) F 보다 넓은 떠 있는 그룹을 F 위에 놓음 → F 자식 · IAL 유지', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'sG'; window.applyZoom?.(100);
    const OF = window.OverlayFloat;
    const addShape = (id) => { window.deselectAll(); window.selectSection(sec); const before = new Set(sec.querySelectorAll('.shape-block')); window.addShapeBlock('rectangle'); const b = [...sec.querySelectorAll('.shape-block')].find((x) => !before.has(x)); b.id = id; return b; };
    const b = addShape('rB'), d = addShape('rD');
    window.updateShapeBlock('rB', { width: 700, height: 60 });
    [b, d].forEach((x) => OF.enterFloat(OF.posElOf(x)));
    window.deselectAll(); [b, d].forEach((x) => x.classList.add('selected')); window.groupSelectedBlocks();
    const g = b.closest('[data-group="true"]'); g.id = 'gG';
    window.deselectAll(); window.selectSection(sec); window.addFrameBlock();
    const f = [...sec.querySelectorAll('.frame-block:not([data-text-frame])')].find((x) => !x.dataset.group && !x.closest('[data-group]')); f.id = 'fF';
    f.style.width = '400px'; f.style.height = '300px';
    window.deselectAll(); window.clearHistory?.();
  });
  await waitZoomSettled(page, 100);
  const w = await page.evaluate(() => [document.getElementById('gG').getBoundingClientRect().width, document.getElementById('fF').getBoundingClientRect().width, document.getElementById('gG').dataset.overlayBlock ?? null]);
  expect([w[0] > w[1], w[2]], `[전제] 그룹(${w[0]}) 이 F(${w[1]}) 보다 넓음 · 떠 있는 그룹`).toEqual([true, 'true']);
  const a = await mid(page, 'rD'), b = await mid(page, 'fF');
  await page.mouse.click(a[0], a[1]); await raf(page);
  await drag(page, a, b);
  const got = await page.evaluate(() => { const g = document.getElementById('gG'); return { parent: g.parentElement.id, overlay: g.dataset.overlayBlock ?? null }; });
  console.log('[X2 실측]', JSON.stringify(got));
  expect(got, '★그룹 = F 자식 · 떠 있음').toEqual({ parent: 'fF', overlay: 'true' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* X3 (⑤ · 미카사 9판 실앱 «화살표로 옮긴 뒤 패널 X/Y 안 바뀜(다시 골라야)») — 떠 있는 것 하나 고르고 → · ⇧↓ → 다시 고르지 않고 패널 X/Y = 정본(offsetX/Y)
 * 옛 판: editor.js 화살표 갈래가 txt-/lg- 칸만 고침 ⇒ 글 블럭만 맞고 도형·에셋·아이콘·벡터·프레임은 안 바뀜 */
for (const kind of ['shape', 'text']) {
  test(`X3 (⑤) 떠 있는 ${kind} 하나 화살표 → 다시 안 골라도 패널 X/Y = 정본`, async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 1100 });
    const errs = await bootApp(page);
    await page.evaluate(async (kind) => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const sec = await window.addSection(); sec.id = 'sA'; window.applyZoom?.(100);
      window.deselectAll(); window.selectSection(sec);
      const sel = kind === 'shape' ? '.shape-block' : '.text-block';
      const before = new Set(sec.querySelectorAll(sel));
      if (kind === 'shape') window.addShapeBlock('rectangle'); else window.addTextBlock('body');
      const b = [...sec.querySelectorAll(sel)].find((x) => !before.has(x)); b.id = 'bA';
      window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(b));
      window.deselectAll(); window.clearHistory?.();
    }, kind);
    await waitZoomSettled(page, 100);
    const m = await mid(page, 'bA'); await page.mouse.click(m[0], m[1]); await raf(page);
    await page.waitForFunction(() => !!document.querySelector('#panel-right input[aria-label="X position"]'), null, { timeout: 5000 });
    await page.keyboard.press('ArrowRight'); await page.keyboard.press('Shift+ArrowDown'); await raf(page);
    const got = await page.evaluate(() => { const w = window.OverlayFloat.posElOf(document.getElementById('bA')); return { off: [w.dataset.offsetX, w.dataset.offsetY], panel: [document.querySelector('#panel-right input[aria-label="X position"]')?.value, document.querySelector('#panel-right input[aria-label="Y position"]')?.value] }; });
    console.log(`[X3 ${kind} 실측]`, JSON.stringify(got));
    expect(got.panel, '★패널 X/Y = 정본(다시 안 골라도)').toEqual(got.off);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* X4 (③ · 미카사 9판 실앱 «레이어로 Group 1 고른 뒤 캔버스 끌기 = 누르는 순간 안쪽 도형 프레임이 골라져 그것만 위로 감 · 프레임 Clip 에 잘려 안 보임 → 프레임 밖으로 못 뺌»)
 * FigCraft 판정(crates/doc/src/geometry.rs:310-316 select_target «groups select as a whole; when something is already selected, its siblings … resolve relative to that context»):
 *   고른 그룹 G(프레임 F 자식) 위를 누름 = 문맥 G 의 부모 F 가 사슬에 있으니 F 의 자식 = G 가 잡힘 → G 째 끌림. 프레임 밖에서 놓으면 섹션 자식(4c38ab316 ⓐ).
 * ⚠ 안 고른 채 첫 누름 = 섹션(최상위 프레임)의 직속 자식 F 가 잡힘(같은 줄 «top-level frames … select their direct child») = 지금 동작 그대로(고칠 것 아님). */
test('X4 (③) 프레임 안 떠 있는 그룹을 고른 뒤 눌러 프레임 밖으로 끎 → 그룹째 · 섹션 자식 · IAL 유지 · 안 도형 그룹 안 그대로', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'sG'; window.applyZoom?.(100);
    const OF = window.OverlayFloat;
    const addShape = (id) => { window.deselectAll(); window.selectSection(sec); const before = new Set(sec.querySelectorAll('.shape-block')); window.addShapeBlock('rectangle'); const b = [...sec.querySelectorAll('.shape-block')].find((x) => !before.has(x)); b.id = id; return b; };
    const b = addShape('rB'), d = addShape('rD');
    [b, d].forEach((x) => OF.enterFloat(OF.posElOf(x)));
    const pb = OF.posElOf(b), pd = OF.posElOf(d);
    pb.style.left = '60px'; pb.style.top = '40px'; pb.dataset.offsetX = 60; pb.dataset.offsetY = 40;
    pd.style.left = '200px'; pd.style.top = '40px'; pd.dataset.offsetX = 200; pd.dataset.offsetY = 40;
    window.deselectAll(); [b, d].forEach((x) => x.classList.add('selected')); window.groupSelectedBlocks();
    const g = b.closest('[data-group="true"]'); g.id = 'gG';
    window.deselectAll(); window.selectSection(sec); window.addFrameBlock();
    const f = [...sec.querySelectorAll('.frame-block:not([data-text-frame])')].find((x) => !x.dataset.group && !x.closest('[data-group]')); f.id = 'fF';
    f.style.width = '600px'; f.style.height = '400px';
    window.deselectAll(); window.clearHistory?.();
  });
  await waitZoomSettled(page, 100);
  /* 그룹을 F 안으로(캔버스 끌기 = I5 길) */
  const a0 = await mid(page, 'rD'), f0 = await mid(page, 'fF');
  await page.mouse.click(a0[0], a0[1]); await raf(page);
  await drag(page, a0, f0);
  const pre = await page.evaluate(() => { const g = document.getElementById('gG'); return { parent: g.parentElement.id, overlay: g.dataset.overlayBlock ?? null, clip: getComputedStyle(document.getElementById('fF')).overflow }; });
  expect([pre.parent, pre.overlay], `[전제] 그룹 = F 자식 · 떠 있음 ${JSON.stringify(pre)}`).toEqual(['fF', 'true']);
  /* 레이어 줄 누름으로 그룹 고름(미카사 손짓) — 합성 header.click() 은 하네스에서 처리기가 안 섬(99bc8ae4f 실측 고른 것 0) ⇒
     레이어 프레임 줄 click 처리기(layer-panel-items makeLayerFrameItem 머리 click)가 하는 것을 그대로 한다 */
  const how = await page.evaluate(() => {
    const g = document.getElementById('gG'), sec = g.closest('.section-block');
    window.deselectAll(); sec.classList.add('selected'); window.syncLayerActive?.(sec);
    g.classList.add('selected'); window._activeFrame = g; window.showFrameProperties?.(g); window.showFrameHandles?.(g);
    return 'layer-frame-click-state';
  });
  await raf(page);
  const sel0 = await page.evaluate(() => [...document.querySelectorAll('#sG .selected')].map((x) => x.id || x.className.split(' ')[0]));
  expect(sel0, `[전제] 고른 것 = 그룹(레이어 줄 ${how})`).toContain('gG');
  /* 고른 그룹 위(안 도형 B 자리)를 눌러 F 아래 밖으로 끎 */
  const g0 = await rectOf(page, 'gG'), p = await mid(page, 'rB'), fr = await rectOf(page, 'fF');
  const to = [p[0], fr[1] + fr[3] + 80];
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  await page.mouse.move(p[0], (p[1] + to[1]) / 2, { steps: 8 }); await page.mouse.move(to[0], to[1], { steps: 8 });
  await page.mouse.up(); await raf(page);
  const got = await page.evaluate(() => { const g = document.getElementById('gG'); return { parent: g.parentElement.id, overlay: g.dataset.overlayBlock ?? null, kids: ['rB', 'rD'].every((id) => document.getElementById(id).closest('[data-group="true"]') === g) }; });
  const g1 = await rectOf(page, 'gG');
  console.log('[X4 실측]', JSON.stringify({ sel0, g0, g1, to, got }));
  expect(got, '★그룹째 섹션 자식 · 떠 있음 · 안 도형 그대로').toEqual({ parent: 'sG', overlay: 'true', kids: true });
  expect(g1[1] - g0[1] > 100, `★그룹이 아래로 옮겨짐 ${g0} → ${g1}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* X5 (③ · 미카사 10판 실앱 실측) — 레이어로 Group 고름 = [[sec,grp],grp,null] → 캔버스 안쪽 도형 자리 누르는 순간 [[sec,안쪽도형프레임],…] = 누름이 고름을 갈아치움 → 그것만 움직임.
 * X4 는 고름 상태를 직접 세워 «안쪽 도형 래퍼의 누름 처리기»가 안 걸린 판을 쟀다(재현 0). 실앱처럼 ⌘Z·⇧⌘Z(스냅숏 복원 = rebindAll)를 지나 안쪽 래퍼에 처리기가 붙은 판에서 잰다.
 * FigCraft: crates/doc/src/geometry.rs:340-353 level_target(고른 G 의 부모 F 가 잎의 사슬에 있음 ⇒ 대상 = G) · crates/engine/src/canvas/tools/drag.rs:105-129(대상이 이미 고름 안 ⇒ 고름 그대로 끎). */
for (const n of [1, 2]) {
  test(`X5 (③) 프레임 안 떠 있는 그룹(도형 ${n}) — ⌘Z·⇧⌘Z 뒤 레이어로 그룹 고름 → 안쪽 도형 자리 눌러 밖으로 끎 → 고름 = 그룹 그대로 · 그룹째 섹션 자식`, async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 1100 });
    const errs = await bootApp(page);
    await page.evaluate(async (n) => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const sec = await window.addSection(); sec.id = 'sG'; window.applyZoom?.(100);
      const OF = window.OverlayFloat;
      const addShape = (id) => { window.deselectAll(); window.selectSection(sec); const before = new Set(sec.querySelectorAll('.shape-block')); window.addShapeBlock('rectangle'); const b = [...sec.querySelectorAll('.shape-block')].find((x) => !before.has(x)); b.id = id; return b; };
      const bs = ['rB', 'rD'].slice(0, n).map(addShape);
      bs.forEach((x, i) => { OF.enterFloat(OF.posElOf(x)); const p = OF.posElOf(x); p.style.left = 60 + i * 140 + 'px'; p.style.top = '40px'; p.dataset.offsetX = 60 + i * 140; p.dataset.offsetY = 40; });
      window.deselectAll(); bs.forEach((x) => x.classList.add('selected')); window.groupSelectedBlocks();
      bs[0].closest('[data-group="true"]').id = 'gG';
      window.deselectAll(); window.selectSection(sec); window.addFrameBlock();
      const f = [...sec.querySelectorAll('.frame-block:not([data-text-frame])')].find((x) => !x.dataset.group && !x.closest('[data-group]')); f.id = 'fF';
      f.style.width = '600px'; f.style.height = '400px';
      window.deselectAll(); window.clearHistory?.();
    }, n);
    await waitZoomSettled(page, 100);
    const a0 = await mid(page, 'rB'), f0 = await mid(page, 'fF');
    await page.mouse.click(a0[0], a0[1]); await raf(page);
    await drag(page, a0, f0);
    await page.mouse.click(1590, 1090); await raf(page);
    await page.keyboard.press('Meta+z'); await raf(page); await page.keyboard.press('Meta+Shift+z'); await raf(page);   // 스냅숏 복원 길(rebindAll) — 실앱 상태
    const pre = await page.evaluate(() => { const g = document.getElementById('gG'); return [g?.parentElement.id, g?.dataset.overlayBlock ?? null]; });
    expect(pre, '[전제] ⌘Z·⇧⌘Z 뒤 그룹 = F 자식 · 떠 있음').toEqual(['fF', 'true']);
    /* 레이어로 그룹 고름 — 접힌 줄을 펴고 진짜 마우스로 그룹 줄 머리 이름을 누름 · 처리기가 안 돌면 그 처리기 몸을 부름 */
    await page.evaluate(() => { window.buildLayerPanel(); document.querySelectorAll('#layer-panel-body .collapsed').forEach((x) => x.classList.remove('collapsed')); });
    await raf(page);
    const hb = await page.evaluate(() => {
      const g = document.getElementById('gG'), all = [...document.querySelectorAll('#layer-panel-body *')];
      const grp = all.find((i) => i._dragTarget === g && i.classList.contains('layer-row-group'));
      const el = grp?.querySelector(':scope > .layer-row-header .layer-item-name') || all.find((i) => i._dragTarget === g && i.classList.contains('layer-item'))?.querySelector('.layer-item-name');
      if (!el) return null; el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2];
    });
    let how = 'none';
    if (hb) { await page.mouse.click(hb[0], hb[1]); await raf(page); how = 'real'; }
    if (!(await page.evaluate(() => document.getElementById('gG').classList.contains('selected')))) {
      how += '+handler';
      await page.evaluate(() => { const g = document.getElementById('gG'), sec = g.closest('.section-block'); window.deselectAll(); sec.classList.add('selected'); window.syncLayerActive?.(sec); g.classList.add('selected'); window._activeFrame = g; window.showFrameProperties?.(g); window.showFrameHandles?.(g); });
      await raf(page);
    }
    const selState = () => page.evaluate(() => [[...document.querySelectorAll('#sG.selected, #sG .selected')].map((x) => x.id), window._activeFrame?.id ?? null, window._enteredFrame?.id ?? null]);
    const s0 = await selState();
    expect(s0, `[전제] 고름 = 실앱 [[sec,grp],grp,null] (레이어 ${how})`).toEqual([['sG', 'gG'], 'gG', null]);
    const g0 = await rectOf(page, 'gG'), p = await mid(page, 'rB'), fr = await rectOf(page, 'fF');
    const to = [p[0], fr[1] + fr[3] + 30];   // 300행 — 놓은 그룹이 섹션 안(바닥 탄성·자석 밖)에 들게 · +80 이면 섹션 바닥 탄성이 섞인다(aff886504 실측 섹션 887 < 그룹 바닥 917)
    await page.mouse.move(p[0], p[1]); await page.mouse.down();
    await page.mouse.move(p[0], p[1] + 10, { steps: 3 });
    const sMid = await selState();
    await page.mouse.move(to[0], to[1], { steps: 10 });
    await page.mouse.up(); await raf(page);
    const got = await page.evaluate(() => { const g = document.getElementById('gG'); return { parent: g.parentElement.id, overlay: g.dataset.overlayBlock ?? null, kids: ['rB', 'rD'].filter((id) => document.getElementById(id)).every((id) => document.getElementById(id).closest('[data-group="true"]') === g) }; });
    const g1 = await rectOf(page, 'gG');
    const secR = await rectOf(page, 'sG');
    /* ★300행(미카사 14판 · IAL-GROUP-DROP-OUT-FRAME-Y22-01) — 놓은 뒤 그룹 화면 자리 = 누른 점 오프셋 그대로 마우스를 따라감(FigCraft drag.rs:211 d = 커서 − 누른 점 · 상자에 묶는 자 없음) */
    const want = [g0[0] + (to[0] - p[0]), g0[1] + (to[1] - p[1])];
    console.log(`[X5 ${n} 300행 실측]`, JSON.stringify({ how, s0, sMid, g0, g1, want, dy: g1[1] - want[1], dx: g1[0] - want[0], secR, fr, to }));
    expect(sMid[0].includes('gG') && sMid[1] === 'gG', `★누르는 순간 고름 = 그룹 그대로 ${JSON.stringify(sMid)}`).toBe(true);
    expect(got, '★그룹째 섹션 자식 · 떠 있음 · 안 도형 그대로').toEqual({ parent: 'sG', overlay: 'true', kids: true });
    expect(g1[1] - g0[1] > 100, `★그룹이 아래로 옮겨짐 ${g0} → ${g1}`).toBe(true);
    expect([g1[0] - want[0], g1[1] - want[1]].map((v) => Math.abs(v) <= 1), `★300행 놓은 자리 = 커서 따라감(누른 점 오프셋 그대로) 그룹 ${g1} · 기대 ${want}`).toEqual([true, true]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* X5b (300행 · 0.9.13 지디 결정 261127 ㉠ 탄성 그대로 + 차례 흔들림 고침) — 프레임을 빠지는 «그 한 사건»에 섹션 가장자리까지 넘으면 옛 판은 커서 날 자리를 탄성 «출력»으로 보고
 * _toRawStart 로 되돌려 탄성을 건너뛰었다(같은 놓은 점이 손 1·2 걸음 = 커서 따라감 · 4 걸음 = 자석에 붙음 · 인텔 탐침 16판·21판·train 같음). 윗 섹션 있음 · 프레임 맨 위. */
for (const [n, up, st] of [[1, 60, 1], [1, 60, 2], [1, 60, 4], [2, 60, 1], [1, 30, 1]]) {
  test(`X5b (300행 차례) 줌 40 · 프레임 위로 ${up} 화면px · 손 ${st} 걸음 그룹(도형 ${n}) — 놓은 자리 = 커서 날 자리에 섹션 탄성 출력 그대로(걸음 수와 무관)`, async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 1100 });
    const errs = await bootApp(page);
    await page.evaluate(async (n) => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const s0 = await window.addSection(); s0.id = 'sUp'; const sec = await window.addSection(); sec.id = 'sG'; window.applyZoom?.(100);
      const OF = window.OverlayFloat;
      const addShape = (id) => { window.deselectAll(); window.selectSection(sec); const before = new Set(sec.querySelectorAll('.shape-block')); window.addShapeBlock('rectangle'); const b = [...sec.querySelectorAll('.shape-block')].find((x) => !before.has(x)); b.id = id; return b; };
      const bs = ['rB', 'rD'].slice(0, n).map(addShape);
      bs.forEach((x, i) => { OF.enterFloat(OF.posElOf(x)); const p = OF.posElOf(x); p.style.left = 60 + i * 140 + 'px'; p.style.top = '40px'; p.dataset.offsetX = 60 + i * 140; p.dataset.offsetY = 40; });
      window.deselectAll(); bs.forEach((x) => x.classList.add('selected')); window.groupSelectedBlocks();
      bs[0].closest('[data-group="true"]').id = 'gG';
      window.deselectAll(); window.selectSection(sec); window.addFrameBlock();
      const f = [...sec.querySelectorAll('.frame-block:not([data-text-frame])')].find((x) => !x.dataset.group && !x.closest('[data-group]')); f.id = 'fF';
      f.style.width = '600px'; f.style.height = '400px'; 
      window.deselectAll(); window.clearHistory?.();
    }, n);
    await waitZoomSettled(page, 100);
    const a0 = await mid(page, 'rB'), f0 = await mid(page, 'fF');
    await page.mouse.click(a0[0], a0[1]); await raf(page);
    await drag(page, a0, f0);
    await page.mouse.click(1590, 1090); await raf(page);
    await page.keyboard.press('Meta+z'); await raf(page); await page.keyboard.press('Meta+Shift+z'); await raf(page);   // 스냅숏 복원 길(rebindAll) — 실앱 상태
    await page.evaluate(() => window.applyZoom(40)); await waitZoomSettled(page, 40); await page.evaluate(() => document.getElementById('fF').scrollIntoView({ block: 'center' })); await raf(page);
    const pre = await page.evaluate(() => { const g = document.getElementById('gG'); return [g?.parentElement.id, g?.dataset.overlayBlock ?? null]; });
    expect(pre, '[전제] ⌘Z·⇧⌘Z 뒤 그룹 = F 자식 · 떠 있음').toEqual(['fF', 'true']);
    /* 레이어로 그룹 고름 — 접힌 줄을 펴고 진짜 마우스로 그룹 줄 머리 이름을 누름 · 처리기가 안 돌면 그 처리기 몸을 부름 */
    await page.evaluate(() => { window.buildLayerPanel(); document.querySelectorAll('#layer-panel-body .collapsed').forEach((x) => x.classList.remove('collapsed')); });
    await raf(page);
    const hb = await page.evaluate(() => {
      const g = document.getElementById('gG'), all = [...document.querySelectorAll('#layer-panel-body *')];
      const grp = all.find((i) => i._dragTarget === g && i.classList.contains('layer-row-group'));
      const el = grp?.querySelector(':scope > .layer-row-header .layer-item-name') || all.find((i) => i._dragTarget === g && i.classList.contains('layer-item'))?.querySelector('.layer-item-name');
      if (!el) return null; el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2];
    });
    let how = 'none';
    if (hb) { await page.mouse.click(hb[0], hb[1]); await raf(page); how = 'real'; }
    if (!(await page.evaluate(() => document.getElementById('gG').classList.contains('selected')))) {
      how += '+handler';
      await page.evaluate(() => { const g = document.getElementById('gG'), sec = g.closest('.section-block'); window.deselectAll(); sec.classList.add('selected'); window.syncLayerActive?.(sec); g.classList.add('selected'); window._activeFrame = g; window.showFrameProperties?.(g); window.showFrameHandles?.(g); });
      await raf(page);
    }
    const selState = () => page.evaluate(() => [[...document.querySelectorAll('#sG.selected, #sG .selected')].map((x) => x.id), window._activeFrame?.id ?? null, window._enteredFrame?.id ?? null]);
    const s0 = await selState();
    expect(s0, `[전제] 고름 = 실앱 [[sec,grp],grp,null] (레이어 ${how})`).toEqual([['sG', 'gG'], 'gG', null]);
    const g0 = await rectOf(page, 'gG'), p = await mid(page, 'rB'), fr = await rectOf(page, 'fF');
    const to = [p[0], fr[1] - up];   // 프레임 위로 up 화면px — 60 = 그룹 윗변이 섹션 윗변 밖 자석 구간(옛 판 손 걸음에 따라 갈림) · 30 = 섹션 안([지킴])
    await page.mouse.move(p[0], p[1]); await page.mouse.down();
    await page.mouse.move(p[0], p[1] + 10, { steps: 3 });
    const sMid = await selState();
    await page.mouse.move(to[0], to[1], { steps: st });
    await page.mouse.up(); await raf(page);
    const got = await page.evaluate(() => { const g = document.getElementById('gG'); return { parent: g.parentElement.id, overlay: g.dataset.overlayBlock ?? null, kids: ['rB', 'rD'].filter((id) => document.getElementById(id)).every((id) => document.getElementById(id).closest('[data-group="true"]') === g) }; });
    /* 기대 = 커서 날 자리(누른 점 오프셋 그대로 · FigCraft drag.rs:211)를 섹션 탄성(현빈 0916 · _elasticAxis 자석 10 · 저항 40 화면px)에 건 출력 — 앱의 같은 함수(OverlayFloat.elastic.clamp)로 잰다 */
    const wantEl = await page.evaluate(({ g0, p, to }) => {
      const g = document.getElementById('gG'), sec = document.getElementById('sG'), sr = sec.getBoundingClientRect(), z = sr.width / sec.offsetWidth;
      const el = window.OverlayFloat.elastic, rawL = (g0[0] + (to[0] - p[0]) - sr.left) / z, rawT = (g0[1] + (to[1] - p[1]) - sr.top) / z;
      const [ox, oy] = el.clamp(rawL, rawT, sec, g.offsetWidth, g.offsetHeight, el.zoneScreenPx / z);
      return [sr.left + ox * z, sr.top + oy * z];
    }, { g0, p, to });
    const g1 = await page.evaluate(() => { const r = document.getElementById('gG').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
    const secR = await rectOf(page, 'sG'); const upR = await rectOf(page, 'sUp');
    /* ★300행(미카사 14판 · IAL-GROUP-DROP-OUT-FRAME-Y22-01) — 놓은 뒤 그룹 화면 자리 = 누른 점 오프셋 그대로 마우스를 따라감(FigCraft drag.rs:211 d = 커서 − 누른 점 · 상자에 묶는 자 없음) */
    const want = [g0[0] + (to[0] - p[0]), g0[1] + (to[1] - p[1])];
    console.log(`[P300b n${n} up${up} st${st}]`, JSON.stringify({ how, s0, sMid, g0, g1, want, dy: g1[1] - want[1], dx: g1[0] - want[0], par: got.parent, upR, secR, fr, to }));
    expect(sMid[0].includes('gG') && sMid[1] === 'gG', `★누르는 순간 고름 = 그룹 그대로 ${JSON.stringify(sMid)}`).toBe(true);
    
        console.log(`[X5b ${n} up${up} st${st}]`, JSON.stringify({ g1, wantEl, want }));
    expect([g1[0] - wantEl[0], g1[1] - wantEl[1]].map((v) => Math.abs(v) <= 1), `★놓은 자리 = 커서 날 자리의 탄성 출력(걸음 수와 무관) 그룹 ${g1} · 기대 ${wantEl}`).toEqual([true, true]);
    if (up === 30) expect(Math.abs(g1[1] - want[1]) <= 1, `[지킴] 섹션 안 = 커서 따라감 ${g1} · ${want}`).toBe(true);
  });
}
