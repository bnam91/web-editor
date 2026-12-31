/* _c7-allow.d/22-post-8.js — 승격 뒤 c7 L6 «근거 못 댄 8» 걷음(지디 270101 «f8 표대로 다 카탈로그 줄 안» · 짓는 손 imac-탑-b-빨 · 시험만 · 앱 0 · 예외·명부 덧 0 · 판정 f8)
   근거 = 승격 카탈로그 11f1c30 줄 rid·문서 이름 글자째: section-layout@dev29(5f7febb1) · section-component-37@dev59(c6564df2)
   칸 ↔ 줄 = 다리 내보낸 값 'rid:칸' → 칸 id(brk/link.mjs · evalDefault · 소스 글 0) · «다리 열쇠 없음» 칸 = 같은 줄의 다음 칸(0-1)·끝(end)·손잡이(-scrub) 로 적음 · 앱 지금 출력 근거 0 */
const L = 'section-layout@dev29(5f7febb1)', C37 = 'section-component-37@dev59(c6564df2)';
const sc = (id, why) => [[id, why], [`${id}-scrub`, `위 칸 ${id} 의 숫자 끌기 손잡이(같은 줄)`]];
const grid = (n, key) => [
  ...sc('grd-width-number', `${L} rid dimensions-w (only∋29·37·55) 0-0 · ${key}`),
  ['grd-width-mode', `${L} rid dimensions-w 0-1(칸 끝 너비 모드 Fixed/Fill)`],
  ['grd-ratio', `${L} rid dimensions-w end`],
  ...sc('grd-cellpady-number', `${L} rid pad-y (only 29·37·55) 0-0 · 다리 열쇠 pad-y:0-0`),
  ['grd-use-padx', `${L} rid exclude-padding (only·not 없음) 0-0 · 다리 열쇠 exclude-padding:0-0`],
  ['grd-cellall-padding', `${L} rid grd-cellall-padding (only 29·37·55 · lab «Cell padding (px)») 0-0`],
  ['grd-cellall-pad-chain', `${L} rid grd-cellall-padding end`],
];
module.exports = { on: {
  '29': { added: grid('29', '다리 열쇠 dimensions-w:0-0') },
  '55': { added: grid('55', '55 다리 열쇠 없음 · 줄 only∋55') },
  '37': {
    added: grid('37', '다리 열쇠 dimensions-w:0-0'),
    addedDrop: [['grd-flatten-cols', `끔 허용 «새 칸» grd-flatten-cols(260cee533 Grid picker 부품 꼴) · 켬 = ${C37} rid grd-flatten-cols(«Flatten columns» · special:Grid) = Component 문서 줄 · Layout 줄 0`]],
    removed: [['grd-valign-group', `11f1c30 sections/ 어느 문서에도 rid grd-valign-group 줄 0 · 37 Layout 세로 정렬 = ${L} rid grd-cellall-valign(only 29·37·55) · ${C37} 은 grd-nest-valign-group·grd-halign-group·grd-kid-add-kind 만`]],
    slot: [null, `옛 자 걷음(지디 270101): ${L} 에 37 Layout align6 줄 0(37 정렬 = grd-cellall-align·grd-cellall-valign select 줄)`],
  },
  '31': { added: [
    ...sc('cvb-w', `${L} rid dimensions 0-0 (not∌31) · 다리 열쇠 dimensions:0-0`),
    ...sc('cvb-h', `${L} rid dimensions 0-1`),
    ['cvb-ratio', `${L} rid dimensions end`],
    ...sc('cvb-padx-number', `${L} rid indiv-pad (lab Padding · not∌31) · 다리 열쇠 indiv-pad`),
    ['cvb-fullbleed-toggle', `${L} rid exclude-padding 0-0`],
    ['cvb-img-ratio', `${L} rid cvb-img-ratio (only 31 · @lbl-image-ratio) 0-0`],
    ['cvb-img-ratio-reset', `${L} rid cvb-img-ratio end`],
  ] },
  '35': { added: [
    ...sc('stb-padl-number', `${L} rid indiv-pad (not∌35) 0-0 · 다리 열쇠 indiv-pad`),
    ...sc('stb-padr-number', `${L} rid indiv-pad 0-1 (다리 열쇠 없음 · 같은 줄 둘째 칸)`),
    ['stb-ph-chain', `${L} rid indiv-pad end (다리 열쇠 없음 · 같은 줄 끝)`],
    ...sc('stb-num-size-number', `${L} rid stb-num-size-number (only 35 · @lbl-badge) 0-0`),
  ] },
  '43': { added: [
    ...sc('cmp-padx-num', `${L} rid indiv-pad (not∌43) 0-0 · 다리 열쇠 indiv-pad`),
    ...sc('cmp-pady-num', `${L} rid indiv-pad 0-1 (다리 열쇠 없음 · 같은 줄 둘째 칸)`),
  ] },
} };
