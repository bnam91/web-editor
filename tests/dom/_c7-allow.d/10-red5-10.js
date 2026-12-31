/* _c7-allow.d/10-red5-10.js — 머리 빨 ⑤ c7 L6 남은 줄(탑-b 261231 브리프 · 지디 마지막 판 09·10·42 = imac-탑-b-빨) 10 아이콘 텍스트 · dstd 깃발 켬 L6 만(끔 = ALLOW['10'] 그대로) · 시험만 · 앱 0
   켬 = Layout 절이 표준 문서 section-layout@main 으로 그려짐 → 앱 칸(id 그대로)이 표준 줄 안으로 → Layout 조각에 «새» id · 표지·공백 뺀 바이트 줄 = 지디 (ㄴ) std 잼으로만 건넘(굳힘 0)
   근거 = 카탈로그 section-layout@main(cat-fix1 358cc6f·cc9d3b3 둘 다 md5 a77a2e16) 줄 + 켬 런타임 덤프(56490ab46 · 칸마다 가까운 data-rid · data-std-doc) + 예외 장부 g2.json «10» layout(cat-merge c4b3cb8 · md5 a90b3341 · 판정 a)
   앱 js/css·다리 글 0 */
const G2 = '예외 장부 g2.json «10» layout(md5 a90b3341)';
const CAT = '카탈로그 section-layout@main a77a2e16';
const DIM = `${CAT} rid dimensions(@lbl-dimensions · not∌10) · 켬 덤프 data-rid=dimensions`;
const PAD = `${CAT} rid indiv-pad(Padding · not∌10) · 켬 덤프 data-rid=indiv-pad · ${G2} Padding 좌우·상하 + Individual padding 판정 a`;
module.exports = { on: { '10': {
  added: [
    ['txt-width-number', `${DIM} · ${G2} Width 판정 a`],
    ['txt-width-number-scrub', `위 칸의 끌기 라벨 · ${DIM}`],
    ['txt-ratio', `${DIM} · ${G2} 끝 슬롯 Hug 토글 판정 a`],
    ...['ph', 'pv', 'pl', 'pt', 'pr', 'pb'].flatMap((k) => [[`txt-${k}-number`, PAD], [`txt-${k}-number-scrub`, `위 칸의 끌기 라벨 · ${PAD}`]]),
    ['txt-ph-chain', PAD],
  ],
  std: ['section-layout@main', '지디 (ㄴ) 261231 · 켬 Layout = 표준 절 문서로 그려짐(켬 덤프 data-std-doc=section-layout@main 하나) · 잼 = data-std-doc + only∋10 줄 집합(카탈로그 a77a2e16 = 빈 집합 · 켬 덤프 only 줄 0) · 바이트 굳힘 0'],
} } };
