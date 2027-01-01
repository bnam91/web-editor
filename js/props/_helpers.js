// 우측 프로퍼티 패널 공통 helper.
// 2026-05-21 신규. RIGHT_PANEL_PROPS.md §4-4 변경 이력 hook 표준 일괄 적용.

/* 흐린데 먹는 칸 0(지디 · typo DIMMED-INPUT-PATHS · DIM-INPUT-GREP) — 집안 흐림 = aria-disabled + title(disabled 0 = 맥 호버 까닭 살림)이라
   글 칸은 Tab·치기로 «보이는 값»이 바뀌었다 → 패널 안 글 칸에 초점이 오면 흐림 안(자기·조상 aria-disabled)이면 readonly · 다시 살면 걷음(우리가 건 것만) · 칸마다 손 0 */
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') document.addEventListener('focusin', (e) => {
  const t = e.target;
  if (!(t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement) || !t.closest?.('#panel-right')) return;
  const dim = !!t.closest('[aria-disabled="true"]');
  if (dim && !t.readOnly) { t.readOnly = true; t.dataset.dimRo = '1'; } else if (!dim && t.dataset.dimRo) { t.readOnly = false; delete t.dataset.dimRo; }
}, true);

/**
 * 「N:M:...」 비율 문자열 → 정규화된 양수 정수 배열(개수=count).
 *   - 구분자: ':' ',' 공백(연속 허용) — `1:1:2` / `1,1,2` / `1 1 2` 모두 동일 결과.
 *   - 부족하면 1로 패딩, 넘치면 자른다(count 초과분 버림).
 *   - 0 이하·NaN인 항목은 걸러진다(음수·0 비율은 의미가 없다).
 * ★prop-table.js `_applyColRatio`의 인라인 파서를 그대로 뽑아온 것(2026-09-04 P0) — 동작 무변경.
 *   테이블·그리드 블록 둘 다 이걸 쓴다(복붙 금지).
 */
export function parseRatio(raw, count, padAvg = false) {
  /* ★Number.isFinite 로 거른다 — !isNaN(Infinity) 는 true 라 «1e999» 같은 입력이 그대로 통과했고,
   *   그 값이 dataset 에 들어가면 JSON 직렬화에서 null 이 돼 «비율이 사라진다». */
  let parts = String(raw || '').split(/[:,\s]+/).filter(Boolean).map(Number).filter(n => Number.isFinite(n) && n > 0);
  /* padAvg — 모자란 열 = 있는 열 평균(표 새 열 · 끌기가 무게를 px 로 남겨도 새 열 ≈ 0 안 됨 · 새 그리드 frame-grid.js 평균 규칙 · 15366 7-3) */
  const pad = padAvg && parts.length ? Math.round(parts.reduce((a, b) => a + b, 0) / parts.length * 10) / 10 : 1;
  while (parts.length < count) parts.push(pad);
  parts = parts.slice(0, count);
  return parts;
}

/* 비율 칸 손입력 문(현빈 결정 11-03) — 열 수만큼 0 보다 큰 숫자가 아니면 null. 빈 칸은 부르는 쪽의 «균등» 뜻이라 여기 안 온다.
   parseRatio 의 패딩·자름은 프로그램 길(패널 밖 호출)만 쓴다. */
export function parseRatioStrict(raw, count) {
  const parts = String(raw ?? '').trim().split(/[:,\s]+/).filter(Boolean).map(Number);
  return parts.length === count && parts.every(n => Number.isFinite(n) && n > 0) ? parts : null;
}
export function noticeRatioRejected(raw, count) {
  window.showToast?.(`⚠️ 「${String(raw).trim().slice(0, 20)}」: 쓸 수 없는 값이에요 — 0 보다 큰 숫자 ${count}개로 적어 주세요(예: ${Array(count).fill(1).join(':')}) · 이전 값으로 되돌렸어요`);
}

/**
 * 슬라이더 + 숫자 인풋 쌍을 표준 패턴으로 묶는다.
 *   - slider mousedown      → pushHistory()        (드래그 시작 직전 체크포인트)
 *   - slider input          → applyFn(v) + 숫자 동기화
 *   - slider change         → scheduleAutoSave()   (드래그 끝)
 *   - number input          → applyFn(clamped v) + 슬라이더 동기화
 *   - number change         → pushHistory() + scheduleAutoSave()
 *
 * applyFn은 "값 반영"만 담당 (DOM/스타일/dataset). pushHistory·scheduleAutoSave는 helper가 처리.
 * 기존 applyFn이 내부에서 scheduleAutoSave를 호출해도 안전 (debounce 중복 호출 OK).
 *
 * @param {HTMLInputElement} slider  range input
 * @param {HTMLInputElement} number  number input
 * @param {(v:number)=>void} applyFn 값 적용 함수
 * @param {object} [opts]
 * @param {number} [opts.min=0]            클램프 하한
 * @param {number} [opts.max=Infinity]     클램프 상한
 * @param {boolean} [opts.autosave=true]   change 시 scheduleAutoSave 호출
 * @param {boolean} [opts.history=true]    mousedown / number-change 시 pushHistory 호출
 * @param {boolean} [opts.allowEmpty=false] 빈 칸이 «미설정» 뜻인 칸 — number change 때 빈 값을 clamp·되쓰기 하지 않는다(applyFn 은 호출부가 capture 로 처리)
 */
export function bindSlider(slider, number, applyFn, opts = {}) {
  if (!slider || !number) return;
  const { min = 0, max = Infinity, autosave = true, history = true, allowEmpty = false } = opts;
  /* #292 소수 step(0.1 등) = 그 자리까지 반올림(step 단위) — parseInt 는 28.1 → 28 로 잘랐다 · 정수 step·step 없음 = 옛 parseInt 그대로 */
  const step = parseFloat(slider.step);
  const dec = Number.isFinite(step) && step > 0 ? (String(slider.step).split('.')[1] || '').length : 0;
  const clamp = (raw) => {
    const v = dec ? Number((Math.round(parseFloat(raw) / step) * step).toFixed(dec)) : parseInt(raw);
    if (Number.isNaN(v)) return min;
    return Math.min(max, Math.max(min, v));
  };

  if (history) slider.addEventListener('mousedown', () => window.pushHistory?.());
  slider.addEventListener('input', () => {
    const v = clamp(slider.value);
    applyFn(v);
    number.value = v;
  });
  /* 끝 표본(mousedown 은 시작 표본 · js/CLAUDE.md «양쪽 끝») — 없으면 다음 패널 편집의 ⌘Z 한 번이 슬라이더까지 같이 푼다 */
  if (history) slider.addEventListener('change', () => window.pushHistory?.());
  if (autosave) slider.addEventListener('change', () => window.scheduleAutoSave?.());

  number.addEventListener('input', () => {
    const v = clamp(number.value);
    applyFn(v);
    slider.value = v;
  });
  number.addEventListener('change', () => {
    if (allowEmpty && String(number.value).trim() === '') { if (history) window.pushHistory?.(); if (autosave) window.scheduleAutoSave?.(); return; }   // 빈 칸 = «미설정» 뜻(알약 둥글기·구분선 너비) — clamp·되쓰기 없이 빈 채로
    number.value = clamp(number.value);   // 칸에 «실제로 먹은» 값을 보인다(30 → 100) — input 때 쓰면 300 치는 도중 3 이 100 으로 튄다
    if (history)  window.pushHistory?.();
    if (autosave) window.scheduleAutoSave?.();
  });
}

/**
 * 4×4 그리드 피커를 «한 곳에서» 만든다.
 * ★이 UI 는 카드(prop-canvas.js:134-166)·심플카드(prop-simple-card.js:451-491)에
 *   이미 «복붙 2벌»로 있었다. 그리드 블록이 세 번째 복붙이 되지 않게 여기로 뺐다
 *   (PLAN-gridblock.md §5 권고). 기존 두 곳은 동작이 검증돼 있어 이번엔 안 건드린다 —
 *   옮기려면 그쪽 회귀 검증이 따로 필요하다.
 *
 * @param {HTMLElement} picker  셀을 채울 빈 컨테이너(.grid-picker)
 * @param {HTMLElement} label   "c × r" 을 쓸 곳(.grid-picker-label)
 * @param {(cols:number, rows:number)=>void} onPick  클릭 시 호출
 * @param {object} [opts]
 * @param {number} [opts.max=4]      격자 한 변
 * @param {number} [opts.maxRows]    행 상한(없으면 max). 행 축이 아직 없으면 1 을 준다.
 * @param {number} [opts.minCols=1]  ★열 하한.
 *   ~~[2026-09-04 · 폐기] 「그리드는 2 다 — 1열은 그리드가 아니고, 누르면 dataset 만 1 이 되고
 *     캔버스는 2칸으로 남아 «어긋난다»(실측)」~~
 *   ★[2026-09-05 · 현빈 지시로 뒤집음 = «정책 변경»] 그리드도 «1» 이다. 폐기 문장의 «어긋남»은
 *     grid-block.js 의 `MIN_COLS=2` 폴백(_gridCols)이 만든 것이었고, 그 상수를 1 로 내리면서
 *     폴백 «조건 자체»가 사라졌다. ⛔이 파일(buildGridPicker)은 한 줄도 안 바뀌었다 —
 *     술어 `alive()` 가 처음부터 minCols 를 그대로 따랐다.
 * @param {{cols:number, rows:number}} [opts.cur] ★«지금» 칸 수. 주면 그 칸을 처음부터 칠하고
 *   마우스가 나가도 '—' 가 아니라 그 값으로 되돌아간다. 안 주면 옛 동작(빈 피커 · '—').
 */
export function buildGridPicker(picker, label, onPick, opts = {}) {
  if (!picker) return;
  const MAX = opts.max || 4;
  const MAXR = opts.maxRows || MAX;
  const MINC = opts.minCols || 1;
  const MINR = opts.minRows || 1;
  /* ★「살아있는 칸인가」는 «술어 하나»에서만 판정한다 — 전엔 렌더·hover·클릭 세 곳에 조건을
   * 따로 적어놨고, hover 만 MINC 를 빠뜨려 «죽은 열 1 칸까지 파랗게 칠해졌다»(적대검수 지적).
   * 같은 판정을 여러 곳에 베끼면 반드시 한 곳이 뒤처진다 — 이 레포가 오늘만 여러 번 당한 패턴이다. */
  const alive = (r, c) => r >= MINR && r <= MAXR && c >= MINC && c <= MAX;
  picker.innerHTML = '';
  /* ★칸 «수»도 상수를 따라간다. 전엔 CSS 가 `grid-template-columns: repeat(4, 1fr)` 로 「한 변 4」를
   * 따로 알고 있었다(그것도 editor-blocks.css / editor-props.css 두 벌로). 열 상한을 바꾸면
   * 셀은 늘어나는데 격자는 4칸이라 줄바꿈이 깨진다 — 여기서 한 번에 정한다. */
  picker.style.gridTemplateColumns = `repeat(${MAX}, 1fr)`;
  /* ★행 루프 상한은 MAXR(행) 이다. 전엔 MAX(열 상한)로 돌아서, alive() 는 «살아있다»고 하는데
   * 셀 자체가 안 그려지는 조합이 생겼다(적대검수 G1: MAX_ROWS=5 면 2x5·3x5·4x5).
   * 오늘은 MAX_COLS===MAX_ROWS===4 라 안 터졌을 뿐이고, 이 커밋이 고치겠다고 선언한 바로 그 병이다.
   * ⚠️술어(alive)만 고치고 «술어 밖의 루프»를 안 고치면 이렇게 남는다 — 축은 끝까지 따라가야 한다. */
  for (let r = 1; r <= MAXR; r++) {
    for (let c = 1; c <= MAX; c++) {
      const cell = document.createElement('div');
      cell.className = 'grid-picker-cell';
      cell.dataset.r = r; cell.dataset.c = c;
      // 아직 못 만드는 조합은 «죽은 칸»으로 둔다 — 눌러도 아무 일 없는 것보다 안 눌리는 게 정직하다.
      if (!alive(r, c)) cell.classList.add('grid-picker-cell--off');
      picker.appendChild(cell);
    }
  }
  /* ★칠하기는 «한 곳»에서만 한다 — hover 미리보기와 «지금 값» 표시가 같은 그림이라
   *   두 벌로 적으면 alive() 때처럼 한쪽이 반드시 뒤처진다(위 주석이 같은 말을 적어 뒀다). */
  const paint = (c, r) => {
    picker.querySelectorAll('.grid-picker-cell').forEach(cl => {
      const cr = +cl.dataset.r, cc = +cl.dataset.c;
      // ★칠하는 조건도 «alive» 를 거친다 — 죽은 칸은 미리보기에도 안 들어간다.
      cl.classList.toggle('active', alive(cr, cc) && cr <= r && cc <= c);
    });
    if (label) label.textContent = `${c} × ${r}`;
  };
  /* ★«지금 몇 칸인가»를 피커가 스스로 말한다 (2026-09-25).
   *   왜 — 이 절이 이제 «기본 접힘»이다(prop-grid.js 의 grd-size-toggle). 접힌 절을 펼친 사람이
   *   맨 먼저 묻는 것은 「지금 어디인가」인데, 전엔 ★hover 하기 «전»까지 아무 칸도 안 칠해졌고
   *   라벨도 '—' 였다 — 즉 마우스를 올려 보기 전엔 현재 값을 «피커로는» 알 수 없었다.
   *   ⇒ opts.cur = { cols, rows } 를 받으면 그 칸을 처음부터 칠하고, 마우스가 나가면 «'—' 가
   *     아니라» 그 값으로 되돌아간다.
   *   ⛔opts.cur 를 «안» 주면 옛 동작 그대로다(아무것도 안 칠하고 '—'). 이 파일을 부르는 곳이
   *     지금 prop-grid.js 하나뿐이라 당장은 한 길만 도는데, 기본값을 바꿔 «조용히» 다른
   *     호출부의 그림을 갈아치우지 않으려고 기본을 옛 쪽에 뒀다. */
  const curC = Number(opts.cur && opts.cur.cols) || 0;
  const curR = Number(opts.cur && opts.cur.rows) || 0;
  const hasCur = alive(curR, curC);
  const clear = () => {
    if (hasCur) { paint(curC, curR); return; }
    picker.querySelectorAll('.grid-picker-cell').forEach(cl => cl.classList.remove('active'));
    if (label) label.textContent = '—';
  };
  picker.addEventListener('mouseover', e => {
    const cell = e.target.closest('.grid-picker-cell');
    if (!cell || cell.classList.contains('grid-picker-cell--off')) return;
    paint(+cell.dataset.c, +cell.dataset.r);
  });
  picker.addEventListener('mouseleave', clear);
  // ★처음 그림 — 위 clear() 와 «같은 코드»를 쓴다(초기와 복귀가 갈리면 마우스 한 번에 그림이 튄다).
  clear();
  picker.addEventListener('click', e => {
    const cell = e.target.closest('.grid-picker-cell');
    if (!cell) return;
    const r = +cell.dataset.r, c = +cell.dataset.c;
    // ★클래스(--off)가 아니라 «데이터»로 다시 판정한다 — 클래스는 렌더 시점의 «흔적»이라
    //   한도가 바뀌고 다시 안 그리면 낡는다. 판정은 언제나 alive() 하나.
    if (!alive(r, c)) return;
    onPick(c, r);
  });
}

