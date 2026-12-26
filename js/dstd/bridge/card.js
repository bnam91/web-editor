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
const CMPCELL = '캔버스에서 칸을 고르면 써요';
const CVBLK = '블럭 판에서 써요 — 카드 고름을 풀어요(Esc)';
const CVBSEL = '캔버스에서 카드를 고르면 써요';
const IMGCELL = '캔버스에서 그림 칸을 고르면 써요';
/* 항목 안 칸 줄(목록 덩이째 = 위 항목 줄 · 계획 ②-4) = 줄은 남기고 카탈로그 뼈대 칸 흐림(판정 10 (가) «숨기지 말고 흐림») — skip 으로 줄째 지우면 문서 줄이 빠짐 */
const dimRows = (rids, why) => Object.fromEntries(rids.flatMap((r) => ['0-0', '0-1', '0-2', 'end'].map((k) => [`${r}:${k}`, why])));
const CHB_ITEM = '메시지 칸 안에서 고쳐요 — 위 메시지 목록';
const CVB_ITEM = '카드·칸 안에서 고쳐요 — 위 카드 목록';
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
    { sel: '.infocard-block[data-variant="price"]', p: 'ifc', blk: '51',
      sec: { template: TPL,
        fill: { 'color:0-0': 'ifc-fill-box' },
        selection: { 'accent:0-0': 'ifc-accent-field', 'text-color:0-0': 'ifc-text-field', 'secondary:0-0': 'ifc-sub-field' },
      },
      exc: {
        fill: { dim: { 'cvar:0-0': '이 블럭은 색 변수 칩을 받지 않아요' } },
        layout: { skip: ['*'] }, typography: { skip: ['*'] }, effects: { skip: ['*'] },
      } },
    { sel: '.infocard-block[data-variant="review"]', p: 'ifc', blk: '52',
      sec: { template: TPL,
        fill: { 'color:0-0': 'ifc-fill-box' },
        selection: { 'accent:0-0': 'ifc-accent-field', 'text-color:0-0': 'ifc-text-field', 'secondary:0-0': 'ifc-sub-field' },
      },
      exc: {
        fill: { dim: { 'cvar:0-0': '이 블럭은 색 변수 칩을 받지 않아요' } },
        layout: { skip: ['*'] }, typography: { skip: ['*'] }, effects: { skip: ['*'] },
      } },
    { sel: '.infocard-block[data-variant="countup"]', p: 'ifc', blk: '53',
      sec: { template: TPL,
        typography: { 'weight-size:0-1': 'ifc-typo-size-number' },
        fill: { 'color:0-0': 'ifc-fill-box' },
        selection: { 'accent:0-0': 'ifc-accent-field', 'text-color:0-0': 'ifc-text-field', 'secondary:0-0': 'ifc-sub-field' },
      },
      exc: {
        typography: { dim: {
          'font:0-0': '숫자 크기만 받아요 — 그리개가 numSize 하나만 읽어요',
          'weight-size:0-0': '숫자 크기만 받아요 — 그리개가 numSize 하나만 읽어요',
          'text-style:0-0': '숫자 크기만 받아요 — 그리개가 numSize 하나만 읽어요',
          'line-height:0-0': '숫자 크기만 받아요 — 그리개가 numSize 하나만 읽어요',
          'line-height:0-1': '숫자 크기만 받아요 — 그리개가 numSize 하나만 읽어요',
          'text-alignment:0-0': '숫자 크기만 받아요 — 그리개가 numSize 하나만 읽어요',
        } },
        fill: { dim: { 'cvar:0-0': '이 블럭은 색 변수 칩을 받지 않아요' } },
        layout: { skip: ['*'] }, effects: { skip: ['*'] },
      } },
    { sel: '.infocard-block', p: 'ifc', blk: '49',
      sec: { template: TPL,
        typography: { 'weight-size:0-1': 'ifc-typo-size-number' },
        fill: { 'color:0-0': 'ifc-fill-box' },
        selection: { 'accent:0-0': 'ifc-accent-field', 'text-color:0-0': 'ifc-text-field', 'secondary:0-0': 'ifc-sub-field' },
      },
      exc: {
        typography: { dim: {
          'font:0-0': '숫자 크기만 받아요 — 그리개가 numSize 하나만 읽어요',
          'weight-size:0-0': '숫자 크기만 받아요 — 그리개가 numSize 하나만 읽어요',
          'text-style:0-0': '숫자 크기만 받아요 — 그리개가 numSize 하나만 읽어요',
          'line-height:0-0': '숫자 크기만 받아요 — 그리개가 numSize 하나만 읽어요',
          'line-height:0-1': '숫자 크기만 받아요 — 그리개가 numSize 하나만 읽어요',
          'text-alignment:0-0': '숫자 크기만 받아요 — 그리개가 numSize 하나만 읽어요',
        } },
        fill: { dim: { 'cvar:0-0': '이 블럭은 색 변수 칩을 받지 않아요' } },
        layout: { skip: ['*'] }, effects: { skip: ['*'] },
      } },
    { sel: '.cert-block', p: 'crt', blk: '41', compDoc: 'section-component-41@main',
      sec: {
        kind: { 'crt-mode:0-0': 'crt-mode', 'crt-grid-picker': ['crt-grid-picker', 'crt-grid-picker-label'], 'crt-preset:0-0': 'crt-preset' },
        content: { 'crt-samples:0-0': 'crt-samples', 'crt-count-number:0-0': 'crt-count-number' },
        'special:Callouts': { 'crt-callouts:0-0': 'crt-callouts', 'crt-titlesize-number:0-0': 'crt-titlesize-number', 'crt-descsize-number:0-0': 'crt-descsize-number', 'crt-title-color:0-0': 'crt-title-color', 'crt-desc-color:0-0': 'crt-desc-color', 'crt-line-color:0-0': 'crt-line-color' },
        layout: { 'gap:0-0': 'crt-gapx-number', 'gap:0-1': 'crt-gapy-number' },
        effects: { 'effects/shadow-preset': 'crt-fx-sh' },
        template: TPL,
      },
      exc: {
        layout: { dim: {
          'dimensions:0-0': '이 블럭은 이 칸을 받지 않아요',
          'dimensions:0-1': '이 블럭은 이 칸을 받지 않아요',
          'dimensions:end': '이 블럭은 이 칸을 받지 않아요',
          'indiv-pad:0-0': '이 블럭은 이 칸을 받지 않아요',
          'clip-content:0-0': '이 블럭은 이 칸을 받지 않아요',
        } },
        typography: { skip: ['*'] }, fill: { skip: ['*'] }, selection: { skip: ['*'] },
        kind: { dimIfMissing: { 'crt-grid-picker': '격자 모드에서 써요 — 모드를 «격자»로 바꿔요', 'crt-preset:0-0': '스택 모드에서 써요 — 모드를 «스택»으로 바꿔요' } },
        content: { dimIfMissing: { 'crt-count-number:0-0': '격자 모드는 장 수 = 열 × 행이에요 — 피커로 바꿔요' } },
        'special:Callouts': { dimIfMissing: Object.fromEntries(['crt-titlesize-number', 'crt-descsize-number', 'crt-title-color', 'crt-desc-color', 'crt-line-color'].map((k) => [k + ':0-0', '«지시선 글»을 켜면 써요'])) },
      } },
    { sel: '.innercard-block', p: 'icd', blk: '50', compDoc: 'section-component-50@main',
      sec: { content: { 'icd-line-input': ICD_LINES }, fill: { 'color:0-0': 'icd-fill-box' }, effects: { 'effects/shadow-preset': 'icd-fx-shadow' }, template: TPL },
      exc: {
        fill: { dim: { 'cvar:0-0': '이 블럭은 색 변수 칩을 받지 않아요' } },
        layout: { skip: ['*'] }, typography: { skip: ['*'] }, selection: { skip: ['*'] },
      } },
    { sel: '.step-block', p: 'stb', blk: '35', compDoc: 'section-component-35@main',
      sec: { template: TPL,
        kind: { 'stb-style:0-0': 'stb-style', 'stb-orient': 'stb-orient', 'stb-align-group': 'stb-align-group' },
        content: { 'stb-step-chips': 'stb-step-chips', 'stb-add-step:0-0': 'stb-add-step', 'stb-title-input': 'stb-steps-list', 'stb-desc-size-number:0-0': 'stb-desc-size-number' },
        'special:Badge': { 'stb-start-number:0-0': 'stb-start-number', 'stb-badge-fmt-select:0-0': 'stb-badge-fmt-select' },
        typography: { 'weight-size:0-1': 'stb-title-size-number' },
        fill: { 'color:0-0': 'stb-card-bg-row' },
        layout: { 'gap:0-0': 'stb-gap-number' },
        selection: { 'accent:0-0': 'stb-num-color-field', 'text-color:0-0': 'stb-title-color-field', 'secondary:0-0': 'stb-desc-color-field' },
      },
      exc: {
        layout: { dim: {
          'gap:0-1': '이 블럭은 간격이 하나예요',
          'dimensions:0-0': '이 블럭은 이 칸을 받지 않아요',
          'dimensions:0-1': '이 블럭은 이 칸을 받지 않아요',
          'dimensions:end': '이 블럭은 이 칸을 받지 않아요',
          'exclude-padding:0-0': '이 블럭은 이 칸을 받지 않아요',
          'clip-content:0-0': '이 블럭은 이 칸을 받지 않아요',
        } },
        typography: { keepOld: ['weight-size'], notes: ['판정 대기 · 지디 261223 ⓑ · 부위 라벨(지디 판정 A4 261128 · rpqa g4#8) 유지 — 크기 줄(weight-size)만 옛 몸 그대로'], dim: {
          'font:0-0': '크기만 받아요 — 그리개가 titleSize 하나만 읽어요',
          'weight-size:0-0': '크기만 받아요 — 그리개가 titleSize 하나만 읽어요',
          'text-style:0-0': '크기만 받아요 — 그리개가 titleSize 하나만 읽어요',
          'line-height:0-0': '크기만 받아요 — 그리개가 titleSize 하나만 읽어요',
          'line-height:0-1': '크기만 받아요 — 그리개가 titleSize 하나만 읽어요',
          'text-alignment:0-0': '크기만 받아요 — 그리개가 titleSize 하나만 읽어요',
        } },
        fill: { dim: { 'cvar:0-0': '이 블럭은 색 변수 칩을 받지 않아요' } },
        effects: { skip: ['*'] },
      } },
    { sel: '.comparison-block', p: 'cmp', blk: '43', compDoc: 'section-component-43@main',
      note: ['U403 A5(지디·대성 261227) — 깃발 card 켜면 늘 막힌 칸 안 그림(prop-comparison.js): Appearance 머리 눈(블럭 보이기 보류) · 칸 안 고름 때 블럭 Fill 통째 흐림(dimAllWhy · 칠 키 없음 = Column Colors) · 칸 Fill(cmpc-fill) 눈 «곧 지원»·− «지울 수 없어요» — 그림 배경 줄(_imgBgRow·✕)·칸 고름 Fill 은 산 그대로'],
      sec: { template: TPL,
        content: { 'cmp-col-add:0-0': 'cmp-col-add', 'prop-cell-card': CMP_COLS, 'cmp-img-pick-btn:0-0': 'cmp-img-pick-btn', 'cmp-img-fit-group': 'cmp-img-fit-group', 'cmp-img-scale-num:0-0': 'cmp-img-scale-num', 'cmp-rfont-size-number:0-0': 'cmp-rfont-size-number' },
        'special:Featured': { 'cmp-cell-section': 'cmp-cell-section', 'cmp-cell-cap:0-0': 'cmp-cell-cap', 'cmp-feat-group': 'cmp-feat-group', 'cmp-scale-num:0-0': 'cmp-scale-num' },
        'special:Column Colors': { 'cmp-c0': CMP_COLORS }, 'special:Fill': { 'cmp-imgbg-color': '[id^="cmp-imgbg-color"]' },   /* 상태 D 덧 머리(그림 배경 색 줄째 · moveComp 걷음) */
        typography: { 'weight-size:0-1': 'cmp-tfont-size-number' }, layout: { 'gap:0-0': 'cmp-rowgap-num' } },
      exc: {
        layout: { dim: {
          'gap:0-1': '이 블럭은 간격이 하나예요',
          'dimensions:0-0': '이 블럭은 이 칸을 받지 않아요',
          'dimensions:0-1': '이 블럭은 이 칸을 받지 않아요',
          'dimensions:end': '이 블럭은 이 칸을 받지 않아요',
          'indiv-pad:0-0': '이 블럭은 이 칸을 받지 않아요',
          'exclude-padding:0-0': '이 블럭은 이 칸을 받지 않아요',
          'clip-content:0-0': '이 블럭은 이 칸을 받지 않아요',
        } },
        typography: { dim: {
          'font:0-0': '블럭 판은 제목 크기만 받아요 — 글꼴·꾸밈은 칸을 골라 바꿔요',
          'weight-size:0-0': '블럭 판은 제목 크기만 받아요 — 글꼴·꾸밈은 칸을 골라 바꿔요',
          'text-style:0-0': '블럭 판은 제목 크기만 받아요 — 글꼴·꾸밈은 칸을 골라 바꿔요',
          'line-height:0-0': '블럭 판은 제목 크기만 받아요 — 글꼴·꾸밈은 칸을 골라 바꿔요',
          'line-height:0-1': '블럭 판은 제목 크기만 받아요 — 글꼴·꾸밈은 칸을 골라 바꿔요',
          'text-alignment:0-0': '블럭 판은 제목 크기만 받아요 — 글꼴·꾸밈은 칸을 골라 바꿔요',
        } },
        fill: { skip: ['color'], dim: {   /* color = 블럭 칠 키 없음(칼럼마다 색 = Column Colors · 칸 칠 = cmpc-bg 산 줄) → 흐린 뼈대 안 그림(U403 A5 note) */
          'cvar:0-0': '이 블럭은 색 변수 칩을 받지 않아요',
        } },
        content: { dim: dimRows(['cmp-row-type', 'cmp-row-h', 'cmp-row-del', 'cmp-row-img', 'cmp-row-add', 'cmp-row-fit'], '줄 칸은 위 열 덩이 안에서 고쳐요'),
          dimIfMissing: { 'cmp-img-pick-btn:0-0': IMGCELL, 'cmp-img-fit-group': IMGCELL, 'cmp-img-scale-num:0-0': IMGCELL, 'cmp-rfont-size-number:0-0': '칸을 고르면 글 크기는 Typography 에서 바꿔요', 'line-host:0-0': '캔버스에서 칸 안 줄을 고르면 써요' } },
        'special:Featured': { dimIfMissing: { 'cmp-cell-section': CMPCELL, 'cmp-cell-cap:0-0': '그림 칸 하나를 고르고 글이 없을 때 써요' } },
        'special:Column Colors': { dim: dimRows(['cmp-c0-2', 'cmp-hd-color-clear', 'cmp-c0-3', 'cmp-c0-4', 'cmp-c0-5', 'cmp-c1', 'cmp-c1-2', 'cmp-c1-3', 'cmp-c1-4'], '열 색은 위 열 덩이 안에서 고쳐요') },
        effects: { skip: ['*'] }, selection: { skip: ['*'] },
      } },
    { sel: '.chat-block', p: 'chb', blk: '36', compDoc: 'section-component-36@main',
      sec: { template: TPL,
        content: { 'chb-show-profile:0-0': 'chb-show-profile', 'chb-prop-item': 'chb-msg-list', 'chb-add-msg:0-0': 'chb-add-msg', 'chb-show-name:0-0': 'chb-show-name' },
        layout: { 'exclude-padding:0-0': 'chb-fullbleed-toggle', 'gap:0-0': 'chb-gap' },
        selection: { 'text-color:0-0': 'chb-color-left-field', 'secondary:0-0': 'chb-color-right-field' },
        typography: { 'weight-size:0-1': 'chb-typo-size-number' },
        fill: { 'color:0-0': 'chb-fill-box' },
      },
      exc: {
        layout: { dim: {
          'gap:0-1': '이 블럭은 간격이 하나예요',
          'dimensions:0-0': '이 블럭은 이 칸을 받지 않아요',
          'dimensions:0-1': '이 블럭은 이 칸을 받지 않아요',
          'dimensions:end': '이 블럭은 이 칸을 받지 않아요',
          'clip-content:0-0': '이 블럭은 이 칸을 받지 않아요',
        } },
        typography: { keepOld: ['weight-size'], notes: ['판정 대기 · 지디 261223 ⓑ · 부위 라벨(지디 판정 A4 261128 · rpqa g4#8) 유지 — 크기 줄(weight-size)만 옛 몸 그대로'], dim: {
          'font:0-0': '글자 크기만 받아요 — 그리개가 fontSize 하나만 읽어요',
          'weight-size:0-0': '글자 크기만 받아요 — 그리개가 fontSize 하나만 읽어요',
          'text-style:0-0': '글자 크기만 받아요 — 그리개가 fontSize 하나만 읽어요',
          'line-height:0-0': '글자 크기만 받아요 — 그리개가 fontSize 하나만 읽어요',
          'line-height:0-1': '글자 크기만 받아요 — 그리개가 fontSize 하나만 읽어요',
          'text-alignment:0-0': '글자 크기만 받아요 — 그리개가 fontSize 하나만 읽어요',
        } },
        fill: { dim: { 'cvar:0-0': '이 블럭은 색 변수 칩을 받지 않아요' } },
        effects: { skip: ['*'] }, selection: { dim: { 'accent:0-0': '이 블럭은 강조색이 없어요 — 왼쪽·오른쪽 글자색만 있어요' } },
        content: { dim: dimRows(['chb-align-btn', 'chb-stars-toggle', 'chb-text-input', 'chb-profile-thumb', 'chb-profile-name-input', 'chb-hide-profile', 'chb-stars-num', 'chb-lines-hint'], CHB_ITEM) },
      } },
    { sel: '.qa-block', p: 'qa', blk: '54',
      sec: { template: TPL },
      exc: {
        layout: { skip: ['*'] }, typography: { skip: ['*'] }, fill: { skip: ['*'] },
        appearance: { skip: ['*'] }, effects: { skip: ['*'] }, selection: { skip: ['*'] },
      } },
    { sel: '.canvas-block', p: 'cvb', blk: '31', compDoc: 'section-component-31@main',
      sec: { template: TPL,
        content: { 'cvb-card-items': 'cvb-card-items', 'cvb-img-shape-group': 'cvb-img-shape-group', 'cvb-desc-number': 'cvb-desc-number', 'cvb-layer-list': 'cvb-layer-list', 'cvbsel-scope': 'cvbsel-scope', 'prop-hint': '.prop-section[data-sec="content"] .prop-hint' },   /* 형제 꼴(#cvbsel-scope ~) 은 범위 칩이 먼저 줄로 떠나면 못 찾아 안내 글이 rest 에서 버려짐(ⓛ 31 card) */
        'special:Icon': { 'cvb-icon-color-pick:0-0': 'cvb-icon-color-pick', 'cvb-iconbg-pick:0-0': 'cvb-iconbg-pick' },
        'special:Card': { 'cvb-title-color-pick:0-0': 'cvb-title-color-pick', 'cvb-desc-color-pick:0-0': 'cvb-desc-color-pick', 'cvbsel-size:0-0': 'cvbsel-size', 'cvbsel-bg': 'cvbsel-bg-pick', 'cvbsel-fit': 'cvbsel-fit', 'cvbsel-img-add:0-0': 'cvbsel-img-add', 'cvbsel-img-del:0-0': 'cvbsel-img-del' },
        'special:Label': { 'cvb-text-bg-swatch': 'cvb-text-bg-swatch', 'cvb-text-bg-top-swatch': 'cvb-text-bg-top-swatch' },
        layout: { 'exclude-padding:0-0': 'cvb-fullbleed-toggle', 'gap:0-0': 'cvb-gap-number' },
        typography: { 'font:0-0': 'cvb-title-font-picker', 'weight-size:0-0': 'cvb-title-font-weight', 'weight-size:0-1': 'cvb-title-number' },
        fill: { 'color:0-0': 'cvb-text-area-controls' },
      },
      exc: {
        layout: { dim: {
          'gap:0-1': '이 블럭은 간격이 하나예요',
          'dimensions:end': '이 블럭은 이 칸을 받지 않아요',
          'clip-content:0-0': '이 블럭은 이 칸을 받지 않아요',
        } },   /* 31 카드 칸 수 피커(cvb-grid-picker) = Design Layout(8910 CTGTB4 v2.6-target tab=Design) — comp 걷음 */
        typography: { dim: {
          'text-style:0-0': '그리개가 제목 글꼴·굵기·크기만 읽어요',
          'line-height:0-0': '그리개가 제목 글꼴·굵기·크기만 읽어요',
          'line-height:0-1': '그리개가 제목 글꼴·굵기·크기만 읽어요',
        } },
        fill: { dim: { 'cvar:0-0': '이 블럭은 색 변수 칩을 받지 않아요' } },
        effects: { skip: ['*'] }, selection: { skip: ['*'] },
        content: { dim: dimRows(['cvb-card-title-input', 'cvb-card-desc-input', 'cvb-slot-input'], CVB_ITEM), dimIfMissing: { 'cvbsel-scope': CVBSEL, 'prop-hint': CVBSEL, 'cvb-card-items': CVBLK, 'cvb-img-shape-group': CVBLK, 'cvb-desc-number': CVBLK, 'cvb-layer-list': '자유 배치 캔버스에서만 써요' } },
        'special:Card': { drop: ['.prop-std-rest > .cvb-text-area-dim:not(:has(input, select, button))'], dimIfMissing: { 'cvb-title-color-pick:0-0': CVBLK, 'cvb-desc-color-pick:0-0': CVBLK, 'cvbsel-bg': CVBSEL, 'cvbsel-size:0-0': CVBSEL, 'cvbsel-fit': CVBSEL, 'cvbsel-img-add:0-0': CVBSEL } },
      } },
    { sel: '.coupon-block', p: 'cpn', blk: '40',
      sec: { template: TPL, fill: { 'color:0-0': 'cpn-fill-box' } },
      exc: {
        fill: { dim: { 'cvar:0-0': '이 블럭은 색 변수 칩을 받지 않아요' } },
        layout: { skip: ['*'] }, typography: { skip: ['*'] }, effects: { skip: ['*'] }, selection: { skip: ['*'] },
      } },
  ],
};
