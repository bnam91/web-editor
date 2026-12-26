/* frame 묶음 다리 — 계약 v2(js/dstd/apply.js · bridge.js 머리말) · 블럭 10(42·70·71·28·74·38·39·47·48·68) · 근거 = 조사 g2~g8.json + 그 패널 코드
 * 묶음 공통 sec = 비움(블럭마다 접두어·id 다름) · byBlock 차례 = 좁은 선택자 먼저(74 → 70/71 · 39·48 → 28)
 * template = TPL_SEC 표준 틀(섹션 70·71·74 = sec-tpl-* 제 폼 · 다리 0) · export 절 = 다리 0(계약 v2.1 F 첫 판 옛 몸) · Selection = 다리 0(판정 1 (가) 몫 = card·chart 만 · 이 묶음 해당 없음)
 * Appearance 모서리 줄 = 줄 통째 '.ui-appearance'(Opacity·Radius·모서리 단추·네 칸 한 덩이 · 261223 tfix) · 프레임 Layout = 패딩 제외·Clip 체크 다리(tfix appear D3)
 * 값 = 앱 id 그대로(글자 그대로 · {p} 안 씀) · 다리 안 놓은 칸 = rest · 판정 10 (가)(현빈 261223) = exc 절 note «반영 중 · 시험 전» */
const NA = '이 블럭은 이 칸을 받지 않아요';
const STD = ['position', 'layout', 'typography', 'fill', 'stroke', 'appearance', 'effects', 'gif', 'template', 'selection', 'export'];
const skipBut = (has) => Object.fromEntries(STD.filter((k) => !has.includes(k)).map((k) => [k, { skip: ['*'], note: '판정 6 (가) 반영 중 · 시험 전 — 이 블럭은 이 절을 안 그림' }]));
const dims = (keys, why = NA) => Object.fromEntries(keys.map((k) => [k, why]));
const ROT = ['rotation:0-0', 'rotation:0-1', 'rotation:0-2', 'rotation:0-3'];
const rot = (n, r90, fh, fv) => ({ 'rotation:0-0': n, 'rotation:0-1': r90, 'rotation:0-2': fh, 'rotation:0-3': fv });
const FX_NOTE = '판정 4 (가) 반영 중 · 시험 전 — 그림자 3단 = 표준 Drop shadow 카드 shadow-preset 줄(None·Soft·Strong = 앱 3단 단추 그대로)';
const GAP_NONE = '이 블럭은 안에 든 것이 없어 간격이 없어요';
const GAP_NOTE = '판정 3 (가) 반영 중 · 시험 전';
const SIDES_NOTE = '판정 8 (가) 반영 중 · 시험 전 — 면별 굵기 같이 걷음 · 덩이 id = {접두}-sides(sidesSlotHTML · ss-stroke-sides · mdl-stroke-sides) = drop(hidden + data-std-drop · 몸은 다리) · 줌(zm-bd)은 sides 안 넘김 = 해당 없음';
const GAP_ONE = '이 블럭은 간격이 하나예요';
const GAP_DIMS = { 'gap:0-0': GAP_NONE, 'gap:0-1': GAP_NONE };
/* 지디 261223 — 일반(비스택) 프레임 Gap 흐림 까닭 = 영어 한 줄(모달 등 다른 블럭 GAP_DIMS 는 그대로) */
const FRAME_GAP_DIMS = { 'gap:0-0': 'Gap applies to stack layouts', 'gap:0-1': 'Gap applies to stack layouts' };
/* 지디 판 (가) 261223 — 스택 프레임(full-width · flex column) Gap 흐림 까닭 */
const STACK_GAP_DIMS = { 'gap:0-0': 'Gap is set in grid layout', 'gap:0-1': 'Gap is set in grid layout' };
/* 판정 5 (가) — Templates 표준 틀(바탕 apply = byBlock 에 sec.template 있을 때만 · id = _panel-frame.js blockTemplateSection) */
const TPL_SEC = { 'template-name': 'blk-tpl-name', folder: 'blk-tpl-folder', 'folder-new': 'blk-tpl-folder-new-wrap', 'tags-comma': 'blk-tpl-tags', save: 'blk-tpl-save' };
/* 판정 9 (가) — 배너 줄마다 Typography 한 벌(bn2-line-<n>-typo · 최대 20줄) = 한 칸에 차례로 */
const BN2 = (f) => Array.from({ length: 20 }, (_, i) => `bn2-line-${i}-typo-${f}`);
const ROT_NOTE = '판정 10 (가) 반영 중 · 시험 전';
/* 배너 글 줄(항목 목록 · 줄마다 data-line-row 덩이 · 바깥 감싸개 0) = 줄 덩이를 차례로 통째(최대 20줄 · 열린 줄만 그려짐) */
const BN2_ROWS = Array.from({ length: 20 }, (_, i) => `[data-line-row="${i}"]`);

