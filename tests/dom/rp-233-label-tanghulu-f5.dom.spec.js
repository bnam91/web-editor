/* rp-233-label-tanghulu-f5.dom.spec.js — #233 탕후루 빨 먼저(현빈 GO · 지디 · 탑 261216 · 갈래 A · 가지 label-233/0915 · f5 시험 손 · 고칠 손 typo · train a51ef67ad 위 · 앱 0)
 *   시안 = 8910 /proposals-0915/label-tanghulu/(6bcd07fa3 · 허브 label-tanghulu-6bcd07fa3.tgz) + 탑 261216 덧(나눔 두 칩) · ④ = 뒤 글자가 위(지디 ⓑ · 시안 판 2 · 지킴)
 *   잡은 계약(앱 칸 이름 = 시안 그대로 · 나머지는 «보이는 것»으로 잼):
 *     프리셋 select #lg-style-select 기본 줄 끝 option value «Tanghulu» · 고르면(태그 하나 고른 채) 줄 뜸: #lg-overlap-number(−40~0) · #lg-tilt-number(°) · #lg-oval-number(%)
 *       · 나눔 칩 둘 = 패널 안 단추 글 «글자마다» / «통째» · 다른 프리셋 = 넷 다 안 보임
 *     알 = 태그 안 «글자 상자»: 글자마다 = 한 글자짜리 상자가 글자 수만큼 · 통째 = 글 전체가 든 상자 하나(한 글자 상자 0)
 *     Tilt = 알 모양(상자)만 기욺 · 글자 각도(조상 rotate 합) = 0 · 뒤 글자가 위 = 두 알 겹친 곳 elementFromPoint 가 뒤 알
 *   ① 고르면 줄 뜸 / 다른 프리셋 숨음 ② Tilt 20 = 모양 기욺 · 글자 0° ③ 글자마다(기본) = 알 3 · 통째 = 알 1 ④ [지킴] 뒤 글자가 위
 *   ⑤ 저장·다시 열기 = 같음 ⑥ [지킴] 옛 문서 = 바이트 무변 · 탕후루로 바꾸면 0°·100%·글자마다 ⑦ ⌘Z 한 칸
 *   [양성대조] 같은 select 로 «Filled» = 고른 태그 바탕 바뀜(프리셋 길 산다) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const WORD = '맛있다';
/* 나눔 칩 글 = 켬(앱 기본) 영어 글자째(대성 WORDS-ctab-ANSWER-ds 367bc51b ㉯5 · s0pos 고침 261230 · 결과 본 뒤 · 지디 판 · 찾는 자리만 바뀜) */
const CHIP = { each: 'Per character', whole: 'Whole' };

async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async (word) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const pre = new Set(sec.querySelectorAll('.label-group-block')); window.addLabelGroupBlock();
    const b = [...sec.querySelectorAll('.label-group-block')].find((e) => !pre.has(e));
    b.querySelector('.label-item .label-item-text').textContent = word;   // 첫 태그 글 = 세 글자(시험 차림)
    window.deselectAll(); window.applyZoom?.(100); window.clearHistory?.();
    return b?.id || null;
  }, WORD);
  expect(id, '[전제] 태그 묶음 생김').not.toBeNull();
  return { errs, id };
}
async function pickFirstTag(page, id) {
  const it = page.locator(`#${id} .label-item`).first(); await it.scrollIntoViewIfNeeded();
  const b = await it.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await expect.poll(() => page.evaluate((i) => document.querySelector(`#${i} .label-item`).classList.contains('item-selected'), id), { message: '[전제] 첫 태그 골라짐' }).toBe(true);
  await rpTab(page, 'component');
}
async function choose(page, v) { const s = page.locator('#lg-style-select'); await s.scrollIntoViewIfNeeded(); await s.selectOption(v); await raf(page); }
const vis = (page) => page.evaluate((CHIP) => { const shown = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const chip = (t) => [...document.querySelectorAll('#panel-right button, #panel-right [role="radio"], #panel-right [role="tab"]')].find((b) => b.textContent.trim() === t);
  return { overlap: shown(document.getElementById('lg-overlap-number')), tilt: shown(document.getElementById('lg-tilt-number')), oval: shown(document.getElementById('lg-oval-number')),
    each: shown(chip(CHIP.each)), whole: shown(chip(CHIP.whole)) }; }, CHIP);
