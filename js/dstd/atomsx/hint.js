/* tools/dstd-sync.sh 가 씀 · 손으로 고치지 마 */
/* atomsx/hint.js — 원자 ctrl-hint «안내 글»(atomsx/index.js 약속) · 앱 줄 안 span.prop-hint 마크업 그대로 */
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const atom = {
  id: 'ctrl-hint', key: 'hint', name: '안내 글', group: 'input', status: '됨',
  cls: 'prop-hint', src: '(마크업) effects-layer-blur.js:67~68 · prop-grid.js:1696 · prop-banner02.js:248',
  mark: '<span class="prop-hint" style="flex:1;min-width:0;">글</span>',
  vars: '글',
  note: '앱 우측 패널 줄(.prop-row) 안의 작은 회색 설명 글 — 마크업 그대로: effects-layer-blur.js:67(span.prop-hint flex:1;min-width:0 + 버튼 한 줄) · :68(줄에 글만) · prop-grid.js:1696(같은 span 꼴) · prop-banner02.js:248(span#bn2-hint).<br>앱 함수 hintHTML(_panel-frame.js:309)은 줄 통째 div.prop-hint(줄 대신 서는 꼴 · prop-simple-card.js:162)라 칸 원자로 안 씀.<br>css = editor-props.css:6 .prop-hint(10px · --ui-hint-color · 가운데 맞춤 · 위아래 덧대기 8/4) · 패널당 안내 ≤2(앱 게이트).',
  draw: (A, v) => `<span class="prop-hint" style="flex:1;min-width:0;">${esc(v || 'Hint text')}</span>`,
  states: [['기본', 'Hint text'], ['긴 글', '옛 가림 — 내보낼 때 원본 빠짐']],
};
