/* _c7-allow.js — c7 [판정] L6 «허용 변화 목록» (②시험 · 지디 판정 12-12 · 바탕 c249b77b9 · 근거표 srv C7-BASE-DIFF-0914.md)
 *   블럭 × 칸 id × (커밋 sha · 현빈 번호) 로 좁게 — 블럭 통째·절 통째 허용 0 · 스냅샷 c7-base.json 손 0.
 *   known = «알려진»(갈래 못 찾음 · 쟝 가름 뒤 지디가 줌) — 허용 아님 → 따로 알려진 빨.
 *   removed/added = Layout 절 안 칸 id · labels* = 보이는 라벨 · dataOrder = 절 머리 표지(0d3262457 f6 켬) · slot = 정렬 6 한 줄 슬롯 · idOrder = 칸 차례 · rest='same' = 그 밖 바이트(표지·공백 뺀) 같음 */
/* ★기대 바뀜(s0pos 0706da557 · 지디 (가) · padBeforeLayout 키 = data-order 이름): 31·46 dataOrder std → padBeforeLayout+std · 41·44 null → padBeforeLayout(s0pos 09a73e4c2 실측 · f4 수지 판 확인) */
const ALLOW = {
 "09": {
  "why": "8b7f4cbbf·a6612d39a(C8 A 라벨 그룹) · 13077",
  "removed": [],
  "added": [],
  "labelsRemoved": [
   "Alignment"
  ],
  "labelsAdded": [],
  "dataOrder": "itext+std",
  "slot": null,
  "idOrder": null,
  "rest": null,
  "layoutGone": false
 },
 "28": {
  "why": "85518f63f·1b06973e5·1a567d2e8(정렬 6 공용 align6) · 13077·13320 · ★0.9.14.1 G1 cf09badea(s0pos · 지디·탑 판 261214) — 프레임 Layout 조각 안 냄 · 숨은 정렬 단추 = Padding 조각으로(패널 id 그대로 · L7 사라짐 0)",
  "removed": ["psec-layout","psec-layout-body","ss-align-group","ss-align-left","ss-align-hcenter","ss-align-right","ss-align-top","ss-align-vcenter","ss-align-bottom"],
  "added": [],
  "labelsRemoved": [
   "Alignment"
  ],
  "labelsAdded": [],
  "dataOrder": null,
  "slot": null,
  "idOrder": null,
  "rest": null,
  "layoutGone": true
 },
 "29": {
  "why": "34928d8de·260cee533·37b2a8c65·cf2a6a3ad(그리드 Layout 이사) · 13590·13671·13077",
  "removed": [
   "grd-col-ratio",
   "grd-col-ratio-reset",
   "grd-halign-group",
   "grd-kids-section",
   "grd-kid-add-kind"
  ],
  "added": [
   "grd-cols-number",
   "grd-rows-number",
   "grd-size-toggle",
   "grd-size-body",
   "grd-grid-picker",
   "grd-cellall-align",
   "grd-cellall-valign"
  ],
  "labelsRemoved": [
   "Cell alignment",
   "비율"
  ],
  "labelsAdded": [
   "가로 정렬 · 모든 칸",
   "세로 정렬 · 모든 칸",
   "열",
   "행"
  ],
  "dataOrder": "grid+std",
  "slot": "align6",
  "idOrder": null,
  "rest": null,
  "layoutGone": false
 },
 "30": {
  "why": "ec251bb98(표 Layout → content) · 13108 L4·13077",
  "removed": [
   "psec-layout",
   "psec-layout-body",
   "tbl-col-ratio",
   "tbl-col-ratio-reset",
   "tbl-merge-headers",
   "tbl-merge-headers-clear",
   "tbl-align-group",
   "tbl-valign-group",
   "tbl-col-gap-scrub",
   "tbl-col-gap",
   "tbl-row-gap-scrub",
   "tbl-row-gap",
   "tbl-rowh-number-scrub",
   "tbl-rowh-number",
   "tbl-rowh-toggle",
   "tbl-rowh-body"
  ],
  "added": [],
  "labelsRemoved": [
   "병합",
   "비율",
   "세로 정렬",
   "열 간격",
   "정렬",
   "행 간격",
   "행 높이"
  ],
  "labelsAdded": [],
  "dataOrder": null,
  "slot": null,
  "idOrder": null,
  "rest": null,
  "layoutGone": true
 },
 "31": {
  "why": "0d3262457(f6 켬 data-order std) · 13590",
  "removed": [],
  "added": [],
  "labelsRemoved": [],
  "labelsAdded": [],
  "dataOrder": "padBeforeLayout+std",
  "slot": null,
  "idOrder": null,
  "rest": "same",
  "layoutGone": false
 },
 "32": {
  "why": "f1a8fa4be·0d3262457 · 13590",
  "removed": [],
  "added": [],
  "labelsRemoved": [],
  "labelsAdded": [],
  "dataOrder": "std",
  "slot": null,
  "idOrder": null,
  "rest": "same",
  "layoutGone": false
 },
 "35": {
  "why": "e23037407(스텝 정렬 → kind)·f1a8fa4be · 13077·13590",
  "removed": [
   "stb-align-group"
  ],
  "added": [],
  "labelsRemoved": [
   "Alignment"
  ],
  "labelsAdded": [],
  "dataOrder": "std",
  "slot": null,
  "idOrder": null,
  "rest": null,
  "layoutGone": false
 },
 "36": {
  "why": "cb3cdca50·0d3262457 · 13590",
  "removed": [],
  "added": [],
  "labelsRemoved": [],
  "labelsAdded": [],
  "dataOrder": "std",
  "slot": null,
  "idOrder": null,
  "rest": "same",
  "layoutGone": false
 },
 "37": {
  "why": "34928d8de·260cee533·37b2a8c65·cf2a6a3ad · 13590·13671·13077 · grd-flatten-cols = 260cee533(Grid picker 부품 꼴 · 펴기 단추가 #grd-size-body 안이라 같이 이사 · 13671 · 쟝·지디 설명됨)",
  "removed": [
   "grd-col-ratio",
   "grd-col-ratio-reset",
   "grd-rowh-toggle",
   "grd-rowh-body",
   "grd-halign-group",
   "grd-kids-section",
   "grd-kid-add-kind"
  ],
  "added": [
   "grd-cols-number",
   "grd-rows-number",
   "grd-size-toggle",
   "grd-size-body",
   "grd-grid-picker",
   "grd-cellall-align",
   "grd-cellall-valign",
   "grd-flatten-cols"
  ],
  "labelsRemoved": [
   "Cell alignment",
   "Row height",
   "비율",
   "행 높이"
  ],
  "labelsAdded": [
   "가로 정렬 · 모든 칸",
   "세로 정렬 · 모든 칸",
   "열",
   "행"
  ],
  "dataOrder": "grid+std",
  "slot": "align6",
  "idOrder": null,
  "rest": null,
  "layoutGone": false
 },
 "38": {
  "why": "7b941e264·afe9737f7(빈 Layout 절 안 냄) · 13077·12601 R8",
  "removed": [
   "psec-layout",
   "psec-layout-body"
  ],
  "added": [],
  "labelsRemoved": [
   "Alignment"
  ],
  "labelsAdded": [],
  "dataOrder": null,
  "slot": null,
  "idOrder": null,
  "rest": null,
  "layoutGone": true
 },
 "39": {
  "why": "85518f63f·1b06973e5·1a567d2e8 · 13077·13320 · ★0.9.14.1 G1 cf09badea(s0pos · 지디·탑 판 261214) — 프레임 Layout 조각 안 냄 · 숨은 정렬 단추 = Padding 조각으로(패널 id 그대로 · L7 사라짐 0)",
  "removed": ["psec-layout","psec-layout-body","ss-align-group","ss-align-left","ss-align-hcenter","ss-align-right","ss-align-top","ss-align-vcenter","ss-align-bottom"],
  "added": [],
  "labelsRemoved": [
   "Alignment"
  ],
  "labelsAdded": [],
  "dataOrder": null,
  "slot": null,
  "idOrder": null,
  "rest": null,
  "layoutGone": true
 },
 "41": {
  "why": "7a4822edd(격자 Layout 차례) · 13108 L4·13320",
  "removed": [],
  "added": [],
  "labelsRemoved": [],
  "labelsAdded": [],
  "dataOrder": "padBeforeLayout",
  "slot": null,
  "idOrder": [
   "psec-layout",
   "psec-layout-body",
   "crt-gapx-number-scrub",
   "crt-gapx-number",
   "crt-gapy-number-scrub",
   "crt-gapy-number",
   "crt-sheeth-number-scrub",
   "crt-sheeth-number",
   "crt-overlap"
  ],
  "rest": null,
  "layoutGone": false
 },
 "42": {
  "why": "495c4c562(패딩 제외 공용) · 13320",
  "removed": [],
  "added": [],
  "labelsRemoved": [],
  "labelsAdded": [],
  "dataOrder": null,
  "slot": null,
  "idOrder": null,
  "rest": null,
  "layoutGone": false
 },
 "43": {
  "why": "e4b1fdb74·0d3262457 · 13590",
  "removed": [],
  "added": [],
  "labelsRemoved": [],
  "labelsAdded": [],
  "dataOrder": "std",
  "slot": null,
  "idOrder": null,
  "rest": "same",
  "layoutGone": false
 },
 "46": {
  "why": "f1a8fa4be·0d3262457 · 13590",
  "removed": [],
  "added": [],
  "labelsRemoved": [],
  "labelsAdded": [],
  "dataOrder": "padBeforeLayout+std",
  "slot": null,
  "idOrder": null,
  "rest": "same",
  "layoutGone": false
 },
 "47": {
  "why": "220e3111f(배너2 정렬 → Typography) · 13077·12601 R8·13320",
  "removed": [
   "bn2-align-group"
  ],
  "added": [],
  "labelsRemoved": [],
  "labelsAdded": [],
  "dataOrder": "std",
  "slot": null,
  "idOrder": null,
  "rest": null,
  "layoutGone": false
 },
 "48": {
  "why": "85518f63f·1b06973e5·1a567d2e8 · 13077·13320 · ★0.9.14.1 G1 cf09badea(s0pos · 지디·탑 판 261214) — 프레임 Layout 조각 안 냄 · 숨은 정렬 단추 = Padding 조각으로(패널 id 그대로 · L7 사라짐 0)",
  "removed": ["psec-layout","psec-layout-body","ss-align-group","ss-align-left","ss-align-hcenter","ss-align-right","ss-align-top","ss-align-vcenter","ss-align-bottom"],
  "added": [],
  "labelsRemoved": [
   "Alignment"
  ],
  "labelsAdded": [],
  "dataOrder": null,
  "slot": null,
  "idOrder": null,
  "rest": null,
  "layoutGone": true
 },
 "55": {
  "why": "34928d8de·260cee533·37b2a8c65·cf2a6a3ad · 13590·13671·13077",
  "removed": [
   "grd-col-ratio",
   "grd-col-ratio-reset",
   "grd-halign-group",
   "grd-kids-section",
   "grd-kid-add-kind"
  ],
  "added": [
   "grd-cols-number",
   "grd-rows-number",
   "grd-size-toggle",
   "grd-size-body",
   "grd-grid-picker",
   "grd-cellall-align",
   "grd-cellall-valign"
  ],
  "labelsRemoved": [
   "Cell alignment",
   "비율"
  ],
  "labelsAdded": [
   "가로 정렬 · 모든 칸",
   "세로 정렬 · 모든 칸",
   "열",
   "행"
  ],
  "dataOrder": "grid+std",
  "slot": "align6",
  "idOrder": null,
  "rest": null,
  "layoutGone": false
 }
};

