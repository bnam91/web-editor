/* frame 묶음 다리 — 계약 v2(js/dstd/apply.js · bridge.js 머리말) · 블럭 10(42·70·71·28·74·38·39·47·48·68) · 근거 = 조사 g2~g8.json + 그 패널 코드
 * 묶음 공통 sec = 비움(블럭마다 접두어·id 다름) · byBlock 차례 = 좁은 선택자 먼저(74 → 70/71 · 39·48 → 28)
 * 값 = 앱 id 그대로(글자 그대로 · {p} 안 씀) · 판정 c = 다리 안 놓음(rest) · 판정 대기 10 = 추천값 + exc 절 note */
const NA = '이 블럭은 이 칸을 받지 않아요';
const STD = ['position', 'layout', 'typography', 'fill', 'stroke', 'appearance', 'effects', 'gif', 'template', 'selection', 'export'];
const skipBut = (has) => Object.fromEntries(STD.filter((k) => !has.includes(k)).map((k) => [k, { skip: ['*'], note: '판정 대기 ⑥ · 추천 skip * — 이 블럭은 이 절을 안 그림' }]));
const dims = (keys, why = NA) => Object.fromEntries(keys.map((k) => [k, why]));
const ROT = ['rotation:0-0', 'rotation:0-1', 'rotation:0-2', 'rotation:0-3'];
const rot = (n, r90, fh, fv) => ({ 'rotation:0-0': n, 'rotation:0-1': r90, 'rotation:0-2': fh, 'rotation:0-3': fv });
const BLK_TPL = { 'template-name:0-0': 'blk-tpl-name', folder: 'blk-tpl-folder', 'tags-comma:0-0': 'blk-tpl-tags', 'save:0-0': 'blk-tpl-save' };
const TPL_NOTE = '판정 대기 ⑤ · 추천 a — 폴더 고르기 줄 통째(고르개 하나 · 새 폴더 글 칸은 폼 안에 남음 = rest)';
const FX_NOTE = '판정 대기 ④ · 추천 b dim — 그림자 3단만 받음(표준 효과 카드 아님)';
const ROT_NOTE = '판정 대기 ⑩ · 추천 dim';

/* 프레임 패널 한 벌(prop-frame.js renderPanel) — 28 · 39 · 48 */
const FRAME_SEC = {
  position: { 'position:0-0': 'ss-pos-x', 'position:0-1': 'ss-pos-y', ...rot('ss-rotate-deg', 'ss-rotate-90', 'ss-flip-h', 'ss-flip-v') },
  fill: { 'color:0-0': 'ss-bg-color', 'cvar:0-0': 'ss-fill-color-chips' },
  stroke: { 'stroke-sides': 'ss-stroke-body' },
  appearance: { corners: 'ss-radius-num' },
  effects: { effects: 'ss-fx-list' },
  template: { 'template-name:0-0': 'ss-tpl-name', folder: 'ss-tpl-folder', 'save:0-0': 'ss-tpl-save-btn' },
};
const FRAME_EXC = (has) => ({
  ...skipBut(has),
  stroke: { note: '판정 대기 ⑧ · 추천 c — 면별 굵기는 Stroke 몸(ss-stroke-body)과 한 덩이라 같이 옮겨짐 · 떼려면 공용 _stroke-section 에 sides id' },
  template: { dim: dims(['tags-comma:0-0'], '프레임 컴포넌트 저장엔 태그가 없어요'), note: TPL_NOTE },
});

/* 섹션 패널 한 벌(prop-section.js) — 70 · 71 · 74 */
const SECTION_SEC = {
  fill: { 'color:0-0': 'sec-bg-color', 'cvar:0-0': 'sec-bg-chips' },
  selection: { 'accent:0-0': 'sec-txt-heading', 'text-color:0-0': 'sec-txt-body', 'secondary:0-0': 'sec-txt-caption' },
  template: { 'template-name:0-0': 'sec-tpl-name', folder: 'sec-tpl-folder', 'tags-comma:0-0': 'sec-tpl-tags', 'save:0-0': 'sec-tpl-save-btn' },
  export: { 'format:0-0': 'sec-export-format', 'format:0-1': 'sec-export-width', 'export-section:0-0': 'sec-export-btn' },
};
const SECTION_EXC = {
  ...skipBut(['layout', 'fill', 'selection', 'template', 'export']),
  layout: { dim: dims(['exclude-padding:0-0'], '섹션은 패딩 제외가 없어요') },
  selection: { note: '판정 대기 ① · 추천 표준 Selection 다리 — Heading→Accent · Body→Text color · Caption→Secondary · Label 줄 = rest' },
  template: { note: TPL_NOTE },
};

