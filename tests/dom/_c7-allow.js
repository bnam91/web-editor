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
  "why": "495c4c562(패딩 제외 공용) · 13320 · ★0.9.16 인스타 프리셋 고르개(슬라이드 패널 Preset · 인스타 가지 · 탑-b 261224 · imac-탑-b-빨 «이웃 맞춤 · 남의 시험»): 새 칸 sld-preset-select · 새 라벨 Preset",
  "removed": [],
  "added": ["sld-preset-select"],
  "labelsRemoved": [],
  "labelsAdded": ["Preset"],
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
const W426 = '#426 8e6fd9413(f9 dcfd38792 · 챗·월계관 패널 영어 · 지디 261220)';   // #426 c7-layout 낱말 갈음 근거(36·44)
const DRAG = (id, x) => [id, 'title', `${x} — 좌우로 끌면 바뀐다`, `${x} · drag to change`, 'S1-add 5f70f23e0 · P13 c36ed65dc'];
ALLOW['10'] = { why: 'S1-add 5f70f23e0 끌기 title(c7 #5)', removed: [], added: [], labelsRemoved: [], labelsAdded: [], dataOrder: null, slot: null, idOrder: null, rest: 'same', layoutGone: false, subs: [DRAG('itb-gap-number-scrub', 'Gap')] };
ALLOW['44'] = { why: 'S1-add 5f70f23e0 끌기 title(c7 #5) · padBeforeLayout(0706da557)', removed: [], added: [], labelsRemoved: [], labelsAdded: [], dataOrder: 'padBeforeLayout', slot: null, idOrder: null, rest: 'same', layoutGone: false, subs: [['lrl-all-gap-num-scrub', 'title', '일괄 간격 — 좌우로 끌면 바뀐다', 'All gaps · drag to change', W426], ['lrl-all-gap-num', 'aria-label', '일괄 간격', 'All gaps', W426]],   /* ★기대 바뀜(#426 · f4 261220 · 낱말만) */
  texts: [['<span class="prop-label">일괄 간격</span>', '<span class="prop-label">All gaps</span>', W426]] };
ALLOW['31'].subs = [['cvb-grid-toggle', 'title', '펼치기', 'Expand', 'S1-add 6def9519a(X15 접기 title)'], /* ★기대 바뀜(s0pos b821793ff(심플카드 낱말 영어 · 지디 OK 261213 · 31.tsv)) — 끌기 title 셋은 낱말까지 영어: DRAG(옛 한글 · drag to change) → 정확한 영어 글 */
  ['cvb-overlay-h-number-scrub', 'title', '오버레이 높이 — 좌우로 끌면 바뀐다', 'Overlay height · drag to change', 's0pos b821793ff(심플카드 낱말 영어 · 지디 OK 261213 · 31.tsv)'],
  ['cvb-overlay-w-number-scrub', 'title', '오버레이 너비 — 좌우로 끌면 바뀐다', 'Overlay width · drag to change', 's0pos b821793ff(심플카드 낱말 영어 · 지디 OK 261213 · 31.tsv)'],
  ['cvb-tvoffset-number-scrub', 'title', '세로 위치 — 좌우로 끌면 바뀐다', 'Vertical position · drag to change', 's0pos b821793ff(심플카드 낱말 영어 · 지디 OK 261213 · 31.tsv)'],
  DRAG('cvb-gap-number-scrub', 'Gap'),
  ['cvb-overlay-h-number', 'aria-label', '오버레이 높이', 'Overlay height', 's0pos b821793ff(심플카드 낱말 영어 · 지디 OK 261213 · 31.tsv)'],
  ['cvb-overlay-w-number', 'aria-label', '오버레이 너비', 'Overlay width', 's0pos b821793ff(심플카드 낱말 영어 · 지디 OK 261213 · 31.tsv)'],
  ['cvb-tvoffset-number', 'aria-label', '세로 위치', 'Vertical position', 's0pos b821793ff(심플카드 낱말 영어 · 지디 OK 261213 · 31.tsv)']];
/* ★기대 바뀜(#198 f3 82663bbe6 · 공용 Grid picker 부품 PART-grid-picker-13671 · 지디 판 261216 «처음 펼침 = 부품 기본값») — 심플카드 옛 «Card Grid c×r» 접이식(#cvb-grid-toggle · 손 4×4 고르개 + 라벨 #cvb-grid-picker-label) → 부품 머리 줄(열·행 숫자 칸 + 끌기 · 접기 #cvb-grid-fold) · 고르개 #cvb-grid-picker id 그대로
   rest='snap' = 표지·공백 뺀 새 Layout 바이트 통째 못 박음(9f6e99062 대성 덧 SEC_ALLOW snap 과 같은 꼴 · 82663bbe6 아이맥·인텔 덤프 tb/gpx/dump.out) — 라벨·값 한 글자만 달라도 빨 */
Object.assign(ALLOW['31'], { why: ALLOW['31'].why + ' · #198 공용 Grid picker(82663bbe6)', removed: ['cvb-grid-toggle', 'cvb-grid-picker-label'], added: ['cvb-grid-cols-scrub', 'cvb-grid-cols', 'cvb-grid-rows-scrub', 'cvb-grid-rows', 'cvb-grid-fold'], labelsAdded: ['Columns', 'Rows'], rest: 'snap',   /* #432 NG5 공용 Grid picker 머리 열/행 → Columns/Rows(글·title·aria-label 셋 · 낱말만 · title 한글 섞임 = #393 몫) */
  snap: "<div class=\"prop-section prop-sec-part\" data-sec=\"layout\" data-sec-state=\"layout\" data-title=\"Layout\" id=\"psec-layout\"> <div class=\"prop-sec-body\" id=\"psec-layout-body\"> <div class=\"ui-layout\" data-part=\"layout\" data-grid-picker=\"cvb-grid\"> <div class=\"ui-s2-main prop-row\"><div class=\"ui-s2-cell\"><span>Grid picker</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"grid-cols\"><span class=\"prop-xy-label ui-app-scrub\" id=\"cvb-grid-cols-scrub\" title=\"Columns — 좌우로 끌면 바뀐다\">Columns</span><input type=\"number\" class=\"prop-number\" id=\"cvb-grid-cols\" min=\"1\" max=\"4\" step=\"1\" value=\"1\" aria-label=\"Columns\"></div></div><div class=\"ui-s2-cell\"><span>​</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"grid-rows\"><span class=\"prop-xy-label ui-app-scrub\" id=\"cvb-grid-rows-scrub\" title=\"Rows — 좌우로 끌면 바뀐다\">Rows</span><input type=\"number\" class=\"prop-number\" id=\"cvb-grid-rows\" min=\"1\" max=\"4\" step=\"1\" value=\"1\" aria-label=\"Rows\"></div></div><button type=\"button\" class=\"prop-chain-btn\" id=\"cvb-grid-fold\" data-part=\"end-slot\" aria-expanded=\"true\" aria-controls=\"cvb-grid-body\" aria-label=\"접기\" title=\"접기\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 7.5 6 4.5l3 3\"></path></svg></button></div> <div id=\"cvb-grid-body\" data-part=\"grid-picker-body\"><div class=\"grid-picker\" id=\"cvb-grid-picker\" style=\"grid-template-columns: repeat(4, 1fr);\"><div class=\"grid-picker-cell active\" data-r=\"1\" data-c=\"1\"></div><div class=\"grid-picker-cell\" data-r=\"1\" data-c=\"2\"></div><div class=\"grid-picker-cell\" data-r=\"1\" data-c=\"3\"></div><div class=\"grid-picker-cell\" data-r=\"1\" data-c=\"4\"></div><div class=\"grid-picker-cell\" data-r=\"2\" data-c=\"1\"></div><div class=\"grid-picker-cell\" data-r=\"2\" data-c=\"2\"></div><div class=\"grid-picker-cell\" data-r=\"2\" data-c=\"3\"></div><div class=\"grid-picker-cell\" data-r=\"2\" data-c=\"4\"></div><div class=\"grid-picker-cell\" data-r=\"3\" data-c=\"1\"></div><div class=\"grid-picker-cell\" data-r=\"3\" data-c=\"2\"></div><div class=\"grid-picker-cell\" data-r=\"3\" data-c=\"3\"></div><div class=\"grid-picker-cell\" data-r=\"3\" data-c=\"4\"></div><div class=\"grid-picker-cell\" data-r=\"4\" data-c=\"1\"></div><div class=\"grid-picker-cell\" data-r=\"4\" data-c=\"2\"></div><div class=\"grid-picker-cell\" data-r=\"4\" data-c=\"3\"></div><div class=\"grid-picker-cell\" data-r=\"4\" data-c=\"4\"></div></div></div> </div> <div class=\"prop-row\"> <label class=\"ui-check\" data-part=\"check\"><input type=\"checkbox\" class=\"ui-check-box\" id=\"cvb-imgbg-toggle\" title=\"Image fills the card, label on top\"><span class=\"ui-check-label\">Image background</span></label> </div> <span class=\"prop-field-label\">Label mode</span> <div class=\"prop-row\"> <div class=\"prop-align-group\" id=\"cvb-label-mode-group\"> <button class=\"prop-align-btn active\" data-mode=\"separate\" title=\"Separate\">Separate</button> <button class=\"prop-align-btn\" data-mode=\"overlay\" title=\"Overlay\">Overlay</button> <button class=\"prop-align-btn\" data-mode=\"hide\" title=\"Hidden\">Hidden</button> </div> </div> <div class=\"prop-row\"> <span class=\"prop-label\" title=\"Label position\">Label position</span> <div class=\"prop-align-group\" id=\"cvb-label-pos-group\" data-mode=\"separate\"> <button class=\"prop-align-btn\" data-pos=\"top\" title=\"Above\"> <svg width=\"14\" height=\"14\" viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"><rect x=\"2\" y=\"2\" width=\"12\" height=\"3.5\" fill=\"currentColor\"></rect><rect x=\"2\" y=\"6.5\" width=\"12\" height=\"7.5\"></rect></svg> </button> <button class=\"prop-align-btn active\" data-pos=\"bottom\" title=\"Below\"> <svg width=\"14\" height=\"14\" viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"><rect x=\"2\" y=\"2\" width=\"12\" height=\"7.5\"></rect><rect x=\"2\" y=\"10.5\" width=\"12\" height=\"3.5\" fill=\"currentColor\"></rect></svg> </button> <button class=\"prop-align-btn\" data-pos=\"both\" title=\"Above and below\"> <svg width=\"14\" height=\"14\" viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"><rect x=\"2\" y=\"2\" width=\"12\" height=\"2.5\" fill=\"currentColor\"></rect><rect x=\"2\" y=\"5.5\" width=\"12\" height=\"5\"></rect><rect x=\"2\" y=\"11.5\" width=\"12\" height=\"2.5\" fill=\"currentColor\"></rect></svg> </button> </div> </div> <div id=\"cvb-overlay-h-row\" style=\"display:none\"> <div class=\"prop-row ui-lay-slot-num\" data-part=\"layout\" data-slot=\"number\"> <span class=\"prop-label\">Overlay height</span> <div class=\"prop-icon-input\" data-part=\"number\" data-field=\"layout-slot\"><span class=\"prop-xy-label ui-app-scrub\" id=\"cvb-overlay-h-number-scrub\" title=\"Overlay height · drag to change\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2 4.5h8M2 7.5h8M4.5 2 3.5 10M8.5 2l-1 8\"></path></svg></span><input type=\"number\" class=\"prop-number\" id=\"cvb-overlay-h-number\" min=\"40\" max=\"400\" step=\"1\" value=\"140\" aria-label=\"Overlay height\"></div> </div> </div> <div id=\"cvb-overlay-w-row\" style=\"display:none\"> <div class=\"prop-row ui-lay-slot-num\" data-part=\"layout\" data-slot=\"number\"> <span class=\"prop-label\">Overlay width</span> <div class=\"prop-icon-input\" data-part=\"number\" data-field=\"layout-slot\"><span class=\"prop-xy-label ui-app-scrub\" id=\"cvb-overlay-w-number-scrub\" title=\"Overlay width · drag to change\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2 4.5h8M2 7.5h8M4.5 2 3.5 10M8.5 2l-1 8\"></path></svg></span><input type=\"number\" class=\"prop-number\" id=\"cvb-overlay-w-number\" min=\"10\" max=\"100\" step=\"1\" value=\"100\" aria-label=\"Overlay width\"></div> </div> </div> <div class=\"cvb-text-area-dim\" style=\"\"> <div class=\"prop-row ui-lay-slot-num\" data-part=\"layout\" data-slot=\"number\"> <span class=\"prop-label\">Vertical position</span> <div class=\"prop-icon-input\" data-part=\"number\" data-field=\"layout-slot\"><span class=\"prop-xy-label ui-app-scrub\" id=\"cvb-tvoffset-number-scrub\" title=\"Vertical position · drag to change\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2 4.5h8M2 7.5h8M4.5 2 3.5 10M8.5 2l-1 8\"></path></svg></span><input type=\"number\" class=\"prop-number\" id=\"cvb-tvoffset-number\" min=\"0\" max=\"100\" step=\"1\" value=\"0\" aria-label=\"Vertical position\"></div> </div> <span class=\"prop-field-label\">Text Align</span> <div class=\"prop-align-group\" id=\"cvb-align-group\"> <button class=\"prop-align-btn\" data-align=\"left\"> <svg width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"> <line x1=\"1\" y1=\"3\" x2=\"13\" y2=\"3\"></line><line x1=\"1\" y1=\"6\" x2=\"9\" y2=\"6\"></line> <line x1=\"1\" y1=\"9\" x2=\"11\" y2=\"9\"></line><line x1=\"1\" y1=\"12\" x2=\"7\" y2=\"12\"></line> </svg> </button> <button class=\"prop-align-btn active\" data-align=\"center\"> <svg width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"> <line x1=\"1\" y1=\"3\" x2=\"13\" y2=\"3\"></line><line x1=\"3\" y1=\"6\" x2=\"11\" y2=\"6\"></line> <line x1=\"2\" y1=\"9\" x2=\"12\" y2=\"9\"></line><line x1=\"4\" y1=\"12\" x2=\"10\" y2=\"12\"></line> </svg> </button> <button class=\"prop-align-btn\" data-align=\"right\"> <svg width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"> <line x1=\"1\" y1=\"3\" x2=\"13\" y2=\"3\"></line><line x1=\"5\" y1=\"6\" x2=\"13\" y2=\"6\"></line> <line x1=\"3\" y1=\"9\" x2=\"13\" y2=\"9\"></line><line x1=\"7\" y1=\"12\" x2=\"13\" y2=\"12\"></line> </svg> </button> </div> </div> <div class=\"ui-layout ui-lay-slot\" data-part=\"layout\" data-slot=\"gap\"> <div class=\"ui-s2-main prop-row\"><div class=\"ui-s2-cell\"><span>Gap</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"layout-gap\"><span class=\"prop-xy-label ui-app-scrub\" id=\"cvb-gap-number-scrub\" title=\"Gap · drag to change\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M1.5 2h3v8h-3M10.5 2h-3v8h3\"></path></svg></span><input type=\"number\" class=\"prop-number\" id=\"cvb-gap-number\" min=\"0\" max=\"48\" step=\"1\" value=\"12\" aria-label=\"Gap\"></div></div><div class=\"ui-s2-cell\" aria-hidden=\"true\"></div><span class=\"ui-lay-spacer\" aria-hidden=\"true\"></span></div> </div> </div> </div>" });
/* ★기대 바뀜(#243 넓힘 · s0fill a4ade82cf·6262cd797 · train e3f74520e · f3 261220 · #418 판 «뜻 유지 갈음») — 카드 Layout «Image background» 끝 슬롯 새 칸 #cvb-imgbg-color(+ 그 슬롯 감쌈) 덧 ·
   덤프 견줌(아이맥 ~/.gd-work/f3-0915-keep/t417/c7-31.json · train 3b9b3cea0) = #198 snap 대비 바뀐 덩이 그 슬롯 셋 줄뿐(다른 덩이 0) · #432 열/행 → Columns/Rows 같이 옮김(cherry-pick 갈등 풂 · f3) */
