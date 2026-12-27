/* u403-s3-f6 — U403 T1 1파 빨강(시험 손 S3 · 덩이 F6 · root «나» 5 자리) · 앱 코드 손 0
 * 자리 = 감사 spots-S3(kind·target·blocks_fix·detail) · 판정·블럭 넣기·기대값(돌 때 js/dstd/sections.js) = ./_u403-S3.js
 * «나» 자리 = 지금(6ffa1c85c) 빨강이어야 함 · 음성 = 같은 판정을 그 문서가 맞게 그려지는 블럭에 걸어 초록 */
const { test } = require('@playwright/test');
const { defineSpots, defineNotControl } = require('./_u403-S3.js');

const SPOTS = [
  {"spot": "U057", "kind": "칸 빠짐", "target": "section-layout@main/dimensions:end", "root": "나", "fix": ["28", "39", "47", "48", "70", "71", "74"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U092", "e5": {"35": "닫힘(까닭) · e5 blk60 · 다리 skip typography.weight-size:0-0 «스텝 굵기 기능 없음 — 그리개는 크기 셋만 읽고(step-block.js:74-76 numSiz", "36": "닫힘(까닭) · e5 blk60 · 다리 skip typography.weight-size:0-0 «채팅 그리개는 글 크기 하나만 읽음(chat-block.js:87 fontSize · 굵기 기능 "}, "kind": "옛 몸 줄(keepOld)", "target": "section-typography@main/weight-size", "root": "나", "fix": ["35", "36"], "detail": "줄 자리에 옛 덩이 prop-field-label"},
  {"spot": "U101", "kind": "칸 빠짐", "target": "section-layout@main/gap:0-0", "root": "나", "fix": ["47", "70", "71", "74"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U102", "kind": "칸 빠짐", "target": "section-layout@main/gap:0-1", "root": "나", "fix": ["47", "70", "71", "74"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U130", "kind": "칸 빠짐", "target": "section-layout@main/dimensions:end", "root": "나", "fix": ["82", "83", "ng", "ngc", "x:showTableCellProperties"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
];
/* 261227 문서 not/endNot 뒤 음성 다시 고름(R1 + 그 줄 not·endNot 아님 · 근거 sections.js@960b4ee92) — dimensions:end 14→22(dimensions.endNot ∋ 14) · gap:0-0/0-1 01,14→32,82(gap.not ∋ 01·14 · H3 F6 음성과 같음) */
const NEG = {"section-layout@main/dimensions:end": ["01", "22"], "section-typography@main/weight-size": ["01", "30"], "section-layout@main/gap:0-0": ["32", "82"], "section-layout@main/gap:0-1": ["32", "82"]};

test.describe('U403 S3 F6', () => { defineSpots(test, SPOTS, NEG); defineNotControl(test); });
