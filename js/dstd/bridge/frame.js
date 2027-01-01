/* frame 묶음 다리 — 계약 v2(js/dstd/apply.js · bridge.js 머리말) · 블럭 10(42·70·71·28·74·38·39·47·48·68) · 근거 = 조사 g2~g8.json + 그 패널 코드
 * 묶음 공통 sec = 비움(블럭마다 접두어·id 다름) · byBlock 차례 = 좁은 선택자 먼저(74 → 70/71 · 39·48 → 28)
 * template = 칸 열쇠(card.js TPL 꼴 · 줄 통째면 topOf 가 숨은 폼째 한 줄로 끌어감) · 프레임 패널 = ss-tpl-* · 섹션 = sec-tpl-* · export 다리 = 섹션만(apply SKIP_SECS 풀려야 그림) · Selection = 다리 0(판정 1 (가) 몫 = card·chart 만 · 이 묶음 해당 없음)
 * Appearance 모서리 줄 = 줄 통째 '.ui-appearance'(Opacity·Radius·모서리 단추·네 칸 한 덩이 · 261223 tfix) · 프레임 Layout = 패딩 제외·Clip 체크 다리(tfix appear D3)
 * 값 = 앱 id 그대로(글자 그대로 · {p} 안 씀) · 다리 안 놓은 칸 = rest · 판정 10 (가)(현빈 261223) = exc 절 note «반영 중 · 시험 전» */
const NA = 'Not available for this block';   /* rp f3 · 지디 판 (a) · 대성 낱말 0fe56568 12줄(misc 39c8e1b65 와 같은 글) · 다리 = 켬 패널만 → 끔 바이트 0 */
const STD = ['position', 'layout', 'typography', 'fill', 'stroke', 'appearance', 'effects', 'gif', 'template', 'selection', 'export'];
const skipBut = (has) => Object.fromEntries(STD.filter((k) => !has.includes(k)).map((k) => [k, { skip: ['*'], note: '판정 6 (가) 반영 중 · 시험 전 — 이 블럭은 이 절을 안 그림' }]));
const dims = (keys, why = NA) => Object.fromEntries(keys.map((k) => [k, why]));
const ROT = ['rotation:0-0', 'rotation:0-1', 'rotation:0-2', 'rotation:0-3'];
const rot = (n, r90, fh, fv) => ({ 'rotation:0-0': n, 'rotation:0-1': r90, 'rotation:0-2': fh, 'rotation:0-3': fv });
const FX_NOTE = '판정 4 (가) 반영 중 · 시험 전 — 그림자 3단 = 표준 Drop shadow 카드 shadow-preset 줄(None·Soft·Strong = 앱 3단 단추 그대로)';
const GAP_NONE = '이 블럭은 안에 든 것이 없어 간격이 없어요';
const GAP_NOTE = '판정 3 (가) 반영 중 · 시험 전';
const SIDES_NOTE = '판정 8 (가) 반영 중 · 시험 전 — 면별 굵기 같이 걷음 · 덩이 id = {접두}-sides(sidesSlotHTML · ss-stroke-sides · mdl-stroke-sides) = drop(hidden + data-std-drop · 몸은 다리) · 줌(zm-bd)은 sides 안 넘김 = 해당 없음';
const GAP_ONE = '이 블럭은 간격이 하나예요';
const GAP_DIMS = { 'gap:0-0': GAP_NONE, 'gap:0-1': GAP_NONE };
/* 지디 261223 — 일반(비스택) 프레임 Gap 흐림 까닭 = 영어 한 줄(모달 등 다른 블럭 GAP_DIMS 는 그대로) */
const FRAME_GAP_DIMS = { 'gap:0-0': 'Gap applies to stack layouts', 'gap:0-1': 'Gap applies to stack layouts' };
/* 지디 판 (가) 261223 — 스택 프레임(full-width · flex column) Gap 흐림 까닭 */
const STACK_GAP_DIMS = { 'gap:0-0': 'Gap is set in grid layout', 'gap:0-1': 'Gap is set in grid layout' };
/* 판정 5 (가) — Templates 표준 틀(바탕 apply = byBlock 에 sec.template 있을 때만 · id = _panel-frame.js blockTemplateSection) */
const TPL_SEC = { 'template-name:0-0': 'blk-tpl-name', 'folder:0-0': 'blk-tpl-folder', 'folder-new:0-0': 'blk-tpl-folder-new-wrap', 'tags-comma:0-0': 'blk-tpl-tags', 'save:0-0': 'blk-tpl-save' };
/* 프레임 패널(prop-frame.js «컴포넌트로 저장» 폼) = ss-tpl-* · 분류(ss-tpl-cat)는 문서 줄 없음 → 폴더 칸에 같이(숨은 폼에 남으면 못 고름) · 태그 칸 없음 = 뺌(exceptions template.omit) */
const FRAME_TPL_OLD = { 'template-name:0-0': 'ss-tpl-name', 'folder:0-0': ['ss-tpl-folder', 'ss-tpl-cat'], 'folder-new:0-0': 'ss-tpl-folder-new', 'save:0-0': 'ss-tpl-save-btn' };   /* 승격 다리 — 새 시안에서도 옛 줄 이름인 블럭(ngc 문서 없음 · x:bannerFrame · x:slideCell) */
const FRAME_TPL = { 'tpl-comp-name:0-0': 'ss-tpl-name', 'folder:0-0': ['ss-tpl-folder', 'ss-tpl-cat'], 'folder-new:0-0': 'ss-tpl-folder-new', 'save:0-0': 'ss-tpl-save-btn' };
/* 정렬 줄 = 담는 프레임 [data-align-target-box](나/자식 토글째) 또는 흐름·떠 있음 정렬 줄 — Position 절 안 첫 것 */
const ALIGN = { 'alignment:0-0': '[data-sec="position"] :is([data-align-target-box], [data-float-align-row])' };
/* 지디 261227 «흐린 칸 = 막힌 단추 = 금지» — 이 묶음에서 일 안 하는 칸은 흐림 대신 exc[절].notes 에 «뺌» 기록(문서에서 뺌 = 대성 only)
 * exceptions/frame.js 는 tools/dstd-gen.mjs 가 g*.json 으로 다시 씀 → 손 기록은 여기(7f71af4c3 꼴) */
const OMIT = (cells, why) => `뺌(지디 261227 흐린 칸 금지 · 문서에서 뺌 = 대성 only) ${cells} — ${why}`;
const OM_ALIGN_END = OMIT('alignment:end', '정렬 끝 칸 할 일 없음 — 나/자식 토글·글 정렬 사슬은 앱 정렬 줄(alignment:0-0) 안에 같이 옴');
const OM_FILL_TB = OMIT('color-text:0-0·end · color-bg:0-0·end', '판정 2 — 이 묶음 칠 = Color 줄 하나 · 글자색·바탕색 줄 할 일 없음');
/* U403 blk(지디 판 3 · 카탈로그 section-fill color 줄 note) — 칠 − 걷음 · «채움 없애기» = 끝 칸 눈 끔 · − 는 보관함(노드·배선 남김) */
const FILL_RM_NOTE = 'U403 blk — {접두}-fill-remove drop: 칠 빼기 = color:end 눈 끔(카탈로그 color 줄 note «앱 − 걷음» · 지디 판 3) · 한 일 한 자리';
/* U403 blk — 깃발 켬 = fillSectionHTML dstd(prop-frame.js:697) → 칠 없음 ＋(ss-fill-add · 옛 머리 ＋ id·배선 그대로)가 몸 빈 줄 = color:0-0 칸 · 머리 = [체커 톤 · 접기](:706) */
const OM_FILL_OFF = OMIT('cvar:0-0(칠 없을 때만)', '색 변수 칩은 칠 있을 때만(_fill-section.js:84 on && varChips) — 칠 없음 판은 color:0-0 ＋ 로 칠을 먼저 더함');
/* 흐림 표(열쇠 → 까닭)를 그대로 뺌 기록으로 — omits = 늘 안 함 · omitsIf = 그 판에 칸이 없을 때만(있으면 다리 산 칸) */
const omits = (o) => Object.entries(o).map(([k, w]) => OMIT(k, w));
const omitsIf = (o) => Object.entries(o).map(([k, w]) => OMIT(`${k}(패널에 없을 때만 · 있으면 다리 산 칸)`, w));
const OM_TYPO_HEAD = OMIT('Typography 머리 끝 더미(lorem)·번호(style-code)', '글 더미·번호 할 일 없음 (U403-D3-TYPOHEAD 261227) · 단추 0');
/* 판정 9 (가) — 배너 줄마다 Typography 한 벌(bn2-line-<n>-typo · 최대 20줄) = 한 칸에 차례로 */
const BN2 = (f) => Array.from({ length: 20 }, (_, i) => `bn2-line-${i}-typo-${f}`);
const ROT_NOTE = '판정 10 (가) 반영 중 · 시험 전';
/* 배너 글 줄(항목 목록 · 줄마다 data-line-row 덩이 · 바깥 감싸개 0) = 줄 덩이를 차례로 통째(최대 20줄 · 열린 줄만 그려짐) */
const BN2_ROWS = Array.from({ length: 20 }, (_, i) => `[data-line-row="${i}"]`);