/* ══════════════════════════════════════════════════════════════════════════
 * 정렬 버튼 SSOT — 그림 사전(ALIGN_ICONS) + 문자열 조립기(alignBtn)
 * 2026-09-08 신규(A단계). ★이 단계는 «추가만» 한다 — 위쪽 코드는 한 줄도 안 바꿨고,
 *   호출부도 A단계에선 0 개다. 그래서 A단계만으로는 «렌더가 못 바뀐다».
 *   ★[G18 실측 2026-10-03 · 핀 37ab1c65] 위 「호출부 0개」·아래 「146/146 이 innerHTML 안」은 «A단계 그날»의 사실이다.
 *     지금은 alignBtn 호출 46곳·7파일(align-btn-ssot.test.mjs RATCHET). prop-grid.js 의 그리드 정렬 여섯도
 *     9bfffe0f(객체정렬 27곳 채움화)에서 이미 이 헬퍼로 옮겨졌다 — prop-grid.js 안 정렬 SVG 리터럴 0건.
 *     ⇒ G18 은 «옮길 것이 없었다». 대신 조립부를 _iconBtnHtml 로 뽑은 뒤 그 여섯이 핀과 «픽셀 0 차이»임을
 *       tests/dom/grid-block-outline.dom.spec.js G18-1·G18-2 가 지킨다.
 *     이 상태는 tests/unit/align-btn-ssot.test.mjs T1 이 지킨다 — 경로로 찾아라.
 *
 * ★왜 노드가 아니라 «HTML 문자열»인가
 *   레포의 정렬 버튼 146/146 이 전부 propPanel.innerHTML 템플릿 리터럴 «안»에 있다.
 *   createElement 로 만드는 align 버튼은 0 건이다. 노드를 내면 146 곳 전부가
 *   「문자열 조립 → 노드 조립」으로 «구조»까지 바뀌어야 한다 — 이관 비용이 100 배가 된다.
 *
 * ★왜 `buildGridPicker` 옆인가
 *   위 buildGridPicker 가 정확히 같은 성격의 선례다(복붙 2벌을 한 곳으로). 새 모듈을 파면
 *   「_helpers 는 무엇을 담는 곳인가」가 두 곳으로 갈린다. 여기가 그 곳이다.
 * ══════════════════════════════════════════════════════════════════════════ */

/**
 * 정렬 버튼 «그림»의 유일한 출처.
 *
 * ★계열(family)은 «무엇을 정렬하는가»가 아니라 «어떤 그림인가»로 갈린다 —
 *   같은 「왼쪽」이라도 텍스트 정렬(줄 4개)과 오브젝트 정렬(가이드선+상자)은 다른 그림이다.
 *   이 구분이 무너지면 「그림을 통일하자」는 선의의 리팩터가 «뜻이 다른 버튼 두 개»를
 *   같은 아이콘으로 만들어버린다. align-btn-ssot.test.mjs T4 가 그 순간에 빨강을 낸다.
 *
 *   text      — 글 줄 4개(외곽선). 문단/텍스트 정렬.   출처: prop-text-template.js·prop-iconify.js
 *   object-h  — ★칠(solid) 판, 가로축 오브젝트.        출처: prop-frame.js·prop-asset.js·prop-grid.js·prop-multisel.js
 *   object-v  — ★칠(solid) 판, 세로축 오브젝트.        출처: 〃
 *   arrow-h   — ★SVG 가 아니라 «문자» 그대로. 가로축.
 *   arrow-v   — ★SVG 가 아니라 «문자» 그대로. 세로축.
 *
 * ★C단계에서 fill-h·fill-v 를 «지웠다» — object-h·object-v 와 같은 뜻이 됐기 때문이다
 *   현빈: 「외곽선·객체정렬 → 채움으로 일단 바꿔줄래?」 「prop-frame.js 이게 낫다 아웃라인있는것 보다」
 *   ⇒ 객체정렬 27곳이 전부 «채움»이 되면 object-*(외곽선)와 fill-*(채움)는 «구분할 것이 없다».
 *
 *   ★남긴 이름은 object-h·object-v 다. 이유 —
 *     text 는 «무엇을 정렬하는가»(뜻)로 지은 이름이고, fill 은 «어떻게 그렸는가»(그림체)로 지은 이름이다.
 *     한 사전 안에서 두 축이 섞이면 다음 사람이 계열을 못 고른다. 그리고 그림체는 «방금 바뀐 것»이고
 *     또 바뀔 수 있다 — 다음에 누가 이걸 외곽선으로 되돌리면 fill-h 라는 이름은 «거짓»이 되지만
 *     object-h 는 그대로 참이다. 이름은 안 바뀌는 축에 걸어야 한다.
 *
 * ⚠️크기 — width/height 는 14, viewBox 는 «0 0 16 16 그대로»다. 실측하고 정했다
 *   원래 채움 그림은 16x16(viewBox 16), 외곽선은 14x14(viewBox 14)였다. 그냥 16 으로 옮기면
 *   갈아끼우는 21곳의 그림이 «눈에 띄게 커진다». 헤드리스 크롬에서 실제 버튼 안 잉크 크기를 쟀다:
 *     prop-align-btn 가로 — 외곽선@14 = 7x10px · 채움@16 = 10x12px(+43% 폭) · ★채움@14 = 8.75x10.5px(+25%/+5%)
 *     prop-align-btn 세로 — 외곽선@14 = 10x7px · 채움@16 = 12x10px(+43% 높이) · ★채움@14 = 10.5x8.75px
 *   ⇒ 14 가 «덜 튄다». 게다가 이 패널들의 집안 크기가 14 다(js/props 아이콘 실측: 14 가 104개, 16 은 31개).
 *   ⛔viewBox 는 안 건드렸다 — 16 짜리 좌표로 그린 path 를 viewBox 14 로 바꾸면 그림이 «잘린다».
 *     width/height 만 줄이면 통째로 축소될 뿐 안 잘린다.
 *   ★대가도 적는다: 원래 16 이던 prop-frame 6곳과 msp 6곳은 잉크가 약 12.5% «작아진다».
 *     21곳을 최대 43% 키우는 것보다 이쪽이 작다고 봤다. 되돌리려면 이제 여기 한 곳만 고치면 된다.
 *
 * ★SVG 공백은 «없는 판»으로 통일했다. 레포엔 줄바꿈·들여쓰기가 든 복붙본과 한 줄짜리
 *   복붙본이 섞여 있어서(prop-text-template vs prop-iconify), 사전이 둘 중 하나를 안 고르면
 *   「같은 그림인데 문자열이 다른」 상태가 사전 «안»으로 따라 들어온다.
 *
 * ★키(key)는 계열마다 다르다. 가로축은 left/center/right, 세로축은 top/middle/bottom.
 *   arrow-h 만 stack(☰)을 하나 더 갖는다 — prop-step.js 의 4번째 버튼이 쓰는 그림이다.
 *   ⛔키는 «그림 선택자»일 뿐이고 `data-align` 값이 아니다. 우연히 같아 보여도 헬퍼는
 *     둘을 잇지 않는다(아래 alignBtn 주석 1번 참조).
 */
export const ALIGN_ICONS = {
  text: {
    left:   '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3"><line x1="1" y1="3" x2="13" y2="3"/><line x1="1" y1="6" x2="9" y2="6"/><line x1="1" y1="9" x2="11" y2="9"/><line x1="1" y1="12" x2="7" y2="12"/></svg>',
    center: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3"><line x1="1" y1="3" x2="13" y2="3"/><line x1="3" y1="6" x2="11" y2="6"/><line x1="2" y1="9" x2="12" y2="9"/><line x1="4" y1="12" x2="10" y2="12"/></svg>',
    right:  '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3"><line x1="1" y1="3" x2="13" y2="3"/><line x1="5" y1="6" x2="13" y2="6"/><line x1="3" y1="9" x2="13" y2="9"/><line x1="7" y1="12" x2="13" y2="12"/></svg>',
  },
  'object-h': {
    left:   '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path fill="currentColor" d="M3 2h1.5v12H3zM6.5 4.5h6a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-6zm0 4h4a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-4z"/></svg>',
    center: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path fill="currentColor" d="M7.25 2h1.5v2.5H13a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5H8.75v1H12a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5H8.75V14h-1.5v-2.5H4a.5.5 0 0 1-.5-.5V9a.5.5 0 0 1 .5-.5h3.25v-1H4a.5.5 0 0 1-.5-.5V5a.5.5 0 0 1 .5-.5h3.25z"/></svg>',
    right:  '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path fill="currentColor" d="M11.5 2H13v12h-1.5zM3.5 4.5h6a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-6zm2 4h4a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-4z"/></svg>',
  },
  'object-v': {
    top:    '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path fill="currentColor" d="M2 3v1.5h12V3zM4.5 6.5v6a.5.5 0 0 0 .5.5h2a.5.5 0 0 0 .5-.5v-6zm4 0v4a.5.5 0 0 0 .5.5h2a.5.5 0 0 0 .5-.5v-4z"/></svg>',
    middle: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path fill="currentColor" d="M2 7.25h2.5V4a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 .5.5v3.25h1V4a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 .5.5v3.25H14v1.5h-2.5V12a.5.5 0 0 1-.5.5H9a.5.5 0 0 1-.5-.5V8.75h-1V12a.5.5 0 0 1-.5.5H5a.5.5 0 0 1-.5-.5V8.75H2z"/></svg>',
    bottom: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path fill="currentColor" d="M2 11.5v1.5h12v-1.5zM4.5 3.5v6a.5.5 0 0 0 .5.5h2a.5.5 0 0 0 .5-.5v-6zm4 2v4a.5.5 0 0 0 .5.5h2a.5.5 0 0 0 .5-.5v-4z"/></svg>',
  },
  /* ★★여기부터는 SVG 가 «아니다». 레포가 실제로 쓰는 그림이 문자 그 자체다.
   *   SVG 로 «승격»시키면 이관이 1:1 치환이 아니게 되고 렌더가 바뀐다 — 그건 다른 작업이다. */
  'arrow-h': { left: '←', center: '↔', right: '→', stack: '☰' },
  'arrow-v': { top: '↑', middle: '↕', bottom: '↓' },
};

/**
 * ★블럭 외곽선(G17, 2026-10-03) 버튼 «그림»의 유일한 출처 — 위 ALIGN_ICONS 와 «같은 꼴»(계열 없는 한 단 사전).
 *   엑셀·워드의 테두리 고르기 꼴: 옅은 점선 상자 = «아직 안 그은 변», 칠한 막대 = «긋는 변».
 * ⛔ALIGN_ICONS «안»에 계열로 넣지 않았다 — 그 사전은 「정렬 버튼」 인구조사(align-btn-ssot.test.mjs
 *   T0 래칫·T2 지문)의 모수다. 외곽선은 정렬이 아니므로 거기 섞이면 「정렬 버튼 수」가 거짓이 된다.
 * ★크기·viewBox 는 object-* 와 같다(14 · 0 0 16 16) — 바로 위 Layout 절 정렬 단추와 잉크 크기를 맞춘다.
 * ★키 = 변 이름(top·right·bottom·left) + 일괄 둘(all=「사방」 · none=「없음」).
 *   ⛔키는 «그림 선택자»다. 모델 값(dataset.blockOutline)과 잇는 것은 호출부(prop-grid.js)다.
 */
