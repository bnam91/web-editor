/* u403-s3-f5 — U403 T1 1파 빨강(시험 손 S3 · 덩이 F5 · root «나» 2 자리) · 앱 코드 손 0
 * 자리 = 감사 spots-S3(kind·target·blocks_fix·detail) · 판정·블럭 넣기·기대값(돌 때 js/dstd/sections.js) = ./_u403-S3.js
 * «나» 자리 = 지금(6ffa1c85c) 빨강이어야 함 · 음성 = 같은 판정을 그 문서가 맞게 그려지는 블럭에 걸어 초록 */
const { test } = require('@playwright/test');
const { defineSpots } = require('./_u403-S3.js');

const SPOTS = [
  {"spot": "U070", "kind": "칸 빠짐", "target": "section-layout@main/exclude-padding:0-0", "root": "나", "fix": ["29"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U134", "e5": {"82": "닫힘(까닭) · e5 blk60 · 다리 state fill.cvar:0-0 «색 변수 칩은 칠 있을 때만(_fill-section.js:83 on && varChips)»", "83": "닫힘(까닭) · e5 blk60 · 다리 state fill.cvar:0-0 «색 변수 칩은 칠 있을 때만(_fill-section.js:83 on && varChips)»"}, "kind": "칸 빠짐", "target": "section-fill@main/cvar:0-0", "root": "나", "fix": ["82", "83", "ng", "ngc"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
];
/* 261227 문서 not/endNot 뒤 음성 다시 고름(R1 + 그 줄 not·endNot 아님 · 근거 sections.js@960b4ee92) — exclude-padding:0-0 01→28(exclude-padding.not ∋ 01) · cvar:0-0 14→28(cvar.not ∋ 14) */
const NEG = {"section-layout@main/exclude-padding:0-0": ["28", "14"], "section-fill@main/cvar:0-0": ["01", "28"]};

test.describe('U403 S3 F5', () => defineSpots(test, SPOTS, NEG));
