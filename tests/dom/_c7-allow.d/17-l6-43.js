/* _c7-allow.d/17-l6-43.js — c7 L6 카드(탑 261231 · 지디 손 판 · 가름 f3 ddad24d5) 43 비교표 · dstd 깃발 켬 L6 만(끔 = ALLOW['43'] 그대로) · 시험만 · 앱 0
   켬 = apply.js:72 DOC_OF{padding → layout} 가 옛 Padding 절(prop-comparison.js:219)을 표준 Layout 문서(section-layout@main)로 같이 그림 + 다리 bridge/card.js:133 · Overlap·Row height = Component 로(지디 261229 ⑩)
   근거 = 카탈로그 표준 문서 줄(앱 js/dstd/sections.js section-layout@main · Component 문서 section-component-43@main) + 다리 줄 · 표지·공백 뺀 바이트 줄 = 지디 (ㄴ) std 잼으로만 건넘(굳힘 0) */
const L = 'section-layout@main', B = 'bridge/card.js:133';
const MOVED = '지디 261229 ⑩ «나간 줄 = cmp-ovl-num · cmp-rowh-num[43 → Component]»(section-layout@main ids 글 sections.js:10510)';
module.exports = { on: { '43': {
  removed: [
    ['cmp-ovl-num', `Component special:Featured 끝 줄(bridge/card.js:130 · section-component-43@main rid sections.js:5315) · ${MOVED} · L7 사라짐 0(c7a log-B)`],
    ['cmp-ovl-num-scrub', `위 칸의 끌기 라벨(layoutSlotNumberHTML · prop-comparison.js:218) · 칸과 같이 Component 로`],
    ['cmp-rowh-num', `Component content 줄(bridge/card.js:128 'cmp-rowh-num:0-0' · section-component-43@main rid sections.js:5199) · ${MOVED} · L7 사라짐 0(c7a log-B)`],
    ['cmp-rowh-num-scrub', `위 칸의 끌기 라벨(layoutSlotNumberHTML · prop-comparison.js:218) · 칸과 같이 Component 로`],
  ],
  added: [
    ['cmp-padx-num', `${L} rid indiv-pad(sections.js:9810 · not 에 43 없음) · 다리 ${B} 'indiv-pad' · 옛 Padding 절(prop-comparison.js:219)`],
    ['cmp-padx-num-scrub', `위 칸의 끌기 라벨(layoutPadSlotHTML · prop-comparison.js:219) · ${L} rid indiv-pad(sections.js:9810)`],
    ['cmp-pady-num', `같은 패딩 슬롯 상하 칸(layoutPadSlotHTML yId · prop-comparison.js:219) · ${L} rid indiv-pad(sections.js:9810) · 다리 ${B} 'indiv-pad'(슬롯째)`],
    ['cmp-pady-num-scrub', `위 칸의 끌기 라벨(prop-comparison.js:219) · ${L} rid indiv-pad(sections.js:9810)`],
  ],
  std: [L, '지디 (ㄴ) 261231 꼴(44·46 와 같음) · 켬 Layout = 표준 절 문서로 그려짐(apply.js:45·232 data-std-doc) · 잼 = data-std-doc + only∋43 줄 집합(sections.js:9925) · 바이트 굳힘 0'],
  labelsRemoved: [
    ['Overlap', `칸 cmp-ovl-num 이 Component 로(위 removed · bridge/card.js:130) · 옛 라벨(prop-comparison.js:218)도 같이`],
    ['Row height', `칸 cmp-rowh-num 이 Component 로(위 removed · bridge/card.js:128) · 옛 라벨(prop-comparison.js:218)도 같이`],
  ],
} } };
