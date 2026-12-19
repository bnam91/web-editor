/* golden0915-pos-shape.dom.spec.js — 0.9.15 Component 목표 패널 정답지(pos · 지디 B 261212 · 탑 GO) · ★지금 앱엔 빨이 맞음(시험 먼저 · 앱 손 0 · 판 0)
 *   정본 = ~/Downloads/goditor-0915-comp/ctgt/22.tsv(c5054053) · 25.tsv(27199522) · 27.tsv(10ab9fb0 · v2.6 눈검사 줄 나눔) · PREBAKE 261212: 22 75dd71cb · 25 c0f4657f · title = ctgt 11 열 «title «옛» → «새»»(T13~T22) · Create shape = 절 머리 끝 슬롯(P2) Component 줄
 *   영어 라벨 = ctgt 11 열 «라벨 «…»»(LABEL-DISAMBIG-0915-EN §3 shape · E3 짐작 «Join» = 지디 확인 거리) · 절 = 6 열 · 줄 차례 = 8 열 · 흐림 = aria-disabled + 까닭
 *   공용 = _golden0915.js(f4 20b14e289 바이트 그대로 · 합칠 때 한 벌) — 도우미 새로 0 */
const { goldenBlock } = require('./_golden0915.js');
const OFFSET = { key: 'special', title: 'Offset Path' };
const SHAPE = { key: 'special', title: 'Shape' };

/* ctgt 22 shape-rectangle — Offset Path 셋(흐름 안 새 도형 = 만들기 막힘 + 까닭 · 사각 = 모서리 고르개 살아 있음) */
goldenBlock('shape-rectangle 22', { add: "addShapeBlock('rectangle')", cls: 'shape-block', blockTitle: 'Shape',
  rows: [
    { line: 23, f: 'shape-offset-d', sec: OFFSET, ord: 4, ids: ['shape-offset-d'], labels: ['Distance'], title: 'Distance (px · negative = inside)', endSlot: false, dim: false, parity: false },
    { line: 24, f: 'shape-offset-join', sec: OFFSET, ord: 2, ids: ['shape-offset-join'], labels: ['Join'], title: null, endSlot: false, dim: false, parity: false },   // #398 지디 — 옛 기대 title = Distance 글 복붙(데이터 탓) → 사각 Join = title 없음(앱 그대로)
    { line: 25, f: 'shape-offset-apply', sec: OFFSET, ord: 7, ids: ['shape-offset-apply'], labels: [], endSlot: true, title: 'Create shape', dim: false, parity: false },   // ★뜻 바뀜(#259 5b470d661 · 흐름 직속 도형도 새 도형 만들기 = 안 흐림 · 탑 261219 · f9 전수 가름) 옛 dim: true
  ] });

/* ctgt 25 shape-ellipse — Shape «Count» + Offset Path 셋(타원 = 모서리 고르개 막힘 + 까닭) */
goldenBlock('shape-ellipse 25', { add: "addShapeBlock('ellipse')", cls: 'shape-block', blockTitle: 'Shape',
  rows: [
    { line: 23, f: 'shape-ellipse-count-num', sec: SHAPE, ord: 1, ids: ['shape-ellipse-count-num'], labels: ['Count'], title: 'Count', endSlot: false, dim: false, parity: false },
    { line: 24, f: 'shape-offset-d', sec: OFFSET, ord: 4, ids: ['shape-offset-d'], labels: ['Distance'], title: 'Distance (px · negative = inside)', endSlot: false, dim: false, parity: false },
    { line: 25, f: 'shape-offset-join', sec: OFFSET, ord: 2, ids: ['shape-offset-join'], labels: ['Join'], title: 'Circles have no corners', endSlot: false, dim: true, parity: false },   // #398 지디 — 옛 기대 = Distance 글 복붙 → 원 Join = 흐림 까닭(golden0915-f4-shape-words W25c 와 같은 글)
    { line: 26, f: 'shape-offset-apply', sec: OFFSET, ord: 7, ids: ['shape-offset-apply'], labels: [], endSlot: true, title: 'Create shape', dim: false, parity: false },   // ★뜻 바뀜(#259 5b470d661 · 흐름 직속 도형도 새 도형 만들기 = 안 흐림 · 탑 261219 · f9 전수 가름) 옛 dim: true
  ] });

/* ctgt 27 shape-star — Shape 숫자 넷(Points · Star count · Ratio · Point radius) + content «Rating»(켬+아래 · 꺼짐 = 숫자 막힘 + 까닭 STAR_OFF_WHY) */
goldenBlock('shape-star 27', { add: "addShapeBlock('star')", cls: 'shape-block', blockTitle: 'Shape',
  rows: [
    /* v2.6 눈검사(261212 · 탑): 한 라벨에 칸 둘 → ctgt 27 줄 나눔(4e1f4a0c) = 줄마다 라벨 하나 */
    { line: 22, f: 'shape-star-num', sec: SHAPE, ord: 1, ids: ['shape-star-num'], labels: ['Points'], title: 'Points', endSlot: false, dim: false, parity: false },
    { line: 23, f: 'shape-star-count-num', sec: SHAPE, ord: 1, ids: ['shape-star-count-num'], labels: ['Star count'], title: 'Count', endSlot: false, dim: false, parity: false },
    { line: 24, f: 'shape-star-inner-num', sec: SHAPE, ord: 2, ids: ['shape-star-inner-num'], labels: ['Ratio'], title: 'Ratio', endSlot: false, dim: false, parity: false },
    { line: 25, f: 'shape-star-round-num', sec: SHAPE, ord: 2, ids: ['shape-star-round-num'], labels: ['Radius'],   /* 눈 굽기 전 21a9ccd13: «Point radi…» 잘림 → ctgt 27 feeba3d6 */
      title: 'Point radius (%)', endSlot: false, dim: false, parity: false },
    { line: 26, f: 'shape-star-rating-toggle · shape-star-rating-num', sec: { key: 'content' }, ord: 2, ids: ['shape-star-rating-toggle', 'shape-star-rating-num'], labels: ['Rating'], title: 'Rating', endSlot: false, dim: true, parity: false },
  ] });
