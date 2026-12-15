/* ial-asset-to-scratch-t5-09-f4.dom.spec.js — T5-09(#295) 떠 있는(IAL) 에셋을 섹션 밖 «스크래치 바닥»에 끌어 놓으면 스크래치로 옮겨져야 한다.
 * 까닭(s0pos CAUSE-T5-09-s0pos.md · 판 5a9f159d0): 떠 있는 에셋은 HTML5 드래그가 아니라 포인터 끌기 길(js/overlay-float.js bindFloatMoveDrag)로만 움직이고,
 *   그 놓기(_rehost(_dropHostAt(…)))는 프레임·섹션만 주인으로 고른다 → «스크래치 바닥» 갈래 0 → 섹션 밖에 놓으면 같은 섹션에 남고 left 만 음수(안 보임).
 * 빨 먼저(f4 · 탑 261215 · 지디 판 · 앱 0) — 바탕 train 5a9f159d0:
 *   S1 IAL 에셋 → 바닥에 놓기 = 스크래치로(섹션 자식 아님 · 항목 +1) · ★지금 꼴 «같은 섹션 · left 음수»도 단언  ← 지금 빨
 *   S2 대조: 같은 끌기를 섹션 안에 놓기 = 그대로 섹션 자식 · 스크래치 그대로  ← 초
 *   S3 바닥에 놓은 뒤 ⌘Z 한 번 = 처음 자리(부모 · left 300 · top 60) 그대로 · 스크래치 항목 처음 수(이력 한 칸)  ← 고친 뒤 지킴
 *   S4 ⌥ 끌기 → 바닥 = 사본만 스크래치로 · 원본은 처음 자리·같은 섹션 그대로 · ⌘Z 한 번 = 사본 없어지고 스크래치 항목 처음 수(탑 261215 덧)
 *   ★⌥끌기 접기 경합(s0pos 원인 · 지디 판 · 탑 261215): alt-click-layer-select.js 의 ⌥ 복제 이력 접기가 mouseup 뒤 setTimeout 0 → 그 전에 ⌘Z 면
 *     접기 전 스택 한 칸만 되돌려 사본이 남는다. 그래서 ⌘Z 는 «놓은 즉시(기다림 0)»로 친다:
 *   S4  ⌥ 끌기 → 바닥 → 즉시 ⌘Z = 사본 없어지고 스크래치 처음 수 · 원본 처음 자리(옛 S4 는 놓은 꼴을 기다린 뒤 ⌘Z — 1/10 만 걸림)
 *   S4a ⌥ 끌기 → 바닥 = 사본만 스크래치로 · 원본 그대로(옛 S4 의 놓은 뒤 단언을 그대로 옮김)
 *   S5  대조: ⌥ 끌기 → 섹션 안(스크래치 밖) → 즉시 ⌘Z = 사본 없어지고 캔버스 에셋 처음 수 · 원본 그대로(같은 경합이 스크래치 없이도 잡히나)
 *   S6  ⌥ 끌기 → 바닥 → 즉시 ⌘Z → 즉시 ⇧⌘Z = 사본 하나 돌아옴(스크래치 +1 · 캔버스 에셋 처음 수 · 원본 그대로)
 *   S7  ⌥ 끌기 → 놓자마자(0ms) 둘째 ⌥ 끌기 → 놓자마자 ⌘Z 두 번 = 한 번에 하나씩(첫 ⌘Z 뒤 사본 하나 남음 · 둘째 뒤 처음 하나) — 두 끌기가 한 칸으로 접히면 빨(탑·지디 261215)
 *   (흐름 에셋 대조는 뺌 — 탑 261215 «셋만» · 토큰 절감 · 그 길은 asset-to-scratch-move M1 이 잰다)
 * ★양성대조: T509_MUT=floor — s0pos 사본 꼴(놓을 때 커서 아래 «끌던 블럭 자신 빼고» 바닥이면 _moveAssetToScratch 한 갈래)을
 *   bootApp overlay(메모리)로만 낸다(앱 파일 손 0) → S1 초. (CAUSE ② 그 꼴 그대로면 ⌘Z 가 처음 자리가 아니다 → S3 은 이력 다듬기 몫.) */
const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const { bootApp, ROOT, waitZoomSettled } = require('./_root-harness.js');
const PX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

const ASSET = (id) => `<div class="asset-block has-image" id="${id}" data-img-src="${PX}" data-fit="cover" style="width:240px;height:200px;">
      <div class="asset-img-clip"><img class="asset-img" src="${PX}" draggable="false" style="object-fit:cover;"></div><div class="asset-overlay"></div></div>`;
