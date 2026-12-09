/* grid-outline-width-key.dom.spec.js — 0.9.14 294 GRID-OUTLINE-WIDTH-KEY-01(현빈 11505 «스프레드시트 기준»).
 * 블럭 외곽선 굵기·색 = 새 키 blockOutlineWidth · blockOutlineColor(비면 칸 테두리 따름 = 옛 그대로). 값·칸 대신 규칙은 unit grid-outline-width-key 가 잰다.
 * 여기서 재는 것: 우측 패널 「블럭 외곽선」 절의 표준 Stroke 굵기 칸(진짜 키보드) → 캔버스 계산된 border · ⌘Z 한 칸 · 저장 왕복 · Figma JSON border · 켠 변 없으면 굵기·색 칸 없음.
 *   K1 굵기 칸 4 → 계산된 border-top-width 4px · 바깥 칸 위 변 0(칸 대신) · ⌘Z = 옛 1px · 칸 위 변 되돌아옴
 *   K2 저장 왕복 · Figma JSON grid 노드 border.top = 4 · 색 키
 *   K3 [지킴] 켠 변 없음 = 굵기·색 칸 없음(죽은 칸 0) · 변 켜면 나타남 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
const { showAny } = require('./_grid-comp.js');   // ② f2 켬: 그 칸이 보이는 탭을 DOM 탐침으로 가려 보이게(Component·Grid 절로 옮긴 칸 · 기대만 바꿈)

async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="gS" data-section="1"><div class="section-hitzone"></div><div class="section-inner">
      <div class="gap-block" data-type="gap" style="height:60px"></div><div class="row" id="gR" data-layout="stack"></div><div class="gap-block" data-type="gap" style="height:300px"></div></div></div>`);
    const { block: g } = window.makeGridBlock({ cols: [{ width: 1, lines: [{ type: 'body', text: 'A' }] }, { width: 1, lines: [{ type: 'body', text: 'B' }] }], rows: [{ height: 'auto' }, { height: 'auto' }] });
    g.id = 'gG'; document.getElementById('gR').appendChild(g); window.rebindAll?.(); window.renderGridBlock(g);
    window.updateGridBlock('gG', { gap: 0, cellBorderWidth: 1, cellBorderColor: '#b3b1ae', cellBorderStyle: 'solid' }, { noHistory: true });
    window.clearHistory?.(); window.deselectAll?.();
  });
  await waitStableRect(page, '#gG');
  return errs;
}
async function selectGrid(page) {
  const [x, y] = await page.evaluate(() => { const r = document.getElementById('gG').getBoundingClientRect(); return [r.left + 8, r.top + 8]; });
  const ready = () => page.evaluate(() => document.getElementById('gG').classList.contains('selected') && !!document.getElementById('grd-outline-on'));   // ★기대 바뀜(A6 · 판정서) — 패널 섬 = 늘 서는 외곽선 하위 머리(변 고르개는 켤 때만 · g3#5)
  await expect.poll(async () => { if (await ready()) return true; await page.mouse.click(x, y); return ready(); }, { message: '전제 — 그리드 골라짐 · 패널 섬', timeout: 10000 }).toBe(true);
}
const cs = (page) => page.evaluate(() => { const g = document.getElementById('gG'), cell = g.querySelector('.grd-cell[data-r="0"][data-c="0"]');
  return { w: getComputedStyle(g).borderTopWidth, c: getComputedStyle(g).borderTopColor, cellTop: getComputedStyle(cell).borderTopWidth, key: g.dataset.blockOutlineWidth ?? null }; });
async function typeWidth(page, v) {
  await showAny(page, '#grd-outline-stroke-width');
  const box = await page.evaluate(() => { const e = document.getElementById('grd-outline-stroke-width'); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  expect(box, '굵기 칸(grd-outline-stroke-width)이 있다').not.toBeNull();
  await page.mouse.click(box[0], box[1], { clickCount: 3 });
  await page.keyboard.type(String(v)); await page.keyboard.press('Tab');
}

test('K1 굵기 칸 4 → 블럭 위 변 4px · 바깥 칸 위 변 0 · ⌘Z 한 번 = 옛 1px · 칸 위 변 되돌아옴', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => window.updateGridBlock('gG', { blockOutline: 'all' }));
  await selectGrid(page);
  expect(await cs(page), '[전제] 키 없음 = 칸 따름 1px · 칸 위 변 1px').toEqual({ w: '1px', c: 'rgb(179, 177, 174)', cellTop: '1px', key: null });
  await typeWidth(page, 4);
  await expect.poll(() => cs(page)).toEqual({ w: '4px', c: 'rgb(179, 177, 174)', cellTop: '0px', key: '4' });
  await page.mouse.click(5, 500); await page.keyboard.press('Meta+z');
  await expect.poll(() => cs(page), { message: '⌘Z 한 번 = 굵기 넣기 전' }).toEqual({ w: '1px', c: 'rgb(179, 177, 174)', cellTop: '1px', key: null });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('K2 저장 왕복 · Figma JSON grid 노드 border = 새 굵기·색', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => window.updateGridBlock('gG', { blockOutline: 'top,bottom', blockOutlineWidth: 4, blockOutlineColor: '#ff0000' }));
  const out = await page.evaluate(async () => {
    const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const g = document.getElementById('gG');
    const { state } = await import('/js/globals.js');
    const ps = { bg: '#ffffff', padX: 0 }; state.pages = [{ canvas: document.getElementById('canvas').innerHTML, pageSettings: ps }]; state.pageSettings = ps;
    const json = window.buildFigmaExportJSON(null);
    let node = null; const walk = (o) => { if (!o || typeof o !== 'object' || node) return; if (o.id === 'gG') { node = o; return; } Object.values(o).forEach(walk); }; walk(json);
    return { ds: [g.dataset.blockOutlineWidth, g.dataset.blockOutlineColor], top: getComputedStyle(g).borderTopWidth, left: getComputedStyle(g).borderLeftWidth, border: node && node.border };
  });
  expect(out.ds).toEqual(['4', '#ff0000']);
  expect([out.top, out.left]).toEqual(['4px', '0px']);
  expect(out.border?.top, 'Figma JSON border.top').toEqual({ width: 4, style: 'solid', color: 'rgb(255, 0, 0)' });
  expect(out.border?.left ?? null).toBeNull();
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('K3 [지킴] 켠 변 없음 = 굵기·색 칸 없음 · 변 켜면 나타남', async ({ page }) => {
  const errs = await setup(page);
  await selectGrid(page);
  expect(await page.evaluate(() => !!document.getElementById('grd-outline-stroke-width')), '변 없음 = 굵기 칸 없음').toBe(false);
  expect(await page.evaluate(() => !!document.getElementById('grd-outline-group')), '★기대 바뀜(A6 · 판정서) 꺼짐 = 변 고르개 없음').toBe(false);
  await showAny(page, '#grd-outline-on', { want: 'component' });
  const p = await page.evaluate(() => { const e = document.querySelector('label:has(> #grd-outline-on)'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(p[0], p[1]);   // ★기대 바뀜(A6 · 판정서) — «변 켜기» = 하위 머리 ＋(네 변) · 없음에서 변 하나 켜는 길은 없다
  await expect.poll(() => page.evaluate(() => !!document.getElementById('grd-outline-stroke-width')), { message: '＋(변 켬) 뒤 굵기 칸' }).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('K4 [M2] 그리드 밑 자식 블럭을 넣으면 끝 줄 칸 아래 선이 돌아오고 · 걷으면 다시 바깥 선이 대신', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => window.updateGridBlock('gG', { blockOutline: 'all', blockOutlineWidth: 3 }));
  const bottom = () => page.evaluate(() => getComputedStyle(document.querySelector('#gG .grd-cell[data-r="1"][data-c="0"]')).borderBottomWidth);
  expect(await bottom(), '[전제] 자식 없음 = 끝 줄 칸 아래 0(바깥 선이 대신)').toBe('0px');
  await page.evaluate(() => { const g = document.getElementById('gG'); const box = window.ensureGridKidsBox(g); const d = document.createElement('div'); d.className = 'gap-block'; d.dataset.type = 'gap'; d.style.height = '40px'; box.appendChild(d); });
  await expect.poll(bottom, { message: '자식 있음 = 끝 줄 칸 아래 선 1px' }).toBe('1px');
  await page.evaluate(() => { const box = window.gridKidsBox(document.getElementById('gG')); box.firstElementChild.remove(); window.pruneGridKidsBox(box); });
  await expect.poll(bottom, { message: '그릇 걷힘 = 다시 0' }).toBe('0px');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('K5 [M1] 패널 굵기 칸에 0 → 키 지움 = 칸 테두리 따름(블럭 1px · 칸 안 잘림) · 빈 칸은 숫자 칸 계약이 옛 값으로 되돌림(실측)', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => window.updateGridBlock('gG', { blockOutline: 'all', blockOutlineWidth: 4 }));
  await selectGrid(page);
  expect(await cs(page), '[전제] 4px · 칸 잘림').toEqual({ w: '4px', c: 'rgb(179, 177, 174)', cellTop: '0px', key: '4' });
  await showAny(page, '#grd-outline-stroke-width');
  const box = await page.evaluate(() => { const e = document.getElementById('grd-outline-stroke-width'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(box[0], box[1], { clickCount: 3 }); await page.keyboard.type('0'); await page.keyboard.press('Tab');
  await expect.poll(() => cs(page)).toEqual({ w: '1px', c: 'rgb(179, 177, 174)', cellTop: '1px', key: null });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── 적대 리뷰 2회차(38303dbd0) [양성] — H1 · M2' ── */