const _BORDER_BOX = '<rect x="2.5" y="2.5" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="1 1.5" opacity=".5"/>';
/* ★«더하기(＋)» 아이콘 정본 (G15 2026-10-04) — 다음 ＋ 는 여기서 가져간다(⛔손으로 svg 를 또 적지 않는다).
 *   글자 '+' 가 아니라 svg(aria-hidden) — 글자면 블럭 textContent·검색·MCP 읽기에 샌다(E65 실측).
 *   크기는 쓰는 쪽 CSS 가 정한다(width/height 없음 · stroke=currentColor).
 *   ★window.PLUS_ICON_SVG 다리: grid-block.js 는 이 파일을 import 하지 «못한다» — 단위시험 15개가 grid-block.js 를
 *     tmp 로 복사해 import 줄을 글자로 갈아 끼운다(grid-block.js replaceShellKeepChildren 머리말). 그래서 window 로 건넨다. */
export const PLUS_ICON_SVG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M8 3v10M3 8h10"/></svg>';
if (typeof window !== 'undefined') window.PLUS_ICON_SVG = PLUS_ICON_SVG;
/* S1 공용 아이콘(0.9.15 · 지디 14955 · 탑 261212) — 블럭 파일 안 정의 0 · 여기 한 곳 export
 * 옛 자리 상수(_fill-section MINUS · _stroke-section MORE_ICON·SWAP_ICON)는 이 export 를 import(복사 0 · 그림 그대로)
 * 새 그림 일곱 = srv NEW-ICON-SVG-pos-0915.html(a2209629) 그대로 · Design 단추 아이콘 꼴(16 viewBox · stroke 1.4 · round) · 라벨 위치 넷 = 보류(현빈 14866 ⓑ 미정 · 넣지 않음) */
export const MINUS_ICON_SVG = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M2 6h8"/></svg>';
export const MORE_ICON_SVG = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><path d="M3 1.5v9M9 1.5v9"/><circle cx="3" cy="4" r="1.3" fill="currentColor"/><circle cx="9" cy="8" r="1.3" fill="currentColor"/></svg>';
export const SWAP_ICON_SVG = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4h8M8 2l2 2-2 2M10 8H2M4 6L2 8l2 2"/></svg>';
const _ico = (body) => '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + '</svg>';
const _F = 'fill="currentColor" stroke="none"';
export const DICE_ICON_SVG = _ico(`<rect x="2.5" y="2.5" width="11" height="11" rx="2.5"/><circle cx="5.6" cy="5.6" r="1.1" ${_F}/><circle cx="8" cy="8" r="1.1" ${_F}/><circle cx="10.4" cy="10.4" r="1.1" ${_F}/>`);   // #5 다시 뿌리기
export const REDRAW_ICON_SVG = _ico('<path d="M13 8a5 5 0 1 1-1.6-3.7"/><polyline points="11.8,1.8 11.6,4.5 8.9,4.4"/>');   // #6 ↻ 같은 번호로 다시 그리기
export const RESET_ICON_SVG = _ico('<path d="M3 8a5 5 0 1 0 1.6-3.7"/><polyline points="4.2,1.8 4.4,4.5 7.1,4.4"/>');   // #7 ↺ 기본값으로(↻ 와 뜻 다름 · 따로)
/* RATIO-RESET-ALWAYS-LIVE-01(지디 261228) — 열 비율 ↺(#grd-/#tbl-col-ratio-reset · 깃발 켬 = 다리가 같은 단추를 끝 칸으로 옮김) 상태 한 곳:
 * 기본(열 모두 같음)이면 흐림 = aria-disabled + «Already default»(다른 ↺ 와 같은 말) · 아니면 산 칸 = 처음 뜻(title 또는 단추 글) · 반환 = 흐림인가 */
export function syncRatioReset(btn, parts) {
  if (!btn) return false;
  btn.dataset.liveTitle ??= btn.title || btn.textContent.trim();
  const w = (p) => { const n = Number(p); return Number.isFinite(n) && n > 0 ? n : 1; };   // 빈·잘못된 폭 = 1(패널 글과 같은 읽기)
  const dim = parts.length < 2 || parts.every((p) => w(p) === w(parts[0]));
  if (dim) btn.setAttribute('aria-disabled', 'true'); else btn.removeAttribute('aria-disabled');
  btn.title = dim ? 'Already default' : btn.dataset.liveTitle;
  btn.style.cursor = dim ? 'default' : 'pointer';   // 단추 인라인 cursor:pointer 가 공용 흐림 규칙의 cursor 를 이겨서 여기서
  return dim;
}
/* ▲▼ 위로·아래로 = std v1.3 TRI 채운 삼각 하나(지디 261212 · 한 뜻 한 아이콘 · 항목 머리·슬라이드 칸 같이 · S1 MOVE_UP/DOWN 화살 걷음) */
export const TRI_UP_ICON_SVG = '<svg fill="currentColor" width="10" height="10" viewBox="0 0 10 10" stroke="none" aria-hidden="true" focusable="false"><path d="M2 6.5 5 3 8 6.5Z"/></svg>';
export const TRI_DOWN_ICON_SVG = '<svg fill="currentColor" width="10" height="10" viewBox="0 0 10 10" stroke="none" aria-hidden="true" focusable="false"><path d="M2 3.5 5 7 8 3.5Z"/></svg>';
export const END_BAR_ICON_SVG = _ico('<path d="M2 8h9.5"/><path d="M12.5 3.5v9"/>');   // #14 선 끝 Bar
export const END_SLASH_ICON_SVG = _ico('<path d="M2 8h9"/><path d="M10 12.5 14 3.5"/>');   // #15 선 끝 Slash
/* ★눈(보임/숨김) 아이콘 (E1 Effects 2026-10-04) — 레이어 패널 섹션 눈(js/panels/layer-panel.js 의 두 svg)과 «같은 그림»을 이름으로 둔다.
 *   ⛔레이어 패널 쪽은 이번에 안 옮겼다(그 자리를 바꾸는 시험 위험) — 다음에 옮길 때 여기서 가져간다(두 벌 → 한 벌).
 *   effects-reflect.js 는 import 없이 window 다리로 받는다(PLUS_ICON_SVG 와 같은 까닭). */
export const EYE_ICONS = {
  shown:  '<svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true" focusable="false"><path d="M1 7s2.5-4 6-4 6 4 6 4-2.5 4-6 4-6-4-6-4z"/><circle cx="7" cy="7" r="1.8"/></svg>',
  hidden: '<svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true" focusable="false"><path d="M1 7s2.5-4 6-4 6 4 6 4-2.5 4-6 4-6-4-6-4z"/><line x1="2" y1="2" x2="12" y2="12"/></svg>',
};
if (typeof window !== 'undefined') window.EYE_ICONS = EYE_ICONS;

export const BORDER_ICONS = {
  top:    `<svg width="14" height="14" viewBox="0 0 16 16" fill="none">${_BORDER_BOX}<path fill="currentColor" d="M2 2h12v1.5H2z"/></svg>`,
  right:  `<svg width="14" height="14" viewBox="0 0 16 16" fill="none">${_BORDER_BOX}<path fill="currentColor" d="M12.5 2H14v12h-1.5z"/></svg>`,
  bottom: `<svg width="14" height="14" viewBox="0 0 16 16" fill="none">${_BORDER_BOX}<path fill="currentColor" d="M2 12.5h12V14H2z"/></svg>`,
  left:   `<svg width="14" height="14" viewBox="0 0 16 16" fill="none">${_BORDER_BOX}<path fill="currentColor" d="M2 2h1.5v12H2z"/></svg>`,
  all:    '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path fill="currentColor" fill-rule="evenodd" d="M2 2h12v12H2zm1.5 1.5v9h9v-9z"/></svg>',
  none:   `<svg width="14" height="14" viewBox="0 0 16 16" fill="none">${_BORDER_BOX}</svg>`,
};

/**
 * 정렬 버튼 «하나»의 HTML 문자열을 만든다. ★반환값은 노드가 아니라 문자열이다.
 *
 * @param {string} family  ALIGN_ICONS 의 계열 키
 * @param {string} key     그 계열 안의 그림 키. ★«그림 선택자»일 뿐이다
 * @param {object} o
 * @param {string}  o.label   ★필수. aria-label 이 된다. 비면 throw
 * @param {string}  [o.title] title 속성. ★있던 문자열을 «그대로» 넘기는 자리
 * @param {boolean} [o.active] true 면 클래스에 ' active' 를 붙인다
 * @param {string}  [o.cls]   추가 클래스(공백 구분)
 * @param {object}  [o.attrs] 그대로 통과시킬 속성들. 예: {'data-align':'left', id:'x'}
 * @param {string}  [o.style] 인라인 style
 * @param {string}  [o.base='prop-align-btn'] 기반 클래스. 'msp-align-btn' 등으로 «교체»된다
 * @returns {string} `<button …>ICON</button>`
 *
 * ★이 함수가 «하지 않는» 것 — 넷 다 실제 결함에 대응한다
 *
 * 1. ⛔`data-align` 을 «자동 생성하지 않는다».
 *    prop-text-wireup-align.js:9 가 `.prop-align-btn` 을 «전부» 잡아 `dataset.align` 유무로만
 *    거른다. 즉 정렬이 아닌 버튼(모양·테두리·회전 피커도 이 클래스를 쓴다)에 data-align 이
 *    실수로 붙으면 «엉뚱한 블록이 조용히 정렬된다». key 가 'left' 라는 이유로 헬퍼가
 *    data-align 을 붙이면 그 사고가 «전 호출부에서 동시에» 난다. 호출부가 attrs 로
 *    명시할 때만 나간다.
 *
 * 2. ⛔따옴표를 «이스케이프하지 않는다».
 *    prop-banner02.js:167 이 title 을 `.replace(/"/g,'&quot;')` 로 «이미» 이스케이프해서 넘긴다.
 *    여기서 또 하면 `&amp;quot;` 가 화면에 보인다. 이스케이프는 지금도 호출부 책임이고,
 *    그 책임을 옮기는 건 동작 변경이다 — 이 커밋은 현행 동작을 보존한다.
 *
 * 3. ★`active` 앞 공백은 «정확히 한 칸».
 *    현행이 `class="prop-align-btn${… ? ' active' : ''}"` 이다. 붙여 쓰면
 *    `prop-align-btnactive` 라는 «존재하지 않는 클래스» 하나가 되고, CSS 가 안 걸려도
 *    콘솔은 조용하다 — 눈으로만 잡히는 종류의 사고다.
 *
 * 4. ★`style` 을 «빠뜨리지 않는다».
 *    prop-step.js 4곳이 `style="flex:1"` 로 폭을 잡는다. 빠지면 버튼 폭이 눈에 띄게 바뀐다.
 *
 * ★속성 순서는 class → attrs → style → title → aria-label 로 «고정»이다.
 *   DOM 엔 영향이 없지만, 순서가 흔들리면 「바이트 단위로 같은가」를 사람이 눈으로 못 맞춘다.
 */
export function alignBtn(family, key, o = {}) {
  const fam = ALIGN_ICONS[family];
  if (!fam) throw new Error(`alignBtn: 모르는 계열 "${family}" — ALIGN_ICONS 키는 ${Object.keys(ALIGN_ICONS).join(', ')}`);
  const icon = fam[key];
  if (icon === undefined) throw new Error(`alignBtn: "${family}" 계열에 "${key}" 그림이 없다 — 쓸 수 있는 키는 ${Object.keys(fam).join(', ')}`);
  /* ★label 은 «있으면 좋은 것»이 아니라 이 헬퍼의 «존재 이유»다. 지금 레포엔 title 도 없이
   *   `←` 만 든 버튼이 있고, 스크린리더가 그걸 「왼쪽 화살표」라고 읽는다. 옵셔널로 두면
   *   급한 호출부가 빠뜨리고, 그 순간 이 작업의 값이 0 이 된다. 그래서 throw 다. */
  if (!o.label) throw new Error(`alignBtn(${family}, ${key}): label 은 필수다 — aria-label 이 없으면 스크린리더가 그림/문자를 그대로 읽는다`);
  /* 0.9.15 공용 덧(지디 · 정답지 216dba60b 09): «고르는» 정렬 단추(active 를 넘긴 호출) = aria-pressed 같이 · 눌림 = active · 동작 단추(active 안 넘김) = 그대로.
     눌린 뒤 바뀜 = 아래 _ALIGN_PRESSED_SYNC 가 class active ↔ aria-pressed 를 맞춤(블럭 배선 손 0) */
  return _iconBtnHtml(icon, 'active' in o ? { ...o, attrs: { ...(o.attrs || {}), 'aria-pressed': String(!!o.active) } } : o);
}
/* 정렬 단추 눌림 맞춤 한 곳 — aria-pressed 를 가진 .prop-align-btn 의 class 가 바뀌면 aria-pressed = active 로(블럭 배선 20여 곳이 class 만 고쳐도 같이 감)
   보는 범위 = 오른쪽 패널 뿌리 #panel-right 하나(지디 리뷰 · 캔버스 끌기·고르기·자동저장 class 바뀜엔 콜백 0) · 뿌리가 아직 없으면 DOMContentLoaded 에 한 번 붙임 */