/* Component 절 문서(section-component-NN@main) 다리 — 앱 절(data-sec-state)마다 · 없는 칸(그 판에 안 그려짐) = 흐림 + 까닭(판정 10 (가)) · 한 앱 줄의 짝 칸(지움·숫자 짝 등) = 값 배열로 같은 칸에 */
const BG_COMP = { 'special:Background': { 'ss-bgopa-num:0-0': 'ss-bgopa-num', 'ss-bg-size:0-0': 'ss-bg-size', 'ss-bg-pos-btn:0-0': 'ss-bg-pos-btn' } };
/* 비율 사슬 = 문서 kind 절 줄 ss-ratio(mol-hint · 끝 칸 end-slot-chain · 카탈로그 d955b8d) 끝 칸에 노드째 — ng·ngc 는 사슬 다리 없음(📌 판 = 앱이 사슬 안 그림 _layout-section.js:92 · 카탈로그 ss-ratio not ng·ngc · U403 blk) */
const MODE_COMP = { 'ss-layout-mode:0-0': 'ss-layout-mode' }; /* 승격 다리(promo-bridge-keys 488efc8c · 미카사) — 28·39·48 새 문서 kind 에 ss-ratio 줄 없음 → 비율 사슬 = Design 그대로(rest) */
const FRAME_COMP = { kind: MODE_COMP, ...BG_COMP };
const BANNER_COMP = { kind: { ...MODE_COMP, 'ss-banner-preset:0-0': 'ss-banner-preset', 'ss-banner-swap-btn:0-0': 'ss-banner-swap-btn' }, ...BG_COMP }; /* 승격 다리(promo-bridge-keys 488efc8c · 미카사) — 48 새 문서 special:Banner 절 없음 */
const BANNER_INNER_COMP = { kind: { 'ss-layout-mode:0-0': 'ss-layout-mode' }, 'special:Banner': { 'ss-banner-inner-x-slider:0-0': 'ss-banner-inner-x-slider', 'ss-banner-inner-x-slider:0-1': 'ss-banner-inner-x-num' }, ...BG_COMP }; /* 승격 다리 덧(lost-frame 33fa53b2 · 미카사) — x:bannerFrame 되살린 kind ss-layout-mode · Background 셋(component-bannerFrame@dev46 · preset·swap = 바깥 틀만 prop-frame.js:590·:669 = 앱 없음) */ /* 승격 다리(promo-bridge-keys 488efc8c · 미카사) — x:bannerFrame 문서 = Banner 절 하나(kind·Background 절 없음) */
const BANNER_INNER_WHY = '배너 고르기·좌우 바꾸기는 바깥 배너 틀에서 해요';
const BANNER_OUTER_WHY = '안쪽 X 는 배너 안쪽 틀을 고르면 바꿔요';
/* 지디 261227 — 비율 사슬 = Dimensions 끝(📌 Pin height · 글 Hug = srv) 과 다른 일 → Component 탭 kind 절로(28·38·39·48) · 노드째 옮김(id·배선 그대로 · 산 칸)
 * 문서 kind 줄 ss-ratio / mdl-ratio 끝 칸 다리(카탈로그 d955b8d · 옛 place 걷음 — 문서 줄과 place 가 겹치면 사슬을 줄 밖으로 끌어냄) · 문서 동기 전(앱 sections.js 옛판) = 사슬은 Design rest 그대로(산 칸) · dimensions:end = 📌 만 */
const RATIO_NOTE = OMIT('dimensions:end(비율 사슬)', '비율 사슬은 Component 탭 kind 절(지디 261227) · Pin height(📌) = srv/글 몫 · 📌 없는 판은 빈 칸');
/* 사슬이 떠난 뒤 Design Layout rest 에 남는 빈 껍데기(.ui-layout 통째 · 모달은 모드 줄이 남아 W·H 줄만) — kind 절 drop 은 place «뒤»에 돎 → 보관함으로(실측 a5-frame 261227 · 28·39·48·38) */
const HUSK = ':not(:has(input, select, button, textarea))';
const RATIO_HUSK = [`[data-sec="size"] .prop-std-rest .ui-layout${HUSK}`, `[data-sec="size"] .prop-std-rest .ui-s2-main${HUSK}`];
const RATIO_KIND = () => ({ drop: RATIO_HUSK, notes: [RATIO_NOTE] });
const BANNER_COMPX = (inner) => (inner ? {} : { kind: { ...RATIO_KIND(), notes: [RATIO_NOTE, ...omitsIf(dims(['ss-banner-preset:0-0', 'ss-banner-swap-btn:0-0'], NA))] } }); /* 승격 다리(promo-bridge-keys 488efc8c · 미카사) — 안쪽 틀 = Banner 절만 · 바깥 48 = Banner 절 없음 */
/* 버즈 절 몸 = #bzf-section 한 덩이(배치·배경·프로필 바꾸면 outerHTML 로 다시 그림 = 칸째 쪼개면 다시 그린 몸이 std 밖에 생김 · R4) → 덩이째 한 줄(라벨 없는 줄 bzf-overlap 자리) · 나머지 문서 줄 = 덩이 안이라 skip */
const BUZZ_RIDS = ['bzf-n-minus', 'bzf-layout', 'bzf-spread-number', 'bzf-overlap', 'bzf-bg', 'bzf-scale-number', 'bzf-width-number', 'bzf-reroll', 'bzf-seed', 'bzf-offset-number', 'bzf-gap-number', 'bzf-angle-number', 'bzf-range-number', 'bzf-dir', 'bzf-depth', 'bzf-pf-on', 'bzf-pf-img', 'bzf-pf-emoji', 'bzf-pf-side', 'bzf-pfsize-slider', 'bzf-pfgap-slider', 'bzf-pf-overlay'];
/* Buzz 줄 = F5 50100e2a8 줄 감싸개 <rid>-row(display:contents · FAMILY.frame 켬만) 줄째 · 개수 줄 = 옛 id bzf-n-row · 문서 밖 «프로필 제거»(bzf-pf-clear-row)는 이미지 줄에 같이(지디) · 배치·프로필 켬 따라 없는 줄 = 빈 줄(앱이 안 그림) */
const BUZZ_ROW = { 'bzf-n-minus': 'bzf-n-row', 'bzf-pf-img': ['bzf-pf-img-row', 'bzf-pf-clear-row'] };
/* U403 blk (지디 판 1-ㄴ · CTGTB4 39) — ss-layout-mode = special:Buzz 자리 · kind 열쇠(MODE_COMP)도 둠 = 카탈로그 새 문서 오기 전 무변 · 온 뒤 kind 쪽은 줄 0 = 안 먹음(shape 46 Radial 꼴) · bzf-style 은 kind */
/* 절 나눔 묶음2(지디 261227 ⓓ · 문서 001f437) — CTGTB4 39 머리 넷 = Buzz(개수·배치·퍼짐·겹침) · Card(배경·크기·너비) · Motion(다시 섞기~깊이) · Profile(pf-*) */
const BUZZ_SEC = { 'special:Buzz': ['bzf-bg', 'bzf-n-minus', 'bzf-scale-number', 'bzf-layout', 'bzf-reroll', 'bzf-seed', 'bzf-spread-number', 'bzf-overlap', 'bzf-offset-number', 'bzf-gap-number', 'bzf-width-number', 'bzf-angle-number', 'bzf-range-number', 'bzf-dir', 'bzf-depth', 'bzf-pf-on', 'bzf-pf-img', 'bzf-pf-emoji', 'bzf-pf-side', 'bzf-pfsize-slider', 'bzf-pfgap-slider', 'bzf-pf-overlay'] }; /* 승격 다리(promo-bridge-keys 488efc8c · 미카사) — 39 새 문서 = Buzz 한 절(Card·Motion·Profile 머리 걷음 · 문서 차례) */
console.assert(Object.values(BUZZ_SEC).flat().sort().join() === [...BUZZ_RIDS].sort().join(), 'BUZZ_SEC = BUZZ_RIDS');
const BUZZ_COMP = { kind: { 'bzf-style:0-0': 'bzf-style', ...MODE_COMP }, ...BG_COMP /* 승격 다리 표준 절 — 39 배경 셋 = 새 Component special:Background(Fill bg-* 줄 없음) */, ...Object.fromEntries(Object.entries(BUZZ_SEC).map(([K, rs]) => [K, Object.fromEntries(rs.map((r) => [r, BUZZ_ROW[r] || `${r}-row`]))])) };
/* 승격 다리(promo-bridge-keys 488efc8c · 미카사) — 39 ss-layout-mode = kind 만(special:Buzz 열쇠 걷음) */
/* 39 배경 셋 = Design Fill 줄(지디·대성 ⓐ · 카탈로그 52465e2 bg-opa·bg-size·bg-pos 39 만)
 * 셋 떠난 special:Background = 빈 껍데기 → drop(잃는 칸 0 · 깃발 끔 = 옛 바이트) · 크기·위치 = 그림 있을 때만 앱이 그림(없으면 빈 칸) */
