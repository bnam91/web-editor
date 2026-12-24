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
/* 새 그리드 프레임(28 · data-layout=grid) = 열·행 간격 다리 */
const FRAME_GRID_SEC = { ...FRAME_SEC, layout: { ...FRAME_SEC.layout, 'gap:0-0': 'ss-grid-colgap', 'gap:0-1': 'ss-grid-rowgap' } };

/* 섹션 패널 한 벌(prop-section.js) — 70 · 71 · 74 */
const SECTION_SEC = {
  fill: { 'color:0-0': 'sec-bg-color', 'cvar:0-0': 'sec-bg-chips' },
};
const SECTION_EXC = {
  ...skipBut(['layout', 'fill']),
  layout: { dim: dims(['exclude-padding:0-0'], '섹션은 패딩 제외가 없어요'), comp: ['#sec-pin-hidden-row'] },   /* Component 탭 2단계 — 숨은 블럭 줄(전체 보기·고정 풀기 단추째) = Component */
  selection: { skip: ['*'], note: '판정 ① 대기 — 글 색 칸(sec-txt-*)은 Component 탭(special) 그대로 · 다리 0' },
};

/* Component 절 문서(section-component-38@main) — Type 절만 · content(Profile 칸이 앱 content 안 · 문서는 special:Profile) = 판 대기 · 옛 몸 그대로 */
const MODAL_COMP = { kind: { 'mdl-variant:0-0': 'mdl-variant' } };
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
        layout: { 'exclude-padding:0-0': 'sld-fullbleed', 'gap:0-0': 'sld-gap-number' },
        gif: { 'create-gif:0-0': 'open-anim-btn' },
        template: TPL_SEC,
      },
      exc: {
        ...skipBut(['position', 'layout', 'appearance', 'gif', 'template']),
        position: { dim: dims(ROT, '슬라이드는 돌릴 수 없어요'), note: ROT_NOTE },
        layout: { dim: { ...dims(['dimensions:end', 'clip-content:0-0']), 'indiv-pad:0-0': '슬라이드는 패딩 값이 없어요 — 사진 사이는 Gap · 카드 크기는 Size 로', 'gap:0-1': GAP_ONE }, note: GAP_NOTE },
        appearance: { dim: dims(['corners:0-0']) },
            },
    },
    {
      sel: '.modal-block[data-variant="grid-2"]', p: 'mdl', block: '38', compDoc: 'section-component-38@main',
      sec: { ...MODAL_SEC, ...MODAL_COMP, layout: { 'gap:0-0': 'mdl-gap-number' } }, exc: MODAL_EXC(true),
    },
    {
      sel: '.modal-block', p: 'mdl', block: '38', compDoc: 'section-component-38@main',
      sec: { ...MODAL_SEC, ...MODAL_COMP }, exc: MODAL_EXC(false),
    },
    {
      sel: '.banner02-block', p: 'bn2', block: '47', compDoc: 'section-component-47@main',
      sec: {
        kind: { 'bn2-variant:0-0': 'bn2-variant' },
        content: { 'bn2-line-chips:0-0': 'bn2-line-chips', 'bn2-line-head': BN2_ROWS, 'bn2-line-add:0-0': 'bn2-line-add', 'bn2-img-upload:0-0': 'bn2-img-upload', 'bn2-img-upload:end': 'bn2-img-clear', 'bn2-fit-group:0-0': 'bn2-fit-group' },
        'special:Banner': { 'bn2-swap:0-0': 'bn2-swap' },
        position: { 'position:0-0': 'bn2-tx', 'position:0-1': 'bn2-ty' },
        typography: { 'font:0-0': BN2('font-picker'), 'weight-size:0-0': BN2('font-weight'), 'weight-size:0-1': BN2('size-number'), 'line-height:0-1': BN2('ls-number'), 'text-alignment:0-0': 'bn2-align-group' },
        fill: { 'color:0-0': 'bn2-bg-color' },
        appearance: { corners: '.ui-appearance' },
        template: TPL_SEC,
      },
      exc: {
        ...skipBut(['position', 'layout', 'typography', 'fill', 'appearance', 'template']),
        position: { dim: { ...dims(['alignment:0-0', 'alignment:end'], '배너 자리는 섹션 흐름이 정해요 — 여기 X/Y 는 글 상자 자리'), ...dims(ROT, '배너는 돌릴 수 없어요') }, note: ROT_NOTE },
        typography: { dim: dims(['text-style:0-0', 'line-height:0-0'], '배너 글은 글꼴·굵기·크기·자간만 받아요'), note: '판정 9 (가) 반영 중 · 시험 전 — 이 패널은 밑줄 카드(ul-row) 안 그림 = 해당 없음 · 줄마다 Typography = 값 배열로 한 칸에 차례로(BN2) · 줄 이름표 «#n» = rest', comp: ['.prop-section[data-sec="typography"] :is(.prop-sec-body, .prop-std-rest) > .prop-field-label:has(+ .prop-field-label)'] },
        fill: { dim: dims(['cvar:0-0']) },
        content: { skip: ['data-line-kind', 'data-line-gap', 'bn2-line'] },   /* 줄 안 칸(종류·여백위·글자색) = 줄 덩이(bn2-line-head)째 따라옴 */
            },
    },
    {
      sel: '.zoom-block', p: 'zm', block: '68', compDoc: 'section-component-68@main',
      sec: {
        kind: { 'zm-shape:0-0': 'zm-shape' },
        content: { 'zm-img-btn:0-0': 'zm-img-btn', 'zm-img-btn:end': 'zm-img-clear', 'zm-img-drop:0-0': 'zm-img-drop' },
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
      sel: '.frame-block[data-buzz="1"]', p: 'ss', block: '39',
      sec: FRAME_SEC, exc: FRAME_EXC(['position', 'layout', 'fill', 'stroke', 'appearance', 'effects', 'template']),
    },
    {
      sel: '.frame-block[data-banner-preset]', p: 'ss', block: '48',
      sec: FRAME_SEC, exc: FRAME_EXC(['position', 'layout', 'fill', 'stroke', 'appearance', 'effects', 'template']),
    },
    {
      sel: '.frame-block[data-layout="grid"]', p: 'ss', block: '28',
      sec: FRAME_GRID_SEC, exc: FRAME_EXC(['position', 'layout', 'fill', 'stroke', 'appearance', 'effects', 'template']),
    },
    {
      sel: '.frame-block[data-full-width="true"]', p: 'ss', block: '28',
      sec: FRAME_SEC, exc: FRAME_EXC(['position', 'layout', 'fill', 'stroke', 'appearance', 'effects', 'template'], false, STACK_GAP_DIMS),
    },
    {
      sel: '.frame-block', p: 'ss', block: '28',
      sec: FRAME_SEC, exc: FRAME_EXC(['position', 'layout', 'fill', 'stroke', 'appearance', 'effects', 'template'], false),
    },
  ],
};
