/* card 묶음 다리(계약 v2 · 손으로 씀 · 근거 = 카탈로그 docs/dstd g1~g8.json 판정 a) — 꼴 = js/dstd/bridge.js 머리말
 * 묶음 공통 sec = 열두 블럭 모두 같은 것만({p} = 블럭 접두어): 정렬 줄 · X/Y · Appearance 통째 · export 절 = 첫 판 옛 몸(다리 없음) · template = 블럭마다 TPL(판정 5 (가) 반영 중 · 시험 전)
 * Selection 색 = 판정 1 (가) 반영 중 · 시험 전 — 인포카드 4·스텝·챗 = 표준 Selection 다리(accent·text-color·secondary) · 그 밖 selection skip *
 * Gap = 판정 3 (가) 반영 중 · 시험 전 · Gap 두 칸(0-0 열 · 0-1 줄 · 값 하나 블럭 = 0-1 흐림) · 그림자 3단 = 판정 4 (가) 반영 중 · 시험 전(모듈 안 줄 열쇠 effects/shadow-preset)
 * 정렬 줄(<p>-align-row) · Appearance 통째(<p>-app-box) · 칠 통째(<p>-fill-box) · 색 칸(<id>-field) = 이 묶음 패널 파일이 단 id
 * 49(인포카드)와 53(카운트업)은 앱에서 같은 블럭(infocard countup) — 53 이 앞이라 49 줄은 variant 없는 옛 블럭만 받음 */
