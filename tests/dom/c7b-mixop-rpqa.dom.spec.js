/* c7b-mixop-rpqa.dom.spec.js — C7b 짝 빨강(미카사 125 ⓑ · 고친 손 comp3 · 짠 손 fill · 짝 바꿈 13086 · 탑 261208) — 앱 손 0 · 시험만 · 바탕 C7 6e546c66f
 *   장면 = c6-comp3-rpqa 와 같은 섹션(흐름 글 tbA·tbB) + 떠 있는 스티커 하나 · 고름 = 진짜 마우스(글 A 클릭 → 스티커 ⇧클릭)
 *   M1 떠 있는 + 흐름 섞어 여러 고름 → Appearance 절 #msp-opacity · 값 같으면(둘 다 100) 그 값
 *   M2 값 다르면(스티커 50 · 글 100) 빈 칸 + placeholder «Mixed»
 *   M3 바꾸면(40 · Enter) 고른 «모두»(흐름 글도) opacity 40 · ⌘Z 한 번(이력 한 칸)
 *   [지킴] 흐름만 · 떠 있는 것만 고름 = c6-comp3-rpqa 125 B2a · B2b 그대로(같은 판에 같이 돎)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/c7b-mixop-rpqa.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { clickAt, freePointOn } = require('./_click-at.js');
const { expectOneUndoStep } = require('./_history-step.js');

const SEC = `
<div class="section-block" id="secA" data-section="1" style="height:900px;background:#eee;">
  <div class="section-hitzone"><span class="section-label">A</span></div>
  <div class="section-inner" id="innerA" style="padding-left:32px;padding-right:32px;">
    <div class="frame-block" id="tfA" data-text-frame="true"><div class="text-block" id="tbA" data-type="body"><div class="tb-body" contenteditable="false">글자 하나</div></div></div>
    <div class="frame-block" id="tfB" data-text-frame="true"><div class="text-block" id="tbB" data-type="body"><div class="tb-body" contenteditable="false">글자 둘</div></div></div>
    <div class="gap-block" id="gapA" data-type="gap" style="height:600px;"></div>
  </div>
</div>`;
async function waitZoomSettled(page) {   // c6-comp3-rpqa 같은 자
  await page.waitForFunction(() => { const S = document.getElementById('canvas-scaler'), z = Number(window.currentZoom);
    if (!S || !Number.isFinite(z) || S.getAnimations().length) return false;
    const tf = getComputedStyle(S).transform, m = /^matrix\(([^,]+),/.exec(tf), k = tf === 'none' ? 1 : m ? Number(m[1]) : NaN;
    return Math.abs(k - z / 100) < 1e-3; }, null, { timeout: 5000 });
}
async function clickBlock(page, id, mod) {
  await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center' }), id);
  const [x, y] = await freePointOn(page, `[id="${id}"]`);
  if (mod) await page.keyboard.down(mod);
  try { await clickAt(page, x, y, { sel: `[id="${id}"]` }, { label: `${mod || 'plain'}→${id}` }); } finally { if (mod) await page.keyboard.up(mod); }
}
const ops = (page, ids) => page.evaluate((ids) => ids.map((id) => Math.round(window.readBlockOpacity(document.getElementById(id)))), ids);
const field = (page) => page.evaluate(() => { const s = document.querySelector('#panel-right .prop-section[data-sec="appearance"]'), n = document.getElementById('msp-opacity');
  return { sec: !!s, num: !!n && !!s && s.contains(n), val: n ? n.value : null, ph: n ? n.placeholder : null }; });

/* 섞어 고름: 글 A 클릭 → 떠 있는 스티커 ⇧클릭 · stickerOp = 고르기 전 스티커 불투명도 */
async function mixed(page, stickerOp = 100) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate((html) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', html); window.rebindAll?.(); window.deselectAll?.(); }, SEC);
  await waitZoomSettled(page);
  const sid = await page.evaluate((op) => { window.selectSection?.(document.getElementById('secA')); const before = new Set(document.querySelectorAll('#secA > .sticker-block'));
    window.addStickerBlock({ shape: 'circle', x: 520, y: 120 }); const n = [...document.querySelectorAll('#secA > .sticker-block')].filter((b) => !before.has(b));
    if (n.length !== 1) return 'ERR'; if (op !== 100) window.setBlockOpacity(n[0], op); window.deselectAll?.(); return n[0].id; }, stickerOp);
  expect(sid, '전제: 떠 있는 스티커 하나').not.toBe('ERR');
  await clickBlock(page, 'tbA', null);
  await clickBlock(page, sid, 'Shift');
  await expect.poll(() => page.evaluate((s) => [document.getElementById('tbA'), document.getElementById(s)].every((e) => e.classList.contains('selected') || e.closest('.selected')), sid), { message: '전제: 글 A + 스티커 둘 다 고름' }).toBe(true);
  /* ★경합 고침(comp3 bisect · 탑 261208): «둘 다 .selected» 직후엔 아직 글 단일 패널(txt-opacity) — 섞인 고름 패널이 1~16ms 뒤 다시 그려진다 → 그 패널(#msp-opacity)이 선 뒤 읽는다 */
  await expect.poll(() => page.evaluate(() => !!document.getElementById('msp-opacity')), { message: '★섞어 고름 패널(#msp-opacity)이 섰다' }).toBe(true);
  return { errs, ids: ['tbA', sid] };
}

test('M1 떠 있는 + 흐름 섞어 고름 — Appearance #msp-opacity · 값 같으면 그 값', async ({ page }) => {
  const { errs, ids } = await mixed(page, 100);
  expect(await ops(page, ids), '전제: 둘 다 100').toEqual([100, 100]);
  const f = await field(page);
  console.log('M1', JSON.stringify(f));
  expect(f, '★섞어 고름 패널 = Appearance 절 + #msp-opacity · 값 100').toMatchObject({ sec: true, num: true, val: '100' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('M2 값 다르면 빈 칸 + «Mixed»', async ({ page }) => {
  const { errs, ids } = await mixed(page, 50);
  expect(await ops(page, ids), '전제: 글 100 · 스티커 50').toEqual([100, 50]);
  const f = await field(page);
  console.log('M2', JSON.stringify(f));
  expect(f, '★값 다름 = 빈 칸 + placeholder Mixed').toMatchObject({ sec: true, num: true, val: '', ph: 'Mixed' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('M3 바꾸면 고른 모두(흐름 글도) · ⌘Z 한 번', async ({ page }) => {
  const { errs, ids } = await mixed(page, 100);
  expect((await field(page)).num, '★#msp-opacity 있음').toBe(true);
  await expectOneUndoStep(page, async () => {
    await page.fill('#msp-opacity', '40'); await page.press('#msp-opacity', 'Enter');
    await expect.poll(() => ops(page, ids), { message: '★섞어 고름 — 흐름 글·떠 있는 스티커 모두 40' }).toEqual([40, 40]);
  }, '섞어 고름 불투명도');
  expect(errs, errs.join(' | ')).toEqual([]);
});
