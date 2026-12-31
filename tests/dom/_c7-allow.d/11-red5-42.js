/* _c7-allow.d/11-red5-42.js — 머리 빨 ⑤ c7 L6 남은 줄(탑-b 261231 브리프 · 지디 마지막 판 09·10·42 = imac-탑-b-빨) 42 슬라이드 · dstd 깃발 켬 L6 만(끔 = ALLOW['42'] 그대로 · sld-preset-select·Preset 은 이미 허용) · 시험만 · 앱 0
   켬 = Layout 절이 표준 문서 section-layout@main 으로 그려짐 → 앱 칸(id 그대로)이 표준 줄 안으로 → Layout 조각에 «새» id · 옛 한글 라벨 = 표준 줄 lab 열쇠로
   근거 = 카탈로그 section-layout@main(cat-fix1 358cc6f·cc9d3b3 둘 다 md5 a77a2e16) 줄 + 켬 런타임 덤프(56490ab46 · 칸마다 가까운 data-rid · data-only · data-std-doc) + 예외 장부 g2.json «42» layout(cat-merge c4b3cb8 · md5 a90b3341 · 판정 a/c)
   앱 js/css·다리 글 0 · rest = null(바이트 줄 없음) → std 줄 안 넣음(판이 안 씀) */
const G2 = '예외 장부 g2.json «42» layout(md5 a90b3341)';
const CAT = '카탈로그 section-layout@main a77a2e16';
module.exports = { on: { '42': {
  added: [
    ['sld-h-number', `${CAT} rid dimensions(@lbl-dimensions · not∌42) · 켬 덤프 data-rid=dimensions · ${G2} Height 판정 a`],
    ['sld-h-number-scrub', `위 칸의 끌기 라벨 · 켬 덤프 같은 줄 data-rid=dimensions`],
    ['sld-cardw-number', `${CAT} rid sld-cardw-number only 42(Card width) · 켬 덤프 data-rid 같음 data-only=42 · ${G2} Card width 판정 c`],
    ['sld-cardw-number-scrub', `위 칸의 끌기 라벨 · 켬 덤프 같은 줄 data-rid=sld-cardw-number`],
  ],
  labelsRemoved: [
    ['레이아웃', `칸 sld-mode 그대로(켬 덤프 data-rid=sld-mode data-only=42) · 라벨 = 표준 줄 lab @lbl-layout(${CAT} rid sld-mode only 42) · ${G2} 레이아웃 모드 판정 c`],
    ['점 표시', `칸 sld-dots-kind 그대로(켬 덤프 data-rid=sld-dots-kind data-only=42) · 라벨 = 표준 줄 lab @lbl-dots(${CAT} rid sld-dots-kind only 42) · ${G2} 점 표시 판정 c`],
  ],
} } };
