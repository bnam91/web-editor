/* golden0915-pos-annotation.dom.spec.js — 0.9.15 Component 목표 패널 정답지(pos · 지디 B 261212 · 탑 GO) · ★지금 앱엔 빨이 맞음(시험 먼저 · 앱 손 0 · 판 0)
 *   정본 = ~/Downloads/goditor-0915-comp/ctgt/annotation.tsv Component 줄 9(md5 fcf60476)
 *   라벨 = ctgt 11 열(Preset Z18 · Image · End size L38 · End rotation L39 · Label X·Label Y L37) · 되돌리기 둘 = 숫자 슬롯 끝 슬롯 ↺ title «Reset to auto»(NEW-ICON reset · 지디 OK 261212)
 *   annotation = 로스터 밖 블럭(SECTION_BLOCK_TYPE_SEL 밖) → panel-section-gate MANUAL 과 같은 공용 생성기(makeAnnotationBlock) + showAnnotationProperties 로 패널 엶
 *   공용 = _golden0915-f4.js(f4 20b14e289 바이트 그대로) — 도우미 새로 0 */
const { goldenBlock } = require('./_golden0915-f4.js');
const { rpTab } = require('./_comp-tab.js');
const ADD = "(() => { const a = window.makeAnnotationBlock({ points: [[20, 20], [160, 90]], text: 'GATE' }); [...document.querySelectorAll('#canvas .section-block')].pop().appendChild(a); })()";
const open = (mode) => async (page) => {
  await page.evaluate(() => { window.deselectAll?.(); window.showAnnotationProperties(window.__ccT); });
  /* ★마른 판(B 06:44) [전제] 빨 3 고침: goldenBlock 은 pre 뒤에 Component 탭으로 감 → 글/그림 세그(content = Component 탭)를 누르기 전 그 탭으로 */
  if (mode) { await rpTab(page, 'component'); await page.locator(`#annot-label-mode-group [data-mode="${mode}"]`).click(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); }
};
const BORDER = { key: 'special', title: 'Label Border' }, ENDS = { key: 'special', title: 'Endpoints' }, OFFS = { key: 'special', title: 'Label Offset' };

/* 글 라벨(기본 꼴) — ctgt 2·3·5~10 */
goldenBlock('annotation', { add: ADD, cls: 'annotation-block', blockTitle: 'Annotation', pre: open(null),
  rows: [
    { line: 2, f: 'annot-preset-select', sec: { key: 'kind' }, ord: 1, ids: ['annot-preset-select'], labels: ['Preset'], endSlot: false, dim: false, parity: false },
    { line: 3, f: 'annot-label-mode-group(Text · Image)', sec: { key: 'content' }, ord: 1, ids: ['annot-label-mode-group'], labels: [], endSlot: false, dim: false, parity: false,
      vis: [{ sel: '#annot-label-mode-group [data-mode]', min: 2 }] },
    /* 5 = 표준 Stroke 조각 — 줄 라벨 = Design Stroke 부품 낱말 그대로 따라감(LABEL-DISAMBIG-0915-EN §2 :89 · 부품 손 0) → 라벨 단언 0 · 칸·절만 */
    { line: 5, f: 'annot-lb-on · annot-label-border-{color,hex,alpha} · annot-border-w-num · annot-lb-more', sec: BORDER, ord: 2, ids: ['annot-lb-on', 'annot-border-w-num'], labels: [], endSlot: false, dim: false, parity: false },
    /* 6 = 선 꼴 팝오버(열어야 보임 · id 없는 칸) — 목표 꼴 «막힘 = aria-disabled + 까닭만» = 팝오버 여는 손 정해지면 켬 */
    { line: 6, f: '선 꼴 팝오버(점선 길이·간격·Miter 각도 · 꼭짓점 단추)', sec: BORDER, ord: 2, ids: [], labels: [], endSlot: false, dim: true, parity: true },
    /* 7 = 끝 모양 격자 8(그림 지킴) · P14 id 채움 annot-shape-<key> · pipe·slash title «Bar»·«Slash»(지디 OK) */
    { line: 7, f: '#annot-shape-group 단추 8(circle·glow·square·triangle·arrowhead·pipe·slash·none)', sec: ENDS, ord: 2,
      ids: ['annot-shape-circle', 'annot-shape-glow', 'annot-shape-square', 'annot-shape-triangle', 'annot-shape-arrowhead', 'annot-shape-pipe', 'annot-shape-slash', 'annot-shape-none'],
      labels: [], title: 'Bar', endSlot: false, dim: false, parity: false, vis: [{ sel: '#annot-shape-group .prop-align-btn', min: 8 }] },
    { line: 8, f: 'annot-anchor-size-num', sec: ENDS, ord: 4, ids: ['annot-anchor-size-num'], labels: ['End size'], endSlot: false, dim: false, parity: false },
    { line: 9, f: 'annot-anchor-rot-num · annot-anchor-rot-reset(끝 슬롯 ↺)', sec: ENDS, ord: 4, ids: ['annot-anchor-rot-num', 'annot-anchor-rot-reset'], labels: ['End rotation'], title: 'Reset to auto', endSlot: true, dim: false, parity: false },
    { line: 10, f: 'annot-label-dx · annot-label-dy · annot-label-reset(끝 슬롯 ↺)', sec: OFFS, ord: 6, ids: ['annot-label-dx', 'annot-label-dy', 'annot-label-reset'], labels: ['Label X', 'Label Y'], title: 'Reset to auto', endSlot: true, dim: false, parity: false },
  ] });

/* 그림 라벨 꼴(Image 고름 뒤에만 보이는 줄) — ctgt 4 */
goldenBlock('annotation(image)', { add: ADD, cls: 'annotation-block', blockTitle: 'Annotation', pre: open('image'),
  rows: [
    { line: 4, f: 'annot-label-img-upload · annot-label-img-remove(imgPick · 끝 슬롯 고르기 · −)', sec: { key: 'content' }, ord: 1, ids: ['annot-label-img-upload', 'annot-label-img-remove'], labels: ['Image'], endSlot: true, dim: false, parity: false },
  ] });
