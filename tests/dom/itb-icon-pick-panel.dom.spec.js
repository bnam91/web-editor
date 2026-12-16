/* itb-icon-pick-panel.dom.spec.js — 282 RPQA-NEW-ICONTEXT-ICON-PICK-01(rpqa g1#22 · 지디 261205 설계 OK · 쟝)
 *   아이콘 텍스트 10 패널에 «아이콘 바꾸기»(Content) + «아이콘 색»(Fill 아래 슬롯) — 새 문 0 · 새 저장 키 0
 *   I1 Content #itb-icon-pick-btn 누름 → 캔버스 더블클릭과 같은 팝오버(#grd-ifg-iconpop) · 첫 아이콘 고름 → dataset.imgSrc = svg data URI · ⌘Z 한 번 = 옛 상태(imgSrc 없음)
 *   I2 Fill «아이콘 색»(#itb-icon-color-hex) = 지금 svg 뿌리 색 · 바꾸면 그 색으로 다시 칠한 imgSrc(뿌리 style color) · ⌘Z 한 번 = 앞 색
 *   I3 자리표(imgSrc 없음) · 사진(래스터) = 색 칸 막힘(불투명 0.5 · cursor not-allowed · title 까닭)
 *   I4 옛 파일 꼴(아이콘 텍스트 · 사진 imgSrc) 패널만 열기 → 블럭 outerHTML 바이트 무변 · dataset 키 목록 무변(새 키 0)
 *   I5 캔버스 더블클릭 길 그대로 — 팝오버 · 고름 → imgSrc(itb-icon-popover K 와 같은 결과)
 * ⛔고정 대기 0(waitForFunction · expect.poll) · 누름 점 = 단추·칸 자신 · 블럭 = 늘 id 로 다시 찾음(⌘Z 뒤 노드 바뀜)
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, waitStableRect } = require('./_root-harness.js');
/* ★기대 바뀜(366 C 차례 5 · Component 몸 ③~⑥ · 현빈 13086 짝 빨강 · 근거 _panel-frame.js:150 · 지디 12455 · 현빈 12829) — comp 절(content·kind·special) 칸은 Component 탭에서만 보임 ⇒ 누르기 전 탭을 연다 */
const compTab = async (page) => { await page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]').click(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); };

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
async function setup(page, preset) {
  await page.setViewportSize({ width: 1700, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate((preset) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    window.addSection(); const sec = c.querySelector('.section-block'); window.selectSection(sec); window.addIconTextBlock(); window.deselectAll?.();
    window.__itbId = sec.querySelector('.icon-text-block').id;
    /* ⌘Z = 직렬화본으로 캔버스를 다시 지어 블럭 노드가 바뀐다 → 늘 id 로 다시 찾음(itb-photo-upload-door 꼴 · 옛 노드 dataset 은 낡음 — 지혜맥 x20 I1·I2 실측) */
    Object.defineProperty(window, '__itb', { configurable: true, get: () => document.getElementById(window.__itbId) });
    if (preset) window.updateIconTextBlock(window.__itb.id, { imgSrc: preset });
    window.clearHistory?.();
    window.__itb.scrollIntoView({ block: 'center' });
  }, preset || null);
  await waitZoomSettled(page, await page.evaluate(() => window.currentZoom));
  return errs;
}
/** 패널 열기 = 글 칸 한 번 클릭(사람 길) → 아이콘 텍스트 패널이 섬 */
const itbSel = async (page, k) => `[id="${await page.evaluate(() => window.__itbId)}"] ${k}`;   // #39 누름 = 멈춘 뒤 — 그 아이콘글 블럭 안 조각
async function openPanel(page) {
  const p = await waitStableRect(page, await itbSel(page, '.itb-text')).then((r) => [r.left + 6, r.top + r.height / 2]);
  await page.mouse.click(p[0], p[1]);
  await page.waitForFunction(() => !!document.getElementById('itb-icon-size-number'), null, { timeout: 10000 });
}
const rootColor = (src) => { const m = /^data:image\/svg\+xml;base64,(.*)$/.exec(src || ''); if (!m) return null; const svg = Buffer.from(m[1], 'base64').toString('utf8'); const c = /^\s*<svg\b[^>]*style="[^"]*color:\s*([^;"]+)/i.exec(svg); return c ? c[1].trim().toLowerCase() : null; };
const imgSrc = (page) => page.evaluate(() => window.__itb.dataset.imgSrc || '');

test('I1 Content «아이콘 바꾸기» → 같은 팝오버 · 고름 → imgSrc svg · ⌘Z = 옛 상태', async ({ page }) => {
  const errs = await setup(page); await openPanel(page);
  await compTab(page);   // ★기대 바뀜(366 C 차례 5) — comp 칸은 Component 탭
  await page.click('#itb-icon-pick-btn');
  await page.waitForFunction(() => { const p = document.getElementById('grd-ifg-iconpop'); return !!p && getComputedStyle(p).display !== 'none' && !!p.querySelector('.grd-ifg-iconpop-grid button'); });
  await page.click('#grd-ifg-iconpop .grd-ifg-iconpop-grid button');
  await expect.poll(() => imgSrc(page)).toMatch(/^data:image\/svg\+xml;base64,/);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(() => imgSrc(page)).toBe('');
  expect(errs).toEqual([]);
});

test('I2 Fill «아이콘 색» = svg 뿌리 색 · 바꾸면 다시 칠함 · ⌘Z = 앞 색', async ({ page }) => {
  const errs = await setup(page, null);
  await page.evaluate(() => { const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor"/></svg>'; window.updateIconTextBlock(window.__itb.id, { imgSrc: window.ifgSvgToIconSrc ? window.ifgSvgToIconSrc(svg, '#112233') : '' }); window.clearHistory?.(); });
  expect(rootColor(await imgSrc(page))).toBe('#112233');
  await openPanel(page);
  await compTab(page);   // ★기대 바뀜(366 C 차례 5) — comp 칸은 Component 탭
  await expect.poll(() => page.evaluate(() => (document.getElementById('itb-icon-color-hex')?.value || '').toLowerCase())).toBe('112233');
  await page.fill('#itb-icon-color-hex', 'AA0000'); await page.press('#itb-icon-color-hex', 'Enter');
  await expect.poll(async () => rootColor(await imgSrc(page))).toBe('#aa0000');
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => rootColor(await imgSrc(page))).toBe('#112233');
  expect(errs).toEqual([]);
});

for (const [name, preset] of [['자리표', null], ['사진', PNG]]) {
  test(`I3 ${name} = 아이콘 색 막힘(0.5 · not-allowed · title)`, async ({ page }) => {
    const errs = await setup(page, preset); await openPanel(page);
    const r = await page.evaluate(() => { const slot = document.querySelector('[data-slot-kind="icon-color"]'), hex = document.getElementById('itb-icon-color-hex');
      if (!slot || !hex) return { slot: !!slot, hex: !!hex }; const cs = getComputedStyle(slot);
      return { slot: true, hex: true, op: cs.opacity, cur: getComputedStyle(hex).cursor, why: !!(slot.getAttribute('title') || '').trim() }; });
    expect(r).toEqual({ slot: true, hex: true, op: '0.5', cur: 'not-allowed', why: true });
    expect(errs).toEqual([]);
  });
}

test('I4 옛 파일 꼴 패널만 열기 → 블럭 바이트 · dataset 키 무변(새 키 0)', async ({ page }) => {
  const errs = await setup(page, PNG);
  const before = await page.evaluate(() => ({ html: window.__itb.outerHTML.replace(/\sclass="[^"]*"/g, ''), keys: Object.keys(window.__itb.dataset).sort().join(',') }));
  await openPanel(page);
  await page.evaluate(() => window.deselectAll?.());
  const after = await page.evaluate(() => ({ html: window.__itb.outerHTML.replace(/\sclass="[^"]*"/g, ''), keys: Object.keys(window.__itb.dataset).sort().join(',') }));
  expect(after).toEqual(before);
  expect(await page.evaluate(() => !!document.getElementById('itb-icon-pick-btn') || null)).toBe(null);   // 패널 닫힘 뒤 = 0(열린 동안만)
  expect(errs).toEqual([]);
});

test('I5 캔버스 더블클릭 길 그대로 — 팝오버 · 고름 → imgSrc svg', async ({ page }) => {
  const errs = await setup(page);
  const c = await waitStableRect(page, await itbSel(page, '.itb-icon')).then((r) => [r.cx, r.cy]);
  await page.mouse.dblclick(c[0], c[1]);
  await page.waitForFunction(() => !!document.querySelector('#grd-ifg-iconpop .grd-ifg-iconpop-grid button'));
  await page.click('#grd-ifg-iconpop .grd-ifg-iconpop-grid button');
  await expect.poll(() => imgSrc(page)).toMatch(/^data:image\/svg\+xml;base64,/);
  expect(errs).toEqual([]);
});