function _alignPressedSync(root) {
  new MutationObserver((ms) => {
    for (const m of ms) {
      const b = m.target;
      if (!b.classList?.contains('prop-align-btn') || !b.hasAttribute('aria-pressed')) continue;
      const on = String(b.classList.contains('active'));
      if (b.getAttribute('aria-pressed') !== on) b.setAttribute('aria-pressed', on);
    }
  }).observe(root, { subtree: true, attributes: true, attributeFilter: ['class'] });
  new MutationObserver(() => _flowAlignNowSync(root)).observe(root, { subtree: true, childList: true });   // #306 — 패널이 새로 그려질 때
}
/* #306 T6-15717-03(탑 · 공용 한 곳) — 흐름 안 정렬 줄(«… — section» 단추 · flow / flow-live)이 켜진 단추 0 으로 그려지면 = 고른 블럭의 «지금» 자리를 읽어 그 단추를 켬(class active → 위 맞춤이 aria-pressed)
   읽기 = 블럭 사각형 ↔ 부모 안쪽 상자(패딩 뺀) · 부모 축 flowCrossAxis: 'h' = 왼·가운데·오른 · 'v' = 위·가운데·아래 · 꽉 참(양쪽 다 붙음) = 시작(왼/위) · 저장 키 0 · 표시만
   저장된 키가 있어 이미 켜진 줄(에셋 · 텍스트 data-align)은 손 0 */
function _flowAlignNowSync(root) {
  const rows = root.querySelectorAll('[data-float-align-row="flow"], [data-float-align-row="flow-live"]'); if (!rows.length) return;
  const id = root.querySelector('.prop-block-id[data-copy-id]')?.getAttribute('data-copy-id'), el = id && document.getElementById(id), p = el?.parentElement;
  if (!p || !el.getClientRects().length) return;
  const axis = flowCrossAxis(el), r = el.getBoundingClientRect(), q = p.getBoundingClientRect(), cs = getComputedStyle(p), k = q.width / (p.offsetWidth || 1) || 1;
  const a0 = axis === 'v' ? q.top + (parseFloat(cs.borderTopWidth) + parseFloat(cs.paddingTop)) * k : q.left + (parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft)) * k;
  const a1 = axis === 'v' ? q.bottom - (parseFloat(cs.borderBottomWidth) + parseFloat(cs.paddingBottom)) * k : q.right - (parseFloat(cs.borderRightWidth) + parseFloat(cs.paddingRight)) * k;
  const d0 = (axis === 'v' ? r.top : r.left) - a0, d1 = a1 - (axis === 'v' ? r.bottom : r.right);
  const at = Math.abs(d0) <= 1 ? 0 : Math.abs(d1) <= 1 ? 2 : Math.abs(d0 - d1) <= 1 ? 1 : -1;
  if (at < 0) return;
  const key = (axis === 'v' ? 'tmb' : 'lcr')[at];
  rows.forEach((row) => {
    const sect = [...row.querySelectorAll('.prop-align-btn[data-float-align]')].filter((b) => /— section$/.test(b.getAttribute('aria-label') || ''));
    if (!sect.length || sect.some((b) => b.classList.contains('active'))) return;
    sect.find((b) => b.dataset.floatAlign === key)?.classList.add('active');
  });
}
if (typeof document !== 'undefined' && typeof MutationObserver === 'function' && typeof document.getElementById === 'function') {
  const _pr = document.getElementById('panel-right');
  if (_pr) _alignPressedSync(_pr);
  else document.addEventListener?.('DOMContentLoaded', () => { const r = document.getElementById('panel-right'); if (r) _alignPressedSync(r); }, { once: true });
}

/**
 * ★현빈 261123 S1-4 — 떠 있는 블럭 «하나» = 부모(섹션 · 프레임 안이면 프레임) 기준 정렬 6칸. 정본 시안 = 8910 floatalign(탑 gdragon 1bd9ebe).
 * 마크업은 시안 그대로(.prop-field-label «Alignment» + .prop-row[data-float-align-row] 안 .prop-align-group 둘 · 단추 = .prop-align-btn) · 새 CSS 0.
 * ⚠️시안과 다른 한 가지: 그림 = 앱의 alignBtn 그림(object-h · object-v) — 시안은 가로 그림을 90° 돌려 썼다(앱엔 세로 그림이 이미 있다 · 다중 선택 «서로 맞춤»과 같은 그림).
 * ⛔data-align 금지(prop-text-wireup-align.js 가 data-align 단추를 «글자 정렬»로 잡는다) → data-float-align(l·c·r·t·m·b). 배선 = overlay-float.js wireFloatAlign.
 * 부르는 자: overlay-float.js floatPositionRowHTML(window 로 — 그 파일은 순수 모듈만 import) · prop-text-template.js(떠 있는 글자 Position 줄).
 */
/* ★C7 position_v1.6(현빈 13121·13259 · 8910 cf9459dd pos-16) — 정렬 줄 끝 엔드슬롯 사슬 «글자 정렬도 같이» 하나 · 켬/끔 = 메모리만(새 키 0 · 기본 켬) · 배선 = overlay-float.js
   그림 = 프레임 비율 사슬(#ss-ratio = _layout-section LAY_CHAIN_ICON) 같은 바이트 — shortcut: 그 파일이 이 파일을 import 해 거꾸로 못 끌어옴 · 그림 바뀌면 둘 다 */
const ALIGN_TEXT_CHAIN_ICON = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7 7 5M4.2 5.6 3 6.8a1.7 1.7 0 0 0 2.4 2.4L6.6 8M7.8 6.4 9 5.2A1.7 1.7 0 0 0 6.6 2.8L5.4 4"/></svg>';
export const ALIGN_TEXT_CHAIN = { on: true };
if (typeof window !== 'undefined') window.ALIGN_TEXT_CHAIN = ALIGN_TEXT_CHAIN;   // overlay-float 위임이 읽고 씀(그 파일은 window 로)
/* 0.9.14.1(현빈 15545) — 담는 블럭·섹션 정렬 줄 끝 사슬 이름 · off = «나» 모드 흐림 */
export const ALSO_ALIGN_TEXT = { label: 'Also align text', title: 'Also align text — horizontal align also sets Text alignment on text blocks (vertical stays separate)' };
/* 289행(지디 판 · LABEL-DISAMBIG TV37) — 글 없는 블럭 사슬 흐림 까닭 한 자리 · 칠하기 = overlay-float.js _paintChain(그린 뒤 한 곳) */
export const ALIGN_TEXT_NOTEXT_WHY = "Can't change when the block has no text";
if (typeof window !== 'undefined') window.ALIGN_TEXT_NOTEXT_WHY = ALIGN_TEXT_NOTEXT_WHY;
export function _alignTextChainHTML({ label = ALSO_ALIGN_TEXT.label, title = ALSO_ALIGN_TEXT.title, off = false } = {}) {   // 대성 T8 · 0.9.14.1 이름 넘김 · 기본 = train P13 영어(c36ed65dc 바이트 그대로)
  const on = ALIGN_TEXT_CHAIN.on;
  return `<button type="button" class="prop-chain-btn${on ? ' active' : ''}" data-part="end-slot" data-align-text-chain aria-pressed="${on}"${off ? ' aria-disabled="true"' : ''} aria-label="${label}" title="${title}">${ALIGN_TEXT_CHAIN_ICON}</button>`;
}
/* ★0.9.14.1(현빈 15545·15546·15547·15551 · 지디) — 담는 블럭 정렬 줄 하나 + 끝 «나/자식» 토글 + 사슬. 저장 0(메모리 한 칸 = 고른 블럭 id · 다른 블럭 그리면 «나»로) · 배선 = overlay-float.js
   noSelf = 자기 정렬이 없는 자리(그리드 칸 · 떠 있는 프레임) → 토글 0 · 줄 = 자식 정렬 + 사슬(섹션 Layout 줄과 같은 꼴) */
export const ALIGN_TARGET = { childOf: null };
if (typeof window !== 'undefined') window.ALIGN_TARGET = ALIGN_TARGET;
export const SIDES_ICON = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2"><rect x="1.5" y="1.5" width="9" height="9"/><rect x="4" y="4" width="4" height="4" stroke-opacity=".5"/></svg>';   // 겹친 네모 — Stroke 변 단추(_stroke-section)와 한 벌
function _alignTargetEndHTML(child) {
  const b = (v, on, name, icon) => `<button type="button" class="prop-chain-btn${on ? ' active' : ''}" data-align-target-v="${v}" aria-pressed="${on}" aria-label="${name}" title="${name}">${icon}</button>`;
  return `<div class="prop-align-group" data-part="end-slot" data-align-target role="group" aria-label="Align" style="flex:0 0 auto;flex-wrap:nowrap">`
    + b('child', child, 'Align child blocks inside', SIDES_ICON) + `</div>`   // #302 — 나/자식 단추 둘 → 자식 단추 하나 on/off(끄면 나)
    + _alignTextChainHTML(child ? ALSO_ALIGN_TEXT : { label: ALSO_ALIGN_TEXT.label, title: 'Only in Children mode', off: true });
}
/* 보이는 줄은 늘 하나 — 다른 모드 줄은 <template> 에서 기다리다 토글 때 맞바뀜. self(끝칸) = 제 자리 정렬 줄 HTML */
export function alignTargetRowHTML({ id = '', self, noSelf = false }) {
  if (ALIGN_TARGET.childOf !== id) ALIGN_TARGET.childOf = null;
  const child = (chain) => floatAlignRowHTML({ inner: true, chain }).replace('data-float-align-row="inner"', 'data-float-align-row="child"');
  if (noSelf) return child(_alignTextChainHTML(ALSO_ALIGN_TEXT));
  const rows = [self(_alignTargetEndHTML(false)), child(_alignTargetEndHTML(true))];
  if (id && ALIGN_TARGET.childOf === id) rows.reverse();
  return `<div data-align-target-box>${rows[0]}<template>${rows[1]}</template></div>`;
}
if (typeof window !== 'undefined') window.alignTargetRowHTML = alignTargetRowHTML;   // overlay-float.js 가 window 로 부름
export function floatAlignRowHTML({ vertical = true, active = '', inner = false, hId = '', vWhy = '', hWhy = '', chain = true, block = null } = {}) {   // chain:false = 사슬 뺌(떠 있는 담는 블럭 = 제 자리 6 + 안의 블럭 6 두 줄에 사슬 한 벌 · 대성 ② 5-6 · 지디)   // vWhy·hWhy = S0-5 세로·가로 셋 흐림 까닭(흐름 안 정렬 6 · 부모 축에 따라 한쪽) · 안 넘기면 옛 바이트   // hId = 가로 묶음 id(13320 에셋 옛 #asset-align-group 지킴)   // 326 — vertical:false = 가로 셋만(흐름 안 · flowAlignDisabledHTML) · active = 눌린 칸(l·c·r · 326 덧 흐름 산 단추) · inner = C7 담는 블럭(같은 단추 = 안의 블럭 정렬)
  const st = 'flex:1 1 0;min-width:0;padding:0';
  const base = inner ? 'children' : 'section';   // P13(f4 COMMON-P13-WORDS ⑧): 낱말 = «<Lab> — <base>» · title «Align <w> to section (single selection)» / «Align children <w>»
  const b = (fam, key, k, lab) => alignBtn(fam, key, { label: `${lab} — ${base}`, title: inner ? `Align children ${lab.toLowerCase()}` : `Align ${lab.toLowerCase()} to section (single selection)`, attrs: { type: 'button', 'data-float-align': k }, style: st, active: active === k });
  const grp = (lab, inner, id = '') => `<div class="prop-align-group"${id ? ` id="${id}"` : ''} role="group" aria-label="${lab}" style="flex:1 1 0;flex-wrap:nowrap;min-width:0">${inner}</div>`;
  return `<span class="prop-field-label" title="${inner ? 'Align children inside this block' : 'One selected = align to section · several = align to each other'}">Alignment</span>`
    + `<div class="prop-row" data-float-align-row="${inner ? 'inner' : 'parent'}" style="gap:var(--ui-space-1_5);flex-wrap:nowrap">`
    + grp(`Horizontal align (${base})`, hWhy ? _disBtns(b('object-h', 'left', 'l', 'Left') + b('object-h', 'center', 'c', 'Center') + b('object-h', 'right', 'r', 'Right'), hWhy, block) : b('object-h', 'left', 'l', 'Left') + b('object-h', 'center', 'c', 'Center') + b('object-h', 'right', 'r', 'Right'), hId)
    + (vertical ? grp(`Vertical align (${base})`, vWhy ? _disBtns(b('object-v', 'top', 't', 'Top') + b('object-v', 'middle', 'm', 'Middle') + b('object-v', 'bottom', 'b', 'Bottom'), vWhy, block) : b('object-v', 'top', 't', 'Top') + b('object-v', 'middle', 'm', 'Middle') + b('object-v', 'bottom', 'b', 'Bottom')) : '')
    + (chain === true ? _alignTextChainHTML() : chain || '')   // 글 = 끝칸 통째(0.9.14.1 토글 + 사슬)
    + `</div>`;
}
if (typeof window !== 'undefined') window.floatAlignRowHTML = floatAlignRowHTML;   // overlay-float.js floatPositionRowHTML 이 window 로 부른다
/* ★표준 Position 6-2(현빈 확정 261124 · 0.9.14 73행 P2) — 흐름 안 블럭 = 같은 정렬 6칸을 disabled + 툴팁(숨김 아님) · 까닭 글 한 벌.
   여기(순수 모듈)에 두는 까닭: overlay-float.js 는 window 로 부르고 · 텍스트 패널·골든 하네스(vm)는 이 파일을 직접 싣는다. */
