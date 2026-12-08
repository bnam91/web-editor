/* frame-grid-p15-layer-lazy.dom.spec.js — P1.5 ⑵-b 레이어 패널 그리드 칸 = «접힌 채 시작 · 접힌 건 안 그림»(현빈 261124 14:42 A)
 * 관찰(9998f7716 · S8): 옛 그리드 레이어 항목 4 · 새 708(칸 64 · 칸 안 글자 641) · buildLayerPanel 25배 = «수».
 * 자:
 *   L1 처음 다시 그리기 — 그리드 호스트는 접힘 · 그 안(칸·칸 안 블럭)의 레이어 줄은 «안 그림»(연결된 줄 = 호스트 하나)
 *   L2 호스트 펼치면 칸 줄만(칸 안 블럭은 아직) · 칸 펼치면 그 칸의 블럭 줄
 *   L3 펼친 뒤 기존 동작 그대로 — 블럭 줄 클릭 = 캔버스에서 그 블럭 고름 · 이름 바꾸기(더블클릭 → 입력 → Enter) = layerName
 *   L4 캔버스에서 칸 안 블럭을 고르면 그 칸까지 자동 펼침(Figma 꼴) · 그 줄이 active · 다시 그려도 펼친 채
 *   L5 [음성] 그리드 밖 보통 프레임의 자식 줄은 지금처럼 그린다 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const host = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, cellPad: 12 });
    const h = document.getElementById(host);
    // «불러온 프로젝트» 꼴 — 고르지 않고 넣는다(고르면 그 칸이 펼친 것으로 적힌다 = Figma 꼴 · L4 가 잰다). _scene.js(성능 장면)와 같은 복제 길.
    window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null; window.addTextBlock('body', { content: '원본' });
    const tb0 = [...c.querySelectorAll('.text-block')].find((t) => !h.contains(t)); const tf0 = (tb0.closest('[data-text-frame]') || tb0); window.deselectAll();
    let n = 0;
    [...h.children].forEach((k, ki) => { for (let i = 0; i < 5; i++) { const tf = tf0.cloneNode(true); tf.removeAttribute('id'); tf.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id')); const tb = tf.classList.contains('text-block') ? tf : tf.querySelector('.text-block'); tb.id = 'lzT' + (n++); tb.querySelector('[contenteditable], .tb-body')?.replaceChildren(`칸${ki} 글${i}`); if (tf !== tb) tf.id = 'lzF' + n; k.appendChild(tf); } });
    tf0.remove(); window.rebindAll();
    // 보통 프레임(음성)
    window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    window.addFrameBlock?.(); const fr = [...c.querySelectorAll('.frame-block')].filter((f) => f.dataset.layout !== 'grid' && f.dataset.gridCell !== 'true' && !f.dataset.textFrame && !f.closest('[data-layout="grid"]')).pop();
    if (fr) { fr.id = 'lzPlain'; window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = fr; window.addTextBlock('body', { content: '보통 프레임 글' }); const t = fr.querySelector('.text-block'); if (t) t.id = 'lzPlainT'; }
    window.deselectAll(); window._activeFrame = null; window.buildLayerPanel();
    return { host, cells: [...h.children].map((k) => k.id) };
  });
  return { errs, ...ids };
}
const conn = (page, sel) => page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => e._layerItem && e._layerItem.isConnected).length, sel);
const chevOf = (page, id) => page.evaluate((id) => { const el = document.getElementById(id); const g = el._layerGroup || el._layerItem?.closest('.layer-row-group'); const ch = g?.querySelector(':scope > .layer-row-header .layer-chevron'); if (!ch) return false; ch.dispatchEvent(new MouseEvent('click', { bubbles: true })); return true; }, id);

test('L1·L2 처음 = 호스트만 · 펼치면 칸 · 칸 펼치면 블럭', async ({ page }) => {
  const { errs, host, cells } = await scene(page);
  expect(await conn(page, `#${host}`), '호스트 줄은 그린다').toBe(1);
  expect(await conn(page, `#${host} [data-grid-cell], #${host} .text-block`), 'L1 접힌 호스트 안 = 줄 0').toBe(0);
  expect(await page.evaluate((h) => document.getElementById(h)._layerItem.closest('.layer-row-group')?.classList.contains('collapsed'), host), 'L1 호스트 접힘').toBe(true);
  expect(await chevOf(page, host), '호스트 쉐브론').toBe(true);
  await page.evaluate(() => Promise.resolve());
  expect(await conn(page, `#${host} > [data-grid-cell]`), 'L2 펼치면 칸 4').toBe(4);
  expect(await conn(page, `#${host} .text-block`), 'L2 칸 안 블럭은 아직 0').toBe(0);
  expect(await chevOf(page, cells[0]), '칸 쉐브론').toBe(true);
  expect(await conn(page, `#${cells[0]} .text-block`), 'L2 칸 0 펼치면 그 칸 블럭 5').toBe(5);
  expect(await conn(page, `#${cells[1]} .text-block`), 'L2 칸 1 은 그대로 0').toBe(0);
  expect(errs).toEqual([]);
});

test('L3 펼친 뒤 기존 동작 — 줄 클릭 = 고름 · 이름 바꾸기', async ({ page }) => {
  const { host, cells } = await scene(page);
  await chevOf(page, host); await page.evaluate(() => Promise.resolve()); await chevOf(page, cells[0]);
  const box = await page.evaluate(() => { const it = document.getElementById('lzT2')._layerItem; if (!it || !it.isConnected) return null; it.scrollIntoView({ block: 'center' }); const r = it.getBoundingClientRect(); const n = it.querySelector('.layer-item-name').getBoundingClientRect(); return { x: r.left + 6, y: r.top + r.height / 2, nx: n.left + n.width / 2, ny: n.top + n.height / 2 }; });
  expect(box, '전제 — 칸 0 펼친 뒤 lzT2 줄이 그려져 있다').not.toBeNull();
  await page.mouse.click(box.x, box.y);
  await expect.poll(() => page.evaluate(() => document.querySelector('#canvas .text-block.selected')?.id), 'L3 줄 클릭 = 그 블럭 고름').toBe('lzT2');
  await page.mouse.dblclick(box.nx, box.ny);
  await page.keyboard.press('Meta+a'); await page.keyboard.type('새이름'); await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => document.getElementById('lzT2').dataset.layerName), 'L3 이름 바꾸기').toBe('새이름');
});

test('L4 캔버스에서 칸 안 블럭 고르면 그 칸까지 자동 펼침 · 다시 그려도 펼친 채', async ({ page }) => {
  const { host, cells } = await scene(page);
  await page.evaluate(() => window.selectBlock('lzT7'));   // 칸 1 의 글 2
  const st = await page.evaluate((a) => { const t = document.getElementById('lzT7'); return { conn: !!t._layerItem?.isConnected, active: !!t._layerItem?.classList.contains('active'), hostOpen: !document.getElementById(a.host)._layerItem.closest('.layer-row-group').classList.contains('collapsed'), cellOpen: !document.getElementById(a.c1)._layerItem.closest('.layer-row-group').classList.contains('collapsed'), c0: [...document.querySelectorAll(`#${a.c0} .text-block`)].filter((e) => e._layerItem?.isConnected).length }; }, { host, c1: cells[1], c0: cells[0] });
  expect(st, 'L4 호스트·칸 1 펼침 · 그 줄 active · 칸 0 은 안 그림').toEqual({ conn: true, active: true, hostOpen: true, cellOpen: true, c0: 0 });
  await page.evaluate(() => window.buildLayerPanel());
  expect(await conn(page, `#${cells[1]} .text-block`), 'L4 다시 그려도 칸 1 펼친 채').toBe(5);
});

test('[음성] L5 보통 프레임 자식 줄은 그대로 그린다', async ({ page }) => {
  await scene(page);
  test.skip(!(await page.evaluate(() => !!document.getElementById('lzPlainT'))), '보통 프레임 입구 없음');
  expect(await conn(page, '#lzPlainT'), 'L5 보통 프레임 안 글 줄').toBe(1);
});
