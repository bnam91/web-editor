/* rp-217-218-table-header-sec-f5.dom.spec.js — #217 T1-15360-7-9 + #218 T1-15360-7-10 빨 먼저(한 번에) · 시험 손 f5 ≠ 고칠 손 s0pos · 앱 0 · train 9074159cd 위
 *   판정(COMP-T1-TRIAGE 7-9·7-10 · 탑): Component 탭 «Header» 절(브릿지 Tail 꼴 = sec + 슬롯) = 헤더 크기 · Header fill · 헤더 밑줄(7-1 헤더선 끄기 키) + 헤더 글자색·폰트 일괄 · 헤더 핸들 = 0.9.16(시험 0)
 *   지금 = 헤더 배경 = Fill 절 밑 슬롯(tbl-header-bg) · 헤더 크기 = 이름 없는 special 절 · 헤더 색·폰트·밑줄 칸 0
 *   칸 id 는 짓지 않는다(고칠 손 몫) — «Header» 절 안을 종류로 잰다(크기 = tbl-header-size-number 그대로 · 배경 = tbl-header-bg 그대로 · 색 칸 ≥2 · 글꼴 고르개 ≥1 · 밑줄 켬끔 ≥1)
 *   ★기능 = Header 절 글자색·글꼴 = thead 칸만 바뀜(본문 td 그대로) · 밑줄 끄면 머리줄 밑 선 0
 *   [양성대조] 지금 칸(헤더 크기) = th 글 크기 바뀜 · [지킴] 옛 문서 고르고 풀기 = 저장 바이트 같음 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function table(page) {
  const id = await page.evaluate(() => {
    window.deselectAll(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection?.(sec); window._activeFrame = null;
    const pre = new Set(document.querySelectorAll('#canvas .table-block')); window.addTableBlock();
    const b = [...document.querySelectorAll('#canvas .table-block')].find((e) => !pre.has(e)); b.scrollIntoView({ block: 'center' }); return b.id;
  });
  await raf(page);
  return id;
}
const select = (page, id) => page.evaluate((i) => { window.deselectAll(); window.selectBlock?.(i); }, id).then(() => raf(page));
/* «Header» 절 — 머리 글이 Header 인 절 */
const headerSec = (page) => page.evaluate(() => {
  const secs = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')];
  const h = secs.find((s) => /^header$/i.test((s.querySelector(':scope > .prop-sec-head .prop-sec-title-text, :scope > .prop-section-title-row .prop-section-title')?.textContent || '').trim()));
  if (!h) return { found: false, titles: secs.map((s) => (s.querySelector('.prop-sec-title-text, .prop-section-title')?.textContent || '').trim()) };
  return { found: true, sec: h.dataset.sec,
    size: !!h.querySelector('#tbl-header-size-number'), fill: !!h.querySelector('#tbl-header-bg-hex, #tbl-header-bg-pick, [id^="tbl-header-bg"]'),
    hexes: [...h.querySelectorAll('input.prop-color-hex')].map((e) => e.id), fonts: h.querySelectorAll('select, .font-picker, [data-part="font"], [id*="font"]').length,
    toggles: [...h.querySelectorAll('input[type="checkbox"]')].map((e) => e.id) };
});
const cells = (page, id) => page.evaluate((i) => {
  const b = document.getElementById(i), th = b.querySelector('thead th, tr:first-child th'), td = b.querySelector('tbody td');
  const s = (e) => e ? (({ color, fontFamily, fontSize, borderBottomWidth, borderBottomStyle }) => ({ color, fontFamily, fontSize, bb: borderBottomStyle === 'none' ? '0' : borderBottomWidth }))(getComputedStyle(e)) : null;
  return { th: s(th), td: s(td) };
}, id);

