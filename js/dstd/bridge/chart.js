/* 묶음 chart 다리(계약 v2) — 첫 판 = tools/dstd-gen.mjs 초안 · 이 판 = Generator 손(조사 g5·g6·g7·g8 · 블럭 29·37·30·55·32)
 * 묶음 공통 sec = 없음(template·export 절 = 첫 판 옛 몸 · 계약 v2.1) · 모두 byBlock · 판정 대기 줄 = exc notes «현빈 261223 확정(추천대로)»
 * 55 듀오 = 옛 저장본 .duo-block(읽을 때 .grid-block 으로 승격) — 새로 넣은 듀오는 29 항목을 탄다(DOM 으로 못 가름) */
const ROT = { 'rotation:0-0': '이 블럭은 회전이 없어요', 'rotation:0-1': '이 블럭은 회전이 없어요', 'rotation:0-2': '이 블럭은 회전이 없어요', 'rotation:0-3': '이 블럭은 회전이 없어요' };
const ROT_NOTE = '현빈 261223 확정(추천대로) ⑩ 회전 없는 블럭 회전 줄 = dim(까닭)';
const NO = 'Not available for this block';   /* rp f3 · 지디 판 (a) · 대성 낱말 0fe56568 12줄(misc 39c8e1b65 와 같은 글) · 다리 = 켬 패널만 → 끔 바이트 0 */
const GAP_MISS = { 'gap-1:0-0': '열·줄이 하나면 그 간격이 없어요' };
const SIDES_NOTE = '판정 8 (가) 반영 중 · 시험 전 · 이 블럭 Stroke 는 면별 굵기 덩이({p}-stroke-sides · sidesSlotHTML)를 안 그림(strokeSectionHTML 에 sides 안 넘김) → skip 할 덩이 없음 · stroke-sides 줄 = stroke 몸 통째';
const FILL2 = '판정 2 (고쳐 씀 · 현빈 261223) 반영 중 · 시험 전 · Fill 이 글자색인 블럭 = 라벨 색 줄 «Text»(color-text · mol-fill) · 기본 color 줄 dim';
const FILL_DIM = { 'color:0-0': '이 블럭 색은 아래 Text 줄에서 바꿔요' };
/* 현빈 18961 · 18966 — 37 인포 = 바탕 6ecb8848a 다리 그대로(차례·comp·간격 손 0) · 55 듀오 = 범위 안(29 와 같은 바꿈) */
const GAP_MISS0 = { 'gap:0-0': '열이 하나면 열 간격이 없어요', 'gap:0-1': '줄이 하나고 아래 블럭이 없으면 간격이 없어요' };
const SKIP = { skip: ['*'], notes: ['현빈 261223 확정(추천대로) ⑥ 이 블럭이 안 그리는 절 = skip *'] };

/* 묶음 공용 몫(U403 A5 · 261227) — chart 다섯 블럭 같은 꼴 · G1 뒤 F4 손이 이어받음
 * 흐름 정렬 줄 = 칸 0-0 줄째(가로 셋 + 세로 셋 · R1-012·076) · 끝 칸 = 텍스트 사슬 단추(0-0 줄 안에서 꺼냄)
 * Templates = card 묶음과 같은 칸 열쇠(판정 ⑤ · 줄 열쇠면 덩이째 #blk-tpl-form 이 첫 줄로 감 · apply.js 는 template 다리 있을 때만 표준 줄) · Background 줄 = 블럭 바탕 칠이 없으면 흐림 */
const POS_ALIGN = { 'alignment:0-0': '[data-sec="position"] :is([data-align-target-box], [data-float-align-row])',   /* 55 등 grid-block = 나/자식 상자째(frame.js:27 꼴) — 줄만 옮기면 상자(<template> 만 남음)가 rest 에서 «칸 0» 으로 버려져 자식 토글 0(9/9 e3c7 G4 ③ · d83f 고침만으론 상자 없음) */ 'alignment:end': '[data-align-text-chain]' };
const TPL = { 'template-name:0-0': 'blk-tpl-name', 'folder:0-0': 'blk-tpl-folder', 'folder-new:0-0': 'blk-tpl-folder-new-wrap', 'tags-comma:0-0': 'blk-tpl-tags', 'save:0-0': 'blk-tpl-save' };
const NO_BG = { 'color-bg:0-0': NO, 'color-bg:end': NO };

