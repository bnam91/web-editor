/* _section-spec.js — 우측 속성 패널 «절 순서·제목»의 유일한 정본. (right-panel-unify U0, 2026-11-13)
 *
 * ★모든 블록 패널은 js/props/_panel-frame.js 의 sec()/renderPanel() 로 절을 등록하고,
 *   renderPanel 이 이 순서로 줄 세운다. 해당 없는 절은 «숨김»이지 자리 이동이 아니다 ⇒ 어느 패널이든 순서는 이 표의 부분열.
 * ★테스트·문서가 이 파일을 직접 읽는다(tests/unit/panel-frame.test.mjs · tests/dom/panel-section-gate.dom.spec.js ·
 *   docs/styleguide-panel.html) — ⛔순서표를 다른 곳에 베끼지 마라(두 벌은 조용히 갈라진다).
 * ★제목 = 영어 Title Case 1~2단어(Figma 명명) · 단어 = 「Abc」 또는 약어 2~4자(QA·FAQ·3D·SVG·CTA) ·
 *   한글·괄호·기호 없음 · 개수 접미는 「Cards 3」 꼴.
 *   (현빈 2026-11-13 Q1 정정 — 처음 확정한 «한글»을 뒤집었다.)
 *   stroke = «Stroke» 한 절 — 블록 테두리와 글자 윤곽선(text·sticker)이 같은 절 안 «행»이다(하위 제목 없음).
 * ★special 은 블록 고유 절 — 제목을 sec() 호출부가 준다(같은 규칙 · 선언순).
 * ⛔이 파일에는 색·px 리터럴 0 (scripts/check-design-tokens.sh 신규 층 하드게이트).
 */
export const SECTION_ORDER = Object.freeze([
  'kind', 'content', 'position', 'size', 'layout', 'padding', 'fill',
  'stroke', 'appearance', 'typography', 'selection', 'effects', 'special', 'gif', 'template', 'export',   // selection = 섹션 «Selection Colors»(현빈 261123 섹션 보강 · Figma 꼴 · 지디 261123 Title Case)   // ★정본 v1 전체(지디 승인 · P-2): Kind → Content → Position → Layout(size·layout·padding) → Fill → Stroke → Appearance → Typography → Selection Colors → Effects → GIF → Templates → Export → [Special]   // ★공용 S5(탑 · g1#18): special 을 template 앞으로 = … Effects → GIF → [Special] → Templates → Export
]);
/** 절 정렬 수 — 틀 정렬·게이트 판정이 이 한 자리를 쓴다(부르는 쪽 시그니처 그대로).
 *  ★정본 v1.2(지디 120+333 판정 ⓐ 261201): … Effects → [Special] → Templates → Export(GIF 단추 포함) — 옛 v1/v1.1 «special:GIF = Effects 바로 뒤» 예외 걷음(GIF 가 Export 절로 감) */
export function sectionRank(order, key, title) { return order.indexOf(key); }   // title = 옛 부르는 쪽 시그니처(안 씀)
const PAD_BEFORE_LAYOUT = Object.freeze({ before: Object.freeze([Object.freeze(['padding', 'layout'])]), why: 'Layout 묶음 = Dimensions → Padding → 고유 줄 → Gap(layout_v1.31 L4)' });
/** 패널별 순서 예외 — { 패널 이름: { first: [맨 앞으로 올릴 key…], why } }. ⛔드물게 · 예외는 «이 표 한 자리»
 *  (renderPanel({ panel }) 와 시험 _panel-sections.js 가 sectionOrderFor 로 읽는다 — 렌더러·시험에 순서를 따로 박지 마라).
 *  section = Layout 묶음 안 Alignment 가 Size 위(텍스트와 같은 꼴) — ★11-18 D5 «섹션만 Fill 맨 앞»은 현빈 261123 «섹션도 예외없이 일단 layout 다음 fill»로 걷었다. */
