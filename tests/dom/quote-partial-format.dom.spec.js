/* quote-partial-format.dom.spec.js — 372 QUOTE-PARTIAL-FORMAT-PARITY-01 (현빈 12173③)
 *   「인용구(quote)에서는 하이라이트가 일반 텍스트 블럭처럼 부분 선택영역만 안먹네.
 *    일반 타이포그라피절에서 처럼 효과처럼 바높이나 획위치 조절 가능하게 해야되는데」
 *
 * ★옛 꼴(331d195dc): 인용구 글 = dataset.text 평문 · H = 블럭 전체(dataset.highlight)만 ·
 *   편집 커밋(_quoteEndEdit)이 평문만 담는다(block-drag.js «c1-② 범위») ⇒ 고른 글자 서식이 다시 그릴 때 사라진다.
 * ★고침 꼴 = 모달 rp119 그대로(dataset.textHtml · sanitize 한 벌 · RETAIN_ON_PANEL_BLUR_SEL).
 *
 *   Q1  깨끗한 꼴 — BBB 고르고 H ⇒ BBB 만 span.tb-hl · textHtml 저장 · 다시 그려도 산다
 *   Q1h 현빈 데이터 꼴(proj_1796105305117 qt_hutg1_h5ok5ji 마크업 그대로) — «하세요» 고르고 H ⇒ 그 글자만
 *   Q2  H 켠 인용구 — 바 높이·획 위치 칸이 서고, 값이 획(--tb-hl-h · --tb-hl-y)에 먹고 저장된다
 *   Q3  무회귀 — textHtml 없는 옛 인용구는 옛 DOM 그대로(줄 = 텍스트 노드 하나)
 *   Q4  ②(탑 «다른 서식도 … 다른 칸만 고침») — B·I·U·S·점·글로우·글자색·크기·굵기·글꼴 각각:
 *       BBB 고르고 그 칸 ⇒ BBB 만 서식 · 블럭 전체 dataset 무변 · textHtml 저장 · 다시 그려도 산다
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js quote-partial-format
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const SEC = '<div class="section-block" id="sA" data-section="1" data-name="sA" style="background-color:#ffffff"><div class="section-hitzone"></div><div class="section-inner" id="inA"></div></div>';
/* 현빈 프로젝트 사본(proj_1796105305117) 의 인용구 마크업 그대로(id·dataset·인라인 무변) */
const HB_QUOTE = '<div class="row" id="row_hutg1_mfvm5sv" data-layout="stack" draggable="true"><div class="quote-block" id="qt_hutg1_h5ok5ji" data-type="quote" data-shape="heavy" data-layout="inline" data-mark-size="46" data-mark-color="#C9CDD4" data-gap="14" data-pre-on="1" data-post-on="1" data-font-size="36" data-text-color="#1B1D22" data-weight="400" data-align="center" data-mark-dy="0" data-v-align="middle" data-line-height="1.5" data-font-family="\'Pretendard\', sans-serif" data-text="본문 내용을 입력하세요." style="box-sizing: border-box; position: relative; display: grid; align-items: center; justify-content: center; grid-template-columns: auto minmax(0px, auto) auto; column-gap: 14px;"><span class="tb-qt-mark tb-qt-mark--pre" data-qt-mark="pre" style="font-size: 46px; color: rgb(201, 205, 212); line-height: 0.82; user-select: none; white-space: pre; flex: 0 0 auto; transform: translateY(0px);">❝</span><div class="tb-qt-body" style="min-width: 0px; display: flex; flex-direction: column; row-gap: 2px; align-items: center;"><div class="tb-qt-line" style="font-size: 36px; color: rgb(27, 29, 34); text-align: center; min-width: 0px; font-family: Pretendard, sans-serif; font-weight: 400; line-height: 1.5;">본문 내용을 입력하세요.</div></div><span class="tb-qt-mark tb-qt-mark--post" data-qt-mark="post" style="font-size: 46px; color: rgb(201, 205, 212); line-height: 0.82; user-select: none; white-space: pre; flex: 0 0 auto; transform: translateY(0px);">❞</span></div></div>';

