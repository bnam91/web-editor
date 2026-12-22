/* 묶음 shape 다리(계약 v2 · 손으로 씀 · 근거 = rp-serve catalog/docs/dstd g1~g8.json 블럭 25·33·26·34·27·44·45·22·46·23·24)
 * byBlock 차례 = 좁은 선택자 먼저(도형 6 = data-shape-type 로 가름 · 서로 안 겹침)
 * 판정 a = 다리 · b·std_missing = exc.dim · c = 다리 안 놓음(rest) · 표준 절이 없는 블럭 = skip '*'
 * 판정 대기(현빈 답 전 · 추천값): ③ Gap → c · ⑤ 새 폴더 → a(줄 통째 노드 없음 → TODO) · ⑥ 그리지 않는 절 → skip '*' · ⑧ 면별 굵기 → c(stroke 몸 안에 같이 실려 감 → TODO) · ⑩ 회전 없는 블럭 = dim */
const NO = '이 블럭은 이 칸을 받지 않아요';
const NO_ROT = '이 블럭은 회전이 없어요 (판정 대기 ⑩ · 추천)';
const SKIP = { skip: ['*'] };
const XY = { 'position:0-0': '{p}-x-number', 'position:0-1': '{p}-y-number' };
const ROT = { ...XY, 'rotation:0-0': '{p}-rot-num', 'rotation:0-1': '{p}-rot-90', 'rotation:0-2': '{p}-flip-h', 'rotation:0-3': '{p}-flip-v' };
const ROT_DIM = { 'rotation:0-0': NO_ROT, 'rotation:0-1': NO_ROT, 'rotation:0-2': NO_ROT, 'rotation:0-3': NO_ROT };
const WH = { 'dimensions:0-0': '{p}-w-num', 'dimensions:0-1': '{p}-h-num', 'dimensions:end': '{p}-ratio' };
const NOPAD = { 'indiv-pad:0-0': '도형은 패딩 칸이 없어요 — 크기는 W·H 로 정해요', 'exclude-padding:0-0': NO, 'clip-content:0-0': NO };
const APP = { corners: '[data-sec="appearance"] .ui-appearance' };

/* 도형 22~27 공통(prop-shape.js · p = shape) */
const shapeSec = (fill) => ({
  position: ROT, layout: WH, appearance: APP,
  stroke: { 'stroke-sides': 'shape-stroke-body' },
  effects: { effects: '{p}-fx-list' },
  ...(fill ? { fill: { color: 'shape-fill-row' } } : {}),
});
const shapeExc = (fill) => ({
  layout: { dim: NOPAD },
  ...(fill ? { fill: { dim: { 'cvar:0-0': '도형 칠은 색 변수 묶기가 아직 없어요' } } } : { fill: SKIP }),
  typography: SKIP,
});
const shape = (type, fill = true) => ({ sel: `.shape-block[data-shape-type="${type}"]`, p: 'shape', sec: shapeSec(fill), exc: shapeExc(fill) });

export default {
  p: 'shape',
  /* template·export 절 = 첫 판 옛 몸(계약 v2.1 F) → 다리 안 걸음
   * Selection 색 = 판정 ① 대기 · 이미 Component 탭(special) 칸이라 다리 안 걸고 그대로 둠 */
  sec: {},
  byBlock: [
    shape('rectangle'),
    shape('ellipse'),
    shape('polygon'),
    shape('star'),
    shape('line', false),
    shape('arrow', false),
    { sel: '.divider-block', p: 'dvd',
      sec: { position: XY, layout: { 'dimensions:0-0': 'dvd-width-number', 'dimensions:0-1': 'dvd-length-number', 'indiv-pad': 'dvd-padx-number' }, appearance: APP },
      exc: { position: { dim: ROT_DIM }, layout: { dim: { 'exclude-padding:0-0': NO, 'clip-content:0-0': NO } }, fill: SKIP, stroke: SKIP, effects: SKIP, typography: SKIP } },
    { sel: '.gap-block', p: 'gap',
      sec: { layout: { 'dimensions:0-0': 'gap-w-number', 'dimensions:0-1': 'gap-number', 'dimensions:end': 'gap-ratio' }, appearance: APP },
      exc: { position: SKIP, typography: SKIP, fill: SKIP, stroke: SKIP, selection: SKIP, effects: SKIP, layoutguide: SKIP, gif: SKIP,
        layout: { dim: { 'dimensions:0-0': '간격은 줄 폭을 따라요 — 높이만 정해요', 'dimensions:end': '간격은 줄 폭을 따라요 — 높이만 정해요', 'indiv-pad:0-0': '간격은 패딩 칸이 없어요 — 높이로 정해요', 'exclude-padding:0-0': NO, 'clip-content:0-0': NO } } } },
    { sel: '.laurel-block', p: 'lrl',
      sec: { position: XY, layout: { 'exclude-padding:0-0': 'lrl-fullbleed-toggle' }, fill: { color: 'lrl-all-color-row' }, appearance: APP },
      exc: { position: { dim: ROT_DIM }, stroke: SKIP, effects: SKIP, typography: SKIP,
        layout: { dim: { 'dimensions:0-0': NO, 'dimensions:0-1': NO, 'dimensions:end': NO, 'indiv-pad:0-0': NO, 'clip-content:0-0': NO } },
        fill: { dim: { 'cvar:0-0': NO } } } },
    { sel: '.bridge-block', p: 'brg',
      sec: { position: XY, appearance: APP },
      exc: { position: { dim: ROT_DIM }, layout: SKIP, stroke: SKIP, effects: SKIP, typography: SKIP, fill: { dim: { 'cvar:0-0': NO } } } },
    { sel: '.radial-block', p: 'rdl',
      sec: { position: XY, layout: { 'indiv-pad': 'rdl-padx-number', 'exclude-padding:0-0': 'rdl-fullbleed-toggle', 'clip-content:0-0': 'rdl-clip-toggle' },
        typography: { 'weight-size:0-0': 'rdl-typo-font-weight', 'weight-size:0-1': 'rdl-typo-size-number' },
        stroke: { 'stroke-sides': 'rdl-stroke-body' }, appearance: APP },
      exc: { position: { dim: ROT_DIM }, effects: SKIP,
        layout: { dim: { 'dimensions:0-0': NO, 'dimensions:0-1': NO, 'dimensions:end': NO } },
        typography: { keepOld: ['weight-size'], notes: ['판정 대기 · 지디 261223 ⓑ · 부위 라벨(지디 판정 A4 261128 · rpqa g4#8) 유지 — 크기 줄(weight-size)만 옛 몸 그대로'], dim: { 'font:0-0': NO, 'text-style:0-0': NO, 'line-height:0-0': NO, 'line-height:0-1': NO, 'text-alignment:0-0': NO } },
        fill: { dim: { 'cvar:0-0': NO } } } },
  ],
};
