/* 묶음 sticker 다리(계약 v2 · 손으로 지음 261223 · 근거 = 조사 g1~g7.json 판정 a 칸 + js/props/prop-sticker*.js · prop-annotation.js id)
 * 묶음 공통 sec = 비움(template·export 절 = 계약 v2.1 첫 판 옛 몸 · 다리 안 걸림) · Selection 색 = 판정 ① 대기(이 묶음 패널엔 그 칸 없음 · 다리·시험 0) · 블럭마다 다른 것 = byBlock(좁은 선택자 먼저 · 기본 모양 = 맨 끝)
 * 판정 ③ (가) 반영 중 · 시험 전 — 스티커·주석은 자식 없음 → layout gap 줄 걷음(지디 판 흐림 0 · LAY_X) · 옛: layout.dim gap:0-0·0-1(판정 ⑤ (가) 반영 중 · 시험 전 · gap 줄 = 두 칸 · 둘 다 흐림 · 앱이 Layout 절을 안 그리면 흐림도 안 뜸) · 판정 ⑤ (가) 반영 중 · 시험 전 — template 다리 표 = exceptions/sticker.js template.notes(바탕 필요) · 판정 ⑥ = 이 묶음 패널엔 면별 굵기 덩이({p}-sides) 없음 → 걷을 것 0(stroke-sides 줄 = 굵기 통째 다리라 skip 금지)
 * 줄 통째 '<rid>' = 그 줄 기능을 담은 앱 바깥 노드 하나(id 는 패널 파일에 «id 하나 달기»로 붙임: *-fill-box · stk-app · stk-t-app · *-stroke) */
/* 단추 무리 = 단추 하나씩 칸 하나(문서 mol-segN · 82·83 선례 · e5 «줄 통째 앱 덩이» · 지디 261227 ⓒ) · 선택자는 '[' 로 시작해야 apply find 가 선택자로 읽음(apply.js:90 · '#' 시작 = id 로 escape 돼 0 찾음) */
const BTNS = (rid, attr, vals) => Object.fromEntries(vals.map((v, i) => [`${rid}:0-${i}`, `[id="${rid}"] [data-${attr}="${v}"]`]));
const POS_XY = { 'position:0-0': 'stk-xy-x', 'position:0-1': 'stk-xy-y' };
const ROT = { 'rotation:0-0': '{p}-rot-num', 'rotation:0-1': '{p}-rot-90', 'rotation:0-2': '{p}-flip-h', 'rotation:0-3': '{p}-flip-v' };
const BASIC_TYPO = { 'weight-size:0-0': 'stk-typo-font-weight', 'weight-size:0-1': 'stk-typo-size-number', 'text-style-bius': 'stk-typo-style-group' };   /* 승격 묶음 표준 절(promo-bridge-keys 9f831c69 · 새 시안 c692f7c) — 59·73 Typography text-style → text-style-bius */
const APP = { corners: 'stk-app' };
const APP_OP = { opacity: 'stk-app' };   /* 승격 묶음 표준 절(promo-bridge-keys 9f831c69 · 새 시안 c692f7c) — 59·61~66 Appearance = Opacity 한 줄(corners 줄 없음) · 73 은 APP(corners) 그대로 */
/* U403 A5 · 지디 판(흐린 칸 = 꺼진 단추 → 0) — Fill color-text·color-bg·cvar 줄: 그 색이 이 블럭에서 하는 일 없음 = 줄 걷음(skip · 까닭 = exceptions/sticker.js fill.notes) · 하는 일 있음 = 산 칸 다리(흐림 0)
 * 글자색 산 칸 = 앱 Text color 칸(Typography 덩이에 있던 것) → color-text:0-0 · 그 줄 남은 이름표 = drop · 글자색 눈 없음 = color-text:end 걷음 */
const NO_TB = ['color-text', 'color-bg', 'cvar'];
/* 지디 Q7 — 63·64·65 Position(앱 design/position · 문서 짝 없음): 앱 칸 = std 덧 X/Y(stk-xy-x/y) 둘 다 disabled(쓰기 길 0 · prop-sticker.js «std» 덧) · 회전·정렬 칸 0 → 산 칸 0 = 다리 0
 * 줄 셋 걷음 + 절째 숨은 보관함(drop · 노드·배선 남김) · 안 함 = alignment(정렬 칸 없음) · position(X/Y = 선 스티커는 두 끝점 / 형광펜은 캔버스 끌기만 · 패널 쓰기 길 0) · rotation(회전·뒤집기 칸 없음) · 대성: 문서에서 이 블럭 Position 지움 */
