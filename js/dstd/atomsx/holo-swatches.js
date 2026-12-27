/* tools/dstd-sync.sh 가 씀 · 손으로 고치지 마 */
/* atomsx/holo-swatches.js — ★시안 · 홀로그램 견본 줄(현빈 261223 «앱 기반으로 스켈레톤 원자 만들어 시안 먼저») · 앱 effects-holo.js:100 .fx-holo-swatches 마크업 그대로 · 견본 = 앱 fx/holo-palette.js GAZE_PRESETS 16 · gazeSwatchCss(불러 씀 · 베낌 0) · css = 앱 editor-props.css:1473~1475 */
import { GAZE_PRESETS, gazeSwatchCss } from '../../fx/holo-palette.js';
export const atom = {
  id: 'ctrl-holo-swatches', key: 'holosw', name: '홀로그램 견본 줄(★시안)', group: 'picker', cls: 'fx-holo-swatches · fx-holo-sw', status: '시안',
  src: 'app/js/effects-holo.js:100 · app/js/fx/holo-palette.js:38 GAZE_PRESETS · :57 gazeSwatchCss · css app/css/editor-props.css:1473~1475',
  mark: '<div class="fx-holo-swatches"><button class="fx-holo-sw" data-holo aria-pressed style="background:…"></button>…</div>',
  vars: '고른 견본 키(silver · gold · rose …) · 없으면 첫 견본',
  note: '이펙트 Hologram 카드 맨 위 줄 — 둥근 견본 16(선형·원뿔형) 중 하나 고름 · 고른 견본 = 파란 테 · 앱 마크업·견본 함수 그대로(카탈로그 손 0) · ★시안 = 현빈 확인 전',
  draw: (A, v) => { const k = v || GAZE_PRESETS[0].key; return `<div class="fx-holo-swatches" style="width:100%">${GAZE_PRESETS.map((p) => `<button type="button" class="fx-holo-sw" data-holo="${p.key}" aria-pressed="${p.key === k}" title="${p.name || p.key}${p.type === 'conic' ? ' · 원뿔형' : ''}" aria-label="${p.name || p.key}" style="background:${gazeSwatchCss(p)}"></button>`).join('')}</div>`; },
  states: [['기본(첫 견본 고름)', ''], ['Holo 03 고름', 'rose']] };