const BUZZ_FILL = { 'bg-opa:0-0': 'ss-bgopa-num', 'bg-size:0-0': 'ss-bg-size', 'bg-pos:0-0': 'ss-bg-pos-btn' };
const BUZZ_BG_HUSK = `.prop-section[data-sec-state="special:Background"]:not([data-sec-tab="design"])${HUSK}`;
const BUZZ_COMPX = { kind: RATIO_KIND(), ...Object.fromEntries(Object.keys(BUZZ_SEC).map((K) => [K, { body: '#bzf-section' }])) };   /* 덮개 body = 줄 감싸개가 #bzf-section 바로 아래 — 없으면 topOf 가 덩이째 첫 줄로 가져감(실측) */
const GRID_WHY = '이 그리드 판엔 이 칸이 없어요';
const NG_COMP = {
  'special:Grid': {
    'ss-grid-bbg-toggle:0-0': 'ss-grid-bbg-toggle', 'ss-grid-bbg-off:0-0': 'ss-grid-bbg-off', 'ss-grid-bbg-clip:0-0': 'ss-grid-bbg-clip', 'ss-grid-merge-range:0-0': 'ss-grid-merge-range', 'ss-grid-band-colw:0-0': 'ss-grid-band-colw', 'ss-grid-band-rowh:0-0': 'ss-grid-band-rowh', /* 승격 다리 덧(lost-frame 33fa53b2 · 미카사) — ng 되살린 줄 다섯(component-ng@dev46 · 조건 칸 = 문서 흐림 까닭 · prop-frame.js:436·439·455·456) */ /* 승격 다리(promo-bridge-keys 488efc8c · 미카사) — ng 새 문서에 bbg-off·merge-range·band-rowh·band-colw 줄 없음 */
    'ss-grid-ratio:0-0': ['ss-grid-ratio', 'ss-grid-ratio-reset'], 'ss-grid-rowh-0:0-0': [0, 1, 2, 3, 4, 5, 6, 7].map((r) => `ss-grid-rowh-${r}`),   /* 앱 :461 한 줄 «Row height» + 행마다 칸(FRAME_GRID_MAX 8 · 없는 id 는 lives 가 거름) · rowh-1 따로 줄 DROP(지디 261227 판 B) */
  },
  /* 절 나눔 묶음2(지디 261227 ⓓ · 문서 001f437) — 칸 선 = CTGTB4 제 절 special:Cell Lines */
  'special:Cell Lines': Object.fromEntries(['box-w', 'box-color', 'box-style', 'col-inset', 'outer-s0', 'col-w', 'row-w', 'outer-w', 'outer-style', 'col-span', 'row-span', 'row-inset', 'outer-s1', 'outer-s2', 'outer-s3', 'col-color', 'row-color', 'outer-color'].map((k) => [`ss-gl-${k}:0-0`, /^outer-s\d$/.test(k) ? `[style]:has(> [id="ss-gl-${k}"])` : `ss-gl-${k}`])),   /* 승격 다리 덧(Cell Lines 이름표 · 지디 막음 판) — 면 체크 넷 = 앱 <label>(class 0)<input id>Top</label> → 칸 열쇠가 input 만 옮겨 Top·Right·Bottom·Left 글이 떨어짐(apply.js:174 칸 비움 · WRAP :74 에 .ui-check 아님) → 라벨째(prop-frame.js:429) */
  ...BG_COMP,
};
const NG_COMPX = {}; /* 승격 다리(promo-bridge-keys 488efc8c · 미카사) — 줄 넷 걷음과 같이 그 까닭 걷음 */   /* 9 줄 stateWhy(지디 261227 · 빈 줄 숨김 판 · e5 닫힘 state) */
const NGC_COMP = { kind: { 'ss-gcell-at:0-0': ['ss-gcell-at', 'ss-gcell-span'], 'ss-gcell-merge-right:0-0': 'ss-gcell-merge-right', 'ss-gcell-merge-right:0-1': 'ss-gcell-merge-down', 'ss-gcell-merge-right:0-2': 'ss-gcell-unmerge' }   /* 문서 mol-btn3 = 단추 하나씩 칸 셋(e5 83 칸 빠짐 :0-1·:0-2 · 탑-b 261227) */, ...BG_COMP };
/* 42 슬라이드 = 슬라이드 패널(칸 줄·사진 줄) + 고른 칸 프레임 패널(칸 줄 + 칸 부품) 한 문서 · 칸 줄·사진 줄 = 항목 덩이째(줄마다 data-idx · 바깥 감싸개 0) · 그림자 두 줄 = hold:'design'(applyComp 건너뜀 · Effects 그대로) */
const SLD_CELLS = Array.from({ length: 12 }, (_, i) => `.sld-cell-row[data-idx="${i}"]`);
const SLD_PHOTOS = Array.from({ length: 12 }, (_, i) => `.sld-photo-row[data-idx="${i}"]`);
const SLD_COMP = { content: { 'sld-cw': SLD_CELLS, 'sld-add-cell:0-0': ['sld-add-cell', 'sld-add'], 'sld-thumb': SLD_PHOTOS } }; /* 승격 다리(promo-bridge-keys 488efc8c · 미카사) — 42 새 문서에 칸 패널 줄 넷 없음(x:slideCell 문서로) */
const SLD_CELL_COMP = { content: { 'sld-cw': SLD_CELLS, 'sld-add-cell:0-0': 'sld-add-cell', 'sld-cell-w-number:0-0': 'sld-cell-w-number', 'sld-cell-h-number:0-0': 'sld-cell-h-number', 'sld-cell-bg-on:0-0': 'sld-cell-bg-on', 'sld-cell-back:0-0': 'sld-cell-back' } }; /* 승격 다리(promo-bridge-keys 488efc8c · 미카사) — x:slideCell 문서 = 칸 패널 줄 넷(sld-cw·sld-add-cell·sld-thumb 줄 없음) */
const SLD_CELL_WHY = '칸을 고르면 그 칸 값을 바꿔요';
const SLD_COMPX = { content: { skip: ['sld-ch'], notes: omitsIf({ 'sld-cw': '프레임 슬라이드에만 칸 줄이 있어요', 'sld-thumb': '사진 슬라이드에만 사진 줄이 있어요' }) } }; /* 승격 다리(promo-bridge-keys 488efc8c · 미카사) — 42 몫 까닭 */
const SLD_CELL_COMPX = { content: { skip: ['sld-ch'], stateWhy: { 'sld-cell-w-number': SLD_CELL_WHY + '(prop-slide.js:49 _cellPartsHTML · 칸 고를 때만)', 'sld-cell-h-number': SLD_CELL_WHY + '(prop-slide.js:49 _cellPartsHTML · 칸 고를 때만)' }, notes: omitsIf(dims(['sld-cell-bg-on:0-0', 'sld-cell-back:0-0'], SLD_CELL_WHY)) } }; /* 승격 다리(promo-bridge-keys 488efc8c · 미카사) — x:slideCell 몫 까닭 */
/* 프레임 패널 한 벌(prop-frame.js renderPanel) — 28 · 39 · 48 */
const FRAME_SEC = {
  position: { ...ALIGN, 'position:0-0': 'ss-pos-x', 'position:0-1': 'ss-pos-y', ...rot('ss-rotate-deg', 'ss-rotate-90', 'ss-flip-h', 'ss-flip-v') },
  /* 끝 칸 = 📌 만(그리드 담는 프레임·그 칸 = _fgPinEl · 그때 앱은 사슬을 안 그림) · 비율 사슬 ss-ratio = Component kind(RATIO_KIND · 지디 261227 · 42 칸 = Size 절 0 → 옮길 것 없음 · ng·ngc = 📌 판이라 사슬 0(_layout-section.js:92 end 있으면 사슬 안 냄) = 다리 없음) · 패딩 = 줄 통째 */
  layout: { 'dimensions:0-0': 'ss-width-num', 'dimensions:0-1': 'ss-height-num', 'dimensions:end': ['ss-pin-btn', 'ss-ratio'] /* 승격 다리 표준 절 — 비율 사슬 = Dimensions 끝(새 시안 kind 에 ss-ratio 줄 없음 · 📌 판엔 사슬 없음 = 없는 id 는 거름) */, 'indiv-pad': 'ss-padx-num', 'exclude-padding:0-0': 'ss-fullbleed-toggle', 'clip-content:0-0': 'ss-clip-toggle' },
  fill: { 'color-top:0-0': ['ss-bg-color', 'ss-fill-add'], 'color-top:end': 'ss-fill-eye', 'color-top:end2': 'ss-fill-remove' /* 승격 다리 표준 절 — 새 시안 − 칸(end2) · 앱 − 산 단추(removeWhy 없음 prop-frame.js:698) → 꽂음 · drop 뺌(대성 자) */, 'cvar:0-0': 'ss-fill-color-chips' },   /* U403 blk — 끝 칸 = 칠 눈(wireFillSection hide · prop-frame.js:1169) */
  stroke: { 'stroke-sides': 'ss-stroke-body' },
  appearance: { corners: '.ui-appearance' },
  effects: { effects: ['ss-fx-add', 'ss-fx-list'] },   /* 효과 0개 = 목록 없음 → «+ 효과 추가» 고르개가 줄 몸(mod-effects 첫 줄 꼴) */
  template: FRAME_TPL,
};
/* 승격 다리 표준 절(9f831c69 · 미카사) — x:bannerFrame·x:slideCell 새 시안 = Fill color·Template template-name 옛 줄 그대로(color-top·tpl-comp-name 은 그 블럭 only 밖) */
const FRAME_SEC_CELL = () => ({ ...FRAME_SEC_OLD, fill: { 'color:0-0': ['ss-bg-color', 'ss-fill-add'], 'color:end': 'ss-fill-eye' }, effects: {} }); /* 죽은 열쇠 걷음(지디 GO · promo-two-checkers 11002215 · A 56490ab46 에서 문서 줄이 onlyOk 로 걸러져 노드 안 닿음 apply.js:70·:224) — x:slideCell fill cvar:0-0 · fill cvar 줄 not x:slideCell */ /* 승격 다리 덧(lost-frame 33fa53b2 · 미카사) — x:slideCell ss-fx-add·ss-fx-list = 앱 없음(prop-frame.js:648 _forCell 칸 그림자로 갈음) → 열쇠 걷음 */
const FRAME_SEC_OLD = { ...FRAME_SEC, fill: { 'color:0-0': ['ss-bg-color', 'ss-fill-add'], 'color:end': 'ss-fill-eye', 'cvar:0-0': 'ss-fill-color-chips' }, template: FRAME_TPL_OLD };
const FRAME_EXC = (has, gap = true, gapDims = FRAME_GAP_DIMS, oldFill = false) => ({
  ...skipBut(has),
  layout: { notes: gap ? omitsIf({ 'gap:0-0': '머리띠 판 그리드는 칸 간격이 없어요', 'gap:0-1': '머리띠 판 그리드는 칸 간격이 없어요' }) : omits(gapDims), note: GAP_NOTE },   /* 새 그리드 칸 수 피커(ss-grid) = Design Layout 그대로(8910 live · 지디 29 판과 같은 꼴) */
  position: { notes: [OM_ALIGN_END] },
  fill: { stateWhy: { 'color-top:end': '칠이 있을 때만 눈이 있어요 — 칠 없음 = ＋ 만(_fill-section.js:75 · noEnds)', 'cvar:0-0': '색 변수 칩은 칠 있을 때만(_fill-section.js:83 on && varChips)' }, drop: oldFill ? ['ss-fill-remove'] : [] /* 승격 다리 — 새 시안 color-top:end2 에 꽂음 · 옛 줄(color · − 칸 없음) 블럭 x:bannerFrame·x:slideCell 만 보관함 그대로 */, notes: [FILL_RM_NOTE, OM_FILL_TB, OM_FILL_OFF, OMIT('cvar:0-0(x:slideCell)', '색 변수 칩 = _std28(prop-frame.js:522 compTabInScope && 슬라이드 칸 아님) · ng·ngc 도 28 범위(.frame-block:not([data-buzz]):not([data-banner-preset]))라 칩 그림 = 다리 산 칸 · 슬라이드 칸만 안 그림')] },
  stroke: { drop: ['{p}-stroke-sides'], note: SIDES_NOTE },
  template: { stateWhy: { 'folder-new:0-0': '«New folder…» 고를 때만 새 폴더 칸이 보여요(prop-frame.js:744 · prop-section.js:815 display none)' }, note: '판정 5 (가) 반영 중 · 시험 전 — 표준 틀(FRAME_TPL)', notes: [OMIT('tags-comma:0-0', '프레임 «컴포넌트로 저장» 폼에 태그 칸 없음(분류 ss-tpl-cat = 폴더 칸)')] },
});
const FRAME_HAS = ['position', 'layout', 'fill', 'stroke', 'appearance', 'effects', 'template'];
/* U403 B34 A5(지디 261227) — 절 통째 없음 까닭 '*'(탑 e5 자 · skip 은 skipBut 그대로 · 앱 손 0) */
const GIF_NONE_39 = { skip: ['*'], skipWhy: { '*': '버즈 프레임엔 GIF 입구가 없어요 — GIF 절은 그리드 호스트(data-layout=grid)만(prop-frame.js:411 _gm · :725 sec(gif, _gm ? … : \'\'))' } };
const EXPORT_NONE_NG = { skip: ['*'], skipWhy: { '*': '프레임 패널엔 내보내기 절이 없어요 — Export 는 섹션(70·71·74 · prop-section.js)만 · prop-frame.js 에 sec(export) 0' } };
/* 새 그리드 프레임(28 · data-layout=grid) = 열·행 간격 다리 */
/* U403 blk (지디 ⓒⓓ · next#5·6·12) — ng 만: 그리드 피커 = 공용 부품 덩이(prop-frame.js:449 gridPickerHeadHTML · _grid-picker.js:26) · 간격 = [숫자, 슬라이더](prop-frame.js:450-451 sliderRowHTML) · GIF = 그리드 호스트 입구(prop-frame.js:725 · 배선 :1034) */
const FRAME_GRID_SEC = { ...FRAME_SEC, layout: { ...FRAME_SEC.layout, 'grid-picker:0-0': '[data-grid-picker="ss-grid"]', 'ss-grid-colgap:0-0': 'ss-grid-colgap-slider', 'ss-grid-colgap:0-1': 'ss-grid-colgap', 'ss-grid-rowgap:0-0': 'ss-grid-rowgap-slider', 'ss-grid-rowgap:0-1': 'ss-grid-rowgap' } /* 승격 다리 표준 절 — ng 간격 = 제 줄 둘(mol-slider 0-0 슬라이더 · 0-1 숫자 · asm.js:228) */, gif: { 'create-gif:0-0': 'open-anim-btn' } };

