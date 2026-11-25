/* overlay-empty-row-225 — OVERLAY-EMPTY-ROW-LEFT-IN-FLOW-01(0.9.13 225행 · 지디 261125)
 * 결함: 행에 혼자 든 블럭을 띄우면(enterFloat) 흐름에 빈 .row(높이 0)가 남고 저장본(serializeProject)에도 들어갔다 → ⌘] 첫 번이 그 빈 행을 지나감.
 * 고침: overlay-float.js foldEmptyReturnRow — 행 껍데기를 dataset.overlayReturnRow 에 담고 행을 걷는다 · exitFloat 이 같은 섹션 복귀 때 껍데기로 되살린다.
 *       열기(save-load migrateColsFromDOM)도 «떠 있는 블럭이 돌아갈 자리인 빈 행»만 같은 꼴로 접는다(아무도 안 가리키는 빈 행 = 손 0).
 * 머리표: [새 것] f93500071 에서 빨강 · [지킴] f93500071 에서도 초록. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const SVG = '<svg viewBox="0 0 24 24"><rect width="24" height="24" fill="currentColor"/></svg>';

async function setup(page, { withSibling = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(([svg, withSibling]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="sA" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="sA-in"><div class="gap-block" id="gTop" data-type="gap" style="height:40px"></div><div class="gap-block" id="gBot" data-type="gap" style="height:300px"></div></div></div>');
    const { row, block } = window.makeIconifyBlock('mdi:star', svg, 64);
    if (withSibling) { const { block: t } = window.makeIconifyBlock('mdi:circle', svg, 48); t.id = 'tbSib'; row.appendChild(t); }
    document.getElementById('sA-in').insertBefore(row, document.getElementById('gBot'));
    window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100); window.clearHistory?.();
    return { block: block.id, row: row.id, shell: row.cloneNode(false).outerHTML };
  }, [SVG, withSibling]);
  await waitZoomSettled(page, 100);
  return { errs, ...ids };
}
/* 화면·저장본 두 곳의 빈 행 수 — 저장본은 JSON 안 HTML 문자열을 DOM 으로 다시 읽어 센다(속성 안 껍데기 글자는 행이 아니다) */
const emptyRows = (page) => page.evaluate(() => {
  const isEmpty = (r) => ![...r.children].some(k => !k.classList.contains('drop-indicator'));
  const live = [...document.querySelectorAll('#sA .row')].filter(isEmpty).length;
  const strs = []; const walk = (v) => { if (typeof v === 'string') { if (v.includes('section-block')) strs.push(v); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  walk(JSON.parse(window.serializeProject()));
  const t = document.createElement('template'); t.innerHTML = strs.join('');
  const saved = [...t.content.querySelectorAll('.row')].filter(isEmpty).length;
  return { live, saved };
});
const toggle = (page, id) => page.evaluate((id) => {   // wireFloatToggle 과 같은 순서(시작 표본 → 켬/끔 → 끝 표본)
  const OF = window.OverlayFloat, pe = OF.posElOf(document.getElementById(id));
  window.pushHistoryStartSample ? window.pushHistoryStartSample('IAL') : window.pushHistory?.('IAL');
  if (OF.isFloat(pe)) OF.exitFloat(pe); else OF.enterFloat(pe);
  window.pushHistory?.('IAL');
}, id);
/* 블럭이 원래 자리(gTop 뒤 · gBot 앞)의 행 안에 있고 그 행 껍데기가 처음과 같은가 */
const placed = (page, id) => page.evaluate((id) => {
  const b = document.getElementById(id), r = b?.parentElement;
  return { inRow: !!r?.classList.contains('row'), shell: r?.cloneNode(false).outerHTML, prev: r?.previousElementSibling?.id, next: r?.nextElementSibling?.id, float: b?.dataset.overlayBlock ?? null, leftover: b?.dataset.overlayReturnRow ?? null };
}, id);

test('R1 [새 것] 행에 혼자 든 블럭을 띄우면 흐름·저장본에 빈 행 0 · 끄면 행째 제자리(껍데기 같음)', async ({ page }) => {
  const { errs, block, shell } = await setup(page);
  await toggle(page, block);
  expect(await page.evaluate((id) => document.getElementById(id).dataset.overlayBlock, block), '[전제] 떴다').toBe('true');
  expect(await emptyRows(page), '★빈 행(화면·저장본)').toEqual({ live: 0, saved: 0 });
  await toggle(page, block);
  expect(await placed(page, block)).toEqual({ inRow: true, shell, prev: 'gTop', next: 'gBot', float: null, leftover: null });
  expect(errs).toEqual([]);
});

test('R2 [새 것] 띄운 채 저장 → 다시 열기 → 끄면 행째 제자리', async ({ page }) => {
  const { errs, block, shell } = await setup(page);
  await toggle(page, block);
  await page.evaluate(() => { const s = window.serializeProject(); window.applyProjectData(JSON.parse(s)); });
  await expect.poll(() => page.evaluate((id) => !!document.getElementById(id), block), { message: '[전제] 다시 연 판에 블럭' }).toBe(true);
  expect(await emptyRows(page), '★다시 연 뒤 빈 행').toEqual({ live: 0, saved: 0 });
  await toggle(page, block);
  expect(await placed(page, block)).toEqual({ inRow: true, shell, prev: 'gTop', next: 'gBot', float: null, leftover: null });
  expect(errs).toEqual([]);
});

test('R3 [새 것] ⌘Z/⇧⌘Z — 되돌리면 행째 제자리 · 다시 하면 빈 행 0', async ({ page }) => {
  const { errs, block, shell } = await setup(page);
  await toggle(page, block);
  await page.evaluate(() => window.undo());
  await expect.poll(() => placed(page, block)).toEqual({ inRow: true, shell, prev: 'gTop', next: 'gBot', float: null, leftover: null });
  expect(await page.evaluate(() => document.querySelectorAll('#sA .row').length), '★⌘Z 뒤 행 하나(두 겹 0)').toBe(1);
  expect(await emptyRows(page), '★⌘Z 뒤 빈 행').toEqual({ live: 0, saved: 0 });
  await page.evaluate(() => window.redo());
  await expect.poll(() => page.evaluate((id) => document.getElementById(id)?.dataset.overlayBlock, block), { message: '[전제] 다시 떴다' }).toBe('true');
  expect(await emptyRows(page), '★다시 한 뒤 빈 행').toEqual({ live: 0, saved: 0 });
  await toggle(page, block);
  expect(await placed(page, block)).toEqual({ inRow: true, shell, prev: 'gTop', next: 'gBot', float: null, leftover: null });
  expect(errs).toEqual([]);
});

test('R4 [새 것] 옛 문서(떠 있는 블럭이 빈 행을 가리킴) — 열면 접힘 · 끄면 행째 제자리 · [지킴] 아무도 안 가리키는 빈 행은 손 0', async ({ page }) => {
  const { errs, block, row, shell } = await setup(page);
  /* 옛 판 enterFloat 이 남기던 꼴을 손으로 짓는다: 블럭은 섹션 직속 · 행은 빈 채 흐름에 · overlayReturnParent = 그 행 */
  await page.evaluate(([id, rowId]) => {
    const b = document.getElementById(id), r = document.getElementById(rowId), sec = document.getElementById('sA');
    sec.appendChild(b); b.style.position = 'absolute'; b.style.left = '40px'; b.style.top = '60px'; b.dataset.offsetX = '40'; b.dataset.offsetY = '60';
    b.dataset.overlayBlock = 'true'; b.dataset.overlayReturnParent = rowId; b.dataset.overlayReturnAfter = '';
    const stray = document.createElement('div'); stray.className = 'row'; stray.id = 'strayRow'; document.getElementById('gBot').after(stray);
    const s = window.serializeProject(); window.applyProjectData(JSON.parse(s));
  }, [block, row]);
  await expect.poll(() => page.evaluate((id) => !!document.getElementById(id), block), { message: '[전제] 다시 연 판에 블럭' }).toBe(true);
  expect(await page.evaluate((r) => !!document.getElementById(r), row), '★가리킨 빈 행은 접혔다').toBe(false);
  expect(await page.evaluate(() => !!document.getElementById('strayRow')), '[지킴] 아무도 안 가리키는 빈 행은 그대로').toBe(true);
  await toggle(page, block);
  expect(await placed(page, block)).toEqual({ inRow: true, shell, prev: 'gTop', next: 'gBot', float: null, leftover: null });
  expect(errs).toEqual([]);
});

test('G1 [지킴] 다른 블럭이 같이 든 행은 안 걷는다 · 끄면 그 행 맨 앞으로', async ({ page }) => {
  const { errs, block, row } = await setup(page, { withSibling: true });
  await toggle(page, block);
  expect(await page.evaluate((r) => document.getElementById(r)?.children.length, row), '행 + 남은 형제 하나').toBe(1);
  await toggle(page, block);
  expect(await page.evaluate(([b, r]) => { const x = document.getElementById(b); return [x.parentElement?.id, x.nextElementSibling?.id, x.dataset.overlayReturnRow ?? null]; }, [block, row])).toEqual([row, 'tbSib', null]);
  expect(errs).toEqual([]);
});

test('R5 [지킴] 블럭 넣기 → ⌘Z(걷음) 뒤 빈 행 0', async ({ page }) => {
  const { errs } = await setup(page);
  await page.evaluate(([svg]) => { window.pushHistory?.('add'); const { row } = window.makeIconifyBlock('mdi:circle', svg, 48); row.id = 'addedRow'; document.getElementById('gBot').before(row); window.pushHistory?.('add'); }, [SVG]);
  await page.evaluate(() => window.undo());
  await expect.poll(() => page.evaluate(() => !!document.getElementById('addedRow')), { message: '[전제] 넣은 것이 걷혔다' }).toBe(false);
  expect(await emptyRows(page)).toEqual({ live: 0, saved: 0 });
  expect(errs).toEqual([]);
});

test('R6 [새 것] 띄운 뒤 갭에서 ⇧↓ — 빈 행에 멈추지 않고 다음 단위(gBot)로', async ({ page }) => {
  const { errs, block } = await setup(page);
  await toggle(page, block);
  const selId = () => page.evaluate(() => { const s = [...document.querySelectorAll('#canvas .selected')].filter((x) => !x.classList.contains('section-block')); return s.length ? s[s.length - 1].id : null; });
  await page.evaluate(() => { window.selectBlock('gTop'); document.activeElement?.blur?.(); });
  await expect.poll(selId, { message: '[전제] gTop 고름' }).toBe('gTop');
  await page.keyboard.press('Shift+ArrowDown');
  await expect.poll(selId, { message: '★⇧↓ = gBot', timeout: 2000 }).toBe('gBot');
  expect(errs).toEqual([]);
});
