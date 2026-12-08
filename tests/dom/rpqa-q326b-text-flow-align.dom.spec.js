/* rpqa-q326b-text-flow-align.dom.spec.js — 0.9.14 326 덧((가) 살림 · 지디 · 현빈 11505 · 탑 261202) 흐름 안 글 정렬 셋 = 산 단추
 *   폭이 섹션보다 좁은 글상자(텍스트프레임)를 섹션 안에서 왼·가운데·오른으로 옮긴다 · 키 = 자리 상자 dataset.align(에셋과 같은 키 · alignSelf 짝) · 키 없음 = 손 0.
 *   진짜 클릭: 글 고름 → 폭 칸 300 Enter → Position 절 가로 정렬 단추.
 *   산출물 길: 캔버스(T1) · ⌘Z(T3) · 붙여넣기/복제(T4) · HTML(T5 · 내보낸 파일을 따로 열어 잼) · PNG(T6 · 내보내기 그리개 html2canvas 를 섹션에 그대로)
 *     · Figma JSON(T7 = «안 나감» 못박음 — FIGMA-FLOW-ALIGN-NOT-EXPORTED-01 sometime · 텍스트·에셋 한 번에 · 탑·지디 261202 · export·렌더러 손 0)
 *     · MCP(T8 = editTextBlock 으로 글 고쳐도 자리 정렬 키·자리 그대로 · MCP 쓰기 0 — align 이름은 글 정렬이 이미 씀).
 *   ★빨강 기대(바탕 = 334 고침 머리): T1·T3·T4·T5·T6·T7·T8(단추 disabled — 클릭이 안 됨). T2 = 지킴(키 없음 바이트 무변 · 바탕도 초록). */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const { bootApp } = require('./_root-harness.js');
const { openPos } = require('./_root-harness.js');   // ★366 P — 접기 단추 누름(사람처럼)

async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection({ skipDefaultBlock: true }); window.deselectAll?.(); window.selectSection?.(sec);
    window.addTextBlock('body');
    const tb = [...document.querySelectorAll('.frame-block[data-text-frame] .text-block')].pop();
    const ce = tb.querySelector('[class^="tb-"]'); ce.textContent = 'MMMM'; delete ce.dataset.isPlaceholder; ce.style.color = '#000000';
    window.deselectAll?.(); window.showTextProperties(tb);
  });
  await page.waitForSelector('#txt-width-number');
  await page.locator('#txt-width-number').fill('300');
  await page.locator('#txt-width-number').press('Enter');
  await expect.poll(() => page.evaluate(() => document.querySelector('.frame-block[data-text-frame]').offsetWidth)).toBe(300);
  return errs;
}
const tfSel = '.frame-block[data-text-frame]';
/* 글상자 왼쪽 틈·오른쪽 틈(섹션 안 칸 = section-inner 패딩 상자 기준) */
const place = (page, root = '#canvas') => page.evaluate(([root, tfSel]) => {
  const tf = document.querySelector(`${root} ${tfSel}`); const inner = tf.parentElement;
  const cs = getComputedStyle(inner), ir = inner.getBoundingClientRect(), r = tf.getBoundingClientRect();
  const L = r.left - (ir.left + parseFloat(cs.paddingLeft)), R = (ir.right - parseFloat(cs.paddingRight)) - r.right;
  return { key: tf.dataset.align ?? null, L: Math.round(L), R: Math.round(R) };
}, [root, tfSel]);
const btn = (page, k) => page.locator(`#panel-right [data-float-align-row] [data-float-align="${k}"]`);
const side = (p) => (p.L <= 1 ? 'left' : p.R <= 1 ? 'right' : Math.abs(p.L - p.R) <= 1 ? 'center' : `?${p.L}/${p.R}`);

