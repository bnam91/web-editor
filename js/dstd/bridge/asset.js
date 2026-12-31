/* asset 묶음 다리 — 계약 v2(js/dstd/apply.js · bridge.js 머리말) · 손으로 씀(대성 261223 Generator · 옛 생성 초안 갈음)
 * 근거 = 조사 /Users/a1/rp-serve/catalog/docs/dstd/g1~g8.json(블럭 → 절 → fields verdict a|b|c · std_missing) + 패널 코드 id(js/props/prop-*.js · _*-section.js)
 * 블럭 갈래: 14~19 = 에셋 패널 한 벌(prop-asset.js) — 14~18 은 DOM 으로 못 가름(style 크기만 다름) → 한 항목 · 19 로고 = data-preset="logo"
 *            57·58 = 목업 한 벌 · 69·69m = 벡터 한 벌(다색 = 색 줄 vb-g<k> → rest) · 67 그라데이션 · 20 원 아이콘 · 21 Iconify
 * 절 key = 앱 data-sec(sec) · exc 열쇠 = 문서 절(size·padding → layout · apply DOC_OF)
 * 모듈 줄(stroke-sides·corners·indiv-pad·effects) 못 받음 = skip '<rid>'(까닭은 note)
 * 판정(현빈 261223 · 10 다 (가) · docs/dstd/DECISIONS-10-261223.md) = 고친 줄 note «판정 N (가) 반영 중 · 시험 전»
 * 3차: effects 줄 = 효과 고르개 #<p>-fx-add(새 블럭엔 #<p>-fx-list 없음 · 고르개+목록 감싼 상자는 공용 fxSectionParts 에 없음 → 목록은 rest)
 * 4차(261223): Appearance corners 줄 통째 = 앱 .ui-appearance 덩어리(Opacity·Radius·모서리 한 덩이 · 옛 asset-r-number 감싸개만 / 나머지 skip → Opacity 가 rest 로 갈라짐)
 * v2.1(2차): exc size·padding → layout 한 열쇠 · template 다리 걷음 · Selection 색(판정 1 (가) · card·chart 몫) = Component 탭(special) 색 칸은 다리 안 걸고 그대로 — 이 묶음 special 에 색 칸 없음 */

/* 꺼진 칸 0(지디 261227) — 그 블럭에서 일 안 하는 칸 = skip(줄 또는 칸 열쇠) · 앱이 늘 막아 그리는 칸 = drop(보관함 · 노드·배선 남김) · 상태 칸(노드 없을 때) = 빈 칸 · 까닭 = exceptions/asset.js notes */
const pos = (p, extra = {}) => ({
  'position:0-0': `${p}-x-number`,
  'position:0-1': `${p}-y-number`,
  'rotation:0-0': extra.rot || `${p}-rot-number`,
  'rotation:0-1': extra.r90 || `${p}-rot-90`,
  'rotation:0-2': extra.fh || `${p}-flip-h`,
  'rotation:0-3': extra.fv || `${p}-flip-v`,
  ...(extra.align ? { 'alignment:0-0': `[data-float-align-row]:has(> #${extra.align}), #${extra.align}:not([data-float-align-row] > *)` } : {}),
});
const APPEAR = { corners: '.ui-appearance' };
const POS_SKIP = { skip: ['alignment:end'] };
const LAY_SKIP = ['dimensions:end', 'gap'];
const PAD_NA = '.ui-lay-slot[data-slot="pad"]';   /* 에셋·Iconify = 앱이 늘 막아 그리는 Padding 덩이(na) */
/* 20·57·69 정렬 6 = 산 단추(흐름 안 부모 기준) · id 없음 → 줄째 선택자 · 글 정렬 사슬은 글 없는 블럭에서 늘 막힘 → 안 그림 */
const ALIGN6 = { 'alignment:0-0': '[data-float-align-row]' };
/* 흐름 안 정렬 6 = 부모 축이 정함(_helpers.js:489-493 flowCrossAxis · 섹션·세로 쌓기 = 가로 셋 산·세로 셋 막힘 / 가로 줄 flex row = 거꾸로) · 현빈 261124 «흐름 안 = 6칸 disabled+툴팁» · 지디 261227 상태 OK */
const ALIGN6_WHY = { stateWhy: { 'alignment:0-0': '막힌 셋은 부모 흐름 축이 정해요 — 섹션·세로 쌓기 = 세로 셋 막힘 · 가로 줄(flex row) 안 = 가로 셋 막힘(_helpers.js:489-493 flowCrossAxis · 현빈 261124)' } };
const ALIGN_CHAIN_NA = '[data-float-align-row] [data-align-text-chain]';
/* 판정 5 (가) 반영 중 · 시험 전 — Templates 표준 틀(바탕 05fb17bbb · byBlock sec.template 있을 때만) */
const TPL = {
  'template-name:0-0': 'blk-tpl-name',
  'folder:0-0': 'blk-tpl-folder',
  'folder-new:0-0': 'blk-tpl-folder-new-wrap',
  'tags-comma:0-0': 'blk-tpl-tags',
  'save:0-0': 'blk-tpl-save',
};

