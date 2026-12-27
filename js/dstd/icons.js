/* tools/dstd-sync.sh 가 씀 · 손으로 고치지 마 */
import { V, vIcon } from './atomsx/text-align.js';   /* 글 정렬 세로 셋 그림(261223) */
/* 아이콘 단일 원천(현빈 261221 ①) — 부품 ID ↔ 앱 상수. 그림은 늘 앱 _helpers.js 상수에서 읽음(사본 0).
 * 부품탭 «아이콘» 갈래 · 조립탭 프리셋이 둘 다 이 표만 본다 → 앱 상수 하나 고치면 셋 다 바뀜.
 * const = 앱 export 이름(build-usage.cjs 가 이 글자로 앱에서 쓰이는 자리를 뽑음) · sub = 그 상수 안 갈래 · keys = 이 세트의 아이콘 열쇠 */
export const ICON_SETS = {
  'icon-align-text': { name: 'Text alignment 가로(글 정렬)', const: 'ALIGN_ICONS', sub: 'text', keys: ['left', 'center', 'right'] },
  'icon-align-text-v': { name: 'Text alignment 세로(글 블럭 = 흐림)', const: ['typoVAlignOffHTML'], keys: ['top', 'middle', 'bottom'], src: 'prop-text-template.js:20 typoVAlignOffHTML _vIcon(export 0 · 그림 = 원자 ctrl-text-align 파일이 옮긴 것)', pick: Object.fromEntries(V.map(([k, d]) => [k, () => vIcon(d)])) },   /* 261223 «원자에 텍스트 얼라인먼트 svg 없다» */
  'icon-align-h': { name: '가로 정렬', const: 'ALIGN_ICONS', sub: 'object-h', keys: ['left', 'center', 'right'] },
  'icon-align-v': { name: '세로 정렬', const: 'ALIGN_ICONS', sub: 'object-v', keys: ['top', 'middle', 'bottom'] },
  /* 변 = ctrl-edge(변 선택 8칸) 기준(현빈 261222) — 앱 edgeSelectHTML(_stroke-section.js) 이 그린 단추 svg 그대로 · 옛 원천 BORDER_ICONS(_helpers.js · 6개 · 14px · 다른 그림)는 앱 동기화 때 정리 */
  'icon-border': { name: '변 · 테두리', const: ['edgeSelectHTML'], keys: ['all', 'none', 'inner-h', 'inner-v', 'top', 'right', 'bottom', 'left'],
    src: 'edgeSelectHTML(_stroke-section.js · 변 선택 단추 = ctrl-edge 와 같은 원천) · 옛 BORDER_ICONS 6개 아님',
    pick: Object.fromEntries(['all', 'none', 'inner-h', 'inner-v', 'top', 'right', 'bottom', 'left'].map((k) => [k, (A) => edgeSvg(A, k)])) },
  'icon-stroke-cap': { name: '선 끝(Dash cap)', const: ['strokePopHTML'], keys: ['none', 'square', 'round'], src: 'strokePopHTML CAP_OPTS(_stroke-section.js:68 · export 0 → 출력에서)', pick: Object.fromEntries(['none', 'square', 'round'].map((k) => [k, (A) => popSvg(A, 'stroke-cap', k)])) },
  'icon-stroke-join': { name: '선 이음(Join)', const: ['strokePopHTML'], keys: ['miter', 'bevel', 'round'], src: 'strokePopHTML JOIN_OPTS(_stroke-section.js:69 · export 0 → 출력에서)', pick: Object.fromEntries(['miter', 'bevel', 'round'].map((k) => [k, (A) => popSvg(A, 'stroke-join', k)])) },
  'icon-eye': { name: '보임 · 숨김', const: 'EYE_ICONS', keys: ['shown', 'hidden'] },
  'icon-plus-minus': { name: '더하기 · 빼기', const: ['PLUS_ICON_SVG', 'MINUS_ICON_SVG'], keys: ['plus', 'minus'] },
  'icon-order': { name: '위로 · 아래로', const: ['TRI_UP_ICON_SVG', 'TRI_DOWN_ICON_SVG'], keys: ['up', 'down'] },
  /* 숫자 칸 앞 아이콘(현빈 261222 파일럿 → 본조사) — 앱 숫자 칸 앞 자리(prop-icon-input 첫 칸) svg 전수 · 앱 상수 대부분 export 없음 → 그 칸을 그리는 앱 함수 출력에서 칸 이름(data-field)으로 읽음(사본 0 · 앱 손 0)
   * 글자 앞머리(X · Y · W · H · 두께 · 위치 · Columns · Rows)는 svg 아님 → 이 세트 밖(칸 라벨 글) */
  'icon-num-prefix': { name: '숫자 칸 앞 아이콘', const: ['LAY_NUM_ICON', 'LAY_W_ICON', 'LAY_H_ICON', 'LAY_PX_ICON', 'LAY_PY_ICON', 'LAY_ALL_ICON', 'LAY_GAP_ICON', 'LAY_GAPY_ICON', '_ROT_ICON', 'APP_RADIUS_ICON', 'APP_CORNERS_ICON', 'APP_OP_ICON', 'W_ICON', 'EDGE_ICON', 'TYPO_LS_ICON'],
    keys: ['hash', 'w', 'h', 'pad-x', 'pad-y', 'pad-all', 'gap', 'gap-y', 'rot', 'radius', 'corners', 'radius-tl', 'radius-tr', 'radius-br', 'radius-bl', 'opacity', 'weight', 'side-top', 'side-right', 'side-bottom', 'side-left', 'ls', 'lh'],
    src: '_layout-section.js · _helpers.js · _appearance-section.js · _stroke-section.js · _typo-section.js — 칸마다 아래 표',
    srcs: { hash: 'layoutSlotNumberHTML · LAY_NUM_ICON(_layout-section.js)', w: 'layoutSizeRowHTML layout-w · LAY_W_ICON', h: 'layoutSizeRowHTML layout-h · LAY_H_ICON', 'pad-x': 'layoutPadSlotHTML layout-pad-x · LAY_PX_ICON', 'pad-y': 'layoutPadSlotHTML layout-pad-y · LAY_PY_ICON', 'pad-all': 'LAY_ALL_ICON(export · 네 면 한 값)',
      gap: 'layoutGapSlotHTML layout-gap · LAY_GAP_ICON', 'gap-y': 'layoutGapSlotHTML(vertical) · LAY_GAPY_ICON', rot: 'rotRowHTML · _ROT_ICON(_helpers.js)', radius: 'appearanceSlotNumberHTML · APP_RADIUS_ICON(_appearance-section.js)', corners: 'appearanceSectionHTML(모서리 따로 켬) appearance-radius · APP_CORNERS_ICON',
      'radius-tl': 'appearanceSectionHTML appearance-radius-tl · _APP_CORNER_ICON(0°)', 'radius-tr': '… -tr · 90°', 'radius-br': '… -br · 180°', 'radius-bl': '… -bl · 270°', opacity: 'appearanceSectionHTML appearance-opacity · APP_OP_ICON',
      weight: 'strokeSectionHTML · W_ICON(_stroke-section.js)', 'side-top': 'sidesSlotHTML stroke-width-top · EDGE_ICON.top', 'side-right': '… -right', 'side-bottom': '… -bottom', 'side-left': '… -left', lh: 'buildTypographySectionHtml 줄 간격 칸 svg(_typo-section.js:353)', ls: 'TYPO_LS_ICON(_typo-section.js · export)' },
    pick: {
      hash: (A) => grab(A.layoutSlotNumberHTML({ id: 'i', label: '', value: 0 }), 'prop-xy-label'),
      w: (A) => field(A.layoutSizeRowHTML({ prefix: 'i', w: { id: 'iw', value: 1 }, h: { id: 'ih', value: 1 } }), 'layout-w'),
      h: (A) => field(A.layoutSizeRowHTML({ prefix: 'i', w: { id: 'iw', value: 1 }, h: { id: 'ih', value: 1 } }), 'layout-h'),
      'pad-x': (A) => field(A.layoutPadSlotHTML({ xId: 'ix', yId: 'iy', x: 0, y: 0 }), 'layout-pad-x'),
      'pad-y': (A) => field(A.layoutPadSlotHTML({ xId: 'ix', yId: 'iy', x: 0, y: 0 }), 'layout-pad-y'),
      'pad-all': (A) => A.LAY_ALL_ICON,
      gap: (A) => field(A.layoutGapSlotHTML({ id: 'ig', value: 0 }), 'layout-gap'),
      'gap-y': (A) => field(A.layoutGapSlotHTML({ id: 'ig', value: 0, vertical: true }), 'layout-gap'),
      rot: (A) => grab(A.rotRowHTML({ p: 'i', numberId: 'i' }), 'prop-rot-scrub'),
      radius: (A) => grab(A.appearanceSlotNumberHTML({ id: 'i', label: 'Radius', value: 0 }), 'prop-xy-label'),
      corners: (A) => field(appC(A), 'appearance-radius'),
      'radius-tl': (A) => field(appC(A), 'appearance-radius-tl'), 'radius-tr': (A) => field(appC(A), 'appearance-radius-tr'), 'radius-br': (A) => field(appC(A), 'appearance-radius-br'), 'radius-bl': (A) => field(appC(A), 'appearance-radius-bl'),
      opacity: (A) => field(A.appearanceSectionHTML({ prefix: 'i', op: { id: 'io', value: 100 } }), 'appearance-opacity'),
      weight: (A) => grab(A.strokeSectionHTML({ prefix: 'i', color: '#000000', alpha: 100, width: 1 }), 'prop-xy-label'),
      'side-top': (A) => field(sides(A), 'stroke-width-top'), 'side-right': (A) => field(sides(A), 'stroke-width-right'), 'side-bottom': (A) => field(sides(A), 'stroke-width-bottom'), 'side-left': (A) => field(sides(A), 'stroke-width-left'),
      ls: (A) => A.TYPO_LS_ICON,
      lh: (A) => (String(A.buildTypographySectionHtml({ p: 'i', lh: 1.6, ls: 0 })).match(/(<svg(?:(?!<svg)[\s\S])*?<\/svg>)\s*<input[^>]*id="i-lh-number"/) || [])[1] || '' } },   /* 줄 간격 앞 아이콘 = 앱 Typography 출력에서(상수 export 0 · 261223) */
};
const popSvg = (A, f, k) => (String(A.strokePopHTML({ prefix: 'i', capAlways: true })).match(new RegExp(`data-field="${f}"[\\s\\S]*?data-value="${k}"[^>]*>(<svg[\\s\\S]*?</svg>)`)) || [])[1] || '';   /* Stroke 팝오버 Cap·Join 단추 svg(261223) */
const edgeSvg = (A, k) => { const h = A.edgeSelectHTML({ prefix: 'ie', label: '', edges: ['top', 'right', 'bottom', 'left', 'inner-h', 'inner-v'], on: [] }), attr = k === 'all' || k === 'none' ? 'data-edge-preset' : 'data-stroke-edge';
  return ((h.match(new RegExp(`<button[^>]*${attr}="${k}"[\\s\\S]*?</button>`)) || [''])[0].match(/<svg[\s\S]*?<\/svg>/) || [''])[0]; };   // 변 선택 단추 svg