/* 지디 판(흐린 칸 0 · 옛 흐림 포함) — Layout·Position·Typography 옛 흐림 → 하는 일 없음 = 걷음(skip) · 까닭 = 여기 한 곳(대성: 문서에서 지움)
 * Layout gap(모든 스티커·주석) = 안에 든 블럭 없음 → 간격이 하는 일 0
 * Position alignment(정렬 줄 · 끝 칸) = 스티커는 섹션 직속 절대 자리 · 패널에 정렬 칸 없음(positionSectionHTML posEl null)
 * Position X/Y(59·60·61·66·73) = 앱 칸 stk-xy-x/y 가 disabled(prop-sticker.js std 덧 · 쓰기 길 0) → 산 칸 0 = 줄 걷음 + 막힌 X/Y 줄 drop(노드 남김) · 자리는 캔버스 끌기(코인 62 만 산 X/Y)
 * Typography 59·73 = font(폰트 고르개 없음 · 렌더가 fontFamily 안 씀) · line-height 줄 둘(줄간격·자간 칸 없음) · text-alignment(글 정렬 칸 없음) · 60 = line-height:0-0(줄간격 칸 없음 · 자간만 있음)
 * 주석 = Position alignment:end·rotation(회전 없음 · 끝 방향 = 두 끝점) · Typography font·weight-size:0-0·text-style·line-height·text-alignment(라벨 글은 크기만 받음 · prop-annotation.js:456-460) */
/* TYPOHEAD a5d00f27 — 59·60·73 Typography 머리 끝 칸 lorem(end-slot-lorem)·style-code(end-slot-style-code) = 안 함: 스티커 Typography 절엔 로렘 넣기·스타일 코드 단추가 없음(prop-sticker.js:332 바탕 59·73 · :344 글 60 · OPTS.typography 머리 0) · 절 머리는 다리 밖(앱 머리 그대로) → 단추 0 · 대성: 문서에서 지움 */
const POS_XY_X = { skip: ['alignment', 'position'], drop: ['.prop-lhls-row:has(#stk-xy-x)'] };
const TYPO_BASIC_X = { skip: ['font', 'line-height', 'text-alignment'] };
const POS_NONE = { skip: ['alignment', 'position', 'rotation'], drop: ['.prop-section[data-sec="position"]'] };
const TXT_FILL_SKIP = ['color-text:end', 'color-bg', 'cvar'];
const STK_FILL = { 'color-top:0-0': '.prop-color-field:has([id="stk-bg-hex"])', 'color-top:end2': 'stk-bg-fill-remove', 'color-top:end': 'stk-bg-fill-eye' };   /* 승격 묶음 표준 절(promo-bridge-keys 9f831c69 · 새 시안 c692f7c) — Fill color → color-top · 글자색 = Typography stk-text-color-<블럭> 줄로(59·73 typography 쪽) */   /* 77 표 — 덩이(.ui-fill) → 색 필드 · 눈·− 늘 막힘(prop-sticker.js:343 hiddenWhy 기본·removeWhy) → drop · color:end = 카탈로그 endNot */
const STK_FILL_X = { skip: TXT_FILL_SKIP, drop: ['stk-colors-section', 'stk-txt-row'] };   /* 승격 묶음 · 막힌 −·눈 = color-top:end2·end 꽂음(새 시안 흐림+까닭 칸 · 지디 교정 ④ 261231) */
/* 73 마킹 — 한 몸(셋째 자리 fill·exc.fill 만 다름) · 카운트 «없음»(countShape none) = 숫자색이 곧 bgColor(sticker-block.js:508) → 글자색 칸 하는 일 0 · 이름표 «Number color» 보임(지디 판 ② · labels.json 키 없음 → 앱 이름표째 줄 통째) */
/* U403 G4 F7(지디/대성 261227) — Component 절 = 카탈로그 section-component-NN@main(문서 rid = 앱 id) · 칸 다리 = 앱 id(노드째)
 * 줄 통째 열쇠 '<rid>'(꼴 = card.js stb-orient) = 앱 줄(라벨째)이 문서 줄을 갈음 — ① 세그 단추 덩이(칸마다 단추를 떼면 배선의 #<덩이> .btn 활성 표시가 깨짐 · 0-0 한 칸엔 짓눌림)
 *   ② 배선이 줄째 display 켬·끔 하는 칸(꼴 따라 숨김 · 칸만 옮기면 숨김이 안 먹음) · 앱이 절 몸을 한 겹 더 싼 절 = exc[state].body(줄 통째가 감싸개째 올라가지 않게)
 * 칸 다 빠진 앱 감싸개(id 있어 rest 에 빈 채 남음) = drop(숨은 보관함 · 노드 남김)
 * 문서 줄 없는 앱 칸(★ 추가 머리 단추 · Burst 절 · 그림 꼴 칸 등) = 다리 밖 = 옛 몸 그대로(잃음 0) · 흐림 0 */
