/* u403-t2-f5 — U403 T2 2파 빨강(시험 손 H3 · 덩이 F5 · 자리 17 · root 나 17 / 다 0) · 앱 코드 손 0
 * 자리 = 감사 spots-H3(kind·target·blocks_fix 전부·detail) · detail = 감사가 본 차이(실패 글 대조용 · 판정엔 안 씀)
 * 판정·블럭 넣기·기대값(돌 때 js/dstd/sections.js) = ./_u403-H3.js(_u403-S3 require · _u403-s2 판정 베낌 · 새 판정 절 틀·여러 절 줄 차례)
 * root 나 = 지금 빨강이어야 함 · root 다 = test.fail [M0 전 빨강=예상] · 음성 = 같은 판정을 문서대로 그려지는 블럭/칸에 걸어 초록 · U403_NOFAIL=1 = test.fail 안 붙임 */
const { test } = require('@playwright/test');
const { defineSpots } = require('./_u403-H3.js');

const SPOTS = [
  {"spot":"V013","chunk":"F5","kind":"칸 빠짐","target":"section-fill@main/cvar:0-0","root":"나","fix":["09"],"detail":"다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot":"V049","chunk":"F5","kind":"머리 끝 빠짐/더함","target":"section-component-28@main#head","root":"나","fix":["28"],"detail":"카탈로그 [end-slot-fold] · 앱 []"},
  {"spot":"V126","chunk":"F5","kind":"머리 끝 빠짐/더함","target":"section-component-38@main#head","root":"나","fix":["38"],"detail":"카탈로그 [end-slot-fold] · 앱 []"},
  {"spot":"V127", "e5": {"39": "닫힘(까닭) · e5 blk60 · 다리 state fill.cvar:0-0 «색 변수 칩은 칠 있을 때만(_fill-section.js:83 on && varChips)»"},"chunk":"F5","kind":"칸 빠짐","target":"section-fill@main/cvar:0-0","root":"나","fix":["39"],"detail":"다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot":"V128", "e5": {"39": "닫힘(까닭) · e5 blk60 · 다리 skip gif.* «버즈 프레임엔 GIF 입구가 없어요 — GIF 절은 그리드 호스트(data-layout=grid)만(prop-frame.js:411 _"},"chunk":"F5","kind":"절 없음","target":"section-gif@main","root":"나","fix":["39"],"detail":"앱 패널에 이 절 안 보임"},
  {"spot":"V130","chunk":"F5","kind":"머리 끝 빠짐/더함","target":"section-component-39@main#head","root":"나","fix":["39"],"detail":"카탈로그 [end-slot-fold] · 앱 []"},
  {"spot":"V132","chunk":"F5","kind":"칸 빠짐","target":"section-layout@main/exclude-padding:0-0","root":"나","fix":["41"],"detail":"다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot":"V144","chunk":"F5","kind":"줄 빠짐","target":"section-gif@main/create-gif","root":"나","fix":["42"],"detail":"줄은 있으나 안 보임(CSS·hidden)"},
  {"spot":"V145","chunk":"F5","kind":"머리 끝 빠짐/더함","target":"section-component-42@main#head","root":"나","fix":["42"],"detail":"카탈로그 [end-slot-fold] · 앱 []"},
  {"spot":"V176","chunk":"F5","kind":"칸 빠짐","target":"section-layout@main/exclude-padding:0-0","root":"나","fix":["47"],"detail":"다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot":"V178","chunk":"F5","kind":"머리 끝 빠짐/더함","target":"section-component-47@main#head","root":"나","fix":["47"],"detail":"카탈로그 [end-slot-fold] · 앱 []"},
  {"spot":"V179","chunk":"F5","kind":"줄 통째 앱 덩이(비율 잃음)","target":"section-component-47@main/bn2-line-name-tag","root":"나","fix":["47"],"detail":"카탈로그 칸 0-0 [1 / 7|6fr] → 앱 덩이 prop-field-label"},
  {"spot":"V181","chunk":"F5","kind":"머리 끝 빠짐/더함","target":"section-component-48@main#head","root":"나","fix":["48"],"detail":"카탈로그 [end-slot-fold] · 앱 []"},
  {"spot":"V215","chunk":"F5","kind":"머리 끝 빠짐/더함","target":"section-fill@main#head","root":"나","fix":["68"],"detail":"카탈로그 [end-slot-checker · end-slot-fold] · 앱 [app:zm-fillstd-add]"},
  {"spot":"V217","chunk":"F5","kind":"머리 끝 빠짐/더함","target":"section-appearance@main#head","root":"나","fix":["68"],"detail":"카탈로그 [end-slot-fold] · 앱 [app:zm-app-eye]"},
  {"spot":"V219","chunk":"F5","kind":"머리 끝 빠짐/더함","target":"section-effects@main#head","root":"나","fix":["68"],"detail":"카탈로그 [end-slot-fold] · 앱 [app:zm-fx-add-btn]"},
  {"spot":"V220","chunk":"F5","kind":"머리 끝 빠짐/더함","target":"section-component-68@main#head","root":"나","fix":["68"],"detail":"카탈로그 [end-slot-fold] · 앱 []"},
];
const NEG = [
  {"kind":"칸 빠짐","target":"section-fill@main/cvar:0-0","fix":["01","28"],"why":"감사 이 칸 차이 없음"},
  {"kind":"칸 빠짐","target":"section-layout@main/exclude-padding:0-0","fix":["14","28"],"why":"감사 이 칸 차이 없음"},
  {"kind":"머리 끝 빠짐/더함","target":"section-component-14@main#head","fix":["14"],"why":"같은 머리 판정 · Component 문서 머리 맞는 블럭"},
  {"kind":"머리 끝 빠짐/더함","target":"section-component-ng@main#head","fix":["82"],"why":"같은 머리 판정 · Component 문서 머리 맞는 블럭(프레임 묶음)"},
  {"kind":"머리 끝 빠짐/더함","target":"section-effects@main#head","fix":["01","28"],"why":"fill·appearance 머리 맞는 블럭 감사에 없음 → 같은 판정 Design 머리"},
  /* R1: 옛 12 = gif «절 없음» 자리 blocks 안 → 14 · create-gif 음성 없음(까닭: gif main 블럭 전부 이 줄 차이 자리 · 12 절 없음 · 82/ng 표준 아님) */
  {"kind":"절 없음","target":"section-gif@main","fix":["14"],"why":"Gif main · 이 자리 blocks 밖 · 접힌 절은 펴고 잼"},
  {"kind":"줄 통째 앱 덩이(비율 잃음)","target":"section-component-47@main/bn2-swap","fix":["47"],"why":"같은 문서 같은 블럭 · 통째 아닌 줄"},
];

test.describe('U403 T2 H3 F5', () => defineSpots(test, SPOTS, NEG));