export const SECTION_ORDER_EXCEPT = Object.freeze({
  section: Object.freeze({ before: Object.freeze([Object.freeze(['layout', 'size'])]), why: '현빈 261123 «섹션도 예외없이 일단 layout 다음 fill»(11-18 D5 «Fill 맨 앞» 걷음) · 섹션 보강(v117a) — Layout 묶음 안 Alignment(layout)가 Size 위(텍스트와 같은 꼴)' }),
  /* before = [[옮길 key, 이 key 바로 앞]] */
  text: Object.freeze({ before: Object.freeze([Object.freeze(['layout', 'size'])]), why: '현빈 261120(재설계 v5 · Q21 텍스트만) — 가로 정렬(Layout)이 Size 위' }),
  frame: Object.freeze({ before: Object.freeze([Object.freeze(['layout', 'size'])]), why: '366 L(탑 판정 ㉡ · ④ · 표준절 live 58224a7 상태 28) — 프레임 Layout 묶음 = Alignment(layout) → Dimensions(size) · prop-frame panel(옛 lead 와 같은 차례)' }),
  itext: Object.freeze({ before: Object.freeze([Object.freeze(['padding', 'layout'])]), why: '366 T(탑 정함 · 8910 표준 덤프) — 아이콘텍스트 Layout 묶음 = Dimensions → Padding → 고유 줄(방향·아이콘 Y·간격) · 범위 옵트인(itext+std)에서만 부름' }),
  grid: PAD_BEFORE_LAYOUT,   // layout_v1.31 L4(대성 DESIGN-②-grid §5 · D8) — 옛 그리드 Layout 묶음 = Dimensions → Padding → 피커 → Gap · prop-grid 가 panel: 'grid' 넘길 때만(그 전 손 0)
  padBeforeLayout: PAD_BEFORE_LAYOUT,   // 31 카드 · 41 문서 · 44 월계수 · 46 방사형 — «Exclude padding» 이 Layout 묶음 맨 끝에 서던 것(495 · 지디 261213)
  liner: Object.freeze({ before: Object.freeze([Object.freeze(['layout', 'size'])]), why: '★정정(지디 261209 · 현빈 11972/11977 «Typography 만 Fill 위로» · 8910 live 13) — 라이너 = Position › Layout › Typography › Fill › Stroke › Appearance › Effects = 텍스트와 같은 표 + 표준 +std(typography→fill 앞) · 옛 132 stdKeep(정본 v1.2 그대로) 걷음 · 덧붙는 Curve·Stroke 절 = placeTextPanelSection 이 그려진 판 data-order 로 끼움' }),
  page: Object.freeze({ before: Object.freeze([Object.freeze(['special', 'export'])]), why: '현빈 16:42 ⑧ 섹션 Export 와 같은 자리 = 레이아웃 가이드 아래' }),   // 탑 261126 공용 물음 ⑧ 답 OK(이 한 줄만 · W4 손)
});
/** 그 패널의 절 순서 — 예외가 없으면 SECTION_ORDER 그대로. */
/* ★366 갈래 T(현빈 12581 · 지디 261206 · 8910 typography_v1.11) — 표준 절 순서 = typography 가 fill 바로 앞. 이름 꼬리 '+std'(빈 패널 = 'std') 로 옵트인 · 렌더러가 범위 블럭에만 붙인다(_panel-frame renderPanel) */
const STD_ORDER_BEFORE = Object.freeze([Object.freeze(['typography', 'fill'])]);
export function sectionOrderFor(panel) {
  const m = /^(.*?)\+?std$/.exec(panel || '');
  if (m) { const o = [...sectionOrderFor(m[1])]; for (const [k, at] of STD_ORDER_BEFORE) { o.splice(o.indexOf(k), 1); o.splice(o.indexOf(at), 0, k); } return Object.freeze(o); }
  const x = panel ? SECTION_ORDER_EXCEPT[panel] : null;
  if (!x) return SECTION_ORDER;
  const first = x.first || [];
  const o = [...first, ...SECTION_ORDER.filter((k) => !first.includes(k))];
  for (const [k, at] of x.before || []) { o.splice(o.indexOf(k), 1); o.splice(o.indexOf(at), 0, k); }
  return Object.freeze(o);
}

/** ★절별 기본 항목(현빈 G 261123 · 레드팀 2차 ② · 태양 PLAN-ds-parts-state-261123 §4b 표 그대로) — 절 key → 부품(data-part) 목록.
 *  부품 이름 = PLAN §2 «부품 이름 한 벌»(row·number·slider·toggle·select·color·tip·align-group·chain·end-slot·fx-card·rot). Kind·Content·[Special] 은 블럭마다 달라 «제외».
 *  지금 읽는 자 = tools/panel-parts(카탈로그 판정기 · 기본 대비 빠짐/남음) · 다음 = §4 fromSpec(태양). 값 = 목표 꼴(데이터만 · 그리는 코드 무변).
 *  결정 거리(PLAN §7): Layout W/H · Typography 크기의 기본이 number 냐 slider 냐 — 지금은 number. */