/* ★기대 바뀜(c7 #5 ⓐ · f3 · 지디 판 261213 «블럭+칸 정확 이름만» · 네갭 C7-LAYOUT-49-RCA · 바탕 train 31dc20995 덤프 대조) — 줄마다 승인 바뀜 + sha
 *   subs = [칸 id, 속성, 옛 글, 새 글, 근거] — 바탕 Layout 에서 «그 id 를 가진 여는 태그 하나»의 «그 속성 값 하나»만 갈아 끼운 뒤 견준다(못 찾으면 빨 · 와일드카드 0)
 *   끌기 title «X — 좌우로 끌면 바뀐다» → «X · drag to change» = S1-add 5f70f23e0(지디 «하나 꼴») · P13 c36ed65dc · 접기 title «펼치기» → «Expand» = S1-add 6def9519a(X15) */
const DRAG = (id, x) => [id, 'title', `${x} — 좌우로 끌면 바뀐다`, `${x} · drag to change`, 'S1-add 5f70f23e0 · P13 c36ed65dc'];
ALLOW['10'] = { why: 'S1-add 5f70f23e0 끌기 title(c7 #5)', removed: [], added: [], labelsRemoved: [], labelsAdded: [], dataOrder: null, slot: null, idOrder: null, rest: 'same', layoutGone: false, subs: [DRAG('itb-gap-number-scrub', 'Gap')] };
ALLOW['44'] = { why: 'S1-add 5f70f23e0 끌기 title(c7 #5) · padBeforeLayout(0706da557)', removed: [], added: [], labelsRemoved: [], labelsAdded: [], dataOrder: 'padBeforeLayout', slot: null, idOrder: null, rest: 'same', layoutGone: false, subs: [DRAG('lrl-all-gap-num-scrub', '일괄 간격')] };
ALLOW['31'].subs = [['cvb-grid-toggle', 'title', '펼치기', 'Expand', 'S1-add 6def9519a(X15 접기 title)'], /* ★기대 바뀜(s0pos b821793ff(심플카드 낱말 영어 · 지디 OK 261213 · 31.tsv)) — 끌기 title 셋은 낱말까지 영어: DRAG(옛 한글 · drag to change) → 정확한 영어 글 */
  ['cvb-overlay-h-number-scrub', 'title', '오버레이 높이 — 좌우로 끌면 바뀐다', 'Overlay height · drag to change', 's0pos b821793ff(심플카드 낱말 영어 · 지디 OK 261213 · 31.tsv)'],
  ['cvb-overlay-w-number-scrub', 'title', '오버레이 너비 — 좌우로 끌면 바뀐다', 'Overlay width · drag to change', 's0pos b821793ff(심플카드 낱말 영어 · 지디 OK 261213 · 31.tsv)'],
  ['cvb-tvoffset-number-scrub', 'title', '세로 위치 — 좌우로 끌면 바뀐다', 'Vertical position · drag to change', 's0pos b821793ff(심플카드 낱말 영어 · 지디 OK 261213 · 31.tsv)'],
  DRAG('cvb-gap-number-scrub', 'Gap'),
  ['cvb-overlay-h-number', 'aria-label', '오버레이 높이', 'Overlay height', 's0pos b821793ff(심플카드 낱말 영어 · 지디 OK 261213 · 31.tsv)'],
  ['cvb-overlay-w-number', 'aria-label', '오버레이 너비', 'Overlay width', 's0pos b821793ff(심플카드 낱말 영어 · 지디 OK 261213 · 31.tsv)'],
  ['cvb-tvoffset-number', 'aria-label', '세로 위치', 'Vertical position', 's0pos b821793ff(심플카드 낱말 영어 · 지디 OK 261213 · 31.tsv)']];
