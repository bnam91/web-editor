/* text 묶음 다리(계약 v2 · apply.js) — 블럭마다 byBlock 한 항목 · 근거 = rp-serve/catalog/docs/dstd g1~g8.json(판정 a 만 다리 · c = 다리 안 놓음 → rest)
 * 열쇠 "<rid>:<줄>-<칸>" = 칸 · "<rid>" = 모듈 줄 통째(stroke-sides·corners·text-style·effects) · 절 머리 줄은 다리 밖
 * 못 닿는 절: size·padding 은 앱이 Layout 묶음의 다른 몸(data-sec=size|padding)이라 layout 문서가 못 찾음 — 다리는 적어 둠(apply 쪽 판정 대기)
 * 판정 10 (가) 반영 중 · 시험 전 — ③ Gap = Layout gap 줄(0-0 열 · 0-1 줄 · 값 하나 블럭 = 0-1 흐림) · ⑦ Hug = Component 몫(comp) · ⑨ 밑줄 = text-style 줄 값 배열(서식 단추·밑줄 색·밑줄 두께) · ⑤ Templates = sec.template(바탕 05fb17bbb 표준 틀) */
const NOGAP = '이 블럭은 안에 든 것이 없어 간격이 없어요';
const NA = '이 블럭은 이 칸을 받지 않아요';
const ONEGAP = '이 블럭은 간격이 하나예요';
const TPL = { 'template-name:0-0': 'blk-tpl-name', 'folder:0-0': 'blk-tpl-folder', 'folder-new:0-0': 'blk-tpl-folder-new-wrap', 'tags-comma:0-0': 'blk-tpl-tags', 'save:0-0': 'blk-tpl-save' };
const UL = (p) => [`${p}-style-group`, `${p}-ul-color-row`, `${p}-ul-row`];
/* 09 글꼴·줄간격 = 앱 prop-label-group.js LG_NA.typography 가 그린 뒤 title 을 덮음 → 같은 글 · GIF 흐림은 앱 wireAnimGifBtn 몫(다리 안 걺)
 * Selection(판정 ① 대기 · 현빈 답 전) = 이미 Component 탭 색 칸 → 다리 0 · 절 통째 skip(옛 몸 그대로) · export = 첫 판 옛 몸(다리 0) */
/* Appearance 줄 통째 = 앱 Appearance 덩어리(.ui-appearance · Opacity·반경·모서리 단추·네 칸 한 몸) — 단추 id 만 걸면 그 id 가 없는 판(태그 묶음 태그 안 고름 = lg-corners)에 덩어리째 rest 로 감 */
const APP = '.prop-section[data-sec="appearance"] .ui-appearance';
/* 판정 2 (고쳐 씀 · 현빈 261223) 반영 중 · 시험 전 — Fill 이 블럭 칠이 아닌 블럭 = 라벨 색 줄(color-text 글자색 · color-bg 바탕색) · 기본 color 줄은 흐림 */
const LBLCOL = '이 블럭은 글자색·바탕색 줄에서 바꿔요';
/* U403 A5(261227) Fill = 글자색 줄(color-text · 눈 끝 칸) · 바탕 없는 블럭 = Background 줄 흐림 · − 걷음(지디 판 3 · 글 묶음 − 는 늘 막힘 = 잃는 동작 0) */
const NOBG = '이 블럭은 바탕색이 없어요';
const FILL_EXC = (bg = { 'color-bg:0-0': NOBG, 'color-bg:end': NOBG }) => ({ dim: { 'color:0-0': LBLCOL, ...bg }, drop: ['{p}-fill-remove'] });
const ALIGN_END = '[data-align-text-chain]';
const TAGBG = '태그 바탕색은 Component 탭 Tag 줄에서 바꿔요';
const LG_TYPO = '태그 글꼴은 크기·굵기만 저장돼요';

