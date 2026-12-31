/* 묶음 shape 다리(계약 v2 · 손으로 씀 · 근거 = rp-serve catalog/docs/dstd g1~g8.json 블럭 25·33·26·34·27·44·45·22·46·23·24)
 * byBlock 차례 = 좁은 선택자 먼저(도형 6 = data-shape-type 로 가름 · 서로 안 겹침)
 * 판정 a = 다리 · b·std_missing = exc.dim · c = 다리 안 놓음(rest) · 표준 절이 없는 블럭 = skip '*'
 * 판정 (현빈 261223 · 10 다 (가)) 반영 중 · 시험 전: ③ Gap (가) = layout 'gap:0-0' 다리(25·27·44) · 자식 없는 블럭 = dim · 34 프리셋 = Component 후보 그대로
 *   ⑤ 새 폴더 (가) = 바탕 필요(SKIP_SECS template · #blk-tpl-form 새 폴더 감싸개 id) · 다리 표만 exceptions template.notes
 *   ⑥ 그리지 않는 절 (가) = skip '*' · ⑧ 면별 굵기 (가) = 바탕 필요(_stroke-section.js sides 덩이 id) · 그때 exc.stroke skip 'stroke-sides' · ⑩ 회전 없는 블럭 (가) = dim
 * 2차(바탕 05fb17bbb 꼴 · 판정 N (가) 반영 중 · 시험 전): gap 줄 = 두 칸(0-0 열 · 0-1 줄) · 값 하나 블럭 = 0-1 흐림 · 25·27 간격 칸은 개수 2 이상만 = dimIfMissing
 *   44 = 칸 간격 둘(lrl-grid-col/row-gap-num)을 0-0/0-1 로 · 잎 간격 lrl-all-gap-num 은 All sizes·All fills 와 같은 일괄 잎 칸이라 rest(c)
 *   Templates = 표준 틀(TPL · 모든 블럭) · 면별 굵기 = 바탕 필요: drop(카탈로그 stroke 절에 sides 줄 rid 없음 · stroke-sides = 모듈 통째) */
/* U403 A5 ⑥(지디 261227 «흐림 = 막힌 칸 금지») — 흐림(dim·dimIfMissing) 0 · 일 안 하는 칸 = skip(줄·칸 뺌) + notes 까닭 · 앱이 스스로 흐리게 그린 칸 = drop(숨은 보관함) · 문서에서 뺌 = 대성 only
 * 조건부 산 칸(개수 2+ · V/물결 · 가운데 켬 · 라벨 바깥 등) = 다리 그대로 · 앱이 안 그린 판 = 빈 칸(흐림 아님) */
