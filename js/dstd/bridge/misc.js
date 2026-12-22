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
   "sec": {
    "layoutguide": {
     "grid-guide:0-0": "{p}-grid-on",
     "grid-guide:0-1": "{p}-grid-color",
     "grid-guide:end": "{p}-grid-opts-btn",
     "padding-guide:0-0": "{p}-pad-hint-on",
     "padding-guide:0-1": "{p}-pad-hint-color",
     "reference-images:0-0": "spl-link-count"
    },
    "export": {
     "format:0-0": "{p}-export-format",
     "format:0-1": "{p}-export-width",
     "export-section:0-0": "{p}-export-all-btn"
    }
   },
   "exc": {
    "layout": {
     "dim": {
      "dimensions:0-0": "페이지는 너비·높이를 받지 않아요",
      "dimensions:0-1": "페이지는 너비·높이를 받지 않아요",
      "dimensions:end": "이 블럭은 이 칸을 받지 않아요",
      "indiv-pad": "이 블럭은 이 칸을 받지 않아요",
      "exclude-padding:0-0": "이 블럭은 이 칸을 받지 않아요",
      "clip-content:0-0": "이 블럭은 이 칸을 받지 않아요"
     }
    }
   }
  },
  {
   "sel": "[data-dstd-panel=\"multi\"]",
   "p": "msp",
   "sec": {},
   "exc": {
    "appearance": { "skip": ["*"] },
    "position": { "skip": ["*"] },
    "fill": { "skip": ["*"] },
    "layout": {
     "dim": {
      "dimensions:end": "여러 블럭 — 비율 사슬 없음",
      "indiv-pad": "이 블럭은 이 칸을 받지 않아요",
      "exclude-padding:0-0": "이 블럭은 이 칸을 받지 않아요",
      "clip-content:0-0": "이 블럭은 이 칸을 받지 않아요"
     }
    },
    "typography": {
     "dim": {
      "font:0-0": "여러 개를 고르면 이 칸을 한 번에 바꿀 수 없어요",
      "weight-size:0-0": "여러 개를 고르면 이 칸을 한 번에 바꿀 수 없어요",
      "text-style": "여러 개를 고르면 이 칸을 한 번에 바꿀 수 없어요",
      "line-height:0-0": "여러 개를 고르면 이 칸을 한 번에 바꿀 수 없어요",
      "line-height:0-1": "여러 개를 고르면 이 칸을 한 번에 바꿀 수 없어요",
      "text-alignment:0-0": "여러 개를 고르면 글 정렬을 한 번에 바꿀 수 없어요 — 하나씩 골라 바꿔 주세요"
     }
    }
   }
  }
 ]
};
