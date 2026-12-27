/* tools/dstd-sync.sh 가 씀 · 손으로 고치지 마 */
/* 줄 라벨 글(현빈 261222 «몸 안 라벨이 흰색 · 다른 라벨과 다름») — 앱 줄 라벨 span.prop-label(앱 315 곳) 그대로 + 카탈로그 라벨 꼴(labtxt)을 같이 붙여 옆 라벨과 같은 색 · 값 = 글(낱말 변수 @lbl-… 가능 · 없으면 Label) */
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const atom = { id: 'ctrl-row-label', key: 'rlabel', name: '줄 라벨 글', group: 'input', cls: 'prop-label', status: '됨',
  src: 'app/js/props/_layout-section.js:187 등 <span class="prop-label">', mark: '<span class="prop-label">글</span>', vars: '글',
  note: '앱 줄 라벨 글(span.prop-label · 앱 315 곳) — 몸 칸 안에 라벨을 둘 때(예: 시안 분자 mol-lab-num2 짧은 라벨 한 줄 [라벨|칸|라벨|칸]) · «이름 글»(ctrl-label-text · 효과 이름 · 흰 글)과 다름 · 색 = 카탈로그 라벨(labtxt)과 같게',
  draw: (A, v) => `<span class="prop-label labtxt">${esc(v || 'Label')}</span>`,
  states: [['기본', ''], ['글', 'Opacity']] };
