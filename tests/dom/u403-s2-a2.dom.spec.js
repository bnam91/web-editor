/* U403 T1 1파 빨강 시험 · 시험 손 S2 · 덩이 A2 — 자리 2(감사 spots-S2 · 6ffa1c85c)
 * 잣대·블럭 넣기 = tests/dom/_u403-s2.js · 기대값 = 돌 때 js/dstd/sections.js · root 다 = test.fail [M0 전 빨강=예상]
 * 블럭 = blocks_fix 처음·가운데·끝 + 다른 묶음마다 하나 · detail = 감사가 본 차이(실패 글과 대조용 · 판정엔 안 씀) */
const { test } = require('@playwright/test');
const { defineSpot, defineNegative } = require('./_u403-s2.js');

const SPOTS = [
{
"spot": "U001",
"kind": "머리 끝 빠짐/더함",
"target": "section-position@main#head",
"root": "나",
"detail": "카탈로그 [end-slot-align-target · end-slot-ial · end-slot-fold] · 앱 [end-slot-ial · end-slot-fold]",
"blocks": [
"01",
"27",
"ng",
"14",
"28",
"29",
"31"
]
},
{
"spot": "U094",
"kind": "머리 끝 빠짐/더함",
"target": "section-position@main#head",
"root": "나",
"detail": "카탈로그 [end-slot-align-target · end-slot-ial · end-slot-fold] · 앱 [end-slot-fold]",
"blocks": [
"39",
"66",
"x:showAnnotationProperties",
"83"
]
}
];

test.describe('U403 S2 A2', () => {
  for (const s of SPOTS) defineSpot(s);
  /* U001 음성 없음 · 까닭: Position main 감사 블럭 전부 이 머리 차이 자리(blocks) · 남은 56 = Position 표준 아님(옛 몸) · 옛 49 = 감사가 걷은 블럭 */
});
