/* U403 T1 1파 빨강 시험 · 시험 손 S2 · 덩이 A4 — 자리 11(감사 spots-S2 · 6ffa1c85c)
 * 잣대·블럭 넣기 = tests/dom/_u403-s2.js · 기대값 = 돌 때 js/dstd/sections.js · root 다 = test.fail [M0 전 빨강=예상]
 * 블럭 = blocks_fix 처음·가운데·끝 + 다른 묶음마다 하나 · detail = 감사가 본 차이(실패 글과 대조용 · 판정엔 안 씀) */
const { test } = require('@playwright/test');
const { defineSpot, defineNegative } = require('./_u403-s2.js');

const SPOTS = [
{
"spot": "U006",
"kind": "머리 끝 빠짐/더함",
"target": "section-fill@main#head",
"root": "나",
"detail": "카탈로그 [end-slot-checker · end-slot-fold] · 앱 [end-slot-fold]",
"blocks": [
"01",
"30",
"x:showTableCellProperties",
"21",
"22",
"28",
"31"
]
},
{
"spot": "U019",
"kind": "머리 끝 빠짐/더함",
"target": "section-typography@main#head",
"root": "나",
"detail": "카탈로그 [end-slot-lorem · end-slot-style-code · end-slot-fold] · 앱 [end-slot-fold]",
"blocks": [
"09",
"36",
"x:showTableCellProperties",
"30",
"38",
"46"
]
},
{
"spot": "U020",
"kind": "머리 끝 빠짐/더함",
"target": "section-fill@main#head",
"root": "나",
"detail": "카탈로그 [end-slot-checker · end-slot-fold] · 앱 []",
"blocks": [
"09",
"63",
"x:showAnnotationProperties",
"35"
]
},
{
"spot": "U026", "e5": {"12": "옛 패널에도 없음(L2c · 대성 64bbb9f4 · 지디 261227 기준 «사라짐 아님») = 시험 짝 낡음 → 절 없음 그대로"},
"kind": "절 없음",
"target": "section-effects@main",
"root": "나",
"detail": "앱 패널에 이 절 안 보임",
"blocks": [
"12",
"34"
]
},
{
"spot": "U031",
"kind": "머리 끝 빠짐/더함",
"target": "section-fill@main#head",
"root": "나",
"detail": "카탈로그 [end-slot-checker · end-slot-fold] · 앱 [end-slot-overlay · app:asset-fill-add]",
"blocks": [
"14",
"17",
"19"
]
},
{
"spot": "U074",
"kind": "머리 끝 빠짐/더함",
"target": "section-fill@main#head",
"root": "나",
"detail": "카탈로그 [end-slot-checker · end-slot-fold] · 앱 [app:grd-bbg-fill-add]",
"blocks": [
"29",
"55"
]
},
{
"spot": "U077",
"kind": "머리 끝 빠짐/더함",
"target": "section-stroke@main#head",
"root": "나",
"detail": "카탈로그 [end-slot-fold] · 앱 []",
"blocks": [
"29",
"59",
"x:showAnnotationProperties"
]
},
{
"spot": "U081", "e5": {"29": "닫힘(까닭) · e5 blk60 · 다리 state effects.* «붙일 효과가 있을 때만 절이 서요 — 블럭 바탕 켬(배경 그림자)·원 그림 줄 고름(원 효과) · 없으면 절째 안 섬(prop"},
"kind": "머리 끝 빠짐/더함",
"target": "section-effects@main#head",
"root": "나",
"detail": "카탈로그 [end-slot-fold] · 앱 [app:grd-fx-add-btn]",
"blocks": [
"29",
"55"
]
},
{
"spot": "U095",
"kind": "머리 끝 빠짐/더함",
"target": "section-fill@main#head",
"root": "나",
"detail": "카탈로그 [end-slot-checker · end-slot-fold] · 앱 [app:ss-fill-add]",
"blocks": [
"82",
"83"
]
},
{
"spot": "U109",
"kind": "머리 끝 빠짐/더함",
"target": "section-typography@main#head",
"root": "나",
"detail": "카탈로그 [end-slot-lorem · end-slot-style-code · end-slot-fold] · 앱 []",
"blocks": [
"59",
"68",
"x:showAnnotationProperties"
]
},
{
"spot": "U126", "e5": {"72": "닫힘(까닭) · e5 blk60 · 앱 hideEmptySecs — 산 컨트롤 0 인 절은 숨김(지디 261227)"},
"kind": "절 없음",
"target": "section-layout@main",
"root": "나",
"detail": "앱 패널에 이 절 안 보임",
"blocks": [
"72",
"75"
]
}
];

test.describe('U403 S2 A4', () => {
  for (const s of SPOTS) defineSpot(s);
  /* U006 음성 없음 · 까닭: Fill main 감사 블럭 전부 이 머리 차이 자리 · 옛 49 = 걷은 블럭 */
  /* U019 음성 없음 · 까닭: 남은 후보 01~11 = Typography 머리 끝 차례 차이(같은 머리 판정이 빨강) · 72 = 표준 아님 · 옛 49 = 걷은 블럭 */
/* R1 음성 다시 고름(감사 CT-SKEL-NARROW-261226 · 걷은 40·49·51·52·53 제외 · design-tab main · 그 자리 blocks·blocks_intended 밖) · 옛 09 = CTGTB4 effects 절 없음 */
  defineNegative(SPOTS.find((s) => s.spot === "U026"), "14", "Effects main · 이 자리 blocks 밖(감사 effects 줄 = shadow-preset 하나)");
  defineNegative(SPOTS.find((s) => s.spot === "U077"), "04", "Stroke 문서 자리 0 블럭");
  defineNegative(SPOTS.find((s) => s.spot === "U126"), "33", "Layout 문서 자리 0 블럭");
});