export const POS_FLOW_WHY = '흐름 안 블럭은 자리가 흐름으로 정해져요 — 괄호 단추(Ignore Auto Layout)를 켜면 써요';
/* ★S0-5(199·490 · 지디 판정 · 현빈 13547·13121 P2·11848 · 8910 position v1.6) — 흐름 안 정렬 «6 꼴» 옵트인 · 움직이는 것 = 부모 흐름의 가로지르는 축만(align-self · alignSelectedToParent 한 문 · IAL 안 켬 · 새 키 0):
   ⓐ 부모 세로 쌓기 = 가로 셋 산 · 세로 셋 흐림+까닭  ⓑ 부모 가로 줄 = 세로 셋 산 · 가로 셋 흐림+까닭 — 부모 축 판정 = flowCrossAxis 한 곳 · six 안 넘기면 옛 바이트(가로 셋) */
export const POS_FLOW_V_WHY = '세로 자리는 흐름 차례가 정해요';
export const POS_FLOW_H_WHY = '가로 자리는 흐름 차례가 정해요';
/** 흐름 블럭이 움직일 수 있는 축(부모 흐름의 가로지르는 축) — 'v' = 부모 가로 줄(flex row) · 'h' = 그 밖(세로 쌓기 · 섹션·세로 스택 프레임) · shortcut: grid 부모(.row[data-layout=grid])도 'h', 그리드 줄 정렬 요청 나오면 여기서 */
export function flowCrossAxis(el) {
  const p = el?.parentElement, cs = p && typeof getComputedStyle === 'function' ? getComputedStyle(p) : null;
  return cs && /flex/.test(cs.display) && /^row/.test(cs.flexDirection) ? 'v' : 'h';
}
const _SIX = (axis) => axis === 'v' ? { hWhy: POS_FLOW_H_WHY } : { vWhy: POS_FLOW_V_WHY };
const _disBtns = (html, why, block) => html.replace(/<button class="prop-align-btn/g, `<button disabled aria-disabled="true" class="prop-align-btn`).replace(/ title="[^"]*"/g, ` title="${_EN(block) && why === POS_FLOW_V_WHY ? 'Vertical position follows the block order' : why}"`);   // 켬만 영어(쓸 때 · 상수 한글 그대로 · 대성 ans-common-words 0fe56568)
export function flowAlignDisabledHTML(why = '', { six = false, axis = 'h', chain = true, block = null } = {}) {   // block = 까닭 글 영어 판정(0.9.17 24행 stdEnFor) · 안 넘기면 옛 꼴   // six = S0-5 흐름 정렬 6 · axis = flowCrossAxis(산 쪽)   // C7 — 기본 = 산 단추(흐름 안 전 블럭) · why 넘긴 자리만 막힘   // 326 덧 — why = 막힌 까닭(글: 자유 배치·줄 안)
  /* 326 POSITION-ALIGN-6-CONSISTENT-01(현빈 11577) — 흐름 안 = 가로 셋(에셋 흐름 정렬 3칸과 같은 수) · IAL 켜면 floatPositionRowHTML 이 여섯(부모 기준)
     ★C7 v1.6(현빈 13259 · 탑 ②) — 기본 활성 · ★현빈 13547 — 누르면 IAL 안 켬 · 흐름 안 부모 기준 정렬(overlay-float → editor alignSelectedToParent)
     ★탑 q326c 판정 — why 를 넘긴 자리(글: 자유 배치 프레임 안 절대 글 · 옛 여러 칸 줄 안 · 꽉 참) = «못 옮기는 자리» → 막힘 + 까닭 그대로(IAL 로 안 띄움) */
  if (why) {
    const dis = ` disabled aria-disabled="true" title="${why}"`;
    return floatAlignRowHTML(six ? { chain } : { vertical: false, chain }).replace(/<button class="prop-align-btn/g, `<button${dis} class="prop-align-btn`).replace('data-float-align-row="parent"', `data-float-align-row="flow" title="${why}"`);
  }
  return floatAlignRowHTML(six ? { ..._SIX(axis), chain, block } : { vertical: false, chain }).replace('data-float-align-row="parent"', 'data-float-align-row="flow"');
}
/* 326 덧((가) 살림 · 지디 · 현빈 11505) — 텍스트 흐름 안 = 같은 가로 셋을 «산 단추»로 · 키 = 자리 요소 dataset.align(left·center·right · 에셋과 같은 키) · 키 없음 = 아무 칸도 안 눌림(자리 손 0)
   ⛔data-align 금지(prop-text-wireup-align 이 글 정렬로 잡는다) → data-float-align l·c·r 그대로 · 떠 있지 않으면 wireFloatAlign 무동작 · 배선 = prop-text-wireup-position.js */
export const FLOW_ALIGN_KEY = { l: 'left', c: 'center', r: 'right' };
export function flowAlignLiveHTML(key, hId = '', { six = false, axis = 'h', chain = true, block = null } = {}) {   // chain:false = 사슬 뺌(담는 블럭 «안의 블럭» 줄이 같이 있을 때 · 사슬은 그 줄 하나 · 지디 13121 P2)   // six = S0-5 흐름 정렬 6 · axis = flowCrossAxis(산 쪽 · 'v' 면 눌림 = t·m·b)
  const k = Object.keys(FLOW_ALIGN_KEY).find((x) => FLOW_ALIGN_KEY[x] === key) || '';
  return floatAlignRowHTML(six ? { active: six && axis === 'v' ? ({ l: 't', c: 'm', r: 'b' }[k] || '') : k, hId, ..._SIX(axis), chain, block } : { vertical: false, active: k, hId, chain }).replace('data-float-align-row="parent"', 'data-float-align-row="flow-live"');
}
if (typeof window !== 'undefined') { window.flowAlignDisabledHTML = flowAlignDisabledHTML; window.flowAlignLiveHTML = flowAlignLiveHTML; window.POS_FLOW_WHY = POS_FLOW_WHY; window.POS_FLOW_V_WHY = POS_FLOW_V_WHY; window.POS_FLOW_H_WHY = POS_FLOW_H_WHY; window.flowCrossAxis = flowCrossAxis; }

/* ★문자열 조립은 «한 벌» — alignBtn 과 borderBtn 이 같이 쓴다(G17 에서 뽑아냄, 산출 바이트 불변).
 *   ⛔두 헬퍼에 조립을 따로 적지 마라 — 위 「하지 않는 것」 넷이 한쪽에서만 지켜지게 된다. */
function _iconBtnHtml(icon, o) {
  const { label, title, active, cls, attrs, style, base = 'prop-align-btn' } = o;
  let out = `<button class="${base}${cls ? ' ' + cls : ''}${active ? ' active' : ''}"`;
  // ★attrs 는 «해석하지 않고» 원문 그대로 통과시킨다 — 위 1번.
  for (const [k, v] of Object.entries(attrs || {})) out += ` ${k}="${v}"`;
  if (style) out += ` style="${style}"`;
  if (title) out += ` title="${title}"`;
  return out + ` aria-label="${label}">${icon}</button>`;
}

/**
 * 블럭 외곽선 버튼 «하나»의 HTML 문자열 — alignBtn 과 같은 계약(label 필수 · attrs 무해석 · 문자열 반환).
 * ★기반 클래스는 같은 prop-align-btn 이다 — 바로 위 정렬 줄과 굵기·색·간격이 «같은 부품»으로 맞는다.
 *   ⛔data-align 을 붙이지 마라(prop-text-wireup-align.js 가 .prop-align-btn 중 data-align 있는 것을 «정렬»로 잡는다).
 * @param {string} key  BORDER_ICONS 의 키 — top|right|bottom|left|all|none
 * @param {object} o    alignBtn 과 같다
 */
export function borderBtn(key, o = {}) {
  const icon = BORDER_ICONS[key];
  if (icon === undefined) throw new Error(`borderBtn: "${key}" 그림이 없다 — 쓸 수 있는 키는 ${Object.keys(BORDER_ICONS).join(', ')}`);
  if (!o.label) throw new Error(`borderBtn(${key}): label 은 필수다 — aria-label 이 없으면 스크린리더가 그림을 못 읽는다`);
  return _iconBtnHtml(icon, o);
}

/* ═══════════════════════════════════════════════════════════════════════════
   오버레이(플로팅) 토글 버튼 — 텍스트·도형·에셋 «세 패널이 같은 버튼»을 쓴다.
   ───────────────────────────────────────────────────────────────────────────
   ★2026-09-20 (0920b-overlay-extend / T-052) — 현빈 원문 3번 「도형 블럭과 에셋 블럭에도
     오버레이 버튼·기능」. 버튼은 원래 prop-text-template.js 안에 인라인으로 박혀 있었고,
     그걸 두 패널에 «베끼면» 아이콘·툴팁·aria 가 조용히 갈라진다(이 레포 고질 — alignBtn /
     grid-callsite 가 같은 이유로 SSOT 함수가 됐고 *-ssot.test.mjs 가 그걸 지킨다).
   ⛔id 는 패널마다 다르다. 특히 에셋은 `asset-overlay-toggle` 을 쓰면 «안 된다» —
     그 id 는 이미 「Text Overlay(이미지 위 어두운 막+텍스트)」 체크박스가 갖고 있다
     (prop-asset.js · .guard/FEATURE_REGISTRY.md 계약). 새 id 는 `asset-float-toggle`.
   ★동작(진입·이탈·드래그)의 SSOT 는 js/overlay-float.js 다 — 이 함수는 «겉모습»만 낸다.
   ⚠️산출 문자열은 골든 픽스처(tests/fixtures/text-props-golden*.html)가 바이트로 고정한다 —
     들여쓰기·줄바꿈까지 그대로 유지할 것(호출부는 8칸 들여쓰기 자리에 놓는다).
═══════════════════════════════════════════════════════════════════════════ */
/* ★IAL-01(0.9.13 186행 · 현빈 승인 261122 · 시안 8910 «ial» 열) — 이름·아이콘 = Figma «Ignore Auto Layout»(네 모서리 괄호 + 작은 네모) · 옛 «오버레이»(네모 둘 겹침) */
export const IAL_TITLE = 'Ignore Auto Layout — take it out of auto layout and keep it in place. Click again to put it back.';   // P13(f4 ⑧ 제안)
export function overlayToggleBtnHTML({ id, active = false, title } = {}) {
  const t = title || IAL_TITLE;
  return `
        <button type="button" class="prop-chain-btn prop-chain-btn--overlay${active ? ' active' : ''}" id="${id}"
          aria-pressed="${active ? 'true' : 'false'}" aria-label="Ignore Auto Layout"
          title="${t}">
          <svg width="14" height="14" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.1">
            <path d="M1 3.5V1h2.5M8.5 1H11v2.5M11 8.5V11H8.5M3.5 11H1V8.5"/>
            <rect x="3.8" y="3.8" width="4.4" height="4.4" rx=".6"/>
          </svg>
        </button>`;
}

/* ═══════════════════════════════════════════════════════════════════════════
   블록 헤더 SSOT — `.prop-block-label` (아이콘 + 이름 + 브레드크럼 + id)
   ───────────────────────────────────────────────────────────────────────────
   ★2026-09-22 (T-049) — 이 틀이 js/props 안에 «33벌» 복붙돼 있었고, 그중 31벌이
     레이어 이름을 «글자로» 넣지 않고 틀에 그대로 이어붙였다. 이름은 사람·블록 API·MCP·
     템플릿·파일 수신 다섯 갈래로 들어오므로, 「그리는 자리」가 33곳이면 한 곳만 고쳐도
     안 고친 것과 같다. ⇒ 그리는 자리를 여기 하나로 모으고, 이름은 이 함수 «안에서
     한 번만» 글자로 만든다.
   ⛔이름을 «검사»하지 않는다 — 거절하면 멀쩡한 이름(따옴표·꺾쇠 든 제품명)이 죽는다.
     항상 통과시키되 항상 글자로 넣는다.
   ⚠️산출 문자열은 골든 픽스처(tests/fixtures/text-props-golden*.html)가 바이트로 고정한다.
     prop-text-template.js 의 «추출 직전» 바이트가 이 함수의 정본 모양이다 —
     들여쓰기·줄바꿈까지 그대로다.

   @param {string} [icon]        `.prop-block-icon` 안에 «그대로» 들어갈 원문(들여쓰기 포함).
                                 없으면 아이콘 칸 자체를 안 그린다(비교·배너 패널).
   @param {*}      [name]        사용자가 지은 이름. 비면 defaultName 으로 떨어진다.
   @param {string} [defaultName] 이름이 없을 때 쓸 기본 표기.
   @param {string} [crumb]       브레드크럼 문자열. ★undefined 면 칸 자체를 안 그린다
                                 (행·프레임 패널이 원래 그랬다 — '' 와 구분해야 한다).
   @param {string} [id]          블록 id(기계가 지은 값). 비면 id 칸을 안 그린다.
   @param {string} [labelStyle]  `.prop-block-label` 에 붙일 style 속성값(멀티셀렉 전용).
═══════════════════════════════════════════════════════════════════════════ */

/**
 * HTML 특수문자 5종을 전부 덮는다. ★`>` 와 `'` 까지 덮는 것이 이 레포 사본 대부분과 다른 점이다
 * — 홑따옴표 속성 자리에서 뚫리는 사본이 여럿 있었다(prop-comparison.js 의 옛 `_esc`).
 * ⛔새 사본을 만들지 말고 이걸 import 해 써라.
 */
