/* rp-379-icon-y-inserttext-f4 — #379 ICON-Y-INSERTTEXT-JUMPS-ZERO-01 빨(잠정 0.9.16 후보 · 갈래 A · 탑 261219 · 근거 인텔 hub-in/mikasa3/scopeT-cdp-6/ #235 곁 2/2 · 바탕 train 88e9ab515 · 앱 0)
 *   원문: Icon Y 칸에 글쇠 사건 없이 글만 넣는 길(CDP Input.insertText = 붙여넣기·IME 꼴)로 0 에서 «3» → Enter = 0 으로 튐(3 에서 5 는 됨)
 *   짐작: prop-text-wireup-align.js #235 고침 — «친 값» 표지 typed 가 진짜 keydown·paste 로만 섬 → insertText(진짜 input · keydown 0)는 끌기로 읽혀 자석 ±3 → 0
 *   R1 [빨] 칸 진짜 누름 → ⌘A → Input.insertText «3» → Enter = 칸 3 · dataset.itbDy 3
 *   K1 [대조] 같은 길 진짜 글쇠 «3»(keyboard.type) → Enter = 3 (#235 로 됨)
 *   K2 [대조] Input.insertText «10»(자석 밖) → Enter = 10 · 장면 = rp-235 그대로 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function boot(page) { await page.setViewportSize({ width: 1600, height: 1100 }); const errs = await bootApp(page); await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); }); await f2(page); return errs; }
const add = (page, fn, sel) => page.evaluate(({ fn, sel }) => { const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec); const b = new Set(document.querySelectorAll(sel)); new Function(fn)(); const e = [...document.querySelectorAll(sel)].find((x) => !b.has(x)); e.id = e.id || 'mX'; return e.id; }, { fn, sel });
async function clickId(page, id) { const p = await page.evaluate((i) => { const e = document.getElementById(i); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; /* 둘째 판(탐침 m3/p1): 왼위 근처 누름 = 아이콘글 패널 안 열림 → 가운데(미카사 판 그대로) */ }, id); await f2(page); await page.mouse.click(p[0], p[1]); await f2(page); }
/* 셋째 판(m3 r2 · 39/40 아이콘글 패널 안 열림): 아이콘글 = text-block.icon-text-block · 진짜 누름은 글 편집으로 들어가 패널이 빔 → 차림 = 앱 문 selectBlock + showTextProperties(재는 손 = 그 뒤 타자·읽기만) */
const openItb = (page, id) => page.evaluate((i) => { const e = document.getElementById(i); window.deselectAll(); window.selectBlock?.(i); window.showTextProperties?.(e); }, id);

async function putDy(page, v, how) {
  const errs = await boot(page); const id = await add(page, 'window.addIconTextBlock()', '#canvas .icon-text-block'); await openItb(page, id); await f2(page);
  for (const t of ['component', 'design']) { if (await page.locator('#panel-right #itb-dy-number').count() && await page.locator('#panel-right #itb-dy-number').isVisible()) break; await rpTab(page, t); await f2(page); }
  const f = page.locator('#panel-right #itb-dy-number'); await f.scrollIntoViewIfNeeded();
  const v0 = await f.inputValue();
  const c = await f.evaluate((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await page.mouse.click(c[0], c[1]); await f2(page);
  await page.keyboard.press('Meta+a'); await f2(page);
  if (how === 'insert') { const cdp = await page.context().newCDPSession(page); await cdp.send('Input.insertText', { text: v }); } else await page.keyboard.type(v);
  await f2(page);
  const before = await page.evaluate(() => ({ v: document.getElementById('itb-dy-number')?.value, act: document.activeElement?.id }));
  await page.keyboard.press('Enter'); await f2(page);
  const r = await page.evaluate((i) => ({ field: document.getElementById('itb-dy-number')?.value ?? null, ds: document.getElementById(i).dataset.itbDy ?? null }), id);
  return { errs, r, v0, before };
}
const pre = (x, v) => expect({ v0: x.v0, typedIn: x.before.v, focus: x.before.act }, '[전제] 처음 0 · 넣은 뒤 칸 글 · 초점 = Icon Y 칸').toEqual({ v0: '0', typedIn: v, focus: 'itb-dy-number' });
test('R1 [빨] #379 Icon Y ⌘A → insertText «3» → Enter = 3(0 으로 안 튐)', async ({ page }) => { const x = await putDy(page, '3', 'insert'); pre(x, '3'); expect(x.r, `#379 insertText «3» Enter 뒤(${JSON.stringify(x.r)})`).toEqual({ field: '3', ds: '3' }); expect(x.errs, x.errs.join(' | ')).toEqual([]); });
test('K1 [대조] Icon Y ⌘A → 진짜 글쇠 «3» → Enter = 3', async ({ page }) => { const x = await putDy(page, '3', 'type'); pre(x, '3'); expect(x.r, `[대조] 글쇠 «3»(${JSON.stringify(x.r)})`).toEqual({ field: '3', ds: '3' }); expect(x.errs, x.errs.join(' | ')).toEqual([]); });
test('K2 [대조] Icon Y ⌘A → insertText «10»(자석 밖) → Enter = 10', async ({ page }) => { const x = await putDy(page, '10', 'insert'); pre(x, '10'); expect(x.r, `[대조] insertText «10»(${JSON.stringify(x.r)})`).toEqual({ field: '10', ds: '10' }); expect(x.errs, x.errs.join(' | ')).toEqual([]); });
