/* rp-243-img-backdrop-color-f5.dom.spec.js — #243 T2-15510-15 그림 칸 뒷배경 «색» 옵션(지디 · 현빈 GO) 빨 먼저 · 시험 손 f5 ≠ 고칠 손 s0fill · 앱 0 · train 93dd23780 위
 *   판정: 자리 = 카드·비교표 그림 칸 Fill 줄 · 기본 = 없음(투명 · 지금 꼴) · 새 저장 키
 *   ★기대 갈음 261216(s0fill 08b8b9b9f 샤샤 리뷰 판 · 지디): 카드 = Layout «Image background» 체크 줄 끝 견본 #cvb-imgbg-color(Fill 밖 · hex 0 · ✕ 0) · 비교표 = 줄 이름 «Image background»(cmp-imgbg-color-*)
 *   ① 카드·비교표 그림 칸 Fill 줄에 색 칸 ② 색 고르면 그림 뒤(contain 여백) 그 색 ③ 저장·다시 열기(serialize → applyProjectData) 같음
 *   ④ [지킴] 옛 문서(키 없음) 고르고 풀기 = 없음으로 읽힘 · 바이트 무변 ⑤ ⌘Z 한 칸 = 없음으로
 *   칸 id 는 짓지 않는다 — 블럭 패널(+ 그림 칸 고른 패널) Fill 절의 색 칸을 하나씩 #12ab34 로 쳐 보고 «contain 여백 색»이 바뀌는 칸을 찾음(없으면 ① 빨)
 *   [양성대조] 지금 있는 Fill 색 칸 = 제 몫이 바뀜(카드 글 바탕 textBg · 비교표 칼럼 배경 cmp-c0Bg)
 *   ★기대 갈음 261229(장부 FAMILY-ON-0916.md ⑩ · grade-in/rp243-onlyon2-ledger.md 8fe54e71 · 지디 판 · f3) — 켬 판만(표준 패널 .prop-std 있을 때) · 끔 판 기대 손 0 · 단언 수 그대로
 *     ⓐ 31 #cvb-imgbg-color = 같은 Design Layout 표준 줄 안에서 체크·견본 껍데기(.prop-row)만 갈림 → «같은 줄» = [data-rid="cvb-imgbg-toggle"] 줄 안
 *     ⓑ 43 #cmp-imgbg-color = Design Fill → Component 탭 Fill 절(special:Fill) 옮김 · 라벨 «Image fill»(카탈로그도 Image fill) → 칸 찾기 = Component 탭 그 절 hex · 라벨 = 표준 줄 [data-rid="cmp-imgbg-color"]
 *     색 적용·⌘Z·다시 열기 단언 = 기대 손 0(켬에서 처음 도는 단언 · 빨이면 회귀 후보로 넘김) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const GREEN = 'rgb(18, 171, 52)';

const png = (page) => page.evaluate(() => { const c = document.createElement('canvas'); c.width = 20; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#e02020'; g.fillRect(0, 0, 20, 200); return c.toDataURL('image/png'); });
/* contain 여백 한 점(그림 칸 왼쪽 끝 · 세로 가운데)에서 «처음 불투명 배경색» — 그림 칸·셀·열 순 */
const backdrop = (page, sel) => page.evaluate((s) => {
  const el = document.querySelector(s); if (!el) return null; el.scrollIntoView({ block: 'center' });
  const r = el.getBoundingClientRect(), x = r.left + 3, y = r.top + r.height / 2;
  for (const e of document.elementsFromPoint(x, y)) { const c = getComputedStyle(e).backgroundColor; const a = (c.match(/[\d.]+/g) || []).map(Number); if (a.length >= 3 && (a.length < 4 || a[3] > 0.01)) return { at: `${e.tagName}.${String(e.className).slice(0, 30)}`, color: c }; }
  return { at: null, color: 'none' };
}, sel);
const isOn = (page) => page.evaluate(() => !!document.querySelector('#panel-right .prop-std'));   /* 켬 판 = 표준 패널(장부 ⑩ 갈음은 여기만) */
const FILL_SEL = { off: '#panel-right .prop-section[data-sec="fill"] input.prop-color-hex', on: '#panel-right .prop-section[data-sec-state="special:Fill"]:not([data-sec-tab="design"]) input.prop-color-hex' };   /* ⓑ 켬 = Component 탭 Fill 절(special:Fill) */
let FILL = FILL_SEL.off;
const fillHexes = (page) => page.evaluate((q) => [...document.querySelectorAll(q)].filter((e) => e.id && e.getClientRects().length && e.getAttribute('aria-disabled') !== 'true' && !e.readOnly).map((e) => e.id), FILL);
async function typeHex(page, id, v) { const f = page.locator(`#${id}`); await f.scrollIntoViewIfNeeded(); await f.click(); await page.keyboard.press('Meta+a'); await page.keyboard.type(v); await page.keyboard.press('Enter'); await raf(page); }
/* 색 칸 하나씩 — 여백 색이 GREEN 되는 칸 찾기(아니면 ⌘Z 로 되돌림) */
async function findBackdropField(page, imgSel, reopen) {
  const tried = [];
  for (const id of await fillHexes(page)) {
    const tip0 = await page.evaluate(() => window.getHistoryTip?.().pos);
    await typeHex(page, id, '12ab34');
    const b = await backdrop(page, imgSel);
    tried.push(`${id}:${b?.color}`);
    if (b?.color === GREEN) return { id, tried };
    const tip1 = await page.evaluate(() => window.getHistoryTip?.().pos);
    if (tip1 !== tip0) { await page.keyboard.press('Meta+z'); await raf(page); }
    await reopen();
  }
  return { id: null, tried };
}

