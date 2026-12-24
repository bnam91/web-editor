/* asset 묶음 다리 — 계약 v2(js/dstd/apply.js · bridge.js 머리말) · 손으로 씀(대성 261223 Generator · 옛 생성 초안 갈음)
 * 근거 = 조사 /Users/a1/rp-serve/catalog/docs/dstd/g1~g8.json(블럭 → 절 → fields verdict a|b|c · std_missing) + 패널 코드 id(js/props/prop-*.js · _*-section.js)
 * 블럭 갈래: 14~19 = 에셋 패널 한 벌(prop-asset.js) — 14~18 은 DOM 으로 못 가름(style 크기만 다름) → 한 항목 · 19 로고 = data-preset="logo"
 *            57·58 = 목업 한 벌 · 69·69m = 벡터 한 벌(다색 = 색 줄 vb-g<k> → rest) · 67 그라데이션 · 20 원 아이콘 · 21 Iconify
 * 절 key = 앱 data-sec(sec) · exc 열쇠 = 문서 절(size·padding → layout · apply DOC_OF)
 * 모듈 줄(stroke-sides·corners·indiv-pad·effects) 못 받음 = skip '<rid>'(apply 가 줄 통째 dim 을 안 받음 · 까닭은 note)
 * 판정(현빈 261223 · 10 다 (가) · docs/dstd/DECISIONS-10-261223.md) = 고친 줄 note «판정 N (가) 반영 중 · 시험 전»
 * 3차: effects 줄 = 효과 고르개 #<p>-fx-add(새 블럭엔 #<p>-fx-list 없음 · 고르개+목록 감싼 상자는 공용 fxSectionParts 에 없음 → 목록은 rest)
 * 4차(261223): Appearance corners 줄 통째 = 앱 .ui-appearance 덩어리(Opacity·Radius·모서리 한 덩이 · 옛 asset-r-number 감싸개만 / 나머지 skip → Opacity 가 rest 로 갈라짐)
 * v2.1(2차): exc size·padding → layout 한 열쇠 · template 다리 걷음 · Selection 색(판정 1 (가) · card·chart 몫) = Component 탭(special) 색 칸은 다리 안 걸고 그대로 — 이 묶음 special 에 색 칸 없음 */

const WHY = {
  none: '이 블럭은 이 칸을 받지 않아요',
  alignText: '이 블럭은 글이 없어 글 정렬 사슬을 받지 않아요',
  pin: '이 블럭은 높이 고정(📌)을 받지 않아요',
  cvar: '이 블럭은 색 변수 칩을 받지 않아요',
  flip: '반전은 다음 판(새 저장 키 검토 뒤)',
  oneSize: '크기는 한 칸(Size)으로 정해요 — 정비율',
  mkpH: '높이는 기기 비율이 정해요',
  noPad: '이 블럭은 패딩 칸이 없어요',
  noGap: '이 블럭은 안에 든 것이 없어 간격이 없어요',
};

const pos = (p, extra = {}) => ({
  'position:0-0': `${p}-x-number`,
  'position:0-1': `${p}-y-number`,
  'rotation:0-0': extra.rot || `${p}-rot-number`,
  'rotation:0-1': extra.r90 || `${p}-rot-90`,
  'rotation:0-2': extra.fh || `${p}-flip-h`,
  'rotation:0-3': extra.fv || `${p}-flip-v`,
  ...(extra.align ? { 'alignment:0-0': `[data-float-align-row]:has(> #${extra.align}), #${extra.align}:not([data-float-align-row] > *)` } : {}),
});
const APPEAR = { corners: '.ui-appearance' };
const posX = (more = {}) => ({ dim: { 'alignment:end': WHY.alignText, ...more } });
/* 판정 3 (가) 반영 중 · 시험 전 — Gap 두 칸(열·줄) · 이 묶음은 안에 든 것이 없어 둘 다 흐림 · 0-1 = 다리 노드 없을 때만(판정 ③ dimIfMissing) */
const GAP = { 'gap:0-0': WHY.noGap };
const GAP_MISS = { 'gap:0-1': WHY.noGap };
/* 판정 5 (가) 반영 중 · 시험 전 — Templates 표준 틀(바탕 05fb17bbb · byBlock sec.template 있을 때만) */
const TPL = {
  'template-name:0-0': 'blk-tpl-name',
  'folder:0-0': 'blk-tpl-folder',
  'folder-new:0-0': 'blk-tpl-folder-new-wrap',
  'tags-comma:0-0': 'blk-tpl-tags',
  'save:0-0': 'blk-tpl-save',
};

