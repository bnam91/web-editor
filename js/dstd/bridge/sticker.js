/* 묶음 sticker 다리(계약 v2 · 손으로 지음 261223 · 근거 = 조사 g1~g7.json 판정 a 칸 + js/props/prop-sticker*.js · prop-annotation.js id)
 * 묶음 공통 sec = 비움(template·export 절 = 계약 v2.1 첫 판 옛 몸 · 다리 안 걸림) · Selection 색 = 판정 ① 대기(이 묶음 패널엔 그 칸 없음 · 다리·시험 0) · 블럭마다 다른 것 = byBlock(좁은 선택자 먼저 · 기본 모양 = 맨 끝)
 * 판정 ③ (가) 반영 중 · 시험 전 — 스티커·주석은 자식 없음 → layout.dim gap:0-0·0-1(판정 ⑤ (가) 반영 중 · 시험 전 · gap 줄 = 두 칸 · 둘 다 흐림 · 앱이 Layout 절을 안 그리면 흐림도 안 뜸) · 판정 ⑤ (가) 반영 중 · 시험 전 — template 다리 표 = exceptions/sticker.js template.notes(바탕 필요) · 판정 ⑥ = 이 묶음 패널엔 면별 굵기 덩이({p}-sides) 없음 → 걷을 것 0(stroke-sides 줄 = 굵기 통째 다리라 skip 금지)
 * 줄 통째 '<rid>' = 그 줄 기능을 담은 앱 바깥 노드 하나(id 는 패널 파일에 «id 하나 달기»로 붙임: *-fill-box · stk-app · stk-t-app · *-stroke) */
const POS_XY = { 'position:0-0': 'stk-xy-x', 'position:0-1': 'stk-xy-y' };
const ROT = { 'rotation:0-0': '{p}-rot-num', 'rotation:0-1': '{p}-rot-90', 'rotation:0-2': '{p}-flip-h', 'rotation:0-3': '{p}-flip-v' };
const BASIC_TYPO = { 'weight-size:0-0': 'stk-typo-font-weight', 'weight-size:0-1': 'stk-typo-size-number', 'text-style': 'stk-typo-style-group' };
const APP = { corners: 'stk-app' };
/* U403 A5 · 지디 판(흐린 칸 = 꺼진 단추 → 0) — Fill color-text·color-bg·cvar 줄: 그 색이 이 블럭에서 하는 일 없음 = 줄 걷음(skip · 까닭 = exceptions/sticker.js fill.notes) · 하는 일 있음 = 산 칸 다리(흐림 0)
 * 글자색 산 칸 = 앱 Text color 칸(Typography 덩이에 있던 것) → color-text:0-0 · 그 줄 남은 이름표 = drop · 글자색 눈 없음 = color-text:end 걷음 */
const NO_TB = ['color-text', 'color-bg', 'cvar'];
/* 지디 Q7 — 63·64·65 Position(앱 design/position · 문서 짝 없음): 앱 칸 = std 덧 X/Y(stk-xy-x/y) 둘 다 disabled(쓰기 길 0 · prop-sticker.js «std» 덧) · 회전·정렬 칸 0 → 산 칸 0 = 다리 0
 * 줄 셋 걷음 + 절째 숨은 보관함(drop · 노드·배선 남김) · 안 함 = alignment(정렬 칸 없음) · position(X/Y = 선 스티커는 두 끝점 / 형광펜은 캔버스 끌기만 · 패널 쓰기 길 0) · rotation(회전·뒤집기 칸 없음) · 대성: 문서에서 이 블럭 Position 지움 */
