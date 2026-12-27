/* rp-cmp-col-color-labels-en-f4.dom.spec.js — 비교표(43) 칼럼 색 칸 보이는 라벨 영어(지디 261220 · LABEL-DISAMBIG X41·X42·X38 · 대성 번호 곧)
 *   R1 칼럼마다 Fill 쪽 색 줄 넷 라벨 = «Header fill» · «Header text color» · «Fill» · «Text color»(prop-comparison.js 104~112 · 옛 헤더 배경·헤더 글자·배경·텍스트)
 *   R2 그 색 줄들(.prop-color-row) 보이는 라벨 한글 0
 *   R3 #416 넓힘(지디) — 칼럼 이름 줄 «칼럼 N» → «Column N» · 헤더 색 «초기화» 단추 글 → «Reset»
 *   R4 #416 넓힘 — 블럭 고른 비교표 패널(Design·Component 두 탭) 보이는 글(라벨·단추 글) 한글 0 · title 은 #393 몫 단언 0
 *   R5 #416 낱말(지디 OK · f9 표) — 칸 고른 패널(글 칸 하나 · 그림 칸 하나 · 글+그림 두 칸) Design·Component 보이는 글 한글 0 + 대표 이름(Text color · Make text cell · Fill/Fit)
 *   R6 #416 덧(탑 판 · 지디 (가)) — 비교 칸 우클릭 넷: 칸 그림 넣기 = Add image · 칸 그림 빼기 = Make text cell · 이미지 교체 = Replace image · 이미지 삭제 = Remove image(id 그대로)
 *   K  칸 id 그대로(cmp-c{i}HdBg·HdText·Bg·Text) — 낱말만 바뀜
 * title «헤더 색 초기화…» = #393 몫 → 단언 0. 바탕 train 365503f41: R1·R2 빨 · K 초. ⛔앱 손 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'cmpS'; window.deselectAll(); window.selectSection(sec);
    window.addComparisonBlock({}); window.__blk = [...sec.querySelectorAll('.comparison-block')].pop();
    window.__blk.scrollIntoView({ block: 'center' }); window.showComparisonProperties(window.__blk);
  });
  await page.waitForFunction(() => !!document.getElementById('cmp-c0HdBg-color'), null, { timeout: 5000 });
  return errs;
}

test('R1+R2+K 비교표 칼럼 색 줄 라벨 = Header fill · Header text color · Fill · Text color · 한글 0', async ({ page }) => {
  await page.setViewportSize({ width: 1700, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'cmpS'; window.deselectAll(); window.selectSection(sec);
    window.addComparisonBlock({}); window.__blk = [...sec.querySelectorAll('.comparison-block')].pop();
    window.__blk.scrollIntoView({ block: 'center' }); window.showComparisonProperties(window.__blk);
  });
  await page.waitForFunction(() => !!document.getElementById('cmp-c0HdBg-color'), null, { timeout: 5000 });
  const r = await page.evaluate(() => {
    const cols = window.getComparisonCols(window.__blk.dataset).length;
    const per = [...Array(cols).keys()].map((i) => ['HdBg', 'HdText', 'Bg', 'Text'].map((k) => {
      const f = document.getElementById(`cmp-c${i}${k}-color`); const row = f?.closest('.prop-color-row');
      return { id: !!f, label: row?.querySelector('.prop-label')?.textContent.trim() ?? null };
    }));
    const allLabels = [...document.querySelectorAll('[id^="cmp-c"][id$="-color"]')].map((f) => f.closest('.prop-color-row')?.querySelector('.prop-label')).filter(Boolean).map((l) => l.textContent.trim());
    return { cols, per, allLabels };
  });
  expect(r.cols, '[전제] 칼럼 ≥2').toBeGreaterThanOrEqual(2);
  expect(r.per.flat().every((x) => x.id), 'K 칸 id 그대로(cmp-c{i}HdBg·HdText·Bg·Text)').toBe(true);
  expect(r.per.map((c) => c.map((x) => x.label)), 'R1 ★칼럼마다 라벨 넷 = Header fill · Header text color · Fill · Text color')
    .toEqual(r.per.map(() => ['Header fill', 'Head text', 'Fill', 'Text color']));   // ★기대 갈음(지디 261227 16 갈래 (가) · b14d25e1): «Header text color» → 라벨 «Head text» + 긴 말 title(1f861932a · labels short_en 과 한 말 · 깃발 밖) · 칸 cmp-c{i}HdText 그대로
  expect(r.allLabels.filter((t) => /[\uac00-\ud7a3]/.test(t)), 'R2 ★칼럼 색 줄 보이는 라벨 한글 0').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R3 #416 비교표 칼럼 이름 줄 = Column N · 헤더 색 단추 글 = Reset', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(() => {
    const cols = window.getComparisonCols(window.__blk.dataset).length;
    const names = [...Array(cols).keys()].map((i) => document.getElementById(`cmp-c${i}HdBg-color`)?.closest('.prop-color-row')?.previousElementSibling?.querySelector('.prop-label')?.textContent.trim().replace(/\s*★$/, '') ?? null);
    const resets = [...document.querySelectorAll('#panel-right .cmp-hd-color-clear')].map((b) => b.textContent.trim());
    return { cols, names, resets };
  });
  expect(r.resets.length, '[전제] 칼럼마다 헤더 색 단추').toBe(r.cols);
  expect(r.names, 'R3 ★칼럼 이름 줄 = Column N').toEqual(r.names.map((_, i) => `Column ${i + 1}`));
  expect(r.resets, 'R3 ★헤더 색 단추 글 = Reset').toEqual(r.resets.map(() => 'Reset'));
  expect(errs, errs.join(' | ')).toEqual([]);
});

const koText = (page) => page.evaluate(() => {
  const out = []; const w = document.createTreeWalker(document.getElementById('panel-right'), NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { const t = n.textContent.trim(); const el = n.parentElement;
    if (!t || !/[\uac00-\ud7a3]/.test(t) || !el || el.closest('script,style,template,option') || !el.getClientRects().length) continue;
    out.push(`${el.id || el.className || el.tagName}: ${t.slice(0, 40)}`); }
  return out;
});

test('R4 #416 블럭 고른 비교표 패널 보이는 글 한글 0(Design·Component · title 제외)', async ({ page }) => {
  const errs = await scene(page);
  const ko = () => koText(page);
  const all = [];
  for (const tab of ['design', 'component']) { await rpTab(page, tab); for (const x of await ko()) all.push(`[${tab}] ${x}`); }
  expect([...new Set(all)], 'R4 ★패널 보이는 글 한글 0').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
test('R5 #416 칸 고른 패널(글 칸 · 그림 칸 · 두 칸) 보이는 글 한글 0 + 대표 이름', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate((png) => { const el = window.__blk;
    window.updateComparisonBlock(el.id, { cols: [{ title: 'A', rows: [{ type: 'text', text: 'a0' }, { type: 'image', imgSrc: png, text: '' }] }, { title: 'B', rows: [{ type: 'text', text: 'b0' }, { type: 'text', text: 'b1' }] }] }); }, PNG);
  const pick = (cells) => page.evaluate((cells) => { const el = window.__blk; window.deselectAll(); window.selectBlock?.(el.id); el.classList.add('selected');
    window.cmpSetSelCells(el, cells.map(([c, r]) => ({ colIdx: c, rowIdx: r })), null, null); window.showComparisonProperties(el); }, cells);
  const txt = (sel) => page.evaluate((s) => [...document.querySelectorAll(`#panel-right ${s}`)].map((e) => e.textContent.trim()), sel);
  const all = []; const names = {};
  for (const [k, cells] of [['text', [[0, 0]]], ['image', [[0, 1]]], ['two', [[0, 0], [0, 1]]]]) {
    await pick(cells);
    await page.waitForFunction(() => (window.cmpGetSelCells?.(window.__blk) || []).length > 0, null, { timeout: 3000 });
    for (const tab of ['design', 'component']) { await rpTab(page, tab); for (const x of await koText(page)) all.push(`[${k}/${tab}] ${x}`);
      if (k === 'text' && tab === 'design') names.textColor = (await page.evaluate(() => document.getElementById('cmpc-text-color')?.closest('.prop-color-row')?.querySelector('.prop-label')?.textContent.trim() ?? null));
      if (k === 'image' && tab === 'component') { names.del = (await txt('#cmp-cell-img-del'))[0] ?? null; names.fit = await txt('[data-fit]'); } }
  }
  expect([...new Set(all)], 'R5 ★칸 고른 패널 보이는 글 한글 0').toEqual([]);
  expect(names.textColor, 'R5 ★글 칸 글자색 라벨 = Text color').toBe('Text color');
  expect(names.del, 'R5 ★그림 칸 하나 «그림 빼기» = Make text cell(지디 (가) 261220)').toBe('Make text cell');
  expect([...new Set(names.fit)].sort(), 'R5 ★맞춤 단추 = Fill · Fit').toEqual(['Fill', 'Fit']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('R6 #416 비교 칸 우클릭 넷 = Add image · Make text cell · Replace image · Remove image(id 그대로)', async ({ page }) => {
  const errs = await scene(page);
  const m = await page.evaluate(() => Object.fromEntries(['bcm-cmp-img', 'bcm-cmp-text', 'bcm-cmp-img-replace', 'bcm-cmp-img-del'].map((id) => [id, document.getElementById(id)?.textContent.replace(/\s+/g, ' ').trim() ?? null])));
  expect(m, 'R6 ★우클릭 메뉴 글').toEqual({ 'bcm-cmp-img': 'Add image', 'bcm-cmp-text': 'Make text cell', 'bcm-cmp-img-replace': 'Replace image', 'bcm-cmp-img-del': 'Remove image' });
  expect(errs, errs.join(' | ')).toEqual([]);
});