test('T1 캔버스 — 오른 → 왼 → 가운데 진짜 클릭 = 자리 옮김 · 키 · 눌린 칸', async ({ page }) => {
  const errs = await scene(page);
  const out = {};
  for (const [k, a] of [['r', 'right'], ['l', 'left'], ['c', 'center']]) {
    await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
    await btn(page, k).click({ timeout: 3000 });
    const p = await place(page);
    out[a] = { key: p.key, side: side(p), active: await page.evaluate(() => [...document.querySelectorAll('#panel-right [data-float-align].active')].map((b) => b.dataset.floatAlign).join()) };
  }
  expect(out).toEqual({ right: { key: 'right', side: 'right', active: 'r' }, left: { key: 'left', side: 'left', active: 'l' }, center: { key: 'center', side: 'center', active: 'c' } });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T2 [지킴] 키 없음 — 패널 열고 닫아도 글상자 바이트 무변 · 눌린 칸 없음', async ({ page }) => {
  const errs = await scene(page);
  const html = () => page.evaluate((s) => document.querySelector(s).outerHTML.replace(/ class="[^"]*"/g, ''), tfSel);
  const before = await html();
  const tb = await page.evaluate(() => { window.deselectAll?.(); const t = document.querySelector('.frame-block[data-text-frame] .text-block'); window.showTextProperties(t);
    return { active: document.querySelectorAll('#panel-right [data-float-align].active').length }; });
  expect(tb.active).toBe(0);
  await page.evaluate(() => window.deselectAll?.());
  expect(await html()).toBe(before);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T3 ⌘Z — 오른 누름 한 번 = 한 칸 되돌림(키 걷힘 · 자리 왼쪽 그대로)', async ({ page }) => {
  const errs = await scene(page);
  const p0 = await place(page);
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  await btn(page, 'r').click({ timeout: 3000 });
  expect(side(await place(page))).toBe('right');
  await page.keyboard.press('Meta+z');
  await expect.poll(() => place(page)).toEqual(p0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T4 붙여넣기 · 복제 — 오른 정렬이 따라감', async ({ page }) => {
  const errs = await scene(page);
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  await btn(page, 'r').click({ timeout: 3000 });
  const r = await page.evaluate(async (tfSel) => {
    const sec = document.querySelector('#canvas .section-block');
    window.deselectAll(); window.selectSection(sec); window.copySelected(); await window.pasteClipboard();
    await new Promise((f) => setTimeout(f, 300));
    const all = [...document.querySelectorAll(`#canvas ${tfSel}`)];
    return all.map((tf) => { const inner = tf.parentElement, cs = getComputedStyle(inner), ir = inner.getBoundingClientRect(), b = tf.getBoundingClientRect();
      return { key: tf.dataset.align ?? null, L: Math.round(b.left - (ir.left + parseFloat(cs.paddingLeft))), R: Math.round((ir.right - parseFloat(cs.paddingRight)) - b.right) }; });
  }, tfSel);
  expect(r.length, '섹션 붙여넣기 = 글상자 둘').toBe(2);
  expect(r.map((p) => ({ key: p.key, side: side(p) })), JSON.stringify(r)).toEqual([{ key: 'right', side: 'right' }, { key: 'right', side: 'right' }]);   // ★기대 바뀜(q326c 실측 · 원본·붙인 것 둘 다 R=-19 = 캔버스 줌 아래 px 0 고정이 틀린 자) → T1·T5 와 같은 side() 판정 · 뜻 = 원본·붙인 것 둘 다 같은 오른쪽
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T5 HTML 내보내기 — 따로 연 파일에서도 오른쪽', async ({ page, context }) => {
  const errs = await scene(page);
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  await btn(page, 'r').click({ timeout: 3000 });
  const id = await page.evaluate((s) => document.querySelector(s).id, tfSel);
  const [dh] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.evaluate(() => { window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.exportHTMLFile(); return null; })]);
  const html = fs.readFileSync(await dh.path(), 'utf8');
  const xp = await context.newPage(); await xp.setViewportSize({ width: 1700, height: 1100 });
  await xp.route('**/*', (rq) => (rq.request().url() === 'http://q326b.test/x.html' ? rq.fulfill({ contentType: 'text/html', body: html }) : rq.abort()));
  await xp.goto('http://q326b.test/x.html');
  const p = await xp.evaluate((id) => { const tf = document.getElementById(id); const inner = tf.parentElement, cs = getComputedStyle(inner), ir = inner.getBoundingClientRect(), r = tf.getBoundingClientRect();
    return { L: Math.round(r.left - (ir.left + parseFloat(cs.paddingLeft))), R: Math.round((ir.right - parseFloat(cs.paddingRight)) - r.right) }; }, id);
  expect(side(p), JSON.stringify(p)).toBe('right');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T6 PNG(내보내기 그리개 html2canvas) — 글 검은 점이 섹션 오른쪽 절반에만', async ({ page }) => {
  const errs = await scene(page);
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  await btn(page, 'r').click({ timeout: 3000 });
  await page.evaluate(() => window.deselectAll?.());
  const r = await page.evaluate(async () => {
    const sec = document.querySelector('#canvas .section-block');
    const cv = await window.html2canvas(sec, { backgroundColor: '#ffffff', scale: 1, logging: false });
    const g = cv.getContext('2d'), d = g.getImageData(0, 0, cv.width, cv.height).data;
    let minX = Infinity, maxX = -1;
    for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) { const i = (y * cv.width + x) * 4; if (d[i] < 60 && d[i + 1] < 60 && d[i + 2] < 60) { if (x < minX) minX = x; if (x > maxX) maxX = x; } }
    return { w: cv.width, minX, maxX };
  });
  expect(r.maxX, '전제: 글 점 있음').toBeGreaterThan(0);
  expect(r.minX, JSON.stringify(r)).toBeGreaterThan(r.w / 2);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* FIGMA-FLOW-ALIGN-NOT-EXPORTED-01(sometime · 텍스트·에셋 한 번에 · 탑·지디 261202) — 흐름 안 정렬은 Figma JSON 으로 «안 나간다»(지금 꼴 못박음 · 바이트 무변).
   고칠 때 이 시험의 기대를 «나감»으로 바꾼다(★기대 바뀜). */
test('T7 Figma JSON — 정렬 눌러도 JSON 바이트 무변(안 나감 · FIGMA-FLOW-ALIGN-NOT-EXPORTED-01)', async ({ page }) => {
  const errs = await scene(page);
  const j = () => page.evaluate(async () => JSON.stringify(await window.buildFigmaExportJSON()).replace(/"exportedAt":"[^"]*"/, ''));   // ★기대 바뀜(q326c 실측 · 다른 바이트 = exportedAt 시각뿐) → 시각 빼고 바이트 비교 + 아래 «MMMM 있음» 전제(빈 JSON 이 통과 못 하게)
  const before = await j();
  expect(before, '전제: 글상자가 JSON 에 있음').toContain('MMMM');
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  /* ★기대 바뀜(C7 ③ · 탑 줄 거리 ④): 사슬 «글자 정렬도 같이» 켬 기본 = 글자 정렬도 오른쪽 → Figma 로 나감(글자 정렬은 원래 나감) — 이 시험 뜻(«흐름 정렬 키»는 안 나감)을 재려고 사슬 끄고 누름 */
  const ch = page.locator('#panel-right [data-align-text-chain]'); if ((await ch.count()) && (await ch.getAttribute('aria-pressed')) === 'true') await ch.click();
  await btn(page, 'r').click({ timeout: 3000 });
  expect(await page.evaluate((s) => document.querySelector(s).dataset.align, tfSel), '전제: 키 섰다').toBe('right');
  expect(await j()).toBe(before);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T8 MCP 글 고침(editTextBlock) — 자리 정렬 키·자리 그대로', async ({ page }) => {
  const errs = await scene(page);
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  await btn(page, 'r').click({ timeout: 3000 });
  const r = await page.evaluate((s) => { const tb = document.querySelector(`${s} .text-block`); return window.editTextBlock(tb.id, { content: 'WW', align: 'center' }); }, tfSel);
  expect(r.ok, JSON.stringify(r)).toBe(true);
  const p = await place(page);
  expect({ key: p.key, side: side(p) }).toEqual({ key: 'right', side: 'right' });
  expect(errs, errs.join(' | ')).toEqual([]);
});
