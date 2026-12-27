/* U403 T1 1파 빨강 시험 · 시험 손 S2 · 덩이 F5 — 자리 4(감사 spots-S2 · 6ffa1c85c)
 * 잣대·블럭 넣기 = tests/dom/_u403-s2.js · 기대값 = 돌 때 js/dstd/sections.js · root 다 = test.fail [M0 전 빨강=예상]
 * 블럭 = blocks_fix 처음·가운데·끝 + 다른 묶음마다 하나 · detail = 감사가 본 차이(실패 글과 대조용 · 판정엔 안 씀) */
const { test } = require('@playwright/test');
const { defineSpot, defineNegative } = require('./_u403-s2.js');

const SPOTS = [
{
"spot": "U014",
"kind": "줄 빠짐",
"target": "section-gif@main/create-gif",
"root": "나",
"detail": "줄은 있으나 안 보임(CSS·hidden)",
"blocks": [
"01",
"07",
"13"
]
},
{
"spot": "U027", "e5": {"12": "옛 패널에도 없음(L2c · 대성 64bbb9f4 · 지디 261227 기준 «사라짐 아님») = 시험 짝 낡음 → 절 없음 그대로", "34": "옛 패널에도 없음(L2c · 대성 64bbb9f4 · 지디 261227 기준 «사라짐 아님») = 시험 짝 낡음 → 절 없음 그대로"},
"kind": "절 없음",
"target": "section-gif@main",
"root": "나",
"detail": "앱 패널에 이 절 안 보임",
"blocks": [
"12",
"34"
]
},
{
"spot": "U038",
"kind": "줄 빠짐",
"target": "section-gif@main/create-gif",
"root": "나",
"detail": "줄은 있으나 안 보임(CSS·hidden)",
"blocks": [
"14",
"17",
"19"
]
},
{
"spot": "U083",
"kind": "줄 빠짐",
"target": "section-gif@main/create-gif",
"root": "나",
"detail": "줄은 있으나 안 보임(CSS·hidden)",
"blocks": [
"29",
"37",
"55"
]
}
];

test.describe('U403 S2 F5', () => {
  for (const s of SPOTS) defineSpot(s);
  /* U014 음성 없음 · 까닭: gif main 블럭 전부 create-gif 차이 자리 · 12 = gif 절 없음 · 82/ng = gif 표준 아님 · 옛 39 gif = 문서에 없음 */
  /* R1: 옛 39 gif = 문서에 없음 → 14(gif main · 이 자리 blocks 밖 · 접힌 gif 절은 도우미가 펴고 잼) */
  defineNegative(SPOTS.find((s) => s.spot === "U027"), "14", "Gif main · 절 없음 감사 차이 없음");
});
