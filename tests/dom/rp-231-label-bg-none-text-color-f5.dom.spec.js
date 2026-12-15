/* rp-231-label-bg-none-text-color-f5.dom.spec.js — #231 (T2-15510-03) 빨 먼저 · 시험 손 f5 ≠ 고칠 손 s0fill · 앱 0 · ng 92919bf5d 위
 *   원문: [라벨 텍스트] 배경색 «없음»일 때 글자색 자동으로 어둡게(tb_44q60_b13c682 = 흰글씨라 사라진 줄 앎)
 *   재어 본 것(같은 판 probe): 새 Tag = 글자 rgb(255,255,255) on #111 알약 · Component «없음» 체크 → 배경 transparent · 글자 흰색 그대로 → 흰 섹션에서 안 보임
 *   ★ = 글자와 «바로 뒤 보이는 바탕»(조상 중 처음 불투명 배경색) 대비 ≥ 4.5(WCAG AA) — 값(검정·회색)은 안 박음(고칠 손 몫)
 *   [지킴] 사용자가 고른 색(표식 없음) = 없음 켜도 그대로 · 어두운 섹션 = 흰 글자 그대로 읽힘(검정 박기 막음)
 *   없음 누름 = Component 탭 진짜 칸(label.ui-check) 마우스 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { showComp, rpTab, rpTabFor } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/* 글자색 · 바로 뒤 바탕 · 대비 */
const look = (page, id) => page.evaluate((i) => {
  const el = document.getElementById(i).querySelector('[class^="tb-"]');
  const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number);
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  let n = el, back = null;
  for (; n && n !== document.documentElement; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c.length >= 3 && (c.length < 4 || c[3] > 0.99)) { back = c; break; } }
  const fg = rgb(getComputedStyle(el).color), L1 = lum(fg), L2 = lum(back || [255, 255, 255]);
  return { color: getComputedStyle(el).color, back: back ? `rgb(${back.slice(0, 3).join(', ')})` : 'none', inline: el.style.color, mark: el.dataset.labelAutoColor || '',
    contrast: Math.round(((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)) * 100) / 100 };
}, id);
async function addText(page, type, { secBg = '', color = '' } = {}) {
  const id = await page.evaluate(([type, secBg, color]) => {
    window.deselectAll(); window.addSection(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop();
    if (secBg) sec.style.backgroundColor = secBg;   // 어두운 섹션 대조 차림(시험 차림 · 앱 0)
    window.selectSection?.(sec); window._activeFrame = null;
    const pre = new Set(document.querySelectorAll('#canvas .text-block')); window.addTextBlock(type);
    const b = [...document.querySelectorAll('#canvas .text-block')].find((e) => !pre.has(e));
    if (color) b.querySelector('[class^="tb-"]').style.color = color;   // 사용자가 고른 색(표식 없음) 차림
    b.scrollIntoView({ block: 'center' }); window.selectBlock?.(b.id); return b.id;
  }, [type, secBg, color]);
  await raf(page); return id;
}
async function toTag(page) { await rpTab(page, 'design'); await (await showComp(page, '.prop-type-btn[data-cls="tb-label"]', { what: '타입 단추 Tag' })).click(); await raf(page); }
async function clickNone(page) {
  await rpTabFor(page, '#label-bg-none', 'component');
  const was = await page.locator('#label-bg-none').isChecked();
  const box = await page.locator('label.ui-check:has(#label-bg-none)').boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await raf(page);
  expect(await page.locator('#label-bg-none').isChecked(), '[전제] «없음» 체크가 눌려 바뀜').toBe(!was);
}

test('#231 라벨 배경 «없음» = 글자 자동으로 보이게(대비 ≥4.5) · 되돌리면 알약 위 다시 읽힘 · [지킴] 사용자 색·어두운 섹션', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { window.addSection(); });

  /* A — 새 Tag(미카사 꼴 · CSS 흰 글자) */
  const a = await addText(page, 'label');
  const a0 = await look(page, a); console.log('A new', JSON.stringify(a0));
  expect(a0.contrast, `[전제] 새 Tag 알약 위 글자 읽힘 ${JSON.stringify(a0)}`).toBeGreaterThanOrEqual(4.5);
  await clickNone(page);
  const a1 = await look(page, a); console.log('A none', JSON.stringify(a1));
  expect(a1.back, `[전제] 없음 = 알약 바탕 걷힘 → 뒤 = 흰 섹션 ${JSON.stringify(a1)}`).toBe('rgb(255, 255, 255)');
  expect.soft(a1.contrast, `★A 새 Tag 배경 없음 = 글자 자동 어둡게(흰 섹션 대비 ≥4.5 · 지금 ${a1.color})`).toBeGreaterThanOrEqual(4.5);
  await clickNone(page);
  const a2 = await look(page, a); console.log('A back on', JSON.stringify(a2));
  expect.soft(a2.contrast, `★A 없음 끔 = 알약 위 글자 다시 읽힘(대비 ≥4.5 · ${JSON.stringify(a2)})`).toBeGreaterThanOrEqual(4.5);

  /* B — Body → Tag(라벨이 넣은 인라인 흰색 · 표식 있음) */
  const b = await addText(page, 'body');
  await toTag(page);
  const b0 = await look(page, b); console.log('B tag', JSON.stringify(b0));
  expect(b0.mark, `[전제] Body→Tag = 라벨이 넣은 색 표식 ${JSON.stringify(b0)}`).toBe('rgb(255, 255, 255)');
  await clickNone(page);
  const b1 = await look(page, b); console.log('B none', JSON.stringify(b1));
  expect.soft(b1.contrast, `★B Body→Tag 배경 없음 = 글자 자동 어둡게(대비 ≥4.5 · 지금 ${b1.color})`).toBeGreaterThanOrEqual(4.5);

  /* [지킴] C — 사용자가 고른 색은 «자동»이 아니다 = 그대로 */
  const c = await addText(page, 'body', { color: '#cc2244' });
  await toTag(page);
  await clickNone(page);
  const c1 = await look(page, c); console.log('C user none', JSON.stringify(c1));
  expect.soft(c1.color, '[지킴] 사용자가 고른 글자색 = 없음 켜도 그대로').toBe('rgb(204, 34, 68)');

  /* [지킴] D — 어두운 섹션 위 새 Tag 없음 = 흰 글자 그대로 읽힘(검정 박기 막음) */
  const d = await addText(page, 'label', { secBg: '#202020' });
  await clickNone(page);
  const d1 = await look(page, d); console.log('D dark none', JSON.stringify(d1));
  expect(d1.back, '[전제] 어두운 섹션 바탕').toBe('rgb(32, 32, 32)');
  expect.soft(d1.contrast, `[지킴] 어두운 섹션 배경 없음 = 글자 읽힘(대비 ≥4.5 · ${d1.color})`).toBeGreaterThanOrEqual(4.5);

  await rpTab(page, 'design');
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