const OMIT = (b, what, why) => `${b} ${what} 뺌 — ${why} (지디 261227 흐림 금지) · 문서에서 뺌 = 대성 only`;
const NO_ROT_SKIP = (b) => ({ skip: ['rotation'], notes: [OMIT(b, 'Position 회전 줄(rotation)', '회전 배선 없음(positionHeadToolsHTML rotCan:false · rot 줄 안 그림)')] });
const NO_CVAR = (b) => OMIT(b, 'Fill 색 변수 줄(cvar)', '색 변수 묶기 배선 없음');
/* U403 A5 — 칸 열쇠(:0-0) = 칸만 옮김 · 줄 통째 열쇠면 topOf 가 #blk-tpl-form 째 template-name 줄로 끌어가 나머지 넷이 빈 줄(text.js TPL 과 같은 꼴) */
const TPL = { 'template-name:0-0': 'blk-tpl-name', 'folder:0-0': 'blk-tpl-folder', 'folder-new:0-0': 'blk-tpl-folder-new-wrap', 'tags-comma:0-0': 'blk-tpl-tags', 'save:0-0': 'blk-tpl-save' };
const SKIP = { skip: ['*'] };
/* U403 A5 — 정렬 줄 = 공용 flowAlign 줄(id 없음 · [data-float-align-row]) 노드째 · 흐름(flowAlignDisabledHTML 산 단추)·떠 있음(floatAlignRowHTML) 둘 다 그려짐 = 일함 → 흐림 없음(지디 261227 «흐림 = 막힌 칸 금지») */
const XY = { 'alignment:0-0': '[data-sec="position"] [data-float-align-row]', 'position:0-0': '{p}-x-number', 'position:0-1': '{p}-y-number' };
/* U403 A5 ⑤ — 표준 Fill 글자색·바탕색 줄(mol-fill) = 글 없는 블럭은 할 일 없음 → 흐림 걷고 줄 뺌(skip) + 까닭 기록 · 문서에서 뺌 = 대성 only(지디 261227 «흐림 = 막힌 칸 금지») */
const NO_TXT_COL = (b) => `${b} Fill 글자색(color-text)·바탕색(color-bg) 줄 뺌 — 블럭에 글이 없어 할 일 없음 (지디 261227 흐림 금지) · 문서에서 뺌 = 대성 only`;
const TXT_COL_SKIP = ['color-text', 'color-bg'];
const ROT = { ...XY, 'rotation:0-0': '{p}-rot-num', 'rotation:0-1': '{p}-rot-90', 'rotation:0-2': '{p}-flip-h', 'rotation:0-3': '{p}-flip-v' };
const WH = { 'dimensions:0-0': '{p}-w-num', 'dimensions:0-1': '{p}-h-num', 'dimensions:end': '{p}-ratio' };
const APP = { corners: '[data-sec="appearance"] .ui-appearance' };

