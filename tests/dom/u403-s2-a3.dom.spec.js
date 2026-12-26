/* U403 T1 1파 빨강 시험 · 시험 손 S2 · 덩이 A3 — 자리 2(감사 spots-S2 · 6ffa1c85c)
 * 잣대·블럭 넣기 = tests/dom/_u403-s2.js · 기대값 = 돌 때 js/dstd/sections.js · root 다 = test.fail [M0 전 빨강=예상]
 * 블럭 = blocks_fix 처음·가운데·끝 + 다른 묶음마다 하나 · detail = 감사가 본 차이(실패 글과 대조용 · 판정엔 안 씀) */
const { test } = require('@playwright/test');
const { defineSpot, defineNegative } = require('./_u403-s2.js');

const SPOTS = [
{
"spot": "U079",
"kind": "머리 끝 빠짐/더함",
"target": "section-appearance@main#head",
"root": "나",
"detail": "카탈로그 [end-slot-fold] · 앱 [app:grd-app-eye]",
"blocks": [
"29",
"55"
]
},
{
"spot": "U113",
"kind": "머리 끝 빠짐/더함",
"target": "section-appearance@main#head",
"root": "나",
"detail": "카탈로그 [end-slot-fold] · 앱 [app:stk-app-eye]",
"blocks": [
"59",
"64",
"73"
]
}
];

test.describe('U403 S2 A3', () => {
  for (const s of SPOTS) defineSpot(s);
  defineNegative(SPOTS.find((s) => s.spot === "U079"), "04", "Appearance 머리 자리 0 블럭");
});
