/* asset 묶음 다리 — 계약 v2(js/dstd/apply.js · bridge.js 머리말) · 손으로 씀(대성 261223 Generator · 옛 생성 초안 갈음)
 * 근거 = 조사 /Users/a1/rp-serve/catalog/docs/dstd/g1~g8.json(블럭 → 절 → fields verdict a|b|c · std_missing) + 패널 코드 id(js/props/prop-*.js · _*-section.js)
 * 블럭 갈래: 14~19 = 에셋 패널 한 벌(prop-asset.js) — 14~18 은 DOM 으로 못 가름(style 크기만 다름) → 한 항목 · 19 로고 = data-preset="logo"
 *            57·58 = 목업 한 벌 · 69·69m = 벡터 한 벌(다색 = 색 줄 vb-g<k> → rest) · 67 그라데이션 · 20 원 아이콘 · 21 Iconify
 * 절 key = 앱 data-sec · size·padding = 앱 Layout 묶음 몸(LAYOUT_GROUP) — SECTIONS 에 section-size/padding 없음 → apply 별칭 전엔 안 돎(보고 줄)
 * 모듈 줄(stroke-sides·corners·indiv-pad·effects) 못 받음 = skip '<rid>'(apply 가 줄 통째 dim 을 안 받음 · 까닭은 note)
 * 판정 대기(현빈 답 전 · 추천값) = note 에 «판정 대기 · 추천» */

const WHY = {
  none: '이 블럭은 이 칸을 받지 않아요',
  alignText: '이 블럭은 글이 없어 글 정렬 사슬을 받지 않아요',
  pin: '이 블럭은 높이 고정(📌)을 받지 않아요',
  cvar: '이 블럭은 색 변수 칩을 받지 않아요',
  flip: '반전은 다음 판(새 저장 키 검토 뒤)',
  oneSize: '크기는 한 칸(Size)으로 정해요 — 정비율',
  mkpH: '높이는 기기 비율이 정해요',
  noPad: '이 블럭은 패딩 칸이 없어요',
};

const pos = (p, extra = {}) => ({
  'position:0-0': `${p}-x-number`,
  'position:0-1': `${p}-y-number`,
  'rotation:0-0': extra.rot || `${p}-rot-number`,
  'rotation:0-1': extra.r90 || `${p}-rot-90`,
  'rotation:0-2': extra.fh || `${p}-flip-h`,
  'rotation:0-3': extra.fv || `${p}-flip-v`,
  ...(extra.align ? { 'alignment:0-0': extra.align } : {}),
});
const posX = (more = {}) => ({ dim: { 'alignment:end': WHY.alignText, ...more } });

const ASSET_SEC = {
  position: { ...pos('asset', { align: 'asset-align-group' }) },
  size: { 'dimensions:0-0': 'asset-w-number', 'dimensions:0-1': 'asset-h-number' },
  padding: { 'exclude-padding:0-0': 'asset-padx-toggle', 'clip-content:0-0': 'asset-clip-toggle' },
  fill: { 'color:0-0': 'asset-bg-hex' },
  stroke: { 'stroke-sides': 'asset-stroke-controls' },
  appearance: { corners: 'asset-r-number' },
  effects: { effects: 'asset-fx-list' },
  gif: { 'create-gif:0-0': 'open-anim-btn' },
};
const ASSET_EXC = {
  position: posX({ 'rotation:0-2': WHY.flip, 'rotation:0-3': WHY.flip }),
  size: { skip: ['indiv-pad', 'exclude-padding', 'clip-content'], dim: { 'dimensions:end': WHY.pin } },
  padding: { skip: ['dimensions', 'indiv-pad'] },
  fill: { dim: { 'cvar:0-0': WHY.cvar } },
};