/* 29·55 Design Layout 차례 = 카탈로그 section-layout 줄 차례(dimensions › indiv-pad › gap › exclude-padding › grd-cellall-* · U403 블럭 판 261227 «줄 차례» · CTGTB4 29#36 Design = 그대로) · 피커(접힌 머리) = 너비 뒤 · 숨은 세로 정렬 = 간격 뒤 · 비율·가로 정렬·＋ 블럭 넣기 = Component(8910 판 고르개 component_v2.6-target · CTGTB4 29#20 · 29#2 · 29#35) */
/* 29·37·55 Fill Background = 블럭 바탕(grd-bbg · 머리 ＋ 로 켬) · Text = 칸 글 몫 · Effects = 블럭 바탕 그림자(grdbb) 또는 원 그림 줄 효과(grdc) · Corner radius = 칸 범위 반경 더함(R1-086) */
const GRID_TXT = '글자색은 칸 안 글을 골라 바꿔요';
const GRID_BG = { 'grd-bbg-color:0-0': '블럭 바탕 켬 = 색 칸 · 끔 = 몸 빈 칠 줄 ＋(29·55 · prop-grid.js _grdBlockBgSectionHtml dstd · 37 = 머리 ＋)', 'grd-bbg-color:end': '블럭 바탕을 켜면 있어요', 'grd-bbg-color:end2': '블럭 바탕을 켜면 있어요' };
const GRID_FX = { 'grdbb-fx': '블럭 바탕을 켜면 배경 그림자', 'grdc-fx': '원 그림 줄을 고르면 원 효과', '*': '붙일 효과가 있을 때만 절이 서요 — 블럭 바탕 켬(배경 그림자)·원 그림 줄 고름(원 효과) · 없으면 절째 안 섬(prop-grid.js:4299 _fx · :4361 · :4304)' };
const GRID_FILL_NOTE = 'U403 A5 · color-bg = 블럭 바탕(grd-bbg-hex · 눈 grd-bbg-fill-eye · − 은 rest) · U403 블럭 판 261227 · color-text:0-0 = 글 줄 고른 Fill 글자색(grd-typo-color-hex · prop-grid.js:4356 _typo.fill · _typo-section.js:381) · cvar = 그 칩(grd-typo-color-chips) · color-text 끝 = 숨기기 없음(_typo-section.js:381 eye 안 넘김 = 막힘)';
const GRID_PLACE = ['gap', 'gap-1'].map((after) => ({ after, nodes: ['#{p}-valign-group'] }));   /* 37 = gap · 29·55 = gap-1(layout 새 시안) · 그 블럭에 선 줄 뒤로 */   /* 그리드 피커 = 카탈로그 grid-picker only 29·55 줄(a330952 · e3×d91) 로 옮김 */
/* 모든 칸 Layout·Padding 줄(카탈로그 grd-cellall-* only 29·37·55 · prop-grid.js:2491 _grdPadRowsHtml · 2500·2506) — 변마다(사슬 풂)면 숫자 넷이 0-0 칸에 */
const CELLALL = { 'grd-cellall-padding:0-0': ['{p}-cellall-padding', '{p}-cellall-pad-t', '{p}-cellall-pad-b', '{p}-cellall-pad-l', '{p}-cellall-pad-r'], 'grd-cellall-padding:end': '{p}-cellall-pad-chain', 'grd-cellall-align:0-0': '{p}-cellall-align', 'grd-cellall-valign:0-0': '{p}-cellall-valign' };
/* 승격(fill@dev31 · layout@dev29 · appearance@dev29 · catalog 9ac5079 · 대성 HANDOFF 261231 · f3) — 블럭 바탕 줄(grd-bbg-*) · 칸 칠 줄(cell-fill = 모든 칸 | 이 칸 · 한 번에 하나만 그림) · 칸 그림 줄(prop-grid.js:2613-2640) · −(end2) = 막힌 채 꽂음
 * 글 줄 글자색(grd-typo-color-*) · 효과(grdbb·grdc-fx) · 바탕 카드 투명도·반경 = 9ac5079 엔 줄 없음 → 잃음 표 → 대성 358cc6f 되살림 */
const POS3 = (id, a, v) => Object.fromEntries(v.map((x, i) => [`${id}:0-${i}`, `[id="${id.replace(/^grd-/, '{p}-')}"] [data-${a}="${x}"]`]));
const GRID_FILL = { 'grd-bbg-color:0-0': ['{p}-bbg-hex', '{p}-bbg-fill-add'], 'grd-bbg-color:end': '{p}-bbg-fill-eye', 'grd-bbg-color:end2': '{p}-bbg-fill-remove',
  'grd-bbg-img-btn:0-0': ['{p}-bbg-img-btn', '{p}-bbg-img-input'], 'grd-bbg-img-btn:0-1': '{p}-bbg-img-clear', ...POS3('grd-bbg-pos-x', 'bbg-h', ['left', 'center', 'right']), ...POS3('grd-bbg-pos-y', 'bbg-v', ['top', 'center', 'bottom']),
  'grd-bbg-pad:0-0': ['{p}-bbg-pady-slider', '{p}-bbg-pady-num'], 'grd-bbg-pad:0-1': ['{p}-bbg-padx-slider', '{p}-bbg-padx-num'],
  'cell-fill:0-0': ['{p}-cellall-bg-hex', '{p}-cell-bg-hex'], 'grd-cell-img-btn:0-0': ['{p}-cell-img-btn', '{p}-cell-img-input'], 'grd-cell-img-btn:0-1': '{p}-cell-img-clear', 'grd-cell-fit-group:0-0': '{p}-cell-fit-group',
  ...POS3('grd-cell-pos-x', 'cpos-h', ['left', 'center', 'right']), ...POS3('grd-cell-pos-y', 'cpos-v', ['top', 'center', 'bottom']),
  'grd-bbg-opacity-radius:0-0': '{p}-bbg-opacity', 'grd-bbg-opacity-radius:0-1': '{p}-bbg-radius-num',   /* 블럭 바탕 카드(prop-grid.js:3131 · 3172) · fill@dev32 되살림(대성 358cc6f) */
  'grd-typo-color:0-0': '{p}-typo-color-hex', 'grd-typo-color-chips:0-0': '{p}-typo-color-chips' };   /* 글 줄 글자색(_typo-section.js:393·403) · fill@dev32 되살림 */
const GRID_FXK = { 'grdbb-fx': 'grdbb-fx-list', 'grdc-fx': 'grdc-fx-list' };   /* effects@dev30 되살림(대성 358cc6f) · 줄 통째 = 앱 목록째(prop-grid.js:3137-3140)  */
const GRID_APP = { 'grd-opacity-radius:0-0': '{p}-opacity', 'grd-opacity-radius:0-1': '{p}-cellall-radius', 'grd-cell-radius:0-0': '{p}-cell-radius' };
const CELL1 = { 'grd-cell-align:0-0': '{p}-cell-align', 'grd-cell-valign:0-0': '{p}-cell-valign' };
const STROKE_PRESET = { 'grd-stroke-preset:0-0': '{p}-stroke-preset' };   /* 카탈로그 grd-stroke-preset only 29·37·55 · prop-grid.js:2999 */
/* 29·55 Layout 크기 줄 = 0-0 Width · 0-1 Fixed/Fill(지디 261227 ⓔ6 · prop-grid.js:3405 · 높이 = Hug 라 칸 없음 · 37 은 ifgExc 가 0-1 skip 그대로) */
const gridSec = {
  position: { ...POS_ALIGN, 'position:0-0': '{p}-x-number', 'position:0-1': '{p}-y-number' },
  layout: { 'grid-pick-block': '.prop-section:has(> [id="{p}-size-body"])', 'dimensions-w:0-0': '{p}-width-number', 'dimensions-w:0-1': '{p}-width-mode', 'dimensions-w:end': '{p}-ratio', 'pad-y:0-0': '{p}-cellpady-number', 'exclude-padding:0-0': '{p}-use-padx', 'gap-1:0-0': ['{p}-col-gap-number', '{p}-row-gap-number'], ...CELLALL, ...CELL1 },
  fill: GRID_FILL,
  stroke: { ...STROKE_PRESET, 'stroke-sides': '{p}-border-w-number' },   /* 칸 열쇠 = topOf(접기 몸 {p}-stroke-body 노드째면 높이 0 · blk24 회귀 ② · 8004 전 꼴) */
  appearance: GRID_APP,
  effects: GRID_FXK,
  gif: { 'create-gif:0-0': 'open-anim-btn' },
  template: TPL,
};
const gridExc = {
  position: { skipWhy: ROT, notes: [ROT_NOTE] },
  layout: { skipWhy: { 'clip-content:0-0': NO }, stateWhy: GAP_MISS, place: GRID_PLACE, notes: ['판정 3 (가) 반영 중 · 시험 전 · grd-col-gap → gap:0-0 · grd-row-gap → gap:0-1 · 1열/1행 = 앱이 칸 안 그림 → dimIfMissing · Component 탭 2단계(지디 261224) 블럭 간격 = Component(comp · moveComp) · Flatten = Component Grid · 중첩 열 세로 정렬 = Component Content(prop-grid _c29 · CTGTB4 29#21 · 29#2)'] },
  fill: { stateWhy: { ...GRID_BG, 'grd-typo-color:0-0': GRID_TXT, 'grd-typo-color-chips:0-0': GRID_TXT }, notes: [GRID_FILL_NOTE] },
  effects: { stateWhy: GRID_FX },
  stroke: { notes: [SIDES_NOTE] },
  typography: SKIP,
  selection: SKIP,
};
/* 29·55 Component 절 문서(section-component-29@main · 55 = 같은 줄) — 머리 줄 state = content / special:Grid(catfix ③ · ctab-chart-grid-catfix.md) · 값 = 문서 note #id
 * 줄 통째 = 앱 덩이째(topOf) · 칸 = 노드째(shellWrap) · 문서에 없는 앱 줄(가로 정렬 · 행 높이) = place · 칸 옮긴 뒤 빈 껍데기 절(id 품음) = drop */
