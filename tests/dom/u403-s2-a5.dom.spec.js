/* U403 T1 1파 빨강 시험 · 시험 손 S2 · 덩이 A5 — 자리 25(감사 spots-S2 · 6ffa1c85c)
 * 잣대·블럭 넣기 = tests/dom/_u403-s2.js · 기대값 = 돌 때 js/dstd/sections.js · root 다 = test.fail [M0 전 빨강=예상]
 * 블럭 = blocks_fix 처음·가운데·끝 + 다른 묶음마다 하나 · detail = 감사가 본 차이(실패 글과 대조용 · 판정엔 안 씀) */
const { test } = require('@playwright/test');
const { defineSpot, defineNegative, defineNotControl } = require('./_u403-s2.js');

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
"spot": "U013", "e5": {"01": "옛 패널에도 없음(L2c · 대성 64bbb9f4 · 지디 261227 기준 «사라짐 아님») = 시험 짝 낡음 → 절 없음 그대로", "27": "옛 패널에도 없음(L2c · 대성 64bbb9f4 · 지디 261227 기준 «사라짐 아님») = 시험 짝 낡음 → 절 없음 그대로"},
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
"spot": "U062", "e5": {"82": "일부러 둠 · e5 blk60 · 8910 CTGTB4 82 · tab Design · sec template · f «ss-tpl-toggle · ss-tpl-folder · ss-tpl-fol"},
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
"spot": "U087", "e5": {"31": "일부러 둠 · e5 blk60 · js/dstd/bridge/card.js:166 «effects: { skip: ['*'] }, selection: { skip: ['*'] },»"},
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
"spot": "U089", "e5": {"36": "닫힘(까닭) · e5 blk60 · 다리 skip selection.* «채팅 두 글자색은 Component Chat 절에 있어요(한 집 · 지디 261227 36 (나) · prop-chat.js"},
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
"spot": "U090", "e5": {"34": "옛 패널에도 없음(L2c · 대성 64bbb9f4 · 지디 261227 기준 «사라짐 아님») = 시험 짝 낡음 → 절 없음 그대로"},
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
"spot": "U091", "e5": {"ng": "닫힘(까닭) · e5 blk60 · 다리 skip export.* «프레임 패널엔 내보내기 절이 없어요 — Export 는 섹션(70·71·74 · prop-section.js)만 · prop-fr", "34": "옛 패널에도 없음(L2c · 대성 64bbb9f4 · 지디 261227 기준 «사라짐 아님») = 시험 짝 낡음 → 절 없음 그대로"},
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
"spot": "U136", "e5": {"83": "옛 패널에도 없음(대성 L2c 켬 판 u403-l2c-on6-b25147a23-261228 · 지디 261228 (가)) — 83 옛 template 산 칸 0(막힌 토글만) · 켬도 절 없음 = 시험 짝 낡음 → 틈 그대로"},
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
"spot": "U137", "e5": {"83": "옛 패널에도 없음(대성 L2c 켬 판 u403-l2c-on6-b25147a23-261228 · 지디 261228 (가)) — 83 옛 template 산 칸 0(막힌 토글만) · 켬도 절 없음 = 시험 짝 낡음 → 틈 그대로"},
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
"spot": "U138", "e5": {"83": "옛 패널에도 없음(대성 L2c 켬 판 u403-l2c-on6-b25147a23-261228 · 지디 261228 (가)) — 83 옛 template 산 칸 0(막힌 토글만) · 켬도 절 없음 = 시험 짝 낡음 → 틈 그대로"},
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
"spot": "U139", "e5": {"82": "옛 패널에도 없음(대성 L2c 켬 판 u403-l2c-on6-b25147a23-261228 · 지디 261228 (가)) — 그리드 자체 템플릿(ss-tpl-*)엔 태그 칸 자체 없음(태그 = blk-tpl-tags·sec-tpl-tags 다른 블럭 몫) → 틈 그대로", "83": "옛 패널에도 없음(대성 L2c 켬 판 u403-l2c-on6-b25147a23-261228 · 지디 261228 (가)) — 그리드 자체 템플릿(ss-tpl-*)엔 태그 칸 자체 없음(태그 = blk-tpl-tags·sec-tpl-tags 다른 블럭 몫) → 틈 그대로"},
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
/* R1 음성 다시 고름(감사 CT-SKEL-NARROW-261226 · 걷은 40·49·51·52·53 제외 · design-tab main · 그 자리 blocks·blocks_intended 밖) · 옛 09 effects/gif·49·75 걷음 */
  defineNegative(SPOTS.find((s) => s.spot === "U012"), "14", "Effects main · effects 줄 감사 차이 없음");
  /* U013 음성 없음 · 까닭: 이 자리 blocks 밖 effects main 후보 = 12 뿐인데 12 = effects 절 없음(U026 자리) */
  /* U015 음성 없음 · 까닭: 머리 차이 없는 후보 = 29·30 «일부러 둠»(옛 몸) · 56 표준 아님 · 옛 49 = 걷은 블럭 */
  defineNegative(SPOTS.find((s) => s.spot === "U029"), "33", "Layout 문서 자리 0 블럭");
  defineNegative(SPOTS.find((s) => s.spot === "U041"), "04", "Stroke 문서 자리 0 블럭");
  defineNegative(SPOTS.find((s) => s.spot === "U046"), "01", "Template main · folder 줄 감사 차이 없음");
  defineNegative(SPOTS.find((s) => s.spot === "U087"), "32", "Selection main · 감사 차이 = 머리뿐(절·줄 있음)");
  /* U091 음성 없음 · 까닭 SKIP_SECS(export) — Export 문서 main 블럭(70·71·74·75) 전부 다리가 export 절을 걷음(skel-tools narrow.cjs) · 옛 75 음성 test 뺌 */
  defineNegative(SPOTS.find((s) => s.spot === "U105"), "33", "Layout 문서 자리 0 블럭");
  defineNotControl();
});
