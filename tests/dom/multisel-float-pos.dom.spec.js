/* multisel-float-pos.dom.spec.js — 0.9.14 MULTISEL-FLOAT-POSITION-01(시트 103행 · 0.9.13 5판 ◑ 222)
 * 섹션 직속 «떠 있는»(IAL) 블럭을 여럿 고르면 = 표준 Position 절 X/Y Mixed(FigCraft number_field_mixed —
 * 값 다르면 빈 칸 + placeholder «Mixed», 같으면 그 값 · 입력하면 고른 것 모두에 · ⌘Z 한 걸음).
 * 음성 대조: 흐름 여럿 · 섞임(떠 있는 것 + 흐름) = 옛 꼴 그대로(Position 절 없음).
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

const SEC = `
<div class="section-block" id="secM" data-section="1" style="height:900px;background:#eee;">
  <div class="section-hitzone"><span class="section-label">M</span></div>
  <div class="section-inner" id="innerM">
    <div class="text-block" id="flA" data-type="body"><div class="tb-body" contenteditable="false">흐름 하나</div></div>
    <div class="text-block" id="flB" data-type="body"><div class="tb-body" contenteditable="false">흐름 둘</div></div>
    <div class="gap-block" id="gapM" data-type="gap" style="height:700px;"></div>
  </div>
  <div class="frame-block" id="ovS" data-overlay-block="true" data-sel-variant="sticker" data-free-layout="true"
       data-offset-x="60" data-offset-y="300" style="position:absolute;left:60px;top:300px;width:120px;height:120px;">
    <div class="shape-block" id="shS" data-shape="rectangle" style="width:100%;height:100%;background:#4a7"></div></div>
  <div class="frame-block" id="ovT" data-text-frame="true" data-overlay-block="true" data-sel-variant="sticker"
       data-offset-x="400" data-offset-y="300" style="position:absolute;left:400px;top:300px;width:200px;height:60px;">
    <div class="text-block" id="tbT" data-type="body"><div class="tb-body" contenteditable="false">떠 있는 글자</div></div></div>
</div>`;

async function setup(page) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate((html) => { document.getElementById('canvas').insertAdjacentHTML('beforeend', html); window.rebindAll?.(); window.deselectAll?.(); document.getElementById('secM').scrollIntoView({ block: 'start' }); }, SEC);
  await page.waitForFunction(() => !document.querySelector('#canvas .selected'));
  return errs;
}
/* FLAKY-MULTISEL-FLOAT-POS-01(지디 · 대성 DBG · 탑-fill) — 판 5 중 1 꼴로 ⌘클릭 둘째가 떠 있는 블럭(tbT) 대신 같은 자리 아래층 gapM(700px)을 잡아
 *   섞임 패널(msp-x/y 없음)로 M2·M3·M4·M6 가 졌다 ⇒ ① 누른 뒤 «고른 것 = 그 둘» 을 [전제] 로 먼저 단언(지면 판정 아님 · 시험 장면 탓)
 *   ② 누름 점 = 사각형이 멎은 뒤(waitStableRect) elementFromPoint 가 그 블럭 안인 자리만 · 못 찾으면 [전제] 로 짐(옛 좌표로 누르지 않음) */
const hitPoint = (page, id) => page.evaluate((id) => {
  const r = document.getElementById(id).getBoundingClientRect();
  for (const [fx, fy] of [[0.5, 0.5], [0.25, 0.5], [0.75, 0.5], [0.5, 0.25], [0.5, 0.75]]) {
    const x = r.left + r.width * fx, y = r.top + r.height * fy;
    if (document.elementFromPoint(x, y)?.closest(`#${id}`)) return [x, y];
  }
  return null;
}, id);
const picked = (page, ids) => page.evaluate((ids) => [...new Set([...document.querySelectorAll('#canvas .selected:not(.section-block)')]
  .map((e) => ids.find((id) => e.closest(`#${id}`)) || `밖:${e.id || e.className}`))].sort(), ids);
