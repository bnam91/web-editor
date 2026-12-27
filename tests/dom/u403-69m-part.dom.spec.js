/* U403 69m 다색 part-color 받는 자(지디 261227 (가) · 임자 탑-b prop-vector.js:52 · 대성 다리 69m · 탑)
 *   M1 깃발 켬 · 다색 69m: part-color 줄 보임·산(칸 std-empty 아님) · 색 2(vb-g1-hex) 바꿈 → SVG 에 그 색
 *   M2 다색 표는 저장·내보내기에 안 실림: 같은 블럭 깃발 켬 패널 연 뒤 vs 끔 다시 연 뒤 — 블럭 outerHTML·serializeProject() 같음
 *      (내보낸 HTML 은 exportHTMLFile 이 저장 창을 열어 못 부름 → 블럭 outerHTML 로 갈음 · 표가 블럭에 붙으면 둘 다 바뀜)
 *   ★음성 = blk52(68a9ee042 · 다색 69m part-color 줄 빈 채 숨음) — M1 빨이어야 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
const snap = (page) => page.evaluate(() => { const v = document.querySelector('#canvas .vector-block.selected') || document.querySelector('#canvas .vector-block');
  return { html: v?.outerHTML.replace(/\sclass="[^"]*"/, '') || '', ser: window.serializeProject().replace(/"(savedAt|updatedAt|ts|time)":\s*\d+/g, '') }; });

test('M 69m 다색 part-color 산 · 저장 안 실림', async ({ page }) => {
  test.setTimeout(90000); const errs = await boot(page); await openBlock(page, '69m');
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  const groups = await page.evaluate(() => { const v = document.querySelector('#canvas .vector-block.selected'); return (window.vectorPaintGroups?.(v) || []).length; });
  const row = await page.evaluate(() => { const vis = (e) => { const b = e?.getBoundingClientRect(); return !!b && b.width > 0 && b.height > 0; };
    const r = document.querySelector('#panel-right [data-rid="part-color"]'); const g1 = document.getElementById('vb-g1-hex');
    return { rid: !!r, ridVis: vis(r), allEmpty: !!r && [...r.querySelectorAll('[data-std-slot], .lslot')].length > 0 && [...r.querySelectorAll('[data-std-slot], .lslot')].every((s) => s.hasAttribute('data-std-empty')), g1: !!g1, g1Vis: vis(g1), g1InRow: !!r && !!g1 && r.contains(g1) }; });
  console.log(`[m69 켬] 색 무리 ${groups} · ${JSON.stringify(row)}`);
  expect(groups, '다색 장면(색 무리 ≥2)이어야 시험 뜻 있음').toBeGreaterThanOrEqual(2);
  expect.soft(row.ridVis && !row.allEmpty && row.g1Vis && row.g1InRow, `★M1 part-color 줄 보임·산·vb-g1 그 줄 안 ${JSON.stringify(row)}`).toBe(true);
  const on = await snap(page);   /* M2 먼저(편집·되돌림 전) — ⌘Z 덜 됨이 M2 를 거짓 빨로 만들지 않게 */
  const pc = await page.evaluate(() => { const v = document.querySelector('#canvas .vector-block.selected'); v.dataset.u403Probe = '1'; return true; }); const onP = await snap(page);
  await page.evaluate(() => { delete document.querySelector('#canvas .vector-block.selected').dataset.u403Probe; });
  console.log(`[m69 M2 양성] 블럭에 data 하나 붙이면 outerHTML 다름 ${onP.html !== on.html} · serialize 다름 ${onP.ser !== on.ser}`);
  expect(pc && onP.html !== on.html && onP.ser !== on.ser, 'M2 양성: 블럭에 붙은 표는 두 자 다 잡아야').toBe(true);
  const id = await page.evaluate(() => document.querySelector('#canvas .vector-block.selected')?.id || '');
  await page.evaluate((id) => { Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = false; }); window.selectBlock(id); }, id); await settle(page);
  const off = await snap(page);
  console.log(`[m69 저장] outerHTML 같음 ${on.html === off.html} (${on.html.length}/${off.html.length}) · serialize 같음 ${on.ser === off.ser} (${on.ser.length}/${off.ser.length})`);
  expect.soft(on.html, '★M2 블럭 outerHTML 켬 = 끔(표 안 실림)').toBe(off.html);
  expect.soft(on.ser === off.ser, `★M2 serializeProject 켬 = 끔 (${on.ser.length}/${off.ser.length})`).toBe(true);
  await page.evaluate((id) => { Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = true; }); window.selectBlock(id); }, id); await settle(page);
  await page.evaluate(() => document.querySelector('#panel-right [data-rp-tab="design"]')?.click()); await settle(page);
  if (row.g1Vis) { const l = page.locator('#vb-g1-hex'); await l.fill('12AB34'); await l.press('Enter'); await settle(page);
    const hit = await page.evaluate(() => { const v = document.querySelector('#canvas .vector-block.selected'); return /12ab34|rgb\(18, 171, 52\)/i.test(v?.innerHTML || ''); });
    console.log(`[m69 색 2 뒤] SVG 에 12ab34 = ${hit}`); expect.soft(hit, '★M1 색 2 → SVG 칠').toBe(true); }
  expect(errs, errs.join(' | ')).toEqual([]);
});