/* 섹션 패널 한 벌(prop-section.js) — 70 · 71 · 74 */
const SECTION_SEC = {
  /* U403 blk — 정렬 미리 열쇠(대성 section-layout 정렬 줄 덧 · only 70·71·74 · rid 는 section-position alignment 꼴 짐작 · 다르면 안 먹음) = 담는 블럭 정렬 align6(prop-section.js:749-754) 단추 셋 + 끝 «Also align text» 사슬(_helpers.js:445) */
  layout: { 'dimensions:0-0': 'sec-width-value', 'dimensions:0-1': 'sec-height-value', 'dimensions:end': 'sec-pin-btn', 'indiv-pad': 'sec-padx-number', 'clip-content:0-0': 'sec-clip-content', 'alignment-h:0-0': 'sec-align-group', 'alignment-h:end': '.ui-lay-slot[data-slot="align6"] [data-align-text-chain]' },
  fill: { 'color-top:0-0': 'sec-bg-color', 'color-top:end': 'sec-fill-eye', 'color-top:end2': 'sec-fill-remove' /* 승격 다리 — 새 시안 − 칸 · 섹션 − = 늘 막힘(removeWhy) = 막힌 채 + 까닭 그대로 꽂음(promo-bridge-end2 7556c0b5) */, 'cvar:0-0': 'sec-bg-chips', 'bg-effects:0-0': ['sec-fx-select', 'sec-fx-seg'] },   /* U403 blk — 눈 = prop-section.js:939 · Effects 고르기 = _fxGroupHTML(prop-section.js:557 · 숨은 단추 묶음 sec-fx-seg 같이 · 고름이 그 단추를 누름 :1245) */
  /* U403 blk — Selection 글 색 = 카탈로그 section-selection sec-txt-* 줄(only 70·71·74) · id = text-selection-colors.js:32 · 그 섹션에 없는 글 종류 = 앱이 칸 안 그림(빈 줄) */
  selection: { 'sec-txt-heading:0-0': 'sec-txt-heading', 'sec-txt-body:0-0': 'sec-txt-body', 'sec-txt-caption:0-0': 'sec-txt-caption', 'sec-txt-label:0-0': 'sec-txt-label' },
  /* 섹션 제 폼(sec-tpl-*) · 역할(cat)은 폴더와 한 줄이던 그대로 폴더 칸에 · 추천 태그는 태그 칸에 */
  template: { 'tpl-sec-name:0-0': 'sec-tpl-name', 'folder:0-0': ['sec-tpl-folder', 'sec-tpl-cat'], 'folder-new:0-0': 'sec-tpl-folder-new', 'tags-comma:0-0': 'sec-tpl-tags', 'tpl-tag-recos:0-0': 'sec-tpl-tag-recos', 'save:0-0': 'sec-tpl-save-btn' },
  /* Export = 다리만(apply.js SKIP_SECS 에 export 가 있는 동안은 옛 몸 그대로) */
  export: { 'head:end-0': 'sec-export-toggle', /* ⓒ(지디 261227 · 탑 70 대조 수 6 같음) — Export 머리 접기 = 표준 end-slot-fold 자리 */ 'format:0-0': 'sec-export-format', 'format:0-1': 'sec-export-width', 'export-section:0-0': 'sec-export-btn', 'sec-yt-preview-btn:0-0': 'sec-yt-preview-btn' },
};
const SECTION_COMP = { 'special:Layout': { 'sec-pin-hidden-row': 'sec-pin-hidden-row' } };   /* 상태 D 덧 머리 · 숨은 블럭 줄(전체 보기·고정 풀기 단추째) · 새 문서 70·71·74(moveComp 걷음) */
const SECTION_EXC = {
  ...skipBut(['layout', 'fill', 'template', 'export']),
  layout: { notes: [OMIT('exclude-padding:0-0', '섹션은 패딩 제외 없음'), OMIT('gap:0-0 · gap:0-1', '섹션은 칸 간격 없음')] },
  /* sec-fx-row = Effects 고르기를 std 칸으로 옮긴 뒤 남는 라벨 껍데기(칸 0) */
  /* 체커 켬끔(sec-bg-img-empty)은 깃발 켬이면 앱이 몸에 안 그림(prop-section.js:769) — 같은 켬끔 = 색 고르개 이미지 탭 [라이트|다크](color-picker.js:590 → prop-section.js:917 _chk) · 톤 = 머리 끝(:777) */
  fill: { drop: ['sec-fx-row'] /* 승격 다리 — sec-fill-remove = color-top:end2 */, notes: [FILL_RM_NOTE + ' · 섹션 − 는 늘 막힘(removeWhy · prop-section.js:767)', OM_FILL_TB] },
  selection: { stateWhy: { 'sec-txt-body:0-0': '섹션에 그 글 종류가 있을 때만(text-selection-colors.js:31)', 'sec-txt-caption:0-0': '섹션에 그 글 종류가 있을 때만(text-selection-colors.js:31)', 'sec-txt-label:0-0': '섹션에 그 글 종류가 있을 때만(text-selection-colors.js:31)' }, notes: [OMIT('sec-txt-*:0-0(그 글 종류가 섹션에 없을 때만 · 있으면 다리 산 칸)', 'text-selection-colors.js:31 — 있는 글 종류만 줄을 냄')] },
  /* 표준 Templates = 폼 늘 펼침(apply.js:183 꼴) — 칸 다 옮긴 빈 폼 #sec-tpl-form 을 보관함으로 · 여닫이 sec-tpl-toggle(aria-controls)도 drop 이 같이 걷음 */
  template: { stateWhy: { 'folder-new:0-0': '«New folder…» 고를 때만 새 폴더 칸이 보여요(prop-frame.js:744 · prop-section.js:815 display none)' }, drop: ['sec-tpl-form'] },
  'special:Layout': { stateWhy: { '*': '절째 = 높이 고정(📌) 섹션이 블럭을 숨길 때만 보여요 — 숨은 블럭 0 이면 section-pin.js:213–214 refreshPanel 이 이 덧 머리 절(data-std-comp-sec)을 display none · 70·71·74 Component 절은 이 하나뿐', 'sec-pin-hidden-row': '고정 섹션이 블럭을 숨길 때만 있어요(prop-section.js:743 display none · section-pin.js:212)' } },   /* '*' = 절 통째 까닭(탑 e5 자 · 앱은 stateWhy 안 읽음 = 손 0) */
};