const POS_NONE = { skip: ['alignment', 'position', 'rotation'], drop: ['.prop-section[data-sec="position"]'] };
const TXT_FILL_SKIP = ['color-text:end', 'color-bg', 'cvar'];
const STK_FILL = { 'color:0-0': '[id="stk-colors-section"] > .ui-fill', 'color-text:0-0': 'stk-txt-hex' };
const STK_FILL_X = { skip: TXT_FILL_SKIP, drop: ['stk-colors-section', 'stk-txt-row'] };
/* 73 마킹 — 한 몸(셋째 자리 fill·exc.fill 만 다름) · 카운트 «없음»(countShape none) = 숫자색이 곧 bgColor(sticker-block.js:508) → 글자색 칸 하는 일 0 · 이름표 «Number color» 보임(지디 판 ② · labels.json 키 없음 → 앱 이름표째 줄 통째) */
const C73 = (sel, fill, fillX) => ({ sel, block: '73', p: 'stk',
    sec: { position: { ...POS_XY, ...ROT }, typography: BASIC_TYPO, fill, appearance: APP },
    exc: {
     layout: { dim: { 'gap:0-0': '이 블럭은 안에 든 것이 없어 간격이 없어요', 'gap:0-1': '이 블럭은 안에 든 것이 없어 간격이 없어요' } },
     stroke: { skip: ['*'] }, effects: { skip: ['*'] },
     position: { dim: { 'alignment:0-0': '이 블럭은 이 칸을 받지 않아요', 'alignment:end': '이 블럭은 이 칸을 받지 않아요', 'position:0-0': '스티커 자리는 캔버스에서 끌어 옮겨요 — X/Y 칸은 곧 지원', 'position:0-1': '스티커 자리는 캔버스에서 끌어 옮겨요 — X/Y 칸은 곧 지원' } },
     typography: { dim: { 'font:0-0': '이 블럭은 폰트를 받지 않아요', 'line-height:0-0': '이 블럭은 줄간격을 받지 않아요', 'line-height:0-1': '이 블럭은 자간을 받지 않아요', 'text-alignment:0-0': '이 블럭은 글 정렬을 받지 않아요' } },
     fill: fillX,
    } });

