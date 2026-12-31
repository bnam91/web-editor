/* _c7-allow.d/16-l6-41.js — c7 L6 카드(탑 261231 · 지디 손 판 · 가름 f3 ddad24d5) 41 인증서 · dstd 깃발 켬 L6 만(끔 = ALLOW['41'] 그대로) · 시험만 · 앱 0
   켬 = apply.js:72 DOC_OF{padding → layout} 가 옛 Padding 절(prop-cert.js:81)을 표준 Layout 문서(section-layout@main)로 같이 그림 + 다리 bridge/card.js:90 → Layout 조각에 crt-fullbleed · 칸 차례 = 문서 줄 차례 · 옛 라벨 걷음
   근거 = 카탈로그 표준 문서 줄(앱 js/dstd/sections.js section-layout@main) + 다리 줄 · 바이트 줄 없음 */
const L = 'section-layout@main', B = 'bridge/card.js:90';
module.exports = { on: { '41': {
  added: [
    ['crt-fullbleed', `${L} rid exclude-padding(sections.js:9943 · not 에 41 없음) · 다리 ${B} 'exclude-padding:0-0' · 옛 Padding 절(prop-cert.js:81-82)`],
  ],
  idOrder: [['psec-layout', 'psec-layout-body', 'crt-gapx-number-scrub', 'crt-gapx-number', 'crt-gapy-number-scrub', 'crt-gapy-number', 'crt-fullbleed', 'crt-sheeth-number-scrub', 'crt-sheeth-number', 'crt-overlap'],
    `문서 줄 차례 = gap(sections.js:9847) → exclude-padding(9943) → only 41 crt-sheeth-number(10373) → crt-overlap(10385) · 41 skip dimensions·indiv-pad·clip-content(${B}+3) · 끔 idOrder 에 crt-fullbleed 하나 낌`],
  labelsRemoved: [
    ['겹침 순서', `칸 crt-overlap 그대로(prop-cert.js:76) · 라벨 = 표준 줄 lab @lbl-stacking-order(${L} sections.js:10385) · 다리 ${B} 'crt-overlap:0-0'`],
    ['용지 높이', `칸 crt-sheeth-number 그대로(prop-cert.js:47) · 라벨 = 표준 줄 lab @lbl-sheet-height(${L} sections.js:10373) · 다리 ${B} 'crt-sheeth-number:0-0'`],
  ],
} } };
