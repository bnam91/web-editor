/* U403 T1 1파 빨강 시험 · 시험 손 S2 · 덩이 D1 — 자리 1(감사 spots-S2 · 6ffa1c85c)
 * 잣대·블럭 넣기 = tests/dom/_u403-s2.js · 기대값 = 돌 때 js/dstd/sections.js · root 다 = test.fail [M0 전 빨강=예상]
 * 블럭 = blocks_fix 처음·가운데·끝 + 다른 묶음마다 하나 · detail = 감사가 본 차이(실패 글과 대조용 · 판정엔 안 씀) */
const { test } = require('@playwright/test');
const { defineSpot, defineNegative } = require('./_u403-s2.js');

const SPOTS = [
{
"spot": "U114",
"closed": "blk61 142d47bd8 전수 통 = 앱 고침(지디 261228)", "kind": "절 더함",
"target": "section-layout@main",
"root": "다",
"detail": "앱 표준 절 · design-tab main 아님 (design)",
"blocks": [
"59",
"64",
"x:showAnnotationProperties",
"69m"
]
}
];

test.describe('U403 S2 D1', () => {
  for (const s of SPOTS) defineSpot(s);
  defineNegative(SPOTS.find((s) => s.spot === "U114"), "01", "Layout = design-tab main 인 블럭");
});
