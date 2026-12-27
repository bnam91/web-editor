/* misc 묶음 다리(72 여럿 고름 · 75 페이지) — 처음 = tools/dstd-gen.mjs 초안 · 계약 v2 로 손 고침(Generator misc 261223) · 꼴 = js/dstd/bridge.js 머리말
 * 두 패널 다 renderPanel(null, …) — block 이 null 이라 지금 apply.js famOf·pick 이 안 걸림(보고: 대역 요소 필요) · sel = 그 대역 요소 표지
 * 72 W·H 는 앱 'size' 절 · 정렬 a 는 표준 Position 몫 · 75 패딩 a 는 앱 'padding' 절 = 절이 달라 다리 못 놓음(TODO) · 75 Layout Guide = 앱 data-sec 'special'(문서 layoutguide) */
export default {
 "p": "page",
 "blocks": ["72", "75"],
 "sec": {},
 "byBlock": [
  {
   "sel": "[data-dstd-panel=\"page\"]",
   "p": "page",
   /* block = 카탈로그 only·not 열쇠(75 제 줄 page-padx-asset only 75 · 지디 261227 ②) · layout·layoutguide·export not 에 75 없음 = 다른 줄 무변 */
   "block": "75",
   "sec": {
    "layoutguide": {
     "grid-guide:0-0": "{p}-grid-on",
     "grid-guide:0-1": "{p}-grid-color",
     "grid-guide:end": "{p}-grid-opts-btn",
     "grid-col-presets:0-0": "[id=\"page-grid-col-presets\"] [data-cols=\"6\"]",   /* 칼럼 프리셋 단추 하나 칸 하나(지디 261227 75 (ㄴ) · '[' 시작) · 배선 = 탑-b 무리 고유 data(깃발 켬) */
     "grid-col-presets:0-1": "[id=\"page-grid-col-presets\"] [data-cols=\"12\"]",
     "grid-cols-gutter:0-0": "{p}-grid-cols",
     "grid-cols-gutter:0-1": "{p}-grid-gut",
     "padding-guide:0-0": "{p}-pad-hint-on",
     "padding-guide:0-1": "{p}-pad-hint-color",
     "reference-images:0-0": ["spl-link-count", "spl-collapse-all", "spl-expand-all"]
    },
    /* 75 Layout = 섹션 간격(세로만)·페이지 패딩 슬롯이 Layout 절 안(prop-page.js:348·352 · 옛 «padding 절이라 못 놓음» TODO 낡음) · 지디 261227 고칠 것 198 (a) */
    "layout": { "gap:0-1": "section-gap-number", "indiv-pad": "{p}-padx-number", "page-padx-asset:0-0": "{p}-padx-asset" },   /* Exclude asset blocks = 75 제 줄(지디 261227 ② · prop-page.js:354) */
    "export": {
     "head:end-0": "{p}-export-toggle",   /* 머리 끝 접기 = Export 폼 여닫이(prop-page.js:414 aria-controls page-export-form · e5 fix73) */
     "format:0-0": "{p}-export-format",
     "format:0-1": "{p}-export-width",
     "export-section:0-0": "{p}-export-all-btn"
    }
   },
   "exc": {
    "layoutguide": { "stateWhy": { "grid-col-presets:0-0": "그리드 옵션을 열었을 때만 칼럼·거터·프리셋 줄이 보여요(prop-page.js:332 _setOptsHidden · :367 page-grid-opts-btn 여닫이 · e5 fix77)", "grid-col-presets:0-1": "그리드 옵션을 열었을 때만 칼럼·거터·프리셋 줄이 보여요(prop-page.js:332 _setOptsHidden · :367 page-grid-opts-btn 여닫이 · e5 fix77)", "grid-cols-gutter:0-0": "그리드 옵션을 열었을 때만 칼럼·거터·프리셋 줄이 보여요(prop-page.js:332 _setOptsHidden · :367 page-grid-opts-btn 여닫이 · e5 fix77)", "grid-cols-gutter:0-1": "그리드 옵션을 열었을 때만 칼럼·거터·프리셋 줄이 보여요(prop-page.js:332 _setOptsHidden · :367 page-grid-opts-btn 여닫이 · e5 fix77)" } },
    "layout": {
     "dim": {
      "dimensions:0-0": "페이지는 너비·높이를 받지 않아요",
      "dimensions:0-1": "페이지는 너비·높이를 받지 않아요",
      "dimensions:end": "이 블럭은 이 칸을 받지 않아요",
      "exclude-padding:0-0": "이 블럭은 이 칸을 받지 않아요",
      "clip-content:0-0": "이 블럭은 이 칸을 받지 않아요"
     },
     "skip": ["gap:0-0"], "skipWhy": { "gap:0-0": "페이지는 섹션을 세로로만 쌓아요 — 가로 간격 없음(prop-page.js:348 vertical:true)" }
    }
   }
  },
  {
   "sel": "[data-dstd-panel=\"multi\"]",
   "p": "msp",
   /* block = 카탈로그 not·endNot 이 먹는 열쇠(없으면 apply.js blkOf 가 비어 안 걸림) */
   "block": "72",
   /* 정렬·분배 = Position 집(지디 261227 ⓔ Q6 ②) — 앱엔 Position 절 없음 → apply addSec 가 빈 절 지음 · 단추는 Layout 절 안(prop-multisel.js:726-740) · 분배 = 정렬 줄 끝 칸(canDistribute 일 때만 = 상태) */
   "addSec": ["position"],
   /* 너비·높이 = 자유 배치 갈래만 · 크기 + 적용 = 흐름 갈래만(없는 id 는 lives 가 거름) */
   "sec": {
    "position": { "alignment:0-0": ".prop-section[data-sec=\"layout\"] .prop-align-group", "alignment:end": ".msp-dist-btn" },
    /* 여럿 고름 Appearance(Opacity) = 표준 모듈 줄(지디 261227 ⓔ10 · 261223 ⑥ skip 거둠 · prop-multisel.js _msOpHTML) */
    "appearance": { "opacity:0-0": "msp-opacity" },
    "layout": { "dimensions:0-0": "{p}-w", "dimensions:0-1": "{p}-h" },
    "typography": { "weight-size:0-1": ["{p}-font-size", "{p}-font-size-apply"] }
   },
   "exc": {
    /* 옛 라벨(정렬·분배) = 표준 줄 라벨이 대신 · 보관함 */
    "position": { "stateWhy": { "alignment:end": "간격이 둘 이상일 때만 분배 단추(prop-multisel.js:712 canDistribute · :735)" }, "drop": [".prop-row:has(> .prop-align-group) > .prop-label", ".prop-field-label:has(+ .prop-row .msp-dist-btn)"] },
    "fill": { "skip": ["*"] },
    /* drop = 늘 막힌 단추만 — 여러 블럭은 비율 사슬이 없음(prop-multisel.js chain blocked) */
    "layout": { "stateWhy": { "dimensions:0-0": "자유 배치 여럿 고름일 때만 W·H(prop-multisel.js:266 showFreeLayoutMultiSelPanel · :293 msp-w) — 흐름 여럿 고름(:707)은 크기+적용", "dimensions:0-1": "자유 배치 여럿 고름일 때만 W·H(prop-multisel.js:266 · :293 msp-h)" }, "drop": ["{p}-ratio"] },
    "typography": {
     /* drop = 늘 막힌 글 정렬 줄 — 여러 고름 일괄 글 정렬 기능 없음(prop-text-template.js typoAlignOffRowHTML) */
     "drop": ["[data-typo-align]"],
     /* 흐림 0(R6 · 지디 261227) — 굵기 칸 = 여러 고름 일괄 없음 → 빈 칸(skip 칸) */
     "skipWhy": { "weight-size:0-0": "여럿 고름 일괄 굵기 기능 없음(prop-multisel.js:661-676 _flowFontSizeMix·_applyFlowFontSize = 크기만)" },
     "skip": ["weight-size:0-0"]
    }
   }
  }
 ]
};
