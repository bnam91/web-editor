/* frame-grid-parity.dom.spec.js — P2 B1: 패널 기능 대조표(지디 handoff/P1-grid-frame-panel-parity-261123.md)의 «있음?» 행을 새 그리드에서 밟는다.
 * 규칙: 패널 «입력 칸»에 값을 넣고(input·change 둘 다 쏨) 캔버스 쪽 결과를 잰다 — 칸이 보이는지만 보지 않는다(D6 «기능 같게»).
 *   칸: 배경색 · 배경 이미지 단추 · 모서리 · 정렬 · 여백 · 외곽선      ← 대조표 C
 *   호스트: 폭 · 칠 · 여백 · 모서리 · 전폭 · 떠 있기                   ← 대조표 A·B·E(호스트 = 옛 블럭 상자)
 *   칸 안 블럭: 글자·여백·에셋을 고르면 그 블럭 자기 패널(대조표 D «줄 = 진짜 블럭»)
 * ⛔앱 0 · 9510 무접촉(_root-harness). 고정 대기 0(dom-fixed-wait-census).
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1, cellPad: 12 }); const h = document.getElementById(id);
    const put = (k, fn) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = k; fn(); window._activeFrame = null; };
    put(h.children[0], () => window.addTextBlock('body', { content: '칸 글자' }));
    put(h.children[0], () => window.addGapBlock?.());
    put(h.children[1], () => window.addAssetBlock?.());
    window.deselectAll(); window.clearHistory?.();
    const tb = h.children[0].querySelector('.text-block'), gb = h.children[0].querySelector('.gap-block'), ab = h.children[1].querySelector('.asset-block');
    [tb, gb, ab].forEach((e, i) => { if (e && !e.id) e.id = 'pq' + i; });
    return { host: id, c0: h.children[0].id, c1: h.children[1].id, tb: tb?.id || null, gb: gb?.id || null, ab: ab?.id || null };
  });
  return { errs, ...ids };
}
const panel = (page, id) => page.evaluate((id) => { window.showFrameProperties(document.getElementById(id)); }, id);
const put = (page, id, v) => page.evaluate(({ id, v }) => {
  const el = document.getElementById(id); if (!el) return false;
  el.value = String(v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return true;
}, { id, v });
/* C7c 기대 고침(nk-c7c-51 C · 표준 Fill F2 · ce86d12d8 prop-frame.js): 칠 없음이면 색 칸(#ss-bg-hex) 대신 머리 ＋(#ss-fill-add) → 차림 = ＋ 진짜 클릭으로 칠 켬(값 넣기 뜻 그대로) */
async function fillOn(page) { if (await page.locator('#ss-bg-hex').count()) return; const a = page.locator('#ss-fill-add'); expect(await a.count(), '[전제] 칠 없음 = 머리 ＋(#ss-fill-add)').toBe(1); await a.click(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); expect(await page.locator('#ss-bg-hex').count(), '[전제] ＋ 뒤 색 칸').toBe(1); }
const css = (page, id, props) => page.evaluate(({ id, props }) => { const cs = getComputedStyle(document.getElementById(id)); return Object.fromEntries(props.map(p => [p, cs[p]])); }, { id, props });