const ASSET_SEC = {
  position: { ...pos('asset', { align: 'asset-align-group' }) },
  size: { 'dimensions:0-0': 'asset-w-number', 'dimensions:0-1': 'asset-h-number' },
  padding: { 'exclude-padding:0-0': 'asset-padx-toggle', 'clip-content:0-0': 'asset-clip-toggle' },
  fill: { 'color:0-0': 'asset-bg-hex' },
  stroke: { 'stroke-sides': 'asset-stroke-controls' },
  appearance: { corners: '.ui-appearance' },
  effects: { effects: 'asset-fx-add' },
  gif: { 'create-gif:0-0': 'open-anim-btn' },
  template: TPL,
};
const ASSET_EXC = {
  position: posX({ 'rotation:0-2': WHY.flip, 'rotation:0-3': WHY.flip }),
  layout: { skip: ['indiv-pad'], dim: { 'dimensions:end': WHY.pin, ...GAP }, dimIfMissing: GAP_MISS },
  /* Component 탭 카탈로그 2단계 — 칠 종류·그림 칠 줄 = Component 몫(14~19 · 잃는 칸 0 · apply moveComp) */
  fill: { dim: { 'cvar:0-0': WHY.cvar }, comp: ['fill-kind', 'img-alpha', 'img-fill-color-chips'] },
  stroke: { drop: ['{p}-stroke-sides'] },
};

