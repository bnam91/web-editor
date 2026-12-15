/* t1b-train-f4.dom.spec.js — 현빈 15366 T1 들이기 쪼갬(지디 판 · 탑 261215) · t1-15366-pos-f4(f14f038b7)에서 train 몫 1 · 1 양성대조 · 7-3 · 7-4 만(7-8 · 5-4 줄 0) · f4 · 앱 0 · 시험 본문 손 0
 *   1   Dimension(치수선) — 선 위(라벨 밖) 클릭 = 그 블럭 고름 · 양성대조 = 라벨 클릭 고름 그대로
 *   7-3 표 — 끌어 무게가 px 가 된 뒤(colWidths 300:400:200) 새 열(끝 ＋ · 가운데 끼움) 너비 = 다른 열 평균(새 그리드 frame-grid.js:337 규칙 · ±1%)
 *   7-4 표 좌우 패딩(#tbl-padx-number) 바꿈 = 패딩 비주얼 띠(_showPadXHint: body.gdt-pad-on + --gdt-pad-l) · 프레임과 같은 꼴
 * 실행: npx playwright test -c tests/dom/playwright.dom.config.js t1b-train-f4 --workers=1 --retries=0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
const { openBlock } = require('./_golden0915.js');
/* 기다렸다가(늦게 바뀌는 쪽) soft 로 잰다 — expect.soft.poll 없음 · 고정 대기 0 */
const settle = async (fn, want, timeout = 3000) => { await expect.poll(fn, { timeout }).toEqual(want).catch(() => {}); return fn(); };
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/* ── 1 Dimension ── annot-tool-end-sample-229 setup·make 꼴 */
const AB = '#canvas .annotation-block';
async function dimScene(page) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  await bootApp(page);
  await page.evaluate(() => {
    document.getElementById('canvas').innerHTML = '<div class="section-block" id="secA" style="position:relative;height:520px;background:#f4f4f6"><div class="section-inner"></div></div>';
    window.rebindAll?.(); window.clearHistory?.(); window.applyZoom?.(100); window.deselectAll?.();
    document.getElementById('secA').scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  const sr = await waitStableRect(page, '#secA');
  await page.click('#fp-pen-dropdown .fp-dropdown-trigger');
  await page.click('#fp-pen-menu .fp-menu-item[onclick*="toggleDimMode"]');
  await expect.poll(() => page.evaluate(() => document.body.classList.contains('pen-mode')), '[전제] 치수 모드').toBe(true);
  const y = sr.top + sr.height * 0.6, P = [[sr.left + sr.width * 0.25, y], [sr.left + sr.width * 0.75, y]];
  for (const [k, q] of P.entries()) {
    await page.mouse.click(q[0], q[1]);
    await expect.poll(() => page.evaluate(() => document.querySelectorAll('.annot-preview .annot-preview-dot').length), `[전제] 점 ${k + 1}`).toBeGreaterThanOrEqual(k + 1);
  }
  await page.keyboard.press('Escape');
  await expect.poll(() => page.evaluate((B) => document.querySelectorAll(B).length, AB), '[전제] 치수 블럭 생김').toBe(1);
  await expect.poll(() => page.evaluate(() => document.body.classList.contains('pen-mode')), '[전제] 치수 모드 꺼짐').toBe(false);
  await page.evaluate(() => { document.activeElement?.blur?.(); window.deselectAll?.(); });
  return { sr, y, P };
}
const dimPicked = (page) => page.evaluate((B) => { const a = document.querySelector(B); return !!a && a.classList.contains('selected'); }, AB);
test('1 Dimension — 선 위(라벨 밖) 클릭 = 치수 블럭 고름', async ({ page }) => {
  let { y, P } = await dimScene(page);
  const lr = await waitStableRect(page, AB + ' .annot-label');
  /* 그려진 치수선(블럭 svg 안 가장 긴 선) 위 한 점 — 치우침(offset)이 있어 찍은 y 와 다를 수 있다 */
  const ln = await page.evaluate((B) => { const els = [...document.querySelector(B).querySelectorAll("svg line, svg path, svg polyline")].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0);
    els.sort((a, b) => Math.max(b.width, b.height) - Math.max(a.width, a.height)); const r = els[0]; return r ? { l: r.left, w: r.width, cy: r.top + r.height / 2 } : null; }, AB);
  expect(ln, "[전제] 치수선 svg 있음").not.toBeNull();
  const x = ln.l + ln.w * 0.15;   // 선 왼쪽 끝 가까이(라벨 상자 밖)
  y = ln.cy;
  expect(x < lr.left - 4 || x > lr.left + lr.width + 4 || y < lr.top - 4 || y > lr.top + lr.height + 4, '[전제] 누를 점이 라벨 상자 밖').toBe(true);
  expect(await dimPicked(page), '[전제] 누르기 전 안 고름').toBe(false);
  await page.mouse.click(x, y);
  expect.soft(await settle(() => dimPicked(page), true), '★치수선 위 클릭 = 고름(현빈 15366 · 1)').toBe(true);
});
test('1 양성대조 — 치수 라벨 클릭 = 고름 그대로', async ({ page }) => {
  await dimScene(page);
  const lr = await waitStableRect(page, AB + ' .annot-label');
  await page.mouse.click(lr.cx, lr.cy);
  await expect.poll(() => dimPicked(page), { message: '라벨 클릭 = 고름', timeout: 3000 }).toBe(true);
});

