/* golden0915-f5-31-card.dom.spec.js — 0.9.15 목표 패널 정답지 · simple-card · card-select · canvas(ctgt 31.tsv · f5 · 지디 261212 06:0x B)
 *   ★지금 앱(c249b77b9) = 빨강이 맞음(시험 먼저) · 고칠 곳 = LANE-IMPL-f5-0915.md §1 simple-card·card-select·canvas 줄
 *   근거 줄: 31:2 카드 항목 = Cell fill · Stroke color · Stroke weight(색 칸 = colorFieldHTML) + 그림 끝 슬롯 · 31:3 Image shape(Square/Circle) · 31:4 Description size
 *            31:5 Icon · 31:6 Label(예외 꼴) · 31:7 Card = Title color · Description color · 31:8 scope 칩 Title/Description · 31:9 Card fill · Fit = select Fill/Fit · 그림 넣기/빼기 = Card 머리 끝 슬롯
 *            31:10 canvas 층 줄 = 아이콘 SVG(▬·🖼·T 글자 0) + 그림 끝 슬롯 */
const { test, expect } = require('@playwright/test');
const G = require('./_golden0915.js');
const CLS = 'canvas-block';
const GIF = 'data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACw=';
/* 그림 든 카드 0 장면(dataset.cards[0].imgSrc · prop-simple-card.js:306·313) — GOLDEN-W-v28 #2·#4·#8 · 지디 261212 */
const CARD_IMG = "const cs = JSON.parse(b.dataset.cards || '[]'); if (!cs[0]) throw new Error('[전제] 카드 0 없음'); cs[0].imgSrc = '" + GIF + "'; b.dataset.cards = JSON.stringify(cs); ";
/* 이름 + aria 한 번에(W 법 · title 짧은 동사 · aria 동사+대상) */
const expectNameAria = async (page, sel, name, aria, why) => { await G.expectEndSlot(page, sel, name);
  expect.soft(await page.evaluate((s) => document.querySelector('#panel-right ' + s)?.getAttribute('aria-label'), sel), `${why} aria = ${aria}`).toBe(aria); };