test('K6 [H1] 굵기 칸에 두 글자 «12» 진짜 타자 — 첫 글자 뒤에도 초점 그대로 · 12px', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => window.updateGridBlock('gG', { blockOutline: 'all' }));
  await selectGrid(page);
  await showAny(page, '#grd-outline-stroke-width');
  const box = await page.evaluate(() => { const e = document.getElementById('grd-outline-stroke-width'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.click(box[0], box[1], { clickCount: 3 });
  await page.evaluate(() => { document.getElementById('grd-outline-stroke-width').__k6 = 1; });   // 같은 노드인지 — 패널을 갈아 끼우면 새 노드(id 가 같아도 표식 없음)
  await page.keyboard.type('1');
  expect(await page.evaluate(() => ({ same: document.getElementById('grd-outline-stroke-width')?.__k6 === 1, focus: document.activeElement?.id })), '첫 글자 뒤 = 같은 굵기 칸 노드에 초점(패널 안 갈아 끼움)').toEqual({ same: true, focus: 'grd-outline-stroke-width' });
  await page.keyboard.type('2'); await page.keyboard.press('Tab');
  await expect.poll(() => cs(page)).toEqual({ w: '12px', c: 'rgb(179, 177, 174)', cellTop: '0px', key: '12' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test("K7 [M2'] 그리드 밑 자식을 그릇 걷기 없이 지우고 다시 그리면 — 끝 줄 칸 아래 0(바깥 선 한 겹) · 빈 그릇 걷힘", async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => window.updateGridBlock('gG', { blockOutline: 'all', blockOutlineWidth: 3 }));
  await page.evaluate(() => { const g = document.getElementById('gG'); const box = window.ensureGridKidsBox(g); const d = document.createElement('div'); d.className = 'gap-block'; d.dataset.type = 'gap'; d.style.height = '40px'; box.appendChild(d); });
  const bottom = () => page.evaluate(() => ({ cell: getComputedStyle(document.querySelector('#gG .grd-cell[data-r="1"][data-c="0"]')).borderBottomWidth, box: !!window.gridKidsBox(document.getElementById('gG')) }));
  await expect.poll(bottom, { message: '[전제] 자식 있음 = 칸 아래 1px' }).toEqual({ cell: '1px', box: true });
  await page.evaluate(() => { window.gridKids(document.getElementById('gG'))[0].remove(); window.renderGridBlock(document.getElementById('gG')); });   // Delete 길 = pruneGridKidsBox 안 지남
  await expect.poll(bottom, { message: '빈 그릇 = 자식 없음 → 칸 아래 0 · 그릇 걷힘' }).toEqual({ cell: '0px', box: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── 미카사 32판 A(✘2 · ◑7) [양성] ── */
test('K8 [32판 ✘2] 패널 외곽선 색 hex 칸에 E53935 진짜 타자 + Enter → 블럭 바깥 선 색 · 키', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => window.updateGridBlock('gG', { blockOutline: 'all', blockOutlineWidth: 3 }));
  await selectGrid(page);
  await showAny(page, '#grd-outline-color-hex');
  const box = await page.evaluate(() => { const e = document.getElementById('grd-outline-color-hex'); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  expect(await page.evaluate(() => document.getElementById('grd-outline-on')?.checked ?? null), '[전제 · A6] 외곽선 하위 머리 켬 — 색 칸이 그 몸 안').toBe(true);
  expect(await page.evaluate(() => !!document.getElementById('grd-outline-color-hex')?.closest('.prop-section')?.querySelector('#grd-outline-on')), '[A6] 색 칸 = 하위 머리와 같은 절').toBe(true);
  expect(box, '[전제] 외곽선 색 hex 칸').not.toBeNull();
  await page.mouse.click(box[0], box[1], { clickCount: 3 }); await page.keyboard.type('E53935'); await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => { const g = document.getElementById('gG'); return { c: getComputedStyle(g).borderTopColor, key: g.dataset.blockOutlineColor ?? null }; }))
    .toEqual({ c: 'rgb(229, 57, 53)', key: '#e53935' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('K9 [32판 ◑7] 그리드 밑 글자 자식을 골라 Delete — 빈 그릇 걷힘 · 끝 줄 칸 아래 0(한 겹) · 블럭 높이 자식 넣기 전과 같음', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => window.updateGridBlock('gG', { blockOutline: 'all', blockOutlineWidth: 3 }));
  const h0 = await page.evaluate(() => Math.round(document.getElementById('gG').getBoundingClientRect().height));
  await page.evaluate(() => { const t = window.addGridChild('gG', 'body').block; t.id = 'tK9'; window.deselectAll?.(); });
  const st = () => page.evaluate(() => { const g = document.getElementById('gG'); return { box: !!g.querySelector(':scope > .grd-children'), cell: getComputedStyle(g.querySelector('.grd-cell[data-r="1"][data-c="0"]')).borderBottomWidth, h: Math.round(g.getBoundingClientRect().height) }; });
  await expect.poll(async () => (await st()).box, '[전제] 자식 그릇').toBe(true);
  const t = await page.evaluate(() => { const r = document.getElementById('tK9').getBoundingClientRect(); return { x: r.left + r.width * 0.2, y: r.top + r.height / 2 }; });
  await page.mouse.click(t.x, t.y); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  expect(await page.evaluate(() => document.getElementById('tK9')?.classList.contains('selected')), '[전제] 자식 골라짐').toBe(true);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Delete');
  await expect.poll(st, { message: 'Delete 직후' }).toEqual({ box: false, cell: '0px', h: h0 });
  expect(errs, errs.join(' | ')).toEqual([]);
});
