/* 묶음 chart 다리(계약 v2) — 첫 판 = tools/dstd-gen.mjs 초안 · 이 판 = Generator 손(조사 g5·g6·g7·g8 · 블럭 29·37·30·55·32)
 * 묶음 공통 sec = 없음(template·export 절 = 첫 판 옛 몸 · 계약 v2.1) · 모두 byBlock · 판정 대기 줄 = exc notes «현빈 261223 확정(추천대로)»
 * 55 듀오 = 옛 저장본 .duo-block(읽을 때 .grid-block 으로 승격) — 새로 넣은 듀오는 29 항목을 탄다(DOM 으로 못 가름) */
const ROT = { 'rotation:0-0': '이 블럭은 회전이 없어요', 'rotation:0-1': '이 블럭은 회전이 없어요', 'rotation:0-2': '이 블럭은 회전이 없어요', 'rotation:0-3': '이 블럭은 회전이 없어요' };
const ROT_NOTE = '현빈 261223 확정(추천대로) ⑩ 회전 없는 블럭 회전 줄 = dim(까닭)';
const NO = '이 블럭은 이 칸을 받지 않아요';
const GAP_MISS = { 'gap:0-0': '열이 하나면 열 간격이 없어요', 'gap:0-1': '줄이 하나면 줄 간격이 없어요' };
const SIDES_NOTE = '판정 8 (가) 반영 중 · 시험 전 · 이 블럭 Stroke 는 면별 굵기 덩이({p}-stroke-sides · sidesSlotHTML)를 안 그림(strokeSectionHTML 에 sides 안 넘김) → skip 할 덩이 없음 · stroke-sides 줄 = stroke 몸 통째';
const FILL2 = '판정 2 (고쳐 씀 · 현빈 261223) 반영 중 · 시험 전 · Fill 이 글자색인 블럭 = 라벨 색 줄 «Text»(color-text · mol-fill) · 기본 color 줄 dim';
const FILL_DIM = { 'color:0-0': '이 블럭 색은 아래 Text 줄에서 바꿔요' };
/* 현빈 18961 · 18966 — 37 인포 = 바탕 6ecb8848a 다리 그대로(차례·comp·간격 손 0) · 55 듀오 = 범위 안(29 와 같은 바꿈) */
const GAP_MISS0 = { 'gap:0-0': '열이 하나면 열 간격이 없어요', 'gap:0-1': '줄이 하나고 아래 블럭이 없으면 간격이 없어요' };
const SKIP = { skip: ['*'], notes: ['현빈 261223 확정(추천대로) ⑥ 이 블럭이 안 그리는 절 = skip *'] };

