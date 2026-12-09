/* layer-refresh-p15b.dom.spec.js — P1.5 ㉯ 드롭 때 레이어는 «옛 부모·새 부모 프레임 줄만» 갈아 끼운다(js/panels/layer-panel.js refreshLayerFrames).
 * 까닭(인텔 7b2196e0e · S8): 드롭 작업 안 레이어 통째 다시 짓기 = 패스 요소 ≈935.
 * 칸(S3 장면 · 성능 자와 같은 끌기 dragProbe — 칸0 글자 → 칸1):
 *   LR1 통째 다시 짓기 0(섹션 줄 요소가 그대로) · 줄 모양 = 지금 통째로 다시 지은 것과 같음(순서·깊이·이름·종류·접힘) · 옮긴 블럭 줄이 칸1 밑에 살아 있음
 *   LR2 펼친 칸1 은 드롭 뒤에도 펼친 채(접힘 기억)
 * CTL = 통째 다시 짓기로 되돌린 판 → LR1 «다시 짓기 0» 빨강. */
const { test, expect } = require('@playwright/test');
const { SCENES, boot, build, dragProbe } = require('../measure/frame-grid-perf/_scene.js');
test.describe.configure({ timeout: 90000 });

const shape = (page) => page.evaluate(() => [...document.querySelectorAll('#layer-panel-body .layer-item, #layer-panel-body .layer-row-header')].map((r) => {
  const g = r.matches('.layer-row-header') ? r.parentElement : null;
  let hidden = false; for (let p = r.parentElement; p && p.id !== 'layer-panel-body'; p = p.parentElement) if (p.classList.contains('collapsed') && p !== g) { hidden = true; break; }
  return [r.querySelector('.layer-indents')?.style.getPropertyValue('--depth'), r.querySelector('.layer-item-name')?.textContent, r.querySelector('.layer-item-type')?.textContent, g ? g.classList.contains('collapsed') : null, hidden].join('|');
}));

async function scene(page) {
  const errs = await boot(page);
  await build(page, SCENES.find((x) => x.key === 'S3'), 'new');
  await page.evaluate(() => window.buildLayerPanel());
  return errs;
}

test('LR1·LR2 드롭 = 바뀐 프레임 줄만 · 통째와 같은 모양 · 펼침 기억', async ({ page }) => {
  const errs = await scene(page);
  const ids = await page.evaluate(() => { const h = document.querySelector('#canvas [data-layout="grid"]'); return { host: h.id, c1: h.children[1].id }; });
  // 칸1 을 사람처럼 펼친다(호스트 먼저)
  await page.evaluate(({ host, c1 }) => {
    const open = (el) => { const ch = el?._layerGroup?.querySelector(':scope > .layer-row-header .layer-chevron'); if (ch && el._layerGroup.classList.contains('collapsed')) ch.dispatchEvent(new MouseEvent('click', { bubbles: true })); };
    open(document.getElementById(host)); open(document.getElementById(c1));
  }, ids);
  await page.evaluate(() => new Promise((r) => setTimeout(r, 0)));
  await page.evaluate(() => { document.querySelector('#layer-panel-body .layer-section').__lrSentinel = 1; });
  await page.evaluate(() => { document.querySelector('#canvas [data-layout="grid"]').children[0].querySelector('.text-block').dataset.lrSrc = '1'; });   // dragProbe 와 같은 글(id 가 있으면 pfSrc 를 안 붙인다)
  const d = await dragProbe(page, 'new');
  expect(d.moved, '[전제] 칸0 → 칸1 로 옮겨졌다').toBe(true);
  const after = await page.evaluate((ids) => {
    const sec = document.querySelector('#layer-panel-body .layer-section');
    const src = document.querySelector('[data-lr-src="1"]');
    const c1 = document.getElementById(ids.c1);
    const row = src?._layerItem;
    return { kept: !!sec?.__lrSentinel, rowLive: !!row?.isConnected, underC1: !!(row && c1?._layerGroup?.contains(row)), c1Open: c1?._layerGroup ? !c1._layerGroup.classList.contains('collapsed') : null, inC1: src?.closest('[data-grid-cell]')?.id === ids.c1 };
  }, ids);
  const s1 = await shape(page);
  await page.evaluate(() => window.buildLayerPanel());
  const s2 = await shape(page);
  expect(after.inC1, '[전제] 글자가 칸1 안').toBe(true);
  expect(after.kept, 'LR1 레이어 통째 다시 짓기 0(섹션 줄 그대로)').toBe(true);
  expect(after.rowLive && after.underC1, 'LR1 옮긴 블럭 줄 = 칸1 밑에 살아 있음').toBe(true);
  expect(s1, 'LR1 줄 모양 = 통째로 다시 지은 것과 같음').toEqual(s2);
  expect(after.c1Open, 'LR2 펼친 칸1 은 펼친 채').toBe(true);
  expect(errs).toEqual([]);
});
