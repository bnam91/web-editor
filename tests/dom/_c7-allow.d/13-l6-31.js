/* _c7-allow.d/13-l6-31.js — c7 L6 카드(탑 261231 · 지디 손 판 · 가름 f3 ddad24d5) 31 심플카드 · dstd 깃발 켬 L6 만(끔 = ALLOW['31'] 그대로) · 시험만 · 앱 0
   켬 = apply.js:72 DOC_OF{size,padding → layout} 가 옛 Size·Padding 절(prop-simple-card.js:445·526)을 표준 Layout 문서(section-layout@main)로 같이 그림 + 다리 bridge/card.js:169 가 칸(id 그대로)을 표준 줄로 → Layout 조각에 «새» id · 옛 라벨 줄 걷음
   근거 = 카탈로그 표준 문서 줄(앱 js/dstd/sections.js section-layout@main) + 다리 줄 · 끔 snap(박은 바이트 #198) = 켬엔 std 잼으로만 건넘(굳힘 0) */
const L = 'section-layout@main', B = 'bridge/card.js:169';
module.exports = { on: { '31': {
  removed: [
    ['cvb-align-group', `옛 Layout «Text Align» 묶음(prop-simple-card.js:503) → 켬 Typography text-alignment:0-0 줄(bridge/card.js:170) · 노드째 옮김 · L7 사라짐 0(c7a log-B)`],
  ],
  added: [
    ['cvb-w', `${L} rid dimensions:0-0(sections.js:9685) · 다리 ${B} 'dimensions:0-0' · 옛 Size 절(prop-simple-card.js:446)`],
    ['cvb-w-scrub', `위 칸의 끌기 라벨(layoutSizeRowHTML · prop-simple-card.js:446) · ${L} rid dimensions(sections.js:9685)`],
    ['cvb-h', `${L} rid dimensions:0-1(sections.js:9685) · 다리 ${B} 'dimensions:0-1' · 옛 Size 절(prop-simple-card.js:447)`],
    ['cvb-h-scrub', `위 칸의 끌기 라벨(layoutSizeRowHTML · prop-simple-card.js:447) · ${L} rid dimensions(sections.js:9685)`],
    ['cvb-padx-number', `${L} rid indiv-pad(sections.js:9810) · 다리 ${B} 'indiv-pad' · 옛 Padding 절(prop-simple-card.js:527)`],
    ['cvb-padx-number-scrub', `위 칸의 끌기 라벨(layoutPadSlotHTML · prop-simple-card.js:527) · ${L} rid indiv-pad(sections.js:9810)`],
    ['cvb-fullbleed-toggle', `${L} rid exclude-padding(sections.js:9943 · not 에 31 없음) · 다리 ${B} 'exclude-padding:0-0' · 옛 Padding 절(prop-simple-card.js:528)`],
    ['cvb-img-ratio', `${L} rid cvb-img-ratio only 31(sections.js:10140) · 다리 ${B} 'cvb-img-ratio:0-0' · 옛 Size 절(prop-simple-card.js:449)`],
    ['cvb-img-ratio-reset', `${L} rid cvb-img-ratio 끝 칸(sections.js:10140) · 다리 ${B} 'cvb-img-ratio:end' · 옛 Size 절(prop-simple-card.js:450)`],
  ],
  std: [L, '지디 (ㄴ) 261231 꼴(44·46 와 같음) · 켬 Layout = 표준 절 문서로 그려짐(apply.js:45·232 data-std-doc) · 잼 = data-std-doc + only∋31 줄 집합(sections.js:9798·9925·10140·10153·10165·10181·10201) · 바이트 굳힘 0'],
  rest: ['same', '끔 rest snap(ALLOW["31"].snap · 82663bbe6 끔 덤프) = 켬 문서 그림과 같을 수 없음 → 켬은 위 std 잼(굳힘 0 · 탑 261231 «바이트 굳힘 ⛔»)'],
  labelsRemoved: [
    ['Label mode', `칸 cvb-label-mode-group 그대로(prop-simple-card.js:460·462) · 라벨 = 표준 줄 lab @lbl-label-mode(${L} sections.js:10165) · 다리 ${B} 'cvb-label-mode:0-0'`],
    ['Label position', `칸 그대로(prop-simple-card.js:469) · 라벨 = 표준 줄 lab @lbl-label-position(${L} sections.js:10181) · 다리 ${B} 'cvb-label-pos:0-0'`],
    ['Text Align', `칸 cvb-align-group 이 Typography 로(bridge/card.js:170 · 위 removed) · 옛 라벨(prop-simple-card.js:502)만 남지 않음`],
    ['Vertical position', `칸 cvb-tvoffset-number 그대로(prop-simple-card.js:501) · 라벨 = 표준 줄 lab @lbl-vertical-position(${L} sections.js:10201) · 다리 ${B} 'cvb-tvoffset-number:0-0'`],
  ],
} } };
