/* card 묶음 다리(계약 v2 · 손으로 씀 · 근거 = 카탈로그 docs/dstd g1~g8.json 판정 a) — 꼴 = js/dstd/bridge.js 머리말
 * 묶음 공통 sec = 열두 블럭 모두 같은 것만({p} = 블럭 접두어): 정렬 줄 · X/Y · Appearance 통째 · template·export 절 = 계약 v2.1 첫 판 옛 몸(다리 없음)
 * Selection 색 = 판정 1 (가) 반영 중 · 시험 전 — 인포카드 4·스텝·챗 = 표준 Selection 다리(accent·text-color·secondary) · 그 밖 selection skip *
 * Gap = 판정 3 (가) 반영 중 · 시험 전 · 그림자 3단 = 판정 4 (가) 반영 중 · 시험 전(shadow-preset 다리 · 바탕 rows 에 줄 생기기 전엔 rest)
 * 정렬 줄(<p>-align-row) · Appearance 통째(<p>-app-box) · 칠 통째(<p>-fill-box) · 색 칸(<id>-field) = 이 묶음 패널 파일이 단 id
 * 49(인포카드)와 53(카운트업)은 앱에서 같은 블럭(infocard countup) — 53 이 앞이라 49 줄은 variant 없는 옛 블럭만 받음 */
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
      sec: {
        fill: { 'color:0-0': 'ifc-fill-box' },
        selection: { 'accent:0-0': 'ifc-accent-field', 'text-color:0-0': 'ifc-text-field', 'secondary:0-0': 'ifc-sub-field' },
      },
      exc: {
        fill: { dim: { 'cvar:0-0': '이 블럭은 색 변수 칩을 받지 않아요' } },
        layout: { skip: ['*'] }, typography: { skip: ['*'] }, effects: { skip: ['*'] },
      } },
    { sel: '.infocard-block[data-variant="review"]', p: 'ifc', blk: '52',
      sec: {
        fill: { 'color:0-0': 'ifc-fill-box' },
        selection: { 'accent:0-0': 'ifc-accent-field', 'text-color:0-0': 'ifc-text-field', 'secondary:0-0': 'ifc-sub-field' },
      },
      exc: {
        fill: { dim: { 'cvar:0-0': '이 블럭은 색 변수 칩을 받지 않아요' } },
        layout: { skip: ['*'] }, typography: { skip: ['*'] }, effects: { skip: ['*'] },
      } },
    { sel: '.infocard-block[data-variant="countup"]', p: 'ifc', blk: '53',
      sec: {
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
      sec: {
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
    { sel: '.cert-block', p: 'crt', blk: '41',
      sec: {
        layout: { gap: 'crt-gapx-number' },
        effects: { 'shadow-preset': 'crt-fx-shadow' },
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
      } },
    { sel: '.innercard-block', p: 'icd', blk: '50',
      sec: { fill: { 'color:0-0': 'icd-fill-box' }, effects: { 'shadow-preset': 'icd-fx-shadow' } },
      exc: {
        fill: { dim: { 'cvar:0-0': '이 블럭은 색 변수 칩을 받지 않아요' } },
        layout: { skip: ['*'] }, typography: { skip: ['*'] }, selection: { skip: ['*'] },
      } },
    { sel: '.step-block', p: 'stb', blk: '35',
      sec: {
        typography: { 'weight-size:0-1': 'stb-title-size-number' },
        fill: { 'color:0-0': 'stb-card-bg-row' },
        layout: { 'gap:0-0': 'stb-gap-number' },
        selection: { 'accent:0-0': 'stb-num-color-field', 'text-color:0-0': 'stb-title-color-field', 'secondary:0-0': 'stb-desc-color-field' },
      },
      exc: {
        layout: { dim: {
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
    { sel: '.comparison-block', p: 'cmp', blk: '43',
      sec: { typography: { 'weight-size:0-1': 'cmp-tfont-size-number' }, layout: { 'gap:0-0': 'cmp-rowgap-num' } },
      exc: {
        layout: { dim: {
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
        fill: { dim: {
          'color:0-0': '비교표는 칸마다 색을 Component «Column Colors» 에서 정해요',
          'cvar:0-0': '이 블럭은 색 변수 칩을 받지 않아요',
        } },
        effects: { skip: ['*'] }, selection: { skip: ['*'] },
      } },
    { sel: '.chat-block', p: 'chb', blk: '36',
      sec: {
        layout: { 'exclude-padding:0-0': 'chb-fullbleed-toggle', 'gap:0-0': 'chb-gap' },
        selection: { 'text-color:0-0': 'chb-color-left-field', 'secondary:0-0': 'chb-color-right-field' },
        typography: { 'weight-size:0-1': 'chb-typo-size-number' },
        fill: { 'color:0-0': 'chb-fill-box' },
      },
      exc: {
        layout: { dim: {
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
      } },
    { sel: '.qa-block', p: 'qa', blk: '54',
      sec: {},
      exc: {
        layout: { skip: ['*'] }, typography: { skip: ['*'] }, fill: { skip: ['*'] },
        appearance: { skip: ['*'] }, effects: { skip: ['*'] }, selection: { skip: ['*'] },
      } },
    { sel: '.canvas-block', p: 'cvb', blk: '31',
      sec: {
        layout: { 'exclude-padding:0-0': 'cvb-fullbleed-toggle', 'gap:0-0': 'cvb-gap-number' },
        typography: { 'font:0-0': 'cvb-title-font-picker', 'weight-size:0-0': 'cvb-title-font-weight', 'weight-size:0-1': 'cvb-title-number' },
        fill: { 'color:0-0': 'cvb-text-area-controls' },
      },
      exc: {
        layout: { dim: {
          'dimensions:end': '이 블럭은 이 칸을 받지 않아요',
          'clip-content:0-0': '이 블럭은 이 칸을 받지 않아요',
        } },
        typography: { dim: {
          'text-style:0-0': '그리개가 제목 글꼴·굵기·크기만 읽어요',
          'line-height:0-0': '그리개가 제목 글꼴·굵기·크기만 읽어요',
          'line-height:0-1': '그리개가 제목 글꼴·굵기·크기만 읽어요',
        } },
        fill: { dim: { 'cvar:0-0': '이 블럭은 색 변수 칩을 받지 않아요' } },
        effects: { skip: ['*'] }, selection: { skip: ['*'] },
      } },
    { sel: '.coupon-block', p: 'cpn', blk: '40',
      sec: { fill: { 'color:0-0': 'cpn-fill-box' } },
      exc: {
        fill: { dim: { 'cvar:0-0': '이 블럭은 색 변수 칩을 받지 않아요' } },
        layout: { skip: ['*'] }, typography: { skip: ['*'] }, effects: { skip: ['*'] }, selection: { skip: ['*'] },
      } },
  ],
};
