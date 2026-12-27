/* u403-t2-f6 — U403 T2 2파 빨강(시험 손 H3 · 덩이 F6 · 자리 23 · root 나 23 / 다 0) · 앱 코드 손 0
 * 자리 = 감사 spots-H3(kind·target·blocks_fix 전부·detail) · detail = 감사가 본 차이(실패 글 대조용 · 판정엔 안 씀)
 * 판정·블럭 넣기·기대값(돌 때 js/dstd/sections.js) = ./_u403-H3.js(_u403-S3 require · _u403-s2 판정 베낌 · 새 판정 절 틀·여러 절 줄 차례)
 * root 나 = 지금 빨강이어야 함 · root 다 = test.fail [M0 전 빨강=예상] · 음성 = 같은 판정을 문서대로 그려지는 블럭/칸에 걸어 초록 · U403_NOFAIL=1 = test.fail 안 붙임 */
const { test } = require('@playwright/test');
const { defineSpots, defineNotControl } = require('./_u403-H3.js');

const SPOTS = [
  {"spot":"V042","chunk":"F6","kind":"머리 끝 빠짐/더함","target":"section-component-22@main#head","root":"나","fix":["22"],"detail":"카탈로그 [end-slot-fold] · 앱 []"},
  {"spot":"V044","chunk":"F6","kind":"머리 끝 빠짐/더함","target":"section-component-25@main#head","root":"나","fix":["25"],"detail":"카탈로그 [end-slot-fold] · 앱 []"},
  {"spot":"V047","chunk":"F6","kind":"머리 끝 빠짐/더함","target":"section-component-27@main#head","root":"나","fix":["27"],"detail":"카탈로그 [end-slot-fold] · 앱 []"},
  {"spot":"V078", "e5": {"32": "닫힘(까닭) · e5 blk60 · 다리 keepOld typography.weight-size «판정 대기 · 지디 261223 ⓑ · 부위 라벨(지디 판정 A4 261128 · rpqa g4#8"},"chunk":"F6","kind":"옛 몸 줄(keepOld)","target":"section-typography@main/weight-size","root":"나","fix":["32"],"detail":"줄 자리에 옛 덩이 prop-field-label"},
  {"spot":"V086", "e5": {"33": "일부러 둠 · e5 blk60 · js/dstd/bridge/shape.js:71 «position: XY, layout: { 'dimensions:0-0': 'dvd-width-number', "},"chunk":"F6","kind":"칸 빠짐","target":"section-layout@main/dimensions:end","root":"나","fix":["33"],"detail":"다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot":"V088","chunk":"F6","kind":"머리 끝 빠짐/더함","target":"section-component-33@main#head","root":"나","fix":["33"],"detail":"카탈로그 [end-slot-fold] · 앱 []"},
  {"spot":"V089", "e5": {"34": "옛 패널에도 없음(L2c · 대성 64bbb9f4 · 지디 261227 기준 «사라짐 아님») = 시험 짝 낡음 → 절 없음 그대로"},"chunk":"F6","kind":"절 없음","target":"section-position@main","root":"나","fix":["34"],"detail":"앱 패널에 이 절 안 보임"},
  {"spot":"V091", "e5": {"34": "옛 패널에도 없음(L2c · 대성 64bbb9f4 · 지디 261227 기준 «사라짐 아님») = 시험 짝 낡음 → 절 없음 그대로"},"chunk":"F6","kind":"절 없음","target":"section-typography@main","root":"나","fix":["34"],"detail":"앱 패널에 이 절 안 보임"},
  {"spot":"V092", "e5": {"34": "옛 패널에도 없음(L2c · 대성 64bbb9f4 · 지디 261227 기준 «사라짐 아님») = 시험 짝 낡음 → 절 없음 그대로"},"chunk":"F6","kind":"절 없음","target":"section-fill@main","root":"나","fix":["34"],"detail":"앱 패널에 이 절 안 보임"},
  {"spot":"V093", "e5": {"34": "옛 패널에도 없음(L2c · 대성 64bbb9f4 · 지디 261227 기준 «사라짐 아님») = 시험 짝 낡음 → 절 없음 그대로"},"chunk":"F6","kind":"절 없음","target":"section-stroke@main","root":"나","fix":["34"],"detail":"앱 패널에 이 절 안 보임"},
  {"spot":"V095","chunk":"F6","kind":"머리 끝 빠짐/더함","target":"section-component-34@main#head","root":"나","fix":["34"],"detail":"카탈로그 [end-slot-fold] · 앱 []"},
  {"spot":"V154","chunk":"F6","kind":"머리 끝 빠짐/더함","target":"section-component-44@main#head","root":"나","fix":["44"],"detail":"카탈로그 [end-slot-fold] · 앱 []"},
  {"spot":"V155","chunk":"F6","kind":"머리 끝 빠짐/더함","target":"section-component-45@main#head","root":"나","fix":["45"],"detail":"카탈로그 [end-slot-fold] · 앱 []"},
  {"spot":"V156","chunk":"F6","kind":"칸 빠짐","target":"section-layout@main/gap:0-0","root":"나","fix":["46"],"detail":"다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot":"V157","chunk":"F6","kind":"칸 빠짐","target":"section-layout@main/gap:0-1","root":"나","fix":["46"],"detail":"다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot":"V161", "e5": {"46": "닫힘(까닭) · e5 blk60 · 다리 keepOld typography.weight-size «판정 대기 · 지디 261223 ⓑ · 부위 라벨(지디 판정 A4 261128 · rpqa g4#8"},"chunk":"F6","kind":"옛 몸 줄(keepOld)","target":"section-typography@main/weight-size","root":"나","fix":["46"],"detail":"줄 자리에 옛 덩이 prop-field-label"},
  {"spot":"V168","chunk":"F6","kind":"머리 끝 빠짐/더함","target":"section-component-46@main#head","root":"나","fix":["46"],"detail":"카탈로그 [end-slot-fold] · 앱 []"},
  {"spot":"V170","chunk":"F6","kind":"칸 빠짐","target":"section-component-46@main/rdl-center-none:0-1","root":"나","fix":["46"],"detail":"다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot":"V171","chunk":"F6","kind":"칸 빠짐","target":"section-component-46@main/rdl-center-none:0-2","root":"나","fix":["46"],"detail":"다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot":"V172", "e5": {"46": "닫힘(까닭) · e5 blk60 · 다리 state special:Center.rdl-centerclip-circle:0-0 «가운데가 이미지일 때만 자르기 줄(prop-radial.js:277-2"},"chunk":"F6","kind":"칸 빠짐","target":"section-component-46@main/rdl-centerclip-circle:0-1","root":"나","fix":["46"],"detail":"다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot":"V173","chunk":"F6","kind":"칸 빠짐","target":"section-component-46@main/rdl-label-outside:0-1","root":"나","fix":["46"],"detail":"다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot":"V174","chunk":"F6","kind":"칸 빠짐","target":"section-component-46@main/rdl-label-outside:0-2","root":"나","fix":["46"],"detail":"다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
  {"spot":"V175","chunk":"F6","kind":"칸 빠짐","target":"section-component-46@main/rdl-label-outside:0-3","root":"나","fix":["46"],"detail":"다리 칸 못 찾음(stdEmpty · 흐림 아님)"},
];
const NEG = [
  {"kind":"머리 끝 빠짐/더함","target":"section-component-14@main#head","fix":["14"],"why":"같은 머리 판정 · Component 문서 머리 맞는 블럭"},
  {"kind":"머리 끝 빠짐/더함","target":"section-component-ng@main#head","fix":["82"],"why":"같은 머리 판정 · Component 문서 머리 맞는 블럭"},
  {"kind":"옛 몸 줄(keepOld)","target":"section-typography@main/weight-size","fix":["01"],"why":"1파 S3 F6 음성과 같음 · 30 뺌 = e5 blk60 닫힘(까닭) 틈 블럭(음성 못 됨 · 지디 261227)"},
  {"kind":"칸 빠짐","target":"section-layout@main/dimensions:end","fix":["22","29"],"why":"감사 이 칸 차이 없음"},
  {"kind":"칸 빠짐","target":"section-layout@main/gap:0-0","fix":["32","82"],"why":"감사 이 칸 차이 없음"},
  {"kind":"칸 빠짐","target":"section-layout@main/gap:0-1","fix":["32","82"],"why":"감사 이 칸 차이 없음"},
  {"kind":"절 없음","target":"section-position@main","fix":["01","22"],"why":"main · 감사 차이 없음"},
  {"kind":"절 없음","target":"section-typography@main","fix":["01","30"],"why":"main · 감사 차이 없음"},
  {"kind":"절 없음","target":"section-fill@main","fix":["01","22"],"why":"main · 감사 차이 없음"},
  {"kind":"절 없음","target":"section-stroke@main","fix":["01","22"],"why":"main · 감사 차이 없음"},
  {"kind":"칸 빠짐","target":"section-component-46@main/rdl-center-none:0-0","fix":["46"],"why":"같은 줄 · 차이 없는 칸"},
];

test.describe('U403 T2 H3 F6', () => { defineSpots(test, SPOTS, NEG); defineNotControl(test); });