export default {
  p: 'sec',
  sec: {},
  byBlock: [
    {
      sel: '.section-block[data-thumb="youtube"]', p: 'sec', block: '74',
      sec: SECTION_SEC, exc: SECTION_EXC,
    },
    {
      sel: '.section-block', p: 'sec', block: '70,71',
      sec: SECTION_SEC, exc: SECTION_EXC,
    },
    {
      sel: '.slide-block', p: 'sld', block: '42',
      sec: {
        position: { 'position:0-0': 'sld-x-number', 'position:0-1': 'sld-y-number' },
        layout: { 'exclude-padding:0-0': 'sld-fullbleed' },
        gif: { 'create-gif:0-0': 'open-anim-btn' },
        template: BLK_TPL,
      },
      exc: {
        ...skipBut(['position', 'layout', 'appearance', 'gif', 'template']),
        position: { dim: dims(ROT, '슬라이드는 돌릴 수 없어요'), note: ROT_NOTE },
        layout: { dim: { ...dims(['dimensions:end', 'clip-content:0-0']), 'indiv-pad:0-0': '슬라이드는 패딩 값이 없어요 — 사진 사이는 Gap · 카드 크기는 Size 로' }, note: '판정 대기 ③ · 추천 c — Gap(sld-gap-number) = rest' },
        appearance: { dim: dims(['corners:0-0']) },
        template: { note: TPL_NOTE },
      },
    },
    {
      sel: '.modal-block', p: 'mdl', block: '38',
      sec: {
        position: { 'position:0-0': 'mdl-x-number', 'position:0-1': 'mdl-y-number', ...rot('mdl-rot-number', 'mdl-rot-90', 'mdl-flip-h', 'mdl-flip-v') },
        typography: { 'font:0-0': 'mdl-typo-font-picker', 'weight-size:0-0': 'mdl-typo-font-weight', 'weight-size:0-1': 'mdl-typo-size-number', 'text-style': 'mdl-typo-style-group', 'line-height:0-0': 'mdl-typo-lh-number', 'line-height:0-1': 'mdl-typo-ls-number', 'text-alignment:0-0': 'mdl-text-align-group' },
        fill: { 'color:0-0': 'mdl-bg-color' },
        stroke: { 'stroke-sides': 'mdl-stroke-body' },
        appearance: { corners: 'mdl-radius-number' },
        template: BLK_TPL,
      },
      exc: {
        ...skipBut(['position', 'layout', 'typography', 'fill', 'stroke', 'appearance', 'effects', 'template']),
        layout: { dim: dims(['dimensions:end', 'indiv-pad:0-0', 'exclude-padding:0-0', 'clip-content:0-0']), note: '판정 대기 ③ · 추천 c — 칸 간격(mdl-gap-number · grid-2 만) = rest' },
        fill: { dim: dims(['cvar:0-0']) },
        stroke: { note: '판정 대기 ⑧ · 추천 c — 면별 굵기는 Stroke 몸(mdl-stroke-body)과 한 덩이' },
        effects: { dim: dims(['effects:0-0'], '모달은 그림자 3단(없음·부드럽게·강하게)만 받아요'), note: FX_NOTE },
        template: { note: TPL_NOTE },
      },
    },
    {
      sel: '.banner02-block', p: 'bn2', block: '47',
      sec: {
        position: { 'position:0-0': 'bn2-tx', 'position:0-1': 'bn2-ty' },
        typography: { 'font:0-0': 'bn2-line-0-typo-font-picker', 'weight-size:0-0': 'bn2-line-0-typo-font-weight', 'weight-size:0-1': 'bn2-line-0-typo-size-number', 'line-height:0-1': 'bn2-line-0-typo-ls-number', 'text-alignment:0-0': 'bn2-align-group' },
        fill: { 'color:0-0': 'bn2-bg-color' },
        appearance: { corners: 'bn2-radius-num' },
        template: BLK_TPL,
      },
      exc: {
        ...skipBut(['position', 'layout', 'typography', 'fill', 'appearance', 'template']),
        position: { dim: { ...dims(['alignment:0-0', 'alignment:end'], '배너 자리는 섹션 흐름이 정해요 — 여기 X/Y 는 글 상자 자리'), ...dims(ROT, '배너는 돌릴 수 없어요') }, note: ROT_NOTE },
        typography: { dim: dims(['text-style:0-0', 'line-height:0-0'], '배너 글은 글꼴·굵기·크기·자간만 받아요'), note: '판정 대기 ⑨ · 추천 c — 밑줄 없음 · 둘째 줄부터 = rest' },
        fill: { dim: dims(['cvar:0-0']) },
        template: { note: TPL_NOTE },
      },
    },
    {
      sel: '.zoom-block', p: 'zm', block: '68',
      sec: {
        position: rot('zm-rot-num', 'zm-rot-90', 'zm-flip-h', 'zm-flip-v'),
        typography: { 'weight-size:0-1': 'zm-typo-size-number', 'text-alignment:0-0': 'zm-txa-group' },
        fill: { 'color:0-0': 'zm-fill-color' },
        stroke: { 'stroke-sides': 'zm-bd-fields' },
        template: BLK_TPL,
      },
      exc: {
        ...skipBut(['position', 'typography', 'fill', 'stroke', 'appearance', 'effects', 'template']),
        position: { dim: dims(['alignment:0-0', 'alignment:end', 'position:0-0', 'position:0-1'], '줌은 늘 떠 있어요 — 자리는 캔버스에서 끌어요') },
        typography: { dim: dims(['font:0-0', 'weight-size:0-0', 'text-style:0-0', 'line-height:0-0', 'line-height:0-1'], '줌 글자는 크기·정렬만 받아요') },
        fill: { dim: dims(['cvar:0-0']) },
        appearance: { dim: dims(['corners:0-0']) },
        effects: { dim: dims(['effects:0-0'], '줌은 줌 이펙트와 도형 그림자 3단만 받아요'), note: FX_NOTE },
        template: { note: TPL_NOTE },
      },
    },
    {
      sel: '.frame-block[data-buzz="1"]', p: 'ss', block: '39',
      sec: FRAME_SEC, exc: FRAME_EXC(['position', 'layout', 'fill', 'stroke', 'appearance', 'effects', 'template']),
    },
    {
      sel: '.frame-block[data-banner-preset]', p: 'ss', block: '48',
      sec: FRAME_SEC, exc: FRAME_EXC(['position', 'layout', 'fill', 'stroke', 'appearance', 'effects', 'template']),
    },
    {
      sel: '.frame-block', p: 'ss', block: '28',
      sec: FRAME_SEC, exc: FRAME_EXC(['position', 'layout', 'fill', 'stroke', 'appearance', 'effects', 'template']),
    },
  ],
};