const ASSET_SEC = {
  position: { ...pos('asset', { align: 'asset-align-group' }) },
  size: { 'dimensions:0-0': 'asset-w-number', 'dimensions:0-1': 'asset-h-number' },
  padding: { 'exclude-padding:0-0': 'asset-padx-toggle', 'clip-content:0-0': 'asset-clip-toggle' },
  fill: { 'asset-fill-kind:0-0': 'asset-fill-kind', 'color-top:0-0': ['asset-bg-hex', 'asset-fill-add'], 'color-top:end': 'asset-fill-eye', 'color-top:end2': 'asset-fill-remove' },   /* fill@dev31 color → color-top(end = 눈 · end2 = − · _fill-section.js:77 {p}-eye·{p}-remove) · 칠 종류 = 시안 asset-fill-kind 줄(prop-asset.js:142) · 채움 없음 = 몸 ＋(prop-asset.js canAdd · 탑-b app5) · 있으면 hex — 둘 중 산 것 */
    /* G1 음성 가름 ⑤ — 문서 [0-0,end] ↔ 앱 [0-0] · 눈 = 채움 숨김 켬/끔(CTGTB4 14~19 asset-fill-eye · _fill-section.js:72) · 글 묶음 {p}-fill-eye 와 같은 꼴 */
  stroke: { 'stroke-sides': 'asset-stroke-controls' },
  appearance: { corners: '.ui-appearance' },
  effects: { effects: ['asset-fx-add', 'asset-fx-list'] },   /* 효과 줄 = 모듈 첫 줄(고르개) + 카드 목록(effects-registry.js:97·100 · shape.js:31 꼴 · 지디 261227 음성 = 목록 rest) */
  gif: { 'create-gif:0-0': 'open-anim-btn' },
  template: TPL,
};
/* Component 절(카탈로그 section-component-NN@main · 머리 줄 state = 앱 data-sec-state) — 다리 = 앱 id(노드째) · 덮개 = 문서 줄 rid */
const RATIO_COMP = { 'asset-ratio:end': 'asset-ratio' };   /* 비율 사슬 = Component kind 줄 끝 칸(D4c 660012c · 지디 261227 «잃는 기능 → Component» · prop-asset.js:375) */
const TYPE6 = {   /* 14~19 Type = 시안 두 줄 셋씩(component-1N@dev36 prop-type-group · -2 · 지디 261231 ①) ↔ 앱 .prop-type-group 하나에 단추 여섯(prop-asset.js:225-232 · 배선 = 패널 통째 .prop-preset-btn :390·:496 → 단추째 옮겨도 그대로) */
  'prop-type-group:0-0': '[data-sec-state="kind"] .prop-preset-btn[data-h="780"]:not([data-preset])', 'prop-type-group:0-1': '[data-sec-state="kind"] .prop-preset-btn[data-h="860"]:not([data-preset])', 'prop-type-group:0-2': '[data-sec-state="kind"] .prop-preset-btn[data-h="1032"]:not([data-preset])',
  'prop-type-group-2:0-0': '[data-sec-state="kind"] .prop-preset-btn[data-h="575"]:not([data-preset])', 'prop-type-group-2:0-1': '[data-sec-state="kind"] .prop-preset-btn[data-preset="logo"]', 'prop-type-group-2:0-2': '[data-sec-state="kind"] .prop-preset-btn[data-preset="a4"]',
};
const LOGO_COMP = {
  kind: { ...TYPE6, ...RATIO_COMP },
  /* 판 ⓓ(지디 261225) = 앱 따라 두 줄 replace·remove · 옛 줄 asset-upload-btn = 시안 @dev36 에서 걷힘(앱 빈 에셋 Content 0 · prop-asset.js:169) → 열쇠 걷음 */
  content: { 'asset-fit-group:0-0': 'asset-fit-group', 'asset-pos-btn:0-0': 'asset-pos-btn', 'asset-replace-btn:0-0': 'asset-replace-btn', 'asset-remove-btn:0-0': 'asset-remove-btn' },
  'special:Trim': { 'vtrim-range:0-0': 'vtrim-range' },
  'special:Collab': {
    'asset-collab-toggle:0-0': 'asset-collab-toggle', 'asset-collab-count-num:0-0': 'asset-collab-count-num', 'asset-collab-xcolor-color:0-0': 'asset-collab-xcolor-hex',
    'asset-collab-xsize-num:0-0': 'asset-collab-xsize-num', 'asset-collab-gap-num:0-0': 'asset-collab-gap-num',
    /* 판 ⓒ = 8910 표에 없음 · 잃지 않게 둠 — 로고 k 줄(k = 2..COLLAB_MAX 3 · 단추 id 없음 → data-collab-* 선택자) */
    'asset-collab-logo-2:0-0': '[data-collab-upload="2"]', 'asset-collab-logo-2:0-1': '[data-collab-remove="2"]',
    'asset-collab-logo-3:0-0': '[data-collab-upload="3"]', 'asset-collab-logo-3:0-1': '[data-collab-remove="3"]',
  },
};
const LOGO_COMP_EXC = {
  'special:Trim': { keepOld: ['vtrim-range'] },
  'special:Collab': { stateWhy: { 'asset-collab-logo-2:0-0': '로고 개수가 2 이상일 때만(prop-asset.js:180 k ≤ cp.n)', 'asset-collab-logo-2:0-1': '로고 개수가 2 이상일 때만(prop-asset.js:180 k ≤ cp.n)', 'asset-collab-logo-3:0-0': '로고 개수가 3일 때만(prop-asset.js:180 k ≤ cp.n)', 'asset-collab-logo-3:0-1': '로고 개수가 3일 때만(prop-asset.js:180 k ≤ cp.n)', 'asset-collab-xcolor-color:0-0': '콜라보를 켜면 있어요(prop-asset.js:194 collabOn)' } },
};
const ASSET_EXC = {
  position: { skipWhy: { 'rotation:0-2': '에셋 Position 에 뒤집기 줄 없음(prop-asset.js:237 positionSectionHTML rot 안 넘김 · 기능 0)', 'rotation:0-3': '에셋 Position 에 뒤집기 줄 없음(prop-asset.js:237 positionSectionHTML rot 안 넘김 · 기능 0)' }, skip: ['alignment:end', 'rotation:0-2', 'rotation:0-3'], drop: ['{p}-flip-h', '{p}-flip-v'] },
  layout: { skip: ['indiv-pad', ...LAY_SKIP], drop: [PAD_NA] },
  fill: { skip: ['cvar'], drop: ['{p}-fill-color-chips', '{p}-img-fill-color-chips'] },   /* 칠 종류·그림 칠 줄 = Design Fill(8910 CTGTB4 14~19 · Component 칸 없음) — comp 걷음 */
  stroke: { drop: ['{p}-stroke-sides'] },
};

