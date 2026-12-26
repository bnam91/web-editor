/* u403-s3-f3 — U403 T1 1파 빨강(시험 손 S3 · 덩이 F3 · root «나» 4 자리) · 앱 코드 손 0
 * 자리 = 감사 spots-S3(kind·target·blocks_fix·detail) · 판정·블럭 넣기·기대값(돌 때 js/dstd/sections.js) = ./_u403-S3.js
 * «나» 자리 = 지금(6ffa1c85c) 빨강이어야 함 · 음성 = 같은 판정을 그 문서가 맞게 그려지는 블럭에 걸어 초록 */
const { test } = require('@playwright/test');
const { defineSpots } = require('./_u403-S3.js');

const SPOTS = [
  {"spot": "U055", "kind": "칸 빠짐", "target": "section-layout@main/dimensions:0-0", "root": "나", "fix": ["28", "38", "39", "47", "48", "70", "71", "74"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U056", "kind": "칸 빠짐", "target": "section-layout@main/dimensions:0-1", "root": "나", "fix": ["28", "38", "39", "47", "48", "70", "71", "74"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U128", "kind": "칸 빠짐", "target": "section-layout@main/dimensions:0-0", "root": "나", "fix": ["82", "83", "ng", "ngc"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U129", "kind": "칸 빠짐", "target": "section-layout@main/dimensions:0-1", "root": "나", "fix": ["82", "83", "ng", "ngc"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
];
const NEG = {"section-layout@main/dimensions:0-0": ["01", "14"], "section-layout@main/dimensions:0-1": ["01", "14"]};

test.describe('U403 S3 F3', () => defineSpots(test, SPOTS, NEG));