/* Component 절 문서(section-component-NN@main) 다리 — 앱 절(data-sec-state)마다 · 없는 칸(그 판에 안 그려짐) = 흐림 + 까닭(판정 10 (가)) · 한 앱 줄의 짝 칸(지움·숫자 짝 등) = 값 배열로 같은 칸에 */
const BG_COMP = { 'special:Background': { 'ss-bgopa-num:0-0': 'ss-bgopa-num', 'ss-bg-size:0-0': 'ss-bg-size', 'ss-bg-pos-btn:0-0': 'ss-bg-pos-btn' } };
const MODE_COMP = { 'ss-layout-mode:0-0': 'ss-layout-mode' };
const FRAME_COMP = { kind: MODE_COMP, ...BG_COMP };
const BANNER_COMP = { kind: { ...MODE_COMP, 'ss-banner-preset:0-0': 'ss-banner-preset', 'ss-banner-swap-btn:0-0': 'ss-banner-swap-btn' }, 'special:Banner': { 'ss-banner-inner-x-slider:0-0': ['ss-banner-inner-x-slider', 'ss-banner-inner-x-num'] }, ...BG_COMP };
const BANNER_INNER_WHY = '배너 고르기·좌우 바꾸기는 바깥 배너 틀에서 해요';
const BANNER_OUTER_WHY = '안쪽 X 는 배너 안쪽 틀을 고르면 바꿔요';
const BANNER_COMPX = (inner) => ({ kind: { dimIfMissing: dims(['ss-banner-preset:0-0', 'ss-banner-swap-btn:0-0'], inner ? BANNER_INNER_WHY : NA) }, 'special:Banner': { dimIfMissing: dims(['ss-banner-inner-x-slider:0-0'], BANNER_OUTER_WHY) } });
/* 버즈 절 몸 = #bzf-section 한 덩이(배치·배경·프로필 바꾸면 outerHTML 로 다시 그림 = 칸째 쪼개면 다시 그린 몸이 std 밖에 생김 · R4) → 덩이째 한 줄(라벨 없는 줄 bzf-overlap 자리) · 나머지 문서 줄 = 덩이 안이라 skip */
const BUZZ_RIDS = ['bzf-n-minus', 'bzf-layout', 'bzf-spread-number', 'bzf-bg', 'bzf-scale-number', 'bzf-width-number', 'bzf-reroll', 'bzf-seed', 'bzf-offset-number', 'bzf-gap-number', 'bzf-angle-number', 'bzf-range-number', 'bzf-dir', 'bzf-depth', 'bzf-pf-on', 'bzf-pf-img', 'bzf-pf-emoji', 'bzf-pf-side', 'bzf-pfsize-slider', 'bzf-pfgap-slider', 'bzf-pf-overlay'];
const BUZZ_COMP = { kind: { 'bzf-style:0-0': 'bzf-style', ...MODE_COMP }, 'special:Buzz': { 'bzf-overlap': 'bzf-section' }, ...BG_COMP };
const BUZZ_COMPX = { 'special:Buzz': { dim: Object.fromEntries(BUZZ_RIDS.flatMap((r) => ['0-0', '0-1', '0-2', 'end'].map((k) => [`${r}:${k}`, 'Buzz 칸은 겹침(Overlap) 줄 덩이 안에 있어요']))) } };   /* skip = 문서 줄째 빠짐 → 줄 남겨 뼈대 흐림(판정 10 (가)) */
const GRID_WHY = '이 그리드 판엔 이 칸이 없어요';
const NG_COMP = {
  'special:Grid': {
    'ss-grid-bbg-toggle:0-0': 'ss-grid-bbg-toggle', 'ss-grid-bbg-off:0-0': 'ss-grid-bbg-off', 'ss-grid-merge-range:0-0': 'ss-grid-merge-range',
    'ss-grid-ratio:0-0': ['ss-grid-ratio', 'ss-grid-ratio-reset'], 'ss-grid-rowh-0:0-0': 'ss-grid-rowh-0', 'ss-grid-band-rowh:0-0': 'ss-grid-band-rowh', 'ss-grid-band-colw:0-0': 'ss-grid-band-colw', 'ss-grid-rowh-1:0-0': 'ss-grid-rowh-1',
    ...Object.fromEntries(['box-w', 'box-color', 'box-style', 'col-inset', 'outer-s0', 'col-w', 'row-w', 'outer-w', 'outer-style', 'col-span', 'row-span', 'row-inset', 'outer-s1', 'outer-s2', 'outer-s3', 'col-color', 'row-color', 'outer-color'].map((k) => [`ss-gl-${k}:0-0`, `ss-gl-${k}`])),
  },
  ...BG_COMP,
};
const NG_COMPX = { 'special:Grid': { dimIfMissing: dims(['ss-grid-bbg-off:0-0', 'ss-grid-merge-range:0-0', 'ss-grid-band-rowh:0-0', 'ss-grid-band-colw:0-0', 'ss-grid-rowh-1:0-0'], GRID_WHY) } };
const NGC_COMP = { kind: { 'ss-gcell-at:0-0': ['ss-gcell-at', 'ss-gcell-span'], 'ss-gcell-merge-right:0-0': ['ss-gcell-merge-right', 'ss-gcell-merge-down', 'ss-gcell-unmerge'] }, ...BG_COMP };
/* 42 슬라이드 = 슬라이드 패널(칸 줄·사진 줄) + 고른 칸 프레임 패널(칸 줄 + 칸 부품) 한 문서 · 칸 줄·사진 줄 = 항목 덩이째(줄마다 data-idx · 바깥 감싸개 0) · 그림자 두 줄 = hold:'design'(applyComp 건너뜀 · Effects 그대로) */
const SLD_CELLS = Array.from({ length: 12 }, (_, i) => `.sld-cell-row[data-idx="${i}"]`);
const SLD_PHOTOS = Array.from({ length: 12 }, (_, i) => `.sld-photo-row[data-idx="${i}"]`);
const SLD_COMP = { content: { 'sld-cw': SLD_CELLS, 'sld-add-cell:0-0': ['sld-add-cell', 'sld-add'], 'sld-cell-w-number:0-0': 'sld-cell-w-number', 'sld-cell-h-number:0-0': 'sld-cell-h-number', 'sld-cell-bg-on:0-0': 'sld-cell-bg-on', 'sld-cell-back:0-0': 'sld-cell-back', 'sld-thumb': SLD_PHOTOS } };
const SLD_CELL_WHY = '칸을 고르면 그 칸 값을 바꿔요';
const SLD_COMPX = { content: { skip: ['sld-ch'], dimIfMissing: { ...dims(['sld-cell-w-number:0-0', 'sld-cell-h-number:0-0', 'sld-cell-bg-on:0-0', 'sld-cell-back:0-0'], SLD_CELL_WHY), 'sld-cw': '프레임 슬라이드에만 칸 줄이 있어요', 'sld-thumb': '사진 슬라이드에만 사진 줄이 있어요' } } };
/* 프레임 패널 한 벌(prop-frame.js renderPanel) — 28 · 39 · 48 */
const FRAME_SEC = {
  position: { 'position:0-0': 'ss-pos-x', 'position:0-1': 'ss-pos-y', ...rot('ss-rotate-deg', 'ss-rotate-90', 'ss-flip-h', 'ss-flip-v') },
  layout: { 'exclude-padding:0-0': 'ss-fullbleed-toggle', 'clip-content:0-0': 'ss-clip-toggle' },
  fill: { 'color:0-0': 'ss-bg-color', 'cvar:0-0': 'ss-fill-color-chips' },
  stroke: { 'stroke-sides': 'ss-stroke-body' },
  appearance: { corners: '.ui-appearance' },
  effects: { effects: 'ss-fx-list' },
  template: TPL_SEC,
};
const FRAME_EXC = (has, gap = true, gapDims = FRAME_GAP_DIMS) => ({
  ...skipBut(has),
  layout: { ...(gap ? { dimIfMissing: { 'gap:0-0': '머리띠 판 그리드는 칸 간격이 없어요', 'gap:0-1': '머리띠 판 그리드는 칸 간격이 없어요' } } : { dim: gapDims }), note: GAP_NOTE },   /* 새 그리드 칸 수 피커(ss-grid) = Design Layout 그대로(8910 live · 지디 29 판과 같은 꼴) */
  stroke: { drop: ['{p}-stroke-sides'], note: SIDES_NOTE },
  template: { note: '판정 5 (가) 반영 중 · 시험 전 — 표준 틀(TPL_SEC)' },
});
const FRAME_HAS = ['position', 'layout', 'fill', 'stroke', 'appearance', 'effects', 'template'];
/* 새 그리드 프레임(28 · data-layout=grid) = 열·행 간격 다리 */
const FRAME_GRID_SEC = { ...FRAME_SEC, layout: { ...FRAME_SEC.layout, 'gap:0-0': 'ss-grid-colgap', 'gap:0-1': 'ss-grid-rowgap' } };