const VB69 = {
  sel: '.vector-block', blocks: ['69', '69m'], block: '69,69m', p: 'vb', compDoc: 'section-component-69@main',   /* 새 문서 69·69m(D4c b1e5a25 · 같은 지문) = kind 머리 + 비율 사슬 한 줄 */
  sec: {
    /* 69 시안 @dev37 머리 = content(kind 줄 걷힘) — 비율 사슬 = layout dimensions:end(prop-vector.js:128) · 펜 칸 둘 = Content */
    content: { 'vb-pen-edit:0-0': 'vb-pen-edit', 'pen-fill:0-0': 'vb-pen-fill' },   /* prop-vector.js:90 · :94 checkHTML · color-n = 시안 @dev38 에서 걷힘(앱 칸 없음) */
    position: { ...pos('vb', { rot: 'vb-rotate-deg', r90: 'vb-rotate-90' }), ...ALIGN6 },
    fill: { 'color-top:0-0': ['.ui-fill [id="vb-hex"]', 'vb-g0-hex'], 'color-top:end': 'vb-fill-eye', 'color-top:end2': 'vb-fill-remove' },   /* vb-hex = 펜이면 Stroke 색(prop-vector.js:99 colorId vb) → .ui-fill 안만 · 눈·− = 막힌 채(hiddenWhy 기본 · _VB_RM_WHY) */   /* 69m 다색 = 색 1(vb-g0) 이 겹 줄(prop-vector.js:7 · :25 idPrefix vb-g<k>) · 색 2… = rest(부위 줄 수 = 색 수 · 문서 part-color 한 줄) · 지디 261227 고칠 것 198 (a) */
    size: { 'dimensions:0-0': 'vb-w', 'dimensions:0-1': 'vb-h', 'dimensions:end': 'vb-ratio' },
    appearance: APPEAR,
    /* stroke@dev28 69 = 색 · 위치|굵기 — 펜/선 = 색 vb-hex·굵기 vb-stroke-w-num · 가져온 SVG 외곽선 = vb-stroke-color-hex·vb-stroke-align(막힘)·vb-stroke-width(prop-vector.js:99·102 · _stroke-section.js:51-54) */
    stroke: { 'stroke-color:0-0': ['vb-stroke-color-hex', '.ui-stroke [id="vb-hex"]'], 'stroke-pos-weight:0-0': 'vb-stroke-align', 'stroke-pos-weight:0-1': ['vb-stroke-w-num', 'vb-stroke-width'], 'stroke-pos-weight:end': ['vb-stroke-more', 'vb-stroke-pop'] /* ⫶ 설정 = 펜/선 벡터만(prop-vector.js:99-100 · 대성 lost-2) */ },
    effects: { effects: ['vb-fx-add', 'vb-fx-list'] },   /* 위 에셋과 같은 꼴 */
    template: TPL,
  },
  exc: {
    position: { ...POS_SKIP, ...ALIGN6_WHY, drop: [ALIGN_CHAIN_NA] },
    content: { stateWhy: { 'pen-fill:0-0': 'Draw a closed path with the pen first' } },   /* 닫힌 펜 패스만(prop-vector.js:93 hasPen && penClosed · 대성 낱말 261231) */
    fill: { skip: ['cvar'] },   /* 눈·− = 시안 칸 있음 → 막힌 채 꽂음(drop 걷음 · 대성 261231) */   /* 69·69m 색 무리별 줄(vb-gK-*) = Design Fill(8910 CTGTB4 69 #5 · Component 칸 없음) — comp 걷음 */
    layout: { skip: ['indiv-pad', 'exclude-padding', 'clip-content', 'gap'] },   /* dimensions:end = 비율 사슬이 받음 */
  },
  note: ['69m 다색 = 색 줄 vb-g<k>-* → rest(vb-hex 없음)', '선 = stroke@dev28 색·위치|굵기 칸 · ⫶ 설정(vb-stroke-more·-pop) = stroke-pos-weight:end', 'Gap = 자식 없음 → 줄 skip(꺼진 칸 0)'],
};
/* 69m 다색 몸(지디 261227 (가)) — 표 = block._dstdVecMulti(JS 속성 · prop-vector.js:53 탑-b · DOM 0 = 저장·내보내기·복사 안 샘) · pick when(apply.js:66) · 단색 몸 앞 · 색 2 = part-color 칸 0-0 = vb-g1-hex(color:0-0 vb-g0-hex 와 같은 꼴 · e5 «줄 통째 비율 잃음» 고침 · 탑 blk54 fix73) */
const VB69M_MULTI = { ...VB69, blocks: ['69m'], block: '69m', when: (b) => b._dstdVecMulti === true, sec: { ...VB69.sec, fill: { 'color-top:0-0': 'vb-g0-hex', 'color-top:end': '.ui-fill-layer[data-fill-index="0"] .ui-f-row > button.ui-fill-btn:nth-of-type(1)', 'color-top:end2': '.ui-fill-layer[data-fill-index="0"] .ui-f-row > button.ui-fill-btn:nth-of-type(2)', 'part-color:0-0': 'vb-g1-hex', 'part-color:end': '.ui-fill-layer[data-fill-index="1"] .ui-f-row > button.ui-fill-btn:nth-of-type(1)', 'part-color:end2': '.ui-fill-layer[data-fill-index="1"] .ui-f-row > button.ui-fill-btn:nth-of-type(2)' } } };   /* 눈·− = 제 무리 층(data-fill-index · prop-vector.js:26-31 = 한 .ui-fill 안 층 여럿 · 둘째부터 id 걷힘) 의 단추 1·2(_fill-section.js:77 눈 → −) — 옛 .ui-fill:has(vb-gK-hex) 는 0-0 이 색 칸을 먼저 옮겨 안 맞음 = 눈·− 딴 줄(dry8 미카사 · 지디 막음) */