/* ── 7-3 표 새 열 너비 ── */
const colPct = (page) => page.evaluate(() => [...window.__gT.querySelectorAll('.tb-table > colgroup > col')].map((c) => parseFloat(c.style.width)));
for (const [name, add] of [['끝 ＋', (b) => window.tblAddAtEnd(b, 'col')], ['가운데 끼움(1)', (b) => window.tblInsertAxis(b, 'col', 1)]]) {
  test(`7-3 표 — 무게 px 뒤 새 열(${name}) 너비 = 다른 열 평균`, async ({ page }) => {
    await openBlock(page, 'addTableBlock()', 'table-block');
    const n0 = await page.evaluate(() => { const b = window.__gT; const n = window.cellSpanGrid.colCount(window.cellSpanGrid.build([...b.querySelectorAll('tr')]));
      b.dataset.colWidths = Array.from({ length: n }, (_, i) => [300, 400, 200, 250, 350][i % 5]).join(':'); window.__applyTableColRatio(b, b.dataset.colWidths); return n; });
    const p0 = await colPct(page);
    expect(p0.length, '[전제] colgroup 열 = 논리 열 수').toBe(n0);
    const at = await page.evaluate((src) => { const b = window.__gT; const ok = (0, eval)(src)(b); return { ok }; }, add.toString());
    expect(at.ok, `[전제] ${name} 열 더함 됨`).toBeTruthy();
    await raf(page);
    const p1 = await colPct(page);
    expect(p1.length, `[전제] 열 ${n0} → ${n0 + 1}`).toBe(n0 + 1);
    const idx = name.startsWith('끝') ? n0 : 1, others = p1.filter((_, i) => i !== idx), mean = others.reduce((a, b) => a + b, 0) / others.length;
    expect.soft(Math.abs(p1[idx] - mean), `★새 열 ${p1[idx].toFixed(2)}% ≈ 다른 열 평균 ${mean.toFixed(2)}%(±1 · 현빈 15366 · 7-3)`).toBeLessThanOrEqual(1);
  });
}

/* putGap = 숫자 칸 값 넣기(원본 5-4 절의 같은 줄 · 7-4 가 씀 · 쪼갤 때 같이 옮김) */
const putGap = (page, id, v) => page.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = String(v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);
/* ── 7-4 표 패딩 비주얼 ── */
test('7-4 표 좌우 패딩 바꿈 = 패딩 비주얼 띠(_showPadXHint 꼴)', async ({ page }) => {
  await openBlock(page, 'addTableBlock()', 'table-block');
  const pre = await page.evaluate(() => ({ el: !!document.getElementById('tbl-padx-number'), on: window.readPadHintOn ? window.readPadHintOn() : null, body: document.body.classList.contains('gdt-pad-on') }));
  expect(pre.el, '[전제] #tbl-padx-number 있음').toBe(true);
  expect(pre.on, '[전제] 패딩 비주얼 켜짐(기본)').not.toBe(false);
  await putGap(page, 'tbl-padx-number', 20);
  const r = await page.evaluate(() => ({ body: document.body.classList.contains('gdt-pad-on'),
    vars: [window.__gT, ...window.__gT.querySelectorAll('*')].map((e) => e.style.getPropertyValue('--gdt-pad-l')).filter(Boolean) }));
  expect.soft(r, '★표 좌우 패딩 = 띠 힌트 켬(body.gdt-pad-on · --gdt-pad-l 20px · 현빈 15366 · 7-4)').toEqual({ body: true, vars: ['20px'] });
});