/* 스티커 켬 ④(지디 261228 · f8 3f3d546e7 · 대성 카탈로그 1f288a0e7) — ★ 추가 mol-btn 줄 걷힘 → ☆ = Shape 든 블럭(59·60·61·63·64) Shape 줄 끝 칸(노드째 옮김) · Shape 없는 블럭(62·65·66·73) Type 머리 끝 칸 [☆·접기] 첫째(앱 머리 단추 그대로 · 표지만) · #stk-fav-grid = 문서 줄 없음 → 옛 몸 그대로(빈 줄은 앱이 숨김) */
const FAV = { 'head:end-0': 'stk-fav-add', 'stk-fav-grid:0-0': 'stk-fav-grid' };   /* 즐겨찾기 칸 = 문서 Type 첫 줄(mol-hint «Favorites» · 대성·지디 261228 되살림) · 비면 줄 숨김 = 앱 97cb63e20 */
const SHAPE = { 'stk-shape-group:0-0': 'stk-shape-group', 'stk-fav-grid:0-0': 'stk-fav-grid' };   /* 스티커 3x2(지디·대성 261228 ⓑ · 카탈로그 a7b8bd7 mol-ipick3x2) — 겉 = 2줄 3·3칸 · 속 = 앱 덩이 하나(칩 5 + ☆ 여섯째 = 앱이 켬이면 덩이 안에 그림 · 칩 배선 #stk-shape-group .prop-align-btn 무변) → 덩이째 칸 1.1 에 · 2줄 3칸 차지는 앱 css(.prop-std) · 끝 칸 0(☆ 안으로) */
const SHAPE_X = { drop: ['stk-shape-section'] };
const C73_COMP = {
 kind: { ...FAV, 'stk-count-presets:0-0': 'stk-count-presets', ...BTNS('stk-count-style', 'count-style', ['num', 'alpha', 'icon']), 'stk-count-glyph': 'stk-count-glyph', 'stk-count-icon-pick': 'stk-count-icon-pick', ...BTNS('stk-count-shape', 'count-shape', ['circle', 'square', 'none']) },   /* 아이콘 둘 = icon 꼴만(줄째) · 켬 눈 dry8(대성 srv 잼 · 지디 판) — 줄째 열쇠가 감싼 줄(#stk-count-glyph-row·#stk-count-icon-pick-row)째 꽂는데 exc drop 이 같은 줄을 버림통에 넣어 Icon 꼴 칸 잃음 → drop 에서 둘 뺌 · 감싼 줄이 표준 줄 안에 남아 Style 누름 때 앱이 display 를 그 자리에서 켬·끔(prop-sticker-count.js:244-246) */
 content: { 'stk-count-label:0-0': 'stk-count-label', ...BTNS('stk-count-label-pos', 'label-pos', ['left', 'right', 'top', 'bottom']) },
 'special:Marking': { 'stk-count-group:0-0': 'stk-count-group', 'stk-count-start:0-0': '[id="stk-count-start-row"]:not([style*="none"]) [id="stk-count-start"]', 'stk-count-renumber:0-0': '[id="stk-count-renumber-row"]:not([style*="none"]) [id="stk-count-renumber"]' },   /* 시작·다시 매기기 = 칸 열쇠(6fr 한 칸) · icon 꼴 = 앱 줄 display:none → 산 노드 0 → 빈 줄 숨김(prop-sticker-count.js:215·218) */
};
const C73 = (sel, fill, fillX, typo = {}) => ({ sel, block: '73', p: 'stk', compDoc: 'section-component-73@main',
    sec: { ...C73_COMP, position: { ...POS_XY, ...ROT }, typography: { ...BASIC_TYPO, 'stk-label-size:0-0': 'stk-count-label-size-num', 'stk-label-weight:0-0': 'stk-count-label-weight', 'stk-label-color:0-0': '.prop-color-field:has([id="stk-clabel-hex"])', ...typo }, fill, appearance: APP,   /* 77 표 73 label 셋 = 문서 stk-label-* 줄(prop-sticker-count.js:201-210) */
    layout: { 'dimensions-w:0-0': '{p}-count-size-num' } },
    exc: {
     stroke: { skip: ['*'] }, effects: { skip: ['*'] },
     position: POS_XY_X,
     typography: TYPO_BASIC_X,
     fill: fillX,
     content: { body: '[id="stk-count-label-section"]', drop: ['.prop-row:has(> [id="stk-count-label-pos"])'] },   /* X1(f4 G4 8c9327a9c · 지디) — 칸마다 단추(BTNS)로 단추가 다 빠진 앱 줄(라벨 «Label side»째) = 숨은 보관함(노드 남김 · 배선 = 단추 속성) */
     'special:Marking': { drop: ['[id="stk-count-start-row"]:not(:has([id="stk-count-start"]))', '[id="stk-count-renumber-row"]:not(:has([id="stk-count-renumber"]))'] },   /* X1 — 칸이 표준 줄로 «간 뒤»만 남는 «Start» 라벨 줄 · 빈 다시 매기기 줄(24 빈 줄) · 아이콘 꼴(칸이 줄에 남음 · 다리 :42 :not([style*=none]))은 손 0 = 꼴 바꿈 때 앱이 줄째 켜는 길(prop-sticker-count.js:248) 그대로 */
     kind: { drop: ['.prop-row:has(> [id="stk-count-style"])', '.prop-row:has(> [id="stk-count-shape"])'], stateWhy: { 'stk-count-glyph': '꼴 icon 일 때만(prop-sticker-count.js:148 · 갱신 :244-245)', 'stk-count-icon-pick': '꼴 icon 일 때만(prop-sticker-count.js:153 · 갱신 :244-245)' } },   /* 상태 줄 까닭(지디 261227 ⓑ · 탑 인텔 양성 b79b72f2f) */
    } });

