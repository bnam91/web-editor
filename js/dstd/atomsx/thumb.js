/* tools/dstd-sync.sh 가 씀 · 손으로 고치지 마 */
/* atomsx/thumb.js — 원자 ctrl-thumb «썸네일»(atomsx/index.js 약속) · 앱 줄 안 img.sld-thumb 마크업 그대로 */
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const GRAY = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="44" height="28"><rect width="44" height="28" fill="#9ca3af"/></svg>');
/* 외부 주소 0 — data:image 또는 카탈로그 안 상대 경로만 받음 */
const srcOf = (v) => (/^data:image\//.test(v || '') || /^[\w.-]+(\/[\w.-]+)*\.(png|jpe?g|webp|svg)$/.test(v || '') ? v : GRAY);
export const atom = {
  id: 'ctrl-thumb', key: 'thumb', name: '썸네일', group: 'picker', status: '됨',
  cls: 'sld-thumb', src: '(마크업) prop-slide.js:118',
  mark: '<img class="sld-thumb" src="…" alt="">',
  vars: '그림 주소(data:image 또는 카탈로그 안 상대 경로 · 없으면 회색 네모)',
  note: '앱 우측 패널 줄 안 작은 그림 미리보기 — 마크업 그대로: prop-slide.js:118(사진 줄 .sld-photo-row 안 img.sld-thumb · css editor-props.css:1470 = 44×28 · cover · 둥글기 3).<br>이미지 피커 ctrl-img-pick 과 다름: 피커 썸네일 = span.prop-color-swatch.ui-img-thumb 배경 그림(_img-pick.js:29 · 누르면 고르기) · 이건 진짜 &lt;img&gt;(누름 0).<br>앱 다른 &lt;img&gt; 미리보기 = prop-sticker.js:288 · prop-zoom.js:126(인라인 max 80×80 · 줄 밖 가운데) · prop-annotation.js:400(max-height 120) — 줄 칸에 안 들어가 원자 꼴로 안 씀.<br>높이 28px = 칸 기준 24px 넘음(앱 값 그대로 · 줄 높이가 늘어남).',
  draw: (A, v) => `<img class="sld-thumb" src="${esc(srcOf(v))}" alt="">`,
  states: [['기본(회색 네모)', ''], ['카탈로그 그림', 'shots/row-style-01-v1.png']],
};
