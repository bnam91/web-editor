/* _c7-allow.d/14-l6-35.js — c7 L6 카드(탑 261231 · 지디 손 판 · 가름 f3 ddad24d5) 35 스텝 · dstd 깃발 켬 L6 만(끔 = ALLOW['35'] 그대로) · 시험만 · 앱 0
   켬 = apply.js:72 DOC_OF{size,padding → layout} 가 옛 Size·Padding 절(prop-step.js:149·165)을 표준 Layout 문서(section-layout@main)로 같이 그림 + 다리 bridge/card.js:115 → Layout 조각에 «새» id · 옛 라벨 걷음
   근거 = 카탈로그 표준 문서 줄(앱 js/dstd/sections.js section-layout@main) + 다리 줄 · 바이트 줄 없음(이 블럭 L6 = 새 칸·사라진 라벨 둘뿐) */
const L = 'section-layout@main', B = 'bridge/card.js:115';
module.exports = { on: { '35': {
  added: [
    ['stb-padl-number', `${L} rid indiv-pad(sections.js:9810 · not 에 35 없음) · 다리 ${B} 'indiv-pad' · 옛 Padding 절(prop-step.js:165)`],
    ['stb-padl-number-scrub', `위 칸의 끌기 라벨(layoutPadSlotHTML · prop-step.js:165) · ${L} rid indiv-pad(sections.js:9810)`],
    ['stb-padr-number', `같은 패딩 슬롯 오른쪽 칸(layoutPadSlotHTML rId · prop-step.js:165) · ${L} rid indiv-pad(sections.js:9810) · 다리 ${B} 'indiv-pad'(슬롯째)`],
    ['stb-padr-number-scrub', `위 칸의 끌기 라벨(prop-step.js:165) · ${L} rid indiv-pad(sections.js:9810)`],
    ['stb-ph-chain', `같은 패딩 슬롯 끝 사슬(chainId · prop-step.js:166) · ${L} rid indiv-pad(sections.js:9810)`],
    ['stb-num-size-number', `${L} rid stb-num-size-number only 35(sections.js:10254) · 다리 ${B} 'stb-num-size-number:0-0' · 옛 Size 절(prop-step.js:149)`],
    ['stb-num-size-number-scrub', `위 칸의 끌기 라벨(layoutSizeRowHTML one · prop-step.js:149) · ${L} rid stb-num-size-number(sections.js:10254)`],
  ],
  labelsRemoved: [
    ['스타일', `연결선 스타일 칸 stb-connector-style-select 은 표준 줄(${L} sections.js:10289 lab @lbl-style)로 · 홀로 남는 옛 이름표(prop-step.js:158)는 보관함(다리 exc bridge/card.js:119 drop '[id="stb-connector-style-row"] > .prop-label')`],
  ],
} } };