const txtSec = (o = {}) => ({
  position: {
    'alignment:0-0': '[data-float-align-row]:has(> #{p}-flow-align-group), #{p}-flow-align-group:not([data-float-align-row] > *)',   /* 줄째(가로 셋 + 세로 셋 + 사슬 · S0-5 여섯) — 가로 묶음 id 만 걸면 세로 셋이 rest 로 떨어짐(flowalign6-3456 · rpqa-q334 B1) */
    'alignment:end': ALIGN_END,
    'position:0-0': '{p}-x-number', 'position:0-1': '{p}-y-number',
    'rotation:0-0': '{p}-rot-number', 'rotation:0-1': '{p}-rot-90', 'rotation:0-2': '{p}-flip-h', 'rotation:0-3': '{p}-flip-v',
  },
  layout: { 'dimensions:0-0': '{p}-width-number', 'dimensions:0-1': '{p}-height-number', 'indiv-pad': '{p}-ph-chain' },
  typography: {
    'font:0-0': '{p}-font-picker', 'weight-size:0-0': '{p}-font-weight', 'weight-size:0-1': '{p}-size-number',
    'text-style': UL('{p}'), 'line-height:0-0': '{p}-lh-number', 'line-height:0-1': '{p}-ls-col', 'text-alignment:0-0': '.prop-row[data-typo-align]:has(#{p}-align-group)',
  },
  fill: { 'color-text:0-0': '{p}-color-hex', 'color-text:end': '{p}-fill-eye', 'cvar:0-0': '{p}-color-chips' },
  stroke: { 'stroke-sides': '{p}-stroke-controls' },
  appearance: { corners: APP },
  effects: { effects: ['{p}-fx-add', '{p}-fx-list'] },
  template: TPL,
  ...o,
});

const txtExc = (o = {}) => ({
  layout: { dim: {
    'dimensions:0-1': '글 높이 = 내용(Hug) — 높이는 저절로 정해져요',
    'dimensions:end': '글 블럭은 높이 고정이 없어요 — 높이는 글이 정해요',
    'exclude-padding:0-0': NA, 'clip-content:0-0': NA, 'gap:0-0': NOGAP, 'gap:0-1': NOGAP,
  } },
  fill: FILL_EXC(),
  ...o,
});

const txt = (sel, o = {}) => ({ sel, p: 'txt', sec: txtSec(o.sec), exc: txtExc(o.exc) });
/* Component 절 문서 길(A0 applyComp) — 글 블럭 Type 절 = 카탈로그 문서 줄(노드째) · 태그 전용 숨은 칸(06 몫 · 그 밖 늘 display:none) = drop(보관함 · 배선 남김) */
const KIND = { 'txt-kind-group:0-0': 'txt-kind-group' };
/* Hug 켬/끔(#txt-ratio · Design 끝 칸 📌 과 다른 일) = Component 첫 줄 뒤로 노드째(지디 판 2 · R1-016 · 걷지 않음) — 첫 줄 rid = 그 블럭 kind 다리 첫 열쇠 */
const HUG = (after) => [{ after, nodes: ['#txt-ratio'], any: true }];
const comp = (e, nn, sec = {}, exc = {}) => { const kind = sec.kind || KIND; return { ...e, compDoc: `section-component-${nn}@main`, sec: { ...e.sec, ...sec, kind }, exc: { ...e.exc, ...exc, kind: { ...exc.kind, drop: exc.kind?.drop || ['txt-label-padx-wrap'], place: HUG(Object.keys(kind)[0].split(':')[0]) } } }; };

