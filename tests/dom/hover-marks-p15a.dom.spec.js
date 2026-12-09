/* hover-marks-p15a.dom.spec.js — P1.5 ㉮ «지나감 대상» 런타임 표식(js/block-drag.js _hovApply) 이 옛 :has(…:hover) 넷의 겉모습을 그대로 낸다.
 * 까닭(인텔 76afa2501 · S8): :has(…:hover) 넷이 hover 옮김마다 그리드 호스트 서브트리 통째(3274 요소 ×2) → 넷 걷으면 712 ×1.
 * 칸(진짜 마우스 · 판정 = 계산값):
 *   H1 프레임 지나감 → «포인터를 받는» 맨 안쪽 프레임만 아웃라인(진입 전 = 호스트 · 칸은 덮개 아래라 :hover 가 안 섰다 · 진입 뒤 = 칸) · 나가면 지움
 *   H2 진입한 호스트 칸 안 글자 지나감 → 글자 프레임 gd-hov-tbwrap · 아웃라인 none(옛 «outline:none !important»)
 *   H3 섹션 hitzone 지나감 → 섹션 ::after 칠(sel-color-fill) · 나가면 없음
 *   H4 고른 스크래치 장 지나감 → 대리 크기 손잡이 opacity 1 · 나가면 아님
 *   H5 키보드(Tab) 만으론 표식 0 — hover 는 마우스만
 *   H6 저장 = 표식 넷 다 벗김(serializeCleanRoot · 클론)
 * CTL = 표식 안 다는 판(_hovApply 등록 걷음) → H1~H4 빨강. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect, waitZoomSettled } = require('./_root-harness.js');
const { SCENES, boot: sceneBoot, build } = require('../measure/frame-grid-perf/_scene.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0)))));
const frames = async (page) => { for (let i = 0; i < 3; i++) await settle(page); };
const center = (page, sel) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
const away = (page) => page.mouse.move(5, 5);

async function boot(page) {   // S3 장면(호스트 3×3 · 칸마다 글자 프레임 3) — 성능 자와 같은 꼴
  const errs = await sceneBoot(page);
  await build(page, SCENES.find((x) => x.key === 'S3'), 'new');
  await page.evaluate(() => window.deselectAll());
  await frames(page);
  return errs;
}
const HOST = '#canvas [data-layout="grid"]';

test('H1 프레임 지나감 = 맨 안쪽 «받는» 프레임만 아웃라인 · 진입 전 = 호스트 · 진입 뒤 = 칸 · 나가면 지움', async ({ page }) => {
  const errs = await boot(page);
  const p = await page.evaluate((h) => { const r = document.querySelector(h).children[0].getBoundingClientRect(); return { x: r.left + 4, y: r.bottom - 4 }; }, HOST);
  const look = () => page.evaluate((h) => { const H = document.querySelector(h), k = H.children[0]; return { hSee: H.classList.contains('frame-see-through'), hMark: H.classList.contains('gd-hov-frame'), hOl: getComputedStyle(H).outlineStyle, kMark: k.classList.contains('gd-hov-frame'), kOl: getComputedStyle(k).outlineStyle }; }, HOST);
  await page.mouse.move(p.x, p.y, { steps: 4 }); await frames(page);
  const a = await look();
  expect(a.hSee, '[전제] 호스트 = see-through').toBe(true);
  expect([a.hMark, a.hOl, a.kMark], 'H1 진입 전 = 호스트만(칸은 덮개 아래)').toEqual([true, 'solid', false]);
  await away(page); await frames(page);
  expect((await look()).hOl, 'H1 나가면 지움').toBe('none');
  await page.evaluate((h) => document.querySelector(h).classList.add('frame-entered'), HOST);   // 진입(여백 더블클릭이 다는 표식)
  await page.mouse.move(p.x, p.y, { steps: 4 }); await frames(page);
  const b = await look();
  expect([b.kMark, b.hMark, b.hOl], 'H1 진입 뒤 = 칸만(호스트 안 긋는다)').toEqual([true, false, 'none']);
  await away(page); await frames(page);
  expect((await look()).kMark, 'H1 나가면 지움').toBe(false);
  expect(errs).toEqual([]);
});

test('H2 진입한 호스트 칸 안 글자 지나감 = 글자 프레임 대상 · 아웃라인 none · 나가면 지움', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate((h) => document.querySelector(h).classList.add('frame-entered'), HOST);
  const p = await page.evaluate((h) => { const r = document.querySelector(h).children[0].querySelector('.text-block').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, HOST);
  await page.mouse.move(p.x, p.y, { steps: 4 }); await frames(page);
  const v = await page.evaluate(([x, y]) => { const hit = document.elementFromPoint(x, y); const tf = hit?.closest('.text-block')?.closest('.frame-block[data-text-frame]'); return { inTb: !!hit?.closest('.text-block'), mark: !!tf?.classList.contains('gd-hov-tbwrap'), ol: tf ? getComputedStyle(tf).outlineStyle : null }; }, [p.x, p.y]);
  expect(v.inTb, '[전제] 포인터 아래 = 글자 블럭').toBe(true);
  expect(v.mark, 'H2 글자 프레임 = 지나감 대상').toBe(true);
  expect(v.ol, 'H2 아웃라인 없음').toBe('none');
  await away(page); await frames(page);
  expect(await page.evaluate(() => document.querySelectorAll('.gd-hov-tbwrap').length), 'H2 나가면 지움').toBe(0);
  expect(errs).toEqual([]);
});

test('H3 섹션 hitzone 지나감 = 섹션 칠 · 나가면 없음', async ({ page }) => {
  const errs = await boot(page);
  await page.evaluate(() => window.deselectAll());
  await frames(page);
  const p = await center(page, '#canvas .section-block .section-hitzone');
  const after = () => page.evaluate(() => { const s = document.querySelector('#canvas .section-block'); const a = getComputedStyle(s, '::after'); return { content: a.content, bg: a.backgroundColor, mark: s.classList.contains('gd-hov-sec') }; });
  await page.mouse.move(p.x, p.y, { steps: 4 }); await frames(page);
  const on = await after();
  expect(on.mark, 'H3 섹션 = 지나감 대상').toBe(true);
  expect(on.content, 'H3 칠 있음').not.toBe('none');
  expect(on.bg, 'H3 칠 = 선택 채움색').not.toBe('rgba(0, 0, 0, 0)');
  await away(page); await frames(page);
  const off = await after();
  expect(off.mark, 'H3 나가면 지움').toBe(false);
  expect(off.content, 'H3 나가면 칠 없음').toBe('none');
  expect(errs).toEqual([]);
});

test('H4 고른 스크래치 장 지나감 = 크기 손잡이 opacity 1 · 나가면 아님', async ({ page }) => {
  await page.setViewportSize({ width: 1800, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate((z) => window.applyZoom(z), 40);
  await waitZoomSettled(page, 40);
  await page.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; c.getContext('2d').fillRect(0, 0, 600, 400);
    await window.addSection();
    await window.initScratchPad('proj_hv', window.state.currentPageId);
    await window._scratchAddAndSave(c.toDataURL('image/png'), 1000, 200, 300, undefined, 'A');
    document.querySelector('[data-scratch-id="A"]').scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
  });
  await waitStableRect(page, '[data-scratch-id="A"]');
  const p = await center(page, '[data-scratch-id="A"]');
  await page.mouse.click(p.x, p.y); await frames(page);
  expect(await page.evaluate(() => document.querySelector('[data-scratch-id="A"]').classList.contains('scratch-selected')), '[전제] A 고름').toBe(true);
  const op = () => page.evaluate(() => { const h = document.querySelector('#canvas-scaler > .scratch-resize-sel'); return h ? getComputedStyle(h).opacity : null; });
  await away(page); await frames(page); await page.waitForFunction(() => { const h = document.querySelector('#canvas-scaler > .scratch-resize-sel'); return !!h && h.getAnimations().length === 0; }, null, { timeout: 3000 });   // opacity 전환이 멎은 값(고정 대기 0 · census)
  const o0 = await op();
  expect(o0, '[전제] 손잡이 있음 · 안 지날 땐 1 아님').not.toBe('1');
  await page.mouse.move(p.x, p.y, { steps: 4 }); await frames(page);
  await page.waitForFunction(() => getComputedStyle(document.querySelector('#canvas-scaler > .scratch-resize-sel')).opacity === '1', null, { timeout: 3000 }).catch(() => {});   // opacity 전환
  expect(await op(), 'H4 지나감 = 1').toBe('1');
  await away(page); await frames(page);
  await page.waitForFunction(() => { const h = document.querySelector('#canvas-scaler > .scratch-resize-sel'); return !!h && h.getAnimations().length === 0; }, null, { timeout: 3000 });
  expect(await op(), 'H4 나가면 아님').toBe(o0);
  expect(errs).toEqual([]);
});

test('H5·H6 키보드만으론 표식 0 · 저장본엔 표식 0', async ({ page }) => {
  const errs = await boot(page);
  await away(page); await frames(page);
  for (let i = 0; i < 6; i++) await page.keyboard.press('Tab');
  await frames(page);
  expect(await page.evaluate(() => document.querySelectorAll('.gd-hov-frame, .gd-hov-tbwrap, .gd-hov-sec, .gd-hov').length), 'H5 Tab 만으론 표식 0').toBe(0);
  const saved = await page.evaluate(() => {
    const s = document.querySelector('#canvas .section-block');
    s.classList.add('gd-hov-sec'); s.querySelector('.section-inner').classList.add('gd-hov-frame', 'gd-hov-tbwrap', 'gd-hov');
    const out = window.serializeCleanRoot(document.getElementById('canvas').cloneNode(true)).outerHTML;   // 뿌리 자신은 안 벗긴다 — 저장처럼 캔버스째
    s.classList.remove('gd-hov-sec'); s.querySelector('.section-inner').classList.remove('gd-hov-frame', 'gd-hov-tbwrap', 'gd-hov');
    return out;
  });
  expect(saved, 'H6 저장본에 표식 0').not.toMatch(/gd-hov/);
  expect(errs).toEqual([]);
});