export const SECTION_DEFAULTS = Object.freeze({
  position: Object.freeze(['align-group', 'number', 'rot']),
  layout: Object.freeze(['number', 'chain']),
  fill: Object.freeze(['end-slot', 'color']),
  stroke: Object.freeze(['end-slot', 'color', 'number', 'select']),
  appearance: Object.freeze(['slider', 'number', 'check']),   // 보이기 = check(현빈 261123 · 태양 §2c — 옛 toggle)
  effects: Object.freeze(['end-slot', 'fx-card']),
  typography: Object.freeze(['select', 'number', 'align-group']),
});
export const PART_NAMES = Object.freeze(['row', 'number', 'slider', 'check', 'select', 'color', 'tip', 'align-group', 'chain', 'end-slot', 'fx-card', 'rot']);
export const SECTION_TITLE = Object.freeze({
  kind: 'Type',
  content: 'Content',
  position: 'Position',
  size: 'Size',
  layout: 'Layout',
  padding: 'Padding',
  appearance: 'Appearance',
  typography: 'Typography',
  fill: 'Fill',
  stroke: 'Stroke',
  effects: 'Effects',
  selection: 'Selection Colors',
  gif: 'GIF',   // 현빈 12765 Q2 · 시안 gif_v1.3 — 어드민 애니 단추 절(Export 절 → Design 탭 표준 GIF 절 · 차례 Effects → [Special] → GIF → Templates → Export)
  export: 'Export',
  template: 'Templates',   // 현빈 261126 16:42 ⑯ «Templates 뒤에 s» — 정본 v1 순서 «Effects → GIF → Templates»(현빈 261122) 낱말 그대로
});

/** 절 제목 규칙 — 단어(Title Case 「Abc」 또는 약어 [A-Z0-9]{2,4}) 1~2개 + 선택 개수 접미(「Cards 3」). 한글·괄호·기호면 거짓. */
export function isValidSectionTitle(t) {
  return typeof t === 'string' && /^(?:[A-Z][a-z]+|[A-Z0-9]{2,4})( (?:[A-Z][a-z]+|[A-Z0-9]{2,4}))?( \d+)?$/.test(t);
}

/* ── 소유 규칙(OWNERSHIP) — «이 속성은 이 절에 산다». (U0 · 지디 2026-11-13)
 * ★왜: renderPanel 이 SECTION_ORDER 로 «정렬해 주므로» 이관된 패널은 순서 위반을 낼 수 없다.
 *   진짜 위험은 속성을 엉뚱한 절에 넣는 것 ⇒ 게이트(tests/dom/panel-section-gate)가 절 안 input/select/button/textarea 를
 *   controlIdent() 로 단어열로 만들고(id · data-* · «색이다» 표식) 이 표로 «있어야 할 절»을 정해, 다른 절이면 빨강.
 * ★class 는 안 본다 — `.prop-color-hex` 가 «작은 글칸 껍데기»로도 쓰여(iconify 프리셋 이름칸 등) class 로 재면 색 아닌 칸이 fill 로 간다.
 *   «색이다»는 input[type=color] 이거나 그 짝(같은 .prop-color-field 안 · 바로 앞 형제가 색 칸)일 때만(readPanel 이 잰다).
 * ★위에서부터 첫 일치가 이긴다. 'a+b' = 두 단어 다 · 'pad*' = 그 접두 단어 · '*rule' = 그 접미 단어. 어느 줄에도 안 걸리면 판정 밖(null).
 * ★Content 절 안 반복 항목 카드([data-sec-item] · .prop-cell-card · [data-card-index] — simple-card #cvb-card-items 의 .cvb-card-item) 속 컨트롤은 판정 밖(한 항목의 색·크기·글이 한 몸 — §3-2).
 *   카드가 다른 절에 있으면 여전히 판정한다(tests/dom/_panel-sections.js judgePanel).
 * ⛔애매한 컨트롤은 표를 비틀지 말고 OWNERSHIP_EXEMPT(id) 또는 OWNERSHIP_EXEMPT_SCOPES(그릇 id — 그 «안»만)에 까닭과 함께 뺀다. */
