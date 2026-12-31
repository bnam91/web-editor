/* tools/dstd-sync.sh 가 씀 · 손으로 고치지 마 */
/* 글 정렬(현빈 261223 «Text alignment 는 별도 원자 · 앱에서 어떤 svg?») — 앱 Typography 글 정렬 줄 그대로: 가로 셋 = ALIGN_ICONS.text(줄 넷 모양 · _helpers.js:261 · prop-text-template.js:141~160) · 세로 셋 = typoVAlignOffHTML(prop-text-template.js:20 · 글 블럭은 세로 못 받음 → 흐림 + 까닭) · Layout 정렬(블럭 정렬) 원자와 다름 */
export const V = [['top', 'M2 2h8M6 10V4M4 6l2-2 2 2'], ['middle', 'M2 6h8M6 1v3M6 11V8M4.5 2.5 6 4l1.5-1.5M4.5 9.5 6 8l1.5 1.5'], ['bottom', 'M2 10h8M6 2v6M4 6l2 2 2-2']];
export const vIcon = (d) => `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`;
const WHY = '글 블럭 정렬은 가로만 — 세로 자리는 글 높이가 정해요';
export const atom = { id: 'ctrl-text-align', key: 'talign', name: 'Text alignment 버튼(가로 셋 · 세로 셋 흐림)', group: 'button', cls: 'prop-align-group', status: '됨',
  src: 'app/js/props/prop-text-template.js:138~162(가로) · :20 typoVAlignOffHTML(세로 흐림) · _helpers.js:261 ALIGN_ICONS.text', mark: '<div class="prop-align-group" aria-label="Text align">가로 3 · 세로 3</div>', vars: '값 h = 가로만 · v = 세로만 · 없음 = 둘 다 · «h:center»·«center» = 가운데 눌림',
  note: '앱 글 블럭 Typography «Text alignment» 줄 — 가로 = 글 정렬 아이콘(줄 넷) · 세로 = 흐린 단추 셋(글 블럭은 세로 못 받음 · 까닭 title) · Layout·Position 의 블럭 정렬(ctrl-layout-align · icon-align-h/v)과 다른 아이콘',
  draw: (A, v0) => { const on = /center|right/.exec(v0 || '')?.[0] || 'left', v = String(v0 || '').replace(/:?(center|right)$/, ''); const h = ['left', 'center', 'right'].map((k, i) => `<button type="button" class="prop-align-btn${k === on ? ' active' : ''}" data-align="${k}" aria-label="Align ${k}" style="min-width:0;flex:1 1 0">${A.ALIGN_ICONS.text[k]}</button>`).join(''),
    vv = V.map(([k, d]) => `<button type="button" class="prop-align-btn" disabled aria-disabled="true" aria-label="Align ${k}" title="${WHY}" style="min-width:0;flex:1 1 0">${vIcon(d)}</button>`).join('');
    return `<div class="prop-align-group" role="group" aria-label="Text align" style="flex-wrap:nowrap;width:100%">${v === 'v' ? '' : h}${v === 'h' ? '' : vv}</div>`; },
  states: [['기본(가로 셋 + 세로 셋 흐림)', ''], ['가로만', 'h'], ['세로만(흐림)', 'v']] };
