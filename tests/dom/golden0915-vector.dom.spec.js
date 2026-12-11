/* golden0915-vector — 0.9.15 목표 패널 정답지(B · 지디 06:0x) · 8910 블럭 69 vector
 *   ★정답 = ctgt/69.tsv(e154bf24) Component 줄 1 그대로 · ★지금 앱엔 빨강이 맞다(시험 먼저 · 앱 손 0) */
const { test, expect } = require('@playwright/test');
const { openPanel, compOrder, facts, hangul } = require('./_golden0915-s0fill.js');

const S = expect.soft;
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="10 10 20 20" width="40" height="40"><path d="M10 10H30V30H10Z" fill="#ff0000"/></svg>';

test('G69-a 펜 벡터 — Content Path 줄 끝 슬롯 «Edit path»(꽉 찬 단추 0)', async ({ page }) => {
  await openPanel(page, { make: `window.addVectorFromSvgText(${JSON.stringify(SVG)}, 'T')`, pick: '.vector-block', show: 'showVectorProperties' });
  S(await compOrder(page), '★ctgt 69 · Component 탭 절 = Content 하나').toEqual(['content']);
  S(await hangul(page), '★보이는 줄 라벨·단추 한글 0').toEqual([]);
  const e = (await facts(page, ['vb-pen-edit']))['vb-pen-edit'];
  S([e.has, e.sec, e.label], '★69:2 vb-pen-edit · content · 줄 라벨 «Path»').toEqual([true, 'content', 'Path']);
  S([e.endSlot, e.name, e.text, e.svg], '★69:2 끝 슬롯 «Edit path» · 글 0').toEqual([true, 'Edit path', '', true]);
  S(e.cls, '★69:2 꽉 찬 단추 걷음(P2)').not.toMatch(/prop-btn-full/);
});
