/* cmp-unify-m5-capkey.dom.spec.js — M⑴(QA 261125 · 지디 (나) 승인 · 새 키 하나 예외): 비교 그림 칸 «아래 글»은 row.cap = 1 일 때만 그린다.
 * 까닭: M5(0eae2cfb0)는 그림 칸에 글이 있으면 띠를 그렸다 → 옛 문서에서 «그림 칸으로 바꾸며 남겨 둔 글»이 갑자기 보이고 산출물로 샌다.
 *   키 = M5 «그림 아래 글 쓰기»(띠 고치기)만 쓴다 · 키 없으면 «안 그림»일 뿐 row.text 는 그대로(지우기 0).
 * 픽스처: 칼럼1 행0 = 옛 문서 꼴(그림 + 글 b0 · cap 없음) · 칼럼2 행0 = 새 꼴(그림 + 글 NEW · cap 1).
 *   K1 캔버스 — 옛 칸 띠 0(옛 바이트) · 새 칸 띠 NEW · 둘 다 글 데이터 그대로
 *   K2 저장 왕복(serializeProject → 다시 띄움 → applyProjectData) — 옛 칸 글 남음·띠 0 · 새 칸 cap 1·띠
 *   K3 «아래 글 쓰기»로 옛 칸에 글 → cap 1 · 띠 보임 · ⌘Z = cap 없음·띠 0 · ⌘⇧Z = 다시
 *   K4 복제(duplicateInPlace) · 붙여넣기(헤드리스 ⌘C/⌘V) — 키가 따라감
 *   K5 HTML 배송본(exportHTMLFile) — 옛 칸 글 안 그림 · 새 칸 글 그림
 *   K6 PNG 클론 길(export-image.js renderComponentsInClone 이 부르는 renderComparison 을 클론에) — 같은 규칙
 *   K7 Figma JSON(buildFigmaExportJSON) — 옛 칸 cap 없음(글은 실음) · 새 칸 cap 1 (렌더러 규칙 = 유닛 cmp-unify-m5-figma-caption F3)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/cmp-unify-m5-capkey.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { PX, COLS, setup, cellSel, pickCell, cols } = require('./_cmpu-harness.js');
const { bootApp } = require('./_root-harness.js');

const FIX = JSON.parse(JSON.stringify(COLS));
FIX[2].rows[0] = { type: 'image', text: 'NEW', imgSrc: PX, imgFit: 'cover', cap: 1 };
const capOf = (page, c, r) => page.evaluate(([c, r]) => { const el = document.querySelector(`#sB .comparison-block .cmp-row[data-col-idx="${c}"][data-row-idx="${r}"]`); const t = el?.querySelector('.cmp-img-txt'); return { band: t ? t.textContent : null, pad: /padding-bottom/.test(el?.getAttribute('style') || '') }; }, [c, r]);

test('K1 캔버스 — 옛 칸(cap 없음) 띠 0 · 새 칸(cap 1) 띠 · 글 데이터는 둘 다 그대로', async ({ page }) => {
  const errs = await setup(page, { cols: FIX });
  expect(await capOf(page, 1, 0), '옛 칸 = 옛 그림 바이트').toEqual({ band: null, pad: false });
  expect(await capOf(page, 2, 0), '새 칸 = 띠').toEqual({ band: 'NEW', pad: true });
  const m = await cols(page);
  expect([m[1].rows[0].text, m[1].rows[0].cap, m[2].rows[0].cap]).toEqual(['b0', undefined, 1]);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('K2 저장 왕복 — 옛 칸 글 남음·띠 0 · 새 칸 cap 1·띠', async ({ page }) => {
  await setup(page, { cols: FIX });
  const snap = await page.evaluate(() => window.serializeProject());
  await bootApp(page);
  await page.evaluate((d) => window.applyProjectData(JSON.parse(d)), snap);
  await page.waitForFunction(() => !!document.querySelector('#sB .comparison-block .cmp-row'), null, { timeout: 5000 });
  await page.evaluate(() => { window.__bid = document.querySelector('#sB .comparison-block').id; });
  const m = await cols(page);
  expect([m[1].rows[0].text, m[1].rows[0].cap, m[2].rows[0].text, m[2].rows[0].cap]).toEqual(['b0', undefined, 'NEW', 1]);
  expect(await capOf(page, 1, 0)).toEqual({ band: null, pad: false });
  expect(await capOf(page, 2, 0)).toEqual({ band: 'NEW', pad: true });
});

test('K3 패널 «그림 아래 글 쓰기» 단추(진짜 클릭) — 옛 글 칸에도 단추 보임 · 띠는 빈 채로 열림 · 손 안 대고 나가면 옛 글·cap 그대로 · 쓰면 cap 1 · ⌘Z/⌘⇧Z', async ({ page }) => {
  const errs = await setup(page, { cols: FIX });
  const row = async () => { const r = (await cols(page))[1].rows[0]; return [r.text, r.cap ?? null]; };
  await pickCell(page, 1, 0);
  await page.waitForSelector('#cmp-cell-cap', { timeout: 3000 });   // ① 옛 글 남은 그림 칸에서도 단추가 선다
  await page.click('#cmp-cell-cap');
  await page.waitForFunction(() => document.activeElement?.classList?.contains('cmp-img-txt'), null, { timeout: 3000 });
  expect(await page.evaluate(() => document.activeElement.textContent), '② 띠는 빈 채로(옛 글 미리 채움 0)').toBe('');
  await page.evaluate(() => document.activeElement.blur());
  await expect.poll(row, '손 안 대고 나가면 옛 글·cap 그대로(되살림 0 · 지우기 0)').toEqual(['b0', null]);
  expect(await capOf(page, 1, 0)).toEqual({ band: null, pad: false });
  await pickCell(page, 1, 0);
  await page.waitForSelector('#cmp-cell-cap', { timeout: 3000 });
  await page.click('#cmp-cell-cap');
  await page.waitForFunction(() => document.activeElement?.classList?.contains('cmp-img-txt'), null, { timeout: 3000 });
  await page.keyboard.type('쓴 글');
  await page.evaluate(() => document.activeElement.blur());
  await expect.poll(row).toEqual(['쓴 글', 1]);
  expect(await capOf(page, 1, 0)).toEqual({ band: '쓴 글', pad: true });
  await page.evaluate(() => window.deselectAll());
  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(row).toEqual(['b0', null]);
  expect(await capOf(page, 1, 0), '되돌리면 옛 칸 = 띠 0').toEqual({ band: null, pad: false });
  await page.keyboard.press('ControlOrMeta+Shift+z');
  await expect.poll(row).toEqual(['쓴 글', 1]);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('K4 복제·붙여넣기(헤드리스) — cap 따라감 · 옛 칸은 여전히 cap 없음', async ({ page }) => {
  const errs = await setup(page, { cols: FIX });
  const all = () => page.evaluate(() => [...document.querySelectorAll('#sB .comparison-block')].map((b) => { const c = JSON.parse(b.dataset.cols); return [c[1].rows[0].cap ?? null, c[2].rows[0].cap ?? null, b.querySelectorAll('.cmp-img-txt').length]; }));
  await page.evaluate(() => { window.selectBlock(window.__bid); window.duplicateInPlace(); });
  await expect.poll(all).toEqual([[null, 1, 1], [null, 1, 1]]);
  await page.evaluate(() => { window.deselectAll(); window.selectBlock(window.__bid); });
  await page.keyboard.press('ControlOrMeta+c'); await page.keyboard.press('ControlOrMeta+v');
  await expect.poll(async () => (await all()).length).toBe(3);
  expect(await all()).toEqual([[null, 1, 1], [null, 1, 1], [null, 1, 1]]);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('K5 HTML 배송본 — 옛 칸 글 안 그림 · 새 칸 글 그림', async ({ page }) => {
  await setup(page, { cols: FIX });
  const r = await page.evaluate(async () => {
    let blob = null; const oC = URL.createObjectURL, oR = URL.revokeObjectURL, oK = HTMLAnchorElement.prototype.click;
    URL.createObjectURL = (b) => { blob = b; return 'blob:__stub__'; }; URL.revokeObjectURL = () => {}; HTMLAnchorElement.prototype.click = function () {};
    try { await window.exportHTMLFile(); } finally { URL.createObjectURL = oC; URL.revokeObjectURL = oR; HTMLAnchorElement.prototype.click = oK; }
    const html = await blob.text();
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:-99999px;top:0;width:900px;height:1600px;border:0;'; document.body.appendChild(f);
    await new Promise((res) => { f.onload = res; f.srcdoc = html; });
    const d = f.contentDocument; const vis = (s) => [...d.querySelectorAll('.cmp-img-txt')].map((e) => e.textContent);
    return { caps: vis(), bodyHasB0: (d.body.innerText || '').includes('b0') };
  });
  expect(r).toEqual({ caps: ['NEW'], bodyHasB0: false });
});

test('K6 PNG 클론 길 — renderComparison(클론) = 같은 규칙', async ({ page }) => {
  await setup(page, { cols: FIX });
  const caps = await page.evaluate(() => {
    const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:-99999px;top:0;width:900px;'; document.body.appendChild(host);
    const cl = document.getElementById(window.__bid).cloneNode(true); host.appendChild(cl); window.renderComparison(cl);
    const out = [...cl.querySelectorAll('.cmp-img-txt')].map((e) => e.textContent); host.remove(); return out;
  });
  expect(caps).toEqual(['NEW']);
});

test('K7 Figma JSON — 옛 칸 cap 없음(글은 실음) · 새 칸 cap 1', async ({ page }) => {
  await setup(page, { cols: FIX });
  const rows = await page.evaluate(async () => {
    const j = await window.buildFigmaExportJSON();
    const find = (o) => { if (!o || typeof o !== 'object') return null; if (o.type === 'comparison') return o; for (const v of Object.values(o)) { const r = find(v); if (r) return r; } return null; };
    const c = find(j); return [c.cols[1].rows[0], c.cols[2].rows[0]].map((r) => ({ text: r.text, cap: r.cap ?? null }));
  });
  expect(rows).toEqual([{ text: 'b0', cap: null }, { text: 'NEW', cap: 1 }]);
});

const pasteEv = (page, text) => page.evaluate((t) => { const dt = new DataTransfer(); dt.setData('text/plain', t); const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }); document.dispatchEvent(ev); return ev.defaultPrevented; }, text);
test('K8 ⌘C/⌘V(헤드리스) — 복사 = 보이는 것만(숨은 옛 글 0) · 그림 칸에 글 붙이면 cap 1 로 보임 · 빈 값은 숨은 옛 글 안 지움', async ({ page }) => {
  const errs = await setup(page, { cols: FIX });
  const { clickCell } = require('./_cmpu-harness.js');
  await pickCell(page, 1, 0); await clickCell(page, 2, 0, ['Shift']);
  await page.waitForFunction(() => (window.cmpGetSelCells?.(document.getElementById(window.__bid)) || []).length === 2, null, { timeout: 3000 });
  await page.evaluate(() => { window._internalClipboardText = null; });
  await page.keyboard.press('ControlOrMeta+c');
  await page.waitForFunction(() => window._internalClipboardText != null, null, { timeout: 3000 });
  expect(await page.evaluate(() => window._internalClipboardText), '옛 칸(숨은 b0) = 빈 글 · 새 칸 = NEW').toBe('\tNEW');
  await page.evaluate(() => { window._internalClipboardTime = 0; });   // 헤드리스엔 OS 클립보드가 없다 — 위 ⌘C 뒤 «바깥 복사가 더 새로움»을 밝힌다(clipboardPrefersInternal 이 안쪽 클립을 고르지 않게)
  await pickCell(page, 1, 0);
  expect(await pasteEv(page, '\tZ')).toBe(true);
  await expect.poll(async () => { const c = await cols(page); return [c[1].rows[0].text, c[1].rows[0].cap ?? null, c[2].rows[0].text, c[2].rows[0].cap ?? null]; }, '빈 값 = 숨은 옛 글 그대로 · Z = 보이는 칸 덮음').toEqual(['b0', null, 'Z', 1]);
  await pickCell(page, 1, 0);
  expect(await pasteEv(page, '붙인 글\t')).toBe(true);
  await expect.poll(async () => { const r = (await cols(page))[1].rows[0]; return [r.text, r.cap ?? null]; }).toEqual(['붙인 글', 1]);
  expect(await capOf(page, 1, 0), '붙인 글은 보인다(알림과 같게)').toEqual({ band: '붙인 글', pad: true });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('K9 cap 값이 true·"1" 이어도 같은 규칙 — 캔버스 = Figma JSON(cap 1)', async ({ page }) => {
  const F2 = JSON.parse(JSON.stringify(FIX)); F2[1].rows[0].cap = true; F2[2].rows[0].cap = '1';
  await setup(page, { cols: F2 });
  const shown = await page.evaluate(() => [...document.querySelectorAll('#sB .comparison-block .cmp-img-txt')].map((e) => e.textContent));
  const caps = await page.evaluate(async () => { const j = await window.buildFigmaExportJSON(); const find = (o) => { if (!o || typeof o !== 'object') return null; if (o.type === 'comparison') return o; for (const v of Object.values(o)) { const r = find(v); if (r) return r; } return null; }; const c = find(j); return [c.cols[1].rows[0].cap ?? null, c.cols[2].rows[0].cap ?? null]; });
  expect({ shown, caps }).toEqual({ shown: ['b0', 'NEW'], caps: [1, 1] });
});
