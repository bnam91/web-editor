/* text 묶음 다리(계약 v2 · apply.js) — 블럭마다 byBlock 한 항목 · 근거 = rp-serve/catalog/docs/dstd g1~g8.json(판정 a 만 다리 · c = 다리 안 놓음 → rest)
 * 열쇠 "<rid>:<줄>-<칸>" = 칸 · "<rid>" = 모듈 줄 통째(stroke-sides·corners·text-style·effects) · 절 머리 줄은 다리 밖
 * 못 닿는 절: size·padding 은 앱이 Layout 묶음의 다른 몸(data-sec=size|padding)이라 layout 문서가 못 찾음 — 다리는 적어 둠(apply 쪽 판정 대기)
 * 판정 10 (가) 반영 중 · 시험 전 — ③ Gap = Layout gap 줄(0-0 열 · 0-1 줄 · 값 하나 블럭 = 0-1 흐림) · ⑦ Hug = Component 몫(comp) · ⑨ 밑줄 = text-style 줄 값 배열(서식 단추·밑줄 색·밑줄 두께) · ⑤ Templates = sec.template(바탕 05fb17bbb 표준 틀) */
/* 꺼진 칸 0(지디 261227) — 그 블럭에서 일 안 하는 칸 = skip(줄 또는 칸 열쇠 · 빈 칸) · 앱이 늘 막아 그리는 칸 = drop(보관함 · 노드·배선 남김) · 까닭 = exceptions/text.js notes · 상태 칸(노드 없을 때) = 빈 칸 */
const REST_TOP = (q) => `.prop-std-rest > :is(${q}, :has(${q}))`;
const TPL = { 'template-name:0-0': 'blk-tpl-name', 'folder:0-0': 'blk-tpl-folder', 'folder-new:0-0': 'blk-tpl-folder-new-wrap', 'tags-comma:0-0': 'blk-tpl-tags', 'save:0-0': 'blk-tpl-save' };
const UL = (p) => [`${p}-style-group`, `${p}-ul-color-row`, `${p}-ul-row`];
/* GIF 막힘(어드민 아님)은 앱 _applyAnimGate 몫(상태 칸 · 어드민이면 일함)
 * Selection(판정 ① 대기 · 현빈 답 전) = 이미 Component 탭 색 칸 → 다리 0 · 절 통째 skip(옛 몸 그대로) · export = 첫 판 옛 몸(다리 0) */
/* Appearance 줄 통째 = 앱 Appearance 덩어리(.ui-appearance · Opacity·반경·모서리 단추·네 칸 한 몸) — 단추 id 만 걸면 그 id 가 없는 판(태그 묶음 태그 안 고름 = lg-corners)에 덩어리째 rest 로 감 */
const APP = '.prop-section[data-sec="appearance"] .ui-appearance';
/* Fill = 글자색 줄(color-text · 눈 끝 칸 · 판정 2) · 기본 color 줄·바탕 없는 블럭 Background 줄 = skip · − = 새 시안 끝 칸(end2)에 막힌 채 꽂음(지디 261231 · 까닭 글 그대로) */
const FILL_EXC = (skip = ['color', 'color-bg']) => ({ skip, drop: [] });
const ALIGN_END = '[data-align-text-chain]';

const txtSec = (o = {}) => ({
  position: {
    'alignment:0-0': '[data-float-align-row]:has(> #{p}-flow-align-group), #{p}-flow-align-group:not([data-float-align-row] > *)',   /* 줄째(가로 셋 + 세로 셋 + 사슬 · S0-5 여섯) — 가로 묶음 id 만 걸면 세로 셋이 rest 로 떨어짐(flowalign6-3456 · rpqa-q334 B1) */
    'alignment:end': ALIGN_END,
    'position:0-0': '{p}-x-number', 'position:0-1': '{p}-y-number',
    'rotation:0-0': '{p}-rot-number', 'rotation:0-1': '{p}-rot-90', 'rotation:0-2': '{p}-flip-h', 'rotation:0-3': '{p}-flip-v',
  },
  layout: { 'dimensions:0-0': '{p}-width-number', 'dimensions:end': '{p}-ratio', 'indiv-pad': '{p}-ph-chain' },
  typography: {
    'font:0-0': '{p}-font-picker', 'weight-size:0-0': '{p}-font-weight', 'weight-size:0-1': '{p}-size-number',
    'text-style': UL('{p}'), 'line-height:0-0': '{p}-lh-number', 'line-height:0-1': '{p}-ls-number', 'text-alignment:0-0': '.prop-row[data-typo-align]:has(#{p}-align-group)',
  },
  fill: { 'color-text:0-0': '{p}-color-hex', 'color-text:end': '{p}-fill-eye', 'color-text:end2': '{p}-fill-remove', 'cvar:0-0': '{p}-color-chips' },
  stroke: { 'stroke-sides': '{p}-stroke-controls' },
  appearance: { corners: APP },
  effects: { effects: ['{p}-fx-add', '{p}-fx-list'] },
  template: TPL,
  ...o,
});