export default {
  p: 'txt',
  blocks: ['01', '09', '10', '02', '11', '03', '12', '04', '13', '05', '06', '07', '08'],
  sec: {
    gif: { 'create-gif:0-0': 'open-anim-btn' },
  },
  byBlock: [
    /* 08 빈 글 = 보통 글 + data-blank — 04 와 같은 길 · 좁은 선택자라 맨 앞 */
    comp(txt('.text-block[data-blank="true"]'), '08'),
    /* 11 말풍선 — 모서리 = 말풍선 반경(산 칸) · Stroke 절 없음 · 크기 줄(bubble-w·h·size-mode·끝 칸 bubble-ratio) = Design Layout 끝(CTGTB4 11#4~6 · 지디 261225 · 노드째) */
    comp(txt('.speech-bubble-block', { exc: { fill: FILL_EXC({ 'color-bg:end': '말풍선 바탕은 숨기기가 없어요' }), stroke: { skip: ['*'] }, layout: { ...txtExc().layout, place: [{ after: 'clip-content', nodes: ['[data-own="special:Bubble"]:has(#bubble-w-number)'], any: true }] } } }), '11', { kind: { 'prop-text-template:0-0': 'txt-kind-group' }, fill: { ...txtSec().fill, 'color-bg:0-0': 'bubble-bg-hex' }, 'special:Bubble': { 'bubble-style-select:0-0': 'bubble-style-select', 'bubble-tail-left:0-0': '.prop-align-group:has(> #bubble-tail-left)', 'bubble-show-sender:0-0': 'bubble-show-sender', 'bubble-tail-shape:0-0': 'bubble-tail-shape', 'bubble-tail-w-number:0-0': 'bubble-tail-w-number', 'bubble-tail-arc-number:0-0': 'bubble-tail-arc-number' } }, { 'special:Bubble': { drop: ['bubble-style-section'] } }),   /* 라벨만 남은 #bubble-style-section 껍데기 = 보관함(꼬리 셋 = 덧 줄 다리 · c6d24fe) */
    /* 13 곡선 글 — Layout 절 없음(⑥) · 꾸밈·줄간격 = liner-transform 이 흐림 · 크기 = 산 칸 lnr-fontsize(txt 크기 칸은 라이너면 꺼짐 · typography_v1.13) */
    comp(txt('.liner-block', { sec: { typography: { ...txtSec().typography, 'weight-size:0-1': 'lnr-fontsize' } }, exc: { layout: { skip: ['*'] }, typography: { keepOld: ['line-height', 'weight-size'] }   /* 라이너 = liner-transform 이 그린 뒤 이 줄에 자간 칸을 꽂고 제 흐림·까닭을 담 → 옛 몸 그대로(대성 261223 · D3 겹침) */ } }), '13', { 'special:Liner': { 'lnr-preset:0-0': ['lnr-preset', 'lnr-redraw'] }, 'special:Curve': { 'lnr-curvature:0-1': 'lnr-curvature', 'lnr-startangle:0-1': 'lnr-startangle', 'lnr-radius': ['lnr-radius-row', 'lnr-radius-hint'], 'lnr-flip': 'lnr-flip-row' } }),
    /* 10 아이콘 텍스트 — Gap = Layout gap 줄(판정 3 (가) 반영 중 · 시험 전) · 방향 = rest · Stroke 절 없음 */
    comp({ sel: '.icon-text-block', p: 'txt', sec: txtSec({ layout: { ...txtSec().layout, 'gap:0-0': 'itb-gap-number' } }), exc: txtExc({ layout: { dim: { ...(({ 'gap:0-0': _g, ...d }) => d)(txtExc().layout.dim), 'gap:0-1': ONEGAP } }, stroke: { skip: ['*'] } }) }, '10', { content: { 'itb-dir-group:0-0': 'itb-dir-group', 'itb-icon-pick-btn:end': 'itb-icon-pick-btn', 'itb-lead-icon:0-0': '[data-lead-row="itb"] .prop-type-group', 'itb-icon-color-color:0-0': 'itb-icon-color-hex', 'itb-dy-number:0-1': 'itb-dy-number', 'itb-icon-size-number:0-0': 'itb-icon-size-slider', 'itb-icon-size-number:0-1': 'itb-icon-size-number' } }, { content: { place: HUG('itb-dir-group') } }),
    /* 09 태그 묶음 — 접두어 lg · 회전·반전 = 앱이 그림 → 다리(지디 판 4 · R1-115 · 흐림은 앱 막힘 그대로) · 글꼴·줄간격·정렬 = 키 없음 흐림 · 효과 몸 0(⑥) · Fill = 라벨 색 줄(글자 = lg-item-color 고른 태그만 · 바탕 = lg-fill 전부 / lg-item-bg 고른 태그) */
    {
      sel: '.label-group-block', p: 'lg',
      sec: {
        position: { 'alignment:0-0': '[data-float-align-row]', 'alignment:end': ALIGN_END, 'position:0-0': '{p}-x-number', 'position:0-1': '{p}-y-number', 'rotation:0-0': '{p}-rot-number', 'rotation:0-1': '{p}-rot-90', 'rotation:0-2': '{p}-flip-h', 'rotation:0-3': '{p}-flip-v' },
        layout: { 'dimensions:0-0': '{p}-width-number', 'dimensions:0-1': '{p}-height-number', 'dimensions:end': '{p}-ratio', 'indiv-pad': 'lg-pady-number', 'gap:0-0': 'lg-gap-number' },
        typography: { 'font:0-0': '{p}-font-picker', 'weight-size:0-0': '{p}-font-weight', 'weight-size:0-1': '{p}-size-number', 'text-style': UL('{p}'), 'line-height:0-0': '{p}-lh-number', 'line-height:0-1': '{p}-ls-col', 'text-alignment:0-0': '.prop-row[data-typo-align]' },
        fill: { 'color-bg:0-0': ['lg-fill-hex', 'lg-item-bg-hex'], 'color-bg:end': ['lg-fill-eye', 'lg-item-fill-eye'] },
        stroke: { 'stroke-sides': 'lg-stroke-controls' },
        appearance: { corners: APP },
        template: TPL,
        kind: {
          'lg-kind-group:0-0': 'lg-kind-group', 'lg-style-select:0-0': ['lg-style-select', '[data-lg-tanghulu]'],
          'lg-apply-all-btn:0-0': 'lg-apply-all-btn', 'lg-preset-save-btn:0-0': ['lg-preset-save-btn', 'lg-preset-user-row'], 'lg-preset-name-input:0-0': 'lg-preset-name-row',
          'prop-align-group:0-0': '.prop-section[data-sec="kind"] .prop-align-group:has([data-align])', 'lg-item-height-number:0-0': 'lg-item-height-number',
          'lg-item-color-color:0-0': 'lg-item-color-hex',   /* 고른 태그 글자색 = CTGTB4 Component Tag Group(→ kind · 판정 ⓑ 261225) · Design Fill color-text 줄은 걷음 */
        },
      },
      exc: {
        position: { dimIfMissing: { 'rotation:0-1': '태그 묶음은 회전·반전이 없어요', 'rotation:0-2': '태그 묶음은 회전·반전이 없어요', 'rotation:0-3': '태그 묶음은 회전·반전이 없어요' } },
        layout: { dim: { 'dimensions:0-1': '태그 묶음 높이 = 내용(Hug)', 'exclude-padding:0-0': NA, 'clip-content:0-0': NA, 'gap:0-1': ONEGAP } },
        typography: { dim: { 'font:0-0': LG_TYPO, 'line-height:0-0': LG_TYPO, 'line-height:0-1': LG_TYPO, 'text-alignment:0-0': '태그 묶음은 크기·굵기만 저장해요' } },
        fill: { skip: ['color-text'], dim: { 'color:0-0': LBLCOL }, drop: ['lg-fill-remove', 'lg-item-fill-remove'] },
        selection: { skip: ['*'] },
        effects: { skip: ['*'] },
        kind: { drop: ['.prop-section[data-sec="selection"]:not(:has(input, select, button))'], dimIfMissing: { 'lg-item-height-number:0-0': '태그를 고르면 그 태그 높이를 바꿀 수 있어요', 'lg-item-color-color:0-0': '태그를 고르면 그 태그 글자색을 바꿀 수 있어요' } },
      },
      /* Component Type = 문서 줄(노드째) · 문서 «Tag Group» 머리 = 앱 kind 절(지디 판 261225 · state 만 맞춤) — 카탈로그 state 고친 뒤 탐 · 탕후루 줄(8910 표에 없음)은 프리셋 줄에 같이 */
      compDoc: 'section-component-09@main',
    },
    /* 12 인용구 — 접두어 qt(글 = qt-typo · 글자색 = qt-textcol) · 회전 없음(⑩) · Appearance = Opacity 덩어리(R1-101) · 끝 칸 = 막힌 비율 잠금 단추(📌 와 같은 일 · 09 도 · 지디 판 2) · Padding = 좌우·위아래 덩이(R1-009) · Effects·GIF 절 없음(⑥) */
    {
      sel: '.quote-block', p: 'qt',
      sec: {
        position: { 'alignment:0-0': '[data-float-align-row]', 'alignment:end': ALIGN_END, 'position:0-0': '{p}-x-number', 'position:0-1': '{p}-y-number' },
        layout: { 'dimensions:0-0': '{p}-width-number', 'dimensions:0-1': '{p}-height-number', 'dimensions:end': '{p}-ratio', 'indiv-pad': '.ui-lay-slot[data-slot="pad"]' },
        typography: { 'font:0-0': 'qt-typo-font-picker', 'weight-size:0-0': 'qt-typo-font-weight', 'weight-size:0-1': 'qt-typo-size-number', 'text-style': UL('qt-typo'), 'line-height:0-0': 'qt-typo-lh-number', 'line-height:0-1': 'qt-typo-ls-col', 'text-alignment:0-0': '.prop-row[data-typo-align]:has(#qt-align-group)' },
        fill: { 'color-text:0-0': 'qt-textcol-hex', 'color-text:end': 'qt-fill-eye', 'cvar:0-0': 'qt-textcol-chips' },
        stroke: { 'stroke-sides': '{p}-stroke-controls' },
        appearance: { corners: APP },
        template: TPL,
        'special:Marks': { 'qt-layout-group:0-0': 'qt-layout-group', 'qt-valign-group:0-0': 'qt-valign-group', 'qt-shape-group:0-0': 'qt-shape-group', 'qt-markcol-color:0-0': 'qt-markcol-hex', 'qt-marksize-number:0-1': 'qt-marksize-number', 'qt-markdy-number:0-1': 'qt-markdy-number', 'qt-gap-number:0-1': 'qt-gap-number', 'qt-pre-on:0-0': 'qt-pre-on', 'qt-post-on:0-0': 'qt-post-on' },
      },
      exc: {
        position: { dim: { 'rotation:0-0': '인용구는 회전·반전이 없어요', 'rotation:0-1': '인용구는 회전·반전이 없어요', 'rotation:0-2': '인용구는 회전·반전이 없어요', 'rotation:0-3': '인용구는 회전·반전이 없어요' } },
        layout: { dim: { 'dimensions:0-0': '인용구 너비 = 내용(auto)', 'dimensions:0-1': '인용구 높이 = 내용(auto)', 'exclude-padding:0-0': NA, 'clip-content:0-0': NA, 'gap:0-0': NOGAP, 'gap:0-1': NOGAP } },
        fill: FILL_EXC(),
        effects: { skip: ['*'] },
        gif: { skip: ['*'] },
      },
      /* Component Marks = 문서 줄(노드째) · 문서 «Quote» 절(qt-layout-group)은 앱에 없는 절 = 판 대기 → 그 칸은 Marks rest */
      compDoc: 'section-component-12@main',
    },
    /* 06 태그 글 — 모서리 = label 접두어(산 칸) */
    /* 06 태그 글 — 문서 «Tag» 머리 = 앱 kind 절(지디 판 261225 · state 만 맞춤 · 카탈로그 고친 뒤 탐) · 태그 좌우 = 덩이째(#txt-label-padx-wrap 표시 토글이 그 id) */
    comp(txt('.text-block:has(.tb-label)', { exc: { fill: FILL_EXC({ 'color-bg:0-0': TAGBG, 'color-bg:end': TAGBG }) } }), '06', { kind: { 'row-0:0-0': 'txt-kind-group', 'label-shape-select:0-0': 'label-shape-select', 'label-bg-color:0-0': 'label-bg-hex', 'label-bg-none:0-0': 'label-bg-none', 'label-pill-height-number:0-1': 'label-pill-height-number', 'txt-label-padx-number': 'txt-label-padx-wrap' } }, { kind: { drop: ['label-style-section'] } }),
    comp(txt('.text-block:has(.tb-h1)'), '01'),
    comp(txt('.text-block:has(.tb-h2)'), '02'),
    comp(txt('.text-block:has(.tb-h3)'), '03'),
    comp(txt('.text-block:has(.tb-body)'), '04'),
    comp(txt('.text-block:has(.tb-caption)'), '05'),
    /* 07 불릿 — Content 절 = 불릿 꼴 칩 덩이 통째(id 없음 · data-lst 단추 묶음 · 꼴 바꿈은 범위 밖 R2) */
    comp(txt('.text-block:has(.tb-bullet)'), '07', { content: { 'data-lst:0-0': '.prop-preset-group:has(> [data-lst])' } }),
  ],
};