/* Component 절 문서(section-component-38@main) — Profile 머리 줄 = 앱 content(지디 판 · ca1de57df) */
/* U403 blk (frame#3 · 카탈로그 73559e6) — Width/Height sizing = mdl-wm·mdl-hm(prop-modal.js:233 · 배선 :615 id) */
const MODAL_COMP = { kind: { 'mdl-variant:0-0': 'mdl-variant' }, content: { 'mdl-icon-pick:0-0': 'mdl-icon-pick', 'mdl-icon-more:0-0': 'mdl-icon-more', 'mdl-isize-number:0-0': 'mdl-isize-number', 'mdl-pf-img-btn:0-0': ['mdl-pf-img-btn', 'mdl-pf-img-input'], 'mdl-pf-clear:0-0': 'mdl-pf-clear', 'mdl-pf-side-group:0-0': 'mdl-pf-side-group', 'mdl-pf-size-number:0-0': 'mdl-pf-size-number', 'mdl-pf-overlay:0-0': 'mdl-pf-overlay', 'mdl-pf-emoji:0-0': 'mdl-pf-emoji' } }; /* 승격 다리(promo-bridge-keys 488efc8c · 미카사) — 38 새 문서 kind = Variant 하나(wm·hm·ratio 줄 없음) · Profile 칸 = Content 한 절 */
const MODAL_COMPX = { kind: RATIO_KIND(), content: { stateWhy: { 'mdl-icon-pick': '아이콘 모달(icon·icon-stack)일 때만 그려요(prop-modal.js:147 isIcon · :189)', 'mdl-isize-number': '아이콘 모달(icon·icon-stack)일 때만 그려요(prop-modal.js:147 isIcon · :196)' }, notes: omitsIf({ ...dims(['mdl-pf-img-btn:0-0'], '기본·점선 모달에만 프로필이 있어요'), ...dims(['mdl-pf-side-group:0-0', 'mdl-pf-size-number:0-0', 'mdl-pf-overlay:0-0'], '프로필을 넣으면 바꿀 수 있어요') }) } };   /* 승격 다리 — Profile 까닭 = content 절로 · 옛: 38 Profile 제 절(절 나눔 첫 묶음 · 지디 261227 ⓓ · 문서 1cc822a) */
/* 모달 패널(prop-modal.js) — 38 · grid-2 만 칸 간격(mdl-gap-number) */
const MODAL_SEC = {
  position: { ...ALIGN, 'position:0-0': 'mdl-x-number', 'position:0-1': 'mdl-y-number', ...rot('mdl-rot-number', 'mdl-rot-90', 'mdl-flip-h', 'mdl-flip-v') },
  size: { 'dimensions:0-0': 'mdl-w-number', 'dimensions:0-1': 'mdl-h-number', 'dimensions:end': 'mdl-ratio', 'mdl-wm:0-0': 'mdl-wm', 'mdl-hm:0-0': 'mdl-hm' }, /* 승격 다리 표준 절(9f831c69 · 미카사) — 38 Width·Height sizing·비율 사슬 = 새 Layout 줄(Component kind 줄 없음) */   /* 비율 사슬 mdl-ratio = Component kind(MODAL_COMPX · 지디 261227) */
  padding: { 'indiv-pad': 'mdl-padx-number' },   /* 좌우·상하 패딩 슬롯 줄 통째(옛 흐림 걷음 · 산 칸) */
  typography: { 'font:0-0': 'mdl-typo-font-picker', 'weight-size:0-0': 'mdl-typo-font-weight', 'weight-size:0-1': 'mdl-typo-size-number', 'text-style-bish:0-0': 'mdl-typo-style-group', 'line-height:0-0': 'mdl-typo-lh-number', 'line-height:0-1': 'mdl-typo-ls-number', 'text-alignment-h:0-0': 'mdl-text-align-group', 'mdl-typo-color:0-0': 'mdl-typo-color-hex', 'mdl-typo-cvar:0-0': 'mdl-typo-color-chips' }, /* 승격 다리 표준 절(9f831c69 · 미카사) — 38 글자색·칩 = 새 Typography 줄 */
  /* U403 blk — 글자색 = 카탈로그 Fill color-text(앱 Typography «Color» 줄 · prop-modal.js:243 · 글 묶음 {p}-color-hex 꼴) · VAR = 글자색 칩 · 아이콘색 = part-color(prop-modal.js:265-271 · 아이콘 판만) · 배경 그림 = bg-img(only 38 · :252-266) */
  fill: { 'color-top:0-0': 'mdl-bg-color', 'color-top:end': 'mdl-fill-eye', 'color-top:end2': 'mdl-fill-remove', 'mdl-ic-color:0-0': 'mdl-ic-color' /* 승격 다리 덧(lost-frame 33fa53b2 · 미카사) — 38 아이콘 색 = 되살린 fill 줄 mdl-ic-color(아이콘 모달만 · 흐림 까닭 문서) */, 'bg-img:0-0': ['mdl-bg-img-btn', 'mdl-bg-img-input'], 'bg-img:end': 'mdl-bg-img-clear' },
  stroke: { 'stroke-sides': 'mdl-stroke-body' },
  appearance: { corners: '.ui-appearance' },
  effects: { 'fx-shadow-level:0-0': 'mdl-drop-group', 'mdl-deco-tail:0-0': 'mdl-deco-tail-group', 'mdl-deco-tape:0-0': 'mdl-deco-tape-group' },   /* U403 blk — Decoration 효과 줄 = 카탈로그 mol-hint(556f0cc · 열쇠 0) · 꼬리·테이프 단추 묶음 = 제 줄 */
  template: TPL_SEC,
};
const MODAL_EXC = (grid) => ({
  ...skipBut(['position', 'layout', 'typography', 'fill', 'stroke', 'appearance', 'effects', 'template']),
  layout: { stateWhy: { 'gap-1:0-0': '그리드 모달일 때만 칸 간격(prop-modal.js:235 isGrid)' }, notes: omits({ ...dims(['exclude-padding:0-0', 'clip-content:0-0'], '모달 패널에 패딩 제외·자르기 칸 없음'), ...(grid ? { 'gap:0-1': GAP_ONE } : GAP_DIMS) }), note: GAP_NOTE },
  position: { notes: [OM_ALIGN_END, OMIT('alignment:0-0(정렬 줄 안 그려지는 판만)', '그 판엔 할 일 없음 · 그려지는 판은 다리 산 칸')] },
  typography: { notes: [OM_TYPO_HEAD] },
  /* 글자색 칸을 옮긴 뒤 Typography 의 «Color» 껍데기(막힌 눈·− 째 · _typo-section.js:381 eye 안 줌 = 막힘) = 보관함 */
  fill: { lab: { 'part-color': '@lbl-icon-color' }, stateWhy: { 'bg-img:end': '이미지 제거 단추는 배경 그림 있을 때만(prop-modal.js:254 hasBgImg)', 'mdl-ic-color:0-0': '아이콘 판 모달(icon·icon-stack)일 때만 아이콘색 칸(prop-modal.js:147 isIcon)' }, drop: ['[data-own="typography"]:has(#mdl-typo-fill-eye)'] /* 승격 다리 — mdl-fill-remove = color-top:end2(산 − · prop-modal.js:252 removeWhy 없음) */, notes: [FILL_RM_NOTE, OMIT('color-bg:0-0·end', '모달 배경 = color 줄(mdl-bg-color)'), OMIT('color-text:end', '모달 글자색 눈은 늘 막힘(prop-modal.js:168 eye 안 줌)'), OMIT('part-color:0-0(아이콘 판 아닐 때·그림 아이콘)', '아이콘색 칸 없음 · 아이콘 판은 다리 산 칸'), OMIT('bg-img:end(그림 없을 때만)', '이미지 제거 단추는 그림 있을 때만')] },
  stroke: { drop: ['{p}-stroke-sides'], note: SIDES_NOTE },
  /* 꼬리·테이프 묶음이 제 줄로 나가면 남는 Decoration 효과 줄 껍데기(⚙ 여닫이 = 빈 몸 · 라벨 «꼬리»«테이프»만 · prop-modal.js:301-314) = 보관함(card.js:81 꼴 · 잃는 기능 0) */
  effects: { drop: ['[id="mdl-fx-deco"]', '[id="mdl-fx-shadow"]'],   /* mdl-fx-shadow = 그림자 단추 묶음(mdl-drop-group)을 shadow-preset 칸으로 옮긴 뒤 남는 효과 줄 껍데기(prop-modal.js:290 · card.js:89 50 꼴 · 지디 261227 ⓑ) */
  notes: ['mdl-fx-deco = 카탈로그 556f0cc mol-hint(라벨 하나 · ⚙ 여닫이 0-0 칸 걷음) → 다리 열쇠 0 · 앱 여닫이·라벨 껍데기 drop(여닫을 몸 0 · 꼬리·테이프 = 제 줄 · 지디 261227)'], note: FX_NOTE },
});