const ONLY = (w) => `${w} 고를 때만 있어요`;
const gridComp = {
  kind: { 'grd-target:0-0': '{p}-target' },
  content: {
    'grd-nest-outer-btn:0-0': '{p}-nest-outer-btn', 'grd-nest-hint': '{p}-nest-hint', 'grd-nest-valign-group:0-0': '{p}-nest-valign-group',
    'grd-line-add-kind:0-0': '{p}-line-add-kind', 'grd-line-dup-btn': '{p}-line-dup-btn', 'grd-cell-add-icon-btn:0-0': '{p}-cell-add-icon-btn', 'grd-line-summary:0-0': '{p}-line-summary',
    'grd-line-kind:0-0': '{p}-line-kind', 'grd-line-gap-h:0-0': '{p}-line-gap-h', 'grd-line-align:0-0': '{p}-line-align', 'grd-line-reset:0-0': '{p}-line-reset',
    'grd-divider-h:0-0': '{p}-divider-h', 'grd-divider-w-slider:0-0': ['{p}-divider-w-slider', '{p}-divider-w'], 'grd-divider-color:0-0': '{p}-divider-hex',
    'grd-badge-color:0-0': '{p}-badge-hex', 'grd-badge-radius-slider:0-0': ['{p}-badge-radius-slider', '{p}-badge-radius'],
    'grd-img-pick-btn:0-0': '{p}-img-pick-btn', 'grd-img-width-pct:0-0': '{p}-img-width-pct', 'grd-img-height:0-0': '{p}-img-height', 'grd-img-radius:0-0': '{p}-img-radius',
    'grd-halign-group:0-0': '{p}-halign-group',
  },
  'special:Layout': { 'grd-child-gap-number': '{p}-child-gap-number' },   /* 상태 D 덧 머리(moveComp 걷음 · 지디 261226 ④⑤) · 줄 통째 = 앱 라벨 덩이째(칸 열쇠면 Design rest 에 빈 라벨 남음) */
  'special:Appearance': { 'grd-img-clip-toggle': '{p}-img-clip-toggle' },
  'special:Grid': {
    'grd-col-ratio:0-0': '{p}-col-ratio', 'grd-col-ratio:end': '{p}-col-ratio-reset', 'grd-flatten-cols:0-0': '{p}-flatten-cols', 'grd-row-h-item': '{p}-rowh-body', 'grd-rowh-toggle:end': '{p}-rowh-toggle', 'grd-kid-add-kind': '{p}-kid-add-kind',
    'grd-outline-on:end': '.prop-chain-btn:has(> #{p}-outline-on)', 'grd-outline-group:0-0': '{p}-outline-group', 'grd-outline-stroke': '.ui-stroke:has(#{p}-outline-stroke-width)',   /* 칸 열쇠(줄 통째면 topOf 가 바깥 선 덩이째 끌어와 숨음 · U403 블럭 판) */
    'grd-rule-on:end': '.prop-chain-btn:has(> #{p}-rule-on)', 'grd-colrule-all:0-0': '.prop-row:has(> #{p}-colrule-all)', 'grd-rowrule-all:0-0': '.prop-row:has(> #{p}-rowrule-all)',
    'grd-colrule-w:0-0': '{p}-colrule-w', 'grd-rowrule-w:0-0': '{p}-rowrule-w', 'grd-colrule-inset:0-0': '{p}-colrule-inset', 'grd-rowrule-inset:0-0': '{p}-rowrule-inset',
    'grd-col:0-0': ['{p}-colrule-span', '{p}-rowrule-span'], 'grd-colrule-color:0-0': '{p}-colrule-hex',   /* Span = mol-seg2 칸 둘(열 · 행) */ 'grd-rowrule-color:0-0': '{p}-rowrule-hex',
  },
};
const gridCompExc = {
  kind: { drop: ['{p}-target-row'] },   // Target 칸은 Type 절로 옮김 → 남은 이름표 줄
  'special:Layout': { stateWhy: { 'grd-child-gap-number': '칸 안에 자식 블럭이 있을 때만(prop-grid.js:2907 kids 0 이면 빈 줄)' } },
  'special:Appearance': { stateWhy: { 'grd-img-clip-toggle': '그림 줄이 있을 때만(prop-grid.js:2017 anyHit.line 없으면 빈 줄)' } },
  content: {
    stateWhy: { 'grd-row-h-item': '행이 둘 이상이면 있어요', 'grd-rowh-toggle:end': '행이 둘 이상이면 있어요', 'grd-nest-hint': ONLY('중첩 칸 안 줄을'), 'grd-nest-valign-group:0-0': ONLY('중첩 칸 안 줄을'), 'grd-line-add-kind:0-0': ONLY('칸을'), 'grd-line-dup-btn': ONLY('줄을'), 'grd-cell-add-icon-btn:0-0': ONLY('빈 칸을'), 'grd-line-summary:0-0': ONLY('줄을'),
      'grd-line-kind:0-0': ONLY('줄을'), 'grd-line-gap-h:0-0': ONLY('여백 줄을'), 'grd-line-align:0-0': ONLY('정렬되는 줄을'), 'grd-line-reset:0-0': ONLY('줄을'),
      'grd-divider-h:0-0': ONLY('구분선 줄을'), 'grd-divider-w-slider:0-0': ONLY('구분선 줄을'), 'grd-divider-color:0-0': ONLY('구분선 줄을'), 'grd-badge-color:0-0': ONLY('글 줄을'), 'grd-badge-radius-slider:0-0': '알약 색이 있을 때만 있어요',
      'grd-img-pick-btn:0-0': ONLY('그림 줄을'), 'grd-img-width-pct:0-0': ONLY('그림 줄을'), 'grd-img-height:0-0': ONLY('그림 줄을'), 'grd-img-radius:0-0': ONLY('그림 줄을') },
    drop: ['.prop-section:has(> #{p}-line-body)', '{p}-img-section'],
    notes: ['CTGTB4 component_v2.6-target 29#1~19 · 가로 정렬 grd-halign-group = Component Content(catfix 묶음 2 줄 덧 · 칸 0-0)'],
  },
  'special:Grid': {
    stateWhy: { 'grd-flatten-cols:0-0': '행이 하나면 접을 게 없어요', 'grd-kid-add-kind': '블럭을 고를 때만 있어요', 'grd-outline-group:0-0': '바깥 선을 켜면 있어요', 'grd-outline-stroke': '바깥 선을 켜면 있어요',
      'grd-colrule-all:0-0': '칸 사이 줄을 켜면 있어요', 'grd-rowrule-all:0-0': '칸 사이 줄을 켜면 있어요', 'grd-colrule-w:0-0': '칸 사이 줄을 켜면 있어요', 'grd-rowrule-w:0-0': '칸 사이 줄을 켜면 있어요', 'grd-colrule-inset:0-0': '칸 사이 줄을 켜면 있어요', 'grd-rowrule-inset:0-0': '칸 사이 줄을 켜면 있어요',
      'grd-col:0-0': '칸 사이 줄을 켜면 있어요', 'grd-colrule-color:0-0': '칸 사이 줄을 켜면 있어요', 'grd-rowrule-color:0-0': '칸 사이 줄을 켜면 있어요' },
    drop: ['.prop-section:has(> #{p}-rule-body)'],
    notes: ['CTGTB4 component_v2.6-target 29#20~35 · 차례 Ratio › Flatten › 행 높이 › … › 블럭 넣기(블럭 넣기 끝 = catfix 차례) · 행 높이 grd-rowh-toggle = catfix 묶음 2 줄 덧(칸 0-0 = grd-rowh-body · 끝 칸 = 접기 단추)'],
  },
};
/* 37 인포 Component 절 문서(section-component-37@main · 지디 1f21afb) — 29 gridComp 와 같은 앱 칸은 그 열쇠 그대로 · 37 몫 = Type(kind) 프리셋·아이콘 크기 + Content › Image 원(원 칠·글·블럭 넣기·글 색·글 크기)
 * 29 의 D 덧 머리 special:Layout·special:Appearance 는 37 문서에 없음 — 37 블럭 간격은 Design layout gap:0-1(ifgSec) 그대로 */
