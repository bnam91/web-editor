/* rp-417 — 자유 프레임 안 옛 흐름 row(gap)를 들어가 고른 뒤 포인터 끌기 → ⌘Z 한 번 = 끌기 전 바이트 (#417 · f3 빨 · 바탕 train 365503f41 · 고칠 손 s0fill).
 *   까닭 짐작: 포인터 끌기가 흐름 블럭을 absolute 로 세우는데 ⌘Z 가 흐름 꼴(style)로 다 안 돌림(absolute 0,0 남음).
 *   R1 [새 것] ⌘Z = 프레임 바이트 끌기 전과 같음 · 그 gap 에 position absolute 0 · R2 ⇧⌘Z = 놓은 자리(끌기 뒤 바이트)
 *   C1 [대조 · 지금 초] 흐름 아닌(absolute) 라벨 끌기 → ⌘Z = 바이트 같음.
 *   장면 = free-frame-drop-keeps-siblings FD3 꼴(앱 함수로 짓기 · 진짜 마우스 끌기 · 진짜 ⌘Z 키). */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  await bootApp(page);
  return page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="s417" data-section="1"><div class="section-hitzone"><span class="section-label">s417</span></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:40px"></div></div></div>`);
    window.rebindAll?.(); window.applyZoom?.(60);
    const sec = document.getElementById('s417');
    const made = (sel, fn) => { const b = new Set([...document.querySelectorAll('#canvas ' + sel)].map(e => e.id)); fn(); return [...document.querySelectorAll('#canvas ' + sel)].find(e => !b.has(e.id)); };
    window.deselectAll?.(); window._activeFrame = null; window.selectSection?.(sec);
    const fr = made('.frame-block:not([data-text-frame])', () => window.addFrameBlock());
    window.deselectAll?.(); window._activeFrame = fr; const lab = made('.label-group-block', () => window.addLabelGroupBlock());
    lab.style.left = '120px'; lab.style.top = '40px';
    fr.insertAdjacentHTML('beforeend', '<div class="row" id="r417Row" style="height:60px"><div class="gap-block" id="r417Gap" data-type="gap" style="height:60px"></div></div>');
    window.rebindAll?.(); window.deselectAll?.(); window._activeFrame = null; window.clearHistory?.();
    const r = document.getElementById('r417Row');
    return { fr: fr.id, lab: lab.id, free: fr.dataset.freeLayout, flow: r.style.position !== 'absolute' && r.parentElement === fr };
  });
}
const box = (page, id) => waitStableRect(page, '#' + id).then((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }));
/* 프레임 바이트 — 고름·편집·호버·끌기 표지(class selected/editing/dragging/gd-* 등 · dragging = block-drag.js dragstart rAF 표지 · 직렬화가 벗김 section-serialize.js) · 들어감 표지)는 «화면 상태»라 뺀다 · 그 밖 1바이트도 견줌 */
const bytes = (page, F) => page.evaluate((F) => { const k = document.getElementById(F).cloneNode(true);
  [k, ...k.querySelectorAll('*')].forEach((e) => { [...(e.classList || [])].filter((c) => /^gd-/.test(c) || ['selected', 'editing', 'dragging', 'frame-entered', 'entered', 'is-active-frame', 'hover'].includes(c)).forEach((c) => e.classList.remove(c)); /* gd-has-sel·gd-hov-* = 고름·호버 화면 표지 */ if (e.getAttribute?.('class') === '') e.removeAttribute('class'); e.removeAttribute?.('draggable'); });   /* draggable = 앱 끌기 막기가 켜고 끄는 화면 상태(이력 비교도 벗김 · 7008ffa15) — 인텔 f5 C1 빨 = 라벨 draggable="false" 하나뿐 */
  return k.outerHTML; }, F);
async function enterPickDrag(page, id) {
  const g = await box(page, id);
  await page.mouse.dblclick(g.x, g.y);
  await expect.poll(() => page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id), { message: `[전제] 더블클릭으로 들어가 ${id} 를 골랐다` }).toBe(true);
  await page.mouse.move(g.x, g.y); await page.mouse.down();
  for (let i = 1; i <= 15; i++) await page.mouse.move(g.x + i * 6, g.y + i * 4);
  await page.mouse.up();
}
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

test('R1·R2 [새 것] 옛 흐름 row gap 포인터 끌기 → ⌘Z = 끌기 전 바이트(흐름 복귀) · ⇧⌘Z = 놓은 자리', async ({ page }) => {
  const ids = await scene(page);
  expect(ids.free, '[전제] 자유배치 프레임').toBeTruthy();
  expect(ids.flow, '[전제] 옛 흐름 row 가 프레임 직속·흐름').toBe(true);
  const b0 = await bytes(page, ids.fr);
  await enterPickDrag(page, 'r417Gap');
  await expect.poll(() => bytes(page, ids.fr), { message: '[전제] 끌기가 프레임 바이트를 바꿨다(옮겨짐)' }).not.toBe(b0);
  await settle(page);
  const b1 = await bytes(page, ids.fr);
  await page.keyboard.press('Meta+z'); await settle(page);
  const st = await page.evaluate(() => { const g = document.getElementById('r417Gap'), r = document.getElementById('r417Row'); return { g: g?.getAttribute('style') || '', r: r?.getAttribute('style') || '' }; });
  expect(`${st.r} | ${st.g}`, 'R1 ⌘Z 뒤 row·gap 에 absolute 남음(흐름 복귀 안 됨)').not.toMatch(/position:\s*absolute/);
  expect(await bytes(page, ids.fr), 'R1 ⌘Z 한 번 = 끌기 전 프레임 바이트').toBe(b0);
  await page.keyboard.press('Meta+Shift+z'); await settle(page);
  expect(await bytes(page, ids.fr), 'R2 ⇧⌘Z = 놓은 자리(끌기 뒤 바이트)').toBe(b1);
});

test('C1 [대조 · 지금 초] 흐름 아닌(absolute) 라벨 포인터 끌기 → ⌘Z = 끌기 전 바이트', async ({ page }) => {
  const ids = await scene(page);
  const b0 = await bytes(page, ids.fr);
  await enterPickDrag(page, ids.lab);
  await expect.poll(() => bytes(page, ids.fr), { message: '[전제] 라벨이 옮겨졌다' }).not.toBe(b0);
  await settle(page);
  await page.keyboard.press('Meta+z'); await settle(page);
  expect(await bytes(page, ids.fr), 'C1 ⌘Z 한 번 = 끌기 전 프레임 바이트').toBe(b0);
});