/* 8910 live v11.7 29·37·55 Layout 차례 = 너비 › 피커(접힌 머리) › 비율 › 간격 › 가로·세로 정렬 › ＋ 블럭 넣기 › Padding › 좌우 패딩 제외 */
const GRID_PLACE = [{ after: 'dimensions', nodes: ['#{p}-grid-picker', '#{p}-col-ratio', '[data-rid="gap"]', '#{p}-halign-group', '#{p}-valign-group', '#{p}-kids-section', '[data-rid="indiv-pad"]', '[data-rid="exclude-padding"]'] }];
const gridSec = {
  position: { 'position:0-0': '{p}-x-number', 'position:0-1': '{p}-y-number' },
  layout: { 'dimensions:0-0': '{p}-width-number', 'dimensions:end': '{p}-ratio', 'indiv-pad': '{p}-cellpady-number', 'exclude-padding:0-0': '{p}-use-padx', 'gap:0-0': '{p}-col-gap-number', 'gap:0-1': '{p}-row-gap-number' },
  fill: { 'color:0-0': '{p}-cellall-bg-hex' },
  stroke: { 'stroke-sides': '{p}-stroke-body' },
  appearance: { corners: '{p}-opacity' },
  gif: { 'create-gif:0-0': 'open-anim-btn' },
};
const gridExc = {
  position: { dim: ROT, notes: [ROT_NOTE] },
  layout: { dim: { 'dimensions:0-1': '높이는 내용이 정해요(Hug)', 'clip-content:0-0': NO }, dimIfMissing: GAP_MISS, place: GRID_PLACE, comp: ['#grd-child-gap-number', '#grd-flatten-cols', '#grd-nest-valign-group'], notes: ['판정 3 (가) 반영 중 · 시험 전 · grd-col-gap → gap:0-0 · grd-row-gap → gap:0-1 · 1열/1행 = 앱이 칸 안 그림 → dimIfMissing · Component 탭 2단계(지디 261224) 블럭 간격·피커째 Flatten·중첩 열 세로 정렬 = Component(comp · moveComp)'] },
  appearance: { comp: ['#grd-img-clip-toggle'] },
  fill: { dim: { 'cvar:0-0': NO } },
  stroke: { notes: [SIDES_NOTE] },
  typography: SKIP,
  selection: SKIP,
};
const ifgSec = { ...gridSec, layout: { ...gridSec.layout, 'gap:0-1': ['{p}-row-gap-number', '{p}-child-gap-number'] } };
const { appearance: _a37, ...ifgExc0 } = gridExc;
const ifgExc = { ...ifgExc0, layout: { dim: { 'dimensions:0-1': '높이는 내용이 정해요(Hug)', 'clip-content:0-0': NO }, dimIfMissing: GAP_MISS0, notes: ['판정 3 (가) 반영 중 · 시험 전 · grd-col-gap → gap:0-0 · grd-row-gap + 블럭 간격 grd-child-gap → gap:0-1(값 배열) · 1열/1행·자식 없음 = 앱이 칸 안 그림 → dimIfMissing'] } };