const field = (html, f) => (String(html).match(new RegExp(`data-field="${f}"[^>]*>\\s*<span class="prop-xy-label[^"]*"[^>]*>\\s*(<svg[\\s\\S]*?</svg>)`)) || [])[1] || '';   // 칸 이름으로 앞 아이콘 svg
const appC = (A) => A.appearanceSectionHTML({ prefix: 'i', radius: { numberId: 'ir', corners: [0, 0, 0, 0] } });   // 모서리 따로 켠 꼴
const sides = (A) => A.sidesSlotHTML({ prefix: 'i', w: { top: 1, right: 1, bottom: 1, left: 1 }, std: 1, open: true });
const grab = (html, cls) => (String(html).match(new RegExp(`class="${cls}[^"]*"[^>]*>\\s*(<svg[\\s\\S]*?</svg>)`)) || [])[1] || '';   // 앱 함수 출력에서 첫 앞 아이콘 svg
/* 한 아이콘 SVG — 없으면 '' (부르는 쪽이 «앱에 없음» 표시) */
export function iconSvg(A, id, key) {
  const s = ICON_SETS[id]; if (!s) return '';
  if (s.pick) { try { return s.pick[key]?.(A) || ''; } catch { return ''; } }   // 함수 출력에서 읽는 세트
  if (Array.isArray(s.const)) return A[s.const[s.keys.indexOf(key)]] || '';
  const box = s.sub ? A[s.const]?.[s.sub] : A[s.const];
  return box?.[key] || '';
}
/* 앱 쪽 근거 글(코드 보기) */
export const iconSrcKey = (id, key) => ICON_SETS[id]?.srcs?.[key] || iconSrc(id);   // 아이콘 하나의 원천(없으면 세트 원천)
export const iconSrc = (id) => { const s = ICON_SETS[id]; if (s.src) return s.src; return Array.isArray(s.const) ? s.const.join(' · ') : s.sub ? `${s.const}['${s.sub}']` : s.const; };
