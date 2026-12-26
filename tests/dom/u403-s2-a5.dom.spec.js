/* U403 T1 1파 빨강 시험 · 시험 손 S2 · 덩이 A5 — 자리 25(감사 spots-S2 · 6ffa1c85c)
 * 잣대·블럭 넣기 = tests/dom/_u403-s2.js · 기대값 = 돌 때 js/dstd/sections.js · root 다 = test.fail [M0 전 빨강=예상]
 * 블럭 = blocks_fix 처음·가운데·끝 + 다른 묶음마다 하나 · detail = 감사가 본 차이(실패 글과 대조용 · 판정엔 안 씀) */
const { test } = require('@playwright/test');
const { defineSpot, defineNegative } = require('./_u403-s2.js');

const SPOTS = [
{
"spot": "U012",
"kind": "줄 빠짐",
"target": "section-effects@main/effects",
"root": "나",
"detail": "줄은 있으나 안 보임(CSS·hidden)",
"blocks": [
"01",
"22",
"ngc",
"32"
]
},
{
"spot": "U013",
"kind": "줄 빠짐",
"target": "section-effects@main/shadow-preset",
"root": "나",
"detail": "다리 skip 으로 지움",
"blocks": [
"01",
"27",
"ngc",
"14",
"28",
"29",
"41",
"60"
]
},
{
"spot": "U015",
"kind": "머리 끝 빠짐/더함",
"target": "section-template@main#head",
"root": "나",
"detail": "카탈로그 [end-slot-fold] · 앱 []",
"blocks": [
"01",
"25",
"69m",
"31",
"38"
]
},
{
"spot": "U029",
"kind": "줄 빠짐",
"target": "section-layout@main/indiv-pad",
"root": "나",
"detail": "다리 skip 으로 지움 (모듈 mod-indiv-pad)",
"blocks": [
"16",
"17"
]
},
{
"spot": "U041",
"kind": "줄 빠짐",
"target": "section-stroke@main/stroke-sides",
"root": "나",
"detail": "다리 skip 으로 지움 (모듈 mod-stroke-sides)",
"blocks": [
"20",
"69",
"69m"
]
},
{
"spot": "U046",
"kind": "줄 빠짐",
"target": "section-template@main/folder",
"root": "나",
"detail": "줄은 있으나 안 보임(CSS·hidden)",
"blocks": [
"22",
"27",
"46"
]
},
{
"spot": "U047",
"kind": "줄 빠짐",
"target": "section-template@main/folder-new",
"root": "나",
"detail": "줄은 있으나 안 보임(CSS·hidden)",
"blocks": [
"22",
"27",
"46"
]
},
{
"spot": "U048",
"kind": "줄 빠짐",
"target": "section-template@main/tags-comma",
"root": "나",
"detail": "줄은 있으나 안 보임(CSS·hidden)",
"blocks": [
"22",
"27",
"46"
]
},
{
"spot": "U049",
"kind": "줄 빠짐",
"target": "section-template@main/save",
"root": "나",
"detail": "줄은 있으나 안 보임(CSS·hidden)",
"blocks": [
"22",
"39",
"ng"
]
},
{
"spot": "U061",
"kind": "줄 빠짐",
"target": "section-effects@main/effects",
"root": "나",
"detail": "줄은 있으나 안 보임(CSS·hidden)",
"blocks": [
"28",
"39",
"48"
]
},
{
"spot": "U062",
"kind": "머리 끝 빠짐/더함",
"target": "section-template@main#head",
"root": "나",
"detail": "카탈로그 [end-slot-fold] · 앱 [app:ss-tpl-toggle]",
"blocks": [
"82",
"83"
]
},
{
"spot": "U063",
"kind": "줄 빠짐",
"target": "section-template@main/template-name",
"root": "나",
"detail": "줄은 있으나 안 보임(CSS·hidden)",
"blocks": [
"28",
"39",
"48"
]
},
{
"spot": "U064",
"kind": "줄 빠짐",
"target": "section-template@main/folder",
"root": "나",
"detail": "줄은 있으나 안 보임(CSS·hidden)",
"blocks": [
"28",
"42",
"68"
]
},
{
"spot": "U065",
"kind": "줄 빠짐",
"target": "section-template@main/folder-new",
"root": "나",
"detail": "줄은 있으나 안 보임(CSS·hidden)",
"blocks": [
"28",
"42",
"68"
]
},
{
"spot": "U066",
"kind": "줄 빠짐",
"target": "section-template@main/tags-comma",
"root": "나",
"detail": "줄은 있으나 안 보임(CSS·hidden)",
"blocks": [
"28",
"42",
"68"
]
},
{
"spot": "U087",
"kind": "절 없음",
"target": "section-selection@main",
"root": "나",
"detail": "앱 패널에 이 절 안 보임",
"blocks": [
"31",
"34"
]
},
{
"spot": "U089",
"kind": "머리 끝 빠짐/더함",
"target": "section-selection@main#head",
"root": "나",
"detail": "카탈로그 [end-slot-fold] · 앱 []",
"blocks": [
"32",
"35",
"36"
]
},
{
"spot": "U090",
"kind": "절 없음",
"target": "section-layoutguide@main",
"root": "나",
"detail": "앱 패널에 이 절 안 보임",
"blocks": [
"34",
"75"
]
},
{
"spot": "U091",
"kind": "절 없음",
"target": "section-export@main",
"root": "나",
"detail": "앱 패널에 이 절 안 보임",
"blocks": [
"34",
"ng"
]
},
{
"spot": "U105",
"kind": "줄 빠짐",
"target": "section-layout@main/exclude-padding",
"root": "나",
"detail": "다리 skip 으로 지움",
"blocks": [
"57",
"67",
"69"
]
},
{
"spot": "U106",
"kind": "줄 빠짐",
"target": "section-layout@main/clip-content",
"root": "나",
"detail": "다리 skip 으로 지움",
"blocks": [
"57",
"67",
"69"
]
},
{
"spot": "U136",
"kind": "줄 빠짐",
"target": "section-template@main/template-name",
"root": "나",
"detail": "줄은 있으나 안 보임(CSS·hidden)",
"blocks": [
"82",
"83",
"ng"
]
},
{
"spot": "U137",
"kind": "줄 빠짐",
"target": "section-template@main/folder",
"root": "나",
"detail": "줄은 있으나 안 보임(CSS·hidden)",
"blocks": [
"82",
"83",
"ng"
]
},
{
"spot": "U138",
"kind": "줄 빠짐",
"target": "section-template@main/folder-new",
"root": "나",
"detail": "줄은 있으나 안 보임(CSS·hidden)",
"blocks": [
"82",
"83",
"ng"
]
},
{
"spot": "U139",
"kind": "줄 빠짐",
"target": "section-template@main/tags-comma",
"root": "나",
"detail": "줄은 있으나 안 보임(CSS·hidden)",
"blocks": [
"82",
"83",
"ng"
]
}
];

test.describe('U403 S2 A5', () => {
  for (const s of SPOTS) defineSpot(s);
  defineNegative(SPOTS.find((s) => s.spot === "U012"), "09", "Effects 문서 자리 0 블럭");
  defineNegative(SPOTS.find((s) => s.spot === "U013"), "09", "Effects 문서 자리 0 블럭");
  defineNegative(SPOTS.find((s) => s.spot === "U015"), "49", "Template 문서 자리 0 블럭");
  defineNegative(SPOTS.find((s) => s.spot === "U029"), "33", "Layout 문서 자리 0 블럭");
  defineNegative(SPOTS.find((s) => s.spot === "U041"), "04", "Stroke 문서 자리 0 블럭");
  defineNegative(SPOTS.find((s) => s.spot === "U046"), "49", "Template 문서 자리 0 블럭");
  defineNegative(SPOTS.find((s) => s.spot === "U087"), "49", "Selection 문서 자리 0 블럭");
  defineNegative(SPOTS.find((s) => s.spot === "U091"), "75", "Export 문서 자리 0(고른 것 없음 판)");
  defineNegative(SPOTS.find((s) => s.spot === "U105"), "33", "Layout 문서 자리 0 블럭");
});