const SEC = `
<div class="section-block" id="sM" data-section="1" data-name="M" data-bg="#ffffff" style="background-color:#ffffff;">
  <div class="section-hitzone"><span class="section-label">M</span></div>
  <div class="section-inner"><div class="gap-block" data-type="gap" id="gM1" style="height:40px;"></div>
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
    ab.style.left = '300px'; ab.style.top = '60px'; ab.dataset.offsetX = '300'; ab.dataset.offsetY = '60';   // s0pos 재현 자리(처음 left 300)
    window.deselectAll?.();
    window.pushHistory('Ignore Auto Layout 켬');   // 실앱 IAL 켜기처럼 이력 한 칸(없으면 ⌘Z 가 «켜기 전 흐름»까지 감 — S4 첫 판 rowI)
  }, SEC);
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom));   // 흔들림 고침(지디 261215) — 줌 보간 중에 잰 바닥 점은 놓을 땐 섹션/패널 위였다(s0pos 재기)
  await expect.poll(() => state(page, 'abI'), { message: '전제 — abI 는 섹션 직속 떠 있는 에셋' }).toMatchObject({ inCanvas: true, parentId: 'sM', pos: 'absolute', overlayBlock: 'true', left: 300, top: 60 });
  return errs;
}
const state = (page, id) => page.evaluate((id) => {
  const b = document.getElementById(id);
  return { inCanvas: !!b?.closest('#canvas'), parentId: b?.parentElement?.id || null, inSection: !!b?.closest('#sM'), pos: b?.style.position || null, overlayBlock: b?.dataset.overlayBlock || null,
    left: b ? parseFloat(b.style.left) : null, top: b ? parseFloat(b.style.top) : null, scratch: document.querySelectorAll('.scratch-item').length };
}, id);
const center = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id);
/* 섹션 밖 바닥 한 점 — «끌던 블럭·손잡이 뺀 첫 요소 = #canvas-wrap» 인 점을 찾는다(앱 T5-09 갈래의 커서 밑 술어와 같은 뜻).
 *   섹션 왼쪽 회색 띠를 훑어 (띠 가운데 · 섹션 위 +200) 에 가까운 점부터. 못 찾으면 «FLOOR-NOT-FOUND» 로 그 판을 멈춘다(조용히 다른 데 놓지 않는다). */
const underAt = (page, pt) => page.evaluate(([x, y]) => { const e = document.elementsFromPoint(x, y).find((el) => !el.closest('.asset-block') && !el.closest('#ss-handles-overlay'));
  return e ? (e.id ? '#' + e.id : e.tagName + '.' + String(e.className).slice(0, 30)) : null; }, pt);
async function floorPt(page) {
  const p = await page.evaluate(() => {
    const w = document.getElementById('canvas-wrap').getBoundingClientRect(), s = document.getElementById('sM').getBoundingClientRect();
    const cx = (w.left + s.left) / 2, cy = s.top + 200, pts = [];
    for (let x = w.left + 4; x < s.left - 4; x += 8) for (let y = s.top; y < Math.min(s.bottom, w.bottom); y += 10) pts.push([Math.round(x), Math.round(y)]);
    pts.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy));
    const ok = pts.find(([x, y]) => document.elementsFromPoint(x, y).find((el) => !el.closest('.asset-block') && !el.closest('#ss-handles-overlay'))?.id === 'canvas-wrap');
    return { ok, n: pts.length, band: [Math.round(w.left), Math.round(s.left)] };
  });
  if (!p.ok) throw new Error(`FLOOR-NOT-FOUND — 섹션 왼쪽 띠 ${JSON.stringify(p.band)} · 훑은 점 ${p.n} 에 #canvas-wrap 첫 요소 0`);
  return p.ok;
}
const STEPS = 20;   // 끌기 걸음 수 — 이름으로 둔다(dom-screen-px-census Z3 가 elementFromPoint 3줄 창 안 «i <= 20» 루프 경계를 문턱으로 셌다)
async function drag(page, from, to, { click = false, alt = false, floor = false } = {}) {
  if (click) { await page.mouse.click(from[0], from[1]); await page.waitForFunction(([x, y]) => document.elementFromPoint(x, y)?.closest('.asset-block')?.classList.contains('selected'), from); }
  await page.mouse.move(from[0], from[1]); if (alt) await page.keyboard.down('Alt'); await page.mouse.down();
  for (let i = 1; i <= STEPS; i++) await page.mouse.move(from[0] + (to[0] - from[0]) * i / STEPS, from[1] + (to[1] - from[1]) * i / STEPS);
  if (floor) { const u = await underAt(page, to); if (u !== '#canvas-wrap') { await page.mouse.up(); if (alt) await page.keyboard.up('Alt'); throw new Error(`FLOOR-MOVED — 놓기 직전 커서 밑(끌던 블럭·손잡이 뺀 첫 요소) = ${u} · #canvas-wrap 아님`); } }
  await page.mouse.up(); if (alt) await page.keyboard.up('Alt');
}
/* 놓기가 끝남 = abI 가 캔버스에서 빠졌거나 처음 자리(300·60)에서 움직임 — 고정 대기 대신(dom-fixed-wait-census) */
const settled = (page) => page.waitForFunction(() => { const b = document.getElementById('abI'); return !b?.closest('#canvas') || parseFloat(b.style.left) !== 300 || parseFloat(b.style.top) !== 60; });