Object.assign(ALLOW['31'], { why: ALLOW['31'].why + ' · #243 Image background 끝 슬롯(a4ade82cf)', added: [...ALLOW['31'].added, 'cvb-imgbg-color'],
  snap: "<div class=\"prop-section prop-sec-part\" data-sec=\"layout\" data-sec-state=\"layout\" data-title=\"Layout\" id=\"psec-layout\"> <div class=\"prop-sec-body\" id=\"psec-layout-body\"> <div class=\"ui-layout\" data-part=\"layout\" data-grid-picker=\"cvb-grid\"> <div class=\"ui-s2-main prop-row\"><div class=\"ui-s2-cell\"><span>Grid picker</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"grid-cols\"><span class=\"prop-xy-label ui-app-scrub\" id=\"cvb-grid-cols-scrub\" title=\"Columns — 좌우로 끌면 바뀐다\">Columns</span><input type=\"number\" class=\"prop-number\" id=\"cvb-grid-cols\" min=\"1\" max=\"4\" step=\"1\" value=\"1\" aria-label=\"Columns\"></div></div><div class=\"ui-s2-cell\"><span>​</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"grid-rows\"><span class=\"prop-xy-label ui-app-scrub\" id=\"cvb-grid-rows-scrub\" title=\"Rows — 좌우로 끌면 바뀐다\">Rows</span><input type=\"number\" class=\"prop-number\" id=\"cvb-grid-rows\" min=\"1\" max=\"4\" step=\"1\" value=\"1\" aria-label=\"Rows\"></div></div><button type=\"button\" class=\"prop-chain-btn\" id=\"cvb-grid-fold\" data-part=\"end-slot\" aria-expanded=\"true\" aria-controls=\"cvb-grid-body\" aria-label=\"접기\" title=\"접기\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 7.5 6 4.5l3 3\"></path></svg></button></div> <div id=\"cvb-grid-body\" data-part=\"grid-picker-body\"><div class=\"grid-picker\" id=\"cvb-grid-picker\" style=\"grid-template-columns: repeat(4, 1fr);\"><div class=\"grid-picker-cell active\" data-r=\"1\" data-c=\"1\"></div><div class=\"grid-picker-cell\" data-r=\"1\" data-c=\"2\"></div><div class=\"grid-picker-cell\" data-r=\"1\" data-c=\"3\"></div><div class=\"grid-picker-cell\" data-r=\"1\" data-c=\"4\"></div><div class=\"grid-picker-cell\" data-r=\"2\" data-c=\"1\"></div><div class=\"grid-picker-cell\" data-r=\"2\" data-c=\"2\"></div><div class=\"grid-picker-cell\" data-r=\"2\" data-c=\"3\"></div><div class=\"grid-picker-cell\" data-r=\"2\" data-c=\"4\"></div><div class=\"grid-picker-cell\" data-r=\"3\" data-c=\"1\"></div><div class=\"grid-picker-cell\" data-r=\"3\" data-c=\"2\"></div><div class=\"grid-picker-cell\" data-r=\"3\" data-c=\"3\"></div><div class=\"grid-picker-cell\" data-r=\"3\" data-c=\"4\"></div><div class=\"grid-picker-cell\" data-r=\"4\" data-c=\"1\"></div><div class=\"grid-picker-cell\" data-r=\"4\" data-c=\"2\"></div><div class=\"grid-picker-cell\" data-r=\"4\" data-c=\"3\"></div><div class=\"grid-picker-cell\" data-r=\"4\" data-c=\"4\"></div></div></div> </div> <div class=\"prop-row\"> <label class=\"ui-check\" data-part=\"check\"><input type=\"checkbox\" class=\"ui-check-box\" id=\"cvb-imgbg-toggle\" title=\"Image fills the card, label on top\"><span class=\"ui-check-label\">Image background</span></label> <div class=\"prop-color-swatch swatch-none\" data-part=\"end-slot\" title=\"Image background color — fills the space around a fitted image (none = transparent)\" style=\"margin-left:auto;\"><input type=\"color\" id=\"cvb-imgbg-color\" aria-label=\"Image background color\" value=\"#ffffff\"></div> </div> <span class=\"prop-field-label\">Label mode</span> <div class=\"prop-row\"> <div class=\"prop-align-group\" id=\"cvb-label-mode-group\"> <button class=\"prop-align-btn active\" data-mode=\"separate\" title=\"Separate\">Separate</button> <button class=\"prop-align-btn\" data-mode=\"overlay\" title=\"Overlay\">Overlay</button> <button class=\"prop-align-btn\" data-mode=\"hide\" title=\"Hidden\">Hidden</button> </div> </div> <div class=\"prop-row\"> <span class=\"prop-label\" title=\"Label position\">Label position</span> <div class=\"prop-align-group\" id=\"cvb-label-pos-group\" data-mode=\"separate\"> <button class=\"prop-align-btn\" data-pos=\"top\" title=\"Above\"> <svg width=\"14\" height=\"14\" viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"><rect x=\"2\" y=\"2\" width=\"12\" height=\"3.5\" fill=\"currentColor\"></rect><rect x=\"2\" y=\"6.5\" width=\"12\" height=\"7.5\"></rect></svg> </button> <button class=\"prop-align-btn active\" data-pos=\"bottom\" title=\"Below\"> <svg width=\"14\" height=\"14\" viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"><rect x=\"2\" y=\"2\" width=\"12\" height=\"7.5\"></rect><rect x=\"2\" y=\"10.5\" width=\"12\" height=\"3.5\" fill=\"currentColor\"></rect></svg> </button> <button class=\"prop-align-btn\" data-pos=\"both\" title=\"Above and below\"> <svg width=\"14\" height=\"14\" viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"><rect x=\"2\" y=\"2\" width=\"12\" height=\"2.5\" fill=\"currentColor\"></rect><rect x=\"2\" y=\"5.5\" width=\"12\" height=\"5\"></rect><rect x=\"2\" y=\"11.5\" width=\"12\" height=\"2.5\" fill=\"currentColor\"></rect></svg> </button> </div> </div> <div id=\"cvb-overlay-h-row\" style=\"display:none\"> <div class=\"prop-row ui-lay-slot-num\" data-part=\"layout\" data-slot=\"number\"> <span class=\"prop-label\">Overlay height</span> <div class=\"prop-icon-input\" data-part=\"number\" data-field=\"layout-slot\"><span class=\"prop-xy-label ui-app-scrub\" id=\"cvb-overlay-h-number-scrub\" title=\"Overlay height · drag to change\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2 4.5h8M2 7.5h8M4.5 2 3.5 10M8.5 2l-1 8\"></path></svg></span><input type=\"number\" class=\"prop-number\" id=\"cvb-overlay-h-number\" min=\"40\" max=\"400\" step=\"1\" value=\"140\" aria-label=\"Overlay height\"></div> </div> </div> <div id=\"cvb-overlay-w-row\" style=\"display:none\"> <div class=\"prop-row ui-lay-slot-num\" data-part=\"layout\" data-slot=\"number\"> <span class=\"prop-label\">Overlay width</span> <div class=\"prop-icon-input\" data-part=\"number\" data-field=\"layout-slot\"><span class=\"prop-xy-label ui-app-scrub\" id=\"cvb-overlay-w-number-scrub\" title=\"Overlay width · drag to change\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2 4.5h8M2 7.5h8M4.5 2 3.5 10M8.5 2l-1 8\"></path></svg></span><input type=\"number\" class=\"prop-number\" id=\"cvb-overlay-w-number\" min=\"10\" max=\"100\" step=\"1\" value=\"100\" aria-label=\"Overlay width\"></div> </div> </div> <div class=\"cvb-text-area-dim\" style=\"\"> <div class=\"prop-row ui-lay-slot-num\" data-part=\"layout\" data-slot=\"number\"> <span class=\"prop-label\">Vertical position</span> <div class=\"prop-icon-input\" data-part=\"number\" data-field=\"layout-slot\"><span class=\"prop-xy-label ui-app-scrub\" id=\"cvb-tvoffset-number-scrub\" title=\"Vertical position · drag to change\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2 4.5h8M2 7.5h8M4.5 2 3.5 10M8.5 2l-1 8\"></path></svg></span><input type=\"number\" class=\"prop-number\" id=\"cvb-tvoffset-number\" min=\"0\" max=\"100\" step=\"1\" value=\"0\" aria-label=\"Vertical position\"></div> </div> <span class=\"prop-field-label\">Text Align</span> <div class=\"prop-align-group\" id=\"cvb-align-group\"> <button class=\"prop-align-btn\" data-align=\"left\"> <svg width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"> <line x1=\"1\" y1=\"3\" x2=\"13\" y2=\"3\"></line><line x1=\"1\" y1=\"6\" x2=\"9\" y2=\"6\"></line> <line x1=\"1\" y1=\"9\" x2=\"11\" y2=\"9\"></line><line x1=\"1\" y1=\"12\" x2=\"7\" y2=\"12\"></line> </svg> </button> <button class=\"prop-align-btn active\" data-align=\"center\"> <svg width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"> <line x1=\"1\" y1=\"3\" x2=\"13\" y2=\"3\"></line><line x1=\"3\" y1=\"6\" x2=\"11\" y2=\"6\"></line> <line x1=\"2\" y1=\"9\" x2=\"12\" y2=\"9\"></line><line x1=\"4\" y1=\"12\" x2=\"10\" y2=\"12\"></line> </svg> </button> <button class=\"prop-align-btn\" data-align=\"right\"> <svg width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"> <line x1=\"1\" y1=\"3\" x2=\"13\" y2=\"3\"></line><line x1=\"5\" y1=\"6\" x2=\"13\" y2=\"6\"></line> <line x1=\"3\" y1=\"9\" x2=\"13\" y2=\"9\"></line><line x1=\"7\" y1=\"12\" x2=\"13\" y2=\"12\"></line> </svg> </button> </div> </div> <div class=\"ui-layout ui-lay-slot\" data-part=\"layout\" data-slot=\"gap\"> <div class=\"ui-s2-main prop-row\"><div class=\"ui-s2-cell\"><span>Gap</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"layout-gap\"><span class=\"prop-xy-label ui-app-scrub\" id=\"cvb-gap-number-scrub\" title=\"Gap · drag to change\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M1.5 2h3v8h-3M10.5 2h-3v8h3\"></path></svg></span><input type=\"number\" class=\"prop-number\" id=\"cvb-gap-number\" min=\"0\" max=\"48\" step=\"1\" value=\"12\" aria-label=\"Gap\"></div></div><div class=\"ui-s2-cell\" aria-hidden=\"true\"></div><span class=\"ui-lay-spacer\" aria-hidden=\"true\"></span></div> </div> </div> </div>" });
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
ALLOW['36'].subs = [DRAG('chb-gap-scrub', 'Gap'), ['chb-profile-gap-num-scrub', 'title', '프로필 간격 — 좌우로 끌면 바뀐다', 'Profile gap · drag to change', W426], ['chb-profile-y-num-scrub', 'title', '프로필 위치 — 좌우로 끌면 바뀐다', 'Profile position · drag to change', W426],   /* ★기대 바뀜(#426 · f4 261220 · 낱말만): 끌기 title·aria·라벨 영어 */
  ['chb-profile-gap-num', 'aria-label', '프로필 간격', 'Profile gap', W426], ['chb-profile-y-num', 'aria-label', '프로필 위치', 'Profile position', W426]];
ALLOW['36'].texts = [['<span class="prop-label">프로필 간격</span>', '<span class="prop-label">Profile gap</span>', W426], ['<span class="prop-label">프로필 위치</span>', '<span class="prop-label">Profile position</span>', W426]];
/* ★기대 바뀜(#416 · 지디 낱말 261220 · f9 51f852aff · 비교표 패널 영어) — 43 Layout 낱말: 끌기 title 둘 = 낱말까지 영어(31 꼴) · 숫자 칸 aria 둘 · 라벨 글 둘 · 그 밖 43 바이트 rest 'same' 그대로 */
const W416 = 'f9 51f852aff(#416 · 지디 낱말 261220)';
ALLOW['43'].subs = [['cmp-ovl-num-scrub', 'title', '겹침 — 좌우로 끌면 바뀐다', 'Overlap · drag to change', W416], ['cmp-rowh-num-scrub', 'title', '행 높이 — 좌우로 끌면 바뀐다', 'Row height · drag to change', W416], DRAG('cmp-rowgap-num-scrub', 'Gap'),
  ['cmp-ovl-num', 'aria-label', '겹침', 'Overlap', W416], ['cmp-rowh-num', 'aria-label', '행 높이', 'Row height', W416]];
ALLOW['43'].texts = [['<span class="prop-label">겹침</span>', '<span class="prop-label">Overlap</span>', W416], ['<span class="prop-label">행 높이</span>', '<span class="prop-label">Row height</span>', W416]];
ALLOW['43'].why += ' · ' + W416;   // 라벨 셈은 texts 갈음 «뒤» 바탕으로 = labelsRemoved/Added 는 [] 그대로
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

