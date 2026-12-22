/* card 묶음 공통 덮개(손으로 씀 · 꼴 = js/dstd/exceptions.js 머리말) — 열두 블럭 모두 같은 것만 · 블럭마다 다른 것 = bridge/card.js byBlock[].exc
 * notes = 기록만(apply 는 안 읽음) · «판정 대기 · 추천» = 현빈 답 전 추천값으로 지음 */
const ROT = '이 블럭은 회전이 없어요';
const CHAIN = '글 정렬 사슬은 정렬 줄 안에 있어요';
export default {
  position: {
    dim: { 'rotation:0-0': ROT, 'rotation:0-1': ROT, 'rotation:0-2': ROT, 'rotation:0-3': ROT, 'alignment:end': CHAIN },
    notes: [
      { block: '*', rule: '⑩ 회전 없는 블럭 회전 줄 → dim(까닭)', src: 'positionHeadToolsHTML rotCan:false', keep: '판정 대기 · 추천' },
      { block: '*', rule: '정렬 6 = 앱 정렬 줄 통째(사슬 포함)를 alignment:0-0 칸에 · 끝 칸은 흐림', src: 'js/props/_helpers.js floatAlignRowHTML', keep: '' },
    ],
  },
  effects: {
    notes: [{ block: '41,50', rule: '④ 그림자 3단 → b dim(effects:0-0) · 앱 효과 줄은 rest', src: 'prop-cert.js:82 · prop-innercard.js:54', keep: '판정 대기 · 추천' }],
  },
  selection: {
    notes: [{ block: '35,36', rule: '① 깃발로 Component 에 간 Selection 색 → 표준 Selection 다리(색 칸 id) · 깃발 f6 끔일 때만 data-sec=selection', src: 'prop-step.js:180 · prop-chat.js:212', keep: '판정 대기 · 추천' }],
  },
  layout: {
    notes: [
      { block: '35,36,43,31', rule: '③ Gap → c(rest)', src: 'layoutGapSlotHTML', keep: '판정 대기 · 추천' },
      { block: '*', rule: '⑦ 글 블럭 Dimensions 끝 Hug → c · 끝 칸 📌 dim(dimensions:end)', src: '', keep: '판정 대기 · 추천' },
      { block: '*', rule: '⑧ 면별 굵기 · ⑨ 밑줄 → c(rest) — 이 묶음엔 해당 칸 없음', src: '', keep: '판정 대기 · 추천' },
    ],
  },
  template: {
    notes: [{ block: '*', rule: '⑤ 새 폴더 → a(폴더 줄 통째 folder) — 새 폴더 칸(blk-tpl-folder-new)은 공용 폼 안이라 따라오지 않음', src: 'js/props/_panel-frame.js:241', keep: '판정 대기 · 추천' }],
  },
  fill: {
    notes: [{ block: '*', rule: '② Fill = 글자색 블럭 → 표준 Fill 색 줄 다리 — 이 묶음엔 해당 없음(비교표 칸 글자색은 칸 고름 때만)', src: 'prop-comparison.js:223', keep: '판정 대기 · 추천' }],
  },
  typography: {
    notes: [{ block: '*', rule: '⑥ 절 몇 개만 그리는 블럭의 나머지 절 → skip *', src: 'groups.json secs', keep: '판정 대기 · 추천' }],
  },
};