const CIRCLE = (w) => `원 그림 줄${w ? ' · ' + w : ''}을 고를 때만 있어요`;
const { 'special:Layout': _l37, 'special:Appearance': _p37, ...gridComp37 } = gridComp;
const ifgComp = {
  ...gridComp37,
  kind: { ...gridComp.kind, 'grd-ifg-preset:0-0': '{p}-ifg-preset', 'grd-ifg-icon-scale:0-0': '{p}-ifg-icon-scale' },
  content: { ...gridComp.content, 'grd-img-cbg-color:0-0': '{p}-img-cbg-hex', 'grd-img-ctext:0-0': '{p}-img-ctext', 'grd-circle-kid-add:0-0': '{p}-circle-kid-add', 'grd-img-ctcol-color:0-0': '{p}-img-ctcol-hex', 'grd-img-ctsize:0-0': '{p}-img-ctsize' },
};
const ifgCompExc = {
  ...gridCompExc,
  content: { ...gridCompExc.content, stateWhy: { ...gridCompExc.content.stateWhy, 'grd-img-cbg-color:0-0': CIRCLE(''), 'grd-img-ctext:0-0': CIRCLE(''), 'grd-circle-kid-add:0-0': CIRCLE(''), 'grd-img-ctcol-color:0-0': CIRCLE('글자 넣은'), 'grd-img-ctsize:0-0': CIRCLE('글자 넣은') },
    notes: ['CTGTB4 37#3~26 · 29 와 같은 칸 = gridComp 열쇠 · 원 줄 5 = 37 몫(js/props/prop-grid.js:1924~1947 · 글 색·크기 = 원 안 글 있을 때만)'] },
};
const { 'gap-1:0-0': _g37, ...lay37 } = gridSec.layout;
const ifgSec = { ...gridSec, layout: { ...lay37, 'grid-pick-block': '.prop-section:has(> [id="{p}-size-body"])', 'gap:0-0': '{p}-col-gap-number', 'gap:0-1': ['{p}-row-gap-number', '{p}-child-gap-number'] } };   /* 37 = 시안 gap 두 칸 그대로(layout@dev29 37) */   /* grid-picker = 카탈로그 only 37 · 줄 통째 = 피커 덩이(머리 열·행·접기 + 피커 · prop-grid.js:4336~4340) */
const { appearance: _a37, ...ifgExc0 } = gridExc;
const ifgExc = { ...ifgExc0, layout: { drop: ['[hidden]:has(> [role="group"] [id="{p}-valign-group"])'] /* 숨은 세로 정렬 단추(prop-grid.js:4347 hidden · 보이는 집 = Position 정렬 «자식») — 37 은 자기 layout exc 가 GRID_PLACE 를 덮어 rest 로 빠지던 것 */, skipWhy: { 'clip-content:0-0': NO }, stateWhy: GAP_MISS0, notes: ['판정 3 (가) 반영 중 · 시험 전 · grd-col-gap → gap:0-0 · grd-row-gap + 블럭 간격 grd-child-gap → gap:0-1(값 배열) · 1열/1행·자식 없음 = 앱이 칸 안 그림 → dimIfMissing'] } };