async function pick(page, ids) {
  for (let i = 0; i < ids.length; i++) {
    await waitStableRect(page, `#${ids[i]}`);
    const p = await hitPoint(page, ids[i]);
    expect(p, `[전제 · 판정 아님] ${ids[i]} 만 맞는 누름 점(elementFromPoint)`).not.toBeNull();
    if (i) await page.keyboard.down('Meta');
    await page.mouse.click(p[0], p[1]);
    if (i) await page.keyboard.up('Meta');
  }
  await page.waitForFunction(() => /선택됨/.test(document.querySelector('#panel-right .prop-block-name')?.textContent || ''));
  expect(await picked(page, ids), `[전제 · 판정 아님] 고른 것 = ${ids.join('·')}(아래층 gapM 등 섞이면 장면 탓)`).toEqual([...ids].sort());
}
const field = (page, id) => page.evaluate((id) => { const el = document.querySelector(`#panel-right #${id}`); return el && { value: el.value, ph: el.placeholder, empty: el.dataset.empty || '', part: el.closest('[data-part]')?.dataset.part || '', sec: el.closest('[data-section]')?.dataset.section || '' }; }, id);
const pos = (page) => page.evaluate(() => ['ovS', 'ovT'].map((id) => { const e = document.getElementById(id); return [e.dataset.offsetX, e.dataset.offsetY, e.style.left, e.style.top]; }));
async function typeInto(page, id, v) {
  await page.click(`#panel-right #${id}`, { timeout: 5000 });
  await page.keyboard.press('Meta+a');
  await page.keyboard.type(String(v));
  await page.keyboard.press('Enter');
}

test('M1 ★떠 있는 둘(X 다름) = Position X «Mixed»(빈 값 + data-empty=invalid)', async ({ page }) => {
  await setup(page);
  await pick(page, ['ovS', 'ovT']);
  const x = await field(page, 'msp-x');
  expect(x, 'Position X 칸').not.toBeNull();
  expect(x).toMatchObject({ value: '', ph: 'Mixed', empty: 'invalid' });
  expect(await page.evaluate(() => document.querySelector('#panel-right .prop-breadcrumb')?.textContent || '')).toContain('서로 맞춤');   // 정렬 갈래는 그대로
});

test('M2 ★Y 같으면 그 값', async ({ page }) => {
  await setup(page);
  await pick(page, ['ovS', 'ovT']);
  const y = await field(page, 'msp-y');
  expect(y).not.toBeNull();
  expect(y).toMatchObject({ value: '300', empty: '' });
});

test('M3 ★X 입력 → 둘 다 같은 X(dataset·style 같이) · Y 그대로 · 칸 = 그 값', async ({ page }) => {
  await setup(page);
  await pick(page, ['ovS', 'ovT']);
  await typeInto(page, 'msp-x', 150);
  expect(await pos(page)).toEqual([['150', '300', '150px', '300px'], ['150', '300', '150px', '300px']]);
  expect((await field(page, 'msp-x'))?.value).toBe('150');
});

test('M4 ★⌘Z 한 번에 둘 다 되돌림', async ({ page }) => {
  await setup(page);
  await pick(page, ['ovS', 'ovT']);
  const before = await pos(page);
  await typeInto(page, 'msp-x', 150);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(() => pos(page)).toEqual(before);
});

test('M5 음성 대조 — 흐름 여럿 = 옛 흐름 패널(Position X 칸 없음)', async ({ page }) => {
  await setup(page);
  await pick(page, ['flA', 'flB']);
  const r = await page.evaluate(() => ({ crumb: document.querySelector('#panel-right .prop-breadcrumb')?.textContent || '', x: !!document.querySelector('#panel-right #msp-x') }));
  expect(r.crumb).toContain('블록 멀티선택');
  expect(r.x).toBe(false);
});

test('M6 음성 대조 — 섞임(떠 있는 것 + 흐름) = 옛 꼴(서로 맞춤 · Position X 칸 없음)', async ({ page }) => {
  await setup(page);
  await pick(page, ['ovS', 'flA']);
  const r = await page.evaluate(() => ({ crumb: document.querySelector('#panel-right .prop-breadcrumb')?.textContent || '', x: !!document.querySelector('#panel-right #msp-x') }));
  expect(r.crumb).toContain('서로 맞춤');
  expect(r.x).toBe(false);
});
