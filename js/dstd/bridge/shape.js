/* 묶음 shape 다리(계약 v2 · 손으로 씀 · 근거 = rp-serve catalog/docs/dstd g1~g8.json 블럭 25·33·26·34·27·44·45·22·46·23·24)
 * byBlock 차례 = 좁은 선택자 먼저(도형 6 = data-shape-type 로 가름 · 서로 안 겹침)
 * 판정 a = 다리 · b·std_missing = exc.dim · c = 다리 안 놓음(rest) · 표준 절이 없는 블럭 = skip '*'
 * 판정 (현빈 261223 · 10 다 (가)) 반영 중 · 시험 전: ③ Gap (가) = layout 'gap:0-0' 다리(25·27·44) · 자식 없는 블럭 = dim · 34 프리셋 = Component 후보 그대로
 *   ⑤ 새 폴더 (가) = 바탕 필요(SKIP_SECS template · #blk-tpl-form 새 폴더 감싸개 id) · 다리 표만 exceptions template.notes
 *   ⑥ 그리지 않는 절 (가) = skip '*' · ⑧ 면별 굵기 (가) = 바탕 필요(_stroke-section.js sides 덩이 id) · 그때 exc.stroke skip 'stroke-sides' · ⑩ 회전 없는 블럭 (가) = dim
 * 2차(바탕 05fb17bbb 꼴 · 판정 N (가) 반영 중 · 시험 전): gap 줄 = 두 칸(0-0 열 · 0-1 줄) · 값 하나 블럭 = 0-1 흐림 · 25·27 간격 칸은 개수 2 이상만 = dimIfMissing
 *   44 = 칸 간격 둘(lrl-grid-col/row-gap-num)을 0-0/0-1 로 · 잎 간격 lrl-all-gap-num 은 All sizes·All fills 와 같은 일괄 잎 칸이라 rest(c)
 *   Templates = 표준 틀(TPL · 모든 블럭) · 면별 굵기 = 바탕 필요: drop(카탈로그 stroke 절에 sides 줄 rid 없음 · stroke-sides = 모듈 통째) */
const NO = '이 블럭은 이 칸을 받지 않아요';
const NO_ROT = '이 블럭은 회전이 없어요';
const NO_GAP = '이 블럭은 안에 든 것이 없어 간격이 없어요';
const ONE_GAP = '이 블럭은 간격이 하나예요';
const GAP_DIM = { 'gap:0-0': NO_GAP, 'gap:0-1': NO_GAP };
/* U403 A5 — 칸 열쇠(:0-0) = 칸만 옮김 · 줄 통째 열쇠면 topOf 가 #blk-tpl-form 째 template-name 줄로 끌어가 나머지 넷이 빈 줄(text.js TPL 과 같은 꼴) */
const TPL = { 'template-name:0-0': 'blk-tpl-name', 'folder:0-0': 'blk-tpl-folder', 'folder-new:0-0': 'blk-tpl-folder-new-wrap', 'tags-comma:0-0': 'blk-tpl-tags', 'save:0-0': 'blk-tpl-save' };
const SKIP = { skip: ['*'] };
const V_ONLY = '꼬리가 V 모양일 때 써요';
const WAVE_ONLY = '꼬리가 물결 모양일 때 써요';
const CENTER_ON = '가운데를 켜면 써요';
const CENTER_IMG = '가운데가 이미지일 때 써요';
/* U403 A5 — 정렬 줄 = 공용 flowAlign 줄(id 없음 · [data-float-align-row]) 노드째 · 흐름(flowAlignDisabledHTML 산 단추)·떠 있음(floatAlignRowHTML) 둘 다 그려짐 = 일함 → 흐림 없음(지디 261227 «흐림 = 막힌 칸 금지») */
const XY = { 'alignment:0-0': '[data-sec="position"] [data-float-align-row]', 'position:0-0': '{p}-x-number', 'position:0-1': '{p}-y-number' };
/* U403 A5 ⑤ — 표준 Fill 글자색·바탕색 줄(mol-fill) = 글 없는 블럭은 할 일 없음 → 흐림 걷고 줄 뺌(skip) + 까닭 기록 · 문서에서 뺌 = 대성 only(지디 261227 «흐림 = 막힌 칸 금지») */
const NO_TXT_COL = (b) => `${b} Fill 글자색(color-text)·바탕색(color-bg) 줄 뺌 — 블럭에 글이 없어 할 일 없음 (지디 261227 흐림 금지) · 문서에서 뺌 = 대성 only`;
const TXT_COL_SKIP = ['color-text', 'color-bg'];
const ROT = { ...XY, 'rotation:0-0': '{p}-rot-num', 'rotation:0-1': '{p}-rot-90', 'rotation:0-2': '{p}-flip-h', 'rotation:0-3': '{p}-flip-v' };
const ROT_DIM = { 'rotation:0-0': NO_ROT, 'rotation:0-1': NO_ROT, 'rotation:0-2': NO_ROT, 'rotation:0-3': NO_ROT };
const WH = { 'dimensions:0-0': '{p}-w-num', 'dimensions:0-1': '{p}-h-num', 'dimensions:end': '{p}-ratio' };
const NOPAD = { 'indiv-pad:0-0': '도형은 패딩 칸이 없어요 — 크기는 W·H 로 정해요', 'exclude-padding:0-0': NO, 'clip-content:0-0': NO };
const APP = { corners: '[data-sec="appearance"] .ui-appearance' };

