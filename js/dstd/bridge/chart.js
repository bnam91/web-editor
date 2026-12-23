/* 묶음 chart 다리(계약 v2) — 첫 판 = tools/dstd-gen.mjs 초안 · 이 판 = Generator 손(조사 g5·g6·g7·g8 · 블럭 29·37·30·55·32)
 * 묶음 공통 sec = 없음(template·export 절 = 첫 판 옛 몸 · 계약 v2.1) · 모두 byBlock · 판정 대기 줄 = exc notes «현빈 261223 확정(추천대로)»
 * 55 듀오 = 옛 저장본 .duo-block(읽을 때 .grid-block 으로 승격) — 새로 넣은 듀오는 29 항목을 탄다(DOM 으로 못 가름) */
const ROT = { 'rotation:0-0': '이 블럭은 회전이 없어요', 'rotation:0-1': '이 블럭은 회전이 없어요', 'rotation:0-2': '이 블럭은 회전이 없어요', 'rotation:0-3': '이 블럭은 회전이 없어요' };
const ROT_NOTE = '현빈 261223 확정(추천대로) ⑩ 회전 없는 블럭 회전 줄 = dim(까닭)';
const NO = '이 블럭은 이 칸을 받지 않아요';
const SKIP = { skip: ['*'], notes: ['현빈 261223 확정(추천대로) ⑥ 이 블럭이 안 그리는 절 = skip *'] };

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
  layout: { dim: { 'dimensions:0-1': '높이는 내용이 정해요(Hug)', 'clip-content:0-0': NO }, notes: ['판정 3 (가) 반영 중 · 시험 전 · grd-col/row-gap-number → gap 줄 · 블럭 간격(grd-child-gap-number) = 표준 gap 줄 한 칸뿐이라 rest(바탕 필요)'] },
  fill: { dim: { 'cvar:0-0': NO } },
  stroke: { notes: ['판정 8 (가) 반영 중 · 시험 전 · 면별 굵기 = stroke 몸째 실림 · 바탕 sides 덩이 id 생기면 skip stroke-sides'] },
  typography: SKIP,
  selection: SKIP,
};

export default {
  p: 'grd',
  blocks: ['29', '37', '30', '55', '32'],
  sec: {},
  byBlock: [
    { sel: '.grid-block[data-ifg-preset]', p: 'grd', sec: gridSec, exc: gridExc },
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
        layout: { dim: { 'dimensions:0-0': '너비 모드와 함께 써요 — 높이 칸 없음', 'dimensions:0-1': '높이는 내용이 정해요(Hug)', 'indiv-pad:0-0': '위아래 여백만 있어요', 'clip-content:0-0': NO }, notes: ['판정 3 (가) 반영 중 · 시험 전'] },
        fill: { dim: { 'cvar:0-0': NO } },
        stroke: { notes: ['판정 8 (가) 반영 중 · 시험 전 · 바탕 sides 덩이 id 생기면 skip stroke-sides'] },
        appearance: { dim: { 'corners:0-0': NO } },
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
        fill: { color: '{p}-text-hex' },
        appearance: { corners: '{p}-opacity' },
        stroke: { 'stroke-sides': '{p}-stroke-body' },
      },
      exc: {
        position: { dim: ROT, notes: [ROT_NOTE] },
        layout: { dim: { 'dimensions:0-0': NO, 'dimensions:0-1': NO, 'exclude-padding:0-0': NO, 'clip-content:0-0': NO, 'gap:0-0': '이 표는 칸 간격을 Component 탭에서 정해요' }, notes: ['판정 3 (가) 반영 중 · 시험 전'] },
        typography: { dim: { 'weight-size:0-0': NO, 'text-style:0-0': NO, 'line-height:0-0': NO, 'line-height:0-1': NO, 'text-alignment:0-0': NO } },
        fill: { dim: { 'cvar:0-0': NO }, notes: ['현빈 261223 확정(추천대로) ② Fill = 글자색 블럭 → 표준 Fill 색 줄 다리(tbl-text)'] },
        stroke: { notes: ['판정 8 (가) 반영 중 · 시험 전 · 변 고르개는 stroke 몸(tbl-stroke-body) 안에 같이 감 · 바탕 sides 덩이 id 생기면 skip stroke-sides'] },
        effects: SKIP,
        gif: SKIP,
        selection: SKIP,
      },
    },
    {
      sel: '.graph-block', p: 'grb',
      sec: {
        position: { 'position:0-0': '{p}-x-number', 'position:0-1': '{p}-y-number' },
        layout: { 'dimensions:0-0': '{p}-w-number', 'dimensions:0-1': '{p}-h-number', 'dimensions:end': '{p}-ratio', 'gap:0-0': '{p}-item-gap-number' },
        typography: { 'weight-size:0-1': '{p}-label-size-number' },
        fill: { color: '{p}-label-hex' },
        appearance: { corners: '{p}-opacity' },
        effects: { effects: '{p}-fx-shadow' },
        selection: { 'accent:0-0': '{p}-vlabel-hex', 'text-color:0-0': '{p}-xlabel-hex' },
      },
      exc: {
        position: { dim: ROT, notes: [ROT_NOTE] },
        layout: { dim: { 'indiv-pad:0-0': '좌우 여백만 있어요', 'exclude-padding:0-0': NO, 'clip-content:0-0': NO }, notes: ['판정 3 (가) 반영 중 · 시험 전 · grb-item-gap-number → gap 줄 · 마디 간격 grb-seg-gap-number = rest'] },
        typography: { keepOld: ['weight-size'], notes: ['판정 대기 · 지디 261223 ⓑ · 부위 라벨(지디 판정 A4 261128 · rpqa g4#8) 유지 — 크기 줄(weight-size)만 옛 몸 그대로'], dim: { 'font:0-0': NO, 'weight-size:0-0': NO, 'text-style:0-0': NO, 'line-height:0-0': NO, 'line-height:0-1': NO, 'text-alignment:0-0': NO } },
        fill: { dim: { 'cvar:0-0': NO } },
        selection: { dim: { 'secondary:0-0': '이 블럭은 보조 색이 없어요' }, notes: ['판정 1 (가) 반영 중 · 시험 전 · 값 색 → accent · 카테고리 색 → text-color · 깃발 f6 켬이면 절이 special 로 가 다리 못 닿음(바탕 필요)'] },
        stroke: SKIP,
        gif: SKIP,
      },
    },
  ],
};