/* ══ 접이식 절 머리의 쉐브론 — «한 벌» (T-234, 2026-09-27) ═══════════════════
 * ★네 곳(prop-grid · prop-banner02 · prop-simple-card · prop-table)이 «들여쓰기까지 똑같은»
 *   SVG 를 각자 인라인으로 그리고 있었다. 다른 것은 «회전을 정하는 표현식» 하나뿐이었다.
 *   그리고 네 곳 주석이 「★네 곳에 같은 마크업으로 산다 … ⛔여기서 «따로» 그리지 마라」라고
 *   ★이미 적고 있었다 — 그 말대로 «따로 그리지 않게» 자리를 만든다.
 *
 * ⛔`--ui-select-caret` 토큰(10×6)으로는 못 모은다 — 그쪽은 CSS `background-image` 이고 이쪽은
 *   인라인 `<svg>` 요소다(★매체가 다르다). 그리고 상자가 «정사각»인 것은 의도다:
 *     ⑴ 잉크를 1.5px 로 맞추려면 viewBox 와 화면 폭이 같아야 한다(10×6 에 폭 10 이면 가늘어진다)
 *     ⑵ ★정사각이라야 −90° 로 돌려도 자리를 안 먹는다(10×6 을 돌리면 6×10 이 되어 제목이 흔들린다)
 *
 * ⛔산출 문자열을 «한 자도» 바꾸지 마라 — 네 곳의 옛 산출과 바이트 동일이어야 한다. 들여쓰기·속성
 *   순서·줄바꿈까지 옛 마크업 그대로다(그것을 tests/unit/disclosure-chevron-ssot.test.mjs 가 문다).
 * @param {boolean} open 펼쳐져 있나 — 펼침 0° · 접힘 −90°
 * @returns {string} `<svg>…</svg>` 한 조각 */
export function disclosureChevronHtml(open) {
  return `<svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5"
             stroke-linecap="round"
             style="flex:0 0 auto;transform:rotate(${open ? 0 : -90}deg);transition:transform .12s;">
          <path d="M1 3l4 4 4-4"/>
        </svg>`;
}

export function escHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* id 칸 클릭 → 복사. ★«한 번만» 문서에 건다.
   ⛔전엔 인라인 on* 핸들러였고 값이 그 «속성 안의 JS 문자열»에 들었다 — 문맥이
     셋(본문·속성·JS)이고, on* 속성값은 HTML 실체참조가 «먼저 풀린 뒤» JS 로 읽히므로
     이스케이프를 한 겹 더 씌워도 그 JS 문자열은 안 닫힌다. 오늘 이 자리에 실리는 값은 기계가 지은
     아이디뿐이라 지금 새지는 않지만, 헤더가 한 자리로 모인 김에 «문맥 자체»를 없앤다.
   ★import 부작용으로 걸지 않는다 — _helpers.js 를 document 없는 vm 에 올려 재는 하네스가 여럿이다
     (tests/unit/_text-template-harness.js). 첫 헤더를 그릴 때 게으르게 건다. */
let _copyWired = false;
function _wireBlockIdCopy() {
  if (_copyWired || typeof document === 'undefined' || !document.addEventListener) return;
  _copyWired = true;
  document.addEventListener('click', (e) => {
    const el = e.target?.closest?.('.prop-block-id[data-copy-id]');
    if (el) window._copyToClipboard?.(el.dataset.copyId);
  });
}

/* ★117 RP-KIND-CONVERT-MENU-01(시안 22 · FigCraft right.rs:426-434 kind_items menu_check · :556 쓸 수 없는 것은 뺀다)
   kinds = [{ k, label, on }] — 둘 이상이면 머리 이름(.prop-block-name · 글 그대로)이 메뉴 단추(⌄)가 되고 아래 role=menu 에 종류 체크 항목(지금 것 aria-checked=true)
   kinds 없거나 하나면 옛 바이트 그대로(span) · 배선 = wireKindMenu(propPanel, onPick) */
function _kindMenuHTML(shown, kinds) {
  return `<button type="button" class="prop-block-name prop-kind-trigger" aria-haspopup="menu" aria-expanded="false" title="Change type">${escHtml(shown)}</button>
          <div class="prop-kind-menu" role="menu" hidden>${kinds.map(({ k, label, on }) =>
    `<button type="button" class="prop-kind-item" role="menuitemcheckbox" aria-checked="${on ? 'true' : 'false'}" data-kind="${escHtml(k)}"><span class="prop-kind-check" aria-hidden="true">${on ? '✓' : ''}</span>${escHtml(label)}</button>`).join('')}</div>`;
}
/* ★366 ⑯ 공용 접기 부품(탑 판정 · A·L·P·T 네 갈래가 같이 씀 · 따로 짓기 ⛔) — 절 머리 엔드슬롯 «접기 토글» 한 벌
 *  마크업 = 앱 Template·Export 머리 토글 꼴(prop-chain-btn + 12 더하기/빼기 · aria-expanded · title «<절> 펼치기/접기» · 시안 MKPART.fold) · 새 px 0
 *  부르는 길 = _panel-frame sec(key, html, { fold: 'open' | 'closed' }) — 처음 열림/접힘 = 부르는 쪽 인자(판 note) · 안 넘기면 옛 바이트 그대로
 *  열림 유지 = 블럭 id + 상자 id 키(메모리 Map · 저장 0 · 다시 그려도 그 블럭이면 유지) */
/* ★현빈 12777(지디 · 탑) — 공용 접기 그림 = 셰브론(8910 MKPART.fold = 그리드 피커 v1.1 · prop-grid.js _GRD_FOLD_DN/UP 와 같은 바이트) · 접힘 = 아래 · 펼침 = 위 · 옛 ＋/− 걷음(Stroke·Effects «더하기 ＋» 는 더하기라 손 0) */
const _FOLD_P = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 4.5 6 7.5l3-3"/></svg>';   // 접힘(펼치기) = 아래
const _FOLD_M = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 7.5 6 4.5l3 3"/></svg>';   // 펼침(접기) = 위
const _foldTip = (title, open) => `${open ? 'Collapse' : 'Expand'}${title ? ' ' + String(title).toLowerCase() : ''}`;   // S1-add ③(지디): aria = 동사+대상(«Collapse position») · 빈 제목 = 동사만
const _foldTitle = (open) => (open ? 'Collapse' : 'Expand');   // title = 짧은 동사(X7 공통 법)
export function foldToggleHTML({ forId, title, open }) {
  const t = escHtml(_foldTip(title, open));
  return `<button type="button" class="prop-chain-btn ui-fold" data-part="end-slot" data-fold-for="${escHtml(forId)}" data-fold-title="${escHtml(title)}" aria-expanded="${open ? 'true' : 'false'}" aria-label="${t}" title="${_foldTitle(open)}">${open ? _FOLD_M : _FOLD_P}</button>`;
}
const _foldMemo = new Map();
/** 그린 뒤 한 번 — 상자(data-fold-for 의 id) 안 머리 밖 몸들을 hidden 으로 접고 편다 · blockKey 있으면 그 블럭 열림 상태를 기억(저장 0) */
export function wireFolds(root, blockKey = '') {
  for (const btn of root?.querySelectorAll?.('[data-fold-for]') || []) {
    const box = root.ownerDocument?.getElementById?.(btn.dataset.foldFor) || document.getElementById(btn.dataset.foldFor);
    if (!box) continue;
    const title = btn.dataset.foldTitle || '', key = blockKey ? `${blockKey}|${btn.dataset.foldFor}` : '';
    const set = (open) => {
      for (const b of box.children) if (!b.classList.contains('prop-sec-head')) b.hidden = !open;
      btn.setAttribute('aria-expanded', String(open)); btn.innerHTML = open ? _FOLD_M : _FOLD_P;
      const t = _foldTip(title, open); btn.title = _foldTitle(open); btn.setAttribute('aria-label', t);
    };
    if (key && _foldMemo.has(key)) set(_foldMemo.get(key));
    btn.addEventListener('click', () => { const open = btn.getAttribute('aria-expanded') !== 'true'; set(open); if (key) _foldMemo.set(key, open); });
  }
}
export function blockHeaderHTML({ icon, name, defaultName = '', crumb, id, labelStyle, kinds } = {}) {
  const shown = (name === undefined || name === null || name === '') ? defaultName : name;
  if (id) _wireBlockIdCopy();
  const menu = Array.isArray(kinds) && kinds.length > 1;
  return `      <div class="prop-block-label"${labelStyle ? ` style="${labelStyle}"` : ''}>
${icon ? `        <div class="prop-block-icon">
${icon}
        </div>
` : ''}        <div class="prop-block-info${menu ? ' prop-kind-host' : ''}">
          ${menu ? _kindMenuHTML(shown, kinds) : `<span class="prop-block-name">${escHtml(shown)}</span>`}${crumb === undefined ? '' : `
          <span class="prop-breadcrumb">${crumb}</span>`}
        </div>
        ${id ? `<span class="prop-block-id" title="Click to copy" data-copy-id="${escHtml(id)}">${escHtml(id)}</span>` : ''}
      </div>`;
}

/** 117 — 머리 종류 메뉴 배선(그린 뒤 한 번). 이름 단추 누름 = 열고 닫기 · Esc·바깥 누름 = 닫기 · 지금 아닌 항목 누름 = 닫고 onPick(k)(옛 바꾸기 단추와 같은 함수 · 이력은 그 함수 몫) */
export function wireKindMenu(propPanel, onPick) {
  const trig = propPanel?.querySelector('.prop-block-label .prop-kind-trigger'), menu = trig && trig.parentElement.querySelector('.prop-kind-menu');
  if (!trig || !menu) return;
  const onDoc = (e) => { if (!menu.contains(e.target) && e.target !== trig) close(); };
  const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); trig.focus(); } };   // ★미카사 69판(지디 261203): 메뉴 Esc = 메뉴만 — 전파를 막아야 에디터 Esc(document bubble · 고름 풂)가 안 돎(_stroke-section.js onKey 와 같은 꼴)
  function close() { menu.hidden = true; trig.setAttribute('aria-expanded', 'false'); document.removeEventListener('mousedown', onDoc, true); document.removeEventListener('keydown', onKey, true); }
  function open() { menu.hidden = false; trig.setAttribute('aria-expanded', 'true'); document.addEventListener('mousedown', onDoc, true); document.addEventListener('keydown', onKey, true); }
  trig.addEventListener('click', () => (menu.hidden ? open() : close()));
  menu.addEventListener('click', (e) => { const it = e.target.closest('.prop-kind-item'); if (!it) return;
    close(); if (it.getAttribute('aria-checked') !== 'true') onPick(it.dataset.kind); });
}

/* ★window 로도 낸다 — prop-grid.js(그리드 오버레이)가 정적 import 없이 부른다(unit 하네스 대역에 이 이름이 없다). */
if (typeof window !== 'undefined') window.overlayToggleBtnHTML = overlayToggleBtnHTML;   // Node unit 시험엔 window 가 없다

/* ★체크 부품 check(현빈 261123 «온/오프 = 고디터 커스텀 체크박스 하나» · 태양 PLAN §2c 계약 그대로 · 시안 8910 #parts check · 탑).
   checkHTML({ id, label, checked, ariaLabel, labelledby, blockedWhy, attrs }) — checked: true/false · null = Mixed(indeterminate · wireCheck 가 건다 · 속성으로 직렬화 안 됨).
   label 이 비면 ariaLabel 또는 labelledby(줄 왼쪽 라벨 id) 필수. blockedWhy = 막힘(aria-disabled · 까닭은 title = P6 자리) — disabled 는 안 쓴다(초점·hover 가 안 와 까닭이 못 뜬다).
   상호배타(둘 중 하나)는 이 부품이 아니다 → 세그먼트/select. */
export function checkHTML({ id, label = '', checked = false, ariaLabel = '', labelledby = '', blockedWhy = '', attrs = '', cls = '' } = {}) {
  const a = [`type="checkbox"`, `class="ui-check-box${cls ? ' ' + escHtml(cls) : ''}"`];   // cls = 배선이 잡는 옛 클래스(목록 칸 등)
  if (id) a.push(`id="${escHtml(id)}"`);
  if (checked === null) a.push('data-mixed="1"');
  else if (checked) a.push('checked');   // 참 같은 값(dataset 글 등)도 켬 — 옛 `${v ? 'checked' : ''}` 와 같은 판정
  if (!label && ariaLabel) a.push(`aria-label="${escHtml(ariaLabel)}"`);
  if (!label && labelledby) a.push(`aria-labelledby="${escHtml(labelledby)}"`);
  if (blockedWhy) a.push('aria-disabled="true"', `title="${escHtml(blockedWhy)}"`);
  if (attrs) a.push(attrs);
  return `<label class="ui-check" data-part="check"><input ${a.join(' ')}>${label ? `<span class="ui-check-label">${escHtml(label)}</span>` : ''}</label>`;
}
/** 그린 뒤 한 번 — Mixed(data-mixed) 면 indeterminate 를 걸고 · 막힘이면 click 을 막는다(Space 도 click 으로 와 한 자리) · onChange(checked) 는 바뀔 때만. */
export function wireCheck(target, { onChange } = {}) {
  const el = typeof target === 'string' ? document.getElementById(target) : target;
  if (!el) return null;
  if (el.dataset.mixed === '1') el.indeterminate = true;
  el.addEventListener('click', (e) => { if (el.getAttribute('aria-disabled') === 'true') e.preventDefault(); });
  if (onChange) el.addEventListener('change', () => { delete el.dataset.mixed; onChange(el.checked); });
  return el;
}
if (typeof window !== 'undefined') window.checkHTML = checkHTML;   // classic 스크립트(js/liner-transform.js)용 — overlayToggleBtnHTML 과 같은 꼴

