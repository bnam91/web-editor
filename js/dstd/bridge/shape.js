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
const TPL = { 'template-name': 'blk-tpl-name', folder: 'blk-tpl-folder', 'folder-new': 'blk-tpl-folder-new-wrap', 'tags-comma': 'blk-tpl-tags', save: 'blk-tpl-save' };
const SKIP = { skip: ['*'] };
const XY = { 'position:0-0': '{p}-x-number', 'position:0-1': '{p}-y-number' };
const ROT = { ...XY, 'rotation:0-0': '{p}-rot-num', 'rotation:0-1': '{p}-rot-90', 'rotation:0-2': '{p}-flip-h', 'rotation:0-3': '{p}-flip-v' };
const ROT_DIM = { 'rotation:0-0': NO_ROT, 'rotation:0-1': NO_ROT, 'rotation:0-2': NO_ROT, 'rotation:0-3': NO_ROT };
const WH = { 'dimensions:0-0': '{p}-w-num', 'dimensions:0-1': '{p}-h-num', 'dimensions:end': '{p}-ratio' };
const NOPAD = { 'indiv-pad:0-0': '도형은 패딩 칸이 없어요 — 크기는 W·H 로 정해요', 'exclude-padding:0-0': NO, 'clip-content:0-0': NO };
const APP = { corners: '[data-sec="appearance"] .ui-appearance' };

/* 도형 22~27 공통(prop-shape.js · p = shape) */
const shapeSec = (fill, gap) => ({
  position: ROT, layout: gap ? { ...WH, 'gap:0-0': gap } : WH, appearance: APP,
  stroke: { 'stroke-sides': 'shape-stroke-body' },
  effects: { effects: '{p}-fx-list' }, template: TPL,
  ...(fill ? { fill: { color: 'shape-fill-row' } } : {}),
});
const shapeExc = (fill, gap) => ({
  layout: gap ? { dim: { ...NOPAD, 'gap:0-1': ONE_GAP }, dimIfMissing: { 'gap:0-0': NO_GAP } } : { dim: { ...NOPAD, ...GAP_DIM } },
  ...(fill ? { fill: { dim: { 'cvar:0-0': '도형 칠은 색 변수 묶기가 아직 없어요' } } } : { fill: SKIP }),
  typography: SKIP,
  effects: { comp: ['fx-redact'] },   /* Component 탭 카탈로그 2단계 — 22·25 가림막(블러로 가리기 · #shape-fx-redact 덩이째) = Component */
});
const shape = (type, fill = true, gap = '') => ({ sel: `.shape-block[data-shape-type="${type}"]`, p: 'shape', sec: shapeSec(fill, gap), exc: { ...shapeExc(fill, gap), ...(type === 'rectangle' ? { stroke: { drop: ['{p}-stroke-sides'], note: '판정 8 (가) 반영 중 · 시험 전 — 면별 굵기 덩이(사각형만 그림) = drop' } } : {}) } });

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
    { sel: '.divider-block', p: 'dvd',
      sec: { position: XY, layout: { 'dimensions:0-0': 'dvd-width-number', 'dimensions:0-1': 'dvd-length-number', 'indiv-pad': 'dvd-padx-number' }, appearance: APP, template: TPL },
      exc: { position: { dim: ROT_DIM }, layout: { dim: { 'exclude-padding:0-0': NO, 'clip-content:0-0': NO, ...GAP_DIM } }, fill: SKIP, stroke: SKIP, effects: SKIP, typography: SKIP } },
    { sel: '.gap-block', p: 'gap',
      sec: { layout: { 'dimensions:0-0': 'gap-w-number', 'dimensions:0-1': 'gap-number', 'dimensions:end': 'gap-ratio' }, appearance: APP, template: TPL },
      exc: { position: SKIP, typography: SKIP, fill: SKIP, stroke: SKIP, selection: SKIP, effects: SKIP, layoutguide: SKIP, gif: SKIP,
        layout: { dim: { 'dimensions:0-0': '간격은 줄 폭을 따라요 — 높이만 정해요', 'dimensions:end': '간격은 줄 폭을 따라요 — 높이만 정해요', 'indiv-pad:0-0': '간격은 패딩 칸이 없어요 — 높이로 정해요', 'exclude-padding:0-0': NO, 'clip-content:0-0': NO, ...GAP_DIM } } } },
    { sel: '.laurel-block', p: 'lrl',
      sec: { position: XY, layout: { 'exclude-padding:0-0': 'lrl-fullbleed-toggle', 'gap:0-0': 'lrl-grid-col-gap-num', 'gap:0-1': 'lrl-grid-row-gap-num' }, fill: { color: 'lrl-all-color-row' }, appearance: APP, template: TPL },
      exc: { position: { dim: ROT_DIM }, stroke: SKIP, effects: SKIP, typography: SKIP,
        layout: { dim: { 'dimensions:0-0': NO, 'dimensions:0-1': NO, 'dimensions:end': NO, 'indiv-pad:0-0': NO, 'clip-content:0-0': NO }, dimIfMissing: { 'gap:0-0': '열이 하나라 칸 사이 간격이 없어요', 'gap:0-1': '줄이 하나라 칸 사이 간격이 없어요' } },
        fill: { dim: { 'cvar:0-0': NO } } } },
    { sel: '.bridge-block', p: 'brg',
      sec: { position: XY, appearance: APP, template: TPL },
      exc: { position: { dim: ROT_DIM }, layout: SKIP, stroke: SKIP, effects: SKIP, typography: SKIP, fill: { dim: { 'cvar:0-0': NO } } } },
    { sel: '.radial-block', p: 'rdl',
      sec: { position: XY, layout: { 'indiv-pad': 'rdl-padx-number', 'exclude-padding:0-0': 'rdl-fullbleed-toggle', 'clip-content:0-0': 'rdl-clip-toggle' },
        typography: { 'weight-size:0-0': 'rdl-typo-font-weight', 'weight-size:0-1': 'rdl-typo-size-number' },
        stroke: { 'stroke-sides': 'rdl-stroke-body' }, appearance: APP, template: TPL },
      exc: { position: { dim: ROT_DIM }, effects: SKIP,
        layout: { dim: { 'dimensions:0-0': NO, 'dimensions:0-1': NO, 'dimensions:end': NO }, comp: ['[id^="rdl-radius"]', '[id^="rdl-start"]'] },
        typography: { keepOld: ['weight-size'], notes: ['판정 대기 · 지디 261223 ⓑ · 부위 라벨(지디 판정 A4 261128 · rpqa g4#8) 유지 — 크기 줄(weight-size)만 옛 몸 그대로'], dim: { 'font:0-0': NO, 'text-style:0-0': NO, 'line-height:0-0': NO, 'line-height:0-1': NO, 'text-alignment:0-0': NO } },
        fill: { dim: { 'cvar:0-0': NO }, comp: ['[id^="rdl-cellfill"]', '[id^="rdl-dotcolor"]', '[id^="rdl-center-bg"]', '[id^="rdl-center-color"]', '[id^="rdl-labelcolor"]'] } } },
  ],
};