export const OWNERSHIP = Object.freeze([
  [['export'], 'export'],   // 내보내기 설정(sec-export-width · page-export-width) — 폭·색 단어보다 먼저
  [['border+color', 'stroke+color', '*rule', 'line+color', 'line+width', 'edge+preset'], 'stroke'],   // edge+preset = 표 변 고르개 단추(data-edge-preset «outer-y» · _stroke-section.js:227) — 낱말 y 로 position 오판 막음(f8 EST-G1 · 지디 261220)   // *rule = 그리드 「칸 사이 줄」 · line+color/width = 선 색·두께(rdl-line-* · tbl-line-*)
  // ⚠️그리드 「줄」(글줄)도 line 이지만 #grd-line-body 그릇 안이라 판정 밖(OWNERSHIP_EXEMPT_SCOPES) — 글줄 색이 stroke 로 오판되지 않는다
  [['radius'], 'appearance'],
  [['pad*'], 'padding'],
  [['shadow', 'glow'], 'effects'],
  // 'a>b' = a 바로 뒤 b. 글 부위 단어 바로 뒤 size = 글자 크기(stb-title-size · chb-typo-size · tbl-header-size · grb-pct-size · cpn-slot-size)
  [['font', 'letter', 'line+height', 'title>size', 'desc>size', 'typo>size', 'header>size', 'pct>size', 'label>size', 'slot>size', 'dot>size'], 'typography'],   // dot>size = 점 찍기 지름(${p}-dot-size) · 텍스트 패널 글자 크기는 OWNERSHIP_ID_STEM 'txt-size'
  [['border', 'stroke'], 'stroke'],
  [['color', 'colour', 'fill', 'bg'], 'fill'],
  [['rotate', 'rotation', 'x', 'y'], 'position'],
  [['width', 'height', 'size'], 'size'],
]);
/** 판정 제외 — { 색/컨트롤 id: '까닭' }. 색 칸(input[type=color]) id 를 적으면 그 짝(hex·alpha)도 같이 빠진다(readPanel pairId). */
export const OWNERSHIP_EXEMPT = Object.freeze({
  'stk-coin-face-color': '코인 앞면 금속색 — 재질=custom 옆 special «Coin» 절에 일부러 둔다(U5)',
  'stk-coin-side-color': '코인 옆면 금속색 — 재질=custom 옆 special «Coin» 절에 일부러 둔다(U5)',
});
/** 꼴로는 못 가르는 id 줄기 → { 줄기: [절 key, 까닭] }. id 가 「줄기」 이거나 「줄기-」로 시작하면 이 절. ⛔드물게 — 규칙이 먼저다. */
export const OWNERSHIP_ID_STEM = Object.freeze({
  'tbl-size': ['typography', '표 글자 크기(prop-table applySize → table.style.fontSize) — 접두 바로 뒤 size 라 «블록 크기»와 꼴이 같다'],
  /* ★기대 바뀜(⑥ F6-b dd036621f · 13590 «블럭 전용 칸 = Component») — 부위 색 셋 = Component special «Card»(prop-infocard.js:75 sec(_f6 ? 'special' : 'selection', …, { title: 'Card' })) · 옛 A11 = selection */
  'ifc-accent': ['special:Card', '인포카드 부위 색(F6-b dd036621f · 13590 · 옛 A11 지디 261129 selection) — 색 칸이라 꼴로는 fill 로 읽힌다'],
  'ifc-text': ['special:Card', '인포카드 부위 색(F6-b dd036621f · 13590 — 위와 같음)'],
  'ifc-sub': ['special:Card', '인포카드 부위 색(F6-b dd036621f · 13590 — 위와 같음)'],
  'sec-txt': ['selection', '섹션 «Selection Colors» 글자 색(sec-txt-<타입>) — 색 칸이라 꼴로는 fill 로 읽힌다(섹션 보강 · 현빈 261123)'],
  'cmp-tfont-size': ['typography', '비교표 제목 글자 크기(std128 W5 dd689d78f · 공용 Typography 빌더 · 키 titleFont) — 부위 단어 tfont 가 «font» 낱말과 안 맞아 «블록 크기»로 읽혔다'],
  'cmp-rfont-size': ['content', '비교표 행(둘째) 글자 크기 = Component Content 끝(C7 13320 · 13073 T1 · 9fcb70dfa · 옛 std128 W5 dd689d78f = typography) — 부위 단어 rfont 가 «font» 낱말과 안 맞아 «블록 크기»로 읽혔다'],
  /* ★C7 13320(현빈 «블럭 전용 칸 = Component» · 지디) — 옮긴 칸 = 지금 자리(칸 id·키 무변 · fill G1 33 줄 · /tmp/탑-fill-g1-violations.txt) */
  'tbl-header-size': ['special:Header', '표 헤더(둘째) 글자 크기 = Component special «Header»(#217·#218 Header 절로 옮김 · 옛 C7 13320 Column Colors · 2dea6bdaa)'],
  /* ★#217·#218(지디 판 · prop-table.js Header 절) — 머리줄 배경·글자 색·글꼴 = 그 절 · 색 칸이라 꼴로는 fill · font 는 typography 로 읽힌다(f8 EST-G1 · 지디 261220) */
  'tbl-header-bg': ['special:Header', '표 머리줄 배경색(-color·-hex·-alpha) = special «Header»(#217·#218)'],
  'tbl-header-text': ['special:Header', '표 머리줄 글자색(-color·-hex·-alpha) = special «Header»(#217·#218)'],
  'tbl-header-font': ['special:Header', '표 머리줄 글꼴 = special «Header»(#217·#218)'],
  'cvb-imgbg': ['layout', '카드 «Image background» 줄 끝 견본(cvb-imgbg-color · #243) = Layout 줄 끝(지디·샤샤 261216 · rp-243-img-backdrop-color ①) — 색 칸이라 꼴로는 fill'],
  'grb-pct-size': ['content', '그래프 숫자(둘째) 글자 크기 = Component Content 끝(C7 13320 · 13073 T1 · c638f8012)'],
  'stb-desc-size': ['content', '스텝 설명(둘째) 글자 크기 = Component Content 끝(C7 13320 · 13073 T1 · 6c7ecad10)'],
  'cvb-text-bg': ['special:Label', '카드 «라벨 배경»·«상단 라벨 배경»(cvb-text-bg-* · -top-*) = Component(C7 13320 · ac7fb0178)'],
  /* 비교표 칼럼 색 넷 × 칼럼 c0~c7 — shortcut: 8 = comparison-block.js CMP_COLS_MAX 를 손으로 맞춤, 그 상한이 바뀌면 여기도 */
  ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => ['HdBg', 'HdText', 'Bg', 'Text'].map((f) => [`cmp-c${i}${f}`, ['special:Column Colors', '비교표 칼럼 색(헤더 배경·헤더 글자·배경·텍스트) = Component(C7 13320 · ac7fb0178)']]))),
  'lg-size': ['typography', '09 태그 묶음 글자 크기(공용 Typography 빌더 p:\'lg\' → lg-size-number · C8b 13544 49f6a07bc) — txt-size 와 같은 꼴'],
  /* ★기대 바뀜(⑥ F6-b dd036621f · 13590) — 쿠폰 스텁 색 셋(cpn-stub-color·-hex·-alpha) = Component special «Coupon»(prop-coupon.js:204 · f6 켬) — 색 칸이라 꼴로는 fill 로 읽힌다 · 판정 뜻 그대로(지금 자리 = 맞는 자리) */
  'cpn-stub': ['special:Coupon', '쿠폰 스텁 색(cpn-stub-*) = Component special «Coupon»(F6-b dd036621f · 13590) — 색 칸이라 꼴로는 fill 로 읽힌다'],
  'qt-markcol': ['special:Marks', '인용구 부호 색(qt-markcol-*) = Component Marks(C8b 13540 ⑤ · prop-quote.js) — 색 칸이라 꼴로는 fill 로 읽힌다'],
  /* ★기대 바뀜(C8b d141b92f8 · 현빈 13540 ② · 라이너 외곽선 = Design 표준 Stroke 절 — 색·hex·굵기 셋 lnr-outline-{color,hex,width}) — 꼴로는 fill·size 로 읽힌다 · 지금 자리 = 맞는 자리 */
  'lnr-outline': ['stroke', '라이너 외곽선(lnr-outline-*) = Design 표준 Stroke 절(C8b d141b92f8 · 13540 ②) — 색·굵기 단어라 꼴로는 fill·size 로 읽힌다'],
  'txt-size': ['typography', '텍스트 글자 크기(공용 Typography 빌더 p:\'txt\' → txt-size-number) — 접두 txt 에 글 부위 단어가 없어 «블록 크기»와 꼴이 같다'],
});
/** ★0.9.14 S0-6 — 묶음 ①~⑦ 패널 id 접두 → [묶음, 패널 파일]. 판정(ownerOf)은 안 읽는다(표지만 · 접두로 절을 정하면 그 블럭 칸이 한 절로 몰림) —
 *  묶음이 «꼴로는 못 가르는 칸»을 찾으면 위 OWNERSHIP_ID_STEM 에 그 칸 줄기를 따로 넣는다. */
