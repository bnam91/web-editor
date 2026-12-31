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
    "layout": { "section-gap-number:0-0": "section-gap-number", "indiv-pad": "{p}-padx-number", "page-padx-asset:0-0": "{p}-padx-asset" },   /* Exclude asset blocks = 75 제 줄(지디 261227 ② · prop-page.js:354) */
    "export": {
     "head:end-0": "{p}-export-toggle",   /* 머리 끝 접기 = Export 폼 여닫이(prop-page.js:414 aria-controls page-export-form · e5 fix73) */
     "format:0-0": "{p}-export-format",
     "format:0-1": "{p}-export-width",
     "export-all:0-0": "{p}-export-all-btn"
    }
   },
   "exc": {
    "layoutguide": { "stateWhy": { "grid-col-presets": "그리드 옵션을 열었을 때만 칼럼·거터·프리셋 줄이 보여요(prop-page.js:332 _setOptsHidden · :367 page-grid-opts-btn 여닫이 · e5 fix77)", "grid-cols-gutter": "그리드 옵션을 열었을 때만 칼럼·거터·프리셋 줄이 보여요(prop-page.js:332 _setOptsHidden · :367 page-grid-opts-btn 여닫이 · e5 fix77)" } },
    "layout": {
     "dim": {
      "dimensions:0-0": "Pages don't take width or height",
      "dimensions:0-1": "Pages don't take width or height",
      "dimensions:end": "Not available for this block",
      "exclude-padding:0-0": "Not available for this block",
      "clip-content:0-0": "Not available for this block"
     }
    }
   }
  },
  {
   "sel": "[data-dstd-panel=\"multi\"]",
   "p": "msp",
   /* block = 카탈로그 not·endNot 이 먹는 열쇠(없으면 apply.js blkOf 가 비어 안 걸림) */
   "block": "72",
   /* 너비·높이 = 자유 배치 갈래만 · 크기 + 적용 = 흐름 갈래만(없는 id 는 lives 가 거름) */
   "sec": {
    /* 정렬·분배 = Layout 절 제 줄(새 시안 layout only 72 · 승격 다리 261231) — 단추 하나 칸 하나 · 흐름 = 가로 셋 · 자유 = 여섯(prop-multisel.js:296-302·:729-731) */
    "position": { "position:0-0": "{p}-x", "position:0-1": "{p}-y" },
    /* 여럿 고름 Appearance(Opacity) = 표준 모듈 줄(지디 261227 ⓔ10 · 261223 ⑥ skip 거둠 · prop-multisel.js _msOpHTML) */
    "appearance": { "opacity:0-0": "msp-opacity" },
    "layout": { "alignment-ms:0-0": ".prop-section[data-sec=\"layout\"] [data-align=\"left\"]", "alignment-ms:0-1": [".prop-section[data-sec=\"layout\"] [data-align=\"center\"]", ".prop-section[data-sec=\"layout\"] [data-align=\"hcenter\"]"], "alignment-ms:0-2": ".prop-section[data-sec=\"layout\"] [data-align=\"right\"]", "alignment-ms-v:0-0": ".prop-section[data-sec=\"layout\"] [data-align=\"top\"]", "alignment-ms-v:0-1": ".prop-section[data-sec=\"layout\"] [data-align=\"vcenter\"]", "alignment-ms-v:0-2": ".prop-section[data-sec=\"layout\"] [data-align=\"bottom\"]", "distribute-ms:0-1": ".msp-dist-btn", "dimensions:0-0": "{p}-w", "dimensions:0-1": "{p}-h", "gap-1:0-0": "{p}-gap" },
    "fill": { "color-top:0-0": "{p}-fill-hex", "color-top:end": "{p}-fill-eye", "color-top:end2": "{p}-fill-remove" },
    "typography": { "msp-font-size:0-0": ["{p}-font-size", "{p}-font-size-apply"] }   /* 72 Font size 이름표 줄(카탈로그 7d8430d only 72 · 칸 + 적용 단추 그대로) */
   },
   "exc": {
    /* drop = 늘 막힌 단추만 — 여러 블럭은 비율 사슬이 없음(prop-multisel.js chain blocked) */
    "layout": { "stateWhy": { "distribute-ms:0-1": "간격이 둘 이상일 때만 분배 단추(prop-multisel.js:712 canDistribute · :735) · 가로 분배(0-0)는 앱에 없음", "dimensions:0-0": "자유 배치 여럿 고름일 때만 W·H(prop-multisel.js:266 showFreeLayoutMultiSelPanel · :293 msp-w) — 흐름 여럿 고름(:707)은 크기+적용", "dimensions:0-1": "자유 배치 여럿 고름일 때만 W·H(prop-multisel.js:266 · :293 msp-h)" }, "drop": ["{p}-ratio"] },
    "typography": {
     /* drop = 늘 막힌 글 정렬 줄 — 여러 고름 일괄 글 정렬 기능 없음(prop-text-template.js typoAlignOffRowHTML) */
     /* + 옛 «폰트 크기 · 텍스트 N개» 라벨(prop-multisel.js:744 · style 없는 첫 field-label) = 표준 줄 이름표와 둘 → 보관함 · 수 N = #msp-font-size title(켬만) · weight-size 줄 = 72 에 없음(카탈로그 7d8430d not 72) → skip 걷음 */
     "drop": ["[data-typo-align]", ".prop-section[data-sec=\"typography\"] .prop-std-rest .prop-field-label:not([style])"]
    }
   }
  }
 ]
};