/* 도형 22~27 공통(prop-shape.js · p = shape) */
const shapeSec = (fill, gap, part, gap1) => ({
  position: ROT, layout: gap ? { ...WH, 'gap:0-0': gap, ...(gap1 ? { 'gap-1:0-0': gap } : {}) } : WH,   /* U403 blk(지디 261227 판) — 25·27 간격 하나 = gap-1 줄(31·35·36·43 꼴 · 카탈로그 gap not·gap-1 only 25·27 = 대성) · gap:0-0 은 카탈로그 바뀌기 전까지만(그 뒤 gap 줄 없음 = 안 읽힘) */ appearance: APP,
  stroke: { 'stroke-sides': 'shape-stroke-body' },
  effects: { effects: ['{p}-fx-add', '{p}-fx-list'] }, template: TPL,   /* U403 A5 — 효과 줄 = 모듈 첫 줄(+ Add effect…) + 카드 목록 · 목록만 걸면 효과 0 개 판에 빈 줄 */
  ...(fill ? { fill: { 'color-top:0-0': ['shape-color-hex', '[id="shape-fill-row"] .ui-fill-layer[data-fill-empty]'], 'color-top:end': 'shape-fill-eye', 'color-top:end2': 'shape-fill-remove',   /* 승격 end2 − (지디·대성 261231 · 32 A2 (가) 자) — 새 fill color-top 둘째 끝 칸 · 앱 − 산 단추(prop-shape.js:590 none) · 옮긴 뒤 #shape-fill-row 째 drop 그대로 */   /* 승격(promo-bridge-keys 9f831c69 표준 절 덧) — 새 fill 문서 = color → color-top(22·25·26·27) · part-color 줄 없음 = 잃음(대성께) */ ...(part || {}) } } : {}),
  /* fill D2·D3(지디 261227 · blk63 후보) — − 뒤 색 칸이 없으면 빈 칠 줄(＋ · _fill-section.js:79 dstd 때만 그림)을 같은 칸으로 · 덩이 #shape-fill-row 는 보관함이라 «칠 다시 넣는 길»이 숨던 것 · 칠 있으면 빈 줄 없음 = 무변 */
  /* U403 blk(탑-b 261227) — 칠 눈 = 끝 칸(shape-fill-eye · _fill-section.js:75 · 배선 prop-shape.js:600 hide) · 부위 색 줄 = 원마다 색(25 · 원 2+ 때)·별점 두 색·이 별 색(27 · 켬 때) 덩이째(라벨째) */   /* U403 A5 — 칸 열쇠 = 색 칸만(비율 3 / 7|4fr 지킴) · 줄 통째 shape-fill-row 는 덩이째라 비율 잃음 */
});
const shapeExc = (fill, gap, gap1) => ({
  /* 도형 = 패딩·패딩 제외·Clip 없음(앱 padding 절 = layoutPadSlotHTML na 흐린 칸 → drop) · 간격 = 원·별만 열 간격 한 칸(개수 2+ 때 · 줄 간격 0-1 없음) */
  layout: { ...(gap1 ? { stateWhy: { 'gap-1:0-0': '원·별이 2개 이상일 때만 간격 칸(prop-shape.js:254 ellCount > 1 · :255 starCount > 1)' } } : {}), skip: ['indiv-pad', 'exclude-padding', 'clip-content', ...(gap ? ['gap:0-1'] : ['gap'])], drop: ['.prop-std-rest > .ui-lay-slot[data-slot="pad"]'],   /* padding 절은 layout 묶음(size·padding·layout)에 합쳐져 몸이 rest 로 옮겨진 뒤 drop · 주 절 = layout 또는 size */
    notes: [OMIT('22~27 도형', 'Layout 패딩·패딩 제외·Clip 줄', '도형은 크기를 W·H 로만 정함(prop-shape.js padding 절 = 흐린 na 칸뿐)'), gap ? OMIT('25·27', 'Layout 줄 간격(gap:0-1)', '간격 하나(shape-*-gap-num)뿐') : OMIT('22·23·24·26', 'Layout 간격 줄(gap)', '안에 든 것 없음')] },
  ...(fill ? { fill: { ...(gap1 ? { stateWhy: Object.fromEntries(['shape-ellipse-c0', 'shape-ellipse-colors-reset', 'shape-star-fill', 'shape-star-fill-off', 'shape-star-one', 'shape-star-one-reset'].map((k) => [k, '원 2개 이상(25 · prop-shape.js 원마다 색) · 별점 켬(27 · prop-shape.js:271 ratingOn)일 때만 부위 색 줄'])) } : {}), skip: [...TXT_COL_SKIP, 'cvar'], drop: ['shape-fill-color-chips', 'shape-fill-row'], notes: ['U403 blk — 칠 − (shape-fill-remove) = 남은 #shape-fill-row 째 drop(색 칸·눈은 표준 줄로 옮긴 뒤 · 카탈로그 fill color 줄 note «앱 − 걷음 — 채움 없애기 = 눈 끔» · text.js FILL_EXC 꼴)', NO_TXT_COL('22·25·26·27 도형(prop-shape.js)'), NO_CVAR('22·25·26·27 (앱 VAR 줄 = 흐린 shape-fill-color-chips → drop)')] } } : { fill: SKIP }),
  typography: SKIP,
});
/* Component 절(카탈로그 section-component-NN@main · 머리 줄 state = 앱 data-sec-state) — 다리 = 앱 id(노드째) · 덮개 = 문서 줄 rid */
/* 승격(promo-bridge-keys 488efc8c · 지디 261231) — 새 시안 22·25·26·27@dev40 = Join 제 줄 걷음 · Distance 줄(mol-num-select) 둘째 칸 */
const OFFSET = { 'special:Offset Path': { 'shape-offset-d:0-0': 'shape-offset-d', 'shape-offset-d:0-1': 'shape-offset-join', 'shape-offset-apply:0-0': 'shape-offset-apply' } };
const SHAPE_COMP = {
  rectangle: { doc: '22', sec: OFFSET },
  polygon: { doc: '26', sec: OFFSET },   /* U403-406(지디 261227) — 26 Component 문서 = Offset path 한 절 · 22·25·27 과 같은 꼴(compDoc 기계 셈에서 빠짐 발견) */
  ellipse: { doc: '25', sec: { ...OFFSET, kind: { 'shape-ellipse-count-num:0-0': 'shape-ellipse-count-num' } } },   /* 판 ⓐ — 문서 special:Shape 줄 = 앱 kind 절(다음 카탈로그 묶음 state) */
  star: { doc: '27', sec: { ...OFFSET, kind: { 'shape-star-num:0-0': 'shape-star-num', 'shape-star-count-num:0-0': 'shape-star-count-num', 'shape-star-inner-num:0-0': 'shape-star-inner-num', 'shape-star-round-num:0-0': 'shape-star-round-num' }, content: { 'shape-star-rating-row:0-0': 'shape-star-rating-row' } },
    exc: { content: { keepOld: ['shape-star-rating-row'] } } },
};
/* 승격(fill@dev30 · catalog e06b1aa · 대성 261231) — 옛 part-color 한 줄 → 부위마다 제 줄 · 25 원 색 = 원 수만큼 줄 차례(ELLIPSE_COUNT_MAX 10 · 없는 id 건너뜀) */
const PART = {
  ellipse: { 'shape-ellipse-c0': Array.from({ length: 10 }, (_, i) => `shape-ellipse-c${i}-row`), 'shape-ellipse-colors-reset': '.prop-row:has(> #shape-ellipse-colors-reset)' },
  star: { 'shape-star-fill': 'shape-star-fill-row', 'shape-star-fill-off': 'shape-star-fill-off-row', 'shape-star-one': 'shape-star-one-row', 'shape-star-one-reset:0-0': 'shape-star-one-reset', 'shape-star-one-reset:0-1': 'shape-star-one-done' },
};
/* 46 Radial 줄(CTGTB4 46 special:Radial · prop-radial.js:186-195) — 항목 수 stepper(−·값·＋) · 마커 · 칸 모양(점 마커 판 = 앱이 안 그림 · 빈 칸) · 전체 자동 배치 */
const RDL_RADIAL = { 'rdl-count-minus:0-0': ['rdl-count-minus', 'rdl-count-val', 'rdl-count-plus'], 'rdl-marker:0-0': 'rdl-marker', 'rdl-cellshape:0-0': 'rdl-cellshape', 'rdl-reset-all:0-0': 'rdl-reset-all' };
const shape = (type, fill = true, gap = '', gap1 = false) => { const C = SHAPE_COMP[type]; return { sel: `.shape-block[data-shape-type="${type}"]`, p: 'shape', ...(C ? { compDoc: `section-component-${C.doc}@main` } : {}), sec: { ...shapeSec(fill, gap, PART[type], gap1), ...(C?.sec || {}) }, exc: { ...shapeExc(fill, gap, gap1), ...(type === 'rectangle' ? { stroke: { drop: ['{p}-stroke-sides'], note: '판정 8 (가) 반영 중 · 시험 전 — 면별 굵기 덩이(사각형만 그림) = drop' } } : {}), ...(C?.exc || {}) } }; };