/* 📌 끝 칸 = Hug 켬/끔(#txt-ratio · 지디 판 ① «같은 일 · 켬/끔 거꾸로») — 뒤집기 한 곳 = 이 열쇠 목록(PIN_FROM_HUG · apply 가 읽을 자리) · 저장 키 data-hug 그대로
 * 높이 칸(#txt-height-number) = 늘 막힌 «Hug» 칸(h.auto) = 일 0 → 칸 skip + 덩이 보관함 */
const PIN_FROM_HUG = ['dimensions:end'];
const LAY_SKIP = ['dimensions:0-1', 'exclude-padding', 'clip-content', 'gap'];
const txtExc = (o = {}) => ({
  layout: { skipWhy: { 'dimensions:0-1': '글 높이는 늘 내용에 맞춤(Hug) — 칸 읽기 전용(prop-text-template.js:195 h.auto · _layout-section.js:47 readonly)' }, skip: LAY_SKIP, drop: [REST_TOP('#{p}-height-number')], invert: PIN_FROM_HUG },
  fill: FILL_EXC(),
  ...o,
});

const txt = (sel, o = {}) => ({ sel, p: 'txt', sec: txtSec(o.sec), exc: txtExc(o.exc) });
/* Component 절 문서 길(A0 applyComp) — 글 블럭 Type 절 = 카탈로그 문서 줄(노드째) · 태그 전용 숨은 칸(06 몫 · 그 밖 늘 display:none) = drop(보관함 · 배선 남김) */
const KIND = { 'txt-kind-group:0-0': 'txt-kind-group' };
/* block = only·endOnly 블럭 열쇠(apply blkOf) */
const comp = (e, nn, sec = {}, exc = {}) => ({ ...e, block: nn, compDoc: `section-component-${nn}@main`, sec: { ...e.sec, kind: KIND, ...sec }, exc: { ...e.exc, kind: { drop: ['08', '11'].includes(nn) ? [] : ['txt-label-padx-wrap'] }, ...exc } });

