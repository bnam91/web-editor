/* layer-section-shift-toggle.dom.spec.js — 레이어 섹션 줄 수식키
 *   ★기대 바뀜(295 · 현빈 11505 «Figma·스프레드시트 기준» · 지디 261130): 레이어 = Figma 레이어 꼴 — ⇧ = 기준(마지막 홑클릭)부터 범위 · ⌘ = 하나씩 넣고 빼기.
 *     옛(0.9.10 MARK-MULTISELECT-PICKS-UNSELECTED-MIDDLE-01 · 7042) ⇧ = 토글은 레이어에서 걷힘 · 캔버스 ⇧ 는 그대로(shift-click-toggle-7042 · canvas-shift-toggle).
 *   L1 ⌘: s1 클릭 → s3 ⌘ ⇒ s1·s3 · 다시 ⌘ ⇒ s1 · s2 ⌘ ⇒ s1·s2 (⌘ 는 옛 그대로 토글)
 *   L2 ⇧: s1 클릭 → s3 ⇧ ⇒ s1·s2·s3 · s2 ⇧ ⇒ s1·s2(줄이기) · L4 머리 빈 자리 ⇧ 도 같다 · L5 ⌘ 뒤 ⇧ = s4 ⌘ 로 넣은 것 둠
 * 진짜 마우스(레이어 줄 실클릭). 블럭 줄 쪽은 layer-shift-range. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const SEC = (id) => `<div class="section-block" id="${id}" data-section="1" data-name="${id}" style="background:#fff;"><div class="section-hitzone"></div>
  <div class="section-inner"><div class="gap-block" data-type="gap" style="height:120px"></div></div></div>`;
async function boot(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  await bootApp(page);
  await page.evaluate((h) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', h); window.rebindAll?.(); window.deselectAll?.(); window.buildLayerPanel?.(); }, ['s1', 's2', 's3', 's4'].map(SEC).join(''));
  await page.waitForFunction(() => document.querySelectorAll('#layer-panel-body .layer-section-header').length === 4);
}
const head = (page, i) => page.locator('#layer-panel-body .layer-section-header').nth(i);
const picked = (page) => page.evaluate(() => [...document.querySelectorAll('#canvas .section-block.selected')].map((s) => s.id).sort());
async function clickHead(page, i, mod) {
  // 사람처럼 «이름 글자»를 누른다(이름 click 은 머리와 별 갈래 — 둘 다 같은 토글이어야 한다)
  const box = await waitStableRect(page, '#layer-panel-body .layer-section-header .layer-section-name', { index: i }).then((r) => ({ x: r.left, y: r.top, width: r.width, height: r.height }));   // #39 누름 = 멈춘 뒤(머리마다 이름 하나)
  const x = box.x + Math.min(10, box.width / 2), y = box.y + box.height / 2;
  if (mod) await page.keyboard.down(mod);
  await page.mouse.click(x, y);
  if (mod) await page.keyboard.up(mod);
}

test('L1 섹션 줄 ⌘클릭 = 토글(사이 섹션 안 골라짐 · 다시 누르면 빠짐)', async ({ page }) => {
  await boot(page);
  await clickHead(page, 0);
  await expect.poll(() => picked(page)).toEqual(['s1']);
  await clickHead(page, 2, 'Meta');
  await expect.poll(() => picked(page), 's1·s3 만 — 사이 s2 는 안 골라진다').toEqual(['s1', 's3']);
  await clickHead(page, 2, 'Meta');
  await expect.poll(() => picked(page), '고른 s3 를 다시 누르면 빠진다').toEqual(['s1']);
  await clickHead(page, 1, 'Meta');
  await expect.poll(() => picked(page)).toEqual(['s1', 's2']);
});

test('L2 섹션 줄 ⇧클릭 = 기준부터 범위 · 다시 ⇧ = 줄이기', async ({ page }) => {
  await boot(page);
  await clickHead(page, 0);
  await expect.poll(() => picked(page)).toEqual(['s1']);
  await clickHead(page, 2, 'Shift');
  await expect.poll(() => picked(page), '★s1~s3 범위').toEqual(['s1', 's2', 's3']);
  await clickHead(page, 1, 'Shift');
  await expect.poll(() => picked(page), '★기준 s1 부터 다시 = 줄이기').toEqual(['s1', 's2']);
});

test('L5 ⌘ 뒤 ⇧ — s1 클릭 · s4 ⌘ · s2 ⇧ = s1·s2·s4', async ({ page }) => {
  await boot(page);
  await clickHead(page, 0); await clickHead(page, 3, 'Meta');
  await expect.poll(() => picked(page)).toEqual(['s1', 's4']);
  await clickHead(page, 1, 'Shift');
  await expect.poll(() => picked(page), '★범위 + ⌘ 로 넣은 것 둠').toEqual(['s1', 's2', 's4']);
});

test('L4 머리 빈 자리(이름 밖) ⇧클릭도 범위', async ({ page }) => {
  await boot(page);
  await clickHead(page, 0);
  const box = await waitStableRect(page, '#layer-panel-body .layer-section-header', { index: 2 }).then((r) => ({ x: r.left, y: r.top, width: r.width, height: r.height }));   // #39 누름 = 멈춘 뒤
  const nm = await waitStableRect(page, '#layer-panel-body .layer-section-header .layer-section-name', { index: 2 }).then((r) => ({ x: r.left, y: r.top, width: r.width, height: r.height }));
  const x = Math.max(box.x + 2, nm.x - 4), y = box.y + box.height / 2;   // 이름 «앞»(chevron 과 이름 사이 또는 들여쓰기)
  await page.keyboard.down('Shift'); await page.mouse.click(x, y); await page.keyboard.up('Shift');
  await expect.poll(() => picked(page)).toEqual(['s1', 's2', 's3']);
});