export default {
  p: 'shape',
  /* template·export 절 = 첫 판 옛 몸(계약 v2.1 F) → 다리 안 걸음
   * Selection 색 = 판정 ① (가) 는 card·chart 몫 · 이 묶음 해당 없음(그대로 둠) */
  sec: {},
  byBlock: [
    shape('rectangle'),
    shape('ellipse', true, 'shape-ellipse-gap-num', true),
    shape('polygon'),
    shape('star', true, 'shape-star-gap-num', true),
    shape('line', false),
    shape('arrow', false),
    { sel: '.divider-block', p: 'dvd', compDoc: 'section-component-33@main',
      sec: { kind: { 'dvd-dir-group:0-0': 'dvd-dir-group' },
        'special:Line': { 'dvd-color:0-0': 'dvd-hex', 'dvd-style:0-0': 'dvd-style', 'dvd-weight-number:0-0': 'dvd-weight-slider', 'dvd-weight-number:0-1': 'dvd-weight-number', 'dvd-wpct-slider': 'dvd-wpct-row', 'dvd-align-group': 'dvd-align-row' },
        position: XY, layout: { 'dimensions-w:0-0': 'dvd-width-number', 'dvd-length-number:0-0': 'dvd-length-number',   /* 승격 — 새 layout 33 = W 줄·길이 줄 따로 */ 'indiv-pad': 'dvd-padx-number' }, appearance: APP, template: TPL },
      exc: { position: NO_ROT_SKIP('33'), layout: { skip: ['exclude-padding', 'clip-content', 'gap'], notes: [OMIT('33', 'Layout 패딩 제외·Clip·간격 줄', '선 블럭은 이 배선 없음(prop-divider.js size·padding 절)')] }, fill: SKIP, stroke: SKIP, effects: SKIP, typography: SKIP } },
    { sel: '.gap-block', p: 'gap', compDoc: 'section-component-34@main',
      sec: { 'special:Gap': { 'gap-number:0-0': 'gap-number' }, layout: { 'gap-preset-row:0-0': '.gap-preset-row' }, appearance: APP, template: TPL },   /* U403 blk — 높이 프리셋 칩(prop-gap.js:26-28 산 단추) = Layout gap-preset-row(only 34) */
      exc: { position: SKIP, typography: SKIP, fill: SKIP, stroke: SKIP, selection: SKIP, effects: SKIP, layoutguide: SKIP, gif: SKIP,
        /* dstd 켬 판(prop-gap.js c34) = Design size 줄 W·비율 사슬·padding na 칸이 다 앱 흐림 · 높이 = Component Gap(gap-number) → Layout 줄 다 뺌 + 절째 drop */
        layout: { skip: ['dimensions', 'indiv-pad', 'gap', 'exclude-padding', 'clip-content'], drop: ['.prop-std-rest > .ui-layout:not(.ui-lay-slot)', '.prop-std-rest > .ui-lay-slot[data-slot="pad"]'],
          notes: [OMIT('34', 'Design Layout 크기·패딩·간격·패딩 제외·Clip 줄', '폭 = 줄 폭을 따름(앱 흐린 W 칸 = drop) · 높이 = Component 탭 Gap(gap-number) · 패딩 없음(앱 흐린 na 칸 = drop · prop-gap.js c34)'), 'U403 blk — Layout 절 = 높이 프리셋 칩 줄(gap-preset-row)만 · 옛 절째 drop 은 칩(산 단추)까지 숨겨 걷음'] } } },
    { sel: '.laurel-block', p: 'lrl', compDoc: 'section-component-44@main',
      sec: { content: { 'prop-cell-card': 'lrl-cells-container' },
        position: XY, layout: { 'exclude-padding:0-0': 'lrl-fullbleed-toggle', 'gap:0-0': 'lrl-grid-col-gap-num', 'gap:0-1': 'lrl-grid-row-gap-num', 'lrl-all-height-num:0-0': 'lrl-all-height-num', 'lrl-all-gap-num:0-0': 'lrl-all-gap-num' },   /* U403 blk — All sizes·All gaps = Layout only 44 줄(prop-laurel.js:137·143) */ fill: { 'color-top': 'lrl-all-color-row' },   /* 승격 — 새 fill 44 = color-top */ appearance: APP, template: TPL },
      exc: { position: NO_ROT_SKIP('44'), stroke: SKIP, effects: SKIP, typography: SKIP,
        content: { skip: ['lrl-cell-gap-num', 'lrl-cell-height-num', 'lrl-cell-leaf'] },   /* 칸 카드 안 칸(칸마다) = 목록 덩이 통째에 든 채 · 문서 줄 넷 = 항목 줄 몫(catfix) · lrl-cell-fill 걷음 = 새 44 문서(dev38 A24) content 줄 rid 와 같아 줄째 지워짐(ⓘ44 · 다른 셋은 새 rid -0 이라 안 닿음) */
        layout: { stateWhy: { 'gap:0-0': '열이 둘 이상일 때만(prop-laurel.js:144-145 cols > 1)', 'gap:0-1': '줄이 둘 이상일 때만(prop-laurel.js:144-146 rows > 1)' }, skip: ['dimensions', 'indiv-pad', 'clip-content'], notes: [OMIT('44', 'Layout 크기·패딩·Clip 줄', '크기 = 칸마다(Cell 카드)·All sizes 일괄 잎 칸 · 패딩·Clip 배선 없음(prop-laurel.js)'), '44 간격 0-0/0-1 = 열·줄 2+ 때 앱이 그림(산 칸) · 하나면 빈 칸'] },
        fill: { skip: [...TXT_COL_SKIP, 'cvar'], notes: [NO_TXT_COL('44 월계(prop-laurel.js · 글 dataset 지움)'), NO_CVAR('44')] } } },
    { sel: '.bridge-block', p: 'brg', compDoc: 'section-component-45@main',
      sec: { 'special:Tail': { 'brg-shape:0-0': 'brg-shape', 'brg-w-number:0-0': 'brg-w-number', 'brg-d-number:0-0': 'brg-d-number', 'brg-a-number:0-0': 'brg-a-number',
        'brg-wa-number:0-0': 'brg-wa-number', 'brg-wn-number:0-0': 'brg-wn-number', 'brg-wp:0-0': 'brg-wp' },   /* 물결 셋 = 판 ⓒ(8910 표에 없음 · 잃지 않게) */
        position: XY, fill: { 'color-top:0-0': 'brg-hex', 'color-top:end': 'brg-fill-eye', 'color-top:end2': 'brg-fill-remove' },   /* 승격 — 새 fill 45 = color-top · end2 − = 산 단추(prop-bridge.js:88 none) · H = 새 layout 45 dimensions-w 줄(이름표 Height · 대성·지디 261231) */ appearance: APP, template: TPL,   /* U403 blk — 칠 눈 = 끝 칸(배선 prop-bridge.js:87 hide) */   /* U403 A5 — 칠 색 칸(colorFieldHTML idPrefix brg) */
        layout: { 'dimensions-w:0-0': 'brg-h-number' } },   /* U403 A5 ⑦(지디 Q7 · 옛 몸 → 표준) — 앱 size 절 = H 한 칸(layoutSizeRowHTML one brg-h-number) → Layout H 칸(승격: 새 layout 45 = dimensions-w 줄 · 이름표 Height) */
      exc: { 'special:Tail': { stateWhy: { 'brg-wa-number:0-0': '물결 모양(둥근·뾰족)일 때만(prop-bridge.js:51-57 shape round/sharp)', 'brg-wn-number:0-0': '물결 모양(둥근·뾰족)일 때만(prop-bridge.js:51-57)', 'brg-wp:0-0': '물결 모양(둥근·뾰족)일 때만(prop-bridge.js:51-60)' }, notes: ['45 너비·깊이·곡률 = V 모양 때만 · 높이·반복·방향 = 물결 때만 앱이 그림(산 칸) · 다른 판 = 빈 칸'] },
        position: NO_ROT_SKIP('45'), stroke: SKIP, effects: SKIP, typography: SKIP,
        layout: { skip: ['dimensions:0-0', 'dimensions:end', 'indiv-pad', 'gap', 'exclude-padding', 'clip-content'], notes: [OMIT('45', 'Layout W 칸·끝 칸(높이 고정)·패딩·간격·패딩 제외·Clip', '앱 size 절 = H 한 칸뿐(폭 = 줄 폭 · prop-bridge.js layoutSizeRowHTML one)')] },
        fill: { skip: [...TXT_COL_SKIP, 'cvar'], notes: [NO_TXT_COL('45 다리(prop-bridge.js)'), NO_CVAR('45'), '승격(지디·대성 261231) — 칠 − (brg-fill-remove) = color-top:end2 꽂음(옛 drop 거둠 · 새 시안 − 칸 흐림 없이 섬)'] } } },
    { sel: '.radial-block', p: 'rdl', compDoc: 'section-component-46@main',
      sec: {
        kind: { 'rdl-shape:0-0': 'rdl-shape', ...RDL_RADIAL },   /* 승격(promo-bridge-keys 488efc8c) — 새 시안 46@dev41 = Radial 줄 넷이 Type(kind) 띠 · 옛 'special:Radial' 몫 걷음(그 절이 문서에 없음 = 안 읽히던 열쇠) */
        content: { 'rdl-item-which:0-0': 'rdl-item-which', 'rdl-item-label:0-0': 'rdl-item-label', 'rdl-item-deg:0-0': 'rdl-item-deg', 'rdl-item-dx:0-0': 'rdl-item-dx', 'rdl-item-dx:0-1': 'rdl-item-dy', 'rdl-item-reset:0-0': 'rdl-item-reset',
          'rdl-item-samples:0-0': 'rdl-item-samples', 'rdl-item-svg:0-0': 'rdl-item-svg', 'rdl-item-svg-apply:0-0': ['rdl-item-svg-apply', 'rdl-item-svg-msg'] },   /* 승격 — dy = Gap 줄(mol-num2) 둘째 칸 · svg-msg 줄 걷음(46@dev40 46-17) → 거부 글 status 칸은 Apply 칸에 같이(배선 id 그대로 · 잃음 0) */
        /* U403 blk — 단추 고르개(mol-seg3·seg2·seg4) = 칸마다 단추 하나(배선 = id 로 · prop-radial.js:357 wireType) · 차례 = _CENTER_OPTS·_LABEL_OPTS(prop-radial.js:39-40) */
        'special:Center': { 'rdl-center-none:0-0': 'rdl-center-none', 'rdl-center-none:0-1': 'rdl-center-image', 'rdl-center-none:0-2': 'rdl-center-text', 'rdl-center-number:0-0': 'rdl-center-number', 'rdl-centerdx-number:0-0': 'rdl-centerdx-number',
          'rdl-centerclip-circle:0-0': 'rdl-centerclip-circle', 'rdl-centerclip-circle:0-1': 'rdl-centerclip-none', 'rdl-center-samples:0-0': 'rdl-center-samples' },
        'special:Label': { 'rdl-label-outside:0-0': 'rdl-label-outside', 'rdl-label-outside:0-1': 'rdl-label-below', 'rdl-label-outside:0-2': 'rdl-label-inside', 'rdl-label-outside:0-3': 'rdl-label-none', 'rdl-labelgap-number:0-0': 'rdl-labelgap-number', 'rdl-labelwidth-number:0-0': 'rdl-labelwidth-number' },
        position: XY, layout: { 'pad-x': 'rdl-padx-number',   /* 승격 — 새 layout 46 = indiv-pad → pad-x */ 'exclude-padding:0-0': 'rdl-fullbleed-toggle', 'clip-content:0-0': 'rdl-clip-toggle',
          'rdl-cell-number:0-0': 'rdl-cell-number', 'rdl-radius-number:0-0': 'rdl-radius-number', 'rdl-start-number:0-0': 'rdl-start-number' },   /* U403 blk — 칸 크기·반지름·시작 각도 = Layout only 46 줄(prop-radial.js:227·229·230 · 점 마커 판 칸 크기 = 빈 칸) */
        typography: { 'weight-size:0-0': 'rdl-typo-font-weight', 'weight-size:0-1': 'rdl-typo-size-number' },
        fill: { 'color-top:0-0': 'rdl-bg-hex', 'color-top:end': 'rdl-fill-eye', 'color-top:end2': 'rdl-fill-remove',   /* 승격 end2 −(promo-bridge-end2 7556c0b5 · 46 = 줄째 흐림 «Add a fill first») — 앱 − = 칠 있을 때만 그림(prop-radial.js:260 · 없으면 건너뜀) */ 'rdl-label-color:0-0': 'rdl-labelcolor-hex', 'rdl-cellfill-color:0-0': ['rdl-cellfill-hex', 'rdl-dotcolor-hex'],   /* 승격 — 새 fill 46 = color-top · rdl-label-color · 칸 채움 줄 = 칸 꼴 칸 색 | 점 꼴 점 색(문서 note · 앱은 둘 중 하나만 그림 = 없는 id 는 건너뜀 apply.js:356) */ 'rdl-center-bg:0-0': 'rdl-center-bg-hex', 'rdl-center-text:0-0': 'rdl-center-color-hex' },   /* ⓔ5 부위마다 한 줄 */
            /* U403 blk — 부위 색 줄 = 칸 채움|점 색·가운데 배경·가운데 글자(_colorRow 줄째 · 라벨째 · prop-radial.js:254-257) */   /* U403 A5 — 칠 색 칸(colorFieldHTML idPrefix rdl-bg) · ⑤ 글자색 = 라벨 색(wireColor rdl-labelcolor → labelColor · 라벨 없음 판은 앱이 안 그림 = 빈 칸) */
        stroke: { 'rdl-line-select:0-0': 'rdl-line-select', 'stroke-sides': 'rdl-stroke-body' }, appearance: APP, template: TPL },   /* U403 blk — 연결선 = Stroke only 46 줄(prop-radial.js:265) */
      exc: { position: NO_ROT_SKIP('46'), effects: SKIP,
        content: { body: '#rdl-item-section', keepOld: ['rdl-item-samples'] },   /* 몸 = 앱 감싸개 #rdl-item-section(apply 13cc9fa8f) — topOf 가 감싸개에서 멈춰 항목 견본 keepOld = 라벨 줄 + 견본 줄만 */
        'special:Center': { stateWhy: { 'rdl-centerclip-circle:0-0': '가운데가 이미지일 때만 자르기 줄(prop-radial.js:277-279 centerMode === image)', 'rdl-centerclip-circle:0-1': '가운데가 이미지일 때만 자르기 줄(prop-radial.js:277-279 centerMode === image)' }, keepOld: ['rdl-center-samples'], notes: ['46 가운데 크기·dx = 가운데 켬 · 원 자르기 = 가운데 이미지 때만 앱이 그림(산 칸) · 다른 판 = 빈 칸'] },
        'special:Label': { notes: ['46 라벨 간격 = 라벨 바깥·아래 · 라벨 폭 = 바깥 때만 앱이 그림(산 칸) · 다른 판 = 빈 칸'] },
        layout: { skip: ['dimensions'], notes: [OMIT('46', 'Layout 크기 줄(dimensions)', 'W·H 칸 없음 — 크기 = 반지름(rdl-radius · Layout rest)')] },
        typography: { keepOld: ['weight-size'], notes: ['판정 대기 · 지디 261223 ⓑ · 부위 라벨(지디 판정 A4 261128 · rpqa g4#8) 유지 — 크기 줄(weight-size)만 옛 몸 그대로', '46 Typography 머리 끝 더미(lorem)·번호(style-code) 뺌 — 글 더미·번호 할 일 없음 (U403-D3-TYPOHEAD 261227) · 단추 0(흐린 단추도 안 둠) · 문서 머리에서 뺌 = 대성 only',
          OMIT('46', 'Typography 폰트·글 꼴·줄 높이/자간·글 정렬 줄', '앱이 안 그림(buildTypographySectionHtml showFont·showStyleGroup·showLineHeight·showLetterSpacing false)')], skip: ['font', 'text-style', 'line-height', 'text-alignment'] },
        fill: { skip: ['color-bg', 'color-text:end', 'cvar'], stateWhy: { 'rdl-cellfill-color:0-0': '칸 꼴일 때 있어요(점 꼴이면 점 색)', 'rdl-dot-color:0-0': '점 꼴일 때 있어요' }, notes: ['46 Fill 바탕색(color-bg) 줄·글자색 눈(color-text:end) 뺌 — 라벨 글 바탕색·라벨 색 켬/끔 배선 없음(라벨 끔 = Label 절 rdl-label) (지디 261227 흐림 금지) · 문서에서 뺌 = 대성 only', NO_CVAR('46')] } } },
  ],
};
