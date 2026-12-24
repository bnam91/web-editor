/* tools/dstd-sync.sh 가 씀 · 손으로 고치지 마 */
/* atomsx/angle-dial.js — 원자 ctrl-angle-dial «각도 다이얼»(현빈 261223 그라데이션 패널 차례) · 앱 color-picker.js:222~224 마크업 그대로(_ensurePopover 안 · export 0) · css = app/css/color-picker.css:397~415 */
export const atom = {
  id: 'ctrl-angle-dial', key: 'angledial', name: '각도 다이얼', group: 'picker', status: '됨',
  cls: 'goya-cp-angle-dial · goya-cp-angle-needle', src: 'app/js/props/color-picker.js:222~224(그라데이션 판) · css color-picker.css:397~415',
  mark: '<div class="goya-cp-angle-dial"><div class="goya-cp-angle-needle"></div></div>',
  vars: '각도(°) — 바늘 돌림 · 기본 90',
  note: '색 고르개 그라데이션 판 «각도 다이얼» — 둥근 26px 판 + 파란 바늘(끌면 각도) · 옆 각도 숫자 칸·종류 고르기와 한 줄 · 앱 마크업 그대로(바늘 돌림 = 앱 css 기본 rotate(90deg) 꼴에 값만)',
  draw: (A, v) => { const d = Number.isFinite(+v) && v !== '' ? +v : 90; return `<div class="goya-cp-angle-dial" title="Drag to adjust angle" style="margin:auto"><div class="goya-cp-angle-needle" style="transform:translateX(-50%) rotate(${d}deg)"></div></div>`; },
  states: [['기본(90°)', '90'], ['45°', '45'], ['180°', '180']] };