test('#217+#218 표 Component «Header» 절 = 크기·배경·밑줄·글자색·글꼴 · 헤더만 바뀜 · [양성대조] 헤더 크기 · [지킴] 옛 문서 바이트', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { window.addSection(); });
  /* [지킴] 옛 문서 = 고르고 풀기만 바이트 같음 */
  const old = await table(page);
  await page.evaluate(() => window.deselectAll()); await raf(page);
  const before = await page.evaluate(() => window.serializeProject());
  await select(page, old); await page.evaluate(() => window.deselectAll()); await raf(page);
  expect.soft(await page.evaluate((a) => a === window.serializeProject(), before), '[지킴] 옛 표 고르고 풀기만 = 저장 바이트 같음').toBe(true);

  const id = await table(page); await select(page, id);
  expect(await page.evaluate((i) => document.getElementById(i).dataset.showHeader !== 'false' && !!document.getElementById(i).querySelector('th'), id), '[전제] 새 표 = 헤더 켜짐 · th 있음').toBe(true);
  await rpTab(page, 'component');
  /* [양성대조] 지금 헤더 크기 칸 = th 글 크기 바뀜 */
  const c0 = await cells(page, id);
  const hs = page.locator('#tbl-header-size-number');
  await hs.scrollIntoViewIfNeeded(); await hs.click(); await page.keyboard.press('Meta+a'); await page.keyboard.type('31'); await page.keyboard.press('Enter'); await raf(page);
  const c1 = await cells(page, id);
  expect(c1.th.fontSize, '[양성대조] 헤더 크기 31 = th 글 크기 31px').toBe('31px');
  expect(c1.td.fontSize, '[양성대조] 본문 td 글 크기 그대로').toBe(c0.td.fontSize);

  const H = await headerSec(page);
  console.log('HEADER SEC', JSON.stringify(H));
  expect.soft(H.found, `★«Header» 절 있음(지금 절 머리 ${JSON.stringify(H.titles || [])})`).toBe(true);
  expect.soft(H.found && H.size, '★Header 절 안 = 헤더 크기(tbl-header-size-number)').toBe(true);
  expect.soft(H.found && H.fill, '★Header 절 안 = Header fill(tbl-header-bg · Fill 절 밑 슬롯에서 옮김)').toBe(true);
  expect.soft(H.found && (H.hexes || []).length >= 2, `★Header 절 안 = 색 칸 둘 이상(배경 + 헤더 글자색 · 지금 ${JSON.stringify(H.hexes || [])})`).toBe(true);
  expect.soft(H.found && H.fonts >= 1, '★Header 절 안 = 헤더 글꼴 고르개').toBe(true);
  expect.soft(H.found && (H.toggles || []).length >= 1, '★Header 절 안 = 헤더 밑줄 켬/끔(7-1 헤더선 키)').toBe(true);

  /* ★기능 — 헤더 글자색(배경 아닌 색 칸) = th 만 */
  if (H.found) {
    const txtHex = (H.hexes || []).find((x) => !/header-bg/.test(x));
    if (txtHex) {
      const f = page.locator(`#${txtHex}`); await f.scrollIntoViewIfNeeded(); await f.click(); await page.keyboard.press('Meta+a'); await page.keyboard.type('12ab34'); await page.keyboard.press('Enter'); await raf(page);
      const c2 = await cells(page, id);
      expect.soft(c2.th.color, '★헤더 글자색 = th 만 rgb(18,171,52)').toBe('rgb(18, 171, 52)');
      expect.soft(c2.td.color, '★헤더 글자색 = 본문 td 그대로').toBe(c0.td.color);
    }
    const tg = (H.toggles || [])[0];
    if (tg) {
      const cb = await page.evaluate((t) => document.getElementById(t).checked, tg);
      await page.locator(`label.ui-check:has(#${tg})`).click(); await raf(page);
      const c3 = await cells(page, id);
      console.log('UNDERLINE', tg, cb, JSON.stringify(c3.th));
      expect.soft(cb ? c3.th.bb : 'skip', '★헤더 밑줄 끔 = 머리줄 밑 선 0').toBe(cb ? '0' : 'skip');
    }
  }
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