/* 꺼진 칸 0(지디 261227 · card cfc23a54b 꼴) — skipWhy = 그 블럭에서 일 안 하는 칸(카탈로그 뼈대 칸 · 앱 칸 없음) → skip(줄 칸을 다 덮으면 줄째) · 까닭 글은 그대로 남김
 * stateWhy = 상태 따라 있는 칸(다리 노드가 그 상태에만 있음) = 기록만 · 노드 없으면 빈 칸(흐림 0) · apply 는 둘 다 안 읽고 off() 가 skip 으로만 바꿈 */
const CELLS = { rotation: 4, dimensions: 3, gap: 2, 'line-height': 2, 'weight-size': 2, 'color-bg': 2, 'color-text': 2 };
const MODROW = new Set(['text-style', 'corners', 'indiv-pad', 'effects', 'stroke-sides']);
const skipOf = (why) => { const by = {}; Object.keys(why).forEach((k) => { const [r, c] = k.split(':'); (by[r] ||= []).push(c); }); return Object.entries(by).flatMap(([r, cs]) => (MODROW.has(r) || cs.length >= (CELLS[r] || 1) ? [r] : cs.map((c) => `${r}:${c}`))); };
const off = (br) => { br.byBlock.forEach((e) => Object.entries(e.exc || {}).forEach(([K, x]) => { if (x?.skipWhy) e.exc[K] = { ...x, skip: [...new Set([...(x.skip || []), ...skipOf(x.skipWhy)])] }; })); return br; };