test.describe('golden0915 31 simple-card(블럭 고름 · 카드 0번 펼침)', () => {
  const O = { then: 'window.showSimpleCardProperties(b, 0);' };
  test('G31-1 절 차례 = content → Icon → Label → Card', async ({ page }) => {
    const errs = await G.scene(page, 'addCanvasBlock()', CLS, O);
    await G.expectSecOrder(page, ['content', 'special:Icon', 'special:Label', 'special:Card'], ['content', 'special:Card']);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test('G31-2 카드 항목 — Cell fill · Stroke color · Stroke weight · 색 칸 = colorField · 그림 = 끝 슬롯', async ({ page }) => {
    await G.scene(page, 'addCanvasBlock()', CLS, O);
    await G.expectIds(page, ['#cvb-card-items']);
    const s = await page.evaluate(() => { const r = [...document.querySelectorAll('#cvb-card-items .prop-label')].filter((e) => e.getClientRects().length);
      const row = (t) => r.find((e) => e.textContent.trim() === t)?.closest('.prop-row, .prop-color-row');
      return { cell: !!row('Cell fill')?.querySelector('.prop-color-field'), stroke: !!row('Stroke color')?.querySelector('.prop-color-field'), weight: !!row('Stroke weight')?.querySelector('input[type="number"], .prop-icon-input') }; });
    expect(s, '카드 항목 줄 라벨 + 꼴').toEqual({ cell: true, stroke: true, weight: true });
    await G.expectEndSlot(page, '#cvb-card-0-img-pick', null);
  });
  test('G31-12 카드 항목 이름(PREBAKE · T40 · V-IMGPICK ①) — imgPickRow 빈 장면 고르기 끝 슬롯 title «Choose» · aria «Choose image»', async ({ page }) => {
    await G.scene(page, 'addCanvasBlock()', CLS, O);
    await expectNameAria(page, '#cvb-card-0-img-pick', 'Choose', 'Choose image', '31:2 빈 그림');   // GOLDEN-W-v28 #2 · 지디 261212(빈 = title Choose · aria Choose image)
    expect.soft(await page.evaluate((s) => [...s].map((id) => { const e = document.querySelector('#panel-right #' + id); return e ? { id, dis: e.getAttribute('aria-disabled'), title: e.getAttribute('title') } : { id, none: true }; }), ['cvb-card-0-img-del']), '31:2 빈 그림 = − 있음 · aria-disabled · title «No image»(지디 261213 빈 − 판정 · S1c 부품)').toEqual([{ id: 'cvb-card-0-img-del', dis: 'true', title: 'No image' }]);
  });
  test('G31-13 그림 든 카드(31:2 · GOLDEN-W-v28 #2·#8) — ⇄ title «Replace» · aria «Replace image» · − title «Remove» · aria «Remove image»', async ({ page }) => {
    await G.scene(page, 'addCanvasBlock()', CLS, { then: CARD_IMG + O.then });
    await expectNameAria(page, '#cvb-card-0-img-swap', 'Replace', 'Replace image', '31:2 ⇄');
    await expectNameAria(page, '#cvb-card-0-img-del', 'Remove', 'Remove image', '31:2 −(W8)');
  });
  test('G31-3 content — Image shape(Square/Circle) · Description size · Card — Title color · Description color', async ({ page }) => {
    await G.scene(page, 'addCanvasBlock()', CLS, O);
    await G.expectRowLabel(page, '#cvb-img-shape-group', 'Shape');   // v2.6.2 잘림 → 짧은 낱말(지디 01:5x)
    await G.expectFullName(page, 'cvb-img-shape-group', 'Image shape');
    expect(await page.evaluate(() => [...document.querySelectorAll('#cvb-img-shape-group button')].map((b) => b.getAttribute('title'))), '모양 단추 title').toEqual(['Square', 'Circle']);
    await G.expectRowLabel(page, '#cvb-desc-number', 'Body size');   // v2.6.2 잘림 → 짧은 낱말(지디 01:5x)
    await G.expectFullName(page, 'cvb-desc-number', 'Description size');
    await G.expectLabels(page, 'special:Card', ['Title color', 'Body color']);   // v2.6.2 잘림 → 짧은 낱말(지디 01:5x)
    await G.expectFullName(page, 'cvb-desc-color-hex', 'Description color');
    await G.expectNoHangul(page);
  });
});

test.describe('golden0915 31 simple-card 카드 항목 머리(v2.6 눈검사 · typo v26-31.png · 261212)', () => {
  const O = { then: 'window.showSimpleCardProperties(b, 0);', wait: '#cvb-card-items' };
  test('G31-9 항목 머리 «Card 1» 영어 한 줄(세로 꺾임 0) · 항목 안 한글 0(«카드 N»·«테두리»·«카드 제목» 0)', async ({ page }) => {
    await G.scene(page, 'addCanvasBlock()', CLS, O);
    const s = await page.evaluate(() => {
      const box = document.getElementById('cvb-card-items'); if (!box) return { pre: false };
      const vis = (e) => e.getClientRects().length > 0;
      const head = [...box.querySelectorAll('*')].find((e) => vis(e) && e.children.length === 0 && e.textContent.trim() === 'Card 1');
      let lines = 0; if (head) { const r = document.createRange(); r.selectNodeContents(head); lines = new Set([...r.getClientRects()].map((q) => Math.round(q.top))).size; }
      const tw = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); const han = []; let n;
      while ((n = tw.nextNode())) { const t = n.nodeValue.trim(); if (t && /[ㄱ-ㆎ가-힣]/.test(t) && n.parentElement && vis(n.parentElement)) han.push(t); }
      return { pre: true, head: !!head, lines, han };
    });
    expect(s.pre, '[전제] #cvb-card-items 있음').toBe(true);
    expect(s.head, '항목 머리 글 «Card 1»(영어 · 옛 «카드 1» 0)').toBe(true);
    expect(s.lines, '«Card 1» 한 줄(세로 꺾임 0)').toBe(1);
    expect(s.han, '카드 항목 안 보이는 한글 0').toEqual([]);
  });
});

test.describe('golden0915 31 card-select(카드 0번 고름)', () => {
  const O = { then: "const need = (n) => { if (typeof window[n] !== 'function') throw new Error(`[전제] window.${n} 없음 — 고르는 길 바뀜(까닭 틀린 빨 막음)`); }; need('cvbCardPick'); need('showSimpleCardProperties'); window.cvbCardPick(b, 0, { metaKey: false, shiftKey: false, ctrlKey: false }); window.showSimpleCardProperties(b);", wait: '#cvbsel-bg-hex' };   // XREVIEW s0fill ③ — ?. 걷음(없으면 throw)
  test('G31-4 절 차례 = content → Card · scope 칩 Title/Description', async ({ page }) => {
    const errs = await G.scene(page, 'addCanvasBlock()', CLS, O);
    await G.expectSecOrder(page, ['content', 'special:Card']);
    expect(await page.evaluate(() => [...document.querySelectorAll('#cvbsel-scope [data-scope]')].map((b) => b.textContent.trim())), 'scope 칩 글').toEqual(['Title', 'Description']);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test('G31-10 scope 칩 줄 라벨 «Target»(31:8 · X10 · v2.6 눈검사 «—» 0) · 칩 값 Title · Description(X22·X25)', async ({ page }) => {
    await G.scene(page, 'addCanvasBlock()', CLS, O);
    await G.expectIds(page, ['#cvbsel-scope']);
    await G.expectRowLabel(page, '#cvbsel-scope', 'Target');
    expect(await page.evaluate(() => [...document.querySelectorAll('#cvbsel-scope [data-scope]')].map((b) => b.textContent.trim())), '31:8 값 «Title · Description»').toEqual(['Title', 'Description']);
  });
  test('G31-5 Card — Card fill · Fit = select Fill/Fit · 그림 고르기/빼기 = imgPickRow 줄 안 끝 슬롯', async ({ page }) => {
    await G.scene(page, 'addCanvasBlock()', CLS, O);
    await G.expectRowLabel(page, '#cvbsel-bg-hex', 'Card fill');
    await G.expectSelect(page, '#cvbsel-fit', ['Fill', 'Fit']);
    await G.expectRowLabel(page, '#cvbsel-fit', 'Fit');
    await G.expectRowLabel(page, '#cvbsel-size', 'Title size');   // 31:9 · XREVIEW ② 라벨 덧(scope 제목)
    await page.locator('#cvbsel-scope [data-scope="desc"]').click(); await G.raf(page);
    await G.expectRowLabel(page, '#cvbsel-size', 'Body size');   // 31:9 · scope 설명 · v2.6.2 잘림 → 짧은 낱말(지디 01:5x)
    await G.expectFullName(page, 'cvbsel-size', 'Description size');
    await expectNameAria(page, '#cvbsel-img-pick', 'Choose', 'Choose image', '31:9 빈 그림');   // GOLDEN-W-v28 #4 · 지디 261212
    await G.expectEndSlot(page, '#cvbsel-img-del', 'Remove');   // 31:9 · W8 title 짧게
    expect.soft(await page.evaluate(() => document.querySelector('#panel-right #cvbsel-img-del')?.getAttribute('aria-label')), '31:9 그림 빼기 aria = Remove image(W8)').toBe('Remove image');
    await G.expectNoHangul(page);
  });
  test('G31-14 그림 든 카드 고름(31:9 · GOLDEN-W-v28 #4) — ⇄ title «Replace» · aria «Replace image»', async ({ page }) => {
    await G.scene(page, 'addCanvasBlock()', CLS, { then: CARD_IMG + O.then });
    await expectNameAria(page, '#cvbsel-img-swap', 'Replace', 'Replace image', '31:9 ⇄');
    await expectNameAria(page, '#cvbsel-img-del', 'Remove', 'Remove image', '31:9 −(W8)');
  });
});

test.describe('golden0915 31 simple-card Icon·Label 켬(아이콘 카드 · 라벨 위+아래 · XREVIEW ① 31:5·31:6)', () => {
  const O = { then: "const need = (n) => { if (typeof window[n] !== 'function') throw new Error(`[전제] window.${n} 없음 — 고르는 길 바뀜(까닭 틀린 빨 막음)`); }; need('showSimpleCardProperties'); b.dataset.iconMode = 'true'; b.dataset.labelPos = 'both'; window.showSimpleCardProperties(b, 0);", wait: '#cvb-icon-color-hex' };
  test('G31-7 Icon — Icon color · Icon fill · 투명 = 같은 줄(칸 없앰 0)', async ({ page }) => {
    const errs = await G.scene(page, 'addCanvasBlock()', CLS, O);
    await G.expectSecOrder(page, ['content', 'special:Icon', 'special:Label', 'special:Card'], ['content', 'special:Icon', 'special:Label', 'special:Card']);
    await G.expectIds(page, ['#cvb-icon-color-hex', '#cvb-iconbg-hex', '#cvb-iconbg-transparent-btn']);
    await G.expectLabels(page, 'special:Icon', ['Color', 'Fill']);   // v2.6.2 잘림 → 짧은 낱말(지디 01:5x)
    await G.expectRowLabel(page, '#cvb-icon-color-hex', 'Color');
    await G.expectRowLabel(page, '#cvb-iconbg-hex', 'Fill');
    await G.expectFullName(page, 'cvb-icon-color-hex', 'Icon color');
    await G.expectFullName(page, 'cvb-iconbg-hex', 'Icon fill');
    expect(await page.evaluate(() => { const t = document.getElementById('cvb-iconbg-transparent-btn'), h = document.getElementById('cvb-iconbg-hex');
      return !!t && !!h && t.closest('.prop-row, .prop-color-row') === h.closest('.prop-row, .prop-color-row'); }), '투명(«없음») = Icon fill 줄 안(31:5 colorRow empty)').toBe(true);
    await G.expectNoHangul(page);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test('G31-8 Label — Label fill · Top label fill · 위 라벨 지움 = ✕ 끝 슬롯', async ({ page }) => {
    await G.scene(page, 'addCanvasBlock()', CLS, O);
    await G.expectIds(page, ['#cvb-text-bg-raw', '#cvb-text-bg-top-raw', '#cvb-text-bg-top-clear']);
    await G.expectLabels(page, 'special:Label', ['Label fill', 'Top fill']);   // v2.6.2 잘림 → 짧은 낱말(지디 01:5x)
    await G.expectRowLabel(page, '#cvb-text-bg-raw', 'Label fill');
    await G.expectRowLabel(page, '#cvb-text-bg-top-raw', 'Top fill');
    await G.expectFullName(page, 'cvb-text-bg-top-raw', 'Top label fill');
    await expectNameAria(page, '#cvb-text-bg-top-clear', 'Clear', 'Clear top label fill', '31:27 ✕(W3 · 물려받음으로)');   // GOLDEN-W-v28 #5 · 지디 261212
  });
});

test.describe('golden0915 31 canvas(층 셋 · 심플 카드 아님)', () => {
  const ADD = "addCanvasBlock({ layers: [{ type: 'shape', color: '#cccccc' }, { type: 'image', src: '' }, { type: 'text', text: 'T' }] })";
  test('G31-6 층 줄 — 아이콘 = SVG(글자·이모지 0) · 그림 고르기 = Image 층 imgPickRow 줄 안 끝 슬롯', async ({ page }) => {
    const errs = await G.scene(page, ADD, CLS);
    await G.expectIds(page, ['#cvb-layer-list']);
    const icons = await page.evaluate(() => [...document.querySelectorAll('#cvb-layer-list .cvb-layer-icon')].map((e) => ({ svg: !!e.querySelector('svg'), text: e.textContent.trim() })));
    expect(icons.length, '층 아이콘 3').toBe(3);
    expect(icons, '층 아이콘 = SVG · 글 0').toEqual(icons.map(() => ({ svg: true, text: '' })));
    await expectNameAria(page, '#cvb-layer-1-img-pick', 'Choose', 'Choose image', '31:10 Image 층 빈 그림');   // GOLDEN-W-v28 #6 · 지디 261212
    await G.expectNoHangul(page);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test('G31-11 층 목록 라벨 «Layers»(31:10 · E3 · v2.6 눈검사 «—» 0) — 목록 앞 · 같은 절 안 마지막 줄 라벨', async ({ page }) => {
    await G.scene(page, ADD, CLS);
    await G.expectIds(page, ['#cvb-layer-list']);
    const lab = await page.evaluate(() => { const l = document.getElementById('cvb-layer-list'), sec = l?.closest('.prop-section'); if (!sec) return null;
      const own = l.closest('.prop-row')?.querySelector(':scope > .prop-label'); if (own && own.getClientRects().length) return own.textContent.trim();
      const prev = [...sec.querySelectorAll('.prop-label')].filter((e) => e.getClientRects().length && !l.contains(e) && (e.compareDocumentPosition(l) & Node.DOCUMENT_POSITION_FOLLOWING));
      return prev.length ? prev[prev.length - 1].textContent.trim() : ''; });
    expect(lab, '[전제] #cvb-layer-list 가 절 안').not.toBeNull();
    expect(lab, '31:10 층 목록 줄 라벨 «Layers»(옛 «—»·빈 라벨 0)').toBe('Layers');
  });  test('G31-15 그림 든 Image 층(31:10 · GOLDEN-W-v28 #6·#7) — ⇄ «Replace»/aria «Replace image» · − = 그림 빼기 «Remove»/aria «Remove image» · 층 빼기 단추 0(0.9.14 앱 기능 0 = 안 그림)', async ({ page }) => {
    await G.scene(page, "addCanvasBlock({ layers: [{ type: 'shape', color: '#cccccc' }, { type: 'image', src: '" + GIF + "' }, { type: 'text', text: 'T' }] })", CLS);
    await expectNameAria(page, '#cvb-layer-1-img-swap', 'Replace', 'Replace image', '31:10 ⇄');
    await expectNameAria(page, '#cvb-layer-1-img-del', 'Remove', 'Remove image', '31:10 −(W8 · 그림만 뺌)');
    const rm = await page.evaluate(() => [...document.querySelectorAll('#cvb-layer-list button, #cvb-layer-list [role="button"]')].filter((e) => e.getClientRects().length)
      .map((e) => `${e.getAttribute('title') || ''}|${e.getAttribute('aria-label') || ''}`).filter((t) => /Remove|Delete/.test(t)));
    expect.soft(rm, '층 목록 안 빼기 = 그림 빼기 하나뿐(«Remove layer» 0 · 늘 안 되는 단추 안 그림)').toEqual(['Remove|Remove image']);
  });
});
