/* u403-s3-f9 — U403 T1 1파 빨강(시험 손 S3 · 덩이 F9 · root «나» 1 자리) · 앱 코드 손 0
 * 자리 = 감사 spots-S3(kind·target·blocks_fix·detail) · 판정·블럭 넣기·기대값(돌 때 js/dstd/sections.js) = ./_u403-S3.js
 * «나» 자리 = 지금(6ffa1c85c) 빨강이어야 함 · 음성 = 같은 판정을 그 문서가 맞게 그려지는 블럭에 걸어 초록 */
const { test } = require('@playwright/test');
const { defineSpots } = require('./_u403-S3.js');

const SPOTS = [
  {"spot": "U125", "kind": "절 옛 몸(표준 아님)", "target": "section-export@main", "root": "나", "fix": ["70", "71", "74"], "detail": "앱 data-sec=export · 표준 줄 0 · 칸 1 · 라벨 "},
];
/* 음성 없음 · 까닭 SKIP_SECS(export) — export main 블럭 70·71·74·75 전부 이 자리 blocks(75 = 판 기록 없음) · 다리가 export 절을 걷음 · 옛 75 음성 뺌(R1) */
const NEG = {};

test.describe('U403 S3 F9', () => defineSpots(test, SPOTS, NEG));
