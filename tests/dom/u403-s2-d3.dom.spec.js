/* U403 T1 1파 빨강 시험 · 시험 손 S2 · 덩이 D3 — 자리 6(감사 spots-S2 · 6ffa1c85c)
 * 잣대·블럭 넣기 = tests/dom/_u403-s2.js · 기대값 = 돌 때 js/dstd/sections.js · root 다 = test.fail [M0 전 빨강=예상]
 * 블럭 = blocks_fix 처음·가운데·끝 + 다른 묶음마다 하나 · detail = 감사가 본 차이(실패 글과 대조용 · 판정엔 안 씀) */
const { test } = require('@playwright/test');
const { defineSpot, defineNegative } = require('./_u403-s2.js');

const SPOTS = [
{
"spot": "U037",
"closed": "blk61 142d47bd8 전수 통 = 앱 고침(지디 261228)", "kind": "머리 끝 빠짐/더함",
"target": "section-appearance@main#head",
"root": "다",
"detail": "카탈로그 [end-slot-fold] · 앱 [app:asset-app-eye · end-slot-fold]",
"blocks": [
"14",
"17",
"19"
]
},
{
"spot": "U045",
"closed": "blk61 142d47bd8 전수 통 = 앱 고침(지디 261228)", "kind": "머리 끝 빠짐/더함",
"target": "section-appearance@main#head",
"root": "다",
"detail": "카탈로그 [end-slot-fold] · 앱 [app:shape-app-eye · end-slot-fold]",
"blocks": [
"22",
"25",
"27"
]
},
{
"spot": "U060",
"closed": "blk61 142d47bd8 전수 통 = 앱 고침(지디 261228)", "kind": "머리 끝 빠짐/더함",
"target": "section-appearance@main#head",
"root": "다",
"detail": "카탈로그 [end-slot-fold] · 앱 [app:ss-app-eye · end-slot-fold]",
"blocks": [
"82",
"83"
]
},
{
"spot": "U107",
"closed": "blk61 142d47bd8 전수 통 = 앱 고침(지디 261228)", "kind": "머리 끝 빠짐/더함",
"target": "section-appearance@main#head",
"root": "다",
"detail": "카탈로그 [end-slot-fold] · 앱 [app:mkp-app-eye · end-slot-fold]",
"blocks": [
"57",
"58"
]
},
{
"spot": "U108",
"closed": "blk61 142d47bd8 전수 통 = 앱 고침(지디 261228)", "kind": "머리 끝 빠짐/더함",
"target": "section-effects@main#head",
"root": "다",
"detail": "카탈로그 [end-slot-fold] · 앱 [app:mkp-fx-add-btn · end-slot-fold]",
"blocks": [
"57",
"58"
]
},
{
"spot": "U119",
"closed": "blk61 142d47bd8 전수 통 = 앱 고침(지디 261228)", "kind": "머리 끝 빠짐/더함",
"target": "section-appearance@main#head",
"root": "다",
"detail": "카탈로그 [end-slot-fold] · 앱 [app:vb-app-eye · end-slot-fold]",
"blocks": [
"69",
"69m"
]
}
];

test.describe('U403 S2 D3', () => {
  for (const s of SPOTS) defineSpot(s);
  defineNegative(SPOTS.find((s) => s.spot === "U037"), "04", "Appearance 머리 자리 0 블럭");
  /* R1: 옛 09 = CTGTB4 effects 절 없음 → 01(effects main · 머리 감사 차이 없음 · 39 도 맞음) */
  defineNegative(SPOTS.find((s) => s.spot === "U108"), "01", "Effects 머리 감사 차이 없는 블럭");
});