export const OWNERSHIP_ID_PREFIX = Object.freeze({
  ss: ['f1', 'prop-frame'], bzf: ['f1', 'prop-frame-buzz'],
  grd: ['f2', 'prop-grid'],
  asset: ['f3', 'prop-asset'], vtrim: ['f3', 'asset-video-trim'], icb: ['f3', 'prop-icon-circle'], icn: ['f3', 'prop-iconify'], mkp: ['f3', 'prop-mockup'], joker: ['f3', 'prop-joker'],
  shape: ['f4', 'prop-shape'], vb: ['f4', 'prop-vector'], grad: ['f4', 'prop-gradient'], dvd: ['f4', 'prop-divider'], gap: ['f4', 'prop-gap'],
  stk: ['f5', 'prop-sticker(-coin·-arrow·-count·-glow)'], annot: ['f5', 'prop-annotation'], zm: ['f5', 'prop-zoom'],
  tbl: ['f6', 'prop-table'], tblc: ['f6', 'prop-table-cell'], cmp: ['f6', 'prop-comparison'], cmpc: ['f6', 'prop-comparison'], cvb: ['f6', 'prop-simple-card · prop-canvas'], cvbsel: ['f6', 'prop-simple-card'],
  ifc: ['f6', 'prop-infocard'], icd: ['f6', 'prop-innercard'], cpn: ['f6', 'prop-coupon'], grb: ['f6', 'prop-graph'], rdl: ['f6', 'prop-radial'], stb: ['f6', 'prop-step'], lrl: ['f6', 'prop-laurel'],
  chb: ['f6', 'prop-chat'], lg: ['f6', 'prop-label-group'], qt: ['f6', 'prop-quote'], bn2: ['f6', 'prop-banner02'], mdl: ['f6', 'prop-modal'], crt: ['f6', 'prop-cert'], sld: ['f6', 'prop-slide'], brg: ['f6', 'prop-bridge'], qa: ['f6', 'prop-qa'],
});   // ⑦ 새 그리드 = prop-frame(ss) 안 호스트·칸 패널 — 접두 따로 없음
/** 줄임 단어 → 뜻 단어. ★id 의 «첫 단어»(블록 접두 — 스티커 stk-·…)에는 안 건다: stk-t-STK-c-color 의 둘째 stk 만 stroke. */
export const OWNERSHIP_ALIAS = Object.freeze({ stk: 'stroke', sh: 'shadow', bc: 'stroke', bdc: 'stroke', shc: 'shadow' });   // bc·bdc = 테두리 색(mdl-bc-* · zm-bdc-*) · shc = 효과 색(zm-shc-*)
/** 판정 제외 그릇 — { 그릇 id: { sec, why } }. 그 그릇 «안»의 컨트롤만 뺀다(같은 컨트롤이 그릇 밖이면 판정한다).
 *  sec = 그 그릇이 «있어야 할 절»(null = 어느 절이든). 그릇이 다른 절에 있으면 그 안 컨트롤도 판정한다.
 *  그리드 하위 접기 몸통: 한 칸·한 줄·칸 사이 줄 스코프의 색·테두리·여백이 한 몸통에 섞여 사는 것이 설계다(§4-1 · U1). */