export default {
  p: 'asset',
  blocks: ['17', '57', '67', '69', '18', '58', '69m', '19', '20', '21', '14', '15', '16'],
  /* 묶음 공통 비움 — template·export 절 = 첫 판 옛 몸(계약 v2.1 F · 다리 안 걸림) */
  sec: {},
  byBlock: [
    {
      sel: '.asset-block[data-preset="logo"]', blocks: ['19'], p: 'asset', compDoc: 'section-component-19@main', sec: { ...ASSET_SEC, ...LOGO_COMP }, exc: { ...ASSET_EXC, ...LOGO_COMP_EXC },
      note: ['Templates = 판정 5 (가) 반영 중 · 시험 전 — 표준 틀(TPL)', 'Gap = 자식 없음 → 줄 skip(꺼진 칸 0)', '면별 굵기 = 판정 8 (가) 반영 중 · 시험 전 — 선 몸(asset-stroke-controls) 다리 · 덩이 asset-stroke-sides = drop(hidden + data-std-drop)'],
    },
    {
      sel: '.asset-block', blocks: ['14', '15', '16', '17', '18'], block: '14,15,16,17,18', p: 'asset', compDoc: 'section-component-14@main', sec: { ...ASSET_SEC, kind: { ...TYPE6, ...RATIO_COMP } }, exc: ASSET_EXC,   /* 문서 14~18 = 같은 지문(1214790f) → 14 한 벌 */
      note: ['14~18 = 같은 패널 · DOM 가름 없음(크기만) — 조사 c 수가 블럭마다 달라도 다리는 한 벌'],
    },
    {
      sel: '.mockup-block', blocks: ['57', '58'], p: 'mkp', compDoc: 'section-component-57@main',
      sec: {
        kind: { 'mkp-device-select:0-0': 'mkp-device-select' },
        content: { 'mkp-sec-id-input:0-0': 'mkp-sec-id-input', 'mkp-sec-id-input:0-1': 'mkp-capture-btn' /* 가져오기 = 섹션 줄 둘째 칸(component-57@dev36 · prop-mockup.js:54) */, 'mkp-toggle-sec-btn:0-0': 'mkp-toggle-sec-btn', 'mkp-upload-btn:0-0': 'mkp-upload-btn' },   /* upload = 판 ⓒ(8910 표에 없음 · 잃지 않게) */
        position: { ...pos('mkp'), ...ALIGN6 },
        size: { 'dimensions-w:0-0': 'mkp-width-number' },   /* layout@dev29 57 = 한 칸 dimensions-w */
        appearance: APPEAR,
        effects: { 'fx-shadow-level:0-0': 'mkp-shadow-group' },   /* effects@dev29 57 fx-shadow-level(None·Soft·Strong · prop-mockup.js:67) */   /* 줄 통째 → 칸 열쇠(50 icd-fx-shadow · 41 crt-fx-shadow 꼴 · 지디 261227 198 (a)) */
        template: TPL,
      },
      exc: {
        position: { ...POS_SKIP, ...ALIGN6_WHY, drop: [ALIGN_CHAIN_NA] },
        layout: { skip: ['indiv-pad', 'exclude-padding', 'clip-content', 'dimensions:0-1', ...LAY_SKIP] },
        content: { stateWhy: { 'mkp-toggle-sec-btn:0-0': '섹션을 이을 때만 숨기기/보이기 단추(prop-mockup.js:56-61 sourceSec · 탑 양성 · 지디 261227 ②)' } },
        effects: { drop: ['{p}-fx-add-btn', '{p}-fx-shadow'] },   /* mkp-fx-shadow = 단추 묶음 옮긴 뒤 남는 효과 줄 껍데기(prop-mockup.js:66 · 50 꼴) */
      },
      note: ['그림자 3단 = 판정 4 (가) 반영 중 · 시험 전 — 모듈 안 줄 effects/shadow-preset = #mkp-shadow-group(None·Soft·Strong)', 'Gap = 자식 없음 → 줄 skip(꺼진 칸 0)', 'Effects 머리 막힌 ＋(mkp-fx-add-btn) = 보관함'],
    },
    {
      sel: '.gradient-block', blocks: ['67'], p: 'grad', compDoc: 'section-component-67@main',
      sec: {
        kind: { 'grad-style:0-0': 'grad-style' },
        fill: { 'color-top:0-0': 'grad-fill-hex' /* 눈·− = 깃발 켬 noEnds(prop-gradient.js:89) → 노드 0 · 시안 칸 비움 */, 'grad-stops': '[data-slot-kind="gradient-stops"]', 'grad-direction': 'grad-dir-row' /* ⑩ 방향 = Design fill(정지점 뒤 · 카탈로그 80fafc9) · 줄째(#grad-dir-row 배선이 display 켬·끔) */ },
        template: TPL,
        size: { 'dimensions:0-0': 'grad-width-num', 'dimensions:0-1': 'grad-height-num', 'dimensions:end': 'grad-ratio' /* layout@dev29 67 dimensions 끝 칸 · ⑩ 비율 사슬 = Design layout(dimensions 뒤 · 카탈로그 80fafc9 · prop-gradient.js:423) */ },
        appearance: APPEAR,
      },
      exc: {
        fill: { skip: ['cvar'] },
        layout: { skip: ['indiv-pad', 'exclude-padding', 'clip-content', 'gap'] },   /* dimensions:end = 비율 사슬이 받음 */
      },
      note: ['Gap = 자식 없음 → 줄 skip(꺼진 칸 0)', 'U403 A5(지디·대성 261227) — 깃발 asset 켜면 늘 막힌 칸 안 그림(prop-gradient.js): Appearance 머리 눈(블럭 보이기 보류) · Fill grad-fill-eye «곧 지원»·grad-fill-remove «칠을 지울 수 없어요»', 'Position 절 없음(늘 떠 있음 · 일부러) — 앱에 절 자체가 없어 skip 불필요'],
    },
    VB69M_MULTI,
    VB69,
    {
      sel: '.icon-circle-block', blocks: ['20'], p: 'icb', compDoc: 'section-component-20@main',
      sec: {
        content: { 'icb-upload-btn:0-0': 'icb-upload-btn', 'icb-replace-btn:0-0': 'icb-replace-btn', 'icb-remove-btn:0-0': 'icb-remove-btn' /* 시안 @dev36 = 따로 줄 셋(prop-icon-circle.js:69-75) */, 'icb-pos-btn:0-0': 'icb-pos-btn', 'icb-clip-toggle:0-0': 'icb-clip-toggle', 'icb-kid-add-kind:0-0': 'icb-kid-add-kind' },
        position: { ...pos('icb'), ...ALIGN6 },
        fill: { 'color-top:0-0': ['icb-bg-hex', 'icb-fill-add'], 'color-top:end': 'icb-fill-eye', 'color-top:end2': 'icb-fill-remove' },   /* 채움 없음 = 몸 ＋(14~19 꼴 · 지디 261227 ⓔ2 · 앱 한 줄 탑-b) */
        stroke: { 'stroke-sides': '.ui-stroke' },
        size: { 'dimensions-w:0-0': 'icb-size-number' },
        layout: { 'pad-x:0-0': 'icb-padx-number' },   /* layout@dev29 20 pad-x 한 칸 — 가로 배치만 일함 · 세로 = 앱이 막아 그림(xWhy · prop-icon-circle.js:62) = 막힌 채 꽂음 */
        template: TPL,
        appearance: APPEAR,
      },
      exc: {
        position: { ...POS_SKIP, ...ALIGN6_WHY, drop: [ALIGN_CHAIN_NA] },
        content: { drop: ['icb-kids-section'] },
        fill: { stateWhy: { 'color-top:end': '채움이 있을 때만 눈이 있어요 — 채움 없음 = 몸 ＋(prop-icon-circle.js:89 on: _fillOn · _fill-section.js:75 · 지디 261227 ⓔ2)' }, skip: ['cvar'] },   /* 빈 원(채움 끔 = icb-bg-hex 없음) = 색 줄 빈 칸 + 머리 ＋ 길 그대로(8910 blk 20 · W4 K11) */
        layout: { skip: ['dimensions:0-1', 'exclude-padding', 'clip-content', ...LAY_SKIP] },
      },
      note: ['선 몸 = .ui-stroke 선택자 → stroke-sides 줄', 'Gap = 자식 없음 → 줄 skip(꺼진 칸 0)'],
    },
    {
      sel: '.icon-block', blocks: ['21'], p: 'icn', compDoc: 'section-component-21@main',
      sec: {
        content: { 'icn-replace-btn': ['icn-name-label', 'icn-replace-btn', 'icn-svg-file-btn', 'icn-svg-file-input'] },   /* 시안 줄 «No icon · Replace · Image file» = 앱 한 줄(prop-iconify.js:75-81) → 줄째(대성 promo-bridge-lost-2 42e0141c) */
        'special:Library': {
          'icn-preset-cat:0-0': 'icn-preset-cat', 'icn-preset-cat:0-1': 'icn-preset-new-cat-btn' /* mol-select-btn ＋ 칸 */, 'icn-preset-newcat-input': 'icn-preset-newcat-row',
          'icn-preset-grid:0-0': 'icn-preset-grid', 'icn-preset-save-btn:0-0': 'icn-preset-save-btn', 'icn-preset-save-input': 'icn-preset-save-row',
          'icn-open-modal-btn:0-0': 'icn-open-modal-btn',   /* 판 ⓒ — 8910 표에 없음 · 잃지 않게(Iconify 창 = 교체와 다른 길) */
        },
        position: pos('icn', { align: 'icn-align-group' }),
        fill: { 'color-top:0-0': 'icn-color-hex', 'color-top:end': 'icn-fill-eye', 'color-top:end2': 'icn-fill-remove' },
        stroke: { 'stroke-weight:0-0': 'icn-stroke-w-number' },   /* stroke@dev28 21 = 굵기 한 칸(prop-iconify.js:107 noColor·noAlign) */
        size: { 'dimensions-w:0-0': 'icn-size-number' },
        template: TPL,
        appearance: APPEAR,
      },
      exc: {
        position: POS_SKIP,
        fill: { skip: ['cvar'] },   /* − = 늘 막힘 · 눈 = 모달 안에서만 막힘(prop-iconify.js eyeWhy) → 시안 칸 있음 = 막힌 채 꽂음(drop 걷음 · 대성 261231) */
        layout: { skip: ['indiv-pad', 'dimensions:0-1', 'exclude-padding', 'clip-content', ...LAY_SKIP], drop: [PAD_NA] },
        effects: { skip: ['*'] },
        'special:Library': { keepOld: ['icn-preset-grid'] },   /* ✕ 따로 줄 = 문서에서 걷음(D4 4212e90 · ✕ 는 글 칸 줄째 같이 옮김) */   /* 글 칸·✕ = 한 줄(#icn-preset-*-row · 배선이 줄째 display 를 켜고 끔) → 글 칸 줄 통째 · ✕ 줄 = 문서만(catfix) */
      },
      note: ['Fill = 아이콘 색(icn-color-hex) = 판정 2 (가) 반영 중 · 시험 전 — 표준 Fill 색 줄 = 주 색 다리', 'effects = 판정 6 (가) 반영 중 · 시험 전 — skip * · 옛 layout 절(흐름 정렬) = v2.1 A 로 Layout 한 절에 묶여 몸은 rest', '선 = stroke@dev28 굵기 한 칸(icn-stroke-w-number)', 'Gap = 자식 없음 → 줄 skip(꺼진 칸 0)'],
    },
  ],
};