export default {
  p: 'asset',
  blocks: ['17', '57', '67', '69', '18', '58', '69m', '19', '20', '21', '14', '15', '16'],
  /* 묶음 공통 = 블럭 Template 절(_panel-frame.js blockTemplateSection · 모든 블럭 같은 id) */
  sec: {
    template: {
      'template-name:0-0': 'blk-tpl-name',
      folder: 'blk-tpl-folder',
      'tags-comma:0-0': 'blk-tpl-tags',
      'save:0-0': 'blk-tpl-save',
    },
  },
  byBlock: [
    {
      sel: '.asset-block[data-preset="logo"]', blocks: ['19'], p: 'asset', sec: ASSET_SEC, exc: ASSET_EXC,
      note: ['folder 줄 통째 = 판정 대기 ⑤ · 추천 a(blk-tpl-folder 만 · 새 폴더 칸 blk-tpl-folder-new 는 감싼 id 없어 rest)'],
    },
    {
      sel: '.asset-block', blocks: ['14', '15', '16', '17', '18'], p: 'asset', sec: ASSET_SEC, exc: ASSET_EXC,
      note: ['14~18 = 같은 패널 · DOM 가름 없음(크기만) — 조사 c 수가 블럭마다 달라도 다리는 한 벌'],
    },
    {
      sel: '.mockup-block', blocks: ['57', '58'], p: 'mkp',
      sec: {
        position: pos('mkp'),
        size: { 'dimensions:0-0': 'mkp-width-number' },
      },
      exc: {
        position: posX(),
        size: { skip: ['indiv-pad', 'exclude-padding', 'clip-content'], dim: { 'dimensions:0-1': WHY.mkpH, 'dimensions:end': WHY.pin } },
        appearance: { skip: ['corners'] },
        effects: { skip: ['effects'] },
      },
      note: ['그림자 3단(mkp-fx-shadow) = 판정 대기 ④ · 추천 b dim — 모듈 줄이라 dim 못 함 → rest', '정렬 6 = id 없음(공용 flowAlignLiveHTML) → rest'],
    },
    {
      sel: '.gradient-block', blocks: ['67'], p: 'grad',
      sec: {
        fill: { 'color:0-0': 'grad-fill-hex' },
        size: { 'dimensions:0-0': 'grad-width-num', 'dimensions:0-1': 'grad-height-num' },
      },
      exc: {
        fill: { dim: { 'cvar:0-0': WHY.cvar } },
        size: { skip: ['indiv-pad', 'exclude-padding', 'clip-content'], dim: { 'dimensions:end': WHY.pin } },
        appearance: { skip: ['corners'] },
      },
      note: ['Position 절 없음(늘 떠 있음 · 일부러) — 앱에 절 자체가 없어 skip 불필요'],
    },
    {
      sel: '.vector-block', blocks: ['69', '69m'], p: 'vb',
      sec: {
        position: pos('vb', { rot: 'vb-rotate-deg', r90: 'vb-rotate-90' }),
        fill: { 'color:0-0': 'vb-hex' },
        size: { 'dimensions:0-0': 'vb-w', 'dimensions:0-1': 'vb-h' },
        effects: { effects: 'vb-fx-list' },
      },
      exc: {
        position: posX(),
        fill: { dim: { 'cvar:0-0': WHY.cvar } },
        size: { skip: ['indiv-pad', 'exclude-padding', 'clip-content'], dim: { 'dimensions:end': WHY.pin } },
        stroke: { skip: ['stroke-sides'] },
        appearance: { skip: ['corners'] },
      },
      note: ['69m 다색 = 색 줄 vb-g<k>-* → rest(vb-hex 없음)', '면별 굵기 = 판정 대기 ⑧ · 추천 c(rest) — 선 몸 감싼 id 없음 → 선 절 통째 rest', '정렬 6 = id 없음 → rest'],
    },
    {
      sel: '.icon-circle-block', blocks: ['20'], p: 'icb',
      sec: {
        position: pos('icb'),
        fill: { 'color:0-0': 'icb-bg-hex' },
        size: { 'dimensions:0-0': 'icb-size-number' },
      },
      exc: {
        position: posX(),
        fill: { dim: { 'cvar:0-0': WHY.cvar } },
        size: { skip: ['indiv-pad', 'exclude-padding', 'clip-content'], dim: { 'dimensions:0-1': WHY.oneSize, 'dimensions:end': WHY.pin } },
        padding: { skip: ['dimensions', 'indiv-pad'], dim: { 'exclude-padding:0-0': WHY.none, 'clip-content:0-0': '내용 자르기는 Content 절(icb-clip-toggle)에 있어요' } },
        stroke: { skip: ['stroke-sides'] },
        appearance: { skip: ['corners'] },
      },
      note: ['선 몸 감싼 id 없음(bodyId 안 줌) → 선 절 rest', '정렬 6 = id 없음 → rest'],
    },
    {
      sel: '.icon-block', blocks: ['21'], p: 'icn',
      sec: {
        position: pos('icn', { align: 'icn-align-group' }),
        fill: { 'color:0-0': 'icn-color-hex' },
        size: { 'dimensions:0-0': 'icn-size-number' },
      },
      exc: {
        position: posX(),
        fill: { dim: { 'cvar:0-0': WHY.cvar } },
        size: { skip: ['indiv-pad', 'exclude-padding', 'clip-content'], dim: { 'dimensions:0-1': WHY.oneSize, 'dimensions:end': WHY.pin } },
        padding: { skip: ['dimensions', 'indiv-pad'], dim: { 'exclude-padding:0-0': WHY.noPad, 'clip-content:0-0': WHY.none } },
        layout: { skip: ['*'] },
        effects: { skip: ['*'] },
        stroke: { skip: ['stroke-sides'] },
        appearance: { skip: ['corners'] },
      },
      note: ['Fill = 아이콘 색(icn-color) = 판정 대기 ② · 추천 표준 Fill 색 줄 다리', 'effects·옛 layout 절 = 판정 대기 ⑥ · 추천 skip *', '선 몸 감싼 id 없음 → rest'],
    },
  ],
};