test('S1 ★IAL 에셋을 섹션 밖 바닥에 끌어 놓으면 스크래치로 옮겨진다(섹션 자식 아님 · 항목 +1) — 지금 꼴 «같은 섹션 · left 음수» 아님', async ({ page }) => {
  const errs = await setup(page);
  const s0 = await state(page, 'abI');
  await drag(page, await center(page, 'abI'), await floorPt(page), { click: true, floor: true });
  await expect.poll(async () => { const s = await state(page, 'abI'); return { inSection: s.inSection, stuckOffLeft: s.inSection && s.left < 0, left: s.inSection ? s.left : null }; }, { message: '지금 꼴 — 같은 섹션에 남고 left 음수(안 보임)' })
    .toEqual({ inSection: false, stuckOffLeft: false, left: null });
  const s1 = await state(page, 'abI');
  expect(s1.inCanvas, '캔버스에서 빠짐').toBe(false);
  expect(s1.scratch, '스크래치 항목 +1').toBe(s0.scratch + 1);
  expect(errs).toEqual([]);
});

test('S2 대조 — 같은 끌기를 섹션 안에 놓으면 그대로 섹션 자식(떠 있는 채) · 스크래치 그대로', async ({ page }) => {
  const errs = await setup(page);
  const s0 = await state(page, 'abI');
  const to = await page.evaluate(() => { const r = document.getElementById('gM2').getBoundingClientRect(); return [r.left + r.width / 2, r.top + 150]; });
  await drag(page, await center(page, 'abI'), to, { click: true });
  await settled(page);
  const s1 = await state(page, 'abI');
  expect({ parentId: s1.parentId, pos: s1.pos, scratch: s1.scratch, moved: s1.left !== s0.left || s1.top !== s0.top })
    .toEqual({ parentId: 'sM', pos: 'absolute', scratch: s0.scratch, moved: true });
  expect(s1.left, '섹션 안(안 보이는 음수 아님)').toBeGreaterThanOrEqual(0);
  expect(errs).toEqual([]);
});

test('S3 지킴 — 바닥에 놓은 뒤 ⌘Z 한 번 = 처음 자리(부모·left 300·top 60 · 이력 한 칸) 그대로 · 스크래치 항목 처음 수', async ({ page }) => {
  const errs = await setup(page);
  const s0 = await state(page, 'abI');
  await drag(page, await center(page, 'abI'), await floorPt(page), { click: true, floor: true });
  await settled(page);
  await page.evaluate(() => { window.deselectAll?.(); document.activeElement?.blur?.(); });
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => { const s2 = await state(page, 'abI'); return { parentId: s2.parentId, pos: s2.pos, left: s2.left, top: s2.top, scratch: s2.scratch }; })
    .toEqual({ parentId: 'sM', pos: 'absolute', left: s0.left, top: s0.top, scratch: s0.scratch });
  expect(errs).toEqual([]);
});

const ORIG = { parentId: 'sM', pos: 'absolute', left: 300, top: 60 };
const look = async (page) => { const s = await state(page, 'abI'); return { orig: { parentId: s.parentId, pos: s.pos, left: s.left, top: s.top }, assets: await page.evaluate(() => document.querySelectorAll('#canvas .asset-block').length), scratch: s.scratch }; };

test('S4 ⌥ 끌기 → 바닥 → 놓은 즉시 ⌘Z = 사본 없어지고 스크래치 항목 처음 수 · 원본 처음 자리', async ({ page }) => {
  const errs = await setup(page);
  const s0 = await state(page, 'abI'); const n0 = (await look(page)).assets;
  await drag(page, await center(page, 'abI'), await floorPt(page), { click: true, alt: true, floor: true });
  await page.keyboard.press('Meta+z');   // 기다림 0 — ⌥ 복제 이력 접기(setTimeout 0) 경합 자리
  await expect.poll(() => look(page), { message: '즉시 ⌘Z 한 번 — 사본 없어지고 스크래치 처음 수' }).toEqual({ orig: ORIG, assets: n0, scratch: s0.scratch });
  expect(errs).toEqual([]);
});

