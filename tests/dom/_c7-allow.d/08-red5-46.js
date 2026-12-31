/* _c7-allow.d/08-red5-46.js — 머리 빨 ⑤(탑 261231 · 가름 f3 58777793) 46 방사형 · dstd 깃발 켬 L6 만(끔 = ALLOW['46'] 그대로) · 시험만 · 앱 0
   켬 = 다리 js/dstd/bridge/shape.js:106-107 이 앱 칸(id 그대로)을 표준 Layout 절(카탈로그 section-layout@main)로 옮김 → Layout 조각에 «새» id · 옛 한글 라벨 = 켬 영어(prop-radial.js:236-237 _EN)
   근거 = 카탈로그 표준 문서 줄(앱 js/dstd/sections.js section-layout@main) + 예외 장부 g6.json «46» layout 칸(cat-merge c4b3cb8 · md5 71b194a1 · 판정 a/c) · 표지·공백 뺀 바이트 줄 = 지디 (ㄴ) std 잼으로만 건넘(굳힘 0) */
const G6 = '예외 장부 g6.json «46» layout(md5 71b194a1)';
module.exports = { on: { '46': {
  added: [
    ['rdl-padx-number', `section-layout@main rid indiv-pad(sections.js:9810) · 다리 shape.js:106 'indiv-pad' · ${G6} 패딩 좌우 판정 a(prop-radial.js:244)`],
    ['rdl-padx-number-scrub', `위 칸의 끌기 라벨(layoutPadSlotHTML · prop-radial.js:244) · section-layout@main rid indiv-pad(sections.js:9810)`],
    ['rdl-fullbleed-toggle', `section-layout@main rid exclude-padding(sections.js:9943) · 다리 shape.js:106 'exclude-padding:0-0' · ${G6} Exclude padding 판정 a(prop-radial.js:246)`],
    ['rdl-clip-toggle', `section-layout@main rid clip-content(sections.js:10017) · 다리 shape.js:106 'clip-content:0-0' · ${G6} Clip content 판정 a(prop-radial.js:247)`],
    ['rdl-cell-number', `section-layout@main rid rdl-cell-number only 46(sections.js:10468) · 다리 shape.js:107 · ${G6} 칸 크기 판정 c(prop-radial.js:234)`],
    ['rdl-cell-number-scrub', `위 칸의 끌기 라벨(_slotNum · prop-radial.js:234) · section-layout@main rid rdl-cell-number(sections.js:10468)`],
  ],
  std: ['section-layout@main', '지디 (ㄴ) 261231 · 켬 Layout = 표준 절 문서로 그려짐(지디 261227 ① · 카탈로그 표준) · 잼 = data-std-doc + only∋46 줄 집합(sections.js:10468·10480·10492) · 바이트 굳힘 0'],
  labelsRemoved: [
    ['반지름', `칸 rdl-radius-number 그대로(다리 shape.js:107) · 켬 라벨 Radius(prop-radial.js:236 _EN) = 표준 줄 lab @lbl-radius(section-layout@main sections.js:10480) · ${G6} 반지름 판정 c`],
    ['시작 각도', `칸 rdl-start-number 그대로(다리 shape.js:107) · 켬 라벨 Start angle(prop-radial.js:237 _EN) = 표준 줄 lab @lbl-start-angle(section-layout@main sections.js:10492) · ${G6} 시작 각도 판정 c`],
  ],
} } };
