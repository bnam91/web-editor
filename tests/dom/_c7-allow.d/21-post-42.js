/* _c7-allow.d/21-post-42.js — 승격 뒤 c7 L6 허용 표 42 슬라이드(탑 270101 «42 근거 · 허용 표 임자 = c7 시험 임자» · 짓는 손 imac-탑-b-빨 · 시험만 · 앱 0 · 판정 f8)
   근거 = 승격 카탈로그 11f1c30 section-layout@dev29(5f7febb1) 줄·rid 글자째 · 칸 ↔ 줄 이음 = 다리 내보낸 값 'rid:칸' → 칸 id(frame.js 42 열쇠 · evalDefault · 소스 글 0)
   탑 글의 앱 소스 줄 번호(sections.js·prop-slide.js·labels.js)·en 라벨 «Layout»·«Dots» = 기대로 안 씀(앱 글 0 규칙) · 새 lab 은 카탈로그 줄 lab 만 */
const CAT = '카탈로그 11f1c30 section-layout@dev29(5f7febb1)';
module.exports = { on: { '42': {
  added: [
    ['sld-h-number', `${CAT} rid sld-h-number only 42 lab @lbl-height · rid dimensions not∋42 · 다리 열쇠 sld-h-number:0-0 → #sld-h-number`],
    ['sld-h-number-scrub', '위 줄 sld-h-number 의 숫자 끌기 손잡이(29·37·55 grd-width-number-scrub 꼴)'],
    ['sld-cardw-number', `${CAT} rid sld-cardw-number only 42 lab «Card width» · 다리 열쇠 sld-cardw-number:0-0 → #sld-cardw-number`],
    ['sld-cardw-number-scrub', '위 줄 sld-cardw-number 의 숫자 끌기 손잡이(같은 꼴)'],
  ],
  labelsRemoved: [
    ['레이아웃', `칸 sld-mode 그대로 · 라벨 = ${CAT} rid sld-mode only 42 lab «Layout mode» · 다리 열쇠 sld-mode:0-0 → #sld-mode`],
    ['점 표시', `칸 sld-dots-kind 그대로 · 라벨 = ${CAT} rid sld-dots-kind only 42 lab «Indicator» · 다리 열쇠 sld-dots-kind:0-0 → #sld-dots-kind`],
  ],
} } };