test('S4a ⌥ 끌기 → 바닥 = 사본만 스크래치로 · 원본은 처음 자리·같은 섹션 그대로', async ({ page }) => {
  const errs = await setup(page);
  const s0 = await state(page, 'abI'); const n0 = (await look(page)).assets;
  await drag(page, await center(page, 'abI'), await floorPt(page), { click: true, alt: true, floor: true });
  await expect.poll(() => look(page), { message: '⌥ 놓은 뒤 — 사본만 스크래치(원본 그대로 · 캔버스 에셋 수 그대로)' }).toEqual({ orig: ORIG, assets: n0, scratch: s0.scratch + 1 });
  expect(errs).toEqual([]);
});

test('S5 대조 — ⌥ 끌기 → 섹션 안 → 놓은 즉시 ⌘Z = 사본 없어지고 캔버스 에셋 처음 수 · 원본 그대로', async ({ page }) => {
  const errs = await setup(page);
  const s0 = await state(page, 'abI'); const n0 = (await look(page)).assets;
  const to = await page.evaluate(() => { const r = document.getElementById('gM2').getBoundingClientRect(); return [r.left + r.width / 2, r.top + 150]; });
  await drag(page, await center(page, 'abI'), to, { click: true, alt: true });
  await page.keyboard.press('Meta+z');   // 기다림 0
  await expect.poll(() => look(page), { message: '섹션 안 ⌥ 사본 → 즉시 ⌘Z 한 번 — 사본 없어짐' }).toEqual({ orig: ORIG, assets: n0, scratch: s0.scratch });
  expect(errs).toEqual([]);
});

test('S6 ⌥ 끌기 → 바닥 → 즉시 ⌘Z → 즉시 ⇧⌘Z = 사본 하나 돌아옴(스크래치 +1)', async ({ page }) => {
  const errs = await setup(page);
  const s0 = await state(page, 'abI'); const n0 = (await look(page)).assets;
  await drag(page, await center(page, 'abI'), await floorPt(page), { click: true, alt: true, floor: true });
  await page.keyboard.press('Meta+z');
  await page.keyboard.press('Meta+Shift+z');   // 기다림 0 — 되돌린 한 칸만 다시
  await expect.poll(() => look(page), { message: '즉시 ⌘Z → ⇧⌘Z — 사본 하나만 스크래치로 돌아옴 · 원본 그대로' }).toEqual({ orig: ORIG, assets: n0, scratch: s0.scratch + 1 });
  expect(errs).toEqual([]);
});

test('S7 ⌥ 끌기 둘 연달아(놓자마자) → 즉시 ⌘Z 두 번 = 한 번에 사본 하나씩 되돌림', async ({ page }) => {
  const errs = await setup(page);
  const s0 = await state(page, 'abI'); const n0 = (await look(page)).assets;
  const [to1, to2] = await page.evaluate(() => { const r = document.getElementById('gM2').getBoundingClientRect(); return [[r.left + r.width / 2 - 120, r.top + 120], [r.left + r.width / 2 + 120, r.top + 120]]; });
  for (const t of [to1, to2]) expect(await page.evaluate(([x, y]) => !!document.elementsFromPoint(x, y).find((el) => !el.closest('.asset-block') && !el.closest('#ss-handles-overlay'))?.closest('#sM'), t), `[전제] 놓을 점 ${t} 이 섹션 안`).toBe(true);
  await drag(page, await center(page, 'abI'), to1, { click: true, alt: true });
  /* 둘째 = 방금 놓은 사본(고른 채)을 바로 또 ⌥ 끌기 — 기다림 0. 원본을 다시 누르면 끌기 직후 클릭은 앱이 삼켜(고르기 안 바뀜) ⌥ 가 복제 아닌 이동이 된다(S7 첫 두 판) */
  const fromCopy = await page.evaluate(() => { const e = document.querySelector('#canvas .asset-block.selected'); if (!e || e.id === 'abI') return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  expect(fromCopy, '[전제] 첫 ⌥ 끌기 뒤 고른 것 = 사본').not.toBeNull();
  await drag(page, fromCopy, to2, { alt: true });
  const n2 = await page.evaluate(() => document.querySelectorAll('#canvas .asset-block').length);
  expect(n2, '[전제] 두 ⌥ 끌기 = 사본 둘(캔버스 에셋 +2)').toBe(n0 + 2);
  await page.keyboard.press('Meta+z');   // 기다림 0
  await expect.poll(() => look(page), { message: '첫 ⌘Z — 사본 하나만 없어짐(하나 남음)' }).toEqual({ orig: ORIG, assets: n0 + 1, scratch: s0.scratch });
  await page.keyboard.press('Meta+z');
  await expect.poll(() => look(page), { message: '둘째 ⌘Z — 처음 하나(사본 0) · 원본 그대로' }).toEqual({ orig: ORIG, assets: n0, scratch: s0.scratch });
  expect(errs).toEqual([]);
});
