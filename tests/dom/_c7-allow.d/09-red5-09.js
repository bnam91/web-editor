/* _c7-allow.d/09-red5-09.js — 머리 빨 ⑤ c7 L6 남은 줄(탑-b 261231 브리프 · 지디 마지막 판 09·10·42 = imac-탑-b-빨) 09 태그 묶음 · dstd 깃발 켬 L6 만(끔 = ALLOW['09'] 그대로) · 시험만 · 앱 0
   켬 = Layout 절이 표준 문서 section-layout@main 으로 그려짐 → 앱 칸(id 그대로)이 표준 줄 안으로 → Layout 조각에 «새» id
   근거 = 카탈로그 section-layout@main(cat-fix1 358cc6f·cc9d3b3 둘 다 md5 a77a2e16) 줄 + 켬 런타임 덤프(56490ab46 · 칸마다 가까운 data-rid · data-std-doc) + 예외 장부 g1.json «09» layout(cat-merge c4b3cb8 · md5 d333f69a · 판정 a/b/c)
   앱 js/css·다리 글 0 · rest = null(바이트 줄 없음) → std 줄 안 넣음(판이 안 씀) */
const G1 = '예외 장부 g1.json «09» layout(md5 d333f69a)';
const CAT = '카탈로그 section-layout@main a77a2e16';
module.exports = { on: { '09': {
  added: [
    ['lg-width-number', `${CAT} rid dimensions(@lbl-dimensions · not∌09) · 켬 덤프 data-rid=dimensions · ${G1} W 판정 a`],
    ['lg-width-number-scrub', `위 칸의 끌기 라벨 · 켬 덤프 같은 줄 data-rid=dimensions`],
    ['lg-padx-number', `${CAT} rid indiv-pad(Padding · not∌09) · 켬 덤프 data-rid=indiv-pad · ${G1} 패딩 좌우 판정 b`],
    ['lg-padx-number-scrub', `위 칸의 끌기 라벨 · 켬 덤프 같은 줄 data-rid=indiv-pad`],
    ['lg-pady-number', `${CAT} rid indiv-pad · 켬 덤프 data-rid=indiv-pad · ${G1} 패딩 상하 판정 a`],
    ['lg-pady-number-scrub', `위 칸의 끌기 라벨 · 켬 덤프 같은 줄 data-rid=indiv-pad`],
    ['lg-all-height-number', `${CAT} rid lg-all-height-number only 09(@lbl-total-height) · 켬 덤프 data-rid 같음 data-only=09 · ${G1} 전체 높이 판정 c`],
    ['lg-all-height-number-scrub', `위 칸의 끌기 라벨 · 켬 덤프 같은 줄 data-rid=lg-all-height-number`],
  ],
} } };