/* 라벨 + 슬라이더 + 숫자 한 줄(.prop-row) — 「좌우 패딩」 줄이 섹션·프레임 두 패널에 있다(F5, 2026-10-03).
   마크업 사본을 두 벌 두지 않으려고 뺐다. 결과 HTML 은 prop-section 에 있던 줄과 «글자 그대로» 같다. */
export function sliderRowHTML(label, sliderId, numberId, { min, max, step, value }) {
  return `<div class="prop-row">
        <span class="prop-label">${label}</span>
        <input type="range" class="prop-slider" id="${sliderId}" min="${min}" max="${max}" step="${step}" value="${value}">
        <input type="number" class="prop-number" id="${numberId}" min="${min}" max="${max}" step="${step}" value="${value}">
      </div>`;
}

/* ══ 회전 줄 — «한 벌» (Q17 · Q20 · 시안 v10 · 현빈 GO 261120) ══════════════════════════════════════
 * 한 줄 = [각도 칸(아이콘 끌기 · 숫자 · «°»)] + [90° 회전 · 좌우 반전 · 상하 반전] 반반(시안 v10 실측 89 | 27·27·27).
 * ★각도 칸 id 는 블럭마다 «옛 숫자 칸 id 그대로» — 그 칸의 input/change 배선(블럭마다 다른 회전 적용 · 이력)이 그대로 돈다.
 *   슬라이더는 없다(Q20 · 숫자 + ° · ↑↓ 키 = 브라우저 숫자 칸 기본 · Shift 큰 걸음은 앱 숫자 칸 관례에 없어 안 둔다).
 * ★반전 = js/block-flip.js(저장 키 dataset.flipH/V · 프레임과 같은 키). 단추는 이 줄이 배선한다(wireRotRow).
 *   이미 제 단추가 있는 블럭(프레임 ss-* · 벡터 vb-*)은 ids 로 옛 id 를 넘기고 wire 는 부르지 않는다(옛 배선 그대로). */
const _ROT_ICON = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" aria-hidden="true"><path d="M2 2v8h8"/><path d="M2 6a4 4 0 0 1 4 4"/></svg>';
/* 0.9.17 24행 STD6-KOFIX-FAMILY-FLAG(f3 · 지디 ⓐ+ⓑ) — 영어 = «그 블럭 제 묶음 깃발 켬» · 블럭 없음·제 묶음 없음(말풍선 등) = 옛 «아무 깃발 켬»
   → 켬 전부·끔 전부 = 옛 바이트 · 묶음 하나 끈 판만 그 블럭 한글. 떠 있는 감싸개(글 프레임 .frame-block[data-text-frame] · 도형 래퍼 :scope > .shape-block)는 안 블럭으로 가름(감싸개 = frame 묶음으로 잘못 잡힘 막음) */
export function stdEnFor(el) {
  const D = globalThis.dstdApply, S = D?.FAMILY_SEL, any = Object.values(D?.FAMILY || {}).some(Boolean);
  if (!el?.matches || !S || !D.famOf) return any;
  const inner = el.querySelector?.(':scope > .shape-block') || (el.matches('.frame-block[data-text-frame="true"]') ? el.querySelector(Object.entries(S).filter(([f]) => f !== 'frame').flatMap(([, q]) => q).join(',')) : null);
  const b = inner || el, owns = Object.values(S).some((qs) => qs.some((q) => b.matches(q)));
  return owns ? !!D.famOf(b) : any;
}
const _EN = (b) => stdEnFor(b);   /* 공용 회전 줄 글 영어 = 깃발 켬만(대성 e030771 낱말 답 · 끔 = 옛 한글 바이트) · 블럭 = rotRowHTML({ block }) — 안 넘기면 옛 «아무 깃발» */
const _ROT_EN = { r90: 'Rotate 90° clockwise', fh: 'Flip horizontal', fv: 'Flip vertical' };
const _rotLab = (k, b) => (_EN(b) ? _ROT_EN[k] : _ROT_BTN[k][0]);
const _ROT_BTN = {
  r90: ['90° 시계 방향 회전', '<svg fill="none" height="16" viewBox="0 0 16 16" width="16"><path d="M11.5 4.5A5 5 0 1 0 13 8" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4"/><polyline points="9,2 12,4.5 9.5,7.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4"/></svg>'],
  fh: ['좌우 반전', '<svg fill="none" height="16" viewBox="0 0 16 16" width="16"><path d="M8 2v12M4 4l-2 4 2 4M12 4l2 4-2 4" stroke="currentColor" stroke-linecap="round" stroke-width="1.4"/><path d="M8 5v6l-4-3z" fill="currentColor" opacity=".35"/></svg>'],
  fv: ['상하 반전', '<svg fill="none" height="16" viewBox="0 0 16 16" width="16"><path d="M2 8h12M4 4l4-2 4 2M4 12l4 2 4-2" stroke="currentColor" stroke-linecap="round" stroke-width="1.4"/><path d="M5 8h6l-3 4z" fill="currentColor" opacity=".35"/></svg>'],
};
/** p = id 접두(기본 단추 id `${p}-rot-90` · `${p}-flip-h` · `${p}-flip-v`) · numberId = 옛 각도 숫자 칸 id · ids 로 단추 id 를 바꿔 줄 수 있다 */
export function rotRowHTML({ p, numberId, value = 0, flipH = false, flipV = false, ids = {}, min = -180, max = 180, flipWhy = '', why = '', block = null } = {}) {   // flipWhy = 반전 막힘 까닭(C7 에셋 · 새 저장 키 0) · why = S0-2 줄 통째 흐림 까닭(199·490 회전 못 받는 블럭) · 안 넘기면 옛 바이트
  if (why) return _rotRowOffHTML({ p, numberId, value, ids, min, max, why, block });
  const id = { r90: ids.r90 || `${p}-rot-90`, fh: ids.fh || `${p}-flip-h`, fv: ids.fv || `${p}-flip-v` };
  const btn = (k, on) => (flipWhy && k !== 'r90')
    ? `<button type="button" class="prop-align-btn" id="${id[k]}" disabled aria-disabled="true" title="${flipWhy}" aria-label="${_rotLab(k, block)} — ${flipWhy}" aria-pressed="false">${_ROT_BTN[k][1]}</button>`
    : `<button type="button" class="prop-align-btn${on ? ' active' : ''}" id="${id[k]}" title="${_rotLab(k, block)}" aria-label="${_rotLab(k, block)}"${k === 'r90' ? '' : ` aria-pressed="${on}"`}>${_ROT_BTN[k][1]}</button>`;
  return `
      <div class="prop-row prop-rot-row">
        <div class="prop-icon-input"><span class="prop-rot-scrub" id="${numberId}-scrub" title="${_EN(block) ? 'Drag to change the angle' : '좌우로 끌면 각도가 바뀐다'}">${_ROT_ICON}</span><input type="number" class="prop-number" id="${numberId}" min="${min}" max="${max}" step="1" value="${value}" aria-label="${_EN(block) ? 'Rotation' : '회전 각도'}"><span class="prop-unit">°</span></div>
        <div class="prop-align-group prop-rot-btns">${btn('r90', false)}${btn('fh', flipH)}${btn('fv', flipV)}</div>
      </div>`;
}
/* S0-2 — 회전 줄 통째 흐림(같은 id · 같은 꼴 · 칸·단추 다 disabled + 까닭 title · 줄에도 title) · 반전 눌림 0 */
function _rotRowOffHTML({ p, numberId, value, ids, min, max, why, block = null }) {
  const id = { r90: ids.r90 || `${p}-rot-90`, fh: ids.fh || `${p}-flip-h`, fv: ids.fv || `${p}-flip-v` };
  const dis = ` disabled aria-disabled="true" title="${why}"`;
  const btn = (k) => `<button type="button" class="prop-align-btn" id="${id[k]}"${dis} aria-label="${_rotLab(k, block)} — ${why}"${k === 'r90' ? '' : ' aria-pressed="false"'}>${_ROT_BTN[k][1]}</button>`;
  return `
      <div class="prop-row prop-rot-row" data-rot-off title="${why}">
        <div class="prop-icon-input"><span class="prop-rot-scrub" id="${numberId}-scrub" aria-disabled="true" title="${why}">${_ROT_ICON}</span><input type="number" class="prop-number" id="${numberId}" min="${min}" max="${max}" step="1" value="${value}" readonly aria-disabled="true" title="${why}" aria-label="${_EN(block) ? 'Rotation' : '회전 각도'} — ${why}"><span class="prop-unit">°</span></div>
        <div class="prop-align-group prop-rot-btns">${btn('r90')}${btn('fh')}${btn('fv')}</div>
      </div>`;
}
/** 회전 줄 배선 — 90°(옛 각도 칸에 값을 넣고 input·change 를 쏜다 = 그 블럭의 회전·이력 길 그대로) · 반전(host dataset · push-after) · 아이콘 끌기.
 *  host = () => 회전이 걸리는 요소(텍스트 = 텍스트 프레임 또는 글 블럭 · 그 밖 = 블럭). */
export function wireRotRow({ p, numberId, host, ids = {}, scrubOnly = false } = {}) {   // scrubOnly = 90°·반전 단추가 이미 제 배선을 가진 블럭(프레임 · 벡터)
  const n = document.getElementById(numberId);
  if (!n) return;
  const id = { r90: ids.r90 || `${p}-rot-90`, fh: ids.fh || `${p}-flip-h`, fv: ids.fv || `${p}-flip-v` };
  /* QA2 M4 — «-30» 을 칠 수 있게: 치는 중 값이 숫자가 아니면(«-» 순간 value='') 블럭 배선(input → 0 으로 고쳐 씀)까지 가지 않게 막는다(캡처 · 같은 칸의 다른 듣개보다 먼저).
     끝낼 때(change)도 숫자가 아니면 마지막 숫자로 되돌린다. 블럭마다 따로 고치지 않고 이 한 자리. */
  let last = n.value;
  n.addEventListener('input', (e) => { if (!Number.isFinite(parseFloat(n.value))) { e.stopImmediatePropagation(); return; } last = n.value; }, true);
  n.addEventListener('change', () => { if (!Number.isFinite(parseFloat(n.value))) n.value = last; }, true);
  const set = (v, commit) => {
    let d = ((Math.round(v) % 360) + 360) % 360; if (d > 180 && +n.min >= -180) d -= 360;   // -180~180 칸만 접는다(프레임·벡터 0~360 은 그대로)
    n.value = d; n.dispatchEvent(new Event('input', { bubbles: true }));
    if (commit) n.dispatchEvent(new Event('change', { bubbles: true }));
  };
  if (!scrubOnly) document.getElementById(id.r90)?.addEventListener('click', () => set((parseInt(n.value) || 0) + 90, true));
  if (!scrubOnly) for (const [k, axis, label] of [['fh', 'flipH', _rotLab('fh')], ['fv', 'flipV', _rotLab('fv')]]) {
    const b = document.getElementById(id[k]);
    b?.addEventListener('click', () => {
      const on = window.toggleFlip?.(host(), axis);
      b.classList.toggle('active', !!on); b.setAttribute('aria-pressed', String(!!on));
      window.scheduleAutoSave?.();
      window.pushHistory?.(label);   // 적용 먼저 → 이력(push-after)
    });
  }
  const sc = document.getElementById(`${numberId}-scrub`);
  sc?.addEventListener('pointerdown', (e) => {
    if (e.button || isFieldOff(n)) return;   // S0-2 흐림 줄 = 끌기 0(S1: readOnly·aria-disabled 도)
    const x0 = e.clientX, v0 = parseInt(n.value) || 0;
    const move = (ev) => set(v0 + Math.round(ev.clientX - x0), false);
    sc.setPointerCapture(e.pointerId);
    sc.addEventListener('pointermove', move);
    sc.addEventListener('lostpointercapture', () => { sc.removeEventListener('pointermove', move); n.dispatchEvent(new Event('change', { bubbles: true })); }, { once: true });
    e.preventDefault();
  });
}

/** 공용 kind 고르개 줄(8910 06·09 kindRow 한 꼴 · 골든 06/09/11/38/39 목표) — 라벨 «Text style» + 글 꼴 7(+ extra 갈래) select.
 *  id = 줄 안 감싸개(골든 칸 id) · selectId = select 자체 id(06 = txt-kind) · value = 고른 갈래 값.
 *  why = 통째 흐림: 감싸개·select 둘 다 aria-disabled + title(맥 호버 까닭 · native disabled 0) · select 는 tabindex -1 + CSS 누름 0(.ui-kind-select).
 *  blank = 첫 칸 «—»(빈 값 · disabled = 다시 못 고름 · 지디 ⓑ 말풍선 «글 꼴 켜진 칸 0» 현빈 261120).
 *  why 는 부르는 쪽 상수(LG_NA.kind 등)만 — 사용자 글 넣지 말 것. 붙인 곳 = 09 라벨 묶음(#344) · 06·11·38·39 = STD-MIGRATE-KIND-ROW-01. */