/* 도형 22~27 공통(prop-shape.js · p = shape) */
const shapeSec = (fill, gap) => ({
  position: ROT, layout: gap ? { ...WH, 'gap:0-0': gap } : WH, appearance: APP,
  stroke: { 'stroke-sides': 'shape-stroke-body' },
  effects: { effects: ['{p}-fx-add', '{p}-fx-list'] }, template: TPL,   /* U403 A5 — 효과 줄 = 모듈 첫 줄(+ Add effect…) + 카드 목록 · 목록만 걸면 효과 0 개 판에 빈 줄 */
  ...(fill ? { fill: { 'color:0-0': 'shape-color-hex' } } : {}),   /* U403 A5 — 칸 열쇠 = 색 칸만(비율 3 / 7|4fr 지킴) · 줄 통째 shape-fill-row 는 덩이째라 비율 잃음 */
});
const shapeExc = (fill, gap) => ({
  layout: gap ? { dim: { ...NOPAD, 'gap:0-1': ONE_GAP }, dimIfMissing: { 'gap:0-0': NO_GAP } } : { dim: { ...NOPAD, ...GAP_DIM } },
  ...(fill ? { fill: { skip: TXT_COL_SKIP, notes: [NO_TXT_COL('22·25·26·27 도형(prop-shape.js)')], dim: { 'cvar:0-0': '도형 칠은 색 변수 묶기가 아직 없어요' } } } : { fill: SKIP }),
  typography: SKIP,
});
/* Component 절(카탈로그 section-component-NN@main · 머리 줄 state = 앱 data-sec-state) — 다리 = 앱 id(노드째) · 덮개 = 문서 줄 rid */
const OFFSET = { 'special:Offset Path': { 'shape-offset-d:0-0': 'shape-offset-d', 'shape-offset-join:0-0': 'shape-offset-join', 'shape-offset-apply:0-0': 'shape-offset-apply' } };
const SHAPE_COMP = {
  rectangle: { doc: '22', sec: OFFSET },
  ellipse: { doc: '25', sec: { ...OFFSET, kind: { 'shape-ellipse-count-num:0-0': 'shape-ellipse-count-num' } } },   /* 판 ⓐ — 문서 special:Shape 줄 = 앱 kind 절(다음 카탈로그 묶음 state) */
  star: { doc: '27', sec: { ...OFFSET, kind: { 'shape-star-num:0-0': 'shape-star-num', 'shape-star-count-num:0-0': 'shape-star-count-num', 'shape-star-inner-num:0-0': 'shape-star-inner-num', 'shape-star-round-num:0-0': 'shape-star-round-num' }, content: { 'shape-star-rating-row:0-0': 'shape-star-rating-row' } },
    exc: { content: { keepOld: ['shape-star-rating-row'] } } },
};
const shape = (type, fill = true, gap = '') => { const C = SHAPE_COMP[type]; return { sel: `.shape-block[data-shape-type="${type}"]`, p: 'shape', ...(C ? { compDoc: `section-component-${C.doc}@main` } : {}), sec: { ...shapeSec(fill, gap), ...(C?.sec || {}) }, exc: { ...shapeExc(fill, gap), ...(type === 'rectangle' ? { stroke: { drop: ['{p}-stroke-sides'], note: '판정 8 (가) 반영 중 · 시험 전 — 면별 굵기 덩이(사각형만 그림) = drop' } } : {}), ...(C?.exc || {}) } }; };

