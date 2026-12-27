/* u403-s3-a6 — U403 T1 1파 빨강(시험 손 S3 · 덩이 A6 · root «나» 10 자리) · 앱 코드 손 0
 * 자리 = 감사 spots-S3(kind·target·blocks_fix·detail) · 판정·블럭 넣기·기대값(돌 때 js/dstd/sections.js) = ./_u403-S3.js
 * «나» 자리 = 지금(6ffa1c85c) 빨강이어야 함 · 음성 = 같은 판정을 그 문서가 맞게 그려지는 블럭에 걸어 초록 */
const { test } = require('@playwright/test');
const { defineSpots } = require('./_u403-S3.js');

const SPOTS = [
  {"spot": "U021", "kind": "절 옛 몸(문서 짝 없음)", "target": "app:design/stroke", "root": "나", "fix": ["10", "11"], "detail": "표준 줄 0 · 칸 7 · 라벨 "},
  {"spot": "U028", "kind": "절 옛 몸(문서 짝 없음)", "target": "app:design/padding", "root": "나", "fix": ["13", "75"], "detail": "표준 줄 0 · 칸 3 · 라벨 "},
  {"spot": "U040", "kind": "절 옛 몸(문서 짝 없음)", "target": "app:component/kind", "root": "나", "fix": ["14", "15", "16", "17", "18", "59", "61"], "detail": "표준 줄 0 · 칸 6 · 라벨 "},
  {"spot": "U051", "kind": "절 옛 몸(문서 짝 없음)", "target": "app:component/special", "root": "나", "fix": ["26", "27"], "detail": "표준 줄 0 · 칸 3 · 라벨 Distance"},
  {"spot": "U100", "kind": "절 옛 몸(문서 짝 없음)", "target": "app:design/size", "root": "나", "fix": ["45", "68"], "detail": "표준 줄 0 · 칸 1 · 라벨 "},
  {"spot": "U104", "e5": {"x:showRowProperties": "깃발 대기(next) · e5 blk60 · 카탈로그 fam next · 다리 항목 안 걸림(sels 0) — FAMILY next 켬(현빈 GO) 뒤 다시 셈 · U403-OPEN-FOR-HYUNBIN n"}, "kind": "절 옛 몸(문서 짝 없음)", "target": "app:design/padding", "root": "나", "fix": ["50", "x:showRowProperties"], "detail": "표준 줄 0 · 칸 1 · 라벨 "},
  {"spot": "U115", "kind": "절 옛 몸(문서 짝 없음)", "target": "app:component/kind", "root": "나", "fix": ["60", "64"], "detail": "표준 줄 0 · 칸 7 · 라벨 "},
  {"spot": "U116", "kind": "절 옛 몸(문서 짝 없음)", "target": "app:component/kind", "root": "나", "fix": ["62", "65", "66"], "detail": "표준 줄 0 · 칸 1 · 라벨 "},
  {"spot": "U117", "kind": "절 옛 몸(문서 짝 없음)", "target": "app:design/position", "root": "나", "fix": ["63", "64", "65"], "detail": "표준 줄 0 · 칸 3 · 라벨 "},
  {"spot": "U127", "e5": {"x:showRowProperties": "깃발 대기(next) · e5 blk60 · 카탈로그 fam next · 다리 항목 안 걸림(sels 0) — FAMILY next 켬(현빈 GO) 뒤 다시 셈 · U403-OPEN-FOR-HYUNBIN n"}, "kind": "절 옛 몸(문서 짝 없음)", "target": "app:design/layout", "root": "나", "fix": ["75", "x:showRowProperties"], "detail": "표준 줄 0 · 칸 1 · 라벨 "},
];
const NEG = {"app:design/stroke": ["01", "22"], "app:design/padding": ["01", "28"], "app:component/kind": ["01", "22"], "app:component/special": ["01", "22"], "app:design/size": ["01", "22"], "app:design/position": ["01", "22"], "app:design/layout": ["01", "22"]};

test.describe('U403 S3 A6', () => defineSpots(test, SPOTS, NEG));
