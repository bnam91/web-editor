/* rpqa-q334-asset-pos-spacing.dom.spec.js — 0.9.14_t2 334 POSITION-ASSET-LABEL-SPACING-01 (현빈 11585 · 탑 t2 · 326 가지)
 *   에셋 Position 절(흐름 안) 정렬 줄 = 다른 블럭(공통 부품 floatAlignRowHTML) 꼴 — 줄 높이·줄 아래 틈(다음 «Position» 라벨까지)·단추 폭이 텍스트와 같다.
 *   ★빨강 기대(바탕 b3f54fe40 = c0f50032e 받은 판): B1(틈·폭 다름 — 에셋 무리가 .prop-row 밖). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { openPos } = require('./_root-harness.js');   // ★366 P — 접기 단추 누름(사람처럼)

async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" data-section="1" id="sec1" style="position:relative;height:420px"><div class="section-hitzone"></div><div class="section-inner" id="inner1"></div></div>');
    window.rebindAll?.(); document.getElementById('sec1').classList.add('selected');
  });
  return errs;
}
const geo = (page, btnSel) => page.evaluate((btnSel) => {
  const sec = document.querySelector('#panel-right .prop-section[data-sec="position"]');
  const btns = [...sec.querySelectorAll(btnSel)];
  /* ★기대 바뀜(dstd 표준 절 켬 85aabc7a7): 줄 = 표준 .lrow · 다음 줄 윗라벨 = .toplab(옛 .prop-row · .prop-field-label 도 셈) */
  const row = btns[0].closest('.prop-row, .lrow');
  const next = [...sec.querySelectorAll('.prop-field-label, .toplab')].find((l) => l.compareDocumentPosition(btns[0]) & Node.DOCUMENT_POSITION_PRECEDING);
  const r = (row || btns[0]).getBoundingClientRect(), n = next.getBoundingClientRect(), b = btns[0].getBoundingClientRect();
  /* FIXQ-0914 ⓐ·V — 칸 수·줄 폭·틈: 줄(.prop-row) 안 정렬 칸 전부(에셋 = 산 셋 #asset-align-group + 흐린 셋 = 6 · 글 = 3) · 폭 = 첫 칸 왼끝 → 끝 칸 오른끝 · 틈 = 칸 사이 합 */
  const cells = [...(row || btns[0].parentElement).querySelectorAll('[data-float-align]')].map((x) => x.getBoundingClientRect()).sort((p, q) => p.left - q.left);
  const gaps = cells.slice(1).reduce((t, c, i) => t + (c.left - cells[i].right), 0);
  return { inRow: !!row, gap: Math.round(n.top - r.bottom), h: Math.round(r.height), w: Math.round(b.width), n: cells.length, span: cells[cells.length - 1].right - cells[0].left, gaps, wRaw: b.width };
}, btnSel);

test('B1 에셋 흐름 정렬 줄 = 텍스트 흐름 정렬 줄과 같은 꼴(줄 안 · 틈 · 높이 · 단추 폭)', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.addTextBlock('body'); const tb = [...document.querySelectorAll('.frame-block[data-text-frame] .text-block')].pop(); window.deselectAll?.(); window.showTextProperties(tb); });
  await page.waitForSelector('#txt-overlay-toggle');
  await openPos(page);   // ★기대 바뀜(366 P) — 텍스트 쪽 잣대도 연 Position 으로 잼(51d1f1179 는 에셋 쪽만 폈음 → 텍스트 gap·h 0) · 단언 그대로
  const t = await geo(page, '[data-float-align]');
  await page.evaluate(() => { window.deselectAll?.(); document.getElementById('sec1').classList.add('selected'); window.addAssetBlock(); const ab = [...document.querySelectorAll('#sec1 .asset-block')].pop(); ab.id = 'aQ'; window.selectBlock('aQ'); });
  await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
  await page.waitForSelector('#asset-align-group');
  const a = await geo(page, '#asset-align-group [data-float-align]');   // ★기대 바뀜(C7 ③ · 13320 · pos): 에셋 정렬 = 공용 Position 정렬(data-float-align) · #asset-align-group id 그대로
  expect(t.inRow, '[전제] 텍스트 = 공통 줄').toBe(true);
  const pick = ({ inRow, gap, h }) => ({ inRow, gap, h });
  expect(pick(a), '줄 안 · 줄 아래 틈 · 줄 높이 = 글과 같음(옛 기대 그대로)').toEqual(pick(t));
  /* ★기대 바뀜(FIXQ-0914 ⓐ·V · 지디 판정 · 13121 P2 «정렬 6 기본» · b8d87dd3c S0-5 ③): 에셋 흐름 정렬 = 6 칸(산 가로 셋 + 흐린 세로 셋) → 단추 폭 = 글 줄 폭을 6 으로 나눔.
   *   칸 수별: 글 블럭 3 칸 = 옛 기대(13259 · 같은 폭) 그대로 · 6 칸 = (줄 폭 − 틈)/6 ± 1 (줄 폭 = 글 정렬 줄 폭 · 같은 꼴) */
  expect(t.n, '[전제] 글 블럭 정렬 = 가로 3 칸(13259)').toBe(3);
  expect(a.n, '[전제] 에셋 흐름 정렬 = 6 칸(S0-5)').toBe(6);
  if (a.n === t.n) expect(a.w, '같은 칸 수 = 같은 단추 폭(옛 기대)').toBe(t.w);
  else {
    expect(Math.abs(a.span - t.span), `에셋 6 칸 줄 폭 = 글 줄 폭(±1) ${JSON.stringify({ a, t })}`).toBeLessThanOrEqual(1);
    expect(Math.abs(a.wRaw - (t.span - a.gaps) / a.n), `에셋 한 칸 폭 = (줄 폭 − 틈)/6 ± 1 ${JSON.stringify({ a, t })}`).toBeLessThanOrEqual(1);
  }
  expect(errs).toEqual([]);
});