export const OWNERSHIP_EXEMPT_SCOPES = Object.freeze({
  'grd-cell-body': { sec: null, why: '그리드 「칸 꾸미기」 하위 접기 — 이 칸의 배경·테두리·여백이 한 몸통' },
  'grd-line-body': { sec: null, why: '그리드 「줄 꾸미기」 하위 접기 — 이 글줄의 글자·채움·테두리가 한 몸통' },
  'grd-rule-body': { sec: null, why: '그리드 「칸 사이 줄」 하위 접기 — 줄 굵기·들임·색이 한 몸통' },
  'grd-cellall-body': { sec: 'content', why: '그리드 「칸 꾸미기 · 모든 칸」 — 모든 칸의 배경·테두리·여백이 한 몸통(Content 안)' },
  'grd-img-section': { sec: 'content', why: '그리드 그림 묶음 — 칸 그림의 크기·모양·여백이 한 몸통(Content 안 · U1 이 그릇 id 를 단다)' },
  'grd-bbg-section': { sec: 'fill', why: '그리드 블럭 배경 — 배경 상자 자기 여백·모서리가 배경과 한 몸(Fill 안)' },
});

/** 컨트롤 → 판정 단어열. c = { id, type, data: [[이름, 값]…], pairedColor }. ⛔class 는 받아도 안 쓴다(위 머리말). */
export function controlIdent(c) {
  return [c.id || '', ...(c.data || []).map(([n, v]) => `${n} ${v}`), (c.type === 'color' || c.pairedColor) ? 'color' : ''].join(' ').trim();
}