/* ★머리 빨 ⑤ 지디 (ㄴ) 261231 · f8 조건 ⓐ~ⓔ — 켬 Layout = «표준 절 문서로 그려짐» 잼(바이트 굳힘 0): ⓑ 절 data-std-doc 값 전부 === doc(하나 이상) ⓒ 절 data-rid 중 «only 있는 줄» 집합 = 카탈로그 doc 의 only∋블럭 줄 집합(앱 js/dstd/sections.js 에서 읽음 · 더도 덜도 빨) · '' = 맞음 */
let _SECS = null;
function stdWhy(n, r, doc) {
  if (!_SECS) { const t = require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'js', 'dstd', 'sections.js'), 'utf8'); _SECS = JSON.parse(t.slice(t.indexOf('export default') + 'export default'.length).replace(/;\s*$/, '')); }
  const D = _SECS[doc]; if (!D) return `문서 ${doc} 없음`;
  const docs = [...r.matchAll(/\sdata-std-doc="([^"]*)"/g)].map((m) => m[1]);
  if (!docs.length || docs.some((x) => x !== doc)) return `data-std-doc ${JSON.stringify(docs)} ≠ ${doc}`;
  const onlyAny = new Set(D.rows.filter((x) => Array.isArray(x.only)).map((x) => x.rid));
  const want = [...new Set(D.rows.filter((x) => Array.isArray(x.only) && x.only.includes(n)).map((x) => x.rid))].sort();
  const got = [...new Set([...r.matchAll(/\sdata-rid="([^"]+)"/g)].map((m) => m[1]).filter((x) => onlyAny.has(x)))].sort();
  return eq(got, want) ? '' : `only 줄 ${JSON.stringify(got)} ≠ 문서 only∋${n} ${JSON.stringify(want)}`;
}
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
  if (e.rest === 'same' && norm(b) !== norm(r)) { const w = e.std ? stdWhy(n, r, e.std) : '-'; if (w) P.push(`${n}: 표지·공백 뺀 바이트가 바탕과 다름(허용은 «같음»)` + (e.std ? ` · 표준 절 잼 틀림: ${w}` : '')); }   // ★지디 (ㄴ) — e.std(켬 on 조각만) = 표준 절로 그려짐 둘 다 맞을 때만 이 줄 건넘
  if (e.rest === 'snap' && norm(r) !== e.snap) P.push(`${n}: 표지·공백 뺀 바이트 ≠ 박은 스냅샷(rest snap · #198)`);   // ★기대 바뀜(#198 · 위 ALLOW['31'] 주석) — 그 밖 바이트 «같음» 대신 새 바이트 통째 못 박음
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
/* ★기대 바뀜(C7 typo T3·T4 · stroke S2 바이트 · 지디 판 261216 · 근거표 srv C7-STROKE-TYPO-BASIS-f5.md c21aa9fa) — 바탕 핀(c7-base.json) 손 0 · ALLOW 늘림만.
 *   SEC_ALLOW[절][블럭] = 그 블럭 그 절 바뀜만 좁게: texts [옛 글, 새 글, 갈래] = 표지·공백 뺀 바탕에 «꼭 한 번»(겹침 셈) 있는 글만 갈음 → 나머지 바이트 같음
 *   dataOrder = 절 머리 표지 새 값 · added = 바탕에 절이 없던 블럭 — 그 절 칸 id 차례 + snap(표지·공백 뺀 바이트 · 9f6e99062 아이맥 덤프 · 대성 덧 261216) 못 박음
 *   갈래(낱말 7 · 뜻 바뀜 6 · 근거 13077·15436·13540·281): T-a 0d3262457(f6 켬 · 13590 · 절 머리 표지 std) · T-b 6def9519a(S1-add X15 접기 aria «Collapse») · T-c 0d3262457 표준 절 머리 접기(짐작) · 09 = 49f6a07bc(현빈 13544) · T-d 3fb5711f7(QA-REQ 12 칸 · 13259 세로 셋 까닭 title) · T-e 220e3111f(C8 A · layout_v1.29 · 13077 Text alignment 이사) · T-f ce10e96e3(132 절 차례) · ccb0fe88c(현빈 15436 크기 슬롯) · T-g ca814dc0f·db9123ef2·6def9519a(S1 모달 낱말 영어) · T-h 741b78aa1·4fab5460f(스티커 낱말 · 지디 OK 261213) · T-h36 f27b59082(미카사 F6-ⓐ «chat Typography 두 번» · 옛 제목 껍데기 걷힘 · 대성 덧 261216) · T-i 9e1715f09(0.9.15 공용 alignBtn 고르는 단추 = aria-pressed · 68 줌 data-txa 셋이 그 부품 · 대성 덧 261216) · S-a af7e41b14·027ef682c·f61a88347·eb97443a0·db9123ef2(S1 Stroke 낱말 영어) · S-b cea896474(현빈 13540 ⑨ Stroke 처음 펼침) · S-c cea896474(현빈 13540 굵기 하한 0 = 끔) */
const SEC_ALLOW = {
 typography: {
  '01': { why: "T-b 6def9519a(S1-add X15 접기 aria «Collapse») · T-d 3fb5711f7(QA-REQ 12 칸 · 13259 세로 셋 까닭 title)", texts: [
    ["<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Typography 접기\" title=\"Typography 접기\">", "<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Collapse typography\" title=\"Collapse\">", "T-b"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
  ] },
  '02': { why: "T-b 6def9519a(S1-add X15 접기 aria «Collapse») · T-d 3fb5711f7(QA-REQ 12 칸 · 13259 세로 셋 까닭 title)", texts: [
    ["<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Typography 접기\" title=\"Typography 접기\">", "<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Collapse typography\" title=\"Collapse\">", "T-b"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
  ] },
  '03': { why: "T-b 6def9519a(S1-add X15 접기 aria «Collapse») · T-d 3fb5711f7(QA-REQ 12 칸 · 13259 세로 셋 까닭 title)", texts: [
    ["<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Typography 접기\" title=\"Typography 접기\">", "<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Collapse typography\" title=\"Collapse\">", "T-b"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
  ] },
  '04': { why: "T-b 6def9519a(S1-add X15 접기 aria «Collapse») · T-d 3fb5711f7(QA-REQ 12 칸 · 13259 세로 셋 까닭 title)", texts: [
    ["<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Typography 접기\" title=\"Typography 접기\">", "<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Collapse typography\" title=\"Collapse\">", "T-b"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
  ] },
  '05': { why: "T-b 6def9519a(S1-add X15 접기 aria «Collapse») · T-d 3fb5711f7(QA-REQ 12 칸 · 13259 세로 셋 까닭 title)", texts: [
    ["<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Typography 접기\" title=\"Typography 접기\">", "<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Collapse typography\" title=\"Collapse\">", "T-b"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
  ] },
  '06': { why: "T-b 6def9519a(S1-add X15 접기 aria «Collapse») · T-d 3fb5711f7(QA-REQ 12 칸 · 13259 세로 셋 까닭 title)", texts: [
    ["<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Typography 접기\" title=\"Typography 접기\">", "<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Collapse typography\" title=\"Collapse\">", "T-b"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
  ] },
  '07': { why: "T-b 6def9519a(S1-add X15 접기 aria «Collapse») · T-d 3fb5711f7(QA-REQ 12 칸 · 13259 세로 셋 까닭 title)", texts: [
    ["<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Typography 접기\" title=\"Typography 접기\">", "<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Collapse typography\" title=\"Collapse\">", "T-b"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
  ] },
  '08': { why: "T-b 6def9519a(S1-add X15 접기 aria «Collapse») · T-d 3fb5711f7(QA-REQ 12 칸 · 13259 세로 셋 까닭 title)", texts: [
    ["<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Typography 접기\" title=\"Typography 접기\">", "<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Collapse typography\" title=\"Collapse\">", "T-b"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
  ] },
  '09': { why: "★낡음 갈음(f3 감사 261219 · 지디 «릴리스 앞 정리») snap = #176 6f21badfd(흐린 칸 native disabled 0 · 글 칸 readonly · 현빈 OK 0.9.15) 뒤 바이트(disabled 20 걷음 · readonly 4 · 그 밖 같음) · 옛: T-c09 49f6a07bc(현빈 13544 · 09 태그 묶음 표준 절 얹음 · 바탕엔 Typography 절 없음) · ★다시 박음(#124 c493d6dbe 태그 크기·굵기 저장 · f4 261220): 크기·굵기 칸 산(readonly·aria-disabled·title 걷음) · 흐림 까닭 «태그 글꼴은 크기·굵기만 저장돼요» · 그 밖 같음", added: ["psec-typography", "psec-typography-head", "psec-typography-body", "lg-font-picker", "lg-font-trigger", "lg-font-name", "lg-font-dropdown", "lg-font-search", "lg-font-list", "lg-font-noonnu", "lg-font-weight", "lg-size-number", "lg-style-group", "lg-bold-btn", "lg-italic-btn", "lg-underline-btn", "lg-strike-btn", "lg-highlight-btn", "lg-dot-btn", "lg-glow-btn", "lg-lh-number", "lg-ls-col", "lg-ls-number"],
    snap: "<div class=\"prop-section\" data-sec=\"typography\" data-sec-state=\"typography\" data-std-form=\"\" id=\"psec-typography\"> <div class=\"prop-section-title-row prop-sec-head\"> <div class=\"prop-section-title\" id=\"psec-typography-head\" role=\"heading\" aria-level=\"3\"><span class=\"prop-sec-title-text\">Typography</span></div><button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Collapse typography\" title=\"Collapse\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\"><path d=\"M3 7.5 6 4.5l3 3\"></path></svg></button> </div> <div class=\"prop-sec-body\" id=\"psec-typography-body\"> <div class=\"font-picker\" id=\"lg-font-picker\"> <button class=\"font-picker-trigger\" id=\"lg-font-trigger\" type=\"button\" aria-label=\"Font\" title=\"태그 글꼴은 크기·굵기만 저장돼요\" aria-disabled=\"true\"> <span class=\"font-picker-current\" id=\"lg-font-name\">Pretendard</span> <svg width=\"10\" height=\"6\" viewBox=\"0 0 10 6\" fill=\"none\" style=\"flex-shrink:0\"><path d=\"M1 1l4 4 4-4\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" fill=\"none\"></path></svg> </button> <div class=\"font-picker-dropdown\" id=\"lg-font-dropdown\" style=\"display:none\"> <input class=\"font-picker-search\" id=\"lg-font-search\" type=\"text\" placeholder=\"Search fonts…\" autocomplete=\"off\" spellcheck=\"false\" readonly=\"\" aria-disabled=\"true\" title=\"태그 글꼴은 크기·굵기만 저장돼요\"> <div class=\"font-picker-list\" id=\"lg-font-list\"></div> <button class=\"font-picker-noonnu\" id=\"lg-font-noonnu\" type=\"button\" aria-disabled=\"true\" title=\"태그 글꼴은 크기·굵기만 저장돼요\">🔗 눈누에서 폰트 더 받기</button> </div> </div> <div class=\"prop-row\"> <select class=\"prop-select\" id=\"lg-font-weight\" style=\"flex:2 1 0;min-width:0\"> <option value=\"100\">Thin 100</option> <option value=\"200\">ExtraLight 200</option> <option value=\"300\">Light 300</option> <option value=\"400\">Regular 400</option> <option value=\"500\">Medium 500</option> <option value=\"600\">SemiBold 600</option> <option value=\"700\" selected=\"\">Bold 700</option> <option value=\"800\">ExtraBold 800</option> <option value=\"900\">Black 900</option> </select> <input type=\"number\" class=\"prop-number prop-number-select\" id=\"lg-size-number\" min=\"8\" max=\"800\" value=\"26\" placeholder=\"\" style=\"flex:1 1 0;min-width:0;display:block\"> </div> <div class=\"prop-style-group\" id=\"lg-style-group\" style=\"margin-top:6px;display:flex\"> <button class=\"prop-style-btn \" id=\"lg-bold-btn\" title=\"태그 글꼴은 크기·굵기만 저장돼요\" aria-disabled=\"true\"><b>B</b></button> <button class=\"prop-style-btn \" id=\"lg-italic-btn\" title=\"태그 글꼴은 크기·굵기만 저장돼요\" aria-disabled=\"true\"><i>I</i></button> <button class=\"prop-style-btn \" id=\"lg-underline-btn\" title=\"태그 글꼴은 크기·굵기만 저장돼요\" aria-disabled=\"true\"><u>U</u></button> <button class=\"prop-style-btn \" id=\"lg-strike-btn\" title=\"태그 글꼴은 크기·굵기만 저장돼요\" aria-disabled=\"true\"><s>S</s></button> <button class=\"prop-style-btn \" id=\"lg-highlight-btn\" title=\"태그 글꼴은 크기·굵기만 저장돼요\" aria-disabled=\"true\">H</button> <button class=\"prop-style-btn \" id=\"lg-dot-btn\" title=\"태그 글꼴은 크기·굵기만 저장돼요\" aria-disabled=\"true\"><svg width=\"13\" height=\"15\" viewBox=\"0 0 13 15\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"6.5\" cy=\"2.1\" r=\"1.9\" fill=\"currentColor\"></circle><path d=\"M2 13.4 6.5 6.6l4.5 6.8\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M4.1 11.1h4.8\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\"></path></svg></button> <button class=\"prop-style-btn \" id=\"lg-glow-btn\" title=\"태그 글꼴은 크기·굵기만 저장돼요\" data-own=\"typography\" aria-disabled=\"true\"><svg width=\"13\" height=\"15\" viewBox=\"0 0 13 15\" fill=\"none\" aria-hidden=\"true\"><path d=\"M6.5 1v2.2M2.4 2.5l1.2 1.2M10.6 2.5 9.4 3.7\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\"></path><path d=\"M2 13.4 6.5 6.6l4.5 6.8\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M4.1 11.1h4.8\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\"></path></svg></button> </div> <div class=\"prop-lhls-row\"> <div class=\"prop-lhls-col\"> <span class=\"prop-field-label\">Line Height</span> <div class=\"prop-icon-input\"> <svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\"><path fill=\"currentColor\" d=\"M17.5 17a.5.5 0 0 1 0 1h-11a.5.5 0 0 1 0-1zm-5.25-9a.5.5 0 0 1 .476.347l2.25 7a.5.5 0 0 1-.952.306L13.494 14h-2.987l-.531 1.653a.5.5 0 0 1-.952-.306l2.25-7 .03-.075A.5.5 0 0 1 11.75 8zm-1.422 5h2.344L12 9.354zM17.5 6a.5.5 0 0 1 0 1h-11a.5.5 0 0 1 0-1z\"></path></svg> <input type=\"number\" id=\"lg-lh-number\" min=\"1\" max=\"3\" step=\"0.05\" value=\"\" aria-label=\"줄간격\" readonly=\"\" aria-disabled=\"true\" title=\"태그 글꼴은 크기·굵기만 저장돼요\"> </div> </div> <div class=\"prop-lhls-col\" id=\"lg-ls-col\" style=\"display:block\"> <span class=\"prop-field-label\">Letter Spacing</span> <div class=\"prop-icon-input\"> <svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\"><path fill=\"currentColor\" d=\"M6.5 6a.5.5 0 0 1 .5.5v11a.5.5 0 0 1-1 0v-11a.5.5 0 0 1 .5-.5m11 0a.5.5 0 0 1 .5.5v11a.5.5 0 0 1-1 0v-11a.5.5 0 0 1 .5-.5m-5.25 3a.5.5 0 0 1 .472.335l1.75 5a.5.5 0 1 1-.944.33l-.407-1.165H10.88l-.407 1.165a.5.5 0 1 1-.944-.33l1.75-5 .032-.072A.5.5 0 0 1 11.75 9zm-1.02 3.5h1.54L12 10.298z\"></path></svg> <input type=\"number\" id=\"lg-ls-number\" min=\"-10\" max=\"40\" step=\"0.5\" value=\"\" aria-label=\"자간\" readonly=\"\" aria-disabled=\"true\" title=\"태그 글꼴은 크기·굵기만 저장돼요\"> </div> </div> </div> <div class=\"prop-row\" data-typo-align=\"\" style=\"gap: var(--ui-space-1_5)\"><div class=\"prop-align-group\" role=\"group\" aria-label=\"Text align\" style=\"flex-wrap: nowrap\"><button type=\"button\" class=\"prop-align-btn\" aria-disabled=\"true\" aria-label=\"Align left\" title=\"태그 글꼴은 크기·굵기만 저장돼요\" style=\"min-width: 0; flex: 1 1 0\"><svg width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"><line x1=\"1\" y1=\"3\" x2=\"13\" y2=\"3\"></line><line x1=\"1\" y1=\"6\" x2=\"9\" y2=\"6\"></line><line x1=\"1\" y1=\"9\" x2=\"11\" y2=\"9\"></line><line x1=\"1\" y1=\"12\" x2=\"7\" y2=\"12\"></line></svg></button><button type=\"button\" class=\"prop-align-btn\" aria-disabled=\"true\" aria-label=\"Align center\" title=\"태그 글꼴은 크기·굵기만 저장돼요\" style=\"min-width: 0; flex: 1 1 0\"><svg width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"><line x1=\"1\" y1=\"3\" x2=\"13\" y2=\"3\"></line><line x1=\"3\" y1=\"6\" x2=\"11\" y2=\"6\"></line><line x1=\"2\" y1=\"9\" x2=\"12\" y2=\"9\"></line><line x1=\"4\" y1=\"12\" x2=\"10\" y2=\"12\"></line></svg></button><button type=\"button\" class=\"prop-align-btn\" aria-disabled=\"true\" aria-label=\"Align right\" title=\"태그 글꼴은 크기·굵기만 저장돼요\" style=\"min-width: 0; flex: 1 1 0\"><svg width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"><line x1=\"1\" y1=\"3\" x2=\"13\" y2=\"3\"></line><line x1=\"5\" y1=\"6\" x2=\"13\" y2=\"6\"></line><line x1=\"3\" y1=\"9\" x2=\"13\" y2=\"9\"></line><line x1=\"7\" y1=\"12\" x2=\"13\" y2=\"12\"></line></svg></button></div> <div class=\"prop-align-group\" role=\"group\" aria-label=\"Vertical align\" style=\"flex-wrap: nowrap\"><button type=\"button\" class=\"prop-align-btn\" aria-disabled=\"true\" aria-label=\"Align top\" title=\"태그 글꼴은 크기·굵기만 저장돼요\" style=\"min-width: 0; flex: 1 1 0\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M2 2h8M6 10V4M4 6l2-2 2 2\"></path></svg></button><button type=\"button\" class=\"prop-align-btn\" aria-disabled=\"true\" aria-label=\"Align middle\" title=\"태그 글꼴은 크기·굵기만 저장돼요\" style=\"min-width: 0; flex: 1 1 0\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M2 6h8M6 1v3M6 11V8M4.5 2.5 6 4l1.5-1.5M4.5 9.5 6 8l1.5 1.5\"></path></svg></button><button type=\"button\" class=\"prop-align-btn\" aria-disabled=\"true\" aria-label=\"Align bottom\" title=\"태그 글꼴은 크기·굵기만 저장돼요\" style=\"min-width: 0; flex: 1 1 0\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M2 10h8M6 2v6M4 6l2 2 2-2\"></path></svg></button></div></div> </div> </div>" },
  '10': { why: "T-b 6def9519a(S1-add X15 접기 aria «Collapse») · T-d 3fb5711f7(QA-REQ 12 칸 · 13259 세로 셋 까닭 title)", texts: [
    ["<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Typography 접기\" title=\"Typography 접기\">", "<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Collapse typography\" title=\"Collapse\">", "T-b"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
  ] },
  '11': { why: "T-b 6def9519a(S1-add X15 접기 aria «Collapse») · T-d 3fb5711f7(QA-REQ 12 칸 · 13259 세로 셋 까닭 title)", texts: [
    ["<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Typography 접기\" title=\"Typography 접기\">", "<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Collapse typography\" title=\"Collapse\">", "T-b"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
  ] },
  '13': { why: "T-b 6def9519a(S1-add X15 접기 aria «Collapse») · T-f ce10e96e3(132 절 차례) · ccb0fe88c(현빈 15436 크기 슬롯) · T-d 3fb5711f7(QA-REQ 12 칸 · 13259 세로 셋 까닭 title)", dataOrder: "liner+std", texts: [
    ["<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Typography 접기\" title=\"Typography 접기\">", "<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Collapse typography\" title=\"Collapse\">", "T-b"],
    ["<input type=\"number\" class=\"prop-number prop-number-select\" id=\"txt-size-number\" min=\"8\" max=\"800\" value=\"28\" placeholder=\"\" style=\"flex:1 1 0;min-width:0;display:none\">", "<input type=\"number\" class=\"prop-number prop-number-select\" id=\"txt-size-number\" min=\"8\" max=\"800\" value=\"28\" placeholder=\"\" style=\"flex:1 1 0;min-width:0;display:none\"><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"layout-slot\" title=\"글자크기\" style=\"flex: 2 1 0px; min-width: 0px;\"><span class=\"prop-xy-label ui-app-scrub\" id=\"lnr-fontsize-scrub\" title=\"Size · drag to change\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2 4.5h8M2 7.5h8M4.5 2 3.5 10M8.5 2l-1 8\"></path></svg></span><input type=\"number\" class=\"prop-number\" id=\"lnr-fontsize\" min=\"8\" max=\"200\" step=\"1\" value=\"28\" aria-label=\"글자크기\"><span class=\"prop-unit\">px</span></div>", "T-f"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align top\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align middle\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
    ["<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" style=\"min-width: 0; flex: 1 1 0\">", "<button type=\"button\" class=\"prop-align-btn\" disabled=\"\" aria-disabled=\"true\" aria-label=\"Align bottom\" title=\"글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요\" style=\"min-width: 0; flex: 1 1 0\">", "T-d"],
  ] },
  '36': { why: "T-a 0d3262457(f6 켬 · 13590 · 절 머리 표지 std) · T-c 0d3262457 표준 절 머리 접기(짐작) · T-h36 f27b59082(미카사 F6-ⓐ «chat Typography 두 번» · 옛 제목 껍데기 걷힘 · 대성 덧 261216)", dataOrder: "std", texts: [
    ["</span></div> ", "</span></div><button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Collapse typography\" title=\"Collapse\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\"><path d=\"M3 7.5 6 4.5l3 3\"></path></svg></button> ", "T-c"],
    ["<div class=\"prop-section\"> <div class=\"prop-section-title\">Typography</div>", "<div>", "T-h36"],
  ] },
  '38': { why: "T-a 0d3262457(f6 켬 · 13590 · 절 머리 표지 std) · T-c 0d3262457 표준 절 머리 접기(짐작) · 09 = 49f6a07bc(현빈 13544) · T-g ca814dc0f·db9123ef2·6def9519a(S1 모달 낱말 영어)", dataOrder: "std", texts: [
    ["</span></div> ", "</span></div><button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Collapse typography\" title=\"Collapse\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\"><path d=\"M3 7.5 6 4.5l3 3\"></path></svg></button> ", "T-c"],
    ["<button type=\"button\" class=\"prop-icon-btn ui-fill-btn\" id=\"mdl-typo-fill-eye\" aria-label=\"숨기기\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"숨기기 — 곧 지원\">", "<button type=\"button\" class=\"prop-icon-btn ui-fill-btn\" id=\"mdl-typo-fill-eye\" aria-label=\"Hide\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"숨기기 — 곧 지원\">", "T-g"],
    ["<button type=\"button\" class=\"prop-icon-btn ui-fill-btn\" id=\"mdl-typo-fill-remove\" aria-label=\"칠 지우기\" title=\"글자가 안 보이게 되는 길이라 지금은 못 지워요\" aria-disabled=\"true\">", "<button type=\"button\" class=\"prop-icon-btn ui-fill-btn\" id=\"mdl-typo-fill-remove\" aria-label=\"Remove fill\" title=\"글자가 안 보이게 되는 길이라 지금은 못 지워요\" aria-disabled=\"true\">", "T-g"],
    ["<button type=\"button\" class=\"cv-chip\" data-cv-name=\"primary\" data-cv-hex=\"#6b9eff\" title=\"메인 · #6b9eff (클릭 시 변수 바인딩)\" aria-label=\"메인 #6b9eff\" aria-pressed=\"false\">", "<button type=\"button\" class=\"cv-chip\" data-cv-name=\"primary\" data-cv-hex=\"#6b9eff\" title=\"Primary · #6b9eff (클릭 시 변수 바인딩)\" aria-label=\"Primary #6b9eff\" aria-pressed=\"false\">", "T-g"],
    ["<span class=\"cv-chip-label\">메인", "<span class=\"cv-chip-label\">Primary", "T-g"],
    ["<button type=\"button\" class=\"cv-chip\" data-cv-name=\"secondary\" data-cv-hex=\"#333333\" title=\"보조 · #333333 (클릭 시 변수 바인딩)\" aria-label=\"보조 #333333\" aria-pressed=\"false\">", "<button type=\"button\" class=\"cv-chip\" data-cv-name=\"secondary\" data-cv-hex=\"#333333\" title=\"Secondary · #333333 (클릭 시 변수 바인딩)\" aria-label=\"Secondary #333333\" aria-pressed=\"false\">", "T-g"],
    ["<span class=\"cv-chip-label\">보조", "<span class=\"cv-chip-label\">Secondary", "T-g"],
    ["<button type=\"button\" class=\"cv-chip\" data-cv-name=\"accent\" data-cv-hex=\"#ff6b6b\" title=\"강조 · #ff6b6b (클릭 시 변수 바인딩)\" aria-label=\"강조 #ff6b6b\" aria-pressed=\"false\">", "<button type=\"button\" class=\"cv-chip\" data-cv-name=\"accent\" data-cv-hex=\"#ff6b6b\" title=\"Accent · #ff6b6b (클릭 시 변수 바인딩)\" aria-label=\"Accent #ff6b6b\" aria-pressed=\"false\">", "T-g"],
    ["<span class=\"cv-chip-label\">강조", "<span class=\"cv-chip-label\">Accent", "T-g"],
    ["</div> </div> </div> </div>", "</div> </div> <span class=\"prop-field-label\">Text alignment</span> <div class=\"prop-align-group\"> <button class=\"prop-align-btn active\" data-al=\"left\" aria-pressed=\"true\" title=\"왼쪽 정렬\" aria-label=\"왼쪽 정렬\"><svg width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"><line x1=\"1\" y1=\"3\" x2=\"13\" y2=\"3\"></line><line x1=\"1\" y1=\"6\" x2=\"9\" y2=\"6\"></line><line x1=\"1\" y1=\"9\" x2=\"11\" y2=\"9\"></line><line x1=\"1\" y1=\"12\" x2=\"7\" y2=\"12\"></line></svg></button> <button class=\"prop-align-btn\" data-al=\"center\" aria-pressed=\"false\" title=\"가운데 정렬\" aria-label=\"가운데 정렬\"><svg width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"><line x1=\"1\" y1=\"3\" x2=\"13\" y2=\"3\"></line><line x1=\"3\" y1=\"6\" x2=\"11\" y2=\"6\"></line><line x1=\"2\" y1=\"9\" x2=\"12\" y2=\"9\"></line><line x1=\"4\" y1=\"12\" x2=\"10\" y2=\"12\"></line></svg></button> <button class=\"prop-align-btn\" data-al=\"right\" aria-pressed=\"false\" title=\"오른쪽 정렬\" aria-label=\"오른쪽 정렬\"><svg width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"><line x1=\"1\" y1=\"3\" x2=\"13\" y2=\"3\"></line><line x1=\"5\" y1=\"6\" x2=\"13\" y2=\"6\"></line><line x1=\"3\" y1=\"9\" x2=\"13\" y2=\"9\"></line><line x1=\"7\" y1=\"12\" x2=\"13\" y2=\"12\"></line></svg></button> </div> </div> </div>", "T-g"],
  ] },
  '46': { why: "T-pad 0706da557(s0pos · 지디 (가) · padBeforeLayout · c7-layout ALLOW 46 과 같은 키) · T-c 0d3262457 표준 절 머리 접기(짐작) · 09 = 49f6a07bc(현빈 13544)", dataOrder: "padBeforeLayout+std", texts: [
    ["</span></div> ", "</span></div><button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Collapse typography\" title=\"Collapse\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\"><path d=\"M3 7.5 6 4.5l3 3\"></path></svg></button> ", "T-c"],
  ] },
  '47': { why: "T-a 0d3262457(f6 켬 · 13590 · 절 머리 표지 std) · T-c 0d3262457 표준 절 머리 접기(짐작) · 09 = 49f6a07bc(현빈 13544) · T-e 220e3111f(C8 A · layout_v1.29 · 13077 Text alignment 이사)", dataOrder: "std", texts: [
    ["</span></div> ", "</span></div><button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Collapse typography\" title=\"Collapse\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\"><path d=\"M3 7.5 6 4.5l3 3\"></path></svg></button> ", "T-c"],
    ["</div> </div> </div> </div> </div>", "</div> </div> </div> <span class=\"prop-field-label\">Text alignment</span> <div class=\"prop-align-group\" id=\"bn2-align-group\"> <button class=\"prop-align-btn active\" data-align=\"left\" aria-pressed=\"true\" title=\"왼쪽 정렬\" aria-label=\"왼쪽 정렬\"><svg width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"><line x1=\"1\" y1=\"3\" x2=\"13\" y2=\"3\"></line><line x1=\"1\" y1=\"6\" x2=\"9\" y2=\"6\"></line><line x1=\"1\" y1=\"9\" x2=\"11\" y2=\"9\"></line><line x1=\"1\" y1=\"12\" x2=\"7\" y2=\"12\"></line></svg></button><button class=\"prop-align-btn\" data-align=\"center\" aria-pressed=\"false\" title=\"가운데 정렬\" aria-label=\"가운데 정렬\"><svg width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"><line x1=\"1\" y1=\"3\" x2=\"13\" y2=\"3\"></line><line x1=\"3\" y1=\"6\" x2=\"11\" y2=\"6\"></line><line x1=\"2\" y1=\"9\" x2=\"12\" y2=\"9\"></line><line x1=\"4\" y1=\"12\" x2=\"10\" y2=\"12\"></line></svg></button><button class=\"prop-align-btn\" data-align=\"right\" aria-pressed=\"false\" title=\"오른쪽 정렬\" aria-label=\"오른쪽 정렬\"><svg width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"><line x1=\"1\" y1=\"3\" x2=\"13\" y2=\"3\"></line><line x1=\"5\" y1=\"6\" x2=\"13\" y2=\"6\"></line><line x1=\"3\" y1=\"9\" x2=\"13\" y2=\"9\"></line><line x1=\"7\" y1=\"12\" x2=\"13\" y2=\"12\"></line></svg></button> </div> </div> </div>", "T-e"],
  ] },
  '49': { why: "T-a 0d3262457(f6 켬 · 13590 · 절 머리 표지 std) · T-c 0d3262457 표준 절 머리 접기(짐작) · 09 = 49f6a07bc(현빈 13544)", dataOrder: "std", texts: [
    ["</span></div> ", "</span></div><button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Collapse typography\" title=\"Collapse\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\"><path d=\"M3 7.5 6 4.5l3 3\"></path></svg></button> ", "T-c"],
  ] },
  '53': { why: "T-a 0d3262457(f6 켬 · 13590 · 절 머리 표지 std) · T-c 0d3262457 표준 절 머리 접기(짐작) · 09 = 49f6a07bc(현빈 13544)", dataOrder: "std", texts: [
    ["</span></div> ", "</span></div><button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-typography\" data-fold-title=\"Typography\" aria-expanded=\"true\" aria-label=\"Collapse typography\" title=\"Collapse\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\"><path d=\"M3 7.5 6 4.5l3 3\"></path></svg></button> ", "T-c"],
  ] },
  '59': { why: "T-a 0d3262457(f6 켬 · 13590 · 절 머리 표지 std) · T-h59 741b78aa1(스티커 낱말 · 지디 OK 261213 · «글자 색» → Text color)", dataOrder: "std", texts: [
    ["글자 색", "Text color", "T-h59"],
  ] },
  '60': { why: "T-a 0d3262457(f6 켬 · 13590 · 절 머리 표지 std) · T-h 741b78aa1·4fab5460f(스티커 낱말 · 지디 OK 261213)", dataOrder: "std", texts: [
    ["<button class=\"prop-align-btn active\" data-align=\"left\" title=\"왼쪽\">", "<button class=\"prop-align-btn active\" data-align=\"left\" title=\"Align left\">", "T-h"],
    ["<button class=\"prop-align-btn\" data-align=\"center\" title=\"가운데\">", "<button class=\"prop-align-btn\" data-align=\"center\" title=\"Align center\">", "T-h"],
    ["<button class=\"prop-align-btn\" data-align=\"right\" title=\"오른쪽\">", "<button class=\"prop-align-btn\" data-align=\"right\" title=\"Align right\">", "T-h"],
    ["글자 색", "Text color", "T-h"],
  ] },
  '68': { why: "T-a 0d3262457(f6 켬 · 13590 · 절 머리 표지 std) · T-i 9e1715f09(0.9.15 공용 alignBtn 고르는 단추 = aria-pressed · 68 줌 data-txa 셋이 그 부품 · 대성 덧 261216)", dataOrder: "std", texts: [
    ["<button class=\"prop-align-btn\" data-txa=\"left\" title=\"왼쪽 정렬\" aria-label=\"왼쪽 정렬\">", "<button class=\"prop-align-btn\" data-txa=\"left\" aria-pressed=\"false\" title=\"왼쪽 정렬\" aria-label=\"왼쪽 정렬\">", "T-i"],
    ["<button class=\"prop-align-btn active\" data-txa=\"center\" title=\"가운데 정렬\" aria-label=\"가운데 정렬\">", "<button class=\"prop-align-btn active\" data-txa=\"center\" aria-pressed=\"true\" title=\"가운데 정렬\" aria-label=\"가운데 정렬\">", "T-i"],
    ["<button class=\"prop-align-btn\" data-txa=\"right\" title=\"오른쪽 정렬\" aria-label=\"오른쪽 정렬\">", "<button class=\"prop-align-btn\" data-txa=\"right\" aria-pressed=\"false\" title=\"오른쪽 정렬\" aria-label=\"오른쪽 정렬\">", "T-i"],
  ] },
 },
 stroke: {
  '01': { why: "S-a af7e41b14·027ef682c·f61a88347·eb97443a0·db9123ef2(S1 Stroke 낱말 영어) · S-b cea896474(현빈 13540 ⑨ Stroke 처음 펼침) · S-c cea896474(현빈 13540 굵기 하한 0 = 끔)", texts: [
    ["<label class=\"prop-chain-btn prop-sec-add\" title=\"Stroke 추가\" style=\"display: none;\">", "<label class=\"prop-chain-btn prop-sec-add\" title=\"Add stroke\" style=\"display: none;\">", "S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"txt-stroke-section\" data-fold-title=\"Stroke\" aria-expanded=\"false\" aria-label=\"Stroke 펼치기\" title=\"Stroke 펼치기\">", "<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"txt-stroke-section\" data-fold-title=\"Stroke\" aria-expanded=\"true\" aria-label=\"Collapse stroke\" title=\"Collapse\">", "S-b·S-a"],
    ["<path d=\"M3 4.5 6 7.5l3-3\">", "<path d=\"M3 7.5 6 4.5l3 3\">", "S-b"],
    ["<div class=\"prop-sec-body\" id=\"txt-stroke-section-body\" hidden=\"\">", "<div class=\"prop-sec-body\" id=\"txt-stroke-section-body\">", "S-b"],
    ["<div class=\"ui-stroke ui-stroke2\" data-part=\"stroke\" id=\"txt-stroke-controls\" hidden=\"\">", "<div class=\"ui-stroke ui-stroke2\" data-part=\"stroke\" id=\"txt-stroke-controls\">", "S-b"],
    ["<span>위치", "<span>Position", "S-a"],
    ["<select class=\"prop-select\" id=\"txt-stroke-align\" data-part=\"select\" data-field=\"stroke-align\" aria-label=\"위치\">", "<select class=\"prop-select\" id=\"txt-stroke-align\" data-part=\"select\" data-field=\"stroke-align\" aria-label=\"Position\">", "S-a"],
    ["안쪽", "Inside", "S-a"],
    ["가운데", "Center", "S-a"],
    ["바깥", "Outside", "S-a"],
    ["<span>굵기", "<span>Weight", "S-a"],
    ["<span class=\"prop-xy-label\" title=\"굵기\">", "<span class=\"prop-xy-label\" title=\"Weight\">", "S-a"],
    ["<input type=\"number\" id=\"txt-stroke-w-number\" min=\"0.5\" max=\"20\" step=\"0.5\" value=\"2\" aria-label=\"굵기\">", "<input type=\"number\" id=\"txt-stroke-w-number\" min=\"0\" max=\"20\" step=\"0.5\" value=\"2\" aria-label=\"Weight\">", "S-c·S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-stroke-more\" id=\"txt-stroke-more\" aria-haspopup=\"dialog\" aria-expanded=\"false\" aria-label=\"Stroke 설정\">", "<button type=\"button\" class=\"prop-chain-btn ui-stroke-more\" id=\"txt-stroke-more\" aria-haspopup=\"dialog\" aria-expanded=\"false\" aria-label=\"Stroke settings\">", "S-a"],
    ["<div class=\"ui-stroke-pop\" id=\"txt-stroke-pop\" role=\"dialog\" aria-label=\"Stroke 설정\" hidden=\"\">", "<div class=\"ui-stroke-pop\" id=\"txt-stroke-pop\" role=\"dialog\" aria-label=\"Stroke settings\" hidden=\"\">", "S-a"],
    ["<span class=\"ui-stroke-pop-title\">Stroke 설정", "<span class=\"ui-stroke-pop-title\">Stroke settings", "S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-stroke-pop-close\" aria-label=\"닫기\">", "<button type=\"button\" class=\"prop-chain-btn ui-stroke-pop-close\" aria-label=\"Close\">", "S-a"],
    ["<span class=\"prop-label\">스타일", "<span class=\"prop-label\">Style", "S-a"],
    ["<select class=\"prop-select\" id=\"txt-stroke-style\" data-part=\"select\" data-field=\"stroke-style\" aria-label=\"스타일\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<select class=\"prop-select\" id=\"txt-stroke-style\" data-part=\"select\" data-field=\"stroke-style\" aria-label=\"Style\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["— 실선", "Solid", "S-a"],
    ["<span class=\"prop-label\">점선 길이", "<span class=\"prop-label\" title=\"Dash length\">Dash", "S-a"],
    ["<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"점선 길이\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"Dash length\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<span class=\"prop-label\">간격", "<span class=\"prop-label\">Gap", "S-a"],
    ["<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"간격\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"Gap\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["점선 끝", "Dash cap", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn active\" data-value=\"none\" aria-label=\"없음\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn active\" data-value=\"none\" aria-label=\"None\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn\" data-value=\"square\" aria-label=\"네모\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn\" data-value=\"square\" aria-label=\"Square\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"둥글게\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\" stroke-linecap=\"round\">", "</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"Round\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\" stroke-linecap=\"round\">", "S-a"],
    ["꼭짓점", "Join", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn active\" data-value=\"miter\" aria-label=\"뾰족\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn active\" data-value=\"miter\" aria-label=\"Miter\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn\" data-value=\"bevel\" aria-label=\"깎음\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn\" data-value=\"bevel\" aria-label=\"Bevel\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"둥글게\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V6a3 3 0 0 1 3-3h4\">", "</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"Round\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V6a3 3 0 0 1 3-3h4\">", "S-a"],
    ["<span class=\"prop-label\">Miter 각도", "<span class=\"prop-label\">Miter angle", "S-a"],
    ["<input type=\"number\" min=\"1\" max=\"180\" step=\"0.01\" value=\"28.96\" aria-label=\"Miter 각도\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"1\" max=\"180\" step=\"0.01\" value=\"28.96\" aria-label=\"Miter angle\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
  ] },
  '02': { why: "S-a af7e41b14·027ef682c·f61a88347·eb97443a0·db9123ef2(S1 Stroke 낱말 영어) · S-b cea896474(현빈 13540 ⑨ Stroke 처음 펼침) · S-c cea896474(현빈 13540 굵기 하한 0 = 끔)", texts: [
    ["<label class=\"prop-chain-btn prop-sec-add\" title=\"Stroke 추가\" style=\"display: none;\">", "<label class=\"prop-chain-btn prop-sec-add\" title=\"Add stroke\" style=\"display: none;\">", "S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"txt-stroke-section\" data-fold-title=\"Stroke\" aria-expanded=\"false\" aria-label=\"Stroke 펼치기\" title=\"Stroke 펼치기\">", "<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"txt-stroke-section\" data-fold-title=\"Stroke\" aria-expanded=\"true\" aria-label=\"Collapse stroke\" title=\"Collapse\">", "S-b·S-a"],
    ["<path d=\"M3 4.5 6 7.5l3-3\">", "<path d=\"M3 7.5 6 4.5l3 3\">", "S-b"],
    ["<div class=\"prop-sec-body\" id=\"txt-stroke-section-body\" hidden=\"\">", "<div class=\"prop-sec-body\" id=\"txt-stroke-section-body\">", "S-b"],
    ["<div class=\"ui-stroke ui-stroke2\" data-part=\"stroke\" id=\"txt-stroke-controls\" hidden=\"\">", "<div class=\"ui-stroke ui-stroke2\" data-part=\"stroke\" id=\"txt-stroke-controls\">", "S-b"],
    ["<span>위치", "<span>Position", "S-a"],
    ["<select class=\"prop-select\" id=\"txt-stroke-align\" data-part=\"select\" data-field=\"stroke-align\" aria-label=\"위치\">", "<select class=\"prop-select\" id=\"txt-stroke-align\" data-part=\"select\" data-field=\"stroke-align\" aria-label=\"Position\">", "S-a"],
    ["안쪽", "Inside", "S-a"],
    ["가운데", "Center", "S-a"],
    ["바깥", "Outside", "S-a"],
    ["<span>굵기", "<span>Weight", "S-a"],
    ["<span class=\"prop-xy-label\" title=\"굵기\">", "<span class=\"prop-xy-label\" title=\"Weight\">", "S-a"],
    ["<input type=\"number\" id=\"txt-stroke-w-number\" min=\"0.5\" max=\"20\" step=\"0.5\" value=\"2\" aria-label=\"굵기\">", "<input type=\"number\" id=\"txt-stroke-w-number\" min=\"0\" max=\"20\" step=\"0.5\" value=\"2\" aria-label=\"Weight\">", "S-c·S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-stroke-more\" id=\"txt-stroke-more\" aria-haspopup=\"dialog\" aria-expanded=\"false\" aria-label=\"Stroke 설정\">", "<button type=\"button\" class=\"prop-chain-btn ui-stroke-more\" id=\"txt-stroke-more\" aria-haspopup=\"dialog\" aria-expanded=\"false\" aria-label=\"Stroke settings\">", "S-a"],
    ["<div class=\"ui-stroke-pop\" id=\"txt-stroke-pop\" role=\"dialog\" aria-label=\"Stroke 설정\" hidden=\"\">", "<div class=\"ui-stroke-pop\" id=\"txt-stroke-pop\" role=\"dialog\" aria-label=\"Stroke settings\" hidden=\"\">", "S-a"],
    ["<span class=\"ui-stroke-pop-title\">Stroke 설정", "<span class=\"ui-stroke-pop-title\">Stroke settings", "S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-stroke-pop-close\" aria-label=\"닫기\">", "<button type=\"button\" class=\"prop-chain-btn ui-stroke-pop-close\" aria-label=\"Close\">", "S-a"],
    ["<span class=\"prop-label\">스타일", "<span class=\"prop-label\">Style", "S-a"],
    ["<select class=\"prop-select\" id=\"txt-stroke-style\" data-part=\"select\" data-field=\"stroke-style\" aria-label=\"스타일\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<select class=\"prop-select\" id=\"txt-stroke-style\" data-part=\"select\" data-field=\"stroke-style\" aria-label=\"Style\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["— 실선", "Solid", "S-a"],
    ["<span class=\"prop-label\">점선 길이", "<span class=\"prop-label\" title=\"Dash length\">Dash", "S-a"],
    ["<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"점선 길이\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"Dash length\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<span class=\"prop-label\">간격", "<span class=\"prop-label\">Gap", "S-a"],
    ["<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"간격\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"Gap\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["점선 끝", "Dash cap", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn active\" data-value=\"none\" aria-label=\"없음\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn active\" data-value=\"none\" aria-label=\"None\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn\" data-value=\"square\" aria-label=\"네모\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn\" data-value=\"square\" aria-label=\"Square\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"둥글게\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\" stroke-linecap=\"round\">", "</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"Round\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\" stroke-linecap=\"round\">", "S-a"],
    ["꼭짓점", "Join", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn active\" data-value=\"miter\" aria-label=\"뾰족\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn active\" data-value=\"miter\" aria-label=\"Miter\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn\" data-value=\"bevel\" aria-label=\"깎음\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn\" data-value=\"bevel\" aria-label=\"Bevel\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"둥글게\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V6a3 3 0 0 1 3-3h4\">", "</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"Round\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V6a3 3 0 0 1 3-3h4\">", "S-a"],
    ["<span class=\"prop-label\">Miter 각도", "<span class=\"prop-label\">Miter angle", "S-a"],
    ["<input type=\"number\" min=\"1\" max=\"180\" step=\"0.01\" value=\"28.96\" aria-label=\"Miter 각도\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"1\" max=\"180\" step=\"0.01\" value=\"28.96\" aria-label=\"Miter angle\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
  ] },
  '03': { why: "S-a af7e41b14·027ef682c·f61a88347·eb97443a0·db9123ef2(S1 Stroke 낱말 영어) · S-b cea896474(현빈 13540 ⑨ Stroke 처음 펼침) · S-c cea896474(현빈 13540 굵기 하한 0 = 끔)", texts: [
    ["<label class=\"prop-chain-btn prop-sec-add\" title=\"Stroke 추가\" style=\"display: none;\">", "<label class=\"prop-chain-btn prop-sec-add\" title=\"Add stroke\" style=\"display: none;\">", "S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"txt-stroke-section\" data-fold-title=\"Stroke\" aria-expanded=\"false\" aria-label=\"Stroke 펼치기\" title=\"Stroke 펼치기\">", "<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"txt-stroke-section\" data-fold-title=\"Stroke\" aria-expanded=\"true\" aria-label=\"Collapse stroke\" title=\"Collapse\">", "S-b·S-a"],
    ["<path d=\"M3 4.5 6 7.5l3-3\">", "<path d=\"M3 7.5 6 4.5l3 3\">", "S-b"],
    ["<div class=\"prop-sec-body\" id=\"txt-stroke-section-body\" hidden=\"\">", "<div class=\"prop-sec-body\" id=\"txt-stroke-section-body\">", "S-b"],
    ["<div class=\"ui-stroke ui-stroke2\" data-part=\"stroke\" id=\"txt-stroke-controls\" hidden=\"\">", "<div class=\"ui-stroke ui-stroke2\" data-part=\"stroke\" id=\"txt-stroke-controls\">", "S-b"],
    ["<span>위치", "<span>Position", "S-a"],
    ["<select class=\"prop-select\" id=\"txt-stroke-align\" data-part=\"select\" data-field=\"stroke-align\" aria-label=\"위치\">", "<select class=\"prop-select\" id=\"txt-stroke-align\" data-part=\"select\" data-field=\"stroke-align\" aria-label=\"Position\">", "S-a"],
    ["안쪽", "Inside", "S-a"],
    ["가운데", "Center", "S-a"],
    ["바깥", "Outside", "S-a"],
    ["<span>굵기", "<span>Weight", "S-a"],
    ["<span class=\"prop-xy-label\" title=\"굵기\">", "<span class=\"prop-xy-label\" title=\"Weight\">", "S-a"],
    ["<input type=\"number\" id=\"txt-stroke-w-number\" min=\"0.5\" max=\"20\" step=\"0.5\" value=\"2\" aria-label=\"굵기\">", "<input type=\"number\" id=\"txt-stroke-w-number\" min=\"0\" max=\"20\" step=\"0.5\" value=\"2\" aria-label=\"Weight\">", "S-c·S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-stroke-more\" id=\"txt-stroke-more\" aria-haspopup=\"dialog\" aria-expanded=\"false\" aria-label=\"Stroke 설정\">", "<button type=\"button\" class=\"prop-chain-btn ui-stroke-more\" id=\"txt-stroke-more\" aria-haspopup=\"dialog\" aria-expanded=\"false\" aria-label=\"Stroke settings\">", "S-a"],
    ["<div class=\"ui-stroke-pop\" id=\"txt-stroke-pop\" role=\"dialog\" aria-label=\"Stroke 설정\" hidden=\"\">", "<div class=\"ui-stroke-pop\" id=\"txt-stroke-pop\" role=\"dialog\" aria-label=\"Stroke settings\" hidden=\"\">", "S-a"],
    ["<span class=\"ui-stroke-pop-title\">Stroke 설정", "<span class=\"ui-stroke-pop-title\">Stroke settings", "S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-stroke-pop-close\" aria-label=\"닫기\">", "<button type=\"button\" class=\"prop-chain-btn ui-stroke-pop-close\" aria-label=\"Close\">", "S-a"],
    ["<span class=\"prop-label\">스타일", "<span class=\"prop-label\">Style", "S-a"],
    ["<select class=\"prop-select\" id=\"txt-stroke-style\" data-part=\"select\" data-field=\"stroke-style\" aria-label=\"스타일\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<select class=\"prop-select\" id=\"txt-stroke-style\" data-part=\"select\" data-field=\"stroke-style\" aria-label=\"Style\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["— 실선", "Solid", "S-a"],
    ["<span class=\"prop-label\">점선 길이", "<span class=\"prop-label\" title=\"Dash length\">Dash", "S-a"],
    ["<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"점선 길이\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"Dash length\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<span class=\"prop-label\">간격", "<span class=\"prop-label\">Gap", "S-a"],
    ["<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"간격\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"Gap\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["점선 끝", "Dash cap", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn active\" data-value=\"none\" aria-label=\"없음\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn active\" data-value=\"none\" aria-label=\"None\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn\" data-value=\"square\" aria-label=\"네모\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn\" data-value=\"square\" aria-label=\"Square\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"둥글게\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\" stroke-linecap=\"round\">", "</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"Round\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\" stroke-linecap=\"round\">", "S-a"],
    ["꼭짓점", "Join", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn active\" data-value=\"miter\" aria-label=\"뾰족\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn active\" data-value=\"miter\" aria-label=\"Miter\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn\" data-value=\"bevel\" aria-label=\"깎음\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn\" data-value=\"bevel\" aria-label=\"Bevel\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"둥글게\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V6a3 3 0 0 1 3-3h4\">", "</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"Round\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V6a3 3 0 0 1 3-3h4\">", "S-a"],
    ["<span class=\"prop-label\">Miter 각도", "<span class=\"prop-label\">Miter angle", "S-a"],
    ["<input type=\"number\" min=\"1\" max=\"180\" step=\"0.01\" value=\"28.96\" aria-label=\"Miter 각도\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"1\" max=\"180\" step=\"0.01\" value=\"28.96\" aria-label=\"Miter angle\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
  ] },
  '04': { why: "S-a af7e41b14·027ef682c·f61a88347·eb97443a0·db9123ef2(S1 Stroke 낱말 영어) · S-b cea896474(현빈 13540 ⑨ Stroke 처음 펼침) · S-c cea896474(현빈 13540 굵기 하한 0 = 끔)", texts: [
    ["<label class=\"prop-chain-btn prop-sec-add\" title=\"Stroke 추가\" style=\"display: none;\">", "<label class=\"prop-chain-btn prop-sec-add\" title=\"Add stroke\" style=\"display: none;\">", "S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"txt-stroke-section\" data-fold-title=\"Stroke\" aria-expanded=\"false\" aria-label=\"Stroke 펼치기\" title=\"Stroke 펼치기\">", "<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"txt-stroke-section\" data-fold-title=\"Stroke\" aria-expanded=\"true\" aria-label=\"Collapse stroke\" title=\"Collapse\">", "S-b·S-a"],
    ["<path d=\"M3 4.5 6 7.5l3-3\">", "<path d=\"M3 7.5 6 4.5l3 3\">", "S-b"],
    ["<div class=\"prop-sec-body\" id=\"txt-stroke-section-body\" hidden=\"\">", "<div class=\"prop-sec-body\" id=\"txt-stroke-section-body\">", "S-b"],
    ["<div class=\"ui-stroke ui-stroke2\" data-part=\"stroke\" id=\"txt-stroke-controls\" hidden=\"\">", "<div class=\"ui-stroke ui-stroke2\" data-part=\"stroke\" id=\"txt-stroke-controls\">", "S-b"],
    ["<span>위치", "<span>Position", "S-a"],
    ["<select class=\"prop-select\" id=\"txt-stroke-align\" data-part=\"select\" data-field=\"stroke-align\" aria-label=\"위치\">", "<select class=\"prop-select\" id=\"txt-stroke-align\" data-part=\"select\" data-field=\"stroke-align\" aria-label=\"Position\">", "S-a"],
    ["안쪽", "Inside", "S-a"],
    ["가운데", "Center", "S-a"],
    ["바깥", "Outside", "S-a"],
    ["<span>굵기", "<span>Weight", "S-a"],
    ["<span class=\"prop-xy-label\" title=\"굵기\">", "<span class=\"prop-xy-label\" title=\"Weight\">", "S-a"],
    ["<input type=\"number\" id=\"txt-stroke-w-number\" min=\"0.5\" max=\"20\" step=\"0.5\" value=\"2\" aria-label=\"굵기\">", "<input type=\"number\" id=\"txt-stroke-w-number\" min=\"0\" max=\"20\" step=\"0.5\" value=\"2\" aria-label=\"Weight\">", "S-c·S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-stroke-more\" id=\"txt-stroke-more\" aria-haspopup=\"dialog\" aria-expanded=\"false\" aria-label=\"Stroke 설정\">", "<button type=\"button\" class=\"prop-chain-btn ui-stroke-more\" id=\"txt-stroke-more\" aria-haspopup=\"dialog\" aria-expanded=\"false\" aria-label=\"Stroke settings\">", "S-a"],
    ["<div class=\"ui-stroke-pop\" id=\"txt-stroke-pop\" role=\"dialog\" aria-label=\"Stroke 설정\" hidden=\"\">", "<div class=\"ui-stroke-pop\" id=\"txt-stroke-pop\" role=\"dialog\" aria-label=\"Stroke settings\" hidden=\"\">", "S-a"],
    ["<span class=\"ui-stroke-pop-title\">Stroke 설정", "<span class=\"ui-stroke-pop-title\">Stroke settings", "S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-stroke-pop-close\" aria-label=\"닫기\">", "<button type=\"button\" class=\"prop-chain-btn ui-stroke-pop-close\" aria-label=\"Close\">", "S-a"],
    ["<span class=\"prop-label\">스타일", "<span class=\"prop-label\">Style", "S-a"],
    ["<select class=\"prop-select\" id=\"txt-stroke-style\" data-part=\"select\" data-field=\"stroke-style\" aria-label=\"스타일\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<select class=\"prop-select\" id=\"txt-stroke-style\" data-part=\"select\" data-field=\"stroke-style\" aria-label=\"Style\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["— 실선", "Solid", "S-a"],
    ["<span class=\"prop-label\">점선 길이", "<span class=\"prop-label\" title=\"Dash length\">Dash", "S-a"],
    ["<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"점선 길이\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"Dash length\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<span class=\"prop-label\">간격", "<span class=\"prop-label\">Gap", "S-a"],
    ["<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"간격\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"Gap\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["점선 끝", "Dash cap", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn active\" data-value=\"none\" aria-label=\"없음\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn active\" data-value=\"none\" aria-label=\"None\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn\" data-value=\"square\" aria-label=\"네모\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn\" data-value=\"square\" aria-label=\"Square\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"둥글게\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\" stroke-linecap=\"round\">", "</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"Round\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\" stroke-linecap=\"round\">", "S-a"],
    ["꼭짓점", "Join", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn active\" data-value=\"miter\" aria-label=\"뾰족\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn active\" data-value=\"miter\" aria-label=\"Miter\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn\" data-value=\"bevel\" aria-label=\"깎음\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn\" data-value=\"bevel\" aria-label=\"Bevel\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"둥글게\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V6a3 3 0 0 1 3-3h4\">", "</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"Round\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V6a3 3 0 0 1 3-3h4\">", "S-a"],
    ["<span class=\"prop-label\">Miter 각도", "<span class=\"prop-label\">Miter angle", "S-a"],
    ["<input type=\"number\" min=\"1\" max=\"180\" step=\"0.01\" value=\"28.96\" aria-label=\"Miter 각도\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"1\" max=\"180\" step=\"0.01\" value=\"28.96\" aria-label=\"Miter angle\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
  ] },
  '05': { why: "S-a af7e41b14·027ef682c·f61a88347·eb97443a0·db9123ef2(S1 Stroke 낱말 영어) · S-b cea896474(현빈 13540 ⑨ Stroke 처음 펼침) · S-c cea896474(현빈 13540 굵기 하한 0 = 끔)", texts: [
    ["<label class=\"prop-chain-btn prop-sec-add\" title=\"Stroke 추가\" style=\"display: none;\">", "<label class=\"prop-chain-btn prop-sec-add\" title=\"Add stroke\" style=\"display: none;\">", "S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"txt-stroke-section\" data-fold-title=\"Stroke\" aria-expanded=\"false\" aria-label=\"Stroke 펼치기\" title=\"Stroke 펼치기\">", "<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"txt-stroke-section\" data-fold-title=\"Stroke\" aria-expanded=\"true\" aria-label=\"Collapse stroke\" title=\"Collapse\">", "S-b·S-a"],
    ["<path d=\"M3 4.5 6 7.5l3-3\">", "<path d=\"M3 7.5 6 4.5l3 3\">", "S-b"],
    ["<div class=\"prop-sec-body\" id=\"txt-stroke-section-body\" hidden=\"\">", "<div class=\"prop-sec-body\" id=\"txt-stroke-section-body\">", "S-b"],
    ["<div class=\"ui-stroke ui-stroke2\" data-part=\"stroke\" id=\"txt-stroke-controls\" hidden=\"\">", "<div class=\"ui-stroke ui-stroke2\" data-part=\"stroke\" id=\"txt-stroke-controls\">", "S-b"],
    ["<span>위치", "<span>Position", "S-a"],
    ["<select class=\"prop-select\" id=\"txt-stroke-align\" data-part=\"select\" data-field=\"stroke-align\" aria-label=\"위치\">", "<select class=\"prop-select\" id=\"txt-stroke-align\" data-part=\"select\" data-field=\"stroke-align\" aria-label=\"Position\">", "S-a"],
    ["안쪽", "Inside", "S-a"],
    ["가운데", "Center", "S-a"],
    ["바깥", "Outside", "S-a"],
    ["<span>굵기", "<span>Weight", "S-a"],
    ["<span class=\"prop-xy-label\" title=\"굵기\">", "<span class=\"prop-xy-label\" title=\"Weight\">", "S-a"],
    ["<input type=\"number\" id=\"txt-stroke-w-number\" min=\"0.5\" max=\"20\" step=\"0.5\" value=\"2\" aria-label=\"굵기\">", "<input type=\"number\" id=\"txt-stroke-w-number\" min=\"0\" max=\"20\" step=\"0.5\" value=\"2\" aria-label=\"Weight\">", "S-c·S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-stroke-more\" id=\"txt-stroke-more\" aria-haspopup=\"dialog\" aria-expanded=\"false\" aria-label=\"Stroke 설정\">", "<button type=\"button\" class=\"prop-chain-btn ui-stroke-more\" id=\"txt-stroke-more\" aria-haspopup=\"dialog\" aria-expanded=\"false\" aria-label=\"Stroke settings\">", "S-a"],
    ["<div class=\"ui-stroke-pop\" id=\"txt-stroke-pop\" role=\"dialog\" aria-label=\"Stroke 설정\" hidden=\"\">", "<div class=\"ui-stroke-pop\" id=\"txt-stroke-pop\" role=\"dialog\" aria-label=\"Stroke settings\" hidden=\"\">", "S-a"],
    ["<span class=\"ui-stroke-pop-title\">Stroke 설정", "<span class=\"ui-stroke-pop-title\">Stroke settings", "S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-stroke-pop-close\" aria-label=\"닫기\">", "<button type=\"button\" class=\"prop-chain-btn ui-stroke-pop-close\" aria-label=\"Close\">", "S-a"],
    ["<span class=\"prop-label\">스타일", "<span class=\"prop-label\">Style", "S-a"],
    ["<select class=\"prop-select\" id=\"txt-stroke-style\" data-part=\"select\" data-field=\"stroke-style\" aria-label=\"스타일\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<select class=\"prop-select\" id=\"txt-stroke-style\" data-part=\"select\" data-field=\"stroke-style\" aria-label=\"Style\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["— 실선", "Solid", "S-a"],
    ["<span class=\"prop-label\">점선 길이", "<span class=\"prop-label\" title=\"Dash length\">Dash", "S-a"],
    ["<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"점선 길이\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"Dash length\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<span class=\"prop-label\">간격", "<span class=\"prop-label\">Gap", "S-a"],
    ["<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"간격\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"Gap\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["점선 끝", "Dash cap", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn active\" data-value=\"none\" aria-label=\"없음\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn active\" data-value=\"none\" aria-label=\"None\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn\" data-value=\"square\" aria-label=\"네모\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn\" data-value=\"square\" aria-label=\"Square\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"둥글게\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\" stroke-linecap=\"round\">", "</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"Round\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\" stroke-linecap=\"round\">", "S-a"],
    ["꼭짓점", "Join", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn active\" data-value=\"miter\" aria-label=\"뾰족\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn active\" data-value=\"miter\" aria-label=\"Miter\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn\" data-value=\"bevel\" aria-label=\"깎음\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn\" data-value=\"bevel\" aria-label=\"Bevel\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"둥글게\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V6a3 3 0 0 1 3-3h4\">", "</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"Round\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V6a3 3 0 0 1 3-3h4\">", "S-a"],
    ["<span class=\"prop-label\">Miter 각도", "<span class=\"prop-label\">Miter angle", "S-a"],
    ["<input type=\"number\" min=\"1\" max=\"180\" step=\"0.01\" value=\"28.96\" aria-label=\"Miter 각도\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"1\" max=\"180\" step=\"0.01\" value=\"28.96\" aria-label=\"Miter angle\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
  ] },
  '07': { why: "S-a af7e41b14·027ef682c·f61a88347·eb97443a0·db9123ef2(S1 Stroke 낱말 영어) · S-b cea896474(현빈 13540 ⑨ Stroke 처음 펼침) · S-c cea896474(현빈 13540 굵기 하한 0 = 끔)", texts: [
    ["<label class=\"prop-chain-btn prop-sec-add\" title=\"Stroke 추가\" style=\"display: none;\">", "<label class=\"prop-chain-btn prop-sec-add\" title=\"Add stroke\" style=\"display: none;\">", "S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"txt-stroke-section\" data-fold-title=\"Stroke\" aria-expanded=\"false\" aria-label=\"Stroke 펼치기\" title=\"Stroke 펼치기\">", "<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"txt-stroke-section\" data-fold-title=\"Stroke\" aria-expanded=\"true\" aria-label=\"Collapse stroke\" title=\"Collapse\">", "S-b·S-a"],
    ["<path d=\"M3 4.5 6 7.5l3-3\">", "<path d=\"M3 7.5 6 4.5l3 3\">", "S-b"],
    ["<div class=\"prop-sec-body\" id=\"txt-stroke-section-body\" hidden=\"\">", "<div class=\"prop-sec-body\" id=\"txt-stroke-section-body\">", "S-b"],
    ["<div class=\"ui-stroke ui-stroke2\" data-part=\"stroke\" id=\"txt-stroke-controls\" hidden=\"\">", "<div class=\"ui-stroke ui-stroke2\" data-part=\"stroke\" id=\"txt-stroke-controls\">", "S-b"],
    ["<span>위치", "<span>Position", "S-a"],
    ["<select class=\"prop-select\" id=\"txt-stroke-align\" data-part=\"select\" data-field=\"stroke-align\" aria-label=\"위치\">", "<select class=\"prop-select\" id=\"txt-stroke-align\" data-part=\"select\" data-field=\"stroke-align\" aria-label=\"Position\">", "S-a"],
    ["안쪽", "Inside", "S-a"],
    ["가운데", "Center", "S-a"],
    ["바깥", "Outside", "S-a"],
    ["<span>굵기", "<span>Weight", "S-a"],
    ["<span class=\"prop-xy-label\" title=\"굵기\">", "<span class=\"prop-xy-label\" title=\"Weight\">", "S-a"],
    ["<input type=\"number\" id=\"txt-stroke-w-number\" min=\"0.5\" max=\"20\" step=\"0.5\" value=\"2\" aria-label=\"굵기\">", "<input type=\"number\" id=\"txt-stroke-w-number\" min=\"0\" max=\"20\" step=\"0.5\" value=\"2\" aria-label=\"Weight\">", "S-c·S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-stroke-more\" id=\"txt-stroke-more\" aria-haspopup=\"dialog\" aria-expanded=\"false\" aria-label=\"Stroke 설정\">", "<button type=\"button\" class=\"prop-chain-btn ui-stroke-more\" id=\"txt-stroke-more\" aria-haspopup=\"dialog\" aria-expanded=\"false\" aria-label=\"Stroke settings\">", "S-a"],
    ["<div class=\"ui-stroke-pop\" id=\"txt-stroke-pop\" role=\"dialog\" aria-label=\"Stroke 설정\" hidden=\"\">", "<div class=\"ui-stroke-pop\" id=\"txt-stroke-pop\" role=\"dialog\" aria-label=\"Stroke settings\" hidden=\"\">", "S-a"],
    ["<span class=\"ui-stroke-pop-title\">Stroke 설정", "<span class=\"ui-stroke-pop-title\">Stroke settings", "S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-stroke-pop-close\" aria-label=\"닫기\">", "<button type=\"button\" class=\"prop-chain-btn ui-stroke-pop-close\" aria-label=\"Close\">", "S-a"],
    ["<span class=\"prop-label\">스타일", "<span class=\"prop-label\">Style", "S-a"],
    ["<select class=\"prop-select\" id=\"txt-stroke-style\" data-part=\"select\" data-field=\"stroke-style\" aria-label=\"스타일\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<select class=\"prop-select\" id=\"txt-stroke-style\" data-part=\"select\" data-field=\"stroke-style\" aria-label=\"Style\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["— 실선", "Solid", "S-a"],
    ["<span class=\"prop-label\">점선 길이", "<span class=\"prop-label\" title=\"Dash length\">Dash", "S-a"],
    ["<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"점선 길이\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"Dash length\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<span class=\"prop-label\">간격", "<span class=\"prop-label\">Gap", "S-a"],
    ["<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"간격\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"Gap\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["점선 끝", "Dash cap", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn active\" data-value=\"none\" aria-label=\"없음\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn active\" data-value=\"none\" aria-label=\"None\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn\" data-value=\"square\" aria-label=\"네모\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn\" data-value=\"square\" aria-label=\"Square\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"둥글게\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\" stroke-linecap=\"round\">", "</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"Round\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\" stroke-linecap=\"round\">", "S-a"],
    ["꼭짓점", "Join", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn active\" data-value=\"miter\" aria-label=\"뾰족\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn active\" data-value=\"miter\" aria-label=\"Miter\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn\" data-value=\"bevel\" aria-label=\"깎음\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn\" data-value=\"bevel\" aria-label=\"Bevel\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"둥글게\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V6a3 3 0 0 1 3-3h4\">", "</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"Round\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V6a3 3 0 0 1 3-3h4\">", "S-a"],
    ["<span class=\"prop-label\">Miter 각도", "<span class=\"prop-label\">Miter angle", "S-a"],
    ["<input type=\"number\" min=\"1\" max=\"180\" step=\"0.01\" value=\"28.96\" aria-label=\"Miter 각도\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"1\" max=\"180\" step=\"0.01\" value=\"28.96\" aria-label=\"Miter angle\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
  ] },
  '08': { why: "S-a af7e41b14·027ef682c·f61a88347·eb97443a0·db9123ef2(S1 Stroke 낱말 영어) · S-b cea896474(현빈 13540 ⑨ Stroke 처음 펼침) · S-c cea896474(현빈 13540 굵기 하한 0 = 끔)", texts: [
    ["<label class=\"prop-chain-btn prop-sec-add\" title=\"Stroke 추가\" style=\"display: none;\">", "<label class=\"prop-chain-btn prop-sec-add\" title=\"Add stroke\" style=\"display: none;\">", "S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"txt-stroke-section\" data-fold-title=\"Stroke\" aria-expanded=\"false\" aria-label=\"Stroke 펼치기\" title=\"Stroke 펼치기\">", "<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"txt-stroke-section\" data-fold-title=\"Stroke\" aria-expanded=\"true\" aria-label=\"Collapse stroke\" title=\"Collapse\">", "S-b·S-a"],
    ["<path d=\"M3 4.5 6 7.5l3-3\">", "<path d=\"M3 7.5 6 4.5l3 3\">", "S-b"],
    ["<div class=\"prop-sec-body\" id=\"txt-stroke-section-body\" hidden=\"\">", "<div class=\"prop-sec-body\" id=\"txt-stroke-section-body\">", "S-b"],
    ["<div class=\"ui-stroke ui-stroke2\" data-part=\"stroke\" id=\"txt-stroke-controls\" hidden=\"\">", "<div class=\"ui-stroke ui-stroke2\" data-part=\"stroke\" id=\"txt-stroke-controls\">", "S-b"],
    ["<span>위치", "<span>Position", "S-a"],
    ["<select class=\"prop-select\" id=\"txt-stroke-align\" data-part=\"select\" data-field=\"stroke-align\" aria-label=\"위치\">", "<select class=\"prop-select\" id=\"txt-stroke-align\" data-part=\"select\" data-field=\"stroke-align\" aria-label=\"Position\">", "S-a"],
    ["안쪽", "Inside", "S-a"],
    ["가운데", "Center", "S-a"],
    ["바깥", "Outside", "S-a"],
    ["<span>굵기", "<span>Weight", "S-a"],
    ["<span class=\"prop-xy-label\" title=\"굵기\">", "<span class=\"prop-xy-label\" title=\"Weight\">", "S-a"],
    ["<input type=\"number\" id=\"txt-stroke-w-number\" min=\"0.5\" max=\"20\" step=\"0.5\" value=\"2\" aria-label=\"굵기\">", "<input type=\"number\" id=\"txt-stroke-w-number\" min=\"0\" max=\"20\" step=\"0.5\" value=\"2\" aria-label=\"Weight\">", "S-c·S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-stroke-more\" id=\"txt-stroke-more\" aria-haspopup=\"dialog\" aria-expanded=\"false\" aria-label=\"Stroke 설정\">", "<button type=\"button\" class=\"prop-chain-btn ui-stroke-more\" id=\"txt-stroke-more\" aria-haspopup=\"dialog\" aria-expanded=\"false\" aria-label=\"Stroke settings\">", "S-a"],
    ["<div class=\"ui-stroke-pop\" id=\"txt-stroke-pop\" role=\"dialog\" aria-label=\"Stroke 설정\" hidden=\"\">", "<div class=\"ui-stroke-pop\" id=\"txt-stroke-pop\" role=\"dialog\" aria-label=\"Stroke settings\" hidden=\"\">", "S-a"],
    ["<span class=\"ui-stroke-pop-title\">Stroke 설정", "<span class=\"ui-stroke-pop-title\">Stroke settings", "S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-stroke-pop-close\" aria-label=\"닫기\">", "<button type=\"button\" class=\"prop-chain-btn ui-stroke-pop-close\" aria-label=\"Close\">", "S-a"],
    ["<span class=\"prop-label\">스타일", "<span class=\"prop-label\">Style", "S-a"],
    ["<select class=\"prop-select\" id=\"txt-stroke-style\" data-part=\"select\" data-field=\"stroke-style\" aria-label=\"스타일\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<select class=\"prop-select\" id=\"txt-stroke-style\" data-part=\"select\" data-field=\"stroke-style\" aria-label=\"Style\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["— 실선", "Solid", "S-a"],
    ["<span class=\"prop-label\">점선 길이", "<span class=\"prop-label\" title=\"Dash length\">Dash", "S-a"],
    ["<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"점선 길이\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"Dash length\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<span class=\"prop-label\">간격", "<span class=\"prop-label\">Gap", "S-a"],
    ["<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"간격\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"Gap\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["점선 끝", "Dash cap", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn active\" data-value=\"none\" aria-label=\"없음\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn active\" data-value=\"none\" aria-label=\"None\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn\" data-value=\"square\" aria-label=\"네모\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn\" data-value=\"square\" aria-label=\"Square\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"둥글게\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\" stroke-linecap=\"round\">", "</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"Round\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\" stroke-linecap=\"round\">", "S-a"],
    ["꼭짓점", "Join", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn active\" data-value=\"miter\" aria-label=\"뾰족\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn active\" data-value=\"miter\" aria-label=\"Miter\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn\" data-value=\"bevel\" aria-label=\"깎음\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn\" data-value=\"bevel\" aria-label=\"Bevel\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"둥글게\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V6a3 3 0 0 1 3-3h4\">", "</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"Round\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V6a3 3 0 0 1 3-3h4\">", "S-a"],
    ["<span class=\"prop-label\">Miter 각도", "<span class=\"prop-label\">Miter angle", "S-a"],
    ["<input type=\"number\" min=\"1\" max=\"180\" step=\"0.01\" value=\"28.96\" aria-label=\"Miter 각도\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"1\" max=\"180\" step=\"0.01\" value=\"28.96\" aria-label=\"Miter angle\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
  ] },
  '09': { why: "S-e 481bb8423·663fc5e95(현빈 13540 · 09 태그 묶음 Stroke)", added: ["psec-stroke", "psec-stroke-head", "lg-stroke-on", "psec-stroke-body", "lg-stroke-color-color", "lg-stroke-color-hex", "lg-stroke-color-alpha", "lg-stroke-align", "lg-stroke-width"],
    snap: "<div class=\"prop-section\" data-sec=\"stroke\" data-sec-state=\"stroke\" id=\"psec-stroke\"> <div class=\"prop-section-title-row prop-sec-head\"> <div class=\"prop-section-title\" id=\"psec-stroke-head\" role=\"heading\" aria-level=\"3\"><span class=\"prop-sec-title-text\">Stroke</span></div> <label class=\"prop-chain-btn prop-sec-add\" title=\"Add stroke\" style=\"display: none;\"> <input type=\"checkbox\" id=\"lg-stroke-on\" aria-label=\"Stroke\"> <svg class=\"prop-sec-add-plus\" width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\"><path d=\"M6 2v8M2 6h8\"></path></svg> <svg class=\"prop-sec-add-minus\" width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\"><path d=\"M2 6h8\"></path></svg> </label><button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"psec-stroke\" data-fold-title=\"Stroke\" aria-expanded=\"true\" aria-label=\"Collapse stroke\" title=\"Collapse\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\"><path d=\"M3 7.5 6 4.5l3 3\"></path></svg></button> </div> <div class=\"prop-sec-body\" id=\"psec-stroke-body\"> <div class=\"ui-stroke ui-stroke2\" data-part=\"stroke\"> <div class=\"ui-stroke-std\"> <div class=\"prop-color-row ui-s2-layer\"> <div class=\"prop-color-field\" data-part=\"color\" data-field=\"stroke-color\"> <div class=\"prop-color-swatch\" style=\"background:#333333\"> <input type=\"color\" id=\"lg-stroke-color-color\" value=\"#333333\" data-cp-alpha=\"100\" data-cp-modes=\"solid\"> </div> <input type=\"text\" class=\"prop-color-hex\" id=\"lg-stroke-color-hex\" value=\"333333\" maxlength=\"7\" aria-label=\"Color\"> <label class=\"prop-color-alpha\" title=\"Opacity\"> <input type=\"text\" class=\"prop-color-alpha-input\" id=\"lg-stroke-color-alpha\" value=\"100\" aria-label=\"Opacity\"> <span class=\"prop-color-alpha-suffix\">%</span> </label> </div> </div> <div class=\"ui-s2-main prop-row\"> <div class=\"ui-s2-cell\"><span>Position</span><select class=\"prop-select\" id=\"lg-stroke-align\" data-part=\"select\" data-field=\"stroke-align\" aria-label=\"Position\" aria-disabled=\"true\" tabindex=\"0\" title=\"태그 테두리는 안쪽에만 그려져요(CSS border) — 위치는 못 바꿔요\"><option value=\"inside\" selected=\"\">Inside</option><option value=\"center\">Center</option><option value=\"outside\">Outside</option></select></div> <div class=\"ui-s2-cell\"><span>Weight</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"stroke-width\"><span class=\"prop-xy-label\" title=\"Weight\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.1\"><rect x=\"1.5\" y=\"2\" width=\"9\" height=\"2.2\" rx=\".6\"></rect><rect x=\"1.5\" y=\"7.8\" width=\"9\" height=\"2.2\" rx=\".6\"></rect><path d=\"M1.5 6h9\"></path></svg></span><input type=\"number\" id=\"lg-stroke-width\" min=\"0\" max=\"20\" step=\"1\" value=\"0\" aria-label=\"Weight\"></div></div> </div> </div> </div> </div> </div>" },
  '10': { why: "S-e c35b481dd(S0-B 281 · 10 아이콘글 Stroke)", added: ["txt-stroke-section", "txt-stroke-section-head", "txt-stroke-on", "txt-stroke-section-body", "txt-stroke-controls", "txt-stroke-color-color", "txt-stroke-color-hex", "txt-stroke-color-alpha", "txt-stroke-align", "txt-stroke-w-number", "txt-stroke-more", "txt-stroke-pop", "txt-stroke-style"],
    snap: "<div class=\"prop-section\" data-sec=\"stroke\" data-sec-state=\"stroke\" id=\"txt-stroke-section\"> <div class=\"prop-section-title-row prop-sec-head\"> <div class=\"prop-section-title\" id=\"txt-stroke-section-head\" role=\"heading\" aria-level=\"3\"><span class=\"prop-sec-title-text\">Stroke</span></div> <label class=\"prop-chain-btn prop-sec-add\" title=\"Add stroke\" style=\"display: none;\"> <input type=\"checkbox\" id=\"txt-stroke-on\" aria-label=\"Stroke\"> <svg class=\"prop-sec-add-plus\" width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\"><path d=\"M6 2v8M2 6h8\"></path></svg> <svg class=\"prop-sec-add-minus\" width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\"><path d=\"M2 6h8\"></path></svg> </label><button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"txt-stroke-section\" data-fold-title=\"Stroke\" aria-expanded=\"true\" aria-label=\"Collapse stroke\" title=\"Collapse\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\"><path d=\"M3 7.5 6 4.5l3 3\"></path></svg></button> </div> <div class=\"prop-sec-body\" id=\"txt-stroke-section-body\"> <div class=\"ui-stroke ui-stroke2\" data-part=\"stroke\" id=\"txt-stroke-controls\"> <div class=\"ui-stroke-std\"> <div class=\"prop-color-row ui-s2-layer\"> <div class=\"prop-color-field\" data-part=\"color\" data-field=\"stroke-color\"> <div class=\"prop-color-swatch\" style=\"background:#000000\"> <input type=\"color\" id=\"txt-stroke-color-color\" value=\"#000000\" data-cp-alpha=\"100\" data-cp-modes=\"solid\"> </div> <input type=\"text\" class=\"prop-color-hex\" id=\"txt-stroke-color-hex\" value=\"000000\" maxlength=\"7\" aria-label=\"Color\"> <label class=\"prop-color-alpha\" title=\"Opacity\"> <input type=\"text\" class=\"prop-color-alpha-input\" id=\"txt-stroke-color-alpha\" value=\"100\" aria-label=\"Opacity\"> <span class=\"prop-color-alpha-suffix\">%</span> </label> </div> </div> <div class=\"ui-s2-main prop-row\"> <div class=\"ui-s2-cell\"><span>Position</span><select class=\"prop-select\" id=\"txt-stroke-align\" data-part=\"select\" data-field=\"stroke-align\" aria-label=\"Position\"><option value=\"inside\">Inside</option><option value=\"center\">Center</option><option value=\"outside\" selected=\"\">Outside</option></select></div> <div class=\"ui-s2-cell\"><span>Weight</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"stroke-width\"><span class=\"prop-xy-label\" title=\"Weight\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.1\"><rect x=\"1.5\" y=\"2\" width=\"9\" height=\"2.2\" rx=\".6\"></rect><rect x=\"1.5\" y=\"7.8\" width=\"9\" height=\"2.2\" rx=\".6\"></rect><path d=\"M1.5 6h9\"></path></svg></span><input type=\"number\" id=\"txt-stroke-w-number\" min=\"0\" max=\"20\" step=\"0.5\" value=\"2\" aria-label=\"Weight\"></div></div><button type=\"button\" class=\"prop-chain-btn ui-stroke-more\" id=\"txt-stroke-more\" aria-haspopup=\"dialog\" aria-expanded=\"false\" aria-label=\"Stroke settings\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\"><path d=\"M3 1.5v9M9 1.5v9\"></path><circle cx=\"3\" cy=\"4\" r=\"1.3\" fill=\"currentColor\"></circle><circle cx=\"9\" cy=\"8\" r=\"1.3\" fill=\"currentColor\"></circle></svg></button> <div class=\"ui-stroke-pop\" id=\"txt-stroke-pop\" role=\"dialog\" aria-label=\"Stroke settings\" hidden=\"\"> <div class=\"ui-stroke-pop-head\"><span class=\"ui-stroke-pop-title\">Stroke settings</span><button type=\"button\" class=\"prop-chain-btn ui-stroke-pop-close\" aria-label=\"Close\">×</button></div> <div class=\"prop-row ui-stroke-pop-row\"><span class=\"prop-label\">Style</span><select class=\"prop-select\" id=\"txt-stroke-style\" data-part=\"select\" data-field=\"stroke-style\" aria-label=\"Style\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><option value=\"solid\" selected=\"\">Solid</option></select></div> <div class=\"prop-row ui-stroke-pop-row\" data-when=\"dashed\" hidden=\"\"><span class=\"prop-label\" title=\"Dash length\">Dash</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"stroke-dash\"><input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"Dash length\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"></div></div><div class=\"prop-row ui-stroke-pop-row\" data-when=\"dashed\" hidden=\"\"><span class=\"prop-label\">Gap</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"stroke-gap\"><input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"Gap\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"></div></div> <div class=\"prop-row ui-stroke-pop-row\" data-when=\"dashed\" hidden=\"\"><span class=\"prop-label\">Dash cap</span><div class=\"prop-type-group ui-stroke-pop-btns\" data-field=\"stroke-cap\" role=\"group\"><button type=\"button\" class=\"prop-type-btn active\" data-value=\"none\" aria-label=\"None\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\"></path></svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"square\" aria-label=\"Square\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\" stroke-linecap=\"square\"></path></svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"Round\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\" stroke-linecap=\"round\"></path></svg></button></div></div> <div class=\"prop-row ui-stroke-pop-row\"><span class=\"prop-label\">Join</span><div class=\"prop-type-group ui-stroke-pop-btns\" data-field=\"stroke-join\" role=\"group\"><button type=\"button\" class=\"prop-type-btn active\" data-value=\"miter\" aria-label=\"Miter\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V3h7\" stroke-linejoin=\"miter\"></path></svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"bevel\" aria-label=\"Bevel\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V5l2-2h5\"></path></svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"Round\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V6a3 3 0 0 1 3-3h4\"></path></svg></button></div></div> <div class=\"prop-row ui-stroke-pop-row\"><span class=\"prop-label\">Miter angle</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"stroke-miter\"><input type=\"number\" min=\"1\" max=\"180\" step=\"0.01\" value=\"28.96\" aria-label=\"Miter angle\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><span class=\"ui-stroke-pop-unit\">°</span></div></div> </div> </div> </div> </div> </div> </div>" },
  '11': { why: "S-e c35b481dd(S0-B 281 · 11 말풍선 Stroke)", added: ["txt-stroke-section", "txt-stroke-section-head", "txt-stroke-on", "txt-stroke-section-body", "txt-stroke-controls", "txt-stroke-color-color", "txt-stroke-color-hex", "txt-stroke-color-alpha", "txt-stroke-align", "txt-stroke-w-number", "txt-stroke-more", "txt-stroke-pop", "txt-stroke-style"],
    snap: "<div class=\"prop-section\" data-sec=\"stroke\" data-sec-state=\"stroke\" id=\"txt-stroke-section\"> <div class=\"prop-section-title-row prop-sec-head\"> <div class=\"prop-section-title\" id=\"txt-stroke-section-head\" role=\"heading\" aria-level=\"3\"><span class=\"prop-sec-title-text\">Stroke</span></div> <label class=\"prop-chain-btn prop-sec-add\" title=\"Add stroke\" style=\"display: none;\"> <input type=\"checkbox\" id=\"txt-stroke-on\" aria-label=\"Stroke\"> <svg class=\"prop-sec-add-plus\" width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\"><path d=\"M6 2v8M2 6h8\"></path></svg> <svg class=\"prop-sec-add-minus\" width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\"><path d=\"M2 6h8\"></path></svg> </label><button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"txt-stroke-section\" data-fold-title=\"Stroke\" aria-expanded=\"true\" aria-label=\"Collapse stroke\" title=\"Collapse\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\"><path d=\"M3 7.5 6 4.5l3 3\"></path></svg></button> </div> <div class=\"prop-sec-body\" id=\"txt-stroke-section-body\"> <div class=\"ui-stroke ui-stroke2\" data-part=\"stroke\" id=\"txt-stroke-controls\"> <div class=\"ui-stroke-std\"> <div class=\"prop-color-row ui-s2-layer\"> <div class=\"prop-color-field\" data-part=\"color\" data-field=\"stroke-color\"> <div class=\"prop-color-swatch\" style=\"background:#000000\"> <input type=\"color\" id=\"txt-stroke-color-color\" value=\"#000000\" data-cp-alpha=\"100\" data-cp-modes=\"solid\"> </div> <input type=\"text\" class=\"prop-color-hex\" id=\"txt-stroke-color-hex\" value=\"000000\" maxlength=\"7\" aria-label=\"Color\"> <label class=\"prop-color-alpha\" title=\"Opacity\"> <input type=\"text\" class=\"prop-color-alpha-input\" id=\"txt-stroke-color-alpha\" value=\"100\" aria-label=\"Opacity\"> <span class=\"prop-color-alpha-suffix\">%</span> </label> </div> </div> <div class=\"ui-s2-main prop-row\"> <div class=\"ui-s2-cell\"><span>Position</span><select class=\"prop-select\" id=\"txt-stroke-align\" data-part=\"select\" data-field=\"stroke-align\" aria-label=\"Position\" title=\"말풍선은 안쪽 외곽선을 못 그려요 — 가운데·바깥만\"><option value=\"inside\" disabled=\"\" aria-disabled=\"true\" title=\"말풍선은 안쪽 외곽선을 못 그려요 — 가운데·바깥만\">Inside — 말풍선은 못 써요</option><option value=\"center\">Center</option><option value=\"outside\" selected=\"\">Outside</option></select></div> <div class=\"ui-s2-cell\"><span>Weight</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"stroke-width\"><span class=\"prop-xy-label\" title=\"Weight\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.1\"><rect x=\"1.5\" y=\"2\" width=\"9\" height=\"2.2\" rx=\".6\"></rect><rect x=\"1.5\" y=\"7.8\" width=\"9\" height=\"2.2\" rx=\".6\"></rect><path d=\"M1.5 6h9\"></path></svg></span><input type=\"number\" id=\"txt-stroke-w-number\" min=\"0\" max=\"20\" step=\"0.5\" value=\"2\" aria-label=\"Weight\"></div></div><button type=\"button\" class=\"prop-chain-btn ui-stroke-more\" id=\"txt-stroke-more\" aria-haspopup=\"dialog\" aria-expanded=\"false\" aria-label=\"Stroke settings\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\"><path d=\"M3 1.5v9M9 1.5v9\"></path><circle cx=\"3\" cy=\"4\" r=\"1.3\" fill=\"currentColor\"></circle><circle cx=\"9\" cy=\"8\" r=\"1.3\" fill=\"currentColor\"></circle></svg></button> <div class=\"ui-stroke-pop\" id=\"txt-stroke-pop\" role=\"dialog\" aria-label=\"Stroke settings\" hidden=\"\"> <div class=\"ui-stroke-pop-head\"><span class=\"ui-stroke-pop-title\">Stroke settings</span><button type=\"button\" class=\"prop-chain-btn ui-stroke-pop-close\" aria-label=\"Close\">×</button></div> <div class=\"prop-row ui-stroke-pop-row\"><span class=\"prop-label\">Style</span><select class=\"prop-select\" id=\"txt-stroke-style\" data-part=\"select\" data-field=\"stroke-style\" aria-label=\"Style\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><option value=\"solid\" selected=\"\">Solid</option></select></div> <div class=\"prop-row ui-stroke-pop-row\" data-when=\"dashed\" hidden=\"\"><span class=\"prop-label\" title=\"Dash length\">Dash</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"stroke-dash\"><input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"Dash length\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"></div></div><div class=\"prop-row ui-stroke-pop-row\" data-when=\"dashed\" hidden=\"\"><span class=\"prop-label\">Gap</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"stroke-gap\"><input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"Gap\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"></div></div> <div class=\"prop-row ui-stroke-pop-row\" data-when=\"dashed\" hidden=\"\"><span class=\"prop-label\">Dash cap</span><div class=\"prop-type-group ui-stroke-pop-btns\" data-field=\"stroke-cap\" role=\"group\"><button type=\"button\" class=\"prop-type-btn active\" data-value=\"none\" aria-label=\"None\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\"></path></svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"square\" aria-label=\"Square\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\" stroke-linecap=\"square\"></path></svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"Round\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\" stroke-linecap=\"round\"></path></svg></button></div></div> <div class=\"prop-row ui-stroke-pop-row\"><span class=\"prop-label\">Join</span><div class=\"prop-type-group ui-stroke-pop-btns\" data-field=\"stroke-join\" role=\"group\"><button type=\"button\" class=\"prop-type-btn active\" data-value=\"miter\" aria-label=\"Miter\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V3h7\" stroke-linejoin=\"miter\"></path></svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"bevel\" aria-label=\"Bevel\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V5l2-2h5\"></path></svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"Round\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V6a3 3 0 0 1 3-3h4\"></path></svg></button></div></div> <div class=\"prop-row ui-stroke-pop-row\"><span class=\"prop-label\">Miter angle</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"stroke-miter\"><input type=\"number\" min=\"1\" max=\"180\" step=\"0.01\" value=\"28.96\" aria-label=\"Miter angle\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><span class=\"ui-stroke-pop-unit\">°</span></div></div> </div> </div> </div> </div> </div> </div>" },
  '12': { why: "S-a af7e41b14·027ef682c·f61a88347·eb97443a0·db9123ef2(S1 Stroke 낱말 영어) · S-b cea896474(현빈 13540 ⑨ Stroke 처음 펼침) · S-c cea896474(현빈 13540 굵기 하한 0 = 끔)", texts: [
    ["<label class=\"prop-chain-btn prop-sec-add\" title=\"Stroke 추가\" style=\"display: none;\">", "<label class=\"prop-chain-btn prop-sec-add\" title=\"Add stroke\" style=\"display: none;\">", "S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"qt-stroke-section\" data-fold-title=\"Stroke\" aria-expanded=\"false\" aria-label=\"Stroke 펼치기\" title=\"Stroke 펼치기\">", "<button type=\"button\" class=\"prop-chain-btn ui-fold\" data-part=\"end-slot\" data-fold-for=\"qt-stroke-section\" data-fold-title=\"Stroke\" aria-expanded=\"true\" aria-label=\"Collapse stroke\" title=\"Collapse\">", "S-b·S-a"],
    ["<path d=\"M3 4.5 6 7.5l3-3\">", "<path d=\"M3 7.5 6 4.5l3 3\">", "S-b"],
    ["<div class=\"prop-sec-body\" id=\"qt-stroke-section-body\" hidden=\"\">", "<div class=\"prop-sec-body\" id=\"qt-stroke-section-body\">", "S-b"],
    ["<div class=\"ui-stroke ui-stroke2\" data-part=\"stroke\" id=\"qt-stroke-controls\" hidden=\"\">", "<div class=\"ui-stroke ui-stroke2\" data-part=\"stroke\" id=\"qt-stroke-controls\">", "S-b"],
    ["<span>위치", "<span>Position", "S-a"],
    ["<select class=\"prop-select\" id=\"qt-stroke-align\" data-part=\"select\" data-field=\"stroke-align\" aria-label=\"위치\">", "<select class=\"prop-select\" id=\"qt-stroke-align\" data-part=\"select\" data-field=\"stroke-align\" aria-label=\"Position\">", "S-a"],
    ["안쪽", "Inside", "S-a"],
    ["가운데", "Center", "S-a"],
    ["바깥", "Outside", "S-a"],
    ["<span>굵기", "<span>Weight", "S-a"],
    ["<span class=\"prop-xy-label\" title=\"굵기\">", "<span class=\"prop-xy-label\" title=\"Weight\">", "S-a"],
    ["<input type=\"number\" id=\"qt-stroke-w-number\" min=\"0.5\" max=\"20\" step=\"0.5\" value=\"2\" aria-label=\"굵기\">", "<input type=\"number\" id=\"qt-stroke-w-number\" min=\"0\" max=\"20\" step=\"0.5\" value=\"2\" aria-label=\"Weight\">", "S-c·S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-stroke-more\" id=\"qt-stroke-more\" aria-haspopup=\"dialog\" aria-expanded=\"false\" aria-label=\"Stroke 설정\">", "<button type=\"button\" class=\"prop-chain-btn ui-stroke-more\" id=\"qt-stroke-more\" aria-haspopup=\"dialog\" aria-expanded=\"false\" aria-label=\"Stroke settings\">", "S-a"],
    ["<div class=\"ui-stroke-pop\" id=\"qt-stroke-pop\" role=\"dialog\" aria-label=\"Stroke 설정\" hidden=\"\">", "<div class=\"ui-stroke-pop\" id=\"qt-stroke-pop\" role=\"dialog\" aria-label=\"Stroke settings\" hidden=\"\">", "S-a"],
    ["<span class=\"ui-stroke-pop-title\">Stroke 설정", "<span class=\"ui-stroke-pop-title\">Stroke settings", "S-a"],
    ["<button type=\"button\" class=\"prop-chain-btn ui-stroke-pop-close\" aria-label=\"닫기\">", "<button type=\"button\" class=\"prop-chain-btn ui-stroke-pop-close\" aria-label=\"Close\">", "S-a"],
    ["<span class=\"prop-label\">스타일", "<span class=\"prop-label\">Style", "S-a"],
    ["<select class=\"prop-select\" id=\"qt-stroke-style\" data-part=\"select\" data-field=\"stroke-style\" aria-label=\"스타일\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<select class=\"prop-select\" id=\"qt-stroke-style\" data-part=\"select\" data-field=\"stroke-style\" aria-label=\"Style\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["— 실선", "Solid", "S-a"],
    ["<span class=\"prop-label\">점선 길이", "<span class=\"prop-label\" title=\"Dash length\">Dash", "S-a"],
    ["<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"점선 길이\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"Dash length\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<span class=\"prop-label\">간격", "<span class=\"prop-label\">Gap", "S-a"],
    ["<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"간격\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"0\" max=\"999\" step=\"1\" value=\"2\" aria-label=\"Gap\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["점선 끝", "Dash cap", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn active\" data-value=\"none\" aria-label=\"없음\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn active\" data-value=\"none\" aria-label=\"None\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn\" data-value=\"square\" aria-label=\"네모\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn\" data-value=\"square\" aria-label=\"Square\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"둥글게\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\" stroke-linecap=\"round\">", "</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"Round\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M2 6h3M7 6h3\" stroke-linecap=\"round\">", "S-a"],
    ["꼭짓점", "Join", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn active\" data-value=\"miter\" aria-label=\"뾰족\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn active\" data-value=\"miter\" aria-label=\"Miter\" aria-pressed=\"true\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["<button type=\"button\" class=\"prop-type-btn\" data-value=\"bevel\" aria-label=\"깎음\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<button type=\"button\" class=\"prop-type-btn\" data-value=\"bevel\" aria-label=\"Bevel\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
    ["</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"둥글게\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V6a3 3 0 0 1 3-3h4\">", "</svg></button><button type=\"button\" class=\"prop-type-btn\" data-value=\"round\" aria-label=\"Round\" aria-pressed=\"false\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M3 10V6a3 3 0 0 1 3-3h4\">", "S-a"],
    ["<span class=\"prop-label\">Miter 각도", "<span class=\"prop-label\">Miter angle", "S-a"],
    ["<input type=\"number\" min=\"1\" max=\"180\" step=\"0.01\" value=\"28.96\" aria-label=\"Miter 각도\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "<input type=\"number\" min=\"1\" max=\"180\" step=\"0.01\" value=\"28.96\" aria-label=\"Miter angle\" aria-disabled=\"true\" tabindex=\"0\" title=\"곧 지원\">", "S-a"],
  ] },
  '13': { why: "S-e d141b92f8(현빈 13540 · 13 라이너 Stroke)", added: ["lnr-stroke-section", "lnr-stroke-section-head", "lnr-stroke-section-body", "lnr-outline-color", "lnr-outline-hex", "lnr-outline-width-scrub", "lnr-outline-width"],
    snap: "<div class=\"prop-section\" data-sec=\"stroke\" data-sec-state=\"stroke\" id=\"lnr-stroke-section\"> <div class=\"prop-section-title-row prop-sec-head\"> <div class=\"prop-section-title\" id=\"lnr-stroke-section-head\" role=\"heading\" aria-level=\"3\"><span class=\"prop-sec-title-text\">Stroke</span></div> </div> <div class=\"prop-sec-body\" id=\"lnr-stroke-section-body\"> <div class=\"ui-stroke ui-stroke2\" data-part=\"stroke\"> <div class=\"ui-stroke-std\"> <div class=\"prop-color-row ui-s2-layer\"> <div class=\"prop-color-field\" data-part=\"color\" data-field=\"stroke-color\"> <div class=\"prop-color-swatch\" style=\"background:#000000\"> <input type=\"color\" id=\"lnr-outline-color\" value=\"#000000\"> </div> <input type=\"text\" class=\"prop-color-hex\" id=\"lnr-outline-hex\" value=\"000000\" maxlength=\"7\" aria-label=\"Outline color\"> </div> </div> <div class=\"ui-s2-main prop-row\"> <div class=\"ui-s2-cell\"><span>Weight</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"stroke-width\"><span class=\"prop-xy-label\" title=\"Weight\" id=\"lnr-outline-width-scrub\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.1\"><rect x=\"1.5\" y=\"2\" width=\"9\" height=\"2.2\" rx=\".6\"></rect><rect x=\"1.5\" y=\"7.8\" width=\"9\" height=\"2.2\" rx=\".6\"></rect><path d=\"M1.5 6h9\"></path></svg></span><input type=\"number\" id=\"lnr-outline-width\" min=\"0\" max=\"20\" step=\"0.5\" value=\"0\" aria-label=\"Weight\"></div></div> </div> </div> </div> </div> </div>" },
 },
};
const ocnt = (h, f) => { let c = 0, i = -1; while ((i = h.indexOf(f, i + 1)) !== -1) c++; return c; };   // 겹침까지 셈(split 은 안 겹친 것만)
/** 절 하나 판정(typography·stroke) → 문제 글 목록([] = 허용 안에서만 바뀜) */
function judgeSec(sec, n, b, r, A = SEC_ALLOW) {
  b = b || ''; r = r || '';
  if (b === r) return [];
  const e = (A[sec] || {})[n]; if (!e) return [`${n}: ${sec} 바이트가 바뀌었는데 허용 목록에 없음`];
  const P = [];
  if (e.added) {
    if (b !== '') P.push(`${n}: 바탕에 ${sec} 절이 있는데 «새 절» 허용`);
    if (!eq(ids(r), e.added)) P.push(`${n}: 새 ${sec} 절 칸 id ${JSON.stringify(ids(r))} ≠ 허용 ${JSON.stringify(e.added)}`);
    if (norm(r) !== e.snap) P.push(`${n}: 새 ${sec} 절 바이트(표지·공백 뺀) ≠ 박은 스냅샷(대성 덧 261216 · id 같고 라벨·값만 바뀌어도 빨)`);
    return P;
  }
  const ord = (h) => (h.match(/data-order="([^"]*)"/) || [])[1] ?? null;
  const want = 'dataOrder' in e ? e.dataOrder : ord(b);
  if (ord(r) !== want) P.push(`${n}: ${sec} 절 머리 data-order ${JSON.stringify(ord(r))} ≠ 허용 ${JSON.stringify(want)}`);
  let h = norm(b);
  for (const [from, to] of e.texts || []) {
    const c = ocnt(h, from);
    if (c !== 1) { P.push(`${n}: ${sec} 허용 글 갈음 자리 ${c}곳 «${from.slice(0, 80)}»`); continue; }
    h = h.replace(from, () => to);
  }
  if (h !== norm(r)) P.push(`${n}: ${sec} 표지·공백 뺀 바이트가 바탕+허용 갈음과 다름`);
  return P;
}
/* ★줄마다 조각(지디 261217 · f5 · 머지 겹침 0 — 옛 «끝에 LOST_ALLOW[n] = [...] 한 줄 대입»을 줄마다 같은 자리에 덧대 merge 가 늘 부딪쳤다)
   새 줄 = tests/dom/_c7-allow.d/<차례 두 자리>-<번호>-<블럭>.js 파일 하나(차례 = 들어온 순 · 같은 블럭 목록 안 차례를 지킴): module.exports = { lost: { '<블럭>': [[옛 id, 까닭], …] } } · 파일 이름 순으로 그 블럭 목록 «뒤에» 덧 · 이 파일 손 0 */
const _fsA = require('fs'), _pathA = require('path'), _DA = _pathA.join(__dirname, '_c7-allow.d'); const ON_ROWS = [];
for (const f of (_fsA.existsSync(_DA) ? _fsA.readdirSync(_DA).filter((x) => x.endsWith('.js')).sort() : [])) {
  const { lost = {}, on = {} } = require(_pathA.join(_DA, f));
  for (const [n, rows] of Object.entries(lost)) LOST_ALLOW[n] = [...(LOST_ALLOW[n] || []), ...rows];
  for (const [n, o] of Object.entries(on)) ON_ROWS.push([n, o]);
}
/* ★머리 빨 ⑤(탑 261231 · 지디 조건 «줄마다 의도된 동작 근거») — 조각 on: { '<블럭>': { added: [[칸 id, 근거]…], labelsRemoved: [[라벨, 근거]…], std: [표준 문서 id, 근거] } } = dstd 깃발 켬 L6 에서만 그 블럭 ALLOW 에 덧(끔 = ALLOW 그대로) · 근거 빈 줄 = 안 넣음 · 판정은 그대로 «꼭 그 집합» */
/* ★겹친 줄 합침(지디 270101 c7 판 · imac-탑-b-빨): 두 쪽 조각이 같은 블럭·같은 열쇠·같은 값 = 줄 하나 · 근거 글 = 두 쪽 다 « ＋ » 로 이어 붙임(지움 0) · 값이 다른 홑 열쇠(slot·idOrder·rest·std) = 읽을 때 throw(조용히 고름 0) */
const _ON_LIST = ['added', 'labelsRemoved', 'removed', 'removedOut', 'addedOut', 'addedDrop', 'labelsAddedOut', 'labelsAddedDrop'];
const _ON_SAME = { addedDrop: 'addedOut', labelsAddedDrop: 'labelsAddedOut' };
function _onMerged() {
  const M = new Map(), why = (a, b) => [a, b].filter((w) => String(w || '').trim()).join(' ＋ ');
  for (const [n, o] of ON_ROWS) {
    const m = M.get(n) || {}; M.set(n, m);
    for (const [k0, v] of Object.entries(o)) {
      const k = _ON_SAME[k0] || k0;   // addedDrop = addedOut · labelsAddedDrop = labelsAddedOut(같은 일 · 열쇠 하나로)
      if (_ON_LIST.includes(k)) { const r = m[k] || (m[k] = []); for (const [x, w] of v || []) { const h = r.find((y) => y[0] === x); if (h) h[1] = why(h[1], w); else r.push([x, w]); } }
      else if (!m[k]) m[k] = [...v];
      else if (JSON.stringify(m[k][0]) !== JSON.stringify(v[0])) throw new Error(`_c7-allow.d on ${n}.${k}: 두 조각 값 다름 ${JSON.stringify(m[k][0])} ≠ ${JSON.stringify(v[0])}`);
      else m[k] = [m[k][0], why(m[k][1], v[1])];
    }
  }
  return [...M];
}
function _onAllow() {
  const A = JSON.parse(JSON.stringify(ALLOW));
  for (const [n, o] of _onMerged()) {
    const e = A[n]; if (!e) continue;
    const ok = (rows = []) => rows.filter(([x, why]) => x && String(why || '').trim()).map(([x]) => x);
    e.added = [...e.added, ...ok(o.added)];
    e.labelsRemoved = [...e.labelsRemoved, ...ok(o.labelsRemoved)].sort();
    if (o.std && o.std[0] && String(o.std[1] || '').trim()) e.std = o.std[0];   // 지디 (ㄴ) — 근거 있는 표준 문서 이름만
    /* ★c7 L6 29·32·37·55(탑 261231 · s0pos · f8 판) — 켬이 끔 허용에서 «빼는» 줄도 줄마다 근거: addedOut·labelsAddedOut = 끔 허용 목록에서 뺌(없는 이름 = 읽을 때 throw · 헛줄 0) · removed = 사라진 칸 덧 · slot = [켬 값(null = Layout 에 align6 없음), 근거] · 판정은 그대로 «꼭 그 집합» */
    /* ★승격 뒤 허용 표(지디 270101 · imac-탑-b-빨) 들임(four 사슬 끝 · 지디·f8 자 «엄한 쪽 꼴»): addedDrop·labelsAddedDrop = addedOut·labelsAddedOut 와 같은 out()(끔 목록에 없으면 throw) · removed·slot·idOrder 한 번씩 · rest = 'same' + e.std 만 */
    const out = (list, rows, k) => { const x = ok(rows); for (const i of x) if (!list.includes(i)) throw new Error(`_c7-allow.d on ${n}.${k}: «${i}» 는 끔 허용에 없음`); return list.filter((i) => !x.includes(i)); };
    e.added = out(e.added, o.addedOut, 'addedOut');
    e.added = out(e.added, o.addedDrop, 'addedDrop');
    e.labelsAdded = out(e.labelsAdded, o.labelsAddedOut, 'labelsAddedOut');
    e.labelsAdded = out(e.labelsAdded, o.labelsAddedDrop, 'labelsAddedDrop');
    e.removed = [...e.removed, ...ok(o.removed)];
    e.removed = out(e.removed, o.removedOut, 'removedOut');   // removedOut: [[칸 id, 근거]] = 켬 사라짐 허용에서 걷음(허용 줄임 = 더 엄함 · 없는 이름 throw · 지디 270101 31 cvb-align-group)
    if (o.slot && String(o.slot[1] || '').trim()) e.slot = o.slot[0];
    /* c7 L6 카드 다섯(탑 261231 · 지디 손 판 · f3) — 칸 차례 · 바이트 갈래도 근거 있을 때만(removed 는 위 한 줄이 받음) */
    if (o.idOrder && Array.isArray(o.idOrder[0]) && String(o.idOrder[1] || '').trim()) e.idOrder = o.idOrder[0];
    if (o.rest && o.rest[0] === 'same' && String(o.rest[1] || '').trim() && e.std) e.rest = 'same';   // 끔 snap(박은 바이트) → 켬 = std 잼으로만 건넘(std 없으면 안 먹음 · 굳힘 0)
  }
  return A;
}
const ON_ALLOW = _onAllow();
module.exports = { ALLOW, ON_ALLOW, LOST_ALLOW, judgeOne, judgeAll, lostBad, SEC_ALLOW, judgeSec };