/* 섹션 패널 한 벌(prop-section.js) — 70 · 71 · 74 */
const SECTION_SEC = {
  fill: { 'color:0-0': 'sec-bg-color', 'cvar:0-0': 'sec-bg-chips' },
};
const SECTION_COMP = { 'special:Layout': { 'sec-pin-hidden-row': 'sec-pin-hidden-row' } };   /* 상태 D 덧 머리 · 숨은 블럭 줄(전체 보기·고정 풀기 단추째) · 새 문서 70·71·74(moveComp 걷음) */
const SECTION_EXC = {
  ...skipBut(['layout', 'fill']),
  layout: { dim: dims(['exclude-padding:0-0'], '섹션은 패딩 제외가 없어요') },
  selection: { skip: ['*'], note: '판정 ① 대기 — 글 색 칸(sec-txt-*)은 Component 탭(special) 그대로 · 다리 0' },
};

/* Component 절 문서(section-component-38@main) — Profile 머리 줄 = 앱 content(지디 판 · ca1de57df) */
const MODAL_COMP = { kind: { 'mdl-variant:0-0': 'mdl-variant' }, content: { 'mdl-icon-pick:0-0': ['mdl-icon-pick', 'mdl-icon-more'], 'mdl-isize-number:0-0': 'mdl-isize-number', 'mdl-pf-img-btn:0-0': ['mdl-pf-img-btn', 'mdl-pf-img-input'], 'mdl-pf-img-btn:end': 'mdl-pf-clear', 'mdl-pf-side-group:0-0': 'mdl-pf-side-group', 'mdl-pf-size-number:0-0': 'mdl-pf-size-number', 'mdl-pf-overlay:0-0': 'mdl-pf-overlay', 'mdl-pf-emoji:0-0': 'mdl-pf-emoji' } };
const MODAL_COMPX = { content: { dimIfMissing: { ...dims(['mdl-icon-pick:0-0', 'mdl-isize-number:0-0'], '아이콘 모달에만 있어요'), ...dims(['mdl-pf-img-btn:0-0'], '기본·점선 모달에만 프로필이 있어요'), ...dims(['mdl-pf-side-group:0-0', 'mdl-pf-size-number:0-0', 'mdl-pf-overlay:0-0'], '프로필을 넣으면 바꿀 수 있어요') } } };
/* 모달 패널(prop-modal.js) — 38 · grid-2 만 칸 간격(mdl-gap-number) */
const MODAL_SEC = {
  position: { 'position:0-0': 'mdl-x-number', 'position:0-1': 'mdl-y-number', ...rot('mdl-rot-number', 'mdl-rot-90', 'mdl-flip-h', 'mdl-flip-v') },
  typography: { 'font:0-0': 'mdl-typo-font-picker', 'weight-size:0-0': 'mdl-typo-font-weight', 'weight-size:0-1': 'mdl-typo-size-number', 'text-style': 'mdl-typo-style-group', 'line-height:0-0': 'mdl-typo-lh-number', 'line-height:0-1': 'mdl-typo-ls-number', 'text-alignment:0-0': 'mdl-text-align-group' },
  fill: { 'color:0-0': 'mdl-bg-color' },
  stroke: { 'stroke-sides': 'mdl-stroke-body' },
  appearance: { corners: '.ui-appearance' },
  effects: { 'effects/shadow-preset': 'mdl-drop-group' },
  template: TPL_SEC,
};
const MODAL_EXC = (grid) => ({
  ...skipBut(['position', 'layout', 'typography', 'fill', 'stroke', 'appearance', 'effects', 'template']),
  layout: { dim: { ...dims(['dimensions:end', 'indiv-pad:0-0', 'exclude-padding:0-0', 'clip-content:0-0']), ...(grid ? { 'gap:0-1': GAP_ONE } : GAP_DIMS) }, note: GAP_NOTE },
  fill: { dim: dims(['cvar:0-0']) },
  stroke: { drop: ['{p}-stroke-sides'], note: SIDES_NOTE },
  effects: { note: FX_NOTE },
});

