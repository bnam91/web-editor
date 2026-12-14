/* ial-asset-to-scratch-t5-09-f4.dom.spec.js — T5-09(#295) 떠 있는(IAL) 에셋을 섹션 밖 «스크래치 바닥»에 끌어 놓으면 스크래치로 옮겨져야 한다.
 * 까닭(s0pos CAUSE-T5-09-s0pos.md · 판 5a9f159d0): 떠 있는 에셋은 HTML5 드래그가 아니라 포인터 끌기 길(js/overlay-float.js bindFloatMoveDrag)로만 움직이고,
 *   그 놓기(_rehost(_dropHostAt(…)))는 프레임·섹션만 주인으로 고른다 → «스크래치 바닥» 갈래 0 → 섹션 밖에 놓으면 같은 섹션에 남고 left 만 음수(안 보임).
 * 빨 먼저(f4 · 탑 261215 · 지디 판 · 앱 0) — 바탕 train 5a9f159d0:
 *   S1 IAL 에셋 → 바닥에 놓기 = 스크래치로(섹션 자식 아님 · 항목 +1) · ★지금 꼴 «같은 섹션 · left 음수»도 단언  ← 지금 빨
 *   S2 대조: 흐름 에셋 같은 놓기 = 스크래치로  ← 초
 *   S3 IAL 을 섹션 안에 놓기 = 그대로 섹션 자식 · 스크래치 그대로  ← 초
 *   S4 바닥에 놓은 뒤 ⌘Z 한 번 = 처음 자리(부모·left·top) 그대로 · 스크래치 항목 0 더함  ← 고친 뒤 지킴
 * ★양성대조: T509_MUT=floor — s0pos 사본 꼴(놓을 때 커서 아래 «끌던 블럭 자신 빼고» 바닥이면 _moveAssetToScratch 한 갈래)을
 *   bootApp overlay(메모리)로만 낸다(앱 파일 손 0) → S1 초. (CAUSE ② 그 꼴 그대로면 ⌘Z 가 처음 자리가 아니다 → S4 는 이력 다듬기 몫.) */
const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');
const PX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

const ASSET = (id) => `<div class="asset-block has-image" id="${id}" data-img-src="${PX}" data-fit="cover" style="width:240px;height:200px;">
      <div class="asset-img-clip"><img class="asset-img" src="${PX}" draggable="false" style="object-fit:cover;"></div><div class="asset-overlay"></div></div>`;
const SEC = `
<div class="section-block" id="sM" data-section="1" data-name="M" data-bg="#ffffff" style="background-color:#ffffff;">
  <div class="section-hitzone"><span class="section-label">M</span></div>
  <div class="section-inner"><div class="gap-block" data-type="gap" id="gM1" style="height:40px;"></div>
    <div class="row" id="rowF">${ASSET('abF')}</div>
    <div class="row" id="rowI">${ASSET('abI')}</div>
    <div class="gap-block" data-type="gap" id="gM2" style="height:400px;"></div>
  </div></div>`;

const FLOOR_ANCHOR = '        if (!freeSpace) _rehost(posEl, _dropHostAt(posEl, sec, lastClientX, lastClientY));';
const FLOOR_MUT = "        { const _t = document.elementsFromPoint(lastClientX, lastClientY).find((x) => !posEl.contains(x)); if (posEl.classList.contains('asset-block') && _t?.closest('#canvas-wrap') && !_t.closest('.section-block')) { window._moveAssetToScratch(posEl, lastClientX, lastClientY); window.resumeAutoSave?.(); return; } }\n" + FLOOR_ANCHOR;
function overlay() {
  if (process.env.T509_MUT !== 'floor') return undefined;
  const s = fs.readFileSync(path.join(ROOT, 'js/overlay-float.js'), 'utf8');
  if (s.split(FLOOR_ANCHOR).length !== 2) throw new Error('T509_MUT: 원문 한 번 아님');
  return new Map([['/js/overlay-float.js', Buffer.from(s.replace(FLOOR_ANCHOR, () => FLOOR_MUT))]]);
}

