/* rp-dragging-stuck — 자유 프레임 안 옛 흐름 row(gap)를 포인터로 끈 뒤 .dragging 이 남아 다시 못 고르고 다음 끌기가 헛돈다(★막음 · 대성 번호 곧 · f3 빨 · 바탕 train 9bbde8653 · 고칠 손 s0fill).
 *   근거 = intel-미카사3 실앱 hub-in/mikasa3/dragging/QA-dragging-intel-미카사3.md: 끌기 1 놓은 뒤 gap class «gap-block dragging» · pointer-events none ·
 *     클릭·더블클릭 안 골라짐(맞는 점 = row) · 끌기 2 는 dragging 만 풀고 안 옮김 · FD3 판 «dragstart 1 · drop 0»(#317 1dbe105b3 막힘 → dragend 0 짐작).
 *   D1 [새 것] 끌기 놓은 뒤 gap·row·프레임 class 에 dragging 0 · D2 그 gap 진짜 클릭 = 골라짐 · D3 곧바로 다시 끌기 = 옮겨짐(마우스만큼 ±2)
 *   E1 [새 것] 끌기 중 Esc(취소) 뒤도 dragging 0 · 진짜 클릭 = 골라짐
 *   D1·D2·E1 = expect.soft(빨 하나가 뒤 칸을 안 가림 · 고칠 손이 D2·D3 도 봄)
 *   C1 [대조] 흐름 아닌(absolute) 라벨 = 같은 걸음 다 초(지금도 초여야).
 *   장면 = free-frame-drop-keeps-siblings FD3·rp-417 꼴(앱 함수로 짓기 · 진짜 마우스). */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  await bootApp(page);
  return page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="sDS" data-section="1"><div class="section-hitzone"><span class="section-label">sDS</span></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:40px"></div></div></div>`);
    window.rebindAll?.(); window.applyZoom?.(60);
    const sec = document.getElementById('sDS');
    const made = (sel, fn) => { const b = new Set([...document.querySelectorAll('#canvas ' + sel)].map(e => e.id)); fn(); return [...document.querySelectorAll('#canvas ' + sel)].find(e => !b.has(e.id)); };
    window.deselectAll?.(); window._activeFrame = null; window.selectSection?.(sec);
    const fr = made('.frame-block:not([data-text-frame])', () => window.addFrameBlock());
    window.deselectAll?.(); window._activeFrame = fr; const lab = made('.label-group-block', () => window.addLabelGroupBlock());
    lab.style.left = '120px'; lab.style.top = '40px';
    fr.insertAdjacentHTML('beforeend', '<div class="row" id="dsRow" style="height:60px"><div class="gap-block" id="dsGap" data-type="gap" style="height:60px"></div></div>');
    window.rebindAll?.(); window.deselectAll?.(); window._activeFrame = null; window.clearHistory?.();
    return { fr: fr.id, lab: lab.id, free: fr.dataset.freeLayout, flow: document.getElementById('dsRow').parentElement === fr };
  });
}
const box = (page, id) => waitStableRect(page, '#' + id).then((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const dragCls = (page, ids) => page.evaluate((ids) => [ids.target, 'dsRow', ids.fr].map((id) => document.getElementById(id)).filter((e) => e?.classList.contains('dragging')).map((e) => e.id), ids);
const picked = (page, id) => page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id);
async function drag(page, id, dx, dy, esc = false) {
  const g = await box(page, id);
  await page.mouse.move(g.x, g.y); await page.mouse.down();
  for (let i = 1; i <= 15; i++) await page.mouse.move(g.x + dx * i / 15, g.y + dy * i / 15);
  if (esc) await page.keyboard.press('Escape');
  await page.mouse.up(); await settle(page); await settle(page);
}
async function enter(page, id) {
  const g = await box(page, id);
  await page.mouse.dblclick(g.x, g.y);
  await expect.poll(() => picked(page, id), { message: `[전제] 더블클릭으로 들어가 ${id} 를 골랐다` }).toBe(true);
}

for (const [name, kind] of [['D1·D2·D3 [새 것] 옛 흐름 row gap', 'gap'], ['C1 [대조] absolute 라벨', 'lab']]) {
  test(`${name} — 포인터 끌기 뒤 dragging 0 · 진짜 클릭 = 골라짐 · 곧바로 다시 끌기 = 옮겨짐`, async ({ page }) => {
    const s = await scene(page);
    expect(s.free && s.flow, '[전제] 자유배치 프레임 + 옛 흐름 row 직속').toBeTruthy();
    const ids = { ...s, target: kind === 'gap' ? 'dsGap' : s.lab };
    await enter(page, ids.target);
    const b0 = await box(page, ids.target);
    await drag(page, ids.target, 90, 60);
    const b1 = await box(page, ids.target);
    expect(Math.abs(b1.x - b0.x - 90) <= 2 && Math.abs(b1.y - b0.y - 60) <= 2, `[전제] 끌기 1 이 옮겼다 — ${Math.round(b1.x - b0.x)},${Math.round(b1.y - b0.y)}`).toBe(true);
    expect.soft(await dragCls(page, ids), 'D1 끌기 놓은 뒤 dragging 남음(끈 블럭·row·프레임)').toEqual([]);
    await page.mouse.click(b1.x, b1.y); await settle(page);
    expect.soft(await picked(page, ids.target), 'D2 놓은 블럭 진짜 클릭 = 골라짐').toBe(true);
    await drag(page, ids.target, -40, 30);
    const b2 = await box(page, ids.target);
    expect(Math.abs(b2.x - b1.x + 40) <= 2 && Math.abs(b2.y - b1.y - 30) <= 2, `D3 곧바로 다시 끌기 = 옮겨짐 — ${Math.round(b2.x - b1.x)},${Math.round(b2.y - b1.y)} (마우스 -40,30)`).toBe(true);
  });
}

test('E1 [새 것] 옛 흐름 row gap — 끌기 중 Esc(취소) 뒤도 dragging 0 · 진짜 클릭 = 골라짐', async ({ page }) => {
  const s = await scene(page);
  const ids = { ...s, target: 'dsGap' };
  await enter(page, ids.target);
  await drag(page, ids.target, 90, 60, true);
  expect.soft(await dragCls(page, ids), 'E1 Esc 취소 뒤 dragging 남음').toEqual([]);
  const b = await box(page, ids.target);
  await page.mouse.click(b.x, b.y); await settle(page);
  expect(await picked(page, ids.target), 'E1 Esc 뒤 진짜 클릭 = 골라짐').toBe(true);
});