/* ★기대 바뀜(s0pos b821793ff(심플카드 낱말 영어 · 지디 OK 261213 · 31.tsv)) — id 없는 글(라벨·안내·단추 title·글자) = texts [옛 글, 새 글, 근거]: 바탕 Layout 에 «꼭 한 번» 있는 그 글만 갈아 끼움(0·둘 이상 = 빨 · 와일드카드 0) · rest 'same' 그대로 */
ALLOW['31'].texts = [
  ['<span class="ui-check-label">이미지 배경</span>', '<span class="ui-check-label">Image background</span>'],
  ['켜면 이미지가 카드 전체 배경이 되고 라벨이 그 위에 얹힙니다', 'Image fills the card, label on top'],
  ['<span class="prop-field-label">라벨 모드</span>', '<span class="prop-field-label">Label mode</span>'],
  ['title="분리 박스 — 이미지와 텍스트가 별도 영역">분리<', 'title="Separate">Separate<'],
  ['title="오버레이 — 이미지 위에 텍스트가 떠 있음 (그라데이션용)">오버레이<', 'title="Overlay">Overlay<'],
  ['title="숨김 — 텍스트 영역 없이 이미지만 표시">숨김<', 'title="Hidden">Hidden<'],
  ['<span class="prop-label">라벨 위치</span>', '<span class="prop-label" title="Label position">Label position</span>'],
  ['data-pos="top" title="라벨 위"', 'data-pos="top" title="Above"'],
  ['data-pos="bottom" title="라벨 아래"', 'data-pos="bottom" title="Below"'],
  ['data-pos="both" title="라벨 위+아래"', 'data-pos="both" title="Above and below"'],
  ['<span class="prop-label">오버레이 높이</span>', '<span class="prop-label">Overlay height</span>'],
  ['<span class="prop-label">오버레이 너비</span>', '<span class="prop-label">Overlay width</span>'],
  ['<span class="prop-label">세로 위치</span>', '<span class="prop-label">Vertical position</span>'],
].map((t) => [...t, 's0pos b821793ff(심플카드 낱말 영어 · 지디 OK 261213 · 31.tsv)']);
/* ★기대 바뀜(RP-TOP15 #205 · s0fill 3fc7e8f9e · 현빈 15366 T1 6-1 · 지디 판 «고침과 부딪힌 옛 핀 = 시험 손 갈음» · f5) — 31 «Image background» 체크 밑 힌트 걷음 · 뜻 = 체크 title
 *   위 texts 가 힌트 글을 영어로 갈아 끼운 «뒤»에 그 힌트 줄 통째를 빈 글로 · 체크 input id 뒤 title 덧(checkHTML attrs) — 둘 다 «꼭 한 번» 규칙 그대로 · 그 밖 31 바이트 rest 'same' 그대로 */