test.beforeEach(async ({ page }) => { await page.setViewportSize({ width: 1600, height: 1100 }); });

test('#243 카드 그림 칸 뒷배경 색 — Fill 줄 색 칸 · contain 여백 색 · 저장·다시 열기 · ⌘Z · [지킴] 옛 문서', async ({ page }) => {
  const errs = await bootApp(page); await page.evaluate(() => { window.addSection(); });
  const src = await png(page);
  const id = await page.evaluate((s) => { window.deselectAll(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection(sec);
    const pre = new Set(document.querySelectorAll('#canvas .canvas-block')); window.addCanvasBlock(); const b = [...document.querySelectorAll('#canvas .canvas-block')].find((e) => !pre.has(e));
    window.updateCanvasBlock(b.id, { patchCards: [{ index: 0, imgSrc: s, imgFit: 'contain' }] }); window.deselectAll(); return b.id; }, src);
  await raf(page);
  const IMG = `#${id} .cvb-card-img`;
  const b0 = await backdrop(page, IMG);
  console.log('CARD backdrop0', JSON.stringify(b0));
  expect(b0 && b0.color !== GREEN, '[전제] 카드 contain 여백 = 지금 꼴(초록 아님)').toBe(true);
  /* ④ 옛 문서 = 고르고 풀기만 바이트 무변 */
  const save0 = await page.evaluate(() => window.serializeProject());
  await page.evaluate((i) => { window.selectBlock?.(i); }, id); await raf(page); await page.evaluate(() => window.deselectAll()); await raf(page);
  expect.soft(await page.evaluate((a) => a === window.serializeProject(), save0), '[지킴] ④ 옛 문서(키 없음) 고르고 풀기 = 바이트 무변').toBe(true);
  /* [양성대조] 지금 Fill 색 칸(글 바탕) = 제 몫 바뀜 */
  const reopen = async () => { await page.evaluate((i) => { window.deselectAll(); window.selectBlock?.(i); }, id); await raf(page); await rpTab(page, 'design'); };
  await reopen();
  if (await page.evaluate(() => !!document.getElementById('cvb-textbg-hex'))) {
    const t0 = await page.evaluate((i) => document.getElementById(i).dataset.textBg ?? null, id);
    await typeHex(page, 'cvb-textbg-hex', '336699');
    expect(await page.evaluate((i) => document.getElementById(i).dataset.textBg, id), '[양성대조] 카드 글 바탕 칸 = textBg 바뀜').not.toBe(t0);
    await page.keyboard.press('Meta+z'); await raf(page); await reopen();
  }
  /* ① 기대 갈음(탑 261216 · s0fill 08b8b9b9f 샤샤 리뷰 판 · 지디 · 뜻 바뀜): 카드 색 칸 = Fill 절 밖 · Layout «Image background» 체크 줄 끝 견본 #cvb-imgbg-color(hex 칸 0 · ✕ 0) */
  const place = await page.evaluate(() => { const i = document.getElementById('cvb-imgbg-color'); if (!i) return null; const row = i.closest('.prop-std') ? i.closest('[data-rid="cvb-imgbg-toggle"]') : i.closest('.prop-row');   /* ⓐ 켬 = 표준 줄 안(장부 ⑩) · 끔 = 옛 .prop-row 그대로 */
    return { type: i.type, inFill: !!i.closest('.prop-section[data-sec="fill"]'), sameRowAsToggle: !!row && !!row.querySelector('#cvb-imgbg-toggle'), endSlot: i.closest('.prop-color-swatch')?.dataset.part ?? null,
      hexInRow: !!row?.querySelector('input.prop-color-hex'), clear: !!document.getElementById('cvb-imgbg-clear') }; });
  expect.soft(place, '★① 카드 = «Image background» 체크 줄 끝 견본 · Fill 밖 · hex 0 · ✕ 0').toEqual({ type: 'color', inFill: false, sameRowAsToggle: true, endSlot: 'end-slot', hexInRow: false, clear: false });
  let F = { id: null, tried: [] };
  if (place) {
    await page.evaluate(() => { const i = document.getElementById('cvb-imgbg-color'); i.value = '#12ab34'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }); await raf(page);
    F = { id: 'cvb-imgbg-color', tried: [`cvb-imgbg-color:${(await backdrop(page, IMG))?.color}`] };
  }
  console.log('CARD field', JSON.stringify(F));
  expect.soft(F.id, `★① 카드 «Image background» 견본 = 그림 뒤 색 칸(${JSON.stringify(F.tried)})`).not.toBe(null);
  if (F.id) {
    expect.soft((await backdrop(page, IMG)).color, '★② 색 고름 = contain 여백 그 색').toBe(GREEN);
    /* ⑤ ⌘Z 한 칸 = 없음 — 갈음(s0fill 가름 · 탑 261219 · 뜻 그대로): ③ 다시 열기(applyProjectData → clearHistory · 일부러 기록 비움) «앞»으로 옮김 · 뒤엔 되돌릴 칸이 없다 */
    await page.evaluate((i) => { window.selectBlock?.(i); }, id); await raf(page);
    await page.evaluate(() => document.activeElement?.blur()); await page.keyboard.press('Meta+z'); await raf(page);
    expect.soft((await backdrop(page, IMG)).color, '★⑤ ⌘Z 한 번 = 여백 색 처음 꼴').toBe(b0.color);
    await page.keyboard.press('Meta+Shift+z'); await raf(page);
    expect((await backdrop(page, IMG)).color, '[전제] ⌘⇧Z = 색 다시(③ 저장·다시 열기 장면)').toBe(GREEN);
    /* ③ 저장·다시 열기 */
    const keyed = await page.evaluate((i) => document.getElementById(i).dataset.cards, id);
    await page.evaluate(() => { window.deselectAll(); window.applyProjectData(JSON.parse(window.serializeProject())); }); await raf(page);
    expect.soft((await backdrop(page, IMG)).color, '★③ 저장·다시 열기 = 여백 색 그대로').toBe(GREEN);
    expect.soft(await page.evaluate((i) => document.getElementById(i)?.dataset.cards, id), '★③ 다시 연 카드 데이터 = 저장 전과 같음').toBe(keyed);
  }
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('#243 비교표 그림 칸 뒷배경 색 — Fill 줄 색 칸 · contain 여백 색 · 저장·다시 열기 · ⌘Z · [지킴] 옛 문서', async ({ page }) => {
  const errs = await bootApp(page); await page.evaluate(() => { window.addSection(); });
  const src = await png(page);
  const id = await page.evaluate((s) => { window.deselectAll(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection(sec);
    const pre = new Set(document.querySelectorAll('#canvas .comparison-block')); window.addComparisonBlock(); const b = [...document.querySelectorAll('#canvas .comparison-block')].find((e) => !pre.has(e));
    const cols = JSON.parse(b.dataset.cols); cols[1].rows[0] = { type: 'image', imgSrc: s, imgFit: 'contain' }; window.updateComparisonBlock(b.id, { cols }); window.deselectAll(); return b.id; }, src);
  await raf(page);
  const IMG = `#${id} .cmp-img:not(.cmp-img-empty)`;
  const b0 = await backdrop(page, IMG);
  console.log('CMP backdrop0', JSON.stringify(b0));
  expect(b0 && b0.color !== GREEN, '[전제] 비교표 contain 여백 = 지금 꼴(열 바탕)').toBe(true);
  const save0 = await page.evaluate(() => window.serializeProject());
  await page.evaluate((i) => { window.selectBlock?.(i); }, id); await raf(page); await page.evaluate(() => window.deselectAll()); await raf(page);
  expect.soft(await page.evaluate((a) => a === window.serializeProject(), save0), '[지킴] ④ 옛 문서(키 없음) 고르고 풀기 = 바이트 무변').toBe(true);
  let TAB = 'design';
  const reopen = async () => { await page.evaluate((i) => { window.deselectAll(); window.selectBlock?.(i); }, id); await raf(page); await rpTab(page, TAB); };
  await reopen();
  const ON = await isOn(page); if (ON) { TAB = 'component'; FILL = FILL_SEL.on; }   /* ⓑ 켬 = Component 탭 Fill 절(장부 ⑩) · 끔 = Design Fill 그대로 */
  /* [양성대조] 칼럼 배경 칸 = 칼럼 배경 바뀜 */
  if (await page.evaluate(() => !!document.getElementById('cmp-c0Bg-hex'))) {
    await rpTab(page, 'component');
    await typeHex(page, 'cmp-c0Bg-hex', '336699');
    expect(await page.evaluate((i) => JSON.parse(document.getElementById(i).dataset.cols)[0].bg, id), '[양성대조] 칼럼 1 배경 칸 = cols[0].bg 바뀜').toMatch(/336699/i);
    await page.keyboard.press('Meta+z'); await raf(page); await reopen();
  }
  let F = await findBackdropField(page, IMG, reopen);
  if (!F.id) {
    /* 그림 칸 고름 = 캔버스에서 그 칸 누름 → 칸 패널 */
    const reopenCell = async () => { await reopen(); const r = await page.evaluate((s) => { const e = document.querySelector(s); const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, IMG); await page.mouse.click(r.x, r.y); await raf(page); await rpTab(page, TAB); };
    await reopenCell();
    const F2 = await findBackdropField(page, IMG, reopenCell);
    F = { id: F2.id, tried: [...F.tried, ...F2.tried] };
  }
  console.log('CMP field', JSON.stringify(F));
  expect.soft(F.id, `★① 비교표 그림 칸 Fill 줄 = 그림 뒤 색 칸(쳐 본 칸 ${JSON.stringify(F.tried)})`).not.toBe(null);
  if (F.id) {
    /* ① 기대 갈음(탑 261216 · 08b8b9b9f): 비교표 줄 이름 = «Image background» · 칸 = cmp-imgbg-color-* */
    if (ON) expect.soft(await page.evaluate((fid) => ({ id: fid.startsWith('cmp-imgbg-color'), label: document.getElementById(fid)?.closest('[data-rid="cmp-imgbg-color"]')?.querySelector('.toplab, .lb')?.textContent.trim() ?? null }), F.id), '★① 켬 비교표 줄 «Image fill»(Component Fill 표준 줄 · 장부 ⑩) · cmp-imgbg-color-*').toEqual({ id: true, label: 'Image fill' });
    else expect.soft(await page.evaluate((fid) => ({ id: fid.startsWith('cmp-imgbg-color'), label: document.getElementById(fid)?.closest('.prop-color-row, .prop-row')?.querySelector('.prop-label')?.textContent.trim() ?? null }), F.id), '★① 비교표 줄 «Image background» · cmp-imgbg-color-*').toEqual({ id: true, label: 'Image background' });
    expect.soft((await backdrop(page, IMG)).color, '★② 색 고름 = contain 여백 그 색').toBe(GREEN);
    /* ⑤ 을 ③ 앞으로(카드와 같은 까닭 · 탑 261219) */
    await page.evaluate((i) => { window.selectBlock?.(i); }, id); await raf(page);
    await page.evaluate(() => document.activeElement?.blur()); await page.keyboard.press('Meta+z'); await raf(page);
    expect.soft((await backdrop(page, IMG)).color, '★⑤ ⌘Z 한 번 = 여백 색 처음 꼴').toBe(b0.color);
    await page.keyboard.press('Meta+Shift+z'); await raf(page);
    expect((await backdrop(page, IMG)).color, '[전제] ⌘⇧Z = 색 다시(③ 저장·다시 열기 장면)').toBe(GREEN);
    const keyed = await page.evaluate((i) => document.getElementById(i).dataset.cols, id);
    await page.evaluate(() => { window.deselectAll(); window.applyProjectData(JSON.parse(window.serializeProject())); }); await raf(page);
    expect.soft((await backdrop(page, IMG)).color, '★③ 저장·다시 열기 = 여백 색 그대로').toBe(GREEN);
    expect.soft(await page.evaluate((i) => document.getElementById(i)?.dataset.cols, id), '★③ 다시 연 비교표 데이터 = 저장 전과 같음').toBe(keyed);
  }
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