export default {
  p: 'sec',
  sec: {},
  byBlock: [
    {
      sel: '.section-block[data-thumb="youtube"]', p: 'sec', block: '74', compDoc: 'section-component-74@main',
      sec: { ...SECTION_SEC, ...SECTION_COMP }, exc: SECTION_EXC,
    },
    {
      sel: '.section-block', p: 'sec', block: '70,71', compDoc: 'section-component-70@main',   /* 70·71 = 한 패널 · 두 문서 줄 같음(SEC_PIN 하나) */
      sec: { ...SECTION_SEC, ...SECTION_COMP }, exc: SECTION_EXC,
    },
    {
      sel: '.slide-block', p: 'sld', block: '42', compDoc: 'section-component-42@main',
      sec: {
        ...SLD_COMP,
        position: { ...ALIGN, 'position:0-0': 'sld-x-number', 'position:0-1': 'sld-y-number' },
        layout: { 'sld-h-number:0-0': 'sld-h-number', 'exclude-padding:0-0': 'sld-fullbleed', 'gap-1:0-0': 'sld-gap-number', 'sld-cardw-number:0-0': 'sld-cardw-number', 'sld-mode:0-0': 'sld-mode', 'sld-dots-kind:0-0': ['sld-dots-kind', 'sld-dots-pos'], 'sld-scroll-fix:0-0': 'sld-scroll-fix' },   /* U403 blk — only 42 줄 넷(prop-slide.js:135·138·224-226·143) */
        appearance: { corners: '.ui-appearance' },   /* U403 blk — Opacity 만인 .ui-appearance 줄 통째(28·38 꼴 · prop-slide.js:147) */
        gif: { 'create-gif:0-0': 'open-anim-btn' },
        template: TPL_SEC,
      },
      exc: {
        ...skipBut(['position', 'layout', 'appearance', 'gif', 'template']),
        position: { note: ROT_NOTE, stateWhy: { rotation: '슬라이드는 돌릴 수 없어요 — 회전 줄을 늘 안 그려요(prop-slide.js:149 positionSectionHTML rot 없음)', 'alignment:end': '정렬 끝 칸 할 일 없음 — 나/자식 토글은 담는 블럭일 때만 정렬 줄 안에 같이 옴(_position-section.js:36-37 alignTargetRowHTML · 슬라이드 = box 없음)' }, notes: [OM_ALIGN_END, OMIT('alignment:0-0(정렬 줄 안 그려지는 판만)', '그 판엔 할 일 없음 · 그려지는 판은 다리 산 칸')] },
        /* U403 blk — 패딩 없는 슬라이드의 id 없는 막힌 패딩 칸(prop-slide.js:146 na) = 보관함(흐린 칸 금지 · indiv-pad 는 카탈로그 not 42) */
        layout: { drop: ['.prop-std-rest .ui-lay-slot[data-slot="pad"]:not(:has([id]))'], notes: [OMIT('dimensions:0-0', '슬라이드 너비 = 섹션 폭 — 카드 폭(Card width)은 sld-cardw-number 줄'), ...omits({ ...dims(['dimensions:end', 'clip-content:0-0'], '슬라이드 패널에 비율·📌·자르기 칸 없음'), 'indiv-pad:0-0': '슬라이드는 패딩 값이 없음(앱 칸도 id 없는 막힌 칸) — 사진 사이는 Gap · 카드 크기는 Size', 'gap:0-1': GAP_ONE })], note: GAP_NOTE },
        appearance: { notes: [OMIT('corners:0-0', '슬라이드 Appearance 는 Opacity 만(반경 칸 없음)')] },
        ...SLD_COMPX,
            },
    },
    {
      sel: '.modal-block[data-variant="grid-2"]', p: 'mdl', block: '38', compDoc: 'section-component-38@main',
      sec: { ...MODAL_SEC, ...MODAL_COMP, layout: { 'gap-1:0-0': 'mdl-gap-number' } /* 죽은 열쇠 걷음(지디 GO · promo-two-checkers 11002215 · A 56490ab46 에서 문서 줄이 onlyOk 로 걸러져 노드 안 닿음 apply.js:70·:224) — 38 gap:0-0 · layout gap 줄 not 38 */ }   /* U403 blk — 대성 판 gap not 38 + gap-1 only 38 미리 열쇠(옛 열쇠 둠 · shape 25·27 꼴) */, exc: { ...MODAL_EXC(true), ...MODAL_COMPX },
    },
    {
      sel: '.modal-block', p: 'mdl', block: '38', compDoc: 'section-component-38@main',
      sec: { ...MODAL_SEC, ...MODAL_COMP }, exc: { ...MODAL_EXC(false), ...MODAL_COMPX },
    },
    {
      sel: '.banner02-block', p: 'bn2', block: '47', compDoc: 'section-component-47@main',
      sec: {
        kind: { 'bn2-variant:0-0': 'bn2-variant' },
        content: { 'bn2-line-chips:0-0': 'bn2-line-chips', 'bn2-line-head': BN2_ROWS, 'bn2-line-add:0-0': 'bn2-line-add', 'bn2-img-upload:0-0': 'bn2-img-upload', 'bn2-img-upload:0-1': 'bn2-img-clear', 'bn2-fit-group:0-0': 'bn2-fit-group' },
        'special:Banner': { 'bn2-swap:0-0': 'bn2-swap' },
        /* 승격 다리(promo-bridge-keys 488efc8c · 미카사) — 47 새 문서 special:Typography 절 없음 → bn2-line-name-tag 열쇠 걷음 · Remove = bn2-img-upload 0-1 칸(mol-btn2) */
        position: { 'position:0-0': 'bn2-tx', 'position:0-1': 'bn2-ty' },
        layout: { 'dimensions:0-0': 'bn2-w', 'dimensions:0-1': 'bn2-h', 'exclude-padding:0-0': 'bn2-fullbleed-toggle', 'bn2-tw:0-0': 'bn2-tw' },   /* U403 blk — bn2-tw = only 47 줄(prop-banner02.js:246) */
        typography: { 'font:0-0': BN2('font-picker'), 'weight-size:0-0': BN2('font-weight'), 'weight-size:0-1': BN2('size-number'), 'letter-spacing:0-0': BN2('ls-number'), 'text-alignment-h:0-0': 'bn2-align-group', 'bn2-line-pick:0-0': '.prop-section[data-sec="typography"] .prop-std-rest > .prop-field-label:not([id])' }, /* 승격 다리 표준 절(9f831c69 · 미카사) — 47 자간 = letter-spacing 줄 · 줄 이름표 = bn2-line-pick 줄(옛 special:Typography) */
        fill: { 'color-top:0-0': 'bn2-bg-color', 'color-top:end': 'bn2-fill-eye', 'color-top:end2': 'bn2-fill-remove' },
        appearance: { corners: '.ui-appearance' },
        template: TPL_SEC,
      },
      exc: {
        ...skipBut(['position', 'layout', 'typography', 'fill', 'appearance', 'template']),
        position: { notes: omits({ 'alignment:0-0 · alignment:end': '배너 자리는 섹션 흐름이 정함 — 여기 X/Y 는 글 상자 자리', 'rotation:0-0~0-3': '배너는 돌릴 수 없음' }), note: ROT_NOTE },
        typography: { skipWhy: { 'line-height:0-0': '배너 렌더러는 글꼴·굵기·크기·자간만 읽음(줄 높이 기능 없음 · frame.js 47 OMIT)' }, notes: [OM_TYPO_HEAD, OMIT('text-style:0-0 · line-height:0-0', '배너 렌더러는 글꼴·굵기·크기·자간만 읽음')], note: '판정 9 (가) 반영 중 · 시험 전 — 이 패널은 밑줄 카드(ul-row) 안 그림 = 해당 없음 · 줄마다 Typography = 값 배열로 한 칸에 차례로(BN2) · 줄 이름표 «#n» = rest', keepRest: ['.prop-section[data-sec="typography"] :is(.prop-sec-body, .prop-std-rest) > .prop-field-label:has(+ .prop-field-label)'] },
        /* bn2-ratio = 늘 막힌 사슬(prop-banner02.js:242 chain.blocked 늘 · wireLayoutSection 에 chain 안 넘김 = 듣는 이 0) → kind 로 못 옮김(산 칸 아님) · 숨은 칸으로 걷음(id 남음) · 남은 W/H 빈 껍데기도 */
        layout: { drop: ['bn2-ratio', ...RATIO_HUSK], notes: [OMIT('dimensions:end(비율 사슬 bn2-ratio)', '배너02 사슬은 늘 막힘·배선 없음 — 산 칸으로 쓰려면 prop-banner02.js 가 chain 배선(wireLayoutSection chain)을 줘야 함 · kind 문서 줄도 없음(카탈로그 d955b8d)'), OMIT('indiv-pad:0-0 · clip-content:0-0 · gap:0-0 · gap:0-1', '배너02 패널에 패딩·자르기·간격 칸 없음'), OMIT('exclude-padding:0-0(_bn2CanFullBleed 거짓일 때만)', '패딩 제외를 못 쓰는 판 — 칸 마크업 0 · 쓸 수 있는 판은 다리 산 칸')] },
        fill: { drop: [] /* 승격 다리 — bn2-fill-remove = color-top:end2(산 − · prop-banner02.js:256) */, notes: [FILL_RM_NOTE, OM_FILL_TB, OMIT('cvar:0-0', '배너02 칠엔 색 변수 칩 없음')] },
        content: { skip: ['data-line-kind', 'data-line-gap', 'bn2-line'] },   /* 줄 안 칸(종류·여백위·글자색) = 줄 덩이(bn2-line-head)째 따라옴 */
            },
    },
    {
      sel: '.zoom-block', p: 'zm', block: '68', compDoc: 'section-component-68@main',
      sec: {
        kind: { 'zm-shape:0-0': 'zm-shape' }, /* 승격 다리(promo-bridge-keys 488efc8c · 미카사) — 68 새 문서 kind 에 zm-tx-on 줄 없음 */
        content: { 'zm-img-btn:0-0': 'zm-img-btn', 'zm-img-clear:0-0': 'zm-img-clear', 'zm-img-drop:0-0': 'zm-img-drop' }, /* 승격 다리(promo-bridge-keys 488efc8c · 미카사) — zm-img-btn 끝 칸 없음 · 지움 = 제 줄 zm-img-clear */
        'special:Handles': { 'zm-ab-reset:0-0': 'zm-ab-reset' },
        size: { 'size-one:0-0': 'zm-size-num' }, /* 승격 다리 덧(lost-frame 33fa53b2 · 미카사) — 68 크기 한 칸 = 새 Layout 줄 size-one(prop-zoom.js:145) */   /* 지디 Q7 — 크기 한 칸(= 가로 · 모양이 비율을 정함) · id·범위·배선(wireLayoutSection w) 그대로 */
        position: rot('zm-rot-num', 'zm-rot-90', 'zm-flip-h', 'zm-flip-v'),
        typography: { 'msp-font-size:0-0': 'zm-typo-size-number', 'text-alignment-h:0-0': 'zm-txa-group', 'zm-tx-on:0-0': 'zm-tx-on' }, /* 승격 다리 표준 절(9f831c69 · 미카사) — 68 글자 층 켬끔 = 새 Typography 줄 zm-tx-on */   /* G1 std6 68(대성 인계 v2) — 크기 = 72 와 같은 Font size 줄(카탈로그 2e1b01b) */
        fill: { 'color-top:0-0': ['zm-fill-color', 'zm-fillstd-add'], 'color-top:end': 'zm-fillstd-eye', 'color-top:end2': 'zm-fillstd-remove', 'zm-txc:0-0': 'zm-txc-color' },   /* U403 blk — 눈 = prop-zoom.js:363 · 글자 색 = Fill color-text(prop-zoom.js:186-189 · 앱도 Fill 절) */
        appearance: { 'opacity:0-0': '.ui-appearance' },   /* U403 blk — Opacity 만인 줄 통째(prop-zoom.js:145) · 승격 다리 표준 절 = 새 줄 opacity */
        stroke: { 'stroke-sides': 'zm-bd-fields' },
        effects: { 'zm-fx-zoom': 'zm-fx-zoom', 'zm-drop-level:0-0': 'zm-drop-group' },   /* G1 std6 68 — Zoom effect = 접는 덩이 줄 통째(⚙ 가 몸을 여닫아 줄마다 떼면 빈 몸 · 35 연결선 병) · 그림자 앞 */
        template: TPL_SEC,
      },
      exc: {
        ...skipBut(['position', 'layout', 'typography', 'fill', 'stroke', 'appearance', 'effects', 'template']),
        layout: { notes: [OMIT('dimensions:0-1 · dimensions:end', '줌 높이·비율은 모양(zm-shape)이 정함 — 크기 한 칸만'), OMIT('indiv-pad:0-0 · gap:0-0 · gap:0-1 · exclude-padding:0-0 · clip-content:0-0', '줌 패널에 패딩·간격·패딩 제외·자르기 칸 없음')] },
        position: { stateWhy: { position: '줌은 늘 떠 있어요 — X/Y 줄을 안 그려요(prop-zoom.js:142 xy: false)' }, notes: [OMIT('alignment:0-0 · alignment:end · position:0-0 · position:0-1', '줌은 늘 떠 있음 — 자리는 캔버스에서 끎(xy:false · IAL 없음)')] },
        typography: { drop: ['[id="zm-txa-row"] > .prop-label'] /* G1 std6 68 — 정렬 칸(zm-txa-group)이 표준 줄로 간 뒤 홀로 남는 옛 «정렬» 이름표 = 보관함(35 stb-connector-style-row 꼴 · 줄 id = prop-zoom.js 켬만) */, notes: [OMIT('font:0-0 · weight-size:0-0 · text-style:0-0 · line-height:0-0 · line-height:0-1', '줌 글자는 크기·정렬만 받음'), OMIT('Typography 머리 끝 더미(lorem)·번호(style-code)', '줌 Typography 는 prop-text 패널 아님(prop-zoom.js:147-182 · zm-tx-on) — 글 더미·번호 할 일 없음 (U403-D3-TYPOHEAD a5d00f27 261227) · 단추 0')] },
        fill: { drop: [] /* 승격 다리 — zm-fillstd-remove = color-top:end2(산 − · prop-zoom.js:186) */, stateWhy: { 'color-top:end': '칠 없음(체커 모양)이면 눈 없음 — 칠 ＋ 누르면 색 줄과 눈이 생김(prop-zoom.js:185 on: !isChecker · _fill-section.js 눈 = 칠 겹 안)' }, notes: [FILL_RM_NOTE, OMIT('color-bg:0-0·end · color-text:end', '줌 바탕 = color 줄 · 글자 색엔 눈 없음(prop-zoom.js:186-189)'),  OMIT('cvar:0-0', '줌 칠엔 색 변수 칩 없음')] },
        appearance: { notes: [OMIT('corners:0-0', '줌 Appearance 는 Opacity 만(모양은 Type 띠 zm-shape)')] },
        stroke: { skipReady: ['stroke-sides'], note: SIDES_NOTE },
        content: { keepOld: ['zm-img-drop'] },   /* 예외 = 드롭존 옛 몸 그대로(8910 68#2 exception) */
        /* 막힌 ＋(zm-fx-add-btn · prop-zoom.js:245 fxAddOffHTML disabled · 효과는 늘 다 있음 = 켜고 끄기는 각 줄) = 보관함(asset.js:102 꼴) · CTGTB4 68 effects 있음 = 카탈로그 not 아님 */
        effects: { drop: ['zm-fx-add-btn'], note: FX_NOTE },
            },
    },
    {
      sel: '.frame-block[data-buzz="1"]', p: 'ss', block: '39', compDoc: 'section-component-39@main',
      sec: { ...FRAME_SEC, ...BUZZ_COMP }, exc: { ...FRAME_EXC(FRAME_HAS), gif: GIF_NONE_39, fill: { ...FRAME_EXC(FRAME_HAS).fill, drop: [...FRAME_EXC(FRAME_HAS).fill.drop, BUZZ_BG_HUSK], notes: [...FRAME_EXC(FRAME_HAS).fill.notes, 'bg-img 안 함 — 그림 = Fill 색 고르개 그림 탭 (지디 261227)'] }, ...BUZZ_COMPX },
    },
    {
      sel: '.frame-block[data-banner-preset]', p: 'ss', block: '48', compDoc: 'section-component-48@main',
      sec: { ...FRAME_SEC, ...BANNER_COMP }, exc: { ...FRAME_EXC(FRAME_HAS), ...BANNER_COMPX(false) },
    },
    /* 승격 뒤 첫 묶음(x:cardList 절 차례 · 지디 판 (가2) «끔 앱 차례 = Card 앞 · Background 뒤 · 표준 꼴 지킴») — 카드 목록 호스트(cardlist-block.js:4) = 아래 ng 항목 그대로 + exc.gatherSkip(대성 엔진 cbba3a5bd · apply.js 모음에서 Background 뺌 = 앱 자리 그대로) · pick 첫 맞음(apply.js:66)이라 ng 항목 앞 */
    {
      sel: '.frame-block.cardlist-block[data-layout="grid"]', p: 'ss', block: 'ng', compDoc: 'section-component-ng@main',
      sec: { ...FRAME_GRID_SEC, ...NG_COMP }, exc: { ...FRAME_EXC([...FRAME_HAS, 'gif']), export: EXPORT_NONE_NG, ...NG_COMPX, gatherSkip: ['special:Background'] },
    },
    {
      sel: '.frame-block[data-layout="grid"]', p: 'ss', block: 'ng', compDoc: 'section-component-ng@main',
      sec: { ...FRAME_GRID_SEC, ...NG_COMP }, exc: { ...FRAME_EXC([...FRAME_HAS, 'gif']), export: EXPORT_NONE_NG, ...NG_COMPX },
    },
    /* 칸·안쪽 틀(새 그리드 칸 ngc · 배너 안쪽 48 · 슬라이드 칸 42) — Design 다리는 아래 일반 프레임과 같음(FRAME_SEC · 꽉 참이면 스택 Gap 까닭) · Component 문서만 그 블럭 것 */
    ...[['.frame-block[data-grid-cell="true"]', 'ngc', NGC_COMP, {}, 'ngc', { ...FRAME_SEC, template: {} /* 죽은 열쇠 걷음 — ngc template 넷 · template 줄 넷 다 not ngc(A sections.js) */ }], ['.frame-block[data-banner-preset] > .frame-block', 'bannerFrame', BANNER_INNER_COMP, BANNER_COMPX(true), 'x:bannerFrame', FRAME_SEC_OLD, true], ['.frame-block[data-sld-cell="1"]', 'slideCell', SLD_CELL_COMP, SLD_CELL_COMPX, 'x:slideCell', FRAME_SEC_CELL(), true]].flatMap(([sel, nn, sec, exc, blk = nn, base = FRAME_SEC, oldFill = false]) => [   /* blk = blkOf 열쇠(대성 판 · ccc4cdb06) — 안쪽 틀·슬라이드 칸은 바깥 블럭 only 를 안 받음 */
      { sel: `${sel}[data-full-width="true"]`, p: 'ss', block: blk, compDoc: `section-component-${nn}@main`, sec: { ...base, ...sec }, exc: { ...FRAME_EXC(FRAME_HAS, false, STACK_GAP_DIMS, oldFill), ...exc } },
      { sel, p: 'ss', block: blk, compDoc: `section-component-${nn}@main`, sec: { ...base, ...sec }, exc: { ...FRAME_EXC(FRAME_HAS, false, undefined, oldFill), ...exc } },
    ]),
    {
      sel: '.frame-block[data-full-width="true"]', p: 'ss', block: '28', compDoc: 'section-component-28@main',
      sec: { ...FRAME_SEC, ...FRAME_COMP }, exc: { ...FRAME_EXC(FRAME_HAS, false, STACK_GAP_DIMS), kind: RATIO_KIND() },
    },
    {
      sel: '.frame-block', p: 'ss', block: '28', compDoc: 'section-component-28@main',
      sec: { ...FRAME_SEC, ...FRAME_COMP }, exc: { ...FRAME_EXC(FRAME_HAS, false), kind: RATIO_KIND() },
    },
  ],
};
