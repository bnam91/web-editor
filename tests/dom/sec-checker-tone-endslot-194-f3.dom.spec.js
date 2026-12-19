/* sec-checker-tone-endslot-194-f3 — #194 T1-15360-3(범위 T · 지디 «이미 고쳐짐?» 바탕 ×1 · 탑 261219 · 시험 손 f3 · 앱 0 · 바탕 train 3f73f59f1)
 *   원문(시트 G): «T1 3 · 섹션 체크배경 다크/라이트 엔드슬롯 · 텍스트 기본색 반전»
 *   B1 섹션 Fill 줄 Checker 켬(진짜 누름 #sec-bg-img-empty) = 그 줄에 체커 톤 엔드슬롯(.prop-chain-btn > .ui-checker-swatch · 프레임 ss-checker-tone-on 꼴) 보임
 *   B2 다크 톤(앱 문 #sec-bg-chk-dark 처리기) = 그 섹션 기본색 글(tb-body) 밝은 색(휘도 > 0.6) · 라이트 = 어두운 색(< 0.4)
 *   고정 대기 0(rAF)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); sec.id = 'sC'; window.deselectAll(); window.selectSection(sec);
    const before = new Set(c.querySelectorAll('.text-block')); window.addTextBlock('body'); const t = [...c.querySelectorAll('.text-block')].find((e) => !before.has(e)); t.id = 'tC'; (t.querySelector('[contenteditable]') || t).textContent = '글';
    window.deselectAll(); window.selectSection(sec); window.showSectionProperties?.(sec); });
  await f2(page);
  const vis = () => page.evaluate(() => !!document.querySelector('#panel-right #sec-bg-img-empty')?.getClientRects().length);
  for (const k of ['design', 'component']) { if (await vis()) break; await rpTab(page, k); await f2(page); }
  return errs;
}
const lum = (rgb) => { const m = rgb.match(/\d+(\.\d+)?/g).map(Number); return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; };
test('B1 #194 섹션 Checker 켬 = 그 줄에 체커 톤 엔드슬롯', async ({ page }) => {
  const errs = await scene(page);
  await page.locator('#panel-right #sec-bg-img-empty').click(); await f2(page);
  const r = await page.evaluate(() => { const box = document.querySelector('#panel-right #sec-bg-empty-box'); return { on: document.getElementById('sC').classList.contains('sec-bg-empty'), slot: !!box?.querySelector('.prop-chain-btn .ui-checker-swatch, .prop-chain-btn[id*="checker-tone"]'), btns: box ? [...box.querySelectorAll('button')].map((b) => b.id || b.textContent.trim()) : null }; });
  expect(r.on, `[전제] Checker 켜짐(${JSON.stringify(r)})`).toBe(true);
  expect(r.slot, `#194 B1 섹션 Checker 줄 톤 엔드슬롯(${JSON.stringify(r)})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('B2 #194 체커 다크 = 기본색 글 밝게 · 라이트 = 어둡게', async ({ page }) => {
  const errs = await scene(page);
  const col = async (tone) => { await page.evaluate((tone) => document.getElementById(tone === 'dark' ? 'sec-bg-chk-dark' : 'sec-bg-chk-light')?.click(), tone); await f2(page);
    return page.evaluate(() => { const s = document.getElementById('sC'), ce = document.querySelector('#tC .tb-body, #tC [contenteditable]'); return { tone: s.dataset.checkerTone || 'light', empty: s.classList.contains('sec-bg-empty'), color: getComputedStyle(ce).color }; }); };
  const d = await col('dark'); const l = await col('light');
  expect({ dEmpty: d.empty, dTone: d.tone }, `[전제] 다크 체커 켜짐(${JSON.stringify(d)})`).toEqual({ dEmpty: true, dTone: 'dark' });
  expect({ dark: lum(d.color) > 0.6, light: l.empty ? lum(l.color) < 0.4 : null }, `#194 B2 글 색 다크 ${d.color} · 라이트 ${l.color}(${JSON.stringify(l)})`).toEqual({ dark: true, light: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