export function controlWords(s) {
  return String(s).replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}
/** 컨트롤 식별 문자열(id·class·data-*) → 있어야 할 절 key, 모르면 null. */
export function ownerOf(ident) {
  const id0 = String(ident).trim().split(/\s+/)[0] || '';
  for (const [stem, [key]] of Object.entries(OWNERSHIP_ID_STEM)) if (id0 === stem || id0.startsWith(stem + '-')) return key;
  const w = controlWords(ident).map((x, i) => (i > 0 && OWNERSHIP_ALIAS[x]) || x);
  const has = (p) => (p.endsWith('*') ? w.some((x) => x.startsWith(p.slice(0, -1)))
    : p.startsWith('*') ? w.some((x) => x.endsWith(p.slice(1)))
    : p.includes('>') ? w.some((x, i) => x === p.split('>')[0] && w[i + 1] === p.split('>')[1])
    : p.split('+').every((q) => w.includes(q)));
  for (const [pats, key] of OWNERSHIP) if (pats.some(has)) return key;
  return null;
}

/** 컨트롤 → 있어야 할 절. ★명시 덮어쓰기: 컨트롤(또는 같은 절 안 조상 줄)의 data-own="<절 key>" 가 있으면 그 key —
 *  «건너뛰기»가 아니라 «그 절이어야 한다»로 여전히 판정한다. 드물게 · 호출부에 까닭 주석 필수(DESIGN_SYSTEM §11-A).
 *  예: 방사형 배치 반지름(rdl-radius) = 원 배치의 크기 → Layout(모서리 radius 가 아니다). */
export function ownerOfControl(c) {
  // fxCard = effects-registry 의 카드 목록(#<P>-fx-list · fxSectionParts 의 body) 안 — 카드 안 색·x/y·크기는 전부 그 효과의 것 ⇒ Effects
  return explicitOwnOf(c) ?? (c.fxCard ? 'effects' : ownerOf(controlIdent(c)));
}
/** 명시 덮어쓰기 값(없으면 null). 값 = 절 key(SECTION_ORDER) 또는 블록 고유 절 'special:<제목>'(예 'special:Grid' · 'special:Buzz').
 *  게이트는 그 절이 «이 패널에 실제로 있나»도 잰다 — 오타면 빨강. */
export function explicitOwnOf(c) {
  const own = c.own ?? (c.data || []).find(([n]) => n === 'own')?.[1];
  return own != null && own !== '' ? own : null;
}

/* ★window 로도 낸다 — 정적 import 없이 읽는 DOM 게이트·styleguide 용. Node vm 하네스에는 window 가 없다. */
if (typeof window !== 'undefined') window.__panelSectionSpec = { SECTION_ORDER, SECTION_TITLE, isValidSectionTitle, OWNERSHIP, OWNERSHIP_EXEMPT, OWNERSHIP_EXEMPT_SCOPES, OWNERSHIP_ALIAS, OWNERSHIP_ID_STEM, OWNERSHIP_ID_PREFIX, controlIdent, ownerOf, ownerOfControl, explicitOwnOf };