export default {
  p: 'txt',
  blocks: ['01', '09', '10', '02', '11', '03', '12', '04', '13', '05', '06', '07', '08'],
  sec: {
    gif: { 'create-gif:0-0': 'open-anim-btn' },
  },
  byBlock: [
    /* 08 빈 글 = 보통 글 + data-blank — 04 와 같은 길 · 좁은 선택자라 맨 앞 */
    comp(txt('.text-block[data-blank="true"]'), '08', { kind: { ...KIND, 'txt-label-padx-number': 'txt-label-padx-wrap' } }),
    /* 11 크기 줄 자리 = indiv-pad 뒤(11 에서 그려지는 Layout 마지막 줄 · gap·exclude-padding·clip-content = 카탈로그 not ∋ 11(D7 916fcad) → clip-content 뒤였던 자리가 사라져 줄이 Design 밖에 남던 것 · G2 95+T 새 빨) */
    /* 11 말풍선 — 모서리 = 말풍선 반경(산 칸) · Stroke 절 없음 · 크기 줄(bubble-w·h·size-mode·끝 칸 bubble-ratio) = Design Layout 끝(CTGTB4 11#4~6 · 지디 261225 · 노드째) */
    comp(txt('.speech-bubble-block', { exc: { fill: FILL_EXC(['color', 'color-bg:end']), layout: { ...txtExc().layout, place: [{ after: 'indiv-pad', nodes: ['[data-own="special:Bubble"]:has(#bubble-w-number)'], any: true }] } } }), '11', { kind: { 'prop-text-template:0-0': 'txt-kind-group', 'txt-label-padx-number': 'txt-label-padx-wrap' }, fill: { ...txtSec().fill, 'color-bg:0-0': 'bubble-bg-hex' }, 'special:Bubble': { 'bubble-style-select:0-0': 'bubble-style-select', 'bubble-tail-left:0-0': '.prop-align-group:has(> #bubble-tail-left)', 'bubble-show-sender:0-0': 'bubble-show-sender', 'bubble-tail-shape:0-0': 'bubble-tail-shape', 'bubble-tail-w-number:0-0': 'bubble-tail-w-number', 'bubble-tail-arc-number:0-0': 'bubble-tail-arc-number' } }, { 'special:Bubble': { drop: ['bubble-style-section'] } }),   /* 라벨만 남은 #bubble-style-section 껍데기 = 보관함(꼬리 셋 = 덧 줄 다리 · c6d24fe) */
    /* 13 곡선 글 — Layout = 표준 다리(Q7 · 📌 Hug 되살림) · 꾸밈·줄간격 = liner-transform 이 흐림 · 크기 = 산 칸 lnr-fontsize(txt 크기 칸은 라이너면 꺼짐 · typography_v1.13) */
    comp(txt('.liner-block', { sec: { typography: { ...txtSec().typography, 'weight-size:0-1': 'lnr-fontsize', 'line-height:0-1': '.prop-icon-input:has(#lnr-letterspacing)' /* 꾸밈 줄 = 새 시안 13 흐림 줄 → 막힌 채 꽂음(승격 다리 261231) */ }, stroke: { 'stroke-color-na:0-0': 'lnr-outline-hex', 'stroke-weight:0-0': 'lnr-outline-width' } }, exc: { layout: { ...txtExc().layout, skip: [...LAY_SKIP] /* 📌 Hug(#txt-ratio · dimensions:end) 되살림 — 끔 판 13 에 산 칸(L2c 끔→켬 잃음 · 지디 261228 (다)) · 옛 skip 까닭 «끝 칸 막힌 비율»(d18345cb6)은 지금 없음 */ }, typography: { drop: [REST_TOP('#txt-size-number'), 'txt-ls-col'] /* 라이너면 꺼진 #txt-size-number 를 담은 줄이 rest 에 183×24 빈 띠로 남음(크기 = lnr-fontsize) → 보관함(노드·배선 남김 · 태양 재기 2 261230) */ }   /* 라이너 = liner-transform 이 그린 뒤 이 줄에 자간 칸을 꽂고 제 흐림·까닭을 담 → 옛 몸 그대로(대성 261223 · D3 겹침) */ } }), '13', { kind: {} /* 문서에 kind 절 없음 → 안 읽히던 열쇠(apply.js applyComp 는 문서 절만 돎) */, 'special:Liner': { 'lnr-preset:0-0': 'lnr-preset', 'lnr-preset:end': 'lnr-redraw' }, 'special:Curve': { 'lnr-curvature:0-0': 'lnr-curvature', 'lnr-startangle:0-0': 'lnr-startangle', 'lnr-radius': ['lnr-radius-row', 'lnr-radius-hint'], 'lnr-flip': 'lnr-flip-row' } }),
    /* 10 아이콘 텍스트 — Gap = Layout gap 줄(판정 3 (가) 반영 중 · 시험 전) · 방향 = rest · Stroke 절 없음 */
    comp({ sel: '.icon-text-block', p: 'txt', sec: txtSec({ layout: { ...txtSec().layout, 'gap-1:0-0': 'itb-gap-number' } }), exc: txtExc({ layout: { ...txtExc().layout, skip: ['dimensions:0-1', 'exclude-padding', 'clip-content'] } }) }, '10', { kind: {} /* 문서에 kind 절 없음 → 안 읽히던 열쇠(apply.js applyComp 는 문서 절만 돎) */, content: { 'itb-dir-group:0-0': 'itb-dir-group', 'itb-icon-pick-btn:end': 'itb-icon-pick-btn', 'itb-lead-icon:0-0': ['itb-lead-icon', 'itb-lead-shape-btn'], 'itb-icon-color-color:0-0': 'itb-icon-color-hex', 'itb-dy-number:0-0': 'itb-dy-number', 'itb-icon-size-number:0-0': 'itb-icon-size-slider', 'itb-icon-size-number:0-1': 'itb-icon-size-number' } }),
    /* 09 태그 묶음 — 접두어 lg · 앱이 늘 막아 그리는 칸(prop-label-group.js:186~188 _lgDimNA · 회전·반전 · 글꼴·꾸밈·줄간격·정렬 · GIF · Type) = skip + 보관함(일 0) · 효과 몸 0(⑥) · Fill = 라벨 색 줄(글자 = lg-item-color 고른 태그만 · 바탕 = lg-fill 전부 / lg-item-bg 고른 태그) */
    {
      sel: '.label-group-block', p: 'lg', block: '09',
      sec: {
        position: { 'alignment:0-0': '[data-float-align-row]', 'alignment:end': ALIGN_END, 'position:0-0': '{p}-x-number', 'position:0-1': '{p}-y-number' },
        layout: { 'dimensions:0-0': '{p}-width-number', 'indiv-pad': 'lg-pady-number', 'gap-1:0-0': 'lg-gap-number', 'lg-all-height-number:0-0': 'lg-all-height-number' },
        typography: { 'weight-size:0-0': '{p}-font-weight', 'weight-size:0-1': '{p}-size-number' },
        fill: { 'color-bg:0-0': ['lg-fill-hex', 'lg-item-bg-hex'], 'color-bg:end': ['lg-fill-eye', 'lg-item-fill-eye'], 'color-bg:end2': ['lg-fill-remove', 'lg-item-fill-remove'] },
        selection: { 'lg-item-color:0-0': 'lg-item-color-hex' },   /* 고른 태그 글자색 = Selection Colors(prop-label-group.js:190 · 새 시안 selection@dev30) */
        stroke: { 'stroke-sides': 'lg-stroke-controls' },
        appearance: { corners: APP },
        template: TPL,
        gif: { 'create-gif:0-0': [] },   /* 문서 create-gif = not 09(문서가 정본 · 탑 261230) → 09 다리 열쇠 비움 */
        kind: {
          /* 09 = Type 한 절(새 시안 @dev58 · 옛 «Tag Group» 덧 절 걷음) · 탕후루 넷·태그 높이 = 태그 고를 때만(prop-label-group.js:138·:158) */
          'lg-style-select:0-0': 'lg-style-select', 'lg-overlap-number:0-0': 'lg-overlap-number', 'lg-tilt-number:0-0': 'lg-tilt-number', 'lg-oval-number:0-0': 'lg-oval-number', 'lg-tg-split:0-0': 'lg-tg-split',
          'lg-apply-all-btn:0-0': 'lg-apply-all-btn', 'lg-preset-save-btn:0-0': ['lg-preset-save-btn', 'lg-preset-user-row'], 'lg-preset-name-input:0-0': 'lg-preset-name-row',
          'prop-align-group:0-0': '.prop-section[data-sec="kind"] .prop-align-group:has([data-align])', 'lg-item-height-number:0-0': 'lg-item-height-number',
        },
      },
      exc: {
        position: { skip: ['rotation'], drop: [REST_TOP('.prop-rot-row')] },
        layout: { skip: ['dimensions:0-1', 'dimensions:end', 'exclude-padding', 'clip-content'], drop: [REST_TOP('#lg-height-number')] },
        typography: { skip: ['font', 'text-style', 'line-height', 'text-alignment'], drop: [REST_TOP('#lg-font-picker'), REST_TOP('#lg-style-group'), REST_TOP('#lg-ul-color-row'), REST_TOP('#lg-ul-row'), REST_TOP('#lg-lh-number'), REST_TOP('.prop-row[data-typo-align]')] },
        fill: { skip: ['color-text', 'color'] },
        effects: { skip: ['*'] },
        /* gif: 문서 create-gif = not 09(문서가 정본 · 탑 261230) → 09 다리 열쇠 비움([]) · 단추는 옛 몸 그대로(rest) · 못 쓰면 앱이 GIF 절째 숨김(prop-label-group / _applyAnimGate) · D4 빨 풂 */
        kind: { skip: ['lg-kind-group'], drop: ['.prop-section[data-sec="selection"]:not(:has(input, select, button))', '.prop-section[data-sec="effects"]:not(:has(input, select))', REST_TOP('#lg-kind-group')] },
      },
      /* Component Type = 문서 줄(노드째) · 문서 «Tag Group» 머리 = 앱 kind 절(지디 판 261225 · state 만 맞춤) — 카탈로그 state 고친 뒤 탐 · 탕후루 줄(8910 표에 없음)은 프리셋 줄에 같이 */
      compDoc: 'section-component-09@main',
    },
    /* 12 인용구 — 접두어 qt(글 = qt-typo · 글자색 = qt-textcol) · 회전 없음(⑩) · Appearance = Opacity 덩어리(R1-101) · Dimensions 줄 = 앱 W·H «auto» 막힘 + 막힌 비율 단추(일 0) → skip + 보관함 · Padding = 좌우·위아래 덩이(R1-009) · Effects·GIF 절 없음(⑥) */
    {
      sel: '.quote-block', p: 'qt', block: '12',
      sec: {
        position: { 'alignment:0-0': '[data-float-align-row]', 'alignment:end': ALIGN_END, 'position:0-0': '{p}-x-number', 'position:0-1': '{p}-y-number' },
        layout: { 'indiv-pad': '.ui-lay-slot[data-slot="pad"]' },
        typography: { 'font:0-0': 'qt-typo-font-picker', 'weight-size:0-0': 'qt-typo-font-weight', 'weight-size:0-1': 'qt-typo-size-number', 'text-style': UL('qt-typo'), 'line-height:0-0': 'qt-typo-lh-number', 'line-height:0-1': 'qt-typo-ls-number', 'text-alignment:0-0': '.prop-row[data-typo-align]:has(#qt-align-group)' },
        fill: { 'color-text:0-0': 'qt-textcol-hex', 'color-text:end': 'qt-fill-eye', 'color-text:end2': 'qt-fill-remove', 'cvar:0-0': 'qt-textcol-chips' },
        stroke: { 'stroke-sides': '{p}-stroke-controls' },
        appearance: { corners: APP },
        template: TPL,
        'special:Marks': { 'qt-layout-group:0-0': 'qt-layout-group', 'qt-valign-group:0-0': 'qt-valign-group', 'qt-shape-group:0-0': 'qt-shape-group', 'qt-markcol-color:0-0': 'qt-markcol-hex', 'qt-marksize-number:0-0': 'qt-marksize-number', 'qt-markdy-number:0-0': 'qt-markdy-number', 'qt-gap-number:0-0': 'qt-gap-number', 'qt-pre-on:0-0': 'qt-pre-on', 'qt-pre-on:0-1': 'qt-post-on' },
      },
      exc: {
        position: { skip: ['rotation'] },
        layout: { skip: ['dimensions', 'exclude-padding', 'clip-content', 'gap'], drop: [REST_TOP('#qt-width-number')] },
        fill: FILL_EXC(),
        effects: { skip: ['*'] },
        gif: { skip: ['*'] },
      },
      /* Component = Marks 한 절(새 시안 @dev33 · Layout·Gap 줄도 이 절) */
      compDoc: 'section-component-12@main',
    },
    /* 06 태그 글 — 모서리 = label 접두어(산 칸) */
    /* 06 태그 글 — 문서 «Tag» 머리 = 앱 kind 절(지디 판 261225 · state 만 맞춤 · 카탈로그 고친 뒤 탐) · 태그 좌우 = 덩이째(#txt-label-padx-wrap 표시 토글이 그 id) */
    comp(txt('.text-block:has(.tb-label)'), '06', { kind: { 'row-0:0-0': 'txt-kind-group', 'label-shape-select:0-0': 'label-shape-select', 'label-bg-color:0-0': 'label-bg-hex', 'label-bg-none:0-0': 'label-bg-none', 'label-pill-height-number:0-0': 'label-pill-height-number', 'txt-label-padx-number': 'txt-label-padx-wrap' } }   /* 06 = Type 한 절(새 시안 @dev33 · 옛 덧 절 «Tag» 걷음 · 승격 다리 261231) */, { kind: { drop: ['label-style-section'] } }),
    comp(txt('.text-block:has(.tb-h1)'), '01'),
    comp(txt('.text-block:has(.tb-h2)'), '02'),
    comp(txt('.text-block:has(.tb-h3)'), '03'),
    comp(txt('.text-block:has(.tb-body)'), '04'),
    comp(txt('.text-block:has(.tb-caption)'), '05'),
    /* 07 불릿 — Content 절 = 불릿 꼴 칩 덩이 통째(id 없음 · data-lst 단추 묶음 · 꼴 바꿈은 범위 밖 R2) */
    comp(txt('.text-block:has(.tb-bullet)'), '07', { content: { 'data-lst:0-0': '.prop-preset-group:has(> [data-lst])' } }),
  ],
};
