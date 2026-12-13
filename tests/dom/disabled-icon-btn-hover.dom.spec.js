/* disabled-icon-btn-hover.dom.spec.js — S1b ◑ 결함(지디 판정 · 탑 261213) 빨 시험(f4 · 앱 0 · 바탕 train aaf5e5601 · 고침 네갭 · 기존 토큰 · 새 색 0)
 *   흐린(aria-disabled="true" · :disabled) 아이콘 단추(S1b 첫 ▲ · 끝 ▼ · .prop-icon-btn) = hover·active 때 배경·테두리·색이 쉼 때와 같아야
 *   ★지금 = 빨(css/editor-props.css:1336 .prop-icon-btn:hover 가 흐린 단추를 안 거름 → 빨간 글·밝은 배경) · 양성대조 = 살아 있는 ▼ 는 hover 에 바뀜 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const look = (page, sel) => page.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; const c = getComputedStyle(e);
  return { bg: c.backgroundColor, border: c.borderTopColor, color: c.color }; }, sel);

async function scene(page) {
  await page.setViewportSize({ width: 1400, height: 1000 });
  await bootApp(page);
  await page.evaluate(async () => {
    const { itemGroupHTML } = await import('/js/props/_item-group.js');   // 진짜 S1b 부품
    const g = itemGroupHTML({ prefix: 'zzh', kind: 'Item', items: [{ body: '<div>a</div>' }, { body: '<div>b</div>' }] });
    const body = document.querySelector('#panel-right .panel-body') || document.querySelector('#panel-right');
    body.insertAdjacentHTML('afterbegin', `<div class="prop-section" data-sec="content" id="zzh-sec"><div class="prop-sec-head">${g.headTools}</div><div class="prop-sec-body">${g.body}</div></div>`
      + '<div id="zzh-native"><button type="button" class="prop-icon-btn" id="zzh-nat-dis" disabled>−</button></div>');
  });
  await raf(page);
  // 흐린 ▲(첫) · 흐린 ▼(끝) · 산 ▼(첫) · 네이티브 disabled
  await page.evaluate(() => {
    const ups = [...document.querySelectorAll('#zzh-sec [data-item-act="up"]')], downs = [...document.querySelectorAll('#zzh-sec [data-item-act="down"]')];
    ups[0].id = 'zzh-up0'; downs[downs.length - 1].id = 'zzh-downN'; downs[0].id = 'zzh-down0';
  });
}

for (const [name, sel] of [['첫 ▲(aria-disabled)', '#zzh-up0'], ['끝 ▼(aria-disabled)', '#zzh-downN'], ['네이티브 :disabled', '#zzh-nat-dis']]) {
  test(`H ${name} — hover·active 때 배경·테두리·색 = 쉼 때`, async ({ page }) => {
    await scene(page);
    const off = await page.evaluate((sel) => { const e = document.querySelector(sel); return e && (e.disabled || e.getAttribute('aria-disabled') === 'true'); }, sel);
    expect(off, `[전제] ${sel} 흐림`).toBe(true);
    await page.mouse.move(5, 5); await raf(page);
    const rest = await look(page, sel);
    await page.hover(sel, { force: true }); await raf(page);
    const hov = await look(page, sel);
    const b = await page.locator(sel).boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await raf(page);
    const act = await look(page, sel); await page.mouse.up();
    expect.soft(hov, '★hover = 쉼 때와 같음').toEqual(rest);
    expect.soft(act, '★active = 쉼 때와 같음').toEqual(rest);
  });
}

test('H 양성대조 — 살아 있는 첫 ▼ 는 hover 에 바뀜(자가 hover 를 잼)', async ({ page }) => {
  await scene(page);
  expect(await page.evaluate(() => document.getElementById('zzh-down0').getAttribute('aria-disabled')), '[전제] 첫 ▼ 살아 있음').toBeNull();
  await page.mouse.move(5, 5); await raf(page);
  const rest = await look(page, '#zzh-down0');
  await page.hover('#zzh-down0'); await raf(page);
  expect(await look(page, '#zzh-down0'), '양성대조: hover 에 꼴 바뀜').not.toEqual(rest);
});