export default {
 p: 'stk',
 sec: {},
 byBlock: [
  { sel: '.sticker-block[data-shape="highlightB"]', block: '63', p: 'stk', compDoc: 'section-component-63@main',
    sec: {
     kind: { ...SHAPE, 'stk-hlb-doodle-group:0-0': 'stk-hlb-doodle-group' },
     'special:Highlight': { ...BTNS('stk-hlb-style-group', 'style', ['line', 'wavy', 'marker']), 'stk-hlb-thick-num:0-0': 'stk-hlb-thick-num', 'stk-hlb-amp-num': 'stk-hlb-amp-num', 'stk-hlb-period-num': 'stk-hlb-period-num' },   /* 진폭·주기 = 줄째(꼴 따라 숨김 · 진폭 이름표 #stk-hlb-amp-label 도 꼴 따라 바뀜) */
     fill: { 'color-top:0-0': '.prop-color-field:has([id="stk-hlb-color-hex"])', 'color-top:end2': 'stk-hlb-fill-remove', 'color-top:end': 'stk-hlb-fill-eye' }, appearance: APP_OP },
    exc: {
     position: POS_NONE, typography: { skip: ['*'] }, stroke: { skip: ['*'] }, effects: { skip: ['*'] },
     fill: { skip: NO_TB, drop: [] },   /* 승격 묶음 · 막힌 −·눈 = color-top:end2·end 꽂음(새 시안 흐림+까닭 칸 · 지디 교정 ④ 261231) */   /* 77 표 — 색 칸 = 색 필드(견본·hex·%) 통째 · 눈(숨기기 곧 지원 = _fill-section.js:58 기본 hiddenWhy)·−(removeWhy) = 늘 막힘 → drop(꺼진 가짜 단추 0 · color:end = 카탈로그 endNot 대성) */
     kind: { drop: ['stk-shape-section', 'stk-hlb-doodle-section'] }, 'special:Highlight': { body: '[id="stk-hlb-section"]', drop: ['.prop-row:has(> [id="stk-hlb-style-group"])'] /* X1 — 단추 셋이 칸으로 간 뒤 «Style» 라벨 줄 */, stateWhy: { 'stk-hlb-amp-num': '선 꼴 wavy·circle·double 일 때만(prop-sticker.js:322-323 · 이름표 :138 _HLB_AMP_LABEL)', 'stk-hlb-period-num': '선 꼴 wavy 일 때만(prop-sticker.js:324-325)' } },   /* 상태 줄 까닭(지디 261227 ⓑ · 탑 인텔 양성 b79b72f2f) */
    } },
  { sel: '.sticker-block[data-shape="highlight"]', block: '64', p: 'stk', compDoc: 'section-component-64@main',
    sec: { kind: { ...SHAPE }, fill: { 'color-top:0-0': '.prop-color-field:has([id="stk-hl-color-hex"])', 'color-top:end2': 'stk-hl-fill-remove', 'color-top:end': 'stk-hl-fill-eye' }, layout: { 'dimensions:0-0': '{p}-hl-w-num', 'dimensions:0-1': '{p}-hl-h-num', 'dimensions:end': '{p}-hl-ratio' }, appearance: APP_OP },
    exc: {
     layout: {},   /* gap = 카탈로그 not(대성 8f558e4) 한 집 · skip 걷음 */
     position: POS_NONE, typography: { skip: ['*'] }, stroke: { skip: ['*'] }, effects: { skip: ['*'] },
     fill: { skip: NO_TB, drop: [] },   /* 승격 묶음 · 막힌 −·눈 = color-top:end2·end 꽂음(새 시안 흐림+까닭 칸 · 지디 교정 ④ 261231) */   /* 77 표 — 색 칸 = 색 필드(견본·hex·%) 통째 · 눈(숨기기 곧 지원 = _fill-section.js:58 기본 hiddenWhy)·−(removeWhy) = 늘 막힘 → drop(꺼진 가짜 단추 0 · color:end = 카탈로그 endNot 대성) */
     kind: SHAPE_X,
    } },
  { sel: '.sticker-block[data-shape="arrow"]', block: '65', p: 'stk', compDoc: 'section-component-65@main',
    sec: {
     kind: { 'stk-fav-grid:0-0': 'stk-fav-grid' },   /* S2-1(지디 판) — 이 꼴 ☆ = 늘 막힘(prop-sticker.js:35 FAV_ALLOWED_SHAPES 밖 · 꼴 고정) → R6 칸째 뺌: 끝 칸 안 걸고 exc kind drop */
     'special:Arrow Line': { ...BTNS('stk-arrow-kind', 'arrow-kind', ['straight', 'curve', 'elbow', 'hand']), ...BTNS('stk-arrow-head', 'arrow-head', ['end', 'both', 'none']), ...BTNS('stk-arrow-tip', 'arrow-tip', ['fill', 'open']), 'stk-arrow-bend': 'stk-arrow-bend', 'stk-arrow-reroll': 'stk-arrow-reroll' },   /* 휨(curve 만)·다시 섞기(hand 만) = 줄째 */
     fill: { 'color-top:0-0': '.prop-color-field:has([id="stk-arrow-color-hex"])', 'color-top:end2': 'stk-arrow-fill-remove', 'color-top:end': 'stk-arrow-fill-eye' }, stroke: { 'stroke-weight': 'stk-arrow-stroke-box', 'stk-arrow-dash:0-0': 'stk-arrow-dash' }   /* 승격 묶음 표준 절(promo-bridge-keys 9f831c69) — stroke-sides → 굵기 줄 = 선 덩이째 · 선 꼴 칩 = 제 줄(prop-sticker-arrow.js:81-85) */, appearance: APP_OP },
    exc: {
     kind: { drop: ['stk-fav-add'] },   /* S2-1 — 늘 막힌 ☆ = 숨은 보관함(노드 남김) */
     position: POS_NONE, typography: { skip: ['*'] }, effects: { skip: ['*'] },
     fill: { skip: NO_TB, drop: [] },   /* 승격 묶음 · 막힌 −·눈 = color-top:end2·end 꽂음(새 시안 흐림+까닭 칸 · 지디 교정 ④ 261231) */   /* 77 표 — 색 칸 = 색 필드(견본·hex·%) 통째 · 눈(숨기기 곧 지원 = _fill-section.js:58 기본 hiddenWhy)·−(removeWhy) = 늘 막힘 → drop(꺼진 가짜 단추 0 · color:end = 카탈로그 endNot 대성) */
     'special:Arrow Line': { body: '[id="stk-arrow-section"]', drop: ['.prop-row:has(> [id="stk-arrow-kind"])', '.prop-row:has(> [id="stk-arrow-head"])', '.prop-row:has(> [id="stk-arrow-tip"])'] /* X1 — 칩이 칸으로 간 뒤 «종류·머리·머리 꼴» 라벨 줄 */, stateWhy: { 'stk-arrow-bend': '종류 curve 일 때만(prop-sticker-arrow.js:69)', 'stk-arrow-reroll': '종류 hand 일 때만(prop-sticker-arrow.js:73)' } },   /* 상태 줄 까닭(지디 261227 ⓑ · 탑 인텔 양성 b79b72f2f) */
    } },
  { sel: '.sticker-block[data-shape="text"]', block: '60', p: 'stk-t', compDoc: 'section-component-60@main',
    sec: {
     kind: { ...SHAPE, 'stk-preset-select:0-0': 'stk-preset-select' },
     position: { ...POS_XY, ...ROT },   /* 77 표 — 회전 덩이 → 칸(prop-sticker.js:417 rot p stk-t) */
     typography: { 'font:0-0': 'stk-typo-font-picker', 'weight-size:0-0': 'stk-typo-font-weight', 'weight-size:0-1': 'stk-typo-size-number', 'text-style-bius': 'stk-typo-style-group', 'letter-spacing:0-0': 'stk-typo-ls-number', 'text-alignment-h:0-0': 'stk-t-align-group', 'stk-text-color-60:0-0': 'stk-t-color-hex' },   /* 승격 묶음 표준 절(promo-bridge-keys 9f831c69 · 새 시안 c692f7c) — text-style → -bius · text-alignment → -h · 글자색 Fill → Typography */
     fill: { 'color:0-0': '.prop-color-field:has([id="stk-t-bg-hex"])', 'color:end': 'stk-t-fill-eye' },   /* 77 표 — 덩이 → 칸 · 눈 = 산(hiddenWhy '' · prop-sticker.js:376) */
     stroke: { 'stroke-sides': 'stk-text-stroke-section' },
     appearance: { corners: 'stk-t-app' },
     effects: { 'stk-t-fx-shadow': 'stk-t-fx-shadow', 'stk-t-sh-xy:0-0': 'stk-t-sh-x-num', 'stk-t-sh-xy:0-1': 'stk-t-sh-y-num', 'stk-t-sh-b:0-0': 'stk-t-sh-b-num', 'stk-t-sh-c:0-0': '.prop-color-field:has([id="stk-t-sh-c-hex"])' },   /* 승격 묶음 표준 절(promo-bridge-keys 9f831c69 · 새 시안 c692f7c) — effects 줄 → 그림자 줄 넷(prop-sticker.js:394-414) */
     layout: { 'indiv-pad': '{p}-pad-x-num', 'dimensions:0-0': '{p}-boxw-num', 'stk-t-boxw-mode:0-0': '{p}-boxw-mode', 'dimensions:0-1': '{p}-h-auto' },   /* W 칸 + 끝 너비 모드 select · H = 늘 Hug(prop-sticker.js:370-373) */   /* 지디 261227 — 좌우·상하 패딩 슬롯 줄 통째 → indiv-pad 줄(75·mdl 선례 · prop-sticker.js:410-412 · 사방 개별 아님) */
    },
    exc: {
     layout: { drop: ['{p}-ratio'] },   /* gap = 카탈로그 not(대성 8f558e4) 한 집 · skip 걷음 · 막힌 비율 단추(사슬 없음 · _layout-section.js:92) = 꺼진 가짜 단추 0 */
     position: POS_XY_X,
     typography: { skip: ['line-height:0-0'] },
     fill: { skip: TXT_FILL_SKIP, drop: ['[id="stk-text-sticker-section"] > .prop-color-row[data-own="typography"]', '{p}-fill-remove'] },   /* − = 칠 빼기는 color:end 눈(frame.js FILL_RM_NOTE · 지디 판 3) */
     kind: { drop: ['stk-shape-section', 'stk-text-presets-section'] },
    } },
  { sel: '.sticker-block[data-shape="icon"]', block: '61', p: 'stk-icon', compDoc: 'section-component-61@main',
    sec: { kind: { ...SHAPE }, content: { 'stk-icon-replace:0-0': 'stk-icon-replace' }, layout: { 'dimensions-w:0-0': '{p}-size-num' }, position: ROT, fill: { 'color-top:0-0': '.prop-color-field:has([id="stk-icon-color-hex"])', 'color-top:end2': 'stk-icon-fill-remove', 'color-top:end': 'stk-icon-fill-eye' }, appearance: APP_OP },
    exc: {
     layout: {},   /* gap = 카탈로그 not(대성 8f558e4) 한 집 · skip 걷음 */
     typography: { skip: ['*'] }, stroke: { skip: ['*'] }, effects: { skip: ['*'] },
     position: POS_XY_X,
     fill: { skip: NO_TB, drop: [] },   /* 승격 묶음 · 막힌 −·눈 = color-top:end2·end 꽂음(새 시안 흐림+까닭 칸 · 지디 교정 ④ 261231) */   /* 77 표 — 색 칸 = 색 필드(견본·hex·%) 통째 · 눈(숨기기 곧 지원 = _fill-section.js:58 기본 hiddenWhy)·−(removeWhy) = 늘 막힘 → drop(꺼진 가짜 단추 0 · color:end = 카탈로그 endNot 대성) */
     kind: SHAPE_X,
    } },
  { sel: '.sticker-block[data-shape="coin"]', block: '62', p: 'stk', compDoc: 'section-component-62@main',
    sec: {
     kind: { 'stk-fav-grid:0-0': 'stk-fav-grid' },   /* S2-1(지디 판) — 이 꼴 ☆ = 늘 막힘(prop-sticker.js:35 FAV_ALLOWED_SHAPES 밖 · 꼴 고정) → R6 칸째 뺌: 끝 칸 안 걸고 exc kind drop */
     'special:Coin': {
      'stk-coin-reroll:0-0': 'stk-coin-reroll', 'stk-coin-seed:0-0': 'stk-coin-seed', 'stk-coin-metal:0-0': 'stk-coin-metal',
      'stk-coin-face': 'stk-coin-face-hex', 'stk-coin-side': 'stk-coin-side-hex',   /* 앞·옆면 색 = 재질 custom 만 · 줄째 */
      'stk-coin-glyph:0-0': 'stk-coin-glyph', 'stk-coin-glyphs:0-0': 'stk-coin-glyphs', 'stk-coin-k-num:0-0': 'stk-coin-k-num', 'stk-coin-gloss-num:0-0': 'stk-coin-gloss-num', 'stk-coin-blur-num:0-0': 'stk-coin-blur-num', 'stk-coin-lock:0-0': 'stk-coin-lock',
     },
     position: { 'position:0-0': 'stk-coin-x', 'position:0-1': 'stk-coin-y', ...ROT }, appearance: APP_OP },   /* 77 표 — 자리 덩이 → X·Y 칸(prop-sticker-coin.js:70 liveXY) */
    exc: {
     kind: { drop: ['stk-fav-add'] },   /* S2-1 */
     typography: { skip: ['*'] }, fill: { skip: ['*'] }, stroke: { skip: ['*'] }, effects: { skip: ['*'] },
     position: { skip: ['alignment'] },
     'special:Coin': { body: '[id="stk-coin-section"]', stateWhy: { 'stk-coin-face': '재질 custom 일 때만(_coin-look.js:58-62)', 'stk-coin-side': '재질 custom 일 때만(_coin-look.js:58-62)' } },   /* 상태 줄 까닭(지디 261227 ⓑ · 탑 인텔 양성 b79b72f2f) */
    } },
  { sel: '.sticker-block[data-shape="glow"]', block: '66', p: 'stk', compDoc: 'section-component-66@main',
    sec: { kind: { 'stk-fav-grid:0-0': 'stk-fav-grid' } /* S2-1 — ☆ 늘 막힘 → 끝 칸 안 검 · 즐겨찾기 칸은 FAV 그대로 */, position: { ...POS_XY, ...ROT }, appearance: APP_OP, effects: { 'stk-fx-glow': 'stk-fx-glow', 'stk-glow-kind:0-0': 'stk-glow-kind', 'stk-glow-color:0-0': '.prop-color-field:has([id="stk-glow-color-hex"])', 'stk-glow-core:0-0': '.prop-color-field:has([id="stk-glow-core-hex"])', 'stk-glow-int:0-0': 'stk-glow-int-num', 'stk-glow-spread:0-0': 'stk-glow-spread-num', 'stk-glow-op:0-0': 'stk-glow-op-num', 'stk-glow-rays:0-0': 'stk-glow-rays-num', 'stk-glow-chroma:0-0': 'stk-glow-chroma', 'stk-glow-reroll:0-0': 'stk-glow-reroll' } },   /* 승격 묶음 표준 절(promo-bridge-keys 9f831c69 · 새 시안 c692f7c) — effects 줄 → 글로우 줄(prop-sticker-glow.js:29-48) */
    exc: {
     kind: { drop: ['stk-fav-add'] },   /* S2-1 */
     typography: { skip: ['*'] }, fill: { skip: ['*'] }, stroke: { skip: ['*'] },
     position: POS_XY_X,
    } },
  C73('.sticker-block[data-count]:not([data-count=""])[data-count-shape="none"]', { 'color-top': 'stk-colors-section' }, { skip: NO_TB }),   /* 승격 묶음 표준 절(promo-bridge-keys 9f831c69 · 새 시안 c692f7c) — color → color-top */
  C73('.sticker-block[data-count]:not([data-count=""])', STK_FILL, STK_FILL_X, { 'stk-text-color-73:0-0': 'stk-txt-hex' }),
  { sel: '.annotation-block', block: 'x:showAnnotationProperties', p: 'annot', compDoc: 'section-component-annotation@main',
    sec: {
     /* Component 절 = 카탈로그 문서 줄(노드째) · 패널 표식 span[data-prop-panel](hideAnnotationProperties 가 찾음 · 칸 0 이라 rest 에서 버려짐) = 프리셋 칸과 같이 */
     kind: { 'annot-preset-select:0-0': ['annot-preset-select', '[data-prop-panel="annotation"]'] },
     content: { ...BTNS('annot-label-mode-group', 'mode', ['text', 'image']), 'annot-label-img-upload:0-0': ['annot-label-img-upload', '[data-sec-state="content"] .prop-row:has(> img)'], 'annot-label-img-upload:end': 'annot-label-img-remove' },
     'special:Label Border': { 'annot-lb-on': '[data-own="special:Label Border"]' },   /* 승격 묶음(promo-bridge-keys 488efc8c) — 새 시안 component-annotation@dev52 에 둘째 줄 row-4 없음(Position 걷음 · noAlign) → 열쇠 걷음 */
     'special:Endpoints': { 'annot-shape-group:0-0': 'annot-shape-group', 'annot-anchor-size-num:0-0': 'annot-anchor-size-num', 'annot-anchor-rot-num:0-0': 'annot-anchor-rot-num', 'annot-anchor-rot-num:end': 'annot-anchor-rot-reset' },
     'special:Label Offset': { 'annot-label-dx:0-0': 'annot-label-dx', 'annot-label-dy:0-0': 'annot-label-dy', 'annot-label-reset:0-0': 'annot-label-reset' },
     position: { 'alignment:0-0': '[data-float-align-row]', 'position:0-0': 'annot-x-number', 'position:0-1': 'annot-y-number' },   /* 77 표 — rest 칸 7 = flowAlign6 정렬 줄(prop-annotation.js:410 · asset ALIGN6 꼴) */
     typography: { 'weight-size:0-0': 'annot-typo-size-number' },   /* 승격 묶음 표준 절(promo-bridge-keys 9f831c69 · 새 시안 c692f7c) — 크기 한 칸 = weight-size:0-0 */
     fill: { color: 'annot-fill-box' },
     stroke: { 'stroke-sides': 'annot-line-stroke' },
     appearance: { corners: 'annot-label-app' },
     layout: { 'indiv-pad': '{p}-label-pad-num', 'dimensions-w:0-0': ['{p}-label-w', '{p}-img-size-num'], 'dimensions-w:0-1': '{p}-label-w-mode' },   /* 글 판 = 너비 + 모드 · 그림 판 = 크기 한 칸(prop-annotation.js:447-451) */   /* 지디 261227 — 사방 한 값 패딩 슬롯 줄 통째 → indiv-pad 줄(prop-annotation.js:454 · 라벨 글 판만 · 그림 판도 같은 칸) */
    },
    exc: {
     layout: { drop: ['{p}-label-ratio'] },   /* gap = 카탈로그 not(대성 8f558e4) 한 집 · skip 걷음 · 막힌 비율 단추(prop-annotation.js:449 chain blocked) = 꺼진 가짜 단추 0 */
     effects: { skip: ['*'] },   /* 지디 판 — 옛 dimIfMissing 둘 걷음: 글 라벨 판 그림 올리기 칸 · 회전 없는 끝 모양의 회전 칸 = 그 판엔 칸 없음(빈 칸 · 흐림 0) · 있는 판 = 산 다리 */
     position: { skip: ['alignment:end', 'rotation'], stateWhy: { 'alignment:0-0': '정렬 6 중 산 쪽 셋 = 부모 축 따라(가로 배치 프레임 안 = 세로 셋 · 그 밖 = 가로 셋 · 다른 셋 흐림+툴팁) · _helpers.js:489-493 flowCrossAxis · 현빈 261124 · 지디 261227' } },
     typography: { skip: ['font', 'weight-size:0-0', 'text-style', 'line-height', 'text-alignment'] },
     fill: { skip: NO_TB, stateWhy: { color: '현빈 261223 ② Color 줄 한 몸(바탕·글자색 한 덩이 annot-fill-box) · prop-annotation.js:465-470 · 지디 (가) 확정' } },   /* 현빈 261223 ② — 글자색·바탕색 = Color 줄 통째(annot-fill-box) 안 → 따로 줄 0 · stateWhy = e5 까닭 칸만(apply 안 읽음 · keepOld 는 apply 꼴 바꿔 안 씀) */
    } },
  { sel: '.sticker-block', block: '59', p: 'stk', compDoc: 'section-component-59@main',
    sec: {
     kind: { ...SHAPE },
     content: { 'stk-mode-img:0-0': 'stk-mode-img', 'stk-text:0-0': ['stk-text-section', 'stk-image-section'] },   /* 글 칸 ↔ 그림 꼴(#stk-img-drop·#stk-img-clear) = 감싸개 둘째(Image mode 가 둘의 display 를 바꿈) */
     layout: { 'dimensions-w:0-0': '{p}-size-num' },   /* 77 표 · prop-sticker.js:332 Size 한 칸 = dimensions-w 줄(대성 d7a0509) */
     'special:Burst': { 'stk-burst-teeth-num:0-0': 'stk-burst-teeth-num', 'stk-burst-depth-num:0-0': 'stk-burst-depth-num', 'stk-burst-round-num:0-0': 'stk-burst-round-num', 'stk-burst-ring:0-0': 'stk-burst-ring' },   /* D4e 새 절 · 앱 = shape burst 일 때만 절 섬(prop-sticker.js:429~435) */
     'special:Mark': { 'stk-ring-text:0-0': 'stk-ring-text', 'stk-ring-size-num:0-0': 'stk-ring-size-num', 'stk-ring-bc:0-0': 'stk-ring-bc-hex', 'stk-sub-text:0-0': 'stk-sub-text' },
     position: { ...POS_XY, ...ROT }, typography: { ...BASIC_TYPO, 'stk-text-color-59:0-0': 'stk-txt-hex' }, fill: STK_FILL, stroke: { 'stroke-sides': 'stk-ring-stroke' }, appearance: APP_OP },
    exc: {
     layout: {},   /* gap = 카탈로그 not(대성 8f558e4) 한 집 · skip 걷음 */
     effects: { skip: ['*'] },
     position: POS_XY_X,
     typography: TYPO_BASIC_X,
     fill: STK_FILL_X,
     kind: SHAPE_X,
     content: { drop: ['stk-mode-section'] },
     'special:Burst': { stateWhy: Object.fromEntries(['stk-burst-teeth-num', 'stk-burst-depth-num', 'stk-burst-round-num', 'stk-burst-ring'].map((r) => [r, 'Burst 절 = 도형 burst 일 때만 섬(prop-sticker.js:429 shape === \'burst\' && !isCount)'])) },   /* 지디 261227 ⓐ 산 기능 · 지움 0 */
    } },
 ],
};