ALLOW['31'].texts.push(
  ['<div class="prop-hint" style="margin-top:2px;">Image fills the card, label on top</div>', '', 's0fill 3fc7e8f9e(#205 · 현빈 15366 6-1)'],
  ['id="cvb-imgbg-toggle">', 'id="cvb-imgbg-toggle" title="Image fills the card, label on top">', 's0fill 3fc7e8f9e(#205 · 현빈 15366 6-1)']);
ALLOW['32'].subs = [DRAG('grb-item-gap-number-scrub', 'Gap'), DRAG('grb-seg-gap-number-scrub', '마디 간격')];
ALLOW['36'].subs = [DRAG('chb-gap-scrub', 'Gap'), DRAG('chb-profile-gap-num-scrub', '프로필 간격'), DRAG('chb-profile-y-num-scrub', '프로필 위치')];
ALLOW['43'].subs = [DRAG('cmp-ovl-num-scrub', '겹침'), DRAG('cmp-rowh-num-scrub', '행 높이'), DRAG('cmp-rowgap-num-scrub', 'Gap')];
ALLOW['46'].subs = [DRAG('rdl-radius-number-scrub', '반지름'), DRAG('rdl-start-number-scrub', '시작 각도')];
/* 29·37·55 옛 그리드 «모든 칸» 줄 라벨 + Grid picker 칸 이름 = P13 c36ed65dc 짧은 라벨(Horizontal·Vertical·Columns·Rows) — 옛 한글 허용 넷을 그 낱말로(칸 id·절·차례 무변) */
for (const n of ['29', '37', '55']) { ALLOW[n].labelsAdded = ALLOW[n].labelsAdded.map((l) => ({ '가로 정렬 · 모든 칸': 'Horizontal', '세로 정렬 · 모든 칸': 'Vertical', '열': 'Columns', '행': 'Rows' }[l] || l)).sort(); ALLOW[n].why += ' · P13 c36ed65dc 짧은 라벨(c7 #5)'; }
/* 47 배너2 — 탭 이사 db409a753(지디 갈림 판정 · f4 빨 5d4171189): Layout 절 통째 Component 로(bn2-swap = 그 절 · 칸 id 그대로 · L7 사라진 id 0) */
Object.assign(ALLOW['47'], { why: ALLOW['47'].why + ' · 탭 이사 db409a753(Layout 절 → Component · c7 #5)', removed: ['psec-layout', 'psec-layout-body', 'bn2-swap', 'bn2-align-group'], dataOrder: null, layoutGone: true });
function applySubs(n, h, subs, P) {
  for (const [id, at, from, to] of subs) {
    const m = h.match(new RegExp(`<[^<>]*\\sid="${id}"[^<>]*>`)), a = ` ${at}="${from}"`;
    if (!m || !m[0].includes(a)) { P.push(`${n}: 허용 갈음 자리 없음 #${id} ${at}=«${from}»`); continue; }
    h = h.replace(m[0], m[0].replace(a, ` ${at}="${to}"`));
  }
  return h;
}
/* ★c7 texts(f4 · 심플카드) — 바탕에 정확히 한 번 있는 글만 갈음 · 못 찾거나 둘 이상 = 빨 */
function applyTexts(n, h, texts, P) {
  for (const [from, to] of texts) {
    const c = h.split(from).length - 1;
    if (c !== 1) { P.push(`${n}: 허용 글 갈음 자리 ${c}곳 «${from}»`); continue; }
    h = h.replace(from, () => to);
  }
  return h;
}
const ids = (h) => [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const labs = (h) => [...h.matchAll(/<(?:span|label)[^>]*class="[^"]*(?:prop-label|prop-field-label|ui-s2-label|prop-xy-label)[^"]*"[^>]*>([^<]*)</g)].map((m) => m[1].replace(/\s+/g, ' ').trim());
const norm = (h) => h.replace(/\sdata-order="[^"]*"/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, ' ').trim();
const msub = (a, b) => { const c = {}; for (const x of a) c[x] = (c[x] || 0) + 1; for (const x of b) c[x] = (c[x] || 0) - 1; return Object.keys(c).flatMap((k) => (k ? Array(Math.max(c[k], 0)).fill(k) : [])).sort(); };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const seq = (a, b) => eq([...a].sort(), [...b].sort());   // 칸 id 집합 비교(차례는 idOrder 가 따로)

/** 블럭 하나 판정 → 문제 글 목록([] = 허용 안에서만 바뀜) */
function judgeOne(n, b, r, A = ALLOW) {
  if (b === r) return [];
  const e = A[n]; if (!e) return [`${n}: Layout 바이트가 바뀌었는데 허용 목록에 없음`];
  const P = [];
  if (e.subs) b = applySubs(n, b, e.subs, P);   // ★c7 #5 — 그 칸 그 속성만 갈고 견줌
  if (e.texts) b = applyTexts(n, b, e.texts, P);   // ★심플카드(f4) — 그 글 한 곳만 갈고 견줌
  const bi = ids(b), ri = ids(r);
  const rem = bi.filter((i) => !ri.includes(i)), add = ri.filter((i) => !bi.includes(i) ); 
  if (!seq(rem, e.removed)) P.push(`${n}: 사라진 칸 id ${JSON.stringify(rem)} ≠ 허용 ${JSON.stringify(e.removed)}`);
  if (!seq(add, e.added)) P.push(`${n}: 새 칸 id ${JSON.stringify(add)} ≠ 허용 ${JSON.stringify(e.added)}`);
  const lr = msub(labs(b), labs(r)), la = msub(labs(r), labs(b));
  if (!eq(lr, e.labelsRemoved)) P.push(`${n}: 사라진 라벨 ${JSON.stringify(lr)} ≠ 허용 ${JSON.stringify(e.labelsRemoved)}`);
  if (!eq(la, e.labelsAdded)) P.push(`${n}: 새 라벨 ${JSON.stringify(la)} ≠ 허용 ${JSON.stringify(e.labelsAdded)}`);
  const hadOrd = /data-order="/.test(b), ord = (r.match(/data-order="([^"]*)"/) || [])[1] ?? null;
  if (!hadOrd && ord !== e.dataOrder) P.push(`${n}: 절 머리 data-order ${JSON.stringify(ord)} ≠ 허용 ${JSON.stringify(e.dataOrder)}`);
  if ((e.slot ? 1 : 0) !== (r.includes('data-slot="align6"') && !b.includes('data-slot="align6"') ? 1 : 0)) P.push(`${n}: align6 슬롯 ${e.slot ? '있어야' : '없어야'}`);
  if (e.idOrder && !eq(ri, e.idOrder)) P.push(`${n}: 칸 차례 ${JSON.stringify(ri)} ≠ 허용 ${JSON.stringify(e.idOrder)}`);
  if (e.rest === 'same' && norm(b) !== norm(r)) P.push(`${n}: 표지·공백 뺀 바이트가 바탕과 다름(허용은 «같음»)`);
  if (e.layoutGone && r !== '') P.push(`${n}: Layout 절이 사라져야 하는데 있음`);
  return P;
}
/** 허용 밖 바뀜 전부 */
const judgeAll = (R, B, nns, skip, A = ALLOW) => nns.filter((n) => !skip.includes(n)).flatMap((n) => judgeOne(n, B[n].sec.layout || '', R[n].sec.layout || '', A));
/** 사라진 칸 id(패널 전체 · 바탕 대비) 허용 — 블럭 × 칸 id × 갈래 · LOST_OK(_c7-scene.js 이름꼴)와 별개로 좁게 */
/* ★지디 12-12 «L7 허용 OK»(직접 봄 · 표 대신 이 주석이 근거) — 사라진 id 마다 «옛 id → 지금 자리 · 근거 · 현빈 번호». 셋 다 앞 누락 0 문(MISSING-⑤ · BEHAVIOR-LOSS-AUDIT-대성 · GRADE-②-recheck)에서 «갈 곳 있음·되는 것» 으로 이미 잼. */
const LOST_ALLOW = {
  /* 29 grid · 37 infographic · 55 duo — ① 칸 꾸미기 접기(토글·몸) 걷음: «모든 칸» 값은 늘 보이는 Design 표준 절(Fill·Padding·Appearance·Layout 정렬 한 줄)로 — 값 칸 id(grd-cellall-bg·-padding·-radius·-align·-valign) 그대로 남음(prop-grid.js:2437·2487·2494·2500·2506) · cf2a6a3ad(② U4 · D3) · 지디 판정(13590 블럭 전용 = Component · 표준 절) */
  '29': [['grd-cellall-toggle', '옛 «칸 꾸미기 · 모든 칸» 접기 단추 → 걷음(내용은 Design 표준 절에 늘 펼침 · id 그대로) · cf2a6a3ad U4 · prop-grid.js:2437~2506'], ['grd-cellall-body', '옛 접기 몸 그릇 → 표준 절 몸(값 칸 id 그대로) · cf2a6a3ad'],
    /* ② 스코프 칩 다섯 → «대상» 고르개 한 칸 #grd-target(block·all·row·col·cell) — 못 받는 칸은 흐림+까닭(prop-grid.js:4166 _grdTargetHtml · 4190 _grdWireTarget) · 93cc53f9c(② U2 · 345 · 현빈 OK 13678) */
    ['grd-scope-chips', '옛 스코프 칩 줄 → #grd-target «대상» select(prop-grid.js:4166) · 93cc53f9c · 13678'], ['grd-scope-block', '옛 칩 «블럭» → #grd-target 값 block · 93cc53f9c'], ['grd-scope-col', '옛 칩 «열» → #grd-target 값 col · 93cc53f9c'], ['grd-scope-row', '옛 칩 «행» → #grd-target 값 row · 93cc53f9c'], ['grd-scope-line', '옛 칩 «줄» → #grd-target 값 cell(옛 line = cell · _GRD_SCOPE_MAP) · 93cc53f9c']],
  /* 39 buzz · 48 banner(frame-block) — 배경 이미지: 단추+파일 칸 → 색 칩 고르개 «이미지 탭»(ss-bg-color data-cp-modes solid,gradient,image · goya-cp:image 가 같은 쓰기 _putBgImg → dataset.bgImg) · prop-frame.js:704~706 · 1060~1100 · 572795a7f(R9 28 이미지 = 칩 고르개 길) · 12777 R9 · 12821·12829 */
  '39': [['ss-bg-img-btn', '옛 «이미지 선택» 단추 → Fill 칩 고르개 이미지 탭(prop-frame.js:1060·1100 goya-cp:image) · 572795a7f · 12777 R9·12829'], ['ss-bg-img-input', '옛 파일 칸 → 고르개 이미지 탭이 같은 쓰기(_putBgImg · dataset.bgImg) · 572795a7f']],
  /* 60 text sticker — 그림자 슬라이더 X/Y/Blur 걷음: 짝 숫자 칸 stk-t-sh-x-num·-y-num·-b-num 이 같은 키(shadowX·shadowY·shadowBlur)에 그대로 배선(prop-sticker.js:392~394 · 590~594) · a95404185(⑤ F5-a 197 표준 슬롯) · MISSING-⑤ «뜻대로» · 현빈 결정(슬라이더 걷기 · 13320 C8 D 슬라이더 0) */
  '60': [['stk-t-sh-x', '옛 X 슬라이더 → stk-t-sh-x-num 숫자 슬롯(prop-sticker.js:392 · 590) · a95404185 · 13320'], ['stk-t-sh-y', '옛 Y 슬라이더 → stk-t-sh-y-num(prop-sticker.js:393 · 591) · a95404185'], ['stk-t-sh-b', '옛 Blur 슬라이더 → stk-t-sh-b-num(prop-sticker.js:394 · 592) · a95404185']],
};
LOST_ALLOW['37'] = LOST_ALLOW['55'] = LOST_ALLOW['29']; LOST_ALLOW['48'] = LOST_ALLOW['39'];
/** lostIds 결과([[블럭, [id…]]]) 중 허용 밖 «블럭:id» */
const lostBad = (lost, A = LOST_ALLOW) => lost.flatMap(([n, l]) => l.filter((id) => !(A[n] || []).some(([x]) => x === id)).map((id) => `${n}:${id}`));
module.exports = { ALLOW, LOST_ALLOW, judgeOne, judgeAll, lostBad };
