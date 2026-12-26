/* U403 탑-b 75c2d5d50 받는 자(탑-b 261227 청 · 탑) — 깃발 켬(openBlock = FAMILY 다 켬)
 *   F37 37(인포) Fill 머리 = 29·55 와 같은 [접기](#grd-bbg-fill-toggle aria-expanded) · 머리에 옛 ＋(.prop-sec-add#grd-bbg-fill-add) 0
 *       · 칠 없음 몸 = #grd-bbg-fill-add 보임·산 → 누르면 블럭 바탕 칠 켜짐(gridBlockBg on) + 색 칸 보임 · 29 = 같은 꼴(대조)
 *       ★음성 = blk34(0dc122632 · !ifgPreset 조건) 에선 37 머리가 옛 ＋ → 빨이어야
 *   E68 68(줌) 칠 없음(체커) = 눈(#zm-fillstd-eye) 없음 · 칠 ＋(#zm-fillstd-add) 누르면 색 칸과 눈 생김 — 다리 stateWhy 'color:end' 가 참인지
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/u403-g37fill-68eye.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120)))));
const VIS = `(e) => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }`;

for (const n of ['29', '37']) test(`F${n} Fill 머리 접기 + 몸 ＋ → 칠 생김`, async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, n);
  const look = () => page.evaluate((visSrc) => { const vis = (0, eval)(visSrc); const s = document.querySelector('#panel-right .prop-section[data-sec="fill"]'); if (!s) return { found: false };
    const head = s.querySelector('.prop-section-header, .prop-sec-head, :scope > :first-child'); const tg = document.getElementById('grd-bbg-fill-toggle'); const add = document.getElementById('grd-bbg-fill-add'); const bbg = document.getElementById('grd-bbg-section');
    return { found: true, toggle: tg ? { vis: vis(tg), exp: tg.getAttribute('aria-expanded'), inHead: !!head?.contains(tg) } : null,
      add: add ? { vis: vis(add), disabled: !!add.disabled, cls: String(add.className), inHead: !!head?.contains(add), inBody: s.contains(add) && !head?.contains(add) } : null,   /* 표준 꼴 = #grd-bbg-section 밖으로 옮겨짐(1차 판 29 대조도 빨 = 자 탓) → «Fill 절 안 · 머리 밖» */
      hexN: [...s.querySelectorAll('.prop-color-hex')].filter((h) => vis(h) && !h.disabled).length, bgOn: window.gridBlockBg ? !!window.gridBlockBg(window.__u3T || document.querySelector('#canvas .grid-block')).on : '?' }; }, VIS);
  const a = await look(); console.log(`[g37 ${n} 앞] ${JSON.stringify(a)}`);
  expect(a.found, `${n} Fill 절 있음`).toBe(true);
  expect.soft(!!(a.toggle && a.toggle.vis && a.toggle.exp !== null), `★${n} Fill 머리 [접기] 단추(#grd-bbg-fill-toggle aria-expanded) ${JSON.stringify(a)}`).toBe(true);
  expect.soft(!!(a.add && /prop-sec-add/.test(a.add.cls) && a.add.inHead), `★${n} 머리에 옛 ＋(.prop-sec-add) 0 ${JSON.stringify(a.add)}`).toBe(false);
  expect.soft(!!(a.add && a.add.vis && !a.add.disabled && a.add.inBody), `★${n} 칠 없음 몸 ＋(#grd-bbg-fill-add) 보임·산 ${JSON.stringify(a.add)}`).toBe(true);
  if (a.add && a.add.vis) { await page.locator('#grd-bbg-fill-add').click(); await settle(page); }
  const b = await look(); console.log(`[g37 ${n} ＋ 뒤] ${JSON.stringify(b)}`);
  expect.soft(b.bgOn, `★${n} ＋ 누름 = 블럭 바탕 칠 켬`).toBe(true);
  expect.soft(b.hexN, `★${n} ＋ 뒤 Fill 절 산 색 칸 늘어남(앞 ${a.hexN})`).toBeGreaterThan(a.hexN);
  await page.locator('#panel-right').screenshot({ path: test.info().outputPath(`g37-${n}-fill.png`) });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E68 칠 없음(체커) = 눈 없음 · ＋ 뒤 눈', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '68');
  const look = () => page.evaluate((visSrc) => { const vis = (0, eval)(visSrc); const t = window.__u3T || document.querySelector('#canvas .zoom-block'); const st = (() => { try { return JSON.parse(t?.dataset.zoom || t?.dataset.state || '{}'); } catch { return {}; } })();
    const eye = document.getElementById('zm-fillstd-eye'), add = document.getElementById('zm-fillstd-add'), hex = document.querySelector('#panel-right [data-sec="fill"] .prop-color-hex');
    return { eye: eye ? vis(eye) : false, add: add ? { vis: vis(add), disabled: !!add.disabled } : null, hex: hex ? { vis: vis(hex), disabled: !!hex.disabled } : null, ds: Object.keys(t?.dataset || {}).slice(0, 12), fill: st.fill ?? t?.dataset.fill ?? '?' }; }, VIS);
  const a = await look(); console.log(`[e68 앞] ${JSON.stringify(a)}`);
  expect(!!(a.add && a.add.vis), `68 새 블럭 = 칠 없음(체커 · ＋ 보임) — 표본 전제 ${JSON.stringify(a)}`).toBe(true);
  expect.soft(a.eye, `★68 칠 없음 = 눈 없음 ${JSON.stringify(a)}`).toBe(false);
  await page.locator('#zm-fillstd-add').click(); await settle(page);
  const b = await look(); console.log(`[e68 ＋ 뒤] ${JSON.stringify(b)}`);
  expect.soft(b.eye, `★68 ＋ 뒤 눈 보임 ${JSON.stringify(b)}`).toBe(true);
  expect.soft(!!(b.hex && b.hex.vis && !b.hex.disabled), `★68 ＋ 뒤 색 칸 보임·산 ${JSON.stringify(b.hex)}`).toBe(true);
  await page.locator('#panel-right').screenshot({ path: test.info().outputPath('e68-fill.png') });
  expect(errs, errs.join(' | ')).toEqual([]);
});
