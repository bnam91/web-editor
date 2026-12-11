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
const { rpTabFor } = require('./_comp-tab.js');   // ★⑥ ea9db622a f6 켬(0d3262457 · 현빈 13590) — #cmp-cell-cap = prop-comparison.js Cell special 절 = Component 탭 · FIX-QUEUE ⓐ·S
const capTab = async (page) => { await page.waitForSelector('#cmp-cell-cap', { state: 'attached', timeout: 3000 }); await rpTabFor(page, '#cmp-cell-cap', 'component'); };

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
  await capTab(page); await page.waitForSelector('#cmp-cell-cap', { timeout: 3000 });   // ① 옛 글 남은 그림 칸에서도 단추가 선다
  await page.click('#cmp-cell-cap');
  await page.waitForFunction(() => document.activeElement?.classList?.contains('cmp-img-txt'), null, { timeout: 3000 });
  expect(await page.evaluate(() => document.activeElement.textContent), '② 띠는 빈 채로(옛 글 미리 채움 0)').toBe('');
  await page.evaluate(() => document.activeElement.blur());
  await expect.poll(row, '손 안 대고 나가면 옛 글·cap 그대로(되살림 0 · 지우기 0)').toEqual(['b0', null]);
  expect(await capOf(page, 1, 0)).toEqual({ band: null, pad: false });
  await pickCell(page, 1, 0);
  await capTab(page); await page.waitForSelector('#cmp-cell-cap', { timeout: 3000 });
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
    try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); } finally { URL.createObjectURL = oC; URL.revokeObjectURL = oR; HTMLAnchorElement.prototype.click = oK; }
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

/* ── 3회차(지디 2회차 리뷰 261125) ── */
const r10 = async (page, c, r) => { const x = (await cols(page))[c].rows[r]; return { type: x.type, text: x.text, cap: x.cap ?? null, lines: x.lines ? x.lines.length : 0, imgSrc: !!x.imgSrc }; };
const openCap = async (page, c, r) => { await pickCell(page, c, r); await capTab(page); await page.waitForSelector('#cmp-cell-cap', { timeout: 3000 }); await page.click('#cmp-cell-cap'); await page.waitForFunction(() => document.activeElement?.classList?.contains('cmp-img-txt'), null, { timeout: 3000 }); };

test('K0 cmpCapOn·cmpCapShown 진리표(양성·음성)', async ({ page }) => {
  await setup(page, { cols: FIX });
  const t = await page.evaluate(() => {
    const on = window.cmpCapOn, sh = window.cmpCapShown;
    return { on: [1, true, '1', 0, false, '0', undefined, null, 2, 'yes'].map((v) => on({ cap: v })),
      shown: [{ type: 'image', cap: 1, text: 'a' }, { type: 'image', cap: 1, text: '  ' }, { type: 'image', text: 'a' }, { type: 'text', cap: 1, text: 'a' }, { type: 'image', cap: '1', text: 'a' }, null].map((r) => sh(r)) };
  });
  expect(t).toEqual({ on: [true, true, true, false, false, false, false, false, false, false], shown: [true, false, false, false, true, false] });
});