/* 첫 태그 안 글자 상자: 한 글자 상자들 · 글 전체 상자 · 각 상자 회전·글자 각도 */
const beads = (page, id) => page.evaluate(([i, word]) => {
  const item = document.querySelector(`#${i} .label-item`);
  const ang = (el) => { const t = getComputedStyle(el).transform; if (!t || t === 'none') return 0; const m = new DOMMatrix(t); return Math.round(Math.atan2(m.b, m.a) * 180 / Math.PI); };
  const chain = (el) => { let s = 0; for (let e = el; e && e !== item.parentElement; e = e.parentElement) s += ang(e); return s; };
  const DEL = '.label-item-delete-btn';   // 태그 지움 단추(«×» · drag-utils.js makeLabelItem) = 알 아님 — 셈 범위에서 뺌(typo 짚음 261216)
  const leaves = [...item.querySelectorAll('*')].filter((e) => e.children.length === 0 && (e.textContent || '').trim() && !e.closest(DEL));
  const one = leaves.filter((e) => e.textContent.trim().length === 1);
  const whole = leaves.filter((e) => e.textContent.trim() === word);
  return { n1: one.length, nWhole: whole.length, text: leaves.map((e) => e.textContent).join('').replace(/\s/g, ''),
    shapeAng: [...new Set([...item.querySelectorAll('*'), item].map(ang).filter((a) => a !== 0))], glyphAng: [...new Set(leaves.map(chain))],
    rects: one.map((e) => { const r = e.getBoundingClientRect(); return { ch: e.textContent.trim(), l: r.left, r: r.right, t: r.top, b: r.bottom }; }) };
}, [id, WORD]);
const bytes = (page, id) => page.evaluate((i) => { const b = document.getElementById(i); return b ? b.outerHTML.replace(/\s(item-selected|selected)\b/g, '') : null; }, id);