export default {
  p: 'asset',
  blocks: ['17', '57', '67', '69', '18', '58', '69m', '19', '20', '21', '14', '15', '16'],
  /* 묶음 공통 비움 — template·export 절 = 첫 판 옛 몸(계약 v2.1 F · 다리 안 걸림) */
  sec: {},
  byBlock: [
    {
      sel: '.asset-block[data-preset="logo"]', blocks: ['19'], p: 'asset', sec: ASSET_SEC, exc: ASSET_EXC,
      note: ['Templates = 판정 5 (가) 반영 중 · 시험 전 — 표준 틀(TPL)', 'Gap = 판정 3 (가) 반영 중 · 시험 전 — 0-0 dim · 0-1 dimIfMissing', '면별 굵기 = 판정 8 (가) 반영 중 · 시험 전 — 선 몸(asset-stroke-controls) 다리 · 덩이 asset-stroke-sides = drop(hidden + data-std-drop)'],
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
        appearance: APPEAR,
        effects: { 'effects/shadow-preset': 'mkp-shadow-group' },
        template: TPL,
      },
      exc: {
        position: posX(),
        layout: { skip: ['indiv-pad', 'exclude-padding', 'clip-content'], dim: { 'dimensions:0-1': WHY.mkpH, 'dimensions:end': WHY.pin, ...GAP }, dimIfMissing: GAP_MISS },
      },
      note: ['그림자 3단 = 판정 4 (가) 반영 중 · 시험 전 — 모듈 안 줄 effects/shadow-preset = #mkp-shadow-group(None·Soft·Strong)', 'Gap = 판정 3 (가) 반영 중 · 시험 전 — 자식 없음 dim', '정렬 6 = id 없음(공용 flowAlignLiveHTML) → rest'],
    },
    {
      sel: '.gradient-block', blocks: ['67'], p: 'grad',
      sec: {
        fill: { 'color:0-0': 'grad-fill-hex' },
        template: TPL,
        size: { 'dimensions:0-0': 'grad-width-num', 'dimensions:0-1': 'grad-height-num' },
        appearance: APPEAR,
      },
      exc: {
        fill: { dim: { 'cvar:0-0': WHY.cvar } },
        layout: { skip: ['indiv-pad', 'exclude-padding', 'clip-content'], dim: { 'dimensions:end': WHY.pin, ...GAP }, dimIfMissing: GAP_MISS },
      },
      note: ['Gap = 판정 3 (가) 반영 중 · 시험 전 — 자식 없음 dim', 'Position 절 없음(늘 떠 있음 · 일부러) — 앱에 절 자체가 없어 skip 불필요'],
    },
    {
      sel: '.vector-block', blocks: ['69', '69m'], p: 'vb',
      sec: {
        position: pos('vb', { rot: 'vb-rotate-deg', r90: 'vb-rotate-90' }),
        fill: { 'color:0-0': 'vb-hex' },
        size: { 'dimensions:0-0': 'vb-w', 'dimensions:0-1': 'vb-h' },
        appearance: APPEAR,
        effects: { effects: 'vb-fx-add' },
        template: TPL,
      },
      exc: {
        position: posX(),
        fill: { dim: { 'cvar:0-0': WHY.cvar }, comp: ['#vb-g0-hex'] },   /* 2단계 — 69·69m 색 무리별 줄(색마다 칠 줄 · vb-gK-*) 덩이째 = Component */
        layout: { skip: ['indiv-pad', 'exclude-padding', 'clip-content'], dim: { 'dimensions:end': WHY.pin, ...GAP }, dimIfMissing: GAP_MISS },
        stroke: { skip: ['stroke-sides'] },
      },
      note: ['69m 다색 = 색 줄 vb-g<k>-* → rest(vb-hex 없음)', '면별 굵기 = 판정 8 (가) 반영 중 · 시험 전 — stroke-sides skip · 선 몸 감싼 id 없음 → 선 절 통째 rest(바탕 필요: sides 덩이 id)', 'Gap = 판정 3 (가) 반영 중 · 시험 전 — 자식 없음 dim', '정렬 6 = id 없음 → rest'],
    },
    {
      sel: '.icon-circle-block', blocks: ['20'], p: 'icb',
      sec: {
        position: pos('icb'),
        fill: { 'color:0-0': 'icb-bg-hex' },
        size: { 'dimensions:0-0': 'icb-size-number' },
        template: TPL,
        appearance: APPEAR,
      },
      exc: {
        position: posX(),
        fill: { dim: { 'cvar:0-0': WHY.cvar }, dimIfMissing: { 'color:0-0': '채움이 꺼져 있어요 — 머리 ＋ 로 켜요' } },   /* 빈 원(채움 끔 = icb-bg-hex 없음) = 표준 색 줄 흐림 + 머리 ＋ 길 그대로(8910 blk 20 · W4 K11) */
        layout: { skip: ['indiv-pad'], dim: { 'dimensions:0-1': WHY.oneSize, 'dimensions:end': WHY.pin, 'exclude-padding:0-0': WHY.none, 'clip-content:0-0': '내용 자르기는 Content 절(icb-clip-toggle)에 있어요', ...GAP }, dimIfMissing: GAP_MISS },
        stroke: { skip: ['stroke-sides'] },
      },
      note: ['선 몸 감싼 id 없음(bodyId 안 줌) → 선 절 rest · 면별 굵기 = 판정 8 (가) 반영 중 · 시험 전 — stroke-sides skip', 'Gap = 판정 3 (가) 반영 중 · 시험 전 — 자식 없음 dim', '정렬 6 = id 없음 → rest'],
    },
    {
      sel: '.icon-block', blocks: ['21'], p: 'icn',
      sec: {
        position: pos('icn', { align: 'icn-align-group' }),
        fill: { 'color:0-0': 'icn-color-hex' },
        size: { 'dimensions:0-0': 'icn-size-number' },
        template: TPL,
        appearance: APPEAR,
      },
      exc: {
        position: posX(),
        fill: { dim: { 'cvar:0-0': WHY.cvar } },
        layout: { skip: ['indiv-pad'], dim: { 'dimensions:0-1': WHY.oneSize, 'dimensions:end': WHY.pin, 'exclude-padding:0-0': WHY.noPad, 'clip-content:0-0': WHY.none, ...GAP }, dimIfMissing: GAP_MISS },
        effects: { skip: ['*'] },
        stroke: { skip: ['stroke-sides'] },
      },
      note: ['Fill = 아이콘 색(icn-color-hex) = 판정 2 (가) 반영 중 · 시험 전 — 표준 Fill 색 줄 = 주 색 다리', 'effects = 판정 6 (가) 반영 중 · 시험 전 — skip * · 옛 layout 절(흐름 정렬) = v2.1 A 로 Layout 한 절에 묶여 몸은 rest', '선 몸 감싼 id 없음 → rest · 면별 굵기 = 판정 8 (가) 반영 중 · 시험 전 — stroke-sides skip', 'Gap = 판정 3 (가) 반영 중 · 시험 전 — 자식 없음 dim'],
    },
  ],
};