test('K10 보이던 아래 글을 띠에서 다 지우고 나감 = text "" · cap 걷힘 · ⌘Z 한 번에 NEW·cap 1', async ({ page }) => {
  const errs = await setup(page, { cols: FIX });
  const t = await (async () => { await pickCell(page, 2, 0); return page.waitForSelector(`${cellSel(2, 0)} .cmp-img-txt`); })();
  const b = await t.boundingBox(); await page.mouse.dblclick(b.x + b.width / 2, b.y + b.height / 2);
  await page.waitForFunction(() => document.activeElement?.classList?.contains('cmp-img-txt'), null, { timeout: 3000 });
  await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.press('Backspace');
  await page.evaluate(() => document.activeElement.blur());
  await expect.poll(() => r10(page, 2, 0)).toMatchObject({ type: 'image', text: '', cap: null });
  expect(await capOf(page, 2, 0)).toEqual({ band: null, pad: false });
  await page.evaluate(() => window.deselectAll()); await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => r10(page, 2, 0)).toMatchObject({ text: 'NEW', cap: 1 });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('K11 보이던 아래 글 칸에 빈 값 붙여넣기 = text "" · cap 걷힘(보이는 대로)', async ({ page }) => {
  await setup(page, { cols: FIX });
  await page.evaluate(() => { window._internalClipboardTime = 0; });
  await pickCell(page, 2, 0);
  expect(await pasteEv(page, '\tX')).toBe(true);   // (2,0)='' · (3,0) 밖 = 잘림
  await expect.poll(() => r10(page, 2, 0)).toMatchObject({ text: '', cap: null });
});

test('K12 ★데이터 — 줄 품은 그림 칸(cap 없음)에 빈 값 붙여넣기 = lines·text 그대로', async ({ page }) => {
  const F3 = JSON.parse(JSON.stringify(FIX));
  F3[1].rows[0] = { type: 'image', imgSrc: PX, imgFit: 'cover', text: '첫 줄 둘째 줄', lines: [{ type: 'body', text: '첫 줄' }, { type: 'body', text: '둘째 줄' }] };
  await setup(page, { cols: F3 });
  const before = await r10(page, 1, 0); expect(before.lines, '[전제] 줄 둘').toBe(2);
  await page.evaluate(() => { window._internalClipboardTime = 0; });
  await pickCell(page, 1, 0);
  expect(await pasteEv(page, '\tY')).toBe(true);
  await expect.poll(() => r10(page, 2, 0)).toMatchObject({ text: 'Y', cap: 1 });
  expect(await r10(page, 1, 0), '빈 값은 숨은 줄·글을 안 지운다').toEqual(before);
});

test('K13 칼럼·행 순서 바꿈 — cap 이 칸을 따라간다', async ({ page }) => {
  await setup(page, { cols: FIX });
  await page.evaluate(() => { const b = document.getElementById(window.__bid); window.cmpMoveCol(b, 2, 0); });
  await expect.poll(async () => { const c = await cols(page); return [c[0].rows[0].text, c[0].rows[0].cap ?? null]; }).toEqual(['NEW', 1]);
  await page.evaluate(() => { const b = document.getElementById(window.__bid); window.cmpMoveRow(b, 0, 3); });
  await expect.poll(async () => { const c = await cols(page); return [c[0].rows[2].text, c[0].rows[2].cap ?? null]; }).toEqual(['NEW', 1]);
  expect(await page.evaluate(() => [...document.querySelectorAll('#sB .comparison-block .cmp-img-txt')].map((e) => e.textContent))).toEqual(['NEW']);
});

test('K14 그림→글(칸 그림 빼기)→그림 — 글 칸으로 바꿀 때 cap 걷힘 · 다시 그림이면 숨김(이력 무관 한 규칙)', async ({ page }) => {
  await setup(page, { cols: FIX });
  await pickCell(page, 2, 0);
  await page.evaluate(() => window.cmpCellsSetImage(document.getElementById(window.__bid), false));
  await expect.poll(() => r10(page, 2, 0)).toMatchObject({ type: 'text', text: 'NEW', cap: null, imgSrc: true });
  const { clickCell } = require('./_cmpu-harness.js');
  await pickCell(page, 2, 0); await clickCell(page, 2, 1, ['Shift']);   // 둘 이상 = 빈 그림 칸으로(한 칸이면 파일 고르기 창)
  await page.waitForFunction(() => (window.cmpGetSelCells?.(document.getElementById(window.__bid)) || []).length === 2, null, { timeout: 3000 });
  await page.evaluate(() => window.cmpCellsSetImage(document.getElementById(window.__bid), true));
  await expect.poll(() => r10(page, 2, 0)).toMatchObject({ type: 'image', text: 'NEW', cap: null });
  expect(await capOf(page, 2, 0)).toEqual({ band: null, pad: false });
});

test('K15 띠 열고 손 안 대고 나감 = 되돌리기 칸 안 쌓임', async ({ page }) => {
  await setup(page, { cols: FIX });
  await openCap(page, 1, 0);
  const tip0 = await page.evaluate(() => window.getHistoryTip());   // ④ 는 blur 자리 — 여는 손(고르기·띠 열기)과 가른다
  await page.evaluate(() => document.activeElement.blur());
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const tip1 = await page.evaluate(() => window.getHistoryTip());
  expect([tip1.len, tip1.pos]).toEqual([tip0.len, tip0.pos]);
});

test('K16 Figma — 글 칸으로 되돌린 칸(imgSrc 남음) = 글 행(그림 아님)', async ({ page }) => {
  const F4 = JSON.parse(JSON.stringify(FIX)); F4[0].rows[1] = { type: 'text', text: '되돌린 글', imgSrc: PX, imgFit: 'cover' };
  await setup(page, { cols: F4 });
  const r = await page.evaluate(async () => { const j = await window.buildFigmaExportJSON(); const f = (o) => { if (!o || typeof o !== 'object') return null; if (o.type === 'comparison') return o; for (const v of Object.values(o)) { const x = f(v); if (x) return x; } return null; }; return f(j).cols[0].rows[1]; });
  expect(r).toEqual({ type: 'text', text: '되돌린 글' });
});

test('K17 API(updateComparisonBlock) — 새로 쓰는 그림+글 행 = cap 1 · cap:0 을 밝히면 없음 · 옛 문서 읽기(normalize)는 cap 안 붙임', async ({ page }) => {
  await setup(page, { cols: FIX });
  const r = await page.evaluate(() => {
    const b = document.getElementById(window.__bid); const cols = JSON.parse(b.dataset.cols);
    cols[0].rows[0] = { type: 'image', imgSrc: '', text: 'API 글' }; cols[0].rows[1] = { type: 'image', imgSrc: '', text: '끔', cap: 0 };
    const res = window.updateComparisonBlock(b.id, { cols });
    const now = JSON.parse(b.dataset.cols);
    return { ok: res?.ok, a: now[0].rows[0].cap ?? null, b: now[0].rows[1].cap ?? null, old: now[1].rows[0].cap ?? null };
  });
  expect(r).toEqual({ ok: true, a: 1, b: null, old: null });
});

/* ── 4회차(지디 3회차 리뷰 ❶❷) — 되쓰기 «안 바뀐 옛 칸» = 자리 말고 내용(같은 imgSrc·같은 글·키 없음)으로 · 한 번 맞춘 옛 칸은 다시 안 씀 ── */
const PX2 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
test('K18 ❶ API 로 행0 지우고 cols 통째 되쓰기 — 옮겨 간 옛 숨은 칸은 키 없음(숨은 글 안 드러남)', async ({ page }) => {
  const F5 = JSON.parse(JSON.stringify(COLS));
  F5[1].rows[0] = { type: 'image', imgSrc: PX, imgFit: 'cover', text: '옛A' }; F5[1].rows[1] = { type: 'image', imgSrc: PX, imgFit: 'cover', text: '옛B' };
  await setup(page, { cols: F5 });
  const r = await page.evaluate(() => {
    const b = document.getElementById(window.__bid); const cols = JSON.parse(b.dataset.cols);
    cols.forEach((c) => c.rows.splice(0, 1));   // AI 가 행 지울 때 흔한 길 — 읽고 지우고 통째 되쓰기
    const res = window.updateComparisonBlock(b.id, { cols });
    const now = JSON.parse(b.dataset.cols)[1].rows[0];
    return { ok: res?.ok, text: now.text, cap: now.cap ?? null, band: b.querySelectorAll('.cmp-img-txt').length };
  });
  expect(r).toEqual({ ok: true, text: '옛B', cap: null, band: 0 });
});
test('K19 ❷ 같은 자리 숨은 옛 A 를 API 가 «새 그림 + 같은 글 A» 로 = 새로 쓴 것 → cap 1(보임)', async ({ page }) => {
  const F6 = JSON.parse(JSON.stringify(COLS)); F6[1].rows[0] = { type: 'image', imgSrc: PX, imgFit: 'cover', text: 'A' };
  await setup(page, { cols: F6 });
  const r = await page.evaluate((px2) => {
    const b = document.getElementById(window.__bid); const cols = JSON.parse(b.dataset.cols);
    cols[1].rows[0] = { type: 'image', imgSrc: px2, imgFit: 'cover', text: 'A' };
    const res = window.updateComparisonBlock(b.id, { cols });
    const now = JSON.parse(b.dataset.cols)[1].rows[0];
    return { ok: res?.ok, cap: now.cap ?? null };
  }, PX2);
  expect(r).toEqual({ ok: true, cap: 1 });
});