async function setup(page, extra = '') {
  await page.setViewportSize({ width: 1600, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(([sec, extra]) => {
    const c = document.getElementById('canvas');
    c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', sec);
    if (extra) document.getElementById('inA').insertAdjacentHTML('beforeend', extra);
    window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
    document.getElementById('sA').classList.add('selected');
  }, [SEC, extra]);
  await page.waitForFunction(() => document.getElementById('sA')?.classList.contains('selected'));
  return errs;
}

const addQuote = (page, text) => page.evaluate((text) => {
  const before = new Set([...document.querySelectorAll('#canvas [id]')].map(e => e.id));
  document.getElementById('sA').classList.add('selected');
  window.addQuoteBlock({ text });
  const fresh = [...document.querySelectorAll('#canvas .quote-block')].filter(e => !before.has(e.id));
  return fresh.length ? fresh[fresh.length - 1].id : null;
}, text);

async function box(page, sel) {
  await page.locator(sel).first().scrollIntoViewIfNeeded();
  const b = await page.locator(sel).first().boundingBox();
  if (!b) throw new Error('no box: ' + sel);
  return b;
}
async function clickField(page, sel) {
  const b = await box(page, sel);
  await page.mouse.click(b.x + Math.min(12, b.width / 3), b.y + b.height / 2);
}
/* 블럭 고르고(한 번 누름) → 글 더블클릭 편집 → End 에서 왼쪽 skip 칸 → ⇧← n 칸 */
async function editAndSelect(page, id, skip, n) {
  const host = `#${id} .tb-qt-body`;
  const b = await box(page, host);
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await page.waitForFunction((id) => document.getElementById(id)?.classList.contains('selected') && !!document.getElementById('qt-typo-highlight-btn'), id);
  await page.mouse.dblclick(b.x + b.width / 2, b.y + b.height / 2);
  await page.waitForFunction((h) => document.querySelector(h)?.getAttribute('contenteditable') === 'true', host);
  /* 글 끝에 caret — ⛔'End' 는 «보이는 줄» 끝이라 현빈 꼴(36px 두 줄로 꺾임)에서 첫 줄 끝으로 갔다(빨강 1회 실측 «내용을») */
  await page.evaluate((h) => { const el = document.querySelector(h); const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let last = null; for (let n = w.nextNode(); n; n = w.nextNode()) last = n;
    const r = document.createRange(); r.setStart(last, last.nodeValue.length); r.collapse(true);
    const s = getSelection(); s.removeAllRanges(); s.addRange(r); }, host);
  for (let i = 0; i < skip; i++) await page.keyboard.press('ArrowLeft');
  for (let i = 0; i < n; i++) await page.keyboard.press('Shift+ArrowLeft');
  await page.waitForFunction((k) => getSelection().toString().length === k, n);
  return host;
}
async function premise(page, host, want) {
  const p = await page.evaluate((hs) => {
    const s = getSelection(); const h = document.querySelector(hs);
    return { str: s.toString(), inHost: !!h && h.contains(s.anchorNode) && h.contains(s.focusNode), ce: h && h.getAttribute('contenteditable') };
  }, host);
  expect(p, `전제: 인용구 글 편집 중 «${want}» 가 골라져 있어야 한다`).toEqual({ str: want, inHost: true, ce: 'true' });
}
const qtHl = (page, id) => page.evaluate((id) => {
  const b = document.getElementById(id); const body = b.querySelector('.tb-qt-body');
  return { text: body.textContent, spans: [...body.querySelectorAll('span.tb-hl')].map(s => s.textContent),
    whole: 'highlight' in b.dataset, html: /tb-hl/.test(b.dataset.textHtml || '') };
}, id);

test('Q1 깨끗한 꼴 — BBB 고르고 H ⇒ BBB 만 형광펜 · textHtml 저장 · 다시 그려도 산다', async ({ page }) => {
  const errs = await setup(page);
  const id = await addQuote(page, 'AAA BBB CCC'); expect(id).toBeTruthy();
  const host = await editAndSelect(page, id, 4, 3);
  await premise(page, host, 'BBB');
  await clickField(page, '#qt-typo-highlight-btn');
  await expect.poll(() => qtHl(page, id).then(x => x.spans.length), { timeout: 3000 }).toBeGreaterThan(0).catch(() => {});
  expect(await qtHl(page, id), '★고른 글자만').toEqual({ text: 'AAA BBB CCC', spans: ['BBB'], whole: false, html: true });
  await page.evaluate((id) => window.renderQuoteBlock(document.getElementById(id)), id);
  expect(await qtHl(page, id), '★다시 그린 뒤에도').toEqual({ text: 'AAA BBB CCC', spans: ['BBB'], whole: false, html: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('Q1h 현빈 데이터 꼴 — «하세요» 고르고 H ⇒ 그 글자만', async ({ page }) => {
  const errs = await setup(page, HB_QUOTE);
  const id = 'qt_hutg1_h5ok5ji';
  const host = await editAndSelect(page, id, 1, 3);
  await premise(page, host, '하세요');
  await clickField(page, '#qt-typo-highlight-btn');
  await expect.poll(() => qtHl(page, id).then(x => x.spans.length), { timeout: 3000 }).toBeGreaterThan(0).catch(() => {});
  expect(await qtHl(page, id), '★고른 글자만').toEqual({ text: '본문 내용을 입력하세요.', spans: ['하세요'], whole: false, html: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('Q2 H 켠 인용구 — 바 높이·획 위치 칸이 서고 획에 먹는다 · 저장', async ({ page }) => {
  const errs = await setup(page);
  const id = await addQuote(page, 'AAA BBB CCC');
  await page.evaluate((id) => { window.deselectAll(); window.selectBlock(id); }, id);
  await page.waitForFunction(() => !!document.getElementById('qt-typo-highlight-btn'));
  await clickField(page, '#qt-typo-highlight-btn');
  await page.waitForFunction(() => document.getElementById('qt-typo-highlight-btn')?.classList.contains('active'));
  const rows = await page.evaluate(() => ['qt-typo-hl-h-row', 'qt-typo-hl-y-row'].map(k => { const e = document.getElementById(k); return e ? getComputedStyle(e).display : null; }));
  expect(rows, '★바 높이·획 위치 칸이 보인다').toEqual(['flex', 'flex']);
  for (const [k, v] of [['#qt-typo-hl-h-num', '40'], ['#qt-typo-hl-y-num', '5']]) {
    await page.locator(k).fill(v); await page.locator(k).press('Enter');
  }
  await expect.poll(() => page.evaluate((id) => document.getElementById(id).dataset.hlY ?? null, id), { timeout: 3000 }).toBe('5');
  const got = await page.evaluate((id) => { const b = document.getElementById(id); const sp = b.querySelector('span.tb-hl');
    const cs = sp && getComputedStyle(sp);
    return { h: cs && cs.getPropertyValue('--tb-hl-h').trim(), y: cs && cs.getPropertyValue('--tb-hl-y').trim(), dh: b.dataset.hlH, dy: b.dataset.hlY }; }, id);
  expect(got, '★획에 먹고 dataset 에 산다').toEqual({ h: '40%', y: '5px', dh: '40', dy: '5' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('Q3 무회귀 — textHtml 없는 옛 인용구는 옛 DOM 그대로', async ({ page }) => {
  const errs = await setup(page, HB_QUOTE);
  const line = await page.evaluate(() => { const b = document.getElementById('qt_hutg1_h5ok5ji'); window.renderQuoteBlock(b);
    const l = b.querySelector('.tb-qt-line'); return { html: l.innerHTML, kids: l.childNodes.length, key: 'textHtml' in b.dataset }; });
  expect(line).toEqual({ html: '본문 내용을 입력하세요.', kids: 1, key: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* Q4 — 칸마다 { 누르는 법, 서식 요소 셀렉터, 그 요소들의 글자 } · 블럭 전체 키(DS)는 그대로여야 한다 */
const DS = ['bold', 'italic', 'underline', 'strike', 'dot', 'glow', 'textColor', 'fontSize', 'weight', 'fontFamily'];
const btn = (id) => async (page) => { await clickField(page, id); };
const num = (id, v) => async (page) => { await clickField(page, id); await page.locator(id).fill(v); await page.locator(id).press('Enter'); };
const FMT = [
  ['B', btn('#qt-typo-bold-btn'), 'b, strong', ['BBB']],
  ['I', btn('#qt-typo-italic-btn'), 'i, em', ['BBB']],
  ['U', btn('#qt-typo-underline-btn'), 'u', ['BBB']],
  ['S', btn('#qt-typo-strike-btn'), 's, strike', ['BBB']],
  ['점', btn('#qt-typo-dot-btn'), 'span.tb-dot', ['B', 'B', 'B']],
  ['글로우', btn('#qt-typo-glow-btn'), 'span.tb-glow', ['BBB']],
  ['글자색', num('#qt-textcol-hex', 'FF0000'), 'span[style*="color"]', ['BBB']],
  ['크기', num('#qt-typo-size-number', '50'), 'span[style*="font-size"]', ['BBB']],
  ['굵기', async (page) => { await page.locator('#qt-typo-font-weight').dispatchEvent('pointerdown'); await page.locator('#qt-typo-font-weight').selectOption('700'); }, 'span[style*="font-weight"]', ['BBB']],
  ['글꼴', async (page) => { await clickField(page, '#qt-typo-font-trigger');
    const it = page.locator('#qt-typo-font-list .font-item[data-value]:not([data-value=""])').first();
    await it.waitFor(); await it.click(); }, 'span[style*="font-family"]', ['BBB']],
];
const fmtOf = (page, id, sel) => page.evaluate(([id, sel, DS]) => {
  const b = document.getElementById(id); const body = b.querySelector('.tb-qt-body');
  return { text: body.textContent, got: [...body.querySelectorAll(sel)].map(e => e.textContent),
    ds: Object.fromEntries(DS.map(k => [k, b.dataset[k] ?? null])), html: !!b.dataset.textHtml };
}, [id, sel, DS]);
for (const [name, act, sel, want] of FMT) {
  test(`Q4 ${name} — BBB 고르고 ⇒ BBB 만 · 블럭 전체 무변 · 다시 그려도 산다`, async ({ page }) => {
    const errs = await setup(page);
    const id = await addQuote(page, 'AAA BBB CCC'); expect(id).toBeTruthy();
    const host = await editAndSelect(page, id, 4, 3);
    await premise(page, host, 'BBB');
    const ds0 = (await fmtOf(page, id, sel)).ds;
    await act(page);
    await expect.poll(() => fmtOf(page, id, sel).then(x => x.got.length), { timeout: 3000 }).toBeGreaterThan(0).catch(() => {});
    expect(await fmtOf(page, id, sel), `★${name}: 고른 글자만`).toEqual({ text: 'AAA BBB CCC', got: want, ds: ds0, html: true });
    await page.evaluate((id) => window.renderQuoteBlock(document.getElementById(id)), id);
    expect(await fmtOf(page, id, sel), `★${name}: 다시 그린 뒤에도`).toEqual({ text: 'AAA BBB CCC', got: want, ds: ds0, html: true });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