test('#233 ★① 탕후루 고르면 줄 뜸 · 다른 프리셋 숨음 ③ 글자마다 = 알 글자 수 · 통째 = 1 ② Tilt = 모양만 · 글자 0° ④ 뒤 글자 위(지킴) ⑦ ⌘Z', async ({ page }) => {
  const { errs, id } = await scene(page);
  await pickFirstTag(page, id);
  /* [양성대조] */
  const bg0 = await page.evaluate((i) => document.querySelector(`#${i} .label-item`).style.background, id);
  await choose(page, 'Filled');
  const bg1 = await page.evaluate((i) => document.querySelector(`#${i} .label-item`).style.background, id);
  expect(bg1, `[양성대조] Filled = 고른 태그 바탕 바뀜(${bg0} → ${bg1})`).not.toBe(bg0);
  expect.soft(await vis(page), '★① 다른 프리셋(Filled) = 탕후루 줄 넷 숨음').toEqual({ overlap: false, tilt: false, oval: false, each: false, whole: false });
  const opts = await page.evaluate(() => [...document.querySelectorAll('#lg-style-select option')].map((o) => o.value));
  expect.soft(opts.includes('Tanghulu'), `★① 프리셋 select 에 «Tanghulu» (${opts.join(',')})`).toBe(true);
  if (!opts.includes('Tanghulu')) { expect.soft(errs, errs.join(' | ')).toEqual([]); return; }   // 없으면 아래는 못 잼(위 ★ 빨)
  await page.evaluate(() => window.clearHistory?.());
  const pre = await bytes(page, id);
  await choose(page, 'Tanghulu');
  expect.soft(await vis(page), '★① 탕후루 = 겹침·Tilt·Oval·나눔 두 칩 보임').toEqual({ overlap: true, tilt: true, oval: true, each: true, whole: true });
  /* ③ 기본 = 글자마다 */
  let bd = await beads(page, id);
  expect.soft([bd.n1, bd.text], `★③ 기본 글자마다 = 알 ${WORD.length} · 글 그대로`).toEqual([WORD.length, WORD]);
  /* ④ [지킴] 뒤 글자가 위(지디 ⓑ 261216 · 시안 판 2) — 겹침 −20 */
  const ov = page.locator('#lg-overlap-number'); await ov.fill('-20'); await ov.press('Enter'); await raf(page);
  bd = await beads(page, id);
  const top = await page.evaluate((rs) => rs.slice(0, -1).map((a, k) => { const b = rs[k + 1]; const x = (Math.max(a.l, b.l) + Math.min(a.r, b.r)) / 2, y = (Math.max(a.t, b.t) + Math.min(a.b, b.b)) / 2;
    const e = document.elementFromPoint(x, y); return (e?.textContent || '').trim().slice(0, 1); }), bd.rects);
  expect.soft(top, `④ [지킴] 겹친 곳 위 = 뒤 글자(시안 판 2 · 지금 DOM 꼴 · 지디 ⓑ)(${JSON.stringify(bd.rects.map((r) => r.ch))})`).toEqual([...WORD].slice(1));
  /* ② Tilt 20 */
  const tl = page.locator('#lg-tilt-number'); await tl.fill('20'); await tl.press('Enter'); await raf(page);
  bd = await beads(page, id);
  expect.soft(bd.shapeAng.length > 0, `★② Tilt 20 = 알 모양 기욺(${JSON.stringify(bd.shapeAng)})`).toBe(true);
  expect.soft(bd.glyphAng, '★② 글자 각도 = 0(늘 수평)').toEqual([0]);
  /* ③ 통째 */
  const whole = page.locator('#panel-right').getByRole('button', { name: CHIP.whole, exact: true }).first();
  if (await whole.count()) { await whole.click(); await raf(page); }
  bd = await beads(page, id);
  expect.soft([bd.n1, bd.nWhole, bd.text], `★③ 통째 = 알 1(글자 안 쪼갬)`).toEqual([0, 1, WORD]);
  /* ⑦ ⌘Z 한 칸 = 탕후루 고르기 전 바이트(겹침·Tilt·통째 하나씩 되돌림 뒤 · 맨 처음까지) */
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z'); await raf(page);
  bd = await beads(page, id);
  expect.soft(bd.n1, '★⑦ ⌘Z 한 칸 = 통째 앞(글자마다)으로').toBe(WORD.length);
  for (let k = 0; k < 3; k++) { await page.keyboard.press('Meta+z'); await raf(page); }
  expect.soft(await bytes(page, id), '★⑦ ⌘Z 넷 = 탕후루 고르기 전 바이트').toBe(pre);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

test('#233 ★⑤ 저장·다시 열기 = 같음 · ⑥ [지킴] 옛 문서 바이트 무변 · 탕후루로 바꾸면 0°·100%·글자마다', async ({ page }) => {
  const { errs, id } = await scene(page);
  /* ⑥ 옛 문서 */
  const old = await page.evaluate(() => { window.deselectAll(); return JSON.parse(window.serializeProject()); });
  await page.evaluate(async (d) => { await window.applyProjectData(d); }, old); await raf(page);
  const n = await page.evaluate(() => document.querySelectorAll('#canvas .label-group-block').length);
  expect(n, '[전제] 다시 연 태그 묶음 하나').toBe(1);
  const rid = await page.evaluate(() => { const b = document.querySelector('#canvas .label-group-block'); if (!b.id) b.id = 'f5lg_' + Math.random().toString(36).slice(2, 8); return b.id; });
  const b0 = await bytes(page, rid);
  await pickFirstTag(page, rid);
  await page.evaluate(() => window.deselectAll()); await raf(page);
  expect(await bytes(page, rid), '[지킴] 옛 문서 열고 골라도 바이트 무변').toBe(b0);
  await pickFirstTag(page, rid);
  const opts = await page.evaluate(() => [...document.querySelectorAll('#lg-style-select option')].map((o) => o.value));
  expect.soft(opts.includes('Tanghulu'), '★ 프리셋 «Tanghulu» 있음').toBe(true);
  if (!opts.includes('Tanghulu')) { expect.soft(errs, errs.join(' | ')).toEqual([]); return; }
  await choose(page, 'Tanghulu');
  const v = await page.evaluate(() => ({ tilt: document.getElementById('lg-tilt-number')?.value, oval: document.getElementById('lg-oval-number')?.value }));
  expect.soft(v, '★⑥ 옛 태그 → 탕후루 = Tilt 0 · Oval 100').toEqual({ tilt: '0', oval: '100' });
  expect.soft((await beads(page, rid)).n1, '★⑥ 기본 나눔 = 글자마다').toBe(WORD.length);
  /* ⑤ 저장·다시 열기 */
  const tl = page.locator('#lg-tilt-number'); await tl.fill('15'); await tl.press('Enter'); await raf(page);
  const ov = page.locator('#lg-overlap-number'); await ov.fill('-12'); await ov.press('Enter'); await raf(page);
  await page.evaluate(() => document.activeElement?.blur?.());
  const s1 = await bytes(page, rid); const bd1 = await beads(page, rid);
  const d = await page.evaluate(() => { window.deselectAll(); return JSON.parse(window.serializeProject()); });
  await page.evaluate(async (x) => { await window.applyProjectData(x); }, d); await raf(page);
  const rid2 = await page.evaluate(() => { const b = document.querySelector('#canvas .label-group-block'); if (!b.id) b.id = 'f5lg2'; return b.id; });
  const bd2 = await beads(page, rid2);
  expect.soft([bd2.n1, bd2.shapeAng, bd2.glyphAng], `★⑤ 다시 열기 = 알·기울기·글자 각도 같음`).toEqual([bd1.n1, bd1.shapeAng, bd1.glyphAng]);
  expect.soft((await bytes(page, rid2)).replace(/ id="[^"]*"/g, ''), '★⑤ 다시 열기 = 바이트 같음(id 뺌)').toBe(s1.replace(/ id="[^"]*"/g, ''));
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

/* ── #233 탕후루 색(네갭 짚음 · 탑 261217 · f5 덧 · 고정 대기 0)
 *   ★탕후루 태그 고른 채 패널 태그 색 칸(#lg-item-bg-hex · onApply) 진짜 타자 → 알 색(--lg-tg-bg · .lg-bead-shape 계산 배경) = 새 색 · 저장·다시 열기 뒤도 새 색
 *   [대조] 탕후루 아닌 태그 같은 손 = 태그 배경 새 색(지금도 초) */
async function hexInPanel(page, sel, v) {
  let hit = false;
  for (const t of ['design', 'component']) { await rpTab(page, t); await raf(page);
    if (await page.evaluate((s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }, sel)) { hit = true; break; } }
  expect(hit, `[전제] ${sel} 보임`).toBe(true);
  const f = page.locator(sel).first(); await f.scrollIntoViewIfNeeded(); const fb = await f.boundingBox();
  await page.mouse.click(fb.x + Math.min(12, fb.width / 3), fb.y + fb.height / 2);
  await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type(v); await page.keyboard.press('Enter'); await raf(page);
}
const beadBg = (page, id) => page.evaluate((i) => { const it = document.querySelector(`#${i} .label-item`); const s = it.querySelector('.lg-bead-shape');
  return { tg: it.style.getPropertyValue('--lg-tg-bg').trim(), shape: s ? getComputedStyle(s).backgroundColor : null, item: getComputedStyle(it).backgroundColor, ds: it.dataset.bg ?? null }; }, id);
const RED = 'rgb(204, 41, 41)';
test('#233 ★탕후루 고른 채 태그 색 바꿈 = 알 색 새 색 · 저장·다시 열기 뒤도', async ({ page }) => {
  const { errs, id } = await scene(page);
  await pickFirstTag(page, id); await choose(page, 'Tanghulu');
  const b0 = await beadBg(page, id);
  expect(b0.shape, `[전제] 탕후루 알 있음 ${JSON.stringify(b0)}`).not.toBeNull();
  expect(b0.shape === RED, '[전제] 처음 알 색 ≠ 새 색').toBe(false);
  await hexInPanel(page, '#panel-right #lg-item-bg-hex', 'CC2929');
  expect((await beadBg(page, id)).ds, '[전제] 색 칸 = 태그 값 바뀜(data-bg)').toMatch(/cc2929|204, 41, 41/i);
  expect.soft((await beadBg(page, id)).shape, `★알 색 = 새 색 ${JSON.stringify(await beadBg(page, id))}`).toBe(RED);
  const d = await page.evaluate(() => JSON.parse(window.serializeProject()));
  await page.evaluate(async (x) => { await window.applyProjectData(x); }, d); await raf(page);
  expect.soft((await beadBg(page, id)).shape, `★다시 연 뒤 알 색 = 새 색 ${JSON.stringify(await beadBg(page, id))}`).toBe(RED);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
test('#233 [대조] 탕후루 아닌 태그 색 바꿈 = 태그 배경 새 색', async ({ page }) => {
  const { errs, id } = await scene(page);
  await pickFirstTag(page, id);
  await hexInPanel(page, '#panel-right #lg-item-bg-hex', 'CC2929');
  expect((await beadBg(page, id)).item, '[대조] 태그 배경 = 새 색').toBe(RED);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
