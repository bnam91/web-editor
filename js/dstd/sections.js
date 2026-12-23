/* tools/dstd-sync.sh 가 씀 · 손으로 고치지 마 */
export default {
 "section-appearance@main": {
  "id": "section-appearance@main",
  "saved": "2026-12-22T15:13:48.899Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-appearance",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head"
   },
   {
    "mod": "mod-corners",
    "label": "top",
    "rid": "corners"
   }
  ],
  "ids": "8910 Appearance v1.7 꼴(차례 ③ · 261222)\n설명 · 줄 = 라벨 중립 분자 + 라벨(현빈 261222 넓힘 · 그림 같음 확인) · 분자로 못 바꾼 줄 = 옛 꼴 그대로 · 라벨 = 낱말 변수 @lbl-…(labels.json · 한/영 · 261222) · 줄 = 원자·분자·모듈 임포트 · 없는 것 = 빈칸(스켈레톤 · 261223)\n절 «Appearance» · 끝=end-slot-fold@main(★머리 «블럭 보이기 — 보류» 눈 = 앱 appearanceHeadTools · 원자 없음)\n모듈 mod-corners@main · 줄 위 라벨\n줄 이름(rid · 앱 다리 열쇠 · 바뀌지 않음 · 261223) = head · corners"
 },
 "section-card@main": {
  "id": "section-card@main",
  "saved": "2026-12-22T13:46:44.471Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-card",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head"
   },
   {
    "mol": "mol-select-size",
    "label": "top",
    "lab": "@lbl-title",
    "val": {
     "0-0": "SemiBold 600",
     "0-1": "28"
    },
    "rid": "title"
   },
   {
    "mol": "mol-fill",
    "label": "none",
    "val": {
     "0-0": "333333 100"
    },
    "rid": "title-color"
   },
   {
    "mol": "mol-select-size",
    "label": "top",
    "lab": "@lbl-body",
    "val": {
     "0-0": "Regular 400",
     "0-1": "24"
    },
    "rid": "body"
   },
   {
    "mol": "mol-fill",
    "label": "none",
    "val": {
     "0-0": "555555 100"
    },
    "rid": "body-color"
   },
   {
    "lab": "@lbl-image",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "image"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-ratio",
    "val": {
     "0-0": "1:1"
    },
    "rid": "ratio"
   },
   {
    "mol": "mol-seg1",
    "label": "short",
    "lab": "@lbl-fit",
    "val": {
     "0-0": "Fill|Fit"
    },
    "rid": "fit"
   }
  ],
  "ids": "설명 · 줄 = 라벨 중립 분자 + 라벨(현빈 261222 넓힘 · 그림 같음 확인) · 분자로 못 바꾼 줄 = 옛 꼴 그대로 · 라벨 = 낱말 변수 @lbl-…(labels.json · 한/영 · 261222)\n절 «Card» · 끝=end-slot-fold@main(절 = 토글식 · 현빈 261222 결정 · 실물 Component 탭 PNG 엔 없음) · [Special] = Effects 뒤 · Templates 앞(f7 v3.2 §④)\n분자 mol-select-size@main(고르기 + 크기 칸) · 줄 위 라벨 «Title» · 값 SemiBold 600·28\n분자 mol-fill@main(색 칸 + 눈(끝 칸)) · 라벨 없음 · 값 333333 100\n분자 mol-select-size@main(고르기 + 크기 칸) · 줄 위 라벨 «Body» · 값 Regular 400·24\n분자 mol-fill@main(색 칸 + 눈(끝 칸)) · 라벨 없음 · 값 555555 100\n_ · 줄 위 라벨만 «Image»(줄묶음 머리)\n분자 mol-select@main(고르기 한 칸) · 짧은 라벨 «Ratio» · 값 1:1\n분자 mol-seg1@main(세그 한 칸) · 짧은 라벨 «Fit» · 값 Fill|Fit\n줄 이름(rid · 앱 다리 열쇠 · 바뀌지 않음 · 261223) = head · title · title-color · body · body-color · image · ratio · fit"
 },
 "section-component-01@dev01": {
  "id": "section-component-01@dev01",
  "saved": "2026-12-23T01:06:10.699Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 01 · H1 · js/props/prop-text.js:270 (→ js/props/prop-text-template.js buildTextPanelSpec)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Hug contents|on"
    },
    "rid": "hug",
    "note": "앱 layout 절 · txt-ratio (키 data-hug) · js/props/prop-text-template.js:196 · 판정 c 표준 W·H 사슬 자리를 Hug 토글로 씀 · 표준 end-slot-pin 과 뜻 다름 — 추정 c(또는 표준 사슬 자리 덧)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Recent gradients"
    },
    "rid": "recent-fx",
    "note": "앱 typography 절 · txt-fx-recent-row · txt-ul-recent-row · js/props/_typo-section.js(…-fx-recent-row) · 판정 c 텍스트 패널만 · 표준에 없음"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Recent gradients"
    },
    "rid": "recent-grad",
    "note": "앱 fill 절 · txt-grad-recent-row · js/props/prop-text-template.js:130-131 · 판정 c 글자 그라데이션 = 텍스트 패널만"
   }
  ],
  "ids": "절 «Component» · 블럭 01 · H1 · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g1.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · hug · recent-fx · recent-grad"
 },
 "section-component-02@dev01": {
  "id": "section-component-02@dev01",
  "saved": "2026-12-23T01:06:24.164Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 02 · H2 · js/props/prop-text.js:70(showTextProperties) · js/props/prop-text-template.js:44(buildTextPanel)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-underline-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "ul-color",
    "note": "앱 typography 절 · #txt-ul-color-* · #txt-ul-thick · #txt-ul-offset · js/props/_typo-section.js:318-330 · 판정 c 표준 mod-text-style 카드 = 형광·점·글로우만(밑줄 카드 없음 · 추정 — 모듈 상태 목록 원문 대조 필요)"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-thickness",
    "rid": "ul-thick",
    "note": "앱 typography 절 · #txt-ul-color-* · #txt-ul-thick · #txt-ul-offset · js/props/_typo-section.js:318-330 · 판정 c 표준 mod-text-style 카드 = 형광·점·글로우만(밑줄 카드 없음 · 추정 — 모듈 상태 목록 원문 대조 필요)"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-offset",
    "val": {
     "0-0": "0"
    },
    "rid": "ul-offset",
    "note": "앱 typography 절 · #txt-ul-color-* · #txt-ul-thick · #txt-ul-offset · js/props/_typo-section.js:318-330 · 판정 c 표준 mod-text-style 카드 = 형광·점·글로우만(밑줄 카드 없음 · 추정 — 모듈 상태 목록 원문 대조 필요)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Recent gradients"
    },
    "rid": "recent-fx",
    "note": "앱 typography 절 · #txt-fx-recent-row · #txt-ul-recent-row · js/props/_typo-section.js:271,338 · 판정 c 표준에 없음"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Recent gradients"
    },
    "rid": "recent-grad",
    "note": "앱 fill 절 · #txt-grad-recent-row · js/props/_typo-section.js:402-403 · 판정 c 표준에 없음"
   }
  ],
  "ids": "절 «Component» · 블럭 02 · H2 · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g2.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · ul-color · ul-thick · ul-offset · recent-fx · recent-grad"
 },
 "section-component-03@dev01": {
  "id": "section-component-03@dev01",
  "saved": "2026-12-23T01:06:24.223Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 03 · H3 · js/props/prop-text-template.js:300 (showTextProperties · js/props/prop-text.js)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Hug contents|on"
    },
    "rid": "hug",
    "note": "앱 layout 절 · #txt-ratio (data-hug) · js/props/prop-text-template.js:197 · 판정 c 표준 끝 = 📌 높이 고정 · Hug 는 글 블럭 전용"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Recent gradients"
    },
    "rid": "recent-grad",
    "note": "앱 fill 절 · #txt-grad-recent-row · js/props/_typo-section.js:404 · 판정 c 텍스트 패널만"
   }
  ],
  "ids": "절 «Component» · 블럭 03 · H3 · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g3.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · hug · recent-grad"
 },
 "section-component-09@dev01": {
  "id": "section-component-09@dev01",
  "saved": "2026-12-23T01:06:10.699Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 09 · 태그 묶음 · js/props/prop-label-group.js:97"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-total-height",
    "val": {
     "0-0": "0"
    },
    "rid": "total-height",
    "note": "앱 layout 절 · lg-all-height-number · js/props/prop-label-group.js:152 · 판정 c 안 태그 위아래 패딩 합 — 지금 Design Size 에 있음(탭 이사 판정 f4 5d4171189) · 블럭 전용"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "gap",
    "note": "앱 layout 절 · lg-gap-number · js/props/prop-label-group.js:154-155 · 판정 c 표준 Layout 에 Gap 줄 없음 · 공용 layoutGapSlotHTML — 표준 덧 줄 후보(추정 c)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-shape-variable",
    "val": {
     "0-0": "Linked"
    },
    "rid": "shape-variable",
    "note": "앱 appearance 절 · lg-shape-unlink · lg-shape-switch · lg-shape-link · js/props/prop-label-group.js:162-166 · 판정 c Design System 라벨 모양 변수 — 블럭 전용"
   }
  ],
  "ids": "절 «Component» · 블럭 09 · 태그 묶음 · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g1.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · total-height · gap · shape-variable"
 },
 "section-component-10@dev01": {
  "id": "section-component-10@dev01",
  "saved": "2026-12-23T01:06:24.164Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 10 · 아이콘 텍스트 · js/props/prop-text.js:70(showTextProperties · .icon-text-block) · js/props/prop-text-template.js:44"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "gap",
    "note": "앱 layout 절 · #itb-gap-number · data-field=layout-gap · js/props/prop-text-template.js:174-175 · js/props/_layout-section.js:147 · 판정 c 표준 Layout 에 Gap 줄 없음 — 표준에 Gap 둘지 판정 필요"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-underline-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "ul-color",
    "note": "앱 typography 절 · #txt-ul-color-* · #txt-ul-thick · #txt-ul-offset · js/props/_typo-section.js:318-330 · 판정 c 표준 mod-text-style 카드 = 형광·점·글로우만(밑줄 카드 없음 · 추정 — 모듈 상태 목록 원문 대조 필요)"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-thickness",
    "rid": "ul-thick",
    "note": "앱 typography 절 · #txt-ul-color-* · #txt-ul-thick · #txt-ul-offset · js/props/_typo-section.js:318-330 · 판정 c 표준 mod-text-style 카드 = 형광·점·글로우만(밑줄 카드 없음 · 추정 — 모듈 상태 목록 원문 대조 필요)"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-offset",
    "val": {
     "0-0": "0"
    },
    "rid": "ul-offset",
    "note": "앱 typography 절 · #txt-ul-color-* · #txt-ul-thick · #txt-ul-offset · js/props/_typo-section.js:318-330 · 판정 c 표준 mod-text-style 카드 = 형광·점·글로우만(밑줄 카드 없음 · 추정 — 모듈 상태 목록 원문 대조 필요)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Recent gradients"
    },
    "rid": "recent-fx",
    "note": "앱 typography 절 · #txt-fx-recent-row · #txt-ul-recent-row · js/props/_typo-section.js:271,338 · 판정 c 표준에 없음"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Recent gradients"
    },
    "rid": "recent-grad",
    "note": "앱 fill 절 · #txt-grad-recent-row · js/props/_typo-section.js:402-403 · 판정 c"
   }
  ],
  "ids": "절 «Component» · 블럭 10 · 아이콘 텍스트 · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g2.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · gap · ul-color · ul-thick · ul-offset · recent-fx · recent-grad"
 },
 "section-component-11@dev01": {
  "id": "section-component-11@dev01",
  "saved": "2026-12-23T01:06:24.223Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 11 · 말풍선 · js/props/prop-text-template.js:300 (isSpeechBubble 갈래)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Hug contents|on"
    },
    "rid": "hug",
    "note": "앱 layout 절 · #txt-ratio (data-hug) · js/props/prop-text-template.js:197 · 판정 c 표준 끝 = 📌 높이 고정 · Hug 는 글 블럭 전용"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Recent gradients"
    },
    "rid": "recent-grad",
    "note": "앱 fill 절 · #txt-grad-recent-row · js/props/_typo-section.js:404 · 판정 c 텍스트 패널만"
   }
  ],
  "ids": "절 «Component» · 블럭 11 · 말풍선 · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g3.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · hug · recent-grad"
 },
 "section-component-17@dev01": {
  "id": "section-component-17@dev01",
  "saved": "2026-12-23T01:06:10.699Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 17 · 에셋 가로 · js/props/prop-asset.js:207"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-fill-type",
    "val": {
     "0-0": "Image"
    },
    "rid": "fill-type",
    "note": "앱 fill 절 · asset-fill-kind · js/props/prop-asset.js:140-146 · 판정 c 207 BLOCK-CONVERT · 블럭 전용"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Dark overlay"
    },
    "rid": "overlay",
    "note": "앱 fill 절 · asset-overlay-toggle · js/props/prop-asset.js:102 · 252 · 판정 c 블럭 전용"
   }
  ],
  "ids": "절 «Component» · 블럭 17 · 에셋 가로 · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g1.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · fill-type · overlay"
 },
 "section-component-18@dev01": {
  "id": "section-component-18@dev01",
  "saved": "2026-12-23T01:06:24.164Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 18 · 에셋 작은 오브젝트 · js/props/prop-asset.js:42(showAssetProperties) — 추정: 14~19 에셋 공용 패널(‘asset-object-small’ 이름은 앱 코드에 없음)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Dark overlay"
    },
    "rid": "overlay",
    "note": "앱 fill 절 · #asset-overlay-toggle · js/props/prop-asset.js:102,252 · 판정 c 표준 Fill 머리에 없음 — 에셋만"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-fill-type",
    "val": {
     "0-0": "Image"
    },
    "rid": "fill-type",
    "note": "앱 fill 절 · #asset-fill-kind · js/props/prop-asset.js:134-140 · 판정 c 표준에 없음"
   },
   {
    "mol": "mol-file",
    "label": "none",
    "val": {
     "0-0": "@lbl-choose-image|@lbl-remove-image"
    },
    "rid": "image",
    "note": "앱 fill 절 · #asset-img-swatch · #asset-img-fill-remove · #asset-img-alpha(disabled) · js/props/prop-asset.js:126-133 · 판정 c 표준 Color 줄 꼴이나 종류 Image — 표준 Fill 에 칠 종류 줄 없음(추정 c)"
   }
  ],
  "ids": "절 «Component» · 블럭 18 · 에셋 작은 오브젝트 · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g2.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · overlay · fill-type · image"
 },
 "section-component-19@dev01": {
  "id": "section-component-19@dev01",
  "saved": "2026-12-23T01:06:24.223Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 19 · 에셋 로고 · js/props/prop-asset.js:221 (showAssetProperties)"
   },
   {
    "mol": "mol-file",
    "label": "none",
    "val": {
     "0-0": "@lbl-choose-image"
    },
    "rid": "image",
    "note": "앱 fill 절 · imgRow kind image · js/props/prop-asset.js:111 · 판정 c 빈 에셋 = 체커 칩 Image|100%"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Dark overlay"
    },
    "rid": "overlay",
    "note": "앱 fill 절 · #asset-overlay-toggle · js/props/prop-asset.js:102 · 판정 c"
   }
  ],
  "ids": "절 «Component» · 블럭 19 · 에셋 로고 · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g3.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · image · overlay"
 },
 "section-component-25@dev01": {
  "id": "section-component-25@dev01",
  "saved": "2026-12-23T01:06:10.699Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 25 · 원 · js/props/prop-shape.js:208"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "gap",
    "note": "앱 layout 절 · shape-ellipse-gap-num · js/props/prop-shape.js:254 · 판정 c 표준 Layout 에 Gap 줄 없음 · 개수 = Kind"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-blur",
    "rid": "redact",
    "note": "앱 effects 절 · SHAPE_REDACT_HTML · js/props/prop-shape.js:305 · 판정 c 사각·원(1개)만"
   }
  ],
  "ids": "절 «Component» · 블럭 25 · 원 · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g1.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · gap · redact"
 },
 "section-component-27@dev01": {
  "id": "section-component-27@dev01",
  "saved": "2026-12-23T01:06:24.223Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 27 · 별 · js/props/prop-shape.js:207 (showShapeProperties)"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "gap",
    "note": "앱 layout 절 · #shape-star-gap-num · js/props/prop-shape.js:255 · 판정 c 개수>1 일 때만"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "Filled",
    "val": {
     "0-0": "FFC107 100"
    },
    "rid": "star-on",
    "note": "앱 fill 절 · #shape-star-fill-on #shape-star-fill-off · js/props/prop-shape.js:279 · 판정 c 별점 켬일 때만"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-empty-star",
    "val": {
     "0-0": "DDDDDD 100"
    },
    "rid": "star-off",
    "note": "앱 fill 절 · #shape-star-fill-on #shape-star-fill-off · js/props/prop-shape.js:279 · 판정 c 별점 켬일 때만"
   }
  ],
  "ids": "절 «Component» · 블럭 27 · 별 · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g3.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · gap · star-on · star-off"
 },
 "section-component-34@dev01": {
  "id": "section-component-34@dev01",
  "saved": "2026-12-23T01:06:24.164Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 34 · 간격 · js/props/prop-gap.js:8(showGapProperties)"
   },
   {
    "mol": "mol-btn3",
    "label": "top",
    "lab": "Height preset",
    "val": {
     "0-0": "20",
     "0-1": "40",
     "0-2": "80"
    },
    "rid": "height-preset",
    "note": "앱 layout 절 · .gap-preset-btn[data-h] · js/props/prop-gap.js:24-26 · 판정 c 표준에 없음"
   }
  ],
  "ids": "절 «Component» · 블럭 34 · 간격 · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g2.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · height-preset"
 },
 "section-component-35@dev01": {
  "id": "section-component-35@dev01",
  "saved": "2026-12-23T01:06:24.223Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 35 · 스텝 · js/props/prop-step.js:95 (showStepProperties)"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "Badge size",
    "val": {
     "0-0": "40"
    },
    "rid": "badge-size",
    "note": "앱 layout 절 · #stb-num-size-number · js/props/prop-step.js:146 · 판정 c 20~80"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "gap",
    "note": "앱 layout 절 · #stb-gap-number · js/props/prop-step.js:150 · 판정 c"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-badge-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "badge-gap",
    "note": "앱 layout 절 · #stb-badge-gap-number · js/props/prop-step.js:151 · 판정 c"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "@lbl-connector|on"
    },
    "rid": "connector",
    "note": "앱 layout 절 · #stb-connector · js/props/prop-step.js:153 · 판정 c"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "Connector style",
    "val": {
     "0-0": "Solid"
    },
    "rid": "connector-style",
    "note": "앱 layout 절 · #stb-connector-style-select · js/props/prop-step.js:157 · 판정 c"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "Description size",
    "val": {
     "0-0": "16"
    },
    "rid": "desc-size",
    "note": "앱 typography 절 · #stb-desc-size-number · js/props/prop-step.js:137 · 판정 c Component Content 끝"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "Badge text color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "badge-color",
    "note": "앱 selection 절 · #stb-num-color · js/props/prop-step.js:181 · 판정 c f6 켬 → Component «Step»"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-title-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "title-color",
    "note": "앱 selection 절 · #stb-title-color · js/props/prop-step.js:182 · 판정 c"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "Description color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "desc-color",
    "note": "앱 selection 절 · #stb-desc-color · js/props/prop-step.js:183 · 판정 c"
   }
  ],
  "ids": "절 «Component» · 블럭 35 · 스텝 · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g3.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · badge-size · gap · badge-gap · connector · connector-style · desc-size · badge-color · title-color · desc-color"
 },
 "section-component-41@dev01": {
  "id": "section-component-41@dev01",
  "saved": "2026-12-23T01:06:10.699Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 41 · 인증서 · js/props/prop-cert.js:54"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-sheet-size",
    "val": {
     "0-0": "100"
    },
    "rid": "sheet-size",
    "note": "앱 layout 절 · crt-sheetw-number · js/props/prop-cert.js:71-72 · 판정 c %"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-sheet-height",
    "val": {
     "0-0": "100"
    },
    "rid": "sheet-height",
    "note": "앱 layout 절 · crt-sheeth-number · js/props/prop-cert.js:44 · 73 · 76 · 판정 c"
   },
   {
    "mol": "mol-lab-num2",
    "label": "top",
    "lab": "@lbl-x|@lbl-y",
    "val": {
     "0-0": "0",
     "0-1": "0"
    },
    "rid": "gap-xy",
    "note": "앱 layout 절 · crt-gapx-number / crt-gapy-number · js/props/prop-cert.js:75 · 판정 c −80~80"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-stacking-order",
    "val": {
     "0-0": ""
    },
    "rid": "stacking-order",
    "note": "앱 layout 절 · crt-overlap · js/props/prop-cert.js:77-78 · 판정 c"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-scatter",
    "rid": "scatter",
    "note": "앱 layout 절 · crt-jitter-number · crt-reshuffle · js/props/prop-cert.js:79-80 · 판정 c"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Reshuffle"
    },
    "rid": "reshuffle",
    "note": "앱 layout 절 · crt-jitter-number · crt-reshuffle · js/props/prop-cert.js:79-80 · 판정 c"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-target",
    "val": {
     "0-0": "All sheets"
    },
    "rid": "fx-target",
    "note": "앱 effects 절 · crt-fx-target · js/props/prop-cert.js:86-88 · 판정 c block._crtFxTarget(저장 안 함)"
   },
   {
    "mol": "mol-lab-num2",
    "label": "top",
    "lab": "@lbl-rotation|@lbl-tilt",
    "val": {
     "0-0": "0",
     "0-1": "0"
    },
    "rid": "rot-tilt",
    "note": "앱 effects 절 · crt-fx-rot-number / crt-fx-tilt-number · js/props/prop-cert.js:89-91 · 판정 c"
   }
  ],
  "ids": "절 «Component» · 블럭 41 · 인증서 · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g1.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · sheet-size · sheet-height · gap-xy · stacking-order · scatter · reshuffle · fx-target · rot-tilt"
 },
 "section-component-42@dev01": {
  "id": "section-component-42@dev01",
  "saved": "2026-12-23T01:06:24.164Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 42 · 슬라이드 · js/props/prop-slide.js:106(showSlideProperties)"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "Card width",
    "val": {
     "0-0": "80"
    },
    "rid": "card-w",
    "note": "앱 layout 절 · #sld-cardw-number · js/props/prop-slide.js:134-135 · 판정 c 표준 W·H 아님 — 카드 % (블럭만)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-mode",
    "val": {
     "0-0": "Default"
    },
    "rid": "mode",
    "note": "앱 layout 절 · #sld-mode · js/props/prop-slide.js:138-140 · 판정 c"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "gap",
    "note": "앱 layout 절 · #sld-gap-number · js/props/prop-slide.js:141 · 판정 c 표준 Layout 에 Gap 없음(판정 필요)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-dots",
    "val": {
     "0-0": "Dots"
    },
    "rid": "dots",
    "note": "앱 layout 절 · #sld-dots-kind · js/props/prop-slide.js:142 (_dotsRowsHTML) · 판정 c"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Scroll lock"
    },
    "rid": "scroll-fix",
    "note": "앱 layout 절 · #sld-scroll-fix · data-scroll-x · js/props/prop-slide.js:143-145 · 판정 c"
   }
  ],
  "ids": "절 «Component» · 블럭 42 · 슬라이드 · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g2.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · card-w · mode · gap · dots · scroll-fix"
 },
 "section-component-43@dev01": {
  "id": "section-component-43@dev01",
  "saved": "2026-12-23T01:06:24.223Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 43 · 비교 · js/props/prop-comparison.js:200 (showComparisonProperties)"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-overlap",
    "val": {
     "0-0": "0"
    },
    "rid": "overlap",
    "note": "앱 layout 절 · #cmp-ovl-num · js/props/prop-comparison.js:218 · 판정 c 0~80"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-row-height",
    "val": {
     "0-0": "0"
    },
    "rid": "row-height",
    "note": "앱 layout 절 · #cmp-rowh-num · js/props/prop-comparison.js:218 · 판정 c"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-row-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "row-gap",
    "note": "앱 layout 절 · #cmp-rowgap-num · js/props/prop-comparison.js:218 · 판정 c"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-image-background",
    "val": {
     "0-0": "FFFFFF 100"
    },
    "rid": "img-bg",
    "note": "앱 fill 절 · #cmp-imgbg-color #cmp-imgbg-color-clear · js/props/prop-comparison.js:189 · 판정 c"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-blur",
    "rid": "cell-redact",
    "note": "앱 appearance 절 · #cmp-cell-redact-slider · js/props/prop-comparison.js:143 · 판정 c 칸 그림 있을 때만"
   }
  ],
  "ids": "절 «Component» · 블럭 43 · 비교 · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g3.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · overlap · row-height · row-gap · img-bg · cell-redact"
 },
 "section-component-67@dev01": {
  "id": "section-component-67@dev01",
  "saved": "2026-12-23T01:06:10.699Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 67 · 그라데이션 · js/props/prop-gradient.js:55"
   },
   {
    "mol": "mol-fill",
    "label": "top",
    "lab": "@lbl-stop",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "stops",
    "note": "앱 fill 절 · grad-stops-bar · grad-stops-list · grad-add-stop · js/props/prop-gradient.js:89-92 · 판정 c 블럭 전용"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "+ Stop"
    },
    "rid": "add-stop",
    "note": "앱 fill 절 · grad-stops-bar · grad-stops-list · grad-add-stop · js/props/prop-gradient.js:89-92 · 판정 c 블럭 전용"
   }
  ],
  "ids": "절 «Component» · 블럭 67 · 그라데이션 · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g1.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · stops · add-stop"
 },
 "section-component-69@dev01": {
  "id": "section-component-69@dev01",
  "saved": "2026-12-23T01:06:10.699Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 69 · 벡터 · js/props/prop-vector.js:71"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "color-n",
    "note": "앱 fill 절 · data-fill-index · js/props/prop-vector.js:26-31 · 91 · 판정 c 가져온 SVG 무리"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Fill closed paths"
    },
    "rid": "pen-fill",
    "note": "앱 fill 절 · vb-pen-fill · js/props/prop-vector.js:93-95 · 판정 c"
   }
  ],
  "ids": "절 «Component» · 블럭 69 · 벡터 · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g1.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · color-n · pen-fill"
 },
 "section-component-69m@dev01": {
  "id": "section-component-69m@dev01",
  "saved": "2026-12-23T01:06:24.164Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 vector-2color · js/props/prop-vector.js:34(showVectorProperties · 칠 색 2개 이상 = multi)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "color-n",
    "note": "앱 fill 절 · #vb-g1-color/-hex/-alpha … · js/props/prop-vector.js:26-31 · 판정 c 표준 Fill = 색 한 줄 — 여러 칠 겹(Figma Selection colors 꼴) 줄은 표준에 없음(추정 c · Selection Colors 절과 겹침 판정)"
   }
  ],
  "ids": "절 «Component» · 블럭 vector-2color · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g2.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · color-n"
 },
 "section-component-70@dev01": {
  "id": "section-component-70@dev01",
  "saved": "2026-12-23T01:06:24.164Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 70 · 섹션 · js/props/prop-section.js:577(showSectionProperties · renderPanel :716)"
   },
   {
    "mol": "mol-btn2",
    "label": "none",
    "val": {
     "0-0": "Peek all",
     "0-1": "Unpin"
    },
    "rid": "pinned-hidden",
    "note": "앱 layout 절 · #sec-pin-hidden-row · #sec-pin-peek-btn · #sec-pin-off-btn · js/props/prop-section.js:741-745 · 판정 c 표준에 없음"
   },
   {
    "mol": "mol-file",
    "label": "top",
    "lab": "@lbl-background-image",
    "val": {
     "0-0": "@lbl-choose-image|@lbl-remove-image"
    },
    "rid": "bg-image",
    "note": "앱 fill 절 · #sec-bg-img-btn · #sec-bg-img-input · #sec-bg-size · #sec-bg-pos-btn · #sec-bg-to-scratch · #sec-bg-img-remove · js/props/prop-section.js:675-699,765-766 · 판정 c 표준 Fill = 색 줄만(그림 칠 종류 없음)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-size",
    "val": {
     "0-0": "Cover"
    },
    "rid": "bg-size",
    "note": "앱 fill 절 · #sec-bg-img-btn · #sec-bg-img-input · #sec-bg-size · #sec-bg-pos-btn · #sec-bg-to-scratch · #sec-bg-img-remove · js/props/prop-section.js:675-699,765-766 · 판정 c 표준 Fill = 색 줄만(그림 칠 종류 없음)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-effects",
    "val": {
     "0-0": "None"
    },
    "rid": "bg-fx",
    "note": "앱 fill 절 · #sec-fx-select · #sec-bg-mesh · #sec-bg-note · #sec-fxpart-toggle/-seg · js/props/prop-section.js:543-560,775 · 판정 c 표준 Fill 에 없음"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "Role",
    "val": {
     "0-0": "body"
    },
    "rid": "role",
    "note": "앱 template 절 · #sec-tpl-cat · js/props/prop-section.js:809-812 · 판정 c 섹션만(표준 «섹션 꼴 = 폴더·역할·추천 태그 칩» 메모와 맞음 — 추정 a 가능)"
   },
   {
    "mol": "mol-btn3",
    "label": "top",
    "lab": "Tags",
    "val": {
     "0-0": "tag",
     "0-1": "tag",
     "0-2": "tag"
    },
    "rid": "tag-recos",
    "note": "앱 template 절 · #sec-tpl-tag-recos · js/props/prop-section.js:818 · 판정 c 표준 ids 메모 «섹션 꼴 = 추천 태그 칩» — 추정 a 가능"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "YouTube preview"
    },
    "rid": "yt-preview",
    "note": "앱 export 절 · #sec-yt-preview-btn · js/props/prop-section.js:797 · 판정 c 썸네일 섹션+관리자만"
   }
  ],
  "ids": "절 «Component» · 블럭 70 · 섹션 · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g2.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · pinned-hidden · bg-image · bg-size · bg-fx · role · tag-recos · yt-preview"
 },
 "section-component-71@dev01": {
  "id": "section-component-71@dev01",
  "saved": "2026-12-23T01:06:24.223Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 71 · 섹션(몸 클릭) · js/props/prop-section.js:716 (showSectionProperties)"
   },
   {
    "mol": "mol-btn2",
    "label": "none",
    "val": {
     "0-0": "Peek all",
     "0-1": "Unpin"
    },
    "rid": "pinned-hidden",
    "note": "앱 layout 절 · #sec-pin-hidden-row #sec-pin-peek-btn #sec-pin-off-btn · js/props/prop-section.js:742 · 판정 c"
   },
   {
    "mol": "mol-file",
    "label": "top",
    "lab": "@lbl-background-image",
    "val": {
     "0-0": "@lbl-choose-image|@lbl-remove-image"
    },
    "rid": "bg-image",
    "note": "앱 fill 절 · #sec-bg-size … · js/props/prop-section.js:675 · 판정 c 그림 있을 때만"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-size",
    "val": {
     "0-0": "Cover"
    },
    "rid": "bg-size",
    "note": "앱 fill 절 · #sec-bg-size … · js/props/prop-section.js:675 · 판정 c 그림 있을 때만"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-effects",
    "val": {
     "0-0": "None"
    },
    "rid": "bg-fx",
    "note": "앱 fill 절 · #sec-bg-mesh #sec-bg-note #sec-fxpart-* · js/props/prop-section.js:543 · 판정 c"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "YouTube preview"
    },
    "rid": "yt-preview",
    "note": "앱 export 절 · #sec-yt-preview-btn · js/props/prop-section.js:797 · 판정 c 썸네일 섹션 + 관리자"
   }
  ],
  "ids": "절 «Component» · 블럭 71 · 섹션(몸 클릭) · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g3.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · pinned-hidden · bg-image · bg-size · bg-fx · yt-preview"
 },
 "section-component-73@dev01": {
  "id": "section-component-73@dev01",
  "saved": "2026-12-23T01:06:24.223Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "note": "블럭 73 · 숫자 표시 · js/props/prop-sticker.js:141 + js/props/prop-sticker-count.js:129 (countSections)"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-label-size",
    "val": {
     "0-0": "14"
    },
    "rid": "label-size",
    "note": "앱 typography 절 · #stk-count-label-size-num · js/props/prop-sticker-count.js:201 · 판정 c"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-label-weight",
    "val": {
     "0-0": "Regular 400"
    },
    "rid": "label-weight",
    "note": "앱 typography 절 · #stk-count-label-weight · js/props/prop-sticker-count.js:203 · 판정 c"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-label-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "label-color",
    "note": "앱 typography 절 · #stk-clabel · js/props/prop-sticker-count.js:209 · 판정 c"
   }
  ],
  "ids": "절 «Component» · 블럭 73 · 숫자 표시 · 끝=end-slot-fold@main\n설명 · 시안 dev01(현빈 판 전 · main 아님) · 출처 = docs/dstd/g3.json 판정 c(블럭만의 칸 → Component 탭) · 범위 값 = mol-slider · 좌표·크기·간격 = 숫자 · 줄 note = 원래 앱 칸 id\n줄 이름(rid) = head · label-size · label-weight · label-color"
 },
 "section-effects@main": {
  "id": "section-effects@main",
  "saved": "2026-12-22T15:13:48.935Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-effects",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head"
   },
   {
    "mod": "mod-effects",
    "label": "none",
    "rid": "effects"
   }
  ],
  "ids": "8910 Effects v1.13 꼴(#15 · 261222)\n설명 · 줄 = 라벨 중립 분자 + 라벨(현빈 261222 넓힘 · 그림 같음 확인) · 분자로 못 바꾼 줄 = 옛 꼴 그대로 · 라벨 = 낱말 변수 @lbl-…(labels.json · 한/영 · 261222) · 줄 = 원자·분자·모듈 임포트 · 없는 것 = 빈칸(스켈레톤 · 261223)\n절 «Effects» · 끝=end-slot-fold@main(머리 ＋ 없음 = effects_v1.5 뒤)\n모듈 mod-effects@main · 라벨 없음\n프리셋(판정 4 (가) · 261223) = mod-effects Drop shadow 카드 «@lbl-preset» 줄(mol-seg1 · rid shadow-preset) None·Soft·Strong · 값 표 X·Y·블러·퍼짐·불투명도 = None 없음 · Soft 0·20·60·0·25% · Strong 0·30·80·0·55%(모달·목업·줌) · 이너카드 Soft 0·4·16·0·8% Strong 0·8·32·0·18% · 인증서 Soft 0·6·18·0·18% Strong 0·14·32·0·32%\n줄 이름(rid · 앱 다리 열쇠 · 바뀌지 않음 · 261223) = head · effects"
 },
 "section-export@main": {
  "id": "section-export@main",
  "saved": "2026-12-22T14:22:36.495Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-export",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head"
   },
   {
    "mol": "mol-select13",
    "label": "none",
    "val": {
     "0-0": "PNG",
     "0-1": "860px (default)"
    },
    "rid": "format"
   },
   {
    "mol": "mol-sbtn",
    "label": "none",
    "val": {
     "0-0": "@lbl-export-section"
    },
    "rid": "export-section"
   }
  ],
  "ids": "8910 Export v1.11 꼴(#15 · 261222)\n설명 · 줄 = 라벨 중립 분자 + 라벨(현빈 261222 넓힘 · 그림 같음 확인) · 분자로 못 바꾼 줄 = 옛 꼴 그대로 · 라벨 = 낱말 변수 @lbl-…(labels.json · 한/영 · 261222)\n절 «Export» · 끝=end-slot-fold@main\n분자 mol-select13@main(고르기 둘 1:3) · 라벨 없음(Export 절 특수 규칙 · 261223) · 값 PNG·860px (default) · 261223 «2|1*3~»\n분자 mol-sbtn@main(내보내기 버튼 한 줄) · 라벨 없음 · 값 @lbl-export-section(Export this section / 이 섹션 내보내기)\n줄 이름(rid · 앱 다리 열쇠 · 바뀌지 않음 · 261223) = head · format · export-section"
 },
 "section-fill@main": {
  "id": "section-fill@main",
  "saved": "2026-12-22T13:30:08.451Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-fill",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-checker",
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-color",
    "rid": "color"
   },
   {
    "mol": "mol-cvar",
    "label": "none",
    "rid": "cvar"
   }
  ],
  "ids": "절 «Fill» · 끝=end-slot-checker@main,end-slot-fold@main\n설명 · 출처 = 현빈 파일럿 Fill 꼴(8910 fill 끝 판과 다를 수 있음) · 결정 = 절 = 토글식 · 머리 끝 Darken checker + 접기 · 줄 = 라벨 중립 분자 + 라벨(파일럿) · 앱과 다른 점 = 앱 Fill 은 색 줄이 칠 겹마다(눈·−) · 빈칸 = 겹 더하기 ＋ · 줄 = 라벨 중립 분자 + 라벨(현빈 261222 넓힘 · 그림 같음 확인) · 라벨 = 낱말 변수 @lbl-…(labels.json · 한/영 · 261222)\n분자 mol-color@main(색 칸 한 줄) · 짧은 라벨 «Color»\n분자 mol-cvar@main(색 변수 칩 · 원자 ctrl-color-var-chips) · 라벨 없음 · 261223\n줄 이름(rid · 앱 다리 열쇠 · 바뀌지 않음 · 261223) = head · color · cvar"
 },
 "section-gif@main": {
  "id": "section-gif@main",
  "saved": "2026-12-22T13:30:08.466Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-gif",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head"
   },
   {
    "mol": "mol-sbtn",
    "label": "none",
    "val": {
     "0-0": "@lbl-create-gif"
    },
    "rid": "create-gif"
   }
  ],
  "ids": "8910 GIF v1.7 꼴(#15 · 261222)\n설명 · 줄 = 라벨 중립 분자 + 라벨(현빈 261222 넓힘 · 그림 같음 확인) · 분자로 못 바꾼 줄 = 옛 꼴 그대로 · 라벨 = 낱말 변수 @lbl-…(labels.json · 한/영 · 261222)\n절 «GIF» · 끝=end-slot-fold@main\n분자 mol-sbtn@main(특수 버튼 · 원자 ctrl-special-btn) · 라벨 없음 · 값 «@lbl-create-gif»(261223 GIF 단추 = 같은 버튼 꼴)\n줄 이름(rid · 앱 다리 열쇠 · 바뀌지 않음 · 261223) = head · create-gif"
 },
 "section-layout@main": {
  "id": "section-layout@main",
  "saved": "2026-12-22T15:13:48.866Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-layout",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-slide",
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head"
   },
   {
    "mol": "mol-wh",
    "label": "top",
    "lab": "@lbl-dimensions",
    "end": "end-slot-pin",
    "rid": "dimensions"
   },
   {
    "mod": "mod-indiv-pad",
    "label": "top",
    "rid": "indiv-pad"
   },
   {
    "mol": "mol-pad2",
    "label": "top",
    "lab": "@lbl-column-gap|@lbl-row-gap",
    "val": {
     "0-0": "ico:gap|8",
     "0-1": "ico:gap-y|8"
    },
    "end": "",
    "shortLab": "@lbl-gap",
    "rid": "gap"
   },
   {
    "mol": "mol-check",
    "val": {
     "0-0": "@lbl-exclude-padding"
    },
    "rid": "exclude-padding"
   },
   {
    "mol": "mol-check",
    "val": {
     "0-0": "@lbl-clip-content|on"
    },
    "rid": "clip-content"
   }
  ],
  "ids": "8910 Layout v1.45 꼴(#15 · 261222)\n설명 · 출처 = 8910 layout_v1.45 · 결정 = 절 = 토글식(끝 접기) · 머리 끝 Slide mode · 줄 = 라벨 중립 분자 + 라벨(파일럿 · 현빈 261222 ⓐ) · 앱과 다른 점 = 앱은 Exclude padding·Clip content 를 한 함수(layoutPadExcludeClipHTML)로 그림 · 빈칸 = 없음 · 줄 = 라벨 중립 분자 + 라벨(현빈 261222 넓힘 · 그림 같음 확인) · 분자로 못 바꾼 줄 = 옛 꼴 그대로 · 라벨 = 낱말 변수 @lbl-…(labels.json · 한/영 · 261222) · 줄 = 원자·분자·모듈 임포트 · 없는 것 = 빈칸(스켈레톤 · 261223)\n절 «Layout» · 끝=end-slot-slide@main,end-slot-fold@main\n분자 mol-wh@main(W·H + 사슬) · 줄 위 라벨 «@lbl-dimensions» · 끝=end-slot-pin@main(높이 고정 📌 · 261223)\n모듈 mod-indiv-pad@main · 줄 위 라벨\n분자 mol-pad2@main(숫자 둘 · Column gap·Row gap · 끝 없음) · 줄 위 라벨 «@lbl-column-gap|@lbl-row-gap» · 값 ico:gap|8 · ico:gap-y|8 · 짧은 라벨 = 한 줄 «@lbl-gap» + 2칸(Typography line-height 줄 같은 꼴) · 한 값 블럭 = 둘째 칸 흐림(판정 3 (가) 반영 중 · 시험 전 · 261223)\n분자 mol-check@main(체크 줄) · 라벨 없음 · 값 @lbl-exclude-padding\n분자 mol-check@main(체크 줄) · 라벨 없음 · 값 @lbl-clip-content|on\n줄 이름(rid · 앱 다리 열쇠 · 바뀌지 않음 · 261223) = head · dimensions · indiv-pad · gap · exclude-padding · clip-content"
 },
 "section-layoutguide@main": {
  "id": "section-layoutguide@main",
  "saved": "2026-12-22T13:30:08.493Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-layout-guide",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head"
   },
   {
    "mol": "mol-check-color",
    "label": "none",
    "val": {
     "0-0": "Grid guide",
     "0-1": "FF3B30 10"
    },
    "end": "end-slot-indiv-pad",
    "rid": "grid-guide"
   },
   {
    "mol": "mol-check-color",
    "label": "none",
    "val": {
     "0-0": "Padding guide",
     "0-1": "5AC8FA 10"
    },
    "rid": "padding-guide"
   },
   {
    "mol": "mol-check-badge1",
    "label": "none",
    "val": {
     "0-0": "@lbl-reference-images|on|0"
    },
    "rid": "reference-images"
   }
  ],
  "ids": "8910 Layout Guide v1.6 꼴(#15 · 261222)\n설명 · 줄 = 라벨 중립 분자 + 라벨(현빈 261222 넓힘 · 그림 같음 확인) · 분자로 못 바꾼 줄 = 옛 꼴 그대로 · 라벨 = 낱말 변수 @lbl-…(labels.json · 한/영 · 261222)\n절 «Layout Guide» · 끝=end-slot-fold@main(열쇠 layoutguide = 앱 special)\n분자 mol-check-color@main(체크 + 색) · 라벨 없음 · 값 Grid guide·FF3B30 10 · 끝=end-slot-indiv-pad@main\n분자 mol-check-color@main(체크 + 색) · 라벨 없음 · 값 Padding guide·5AC8FA 10\n분자 mol-check-badge1@main(체크 글 끝 개수 배지 · 한 칸) · 라벨 없음 · 값 «@lbl-reference-images|on|0»(261223)\n줄 이름(rid · 앱 다리 열쇠 · 바뀌지 않음 · 261223) = head · grid-guide · padding-guide · reference-images"
 },
 "section-position@main": {
  "id": "section-position@main",
  "saved": "2026-12-22T15:13:48.947Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-position",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-align-target",
     "end-slot-ial",
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head"
   },
   {
    "mol": "mol-lalign",
    "label": "top",
    "lab": "@lbl-alignment",
    "end": "end-slot-align-text",
    "rid": "alignment"
   },
   {
    "mol": "mol-xy",
    "label": "top",
    "lab": "@lbl-position",
    "rid": "position"
   },
   {
    "mol": "mol-rot",
    "label": "top",
    "lab": "@lbl-rotation",
    "rid": "rotation"
   }
  ],
  "ids": "설명 · 줄 = 라벨 중립 분자 + 라벨(현빈 261222 넓힘 · 그림 같음 확인) · 분자로 못 바꾼 줄 = 옛 꼴 그대로 · 라벨 = 낱말 변수 @lbl-…(labels.json · 한/영 · 261222) · 줄 = 원자·분자·모듈 임포트 · 없는 것 = 빈칸(스켈레톤 · 261223)\n절 «Position» · 끝=end-slot-align-target@main,end-slot-ial@main,end-slot-fold@main(머리 끝 셋 = 자식/부모 정렬 · IAL · 접기 · 261223)\n분자 mol-lalign@main(정렬 고르개 한 줄) · 줄 위 라벨 «@lbl-alignment» · 끝=end-slot-align-text@main(텍스트 사슬 · 261223)\n분자 mol-xy@main(X·Y 숫자) · 줄 위 라벨 «@lbl-position»\n분자 mol-rot@main(회전 + 돌림 단추 셋) · 줄 위 라벨 «@lbl-rotation»\n줄 이름(rid · 앱 다리 열쇠 · 바뀌지 않음 · 261223) = head · alignment · position · rotation"
 },
 "section-selection@main": {
  "id": "section-selection@main",
  "saved": "2026-12-22T13:30:08.520Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-selection-colors",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-accent",
    "val": {
     "0-0": "3B82F6 100"
    },
    "rid": "accent"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-text-color",
    "val": {
     "0-0": "111111 100"
    },
    "rid": "text-color"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-secondary",
    "val": {
     "0-0": "94A3B8 100"
    },
    "rid": "secondary"
   }
  ],
  "ids": "8910 Selection Colors v1.5 꼴(차례 ③ · 261222)\n설명 · 줄 = 라벨 중립 분자 + 라벨(현빈 261222 넓힘 · 그림 같음 확인) · 분자로 못 바꾼 줄 = 옛 꼴 그대로 · 라벨 = 낱말 변수 @lbl-…(labels.json · 한/영 · 261222)\n절 «Selection Colors» · 끝=end-slot-fold@main\n분자 mol-color@main(색 칸 한 줄) · 짧은 라벨 «@lbl-accent» · 값 3B82F6 100\n분자 mol-color@main(색 칸 한 줄) · 짧은 라벨 «@lbl-text-color» · 값 111111 100\n분자 mol-color@main(색 칸 한 줄) · 짧은 라벨 «@lbl-secondary» · 값 94A3B8 100\n줄 이름(rid · 앱 다리 열쇠 · 바뀌지 않음 · 261223) = head · accent · text-color · secondary"
 },
 "section-stroke@main": {
  "id": "section-stroke@main",
  "saved": "2026-12-22T15:13:48.912Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-stroke",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head"
   },
   {
    "mod": "mod-stroke-sides",
    "label": "top",
    "rid": "stroke-sides"
   }
  ],
  "ids": "8910 Stroke v1.17 꼴(차례 ③ · 261222)\n설명 · 줄 = 라벨 중립 분자 + 라벨(현빈 261222 넓힘 · 그림 같음 확인) · 분자로 못 바꾼 줄 = 옛 꼴 그대로 · 라벨 = 낱말 변수 @lbl-…(labels.json · 한/영 · 261222) · 줄 = 원자·분자·모듈 임포트 · 없는 것 = 빈칸(스켈레톤 · 261223)\n절 «Stroke» · 끝=end-slot-fold@main\n모듈 mod-stroke-sides@main · 줄 위 라벨\n줄 이름(rid · 앱 다리 열쇠 · 바뀌지 않음 · 261223) = head · stroke-sides"
 },
 "section-template@main": {
  "id": "section-template@main",
  "saved": "2026-12-22T15:01:01.578Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-templates",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head"
   },
   {
    "mol": "mol-text",
    "label": "none",
    "val": {
     "0-0": "tpl:@lbl-template-name"
    },
    "rid": "template-name"
   },
   {
    "mol": "mol-select",
    "label": "none",
    "val": {
     "0-0": "Block"
    },
    "rid": "folder"
   },
   {
    "mol": "mol-text",
    "label": "none",
    "val": {
     "0-0": "tpl:@lbl-folder-new"
    },
    "rid": "folder-new"
   },
   {
    "mol": "mol-text",
    "label": "none",
    "val": {
     "0-0": "tpl:@lbl-tags-comma"
    },
    "rid": "tags-comma"
   },
   {
    "mol": "mol-sbtn",
    "label": "none",
    "val": {
     "0-0": "Save as block template"
    },
    "rid": "save"
   }
  ],
  "ids": "8910 Templates v1.12 꼴(#15 · 261222)\n설명 · 줄 = 라벨 중립 분자 + 라벨(현빈 261222 넓힘 · 그림 같음 확인) · 분자로 못 바꾼 줄 = 옛 꼴 그대로 · 라벨 = 낱말 변수 @lbl-…(labels.json · 한/영 · 261222)\n절 «Templates» · 끝=end-slot-fold@main(블럭 꼴 · 섹션 꼴 = 폴더·역할·추천 태그 칩)\n분자 mol-text@main(글 칸 한 줄) · 라벨 없음 · 값 tpl:@lbl-template-name\n분자 mol-select@main(고르기 한 칸) · 라벨 없음 · 값 Block\n분자 mol-text@main(글 칸 한 줄) · 라벨 없음 · 값 tpl:@lbl-folder-new(폴더 «New folder…» 고를 때만 보임 · 앱 #blk-tpl-folder-new · 판정 5 (가) · 261223)\n분자 mol-text@main(글 칸 한 줄) · 라벨 없음 · 값 tpl:@lbl-tags-comma\n분자 mol-sbtn@main(특수 버튼 · 원자 ctrl-special-btn) · 라벨 없음 · 값 «Save as block template»(261223)\n줄 이름(rid · 앱 다리 열쇠 · 바뀌지 않음 · 261223) = head · template-name · folder · folder-new · tags-comma · save"
 },
 "section-typography@main": {
  "id": "section-typography@main",
  "saved": "2026-12-22T15:13:48.924Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-typography",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-lorem",
     "end-slot-style-code",
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head"
   },
   {
    "mol": "mol-font",
    "label": "none",
    "rid": "font"
   },
   {
    "mol": "mol-select-size",
    "label": "none",
    "val": {
     "0-0": "Regular 400",
     "0-1": "36"
    },
    "rid": "weight-size"
   },
   {
    "mod": "mod-text-style",
    "label": "none",
    "state": [],
    "rid": "text-style"
   },
   {
    "mol": "mol-pad2",
    "label": "top",
    "lab": "@lbl-line-height|@lbl-letter-spacing",
    "val": {
     "0-0": "ico:lh|1.6",
     "0-1": "ico:ls|0"
    },
    "end": "",
    "shortLab": "@lbl-spacing",
    "rid": "line-height"
   },
   {
    "mol": "mol-talign",
    "label": "top",
    "lab": "@lbl-text-alignment",
    "rid": "text-alignment"
   }
  ],
  "ids": "8910 Typography v1.16 꼴(차례 ③ · 261222)\n설명 · 줄 = 라벨 중립 분자 + 라벨(현빈 261222 넓힘 · 그림 같음 확인) · 분자로 못 바꾼 줄 = 옛 꼴 그대로 · 라벨 = 낱말 변수 @lbl-…(labels.json · 한/영 · 261222) · 줄 = 원자·분자·모듈 임포트 · 없는 것 = 빈칸(스켈레톤 · 261223)\n절 «Typography» · 끝=end-slot-lorem@main · end-slot-style-code@main · end-slot-fold@main(머리 끝 셋 · 261223)\n분자 mol-font@main(폰트 고르기 한 줄) · 라벨 없음\n분자 mol-select-size@main(고르기 + 크기 칸) · 라벨 없음 · 값 Regular 400·36\n모듈 mod-text-style@main · 라벨 없음 · 상태 []\n분자 mol-pad2@main(숫자 둘 + 개별 패딩) · 줄 위 라벨 «@lbl-line-height|@lbl-letter-spacing» · 값 ico:lh|1.6 · ico:ls|0(앞 아이콘) · 짧은 라벨 = 한 줄 «@lbl-spacing» + 2칸(pat-b-22 · 261223) · 끝=없음\n분자 mol-talign@main(글 정렬 · 원자 ctrl-text-align) · 줄 위 라벨 «@lbl-text-alignment»\n줄 이름(rid · 앱 다리 열쇠 · 바뀌지 않음 · 261223) = head · font · weight-size · text-style · line-height · text-alignment"
 }
};