export default off({
  p: 'grd',
  blocks: ['29', '37', '30', '55', '32'],
  sec: {},
  byBlock: [
    { sel: '.grid-block[data-ifg-preset]', p: 'grd', compDoc: 'section-component-37@main', sec: { ...ifgSec, ...ifgComp }, exc: { ...ifgExc, ...ifgCompExc } },
    { sel: '.grid-block', p: 'grd', compDoc: 'section-component-29@main', sec: { ...gridSec, ...gridComp }, exc: { ...gridExc, ...gridCompExc } },
    {
      sel: '.duo-block', p: 'grd', block: '55', compDoc: 'section-component-29@main',   /* 55 줄 = 29 문서(대성 HANDOFF 261231) */
      sec: {
        ...gridComp,
        position: POS_ALIGN,
        template: TPL,
        stroke: { ...STROKE_PRESET, 'stroke-sides': '{p}-border-w-number' },   /* 칸 열쇠 = topOf(접기 몸 {p}-stroke-body 노드째면 높이 0 · blk24 회귀 ② · 8004 전 꼴) */
        gif: { 'create-gif:0-0': 'open-anim-btn' },
        layout: { 'pad-y:0-0': '{p}-cellpady-number', 'exclude-padding:0-0': '{p}-use-padx', 'gap-1:0-0': ['{p}-col-gap-number', '{p}-row-gap-number'], ...CELLALL, ...CELL1 },
        fill: GRID_FILL,
        appearance: GRID_APP,
        effects: GRID_FXK,
      },
      exc: {
        position: { skipWhy: { ...ROT, 'position:0-0': '떠 있을 때만 써요', 'position:0-1': '떠 있을 때만 써요' }, notes: [ROT_NOTE] },
        layout: { skipWhy: { 'clip-content:0-0': NO }, stateWhy: GAP_MISS, place: GRID_PLACE, comp: ['#grd-child-gap-number'], notes: ['판정 3 (가) 반영 중 · 시험 전 · Component 탭 2단계 55 자식 틈 = comp · Flatten·중첩 열 세로 정렬 = prop-grid _c29(CTGTB4 55#21 · 55#2) · 현빈 18966 55 = 범위 안'] },
        fill: { stateWhy: { ...GRID_BG, 'grd-typo-color:0-0': GRID_TXT, 'grd-typo-color-chips:0-0': GRID_TXT } },
        effects: { stateWhy: GRID_FX },
        stroke: { notes: [SIDES_NOTE] },
        appearance: { comp: ['#grd-img-clip-toggle'] },
        typography: SKIP,
        selection: SKIP,
        ...gridCompExc,
      },
    },
    {   /* 표 칸 장면(showTableCellProperties · prop-table.js:322-324) — 블럭은 같은 표라 30 몸이 잡혀 tbl-* 열쇠가 헛침(e5 fix73 표칸 24 · 탑-b 뿌리) → 칸 고른 표 = 제 몸(p tblc · prop-table-cell.js:15) · td.cell-selected = 런타임 표식(section-serialize.js:59 저장 걷힘) · 30 몸 앞(pick 첫 맞음) · 지디 261227 */
      sel: '.table-block:has(.tb-table > tbody > tr > td.cell-selected)', blocks: ['x:showTableCellProperties'], block: 'x:showTableCellProperties', p: 'tblc', compDoc: 'section-component-30@main',
      sec: {
        'special:Cell': { 'tblc-img-add:0-0': 'tblc-img-add', 'tblc-img-del:0-0': 'tblc-img-del', 'tblc-img-round:0-0': 'tblc-img-round', 'tblc-merge:0-0': 'tblc-merge' },
        layout: { 'cell-halign:0-0': '[id="tblc-halign-group"] [data-ha="left"]', 'cell-halign:0-1': '[id="tblc-halign-group"] [data-ha="center"]', 'cell-halign:0-2': '[id="tblc-halign-group"] [data-ha="right"]',
          'cell-valign:0-0': '[id="tblc-valign-group"] [data-va="top"]', 'cell-valign:0-1': '[id="tblc-valign-group"] [data-va="middle"]', 'cell-valign:0-2': '[id="tblc-valign-group"] [data-va="bottom"]' },   /* 승격 layout@dev29 표 칸 — 정렬 = Layout 절 cell-halign·cell-valign(앱도 Layout · prop-table-cell.js:65-68) */   /* 칸 정렬 = 문서 30 scene:cell 두 줄(탑-b 5e6e8b6) · 단추 하나 칸 하나(지디 ⓒ 선례 · '[' 시작 = apply find 선택자) · 앱은 Layout 절에 그림(prop-table-cell.js:65-68) */
        typography: { 'font:0-0': '{p}-font-picker', 'weight-size:0-0': '{p}-font-weight', 'weight-size:0-1': '{p}-size-number', 'text-style-bis:0-0': '{p}-style-group', 'line-height:0-0': '{p}-lh-number', 'line-height:0-1': '{p}-ls-number' },   /* buildTypographySectionHtml p tblc(prop-table-cell.js:75-77) */
        fill: { 'color-text:0-0': '{p}-color-hex', 'color-text:end': '{p}-fill-eye', 'color-text:end2': '{p}-fill-remove', 'color-bg:0-0': '{p}-bg-hex', 'color-bg:end': '{p}-bg-clear' },   /* 첫 줄 = 글자색(:71 fg) · Cell fill = 칸 채움(:72-73) */
        stroke: { 'stroke-weight:0-0': 'tblc-bd-number' },   /* 굵기만(:74-75 · stroke@dev28 표 칸 stroke-weight) */
        template: TPL,   /* 틀이 표 블럭에 붙인 Template 절(카탈로그 d47a954 g8 표칸 template · 30 과 같은 열쇠 · blk58 e5 «절 옛 몸(표준 아님)») */
      },
      exc: {},   /* 글자색 − = 시안 end2 칸 → 막힌 채 꽂음(옛 drop 걷음 · 지디 ① end2 판) */
      note: ['칸 Layout = 가로·세로 정렬 둘뿐(prop-table-cell.js:65-68) → 문서 30 special:Cell 두 줄로 옮김(탑-b 5e6e8b6) · Design Layout 절은 비어 숨음', 'gap·exclude-padding·clip-content·indiv-pad·dimensions·color(바탕 칠) = 문서 not(앱 줄 근거)'],
    },
    {
      sel: '.table-block', p: 'tbl', compDoc: 'section-component-30@main',
      sec: {
        kind: { 'tbl-style-select:0-0': '{p}-style-select' },
        'special:Header': { 'tbl-header-size-number:0-0': '{p}-header-size-number', 'tbl-header-bg-color:0-0': '{p}-header-bg-hex', 'tbl-header-text-color:0-0': '{p}-header-text-hex', 'tbl-header-font:0-0': '{p}-header-font' },
        content: { 'tbl-grid-picker:0-0': '[data-grid-picker="{p}-grid"]', 'tbl-grid-picker:end': '{p}-grid-fold', 'tbl-valign-group:0-0': '{p}-valign-group', 'tbl-col-ratio:0-0': '{p}-col-ratio', 'tbl-col-ratio:end': '{p}-col-ratio-reset', 'tbl-merge-headers:0-0': '{p}-merge-headers', 'tbl-align-group:0-0': '{p}-align-group', 'tbl-col-gap:0-0': '{p}-col-gap', 'tbl-row-gap:0-0': '{p}-row-gap',
          'tbl-show-header:0-0': '{p}-show-header', 'tbl-rowh-number:0-0': '{p}-rowh-number', 'tbl-row-h-item': '{p}-rowh-body', 'tbl-rowh-toggle:0-0': '{p}-rowh-toggle' },   /* 승격 component-30@dev56 — Rows 셋 = content 로 옮김(옛 special:Rows 절 없음) */
        'special:Column Colors': { 'tbl-col-bg': '{p}-col-colors-section' },
        'special:Layout': { 'tbl-img-rows-section': '{p}-img-rows-section' },   /* 상태 D 덧 머리 · 그림 줄 있을 때만(줄째) */
        position: { ...POS_ALIGN, 'position:0-0': '{p}-x-number', 'position:0-1': '{p}-y-number' },
        layout: { 'pad-x:0-0': '{p}-pad-number', 'pad-x:0-1': '{p}-padx-number' },
        typography: { 'font:0-0': '{p}-font-picker', 'weight-size:0-0': '{p}-size-number' },
        fill: { 'color-text:0-0': '{p}-text-hex', 'color-text:end': '{p}-fill-eye', 'color-text:end2': '{p}-fill-remove' },   /* − = 막힘(prop-table.js:525 removeWhy) · 시안 end2 칸 → 막힌 채 꽂음 */
        appearance: { corners: '{p}-opacity' },
        stroke: { 'stroke-sides': '{p}-stroke-body' },
        template: TPL,
      },
      exc: {
        position: { skipWhy: ROT, notes: [ROT_NOTE] },
        layout: { skipWhy: { 'dimensions:0-0': NO, 'dimensions:0-1': NO, 'exclude-padding:0-0': NO, 'clip-content:0-0': NO, 'gap:0-0': '이 표는 칸 간격을 Component 탭에서 정해요', 'gap:0-1': '이 표는 칸 간격을 Component 탭에서 정해요' }, notes: ['판정 3 (가) 반영 중 · 시험 전'] },
        typography: { skipWhy: { 'text-style:0-0': NO, 'line-height:0-0': NO, 'line-height:0-1': NO, 'text-alignment:0-0': NO } },
        fill: { skipWhy: { ...FILL_DIM, ...NO_BG, 'cvar:0-0': NO }, notes: [FILL2 + ' · tbl-text → color-text'] },
        stroke: { notes: [SIDES_NOTE + ' · 변 고르개(edge-select)는 stroke 몸(tbl-stroke-body) 안에 같이 감'] },
        effects: SKIP,
        gif: SKIP,
        selection: SKIP,
        content: { keepOld: ['tbl-rowh-toggle'], notes: ['PLAN ②-4 예외 · 30#33 행 접기 머리(disclosureSectionHtml) = 옛 몸 그대로 · 행별 높이 = 바깥 덩이 tbl-rowh-body 줄 통째 · 30 Rows 머리 = content(대성 ca1de57df)', 'fixB 261226 · 피커 = 칸 0-0(.ui-layout 덩이째 · 줄 통째면 접기 단추가 표준 끝 열 밖 28px) · 접기 = :end(catfix 30 tbl-grid-picker end 덧 뒤) · tbl-valign-group·tbl-header-text = catfix 줄 덧 뒤 꽂힘'] },
        'special:Header': { skip: ['row-12'], notes: ['B6 261225 · 문서 row-12(8910 30#12 checkRow · id 없음) = 앱 칸 0 → skip · 앱 Header 글자색·글꼴 = 문서 줄 없음(rest) → catfix'] },
        'special:Layout': { stateWhy: { 'tbl-img-rows-section': '그림 줄이 있을 때만(prop-table.js:499-500 imgRows 0 이면 빈 줄)' } },
        'special:Column Colors': { stateWhy: { 'tbl-col-bg': '색칠 표 꼴(colored)일 때만(prop-table.js:533 curStyle)' }, skip: ['tbl-col-fg'], notes: ['B6 261225 · 칼럼 색 = 목록 바깥 덩이 tbl-col-colors-section 줄 통째(②-4) · bg·fg 두 줄 → 첫 줄에 통째 · fg 줄 skip → catfix'] },
      },
    },
    {
      sel: '.graph-block', p: 'grb', compDoc: 'section-component-32@main',
      sec: {
        kind: { 'grb-type-v:0-0': '.prop-type-group:has(#grb-type-v)' },
        content: { 'grb-show-vlabel:0-0': '{p}-show-vlabel', 'grb-series-a:0-0': '{p}-series-a', 'grb-data-item': '{p}-data-list', 'grb-add-item:0-0': '{p}-add-item', 'grb-pct-size-number:0-0': '{p}-pct-size-number',
          'grb-show-axis:0-0': '{p}-show-axis', 'grb-show-xlabel:0-0': '{p}-show-xlabel', 'grb-series-b:0-0': '{p}-series-b', 'grb-show-grid:0-0': '{p}-show-grid', 'grb-show-line:0-0': '{p}-show-line' },
        'special:Fill': { 'grb-track-hex': '{p}-track-hex' },   /* 상태 D(R6 판 보류 · 자리 바꿈 0) · 줄 통째 = 앱 «트랙 색» 줄째 */
        'special:Shape': { 'grb-shape-select:0-0': '{p}-shape-select', 'grb-shape-file-btn:0-0': ['{p}-shape-file-btn', '{p}-shape-file-input'], 'grb-fillmax-number:0-0': '{p}-fillmax-number' },
        'special:Line': { 'grb-point-number:0-0': '{p}-point-number', 'grb-pointstyle-select:0-0': '{p}-pointstyle-select', 'grb-smooth-toggle:0-0': '{p}-smooth-toggle' },
        'special:Pie': { 'grb-pie-donut-toggle:0-0': '{p}-pie-donut-toggle', 'grb-pie-hole-number:0-0': '{p}-pie-hole-number', 'grb-pie-rank-toggle:0-0': '{p}-pie-rank-toggle', 'grb-pie-name-toggle:0-0': '{p}-pie-name-toggle', 'grb-pie-legend-toggle:0-0': '{p}-pie-legend-toggle',
          'grb-pie-gap-number:0-0': '{p}-pie-gap-number', 'grb-pie-start-number:0-0': '{p}-pie-start-number', 'grb-pie-leggap-number:0-0': '{p}-pie-leggap-number', 'grb-pie-rank-fs': '{p}-pie-rank-typo-row', 'grb-pie-name-fs': '{p}-pie-name-typo-row' },
        'special:Radial': { 'grb-radial-shape:0-0': '{p}-radial-shape', 'grb-radial-marker:0-0': ['{p}-radial-marker-dot', '{p}-radial-marker-asset'], 'grb-radial-img:0-0': '[data-radial-img]',
          'grb-radial-line:0-0': '{p}-radial-line', 'grb-radial-center:0-0': '{p}-radial-center', 'grb-radial-radius-number:0-0': '{p}-radial-radius-number', 'grb-radial-start-number:0-0': '{p}-radial-start-number', 'grb-radial-msize-number:0-0': '{p}-radial-msize-number' },
        'special:Slice': { 'grb-pie-slice-section:0-0': '{p}-pie-slice-name', 'grb-pie-grow-number:0-0': '{p}-pie-grow-number', 'grb-pie-pull-number:0-0': '{p}-pie-pull-number', 'grb-pie-tag-select:0-0': '{p}-pie-tag-select' },
        position: { ...POS_ALIGN, 'position:0-0': '{p}-x-number', 'position:0-1': '{p}-y-number' },
        layout: { 'pad-x:0-0': '{p}-padx-number', 'dimensions:0-0': '{p}-w-number', 'dimensions:0-1': '{p}-h-number', 'dimensions:end': '{p}-ratio', 'gap:0-0': '{p}-item-gap-number', 'gap:0-1': '{p}-seg-gap-number',
          'grb-bar-thickness-number:0-0': '{p}-bar-thickness-number', 'grb-seg-wave-toggle:0-0': '{p}-seg-wave-toggle' },   /* 카탈로그 only 32 · prop-graph.js:70 · 75 */
        typography: { 'weight-size:0-1': '{p}-label-size-number' },
        fill: { 'color-text:0-0': '{p}-label-hex', 'color-text:end': '{p}-fillsec-eye', 'color-text:end2': '{p}-fillsec-remove',   /* A2 (가) 지디 261229 — − = 둘째 끝 칸(카탈로그 end2 · 끝 칸 22 하나에 둘 = 5px 넘침 걷음) */   /* − = 글자색 있을 때 산 «Remove fill»(prop-graph.js:547 removeWhy · 탑 런타임 261228 켬에서 사라짐 = 잃음) → 앱 줄처럼 눈 옆 끝 칸(_fill-section.js:75 · text.js:14 는 늘 막힌 − 라 다른 법) */
          'grb-bar-color:0-0': '{p}-bar-hex', 'grb-bar2-color:0-0': '{p}-bar2-hex', 'grb-fillarea-toggle:0-0': '{p}-fillarea-toggle', 'grb-area-color:0-0': '{p}-fill-hex', 'grb-area-opacity:0-0': '{p}-fillalpha-number', 'grb-grid-color:0-0': '{p}-grid-hex' },   /* ⓔ5 부위마다 한 줄(지디 261227) */
            /* 부위 색 줄(카탈로그 note R1-138·139 · CTGTB4 32#21) = 앱 부위 줄째(바·색 A·B·선 · 면 채우기·면 색·면 투명도 · 격자선 · prop-graph.js:79~84 · 545~566) */
        appearance: { corners: '{p}-opacity' },
        effects: { 'shadow-preset': '{p}-fx-shadow' },   /* 모듈 안 줄(card·frame 꼴) = 원 그래프 그림자 None·Soft·Strong(#grb-drop-group) 줄째 · prop-graph.js:574·190 */
        selection: { 'accent:0-0': '{p}-vlabel-hex', 'text-color:0-0': '{p}-xlabel-hex' },
        template: TPL,
      },
      exc: {
        position: { skipWhy: ROT, notes: [ROT_NOTE] },
        layout: { skipWhy: { 'exclude-padding:0-0': NO, 'clip-content:0-0': NO }, stateWhy: { 'pad-x:0-0': '이 그래프 유형은 좌우 여백이 없어요', 'gap:0-1': '이 블럭은 간격이 하나예요', 'grb-bar-thickness-number:0-0': '막대 그래프(모양 끔)에서만 써요', 'grb-seg-wave-toggle:0-0': '마디 있는 그래프에서만 써요' }, notes: ['판정 3 (가) 반영 중 · 시험 전 · grb-item-gap → gap:0-0 · 마디 간격 grb-seg-gap → gap:0-1(마디 있는 유형만 · 없으면 dimIfMissing)'] },
        typography: { keepOld: ['weight-size'], notes: ['판정 대기 · 지디 261223 ⓑ · 부위 라벨(지디 판정 A4 261128 · rpqa g4#8) 유지 — 크기 줄(weight-size)만 옛 몸 그대로'], skipWhy: { 'font:0-0': NO, 'weight-size:0-0': NO, 'text-style:0-0': NO, 'line-height:0-0': NO, 'line-height:0-1': NO, 'text-alignment:0-0': NO } },
        fill: { skipWhy: { ...FILL_DIM, ...NO_BG, 'cvar:0-0': NO }, stateWhy: { 'grb-bar2-color:0-0': '두 계열(pair) 그래프일 때 있어요', 'grb-fillarea-toggle:0-0': '꺾은선일 때 있어요', 'grb-area-color:0-0': '면 채우기를 켜면 있어요', 'grb-area-opacity:0-0': '면 채우기를 켜면 있어요', 'grb-grid-color:0-0': '세로 막대일 때 있어요' }, notes: [FILL2 + ' · grb-label → color-text', 'U403 블럭 판 ④(지디 261227 · SHAPE 와 같은 판) — 칠 줄 끝 = 눈(grb-fillsec-eye · color-text:end · 숨김 = prop-graph.js:1146 adapter.hide → _fill-section.js:28 setFillHiddenKey) · − (grb-fillsec-remove) = 끝 칸(:217 · 옛 drop 걷음 261228 — drop 이 apply.js:191 에서 끝 칸 뒤에 돌아 − 를 보관함 hidden 으로 되옮기던 것 · 탑 fillsec32d)'], },
        effects: { stateWhy: { 'shadow-preset': '원 그래프만 그림자가 있어요', '*': '원 그래프일 때만 효과 절에 몸이 있어요 — 아니면 깃발 켬에서 절째 빔(prop-graph.js:576 _isPie)' }, notes: ['U403 블럭 판 261227 · 모듈 안 줄 열쇠(effects/shadow-preset · card·frame 꼴) — 칸 열쇠(effects:0-0)는 앱 모듈 빈 틀 칸이라 표준 shadow-preset 줄이 안 섰음'] },   /* 32 모양 칠 = Component · 바 색·색 A·B·면 채우기·면 색·면 투명도·격자 색 = Design Fill(8910 CTGTB4 v2.6-target tab=Design) — comp 걷음 */
        selection: { skipWhy: { 'secondary:0-0': 'Text color is in Fill' }, notes: ['판정 1 (가) 반영 중 · 시험 전 · 값 색 → accent · 카테고리 색 → text-color · 라벨 전체 색(grb-label) = Fill Text 줄(지디 판정 (나) 261223) · 깃발 f6 켬이면 special 절 = 바탕(apply.js 05fb17bbb)이 selection 으로 끌어옴'] },
        stroke: SKIP,
        gif: SKIP,
        content: { skip: ['grb-data-label-input', 'grb-seg-add', 'grb-seg-add-2', 'grb-data-color-0-color', 'grb-data-color-1-color', 'grb-data-color-2-color', 'grb-data-color-3-color', 'grb-data-color-4-color'],
          stateWhy: { 'grb-show-vlabel:0-0': '방사형은 값 라벨이 없어요', 'grb-series-a:0-0': '비교 막대에서만 써요', 'grb-series-b:0-0': '비교 막대에서만 써요', 'grb-pct-size-number:0-0': '막대 그래프에서만 써요',
            'grb-show-axis:0-0': '세로 막대에서만 써요', 'grb-show-grid:0-0': '세로 막대에서만 써요', 'grb-show-line:0-0': '세로 막대에서만 써요' },
          notes: ['B6 261225 · 항목 목록 = 바깥 덩이 grb-data-list 줄 통째(②-4 · 라벨 칸·항목 색·마디 목록이 그 안) → 안쪽 줄(라벨·색 0~4·마디 둘) skip → catfix · + 항목 추가 = 몸 칸(끝 칸 fill-head 비움)'] },
        'special:Shape': { stateWhy: { 'grb-fillmax-number:0-0': '모양을 고르면 써요' } },
        'special:Pie': { skip: ['grb-pie-rank-fw', 'grb-pie-name-fw'], stateWhy: { 'grb-pie-hole-number:0-0': '도너츠일 때만 써요' }, notes: ['B6 261225 · 순위·이름 글자 줄 = 앱 한 줄(크기·굵기·기울임 · 켬/끔 때 줄째 숨김) → 줄 통째 · fw 줄 skip → catfix'] },
        'special:Radial': { body: '#grb-radial-section', stateWhy: { 'grb-radial-img:0-0': '마커가 그림(asset)일 때만 항목 그림 줄(graph-radial.js:130 st.marker)' }, keepOld: ['grb-radial-img'], notes: ['PLAN ②-4 예외 · 32#15 항목 그림 줄 = 옛 몸 그대로 · 표준 줄 = #grb-radial-section 안(7706d2ffb body · graph-radial.js:235 가 그 덩이로 칸 찾음)'] },
      },
    },
  ],
});
