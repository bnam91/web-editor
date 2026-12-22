/* tools/dstd-sync.sh 가 씀 · 손으로 고치지 마 */
/* atomsx/cp-eyedropper.js — 스포이드 단추 · 앱 color-picker.js _ensurePopover() 단색 판 컨트롤 줄 첫 단추 마크업 그대로 */
const DROPPER_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M15.16 5.658a2.25 2.25 0 0 1 3.18.001l.155.17a2.25 2.25 0 0 1 0 2.84l-.154.172-1.696 1.692a1.5 1.5 0 0 1 .02 1.913l-.104.114a1.5 1.5 0 0 1-2.007.103l-.02-.018-4.443 4.447a2.24 2.24 0 0 1-1.716.65l-.814.815a1.5 1.5 0 0 1-2.121-2.121l.816-.818a2.25 2.25 0 0 1 .653-1.708l4.443-4.446a1.5 1.5 0 0 1 .088-2.025l.114-.103a1.5 1.5 0 0 1 1.91.015zm-7.544 8.959a1.25 1.25 0 0 0-.358 1.021c.021.197-.014.406-.154.546l-.958.96a.5.5 0 0 0 .708.706l.955-.956c.14-.14.352-.176.55-.153.364.042.745-.077 1.025-.356l4.438-4.442-1.767-1.767zm10.018-8.251a1.25 1.25 0 0 0-1.768 0l-1.782 1.78-.065.06a.87.87 0 0 1-1.165-.06.5.5 0 0 0-.707.707l3 3a.5.5 0 0 0 .628.064l.079-.064a.5.5 0 0 0 0-.707l-.004-.004a.873.873 0 0 1 .004-1.23l1.78-1.778a1.25 1.25 0 0 0 0-1.768" clip-rule="evenodd"/></svg>';

export const atom = {
  id: 'ctrl-cp-eyedropper', key: 'cpeye', name: '스포이드 단추', group: 'button',
  cls: 'goya-cp-dropper', src: 'color-picker.js:171 _ensurePopover() (못 씀 꼴 = :546)',
  mark: '<button class="goya-cp-dropper" data-el="dropper" aria-label="Sample color">svg 16</button>',
  vars: "값 'off' = 못 씀 꼴(disabled · EyeDropper 없는 브라우저)",
  status: '됨',
  note: '앱 함수 없음 — color-picker.js _ensurePopover() 단색 판 컨트롤 줄(goya-cp-controls) 첫 단추 마크업 그대로(171~175줄) · 24×24(color-picker.css .goya-cp-dropper) → 칸 높이 24px 안.<br>못 씀 꼴 = 앱 546줄(window.EyeDropper 없으면 disabled + title «이 브라우저는 EyeDropper 미지원»).<br>그림만 — EyeDropper API 배선 안 부름 · 누름이 진짜 팝오버를 안 엶(앱 견본 class 안 씀).',
  draw(A, v) {
    const off = v === 'off';
    return `<button class="goya-cp-dropper" data-el="dropper" type="button" aria-label="Sample color" title="${off ? '이 브라우저는 EyeDropper 미지원' : 'Sample color'}"${off ? ' disabled' : ''}>${DROPPER_SVG}</button>`;
  },
  states: [['기본', ''], ['못 씀(EyeDropper 없음)', 'off']],
};