export default {
  p: 'sec',
  sec: {},
  byBlock: [
    {
      sel: '.section-block[data-thumb="youtube"]', p: 'sec', block: '74', compDoc: 'section-component-74@main',
      sec: { ...SECTION_SEC, ...SECTION_COMP }, exc: SECTION_EXC,
    },
    {
      sel: '.section-block', p: 'sec', block: '70,71', compDoc: 'section-component-70@main',   /* 70·71 = 한 패널 · 두 문서 줄 같음(SEC_PIN 하나) */
      sec: { ...SECTION_SEC, ...SECTION_COMP }, exc: SECTION_EXC,
    },
    {
      sel: '.slide-block', p: 'sld', block: '42', compDoc: 'section-component-42@main',
      sec: {
        ...SLD_COMP,
        position: { 'position:0-0': 'sld-x-number', 'position:0-1': 'sld-y-number' },
        layout: { 'exclude-padding:0-0': 'sld-fullbleed', 'gap:0-0': 'sld-gap-number' },
        gif: { 'create-gif:0-0': 'open-anim-btn' },
        template: TPL_SEC,
      },
      exc: {
        ...skipBut(['position', 'layout', 'appearance', 'gif', 'template']),
        position: { dim: dims(ROT, '슬라이드는 돌릴 수 없어요'), note: ROT_NOTE },
        layout: { dim: { ...dims(['dimensions:end', 'clip-content:0-0']), 'indiv-pad:0-0': '슬라이드는 패딩 값이 없어요 — 사진 사이는 Gap · 카드 크기는 Size 로', 'gap:0-1': GAP_ONE }, note: GAP_NOTE },
        appearance: { dim: dims(['corners:0-0']) },
        ...SLD_COMPX,
            },
    },
    {
      sel: '.modal-block[data-variant="grid-2"]', p: 'mdl', block: '38', compDoc: 'section-component-38@main',
      sec: { ...MODAL_SEC, ...MODAL_COMP, layout: { 'gap:0-0': 'mdl-gap-number' } }, exc: { ...MODAL_EXC(true), ...MODAL_COMPX },
    },
    {
      sel: '.modal-block', p: 'mdl', block: '38', compDoc: 'section-component-38@main',
      sec: { ...MODAL_SEC, ...MODAL_COMP }, exc: { ...MODAL_EXC(false), ...MODAL_COMPX },
    },
    {
      sel: '.banner02-block', p: 'bn2', block: '47', compDoc: 'section-component-47@main',
      sec: {
        kind: { 'bn2-variant:0-0': 'bn2-variant' },
        content: { 'bn2-line-chips:0-0': 'bn2-line-chips', 'bn2-line-head': BN2_ROWS, 'bn2-line-add:0-0': 'bn2-line-add', 'bn2-img-upload:0-0': 'bn2-img-upload', 'bn2-img-upload:end': 'bn2-img-clear', 'bn2-fit-group:0-0': 'bn2-fit-group' },
        'special:Banner': { 'bn2-swap:0-0': 'bn2-swap' },
        'special:Typography': { 'bn2-line-name-tag': '.prop-section[data-sec="typography"] .prop-std-rest > .prop-field-label:not([id])' },   /* 상태 D 덧 머리 · 줄 이름표 «<역할> #n»(id 없음) — keepRest 로 rest 에 남은 뒤엔 옆 이름표가 표준 줄로 떠나 :has(+ …) 가 안 걸림(fixB 검증 8a01ccbed) */
        position: { 'position:0-0': 'bn2-tx', 'position:0-1': 'bn2-ty' },
        typography: { 'font:0-0': BN2('font-picker'), 'weight-size:0-0': BN2('font-weight'), 'weight-size:0-1': BN2('size-number'), 'line-height:0-1': BN2('ls-number'), 'text-alignment:0-0': 'bn2-align-group' },
        fill: { 'color:0-0': 'bn2-bg-color' },
        appearance: { corners: '.ui-appearance' },
        template: TPL_SEC,
      },
      exc: {
        ...skipBut(['position', 'layout', 'typography', 'fill', 'appearance', 'template']),
        position: { dim: { ...dims(['alignment:0-0', 'alignment:end'], '배너 자리는 섹션 흐름이 정해요 — 여기 X/Y 는 글 상자 자리'), ...dims(ROT, '배너는 돌릴 수 없어요') }, note: ROT_NOTE },
        typography: { dim: dims(['text-style:0-0', 'line-height:0-0'], '배너 글은 글꼴·굵기·크기·자간만 받아요'), note: '판정 9 (가) 반영 중 · 시험 전 — 이 패널은 밑줄 카드(ul-row) 안 그림 = 해당 없음 · 줄마다 Typography = 값 배열로 한 칸에 차례로(BN2) · 줄 이름표 «#n» = rest', keepRest: ['.prop-section[data-sec="typography"] :is(.prop-sec-body, .prop-std-rest) > .prop-field-label:has(+ .prop-field-label)'] },
        fill: { dim: dims(['cvar:0-0']) },
        content: { skip: ['data-line-kind', 'data-line-gap', 'bn2-line'] },   /* 줄 안 칸(종류·여백위·글자색) = 줄 덩이(bn2-line-head)째 따라옴 */
            },
    },
    {
      sel: '.zoom-block', p: 'zm', block: '68', compDoc: 'section-component-68@main',
      sec: {
        kind: { 'zm-shape:0-0': 'zm-shape' },
        content: { 'zm-img-btn:0-0': 'zm-img-btn', 'zm-img-btn:end': 'zm-img-clear', 'zm-img-drop:0-0': 'zm-img-drop' },
        'special:Handles': { 'zm-ab-reset:0-0': 'zm-ab-reset' },
        position: rot('zm-rot-num', 'zm-rot-90', 'zm-flip-h', 'zm-flip-v'),
        typography: { 'weight-size:0-1': 'zm-typo-size-number', 'text-alignment:0-0': 'zm-txa-group' },
        fill: { 'color:0-0': 'zm-fill-color' },
        stroke: { 'stroke-sides': 'zm-bd-fields' },
        effects: { 'effects/shadow-preset': 'zm-drop-group' },
        template: TPL_SEC,
      },
      exc: {
        ...skipBut(['position', 'typography', 'fill', 'stroke', 'appearance', 'effects', 'template']),
        position: { dim: dims(['alignment:0-0', 'alignment:end', 'position:0-0', 'position:0-1'], '줌은 늘 떠 있어요 — 자리는 캔버스에서 끌어요') },
        typography: { dim: dims(['font:0-0', 'weight-size:0-0', 'text-style:0-0', 'line-height:0-0', 'line-height:0-1'], '줌 글자는 크기·정렬만 받아요') },
        fill: { dim: dims(['cvar:0-0']) },
        appearance: { dim: dims(['corners:0-0']) },
        stroke: { skipReady: ['stroke-sides'], note: SIDES_NOTE },
        content: { keepOld: ['zm-img-drop'] },   /* 예외 = 드롭존 옛 몸 그대로(8910 68#2 exception) */
        effects: { note: FX_NOTE },
            },
    },
    {
      sel: '.frame-block[data-buzz="1"]', p: 'ss', block: '39', compDoc: 'section-component-39@main',
      sec: { ...FRAME_SEC, ...BUZZ_COMP }, exc: { ...FRAME_EXC(FRAME_HAS), ...BUZZ_COMPX },
    },
    {
      sel: '.frame-block[data-banner-preset]', p: 'ss', block: '48', compDoc: 'section-component-48@main',
      sec: { ...FRAME_SEC, ...BANNER_COMP }, exc: { ...FRAME_EXC(FRAME_HAS), ...BANNER_COMPX(false) },
    },
    {
      sel: '.frame-block[data-layout="grid"]', p: 'ss', block: 'ng', compDoc: 'section-component-ng@main',
      sec: { ...FRAME_GRID_SEC, ...NG_COMP }, exc: { ...FRAME_EXC(FRAME_HAS), ...NG_COMPX },
    },
    /* 칸·안쪽 틀(새 그리드 칸 ngc · 배너 안쪽 48 · 슬라이드 칸 42) — Design 다리는 아래 일반 프레임과 같음(FRAME_SEC · 꽉 참이면 스택 Gap 까닭) · Component 문서만 그 블럭 것 */
    ...[['.frame-block[data-grid-cell="true"]', 'ngc', NGC_COMP, {}], ['.frame-block[data-banner-preset] > .frame-block', '48', BANNER_COMP, BANNER_COMPX(true)], ['.frame-block[data-sld-cell="1"]', '42', SLD_COMP, SLD_COMPX]].flatMap(([sel, nn, sec, exc]) => [
      { sel: `${sel}[data-full-width="true"]`, p: 'ss', block: nn, compDoc: `section-component-${nn}@main`, sec: { ...FRAME_SEC, ...sec }, exc: { ...FRAME_EXC(FRAME_HAS, false, STACK_GAP_DIMS), ...exc } },
      { sel, p: 'ss', block: nn, compDoc: `section-component-${nn}@main`, sec: { ...FRAME_SEC, ...sec }, exc: { ...FRAME_EXC(FRAME_HAS, false), ...exc } },
    ]),
    {
      sel: '.frame-block[data-full-width="true"]', p: 'ss', block: '28', compDoc: 'section-component-28@main',
      sec: { ...FRAME_SEC, ...FRAME_COMP }, exc: FRAME_EXC(FRAME_HAS, false, STACK_GAP_DIMS),
    },
    {
      sel: '.frame-block', p: 'ss', block: '28', compDoc: 'section-component-28@main',
      sec: { ...FRAME_SEC, ...FRAME_COMP }, exc: FRAME_EXC(FRAME_HAS, false),
    },
  ],
};
