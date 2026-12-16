/* rp-207-card-img-ratio-text-f5.dom.spec.js — #207 빨 먼저(현빈 «시안대로» GO · 지디 · 탑 261216 · train 갈래 A · f5 시험 손 · 고칠 손 s0fill · train 200ed8b5e 위 · 앱 0)
 *   시안 = 8910 /proposals-0915/card-img-ratio/(typo b0ca0491e · 허브 card-img-ratio-b0ca0491e.tgz)
 *   심플카드 Layout «Image ratio» 줄 = 글 칸 «이미지:글»(#cvb-img-ratio) + 새 그리드 비율 부품 단추 꼴(#cvb-img-ratio-reset · ⑥ 갈음 261216 = 아이콘 단추 · aria/title «Even split — image : text 50:50»)
 *   저장 = imgRatio(%) 그대로 · 글 a:b → round(a/(a+b)×100) · 20~90 밖 = 가까운 끝 · 균등 = 50 · % → 글 p → «p:(100−p)»
 *   ① 76% 카드 = 글 «76:24» ② «1:2» → imgRatio 33 · 그림 칸 따라옴 ③ «1:9»·«95:5» → 20·90 ④ 균등 = 50
 *   ⑤ [지킴] 옛 문서(imgRatio 76) 열고 골라도 바이트(dataset·style) 무변 ⑥ 옛 칸 #cvb-img-ratio-number(+scrub) 없음 ⑦ ⌘Z 한 칸 = 전 값
 *   [양성대조] dataset.imgRatio 를 직접 바꿔 다시 그리면 그림 칸이 따라옴(그림 칸 자가 산다 · 패널 손 0) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const pre = new Set(sec.querySelectorAll('.canvas-block'));
    await window.addCanvasBlock();
    const b = [...sec.querySelectorAll('.canvas-block')].find((e) => !pre.has(e));
    window.deselectAll(); window.selectBlock(b.id); window.showSimpleCardProperties?.(b);
    window.clearHistory?.();
    return b.id;
  });
  await page.locator('#panel-right .prop-section[data-sec]').first().waitFor({ state: 'attached' });
  return { errs, id };
}
/* 첫 카드 그림 칸 몫 = 그림 칸 / 카드 칸(세로 꼴 = 높이 · 가로 꼴 = 폭) */
const imgFrac = (page, id) => page.evaluate((i) => {
  const cell = document.getElementById(i).querySelector('[data-cvb-card-idx="0"]'); const img = cell?.firstElementChild; if (!img) return null;
  const c = cell.getBoundingClientRect(), r = img.getBoundingClientRect();
  return r.width < c.width - 1 ? +(r.width / c.width).toFixed(3) : +(r.height / c.height).toFixed(3);
}, id);
const ratioOf = (page, id) => page.evaluate((i) => document.getElementById(i).dataset.imgRatio, id);
async function typeRatio(page, txt) {
  const f = page.locator('#cvb-img-ratio'); await f.scrollIntoViewIfNeeded(); await f.fill(txt); await f.press('Enter');
  await page.evaluate(() => document.activeElement?.blur?.()); await raf(page);
}

