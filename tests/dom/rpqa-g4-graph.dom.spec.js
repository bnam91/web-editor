/* rpqa-g4-graph.dom.spec.js — RPQA G4 그래프 lane(태양 하위 워커 261202 · 바닥 55868e2ef)
 *   #9  (260 RPQA-G4-FILL-01) 값·카테고리 라벨 색 = 글 부위 색 → Fill 밖 Selection Colors(탑 답: 채팅 본보기 S14) ·
 *       Fill = 표준 겹(라벨 색상) + 글 아닌 부위 색 줄 그대로(지디 판정 — 바·선·격자 자리·키 무변).
 *   #39 (269 RPQA-G4-KIND-01) Type 띠 = 유형 단추만 — 변형마다 높이 같음 · 막대 실루엣(모양·파일) = special «Shape»(원형 «Pie» 와 같은 자리).
 * ★빨강 기대(바닥 55868e2ef): #9 다섯 · #39 둘. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function boot(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    await window.addGraphBlock();
    const b = sec.querySelector('.graph-block'); b.id = 'rG'; window.selectBlock(b.id); document.activeElement?.blur?.();
  });
  await page.waitForSelector('#panel-right .prop-section[data-sec="kind"]', { state: 'attached' });
  return errs;
}
const setType = (page, t) => page.evaluate((t) => { const b = document.getElementById('rG'); b.dataset.chartType = t; window.renderGraph(b); window.showGraphProperties(b); }, t);
const secOf = (page, id) => page.evaluate((id) => document.getElementById(id)?.closest('.prop-section[data-sec]')?.dataset.sec ?? null, id);

for (const t of ['bar-v', 'bar-h', 'line', 'pie', 'radial']) {
  test(`#9 ${t} — 값·카테고리 색 = Selection Colors · Fill = 표준 겹(라벨 색상) + 글 아닌 부위 색`, async ({ page }) => {
    const errs = await boot(page);
    await setType(page, t);
    expect(await secOf(page, 'grb-xlabel-hex'), '카테고리 색').toBe('special');   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — 부위 색 절 키 selection → special(sec(_f6 ? 'special' : 'selection') · 절 이름 «Selection Colors» 그대로)
    expect(await secOf(page, 'grb-vlabel-hex'), '값 색').toBe(t === 'radial' ? null : 'special');   // 방사형 = 값 색 칸 안 그림(R16)
    expect(await page.evaluate(() => !!document.getElementById('grb-label-hex')?.closest('.prop-section[data-sec="fill"] .ui-fill[data-part="fill"] > .ui-fill-layer')), '라벨 색상 = 표준 겹').toBe(true);
    if (t === 'bar-v' || t === 'bar-h' || t === 'line') expect(await secOf(page, 'grb-bar-hex'), '바/선 색 = Fill 그대로(지디 판정)').toBe('fill');
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('#39 Type 띠 = 유형 단추만 · 네 변형 높이 같음', async ({ page }) => {
  const errs = await boot(page);
  const h = {};
  for (const t of ['bar-v', 'bar-h', 'line', 'pie']) {
    await setType(page, t);
    h[t] = await page.evaluate(() => { const k = document.querySelector('#panel-right .prop-section[data-sec="kind"]'); return { h: k.offsetHeight, rows: k.querySelectorAll('.prop-row').length }; });
  }
  expect(Object.values(h).map((x) => x.rows), `Type 띠 줄 ${JSON.stringify(h)}`).toEqual([0, 0, 0, 0]);
  expect(new Set(Object.values(h).map((x) => x.h)).size, `Type 띠 높이 ${JSON.stringify(h)}`).toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('#39 막대 실루엣(모양·파일) = special «Shape» · 원형 «Pie» 와 같은 special 자리', async ({ page }) => {
  const errs = await boot(page);
  await setType(page, 'bar-v');
  const s = await page.evaluate(() => { const sec = document.getElementById('grb-shape-select')?.closest('.prop-section[data-sec]'); return sec ? [sec.dataset.sec, sec.querySelector('.prop-sec-title-text')?.textContent ?? sec.dataset.title ?? null, !!sec.querySelector('#grb-shape-file-btn')] : null; });
  expect(s).toEqual(['special', 'Shape', true]);
  await setType(page, 'pie');
  expect(await secOf(page, 'grb-pie-donut-toggle'), '원형 Pie = special').toBe('special');
  expect(errs, errs.join(' | ')).toEqual([]);
});