test('C 칸 — 배경색 · 모서리 · 여백 · 외곽선 · 정렬 · 배경 이미지 단추', async ({ page }) => {
  const s = await scene(page);
  await panel(page, s.c0); await fillOn(page);
  /* C7c 기대 고침(nk-c7c-51 C · 12777 R9): 배경 이미지 «단추»(#ss-bg-img-btn) 걷힘 → 같은 뜻 = 색 칩 고르개 이미지 탭(#ss-bg-color data-cp-modes 에 image) */
  expect(await page.evaluate(() => ['ss-bg-hex', 'ss-radius-num', 'ss-pady-num', 'ss-border-w-num', 'ss-align-hcenter'].filter(i => !document.getElementById(i)).concat(/image/.test(document.getElementById('ss-bg-color')?.dataset.cpModes || '') ? [] : ['ss-bg-color[image 탭]'])), '칸 패널 입력 칸이 다 있다').toEqual([]);
  expect(await put(page, 'ss-bg-hex', '#ffeecc')).toBe(true);
  expect(await put(page, 'ss-radius-num', 14)).toBe(true);
  expect(await put(page, 'ss-pady-num', 20)).toBe(true);
  expect(await put(page, 'ss-padx-num', 8)).toBe(true);
  expect(await put(page, 'ss-border-w-num', 2)).toBe(true);
  await page.evaluate(() => { document.getElementById('ss-align-hcenter').click(); document.getElementById('ss-align-vcenter').click(); });
  const r = await css(page, s.c0, ['backgroundColor', 'borderTopLeftRadius', 'paddingTop', 'paddingLeft', 'borderTopWidth', 'alignItems', 'justifyContent']);
  expect(r).toEqual({ backgroundColor: 'rgb(255, 238, 204)', borderTopLeftRadius: '14px', paddingTop: '20px', paddingLeft: '8px', borderTopWidth: '2px', alignItems: 'center', justifyContent: 'center' });
  expect(await page.evaluate(({ host }) => getComputedStyle(document.getElementById(host)).display, s), '호스트는 여전히 grid').toBe('grid');
  expect(s.errs).toEqual([]);
});

test('A·B·E 호스트 — 폭 · 칠 · 여백 · 모서리 · 전폭/떠 있기 단추', async ({ page }) => {
  const s = await scene(page);
  await panel(page, s.host); await fillOn(page);
  expect(await page.evaluate(() => ['ss-width-num', 'ss-bg-hex', 'ss-pady-num', 'ss-radius-num', 'ss-fullbleed-toggle', 'ss-float-toggle'].filter(i => !document.getElementById(i))), '호스트 패널 입력 칸이 다 있다').toEqual([]);
  expect(await put(page, 'ss-width-num', 600)).toBe(true);
  expect(await put(page, 'ss-bg-hex', '#e0f0ff')).toBe(true);
  expect(await put(page, 'ss-pady-num', 16)).toBe(true);
  expect(await put(page, 'ss-radius-num', 10)).toBe(true);
  const r = await page.evaluate(({ host, c0, c1 }) => {
    const h = document.getElementById(host), cs = getComputedStyle(h);
    return { w: Math.round(h.getBoundingClientRect().width / (h.getBoundingClientRect().width / h.offsetWidth)), bg: cs.backgroundColor, pad: cs.paddingTop, rad: cs.borderTopLeftRadius, display: cs.display,
      cellsInside: [c0, c1].every(id => { const a = h.getBoundingClientRect(), b = document.getElementById(id).getBoundingClientRect(); return b.left >= a.left - 0.5 && b.right <= a.right + 0.5; }) };
  }, s);
  expect(r).toEqual({ w: 600, bg: 'rgb(224, 240, 255)', pad: '16px', rad: '10px', display: 'grid', cellsInside: true });
  expect(s.errs).toEqual([]);
});

test('D 칸 안 블럭 = 자기 패널 — 글자(Typography) · 여백 · 에셋', async ({ page }) => {
  const s = await scene(page);
  expect([s.tb, s.gb, s.ab].every(Boolean), '전제 — 칸 안에 글자·여백·에셋이 들어갔다').toBe(true);
  const secsOf = async (id) => page.evaluate((id) => { window.deselectAll(); window.selectBlock(id); return [...document.querySelectorAll('#prop-panel [data-sec], [data-sec]')].map(e => e.dataset.sec).filter((v, i, a) => a.indexOf(v) === i); }, id);
  const tSecs = await secsOf(s.tb), gSecs = await secsOf(s.gb), aSecs = await secsOf(s.ab);
  expect(tSecs, '글자 패널 = Typography 절').toContain('typography');
  expect(gSecs.length, '여백 패널이 뜬다').toBeGreaterThan(0);
  expect(aSecs.length, '에셋 패널이 뜬다').toBeGreaterThan(0);
  expect(s.errs).toEqual([]);
});