/* 판정 5 (가) 반영 중 · 시험 전 — Templates 표준 틀(블럭마다 sec.template 가 있을 때만 바탕이 그림) · id = js/props/_panel-frame.js blockTemplateSection */
const TPL = { 'template-name:0-0': 'blk-tpl-name', 'folder:0-0': 'blk-tpl-folder', 'folder-new:0-0': 'blk-tpl-folder-new-wrap', 'tags-comma:0-0': 'blk-tpl-tags', 'save:0-0': 'blk-tpl-save' };
/* 43 칼럼 = 칼럼마다 [data-sec-item] 덩이(목록 바깥 덩이 0) — 줄 통째 문서 줄 하나에 칼럼 모두(상한 = comparison-block.js:1421 CMP_COLS_MAX 8) */
const CMP_COLS = Array.from({ length: 8 }, (_, i) => `[data-sec-item]:has(> .cmp-row-add[data-col="${i}"])`);
/* 43 칼럼 색 = 칼럼마다 이름 줄 · 색 넷 · Reset 형제 덩이(감싸개 0) — 칼럼 차례로 한 줄 통째(②-4 항목 묶음 꼴) */
const CMP_COLORS = Array.from({ length: 8 }, (_, i) => [`.prop-row:has(+ .prop-color-row [id="cmp-c${i}HdBg-color"])`, ...['HdBg', 'HdText'].map((k) => `.prop-color-row:has([id="cmp-c${i}${k}-color"])`), `.prop-color-row--aux:has(.cmp-hd-color-clear[data-col="${i}"])`, ...['Bg', 'Text'].map((k) => `.prop-color-row:has([id="cmp-c${i}${k}-color"])`)]).flat();
/* 꺼진 칸 0(지디 261227) — 그 블럭에서 일 안 하는 칸 = skip(빈 칸 · 안 그림) · 까닭 = exceptions/card.js notes · 다리 노드가 상태에 따라 없을 때도 흐림 0(빈 칸) */
/* 옛 패널 6(49·51·52·53) — 인포카드 글 칸 = id 없음 → [data-key] 선택자(«[» 로 시작 = apply.js 선택자 읽기) · 줄 이름 = ifc-field-<data-key 소문자> */
const IFC_CONTENT = (keys) => Object.fromEntries(keys.map((k) => [`ifc-field-${k.toLowerCase()}:0-0`, `.ifc-field[data-key="${k}"]`]));
const IFC_SIZE_LAB = '.prop-label[title^="숫자 글자 크기"], .prop-label[title^="Number font size"]';   /* 다리 열쇠 선택자 = 켬·끔 두 꼴(prop-infocard 켬 영어 title · 탑-b 판 261230) */   /* prop-infocard.js:72 «크기» 이름표(켬에서 표준 줄이 대신) */
const TYPO_SIZE_ONLY = ['font', 'weight-size:0-0', 'text-style', 'line-height', 'text-alignment'];
const FILL_NONE = ['color-text', 'color-bg', 'cvar'];
/* 50 줄 칸 = 줄마다 한 줄(id 0 · data-line) — 줄 통째 문서 줄 하나에 앱 줄 모두(상한 = innercard-block.js:127 lines 40) */
const ICD_LINES = Array.from({ length: 40 }, (_, i) => `.prop-row:has(> .icd-line-input[data-line="${i}"])`);
export default {
  p: 'blk',
  sec: {
    position: {
      'alignment:0-0': '{p}-align-row',
      'position:0-0': '{p}-x-number',
      'position:0-1': '{p}-y-number',
    },
    appearance: { corners: '{p}-app-box' },
  },
  byBlock: [
    { sel: '.infocard-block[data-variant="price"]', p: 'ifc', block: '51', compDoc: 'section-component-51@main',   /* 옛 패널 6 표준(카탈로그 5a83a34) */
      sec: { template: TPL,
        kind: { 'ifc-variant:0-0': 'ifc-variant' },
        content: IFC_CONTENT(['label', 'originalPrice', 'price', 'currency', 'discountPct', 'extrasText']),
        layout: { 'indiv-pad': 'ifc-pad-number' },
        fill: { 'color:0-0': 'ifc-fill-box' },
        selection: { 'accent:0-0': 'ifc-accent-field', 'text-color:0-0': 'ifc-text-field', 'secondary:0-0': 'ifc-sub-field' },
      },
      exc: {
        fill: { skip: FILL_NONE },
        typography: { skip: ['*'] }, effects: { skip: ['*'] },
      } },
    { sel: '.infocard-block[data-variant="review"]', p: 'ifc', block: '52', compDoc: 'section-component-52@main',   /* 옛 패널 6 표준(카탈로그 5a83a34) */
      sec: { template: TPL,
        kind: { 'ifc-variant:0-0': 'ifc-variant' },
        content: IFC_CONTENT(['stars', 'author', 'body', 'date']),
        layout: { 'indiv-pad': 'ifc-pad-number' },
        fill: { 'color:0-0': 'ifc-fill-box' },
        selection: { 'accent:0-0': 'ifc-accent-field', 'text-color:0-0': 'ifc-text-field', 'secondary:0-0': 'ifc-sub-field' },
      },
      exc: {
        fill: { skip: FILL_NONE },
        typography: { skip: ['*'] }, effects: { skip: ['*'] },
      } },
    { sel: '.infocard-block[data-variant="countup"]', p: 'ifc', block: '53', compDoc: 'section-component-53@main',   /* 49 와 같은 줄(카탈로그 5a83a34) */
      sec: { template: TPL,
        kind: { 'ifc-variant:0-0': 'ifc-variant' },
        content: IFC_CONTENT(['label', 'value', 'unit', 'caption']),
        layout: { 'indiv-pad': 'ifc-pad-number' },
        typography: { 'weight-size:0-0': 'ifc-typo-size-number' },
        fill: { 'color:0-0': 'ifc-fill-box' },
        selection: { 'accent:0-0': 'ifc-accent-field', 'text-color:0-0': 'ifc-text-field', 'secondary:0-0': 'ifc-sub-field' },
      },
      exc: {
        typography: { drop: [IFC_SIZE_LAB] },
        fill: { skip: FILL_NONE },
        effects: { skip: ['*'] },
      } },
    { sel: '.infocard-block', p: 'ifc', block: '49', compDoc: 'section-component-49@main',   /* 옛 패널 6 표준(카탈로그 5a83a34 · 대성 넘김 std6-handover) */
      sec: { template: TPL,
        kind: { 'ifc-variant:0-0': 'ifc-variant' },
        content: IFC_CONTENT(['label', 'value', 'unit', 'caption']),
        layout: { 'indiv-pad': 'ifc-pad-number' },   /* 앱 절 padding → layout 묶음(31·35 꼴 · 줄 통째) */
        typography: { 'weight-size:0-0': 'ifc-typo-size-number' },
        fill: { 'color:0-0': 'ifc-fill-box' },
        selection: { 'accent:0-0': 'ifc-accent-field', 'text-color:0-0': 'ifc-text-field', 'secondary:0-0': 'ifc-sub-field' },
      },
      exc: {
        typography: { drop: [IFC_SIZE_LAB] },   /* 49 에 그려지는 줄 = 머리·number-size 뿐 · 옛 «크기» 이름표 = 표준 줄 이름표와 둘 → 보관함 */
        fill: { skip: FILL_NONE },
        effects: { skip: ['*'] },
      } },
    { sel: '.cert-block', p: 'crt', block: '41', compDoc: 'section-component-41@main',
      sec: {
        kind: { 'crt-mode:0-0': 'crt-mode', 'crt-grid-picker': ['crt-grid-picker', 'crt-grid-picker-label'], 'crt-preset:0-0': 'crt-preset' },   /* 승격 묶음(promo-bridge kit2 09fd49ce · 새 시안 9ac5079) — 옛 special:Documents 두 줄 → kind */   /* A3 (나) 묶음1 · 41 Documents = 제 절(탑-b 1cc822a · 지디 261227) */
        content: { 'crt-samples:0-0': 'crt-samples', 'crt-count-number:0-0': 'crt-count-number' },
        'special:Callouts': { 'crt-callouts:0-0': 'crt-callouts', 'crt-titlesize-number:0-0': 'crt-titlesize-number', 'crt-descsize-number:0-0': 'crt-descsize-number', 'crt-title-color:0-0': 'crt-title-color', 'crt-desc-color:0-0': 'crt-desc-color', 'crt-line-color:0-0': 'crt-line-color' },
        layout: { 'gap:0-0': 'crt-gapx-number', 'gap:0-1': 'crt-gapy-number', 'exclude-padding:0-0': 'crt-fullbleed', 'crt-sheeth-number:0-0': 'crt-sheeth-number', 'crt-overlap:0-0': 'crt-overlap' },
        effects: { 'crt-fx-tf-row': '[id="crt-fx-tf"]', 'crt-fx-sh': 'crt-fx-sh', 'crt-fx-shadow:0-0': 'crt-fx-shadow', 'crt-fx-target:0-0': 'crt-fx-target', 'crt-fx-rot:0-0': 'crt-fx-rot-number', 'crt-fx-tilt:0-0': 'crt-fx-tilt-number' },
        template: TPL,
      },
      exc: {
        layout: { skip: ['dimensions', 'indiv-pad', 'clip-content'] },
        /* 회전·기울기 칸이 제 줄로 나가면 남는 효과 카드 껍데기(⚙ = 빈 몸 여닫이)는 걷음 */
        /* 승격 묶음(promo-bridge kit2 09fd49ce · 새 시안 9ac5079) — 새 시안 effects = 효과 줄 머리 둘(crt-fx-tf-row · crt-fx-sh) 이 제 줄 → drop 걷고 줄째 꽂음(회전·기울기·그림자 칸은 제 줄로 빠짐) */   /* crt-fx-sh = 그림자 칸(crt-fx-shadow)을 shadow-preset 줄로 옮긴 뒤 남는 라벨 껍데기(효과 줄 틀 · prop-cert.js:88-92) */
        typography: { skip: ['*'] }, fill: { skip: ['*'] }, selection: { skip: ['*'] },
      } },
    { sel: '.innercard-block', p: 'icd', block: '50', compDoc: 'section-component-50@main',
      sec: { content: { 'icd-line-input': ICD_LINES, 'icd-lines-hint': 'icd-lines-hint' }, layout: { 'indiv-pad': 'icd-pad-number' }, fill: { 'color-top:0-0': 'icd-fill-box', 'color-top:end': 'icd-fill-eye', 'color-top:end2': 'icd-fill-remove' }, effects: { 'fx-shadow': 'icd-fx-shadow', 'fx-shadow-level:0-0': '[id="icd-fx-shadow"] .prop-align-group' }   /* 승격 묶음(promo-bridge kit2 09fd49ce · 새 시안 9ac5079) — color → color-top(눈·− 산 칸 = 제 끝 칸) · shadow-preset → fx-shadow 머리 + fx-shadow-level */, template: TPL },
      exc: {
        fill: { skip: FILL_NONE },
        layout: { skip: ['dimensions', 'gap', 'exclude-padding', 'clip-content'] }, typography: { skip: ['*'] }, selection: { skip: ['*'] },
        /* 승격 묶음(promo-bridge kit2 09fd49ce · 새 시안 9ac5079) — 효과 줄 껍데기(icd-fx-shadow) = 새 시안 fx-shadow 줄 → drop 걷음 */
      } },
    { sel: '.step-block', p: 'stb', block: '35', compDoc: 'section-component-35@main',
      sec: { template: TPL,
        kind: { 'stb-style:0-0': 'stb-style', 'stb-orient': 'stb-orient', 'stb-align-group': 'stb-align-group' },   /* 승격 묶음(promo-bridge kit2 09fd49ce · 새 시안 9ac5079) — 옛 special:Step → kind 둘 + special:Badge */
        'special:Badge': { 'stb-start-number:0-0': 'stb-start-number', 'stb-start-number:0-1': 'stb-badge-fmt-select' },   /* 35 Step = 제 절(옛 kind 둘 + Badge 둘)(탑-b 001f437 문서 짝 · A3 (나) 묶음2 · 지디 261227) */
        content: { 'stb-step-chips': 'stb-step-chips', 'stb-add-step:0-0': 'stb-add-step', 'stb-title-input': 'stb-steps-list', 'stb-desc-size-number:0-0': 'stb-desc-size-number' },   /* 승격 묶음(promo-bridge kit2 09fd49ce · 새 시안 9ac5079) — Description size = content */
        typography: { 'title-size:0-0': 'stb-title-size-number' },   /* 35 제목 크기 이름표 줄(카탈로그 342fede only 35·43 · label top) */
        fill: { 'color-top:0-0': 'stb-card-bg-row', 'color-top:end': 'stb-fill-eye', 'color-top:end2': 'stb-fill-remove', 'stb-badge-bg:0-0': 'stb-num-bg-hex' },   /* 승격 묶음(promo-bridge kit2 09fd49ce · 새 시안 9ac5079) — color → color-top(눈·− 산 칸) · part-color → stb-badge-bg */
        layout: { 'gap-1:0-0': 'stb-gap-number', 'indiv-pad': 'stb-padl-number', 'stb-num-size-number:0-0': 'stb-num-size-number', 'stb-badge-gap-number:0-0': 'stb-badge-gap-number', 'stb-connector:0-0': 'stb-connector', 'stb-connector-style-select:0-0': 'stb-connector-style-select' },
        selection: { 'stb-num-color:0-0': 'stb-num-color-field', 'stb-title-color:0-0': 'stb-title-color-field', 'stb-desc-color:0-0': 'stb-desc-color-field' },   /* 35 전용 이름표 줄 셋(카탈로그 05a906e · Badge text color · Title color · Description color · 칸 위 이름표) */
      },
      exc: {
        layout: { skip: ['dimensions', 'exclude-padding', 'clip-content'], drop: ['[id="stb-connector-style-row"] > .prop-label'] },   /* 연결선 스타일 칸(select)은 표준 줄로 떠나고 옛 줄엔 «스타일» 이름표만 홀로 남음(prop-step.js:157) → 이름표만 보관함(줄 껍데기·id 남김 · prop-step.js:331 이 그 id 로 display 켬·끔) · 선택자는 «.»·«[» 로 시작(apply.js:197 — 그 밖 글은 id 로 읽음 · «#…» 꼴은 안 걸림) */
        /* 승격 묶음(promo-bridge kit2 09fd49ce · 새 시안 9ac5079) — 새 시안에 special:Badge 절이 섬 → 옛 Badge 절 drop 걷음 */   /* 35 옛 Badge 절 = 껍데기(유일 컨트롤 #stb-start-number·#stb-badge-fmt-select prop-step.js:190-191 = 같은 노드가 Step 절로 옮겨감 · dataset.startNumber·badgeFormat 한 집 · 잃는 기능 0 · 지디 261227) */
        typography: { drop: ['.prop-section[data-sec="typography"] .prop-std-rest .prop-field-label'] },   /* 35 에 그려지는 줄 = 머리·title-size 뿐(weight-size not 35) · 옛 몸 «제목» 라벨(prop-step.js:168) = 표준 줄 이름표와 둘 → 보관함(노드 그대로) */
        fill: { skip: FILL_NONE },   /* 배지 칠 이름 = 문서 stb-badge-bg lab(@lbl-badge-fill) */   /* 카드 꼴이면 카드 칠과 나란히 «Color» 둘 → 부위 이름(prop-step.js:177 배지 배경 · ⑫ 같은 탈) */
        effects: { skip: ['*'] },
      } },
    { sel: '.comparison-block', p: 'cmp', block: '43', compDoc: 'section-component-43@main',
      note: ['U403 A5(지디·대성 261227) — 깃발 card 켜면 늘 막힌 칸 안 그림(prop-comparison.js): Appearance 머리 눈(블럭 보이기 보류) · 칸 안 고름 때 블럭 Fill 통째 흐림(dimAllWhy · 칠 키 없음 = Column Colors) · 칸 Fill(cmpc-fill) 눈 «곧 지원»·− «지울 수 없어요» — 그림 배경 줄(_imgBgRow·✕)·칸 고름 Fill 은 산 그대로'],
      sec: { template: TPL,
        content: { 'line-host:0-0': 'ln-line-panel', 'cmp-col-add:0-0': 'cmp-col-add', 'cmp-col0-head': CMP_COLS, 'cmp-img-pick-btn:0-0': 'cmp-img-pick-btn', 'cmp-img-fit-group:0-0': 'cmp-img-fit-group' /* 칸 열쇠(scrub57 ④⑤ · 맨 rid = 줄 통째 topOf(apply.js:102·:145)가 #cmp-img-section 통째(Image scale 줄 포함)를 이 줄로 끌고 와 숫자만 s5 로 나가고 손잡이가 남던 것) */, 'cmp-img-scale-num:0-0': 'cmp-img-scale-num', 'cmp-img-pos-reset:0-0': 'cmp-img-pos-reset' /* 승격 묶음(promo-bridge kit2 09fd49ce · 새 시안 9ac5079) — 끝 칸 ↺ → 제 줄 ·  CARD-IMG-POS-RESET-HOME-01 — Reset position 집 = 확대 줄 끝 칸 ↺(카탈로그 dd61fa7 · 글 단추 → 아이콘 apply.js:167 · title 그대로) */, 'cmp-rfont-size-number:0-0': 'cmp-rfont-size-number', 'cmp-rowh-num:0-0': 'cmp-rowh-num' /* ⑩ Row height = Content(카탈로그 80fafc9) */ },
        'special:Featured': { 'cmp-cell-head': 'cmp-cell-section', 'cmp-cell-img-add:0-0': 'cmp-cell-img-add', 'cmp-cell-img-del:0-0': 'cmp-cell-img-del', 'cmp-cell-cap:0-0': 'cmp-cell-cap' /* 승격 묶음(promo-bridge kit2 09fd49ce · 새 시안 9ac5079) — 옛 special:Cell 절 → Featured 머리 줄들(칸 덩이째 + 칸 셋 제 줄) */, 'cmp-feat-group': 'cmp-feat-group', 'cmp-scale-num:0-0': 'cmp-scale-num', 'cmp-ovl-num:0-0': 'cmp-ovl-num' /* ⑩ Overlap = Featured 끝(카탈로그 80fafc9) */ },
        'special:Column Colors': { 'cmp-c0-head': CMP_COLORS },   /* 승격 묶음(promo-bridge kit2 09fd49ce · 새 시안 9ac5079) — 칼럼 색 = 첫 줄(cmp-c0-head)에 여덟 칼럼 덩이 차례로 · 나머지 c0·c1 줄 = exc skip(시안 두 칼럼 견본) */   /* ✕ = 옆 형제 덩이(.prop-color-row--aux · prop-comparison.js:190)라 첫 맞음만 옮기면 남음 → 차례로 둘(탑-b 261227) */   /* 상태 D 덧 머리(그림 배경 색 줄째 · moveComp 걷음) */
        typography: { 'title-size:0-0': 'cmp-tfont-size-number' /* 43 Title size 이름표 줄(카탈로그 342fede) */, font: 'cmpc-font-trigger', 'weight-size:0-0': 'cmpc-font-weight', 'weight-size:0-1': 'cmpc-size-number', 'text-style-bis:0-0': 'cmpc-bold-btn', 'line-height:0-0': 'cmpc-lh-number', 'line-height:0-1': 'cmpc-ls-number', 'cmpc-halign': 'cmpc-halign', 'cmpc-valign': 'cmpc-valign' },   /* 잃음 2차(promo-bridge-lost-2 42e0141c · 새 rid 카탈로그 358cc6f) — 칸 판 글 줄(prop-comparison.js:176-188 · 글 칸 고름 때만) */
        fill: { 'color-bg:0-0': ['cmp-imgbg-color-hex', 'cmp-imgbg-color-clear'], 'cmpc-text:0-0': 'cmpc-text-hex', 'cmpc-bg:0-0': 'cmpc-bg-hex' },   /* 승격 묶음(promo-bridge kit2 09fd49ce · 새 시안 9ac5079) — 옛 special:Fill 그림 배경 → fill color-bg(«Image background») · 잃음 2차(promo-bridge-lost-2 42e0141c · 새 rid 카탈로그 358cc6f) — 칸 글자색·칸 바탕(prop-comparison.js:189·191-193) */ layout: { 'gap-1:0-0': 'cmp-rowgap-num', 'indiv-pad': 'cmp-padx-num' } },
      exc: {
        layout: { skip: ['dimensions', 'exclude-padding', 'clip-content'] },
        
        'special:Featured': { stateWhy: { 'cmp-cell-head': '칸을 골랐을 때만 칸 줄이 있어요(prop-comparison.js:163 _cellRows.length · :164 #cmp-cell-section)' } },
        content: { skip: [0, 1].flatMap((c) => [`cmp-col${c}-r0`, `cmp-col${c}-r1`, `cmp-col${c}-r2`, `cmp-col${c}-r3`, `cmp-col${c}-add`, ...(c ? [`cmp-col${c}-head`] : [])]) },   /* 칼럼 견본 줄 = 첫 줄(cmp-col0-head)이 칼럼 덩이 모두를 받음 */
        'special:Column Colors': { skip: ['cmp-c0HdBg', 'cmp-c0HdText', 'cmp-c0-hdclear', 'cmp-c0Bg', 'cmp-c0Text', 'cmp-c1-head', 'cmp-c1HdBg', 'cmp-c1HdText', 'cmp-c1-hdclear', 'cmp-c1Bg', 'cmp-c1Text'] },
        fill: { skip: ['color', 'cvar'] },
        typography: { drop: ['.prop-section[data-sec="typography"]:not(:has(#cmpc-font-trigger)) .prop-std-rest .prop-field-label'] /* 옛 몸 «Title size» 라벨(prop-comparison.js:224 _typoSize) = 표준 줄 이름표와 둘 → 보관함 · 블럭 판만(칸 판 = cellTypo · 그 라벨 0) */, stateWhy: { 'title-size:0-0': '칸을 고르면 제목 크기 칸이 없어요 — 블럭을 골랐을 때만(prop-comparison.js:224 cellTypo 아닐 때)', font: '칸을 골랐을 때만(글 칸) 칸 글 줄이 있어요(prop-comparison.js:172 _cells · :176 _cellOnlyText)', 'text-style-bis:0-0': '칸을 골랐을 때만(글 칸) 칸 글 줄이 있어요(prop-comparison.js:172 _cells · :176 _cellOnlyText)', 'line-height:0-0': '칸을 골랐을 때만(글 칸) 칸 글 줄이 있어요(prop-comparison.js:172 _cells · :176 _cellOnlyText)', 'line-height:0-1': '칸을 골랐을 때만(글 칸) 칸 글 줄이 있어요(prop-comparison.js:172 _cells · :176 _cellOnlyText)', 'text-alignment:0-0': '칸을 골랐을 때만(글 칸) 칸 글 줄이 있어요(prop-comparison.js:172 _cells · :176 _cellOnlyText)', 'weight-size:0-0': '칸을 골랐을 때만(글 칸) 칸 글 줄이 있어요(prop-comparison.js:172 _cells · :176 _cellOnlyText)' } },
        effects: { skip: ['*'] }, selection: { skip: ['*'] },
      } },
    { sel: '.chat-block', p: 'chb', block: '36', compDoc: 'section-component-36@main',
      sec: { template: TPL,
        content: { 'chb-show-profile:0-0': 'chb-show-profile', 'chb-prop-item': 'chb-msg-list', 'chb-add-msg:0-0': 'chb-add-msg', 'chb-show-name:0-0': 'chb-show-name' },
        layout: { 'exclude-padding:0-0': 'chb-fullbleed-toggle', 'gap-1:0-0': 'chb-gap', 'indiv-pad': 'chb-padding-val', 'chb-bubble-padding-val:0-0': 'chb-bubble-padding-val', 'chb-bubble-maxw-val:0-0': 'chb-bubble-maxw-val', 'chb-tail-val:0-0': 'chb-tail-val', 'chb-profile-size-num:0-0': 'chb-profile-size-num', 'chb-profile-gap-num:0-0': 'chb-profile-gap-num', 'chb-profile-y-num:0-0': 'chb-profile-y-num' },
        selection: { 'chb-color-left-color:0-0': 'chb-color-left-field', 'chb-color-right-color:0-0': 'chb-color-right-field' },   /* ⑨ 36 두 글자색 = Design Selection(현빈 DECISIONS-10 판정 1 · 35 꼴 · 카탈로그 80fafc9 · prop-chat.js:213-214) */
        typography: { 'chb-typo-size-number:0-0': 'chb-typo-size-number' },   /* 36 Font size 이름표 줄(카탈로그 3737ab0 only 36 · label top) */
        fill: { 'color:0-0': 'chb-fill-box', 'color:end': 'chb-fill-eye', 'color:end2': 'chb-fill-remove', 'chb-right-fill:0-0': 'chb-bg-right-hex' },   /* 승격 묶음(promo-bridge kit2 09fd49ce · 새 시안 9ac5079) — part-color → chb-right-fill · 눈·− 산 칸 = 제 끝 칸 */
      },
      exc: {
        layout: { skip: ['dimensions', 'clip-content'] },
        typography: { drop: ['.prop-section[data-sec="typography"] .prop-std-rest .prop-field-label[title="메시지 글자 크기"]'] },   /* 옛 몸 «Font size» 라벨(prop-chat.js:197 · 노드·title 그대로) = 표준 줄 이름표와 둘 → 보관함 */
        fill: { skip: FILL_NONE, lab: { color: '@lbl-left-fill' } },   /* 두 줄 다 «Color» = 어느 말풍선인지 모름 → 옛 이름(prop-chat.js:207·209 · ⑫) */
        effects: { skip: ['*'] },
      } },
    { sel: '.qa-block', p: 'qa', block: '54', compDoc: 'section-component-54@main',   /* 새 문서 54(D4h 1443de4) — Ticket 읽기 전용 셋 · 앱 칸 id 없음 → 줄째 값 글(prop-qa.js:44-50) */
      sec: { template: TPL, 'special:Ticket': { 'qa-ticket-ro:0-0': '[data-sec-state="special:Ticket"] .prop-sec-body > .prop-row:nth-of-type(1) .prop-value-text', 'qa-title-ro:0-0': '[data-sec-state="special:Ticket"] .prop-sec-body > .prop-row:nth-of-type(2) .prop-value-text', 'qa-verdict-ro:0-0': '[data-sec-state="special:Ticket"] .prop-sec-body > .prop-row:nth-of-type(3) .prop-value-text' }, 'special:Checklist': { 'qa-checklist-ro:0-0': 'qa-checklist' }, 'special:Feedback': { 'qa-feedback-ro:0-0': 'qa-feedback' } },   // 54 Checklist·Feedback 읽기 전용 = 앱 감싸개 id(prop-qa.js 켬만)
      exc: { 'special:Ticket': { drop: ['[data-sec-state="special:Ticket"] .prop-sec-body > .prop-row:nth-of-type(1) > .prop-label', '[data-sec-state="special:Ticket"] .prop-sec-body > .prop-row:nth-of-type(2) > .prop-label', '[data-sec-state="special:Ticket"] .prop-sec-body > .prop-row:nth-of-type(3) > .prop-label'] },
        layout: { skip: ['*'] }, typography: { skip: ['*'] }, fill: { skip: ['*'] },
        appearance: { skip: ['*'] }, effects: { skip: ['*'] }, selection: { skip: ['*'] },
      } },
    { sel: '.canvas-block', p: 'cvb', block: '31', compDoc: 'section-component-31@main',
      sec: { template: TPL,   /* 승격 묶음(promo-bridge kit2 09fd49ce · 새 시안 9ac5079) — 새 시안 kind 절 없음 → 비율 사슬(cvb-ratio · prop-simple-card.js:648 너비·높이 사슬) = layout dimensions:end */
        position: { 'alignment:0-0': '[data-sec="position"] [data-float-align-row]', 'rotation:0-0': 'cvb-rot-number', 'rotation:0-1': 'cvb-rot-90', 'rotation:0-2': 'cvb-flip-h', 'rotation:0-3': 'cvb-flip-v' },   /* 잃음 2차(promo-bridge-lost-2 42e0141c · 새 rid 카탈로그 358cc6f) — 회전 줄 되살림(prop-canvas.js:86 · 층 꼴만) */   /* 31 층 꼴(대성 u40478 · 탑-b) — 층 꼴 패널엔 cvb-align-row id 없음 → 공용 flowAlign 줄 노드째(shape.js:19 XY 꼴 · 보통 꼴은 cvb-align-row 가 곧 그 줄 = 같은 노드) · 회전 = 공용 rotRowHTML id(prop-canvas.js:86 · asset·iconify 와 같은 꼴) — 없으면 회전·정렬 줄이 옛 몸으로 아래에 서 이름표 빈자리 · 떠 있기 꼴 = 앱에 회전 줄 없음 그대로 */
        content: { 'cvb-cards-head': 'cvb-card-items', 'cvb-img-shape-group': 'cvb-img-shape-group', 'cvb-desc-number': 'cvb-desc-number', 'cvb-layer-list': 'cvb-layer-list', 'cvbsel-scope': 'cvbsel-scope', 'prop-hint': '.prop-section[data-sec="content"] .prop-hint' },   /* 승격 묶음(promo-bridge kit2 09fd49ce · 새 시안 9ac5079) — 카드 목록 = 첫 줄(cvb-cards-head) 덩이째 · 카드 견본 줄 = exc skip · 잃음 2차(promo-bridge-lost-2 42e0141c · 새 rid 카탈로그 358cc6f) — 층 목록(prop-canvas.js:80-83) · 고름 범위·안내(prop-simple-card.js:165-166) 되살림 */   /* 형제 꼴(#cvbsel-scope ~) 은 범위 칩이 먼저 줄로 떠나면 못 찾아 안내 글이 rest 에서 버려짐(ⓛ 31 card) */
        'special:Icon': { 'cvb-icon-color-pick:0-0': ['.prop-color-swatch:has([id="cvb-icon-color-pick"])', 'cvb-icon-color-hex'], 'cvb-iconbg-pick:0-0': ['.prop-color-swatch:has([id="cvb-iconbg-pick"])', 'cvb-iconbg-hex'], 'cvb-iconbg-transparent-btn:0-0': 'cvb-iconbg-transparent-btn' },
        'special:Card': { 'cvb-title-color-pick:0-0': '.prop-color-field:has([id="cvb-title-color-pick"])', 'cvb-desc-color-pick:0-0': '.prop-color-field:has([id="cvb-desc-color-pick"])', 'cvbsel-size:0-0': 'cvbsel-size', 'cvbsel-bg:0-0': ['.prop-color-swatch:has([id="cvbsel-bg-pick"])', 'cvbsel-bg-hex'], 'cvbsel-img-add:0-0': 'cvbsel-img-add', 'cvbsel-fit': 'cvbsel-fit', 'cvbsel-img-del:0-0': 'cvbsel-img-del' },   /* 잃음 2차(promo-bridge-lost-2 42e0141c · 새 rid 카탈로그 358cc6f) — 고른 카드 판 칸(prop-simple-card.js:168-177) 되살림 */
        'special:Label': { 'cvb-text-bg-swatch:0-0': 'cvb-text-bg-raw', 'cvb-text-bg-top-swatch': 'cvb-text-bg-top-swatch' },
        layout: { 'dimensions:0-0': 'cvb-w', 'dimensions:0-1': 'cvb-h', 'dimensions:end': 'cvb-ratio', 'exclude-padding:0-0': 'cvb-fullbleed-toggle', 'gap-1:0-0': 'cvb-gap-number', 'indiv-pad': 'cvb-padx-number', 'cvb-imgbg-toggle:0-0': 'cvb-imgbg-toggle', 'cvb-imgbg-toggle:end': '.prop-color-swatch:has([id="cvb-imgbg-color"])', 'cvb-imgbg-toggle:end2': 'cvb-imgbg-clear', 'cvb-tvoffset-number:0-0': 'cvb-tvoffset-number', 'cvb-tvoffset-number:0-1': 'cvb-align-group' /* 승격 묶음(promo-bridge kit2 09fd49ce · 새 시안 9ac5079) — 글 정렬 = 세로 자리 줄 둘째 칸(«Text Align») */, 'grid-picker:0-0': '[data-grid-picker="cvb-grid"]', 'cvb-img-ratio:0-0': 'cvb-img-ratio', 'cvb-img-ratio:end': 'cvb-img-ratio-reset', 'cvb-label-mode:0-0': 'cvb-label-mode-group', 'cvb-label-pos:0-0': 'cvb-label-pos-group' },
        typography: { 'font:0-0': 'cvb-title-font-picker', 'weight-size:0-0': 'cvb-title-font-weight', 'weight-size:0-1': 'cvb-title-number' },   /* 승격 묶음(promo-bridge kit2 09fd49ce · 새 시안 9ac5079) — 정렬(cvb-align-group) → layout cvb-tvoffset-number:0-1 */
        /* 그라데이션 강도·시작 = 앱 줄이 보일 때만(display:flex) 잡음 — 단색·Even 에선 일 안 하는 칸이라 빈 칸 */
        fill: { 'color-top:0-0': 'cvb-text-area-controls', 'color-top:end': 'cvb-textbg-fill-eye', 'color-top:end2': 'cvb-textbg-fill-remove',   /* 승격 묶음(promo-bridge kit2 09fd49ce · 새 시안 9ac5079) — color → color-top(눈·− 산 칸) */
          'card-grad-dir:0-0': '.cvb-grad-preset[data-graddir="180"]:not([data-grad-strong])', 'card-grad-dir:0-1': '.cvb-grad-preset[data-graddir="0"]', 'card-grad-dir:0-2': '.cvb-grad-preset[data-grad-strong]', 'card-grad-dir:0-3': '.cvb-grad-preset[data-graddir=""]',
          'card-grad-op:0-0': '[id="cvb-grad-op-row"][style*="flex"] [id="cvb-grad-op-slider"]', 'card-grad-op:0-1': '[id="cvb-grad-op-row"][style*="flex"] [id="cvb-grad-op-number"]',
          'card-grad-stop:0-0': '[id="cvb-grad-stop-row"][style*="flex"] [id="cvb-grad-stop-slider"]', 'card-grad-stop:0-1': '[id="cvb-grad-stop-row"][style*="flex"] [id="cvb-grad-stop-number"]',
          'cvbsel-text:0-0': 'cvbsel-text-hex', 'cvbsel-text:end': 'cvbsel-fill-eye', 'cvbsel-text:end2': 'cvbsel-fill-remove' },   /* 고른 카드 판 글자색(prop-simple-card.js:170) — fill@dev34 31 줄(카탈로그 af20ae2) */
        stroke: { 'stroke-color:0-0': 'cvbsel-border-hex', 'stroke-weight:0-0': 'cvbsel-border-w' },   /* 고른 카드 판 선(prop-simple-card.js:172) — stroke@dev30 31 줄 */
      },
      exc: {
        position: { unskip: ['rotation'] },   /* 묶음 공통 skip rotation 에서 31 만 풂(층 꼴 회전 줄 · 잃음 2차(promo-bridge-lost-2 42e0141c · 새 rid 카탈로그 358cc6f)) */
        content: { skip: ['cvb-card-cell-bg', 'cvb-card-img-btn', 'cvb-card-0-lead', 'cvb-card-border-color', 'cvb-card-text-head'] },   /* 카드 견본 줄 = 첫 줄이 카드 목록 덩이째 받음 */   /* 묶음 공통 skip rotation(회전 없는 블럭)에서 31 만 풂 — 카드 묶음에서 앱 회전 줄이 있는 블럭은 31 뿐(prop-canvas.js rot) */
        layout: { skip: ['clip-content'] },
        typography: { skip: ['text-style', 'line-height'] },
        /* 칸이 표준 줄로 나간 뒤 라벨만 남는 앱 줄 걷음 */
        fill: { skip: FILL_NONE, stateWhy: { 'card-grad-op:0-0': 'Available with the dark gradient', 'card-grad-op:0-1': 'Available with the dark gradient', 'card-grad-stop:0-0': 'Available with a linear gradient', 'card-grad-stop:0-1': 'Available with a linear gradient' }, drop: ['[data-slot-kind="card-overlay"] > .prop-row:not([id]):not(:has(input, button))', '[id="cvb-grad-op-row"]:not(:has(input))', '[id="cvb-grad-stop-row"]:not(:has(input))'] },
        effects: { skip: ['*'] }, selection: { skip: ['*'] },
        'special:Card': { drop: ['.prop-std-rest > .cvb-text-area-dim:not(:has(input, select, button))', '.prop-std-rest > .prop-color-row:not(:has(input, select, button))', '.prop-std-rest > .prop-color-row:not(:has(input, select, button)):has(> .prop-label[title="Icon color"])', '.prop-std-rest > .prop-color-row:not(:has(input, select, button)):has(> .prop-label[title="Icon fill"])', '.prop-std-rest > [data-own="special:Card"]:not(:has(input, select, button))'] },   /* S169(지디 270101 · 탑-b u40685) — Card fill = 견본째+hex 옮김(맨 input 만 옮기면 absolute inset 0 이 제 견본 밖으로 새어 Title size 자리를 덮음 · editor-props.css:608) · 남는 이름표만 줄(prop-simple-card.js:136 .prop-color-row) drop · 같은 뿌리 넷(지디 GO · 탑-b u40687) = Icon color·Icon fill(:398·406 · 블럭 판 rest 직속 줄 · drop 은 첫 맞음 하나라 줄마다 한 항목) · Title·Description color = colorFieldHTML 칸 덩이(.prop-color-field = 견본+hex · 설명 꺼진 판 흐림·까닭 title 도 이 덩이 · prop-simple-card.js:596) 통째 · 남는 이름표 줄 둘 = [data-own=special:Card] 덩이 통째 drop */
      } },
    { sel: '.coupon-block', p: 'cpn', block: '40', compDoc: 'section-component-40@main',   /* 옛 패널 6 표준(카탈로그 5a83a34) · 앱 id 넷(cpn-ratio-note·cpn-slot-hint·cpn-slot-list·cpn-stub-field)·고르개(cpn-preset·cpn-preset-reapply) = f7 앱 몫(깃발 card 켬만) */
      sec: { template: TPL, fill: { 'color:0-0': 'cpn-fill-box' },
        layout: { 'dimensions:0-0': 'cpn-width-number', 'dimensions:0-1': 'cpn-height-auto', 'dimensions:end': 'cpn-ratio', 'cpn-ratio-hint:0-0': 'cpn-ratio-note' },
        kind: { 'cpn-preset:0-0': 'cpn-preset', 'cpn-preset:end': 'cpn-preset-reapply' },   /* 지디 판 ① 칩 다섯 → 고르개 + ↻ */
        content: { 'cpn-slot-hint:0-0': 'cpn-slot-hint', 'cpn-slot-list': 'cpn-slot-list' },   /* 칸 다섯 줄 + 열린 칸 몸 = 목록 통째(줄 통째 · 판 ③ 누른 줄 아래 = 앱 몫) */
        'special:Coupon': { 'cpn-stub-color:0-0': 'cpn-stub-field' },   /* 스텁 색 = 부위 색 → Component(판 ②) */
      },
      exc: {
        fill: { skip: FILL_NONE },
        typography: { skip: ['*'] }, effects: { skip: ['*'] }, selection: { skip: ['*'] },
      } },
  ],
};