export const KIND_TEXT_STYLES = [['tb-h1', 'H1'], ['tb-h2', 'H2'], ['tb-h3', 'H3'], ['tb-body', 'Body'], ['tb-caption', 'Cap'], ['tb-bullet', 'Bullet'], ['tb-label', 'Label']];
export function kindSelectRowHTML({ id = '', selectId = '', label = 'Text style', options = KIND_TEXT_STYLES, value = '', extra = [], why = '', blank = false }) {   // label·options = 38 Variant·39 Style 등(#364) · 기본 = 09 바이트 그대로
  const dim = why ? ` aria-disabled="true" title="${why}"` : '';
  const opts = (blank ? `<option value="" disabled${value ? '' : ' selected'}>—</option>` : '') + [...options, ...extra].map(([v, t]) => `<option value="${v}"${v === value ? ' selected' : ''}>${t}</option>`).join('');
  return `
      <div class="prop-row"><span class="prop-label">${label}</span>
        <div class="ui-kind-select"${id ? ` id="${id}"` : ''}${dim}><select class="prop-select"${selectId ? ` id="${selectId}"` : ''} aria-label="${label}"${dim}${why ? ' tabindex="-1"' : ''}>${opts}</select></div>
      </div>`;
}

/** 라벨 끌기(숫자 칸 옆 아이콘을 좌우로 끌면 값이 바뀐다 · 슬라이더 대신 — 표준 Appearance·Layout 공용).
 *  끄는 동안 = input(그리기만) · 놓을 때 = change 한 번(이력·저장은 그 칸의 change 배선이 한다) · 1px = 1 · min/max 로 자름. */
/** 흐린 칸 규약(DISABLED-TEXT-INPUT-TO-ARIA-01 · S1 0.9.15) — 글·숫자 칸 = native disabled 0 · readOnly + aria-disabled(맥 호버 title 살림) · 그 밖(select·button·color) = disabled 그대로. */
const _TEXTLIKE = /^(text|number|search|tel|url|email|)$/;
export function isFieldOff(el) { return !!el && (el.disabled || el.readOnly || el.getAttribute?.('aria-disabled') === 'true'); }
export function setFieldOff(el, on) {
  if (!el) return;
  if ((el.tagName === 'INPUT' && _TEXTLIKE.test(el.type)) || el.tagName === 'TEXTAREA') { el.readOnly = !!on; el.disabled = false; } else el.disabled = !!on;
  if (on) el.setAttribute('aria-disabled', 'true'); else el.removeAttribute('aria-disabled');
}
/* #293(지디 판 ⓑ) — 흐린 글·숫자 칸(readOnly + aria-disabled · 위 setFieldOff 와 HTML 그대로 꼴 둘 다)은 누름에 초점이 들어갔다(native disabled 와 다름) → 문서 한 곳에서 누름 기본만 막음 = 초점 0 · title 호버 살음 · 단추·select·색(아래 #176 = 누름 초점) 손 0 */
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') document.addEventListener('mousedown', (e) => {
  const el = e.target;
  if (el?.getAttribute?.('aria-disabled') === 'true' && ((el.tagName === 'INPUT' && _TEXTLIKE.test(el.type)) || el.tagName === 'TEXTAREA')) {
    e.preventDefault();
    /* #176 ⑦ — 초점은 안 들이되 앞서 누른 단추·토글(예 단순 카드 Transparent)에 남겨 두지도 않음: 남으면 뒤 Enter·Space 가 그 단추를 눌러 값이 바뀜 · 맨 글자는 editor.js _dimPressed 가 막음 */
    const a = document.activeElement; if (a && a !== document.body && a !== el) a.blur?.();
  }
}, true);
/** #176(현빈 OK · 0.9.15 · C5 꼴) — 단추·select·color 흐림 = native disabled 0 · aria-disabled + 까닭 title · 누름 = 초점만(단축키 안 샘) · 키 = Tab 만 · 값 바꿈 0. 끄면 aria 만 걷음(막이는 aria 를 보고 쉼). */
const _ctlOffWired = new WeakSet();
const _ctlOffStop = (e) => {
  const el = e.currentTarget;
  if (el.getAttribute('aria-disabled') !== 'true' || (e.type === 'keydown' && (e.key === 'Tab' || e.key === 'Escape' || e.metaKey || e.ctrlKey))) return;   // 전역 ⌘Z·⌘S·⌘=·Esc 살림(맨 글자는 막음 · _dimPressed)
  e.preventDefault(); e.stopImmediatePropagation();
  if (e.type === 'mousedown') el.focus();
};
export function setCtlOff(el, on, why) {
  if (!el) return;
  el.disabled = false;
  if (on) { el.setAttribute('aria-disabled', 'true'); if (why) el.title = why; } else el.removeAttribute('aria-disabled');
  if (!_ctlOffWired.has(el)) { _ctlOffWired.add(el); ['mousedown', 'click', 'keydown'].forEach((t) => el.addEventListener(t, _ctlOffStop, true)); }
}
export function wireNumberScrub(handle, input, { min = -Infinity, max = Infinity } = {}) {
  if (!handle || !input) return;
  handle.addEventListener('pointerdown', (e) => {
    if (e.button || isFieldOff(input)) return;   // 막힌 칸(로고 폭 등)은 끌기도 막힘(S1: readOnly·aria-disabled 도)
    const x0 = e.clientX, v0 = parseFloat(input.value) || 0;
    let moved = false;
    const move = (ev) => {
      const v = Math.min(max, Math.max(min, v0 + Math.round(ev.clientX - x0)));
      if (String(v) === input.value) return;
      moved = true; input.value = String(v); input.dispatchEvent(new Event('input', { bubbles: true }));
    };
    handle.setPointerCapture(e.pointerId);
    handle.addEventListener('pointermove', move);
    handle.addEventListener('lostpointercapture', () => { handle.removeEventListener('pointermove', move); if (moved) input.dispatchEvent(new Event('change', { bubbles: true })); }, { once: true });
    e.preventDefault();
  });
}

/* ══ 접이식 절 머리·몸 — «한 벌» (1017t1d2, 2026-10-17 태양) ═══════════════════════════════
 * ★출처 — js/props/prop-grid.js `_grdOpenSections` / `_grdSecOpen` / `_grdSecToggle` /
 *   `_grdDisclosureHtml` / `_grdWireDisclosure` 를 «여기 한 곳」으로 올렸다(2026-09-24 세운 부품,
 *   그리드 패널 안 다섯 절이 이미 쓴다 — cellall·cell·rule·line·size). prop-grid.js 는 이제 이
 *   함수들을 import 해 쓴다(사본 아님 · 몸통 글자 하나도 안 바꿨다).
 * ★카드 패널(prop-simple-card.js)의 「Card Grid」 절도 ★같은 부품을 쓴다 — 두 번째 소비자가
 *   생겨 비로소 «공용 자리»가 됐다(MEMORY: 명부가 둘이면 안 된다 — 파생시켜 하나로).
 * ★WeakMap 은 «블록 엘리먼트」로 갈린다 — 그리드 블럭과 카드 블럭이 ★같은 WeakMap 을 쓰더라도
 *   키(block)가 서로 다른 DOM 노드이므로 절대 섞이지 않는다. 절 이름(key)도 호출부가 각자 고른다
 *   (그리드 = 'cellall'|'cell'|'rule'|'size'|줄 키, 카드 = 'cardgrid' 등) — 모듈이 같아도 이름이
 *   같은 블록 안에서만 부딪힌다(한 블록이 그리드이면서 카드일 수는 없다).
 * ⛔두 벌 만들지 마라 — 접이식 절이 또 필요하면 여기를 쓴다. */
const _discOpenSections = new WeakMap();
/* ★t2-06 ⌘Z: history.js restoreSnapshot 은 블럭을 «같은 id 의 새 요소» 로 갈아끼운다 → 요소 키 WeakMap 이
 *   비어 펼친 절이 도로 접혔다. id 가 있으면 id 로 든다(문자열 몇 개 — 저장본 무관). id 없는 요소만 WeakMap. */
const _discOpenById = new Map();
const _discGet = (block) => (block?.id ? _discOpenById.get(block.id) : _discOpenSections.get(block)) || {};
/** dflt — 사람이 아직 안 건드렸을 때의 기본(미지정 = 접힘). 한 번 눌러 상태가 생기면 그 값이 이긴다. */
export function discSecOpen(block, key, dflt = false) {
  const v = _discGet(block)[key];
  return v === undefined ? dflt === true : v === true;
}
export function discSecToggle(block, key, dflt = false) {
  const next = { ..._discGet(block), [key]: !discSecOpen(block, key, dflt) };
  if (block?.id) _discOpenById.set(block.id, next); else _discOpenSections.set(block, next);
  return next[key];
}
/** 접이식 절 머리글 HTML — ⛔산출 바이트를 바꾸지 마라(prop-grid.js 옛 `_grdDisclosureHtml`과 글자 그대로 같다 —
 *   tests/unit/disclosure-chevron-ssot.test.mjs 와 그리드 쪽 그물이 이 바이트를 지킨다).
 *   ★절 «안» 하위 접기 전용. 표준 절 머리(_panel-frame.js)는 접기가 없어(패널 재설계 1차 · 현빈 확정) 이걸 안 부른다. */
export function disclosureSectionHtml(id, title, open) {
  return `
      <div class="prop-section-title" id="${id}" role="button" tabindex="0"
           style="display:flex;align-items:center;gap:6px;cursor:pointer;"
           title="${open ? 'Collapse' : 'Expand'}">
        ${disclosureChevronHtml(open)}
        <span style="flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${title}</span>
      </div>`;
}
/** 접이식 절의 배선 — 패널을 다시 그리지 않는다(재렌더는 곧 포커스 상실이다). ⛔각도 식은
 *   disclosureSectionHtml 과 같은 값이어야 한다(갈리면 첫 클릭에 그림이 튄다). */
export function wireDisclosureSection(block, key, headId, bodyId, dflt = false) {
  const head = document.getElementById(headId);
  const body = document.getElementById(bodyId);
  const arrow = head?.querySelector('svg');
  head?.addEventListener('click', () => {
    const open = discSecToggle(block, key, dflt);
    if (body) body.style.display = open ? 'block' : 'none';
    if (arrow) arrow.style.transform = `rotate(${open ? 0 : -90}deg)`;
    head.title = open ? 'Collapse' : 'Expand';   // S1-add X15(지디): foldToggleHTML 과 같은 짧은 동사
  });
}

/* ── 움직임 블럭 GIF 단추(0.9.13 MOTION · 슬라이드·그리드 신호등 공용) — 텍스트 패널(prop-text.js _applyAnimGate)과 같은 꼴·판정·«왜 안 눌리나» 글.
 *   노출 = animGifVisible(feature-flags.js 한 자리 · 관리자). 클래스 = 텍스트 패널 단추와 같은 prop-anim-btn(새 CSS 0).
 *   ★단추만 낸다 — 절은 부르는 쪽이 우측패널 틀로 sec('gif', animGifBtnHTML(), { fold: 'closed' }) (현빈 12765 Q2 · 옛 Export 절) (텍스트 패널 txt-anim-section 과 같은 Export 절 · cand3 panel-section-gate). */
export function animGifBtnHTML() {
  return `
      <button class="prop-anim-btn" id="open-anim-btn">
        <svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="1" y="3" width="12" height="8" rx="1.5"/>
          <path d="M5 6l3 1.5L5 9V6z" fill="currentColor" stroke="none"/>
        </svg>
        애니메이션 GIF 만들기
      </button>`;
}
export function wireAnimGifBtn(btn, block) {
  const adminState = () => (window.__admin && typeof window.__admin.state === 'function' ? window.__admin.state() : null);
  const gate = () => {
    if (!btn?.isConnected) return;
    const visible = window.animGifVisible ? window.animGifVisible(window.ANIM_GIF_ENABLED, adminState()) : false;
    /* P5(현빈 UX 판 · G1 g1-ux14-tb P5) — 못 쓰면(비어드민 · ANIM_GIF_ENABLED 끔) GIF 절째 숨김(흐린 단추·툴팁 0) · 늦은 __admin.refresh 뒤 어드민이면 이 gate 가 다시 불려 절이 섬 */
    const _sec = btn.closest('.prop-section[data-sec="gif"]');
    if (_sec) _sec.hidden = !visible;
    btn.disabled = !visible;
    btn.onclick = visible ? () => window.openAnimModal(block) : null;
    if (visible) { btn.removeAttribute('aria-disabled'); btn.style.opacity = ''; btn.style.cursor = ''; btn.title = ''; return; }
    btn.setAttribute('aria-disabled', 'true'); btn.style.opacity = '0.4'; btn.style.cursor = 'default';
    btn.title = window.ANIM_GIF_ENABLED === true ? '어드민 계정에서만 사용할 수 있습니다' : '이번 버전에서는 사용할 수 없습니다';
  };
  gate();
  if (window.ANIM_GIF_ENABLED === true && !adminState() && window.__admin && typeof window.__admin.refresh === 'function') {
    Promise.resolve(window.__admin.refresh()).then(gate).catch(() => {});
  }
}

/* U403 표준 절 머리 접기 게이트(통합 임자 · 공용 기계 갈음) — dstd 묶음 깃발(FAMILY) 켠 블럭만 { fold:'open' } · compTabInScope 는 COMP_TAB_SCOPE(깃발과 무관)도 참이라 끔 패널에 접기가 샘 */
/* 깃발 읽기 = 전역 dstdApply(props → dstd import 0 · apply.js 가 이 파일을 import 하니 거꾸로 import 하면 순환 → 부트 깨짐 · G3 41dd5cb68 회귀) */
export const stdFold = (block) => { const A = globalThis.dstdApply; return A?.FAMILY && Object.keys(A.FAMILY).some((f) => A.FAMILY[f] && (A.FAMILY_SEL?.[f] || []).some((q) => block?.matches?.(q))) ? { fold: 'open' } : {}; };
