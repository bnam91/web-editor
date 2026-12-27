/* u403-s3-a5 — U403 T1 1파 빨강(시험 손 S3 · 덩이 A5 · root «나» 32 자리) · 앱 코드 손 0
 * 자리 = 감사 spots-S3(kind·target·blocks_fix·detail) · 판정·블럭 넣기·기대값(돌 때 js/dstd/sections.js) = ./_u403-S3.js
 * «나» 자리 = 지금(6ffa1c85c) 빨강이어야 함 · 음성 = 같은 판정을 그 문서가 맞게 그려지는 블럭에 걸어 초록 */
const { test } = require('@playwright/test');
const { defineSpots, defineModControl } = require('./_u403-S3.js');

const SPOTS = [
  {"spot": "U002", "kind": "칸 빠짐", "target": "section-position@main/alignment:end", "root": "나", "fix": ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U007", "kind": "칸 빠짐", "target": "section-fill@main/color-text:0-0", "root": "나", "fix": ["01", "02", "03", "04", "05", "06", "07", "08", "10", "11", "12", "13"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U008", "kind": "칸 빠짐", "target": "section-fill@main/color-text:end", "root": "나", "fix": ["01", "02", "03", "04", "05", "06", "07", "08", "10", "11", "12", "13"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U009", "e5": {"06": "일부러 둠 · e5 blk60 · js/dstd/bridge/text.js:14 «const FILL_EXC = (skip = ['color', 'color-bg']) => ({ skip, dro"}, "kind": "칸 빠짐", "target": "section-fill@main/color-bg:0-0", "root": "나", "fix": ["01", "02", "03", "04", "05", "06", "07", "08", "10", "12", "13"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U010", "kind": "칸 빠짐", "target": "section-fill@main/color-bg:end", "root": "나", "fix": ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U016", "kind": "칸 빠짐", "target": "section-template@main/folder-new:0-0", "root": "나", "fix": ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13"], "detail": "칸에 조작 0"},
  {"spot": "U017", "kind": "칸 빠짐", "target": "section-position@main/alignment:0-0", "root": "나", "fix": ["09", "12"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U032", "kind": "칸 빠짐", "target": "section-fill@main/color-text:0-0", "root": "나", "fix": ["14", "15", "16", "17", "18", "19", "20", "21", "22", "25", "26", "27", "28", "31", "35", "36", "38", "39", "43", "44", "45", "46", "47", "48", "50", "59", "60", "61", "63", "64", "65", "67", "68", "69", "69m", "70", "71", "73", "74", "82", "83", "ng", "ngc", "x:showAnnotationProperties", "x:showTableCellProperties"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U033", "e5": {"46": "일부러 둠 · e5 blk60 · js/dstd/bridge/shape.js:118 «fill: { skip: ['color-bg', 'color-text:end', 'cvar'], stateWh"}, "kind": "칸 빠짐", "target": "section-fill@main/color-text:end", "root": "나", "fix": ["14", "15", "16", "17", "18", "19", "20", "21", "22", "25", "26", "27", "28", "31", "35", "36", "38", "39", "43", "44", "45", "46", "47", "48", "50", "59", "60", "61", "63", "64", "65", "67", "68", "69", "69m", "70", "71", "73", "74", "82", "83", "ng", "ngc", "x:showAnnotationProperties", "x:showTableCellProperties"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U034", "kind": "칸 빠짐", "target": "section-fill@main/color-bg:0-0", "root": "나", "fix": ["14", "15", "16", "17", "18", "19", "20", "21", "22", "25", "26", "27", "28", "29", "30", "31", "32", "35", "36", "37", "38", "39", "43", "44", "45", "46", "47", "48", "50", "55", "59", "60", "61", "63", "64", "65", "67", "68", "69", "69m", "70", "71", "73", "74", "82", "83", "ng", "ngc", "x:showAnnotationProperties", "x:showTableCellProperties"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U035", "kind": "칸 빠짐", "target": "section-fill@main/color-bg:end", "root": "나", "fix": ["14", "15", "16", "17", "18", "19", "20", "21", "22", "25", "26", "27", "28", "29", "30", "31", "32", "35", "36", "37", "38", "39", "43", "44", "45", "46", "47", "48", "50", "55", "59", "60", "61", "63", "64", "65", "67", "68", "69", "69m", "70", "71", "73", "74", "82", "83", "ng", "ngc", "x:showAnnotationProperties", "x:showTableCellProperties"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U039", "kind": "칸 빠짐", "target": "section-template@main/folder-new:0-0", "root": "나", "fix": ["14", "15", "16", "17", "18", "19", "20", "21", "57", "58", "67", "69", "69m"], "detail": "칸에 조작 0"},
  {"spot": "U043", "kind": "칸 빠짐", "target": "section-position@main/alignment:0-0", "root": "나", "fix": ["22", "23", "24", "25", "26", "27", "29", "30", "32", "33", "37", "44", "45", "46", "55", "82", "83", "ng", "ngc"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U044", "kind": "줄 통째 앱 덩이(비율 잃음)", "target": "section-fill@main/color", "root": "나", "fix": ["22", "25", "26", "27"], "detail": "카탈로그 칸 0-0 [lab ; 3 / 7|4fr] → 앱 덩이 shape-fill-row"},
  {"spot": "U050", "kind": "줄 통째 앱 덩이(비율 잃음)", "target": "section-template@main/template-name", "root": "나", "fix": ["22", "23", "24", "25", "26", "27", "33", "34", "44", "45", "46"], "detail": "카탈로그 칸 0-0 [1 / 7|6fr] → 앱 덩이 blk-tpl-form"},
  {"spot": "U052", "kind": "칸 빠짐", "target": "section-position@main/alignment:0-0", "root": "나", "fix": ["28", "38", "39", "42", "48"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U053", "kind": "칸 빠짐", "target": "section-position@main/alignment:end", "root": "나", "fix": ["28", "38", "39", "42", "48"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U058", "kind": "칸 빠짐", "target": "section-layout@main/indiv-pad:0-0", "root": "나", "fix": ["28", "39", "47", "48", "70", "71", "74"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U067", "kind": "칸 빠짐", "target": "section-position@main/alignment:end", "root": "나", "fix": ["29", "30", "32", "37", "55", "82", "83", "ng", "ngc"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U075", "e5": {"29": "닫힘(까닭) · e5 blk60 · 다리 state fill.color-text:0-0 «글자색은 칸 안 글을 골라 바꿔요»", "37": "닫힘(까닭) · e5 blk60 · 다리 state fill.color-text:0-0 «글자색은 칸 안 글을 골라 바꿔요»"}, "kind": "칸 빠짐", "target": "section-fill@main/color-text:0-0", "root": "나", "fix": ["29", "37", "55"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U076", "e5": {"29": "닫힘(까닭) · e5 blk60 · 다리 state fill.color-text:0-0 «글자색은 칸 안 글을 골라 바꿔요»", "37": "닫힘(까닭) · e5 blk60 · 다리 state fill.color-text:0-0 «글자색은 칸 안 글을 골라 바꿔요»"}, "kind": "칸 빠짐", "target": "section-fill@main/color-text:end", "root": "나", "fix": ["29", "37", "55"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U082", "e5": {"29": "닫힘(까닭) · e5 blk60 · 다리 state effects.* «붙일 효과가 있을 때만 절이 서요 — 블럭 바탕 켬(배경 그림자)·원 그림 줄 고름(원 효과) · 없으면 절째 안 섬(prop", "37": "닫힘(까닭) · e5 blk60 · 앱 hideEmptySecs — 산 컨트롤 0 인 절은 숨김(지디 261227)"}, "kind": "칸 빠짐", "target": "section-effects@main/effects:0-0", "root": "나", "fix": ["29", "37", "55"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U084", "kind": "절 옛 몸(표준 아님)", "target": "section-template@main", "root": "나", "fix": ["56"], "detail": "앱 data-sec=template · 표준 줄 0 · 칸 1 · 라벨 "},
  {"spot": "U085", "kind": "칸 빠짐", "target": "section-layout@main/indiv-pad:0-0", "root": "나", "fix": ["31", "35", "36"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U088", "kind": "칸 빠짐", "target": "section-template@main/folder-new:0-0", "root": "나", "fix": ["31", "35", "36", "41", "43", "50", "54"], "detail": "칸에 조작 0"},
  {"spot": "U093", "kind": "줄 통째 앱 덩이(비율 잃음)", "target": "section-template@main/template-name", "root": "나", "fix": ["38", "42", "47", "68"], "detail": "카탈로그 칸 0-0 [1 / 7|6fr] → 앱 덩이 blk-tpl-form"},
  {"spot": "U103", "kind": "칸 빠짐", "target": "section-layout@main/clip-content:0-0", "root": "나", "fix": ["47", "70", "71", "74"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U111", "kind": "줄 통째 앱 덩이(비율 잃음)", "target": "section-fill@main/color", "root": "나", "fix": ["59", "73"], "detail": "카탈로그 칸 0-0 [lab ; 3 / 7|4fr] → 앱 덩이 stk-colors-section"},
  {"spot": "U123", "kind": "절 옛 몸(표준 아님)", "target": "section-selection@main", "root": "나", "fix": ["70", "71", "74"], "detail": "앱 data-sec=selection · 표준 줄 0 · 칸 3 · 라벨 Heading"},
  {"spot": "U124", "kind": "절 옛 몸(표준 아님)", "target": "section-template@main", "root": "나", "fix": ["70", "71", "74"], "detail": "앱 data-sec=template · 표준 줄 0 · 칸 1 · 라벨 "},
  {"spot": "U131", "kind": "칸 빠짐", "target": "section-layout@main/indiv-pad:0-0", "root": "나", "fix": ["82", "83", "ng", "ngc"], "detail": "다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot": "U135", "kind": "절 옛 몸(표준 아님)", "target": "section-gif@main", "root": "나", "fix": ["82", "ng"], "detail": "앱 data-sec=gif · 표준 줄 0 · 칸 1 · 라벨 "},
];
/* R1 음성 다시 고름(감사 CT-SKEL-NARROW-261226 · 걷은 40·49·51·52·53 · «일부러 둠» 제외 · design-tab main · 그 자리 blocks 밖)
 * color-text:* 09 → 30·32(09 = color-text 줄 빠짐이라 칸 못 잼) · color-bg:0-0 49·34 → 09·11(34 = fill main 아님) · effects:0-0 09 → 15 · gif 39 → 14(09 effects·39 gif = CTGTB4 에 그 절 없음)
 * 음성 없음: color-bg:end(fill main 블럭 전부 이 칸 차이 자리) · folder-new:0-0(남은 후보 = 칸 차이 자리 · 줄 안 보임 자리 · 29·30 «일부러 둠» 옛 몸) */
/* 261227 문서 not/endNot 뒤 음성 다시 고름(R1 + 그 줄 not·endNot 아님 · 근거 sections.js@960b4ee92) — color 01→28(fill color.not ∋ 01) · indiv-pad:0-0 01→46(01 = U403-404 감사 자리) · effects:0-0 14→68(14 = U403-405 감사 자리) · clip-content:0-0 01→22(clip-content.not ∋ 01) */
const NEG = {"section-position@main/alignment:end": ["14", "22"], "section-position@main/alignment:0-0": ["14", "01"], "section-fill@main/color-text:0-0": ["30", "32"], "section-fill@main/color-text:end": ["30", "32"], "section-fill@main/color-bg:0-0": ["09", "11"], "section-fill@main/color": ["14", "28"], "section-template@main/template-name": ["01", "14"], "section-layout@main/indiv-pad:0-0": ["46", "29"], "section-effects@main/effects:0-0": ["68", "15"], "section-template@main": ["01", "14"], "section-layout@main/clip-content:0-0": ["22", "14"], "section-selection@main": ["32", "35"], "section-gif@main": ["14", "42"]};

/* 지디 판(모듈 줄 = 앱 덩이 통째 · apply.js:101) — 감사 404(01 indiv-pad)·405(14 effects · 장부는 «시안 대기» 따로 셈) 초록 + data-mod 걷은 양성대조 */
test.describe('U403 S3 A5', () => {
  defineSpots(test, SPOTS, NEG);
  defineModControl(test, 'U403-404', '01', 'section-layout@main/indiv-pad:0-0');
  defineModControl(test, 'U403-405', '14', 'section-effects@main/effects:0-0');
});
