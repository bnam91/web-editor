/* 묶음 chart 다리(계약 v2) — 첫 판 = tools/dstd-gen.mjs 초안 · 이 판 = Generator 손(조사 g5·g6·g7·g8 · 블럭 29·37·30·55·32)
 * 묶음 공통 sec = 다섯 블럭 모두 같은 Template 절만 · 나머지는 byBlock · 판정 대기 줄 = exc notes «판정 대기 · 추천»
 * 55 듀오 = 옛 저장본 .duo-block(읽을 때 .grid-block 으로 승격) — 새로 넣은 듀오는 29 항목을 탄다(DOM 으로 못 가름) */
const ROT = { 'rotation:0-0': '이 블럭은 회전이 없어요', 'rotation:0-1': '이 블럭은 회전이 없어요', 'rotation:0-2': '이 블럭은 회전이 없어요', 'rotation:0-3': '이 블럭은 회전이 없어요' };
const ROT_NOTE = '판정 대기 · 추천 ⑩ 회전 없는 블럭 회전 줄 = dim(까닭)';
const NO = '이 블럭은 이 칸을 받지 않아요';
const SKIP = { skip: ['*'], notes: ['판정 대기 · 추천 ⑥ 이 블럭이 안 그리는 절 = skip *'] };

const gridSec = {
  position: { 'position:0-0': '{p}-x-number', 'position:0-1': '{p}-y-number' },
  layout: { 'dimensions:0-0': '{p}-width-number', 'dimensions:end': '{p}-ratio', 'indiv-pad': '{p}-cellpady-number', 'exclude-padding:0-0': '{p}-use-padx' },
  fill: { 'color:0-0': '{p}-cellall-bg-hex' },
  stroke: { 'stroke-sides': '{p}-stroke-body' },
  appearance: { corners: '{p}-cellall-radius' },
  gif: { 'create-gif:0-0': 'open-anim-btn' },
};
const gridExc = {
  position: { dim: ROT, notes: [ROT_NOTE] },
  layout: { dim: { 'dimensions:0-1': '높이는 내용이 정해요(Hug)', 'clip-content:0-0': NO }, notes: ['판정 대기 · 추천 ③ Gap = c(rest)'] },
  fill: { dim: { 'cvar:0-0': NO } },
  typography: SKIP,
  selection: SKIP,
};

export default {
  p: 'grd',
  blocks: ['29', '37', '30', '55', '32'],
  sec: {
    template: { 'template-name:0-0': 'blk-tpl-name', folder: 'blk-tpl-folder', 'tags-comma:0-0': 'blk-tpl-tags', 'save:0-0': 'blk-tpl-save' },
  },
  byBlock: [
    { sel: '.grid-block[data-ifg-preset]', p: 'grd', sec: gridSec, exc: gridExc },
    { sel: '.grid-block', p: 'grd', sec: gridSec, exc: gridExc },
    {
      sel: '.duo-block', p: 'grd',
      sec: {
        stroke: { 'stroke-sides': '{p}-stroke-body' },
        gif: { 'create-gif:0-0': 'open-anim-btn' },
        layout: { 'exclude-padding:0-0': '{p}-use-padx' },
      },
      exc: {
        position: { dim: { ...ROT, 'position:0-0': '떠 있을 때만 써요', 'position:0-1': '떠 있을 때만 써요' }, notes: [ROT_NOTE] },
        layout: { dim: { 'dimensions:0-0': '너비 모드와 함께 써요 — 높이 칸 없음', 'dimensions:0-1': '높이는 내용이 정해요(Hug)', 'indiv-pad:0-0': '위아래 여백만 있어요', 'clip-content:0-0': NO } },
        fill: { dim: { 'cvar:0-0': NO } },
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
        fill: { 'color:0-0': '{p}-text-hex' },
        stroke: { 'stroke-sides': '{p}-stroke-body' },
      },
      exc: {
        position: { dim: ROT, notes: [ROT_NOTE] },
        layout: { dim: { 'dimensions:0-0': NO, 'dimensions:0-1': NO, 'exclude-padding:0-0': NO, 'clip-content:0-0': NO } },
        typography: { dim: { 'weight-size:0-0': NO, 'text-style:0-0': NO, 'line-height:0-0': NO, 'line-height:0-1': NO, 'text-alignment:0-0': NO } },
        fill: { dim: { 'cvar:0-0': NO }, notes: ['판정 대기 · 추천 ② Fill = 글자색 블럭 → 표준 Fill 색 줄 다리(tbl-text)'] },
        stroke: { notes: ['판정 대기 · 추천 ⑧ 면별 굵기 = c(rest) · 변 고르개는 stroke 몸(tbl-stroke-body) 안에 같이 감'] },
        appearance: { dim: { 'corners:0-0': '표는 반지름 키가 없어요' } },
        effects: SKIP,
        gif: SKIP,
        selection: SKIP,
      },
    },
    {
      sel: '.graph-block', p: 'grb',
      sec: {
        position: { 'position:0-0': '{p}-x-number', 'position:0-1': '{p}-y-number' },
        layout: { 'dimensions:0-0': '{p}-w-number', 'dimensions:0-1': '{p}-h-number', 'dimensions:end': '{p}-ratio' },
        typography: { 'weight-size:0-1': '{p}-label-size-number' },
        fill: { 'color:0-0': '{p}-label-hex' },
        selection: { 'accent:0-0': '{p}-vlabel-hex', 'text-color:0-0': '{p}-xlabel-hex' },
        effects: { effects: '{p}-fx-shadow' },
      },
      exc: {
        position: { dim: ROT, notes: [ROT_NOTE] },
        layout: { dim: { 'indiv-pad:0-0': '좌우 여백만 있어요', 'exclude-padding:0-0': NO, 'clip-content:0-0': NO }, notes: ['판정 대기 · 추천 ③ Gap = c(rest)'] },
        typography: { dim: { 'font:0-0': NO, 'weight-size:0-0': NO, 'text-style:0-0': NO, 'line-height:0-0': NO, 'line-height:0-1': NO, 'text-alignment:0-0': NO } },
        fill: { dim: { 'cvar:0-0': NO } },
        appearance: { dim: { 'corners:0-0': '그래프는 모서리가 없어요' } },
        selection: { dim: { 'secondary:0-0': NO }, notes: ['판정 대기 · 추천 ① 깃발로 Component 에 간 값·카테고리 색 → 표준 Selection 다리'] },
        stroke: SKIP,
        gif: SKIP,
      },
    },
  ],
};