async function setup(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page, { overlay: overlay() });
  await page.evaluate((html) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove()); c.insertAdjacentHTML('beforeend', html);
    window.rebindAll?.(); window.deselectAll?.();
    const ab = document.getElementById('abI');
    window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(ab));
    window.deselectAll?.();
  }, SEC);
  await page.waitForTimeout(300);
  const pre = await state(page, 'abI');
  const cover = await page.evaluate(() => { const r = document.getElementById('abF').getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('.asset-block')?.id; });
  expect(cover, '전제 — 흐름 에셋 abF 가운데를 떠 있는 abI 가 안 덮음').toBe('abF');
  expect(pre, '전제 — abI 는 섹션 직속 떠 있는 에셋').toMatchObject({ inCanvas: true, parentId: 'sM', pos: 'absolute', overlayBlock: 'true' });
  return errs;
}
const state = (page, id) => page.evaluate((id) => {
  const b = document.getElementById(id);
  return { inCanvas: !!b?.closest('#canvas'), parentId: b?.parentElement?.id || null, inSection: !!b?.closest('#sM'), pos: b?.style.position || null, overlayBlock: b?.dataset.overlayBlock || null,
    left: b ? parseFloat(b.style.left) : null, top: b ? parseFloat(b.style.top) : null, scratch: document.querySelectorAll('.scratch-item').length };
}, id);
const center = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id);
/* 섹션 밖 바닥 한 점(캔버스 왼쪽 회색) — 놓기 «전»에 그 점이 바닥임을 잰다 */
async function floorPt(page) {
  const p = await page.evaluate(() => { const w = document.getElementById('canvas-wrap').getBoundingClientRect(); const s = document.getElementById('sM').getBoundingClientRect(); const x = Math.round((w.left + s.left) / 2), y = Math.round(s.top + 200); const e = document.elementFromPoint(x, y); return { x, y, floor: !!e?.closest('#canvas-wrap') && !e.closest('.section-block') }; });
  expect(p.floor, '전제 — 놓을 점이 섹션 밖 바닥').toBe(true);
  return [p.x, p.y];
}
async function drag(page, from, to, { click = false } = {}) {
  if (click) { await page.mouse.click(from[0], from[1]); await page.waitForTimeout(150); }
  await page.mouse.move(from[0], from[1]); await page.mouse.down();
  for (let i = 1; i <= 20; i++) await page.mouse.move(from[0] + (to[0] - from[0]) * i / 20, from[1] + (to[1] - from[1]) * i / 20);
  await page.mouse.up(); await page.waitForTimeout(300);
}

test('S1 ★IAL 에셋을 섹션 밖 바닥에 끌어 놓으면 스크래치로 옮겨진다(섹션 자식 아님 · 항목 +1) — 지금 꼴 «같은 섹션 · left 음수» 아님', async ({ page }) => {
  const errs = await setup(page);
  const s0 = await state(page, 'abI');
  await drag(page, await center(page, 'abI'), await floorPt(page), { click: true });
  const s1 = await state(page, 'abI');
  expect({ inSection: s1.inSection, stuckOffLeft: s1.inSection && s1.left < 0, left: s1.inSection ? s1.left : null }, '지금 꼴 — 같은 섹션에 남고 left 음수(안 보임)')
    .toEqual({ inSection: false, stuckOffLeft: false, left: null });
  expect(s1.inCanvas, '캔버스에서 빠짐').toBe(false);
  expect(s1.scratch, '스크래치 항목 +1').toBe(s0.scratch + 1);
  expect(errs).toEqual([]);
});

test('S2 대조 — 흐름 에셋을 같은 바닥에 놓으면 스크래치로 옮겨진다', async ({ page }) => {
  const errs = await setup(page);
  const s0 = await state(page, 'abF');
  await drag(page, await center(page, 'abF'), await floorPt(page));
  const s1 = await state(page, 'abF');
  expect({ inCanvas: s1.inCanvas, scratch: s1.scratch }).toEqual({ inCanvas: false, scratch: s0.scratch + 1 });
  expect(errs).toEqual([]);
});

test('S3 지킴 — IAL 에셋을 섹션 안에 놓으면 그대로 섹션 자식(떠 있는 채) · 스크래치 그대로', async ({ page }) => {
  const errs = await setup(page);
  const s0 = await state(page, 'abI');
  const to = await page.evaluate(() => { const r = document.getElementById('gM2').getBoundingClientRect(); return [r.left + r.width / 2, r.top + 150]; });
  await drag(page, await center(page, 'abI'), to, { click: true });
  const s1 = await state(page, 'abI');
  expect({ parentId: s1.parentId, pos: s1.pos, scratch: s1.scratch, moved: s1.left !== s0.left || s1.top !== s0.top })
    .toEqual({ parentId: 'sM', pos: 'absolute', scratch: s0.scratch, moved: true });
  expect(s1.left, '섹션 안(안 보이는 음수 아님)').toBeGreaterThanOrEqual(0);
  expect(errs).toEqual([]);
});

test('S4 지킴 — 바닥에 놓은 뒤 ⌘Z 한 번 = 처음 자리(부모·left·top) 그대로 · 스크래치 항목 처음 수', async ({ page }) => {
  const errs = await setup(page);
  const s0 = await state(page, 'abI');
  await drag(page, await center(page, 'abI'), await floorPt(page), { click: true });
  await page.evaluate(() => { window.deselectAll?.(); document.activeElement?.blur?.(); });
  await page.keyboard.press('Meta+z'); await page.waitForTimeout(400);
  const s2 = await state(page, 'abI');
  expect({ parentId: s2.parentId, pos: s2.pos, left: s2.left, top: s2.top, scratch: s2.scratch })
    .toEqual({ parentId: 'sM', pos: 'absolute', left: s0.left, top: s0.top, scratch: s0.scratch });
  expect(errs).toEqual([]);
});