export default {
 p: 'stk',
 sec: {},
 byBlock: [
  { sel: '.sticker-block[data-shape="highlightB"]', block: '63', p: 'stk',
    sec: { fill: { color: 'stk-hlb-fill-box' }, appearance: APP },
    exc: {
     layout: { dim: { 'gap:0-0': '이 블럭은 안에 든 것이 없어 간격이 없어요', 'gap:0-1': '이 블럭은 안에 든 것이 없어 간격이 없어요' } },
     position: POS_NONE, typography: { skip: ['*'] }, stroke: { skip: ['*'] }, effects: { skip: ['*'] },
     fill: { skip: NO_TB },
    } },
  { sel: '.sticker-block[data-shape="highlight"]', block: '64', p: 'stk',
    sec: { fill: { color: 'stk-hl-fill-box' }, appearance: APP },
    exc: {
     layout: { dim: { 'gap:0-0': '이 블럭은 안에 든 것이 없어 간격이 없어요', 'gap:0-1': '이 블럭은 안에 든 것이 없어 간격이 없어요' } },
     position: POS_NONE, typography: { skip: ['*'] }, stroke: { skip: ['*'] }, effects: { skip: ['*'] },
     fill: { skip: NO_TB },
    } },
  { sel: '.sticker-block[data-shape="arrow"]', block: '65', p: 'stk',
    sec: { fill: { color: 'stk-arrow-fill-box' }, stroke: { 'stroke-sides': 'stk-arrow-stroke-box' }, appearance: APP },
    exc: {
     layout: { dim: { 'gap:0-0': '이 블럭은 안에 든 것이 없어 간격이 없어요', 'gap:0-1': '이 블럭은 안에 든 것이 없어 간격이 없어요' } },
     position: POS_NONE, typography: { skip: ['*'] }, effects: { skip: ['*'] },
     fill: { skip: NO_TB },
    } },
  { sel: '.sticker-block[data-shape="text"]', block: '60', p: 'stk-t',
    sec: {
     position: { ...POS_XY, rotation: 'stk-text-rot-section' },
     typography: { 'font:0-0': 'stk-typo-font-picker', 'weight-size:0-0': 'stk-typo-font-weight', 'weight-size:0-1': 'stk-typo-size-number', 'text-style': 'stk-typo-style-group', 'line-height:0-1': 'stk-typo-ls-col', 'text-alignment:0-0': 'stk-t-align-group' },
     fill: { color: 'stk-text-colors-section', 'color-text:0-0': 'stk-t-color-hex' },
     stroke: { 'stroke-sides': 'stk-text-stroke-section' },
     appearance: { corners: 'stk-t-app' },
     effects: { effects: 'stk-t-fx-shadow' },
    },
    exc: {
     layout: { dim: { 'gap:0-0': '이 블럭은 안에 든 것이 없어 간격이 없어요', 'gap:0-1': '이 블럭은 안에 든 것이 없어 간격이 없어요' } },
     position: { dim: { 'alignment:0-0': '이 블럭은 이 칸을 받지 않아요', 'alignment:end': '이 블럭은 이 칸을 받지 않아요', 'position:0-0': '스티커 자리는 캔버스에서 끌어 옮겨요 — X/Y 칸은 곧 지원', 'position:0-1': '스티커 자리는 캔버스에서 끌어 옮겨요 — X/Y 칸은 곧 지원' } },
     typography: { dim: { 'line-height:0-0': '이 블럭은 줄간격을 받지 않아요' } },
     fill: { skip: TXT_FILL_SKIP, drop: ['[id="stk-text-sticker-section"] > .prop-color-row[data-own="typography"]'] },
    } },
  { sel: '.sticker-block[data-shape="icon"]', block: '61', p: 'stk-icon',
    sec: { position: ROT, fill: { color: 'stk-icon-fill-box' }, appearance: APP },
    exc: {
     layout: { dim: { 'gap:0-0': '이 블럭은 안에 든 것이 없어 간격이 없어요', 'gap:0-1': '이 블럭은 안에 든 것이 없어 간격이 없어요' } },
     typography: { skip: ['*'] }, stroke: { skip: ['*'] }, effects: { skip: ['*'] },
     position: { dim: { 'alignment:0-0': '이 블럭은 이 칸을 받지 않아요', 'alignment:end': '이 블럭은 이 칸을 받지 않아요', 'position:0-0': '이 블럭은 이 칸을 받지 않아요', 'position:0-1': '이 블럭은 이 칸을 받지 않아요' } },
     fill: { skip: NO_TB },
    } },
  { sel: '.sticker-block[data-shape="coin"]', block: '62', p: 'stk',
    sec: { position: { position: 'stk-coin-pos-section', ...ROT }, appearance: APP },
    exc: {
     layout: { dim: { 'gap:0-0': '이 블럭은 안에 든 것이 없어 간격이 없어요', 'gap:0-1': '이 블럭은 안에 든 것이 없어 간격이 없어요' } },
     typography: { skip: ['*'] }, fill: { skip: ['*'] }, stroke: { skip: ['*'] }, effects: { skip: ['*'] },
     position: { dim: { 'alignment:0-0': '이 블럭은 이 칸을 받지 않아요' } },
    } },
  { sel: '.sticker-block[data-shape="glow"]', block: '66', p: 'stk',
    sec: { position: { ...POS_XY, ...ROT }, appearance: APP, effects: { effects: 'stk-fx-glow' } },
    exc: {
     layout: { dim: { 'gap:0-0': '이 블럭은 안에 든 것이 없어 간격이 없어요', 'gap:0-1': '이 블럭은 안에 든 것이 없어 간격이 없어요' } },
     typography: { skip: ['*'] }, fill: { skip: ['*'] }, stroke: { skip: ['*'] },
     position: { dim: { 'alignment:0-0': '이 블럭은 이 칸을 받지 않아요', 'alignment:end': '이 블럭은 이 칸을 받지 않아요', 'position:0-0': '스티커 자리는 캔버스에서 끌어 옮겨요 — X/Y 칸은 곧 지원', 'position:0-1': '스티커 자리는 캔버스에서 끌어 옮겨요 — X/Y 칸은 곧 지원' } },
    } },
  C73('.sticker-block[data-count]:not([data-count=""])[data-count-shape="none"]', { color: 'stk-colors-section' }, { skip: NO_TB }),
  C73('.sticker-block[data-count]:not([data-count=""])', STK_FILL, STK_FILL_X),
  { sel: '.annotation-block', block: 'x:showAnnotationProperties', p: 'annot', compDoc: 'section-component-annotation@main',
    sec: {
     /* Component 절 = 카탈로그 문서 줄(노드째) · 패널 표식 span[data-prop-panel](hideAnnotationProperties 가 찾음 · 칸 0 이라 rest 에서 버려짐) = 프리셋 칸과 같이 */
     kind: { 'annot-preset-select:0-0': ['annot-preset-select', '[data-prop-panel="annotation"]'] },
     content: { 'annot-label-mode-group:0-0': 'annot-label-mode-group', 'annot-label-img-upload:0-0': ['annot-label-img-upload', '[data-sec-state="content"] .prop-row:has(> img)'], 'annot-label-img-upload:end': 'annot-label-img-remove' },
     'special:Label Border': { 'annot-lb-on': '[data-own="special:Label Border"]', 'row-4': [] },   /* row-4 = 8910 stdStroke 둘째 줄(id 없음) · 칸은 첫 줄 덩이째 → 줄만 남겨 흐림 */
     'special:Endpoints': { 'annot-shape-group:0-0': 'annot-shape-group', 'annot-anchor-size-num:0-0': 'annot-anchor-size-num', 'annot-anchor-rot-num:0-0': ['annot-anchor-rot-num', 'annot-anchor-rot-reset'] },
     'special:Label Offset': { 'annot-label-dx:0-0': 'annot-label-dx', 'annot-label-dy:0-0': 'annot-label-dy', 'annot-label-reset:0-0': 'annot-label-reset' },
     position: { 'position:0-0': 'annot-x-number', 'position:0-1': 'annot-y-number' },
     typography: { 'weight-size:0-1': 'annot-typo-size-number' },
     fill: { color: 'annot-fill-box' },
     stroke: { 'stroke-sides': 'annot-line-stroke' },
     appearance: { corners: 'annot-label-app' },
    },
    exc: {
     layout: { dim: { 'gap:0-0': '이 블럭은 안에 든 것이 없어 간격이 없어요', 'gap:0-1': '이 블럭은 안에 든 것이 없어 간격이 없어요' } },
     effects: { skip: ['*'] },
     content: { dimIfMissing: { 'annot-label-img-upload:0-0': '글 라벨이에요 — 그림 꼴을 고르면 그림을 올릴 수 있어요' } },
     'special:Label Border': { dim: { 'row-4': '테두리 칸은 위 줄 한 몸(색·굵기)이에요' } },
     'special:Endpoints': { dimIfMissing: { 'annot-anchor-rot-num:0-0': '이 끝 모양은 회전이 없어요' } },
     position: { dim: { 'alignment:end': '이 블럭은 이 칸을 받지 않아요', 'rotation:0-0': '주석은 회전이 없어요 — 끝 방향은 두 끝점이 정해요', 'rotation:0-1': '주석은 회전이 없어요 — 끝 방향은 두 끝점이 정해요', 'rotation:0-2': '주석은 회전이 없어요 — 끝 방향은 두 끝점이 정해요', 'rotation:0-3': '주석은 회전이 없어요 — 끝 방향은 두 끝점이 정해요' } },
     typography: { dim: { 'font:0-0': '이 블럭은 폰트를 받지 않아요', 'weight-size:0-0': '이 블럭은 굵기를 받지 않아요', 'text-style:0-0': '이 블럭은 글 꾸밈을 받지 않아요', 'line-height:0-0': '이 블럭은 줄간격을 받지 않아요', 'line-height:0-1': '이 블럭은 자간을 받지 않아요', 'text-alignment:0-0': '이 블럭은 글 정렬을 받지 않아요' } },
     fill: { skip: NO_TB },   /* 현빈 261223 ② — 글자색·바탕색 = Color 줄 통째(annot-fill-box) 안 → 따로 줄 0 */
    } },
  { sel: '.sticker-block', block: '59', p: 'stk',
    sec: { position: { ...POS_XY, ...ROT }, typography: BASIC_TYPO, fill: STK_FILL, stroke: { 'stroke-sides': 'stk-ring-stroke' }, appearance: APP },
    exc: {
     layout: { dim: { 'gap:0-0': '이 블럭은 안에 든 것이 없어 간격이 없어요', 'gap:0-1': '이 블럭은 안에 든 것이 없어 간격이 없어요' } },
     effects: { skip: ['*'] },
     position: { dim: { 'alignment:0-0': '이 블럭은 이 칸을 받지 않아요', 'alignment:end': '이 블럭은 이 칸을 받지 않아요', 'position:0-0': '스티커 자리는 캔버스에서 끌어 옮겨요 — X/Y 칸은 곧 지원', 'position:0-1': '스티커 자리는 캔버스에서 끌어 옮겨요 — X/Y 칸은 곧 지원' } },
     typography: { dim: { 'font:0-0': '이 블럭은 폰트를 받지 않아요', 'line-height:0-0': '이 블럭은 줄간격을 받지 않아요', 'line-height:0-1': '이 블럭은 자간을 받지 않아요', 'text-alignment:0-0': '이 블럭은 글 정렬을 받지 않아요' } },
     fill: STK_FILL_X,
    } },
 ],
};
