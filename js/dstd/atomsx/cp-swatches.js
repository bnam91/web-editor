/* tools/dstd-sync.sh 가 씀 · 손으로 고치지 마 */
/* atomsx/cp-swatches.js — 색 견본 줄(색 고르개 맨 아래 «On this page / Recent colors» 견본 한 줄) · 앱 _renderSwatches 가 채우는 마크업 그대로 */
const GRAY5 = '9CA3AF 6B7280 4B5563 374151 1F2937';
const hexes = (v) => String(v || GRAY5).split(/[\s,]+/).map((s) => s.replace(/^#/, '')).filter((s) => /^[0-9a-f]{3,8}$/i.test(s)).map((s) => '#' + s.toLowerCase());

export const atom = {
  id: 'ctrl-cp-swatches', key: 'cpsw', name: '색 견본 줄', group: 'picker',
  cls: 'goya-cp-swatch-row · goya-cp-swatch',
  src: 'app/js/props/color-picker.js:97(_renderSwatches) · 줄 자리 210(_ensurePopover) · css app/css/color-picker.css:551~553',
  mark: '<div class="goya-cp-swatch-row"><button class="goya-cp-swatch" data-hex style="background:#…"></button>…</div>',
  vars: '색 목록(빈칸으로 가름 · 예 «3B82F6 EF4444 10B981» · 없으면 회색 다섯)',
  note: '색 고르개(팝오버) 맨 아래 견본 한 줄 — 앱 _renderSwatches(color-picker.js:92~98)가 [출처 ▾](On this page = 캔버스 인라인 색 많이 쓴 순 최대 8 · Recent colors = 컬러 히스토리 최대 6) 따라 채움 · 앱 기본 견본 없음(쓴 색 없으면 빈 줄) → 카탈로그 기본 = 회색 다섯.<br>' +
    '앱 함수는 모듈 안(export 아님 · _els 필요) → 출력 마크업(97줄)을 그대로 씀 · 출처 고르개(select.goya-cp-swatch-src)는 이 원자에 안 넣음(선택 원자 몫).<br>' +
    '높이 = 견본 16px(--ui-icon-md) · 칸 24px 안 · 8개 = 184px(16×8 + 사이 8×7) · 앱도 고르개 폭 한 줄 통째 → 1칸 전용(2칸↑ = 좁음 ✕).<br>' +
    '누름 = 앱은 팝오버 안 swRow 에만 click 배선(color-picker.js:482) · 페이지 전체 가로채기는 .prop-color-swatch 만(1134) → 카탈로그에서 이 견본 눌러도 진짜 팝오버 안 열림.',
  status: '됨',
  draw: (A, v) => `<div class="goya-cp-swatch-row">${hexes(v).map((h) => `<button type="button" class="goya-cp-swatch" data-hex="${h}" title="${h}" aria-label="${h}" style="background:${h}"></button>`).join('')}</div>`,
  states: [['기본(회색 다섯)', ''], ['On this page 8', '3B82F6 EF4444 10B981 F59E0B 8B5CF6 EC4899 111827 FFFFFF'], ['Recent colors 6', '3B82F6 EF4444 10B981 F59E0B 8B5CF6 EC4899'], ['하나', 'EF4444']],
};