export default {
  p: 'shape',
  /* template·export 절 = 첫 판 옛 몸(계약 v2.1 F) → 다리 안 걸음
   * Selection 색 = 판정 ① (가) 는 card·chart 몫 · 이 묶음 해당 없음(그대로 둠) */
  sec: {},
  byBlock: [
    shape('rectangle'),
    shape('ellipse', true, 'shape-ellipse-gap-num'),
    shape('polygon'),
    shape('star', true, 'shape-star-gap-num'),
    shape('line', false),
    shape('arrow', false),
    { sel: '.divider-block', p: 'dvd', compDoc: 'section-component-33@main',
      sec: { kind: { 'dvd-dir-group:0-0': 'dvd-dir-group' },
        'special:Line': { 'dvd-color:0-0': 'dvd-hex', 'dvd-style:0-0': 'dvd-style', 'dvd-weight-number:0-0': 'dvd-weight-slider', 'dvd-weight-number:0-1': 'dvd-weight-number', 'dvd-wpct-slider': 'dvd-wpct-row', 'dvd-align-group': 'dvd-align-row' },
        position: XY, layout: { 'dimensions:0-0': 'dvd-width-number', 'dimensions:0-1': 'dvd-length-number', 'indiv-pad': 'dvd-padx-number' }, appearance: APP, template: TPL },
      exc: { position: { dim: ROT_DIM }, layout: { dim: { 'exclude-padding:0-0': NO, 'clip-content:0-0': NO, ...GAP_DIM } }, fill: SKIP, stroke: SKIP, effects: SKIP, typography: SKIP } },
    { sel: '.gap-block', p: 'gap', compDoc: 'section-component-34@main',
      sec: { 'special:Gap': { 'gap-number:0-0': 'gap-number' }, layout: { 'dimensions:0-0': 'gap-w-number', 'dimensions:end': 'gap-ratio' }, appearance: APP, template: TPL },
      exc: { position: SKIP, typography: SKIP, fill: SKIP, stroke: SKIP, selection: SKIP, effects: SKIP, layoutguide: SKIP, gif: SKIP,
        layout: { dim: { 'dimensions:0-0': '간격은 줄 폭을 따라요 — 높이만 정해요', 'dimensions:0-1': '높이는 Component 탭 Gap 에서 정해요', 'dimensions:end': '간격은 줄 폭을 따라요 — 높이만 정해요', 'indiv-pad:0-0': '간격은 패딩 칸이 없어요 — 높이로 정해요', 'exclude-padding:0-0': NO, 'clip-content:0-0': NO, ...GAP_DIM } } } },
    { sel: '.laurel-block', p: 'lrl', compDoc: 'section-component-44@main',
      sec: { content: { 'prop-cell-card': 'lrl-cells-container' },
        position: XY, layout: { 'exclude-padding:0-0': 'lrl-fullbleed-toggle', 'gap:0-0': 'lrl-grid-col-gap-num', 'gap:0-1': 'lrl-grid-row-gap-num' }, fill: { color: 'lrl-all-color-row' }, appearance: APP, template: TPL },
      exc: { position: { dim: ROT_DIM }, stroke: SKIP, effects: SKIP, typography: SKIP,
        content: { skip: ['lrl-cell-gap-num', 'lrl-cell-height-num', 'lrl-cell-fill', 'lrl-cell-leaf'] },   /* 칸 카드 안 칸(칸마다) = 목록 덩이 통째에 든 채 · 문서 줄 넷 = 항목 줄 몫(catfix) */
        layout: { dim: { 'dimensions:0-0': NO, 'dimensions:0-1': NO, 'dimensions:end': NO, 'indiv-pad:0-0': NO, 'clip-content:0-0': NO }, dimIfMissing: { 'gap:0-0': '열이 하나라 칸 사이 간격이 없어요', 'gap:0-1': '줄이 하나라 칸 사이 간격이 없어요' } },
        fill: { skip: TXT_COL_SKIP, notes: [NO_TXT_COL('44 월계(prop-laurel.js · 글 dataset 지움)')], dim: { 'cvar:0-0': NO } } } },
    { sel: '.bridge-block', p: 'brg', compDoc: 'section-component-45@main',
      sec: { 'special:Tail': { 'brg-shape:0-0': 'brg-shape', 'brg-w-number:0-0': 'brg-w-number', 'brg-d-number:0-0': 'brg-d-number', 'brg-a-number:0-0': 'brg-a-number',
        'brg-wa-number:0-0': 'brg-wa-number', 'brg-wn-number:0-0': 'brg-wn-number', 'brg-wp:0-0': 'brg-wp' },   /* 물결 셋 = 판 ⓒ(8910 표에 없음 · 잃지 않게) */
        position: XY, fill: { 'color:0-0': 'brg-hex' }, appearance: APP, template: TPL },   /* U403 A5 — 칠 색 칸(colorFieldHTML idPrefix brg) */
      exc: { 'special:Tail': { dimIfMissing: { 'brg-w-number:0-0': V_ONLY, 'brg-d-number:0-0': V_ONLY, 'brg-a-number:0-0': V_ONLY, 'brg-wa-number:0-0': WAVE_ONLY, 'brg-wn-number:0-0': WAVE_ONLY, 'brg-wp:0-0': WAVE_ONLY } },
        position: { dim: ROT_DIM }, layout: SKIP, stroke: SKIP, effects: SKIP, typography: SKIP, fill: { skip: TXT_COL_SKIP, notes: [NO_TXT_COL('45 다리(prop-bridge.js)')], dim: { 'cvar:0-0': NO } } } },
    { sel: '.radial-block', p: 'rdl', compDoc: 'section-component-46@main',
      sec: {
        kind: { 'rdl-shape:0-0': 'rdl-shape', 'rdl-count-minus:0-0': ['rdl-count-minus', 'rdl-count-val', 'rdl-count-plus'], 'rdl-marker:0-0': 'rdl-marker', 'rdl-cellshape:0-0': 'rdl-cellshape', 'rdl-reset-all:0-0': 'rdl-reset-all' },
        content: { 'rdl-item-which:0-0': 'rdl-item-which', 'rdl-item-label:0-0': 'rdl-item-label', 'rdl-item-deg:0-0': 'rdl-item-deg', 'rdl-item-dx:0-0': 'rdl-item-dx', 'rdl-item-dy:0-0': 'rdl-item-dy', 'rdl-item-reset:0-0': 'rdl-item-reset',
          'rdl-item-samples:0-0': 'rdl-item-samples', 'rdl-item-svg:0-0': 'rdl-item-svg', 'rdl-item-svg-apply:0-0': 'rdl-item-svg-apply', 'rdl-item-svg-msg:0-0': 'rdl-item-svg-msg' },
        'special:Center': { 'rdl-center-none:0-0': '.prop-type-group:has(> #rdl-center-none)', 'rdl-center-number:0-0': 'rdl-center-number', 'rdl-centerdx-number:0-0': 'rdl-centerdx-number',
          'rdl-centerclip-circle:0-0': '.prop-type-group:has(> #rdl-centerclip-circle)', 'rdl-center-samples:0-0': 'rdl-center-samples' },
        'special:Label': { 'rdl-label-outside:0-0': '.prop-type-group:has(> #rdl-label-outside)', 'rdl-labelgap-number:0-0': 'rdl-labelgap-number', 'rdl-labelwidth-number:0-0': 'rdl-labelwidth-number' },
        position: XY, layout: { 'indiv-pad': 'rdl-padx-number', 'exclude-padding:0-0': 'rdl-fullbleed-toggle', 'clip-content:0-0': 'rdl-clip-toggle' },
        typography: { 'weight-size:0-0': 'rdl-typo-font-weight', 'weight-size:0-1': 'rdl-typo-size-number' },
        fill: { 'color:0-0': 'rdl-bg-hex', 'color-text:0-0': 'rdl-labelcolor-hex' },   /* U403 A5 — 칠 색 칸(colorFieldHTML idPrefix rdl-bg) · ⑤ 글자색 = 라벨 색(wireColor rdl-labelcolor → labelColor · 라벨 없음 판은 앱이 안 그림 = 빈 칸) */
        stroke: { 'stroke-sides': 'rdl-stroke-body' }, appearance: APP, template: TPL },
      exc: { position: { dim: ROT_DIM }, effects: SKIP,
        content: { body: '#rdl-item-section', keepOld: ['rdl-item-samples'] },   /* 몸 = 앱 감싸개 #rdl-item-section(apply 13cc9fa8f) — topOf 가 감싸개에서 멈춰 항목 견본 keepOld = 라벨 줄 + 견본 줄만 */
        'special:Center': { keepOld: ['rdl-center-samples'], dimIfMissing: { 'rdl-center-number:0-0': CENTER_ON, 'rdl-centerdx-number:0-0': CENTER_ON, 'rdl-centerclip-circle:0-0': CENTER_IMG } },
        'special:Label': { dimIfMissing: { 'rdl-labelgap-number:0-0': '라벨이 바깥·아래일 때 써요', 'rdl-labelwidth-number:0-0': '라벨이 바깥일 때 써요' } },
        layout: { dim: { 'dimensions:0-0': NO, 'dimensions:0-1': NO, 'dimensions:end': NO } },
        typography: { keepOld: ['weight-size'], notes: ['판정 대기 · 지디 261223 ⓑ · 부위 라벨(지디 판정 A4 261128 · rpqa g4#8) 유지 — 크기 줄(weight-size)만 옛 몸 그대로', '46 Typography 머리 끝 더미(lorem)·번호(style-code) 뺌 — 글 더미·번호 할 일 없음 (U403-D3-TYPOHEAD 261227) · 단추 0(흐린 단추도 안 둠) · 문서 머리에서 뺌 = 대성 only'], dim: { 'font:0-0': NO, 'text-style:0-0': NO, 'line-height:0-0': NO, 'line-height:0-1': NO, 'text-alignment:0-0': NO } },
        fill: { skip: ['color-bg', 'color-text:end'], notes: ['46 Fill 바탕색(color-bg) 줄·글자색 눈(color-text:end) 뺌 — 라벨 글 바탕색·라벨 색 켬/끔 배선 없음(라벨 끔 = Label 절 rdl-label) (지디 261227 흐림 금지) · 문서에서 뺌 = 대성 only'], dim: { 'cvar:0-0': NO } } } },
  ],
};