export default {
  p: 'grd',
  blocks: ['29', '37', '30', '55', '32'],
  sec: {},
  byBlock: [
    { sel: '.grid-block[data-ifg-preset]', p: 'grd', sec: ifgSec, exc: ifgExc },
    { sel: '.grid-block', p: 'grd', sec: gridSec, exc: gridExc },
    {
      sel: '.duo-block', p: 'grd',
      sec: {
        stroke: { 'stroke-sides': '{p}-stroke-body' },
        gif: { 'create-gif:0-0': 'open-anim-btn' },
        layout: { 'exclude-padding:0-0': '{p}-use-padx', 'gap:0-0': '{p}-col-gap-number', 'gap:0-1': '{p}-row-gap-number' },
      },
      exc: {
        position: { dim: { ...ROT, 'position:0-0': '떠 있을 때만 써요', 'position:0-1': '떠 있을 때만 써요' }, notes: [ROT_NOTE] },
        layout: { dim: { 'dimensions:0-0': '너비 모드와 함께 써요 — 높이 칸 없음', 'dimensions:0-1': '높이는 내용이 정해요(Hug)', 'indiv-pad:0-0': '위아래 여백만 있어요', 'clip-content:0-0': NO }, dimIfMissing: GAP_MISS, place: GRID_PLACE, comp: ['#grd-child-gap-number', '#grd-flatten-cols', '#grd-nest-valign-group'], notes: ['판정 3 (가) 반영 중 · 시험 전 · Component 탭 2단계 55 Flatten·자식 틈·중첩 열 세로 정렬 = comp · 현빈 18966 55 = 범위 안'] },
        fill: { dim: { 'cvar:0-0': NO } },
        stroke: { notes: [SIDES_NOTE] },
        appearance: { dim: { 'corners:0-0': NO }, comp: ['#grd-img-clip-toggle'] },
        typography: SKIP,
        selection: SKIP,
      },
    },
    {
      sel: '.table-block', p: 'tbl',
      sec: {
        position: { 'position:0-0': '{p}-x-number', 'position:0-1': '{p}-y-number' },
        layout: { 'indiv-pad': '{p}-pad-number' },
        typography: { 'font:0-0': '{p}-font-picker', 'weight-size:0-1': '{p}-size-number' },
        fill: { 'color-text:0-0': '{p}-text-hex', 'color-text:end': '{p}-fill-eye' },
        appearance: { corners: '{p}-opacity' },
        stroke: { 'stroke-sides': '{p}-stroke-body' },
      },
      exc: {
        position: { dim: ROT, notes: [ROT_NOTE] },
        layout: { dim: { 'dimensions:0-0': NO, 'dimensions:0-1': NO, 'exclude-padding:0-0': NO, 'clip-content:0-0': NO, 'gap:0-0': '이 표는 칸 간격을 Component 탭에서 정해요', 'gap:0-1': '이 표는 칸 간격을 Component 탭에서 정해요' }, notes: ['판정 3 (가) 반영 중 · 시험 전'], comp: ['[id^="{p}-img-h-num-"]'] },
        typography: { dim: { 'weight-size:0-0': NO, 'text-style:0-0': NO, 'line-height:0-0': NO, 'line-height:0-1': NO, 'text-alignment:0-0': NO } },
        fill: { dim: { ...FILL_DIM, 'cvar:0-0': NO }, notes: [FILL2 + ' · tbl-text → color-text'] },
        stroke: { notes: [SIDES_NOTE + ' · 변 고르개(edge-select)는 stroke 몸(tbl-stroke-body) 안에 같이 감'] },
        effects: SKIP,
        gif: SKIP,
        selection: SKIP,
      },
    },
    {
      sel: '.graph-block', p: 'grb',
      sec: {
        position: { 'position:0-0': '{p}-x-number', 'position:0-1': '{p}-y-number' },
        layout: { 'dimensions:0-0': '{p}-w-number', 'dimensions:0-1': '{p}-h-number', 'dimensions:end': '{p}-ratio', 'gap:0-0': '{p}-item-gap-number', 'gap:0-1': '{p}-seg-gap-number' },
        typography: { 'weight-size:0-1': '{p}-label-size-number' },
        fill: { 'color-text:0-0': '{p}-label-hex', 'color-text:end': '{p}-fillsec-eye' },
        appearance: { corners: '{p}-opacity' },
        effects: { effects: '{p}-fx-shadow' },
        selection: { 'accent:0-0': '{p}-vlabel-hex', 'text-color:0-0': '{p}-xlabel-hex' },
      },
      exc: {
        position: { dim: ROT, notes: [ROT_NOTE] },
        layout: { dim: { 'indiv-pad:0-0': '좌우 여백만 있어요', 'exclude-padding:0-0': NO, 'clip-content:0-0': NO }, dimIfMissing: { 'gap:0-1': '이 블럭은 간격이 하나예요' }, notes: ['판정 3 (가) 반영 중 · 시험 전 · grb-item-gap → gap:0-0 · 마디 간격 grb-seg-gap → gap:0-1(마디 있는 유형만 · 없으면 dimIfMissing)'] },
        typography: { keepOld: ['weight-size'], notes: ['판정 대기 · 지디 261223 ⓑ · 부위 라벨(지디 판정 A4 261128 · rpqa g4#8) 유지 — 크기 줄(weight-size)만 옛 몸 그대로'], dim: { 'font:0-0': NO, 'weight-size:0-0': NO, 'text-style:0-0': NO, 'line-height:0-0': NO, 'line-height:0-1': NO, 'text-alignment:0-0': NO } },
        fill: { dim: { ...FILL_DIM, 'cvar:0-0': NO }, notes: [FILL2 + ' · grb-label → color-text'],
          comp: ['#grb-bar-hex', '#grb-bar2-hex', '#grb-fillarea-toggle', '#grb-fill-hex', '#grb-fillalpha-number', '#grb-grid-hex', '#grb-track-hex'] },   /* Component 탭 카탈로그 2단계 — 32 바 색·색 A·B·면 채우기·면 색·면 투명도·격자 색·모양 칠 = Component(chart 깃발 끔 = 안 탐) */
        selection: { dim: { 'secondary:0-0': 'Text color is in Fill' }, notes: ['판정 1 (가) 반영 중 · 시험 전 · 값 색 → accent · 카테고리 색 → text-color · 라벨 전체 색(grb-label) = Fill Text 줄(지디 판정 (나) 261223) · 깃발 f6 켬이면 special 절 = 바탕(apply.js 05fb17bbb)이 selection 으로 끌어옴'] },
        stroke: SKIP,
        gif: SKIP,
      },
    },
  ],
};
