/* _c7-allow.d/15-l6-36.js — c7 L6 카드(탑 261231 · 지디 손 판 · 가름 f3 ddad24d5) 36 채팅 · dstd 깃발 켬 L6 만(끔 = ALLOW['36'] 그대로) · 시험만 · 앱 0
   켬 = apply.js:72 DOC_OF{size,padding → layout} 가 옛 Size·Padding 절(prop-chat.js:179·181)을 표준 Layout 문서(section-layout@main)로 같이 그림 + 다리 bridge/card.js:145 → Layout 조각에 «새» id · 옛 라벨 걷음
   근거 = 카탈로그 표준 문서 줄(앱 js/dstd/sections.js section-layout@main) + 다리 줄 · 표지·공백 뺀 바이트 줄 = 지디 (ㄴ) std 잼으로만 건넘(굳힘 0) */
const L = 'section-layout@main', B = 'bridge/card.js:145';
module.exports = { on: { '36': {
  added: [
    ['chb-padding-val', `${L} rid indiv-pad(sections.js:9810 · not 에 36 없음) · 다리 ${B} 'indiv-pad' · 옛 Padding 절(prop-chat.js:181)`],
    ['chb-padding-val-scrub', `위 칸의 끌기 라벨(layoutPadSlotHTML · prop-chat.js:181) · ${L} rid indiv-pad(sections.js:9810)`],
    ['chb-fullbleed-toggle', `${L} rid exclude-padding(sections.js:9943 · not 에 36 없음) · 다리 ${B} 'exclude-padding:0-0' · 옛 Padding 절(prop-chat.js:181)`],
    ['chb-bubble-padding-val', `${L} rid chb-bubble-padding-val only 36(sections.js:10361) · 다리 ${B} · 옛 Padding 절(prop-chat.js:181)`],
    ['chb-bubble-padding-val-scrub', `위 칸의 끌기 라벨(layoutSlotNumberHTML · prop-chat.js:181) · ${L} rid chb-bubble-padding-val(sections.js:10361)`],
    ['chb-bubble-maxw-val', `${L} rid chb-bubble-maxw-val only 36(sections.js:10301) · 다리 ${B} · 옛 Size 절(prop-chat.js:179)`],
    ['chb-bubble-maxw-val-scrub', `위 칸의 끌기 라벨(layoutSlotNumberHTML · prop-chat.js:179) · ${L} rid chb-bubble-maxw-val(sections.js:10301)`],
    ['chb-tail-val', `${L} rid chb-tail-val only 36(sections.js:10313) · 다리 ${B} · 옛 Size 절(prop-chat.js:179)`],
    ['chb-tail-val-scrub', `위 칸의 끌기 라벨(prop-chat.js:179) · ${L} rid chb-tail-val(sections.js:10313)`],
    ['chb-profile-size-num', `${L} rid chb-profile-size-num only 36(sections.js:10325) · 다리 ${B} · 옛 Size 절(prop-chat.js:179)`],
    ['chb-profile-size-num-scrub', `위 칸의 끌기 라벨(prop-chat.js:179) · ${L} rid chb-profile-size-num(sections.js:10325)`],
  ],
  std: [L, '지디 (ㄴ) 261231 꼴(44·46 와 같음) · 켬 Layout = 표준 절 문서로 그려짐(apply.js:45·232 data-std-doc) · 잼 = data-std-doc + only∋36 줄 집합(sections.js:9925·10301·10313·10325·10337·10349·10361) · 바이트 굳힘 0'],
  labelsRemoved: [
    ['Profile gap', `칸 chb-profile-gap-num 그대로(prop-chat.js:180) · 라벨 = 표준 줄 lab @lbl-profile-gap(${L} sections.js:10337) · 다리 ${B} 'chb-profile-gap-num:0-0'`],
    ['Profile position', `칸 chb-profile-y-num 그대로(prop-chat.js:180) · 라벨 = 표준 줄 lab @lbl-profile-position(${L} sections.js:10349) · 다리 ${B} 'chb-profile-y-num:0-0'`],
  ],
} } };