test('#207 ★심플카드 Image ratio = 글 «이미지:글» + «균등» · 20~90 끝 · ⌘Z 한 칸 · 옛 칸 없음', async ({ page }) => {
  const { errs, id } = await scene(page);
  expect(await ratioOf(page, id), '[전제] 새 심플카드 imgRatio 76').toBe('76');
  /* [양성대조] 그림 칸 자 */
  const f76 = await imgFrac(page, id);
  await page.evaluate((i) => { const b = document.getElementById(i); b.dataset.imgRatio = '33'; window.renderCanvas(b); }, id);
  const f33probe = await imgFrac(page, id);
  await page.evaluate((i) => { const b = document.getElementById(i); b.dataset.imgRatio = '76'; window.renderCanvas(b); }, id);
  expect(Math.abs(f76 - 0.76) <= 0.02 && Math.abs(f33probe - 0.33) <= 0.02, `[양성대조] 그림 칸이 imgRatio 를 따름(76→${f76} · 33→${f33probe})`).toBe(true);
  await page.evaluate((i) => { window.deselectAll(); window.selectBlock(i); window.showSimpleCardProperties?.(document.getElementById(i)); window.clearHistory?.(); }, id);
  await raf(page);

  /* ⑥ 옛 칸 없음 · 새 줄 있음 */
  const ids = await page.evaluate(() => ({ oldNum: !!document.querySelector('#panel-right #cvb-img-ratio-number'), oldScrub: !!document.querySelector('#panel-right #cvb-img-ratio-number-scrub'),
    field: (() => { const e = document.querySelector('#panel-right #cvb-img-ratio'); return e ? { tag: e.tagName, type: e.type, label: e.closest('.prop-row')?.querySelector('.prop-label')?.textContent.trim() ?? null } : null; })(),
    reset: (() => { const e = document.querySelector('#panel-right #cvb-img-ratio-reset'); return e ? { text: e.textContent.trim(), aria: e.getAttribute('aria-label'), title: e.getAttribute('title'), sameRow: e.closest('.prop-row') === document.querySelector('#panel-right #cvb-img-ratio')?.closest('.prop-row') } : null; })() }));
  expect.soft(ids.field, `★#cvb-img-ratio 글 칸(Image ratio 줄) ${JSON.stringify(ids)}`).toEqual({ tag: 'INPUT', type: 'text', label: 'Image ratio' });
  /* ⑥ 기대 갈음(탑 261216 · s0fill c2a2122e8 샤샤 리뷰 판 · 지디 · 뜻 바뀜): «균등» 글 단추 → 아이콘 단추(글 0 · aria/title «Even split — image : text 50:50» · 새 그리드 부품 지금 꼴) */
  const EVEN = 'Even split — image : text 50:50';
  expect.soft(ids.reset, `★#cvb-img-ratio-reset 아이콘 단추(글 0) 같은 줄 ${JSON.stringify(ids)}`).toEqual({ text: '', aria: EVEN, title: EVEN, sameRow: true });
  expect.soft([ids.oldNum, ids.oldScrub], '★옛 칸 #cvb-img-ratio-number(+scrub) 없음').toEqual([false, false]);
  if (!ids.field) { expect.soft(errs, errs.join(' | ')).toEqual([]); return; }   // 새 칸이 없으면 ①~④·⑦ 은 못 잼(위 ★ 가 빨)

  /* ① 76% = «76:24» */
  expect.soft(await page.locator('#cvb-img-ratio').inputValue(), '★① 76% 카드 = 글 «76:24»').toBe('76:24');
  /* ② 1:2 → 33 · 그림 칸 따라옴 */
  await typeRatio(page, '1:2');
  expect.soft(await ratioOf(page, id), '★② «1:2» → imgRatio 33').toBe('33');
  const f33 = await imgFrac(page, id);
  expect.soft(Math.abs(f33 - 0.33) <= 0.02, `★② 그림 칸 따라옴(${f33})`).toBe(true);
  /* ⑦ ⌘Z 한 칸 = 76 */
  await page.keyboard.press('Meta+z'); await raf(page);
  expect.soft(await ratioOf(page, id), '★⑦ ⌘Z 한 칸 = 76').toBe('76');
  /* ③ 끝 */
  await typeRatio(page, '1:9');
  expect.soft(await ratioOf(page, id), '★③ «1:9» → 20(가까운 끝)').toBe('20');
  await typeRatio(page, '95:5');
  expect.soft(await ratioOf(page, id), '★③ «95:5» → 90(가까운 끝)').toBe('90');
  expect.soft(await page.locator('#cvb-img-ratio').inputValue(), '★③ 끝 값 글 = «90:10»').toBe('90:10');
  /* ④ 균등 = 50 */
  await page.locator('#cvb-img-ratio-reset').click(); await raf(page);
  expect.soft(await ratioOf(page, id), '★④ 균등 = 50').toBe('50');
  expect.soft(await page.locator('#cvb-img-ratio').inputValue(), '★④ 균등 뒤 글 = «50:50»').toBe('50:50');
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('#207 [지킴] 옛 문서(imgRatio 76) 열고 골라도 바이트 무변', async ({ page }) => {
  const { errs, id } = await scene(page);
  const data = await page.evaluate(() => { window.deselectAll(); return JSON.parse(window.serializeProject()); });   /* 둘째 판 [전제] 빨(0 장) = serializeProject 는 글(JSON 문자열) — 글을 그대로 넘겼음 */
  await page.evaluate(async (d) => { await window.applyProjectData(d); }, data);
  await raf(page);
  /* 첫 판 [전제] 빨 = 다시 열면 블럭 id 가 바뀔 수 있음 → 캔버스의 심플카드 하나를 클래스로 찾음 */
  const n = await page.evaluate(() => document.querySelectorAll('#canvas .canvas-block').length);
  expect(n, `[전제] 다시 연 뒤 심플카드 하나(${n})`).toBe(1);
  const rid = await page.evaluate(() => { const b = document.querySelector('#canvas .canvas-block'); if (!b.id) b.id = 'f5r_' + Math.random().toString(36).slice(2, 8); return b.id; });
  const bytes = () => page.evaluate((i) => { const b = document.getElementById(i); return b ? { ds: JSON.stringify({ ...b.dataset }), style: b.getAttribute('style') || '' } : null; }, rid);
  const b0 = await bytes();
  expect(b0, '[전제] 다시 연 카드 있음').not.toBeNull();
  expect(JSON.parse(b0.ds).imgRatio, '[전제] 옛 문서 imgRatio 76').toBe('76');
  await page.evaluate((i) => { window.deselectAll(); window.selectBlock(i); window.showSimpleCardProperties?.(document.getElementById(i)); }, rid); await raf(page);
  await page.evaluate(() => window.deselectAll()); await raf(page);
  expect(await bytes(), '[지킴] 고르고 놓아도 dataset·style 무변').toEqual(b0);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
