/* U403 T1 1파 빨강 시험 · 시험 손 S2 · 덩이 F8 — 자리 1(감사 spots-S2 · 6ffa1c85c)
 * 잣대·블럭 넣기 = tests/dom/_u403-s2.js · 기대값 = 돌 때 js/dstd/sections.js · root 다 = test.fail [M0 전 빨강=예상]
 * 블럭 = blocks_fix 처음·가운데·끝 + 다른 묶음마다 하나 · detail = 감사가 본 차이(실패 글과 대조용 · 판정엔 안 씀) */
const { test } = require('@playwright/test');
const { defineSpot, defineNegative } = require('./_u403-s2.js');

const SPOTS = [
{
"spot": "U112",
"kind": "줄 빠짐",
"target": "section-stroke@main/stroke-sides",
"root": "나",
"detail": "줄은 있으나 안 보임(CSS·hidden)",
"blocks": [
"59",
"60"
]
}
];

test.describe('U403 S2 F8', () => {
  for (const s of SPOTS) defineSpot(s);
  defineNegative(SPOTS.find((s) => s.spot === "U112"), "04", "Stroke 문서 자리 0 블럭");
});
