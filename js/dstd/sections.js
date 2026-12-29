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
     "end-slot-app-eye",
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "endNot": {
     "end-slot-app-eye": [
      "43",
      "67",
      "72"
     ]
    },
    "note": "눈 43·67 뺌(지디 261227 · 앱 눈 aria-disabled/막힘 = 꺼진 칸 · 채움 켬/끔 = 그 블럭 Component) · 72 뺌(지디 261227 B34 A7 · 여럿 고름 Appearance 머리 눈 없음 = prop-multisel.js _msOpHTML 접기만)"
   },
   {
    "mod": "mod-corners",
    "label": "top",
    "rid": "corners",
    "not": [
     "72"
    ],
    "note": "not 72(지디 261227 ⓔ10 · 여럿 고름 앱 = Opacity 만 · prop-multisel.js:289 appearanceSectionHTML radius 안 넘김 → 모서리 칸 0 = 꺼진 칸 0 · Opacity 는 opacity 줄)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-opacity",
    "rid": "opacity",
    "only": [
     "72"
    ],
    "note": "72 여럿 고름 Opacity(prop-multisel.js:289 · msp-opacity · 다르면 Mixed) — corners 모듈 not 72 의 짝(지디 261227 ⓔ10) · 분자 mol-num(앱 = 숫자 칸 하나 + 끌기 · 슬라이더 없음 → 3:1 슬라이더 칸이면 꺼진 칸 · 지디 261227 B34 A12)"
   }
  ],
  "ids": "8910 Appearance v1.7 꼴(차례 ③ · 261222)\n설명 · 줄 = 라벨 중립 분자 + 라벨(현빈 261222 넓힘 · 그림 같음 확인) · 분자로 못 바꾼 줄 = 옛 꼴 그대로 · 라벨 = 낱말 변수 @lbl-…(labels.json · 한/영 · 261222) · 줄 = 원자·분자·모듈 임포트 · 없는 것 = 빈칸(스켈레톤 · 261223)\n절 «Appearance» · 끝=end-slot-app-eye@main,end-slot-fold@main(«블럭 보이기 — 보류» 눈 = 앱 appearanceHeadTools 그림 · Fill 눈 end-slot-eye 와 다름 · 지디 판 261227)\n모듈 mod-corners@main · 줄 위 라벨\n줄 이름(rid · 앱 다리 열쇠 · 바뀌지 않음 · 261223) = head · corners"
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
 "section-component-01@main": {
  "id": "section-component-01@main",
  "saved": "2026-12-24T19:10:59.116Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 01 · js/props/prop-text-template.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-kind",
    "rid": "txt-kind-group",
    "note": "#txt-kind-group · js/props/prop-text-template.js:320 · 8910 01#0 kindRow · A"
   }
  ],
  "ids": "Component 절 · 블럭 01 · text · js/props/prop-text-template.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · txt-kind-group"
 },
 "section-component-02@main": {
  "id": "section-component-02@main",
  "saved": "2026-12-24T19:10:59.116Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 02 · js/props/prop-text-template.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-kind",
    "rid": "txt-kind-group",
    "note": "#txt-kind-group · js/props/prop-text-template.js:320 · 8910 02#0 kindRow · A"
   }
  ],
  "ids": "Component 절 · 블럭 02 · text · js/props/prop-text-template.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · txt-kind-group"
 },
 "section-component-03@main": {
  "id": "section-component-03@main",
  "saved": "2026-12-24T19:10:59.116Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 03 · js/props/prop-text-template.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-kind",
    "rid": "txt-kind-group",
    "note": "#txt-kind-group · js/props/prop-text-template.js:320 · 8910 03#0 kindRow · A"
   }
  ],
  "ids": "Component 절 · 블럭 03 · text · js/props/prop-text-template.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · txt-kind-group"
 },
 "section-component-04@main": {
  "id": "section-component-04@main",
  "saved": "2026-12-24T19:10:59.116Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 04 · js/props/prop-text-template.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-kind",
    "rid": "txt-kind-group",
    "note": "#txt-kind-group · js/props/prop-text-template.js:320 · 8910 04#0 kindRow · A"
   }
  ],
  "ids": "Component 절 · 블럭 04 · text · js/props/prop-text-template.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · txt-kind-group"
 },
 "section-component-05@main": {
  "id": "section-component-05@main",
  "saved": "2026-12-24T19:10:59.116Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 05 · js/props/prop-text-template.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-kind",
    "rid": "txt-kind-group",
    "note": "#txt-kind-group · js/props/prop-text-template.js:320 · 8910 05#0 kindRow · A"
   }
  ],
  "ids": "Component 절 · 블럭 05 · text · js/props/prop-text-template.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · txt-kind-group"
 },
 "section-component-06@main": {
  "id": "section-component-06@main",
  "saved": "2026-12-26T22:18:12.175Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 06 · js/props/prop-text-template.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-kind",
    "rid": "row-0",
    "note": "#(id 없음) · js/props/prop-text-template.js:? · 8910 06#0 kindRow · A · 라벨 앱 화면 글 «Kind»(지디 261225 ①)"
   },
   {
    "kind": "sec",
    "title": "Tag",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Tag",
    "rid": "sec-tag",
    "note": "8910 CTGTB4 sec «special:Tag» · 블럭 06 · js/props/prop-text-template.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-style",
    "rid": "label-shape-select",
    "note": "#label-shape-select · js/props/prop-text-template.js:225 · 8910 06#2 dropdown · A · 그 판 앱 자리 kind · 라벨 앱 화면 글 «Style»(지디 261225 ①)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-tag-fill",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "label-bg-color",
    "note": "#label-bg-color · js/props/prop-annotation.js:719 · 8910 06#3 colorRow · A · 그 판 앱 자리 kind · 라벨 앱 화면 글 «Tag fill»(지디 261225 ①)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Label bg none"
    },
    "rid": "label-bg-none",
    "note": "#label-bg-none · js/props/prop-text-template.js:235 · 8910 06#4 action · A · 그 판 앱 자리 kind"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-tag-height",
    "rid": "label-pill-height-number",
    "note": "#label-pill-height-number · js/props/prop-text-template.js:199 · 8910 06#9 sliderRow · A · 그 판 앱 자리 부른 절(prop-text-template.js:197) · 라벨 앱 화면 글 «Tag height»(지디 261225 ①)"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "Label padx",
    "rid": "txt-label-padx-number",
    "note": "#txt-label-padx-number · js/props/prop-text-template.js:207 · 8910 06#11 sliderRow · A · 그 판 앱 자리 부른 절(prop-text-template.js:204)"
   }
  ],
  "ids": "Component 절 · 블럭 06 · text · js/props/prop-text-template.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · row-0 · sec-tag · label-shape-select · label-bg-color · label-bg-none · label-pill-height-number · txt-label-padx-number"
 },
 "section-component-07@main": {
  "id": "section-component-07@main",
  "saved": "2026-12-24T19:10:59.116Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 07 · js/props/prop-text-template.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-kind",
    "rid": "txt-kind-group",
    "note": "#txt-kind-group · js/props/prop-text-template.js:320 · 8910 07#0 kindRow · A"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 07 · js/props/prop-text-template.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-bullet",
    "rid": "data-lst",
    "note": "#data-lst · js/props/prop-text-template.js:85 · 8910 07#17 dropdown · A · 라벨 앱 화면 글 «Bullet»(지디 261225 ①)"
   }
  ],
  "ids": "Component 절 · 블럭 07 · text · js/props/prop-text-template.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · txt-kind-group · sec-content · data-lst"
 },
 "section-component-08@main": {
  "id": "section-component-08@main",
  "saved": "2026-12-24T19:10:59.116Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 08 · js/props/prop-text-template.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-kind",
    "rid": "txt-kind-group",
    "note": "#txt-kind-group · js/props/prop-text-template.js:320 · 8910 08#0 kindRow · A"
   }
  ],
  "ids": "Component 절 · 블럭 08 · text · js/props/prop-text-template.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · txt-kind-group"
 },
 "section-component-09@main": {
  "id": "section-component-09@main",
  "saved": "2026-12-28T08:38:13.667Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 09 · js/props/prop-label-group.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-kind",
    "rid": "lg-kind-group",
    "note": "#lg-kind-group · js/props/prop-label-group.js:112 · 8910 09#0 kindRow · A",
    "not": [
     "09"
    ]
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-style",
    "rid": "lg-style-select",
    "note": "#lg-style-select · js/props/prop-label-group.js:115 · 8910 09#1 kindRow · A"
   },
   {
    "kind": "sec",
    "title": "Tag Group",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Tag Group",
    "rid": "sec-tag-group",
    "note": "8910 CTGTB4 sec «special:Tag Group» · 블럭 09 · js/props/prop-label-group.js"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Apply all"
    },
    "rid": "lg-apply-all-btn",
    "note": "#lg-apply-all-btn · js/props/prop-label-group.js:133 · 8910 09#2 action · A · 그 판 앱 자리 kind"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Preset save"
    },
    "end": "head-menu",
    "rid": "lg-preset-save-btn",
    "note": "#lg-preset-save-btn · js/props/prop-label-group.js:134 · 8910 09#3 headMenu · N · 그 판 앱 자리 kind"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-preset-name",
    "rid": "lg-preset-name-input",
    "note": "#lg-preset-name-input · js/props/prop-label-group.js:142 · 8910 09#4 textField · A · 그 판 앱 자리 kind"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "Align",
    "rid": "prop-align-group",
    "note": "#prop-align-group · js/props/prop-label-group.js:130 · 8910 09#5 alignBtn · A · 그 판 앱 자리 kind"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-tag-height",
    "val": {
     "0-0": "0"
    },
    "rid": "lg-item-height-number",
    "note": "#lg-item-height-number · js/props/prop-label-group.js:146 · 8910 09#6 slotNumber · A · 그 판 앱 자리 kind · 라벨 앱 화면 글 «Tag height»(지디 261225 ①)"
   }
  ],
  "ids": "Component 절 · 블럭 09 · text · js/props/prop-label-group.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · lg-kind-group · lg-style-select · sec-tag-group · lg-apply-all-btn · lg-preset-save-btn · lg-preset-name-input · prop-align-group · lg-item-height-number\n뺀 줄 = lg-item-color-color(DECISIONS-10-261223 판정 1(Selection 색 = Design 표준 Selection 절)·2(Fill = 라벨 색 줄 Text·Background) — 태그 글자색 = Design · 앱도 Design(Fill Text 줄 · prop-label-group.js:177 · 실측 ds-msg/TAB-SPLIT-09-261226) · 지디 261226)",
  "dropped": [
   {
    "rid": "lg-item-color-color",
    "id": "lg-item-color-{color",
    "st": "A",
    "why": "DECISIONS-10-261223 판정 1(Selection 색 = Design 표준 Selection 절)·2(Fill = 라벨 색 줄 Text·Background) — 태그 글자색 = Design · 앱도 Design(Fill Text 줄 · prop-label-group.js:177 · 실측 ds-msg/TAB-SPLIT-09-261226) · 지디 261226"
   }
  ]
 },
 "section-component-10@main": {
  "id": "section-component-10@main",
  "saved": "2026-12-26T19:04:05.641Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-slide",
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 10 · js/props/prop-text-template.js · 머리 끝 칸 end-slot-slide·end-slot-fold(지디 ⓔ Q1 · 앱 머리 단추)"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-direction",
    "rid": "itb-dir-group",
    "note": "#itb-dir-group · js/props/prop-text-template.js:181 · 8910 10#14 alignBtn · A · 라벨 앱 화면 글 «Direction»(지디 261225 ①)"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "@lbl-icon",
    "rid": "itb-icon-pick-btn",
    "note": "#itb-icon-pick-btn · js/props/prop-text-template.js:95 · 8910 10#15 imgPickRow · A"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "Lead",
    "rid": "itb-lead-icon",
    "note": "[data-lead-row=\"itb\"] .prop-type-group · js/blocks/lead-mark.js:42~47 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-icon",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "itb-icon-color-color",
    "note": "#itb-icon-color-color · js/props/prop-text-wireup-align.js:162 · 8910 10#16 colorRow · A · 그 판 앱 자리 content(std366) / fill(범위 밖)"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-icon-y",
    "rid": "itb-dy-number",
    "note": "#itb-dy-number · js/props/prop-text-template.js:173 · 8910 10#17 sliderRow · A · 라벨 앱 화면 글 «Icon Y»(지디 261225 ①)"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-icon-size",
    "rid": "itb-icon-size-number",
    "note": "#itb-icon-size-number · js/props/prop-text-template.js:201 · 8910 10#18 sliderRow · A"
   }
  ],
  "ids": "Component 절 · 블럭 10 · text · js/props/prop-text-template.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-content · itb-dir-group · itb-icon-pick-btn · itb-icon-color-color · itb-dy-number · itb-icon-size-number · itb-lead-icon"
 },
 "section-component-11@main": {
  "id": "section-component-11@main",
  "saved": "2026-12-28T08:38:13.667Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 11 · js/props/prop-text-template.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-kind",
    "rid": "prop-text-template",
    "note": "#prop-text-template · js/props/_helpers.js:225 · 8910 11#0 kindRow · A · 라벨 앱 화면 글 «Kind»(지디 261225 ①)"
   },
   {
    "kind": "sec",
    "title": "@lbl-bubble",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Bubble",
    "rid": "sec-bubble",
    "note": "8910 CTGTB4 sec «special:Bubble» · 블럭 11 · js/props/prop-text-template.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-style",
    "rid": "bubble-style-select",
    "note": "#bubble-style-select · js/props/prop-text-template.js:258 · 8910 11#2 dropdown · A · 라벨 앱 화면 글 «Style»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-tail",
    "rid": "bubble-tail-left",
    "note": "#bubble-tail-left · js/props/prop-text-template.js:267 · 8910 11#3 alignBtn · A · 라벨 앱 화면 글 «Tail»(지디 261225 ①)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-tail-shape",
    "rid": "bubble-tail-shape",
    "note": "#bubble-tail-shape · js/props/prop-text-template.js:271~277 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "Tail width",
    "val": {
     "0-0": "0"
    },
    "rid": "bubble-tail-w-number",
    "note": "#bubble-tail-w-number · prop-text-template.js:278 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "Tail arc",
    "val": {
     "0-0": "0"
    },
    "rid": "bubble-tail-arc-number",
    "note": "#bubble-tail-arc-number · prop-text-template.js:279 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Bubble show sender"
    },
    "rid": "bubble-show-sender",
    "note": "#bubble-show-sender · js/props/prop-text-template.js:288 · 8910 11#7 check · A"
   }
  ],
  "ids": "Component 절 · 블럭 11 · text · js/props/prop-text-template.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · prop-text-template · sec-bubble · bubble-style-select · bubble-tail-left · bubble-show-sender · bubble-tail-shape · bubble-tail-w-number · bubble-tail-arc-number"
 },
 "section-component-12@main": {
  "id": "section-component-12@main",
  "saved": "2026-12-26T23:43:18.580Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Quote",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Quote",
    "rid": "sec-quote",
    "note": "8910 CTGTB4 sec «special:Quote» · 블럭 12 · js/props/prop-quote.js"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-layout",
    "rid": "qt-layout-group",
    "note": "#qt-layout-group · js/props/prop-quote.js:265 · 8910 12#1 alignBtn · A · 그 판 앱 자리 special:Marks"
   },
   {
    "kind": "sec",
    "title": "@lbl-marks",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Marks",
    "rid": "sec-marks",
    "note": "8910 CTGTB4 sec «special:Marks» · 블럭 12 · js/props/prop-quote.js"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-alignment",
    "rid": "qt-valign-group",
    "note": "#qt-valign-group · js/props/prop-quote.js:271 · 8910 12#2 alignBtn · A · 라벨 앱 화면 글 «Alignment»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-shape",
    "rid": "qt-shape-group",
    "note": "#qt-shape-group · js/props/prop-quote.js:278 · 8910 12#3 alignBtn · A"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "qt-markcol-color",
    "note": "#qt-markcol-{color · js/props/_section-spec.js:141 · 8910 12#4 colorRow · A · 라벨 앱 화면 글 «Color»(지디 261225 ①)"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-mark-size",
    "rid": "qt-marksize-number",
    "note": "#qt-marksize-number · js/props/prop-quote.js:281 · 8910 12#5 sliderRow · A · 라벨 앱 화면 글 «Mark size»(지디 261225 ①)"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-position",
    "rid": "qt-markdy-number",
    "note": "#qt-markdy-number · js/props/prop-quote.js:282 · 8910 12#6 sliderRow · A · 라벨 앱 화면 글 «Position»(지디 261225 ①)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Pre"
    },
    "rid": "qt-pre-on",
    "note": "#qt-pre-on · js/props/prop-quote.js:286 · 8910 12#8 check · A"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Post"
    },
    "rid": "qt-post-on",
    "note": "#qt-post-on · js/props/prop-quote.js:287 · 8910 12#9 check · A"
   }
  ],
  "ids": "Component 절 · 블럭 12 · text · js/props/prop-quote.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-quote · qt-layout-group · sec-marks · qt-valign-group · qt-shape-group · qt-markcol-color · qt-marksize-number · qt-markdy-number · qt-pre-on · qt-post-on\n뺀 줄 = qt-gap-number(간격 = Design layout gap-1 한 집(대성 catalog c955d65 · 지디 261227 ①) — Component 줄이면 한 기능 두 집)",
  "dropped": [
   {
    "rid": "qt-gap-number",
    "id": "qt-gap-number",
    "st": "A",
    "why": "간격 = Design layout gap-1 한 집(대성 catalog c955d65 · 지디 261227 ①) — Component 줄이면 한 기능 두 집"
   }
  ]
 },
 "section-component-13@main": {
  "id": "section-component-13@main",
  "saved": "2026-12-24T19:10:59.116Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Liner",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Liner",
    "rid": "sec-liner",
    "note": "8910 CTGTB4 sec «special:Liner» · 블럭 13 · js/props/prop-text-template.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-preset",
    "rid": "lnr-preset",
    "note": "#lnr-preset · js/props/prop-text-template.js:? · 8910 13#0 dropdown · A · 그 판 앱 자리 special:Curve"
   },
   {
    "kind": "sec",
    "title": "@lbl-curve",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Curve",
    "rid": "sec-curve",
    "note": "8910 CTGTB4 sec «special:Curve» · 블럭 13 · js/props/prop-text-template.js"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-curvature",
    "rid": "lnr-curvature",
    "note": "#lnr-curvature · js/props/prop-text-template.js:? · 8910 13#1 sliderRow · A"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-start",
    "rid": "lnr-startangle",
    "note": "#lnr-startangle · js/props/prop-text-template.js:? · 8910 13#2 sliderRow · A · 라벨 앱 화면 글 «Start»(지디 261225 ①)"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-radius",
    "rid": "lnr-radius",
    "note": "#lnr-radius · js/props/prop-text-template.js:? · 8910 13#3 sliderRow · A"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Flip"
    },
    "rid": "lnr-flip",
    "note": "#lnr-flip · js/props/prop-text-template.js:? · 8910 13#4 checkRow · A"
   }
  ],
  "ids": "Component 절 · 블럭 13 · text · js/props/prop-text-template.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-liner · lnr-preset · sec-curve · lnr-curvature · lnr-startangle · lnr-radius · lnr-flip"
 },
 "section-component-14@main": {
  "id": "section-component-14@main",
  "saved": "2026-12-26T16:01:52.628Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-d-kind",
    "note": "덧 머리 · 앱 켬 Component 절 kind · 블럭 14 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-type",
    "rid": "prop-type-group",
    "note": "#prop-type-group · js/props/prop-asset.js:222 · 단추 6(Standard·Square·Tall·Wide·Logo·A4) · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "@lbl-ratio"
    },
    "end": "end-slot-chain",
    "rid": "asset-ratio",
    "note": "#asset-ratio · js/props/prop-asset.js:375 · 비율 사슬 덩이째(노드째 · 배선 그대로) · D · 8910 표에 없음 · 잃음 0(비율 사슬 Design Dimensions 끝 → Component kind · 지디 261227 · U403 D4)"
   }
  ],
  "ids": "Component 절 · 블럭 14 · asset · js/props/prop-asset.js · ★새 문서(상태 D 만 · 에셋 Type 단추 6 · 14~18 같은 패널(asset.js .asset-block · compDoc 없음))\n출처 = U403 D4 d4b app:component/kind · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-kind · prop-type-group · asset-ratio"
 },
 "section-component-15@main": {
  "id": "section-component-15@main",
  "saved": "2026-12-26T16:01:52.628Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-d-kind",
    "note": "덧 머리 · 앱 켬 Component 절 kind · 블럭 15 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-type",
    "rid": "prop-type-group",
    "note": "#prop-type-group · js/props/prop-asset.js:222 · 단추 6(Standard·Square·Tall·Wide·Logo·A4) · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "@lbl-ratio"
    },
    "end": "end-slot-chain",
    "rid": "asset-ratio",
    "note": "#asset-ratio · js/props/prop-asset.js:375 · 비율 사슬 덩이째(노드째 · 배선 그대로) · D · 8910 표에 없음 · 잃음 0(비율 사슬 Design Dimensions 끝 → Component kind · 지디 261227 · U403 D4)"
   }
  ],
  "ids": "Component 절 · 블럭 15 · asset · js/props/prop-asset.js · ★새 문서(상태 D 만 · 에셋 Type 단추 6 · 14~18 같은 패널(asset.js .asset-block · compDoc 없음))\n출처 = U403 D4 d4b app:component/kind · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-kind · prop-type-group · asset-ratio"
 },
 "section-component-16@main": {
  "id": "section-component-16@main",
  "saved": "2026-12-26T16:01:52.628Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-d-kind",
    "note": "덧 머리 · 앱 켬 Component 절 kind · 블럭 16 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-type",
    "rid": "prop-type-group",
    "note": "#prop-type-group · js/props/prop-asset.js:222 · 단추 6(Standard·Square·Tall·Wide·Logo·A4) · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "@lbl-ratio"
    },
    "end": "end-slot-chain",
    "rid": "asset-ratio",
    "note": "#asset-ratio · js/props/prop-asset.js:375 · 비율 사슬 덩이째(노드째 · 배선 그대로) · D · 8910 표에 없음 · 잃음 0(비율 사슬 Design Dimensions 끝 → Component kind · 지디 261227 · U403 D4)"
   }
  ],
  "ids": "Component 절 · 블럭 16 · asset · js/props/prop-asset.js · ★새 문서(상태 D 만 · 에셋 Type 단추 6 · 14~18 같은 패널(asset.js .asset-block · compDoc 없음))\n출처 = U403 D4 d4b app:component/kind · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-kind · prop-type-group · asset-ratio"
 },
 "section-component-17@main": {
  "id": "section-component-17@main",
  "saved": "2026-12-26T16:01:52.628Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-d-kind",
    "note": "덧 머리 · 앱 켬 Component 절 kind · 블럭 17 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-type",
    "rid": "prop-type-group",
    "note": "#prop-type-group · js/props/prop-asset.js:222 · 단추 6(Standard·Square·Tall·Wide·Logo·A4) · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "@lbl-ratio"
    },
    "end": "end-slot-chain",
    "rid": "asset-ratio",
    "note": "#asset-ratio · js/props/prop-asset.js:375 · 비율 사슬 덩이째(노드째 · 배선 그대로) · D · 8910 표에 없음 · 잃음 0(비율 사슬 Design Dimensions 끝 → Component kind · 지디 261227 · U403 D4)"
   }
  ],
  "ids": "Component 절 · 블럭 17 · asset · js/props/prop-asset.js · ★새 문서(상태 D 만 · 에셋 Type 단추 6 · 14~18 같은 패널(asset.js .asset-block · compDoc 없음))\n출처 = U403 D4 d4b app:component/kind · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-kind · prop-type-group · asset-ratio"
 },
 "section-component-18@main": {
  "id": "section-component-18@main",
  "saved": "2026-12-26T16:01:52.628Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-d-kind",
    "note": "덧 머리 · 앱 켬 Component 절 kind · 블럭 18 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-type",
    "rid": "prop-type-group",
    "note": "#prop-type-group · js/props/prop-asset.js:222 · 단추 6(Standard·Square·Tall·Wide·Logo·A4) · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "@lbl-ratio"
    },
    "end": "end-slot-chain",
    "rid": "asset-ratio",
    "note": "#asset-ratio · js/props/prop-asset.js:375 · 비율 사슬 덩이째(노드째 · 배선 그대로) · D · 8910 표에 없음 · 잃음 0(비율 사슬 Design Dimensions 끝 → Component kind · 지디 261227 · U403 D4)"
   }
  ],
  "ids": "Component 절 · 블럭 18 · asset · js/props/prop-asset.js · ★새 문서(상태 D 만 · 에셋 Type 단추 6 · 14~18 같은 패널(asset.js .asset-block · compDoc 없음))\n출처 = U403 D4 d4b app:component/kind · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-kind · prop-type-group · asset-ratio"
 },
 "section-component-19@main": {
  "id": "section-component-19@main",
  "saved": "2026-12-28T08:38:13.667Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 19 · js/props/prop-asset.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-type",
    "rid": "prop-type-group",
    "note": "#prop-type-group · js/props/prop-asset.js:224 · 8910 19#0 kindRow · A"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "@lbl-ratio"
    },
    "end": "end-slot-chain",
    "rid": "asset-ratio",
    "note": "#asset-ratio · js/props/prop-asset.js:375 · 비율 사슬 덩이째(노드째 · 배선 그대로) · D · 8910 표에 없음 · 잃음 0(비율 사슬 Design Dimensions 끝 → Component kind · 지디 261227 · U403 D4)"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 19 · js/props/prop-asset.js · cond(지디 Q1): 그림 있을 때만(prop-asset.js:44 hasImage · :234 sec content)",
    "cond": "그림 있을 때만(prop-asset.js:44 hasImage · :234 sec content)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-fit",
    "rid": "asset-fit-group",
    "note": "#asset-fit-group · js/props/prop-asset.js:161 · 8910 19#1 dropdown · A · 라벨 앱 화면 글 «Fit»(지디 261225 ①)"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "@lbl-image-position",
    "rid": "asset-pos-btn",
    "note": "#asset-pos-btn · js/props/prop-asset.js:166 · 8910 19#2 imgPickRow · A · 라벨 앱 화면 글 «Image position»(지디 261225 ①)"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "@lbl-replace-image",
    "rid": "asset-upload-btn",
    "note": "#asset-upload-btn · js/props/prop-asset.js:168 · 8910 19#3 imgPickRow · A · 라벨 앱 화면 글 «Replace image»(지디 261225 ①)"
   },
   {
    "kind": "sec",
    "title": "@lbl-trim",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Trim",
    "rid": "sec-trim",
    "note": "8910 CTGTB4 sec «special:Trim» · 블럭 19 · js/props/prop-asset.js · cond(지디 Q1): 영상 + 트림 준비 뒤만(prop-asset.js:266)",
    "cond": "영상 + 트림 준비 뒤만(prop-asset.js:266)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Vtrim"
    },
    "rid": "vtrim-range",
    "note": "#vtrim-range · js/props/asset-video-trim.js:128 · 8910 19#4 exception · K · keepOld(옛 몸 그대로)"
   },
   {
    "kind": "sec",
    "title": "@lbl-collab",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Collab",
    "rid": "sec-collab",
    "note": "8910 CTGTB4 sec «special:Collab» · 블럭 19 · js/props/prop-asset.js"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Asset collab"
    },
    "rid": "asset-collab-toggle",
    "note": "#asset-collab-toggle · js/props/prop-asset.js:191 · 8910 19#5 check · A"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-count",
    "val": {
     "0-0": "0"
    },
    "rid": "asset-collab-count-num",
    "note": "#asset-collab-count-num · js/props/prop-asset.js:193 · 8910 19#6 slotNumber · A · 라벨 앱 화면 글 «Count»(지디 261225 ①)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-x-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "asset-collab-xcolor-color",
    "note": "#asset-collab-xcolor-{color · js/props/prop-asset.js:? · 8910 19#7 colorRow · A · 라벨 앱 화면 글 «X color»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-x-size",
    "rid": "asset-collab-xsize-num",
    "note": "#asset-collab-xsize-num · js/props/prop-asset.js:196 · 8910 19#8 sliderRow · A · catfix: 앱 slot number(prop-asset.js:193) · 라벨 앱 화면 글 «X size»(지디 261225 ①)",
    "val": {
     "0-0": "0"
    }
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-gap",
    "rid": "asset-collab-gap-num",
    "note": "#asset-collab-gap-num · js/props/prop-asset.js:195 · 8910 19#9 sliderRow · A · catfix: 앱 slot number(prop-asset.js:194) · 라벨 앱 화면 글 «Gap»(지디 261225 ①)",
    "val": {
     "0-0": "0"
    }
   },
   {
    "mol": "mol-btn2",
    "label": "short",
    "lab": "Logo 2",
    "rid": "asset-collab-logo-2",
    "note": "[data-collab-upload/remove=\"2\"] · js/props/prop-asset.js:180~184 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "mol": "mol-btn2",
    "label": "short",
    "lab": "Logo 3",
    "rid": "asset-collab-logo-3",
    "note": "[data-collab-upload/remove=\"3\"] · js/props/prop-asset.js:180~184 · COLLAB_MAX 3 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   }
  ],
  "ids": "Component 절 · 블럭 19 · asset · js/props/prop-asset.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · prop-type-group · sec-content · asset-fit-group · asset-pos-btn · asset-upload-btn · sec-trim · vtrim-range · sec-collab · asset-collab-toggle · asset-collab-count-num · asset-collab-xcolor-color · asset-collab-xsize-num · asset-collab-gap-num · asset-ratio · asset-collab-logo-2 · asset-collab-logo-3"
 },
 "section-component-20@main": {
  "id": "section-component-20@main",
  "saved": "2026-12-26T05:29:05.334Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 20 · js/props/prop-icon-circle.js"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "@lbl-choose-image",
    "rid": "icb-upload-btn",
    "note": "#icb-upload-btn · js/props/prop-icon-circle.js:74 · 8910 20#0 imgPickRow · A · 라벨 앱 화면 글 «Choose image»(지디 261225 ①)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Pos"
    },
    "rid": "icb-pos-btn",
    "note": "#icb-pos-btn · js/props/prop-icon-circle.js:67 · 8910 20#1 action · A"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "@lbl-clip"
    },
    "rid": "icb-clip-toggle",
    "note": "#icb-clip-toggle · js/props/prop-icon-circle.js:72 · 8910 20#2 checkRow · A"
   },
   {
    "mol": "mol-select",
    "label": "none",
    "val": {
     "0-0": "Kid add"
    },
    "rid": "icb-kid-add-kind",
    "note": "#icb-kid-add-kind · js/props/prop-icon-circle.js:81 · 8910 20#3 secAdd · R · catfix: 앱 select 하나 · 끝 칸 없음(prop-icon-circle.js:81)"
   }
  ],
  "ids": "Component 절 · 블럭 20 · asset · js/props/prop-icon-circle.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-content · icb-upload-btn · icb-pos-btn · icb-clip-toggle · icb-kid-add-kind"
 },
 "section-component-21@main": {
  "id": "section-component-21@main",
  "saved": "2026-12-28T11:03:03.436Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 21 · js/props/prop-iconify.js"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "@lbl-replace",
    "rid": "icn-replace-btn",
    "note": "#icn-replace-btn · js/props/prop-iconify.js:75 · 8910 21#0 imgPickRow · A · 그 판 앱 자리 content / special:Library"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "@lbl-image-file",
    "rid": "icn-svg-file-btn",
    "note": "#icn-svg-file-btn · js/props/prop-iconify.js:77 · 8910 21#1 imgPickRow · A · 라벨 앱 화면 글 «Image file»(지디 261225 ①)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "@lbl-name"
    },
    "rid": "icn-name-label",
    "note": "#icn-name-label · js/props/prop-iconify.js:74 · 8910 21#2 readout · A"
   },
   {
    "kind": "sec",
    "title": "@lbl-library",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Library",
    "rid": "sec-library",
    "note": "8910 CTGTB4 sec «special:Library» · 블럭 21 · js/props/prop-iconify.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-category",
    "rid": "icn-preset-cat",
    "note": "#icn-preset-cat · js/props/prop-iconify.js:122 · 8910 21#3 dropdown · A · 라벨 앱 화면 글 «Category»(지디 261225 ①)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Preset new cat"
    },
    "end": "end-slot-fill-head",
    "rid": "icn-preset-new-cat-btn",
    "note": "#icn-preset-new-cat-btn · js/props/prop-iconify.js:125 · 8910 21#4 secAdd · R"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-new-category",
    "rid": "icn-preset-newcat-input",
    "note": "#icn-preset-newcat-input · js/props/prop-iconify.js:128 · 8910 21#5 textField · A · catfix: 줄째 #icn-preset-newcat-row(prop-iconify.js:126) · 줄 끝 ✕ #icn-preset-newcat-cancel(:128) 덩이째 · 지디 261227 · 라벨 앱 화면 글 «New category»(지디 261225 ①)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Preset grid"
    },
    "rid": "icn-preset-grid",
    "note": "#icn-preset-grid · js/props/prop-iconify.js:131 · 8910 21#7 exception · K · keepOld(옛 몸 그대로)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Preset save"
    },
    "rid": "icn-preset-save-btn",
    "note": "#icn-preset-save-btn · js/props/prop-iconify.js:133 · 8910 21#8 action · A"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-name",
    "rid": "icn-preset-save-input",
    "note": "#icn-preset-save-input · js/props/prop-iconify.js:136 · 8910 21#9 textField · A · catfix: 줄째 #icn-preset-save-row(prop-iconify.js:134) · 줄 끝 ✕ #icn-preset-save-cancel(:136) 덩이째 · 지디 261227 · 라벨 앱 화면 글 «Name»(지디 261225 ①)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Replace from Iconify"
    },
    "rid": "icn-open-modal-btn",
    "note": "#icn-open-modal-btn · js/props/prop-iconify.js:139 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   }
  ],
  "ids": "Component 절 · 블럭 21 · asset · js/props/prop-iconify.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-content · icn-replace-btn · icn-svg-file-btn · icn-name-label · sec-library · icn-preset-cat · icn-preset-new-cat-btn · icn-preset-newcat-input · icn-preset-newcat-cancel · icn-preset-grid · icn-preset-save-btn · icn-preset-save-input · icn-preset-save-cancel · icn-open-modal-btn\n뺀 줄 = icn-preset-newcat-cancel(덩이째(catfix 묶음 2 · 대성 261226): ✕ = #icn-preset-newcat-row 안 글 칸 줄 끝(prop-iconify.js:128 · 줄째 보이고 숨음 · 지디 261227)) · icn-preset-save-cancel(덩이째(catfix 묶음 2 · 대성 261226): ✕ = #icn-preset-save-row 안 글 칸 줄 끝(prop-iconify.js:136 · 줄째 보이고 숨음 · 지디 261227))",
  "dropped": [
   {
    "rid": "icn-preset-newcat-cancel",
    "id": "icn-preset-newcat-cancel",
    "st": "A",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): ✕ = #icn-preset-newcat-row 안 글 칸 줄 끝(prop-iconify.js:128 · 줄째 보이고 숨음 · 지디 261227)"
   },
   {
    "rid": "icn-preset-save-cancel",
    "id": "icn-preset-save-cancel",
    "st": "A",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): ✕ = #icn-preset-save-row 안 글 칸 줄 끝(prop-iconify.js:136 · 줄째 보이고 숨음 · 지디 261227)"
   }
  ]
 },
 "section-component-22@main": {
  "id": "section-component-22@main",
  "saved": "2026-12-28T08:38:13.667Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-offset-path",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Offset Path",
    "rid": "sec-offset-path",
    "note": "8910 CTGTB4 sec «special:Offset Path» · 블럭 22 · js/props/prop-shape.js"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-distance",
    "val": {
     "0-0": "0"
    },
    "rid": "shape-offset-d",
    "note": "#shape-offset-d · js/props/prop-shape.js:310 · 8910 22#21 slotNumber · A · 라벨 앱 화면 글 «Distance»(지디 261225 ①)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-join",
    "rid": "shape-offset-join",
    "note": "#shape-offset-join · js/props/prop-shape.js:311 · 8910 22#22 dropdown · A · 라벨 앱 화면 글 «Join»(지디 261225 ①)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Shape offset apply"
    },
    "rid": "shape-offset-apply",
    "note": "#shape-offset-apply · js/props/prop-shape.js:313 · 8910 22#23 secAdd · R · catfix: 앱 꽉 찬 «Create shape»(prop-shape.js:313)"
   }
  ],
  "ids": "Component 절 · 블럭 22 · shape · js/props/prop-shape.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-offset-path · shape-offset-d · shape-offset-join · shape-offset-apply"
 },
 "section-component-25@main": {
  "id": "section-component-25@main",
  "saved": "2026-12-28T08:38:13.667Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-shape",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-shape",
    "note": "8910 CTGTB4 sec «special:Shape» · 블럭 25 · js/props/prop-shape.js · 머리 state special:Shape → kind(줄 통째 앱 자리 kind) · U403 D4 Q3·Q5(8910 머리·차례 그대로)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-count",
    "val": {
     "0-0": "0"
    },
    "rid": "shape-ellipse-count-num",
    "note": "#shape-ellipse-count-num · js/props/prop-shape.js:229 · 8910 25#21 slotNumber · A · 그 판 앱 자리 kind · 라벨 앱 화면 글 «Count»(지디 261225 ①) · 앱 자리 kind(대성 261225 ⓐ · 머리째)"
   },
   {
    "kind": "sec",
    "title": "@lbl-offset-path",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Offset Path",
    "rid": "sec-offset-path",
    "note": "8910 CTGTB4 sec «special:Offset Path» · 블럭 25 · js/props/prop-shape.js"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-distance",
    "val": {
     "0-0": "0"
    },
    "rid": "shape-offset-d",
    "note": "#shape-offset-d · js/props/prop-shape.js:310 · 8910 25#22 slotNumber · A · 라벨 앱 화면 글 «Distance»(지디 261225 ①)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-join",
    "rid": "shape-offset-join",
    "note": "#shape-offset-join · js/props/prop-shape.js:311 · 8910 25#23 dropdown · A · 라벨 앱 화면 글 «Join»(지디 261225 ①)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Shape offset apply"
    },
    "rid": "shape-offset-apply",
    "note": "#shape-offset-apply · js/props/prop-shape.js:313 · 8910 25#24 secAdd · R · catfix: 앱 꽉 찬 «Create shape»(prop-shape.js:313)"
   }
  ],
  "ids": "Component 절 · 블럭 25 · shape · js/props/prop-shape.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-shape · shape-ellipse-count-num · sec-offset-path · shape-offset-d · shape-offset-join · shape-offset-apply"
 },
 "section-component-26@main": {
  "id": "section-component-26@main",
  "saved": "2026-12-28T08:38:13.667Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-offset-path",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Offset Path",
    "rid": "sec-d-special-offset-path",
    "note": "덧 머리 · 앱 켬 Component 절 special:Offset Path · 블럭 26 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-distance",
    "val": {
     "0-0": "0"
    },
    "rid": "shape-offset-d",
    "note": "#shape-offset-d · js/props/prop-shape.js:310 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-join",
    "rid": "shape-offset-join",
    "note": "#shape-offset-join · js/props/prop-shape.js:311 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Create shape"
    },
    "rid": "shape-offset-apply",
    "note": "#shape-offset-apply · js/props/prop-shape.js:313 · 꽉 찬 단추 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   }
  ],
  "ids": "Component 절 · 블럭 26 · shape · js/props/prop-shape.js · ★새 문서(상태 D 만 · 다각형 Offset Path(prop-shape.js:307 rectangle|ellipse|star|polygon · shape.js SHAPE_COMP 에 polygon 없음))\n출처 = U403 D4 d4b app:component/special · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-special-offset-path · shape-offset-d · shape-offset-join · shape-offset-apply"
 },
 "section-component-27@main": {
  "id": "section-component-27@main",
  "saved": "2026-12-28T08:38:13.667Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-shape",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-shape",
    "note": "8910 CTGTB4 sec «special:Shape» · 블럭 27 · js/props/prop-shape.js · 머리 state special:Shape → kind(줄 통째 앱 자리 kind) · U403 D4 Q3·Q5(8910 머리·차례 그대로)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-points",
    "rid": "shape-star-num",
    "note": "#shape-star-num · js/props/prop-shape.js:219 · 8910 27#20 sliderRow · A · 그 판 앱 자리 kind · catfix: 앱 slot number(prop-shape.js:219~227) · 라벨 앱 화면 글 «Points»(지디 261225 ①) · 앱 자리 kind(대성 261225 ⓐ · 머리째)",
    "val": {
     "0-0": "0"
    }
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-star-count",
    "rid": "shape-star-count-num",
    "note": "#shape-star-count-num · js/props/prop-shape.js:227 · 8910 27#21 sliderRow · A · 그 판 앱 자리 kind · catfix: 앱 slot number · 라벨 앱 화면 글 «Star count»(지디 261225 ①) · 앱 자리 kind(대성 261225 ⓐ · 머리째)",
    "val": {
     "0-0": "0"
    }
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-ratio",
    "rid": "shape-star-inner-num",
    "note": "#shape-star-inner-num · js/props/prop-shape.js:224 · 8910 27#22 sliderRow · A · 그 판 앱 자리 kind · catfix: 앱 slot number · 라벨 앱 화면 글 «Ratio»(지디 261225 ①) · 앱 자리 kind(대성 261225 ⓐ · 머리째)",
    "val": {
     "0-0": "0"
    }
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-radius",
    "rid": "shape-star-round-num",
    "note": "#shape-star-round-num · js/props/prop-shape.js:226 · 8910 27#23 sliderRow · A · 그 판 앱 자리 kind · catfix: 앱 slot number · 라벨 앱 화면 글 «Radius»(지디 261225 ①) · 앱 자리 kind(대성 261225 ⓐ · 머리째)",
    "val": {
     "0-0": "0"
    }
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 27 · js/props/prop-shape.js"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Shape star rating row"
    },
    "rid": "shape-star-rating-row",
    "note": "#shape-star-rating-row · js/props/prop-shape.js:240 · 8910 27#24 rowAsIs · K · keepOld(옛 몸 그대로)"
   },
   {
    "kind": "sec",
    "title": "@lbl-offset-path",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Offset Path",
    "rid": "sec-d-special-offset-path",
    "note": "덧 머리 · 앱 켬 Component 절 special:Offset Path · 블럭 27 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-distance",
    "val": {
     "0-0": "0"
    },
    "rid": "shape-offset-d",
    "note": "#shape-offset-d · js/props/prop-shape.js:310 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-join",
    "rid": "shape-offset-join",
    "note": "#shape-offset-join · js/props/prop-shape.js:311 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Create shape"
    },
    "rid": "shape-offset-apply",
    "note": "#shape-offset-apply · js/props/prop-shape.js:313 · 꽉 찬 단추 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   }
  ],
  "ids": "Component 절 · 블럭 27 · shape · js/props/prop-shape.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-shape · shape-star-num · shape-star-count-num · shape-star-inner-num · shape-star-round-num · sec-content · shape-star-rating-row · sec-d-special-offset-path · shape-offset-d · shape-offset-join · shape-offset-apply"
 },
 "section-component-28@main": {
  "id": "section-component-28@main",
  "saved": "2026-12-29T13:54:30.011Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Frame",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-frame",
    "note": "8910 CTGTB4 sec «special:Frame» · 블럭 28 · js/props/prop-frame.js"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "@lbl-mode",
    "rid": "ss-layout-mode",
    "note": "#ss-layout-mode · js/props/prop-frame.js:661 · 8910 28#0 segRow · A · 그 판 앱 자리 kind · 라벨 앱 화면 글 «Mode»(지디 261225 ①)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "@lbl-ratio"
    },
    "end": "end-slot-chain",
    "rid": "ss-ratio",
    "note": "#ss-ratio · js/props/prop-frame.js:1305 · 비율 사슬 덩이째(노드째 · 배선 그대로) · D · 8910 표에 없음 · 잃음 0(비율 사슬 Design Dimensions 끝 → Component kind · 지디 261227 · U403 D4)"
   },
   {
    "kind": "sec",
    "title": "@lbl-fill",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Background",
    "rid": "sec-fill",
    "note": "8910 CTGTB4 sec «special:Fill» · 블럭 28 · js/props/prop-frame.js"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-background-opacity",
    "val": {
     "0-0": "0"
    },
    "rid": "ss-bgopa-num",
    "note": "#ss-bgopa-num · js/props/prop-frame.js:617 · 8910 28#1 slotNumber · A · 그 판 앱 자리 special:Background · catfix: decide 56-1·56-5(현빈 지정 글 «Background opacity» · 글 줄임 ⛔ · g1/t3-decide.md:23·:27) — 짧은 옆 라벨 «Opacity» → 줄 위 라벨(잘림 0 · 이 줄만 폭 auto 받음) · 지디 261229"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-size",
    "rid": "ss-bg-size",
    "note": "#ss-bg-size · js/props/prop-frame.js:626 · 8910 28#2 dropdown · A · 그 판 앱 자리 special:Background · 라벨 앱 화면 글 «Size»(지디 261225 ①)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Bg pos"
    },
    "rid": "ss-bg-pos-btn",
    "note": "#ss-bg-pos-btn · js/props/prop-frame.js:633 · 8910 28#3 action · A · 그 판 앱 자리 special:Background"
   }
  ],
  "ids": "Component 절 · 블럭 28 · frame · js/props/prop-frame.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-frame · ss-layout-mode · sec-fill · ss-bgopa-num · ss-bg-size · ss-bg-pos-btn · ss-ratio"
 },
 "section-component-29@main": {
  "id": "section-component-29@main",
  "saved": "2026-12-29T13:54:30.011Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content-nested-lines",
    "note": "8910 CTGTB4 sec «Content › Nested Lines» · 블럭 29 · js/props/prop-grid.js"
   },
   {
    "sub": true,
    "lab": "@lbl-nested-lines",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-nested-lines",
    "note": "8910 CTGTB4 sec «Content › Nested Lines» · 블럭 29 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Nest hint"
    },
    "rid": "grd-nest-hint",
    "note": "#grd-nest-hint · js/props/prop-grid.js:1664 · 8910 29#1 readout · A · 그 판 앱 자리 content"
   },
   {
    "sub": true,
    "lab": "@lbl-columns",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-columns",
    "note": "8910 CTGTB4 sec «Content › Columns» · 블럭 29 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-column-vertical-align",
    "rid": "grd-nest-valign-group",
    "note": "#grd-nest-valign-group · js/props/prop-grid.js:1646 · 8910 29#2 alignBtn · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Column vertical align»(지디 261225 ①)"
   },
   {
    "sub": true,
    "lab": "@lbl-lines",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-lines",
    "note": "8910 CTGTB4 sec «Content › Lines» · 블럭 29 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-select",
    "label": "none",
    "val": {
     "0-0": "Line add"
    },
    "rid": "grd-line-add-kind",
    "note": "#grd-line-add-kind · js/props/prop-grid.js:1490 · 8910 29#3 secAdd · R · 그 판 앱 자리 content · catfix: 앱 select · 머리 ＋ 아님(chart-grid-catfix ②)"
   },
   {
    "mod": "mod-item-group",
    "label": "none",
    "state": 1,
    "rid": "grd-line-dup-btn",
    "note": "#grd-line-dup-btn · js/props/prop-grid.js:1676 · 8910 29#5 itemRow · N · 그 판 앱 자리 content"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Cell add icon"
    },
    "end": "end-slot-fill-head",
    "rid": "grd-cell-add-icon-btn",
    "note": "#grd-cell-add-icon-btn · js/props/prop-grid.js:1700 · 8910 29#6 secAdd · R · 그 판 앱 자리 content"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Line summary"
    },
    "rid": "grd-line-summary",
    "note": "#grd-line-summary · js/props/prop-grid.js:1738 · 8910 29#7 readout · A · 그 판 앱 자리 content"
   },
   {
    "sub": true,
    "lab": "@lbl-selected-line",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-selected-line",
    "note": "8910 CTGTB4 sec «Content › Selected Line» · 블럭 29 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-line",
    "rid": "grd-line-kind",
    "note": "#grd-line-kind · js/props/prop-grid.js:1531 · 8910 29#4 dropdown · A · 그 판 앱 자리 content"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-spacer",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-line-gap-h",
    "note": "#grd-line-gap-h · js/props/prop-grid.js:3923 · 8910 29#8 slotNumber · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Spacer»(지디 261225 ①)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-alignment",
    "rid": "grd-line-align",
    "note": "#grd-line-align · js/props/prop-grid.js:3940 · 8910 29#12 dropdown · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Alignment»(지디 261225 ①)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Line reset"
    },
    "rid": "grd-line-reset",
    "note": "#grd-line-reset · js/props/prop-grid.js:3957 · 8910 29#15 action · A · 그 판 앱 자리 content"
   },
   {
    "sub": true,
    "lab": "@lbl-divider",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-divider",
    "note": "8910 CTGTB4 sec «Content › Divider» · 블럭 29 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-weight",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-divider-h",
    "note": "#grd-divider-h · js/props/prop-grid.js:3927 · 8910 29#9 slotNumber · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Weight»(지디 261225 ①)"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-length",
    "rid": "grd-divider-w-slider",
    "note": "#grd-divider-w-slider · js/props/prop-grid.js:3931 · 8910 29#10 slotNumber · A · 그 판 앱 자리 content · catfix: 앱 range + number(chart-grid-catfix ②) · 라벨 앱 화면 글 «Length»(지디 261225 ①)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-divider",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "grd-divider-color",
    "note": "#grd-divider-{color · js/props/prop-grid.js:3927 · 8910 29#11 colorRow · A · 그 판 앱 자리 content"
   },
   {
    "sub": true,
    "lab": "@lbl-pill",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-pill",
    "note": "8910 CTGTB4 sec «Content › Pill» · 블럭 29 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-badge",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "grd-badge-color",
    "note": "#grd-badge-{color · js/props/prop-grid.js:3947 · 8910 29#13 colorRow · A · 그 판 앱 자리 content"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-radius",
    "rid": "grd-badge-radius-slider",
    "note": "#grd-badge-radius-slider · js/props/prop-grid.js:3947 · 8910 29#14 slotNumber · A · 그 판 앱 자리 content · catfix: 앱 range + number · 라벨 앱 화면 글 «Radius»(지디 261225 ①)"
   },
   {
    "sub": true,
    "lab": "@lbl-image",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-image",
    "note": "8910 CTGTB4 sec «Content › Image» · 블럭 29 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "@lbl-image",
    "rid": "grd-img-pick-btn",
    "note": "#grd-img-pick-btn · js/props/prop-grid.js:1969 · 8910 29#16 imgPickRow · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Image»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-width",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-img-width-pct",
    "note": "#grd-img-width-pct · js/props/prop-grid.js:1973 · 8910 29#17 slotNumber · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Width»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-height",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-img-height",
    "note": "#grd-img-height · js/props/prop-grid.js:1977 · 8910 29#18 slotNumber · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Height»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-radius",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-img-radius",
    "note": "#grd-img-radius · js/props/prop-grid.js:1988 · 8910 29#19 slotNumber · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Radius»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-alignment",
    "rid": "grd-halign-group",
    "note": "#grd-halign-group · js/props/prop-grid.js:4318~4325 · 판 가로 정렬 = Component Content · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "kind": "sec",
    "title": "@lbl-grid",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Grid",
    "rid": "sec-grid",
    "note": "8910 CTGTB4 sec «Grid» · 블럭 29 · js/props/prop-grid.js"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-ratio",
    "rid": "grd-col-ratio",
    "note": "#grd-col-ratio · js/props/prop-grid.js:2807 · 8910 29#20 textField · A · 그 판 앱 자리 special:Grid · 끝 칸 end-slot-reset(CTGTB4 끝 슬롯 ↺) · 라벨 앱 화면 글 «Ratio»(지디 261225 ①)",
    "end": "end-slot-reset"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Flatten cols"
    },
    "end": "end-slot-fill-head",
    "rid": "grd-flatten-cols",
    "note": "#grd-flatten-cols · js/props/prop-grid.js:2825 · 8910 29#21 secAdd · R · 그 판 앱 자리 special:Grid"
   },
   {
    "mol": "mol-btn",
    "label": "short",
    "lab": "@lbl-row-height",
    "end": "end-slot-fold",
    "rid": "grd-rowh-toggle",
    "note": "#grd-rowh-toggle(+ #grd-rowh-body) · js/props/prop-grid.js:2873~2876 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "mol": "mol-select",
    "label": "none",
    "val": {
     "0-0": "Kid add"
    },
    "rid": "grd-kid-add-kind",
    "note": "#grd-kid-add-kind · js/props/prop-grid.js:2928 · 8910 29#35 secAdd · R · 그 판 앱 자리 special:Grid · catfix: 앱 select(chart-grid-catfix ②)"
   },
   {
    "sub": true,
    "lab": "@lbl-outer-stroke",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-outer-stroke",
    "note": "8910 CTGTB4 sec «Outer stroke» · 블럭 29 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Outline"
    },
    "end": "end-slot-fill-head",
    "rid": "grd-outline-on",
    "note": "#grd-outline-on · js/props/prop-grid.js:3024 · 8910 29#22 secAdd · R · 그 판 앱 자리 special:Grid"
   },
   {
    "mol": "mol-edge",
    "label": "short",
    "lab": "@lbl-sides",
    "rid": "grd-outline-group",
    "note": "#grd-outline-group · js/props/prop-grid.js:3026 · 8910 29#23 edgeSelect · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Sides»(지디 261225 ①)"
   },
   {
    "mod": "mod-stroke-sides",
    "label": "none",
    "rid": "grd-outline-stroke",
    "note": "#grd-outline-stroke · js/props/prop-grid.js:3028 · 8910 29#24 stdStroke · A · 그 판 앱 자리 special:Grid"
   },
   {
    "sub": true,
    "lab": "@lbl-cell-lines",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-cell-lines",
    "note": "8910 CTGTB4 sec «Cell lines» · 블럭 29 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Rule"
    },
    "end": "end-slot-fill-head",
    "rid": "grd-rule-on",
    "note": "#grd-rule-on · js/props/prop-grid.js:3245 · 8910 29#25 secAdd · R · 그 판 앱 자리 special:Grid"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Colrule all"
    },
    "rid": "grd-colrule-all",
    "note": "#grd-colrule-all · js/props/prop-grid.js:? · 8910 29#26 checkRow · A · 그 판 앱 자리 special:Grid · catfix: 앱 Show all/Hide all 단추(chart-grid-catfix ②)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Rowrule all"
    },
    "rid": "grd-rowrule-all",
    "note": "#grd-rowrule-all · js/props/prop-grid.js:? · 8910 29#27 checkRow · A · 그 판 앱 자리 special:Grid · catfix: 앱 Show all/Hide all 단추"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-line-weight",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-colrule-w",
    "note": "#grd-colrule-w · js/props/prop-grid.js:? · 8910 29#28 slotNumber · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Line weight»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-line-weight",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-rowrule-w",
    "note": "#grd-rowrule-w · js/props/prop-grid.js:? · 8910 29#29 slotNumber · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Line weight»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-inset",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-colrule-inset",
    "note": "#grd-colrule-inset · js/props/prop-grid.js:? · 8910 29#30 slotNumber · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Inset»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-inset",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-rowrule-inset",
    "note": "#grd-rowrule-inset · js/props/prop-grid.js:? · 8910 29#31 slotNumber · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Inset»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "@lbl-span",
    "rid": "grd-col",
    "note": "#grd-{col · js/props/prop-grid.js:1490 · 8910 29#32 segRow · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Span»(지디 261225 ①)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-line-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "grd-colrule-color",
    "note": "#grd-colrule-{color · js/props/prop-grid.js:? · 8910 29#33 colorRow · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Line color»(지디 261225 ①)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-line-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "grd-rowrule-color",
    "note": "#grd-rowrule-{color · js/props/prop-grid.js:? · 8910 29#34 colorRow · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Line color»(지디 261225 ①)"
   },
   {
    "kind": "sec",
    "title": "@lbl-layout",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Layout",
    "rid": "sec-d-special-layout",
    "note": "덧 머리 · 앱 켬 Component 절 special:Layout(moveComp 자리 그대로) · 블럭 29 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤) · cond(지디 Q1): 칸이 패널에 있을 때만 절 지음(apply.js:232 · prop-grid.js:2911)",
    "cond": "칸이 패널에 있을 때만 절 지음(apply.js:232 · prop-grid.js:2911)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-block-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-child-gap-number",
    "note": "#grd-child-gap-number · js/props/prop-grid.js:2911 · 다리 chart.js layout.comp · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "kind": "sec",
    "title": "@lbl-appearance",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Appearance",
    "rid": "sec-d-special-appearance",
    "note": "덧 머리 · 앱 켬 Component 절 special:Appearance(moveComp 자리 그대로) · 블럭 29 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤) · cond(지디 Q1): 칸이 패널에 있을 때만 절 지음(apply.js:232 · prop-grid.js:2023)",
    "cond": "칸이 패널에 있을 때만 절 지음(apply.js:232 · prop-grid.js:2023)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "@lbl-clip-content"
    },
    "rid": "grd-img-clip-toggle",
    "note": "#grd-img-clip-toggle · js/props/prop-grid.js:2023 · 다리 chart.js appearance.comp · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   }
  ],
  "ids": "Component 절 · 블럭 29 · chart · js/props/prop-grid.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-content-nested-lines · sub-content-nested-lines · grd-nest-hint · sub-content-columns · grd-nest-valign-group · sub-content-lines · grd-line-add-kind · grd-line-dup-btn · grd-cell-add-icon-btn · grd-line-summary · sub-content-selected-line · grd-line-kind · grd-line-gap-h · grd-line-align · grd-line-reset · sub-content-divider · grd-divider-h · grd-divider-w-slider · grd-divider-color · sub-content-pill · grd-badge-color · grd-badge-radius-slider · sub-content-image · grd-img-pick-btn · grd-img-width-pct · grd-img-height · grd-img-radius · sec-grid · grd-col-ratio · grd-flatten-cols · grd-kid-add-kind · sub-outer-stroke · grd-outline-on · grd-outline-group · grd-outline-stroke · sub-cell-lines · grd-rule-on · grd-colrule-all · grd-rowrule-all · grd-colrule-w · grd-rowrule-w · grd-colrule-inset · grd-rowrule-inset · grd-col · grd-colrule-color · grd-rowrule-color · grd-halign-group · grd-rowh-toggle · sec-d-special-layout · grd-child-gap-number · sec-d-special-appearance · grd-img-clip-toggle"
 },
 "section-component-30@main": {
  "id": "section-component-30@main",
  "saved": "2026-12-29T13:54:30.011Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 30 · js/props/prop-table.js · scene:block(표 칸 고르면 칸 절만 — prop-table.js:322-324 · prop-table-cell.js:79-83)",
    "scene": "scene:block"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-style",
    "rid": "tbl-style-select",
    "note": "#tbl-style-select · js/props/prop-table.js:457 · 8910 30#0 kindRow · A"
   },
   {
    "kind": "sec",
    "title": "@lbl-header",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Header",
    "rid": "sec-header",
    "note": "8910 CTGTB4 sec «special:Header» · 블럭 30 · js/props/prop-table.js · scene:block(표 칸 고르면 칸 절만 — prop-table.js:322-324 · prop-table-cell.js:79-83)",
    "scene": "scene:block"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-header-size",
    "val": {
     "0-0": "0"
    },
    "rid": "tbl-header-size-number",
    "note": "#tbl-header-size-number · js/props/prop-table.js:528 · 8910 30#10 slotNumber · A · 그 판 앱 자리 special:Column Colors"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-header-fill",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "tbl-header-bg-color",
    "note": "#tbl-header-bg-{color · js/props/prop-table.js:? · 8910 30#11 colorRow · A · 그 판 앱 자리 fill · 라벨 앱 화면 글 «Header fill»(지디 261225 ①)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "tbl-header-text",
    "note": "#(id 없음) · js/props/prop-table.js:? · 8910 30#12 checkRow · A · 그 판 앱 자리 — · catfix: 8910 30#12 «id 없음» = 앱 #tbl-header-text Text color(prop-table.js:530) · tblgraph-catfix",
    "lab": "@lbl-text-color"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-font",
    "rid": "tbl-header-font",
    "note": "#tbl-header-font · js/props/prop-table.js:531 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 30 · js/props/prop-table.js · scene:block(표 칸 고르면 칸 절만 — prop-table.js:322-324 · prop-table-cell.js:79-83)",
    "scene": "scene:block"
   },
   {
    "mol": "mol-gpick",
    "label": "none",
    "rid": "tbl-grid-picker",
    "note": "#tbl-grid-picker · js/props/prop-table.js:676 · 8910 30#2 gridPicker · R · catfix: 접기 단추 #tbl-grid-fold = 제 끝 칸(prop-table.js:676 · CTGTB4 30#2) · fixB",
    "end": "end-slot-fold"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-ratio",
    "rid": "tbl-col-ratio",
    "note": "#tbl-col-ratio · js/props/prop-table.js:473 · 8910 30#3 textField · A · 끝 칸 end-slot-reset(CTGTB4 끝 슬롯 ↺) · 라벨 앱 화면 글 «Ratio»(지디 261225 ①)",
    "end": "end-slot-reset"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-merge",
    "rid": "tbl-merge-headers",
    "note": "#tbl-merge-headers · js/props/prop-table.js:478 · 8910 30#4 textField · A · 라벨 앱 화면 글 «Merge»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg1",
    "label": "short",
    "lab": "Align",
    "rid": "tbl-align-group",
    "note": "#tbl-align-group · js/props/prop-table.js:482 · 8910 30#5 alignBtn · A · catfix: 배선이 #tbl-align-group 덩이째 → 칸 하나(tblgraph-catfix 덧②)"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-vertical",
    "rid": "tbl-valign-group",
    "note": "#tbl-valign-group · js/props/prop-table.js:488 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-column-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "tbl-col-gap",
    "note": "#tbl-col-gap · js/props/prop-table.js:492 · 8910 30#6 slotNumber · A · 라벨 앱 화면 글 «Column gap»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-row-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "tbl-row-gap",
    "note": "#tbl-row-gap · js/props/prop-table.js:493 · 8910 30#7 slotNumber · A"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Show header"
    },
    "rid": "tbl-show-header",
    "note": "#tbl-show-header · js/props/prop-table.js:468 · 8910 30#1 checkRow · A · 그 판 앱 자리 content · 앱 자리 content(대성 261225 ⓐ · 그 state 8910 머리 «@lbl-content» 끝으로) · U403 D4 Q3·Q5(8910 머리·차례 그대로)"
   },
   {
    "kind": "sec",
    "title": "@lbl-rows",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Rows",
    "rid": "sec-rows",
    "note": "8910 CTGTB4 sec «special:Rows» · 블럭 30 · js/props/prop-table.js · scene:block(표 칸 고르면 칸 절만 — prop-table.js:322-324 · prop-table-cell.js:79-83)",
    "scene": "scene:block"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-row-height",
    "val": {
     "0-0": "0"
    },
    "rid": "tbl-rowh-number",
    "note": "#tbl-rowh-number · js/props/prop-table.js:494 · 8910 30#8 slotNumber · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Row height»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "Row h item",
    "val": {
     "0-0": "0"
    },
    "rid": "tbl-row-h-item",
    "note": "#tbl-row-h-item · js/props/prop-table.js:385 · 8910 30#9 slotNumber · A · 그 판 앱 자리 content"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Rowh"
    },
    "rid": "tbl-rowh-toggle",
    "note": "#tbl-rowh-toggle · js/props/prop-table.js:393 · 8910 30#33 exception · K · keepOld(옛 몸 그대로) · 그 판 앱 자리 content · 라벨 앱 화면 글 «Row heights»(지디 261225 ①)",
    "lab": "@lbl-row-heights"
   },
   {
    "kind": "sec",
    "title": "@lbl-column-colors",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Column Colors",
    "rid": "sec-column-colors",
    "note": "8910 CTGTB4 sec «special:Column Colors» · 블럭 30 · js/props/prop-table.js · cond(지디 Q1): 꼴 'colored' 만(prop-table.js:533) · scene:block(표 칸 고르면 칸 절만 — prop-table.js:322-324 · prop-table-cell.js:79-83)",
    "cond": "꼴 'colored' 만(prop-table.js:533)",
    "scene": "scene:block"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "Col bg",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "tbl-col-bg",
    "note": "#tbl-col-bg · js/props/prop-table.js:538 · 8910 30#13 colorRow · A",
    "not": [
     "x:showTableCellProperties"
    ]
   },
   {
    "kind": "sec",
    "title": "@lbl-cell",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Cell",
    "rid": "sec-cell",
    "note": "8910 CTGTB4 sec «special:Cell» · 블럭 30 · js/props/prop-table.js · scene:cell(표 칸 고르면 칸 절만 — prop-table.js:322-324 · prop-table-cell.js:79-83)",
    "scene": "scene:cell"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-horizontal",
    "rid": "tblc-halign-group",
    "note": "#tblc-halign-group · js/props/prop-table-cell.js:65-66 · 칸 장면(scene:cell) · 앱은 Design Layout 절에 그림 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-vertical",
    "rid": "tblc-valign-group",
    "note": "#tblc-valign-group · js/props/prop-table-cell.js:67-68 · 칸 장면(scene:cell) · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "@lbl-image",
    "rid": "tblc-img-add",
    "note": "#tblc-img-add · js/props/prop-table-cell.js:81 · 8910 30#15 imgPickRow · A · 라벨 앱 화면 글 «Image»(지디 261225 ①)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Img round"
    },
    "rid": "tblc-img-round",
    "note": "#tblc-img-round · js/props/prop-table-cell.js:82 · 8910 30#16 checkRow · A"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "@lbl-merge"
    },
    "rid": "tblc-merge",
    "note": "#tblc-merge · js/props/prop-table-cell.js:84 · 8910 30#17 action · A"
   },
   {
    "kind": "sec",
    "title": "@lbl-layout",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Layout",
    "rid": "sec-d-special-layout",
    "note": "덧 머리 · 앱 켬 Component 절 special:Layout(moveComp 자리 그대로) · 블럭 30 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤) · cond(지디 Q1): 그림 줄(tr[data-row-img]) 있을 때만(prop-table.js:500 · apply.js:232) · scene:block(표 칸 고르면 칸 절만 — prop-table.js:322-324 · prop-table-cell.js:79-83)",
    "cond": "그림 줄(tr[data-row-img]) 있을 때만(prop-table.js:500 · apply.js:232)",
    "scene": "scene:block"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "Image row 1",
    "val": {
     "0-0": "0"
    },
    "rid": "tbl-img-rows-section",
    "note": "#tbl-img-rows-section(그림 줄마다 #tbl-img-h-num-<i>) · js/props/prop-table.js:502 · 그림 줄(tr[data-row-img]) 있을 때만 · 다리 chart.js layout.comp · moveComp 실측 fixB 261226 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)",
    "not": [
     "x:showTableCellProperties"
    ]
   }
  ],
  "ids": "Component 절 · 블럭 30 · chart · js/props/prop-table.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · tbl-style-select · sec-header · tbl-show-header · tbl-header-size-number · tbl-header-bg-color · row-12 · sec-content · tbl-grid-picker · tbl-col-ratio · tbl-merge-headers · tbl-align-group · tbl-col-gap · tbl-row-gap · sec-rows · tbl-rowh-number · tbl-row-h-item · tbl-rowh-toggle · sec-column-colors · tbl-col-bg · tbl-col-fg · sec-cell · tblc-img-add · tblc-img-round · tblc-merge · tbl-header-font · tbl-valign-group · tblc-halign-group · tblc-valign-group · sec-d-special-layout · tbl-img-rows-section\n뺀 줄 = tbl-col-fg(덩이째(catfix 묶음 2 · 대성 261226): 열 색 덩이 tbl-col-colors-section 한 줄(prop-table.js:534~547 · tblgraph-catfix))",
  "dropped": [
   {
    "rid": "tbl-col-fg",
    "id": "tbl-col-fg",
    "st": "A",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): 열 색 덩이 tbl-col-colors-section 한 줄(prop-table.js:534~547 · tblgraph-catfix)"
   }
  ]
 },
 "section-component-31@main": {
  "id": "section-component-31@main",
  "saved": "2026-12-28T08:38:13.667Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-d-kind",
    "note": "덧 머리 · 앱 켬 Component 절 kind · 블럭 31 · D · 8910 표에 없음 · 잃음 0(비율 사슬 Design Dimensions 끝 → Component kind · 지디 261227 · U403 D4) · 지디 ⓔ Q4 · 지디 261227 · Kind 먼저(우측패널 절 차례 정본 · 모든 블럭 같은 꼴)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "@lbl-ratio"
    },
    "end": "end-slot-chain",
    "rid": "cvb-ratio",
    "note": "#cvb-ratio · js/props/prop-canvas.js:159(31 캔버스) · 같은 id prop-simple-card.js:644 · setRatioLock · 비율 사슬 덩이째(노드째 · 배선 그대로) · D · 8910 표에 없음 · 잃음 0(비율 사슬 Design Dimensions 끝 → Component kind · 지디 261227 · U403 D4) · 지디 ⓔ Q4"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 31 · js/props/prop-canvas.js"
   },
   {
    "mod": "mod-item-group",
    "label": "none",
    "state": 3,
    "rid": "cvb-card-items",
    "note": "#cvb-card-items · js/props/_section-spec.js:94 · 8910 31#0 itemGroup · N · catfix: 항목 덩이 + 안 칸 함께(#cvb-card-items · 지디 261227)"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-shape",
    "rid": "cvb-img-shape-group",
    "note": "#cvb-img-shape-group · js/props/prop-simple-card.js:429 · 8910 31#1 alignBtn · A · 라벨 앱 화면 글 «Shape»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-body-size",
    "val": {
     "0-0": "0"
    },
    "rid": "cvb-desc-number",
    "note": "#cvb-desc-number · js/props/prop-simple-card.js:438 · 8910 31#2 slotNumber · A · 그 판 앱 자리 content(끝) · 라벨 앱 화면 글 «Body size»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "Cvbsel scope",
    "rid": "cvbsel-scope",
    "note": "#cvbsel-scope · js/props/prop-simple-card.js:161 · 8910 31#7 segRow · A"
   },
   {
    "mod": "mod-item-group",
    "label": "none",
    "state": 3,
    "rid": "cvb-layer-list",
    "note": "#cvb-layer-list · js/props/prop-canvas.js:83 · 8910 31#9 itemGroup · N"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Hint"
    },
    "rid": "prop-hint",
    "note": "#prop-hint · js/props/_panel-frame.js:369 · 8910 31#33 readout · A"
   },
   {
    "kind": "sec",
    "title": "@lbl-icon",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Icon",
    "rid": "sec-icon",
    "note": "8910 CTGTB4 sec «special:Icon» · 블럭 31 · js/props/prop-canvas.js · cond(지디 Q1): 아이콘 줄 있을 때만(prop-simple-card.js:566)",
    "cond": "아이콘 줄 있을 때만(prop-simple-card.js:566)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-icon",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "cvb-icon-color-pick",
    "note": "#cvb-icon-color-pick · js/props/prop-simple-card.js:395 · 8910 31#3 colorRow · A"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-fill",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "cvb-iconbg-pick",
    "note": "#cvb-iconbg-pick · js/props/prop-simple-card.js:402 · 8910 31#4 colorRow · A · 라벨 앱 화면 글 «Fill»(지디 261225 ①)"
   },
   {
    "kind": "sec",
    "title": "@lbl-card",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Card",
    "rid": "sec-card",
    "note": "8910 CTGTB4 sec «special:Card» · 블럭 31 · js/props/prop-canvas.js"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-title",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "cvb-title-color-pick",
    "note": "#cvb-title-color-pick · js/props/prop-simple-card.js:591 · 8910 31#5 colorRow · A"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-body-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "cvb-desc-color-pick",
    "note": "#cvb-desc-color-pick · js/props/prop-simple-card.js:592 · 8910 31#6 colorRow · A · 라벨 앱 화면 글 «Body color»(지디 261225 ①)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-card-fill",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "cvbsel-bg",
    "note": "#cvbsel-bg · js/props/prop-simple-card.js:169 · 8910 31#8 colorRow · A · 라벨 앱 화면 글 «Card fill»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-title-size",
    "val": {
     "0-0": "0"
    },
    "rid": "cvbsel-size",
    "note": "#cvbsel-size · js/props/prop-simple-card.js:164 · 8910 31#34 slotNumber · A · 라벨 앱 화면 글 «Title size»(지디 261225 ①)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-fit",
    "rid": "cvbsel-fit",
    "note": "#cvbsel-fit · js/props/prop-simple-card.js:171 · 8910 31#35 dropdown · A · 라벨 앱 화면 글 «Fit»(지디 261225 ①)"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "@lbl-choose-image",
    "rid": "cvbsel-img-add",
    "note": "#cvbsel-img-add · js/props/prop-simple-card.js:170 · 8910 31#36 imgPickRow · A · 라벨 앱 화면 글 «Choose image»(지디 261225 ①)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Remove image"
    },
    "rid": "cvbsel-img-del",
    "note": "#cvbsel-img-del · prop-simple-card.js:173 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "kind": "sec",
    "title": "@lbl-label",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Label",
    "rid": "sec-label",
    "note": "8910 CTGTB4 sec «special:Label» · 블럭 31 · js/props/prop-canvas.js"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-label-fill",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "cvb-text-bg-swatch",
    "note": "#cvb-text-bg-swatch · prop-simple-card.js:571 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-top-fill",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "cvb-text-bg-top-swatch",
    "note": "#cvb-text-bg-top-swatch · js/props/prop-simple-card.js:581 · 8910 31#32 colorRow · A · 라벨 앱 화면 글 «Top fill»(지디 261225 ①)"
   }
  ],
  "ids": "Component 절 · 블럭 31 · card · js/props/prop-canvas.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-content · cvb-card-items · cvb-img-shape-group · cvb-desc-number · cvbsel-scope · cvb-layer-list · prop-hint · sec-icon · cvb-icon-color-pick · cvb-iconbg-pick · sec-card · cvb-title-color-pick · cvb-desc-color-pick · cvbsel-bg · cvbsel-size · cvbsel-fit · cvbsel-img-add · sec-label · cvb-text-bg-top-swatch · cvbsel-img-del · cvb-text-bg-swatch · sec-d-kind · cvb-ratio\n뺀 줄 = cvb-card-title-input(항목 덩이 안 · 덩이째 옮김) · cvb-card-desc-input(항목 덩이 안 · 덩이째 옮김) · cvb-slot-input(항목 덩이 안 · 덩이째 옮김) · cvb-slot-color(항목 덩이 안 · 덩이째 옮김)",
  "dropped": [
   {
    "rid": "cvb-card-title-input",
    "id": "cvb-card-title-input",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "cvb-card-desc-input",
    "id": "cvb-card-desc-input",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "cvb-slot-input",
    "id": "cvb-slot-input",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "cvb-slot-color",
    "id": "cvb-slot-color",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   }
  ]
 },
 "section-component-32@main": {
  "id": "section-component-32@main",
  "saved": "2026-12-29T13:54:30.011Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 32 · js/props/prop-graph.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-type",
    "rid": "grb-type-v",
    "note": "#grb-type-v · js/props/prop-graph.js:121 · 8910 32#0 kindRow · A · 라벨 앱 화면 글 «Type»(지디 261225 ①)"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 32 · js/props/prop-graph.js"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Show vlabel"
    },
    "rid": "grb-show-vlabel",
    "note": "#grb-show-vlabel · js/props/prop-graph.js:501 · 8910 32#1 checkRow · A"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-series-a",
    "rid": "grb-series-a",
    "note": "#grb-series-a · js/props/prop-graph.js:509 · 8910 32#2 textField · A"
   },
   {
    "mod": "mod-item-group",
    "label": "none",
    "state": 3,
    "rid": "grb-data-item",
    "note": "#grb-data-item · js/props/prop-graph.js:251 · 8910 32#3 itemGroup · N"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "@lbl-add-item"
    },
    "end": "end-slot-fill-head",
    "rid": "grb-add-item",
    "note": "#grb-add-item · js/props/prop-graph.js:528 · 8910 32#6 secAdd · R"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-number",
    "val": {
     "0-0": "0"
    },
    "rid": "grb-pct-size-number",
    "note": "#grb-pct-size-number · js/props/prop-graph.js:913 · 8910 32#7 slotNumber · A · 그 판 앱 자리 content(끝) · 라벨 앱 화면 글 «Number»(지디 261225 ①)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Show axis"
    },
    "rid": "grb-show-axis",
    "note": "#grb-show-axis · js/props/prop-graph.js:37 · 8910 32#34 checkRow · A"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Show xlabel"
    },
    "rid": "grb-show-xlabel",
    "note": "#grb-show-xlabel · js/props/prop-graph.js:504 · 8910 32#58 checkRow · A"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-series-b",
    "rid": "grb-series-b",
    "note": "#grb-series-b · js/props/prop-graph.js:513 · 8910 32#59 textField · A"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Show grid"
    },
    "rid": "grb-show-grid",
    "note": "#grb-show-grid · js/props/prop-graph.js:38 · 8910 32#64 checkRow · A"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Show line"
    },
    "rid": "grb-show-line",
    "note": "#grb-show-line · js/props/prop-graph.js:39 · 8910 32#65 checkRow · A"
   },
   {
    "kind": "sec",
    "title": "@lbl-graph",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Graph",
    "rid": "sec-graph",
    "note": "8910 CTGTB4 sec «special:Graph» · 블럭 32 · js/props/prop-graph.js"
   },
   {
    "kind": "sec",
    "title": "@lbl-shape",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Shape",
    "rid": "sec-shape",
    "note": "8910 CTGTB4 sec «special:Shape» · 블럭 32 · js/props/prop-graph.js · cond(지디 Q1): 고른 차트에 모양 고르개 있을 때만(prop-graph.js:578)",
    "cond": "고른 차트에 모양 고르개 있을 때만(prop-graph.js:578)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-shape",
    "rid": "grb-shape-select",
    "note": "#grb-shape-select · js/props/prop-graph.js:277 · 8910 32#9 dropdown · A"
   },
   {
    "mol": "mol-btn",
    "label": "short",
    "lab": "@lbl-file",
    "val": {
     "0-0": "SVG 불러오기"
    },
    "rid": "grb-shape-file-btn",
    "note": "#grb-shape-file-btn(+ 숨은 #grb-shape-file-input) · js/props/prop-graph.js:279~282 · special:Shape · tblgraph-catfix 35행 · fixB ⓘ32 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-max-value",
    "val": {
     "0-0": "0"
    },
    "rid": "grb-fillmax-number",
    "note": "#grb-fillmax-number · js/props/prop-graph.js:288 · 8910 32#57 slotNumber · A · 라벨 앱 화면 글 «Max value»(지디 261225 ①)"
   },
   {
    "kind": "sec",
    "title": "@lbl-line",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Line",
    "rid": "sec-line",
    "note": "8910 CTGTB4 sec «special:Line» · 블럭 32 · js/props/prop-graph.js · cond(지디 Q1): 차트 'line' 만(prop-graph.js:579)",
    "cond": "차트 'line' 만(prop-graph.js:579)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-point-size",
    "val": {
     "0-0": "0"
    },
    "rid": "grb-point-number",
    "note": "#grb-point-number · js/props/prop-graph.js:580 · 8910 32#10 slotNumber · A · 라벨 앱 화면 글 «Point size»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "@lbl-point-style",
    "rid": "grb-pointstyle-select",
    "note": "#grb-pointstyle-select · js/props/prop-graph.js:583 · 8910 32#35 segRow · A · 라벨 앱 화면 글 «Point style»(지디 261225 ①)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Smooth"
    },
    "rid": "grb-smooth-toggle",
    "note": "#grb-smooth-toggle · js/props/prop-graph.js:589 · 8910 32#36 checkRow · A"
   },
   {
    "kind": "sec",
    "title": "@lbl-pie",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Pie",
    "rid": "sec-pie",
    "note": "8910 CTGTB4 sec «special:Pie» · 블럭 32 · js/props/prop-graph.js · cond(지디 Q1): 파이 차트만(prop-graph.js:592)",
    "cond": "파이 차트만(prop-graph.js:592)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Pie donut"
    },
    "rid": "grb-pie-donut-toggle",
    "note": "#grb-pie-donut-toggle · js/props/prop-graph.js:594 · 8910 32#11 checkRow · A"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-hole-size",
    "val": {
     "0-0": "0"
    },
    "rid": "grb-pie-hole-number",
    "note": "#grb-pie-hole-number · js/props/prop-graph.js:596 · 8910 32#37 slotNumber · A · 라벨 앱 화면 글 «Hole size»(지디 261225 ①)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Pie rank"
    },
    "rid": "grb-pie-rank-toggle",
    "note": "#grb-pie-rank-toggle · js/props/prop-graph.js:601 · 8910 32#38 checkRow · A"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Pie name"
    },
    "rid": "grb-pie-name-toggle",
    "note": "#grb-pie-name-toggle · js/props/prop-graph.js:301 · 8910 32#39 checkRow · A"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Pie legend"
    },
    "rid": "grb-pie-legend-toggle",
    "note": "#grb-pie-legend-toggle · js/props/prop-graph.js:608 · 8910 32#40 checkRow · A"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-slice-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "grb-pie-gap-number",
    "note": "#grb-pie-gap-number · js/props/prop-graph.js:597 · 8910 32#41 slotNumber · A · 라벨 앱 화면 글 «Slice gap»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-start-angle",
    "val": {
     "0-0": "0"
    },
    "rid": "grb-pie-start-number",
    "note": "#grb-pie-start-number · js/props/prop-graph.js:598 · 8910 32#42 slotNumber · A · 라벨 앱 화면 글 «Start angle»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-legend-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "grb-pie-leggap-number",
    "note": "#grb-pie-leggap-number · js/props/prop-graph.js:599 · 8910 32#43 slotNumber · A · 라벨 앱 화면 글 «Legend gap»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "Pie rank fs",
    "val": {
     "0-0": "0"
    },
    "rid": "grb-pie-rank-fs",
    "note": "#grb-pie-rank-fs · js/props/prop-graph.js:~315 · 8910 32#50 slotNumber · A"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "Pie name fs",
    "val": {
     "0-0": "0"
    },
    "rid": "grb-pie-name-fs",
    "note": "#grb-pie-name-fs · js/props/prop-graph.js:~301 · 8910 32#52 slotNumber · A"
   },
   {
    "kind": "sec",
    "title": "@lbl-slice",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Slice",
    "rid": "sec-slice",
    "note": "8910 CTGTB4 sec «special:Slice» · 블럭 32 · js/props/prop-graph.js · cond(지디 Q1): 파이 조각 고를 때만(prop-graph.js:610)",
    "cond": "파이 조각 고를 때만(prop-graph.js:610)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Pie slice section"
    },
    "rid": "grb-pie-slice-section",
    "note": "#grb-pie-slice-section · js/props/prop-graph.js:209 · 8910 32#12 readout · A"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-size",
    "val": {
     "0-0": "0"
    },
    "rid": "grb-pie-grow-number",
    "note": "#grb-pie-grow-number · js/props/prop-graph.js:154 · 8910 32#47 slotNumber · A · 라벨 앱 화면 글 «Size»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-pull",
    "val": {
     "0-0": "0"
    },
    "rid": "grb-pie-pull-number",
    "note": "#grb-pie-pull-number · js/props/prop-graph.js:155 · 8910 32#48 slotNumber · A · 라벨 앱 화면 글 «Pull»(지디 261225 ①)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-label",
    "rid": "grb-pie-tag-select",
    "note": "#grb-pie-tag-select · js/props/prop-graph.js:158 · 8910 32#49 dropdown · A · 라벨 앱 화면 글 «Label»(지디 261225 ①)"
   },
   {
    "kind": "sec",
    "title": "@lbl-radial",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Radial",
    "rid": "sec-radial",
    "note": "8910 CTGTB4 sec «special:Radial» · 블럭 32 · js/props/prop-graph.js · cond(지디 Q1): 방사 차트만(prop-graph.js:611)",
    "cond": "방사 차트만(prop-graph.js:611)"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "@lbl-shape",
    "rid": "grb-radial-shape",
    "note": "#grb-radial-shape · js/props/prop-graph.js:~478 · 8910 32#13 segRow · A · 라벨 앱 화면 글 «Shape»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "@lbl-marker",
    "rid": "grb-radial-marker",
    "note": "#grb-radial-marker · js/props/prop-graph.js:~478 · 8910 32#14 segRow · A · 라벨 앱 화면 글 «Marker»(지디 261225 ①)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Radial img"
    },
    "rid": "grb-radial-img",
    "note": "#grb-radial-img · js/props/prop-graph.js:~478 · 8910 32#15 exception · K · keepOld(옛 몸 그대로)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-line",
    "rid": "grb-radial-line",
    "note": "#grb-radial-line · js/props/prop-graph.js:~478 · 8910 32#44 dropdown · A · 라벨 앱 화면 글 «Line»(지디 261225 ①)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-center",
    "rid": "grb-radial-center",
    "note": "#grb-radial-center · js/props/prop-graph.js:~478 · 8910 32#45 dropdown · A · 라벨 앱 화면 글 «Center»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-radius",
    "val": {
     "0-0": "0"
    },
    "rid": "grb-radial-radius-number",
    "note": "#grb-radial-radius-number · js/props/prop-graph.js:? · 8910 32#54 slotNumber · A · 라벨 앱 화면 글 «Radius»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-start-angle",
    "val": {
     "0-0": "0"
    },
    "rid": "grb-radial-start-number",
    "note": "#grb-radial-start-number · js/props/prop-graph.js:? · 8910 32#55 slotNumber · A · 라벨 앱 화면 글 «Start angle»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-marker-size",
    "val": {
     "0-0": "0"
    },
    "rid": "grb-radial-msize-number",
    "note": "#grb-radial-msize-number · js/props/prop-graph.js:? · 8910 32#56 slotNumber · A · 라벨 앱 화면 글 «Marker size»(지디 261225 ①)"
   },
   {
    "kind": "sec",
    "title": "@lbl-fill",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Fill",
    "rid": "sec-d-special-fill",
    "note": "덧 머리 · 앱 켬 Component 절 special:Fill(moveComp 자리 그대로) · 블럭 32 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤) · cond(지디 Q1): 칸이 패널에 있을 때만 절 지음(apply.js:232 · grb-track-hex)",
    "cond": "칸이 패널에 있을 때만 절 지음(apply.js:232 · grb-track-hex)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "Track",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "grb-track-hex",
    "note": "#grb-track-hex · js/props/prop-graph.js · 다리 chart.js fill.comp · 8910 32#27 tab=«그 절 탭»(Component 표 534 밖) · R6 판 보류 그대로 · 자리 바꿈 0 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   }
  ],
  "ids": "Component 절 · 블럭 32 · chart · js/props/prop-graph.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · grb-type-v · sec-content · grb-show-vlabel · grb-series-a · grb-data-item · grb-data-color-0-color · grb-seg-add · grb-add-item · grb-pct-size-number · grb-data-label-input · grb-seg-add-2 · grb-show-axis · grb-show-xlabel · grb-series-b · grb-data-color-1-color · grb-data-color-2-color · grb-data-color-3-color · grb-data-color-4-color · grb-show-grid · grb-show-line · sec-graph · sec-shape · grb-shape-select · grb-fillmax-number · sec-line · grb-point-number · grb-pointstyle-select · grb-smooth-toggle · sec-pie · grb-pie-donut-toggle · grb-pie-hole-number · grb-pie-rank-toggle · grb-pie-name-toggle · grb-pie-legend-toggle · grb-pie-gap-number · grb-pie-start-number · grb-pie-leggap-number · grb-pie-rank-fs · grb-pie-rank-fw · grb-pie-name-fs · grb-pie-name-fw · sec-slice · grb-pie-slice-section · grb-pie-grow-number · grb-pie-pull-number · grb-pie-tag-select · sec-radial · grb-radial-shape · grb-radial-marker · grb-radial-img · grb-radial-line · grb-radial-center · grb-radial-radius-number · grb-radial-start-number · grb-radial-msize-number · grb-shape-file-btn · sec-d-special-fill · grb-track-hex\n뺀 줄 = grb-vlabel-color(앱 prop-graph.js:539-540 — 값·카테고리 색 = Design Selection 한 집(chart.js 32 selection 다리) · Component 줄이면 두 집(U403 블럭 파 chart · 지디 261227)) · grb-xlabel-color(앱 prop-graph.js:539-540 — 값·카테고리 색 = Design Selection 한 집(chart.js 32 selection 다리) · Component 줄이면 두 집(U403 블럭 파 chart · 지디 261227)) · grb-data-color-0-color(덩이째(catfix 묶음 2 · 대성 261226): grb-data-list 항목 목록(grb-data-item 줄 통째) 안 칸(prop-graph.js:513~525 · :417~430 · tblgraph-catfix 30행 · fixB ⓘ32)) · grb-seg-add(덩이째(catfix 묶음 2 · 대성 261226): grb-data-list 항목 목록(grb-data-item 줄 통째) 안 칸(prop-graph.js:513~525 · :417~430 · tblgraph-catfix 30행 · fixB ⓘ32)) · grb-data-label-input(덩이째(catfix 묶음 2 · 대성 261226): grb-data-list 항목 목록(grb-data-item 줄 통째) 안 칸(prop-graph.js:513~525 · :417~430 · tblgraph-catfix 30행 · fixB ⓘ32)) · grb-seg-add-2(덩이째(catfix 묶음 2 · 대성 261226): grb-data-list 항목 목록(grb-data-item 줄 통째) 안 칸(prop-graph.js:513~525 · :417~430 · tblgraph-catfix 30행 · fixB ⓘ32)) · grb-data-color-1-color(덩이째(catfix 묶음 2 · 대성 261226): grb-data-list 항목 목록(grb-data-item 줄 통째) 안 칸(prop-graph.js:513~525 · :417~430 · tblgraph-catfix 30행 · fixB ⓘ32)) · grb-data-color-2-color(덩이째(catfix 묶음 2 · 대성 261226): grb-data-list 항목 목록(grb-data-item 줄 통째) 안 칸(prop-graph.js:513~525 · :417~430 · tblgraph-catfix 30행 · fixB ⓘ32)) · grb-data-color-3-color(덩이째(catfix 묶음 2 · 대성 261226): grb-data-list 항목 목록(grb-data-item 줄 통째) 안 칸(prop-graph.js:513~525 · :417~430 · tblgraph-catfix 30행 · fixB ⓘ32)) · grb-data-color-4-color(덩이째(catfix 묶음 2 · 대성 261226): grb-data-list 항목 목록(grb-data-item 줄 통째) 안 칸(prop-graph.js:513~525 · :417~430 · tblgraph-catfix 30행 · fixB ⓘ32)) · grb-pie-rank-fw(덩이째(catfix 묶음 2 · 대성 261226): 크기 줄 grb-pie-rank-typo-row 한 줄 안 굵기(prop-graph.js:376~391 · tblgraph-catfix 41행)) · grb-pie-name-fw(덩이째(catfix 묶음 2 · 대성 261226): 크기 줄 grb-pie-name-typo-row 한 줄 안 굵기)",
  "dropped": [
   {
    "rid": "grb-vlabel-color",
    "id": "grb-vlabel-{color",
    "st": "A",
    "why": "앱 prop-graph.js:539-540 — 값·카테고리 색 = Design Selection 한 집(chart.js 32 selection 다리) · Component 줄이면 두 집(U403 블럭 파 chart · 지디 261227)"
   },
   {
    "rid": "grb-xlabel-color",
    "id": "grb-xlabel-{color",
    "st": "A",
    "why": "앱 prop-graph.js:539-540 — 값·카테고리 색 = Design Selection 한 집(chart.js 32 selection 다리) · Component 줄이면 두 집(U403 블럭 파 chart · 지디 261227)"
   },
   {
    "rid": "grb-data-color-0-color",
    "id": "grb-data-color-0-{color",
    "st": "A",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): grb-data-list 항목 목록(grb-data-item 줄 통째) 안 칸(prop-graph.js:513~525 · :417~430 · tblgraph-catfix 30행 · fixB ⓘ32)"
   },
   {
    "rid": "grb-seg-add",
    "id": "grb-seg-add",
    "st": "N",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): grb-data-list 항목 목록(grb-data-item 줄 통째) 안 칸(prop-graph.js:513~525 · :417~430 · tblgraph-catfix 30행 · fixB ⓘ32)"
   },
   {
    "rid": "grb-data-label-input",
    "id": "grb-data-label-input",
    "st": "A",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): grb-data-list 항목 목록(grb-data-item 줄 통째) 안 칸(prop-graph.js:513~525 · :417~430 · tblgraph-catfix 30행 · fixB ⓘ32)"
   },
   {
    "rid": "grb-seg-add-2",
    "id": "grb-seg-add",
    "st": "N",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): grb-data-list 항목 목록(grb-data-item 줄 통째) 안 칸(prop-graph.js:513~525 · :417~430 · tblgraph-catfix 30행 · fixB ⓘ32)"
   },
   {
    "rid": "grb-data-color-1-color",
    "id": "grb-data-color-1-{color",
    "st": "A",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): grb-data-list 항목 목록(grb-data-item 줄 통째) 안 칸(prop-graph.js:513~525 · :417~430 · tblgraph-catfix 30행 · fixB ⓘ32)"
   },
   {
    "rid": "grb-data-color-2-color",
    "id": "grb-data-color-2-{color",
    "st": "A",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): grb-data-list 항목 목록(grb-data-item 줄 통째) 안 칸(prop-graph.js:513~525 · :417~430 · tblgraph-catfix 30행 · fixB ⓘ32)"
   },
   {
    "rid": "grb-data-color-3-color",
    "id": "grb-data-color-3-{color",
    "st": "A",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): grb-data-list 항목 목록(grb-data-item 줄 통째) 안 칸(prop-graph.js:513~525 · :417~430 · tblgraph-catfix 30행 · fixB ⓘ32)"
   },
   {
    "rid": "grb-data-color-4-color",
    "id": "grb-data-color-4-{color",
    "st": "A",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): grb-data-list 항목 목록(grb-data-item 줄 통째) 안 칸(prop-graph.js:513~525 · :417~430 · tblgraph-catfix 30행 · fixB ⓘ32)"
   },
   {
    "rid": "grb-pie-rank-fw",
    "id": "grb-pie-rank-fw",
    "st": "A",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): 크기 줄 grb-pie-rank-typo-row 한 줄 안 굵기(prop-graph.js:376~391 · tblgraph-catfix 41행)"
   },
   {
    "rid": "grb-pie-name-fw",
    "id": "grb-pie-name-fw",
    "st": "A",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): 크기 줄 grb-pie-name-typo-row 한 줄 안 굵기"
   }
  ]
 },
 "section-component-33@main": {
  "id": "section-component-33@main",
  "saved": "2026-12-24T19:10:59.116Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 33 · js/props/prop-divider.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-direction",
    "rid": "dvd-dir-group",
    "note": "#dvd-dir-group · js/props/prop-divider.js:59 · 8910 33#0 kindRow · A · 라벨 앱 화면 글 «Direction»(지디 261225 ①)"
   },
   {
    "kind": "sec",
    "title": "@lbl-line",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Line",
    "rid": "sec-line",
    "note": "8910 CTGTB4 sec «special:Line» · 블럭 33 · js/props/prop-divider.js"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "dvd-color",
    "note": "#dvd-color · js/props/prop-divider.js:? · 8910 33#1 colorRow · A"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-style",
    "rid": "dvd-style",
    "note": "#dvd-style · js/props/prop-divider.js:78 · 8910 33#2 dropdown · A"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-weight",
    "rid": "dvd-weight-number",
    "note": "#dvd-weight-number · js/props/prop-divider.js:88 · 8910 33#3 sliderRow · A"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-width-pct",
    "rid": "dvd-wpct-slider",
    "note": "#dvd-wpct-slider · js/props/prop-divider.js:92 · 8910 33#4 sliderRow · A · 라벨 앱 화면 글 «@lbl-width-pct»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-alignment",
    "rid": "dvd-align-group",
    "note": "#dvd-align-group · js/props/prop-divider.js:97 · 8910 33#5 alignBtn · A · 라벨 앱 화면 글 «Alignment»(지디 261225 ①)"
   }
  ],
  "ids": "Component 절 · 블럭 33 · shape · js/props/prop-divider.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · dvd-dir-group · sec-line · dvd-color · dvd-style · dvd-weight-number · dvd-wpct-slider · dvd-align-group"
 },
 "section-component-34@main": {
  "id": "section-component-34@main",
  "saved": "2026-12-28T08:38:13.667Z",
  "rows": [
   {
    "kind": "sec",
    "title": "Component 절",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Gap",
    "rid": "sec-component",
    "note": "8910 CTGTB4 sec «Component 절» · 블럭 34 · js/props/prop-gap.js"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-number",
    "val": {
     "0-0": "0"
    },
    "rid": "gap-number",
    "note": "#gap-number · js/props/prop-gap.js:25 · 8910 34#1 slotNumber · A · 그 판 앱 자리 size"
   }
  ],
  "ids": "Component 절 · 블럭 34 · shape · js/props/prop-gap.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-component · gap-number"
 },
 "section-component-35@main": {
  "id": "section-component-35@main",
  "saved": "2026-12-28T08:38:13.667Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 35 · js/props/prop-step.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-style",
    "rid": "stb-style",
    "note": "#stb-style · js/props/prop-step.js:124 · 8910 35#1 kindRow · A"
   },
   {
    "kind": "sec",
    "title": "@lbl-step",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Step",
    "rid": "sec-step",
    "note": "8910 CTGTB4 sec «special:Step» · 블럭 35 · js/props/prop-step.js"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "@lbl-direction",
    "rid": "stb-orient",
    "note": "#stb-orient · js/props/prop-step.js:120 · 8910 35#2 segRow · A · 그 판 앱 자리 kind · 라벨 앱 화면 글 «Direction»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-alignment",
    "rid": "stb-align-group",
    "note": "#stb-align-group · js/props/prop-step.js:128 · 8910 35#3 alignBtn · A · 그 판 앱 자리 kind · 라벨 앱 화면 글 «Alignment»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-start",
    "val": {
     "0-0": "0"
    },
    "rid": "stb-start-number",
    "note": "#stb-start-number · js/props/prop-step.js:190 · 8910 35#11 slotNumber · A · 그 판 앱 자리 special:Badge"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-numbers",
    "rid": "stb-badge-fmt-select",
    "note": "#stb-badge-fmt-select · js/props/prop-step.js:191 · 8910 35#12 dropdown · A · 그 판 앱 자리 special:Badge · 라벨 앱 화면 글 «Numbers»(지디 261225 ①)"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 35 · js/props/prop-step.js"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "Step chips",
    "rid": "stb-step-chips",
    "note": "#stb-step-chips · js/props/prop-step.js:54 · 8910 35#4 segRow · A"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Add step"
    },
    "end": "end-slot-fill-head",
    "rid": "stb-add-step",
    "note": "#stb-add-step · js/props/prop-step.js:145 · 8910 35#5 secAdd · R · 그 판 앱 자리 content(머리)"
   },
   {
    "mod": "mod-item-group",
    "label": "none",
    "state": 3,
    "rid": "stb-title-input",
    "note": "#stb-title-input · js/props/prop-step.js:68 · 8910 35#6 itemGroup · N"
   },
   {
    "kind": "sec",
    "title": "Colors",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Colors",
    "rid": "sec-colors",
    "note": "8910 CTGTB4 sec «special:Colors» · 블럭 35 · js/props/prop-step.js"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-description-size",
    "val": {
     "0-0": "0"
    },
    "rid": "stb-desc-size-number",
    "note": "#stb-desc-size-number · js/props/prop-step.js:268 · 8910 35#7 slotNumber · A · 그 판 앱 자리 content(끝) · 라벨 앱 화면 글 «Description size»(지디 261225 ①)"
   }
  ],
  "ids": "Component 절 · 블럭 35 · card · js/props/prop-step.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · stb-style · sec-step · stb-orient · stb-align-group · stb-start-number · stb-badge-fmt-select · sec-content · stb-step-chips · stb-add-step · stb-title-input · sec-colors · stb-desc-size-number\n뺀 줄 = stb-num-color-color(앱 prop-step.js:181-184 — 번호·제목·설명 색 = Selection Colors 한 집(card.js 35 selection 다리) · Component 줄이면 두 집(U403 블럭 파 card · 지디 261227)) · stb-title-color-color(앱 prop-step.js:181-184 — 번호·제목·설명 색 = Selection Colors 한 집(card.js 35 selection 다리) · Component 줄이면 두 집(U403 블럭 파 card · 지디 261227)) · stb-desc-color-color(앱 prop-step.js:181-184 — 번호·제목·설명 색 = Selection Colors 한 집(card.js 35 selection 다리) · Component 줄이면 두 집(U403 블럭 파 card · 지디 261227))",
  "dropped": [
   {
    "rid": "stb-num-color-color",
    "id": "stb-num-color-{color",
    "st": "A",
    "why": "앱 prop-step.js:181-184 — 번호·제목·설명 색 = Selection Colors 한 집(card.js 35 selection 다리) · Component 줄이면 두 집(U403 블럭 파 card · 지디 261227)"
   },
   {
    "rid": "stb-title-color-color",
    "id": "stb-title-color-{color",
    "st": "A",
    "why": "앱 prop-step.js:181-184 — 번호·제목·설명 색 = Selection Colors 한 집(card.js 35 selection 다리) · Component 줄이면 두 집(U403 블럭 파 card · 지디 261227)"
   },
   {
    "rid": "stb-desc-color-color",
    "id": "stb-desc-color-{color",
    "st": "A",
    "why": "앱 prop-step.js:181-184 — 번호·제목·설명 색 = Selection Colors 한 집(card.js 35 selection 다리) · Component 줄이면 두 집(U403 블럭 파 card · 지디 261227)"
   }
  ]
 },
 "section-component-36@main": {
  "id": "section-component-36@main",
  "saved": "2026-12-29T13:22:53.589Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 36 · js/props/prop-chat.js"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "@lbl-profile-image"
    },
    "rid": "chb-show-profile",
    "note": "#chb-show-profile · js/props/prop-chat.js:169 · 8910 36#0 checkRow · A · catfix: 글 = 앱 «Profile image»(prop-chat.js:169 · 지디 261229 챗 판 (바))"
   },
   {
    "mod": "mod-item-group",
    "label": "none",
    "state": 3,
    "rid": "chb-prop-item",
    "note": "#chb-prop-item · js/props/prop-chat.js:128 · 8910 36#1 itemGroup · N · catfix: 항목 덩이 + 안 칸 함께(.chb-prop-item(#chb-msg-list) · 지디 261227)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "+ Add message"
    },
    "end": "end-slot-fill-head",
    "rid": "chb-add-msg",
    "note": "#chb-add-msg · js/props/prop-chat.js:173 · 8910 36#5 secAdd · R · catfix: 글 = 앱 «+ Add message»(prop-chat.js:173 · 지디 261229)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "@lbl-show-name"
    },
    "rid": "chb-show-name",
    "note": "#chb-show-name · js/props/prop-chat.js:170 · 8910 36#21 checkRow · A"
   }
  ],
  "ids": "Component 절 · 블럭 36 · card · js/props/prop-chat.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-content · chb-show-profile · chb-prop-item · chb-add-msg · chb-show-name\n뺀 줄 = chb-align-btn(항목 덩이 안 · 덩이째 옮김) · chb-stars-toggle(항목 덩이 안 · 덩이째 옮김) · chb-text-input(항목 덩이 안 · 덩이째 옮김) · chb-profile-thumb(항목 덩이 안 · 덩이째 옮김) · chb-profile-name-input(항목 덩이 안 · 덩이째 옮김) · chb-hide-profile(항목 덩이 안 · 덩이째 옮김) · chb-stars-num(항목 덩이 안 · 덩이째 옮김) · chb-lines-hint(항목 덩이 안 · 덩이째 옮김) · chb-color-left-color(Design selection 절로 옮김(지디 261229 ⑨⑩⑪)) · chb-color-right-color(Design selection 절로 옮김(지디 261229 ⑨⑩⑪))",
  "dropped": [
   {
    "rid": "chb-align-btn",
    "id": "chb-align-btn",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "chb-stars-toggle",
    "id": "chb-stars-toggle",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "chb-text-input",
    "id": "chb-text-input",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "chb-profile-thumb",
    "id": "chb-profile-thumb",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "chb-profile-name-input",
    "id": "chb-profile-name-input",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "chb-hide-profile",
    "id": "chb-hide-profile",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "chb-stars-num",
    "id": "chb-stars-num",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "chb-lines-hint",
    "id": "chb-lines-hint",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "chb-color-left-color",
    "id": "chb-color-left-{color",
    "st": "A",
    "why": "Design selection 절로 옮김(지디 261229 ⑨⑩⑪)"
   },
   {
    "rid": "chb-color-right-color",
    "id": "chb-color-right-{color",
    "st": "A",
    "why": "Design selection 절로 옮김(지디 261229 ⑨⑩⑪)"
   }
  ]
 },
 "section-component-37@main": {
  "id": "section-component-37@main",
  "saved": "2026-12-29T15:55:12.241Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «Type» · 블럭 37 · js/props/prop-grid.js"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "@lbl-preset",
    "rid": "grd-ifg-preset",
    "note": "#grd-ifg-preset · js/props/prop-grid.js:3600 · 8910 37#1 segRow · A · 그 판 앱 자리 kind · 라벨 앱 화면 글 «Preset»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-icon-size",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-ifg-icon-scale",
    "note": "#grd-ifg-icon-scale · js/props/prop-grid.js:3604 · 8910 37#2 slotNumber · A · 그 판 앱 자리 kind · 라벨 앱 화면 글 «Icon size»(지디 261225 ①)"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content-nested-lines",
    "note": "8910 CTGTB4 sec «Content › Nested Lines» · 블럭 37 · js/props/prop-grid.js"
   },
   {
    "sub": true,
    "lab": "@lbl-nested-lines",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-nested-lines",
    "note": "8910 CTGTB4 sec «Content › Nested Lines» · 블럭 37 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Nest hint"
    },
    "rid": "grd-nest-hint",
    "note": "#grd-nest-hint · js/props/prop-grid.js:1664 · 8910 37#3 readout · A · 그 판 앱 자리 content"
   },
   {
    "sub": true,
    "lab": "@lbl-columns",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-columns",
    "note": "8910 CTGTB4 sec «Content › Columns» · 블럭 37 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-column-vertical-align",
    "rid": "grd-nest-valign-group",
    "note": "#grd-nest-valign-group · js/props/prop-grid.js:1646 · 8910 37#4 alignBtn · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Column vertical align»(지디 261225 ①)"
   },
   {
    "sub": true,
    "lab": "@lbl-lines",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-lines",
    "note": "8910 CTGTB4 sec «Content › Lines» · 블럭 37 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-select",
    "label": "none",
    "val": {
     "0-0": "Line add"
    },
    "rid": "grd-line-add-kind",
    "note": "#grd-line-add-kind · js/props/prop-grid.js:1490 · 8910 37#5 secAdd · R · 그 판 앱 자리 content · catfix: 앱 select · 머리 ＋ 아님(chart-grid-catfix ②)"
   },
   {
    "mod": "mod-item-group",
    "label": "none",
    "state": 1,
    "rid": "grd-line-dup-btn",
    "note": "#grd-line-dup-btn · js/props/prop-grid.js:1676 · 8910 37#7 itemRow · N · 그 판 앱 자리 content"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Cell add icon"
    },
    "end": "end-slot-fill-head",
    "rid": "grd-cell-add-icon-btn",
    "note": "#grd-cell-add-icon-btn · js/props/prop-grid.js:1700 · 8910 37#8 secAdd · R · 그 판 앱 자리 content"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Line summary"
    },
    "rid": "grd-line-summary",
    "note": "#grd-line-summary · js/props/prop-grid.js:1738 · 8910 37#9 readout · A · 그 판 앱 자리 content"
   },
   {
    "sub": true,
    "lab": "@lbl-selected-line",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-selected-line",
    "note": "8910 CTGTB4 sec «Content › Selected Line» · 블럭 37 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-line",
    "rid": "grd-line-kind",
    "note": "#grd-line-kind · js/props/prop-grid.js:1531 · 8910 37#6 dropdown · A · 그 판 앱 자리 content"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-spacer",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-line-gap-h",
    "note": "#grd-line-gap-h · js/props/prop-grid.js:3923 · 8910 37#10 slotNumber · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Spacer»(지디 261225 ①)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-alignment",
    "rid": "grd-line-align",
    "note": "#grd-line-align · js/props/prop-grid.js:3940 · 8910 37#14 dropdown · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Alignment»(지디 261225 ①)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Line reset"
    },
    "rid": "grd-line-reset",
    "note": "#grd-line-reset · js/props/prop-grid.js:3957 · 8910 37#17 action · A · 그 판 앱 자리 content"
   },
   {
    "sub": true,
    "lab": "@lbl-divider",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-divider",
    "note": "8910 CTGTB4 sec «Content › Divider» · 블럭 37 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-weight",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-divider-h",
    "note": "#grd-divider-h · js/props/prop-grid.js:3927 · 8910 37#11 slotNumber · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Weight»(지디 261225 ①)"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-length",
    "rid": "grd-divider-w-slider",
    "note": "#grd-divider-w-slider · js/props/prop-grid.js:3931 · 8910 37#12 slotNumber · A · 그 판 앱 자리 content · catfix: 앱 range + number(chart-grid-catfix ②) · 라벨 앱 화면 글 «Length»(지디 261225 ①)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-divider",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "grd-divider-color",
    "note": "#grd-divider-{color · js/props/prop-grid.js:3927 · 8910 37#13 colorRow · A · 그 판 앱 자리 content"
   },
   {
    "sub": true,
    "lab": "@lbl-pill",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-pill",
    "note": "8910 CTGTB4 sec «Content › Pill» · 블럭 37 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-badge",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "grd-badge-color",
    "note": "#grd-badge-{color · js/props/prop-grid.js:3947 · 8910 37#15 colorRow · A · 그 판 앱 자리 content"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-radius",
    "rid": "grd-badge-radius-slider",
    "note": "#grd-badge-radius-slider · js/props/prop-grid.js:3947 · 8910 37#16 slotNumber · A · 그 판 앱 자리 content · catfix: 앱 range + number · 라벨 앱 화면 글 «Radius»(지디 261225 ①)"
   },
   {
    "sub": true,
    "lab": "@lbl-image",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-image",
    "note": "8910 CTGTB4 sec «Content › Image» · 블럭 37 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-fill",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "grd-img-cbg-color",
    "note": "#grd-img-cbg-{color · js/props/prop-grid.js:? · 8910 37#18 colorRow · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Fill»(지디 261225 ①)"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-text",
    "rid": "grd-img-ctext",
    "note": "#grd-img-ctext · js/props/prop-grid.js:1931 · 8910 37#19 textField · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Text»(지디 261225 ①)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Circle kid add"
    },
    "end": "end-slot-fill-head",
    "rid": "grd-circle-kid-add",
    "note": "#grd-circle-kid-add · js/props/prop-grid.js:1934 · 8910 37#20 secAdd · R · 그 판 앱 자리 content"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-text",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "grd-img-ctcol-color",
    "note": "#grd-img-ctcol-{color · js/props/prop-grid.js:? · 8910 37#21 colorRow · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Text»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-size",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-img-ctsize",
    "note": "#grd-img-ctsize · js/props/prop-grid.js:1946 · 8910 37#22 slotNumber · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Size»(지디 261225 ①)"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "Img",
    "rid": "grd-img-pick-btn",
    "note": "#grd-img-pick-btn · js/props/prop-grid.js:1969 · 8910 37#23 imgPickRow · A · 그 판 앱 자리 content"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-width",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-img-width-pct",
    "note": "#grd-img-width-pct · js/props/prop-grid.js:1973 · 8910 37#24 slotNumber · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Width»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-height",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-img-height",
    "note": "#grd-img-height · js/props/prop-grid.js:1977 · 8910 37#25 slotNumber · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Height»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-radius",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-img-radius",
    "note": "#grd-img-radius · js/props/prop-grid.js:1988 · 8910 37#26 slotNumber · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Radius»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-alignment",
    "rid": "grd-halign-group",
    "note": "#grd-halign-group · js/props/prop-grid.js:4318~4325 · 판 가로 정렬 = Component Content(29 D 줄 그대로 · fixB 37 catfix ②) · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "kind": "sec",
    "title": "@lbl-grid",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Grid",
    "rid": "sec-grid",
    "note": "8910 CTGTB4 sec «Grid» · 블럭 37 · js/props/prop-grid.js"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-ratio",
    "rid": "grd-col-ratio",
    "note": "#grd-col-ratio · js/props/prop-grid.js:2807 · 8910 37#27 textField · A · 그 판 앱 자리 special:Grid · 끝 칸 end-slot-reset(CTGTB4 끝 슬롯 ↺) · 라벨 앱 화면 글 «Ratio»(지디 261225 ①)",
    "end": "end-slot-reset"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Flatten cols"
    },
    "end": "end-slot-fill-head",
    "rid": "grd-flatten-cols",
    "note": "#grd-flatten-cols · js/props/prop-grid.js:2825 · 8910 37#28 secAdd · R · 그 판 앱 자리 special:Grid"
   },
   {
    "mol": "mol-btn",
    "label": "short",
    "lab": "@lbl-row-height",
    "rid": "grd-rowh-toggle",
    "note": "#grd-row-h-item · js/props/prop-grid.js:2871 · 8910 37#29 slotNumber · A · 그 판 앱 자리 special:Grid · catfix: 앱 id 없음 → 29 grd-rowh-toggle 줄(#grd-rowh-toggle + #grd-rowh-body · prop-grid.js:2873~2876 · fixB 37 catfix ④)",
    "end": "end-slot-fold"
   },
   {
    "mol": "mol-select",
    "label": "none",
    "val": {
     "0-0": "Kid add"
    },
    "rid": "grd-kid-add-kind",
    "note": "#grd-kid-add-kind · js/props/prop-grid.js:2928 · 8910 37#43 secAdd · R · 그 판 앱 자리 special:Grid · catfix: 앱 select(chart-grid-catfix ②)"
   },
   {
    "sub": true,
    "lab": "@lbl-outer-stroke",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-outer-stroke",
    "note": "8910 CTGTB4 sec «Outer stroke» · 블럭 37 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Outline"
    },
    "end": "end-slot-fill-head",
    "rid": "grd-outline-on",
    "note": "#grd-outline-on · js/props/prop-grid.js:3024 · 8910 37#30 secAdd · R · 그 판 앱 자리 special:Grid"
   },
   {
    "mol": "mol-edge",
    "label": "short",
    "lab": "@lbl-sides",
    "rid": "grd-outline-group",
    "note": "#grd-outline-group · js/props/prop-grid.js:3026 · 8910 37#31 edgeSelect · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Sides»(지디 261225 ①)"
   },
   {
    "mod": "mod-stroke-sides",
    "label": "none",
    "rid": "grd-outline-stroke",
    "note": "#grd-outline-stroke · js/props/prop-grid.js:3028 · 8910 37#32 stdStroke · A · 그 판 앱 자리 special:Grid"
   },
   {
    "sub": true,
    "lab": "@lbl-cell-lines",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-cell-lines",
    "note": "8910 CTGTB4 sec «Cell lines» · 블럭 37 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Rule"
    },
    "end": "end-slot-fill-head",
    "rid": "grd-rule-on",
    "note": "#grd-rule-on · js/props/prop-grid.js:3245 · 8910 37#33 secAdd · R · 그 판 앱 자리 special:Grid"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Colrule all"
    },
    "rid": "grd-colrule-all",
    "note": "#grd-colrule-all · js/props/prop-grid.js:? · 8910 37#34 checkRow · A · 그 판 앱 자리 special:Grid · catfix: 앱 Show all/Hide all 단추(chart-grid-catfix ②)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Rowrule all"
    },
    "rid": "grd-rowrule-all",
    "note": "#grd-rowrule-all · js/props/prop-grid.js:? · 8910 37#35 checkRow · A · 그 판 앱 자리 special:Grid · catfix: 앱 Show all/Hide all 단추"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-line-weight",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-colrule-w",
    "note": "#grd-colrule-w · js/props/prop-grid.js:? · 8910 37#36 slotNumber · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Line weight»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-line-weight",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-rowrule-w",
    "note": "#grd-rowrule-w · js/props/prop-grid.js:? · 8910 37#37 slotNumber · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Line weight»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-inset",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-colrule-inset",
    "note": "#grd-colrule-inset · js/props/prop-grid.js:? · 8910 37#38 slotNumber · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Inset»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-inset",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-rowrule-inset",
    "note": "#grd-rowrule-inset · js/props/prop-grid.js:? · 8910 37#39 slotNumber · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Inset»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "@lbl-span",
    "rid": "grd-col",
    "note": "#grd-{col · js/props/prop-grid.js:1490 · 8910 37#40 segRow · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Span»(지디 261225 ①)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-columns",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "grd-colrule-color",
    "note": "#grd-colrule-{color · js/props/prop-grid.js:? · 8910 37#41 colorRow · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Columns»(지디 261225 ①)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-rows",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "grd-rowrule-color",
    "note": "#grd-rowrule-{color · js/props/prop-grid.js:? · 8910 37#42 colorRow · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Rows»(지디 261225 ①)"
   }
  ],
  "ids": "Component 절 · 블럭 37 · chart · js/props/prop-grid.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · grd-ifg-preset · grd-ifg-icon-scale · sec-content-nested-lines · sub-content-nested-lines · grd-nest-hint · sub-content-columns · grd-nest-valign-group · sub-content-lines · grd-line-add-kind · grd-line-dup-btn · grd-cell-add-icon-btn · grd-line-summary · sub-content-selected-line · grd-line-kind · grd-line-gap-h · grd-line-align · grd-line-reset · sub-content-divider · grd-divider-h · grd-divider-w-slider · grd-divider-color · sub-content-pill · grd-badge-color · grd-badge-radius-slider · sub-content-image · grd-img-cbg-color · grd-img-ctext · grd-circle-kid-add · grd-img-ctcol-color · grd-img-ctsize · grd-img-pick-btn · grd-img-width-pct · grd-img-height · grd-img-radius · sec-grid · grd-col-ratio · grd-flatten-cols · grd-row-h-item · grd-kid-add-kind · sub-outer-stroke · grd-outline-on · grd-outline-group · grd-outline-stroke · sub-cell-lines · grd-rule-on · grd-colrule-all · grd-rowrule-all · grd-colrule-w · grd-rowrule-w · grd-colrule-inset · grd-rowrule-inset · grd-col · grd-colrule-color · grd-rowrule-color · grd-halign-group"
 },
 "section-component-38@main": {
  "id": "section-component-38@main",
  "saved": "2026-12-28T08:38:13.667Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 38 · js/props/prop-modal.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-variant",
    "rid": "mdl-variant",
    "note": "#mdl-variant · js/props/prop-modal.js:184 · 8910 38#0 kindRow · A"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "@lbl-ratio"
    },
    "end": "end-slot-chain",
    "rid": "mdl-ratio",
    "note": "#mdl-ratio · js/props/prop-modal.js:625 · 비율 사슬 덩이째(노드째 · 배선 그대로) · D · 8910 표에 없음 · 잃음 0(비율 사슬 Design Dimensions 끝 → Component kind · 지디 261227 · U403 D4)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-width-sizing",
    "rid": "mdl-wm",
    "note": "#mdl-wm · js/props/prop-modal.js:233 · Fill·Fixed · 값 칸 mdl-w-number = Design Dimensions · D · 8910 표에 없음 · 잃음 0(U403 D4g 지디 261227 · props int 558fcca05)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-height-sizing",
    "rid": "mdl-hm",
    "note": "#mdl-hm · js/props/prop-modal.js:233 · Hug·Min H · 값 칸 mdl-h-number = Design Dimensions · D · 8910 표에 없음 · 잃음 0(U403 D4g 지디 261227 · props int 558fcca05)"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 38 · js/props/prop-modal.js"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "@lbl-icon",
    "rid": "mdl-icon-pick",
    "note": "#mdl-icon-pick · js/props/prop-modal.js:189 · 8910 38#1 imgPickRow · A"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-size",
    "val": {
     "0-0": "0"
    },
    "rid": "mdl-isize-number",
    "note": "#mdl-isize-number · js/props/prop-modal.js:196 · 8910 38#2 slotNumber · A · 라벨 앱 화면 글 «Size»(지디 261225 ①)"
   },
   {
    "kind": "sec",
    "title": "@lbl-profile",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Profile",
    "rid": "sec-profile",
    "note": "8910 CTGTB4 sec «special:Profile» · 블럭 38 · js/props/prop-modal.js"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "@lbl-image",
    "rid": "mdl-pf-img-btn",
    "note": "#mdl-pf-img-btn · js/props/prop-modal.js:204 · 8910 38#3 imgPickRow · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Image»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "@lbl-side",
    "rid": "mdl-pf-side-group",
    "note": "#mdl-pf-side-group · js/props/prop-modal.js:214 · 8910 38#4 segRow · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Side»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-size",
    "val": {
     "0-0": "0"
    },
    "rid": "mdl-pf-size-number",
    "note": "#mdl-pf-size-number · js/props/prop-modal.js:219 · 8910 38#5 slotNumber · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Size»(지디 261225 ①)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Pf overlay"
    },
    "rid": "mdl-pf-overlay",
    "note": "#mdl-pf-overlay · js/props/prop-modal.js:221 · 8910 38#6 checkRow · A · 그 판 앱 자리 content"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-emoji",
    "rid": "mdl-pf-emoji",
    "note": "#mdl-pf-emoji · js/props/prop-modal.js:208 · Profile 절 끝(지디 261226 ⓑ · place 임시 코드 대신 문서 줄) · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   }
  ],
  "ids": "Component 절 · 블럭 38 · frame · js/props/prop-modal.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · mdl-variant · sec-content · mdl-icon-pick · mdl-isize-number · sec-profile · mdl-pf-img-btn · mdl-pf-side-group · mdl-pf-size-number · mdl-pf-overlay · mdl-ratio · mdl-wm · mdl-hm · mdl-pf-emoji"
 },
 "section-component-39@main": {
  "id": "section-component-39@main",
  "saved": "2026-12-28T08:38:13.667Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 39 · js/props/prop-frame-buzz.js · 지디 261227 · Kind 먼저 · ss-layout-mode = CTGTB4 special:Buzz"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-style",
    "rid": "bzf-style",
    "note": "#bzf-style · js/props/prop-frame-buzz.js:115 · 8910 39#1 kindRow · A · 그 판 앱 자리 special:Buzz"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "@lbl-ratio"
    },
    "end": "end-slot-chain",
    "rid": "ss-ratio",
    "note": "#ss-ratio · js/props/prop-frame.js:1305 · 비율 사슬 덩이째(노드째 · 배선 그대로) · D · 8910 표에 없음 · 잃음 0(비율 사슬 Design Dimensions 끝 → Component kind · 지디 261227 · U403 D4)"
   },
   {
    "kind": "sec",
    "title": "@lbl-buzz",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Buzz",
    "rid": "sec-buzz",
    "note": "8910 CTGTB4 sec «special:Buzz» · 블럭 39 · js/props/prop-frame-buzz.js"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "@lbl-mode",
    "rid": "ss-layout-mode",
    "note": "#ss-layout-mode · js/props/prop-frame.js:661 · 8910 39#0 segRow · A · 그 판 앱 자리 kind · 라벨 앱 화면 글 «Mode»(지디 261225 ①) · 앱 자리 special:Buzz 첫 줄(CTGTB4 39#0 · 지디 261227 · Kind 먼저 · ss-layout-mode = CTGTB4 special:Buzz)"
   },
   {
    "mol": "mol-count",
    "label": "short",
    "lab": "@lbl-count",
    "rid": "bzf-n-minus",
    "note": "#bzf-n-minus · js/props/prop-frame-buzz.js:138 · 8910 39#3 stepper · A · 라벨 앱 화면 글 «Count»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "@lbl-layout",
    "rid": "bzf-layout",
    "note": "#bzf-layout · js/props/prop-frame-buzz.js:143 · 8910 39#5 segRow · A"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-spread",
    "val": {
     "0-0": "0"
    },
    "rid": "bzf-spread-number",
    "note": "#bzf-spread-number · js/props/prop-frame-buzz.js:156 · 8910 39#8 slotNumber · A"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "@lbl-overlap"
    },
    "rid": "bzf-overlap",
    "note": "#bzf-overlap · js/props/prop-frame-buzz.js:156 · 8910 39#9 checkRow · A"
   },
   {
    "kind": "sec",
    "title": "@lbl-card",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Card",
    "rid": "sec-card",
    "note": "8910 CTGTB4 sec «special:Card» · 블럭 39 · js/props/prop-frame-buzz.js"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "@lbl-background",
    "rid": "bzf-bg",
    "note": "#bzf-bg · js/props/prop-frame-buzz.js:50 · 8910 39#2 segRow · A · 그 판 앱 자리 special:Buzz · 라벨 앱 화면 글 «Background»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "Scale",
    "val": {
     "0-0": "0"
    },
    "rid": "bzf-scale-number",
    "note": "#bzf-scale-number · js/props/prop-frame-buzz.js:142 · 8910 39#4 slotNumber · A · 그 판 앱 자리 special:Buzz"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-width",
    "val": {
     "0-0": "0"
    },
    "rid": "bzf-width-number",
    "note": "#bzf-width-number · js/props/prop-frame-buzz.js:159 · 8910 39#12 slotNumber · A · 그 판 앱 자리 special:Buzz"
   },
   {
    "kind": "sec",
    "title": "Motion",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Motion",
    "rid": "sec-motion",
    "note": "8910 CTGTB4 sec «special:Motion» · 블럭 39 · js/props/prop-frame-buzz.js"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "@lbl-reroll"
    },
    "rid": "bzf-reroll",
    "note": "#bzf-reroll · js/props/prop-frame-buzz.js:145 · 8910 39#6 action · A · 그 판 앱 자리 special:Buzz"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-pattern",
    "val": {
     "0-0": "0"
    },
    "rid": "bzf-seed",
    "note": "#bzf-seed · js/props/prop-frame-buzz.js:149 · 8910 39#7 slotNumber · A · 그 판 앱 자리 special:Buzz · 라벨 앱 화면 글 «Pattern»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-offset",
    "val": {
     "0-0": "0"
    },
    "rid": "bzf-offset-number",
    "note": "#bzf-offset-number · js/props/prop-frame-buzz.js:155 · 8910 39#10 slotNumber · A · 그 판 앱 자리 special:Buzz"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "bzf-gap-number",
    "note": "#bzf-gap-number · js/props/prop-frame-buzz.js:155 · 8910 39#11 slotNumber · A · 그 판 앱 자리 special:Buzz"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-angle",
    "val": {
     "0-0": "0"
    },
    "rid": "bzf-angle-number",
    "note": "#bzf-angle-number · js/props/prop-frame-buzz.js:160 · 8910 39#13 slotNumber · A · 그 판 앱 자리 special:Buzz"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-range",
    "val": {
     "0-0": "0"
    },
    "rid": "bzf-range-number",
    "note": "#bzf-range-number · js/props/prop-frame-buzz.js:161 · 8910 39#14 slotNumber · A · 그 판 앱 자리 special:Buzz"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-direction",
    "rid": "bzf-dir",
    "note": "#bzf-dir · js/props/prop-frame-buzz.js:162 · 8910 39#15 segRow · A · 그 판 앱 자리 special:Buzz · catfix: 앱 단추 3(frame-catfix ②) · 라벨 앱 화면 글 «Direction»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-depth",
    "rid": "bzf-depth",
    "note": "#bzf-depth · js/props/prop-frame-buzz.js:163 · 8910 39#16 segRow · A · 그 판 앱 자리 special:Buzz · catfix: 앱 단추 3(frame-catfix ②)"
   },
   {
    "kind": "sec",
    "title": "@lbl-profile",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Profile",
    "rid": "sec-profile",
    "note": "8910 CTGTB4 sec «special:Profile» · 블럭 39 · js/props/prop-frame-buzz.js"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Pf"
    },
    "rid": "bzf-pf-on",
    "note": "#bzf-pf-on · js/props/prop-frame-buzz.js:83 · 8910 39#17 checkRow · A · 그 판 앱 자리 special:Buzz"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "@lbl-image",
    "rid": "bzf-pf-img",
    "note": "#bzf-pf-img · js/props/prop-frame-buzz.js:88 · 8910 39#18 imgPickRow · A · 그 판 앱 자리 special:Buzz · 라벨 앱 화면 글 «Image»(지디 261225 ①)"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-emoji",
    "rid": "bzf-pf-emoji",
    "note": "#bzf-pf-emoji · js/props/prop-frame-buzz.js:93 · 8910 39#19 textField · A · 그 판 앱 자리 special:Buzz · 라벨 앱 화면 글 «Emoji»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "@lbl-side",
    "rid": "bzf-pf-side",
    "note": "#bzf-pf-side · js/props/prop-frame-buzz.js:96 · 8910 39#20 segRow · A · 그 판 앱 자리 special:Buzz · 라벨 앱 화면 글 «Side»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-size",
    "val": {
     "0-0": "0"
    },
    "rid": "bzf-pfsize-slider",
    "note": "#bzf-pfsize-slider · js/props/prop-frame-buzz.js:99 · 8910 39#21 slotNumber · A · 그 판 앱 자리 special:Buzz · 라벨 앱 화면 글 «Size»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "bzf-pfgap-slider",
    "note": "#bzf-pfgap-slider · js/props/prop-frame-buzz.js:104 · 8910 39#22 slotNumber · A · 그 판 앱 자리 special:Buzz · 라벨 앱 화면 글 «Gap»(지디 261225 ①)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Pf overlay"
    },
    "rid": "bzf-pf-overlay",
    "note": "#bzf-pf-overlay · js/props/prop-frame-buzz.js:107 · 8910 39#23 checkRow · A · 그 판 앱 자리 special:Buzz"
   }
  ],
  "ids": "Component 절 · 블럭 39 · frame · js/props/prop-frame-buzz.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-buzz · ss-layout-mode · bzf-n-minus · bzf-layout · bzf-spread-number · bzf-overlap · sec-type · bzf-style · sec-card · bzf-bg · bzf-scale-number · bzf-width-number · sec-motion · bzf-reroll · bzf-seed · bzf-offset-number · bzf-gap-number · bzf-angle-number · bzf-range-number · bzf-dir · bzf-depth · sec-profile · bzf-pf-on · bzf-pf-img · bzf-pf-emoji · bzf-pf-side · bzf-pfsize-slider · bzf-pfgap-slider · bzf-pf-overlay · ss-ratio"
 },
 "section-component-40@main": {
  "id": "section-component-40@main",
  "saved": "2026-12-29T15:59:54.628Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 40 · js/props/prop-coupon.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-preset",
    "rid": "cpn-preset",
    "note": "#prop-align-btn · js/props/_coin-look.js:56 · 8910 40#0 kindRow · A · catfix: 칩 다섯 → 고르개 + 끝 칸 ↺ 다시 입힘 #cpn-preset-reapply(CTGTB4 40#0 · 지디 261230 G1 판 ①) · 라벨 앱 화면 글 «Preset»(지디 261225 ①)",
    "end": "end-slot-reset"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 40 · js/props/prop-coupon.js"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Click text on the canvas to open its field."
    },
    "rid": "cpn-slot-hint",
    "note": "#prop-hint · js/props/prop-coupon.js:192 · 8910 40#11 readout · A · catfix: 안내 한 덩이(#cpn-slot-hint · 스텁 자리 없음 글도 이 안 · 40#11·#12)"
   },
   {
    "mod": "mod-item-group",
    "label": "none",
    "state": 3,
    "rid": "cpn-slot-list",
    "note": "#data-cpn-on · js/props/prop-coupon.js:273 · 8910 40#1 itemGroup · N · catfix: 칸 다섯 줄 + 열린 칸 몸 한 덩이(#cpn-slot-list) · 열린 칸 = 누른 줄 바로 아래(지디 261230 G1 판 ③)"
   },
   {
    "kind": "sec",
    "title": "@lbl-coupon",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Coupon",
    "rid": "sec-coupon",
    "note": "8910 CTGTB4 sec «special:Coupon» · 블럭 40 · js/props/prop-coupon.js"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-stub-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "cpn-stub-color",
    "note": "#cpn-stub-{color · js/props/_section-spec.js:139 · 8910 40#3 colorRow · A · 라벨 앱 화면 글 «Stub color»(지디 261225 ①)"
   }
  ],
  "ids": "Component 절 · 블럭 40 · card · js/props/prop-coupon.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · prop-align-btn · sec-content · prop-hint · data-cpn-on · sec-coupon · cpn-stub-color\n뺀 줄 = cpn-slot-text(항목 덩이 안 · 덩이째 옮김) · prop-value-text(항목 덩이 안 · 덩이째 옮김) · prop-hint-2(안내 한 덩이(#cpn-slot-hint) 안 · 자리 없을 때만 보이는 글) · cpn-slot-size-slider(항목 덩이 안 · 덩이째 옮김) · cpn-slot-weight(항목 덩이 안 · 덩이째 옮김) · cpn-slotcol-color(항목 덩이 안 · 덩이째 옮김)",
  "dropped": [
   {
    "rid": "cpn-slot-text",
    "id": "cpn-slot-text",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "prop-value-text",
    "id": "prop-value-text",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "prop-hint-2",
    "id": "prop-hint",
    "st": "A",
    "why": "안내 한 덩이(#cpn-slot-hint) 안 · 자리 없을 때만 보이는 글"
   },
   {
    "rid": "cpn-slot-size-slider",
    "id": "cpn-slot-size-slider",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "cpn-slot-weight",
    "id": "cpn-slot-weight",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "cpn-slotcol-color",
    "id": "cpn-slotcol-{color",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   }
  ]
 },
 "section-component-41@main": {
  "id": "section-component-41@main",
  "saved": "2026-12-28T08:38:13.667Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 41 · js/props/prop-cert.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-mode",
    "rid": "crt-mode",
    "note": "#crt-mode · js/props/prop-cert.js:60 · 8910 41#0 kindRow · A"
   },
   {
    "kind": "sec",
    "title": "Documents",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Documents",
    "rid": "sec-documents",
    "note": "8910 CTGTB4 sec «special:Documents» · 블럭 41 · js/props/prop-cert.js"
   },
   {
    "mol": "mol-gpick",
    "label": "none",
    "rid": "crt-grid-picker",
    "note": "#crt-grid-picker · js/props/prop-cert.js:62 · 8910 41#1 gridPicker · R · 그 판 앱 자리 kind"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-preset",
    "rid": "crt-preset",
    "note": "#crt-preset · js/props/prop-cert.js:64 · 8910 41#2 dropdown · A · 그 판 앱 자리 kind"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 41 · js/props/prop-cert.js"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Samples"
    },
    "rid": "crt-samples",
    "note": "#crt-samples · js/props/prop-cert.js:68 · 8910 41#3 checkRow · A"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-count",
    "val": {
     "0-0": "0"
    },
    "rid": "crt-count-number",
    "note": "#crt-count-number · js/props/prop-cert.js:67 · 8910 41#4 slotNumber · A"
   },
   {
    "kind": "sec",
    "title": "@lbl-callouts",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Callouts",
    "rid": "sec-callouts",
    "note": "8910 CTGTB4 sec «special:Callouts» · 블럭 41 · js/props/prop-cert.js"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "@lbl-callouts"
    },
    "end": "end-slot-fill-head",
    "rid": "crt-callouts",
    "note": "#crt-callouts · js/props/prop-cert.js:48 · 8910 41#5 secAdd · R"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-title-size",
    "val": {
     "0-0": "0"
    },
    "rid": "crt-titlesize-number",
    "note": "#crt-titlesize-number · js/props/prop-cert.js:96 · 8910 41#6 slotNumber · A · 라벨 앱 화면 글 «Title size»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-description-size",
    "val": {
     "0-0": "0"
    },
    "rid": "crt-descsize-number",
    "note": "#crt-descsize-number · js/props/prop-cert.js:97 · 8910 41#7 slotNumber · A · 라벨 앱 화면 글 «Description size»(지디 261225 ①)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-title",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "crt-title-color",
    "note": "#crt-title-color · js/props/_panel-frame.js:~73 · 8910 41#8 colorRow · A"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-body",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "crt-desc-color",
    "note": "#crt-desc-color · js/props/_section-spec.js:~134 · 8910 41#9 colorRow · A · 라벨 앱 화면 글 «Body»(지디 261225 ①)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-line",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "crt-line-color",
    "note": "#crt-line-color · js/props/_section-spec.js:~99 · 8910 41#10 colorRow · A"
   }
  ],
  "ids": "Component 절 · 블럭 41 · card · js/props/prop-cert.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · crt-mode · sec-documents · crt-grid-picker · crt-preset · sec-content · crt-samples · crt-count-number · sec-callouts · crt-callouts · crt-titlesize-number · crt-descsize-number · crt-title-color · crt-desc-color · crt-line-color"
 },
 "section-component-42@main": {
  "id": "section-component-42@main",
  "saved": "2026-12-28T08:38:13.667Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 42 · js/props/prop-slide.js"
   },
   {
    "mod": "mod-item-group",
    "label": "none",
    "state": 3,
    "rid": "sld-cw",
    "note": "#sld-cw · js/props/prop-slide.js:33 · 8910 42#0 itemGroup · N"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Add cell"
    },
    "end": "end-slot-fill-head",
    "rid": "sld-add-cell",
    "note": "#sld-add-cell · js/props/prop-slide.js:41 · 8910 42#2 secAdd · R"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-width-pct",
    "val": {
     "0-0": "0"
    },
    "rid": "sld-cell-w-number",
    "note": "#sld-cell-w-number · js/props/prop-slide.js:49 · 8910 42#3 slotNumber · A · 라벨 앱 화면 글 «@lbl-width-pct»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-height-pct",
    "val": {
     "0-0": "0"
    },
    "rid": "sld-cell-h-number",
    "note": "#sld-cell-h-number · js/props/prop-slide.js:50 · 8910 42#4 slotNumber · A · 라벨 앱 화면 글 «@lbl-height-pct»(지디 261225 ①)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Cell bg"
    },
    "rid": "sld-cell-bg-on",
    "note": "#sld-cell-bg-on · js/props/prop-slide.js:51 · 8910 42#5 checkRow · A"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Cell back"
    },
    "rid": "sld-cell-back",
    "note": "#sld-cell-back · js/props/prop-slide.js:52 · 8910 42#6 action · A"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Cell fx shadow"
    },
    "rid": "sld-cell-fx-shadow",
    "note": "#sld-cell-fx-shadow · js/props/prop-slide.js:56 · 8910 42#7 action · A · hold Design(8910 42 문서 섞임 · 판 보류(지디 261225))",
    "hold": "design"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "Cell shadow",
    "rid": "sld-cell-shadow",
    "note": "#sld-cell-shadow · js/props/prop-slide.js:56 · 8910 42#8 dropdown · A · hold Design(8910 42 문서 섞임 · 판 보류(지디 261225))",
    "hold": "design"
   },
   {
    "mod": "mod-item-group",
    "label": "none",
    "state": 3,
    "rid": "sld-thumb",
    "note": "#sld-thumb · js/props/prop-slide.js:118 · 8910 42#9 itemGroup · N"
   }
  ],
  "ids": "Component 절 · 블럭 42 · frame · js/props/prop-slide.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-content · sld-cw · sld-ch · sld-add-cell · sld-cell-w-number · sld-cell-h-number · sld-cell-bg-on · sld-cell-back · sld-cell-fx-shadow · sld-cell-shadow · sld-thumb\n뺀 줄 = sld-ch(덩이째(catfix 묶음 2 · 대성 261226): 칸 줄 sld-cell-row 안 칸 · 항목 덩이째 따라옴(prop-slide.js:33~34 · frame-catfix))",
  "dropped": [
   {
    "rid": "sld-ch",
    "id": "sld-ch",
    "st": "A",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): 칸 줄 sld-cell-row 안 칸 · 항목 덩이째 따라옴(prop-slide.js:33~34 · frame-catfix)"
   }
  ]
 },
 "section-component-43@main": {
  "id": "section-component-43@main",
  "saved": "2026-12-29T13:54:30.011Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 43 · js/props/prop-comparison.js"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Col add"
    },
    "end": "end-slot-fill-head",
    "rid": "cmp-col-add",
    "note": "#cmp-col-add · js/props/prop-comparison.js:209 · 8910 43#0 secAdd · R"
   },
   {
    "mod": "mod-item-group",
    "label": "none",
    "state": 3,
    "rid": "prop-cell-card",
    "note": "#prop-cell-card · js/props/_section-spec.js:94 · 8910 43#1 itemGroup · N · catfix: 항목 덩이 + 안 칸 함께(열 항목 [data-sec-item] · 지디 261227)"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "@lbl-image",
    "rid": "cmp-img-pick-btn",
    "note": "#cmp-img-pick-btn · js/props/prop-comparison.js:127 · 8910 43#7 imgPickRow · A · 라벨 앱 화면 글 «Image»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-content-text-size",
    "val": {
     "0-0": "0"
    },
    "rid": "cmp-rfont-size-number",
    "note": "#cmp-rfont-size-number · js/props/prop-comparison.js:301 · 8910 43#8 slotNumber · A · 그 판 앱 자리 content(끝) · 라벨 앱 화면 글 «Content text size»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-row-height",
    "val": {
     "0-0": "0"
    },
    "rid": "cmp-rowh-num",
    "note": "#cmp-rowh-num · js/props/prop-comparison.js:218 · 행 = 부품 → Design Layout 에서 옮김(지디 261229 ⑩ · 13590) · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "Img fit",
    "rid": "cmp-img-fit-group",
    "note": "#cmp-img-fit-group · js/props/prop-comparison.js:129 · 8910 43#26 dropdown · A"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-image-scale",
    "val": {
     "0-0": "0"
    },
    "rid": "cmp-img-scale-num",
    "note": "#cmp-img-scale-num · js/props/prop-comparison.js:133 · 8910 43#27 slotNumber · A · 끝 칸 end-slot-reset(CTGTB4 끝 슬롯 ↺) · 라벨 앱 화면 글 «Image scale»(지디 261225 ①)",
    "end": "end-slot-reset"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Host"
    },
    "rid": "line-host",
    "note": "#line-host · js/props/prop-comparison.js:55 · 8910 43#24 readout · A · 머리 «@lbl-line» 째 «@lbl-content» 끝으로(앱 자리 · HEAD_INTO)"
   },
   {
    "kind": "sec",
    "title": "@lbl-column-colors",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Column Colors",
    "rid": "sec-column-colors",
    "note": "8910 CTGTB4 sec «special:Column Colors» · 블럭 43 · js/props/prop-comparison.js"
   },
   {
    "mod": "mod-item-group",
    "label": "none",
    "state": 3,
    "rid": "cmp-c0",
    "note": "#cmp-c0 · js/props/prop-comparison.js:? · 8910 43#9 itemGroup · N · catfix: 항목 덩이 + 안 칸 함께(열 색 덩이(열마다 · CMP_COLORS) · 지디 261227)"
   },
   {
    "kind": "sec",
    "title": "@lbl-cell",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Cell",
    "rid": "sec-cell",
    "note": "8910 CTGTB4 sec «special:Cell» · 블럭 43 · js/props/prop-comparison.js"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "Cell section",
    "rid": "cmp-cell-section",
    "note": "#cmp-cell-section · js/props/prop-comparison.js:164 · 8910 43#12 imgPickRow · A · 그 판 앱 자리 special:Featured"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Cell cap"
    },
    "rid": "cmp-cell-cap",
    "note": "#cmp-cell-cap · js/props/prop-comparison.js:168 · 8910 43#28 action · A · 그 판 앱 자리 special:Featured"
   },
   {
    "kind": "sec",
    "title": "@lbl-featured",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Featured",
    "rid": "sec-featured",
    "note": "8910 CTGTB4 sec «special:Featured» · 블럭 43 · js/props/prop-comparison.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "Feat",
    "rid": "cmp-feat-group",
    "note": "#cmp-feat-group · js/props/prop-comparison.js:229 · 8910 43#13 dropdown · A"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-highlight-scale",
    "val": {
     "0-0": "0"
    },
    "rid": "cmp-scale-num",
    "note": "#cmp-scale-num · js/props/prop-comparison.js:230 · 8910 43#14 slotNumber · A · 라벨 앱 화면 글 «Highlight scale»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-overlap",
    "val": {
     "0-0": "0"
    },
    "rid": "cmp-ovl-num",
    "note": "#cmp-ovl-num · js/props/prop-comparison.js:218 · 칼럼 겹침 = 부품 → Design Layout 에서 옮김(지디 261229 ⑩ · 13590) · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "kind": "sec",
    "title": "@lbl-fill",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Fill",
    "rid": "sec-d-special-fill",
    "note": "덧 머리 · 앱 켬 Component 절 special:Fill(moveComp 자리 그대로) · 블럭 43 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-image-fill",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "cmp-imgbg-color",
    "note": "#cmp-imgbg-color · #cmp-imgbg-color-clear(형제 aux · prop-comparison.js:190) · js/props/prop-comparison.js:190 · 다리 card.js fill.comp(덩이 통째) · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   }
  ],
  "ids": "Component 절 · 블럭 43 · card · js/props/prop-comparison.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-content · cmp-col-add · prop-cell-card · cmp-img-pick-btn · cmp-rfont-size-number · cmp-img-fit-group · cmp-img-scale-num · sec-column-colors · cmp-c0 · sec-cell · cmp-cell-section · cmp-cell-cap · sec-featured · cmp-feat-group · cmp-scale-num · line-host · cmp-rowh-num · cmp-ovl-num · sec-d-special-fill · cmp-imgbg-color\n뺀 줄 = cmp-row-type(항목 덩이 안 · 덩이째 옮김) · cmp-row-h(항목 덩이 안 · 덩이째 옮김) · cmp-row-del(항목 덩이 안 · 덩이째 옮김) · cmp-row-img(항목 덩이 안 · 덩이째 옮김) · cmp-row-add(항목 덩이 안 · 덩이째 옮김) · cmp-row-fit(항목 덩이 안 · 덩이째 옮김) · cmp-c0-2(항목 덩이 안 · 덩이째 옮김) · cmp-hd-color-clear(항목 덩이 안 · 덩이째 옮김) · cmp-c0-3(항목 덩이 안 · 덩이째 옮김) · cmp-c0-4(항목 덩이 안 · 덩이째 옮김) · cmp-c0-5(항목 덩이 안 · 덩이째 옮김) · cmp-c1(항목 덩이 안 · 덩이째 옮김) · cmp-c1-2(항목 덩이 안 · 덩이째 옮김) · cmp-c1-3(항목 덩이 안 · 덩이째 옮김) · cmp-c1-4(항목 덩이 안 · 덩이째 옮김)",
  "dropped": [
   {
    "rid": "cmp-row-type",
    "id": "cmp-row-type",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "cmp-row-h",
    "id": "cmp-row-h",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "cmp-row-del",
    "id": "cmp-row-del",
    "st": "N",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "cmp-row-img",
    "id": "cmp-row-img",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "cmp-row-add",
    "id": "cmp-row-add",
    "st": "N",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "cmp-row-fit",
    "id": "cmp-row-fit",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "cmp-c0-2",
    "id": "cmp-c0",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "cmp-hd-color-clear",
    "id": "cmp-hd-color-clear",
    "st": "R",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "cmp-c0-3",
    "id": "cmp-c0",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "cmp-c0-4",
    "id": "cmp-c0",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "cmp-c0-5",
    "id": "cmp-c0",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "cmp-c1",
    "id": "cmp-c1",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "cmp-c1-2",
    "id": "cmp-c1",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "cmp-c1-3",
    "id": "cmp-c1",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   },
   {
    "rid": "cmp-c1-4",
    "id": "cmp-c1",
    "st": "A",
    "why": "항목 덩이 안 · 덩이째 옮김"
   }
  ]
 },
 "section-component-44@main": {
  "id": "section-component-44@main",
  "saved": "2026-12-26T05:29:14.250Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 44 · js/props/prop-laurel.js"
   },
   {
    "mod": "mod-item-group",
    "label": "none",
    "state": 3,
    "rid": "prop-cell-card",
    "note": "#prop-cell-card · js/props/prop-laurel.js:99 · 8910 44#1 itemGroup · N"
   }
  ],
  "ids": "Component 절 · 블럭 44 · shape · js/props/prop-laurel.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-content · prop-cell-card · lrl-cell-gap-num · lrl-cell-height-num · lrl-cell-fill · lrl-cell-leaf\n뺀 줄 = lrl-cell-gap-num(덩이째(catfix 묶음 2 · 대성 261226): 칸 카드 목록 #lrl-cells-container 안 칸(prop-laurel.js:99~108 · b2-asset-catfix ②)) · lrl-cell-height-num(덩이째(catfix 묶음 2 · 대성 261226): 칸 카드 목록 안 칸) · lrl-cell-fill(덩이째(catfix 묶음 2 · 대성 261226): 칸 카드 목록 안 칸) · lrl-cell-leaf(덩이째(catfix 묶음 2 · 대성 261226): 칸 카드 목록 안 칸)",
  "dropped": [
   {
    "rid": "lrl-cell-gap-num",
    "id": "lrl-cell-gap-num",
    "st": "A",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): 칸 카드 목록 #lrl-cells-container 안 칸(prop-laurel.js:99~108 · b2-asset-catfix ②)"
   },
   {
    "rid": "lrl-cell-height-num",
    "id": "lrl-cell-height-num",
    "st": "A",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): 칸 카드 목록 안 칸"
   },
   {
    "rid": "lrl-cell-fill",
    "id": "lrl-cell-fill",
    "st": "A",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): 칸 카드 목록 안 칸"
   },
   {
    "rid": "lrl-cell-leaf",
    "id": "lrl-cell-leaf",
    "st": "A",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): 칸 카드 목록 안 칸"
   }
  ]
 },
 "section-component-45@main": {
  "id": "section-component-45@main",
  "saved": "2026-12-28T08:38:13.667Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-tail",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Tail",
    "rid": "sec-tail",
    "note": "8910 CTGTB4 sec «special:Tail» · 블럭 45 · js/props/prop-bridge.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-shape",
    "rid": "brg-shape",
    "note": "#brg-shape · js/props/prop-bridge.js:50 · 8910 45#0 dropdown · A"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-width",
    "val": {
     "0-0": "0"
    },
    "rid": "brg-w-number",
    "note": "#brg-w-number · js/props/prop-bridge.js:65 · 8910 45#1 slotNumber · A · 라벨 앱 화면 글 «Width»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-depth",
    "val": {
     "0-0": "0"
    },
    "rid": "brg-d-number",
    "note": "#brg-d-number · js/props/prop-bridge.js:66 · 8910 45#2 slotNumber · A · 라벨 앱 화면 글 «Depth»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-curve",
    "val": {
     "0-0": "0"
    },
    "rid": "brg-a-number",
    "note": "#brg-a-number · js/props/prop-bridge.js:67 · 8910 45#3 slotNumber · A · 라벨 앱 화면 글 «Curve»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-height",
    "val": {
     "0-0": "0"
    },
    "rid": "brg-wa-number",
    "note": "#brg-wa-number · js/props/prop-bridge.js:56~61 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-repeat",
    "val": {
     "0-0": "0"
    },
    "rid": "brg-wn-number",
    "note": "#brg-wn-number · js/props/prop-bridge.js:56~61 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-direction",
    "rid": "brg-wp",
    "note": "#brg-wp · js/props/prop-bridge.js:56~61 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   }
  ],
  "ids": "Component 절 · 블럭 45 · shape · js/props/prop-bridge.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-tail · brg-shape · brg-w-number · brg-d-number · brg-a-number · brg-wa-number · brg-wn-number · brg-wp"
 },
 "section-component-46@main": {
  "id": "section-component-46@main",
  "saved": "2026-12-28T08:38:13.667Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 46 · js/props/prop-radial.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-shape",
    "rid": "rdl-shape",
    "note": "#rdl-shape · js/props/prop-radial.js:185 · 8910 46#1 kindRow · A"
   },
   {
    "kind": "sec",
    "title": "@lbl-radial",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Radial",
    "rid": "sec-radial",
    "note": "8910 CTGTB4 sec «special:Radial» · 블럭 46 · js/props/prop-radial.js · special:Radial 제 절(CTGTB4 46 Type·special:Radial 따로 · 지디 261227 · 다리 f6c7eff12 bridge/shape.js) · kind = rdl-shape 만"
   },
   {
    "mol": "mol-count",
    "label": "short",
    "lab": "@lbl-count",
    "rid": "rdl-count-minus",
    "note": "#rdl-count-minus · js/props/prop-radial.js:189 · 8910 46#2 stepper · A · 그 판 앱 자리 kind · 라벨 앱 화면 글 «Count»(지디 261225 ①) · 앱 자리 special:Radial 제 절(CTGTB4 46 Type·special:Radial 따로 · 지디 261227 · 다리 f6c7eff12 bridge/shape.js) · kind = rdl-shape 만"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-marker",
    "rid": "rdl-marker",
    "note": "#rdl-marker · js/props/prop-radial.js:194 · 8910 46#3 segRow · A · 그 판 앱 자리 kind · catfix: 앱 select(prop-radial.js:194) · 앱 자리 special:Radial 제 절(CTGTB4 46 Type·special:Radial 따로 · 지디 261227 · 다리 f6c7eff12 bridge/shape.js) · kind = rdl-shape 만"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-cell-shape",
    "rid": "rdl-cellshape",
    "note": "#rdl-cellshape · js/props/prop-radial.js:195 · 8910 46#4 segRow · A · 그 판 앱 자리 kind · catfix: 앱 select(prop-radial.js:195) · 라벨 앱 화면 글 «Cell shape»(지디 261225 ①) · 앱 자리 special:Radial 제 절(CTGTB4 46 Type·special:Radial 따로 · 지디 261227 · 다리 f6c7eff12 bridge/shape.js) · kind = rdl-shape 만"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Reset all"
    },
    "rid": "rdl-reset-all",
    "note": "#rdl-reset-all · js/props/prop-radial.js:193 · 8910 46#5 action · A · 그 판 앱 자리 kind · 앱 자리 special:Radial 제 절(CTGTB4 46 Type·special:Radial 따로 · 지디 261227 · 다리 f6c7eff12 bridge/shape.js) · kind = rdl-shape 만"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 46 · js/props/prop-radial.js · cond(지디 Q1): 항목 고를 때만(prop-radial.js:196 selItem)",
    "cond": "항목 고를 때만(prop-radial.js:196 selItem)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Item which"
    },
    "rid": "rdl-item-which",
    "note": "#rdl-item-which · js/props/prop-radial.js:198 · 8910 46#6 readout · A"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-item",
    "rid": "rdl-item-label",
    "note": "#rdl-item-label · js/props/prop-radial.js:203 · 8910 46#7 textField · A"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-angle",
    "rid": "rdl-item-deg",
    "note": "#rdl-item-deg · js/props/prop-radial.js:207 · 8910 46#8 textField · A · 라벨 앱 화면 글 «Angle»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-label-offset-x",
    "val": {
     "0-0": "0"
    },
    "rid": "rdl-item-dx",
    "note": "#rdl-item-dx · js/props/prop-radial.js:211 · 8910 46#9 slotNumber · A · 라벨 앱 화면 글 «Label offset X»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-label-offset-y",
    "val": {
     "0-0": "0"
    },
    "rid": "rdl-item-dy",
    "note": "#rdl-item-dy · js/props/prop-radial.js:212 · 8910 46#10 slotNumber · A · 라벨 앱 화면 글 «Label offset Y»(지디 261225 ①)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Item reset"
    },
    "rid": "rdl-item-reset",
    "note": "#rdl-item-reset · js/props/prop-radial.js:214 · 8910 46#11 action · A"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Item samples"
    },
    "rid": "rdl-item-samples",
    "note": "#rdl-item-samples · js/props/prop-radial.js:216 · 8910 46#12 exception · K · keepOld(옛 몸 그대로)"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-svg",
    "rid": "rdl-item-svg",
    "note": "#rdl-item-svg · js/props/prop-radial.js:218 · 8910 46#13 textField · A · 라벨 앱 화면 글 «SVG»(지디 261225 ①)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Item svg apply"
    },
    "rid": "rdl-item-svg-apply",
    "note": "#rdl-item-svg-apply · js/props/prop-radial.js:220 · 8910 46#14 secAdd · R · catfix: 앱 꽉 찬 단추(prop-radial.js:220) · 끝 칸 0"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Item svg msg"
    },
    "rid": "rdl-item-svg-msg",
    "note": "#rdl-item-svg-msg · js/props/prop-radial.js:221 · 8910 46#15 readout · A"
   },
   {
    "kind": "sec",
    "title": "@lbl-center",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Center",
    "rid": "sec-center",
    "note": "8910 CTGTB4 sec «special:Center» · 블럭 46 · js/props/prop-radial.js"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-center",
    "rid": "rdl-center-none",
    "note": "#rdl-center-{none · js/props/prop-radial.js:281 · 8910 46#25 segRow · A · catfix: 앱 단추 3(prop-radial.js:40) · 라벨 앱 화면 글 «Center»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-center",
    "val": {
     "0-0": "0"
    },
    "rid": "rdl-center-number",
    "note": "#rdl-center-number · js/props/prop-radial.js:456 · 8910 46#26 slotNumber · A"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-center-x",
    "val": {
     "0-0": "0"
    },
    "rid": "rdl-centerdx-number",
    "note": "#rdl-centerdx-number · js/props/prop-radial.js:457 · 8910 46#27 slotNumber · A · 라벨 앱 화면 글 «Center X»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "@lbl-clip",
    "rid": "rdl-centerclip-circle",
    "note": "#rdl-centerclip-{circle · js/props/prop-radial.js:? · 8910 46#28 segRow · A · 라벨 앱 화면 글 «Clip»(지디 261225 ①)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Center samples"
    },
    "rid": "rdl-center-samples",
    "note": "#rdl-center-samples · js/props/prop-radial.js:281 · 8910 46#29 exception · K · keepOld(옛 몸 그대로)"
   },
   {
    "kind": "sec",
    "title": "@lbl-label",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Label",
    "rid": "sec-label",
    "note": "8910 CTGTB4 sec «special:Label» · 블럭 46 · js/props/prop-radial.js"
   },
   {
    "mol": "mol-seg4",
    "label": "short",
    "lab": "@lbl-position",
    "rid": "rdl-label-outside",
    "note": "#rdl-label-{outside · js/props/_section-spec.js:~156 · 8910 46#30 segRow · A · catfix: 앱 단추 4(prop-radial.js:39) · 라벨 앱 화면 글 «Position»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "rdl-labelgap-number",
    "note": "#rdl-labelgap-number · js/props/prop-radial.js:287 · 8910 46#31 slotNumber · A · 라벨 앱 화면 글 «Gap»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-max-width",
    "val": {
     "0-0": "0"
    },
    "rid": "rdl-labelwidth-number",
    "note": "#rdl-labelwidth-number · js/props/prop-radial.js:288 · 8910 46#32 slotNumber · A · 라벨 앱 화면 글 «Max width»(지디 261225 ①)"
   }
  ],
  "ids": "Component 절 · 블럭 46 · shape · js/props/prop-radial.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · rdl-shape · sec-radial · rdl-count-minus · rdl-marker · rdl-cellshape · rdl-reset-all · sec-content · rdl-item-which · rdl-item-label · rdl-item-deg · rdl-item-dx · rdl-item-dy · rdl-item-reset · rdl-item-samples · rdl-item-svg · rdl-item-svg-apply · rdl-item-svg-msg · sec-center · rdl-center-none · rdl-center-number · rdl-centerdx-number · rdl-centerclip-circle · rdl-center-samples · sec-label · rdl-label-outside · rdl-labelgap-number · rdl-labelwidth-number"
 },
 "section-component-47@main": {
  "id": "section-component-47@main",
  "saved": "2026-12-29T13:54:30.011Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 47 · js/props/prop-banner02.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-variant",
    "rid": "bn2-variant",
    "note": "#bn2-variant · js/props/prop-banner02.js:213 · 8910 47#0 kindRow · A"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 47 · js/props/prop-banner02.js"
   },
   {
    "mol": "mol-seg1",
    "label": "short",
    "lab": "@lbl-lines",
    "rid": "bn2-line-chips",
    "note": "#bn2-line-chips · js/props/prop-banner02.js:178 · 8910 47#1 segRow · A · catfix: 칩 수 가변(줄 수 + 전체) → 칩 덩이 한 칸(prop-banner02.js:178~192) · 라벨 앱 화면 글 «Lines»(지디 261225 ①)"
   },
   {
    "mod": "mod-item-group",
    "label": "none",
    "state": 3,
    "rid": "bn2-line-head",
    "note": "#bn2-line-head · js/props/prop-banner02.js:449 · 8910 47#2 itemGroup · N"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Line add"
    },
    "end": "end-slot-fill-head",
    "rid": "bn2-line-add",
    "note": "#bn2-line-add · js/props/prop-banner02.js:196 · 8910 47#3 secAdd · R"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "@lbl-image",
    "rid": "bn2-img-upload",
    "note": "#bn2-img-upload · js/props/prop-banner02.js:216 · 8910 47#4 imgPickRow · A · 라벨 앱 화면 글 «Image»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "@lbl-fit",
    "rid": "bn2-fit-group",
    "note": "#bn2-fit-group · js/props/prop-banner02.js:219 · 8910 47#14 segRow · A"
   },
   {
    "kind": "sec",
    "title": "@lbl-banner",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Banner",
    "rid": "sec-banner",
    "note": "8910 CTGTB4 sec «special:Banner» · 블럭 47 · js/props/prop-banner02.js"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Swap"
    },
    "rid": "bn2-swap",
    "note": "#bn2-swap · js/props/prop-banner02.js:251 · 8910 47#5 action · A · 그 판 앱 자리 content"
   },
   {
    "kind": "sec",
    "title": "@lbl-typography",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Typography",
    "rid": "sec-d-special-typography",
    "note": "덧 머리 · 앱 켬 Component 절 special:Typography(moveComp 자리 그대로) · 블럭 47 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Label #1"
    },
    "rid": "bn2-line-name-tag",
    "note": "줄 이름표 «<역할> #n»(id 없음 · .prop-field-label) · js/props/prop-banner02.js:227 · 다리 frame.js typography.comp · moveComp 실측 fixB 261226 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   }
  ],
  "ids": "Component 절 · 블럭 47 · frame · js/props/prop-banner02.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · bn2-variant · sec-content · bn2-line-chips · bn2-line-head · bn2-line-add · bn2-img-upload · bn2-fit-group · data-line-kind · data-line-gap · bn2-line · sec-banner · bn2-swap · sec-d-special-typography · bn2-line-name-tag\n뺀 줄 = data-line-kind(덩이째(catfix 묶음 2 · 대성 261226): 줄 덩이 [data-line-row] 안 칸(prop-banner02.js:140~165 · frame-catfix)) · data-line-gap(덩이째(catfix 묶음 2 · 대성 261226): 줄 덩이 [data-line-row] 안 칸) · bn2-line(덩이째(catfix 묶음 2 · 대성 261226): 줄 덩이 [data-line-row] 안 칸)",
  "dropped": [
   {
    "rid": "data-line-kind",
    "id": "data-line-kind",
    "st": "A",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): 줄 덩이 [data-line-row] 안 칸(prop-banner02.js:140~165 · frame-catfix)"
   },
   {
    "rid": "data-line-gap",
    "id": "data-line-gap",
    "st": "A",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): 줄 덩이 [data-line-row] 안 칸"
   },
   {
    "rid": "bn2-line",
    "id": "bn2-line",
    "st": "A",
    "why": "덩이째(catfix 묶음 2 · 대성 261226): 줄 덩이 [data-line-row] 안 칸"
   }
  ]
 },
 "section-component-48@main": {
  "id": "section-component-48@main",
  "saved": "2026-12-29T13:54:30.011Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 48 · js/props/prop-frame.js · 지디 261227 · Kind 먼저(우측패널 절 차례 정본 · 모든 블럭 같은 꼴)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-variant",
    "rid": "ss-banner-preset",
    "note": "#ss-banner-preset · js/props/prop-frame.js:669 · 8910 48#1 kindRow · A · 라벨 앱 화면 글 «@lbl-variant»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "@lbl-mode",
    "rid": "ss-layout-mode",
    "note": "#ss-layout-mode · js/props/prop-frame.js:661 · 8910 48#0 segRow · A · 그 판 앱 자리 kind · 라벨 앱 화면 글 «Mode»(지디 261225 ①) · 앱 자리 kind(대성 261225 ⓐ · 그 state 8910 머리 «@lbl-type» 끝으로) · U403 D4 Q3·Q5(8910 머리·차례 그대로)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "@lbl-ratio"
    },
    "end": "end-slot-chain",
    "rid": "ss-ratio",
    "note": "#ss-ratio · js/props/prop-frame.js:1305 · 비율 사슬 덩이째(노드째 · 배선 그대로) · D · 8910 표에 없음 · 잃음 0(비율 사슬 Design Dimensions 끝 → Component kind · 지디 261227 · U403 D4) · 앱 자리 kind(대성 261225 ⓐ · 그 state 8910 머리 «@lbl-type» 끝으로) · U403 D4 Q3·Q5(8910 머리·차례 그대로)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Banner swap"
    },
    "rid": "ss-banner-swap-btn",
    "note": "#ss-banner-swap-btn · js/props/prop-frame.js:672 · 8910 48#2 action · A · 그 판 앱 자리 kind · 앱 자리 kind(대성 261225 ⓐ · 그 state 8910 머리 «@lbl-type» 끝으로) · U403 D4 Q3·Q5(8910 머리·차례 그대로)"
   },
   {
    "kind": "sec",
    "title": "@lbl-banner",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Banner",
    "rid": "sec-banner",
    "note": "8910 CTGTB4 sec «special:Banner» · 블럭 48 · js/props/prop-frame.js · cond(지디 Q1): 배너 안쪽 틀 고를 때만(prop-frame.js:717 isBannerInner · :598)",
    "cond": "배너 안쪽 틀 고를 때만(prop-frame.js:717 isBannerInner · :598)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-x",
    "val": {
     "0-0": "0"
    },
    "rid": "ss-banner-inner-x-slider",
    "note": "#ss-banner-inner-x-slider · js/props/prop-frame.js:720 · 8910 48#3 slotNumber · A · 라벨 앱 화면 글 «X»(지디 261225 ①)"
   },
   {
    "kind": "sec",
    "title": "@lbl-fill",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Background",
    "rid": "sec-fill",
    "note": "8910 CTGTB4 sec «special:Fill» · 블럭 48 · js/props/prop-frame.js"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-background-opacity",
    "val": {
     "0-0": "0"
    },
    "rid": "ss-bgopa-num",
    "note": "#ss-bgopa-num · js/props/prop-frame.js:617 · 8910 48#4 slotNumber · A · 그 판 앱 자리 special:Background · catfix: decide 56-1·56-5(현빈 지정 글 «Background opacity» · 글 줄임 ⛔ · g1/t3-decide.md:23·:27) — 짧은 옆 라벨 «Opacity» → 줄 위 라벨(잘림 0 · 이 줄만 폭 auto 받음) · 지디 261229"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-size",
    "rid": "ss-bg-size",
    "note": "#ss-bg-size · js/props/prop-frame.js:626 · 8910 48#5 dropdown · A · 그 판 앱 자리 special:Background · 라벨 앱 화면 글 «Size»(지디 261225 ①)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Bg pos"
    },
    "rid": "ss-bg-pos-btn",
    "note": "#ss-bg-pos-btn · js/props/prop-frame.js:633 · 8910 48#6 action · A · 그 판 앱 자리 special:Background"
   }
  ],
  "ids": "Component 절 · 블럭 48 · frame · js/props/prop-frame.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-banner · ss-layout-mode · ss-banner-swap-btn · ss-banner-inner-x-slider · sec-type · ss-banner-preset · sec-fill · ss-bgopa-num · ss-bg-size · ss-bg-pos-btn · ss-ratio"
 },
 "section-component-49@main": {
  "id": "section-component-49@main",
  "saved": "2026-12-29T15:55:12.241Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 49 · js/props/prop-infocard.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-variant",
    "rid": "ifc-variant",
    "note": "#ifc-variant · js/props/prop-infocard.js:58 · 8910 49#0 kindRow · A"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 49 · js/props/prop-infocard.js"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-label",
    "rid": "ifc-field-label",
    "note": "#ifc-field · js/props/prop-infocard.js:63 · 8910 49#1 textField · A · catfix: 49#1 textField ×n = 칸마다 한 줄 · 첫 칸 · prop-infocard.js:21 _FIELDS · id 없음 → 다리 .ifc-field[data-key=\"label\"]"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-value",
    "rid": "ifc-field-value",
    "note": "#ifc-field-value · js/props/prop-infocard.js:21 _FIELDS · id 없음 → 다리 .ifc-field[data-key=\"value\"] · D · 8910 표에 없음 · 잃음 0(49#1 textField ×n 을 칸마다 나눔 · 지디 261230)"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-unit",
    "rid": "ifc-field-unit",
    "note": "#ifc-field-unit · js/props/prop-infocard.js:21 _FIELDS · id 없음 → 다리 .ifc-field[data-key=\"unit\"] · D · 8910 표에 없음 · 잃음 0(49#1 textField ×n 을 칸마다 나눔 · 지디 261230)"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-footnote",
    "rid": "ifc-field-caption",
    "note": "#ifc-field-caption · js/props/prop-infocard.js:21 _FIELDS · id 없음 → 다리 .ifc-field[data-key=\"caption\"] · D · 8910 표에 없음 · 잃음 0(49#1 textField ×n 을 칸마다 나눔 · 지디 261230)"
   }
  ],
  "ids": "Component 절 · 블럭 49 · card · js/props/prop-infocard.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · ifc-variant · sec-content · ifc-field · ifc-field-value · ifc-field-unit · ifc-field-caption\n뺀 줄 = ifc-accent-color(Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②)) · ifc-text-color(Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②)) · ifc-sub-color(Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②))",
  "dropped": [
   {
    "rid": "ifc-accent-color",
    "id": "ifc-accent-{color",
    "st": "A",
    "why": "Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②)"
   },
   {
    "rid": "ifc-text-color",
    "id": "ifc-text-{color",
    "st": "A",
    "why": "Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②)"
   },
   {
    "rid": "ifc-sub-color",
    "id": "ifc-sub-{color",
    "st": "A",
    "why": "Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②)"
   }
  ]
 },
 "section-component-50@main": {
  "id": "section-component-50@main",
  "saved": "2026-12-28T08:38:13.667Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 50 · js/props/prop-innercard.js"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-line",
    "rid": "icd-line-input",
    "note": "#icd-line-input · js/props/prop-innercard.js:46 · 8910 50#0 textField · A"
   }
  ],
  "ids": "Component 절 · 블럭 50 · card · js/props/prop-innercard.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-content · icd-line-input"
 },
 "section-component-51@main": {
  "id": "section-component-51@main",
  "saved": "2026-12-29T15:55:12.241Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 51 · js/props/prop-infocard.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-variant",
    "rid": "ifc-variant",
    "note": "#ifc-variant · js/props/prop-infocard.js:58 · 8910 51#0 kindRow · A"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 51 · js/props/prop-infocard.js"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-label",
    "rid": "ifc-field-label",
    "note": "#ifc-field · js/props/prop-infocard.js:63 · 8910 51#1 textField · A · catfix: 49#1 textField ×n = 칸마다 한 줄 · 첫 칸 · prop-infocard.js:21 _FIELDS · id 없음 → 다리 .ifc-field[data-key=\"label\"]"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-original-price",
    "rid": "ifc-field-originalprice",
    "note": "#ifc-field-originalprice · js/props/prop-infocard.js:21 _FIELDS · id 없음 → 다리 .ifc-field[data-key=\"originalPrice\"] · D · 8910 표에 없음 · 잃음 0(49#1 textField ×n 을 칸마다 나눔 · 지디 261230)"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-sale-price",
    "rid": "ifc-field-price",
    "note": "#ifc-field-price · js/props/prop-infocard.js:21 _FIELDS · id 없음 → 다리 .ifc-field[data-key=\"price\"] · D · 8910 표에 없음 · 잃음 0(49#1 textField ×n 을 칸마다 나눔 · 지디 261230)"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-currency",
    "rid": "ifc-field-currency",
    "note": "#ifc-field-currency · js/props/prop-infocard.js:21 _FIELDS · id 없음 → 다리 .ifc-field[data-key=\"currency\"] · D · 8910 표에 없음 · 잃음 0(49#1 textField ×n 을 칸마다 나눔 · 지디 261230)"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-discount",
    "rid": "ifc-field-discountpct",
    "note": "#ifc-field-discountpct · js/props/prop-infocard.js:21 _FIELDS · id 없음 → 다리 .ifc-field[data-key=\"discountPct\"] · D · 8910 표에 없음 · 잃음 0(49#1 textField ×n 을 칸마다 나눔 · 지디 261230)"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-badges",
    "rid": "ifc-field-extrastext",
    "note": "#ifc-field-extrastext · js/props/prop-infocard.js:21 _FIELDS · id 없음 → 다리 .ifc-field[data-key=\"extrasText\"] · D · 8910 표에 없음 · 잃음 0(49#1 textField ×n 을 칸마다 나눔 · 지디 261230)"
   }
  ],
  "ids": "Component 절 · 블럭 51 · card · js/props/prop-infocard.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · ifc-variant · sec-content · ifc-field · ifc-field-originalprice · ifc-field-price · ifc-field-currency · ifc-field-discountpct · ifc-field-extrastext\n뺀 줄 = ifc-accent-color(Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②)) · ifc-text-color(Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②)) · ifc-sub-color(Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②))",
  "dropped": [
   {
    "rid": "ifc-accent-color",
    "id": "ifc-accent-{color",
    "st": "A",
    "why": "Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②)"
   },
   {
    "rid": "ifc-text-color",
    "id": "ifc-text-{color",
    "st": "A",
    "why": "Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②)"
   },
   {
    "rid": "ifc-sub-color",
    "id": "ifc-sub-{color",
    "st": "A",
    "why": "Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②)"
   }
  ]
 },
 "section-component-52@main": {
  "id": "section-component-52@main",
  "saved": "2026-12-29T15:55:12.241Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 52 · js/props/prop-infocard.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-variant",
    "rid": "ifc-variant",
    "note": "#ifc-variant · js/props/prop-infocard.js:58 · 8910 52#0 kindRow · A"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 52 · js/props/prop-infocard.js"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-rating",
    "rid": "ifc-field-stars",
    "note": "#ifc-field · js/props/prop-infocard.js:63 · 8910 52#1 textField · A · catfix: 49#1 textField ×n = 칸마다 한 줄 · 첫 칸 · prop-infocard.js:21 _FIELDS · id 없음 → 다리 .ifc-field[data-key=\"stars\"]"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-author",
    "rid": "ifc-field-author",
    "note": "#ifc-field-author · js/props/prop-infocard.js:21 _FIELDS · id 없음 → 다리 .ifc-field[data-key=\"author\"] · D · 8910 표에 없음 · 잃음 0(49#1 textField ×n 을 칸마다 나눔 · 지디 261230)"
   },
   {
    "mol": "mol-area",
    "label": "short",
    "lab": "@lbl-body",
    "rid": "ifc-field-body",
    "note": "#ifc-field-body · js/props/prop-infocard.js:21 _FIELDS · id 없음 → 다리 .ifc-field[data-key=\"body\"] · D · 8910 표에 없음 · 잃음 0(49#1 textField ×n 을 칸마다 나눔 · 지디 261230)"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-date",
    "rid": "ifc-field-date",
    "note": "#ifc-field-date · js/props/prop-infocard.js:21 _FIELDS · id 없음 → 다리 .ifc-field[data-key=\"date\"] · D · 8910 표에 없음 · 잃음 0(49#1 textField ×n 을 칸마다 나눔 · 지디 261230)"
   }
  ],
  "ids": "Component 절 · 블럭 52 · card · js/props/prop-infocard.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · ifc-variant · sec-content · ifc-field · ifc-field-author · ifc-field-body · ifc-field-date\n뺀 줄 = ifc-accent-color(Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②)) · ifc-text-color(Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②)) · ifc-sub-color(Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②))",
  "dropped": [
   {
    "rid": "ifc-accent-color",
    "id": "ifc-accent-{color",
    "st": "A",
    "why": "Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②)"
   },
   {
    "rid": "ifc-text-color",
    "id": "ifc-text-{color",
    "st": "A",
    "why": "Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②)"
   },
   {
    "rid": "ifc-sub-color",
    "id": "ifc-sub-{color",
    "st": "A",
    "why": "Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②)"
   }
  ]
 },
 "section-component-53@main": {
  "id": "section-component-53@main",
  "saved": "2026-12-29T15:55:12.241Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 53 · js/props/prop-infocard.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-variant",
    "rid": "ifc-variant",
    "note": "#ifc-variant · js/props/prop-infocard.js:58 · 8910 53#0 kindRow · A"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 53 · js/props/prop-infocard.js"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-label",
    "rid": "ifc-field-label",
    "note": "#ifc-field · js/props/prop-infocard.js:63 · 8910 53#1 textField · A · catfix: 49#1 textField ×n = 칸마다 한 줄 · 첫 칸 · prop-infocard.js:21 _FIELDS · id 없음 → 다리 .ifc-field[data-key=\"label\"]"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-value",
    "rid": "ifc-field-value",
    "note": "#ifc-field-value · js/props/prop-infocard.js:21 _FIELDS · id 없음 → 다리 .ifc-field[data-key=\"value\"] · D · 8910 표에 없음 · 잃음 0(49#1 textField ×n 을 칸마다 나눔 · 지디 261230)"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-unit",
    "rid": "ifc-field-unit",
    "note": "#ifc-field-unit · js/props/prop-infocard.js:21 _FIELDS · id 없음 → 다리 .ifc-field[data-key=\"unit\"] · D · 8910 표에 없음 · 잃음 0(49#1 textField ×n 을 칸마다 나눔 · 지디 261230)"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-footnote",
    "rid": "ifc-field-caption",
    "note": "#ifc-field-caption · js/props/prop-infocard.js:21 _FIELDS · id 없음 → 다리 .ifc-field[data-key=\"caption\"] · D · 8910 표에 없음 · 잃음 0(49#1 textField ×n 을 칸마다 나눔 · 지디 261230)"
   }
  ],
  "ids": "Component 절 · 블럭 53 · card · js/props/prop-infocard.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · ifc-variant · sec-content · ifc-field · ifc-field-value · ifc-field-unit · ifc-field-caption\n뺀 줄 = ifc-accent-color(Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②)) · ifc-text-color(Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②)) · ifc-sub-color(Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②))",
  "dropped": [
   {
    "rid": "ifc-accent-color",
    "id": "ifc-accent-{color",
    "st": "A",
    "why": "Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②)"
   },
   {
    "rid": "ifc-text-color",
    "id": "ifc-text-{color",
    "st": "A",
    "why": "Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②)"
   },
   {
    "rid": "ifc-sub-color",
    "id": "ifc-sub-{color",
    "st": "A",
    "why": "Design selection 절(현빈 판정 1 261223 · 지디 261230 G1 판 ②)"
   }
  ]
 },
 "section-component-54@main": {
  "id": "section-component-54@main",
  "saved": "2026-12-26T19:04:05.641Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-ticket",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Ticket",
    "rid": "sec-d-special-ticket",
    "note": "덧 머리 · 앱 켬 Component 절 special:Ticket · 블럭 54 · D · 8910 표에 없음 · 잃음 0(U403 D4h 지디 ⓔ 261227 · props int 0454a8d20)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "@lbl-ticket"
    },
    "rid": "qa-ticket-ro",
    "note": "(id 없음 · 읽기 전용 .prop-value-text «Ticket») · js/props/prop-qa.js:45 · 조작 0 · D · 8910 표에 없음 · 잃음 0(U403 D4h 지디 ⓔ 261227 · props int 0454a8d20)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "@lbl-title"
    },
    "rid": "qa-title-ro",
    "note": "(id 없음 · 읽기 전용 .prop-value-text «Title») · js/props/prop-qa.js:46~48 · 조작 0 · D · 8910 표에 없음 · 잃음 0(U403 D4h 지디 ⓔ 261227 · props int 0454a8d20)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "@lbl-verdict"
    },
    "rid": "qa-verdict-ro",
    "note": "(id 없음 · 읽기 전용 .prop-value-text «Verdict») · js/props/prop-qa.js:50 · 조작 0 · D · 8910 표에 없음 · 잃음 0(U403 D4h 지디 ⓔ 261227 · props int 0454a8d20)"
   }
  ],
  "ids": "Component 절 · 블럭 54 · card · js/props/prop-qa.js · ★새 문서(상태 D 만 · QA 블럭 Ticket 읽기 전용 절(지디 ⓔ Q5 · 검사 예외 아님))\n출처 = U403 D4h 지디 ⓔ app:component/special Ticket · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-special-ticket · qa-ticket-ro · qa-title-ro · qa-verdict-ro"
 },
 "section-component-55@main": {
  "id": "section-component-55@main",
  "saved": "2026-12-29T13:54:30.011Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content-nested-lines",
    "note": "8910 CTGTB4 sec «Content › Nested Lines» · 블럭 55 · js/props/prop-grid.js"
   },
   {
    "sub": true,
    "lab": "@lbl-nested-lines",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-nested-lines",
    "note": "8910 CTGTB4 sec «Content › Nested Lines» · 블럭 55 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Nest hint"
    },
    "rid": "grd-nest-hint",
    "note": "#grd-nest-hint · js/props/prop-grid.js:1664 · 8910 55#1 readout · A · 그 판 앱 자리 content"
   },
   {
    "sub": true,
    "lab": "@lbl-columns",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-columns",
    "note": "8910 CTGTB4 sec «Content › Columns» · 블럭 55 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-column-vertical-align",
    "rid": "grd-nest-valign-group",
    "note": "#grd-nest-valign-group · js/props/prop-grid.js:1646 · 8910 55#2 alignBtn · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Column vertical align»(지디 261225 ①)"
   },
   {
    "sub": true,
    "lab": "@lbl-lines",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-lines",
    "note": "8910 CTGTB4 sec «Content › Lines» · 블럭 55 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-select",
    "label": "none",
    "val": {
     "0-0": "Line add"
    },
    "rid": "grd-line-add-kind",
    "note": "#grd-line-add-kind · js/props/prop-grid.js:1490 · 8910 55#3 secAdd · R · 그 판 앱 자리 content · catfix: 앱 select · 머리 ＋ 아님(chart-grid-catfix ②)"
   },
   {
    "mod": "mod-item-group",
    "label": "none",
    "state": 1,
    "rid": "grd-line-dup-btn",
    "note": "#grd-line-dup-btn · js/props/prop-grid.js:1676 · 8910 55#5 itemRow · N · 그 판 앱 자리 content"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Cell add icon"
    },
    "end": "end-slot-fill-head",
    "rid": "grd-cell-add-icon-btn",
    "note": "#grd-cell-add-icon-btn · js/props/prop-grid.js:1700 · 8910 55#6 secAdd · R · 그 판 앱 자리 content"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Line summary"
    },
    "rid": "grd-line-summary",
    "note": "#grd-line-summary · js/props/prop-grid.js:1738 · 8910 55#7 readout · A · 그 판 앱 자리 content"
   },
   {
    "sub": true,
    "lab": "@lbl-selected-line",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-selected-line",
    "note": "8910 CTGTB4 sec «Content › Selected Line» · 블럭 55 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-line",
    "rid": "grd-line-kind",
    "note": "#grd-line-kind · js/props/prop-grid.js:1531 · 8910 55#4 dropdown · A · 그 판 앱 자리 content"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-spacer",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-line-gap-h",
    "note": "#grd-line-gap-h · js/props/prop-grid.js:3923 · 8910 55#8 slotNumber · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Spacer»(지디 261225 ①)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-alignment",
    "rid": "grd-line-align",
    "note": "#grd-line-align · js/props/prop-grid.js:3940 · 8910 55#12 dropdown · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Alignment»(지디 261225 ①)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Line reset"
    },
    "rid": "grd-line-reset",
    "note": "#grd-line-reset · js/props/prop-grid.js:3957 · 8910 55#15 action · A · 그 판 앱 자리 content"
   },
   {
    "sub": true,
    "lab": "@lbl-divider",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-divider",
    "note": "8910 CTGTB4 sec «Content › Divider» · 블럭 55 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-weight",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-divider-h",
    "note": "#grd-divider-h · js/props/prop-grid.js:3927 · 8910 55#9 slotNumber · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Weight»(지디 261225 ①)"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-length",
    "rid": "grd-divider-w-slider",
    "note": "#grd-divider-w-slider · js/props/prop-grid.js:3931 · 8910 55#10 slotNumber · A · 그 판 앱 자리 content · catfix: 앱 range + number(chart-grid-catfix ②) · 라벨 앱 화면 글 «Length»(지디 261225 ①)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-divider",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "grd-divider-color",
    "note": "#grd-divider-{color · js/props/prop-grid.js:3927 · 8910 55#11 colorRow · A · 그 판 앱 자리 content"
   },
   {
    "sub": true,
    "lab": "@lbl-pill",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-pill",
    "note": "8910 CTGTB4 sec «Content › Pill» · 블럭 55 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-badge",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "grd-badge-color",
    "note": "#grd-badge-{color · js/props/prop-grid.js:3947 · 8910 55#13 colorRow · A · 그 판 앱 자리 content"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-radius",
    "rid": "grd-badge-radius-slider",
    "note": "#grd-badge-radius-slider · js/props/prop-grid.js:3947 · 8910 55#14 slotNumber · A · 그 판 앱 자리 content · catfix: 앱 range + number · 라벨 앱 화면 글 «Radius»(지디 261225 ①)"
   },
   {
    "sub": true,
    "lab": "@lbl-image",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-content-image",
    "note": "8910 CTGTB4 sec «Content › Image» · 블럭 55 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "@lbl-image",
    "rid": "grd-img-pick-btn",
    "note": "#grd-img-pick-btn · js/props/prop-grid.js:1969 · 8910 55#16 imgPickRow · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Image»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-width",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-img-width-pct",
    "note": "#grd-img-width-pct · js/props/prop-grid.js:1973 · 8910 55#17 slotNumber · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Width»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-height",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-img-height",
    "note": "#grd-img-height · js/props/prop-grid.js:1977 · 8910 55#18 slotNumber · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Height»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-radius",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-img-radius",
    "note": "#grd-img-radius · js/props/prop-grid.js:1988 · 8910 55#19 slotNumber · A · 그 판 앱 자리 content · 라벨 앱 화면 글 «Radius»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-alignment",
    "rid": "grd-halign-group",
    "note": "#grd-halign-group · js/props/prop-grid.js:4318~4325 · 판 가로 정렬 = Component Content · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "kind": "sec",
    "title": "@lbl-grid",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Grid",
    "rid": "sec-grid",
    "note": "8910 CTGTB4 sec «Grid» · 블럭 55 · js/props/prop-grid.js"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-ratio",
    "rid": "grd-col-ratio",
    "note": "#grd-col-ratio · js/props/prop-grid.js:2807 · 8910 55#20 textField · A · 그 판 앱 자리 special:Grid · 끝 칸 end-slot-reset(CTGTB4 끝 슬롯 ↺) · 라벨 앱 화면 글 «Ratio»(지디 261225 ①)",
    "end": "end-slot-reset"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Flatten cols"
    },
    "end": "end-slot-fill-head",
    "rid": "grd-flatten-cols",
    "note": "#grd-flatten-cols · js/props/prop-grid.js:2825 · 8910 55#21 secAdd · R · 그 판 앱 자리 special:Grid"
   },
   {
    "mol": "mol-btn",
    "label": "short",
    "lab": "@lbl-row-height",
    "end": "end-slot-fold",
    "rid": "grd-rowh-toggle",
    "note": "#grd-rowh-toggle(+ #grd-rowh-body) · js/props/prop-grid.js:2873~2876 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "mol": "mol-select",
    "label": "none",
    "val": {
     "0-0": "Kid add"
    },
    "rid": "grd-kid-add-kind",
    "note": "#grd-kid-add-kind · js/props/prop-grid.js:2928 · 8910 55#35 secAdd · R · 그 판 앱 자리 special:Grid · catfix: 앱 select(chart-grid-catfix ②)"
   },
   {
    "sub": true,
    "lab": "@lbl-outer-stroke",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-outer-stroke",
    "note": "8910 CTGTB4 sec «Outer stroke» · 블럭 55 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Outline"
    },
    "end": "end-slot-fill-head",
    "rid": "grd-outline-on",
    "note": "#grd-outline-on · js/props/prop-grid.js:3024 · 8910 55#22 secAdd · R · 그 판 앱 자리 special:Grid"
   },
   {
    "mol": "mol-edge",
    "label": "short",
    "lab": "Outline",
    "rid": "grd-outline-group",
    "note": "#grd-outline-group · js/props/prop-grid.js:3026 · 8910 55#23 edgeSelect · A · 그 판 앱 자리 special:Grid"
   },
   {
    "mod": "mod-stroke-sides",
    "label": "none",
    "rid": "grd-outline-stroke",
    "note": "#grd-outline-stroke · js/props/prop-grid.js:3028 · 8910 55#24 stdStroke · A · 그 판 앱 자리 special:Grid"
   },
   {
    "sub": true,
    "lab": "@lbl-cell-lines",
    "mode": "num",
    "tile": "1*1",
    "num": "_",
    "label": "top",
    "end": false,
    "endPart": "",
    "fill": {},
    "rid": "sub-cell-lines",
    "note": "8910 CTGTB4 sec «Cell lines» · 블럭 55 · js/props/prop-grid.js · sub 머리(toplab labonly · A3 (가) 지디 261227)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Rule"
    },
    "end": "end-slot-fill-head",
    "rid": "grd-rule-on",
    "note": "#grd-rule-on · js/props/prop-grid.js:3245 · 8910 55#25 secAdd · R · 그 판 앱 자리 special:Grid"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Colrule all"
    },
    "rid": "grd-colrule-all",
    "note": "#grd-colrule-all · js/props/prop-grid.js:? · 8910 55#26 checkRow · A · 그 판 앱 자리 special:Grid · catfix: 앱 Show all/Hide all 단추(chart-grid-catfix ②)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Rowrule all"
    },
    "rid": "grd-rowrule-all",
    "note": "#grd-rowrule-all · js/props/prop-grid.js:? · 8910 55#27 checkRow · A · 그 판 앱 자리 special:Grid · catfix: 앱 Show all/Hide all 단추"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-line-weight",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-colrule-w",
    "note": "#grd-colrule-w · js/props/prop-grid.js:? · 8910 55#28 slotNumber · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Line weight»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-line-weight",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-rowrule-w",
    "note": "#grd-rowrule-w · js/props/prop-grid.js:? · 8910 55#29 slotNumber · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Line weight»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-inset",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-colrule-inset",
    "note": "#grd-colrule-inset · js/props/prop-grid.js:? · 8910 55#30 slotNumber · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Inset»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-inset",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-rowrule-inset",
    "note": "#grd-rowrule-inset · js/props/prop-grid.js:? · 8910 55#31 slotNumber · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Inset»(지디 261225 ①)"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "@lbl-span",
    "rid": "grd-col",
    "note": "#grd-{col · js/props/prop-grid.js:1490 · 8910 55#32 segRow · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Span»(지디 261225 ①)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-line-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "grd-colrule-color",
    "note": "#grd-colrule-{color · js/props/prop-grid.js:? · 8910 55#33 colorRow · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Line color»(지디 261225 ①)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-line-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "grd-rowrule-color",
    "note": "#grd-rowrule-{color · js/props/prop-grid.js:? · 8910 55#34 colorRow · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Line color»(지디 261225 ①)"
   },
   {
    "kind": "sec",
    "title": "@lbl-layout",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Layout",
    "rid": "sec-d-special-layout",
    "note": "덧 머리 · 앱 켬 Component 절 special:Layout(moveComp 자리 그대로) · 블럭 55 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤) · cond(지디 Q1): 칸이 패널에 있을 때만 절 지음(apply.js:232 · prop-grid.js:2911)",
    "cond": "칸이 패널에 있을 때만 절 지음(apply.js:232 · prop-grid.js:2911)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-block-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-child-gap-number",
    "note": "#grd-child-gap-number · js/props/prop-grid.js:2911 · 다리 chart.js layout.comp · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "kind": "sec",
    "title": "@lbl-appearance",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Appearance",
    "rid": "sec-d-special-appearance",
    "note": "덧 머리 · 앱 켬 Component 절 special:Appearance(moveComp 자리 그대로) · 블럭 55 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤) · cond(지디 Q1): 칸이 패널에 있을 때만 절 지음(apply.js:232 · prop-grid.js:2023)",
    "cond": "칸이 패널에 있을 때만 절 지음(apply.js:232 · prop-grid.js:2023)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "@lbl-clip-content"
    },
    "rid": "grd-img-clip-toggle",
    "note": "#grd-img-clip-toggle · js/props/prop-grid.js:2023 · 다리 chart.js appearance.comp · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   }
  ],
  "ids": "Component 절 · 블럭 55 · chart · js/props/prop-grid.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-content-nested-lines · sub-content-nested-lines · grd-nest-hint · sub-content-columns · grd-nest-valign-group · sub-content-lines · grd-line-add-kind · grd-line-dup-btn · grd-cell-add-icon-btn · grd-line-summary · sub-content-selected-line · grd-line-kind · grd-line-gap-h · grd-line-align · grd-line-reset · sub-content-divider · grd-divider-h · grd-divider-w-slider · grd-divider-color · sub-content-pill · grd-badge-color · grd-badge-radius-slider · sub-content-image · grd-img-pick-btn · grd-img-width-pct · grd-img-height · grd-img-radius · sec-grid · grd-col-ratio · grd-flatten-cols · grd-kid-add-kind · sub-outer-stroke · grd-outline-on · grd-outline-group · grd-outline-stroke · sub-cell-lines · grd-rule-on · grd-colrule-all · grd-rowrule-all · grd-colrule-w · grd-rowrule-w · grd-colrule-inset · grd-rowrule-inset · grd-col · grd-colrule-color · grd-rowrule-color · grd-halign-group · grd-rowh-toggle · sec-d-special-layout · grd-child-gap-number · sec-d-special-appearance · grd-img-clip-toggle"
 },
 "section-component-57@main": {
  "id": "section-component-57@main",
  "saved": "2026-12-28T08:38:13.667Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 57 · js/props/prop-mockup.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-device",
    "rid": "mkp-device-select",
    "note": "#mkp-device-select · js/props/prop-mockup.js:39 · 8910 57#0 kindRow · A"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 57 · js/props/prop-mockup.js"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-section",
    "rid": "mkp-sec-id-input",
    "note": "#mkp-sec-id-input · js/props/prop-mockup.js:53 · 8910 57#1 textField · A · 라벨 앱 화면 글 «Section»(지디 261225 ①)"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "@lbl-import",
    "rid": "mkp-capture-btn",
    "note": "#mkp-capture-btn · js/props/prop-mockup.js:54 · 8910 57#2 imgPickRow · A · catfix: 끝 칸 − 뺌 = 죽은 칸(prop-mockup.js:50-64 지우기 없음 · 문서 57 = 57·58 둘 다 목업 패널 · 다른 쓰는 블럭 0 · 지디 261227) · 라벨 앱 화면 글 «Import»(지디 261225 ①)",
    "end": ""
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Toggle sec"
    },
    "rid": "mkp-toggle-sec-btn",
    "note": "#mkp-toggle-sec-btn · js/props/prop-mockup.js:59 · 8910 57#3 action · A"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Upload image"
    },
    "rid": "mkp-upload-btn",
    "note": "#mkp-upload-btn · js/props/prop-mockup.js:63 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   }
  ],
  "ids": "Component 절 · 블럭 57 · asset · js/props/prop-mockup.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · mkp-device-select · sec-content · mkp-sec-id-input · mkp-capture-btn · mkp-toggle-sec-btn · mkp-upload-btn"
 },
 "section-component-59@main": {
  "id": "section-component-59@main",
  "saved": "2026-12-28T11:03:03.436Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-d-kind",
    "note": "덧 머리 · 앱 켬 Component 절 kind · 블럭 59 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Favorites"
    },
    "rid": "stk-fav-grid",
    "note": "#stk-fav-grid · js/props/prop-sticker.js:219 · 즐겨찾기 칸 · 머리 «★ 추가» #stk-fav-add(:464) · 덩이째(옛 몸 그대로) · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-ipick3x2",
    "label": "short",
    "lab": "@lbl-shape",
    "rid": "stk-shape-group",
    "note": "#stk-shape-group · js/props/prop-sticker.js:223 · 단추 5(Circle·Square·Burst·Text·Line highlighter) · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측) · catfix: 현빈 261228 ③ 3x2(pat-b-3x2 · 겉 = 2줄 3·3칸 · 속 = 덩이 #stk-shape-group 하나 · 칩 5 + ☆ 여섯째 · 끝 칸 비움 · 탑-b ⓑ 지디 권) · 앞: 스티커 켬 ④(탑-b u403lv · 지디 261228): «★ 추가» = 끝 칸 ☆(end-slot-fav · 앱 #stk-fav-add prop-chain-btn) · mol-btn 줄 걷음 · Shape 줄 끝 칸"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-d-content",
    "note": "덧 머리 · 앱 켬 Component 절 content · 블럭 59 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "@lbl-image-mode"
    },
    "rid": "stk-mode-img",
    "note": "#stk-mode-img · js/props/prop-sticker.js:278 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-text",
    "rid": "stk-text",
    "note": "#stk-text · js/props/prop-sticker.js:283 · 그림 꼴이면 #stk-img-drop(:287)·#stk-img-clear(:291) 로 바뀜 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "kind": "sec",
    "title": "@lbl-burst",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Burst",
    "rid": "sec-d-special-burst",
    "note": "덧 머리 · 앱 켬 Component 절 special:Burst · 블럭 59 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측) · cond(지디 Q1): Burst 절 = 도형 burst 일 때만(prop-sticker.js:429 shape === 'burst' && !isCount)",
    "cond": "Burst 절 = 도형 burst 일 때만(prop-sticker.js:429 shape === 'burst' && !isCount)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-points",
    "val": {
     "0-0": "0"
    },
    "rid": "stk-burst-teeth-num",
    "note": "#stk-burst-teeth-num · js/props/prop-sticker.js:430 · 절 #stk-burst-section · 버스트 꼴만(prop-sticker.js:429) · U403 G4 지디 261227 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-depth",
    "val": {
     "0-0": "0"
    },
    "rid": "stk-burst-depth-num",
    "note": "#stk-burst-depth-num · js/props/prop-sticker.js:431 · % · 절 #stk-burst-section · 버스트 꼴만(prop-sticker.js:429) · U403 G4 지디 261227 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-end-radius",
    "val": {
     "0-0": "0"
    },
    "rid": "stk-burst-round-num",
    "note": "#stk-burst-round-num · js/props/prop-sticker.js:432 · % · 절 #stk-burst-section · 버스트 꼴만(prop-sticker.js:429) · U403 G4 지디 261227 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "@lbl-inner-ring"
    },
    "rid": "stk-burst-ring",
    "note": "#stk-burst-ring · js/props/prop-sticker.js:434 · 절 #stk-burst-section · 버스트 꼴만(prop-sticker.js:429) · U403 G4 지디 261227 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "kind": "sec",
    "title": "@lbl-mark",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Mark",
    "rid": "sec-d-special-mark",
    "note": "덧 머리 · 앱 켬 Component 절 special:Mark · 블럭 59 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-ring-text",
    "rid": "stk-ring-text",
    "note": "#stk-ring-text · js/props/prop-sticker.js:435 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-ring-size",
    "val": {
     "0-0": "0"
    },
    "rid": "stk-ring-size-num",
    "note": "#stk-ring-size-num · js/props/prop-sticker.js:436 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-ring-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "stk-ring-bc",
    "note": "#stk-ring-bc · js/props/prop-sticker.js:438 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-subtext",
    "rid": "stk-sub-text",
    "note": "#stk-sub-text · js/props/prop-sticker.js:439 · 절 #stk-mark-section · 원·버스트만 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   }
  ],
  "ids": "Component 절 · 블럭 59 · sticker · js/props/prop-sticker.js · ★새 문서(상태 D 만 · 기본 스티커(원) 스티커 · prop-sticker.js renderPanel kind·content·special(:463~488))\n출처 = U403 D4 d4b kind·content·special · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-kind · stk-fav-grid · stk-shape-group · sec-d-content · stk-mode-img · stk-text · sec-d-special-burst · stk-burst-teeth-num · stk-burst-depth-num · stk-burst-round-num · stk-burst-ring · sec-d-special-mark · stk-ring-text · stk-ring-size-num · stk-ring-bc · stk-sub-text"
 },
 "section-component-60@main": {
  "id": "section-component-60@main",
  "saved": "2026-12-28T11:00:37.649Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-d-kind",
    "note": "덧 머리 · 앱 켬 Component 절 kind · 블럭 60 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Favorites"
    },
    "rid": "stk-fav-grid",
    "note": "#stk-fav-grid · js/props/prop-sticker.js:219 · 즐겨찾기 칸 · 머리 «★ 추가» #stk-fav-add(:464) · 덩이째(옛 몸 그대로) · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-ipick3x2",
    "label": "short",
    "lab": "@lbl-shape",
    "rid": "stk-shape-group",
    "note": "#stk-shape-group · js/props/prop-sticker.js:223 · 단추 5(Circle·Square·Burst·Text·Line highlighter) · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측) · catfix: 현빈 261228 ③ 3x2(pat-b-3x2 · 겉 = 2줄 3·3칸 · 속 = 덩이 #stk-shape-group 하나 · 칩 5 + ☆ 여섯째 · 끝 칸 비움 · 탑-b ⓑ 지디 권) · 앞: 스티커 켬 ④(탑-b u403lv · 지디 261228): «★ 추가» = 끝 칸 ☆(end-slot-fav · 앱 #stk-fav-add prop-chain-btn) · mol-btn 줄 걷음 · Shape 줄 끝 칸"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-preset",
    "rid": "stk-preset-select",
    "note": "#stk-preset-select · js/props/prop-sticker.js:258 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   }
  ],
  "ids": "Component 절 · 블럭 60 · sticker · js/props/prop-sticker.js · ★새 문서(상태 D 만 · 글 스티커 스티커 · prop-sticker.js renderPanel kind·content·special(:463~488))\n출처 = U403 D4 d4b app:component/kind · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-kind · stk-fav-grid · stk-shape-group · stk-preset-select"
 },
 "section-component-61@main": {
  "id": "section-component-61@main",
  "saved": "2026-12-28T11:00:37.649Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-d-kind",
    "note": "덧 머리 · 앱 켬 Component 절 kind · 블럭 61 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Favorites"
    },
    "rid": "stk-fav-grid",
    "note": "#stk-fav-grid · js/props/prop-sticker.js:219 · 즐겨찾기 칸 · 머리 «★ 추가» #stk-fav-add(:464) · 덩이째(옛 몸 그대로) · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-ipick3x2",
    "label": "short",
    "lab": "@lbl-shape",
    "rid": "stk-shape-group",
    "note": "#stk-shape-group · js/props/prop-sticker.js:223 · 단추 5(Circle·Square·Burst·Text·Line highlighter) · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측) · catfix: 현빈 261228 ③ 3x2(pat-b-3x2 · 겉 = 2줄 3·3칸 · 속 = 덩이 #stk-shape-group 하나 · 칩 5 + ☆ 여섯째 · 끝 칸 비움 · 탑-b ⓑ 지디 권) · 앞: 스티커 켬 ④(탑-b u403lv · 지디 261228): «★ 추가» = 끝 칸 ☆(end-slot-fav · 앱 #stk-fav-add prop-chain-btn) · mol-btn 줄 걷음 · Shape 줄 끝 칸"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-d-content",
    "note": "덧 머리 · 앱 켬 Component 절 content · 블럭 61 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Choose icon"
    },
    "rid": "stk-icon-replace",
    "note": "#stk-icon-replace · js/props/prop-sticker.js:267 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   }
  ],
  "ids": "Component 절 · 블럭 61 · sticker · js/props/prop-sticker.js · ★새 문서(상태 D 만 · 아이콘 스티커 스티커 · prop-sticker.js renderPanel kind·content·special(:463~488))\n출처 = U403 D4 d4b kind·content · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-kind · stk-fav-grid · stk-shape-group · sec-d-content · stk-icon-replace"
 },
 "section-component-62@main": {
  "id": "section-component-62@main",
  "saved": "2026-12-28T12:16:56.395Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fav",
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-d-kind",
    "note": "덧 머리 · 앱 켬 Component 절 kind · 블럭 62 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측) · 머리 끝 칸 end-slot-fav·end-slot-fold"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Favorites"
    },
    "rid": "stk-fav-grid",
    "note": "#stk-fav-grid · js/props/prop-sticker.js:219 · 즐겨찾기 칸 · 머리 «★ 추가» #stk-fav-add(:464) · 덩이째(옛 몸 그대로) · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "kind": "sec",
    "title": "Coin",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Coin",
    "rid": "sec-d-special-coin",
    "note": "덧 머리 · 앱 켬 Component 절 special:Coin · 블럭 62 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "다시뽑기"
    },
    "rid": "stk-coin-reroll",
    "note": "#stk-coin-reroll · js/props/prop-sticker-coin.js:76 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-pattern",
    "val": {
     "0-0": "0"
    },
    "rid": "stk-coin-seed",
    "note": "#stk-coin-seed · js/props/prop-sticker-coin.js:79 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-ipick",
    "label": "short",
    "lab": "@lbl-material",
    "rid": "stk-coin-metal",
    "note": "#stk-coin-metal · js/props/_coin-look.js:55 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-face-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "stk-coin-face",
    "note": "#stk-coin-face · js/props/_coin-look.js:60 · 재질 custom 만 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-side-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "stk-coin-side",
    "note": "#stk-coin-side · js/props/_coin-look.js:63 · 재질 custom 만 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-engraving",
    "rid": "stk-coin-glyph",
    "note": "#stk-coin-glyph · js/props/_coin-look.js:66 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-ipick3x2-glyph",
    "label": "short",
    "lab": "@lbl-symbol",
    "rid": "stk-coin-glyphs",
    "note": "#stk-coin-glyphs · js/props/_coin-look.js:69 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측) · catfix: 현빈 hy-19 (나) · 지디 261228 — 코인 기호 5칩 = Shape 와 같은 3×2(표준 일관 · 여섯째 빈 칸) · 다리 :0-0 덩이 그대로"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-thickness",
    "val": {
     "0-0": "0"
    },
    "rid": "stk-coin-k-num",
    "note": "#stk-coin-k-num · js/props/_coin-look.js:73 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-gloss",
    "val": {
     "0-0": "0"
    },
    "rid": "stk-coin-gloss-num",
    "note": "#stk-coin-gloss-num · js/props/_coin-look.js:74 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-blur",
    "val": {
     "0-0": "0"
    },
    "rid": "stk-coin-blur-num",
    "note": "#stk-coin-blur-num · js/props/_coin-look.js:75 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "각도 잠금"
    },
    "rid": "stk-coin-lock",
    "note": "#stk-coin-lock · js/props/prop-sticker-coin.js:83 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   }
  ],
  "ids": "Component 절 · 블럭 62 · sticker · js/props/prop-sticker-coin.js · ★새 문서(상태 D 만 · 코인 스티커 스티커 · prop-sticker.js renderPanel kind·content·special(:463~488))\n출처 = U403 D4 d4b kind·special · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-kind · stk-fav-grid · sec-d-special-coin · stk-coin-reroll · stk-coin-seed · stk-coin-metal · stk-coin-face · stk-coin-side · stk-coin-glyph · stk-coin-glyphs · stk-coin-k-num · stk-coin-gloss-num · stk-coin-blur-num · stk-coin-lock"
 },
 "section-component-63@main": {
  "id": "section-component-63@main",
  "saved": "2026-12-28T11:03:03.436Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-d-kind",
    "note": "덧 머리 · 앱 켬 Component 절 kind · 블럭 63 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Favorites"
    },
    "rid": "stk-fav-grid",
    "note": "#stk-fav-grid · js/props/prop-sticker.js:219 · 즐겨찾기 칸 · 머리 «★ 추가» #stk-fav-add(:464) · 덩이째(옛 몸 그대로) · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-ipick3x2",
    "label": "short",
    "lab": "@lbl-shape",
    "rid": "stk-shape-group",
    "note": "#stk-shape-group · js/props/prop-sticker.js:223 · 단추 5(Circle·Square·Burst·Text·Line highlighter) · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측) · catfix: 현빈 261228 ③ 3x2(pat-b-3x2 · 겉 = 2줄 3·3칸 · 속 = 덩이 #stk-shape-group 하나 · 칩 5 + ☆ 여섯째 · 끝 칸 비움 · 탑-b ⓑ 지디 권) · 앞: 스티커 켬 ④(탑-b u403lv · 지디 261228): «★ 추가» = 끝 칸 ☆(end-slot-fav · 앱 #stk-fav-add prop-chain-btn) · mol-btn 줄 걷음 · Shape 줄 끝 칸"
   },
   {
    "mol": "mol-ipick",
    "label": "short",
    "lab": "Doodle",
    "rid": "stk-hlb-doodle-group",
    "note": "#stk-hlb-doodle-group · js/props/prop-sticker.js:249 · 두들 5(scribble·brush·circle·double·scratch · fx/doodle-line-render.js) · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "kind": "sec",
    "title": "@lbl-highlight",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Highlight",
    "rid": "sec-d-special-highlight",
    "note": "덧 머리 · 앱 켬 Component 절 special:Highlight · 블럭 63 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-style",
    "rid": "stk-hlb-style-group",
    "note": "#stk-hlb-style-group · js/props/prop-sticker.js:308 · Straight·Wave·Marker · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-pen-weight",
    "val": {
     "0-0": "0"
    },
    "rid": "stk-hlb-thick-num",
    "note": "#stk-hlb-thick-num · js/props/prop-sticker.js:320 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "Amplitude",
    "val": {
     "0-0": "0"
    },
    "rid": "stk-hlb-amp-num",
    "note": "#stk-hlb-amp-num · js/props/prop-sticker.js:321 · 꼴 따라 숨김 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-period",
    "val": {
     "0-0": "0"
    },
    "rid": "stk-hlb-period-num",
    "note": "#stk-hlb-period-num · js/props/prop-sticker.js:323 · wavy 만 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   }
  ],
  "ids": "Component 절 · 블럭 63 · sticker · js/props/prop-sticker.js · ★새 문서(상태 D 만 · 형광 B(선 형광펜) 스티커 · prop-sticker.js renderPanel kind·content·special(:463~488))\n출처 = U403 D4 d4b kind·special · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-kind · stk-fav-grid · stk-shape-group · stk-hlb-doodle-group · sec-d-special-highlight · stk-hlb-style-group · stk-hlb-thick-num · stk-hlb-amp-num · stk-hlb-period-num"
 },
 "section-component-64@main": {
  "id": "section-component-64@main",
  "saved": "2026-12-28T11:00:37.649Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-d-kind",
    "note": "덧 머리 · 앱 켬 Component 절 kind · 블럭 64 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Favorites"
    },
    "rid": "stk-fav-grid",
    "note": "#stk-fav-grid · js/props/prop-sticker.js:219 · 즐겨찾기 칸 · 머리 «★ 추가» #stk-fav-add(:464) · 덩이째(옛 몸 그대로) · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-ipick3x2",
    "label": "short",
    "lab": "@lbl-shape",
    "rid": "stk-shape-group",
    "note": "#stk-shape-group · js/props/prop-sticker.js:223 · 단추 5(Circle·Square·Burst·Text·Line highlighter) + 옛 형광 단추(:238 · 지금 A 인 블럭만) · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측) · catfix: 현빈 261228 ③ 3x2(pat-b-3x2 · 겉 = 2줄 3·3칸 · 속 = 덩이 #stk-shape-group 하나 · 칩 5 + ☆ 여섯째 · 끝 칸 비움 · 탑-b ⓑ 지디 권) · 앞: 스티커 켬 ④(탑-b u403lv · 지디 261228): «★ 추가» = 끝 칸 ☆(end-slot-fav · 앱 #stk-fav-add prop-chain-btn) · mol-btn 줄 걷음 · Shape 줄 끝 칸"
   }
  ],
  "ids": "Component 절 · 블럭 64 · sticker · js/props/prop-sticker.js · ★새 문서(상태 D 만 · 형광(옛 면 형광펜 A) 스티커 · prop-sticker.js renderPanel kind·content·special(:463~488))\n출처 = U403 D4 d4b app:component/kind · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-kind · stk-fav-grid · stk-shape-group"
 },
 "section-component-65@main": {
  "id": "section-component-65@main",
  "saved": "2026-12-28T10:35:47.920Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fav",
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-d-kind",
    "note": "덧 머리 · 앱 켬 Component 절 kind · 블럭 65 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측) · 머리 끝 칸 end-slot-fav·end-slot-fold"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Favorites"
    },
    "rid": "stk-fav-grid",
    "note": "#stk-fav-grid · js/props/prop-sticker.js:219 · 즐겨찾기 칸 · 머리 «★ 추가» #stk-fav-add(:464) · 덩이째(옛 몸 그대로) · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "kind": "sec",
    "title": "Arrow Line",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Arrow Line",
    "rid": "sec-d-special-arrow-line",
    "note": "덧 머리 · 앱 켬 Component 절 special:Arrow Line · 블럭 65 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-seg4",
    "label": "short",
    "lab": "@lbl-type",
    "rid": "stk-arrow-kind",
    "note": "#stk-arrow-kind · js/props/prop-sticker-arrow.js:61 · straight·curve·elbow·hand · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-head",
    "rid": "stk-arrow-head",
    "note": "#stk-arrow-head · js/props/prop-sticker-arrow.js:64 · end·both·none · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "@lbl-head-shape",
    "rid": "stk-arrow-tip",
    "note": "#stk-arrow-tip · js/props/prop-sticker-arrow.js:67 · fill·open · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-bend",
    "rid": "stk-arrow-bend",
    "note": "#stk-arrow-bend · js/props/prop-sticker-arrow.js:70~71(+ #stk-arrow-bend-num) · curve 만 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "다시 섞기"
    },
    "rid": "stk-arrow-reroll",
    "note": "#stk-arrow-reroll · js/props/prop-sticker-arrow.js:74 · hand 만 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   }
  ],
  "ids": "Component 절 · 블럭 65 · sticker · js/props/prop-sticker-arrow.js · ★새 문서(상태 D 만 · 화살표 선 스티커 · prop-sticker.js renderPanel kind·content·special(:463~488))\n출처 = U403 D4 d4b kind·special · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-kind · stk-fav-grid · sec-d-special-arrow-line · stk-arrow-kind · stk-arrow-head · stk-arrow-tip · stk-arrow-bend · stk-arrow-reroll"
 },
 "section-component-66@main": {
  "id": "section-component-66@main",
  "saved": "2026-12-28T10:35:47.920Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fav",
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-d-kind",
    "note": "덧 머리 · 앱 켬 Component 절 kind · 블럭 66 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측) · 머리 끝 칸 end-slot-fav·end-slot-fold"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Favorites"
    },
    "rid": "stk-fav-grid",
    "note": "#stk-fav-grid · js/props/prop-sticker.js:219 · 즐겨찾기 칸 · 머리 «★ 추가» #stk-fav-add(:464) · 덩이째(옛 몸 그대로) · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   }
  ],
  "ids": "Component 절 · 블럭 66 · sticker · js/props/prop-sticker.js · ★새 문서(상태 D 만 · 글로우 스티커 · prop-sticker.js renderPanel kind·content·special(:463~488))\n출처 = U403 D4 d4b app:component/kind · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-kind · stk-fav-grid"
 },
 "section-component-67@main": {
  "id": "section-component-67@main",
  "saved": "2026-12-29T13:17:01.641Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 67 · js/props/prop-gradient.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-style",
    "rid": "grad-style",
    "note": "#grad-style · js/props/prop-gradient.js:75 · 8910 67#0 kindRow · A"
   }
  ],
  "ids": "Component 절 · 블럭 67 · asset · js/props/prop-gradient.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · grad-style\n뺀 줄 = grad-direction(Design fill 절로 옮김(지디 261229 ⑨⑩⑪))",
  "dropped": [
   {
    "rid": "grad-direction",
    "id": "grad-direction",
    "st": "A",
    "why": "Design fill 절로 옮김(지디 261229 ⑨⑩⑪)"
   }
  ]
 },
 "section-component-68@main": {
  "id": "section-component-68@main",
  "saved": "2026-12-29T15:55:12.241Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 68 · js/props/prop-zoom.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-shape",
    "rid": "zm-shape",
    "note": "#zm-shape · js/props/prop-zoom.js:122 · 8910 68#0 kindRow · A"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "@lbl-text"
    },
    "rid": "zm-tx-on",
    "note": "#zm-tx-on · js/props/prop-zoom.js:163 · 앱 Typography 절 켬끔(글자 층 · 꺼지면 글자 칸 흐림) · D · 8910 표에 없음 · 잃음 0(U403 D4g 지디 261227 · props int 558fcca05)"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 68 · js/props/prop-zoom.js"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "@lbl-image",
    "rid": "zm-img-btn",
    "note": "#zm-img-btn · js/props/prop-zoom.js:134 · 8910 68#1 imgPickRow · A · 라벨 앱 화면 글 «Image»(지디 261225 ①)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Drop image here"
    },
    "rid": "zm-img-drop",
    "note": "#zm-img-drop · js/props/prop-zoom.js:125 · 8910 68#2 exception · K · keepOld(옛 몸 그대로) · catfix: 글 = CTGTB4 68#2(지디 261230)"
   },
   {
    "kind": "sec",
    "title": "Zoom",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Handles",
    "rid": "sec-zoom",
    "note": "8910 CTGTB4 sec «special:Zoom» · 블럭 68 · js/props/prop-zoom.js"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Reset handles"
    },
    "rid": "zm-ab-reset",
    "note": "#zm-ab-reset · js/props/prop-zoom.js:252 · 8910 68#3 rowReset · R · 그 판 앱 자리 special:Handles · catfix: 글 단추 그대로(끝 칸 0) · 글 = CTGTB4 68#3(지디 261230)"
   }
  ],
  "ids": "Component 절 · 블럭 68 · frame · js/props/prop-zoom.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · zm-shape · sec-content · zm-img-btn · zm-img-drop · sec-zoom · zm-ab-reset · zm-tx-on"
 },
 "section-component-69@main": {
  "id": "section-component-69@main",
  "saved": "2026-12-26T16:05:58.356Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-d-kind",
    "note": "덧 머리 · 앱 켬 Component 절 kind · 블럭 69 · D · 8910 표에 없음 · 잃음 0(비율 사슬 Design Dimensions 끝 → Component kind · 지디 261227 · U403 D4)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "@lbl-ratio"
    },
    "end": "end-slot-chain",
    "rid": "vb-ratio",
    "note": "#vb-ratio · js/props/prop-vector.js:127 · 비율 사슬 덩이째(노드째 · 배선 그대로) · D · 8910 표에 없음 · 잃음 0(비율 사슬 Design Dimensions 끝 → Component kind · 지디 261227 · U403 D4)"
   }
  ],
  "ids": "Component 절 · 블럭 69 · asset · js/props/prop-vector.js · ★새 문서(상태 D 만 · 벡터 · 비율 사슬 Design Dimensions 끝 → Component kind)\n출처 = U403 D4c 지디 261227 ① app:component/kind · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-kind · vb-ratio"
 },
 "section-component-69m@main": {
  "id": "section-component-69m@main",
  "saved": "2026-12-26T16:05:58.356Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-d-kind",
    "note": "덧 머리 · 앱 켬 Component 절 kind · 블럭 69m · D · 8910 표에 없음 · 잃음 0(비율 사슬 Design Dimensions 끝 → Component kind · 지디 261227 · U403 D4)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "@lbl-ratio"
    },
    "end": "end-slot-chain",
    "rid": "vb-ratio",
    "note": "#vb-ratio · js/props/prop-vector.js:127 · 비율 사슬 덩이째(노드째 · 배선 그대로) · D · 8910 표에 없음 · 잃음 0(비율 사슬 Design Dimensions 끝 → Component kind · 지디 261227 · U403 D4)"
   }
  ],
  "ids": "Component 절 · 블럭 69m · asset · js/props/prop-vector.js · ★새 문서(상태 D 만 · 벡터 2색(vector-2color · 69 와 같은 패널 .vector-block) · 비율 사슬 Design Dimensions 끝 → Component kind)\n출처 = U403 D4c 지디 261227 ① app:component/kind · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-kind · vb-ratio"
 },
 "section-component-70@main": {
  "id": "section-component-70@main",
  "saved": "2026-12-29T13:54:30.011Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-layout",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Layout",
    "rid": "sec-d-special-layout",
    "note": "덧 머리 · 앱 켬 Component 절 special:Layout(moveComp 자리 그대로) · 블럭 70 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Hidden blocks"
    },
    "rid": "sec-pin-hidden-row",
    "note": "#sec-pin-hidden-row(#sec-pin-peek-btn · #sec-pin-off-btn) · js/props/prop-section.js:743 · 다리 frame.js SECTION_EXC layout.comp · 줄째 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   }
  ],
  "ids": "Component 절 · 블럭 70 · frame · js/props/prop-section.js · ★새 문서(상태 D 만 · 섹션(라벨 클릭))\n출처 = moveComp 걷기(지디 261226 ④ (가)) · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-special-layout · sec-pin-hidden-row"
 },
 "section-component-71@main": {
  "id": "section-component-71@main",
  "saved": "2026-12-29T13:54:30.011Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-layout",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Layout",
    "rid": "sec-d-special-layout",
    "note": "덧 머리 · 앱 켬 Component 절 special:Layout(moveComp 자리 그대로) · 블럭 71 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Hidden blocks"
    },
    "rid": "sec-pin-hidden-row",
    "note": "#sec-pin-hidden-row(#sec-pin-peek-btn · #sec-pin-off-btn) · js/props/prop-section.js:743 · 다리 frame.js SECTION_EXC layout.comp · 줄째 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   }
  ],
  "ids": "Component 절 · 블럭 71 · frame · js/props/prop-section.js · ★새 문서(상태 D 만 · 섹션(몸 클릭 · 70 과 같은 패널 · 다리 «70,71» 한 덮개 = 70 문서 씀))\n출처 = moveComp 걷기(지디 261226 ④ (가)) · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-special-layout · sec-pin-hidden-row"
 },
 "section-component-73@main": {
  "id": "section-component-73@main",
  "saved": "2026-12-28T13:25:55.912Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fav",
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-d-kind",
    "note": "덧 머리 · 앱 켬 Component 절 kind · 블럭 73 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측) · 머리 끝 칸 end-slot-fav·end-slot-fold"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Favorites"
    },
    "rid": "stk-fav-grid",
    "note": "#stk-fav-grid · js/props/prop-sticker.js:219 · 즐겨찾기 칸 · 머리 «★ 추가» #stk-fav-add(:464) · 덩이째(옛 몸 그대로) · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-preset",
    "rid": "stk-count-presets",
    "note": "#stk-count-presets · js/props/prop-sticker-count.js:133 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-style",
    "rid": "stk-count-style",
    "note": "#stk-count-style · js/props/prop-sticker-count.js:140 · num·alpha·icon · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-ipick",
    "label": "short",
    "lab": "@lbl-icon",
    "rid": "stk-count-glyph",
    "note": "#stk-count-glyph · js/props/prop-sticker-count.js:149 · icon 꼴만 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Choose icon"
    },
    "rid": "stk-count-icon-pick",
    "note": "#stk-count-icon-pick · js/props/prop-sticker-count.js:154 · icon 꼴만 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-seg3",
    "label": "short",
    "lab": "@lbl-shape",
    "rid": "stk-count-shape",
    "note": "#stk-count-shape · js/props/prop-sticker-count.js:157 · circle·square·none · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-d-content",
    "note": "덧 머리 · 앱 켬 Component 절 content · 블럭 73 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-label",
    "rid": "stk-count-label",
    "note": "#stk-count-label · js/props/prop-sticker-count.js:176 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-seg4",
    "label": "short",
    "lab": "@lbl-label-side",
    "rid": "stk-count-label-pos",
    "note": "#stk-count-label-pos · js/props/prop-sticker-count.js:179 · left·right·top·bottom · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측) · catfix: 지디 261228 스티커 G4 S0-3 — «Label position» 짧은 라벨 칸 말줄임 → 앱 글 «Label side»(prop-sticker-count.js:178) + title Label position(labels tip) · 31 cvb-label-pos 는 옛 키"
   },
   {
    "kind": "sec",
    "title": "Marking",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Marking",
    "rid": "sec-d-special-marking",
    "note": "덧 머리 · 앱 켬 Component 절 special:Marking · 블럭 73 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "@lbl-apply-to-section"
    },
    "rid": "stk-count-group",
    "note": "#stk-count-group · js/props/prop-sticker-count.js:213 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-start",
    "val": {
     "0-0": "0"
    },
    "rid": "stk-count-start",
    "note": "#stk-count-start · js/props/prop-sticker-count.js:216 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Renumber"
    },
    "rid": "stk-count-renumber",
    "note": "#stk-count-renumber · js/props/prop-sticker-count.js:222 · D · 8910 표에 없음 · 잃음 0(U403 D4 · 문서 짝 없음 · 앱 6ffa1c85c 실측)"
   }
  ],
  "ids": "Component 절 · 블럭 73 · sticker · js/props/prop-sticker-count.js · ★새 문서(상태 D 만 · 숫자 표시(마킹) 스티커 · prop-sticker.js renderPanel kind·content·special(:463~488))\n출처 = U403 D4 d4b kind·content·special · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-kind · stk-fav-grid · stk-count-presets · stk-count-style · stk-count-glyph · stk-count-icon-pick · stk-count-shape · sec-d-content · stk-count-label · stk-count-label-pos · sec-d-special-marking · stk-count-group · stk-count-start · stk-count-renumber"
 },
 "section-component-74@main": {
  "id": "section-component-74@main",
  "saved": "2026-12-29T13:54:30.011Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-layout",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Layout",
    "rid": "sec-d-special-layout",
    "note": "덧 머리 · 앱 켬 Component 절 special:Layout(moveComp 자리 그대로) · 블럭 74 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Hidden blocks"
    },
    "rid": "sec-pin-hidden-row",
    "note": "#sec-pin-hidden-row(#sec-pin-peek-btn · #sec-pin-off-btn) · js/props/prop-section.js:743 · 다리 frame.js SECTION_EXC layout.comp · 줄째 · D · 8910 표에 없음 · 잃음 0(지디 261226 ④⑤)"
   }
  ],
  "ids": "Component 절 · 블럭 74 · frame · js/props/prop-section.js · ★새 문서(상태 D 만 · 썸네일(유튜브) 섹션 · 같은 SECTION_EXC)\n출처 = moveComp 걷기(지디 261226 ④ (가)) · 생성 tools/mk-component-main.mjs NEW_D · 8910 CTGTB4 Component 줄 0\n줄 이름(rid) = sec-d-special-layout · sec-pin-hidden-row"
 },
 "section-component-annotation@main": {
  "id": "section-component-annotation@main",
  "saved": "2026-12-28T14:12:28.309Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-type",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-type",
    "note": "8910 CTGTB4 sec «kind» · 블럭 annotation · js/props/prop-annotation.js"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-preset",
    "rid": "annot-preset-select",
    "note": "#annot-preset-select · js/props/prop-annotation.js:377 · 8910 annotation#0 kindRow · A · 라벨 앱 화면 글 «Preset»(지디 261225 ①)"
   },
   {
    "kind": "sec",
    "title": "@lbl-content",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "content",
    "rid": "sec-content",
    "note": "8910 CTGTB4 sec «content» · 블럭 annotation · js/props/prop-annotation.js"
   },
   {
    "mol": "mol-seg2",
    "label": "short",
    "lab": "@lbl-label",
    "rid": "annot-label-mode-group",
    "note": "#annot-label-mode-group · js/props/prop-annotation.js:385 · 8910 annotation#1 segRow · A · 라벨 앱 화면 글 «Label»(지디 261225 ①)"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "@lbl-image",
    "rid": "annot-label-img-upload",
    "note": "#annot-label-img-upload · js/props/prop-annotation.js:396 · 8910 annotation#2 imgPickRow · A · 라벨 앱 화면 글 «Image»(지디 261225 ①)"
   },
   {
    "kind": "sec",
    "title": "Label Stroke",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Label Border",
    "rid": "sec-label-stroke",
    "note": "8910 CTGTB4 sec «special:Label Stroke» · 블럭 annotation · js/props/prop-annotation.js"
   },
   {
    "mod": "mod-stroke-sides",
    "label": "none",
    "rid": "annot-lb-on",
    "note": "#annot-lb-on · js/props/prop-annotation.js:? · 8910 annotation#3 stdStroke · A · 그 판 앱 자리 special:Label Border"
   },
   {
    "mod": "mod-stroke-sides",
    "label": "none",
    "rid": "row-4",
    "note": "#(id 없음) · js/props/prop-annotation.js:? · 8910 annotation#4 stdStroke · A · 그 판 앱 자리 special:Label Border"
   },
   {
    "kind": "sec",
    "title": "@lbl-endpoints",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Endpoints",
    "rid": "sec-endpoints",
    "note": "8910 CTGTB4 sec «special:Endpoints» · 블럭 annotation · js/props/prop-annotation.js"
   },
   {
    "mol": "mol-ipick",
    "label": "short",
    "lab": "@lbl-shape",
    "rid": "annot-shape-group",
    "note": "#annot-shape-group · js/props/prop-annotation.js:485 · 8910 annotation#5 iconGroup · A · 라벨 앱 화면 글 «Shape»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-size",
    "val": {
     "0-0": "0"
    },
    "rid": "annot-anchor-size-num",
    "note": "#annot-anchor-size-num · js/props/prop-annotation.js:489 · 8910 annotation#6 slotNumber · A · 라벨 앱 화면 글 «Size»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-rotation",
    "val": {
     "0-0": "0"
    },
    "rid": "annot-anchor-rot-num",
    "note": "#annot-anchor-rot-num · js/props/prop-annotation.js:491 · 8910 annotation#7 slotNumber · A · 끝 칸 end-slot-reset(CTGTB4 끝 슬롯 ↺) · 라벨 앱 화면 글 «Rotation»(지디 261225 ①)",
    "end": "end-slot-reset"
   },
   {
    "kind": "sec",
    "title": "@lbl-label-offset",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Label Offset",
    "rid": "sec-label-offset",
    "note": "8910 CTGTB4 sec «special:Label Offset» · 블럭 annotation · js/props/prop-annotation.js"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-x",
    "val": {
     "0-0": "0"
    },
    "rid": "annot-label-dx",
    "note": "#annot-label-dx · js/props/prop-annotation.js:496 · 8910 annotation#8 slotNumber · A · 라벨 앱 화면 글 «X»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-y",
    "val": {
     "0-0": "0"
    },
    "rid": "annot-label-dy",
    "note": "#annot-label-dy · js/props/prop-annotation.js:497 · 8910 annotation#9 slotNumber · A · 라벨 앱 화면 글 «Y»(지디 261225 ①)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Annot label reset"
    },
    "rid": "annot-label-reset",
    "note": "#annot-label-reset · js/props/prop-annotation.js:498 · 8910 annotation#10 action · A"
   }
  ],
  "ids": "Component 절 · 블럭 annotation · sticker · js/props/prop-annotation.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-type · annot-preset-select · sec-content · annot-label-mode-group · annot-label-img-upload · sec-label-stroke · annot-lb-on · row-4 · sec-endpoints · annot-shape-group · annot-anchor-size-num · annot-anchor-rot-num · sec-label-offset · annot-label-dx · annot-label-dy · annot-label-reset"
 },
 "section-component-ng@main": {
  "id": "section-component-ng@main",
  "saved": "2026-12-29T13:54:30.011Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-grid",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Grid",
    "rid": "sec-grid",
    "note": "8910 CTGTB4 sec «special:Grid» · 블럭 ng · js/props/prop-frame.js"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Grid bbg"
    },
    "rid": "ss-grid-bbg-toggle",
    "note": "#ss-grid-bbg-toggle · js/props/prop-frame.js:454 · 8910 ng#0 action · A"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Grid bbg off"
    },
    "rid": "ss-grid-bbg-off",
    "note": "#ss-grid-bbg-off · js/props/prop-frame.js:446 · 8910 ng#1 action · A"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Grid merge"
    },
    "rid": "ss-grid-merge-range",
    "note": "#ss-grid-merge-range · js/props/prop-frame.js:455 · 8910 ng#2 action · A"
   },
   {
    "mol": "mol-text",
    "label": "short",
    "lab": "@lbl-column-ratio",
    "rid": "ss-grid-ratio",
    "note": "#ss-grid-ratio · js/props/prop-frame.js:457 · 8910 ng#3 textField · A · 라벨 앱 화면 글 «Column ratio»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-row-height",
    "val": {
     "0-0": "0"
    },
    "rid": "ss-grid-rowh-0",
    "note": "#ss-grid-rowh-0 · js/props/prop-frame.js:~461 · 8910 ng#4 slotNumber · A · 라벨 앱 화면 글 «Row height»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-row-n-height",
    "val": {
     "0-0": "0"
    },
    "rid": "ss-grid-band-rowh",
    "note": "#ss-grid-band-rowh · js/props/prop-frame.js:438 · 8910 ng#5 slotNumber · A · 라벨 앱 화면 글 «Row N height»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-column-n-ratio",
    "val": {
     "0-0": "0"
    },
    "rid": "ss-grid-band-colw",
    "note": "#ss-grid-band-colw · js/props/prop-frame.js:435 · 8910 ng#6 slotNumber · A · 라벨 앱 화면 글 «Column N ratio»(지디 261225 ①)"
   },
   {
    "kind": "sec",
    "title": "@lbl-cell-lines",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Cell Lines",
    "rid": "sec-cell-lines",
    "note": "8910 CTGTB4 sec «special:Cell Lines» · 블럭 ng · js/props/prop-frame.js"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-cell-border",
    "val": {
     "0-0": "0"
    },
    "rid": "ss-gl-box-w",
    "note": "#ss-gl-box-w · js/props/prop-frame.js:895 · 8910 ng#7 slotNumber · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Cell border»(지디 261225 ①)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-border-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "ss-gl-box-color",
    "note": "#ss-gl-box-color · js/props/prop-frame.js:895 · 8910 ng#8 colorRow · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Border color»(지디 261225 ①)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-border-style",
    "rid": "ss-gl-box-style",
    "note": "#ss-gl-box-style · js/props/prop-frame.js:895 · 8910 ng#9 segRow · A · 그 판 앱 자리 special:Grid · catfix: 앱 select 하나(prop-frame.js:422 sty · seg2 아님 · e5 칸 빠짐 :0-1 · 탑-b 261227) · 라벨 앱 화면 글 «Border style»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-column-inset",
    "val": {
     "0-0": "0"
    },
    "rid": "ss-gl-col-inset",
    "note": "#ss-gl-col-inset · js/props/prop-frame.js:? · 8910 ng#10 slotNumber · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Column inset»(지디 261225 ①)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "@lbl-top"
    },
    "rid": "ss-gl-outer-s0",
    "note": "#ss-gl-outer-s0 · js/props/prop-frame.js:~429 · 8910 ng#11 checkRow · A · 그 판 앱 자리 special:Grid · catfix: 면 체크 글 = 앱 Top(prop-frame.js:429 · B1 지디 261227)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-column-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "ss-gl-col-w",
    "note": "#ss-gl-col-w · js/props/prop-frame.js:? · 8910 ng#25 slotNumber · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Column gap»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-row-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "ss-gl-row-w",
    "note": "#ss-gl-row-w · js/props/prop-frame.js:? · 8910 ng#26 slotNumber · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Row gap»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-outer-border",
    "val": {
     "0-0": "0"
    },
    "rid": "ss-gl-outer-w",
    "note": "#ss-gl-outer-w · js/props/prop-frame.js:896 · 8910 ng#27 slotNumber · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Outer border»(지디 261225 ①)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-outer-style",
    "rid": "ss-gl-outer-style",
    "note": "#ss-gl-outer-style · js/props/prop-frame.js:896 · 8910 ng#28 segRow · A · 그 판 앱 자리 special:Grid · catfix: 앱 select 하나(prop-frame.js:422 sty) · 라벨 앱 화면 글 «Outer style»(지디 261225 ①)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-column-span",
    "rid": "ss-gl-col-span",
    "note": "#ss-gl-col-span · js/props/prop-frame.js:? · 8910 ng#29 segRow · A · 그 판 앱 자리 special:Grid · catfix: 앱 select 하나(prop-frame.js:423 rule) · 라벨 앱 화면 글 «Column span»(지디 261225 ①)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-row-span",
    "rid": "ss-gl-row-span",
    "note": "#ss-gl-row-span · js/props/prop-frame.js:? · 8910 ng#30 segRow · A · 그 판 앱 자리 special:Grid · catfix: 앱 select 하나(prop-frame.js:423 rule) · 라벨 앱 화면 글 «Row span»(지디 261225 ①)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-row-inset",
    "val": {
     "0-0": "0"
    },
    "rid": "ss-gl-row-inset",
    "note": "#ss-gl-row-inset · js/props/prop-frame.js:? · 8910 ng#31 slotNumber · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Row inset»(지디 261225 ①)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "@lbl-right"
    },
    "rid": "ss-gl-outer-s1",
    "note": "#ss-gl-outer-s1 · js/props/prop-frame.js:~429 · 8910 ng#32 checkRow · A · 그 판 앱 자리 special:Grid · catfix: 면 체크 글 = 앱 Right(prop-frame.js:429 · B1 지디 261227)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "@lbl-bottom"
    },
    "rid": "ss-gl-outer-s2",
    "note": "#ss-gl-outer-s2 · js/props/prop-frame.js:~429 · 8910 ng#33 checkRow · A · 그 판 앱 자리 special:Grid · catfix: 면 체크 글 = 앱 Bottom(prop-frame.js:429 · B1 지디 261227)"
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "@lbl-left"
    },
    "rid": "ss-gl-outer-s3",
    "note": "#ss-gl-outer-s3 · js/props/prop-frame.js:~429 · 8910 ng#34 checkRow · A · 그 판 앱 자리 special:Grid · catfix: 면 체크 글 = 앱 Left(prop-frame.js:429 · B1 지디 261227)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-column-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "ss-gl-col-color",
    "note": "#ss-gl-col-color · js/props/prop-frame.js:? · 8910 ng#36 colorRow · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Column color»(지디 261225 ①)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-row-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "ss-gl-row-color",
    "note": "#ss-gl-row-color · js/props/prop-frame.js:? · 8910 ng#37 colorRow · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Row color»(지디 261225 ①)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-outer-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "ss-gl-outer-color",
    "note": "#ss-gl-outer-color · js/props/prop-frame.js:896 · 8910 ng#38 colorRow · A · 그 판 앱 자리 special:Grid · 라벨 앱 화면 글 «Outer color»(지디 261225 ①)"
   },
   {
    "kind": "sec",
    "title": "@lbl-fill",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Background",
    "rid": "sec-fill",
    "note": "8910 CTGTB4 sec «special:Fill» · 블럭 ng · js/props/prop-frame.js"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-background-opacity",
    "val": {
     "0-0": "0"
    },
    "rid": "ss-bgopa-num",
    "note": "#ss-bgopa-num · js/props/prop-frame.js:617 · 8910 ng#12 slotNumber · A · 그 판 앱 자리 special:Background · catfix: decide 56-1·56-5(현빈 지정 글 «Background opacity» · 글 줄임 ⛔ · g1/t3-decide.md:23·:27) — 짧은 옆 라벨 «Opacity» → 줄 위 라벨(잘림 0 · 이 줄만 폭 auto 받음) · 지디 261229"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-size",
    "rid": "ss-bg-size",
    "note": "#ss-bg-size · js/props/prop-frame.js:626 · 8910 ng#13 dropdown · A · 그 판 앱 자리 special:Background · 라벨 앱 화면 글 «Size»(지디 261225 ①)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Bg pos"
    },
    "rid": "ss-bg-pos-btn",
    "note": "#ss-bg-pos-btn · js/props/prop-frame.js:633 · 8910 ng#14 action · A · 그 판 앱 자리 special:Background"
   }
  ],
  "ids": "Component 절 · 블럭 ng · frame · js/props/prop-frame.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-grid · ss-grid-bbg-toggle · ss-grid-bbg-off · ss-grid-merge-range · ss-grid-ratio · ss-grid-rowh-0 · ss-grid-band-rowh · ss-grid-band-colw · sec-cell-lines · ss-gl-box-w · ss-gl-box-color · ss-gl-box-style · ss-gl-col-inset · ss-gl-outer-s0 · ss-gl-col-w · ss-gl-row-w · ss-gl-outer-w · ss-gl-outer-style · ss-gl-col-span · ss-gl-row-span · ss-gl-row-inset · ss-gl-outer-s1 · ss-gl-outer-s2 · ss-gl-outer-s3 · ss-gl-col-color · ss-gl-row-color · ss-gl-outer-color · sec-fill · ss-bgopa-num · ss-bg-size · ss-bg-pos-btn\n뺀 줄 = ss-grid-rowh-1(앱 prop-frame.js:461 = 한 줄 «Row height» 의 둘째 칸(행마다 칸 · 줄 라벨 하나) → 따로 줄 아님 · 다리 rowh-0 칸이 행 칸 다 실음(지디 261227 라벨 판 B))",
  "dropped": [
   {
    "rid": "ss-grid-rowh-1",
    "id": "ss-grid-rowh-1",
    "st": "A",
    "why": "앱 prop-frame.js:461 = 한 줄 «Row height» 의 둘째 칸(행마다 칸 · 줄 라벨 하나) → 따로 줄 아님 · 다리 rowh-0 칸이 행 칸 다 실음(지디 261227 라벨 판 B)"
   }
  ]
 },
 "section-component-ngc@main": {
  "id": "section-component-ngc@main",
  "saved": "2026-12-29T13:54:30.011Z",
  "rows": [
   {
    "kind": "sec",
    "title": "@lbl-cell",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "kind",
    "rid": "sec-cell",
    "note": "8910 CTGTB4 sec «special:Cell» · 블럭 ngc · js/props/prop-frame.js"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "Gcell at"
    },
    "rid": "ss-gcell-at",
    "note": "#ss-gcell-at · js/props/prop-frame.js:471 · 8910 ngc#0 readout · A · 그 판 앱 자리 kind"
   },
   {
    "mol": "mol-btn3",
    "label": "none",
    "val": {
     "0-0": "Gcell merge right"
    },
    "rid": "ss-gcell-merge-right",
    "note": "#ss-gcell-merge-right · js/props/prop-frame.js:475 · 8910 ngc#1 action · A · 그 판 앱 자리 kind · catfix: 앱 단추 셋 한 줄(frame-catfix)"
   },
   {
    "kind": "sec",
    "title": "@lbl-fill",
    "end": false,
    "endPart": "",
    "ends": [
     "end-slot-fold"
    ],
    "fill": {},
    "state": "special:Background",
    "rid": "sec-fill",
    "note": "8910 CTGTB4 sec «special:Fill» · 블럭 ngc · js/props/prop-frame.js"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-background-opacity",
    "val": {
     "0-0": "0"
    },
    "rid": "ss-bgopa-num",
    "note": "#ss-bgopa-num · js/props/prop-frame.js:617 · 8910 ngc#2 slotNumber · A · 그 판 앱 자리 special:Background · catfix: decide 56-1·56-5(현빈 지정 글 «Background opacity» · 글 줄임 ⛔ · g1/t3-decide.md:23·:27) — 짧은 옆 라벨 «Opacity» → 줄 위 라벨(잘림 0 · 이 줄만 폭 auto 받음) · 지디 261229"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-size",
    "rid": "ss-bg-size",
    "note": "#ss-bg-size · js/props/prop-frame.js:626 · 8910 ngc#3 dropdown · A · 그 판 앱 자리 special:Background · 라벨 앱 화면 글 «Size»(지디 261225 ①)"
   },
   {
    "mol": "mol-btn",
    "label": "none",
    "val": {
     "0-0": "Bg pos"
    },
    "rid": "ss-bg-pos-btn",
    "note": "#ss-bg-pos-btn · js/props/prop-frame.js:633 · 8910 ngc#4 action · A · 그 판 앱 자리 special:Background"
   }
  ],
  "ids": "Component 절 · 블럭 ngc · frame · js/props/prop-frame.js\n출처 = PLAN-ctab-import-261225 부록(8910 CTGTB4 component_v2.6-target) · 생성 tools/mk-component-main.mjs · 줄 rid = 앱 첫 id · 라벨 글 = id 에서 기계로(검수 대기)\n줄 이름(rid) = sec-cell · ss-gcell-at · ss-gcell-merge-right · sec-fill · ss-bgopa-num · ss-bg-size · ss-bg-pos-btn"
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
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-target",
    "val": {
     "0-0": "All sheets"
    },
    "rid": "crt-fx-target",
    "only": [
     "41"
    ]
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "@lbl-rotation-tilt"
    },
    "rid": "crt-fx-tf",
    "only": [
     "41"
    ],
    "note": "열개 칸 걷음 = 여닫을 몸 0(38 mdl-fx-deco 선례 · 지디 261227 ask)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-rotation",
    "val": {
     "0-0": "0"
    },
    "rid": "crt-fx-rot",
    "only": [
     "41"
    ]
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-tilt",
    "val": {
     "0-0": "0"
    },
    "rid": "crt-fx-tilt",
    "only": [
     "41"
    ]
   },
   {
    "mod": "mod-effects",
    "label": "none",
    "rid": "effects",
    "not": [
     "12",
     "21",
     "32",
     "38",
     "41",
     "50",
     "57",
     "58",
     "68"
    ],
    "note": "not 32·38·41·50·57·58·68(지디 261227 B34 A1 (가) · 그 앱엔 효과 목록 없음 = 막힌 ＋ 머리뿐 fxAddOffHTML · 그림자는 shadow-preset 줄)"
   },
   {
    "mol": "mol-fxrow",
    "label": "none",
    "val": {
     "0-1": "@lbl-zoom-effect"
    },
    "rid": "zm-fx-zoom",
    "only": [
     "68"
    ],
    "note": "#zm-fx-zoom 덩이째(⚙ 접기 + 몸 Spread·Color·Max opacity·Curve · 접기가 몸을 여닫아 줄로 안 뗌) · js/props/prop-zoom.js(지디 261230 G1)"
   },
   {
    "mol": "mol-seg1",
    "label": "none",
    "val": {
     "0-0": "None|Soft|Strong"
    },
    "rid": "shadow-preset",
    "only": [
     "32",
     "38",
     "41",
     "50",
     "57",
     "58",
     "68"
    ],
    "note": "그림자 3단(판정 4 (가)) — mod-effects Drop shadow 카드 안에서 꺼냄(지디 261227 B34 A1 (가) 문서 먼저) · 앱에 있는 곳만: 32 원 그래프(prop-graph.js:576) · 38 모달 · 41 인증서(prop-cert.js:92) · 50 이너카드 · 57·58 목업 · 68 줌 · 405 시안이 넓히면 그때 넓힘 · 라벨 칸 없이 전폭(label none · 8910 «Shadow» 머리 아래 단추 묶음 전폭 · 단추 29→47 Strong 잘림 0 · 지디 261227 (ㄴ) · 대성 대조·srv 잼)"
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "@lbl-decoration"
    },
    "rid": "mdl-fx-deco",
    "only": [
     "38"
    ],
    "note": "열개 칸(0-0) 걷음 = 꼬리·테이프가 제 줄로 옮긴 뒤 빈 칸(지디 261227 frame 판 3) · 라벨만"
   },
   {
    "mol": "mol-seg1",
    "label": "top",
    "lab": "@lbl-tail",
    "val": {
     "0-0": "None|Left|Right"
    },
    "rid": "mdl-deco-tail",
    "only": [
     "38"
    ]
   },
   {
    "mol": "mol-seg1",
    "label": "top",
    "lab": "@lbl-tape",
    "val": {
     "0-0": "None|Left|Center|Right"
    },
    "rid": "mdl-deco-tape",
    "only": [
     "38"
    ]
   }
  ],
  "ids": "8910 Effects v1.13 꼴(#15 · 261222)\n설명 · 줄 = 라벨 중립 분자 + 라벨(현빈 261222 넓힘 · 그림 같음 확인) · 분자로 못 바꾼 줄 = 옛 꼴 그대로 · 라벨 = 낱말 변수 @lbl-…(labels.json · 한/영 · 261222) · 줄 = 원자·분자·모듈 임포트 · 없는 것 = 빈칸(스켈레톤 · 261223)\n절 «Effects» · 끝=end-slot-fold@main(머리 ＋ 없음 = effects_v1.5 뒤)\n모듈 mod-effects@main · 라벨 없음\n프리셋(판정 4 (가) · 261223) = mod-effects Drop shadow 카드 «@lbl-preset» 줄(mol-seg1 · rid shadow-preset) None·Soft·Strong · 값 표 X·Y·블러·퍼짐·불투명도 = None 없음 · Soft 0·20·60·0·25% · Strong 0·30·80·0·55%(모달·목업·줌) · 이너카드 Soft 0·4·16·0·8% Strong 0·8·32·0·18% · 인증서 Soft 0·6·18·0·18% Strong 0·14·32·0·32%\n줄 이름(rid · 앱 다리 열쇠 · 바뀌지 않음 · 261223) = head · effects\nonly 줄(U403 D3 · 지디 판 1 · 블럭 하나 칸) = crt-fx-target · crt-fx-tf · crt-fx-rot · crt-fx-tilt[41] · mdl-fx-deco · mdl-deco-tail · mdl-deco-tape[38]\n261230(지디 G1) zm-fx-zoom[68]"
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
    "rid": "format",
    "not": [
     "ng"
    ]
   },
   {
    "mol": "mol-sbtn",
    "label": "none",
    "val": {
     "0-0": "@lbl-export-section"
    },
    "rid": "export-section",
    "not": [
     "ng"
    ]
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
     "end-slot-overlay",
     "end-slot-checker",
     "end-slot-fold"
    ],
    "fill": {},
    "rid": "head",
    "endNot": {
     "end-slot-checker": [
      "01",
      "02",
      "03",
      "04",
      "05",
      "06",
      "07",
      "08",
      "09",
      "10",
      "11",
      "12",
      "13",
      "20",
      "21",
      "22",
      "25",
      "26",
      "27",
      "29",
      "30",
      "31",
      "32",
      "35",
      "36",
      "37",
      "38",
      "43",
      "44",
      "45",
      "47",
      "50",
      "55",
      "59",
      "60",
      "61",
      "63",
      "64",
      "65",
      "67",
      "68",
      "69",
      "69m",
      "73",
      "x:showAnnotationProperties",
      "x:showTableCellProperties"
     ],
     "end-slot-fold": [
      "59",
      "60",
      "61",
      "63",
      "64",
      "65",
      "73",
      "x:showAnnotationProperties"
     ]
    },
    "endOnly": {
     "end-slot-overlay": [
      "14",
      "15",
      "16",
      "17",
      "18",
      "19"
     ]
    }
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-color",
    "rid": "color",
    "end": "end-slot-eye",
    "note": "끝 칸 end-slot-eye = 칠 겹 켬/끔(지디 판 3 · 261227 · R1-010 · 30 블럭 01~19 21 28 32 38 43 47 48 69 70 71 74 같은 꼴) · 앱 − (fill-remove) 걷음 — «채움 없애기» = 눈 끔 · 36 도 − 걷음(지디 261229 챗 판 (마) · 두 말풍선 색 = 늘 있는 칠)",
    "not": [
     "01",
     "02",
     "03",
     "04",
     "05",
     "06",
     "07",
     "08",
     "09",
     "10",
     "11",
     "12",
     "13",
     "43",
     "x:showTableCellProperties"
    ],
    "endNot": [
     "29",
     "67",
     "69",
     "69m",
     "59",
     "61",
     "63",
     "64",
     "65",
     "73"
    ]
   },
   {
    "mod": "mod-gradient",
    "label": "none",
    "rid": "grad-stops",
    "note": "그라데이션 스톱 줄(% · − · ＋ 중간색 추가) · R1-198 · 67 · 스톱 − 는 모듈 안(겹 − 아님)",
    "not": [
     "01",
     "02",
     "03",
     "04",
     "05",
     "06",
     "07",
     "08",
     "09",
     "10",
     "11",
     "12",
     "13",
     "14",
     "15",
     "16",
     "17",
     "18",
     "19",
     "20",
     "21",
     "22",
     "25",
     "26",
     "27",
     "28",
     "29",
     "30",
     "31",
     "32",
     "35",
     "36",
     "37",
     "38",
     "39",
     "43",
     "44",
     "45",
     "46",
     "47",
     "48",
     "50",
     "55",
     "68",
     "69",
     "70",
     "71",
     "74",
     "ng",
     "ngc",
     "59",
     "60",
     "61",
     "63",
     "64",
     "65",
     "73",
     "x:showAnnotationProperties",
     "69m",
     "x:showTableCellProperties"
    ]
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-direction",
    "rid": "grad-direction",
    "note": "#grad-direction · js/props/prop-gradient.js:82 · Component 에서 옮김(지디 261229 ⑩)",
    "only": [
     "67"
    ]
   },
   {
    "mol": "mol-seg4",
    "label": "short",
    "lab": "@lbl-gradient",
    "rid": "card-grad-dir",
    "only": [
     "31"
    ],
    "note": "어둠 그라데이션 프리셋 ↓ ↑ ⇊ Even(.cvb-grad-preset) · js/props/prop-simple-card.js:541 ui-fill-slot card-overlay · R1-135 다블 · 지디 판 1 only"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-darkness",
    "rid": "card-grad-op",
    "only": [
     "31"
    ],
    "note": "#cvb-grad-op-slider/-number · js/props/prop-simple-card.js:541 ui-fill-slot card-overlay · R1-135 다블"
   },
   {
    "mol": "mol-slider",
    "label": "short",
    "lab": "@lbl-gradient-start",
    "rid": "card-grad-stop",
    "only": [
     "31"
    ],
    "note": "#cvb-grad-stop-slider/-number(선형일 때만) · js/props/prop-simple-card.js:541 ui-fill-slot card-overlay · R1-135 다블"
   },
   {
    "mol": "mol-fill",
    "label": "short",
    "lab": "@lbl-text",
    "rid": "color-text",
    "not": [
     "09",
     "14",
     "15",
     "16",
     "17",
     "18",
     "19",
     "20",
     "21",
     "22",
     "25",
     "26",
     "27",
     "28",
     "31",
     "35",
     "36",
     "39",
     "40",
     "41",
     "44",
     "45",
     "47",
     "48",
     "49",
     "50",
     "51",
     "52",
     "53",
     "54",
     "67",
     "69",
     "70",
     "71",
     "74",
     "ng",
     "ngc",
     "61",
     "63",
     "64",
     "65",
     "x:showAnnotationProperties",
     "69m"
    ],
    "end": "end-slot-eye",
    "endNot": [
     "29",
     "37",
     "38",
     "55",
     "68",
     "59",
     "60",
     "73"
    ],
    "note": "끝 칸 눈 = mol-fill 그대로(이름만 적음 · endNot 먹게) · endNot 29·37·55 칸 글자색 숨기기 없음(chart.js:45) · 38 모달 글자색 눈 늘 막힘(frame.js:164) · 68 줌 글자색 눈 없음(prop-zoom.js:186-189) · e3×d91 261227 · 둘째 끝 칸 end2 = end-slot-remove(32 graph 만 · 글자색 «Remove fill» 산 − · 지디 261229 A2 (가) Figma/8910 Fill 줄 눈·− 나란히)",
    "end2": "end-slot-remove",
    "end2Only": [
     "32"
    ]
   },
   {
    "mol": "mol-fill",
    "label": "short",
    "lab": "@lbl-background",
    "rid": "color-bg",
    "not": [
     "01",
     "02",
     "03",
     "04",
     "05",
     "07",
     "08",
     "10",
     "12",
     "13",
     "14",
     "15",
     "16",
     "17",
     "18",
     "19",
     "20",
     "21",
     "22",
     "25",
     "26",
     "27",
     "28",
     "31",
     "32",
     "35",
     "36",
     "38",
     "39",
     "40",
     "41",
     "44",
     "45",
     "47",
     "48",
     "49",
     "50",
     "51",
     "52",
     "53",
     "54",
     "67",
     "68",
     "69",
     "70",
     "71",
     "74",
     "ng",
     "ngc",
     "59",
     "60",
     "61",
     "63",
     "64",
     "65",
     "73",
     "x:showAnnotationProperties",
     "69m"
    ],
    "end": "end-slot-eye",
    "endNot": [
     "43"
    ],
    "note": "끝 칸 눈 = mol-fill 그대로 · endNot 43 칸 채움 눈 늘 막힘(bridge/card.js 43 note) · e3×d91 261227"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-color",
    "rid": "part-color",
    "note": "부위 색 줄 — 짧은 라벨 = 부위 이름(앱 글 · 블럭마다 다름) · R1-138·139(32 바 색상·격자선 색) · R1-149(35 배지 배경) · R1-156(36 Right fill) · R1-183~186(46 칸 채움·가운데 배경·가운데 글자·라벨 색) · 한 꼴 9 자리 · R1-207(69m 둘째 색부터 · 지디 261227 판 ① = 한 집 Fill · Selection 은 모아 보기)",
    "not": [
     "01",
     "02",
     "03",
     "04",
     "05",
     "06",
     "07",
     "08",
     "09",
     "10",
     "11",
     "12",
     "13",
     "14",
     "15",
     "16",
     "17",
     "18",
     "19",
     "20",
     "21",
     "22",
     "26",
     "28",
     "29",
     "30",
     "31",
     "32",
     "37",
     "39",
     "43",
     "44",
     "45",
     "46",
     "47",
     "48",
     "50",
     "55",
     "67",
     "68",
     "69",
     "70",
     "71",
     "74",
     "ng",
     "ngc",
     "59",
     "60",
     "61",
     "63",
     "64",
     "65",
     "73",
     "x:showAnnotationProperties",
     "x:showTableCellProperties"
    ]
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-bar-color",
    "rid": "grb-bar-color",
    "only": [
     "32"
    ],
    "note": "지디 261227 ⓔ5 — part-color 한 줄 → 부위마다 한 줄(비율 지킴) · #grb-bar · prop-graph.js:550·559 · 앱 글 = 바 색상(bar)·선 색상(line)·색상 A(pair) — 라벨 L 파에서 판"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-color-b",
    "rid": "grb-bar2-color",
    "only": [
     "32"
    ],
    "note": "지디 261227 ⓔ5 — part-color 한 줄 → 부위마다 한 줄(비율 지킴) · #grb-bar2 · prop-graph.js:554 · pair 때만"
   },
   {
    "mol": "mol-check",
    "val": {
     "0-0": "@lbl-fill-area"
    },
    "rid": "grb-fillarea-toggle",
    "only": [
     "32"
    ],
    "note": "지디 261227 ⓔ5 — part-color 한 줄 → 부위마다 한 줄(비율 지킴) · prop-graph.js:562 · line 때만"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-area-color",
    "rid": "grb-area-color",
    "only": [
     "32"
    ],
    "note": "지디 261227 ⓔ5 — part-color 한 줄 → 부위마다 한 줄(비율 지킴) · #grb-fill · prop-graph.js:565 · 면 채우기 켬 때"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-area-opacity",
    "val": {
     "0-0": "0"
    },
    "rid": "grb-area-opacity",
    "only": [
     "32"
    ],
    "note": "지디 261227 ⓔ5 — part-color 한 줄 → 부위마다 한 줄(비율 지킴) · prop-graph.js:568 · 면 채우기 켬 때"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-grid-line-color",
    "rid": "grb-grid-color",
    "only": [
     "32"
    ],
    "note": "지디 261227 ⓔ5 — part-color 한 줄 → 부위마다 한 줄(비율 지킴) · #grb-grid · prop-graph.js:59 · bar-v 때만"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-cell-fill",
    "rid": "rdl-cellfill-color",
    "only": [
     "46"
    ],
    "note": "지디 261227 ⓔ5 — part-color 한 줄 → 부위마다 한 줄(비율 지킴) · prop-radial.js:254 · 칸 꼴 때(점 꼴이면 점 색)"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-dot-color",
    "rid": "rdl-dot-color",
    "only": [
     "46"
    ],
    "note": "지디 261227 ⓔ5 — part-color 한 줄 → 부위마다 한 줄(비율 지킴) · prop-radial.js:254 · 점 꼴 때"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-center-bg",
    "rid": "rdl-center-bg",
    "only": [
     "46"
    ],
    "note": "지디 261227 ⓔ5 — part-color 한 줄 → 부위마다 한 줄(비율 지킴) · prop-radial.js:256"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-center-text",
    "rid": "rdl-center-text",
    "only": [
     "46"
    ],
    "note": "지디 261227 ⓔ5 — part-color 한 줄 → 부위마다 한 줄(비율 지킴) · prop-radial.js:257"
   },
   {
    "mol": "mol-img",
    "label": "short",
    "lab": "@lbl-image",
    "rid": "bg-img",
    "only": [
     "38"
    ],
    "note": "#mdl-bg-img-btn(이미지 선택) · 끝 칸 end-slot-img-del = #mdl-bg-img-clear · js/props/prop-modal.js:252 ui-fill-slot bg-image · R1-160 다블 · 지디 판 1 only · 39 = ss-bg-img-btn/-input/-empty(CTGTB4 39 fill · 지디 261227) · 39 뺌(지디 261227 · 39 그림 = Fill 색 고르개 그림 탭 · 한 기능 한 집)"
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "Opacity",
    "rid": "bg-opa",
    "only": [
     "39"
    ],
    "note": "#ss-bgopa-num 배경 투명도 · CTGTB4 39 fill · prop-frame.js:616 _std28 · 지디 261227 39 Background 판 ⓐ(Design Fill 자리 · 잃음 0)"
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-size",
    "rid": "bg-size",
    "only": [
     "39"
    ],
    "note": "#ss-bg-size 배경 크기 · CTGTB4 39 fill · 지디 261227 ⓐ"
   },
   {
    "mol": "mol-btn",
    "label": "short",
    "lab": "Position",
    "rid": "bg-pos",
    "only": [
     "39"
    ],
    "note": "#ss-bg-pos-btn 배경 위치 · CTGTB4 39 fill · 지디 261227 ⓐ"
   },
   {
    "mol": "mol-cvar",
    "label": "none",
    "rid": "cvar",
    "not": [
     "09",
     "14",
     "15",
     "16",
     "17",
     "18",
     "19",
     "20",
     "21",
     "22",
     "25",
     "26",
     "27",
     "31",
     "32",
     "35",
     "36",
     "40",
     "43",
     "47",
     "49",
     "50",
     "51",
     "52",
     "53",
     "57",
     "58",
     "67",
     "68",
     "69",
     "69m",
     "x:slideCell",
     "59",
     "60",
     "61",
     "63",
     "64",
     "65",
     "73",
     "x:showAnnotationProperties",
     "x:showTableCellProperties"
    ]
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-effects",
    "rid": "bg-effects",
    "note": "배경 효과 고르기(− · 메시 그라데이션 · 노트 무늬 · 파티클) · R1-094 · 70 71 74 · 고른 뒤 몸 = mod-bg-mesh·mod-bg-note·mod-bg-particles",
    "not": [
     "01",
     "02",
     "03",
     "04",
     "05",
     "06",
     "07",
     "08",
     "09",
     "10",
     "11",
     "12",
     "13",
     "14",
     "15",
     "16",
     "17",
     "18",
     "19",
     "20",
     "21",
     "22",
     "25",
     "26",
     "27",
     "28",
     "29",
     "30",
     "31",
     "32",
     "35",
     "36",
     "37",
     "38",
     "39",
     "43",
     "44",
     "45",
     "46",
     "47",
     "48",
     "50",
     "55",
     "67",
     "68",
     "69",
     "ng",
     "ngc",
     "59",
     "60",
     "61",
     "63",
     "64",
     "65",
     "73",
     "x:showAnnotationProperties",
     "69m",
     "x:showTableCellProperties"
    ]
   }
  ],
  "ids": "절 «Fill» · 끝=end-slot-checker@main,end-slot-fold@main\n설명 · 출처 = 현빈 파일럿 Fill 꼴(8910 fill 끝 판과 다를 수 있음) · 결정 = 절 = 토글식 · 머리 끝 Darken checker + 접기 · 줄 = 라벨 중립 분자 + 라벨(파일럿) · 앱과 다른 점 = 앱 Fill 은 색 줄이 칠 겹마다(눈·−) · 빈칸 = 겹 더하기 ＋ · 줄 = 라벨 중립 분자 + 라벨(현빈 261222 넓힘 · 그림 같음 확인) · 라벨 = 낱말 변수 @lbl-…(labels.json · 한/영 · 261222)\n분자 mol-color@main(색 칸 한 줄) · 짧은 라벨 «Color»\n분자 mol-cvar@main(색 변수 칩 · 원자 ctrl-color-var-chips) · 라벨 없음 · 261223\n분자 mol-fill@main(pat-b-4 꼴 · 짧은 라벨 + 색 칸 «3B82F6 80» + 끝 end-slot-eye) · 라벨 «Text»·«Background» · 판정 2 (고쳐 씀 · 현빈 261223) 반영 중 · 시험 전 · 이 두 줄은 Fill 이 블럭 칠이 아닌 블럭(표·태그·그래프·표 칸)만 그림 · 보통 블럭은 기본 color 줄만\n줄 이름(rid · 앱 다리 열쇠 · 바뀌지 않음 · 261223) = head · color · color-text · color-bg · cvar\n261227 u403-d2 · 지디 판 3 = color 줄 끝 end-slot-eye(− 걷음) · 새 줄 grad-stops(mod-gradient · color 뒤) · part-color(mol-color · color-bg 뒤 · 부위 색) · bg-effects(mol-select · cvar 뒤)\nonly 줄(규약 a43662b) = card-grad-dir·card-grad-op·card-grad-stop [31] · bg-img [38]\n줄 이름(rid) = head · color · grad-stops · card-grad-dir · card-grad-op · card-grad-stop · color-text · color-bg · part-color · bg-img · cvar · bg-effects\n261229 ⑩(지디) 옮겨 온 줄 = grad-direction[67]"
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
    "rid": "create-gif",
    "not": [
     "09",
     "39"
    ]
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
    "rid": "head",
    "endNot": {
     "end-slot-fold": [
      "72"
     ]
    }
   },
   {
    "mol": "mol-lalign",
    "label": "top",
    "lab": "@lbl-alignment",
    "end": "end-slot-align-text",
    "rid": "alignment",
    "only": [
     "70",
     "71",
     "74"
    ],
    "note": "섹션 자식 정렬(sec-align-group · prop-section.js:749-754 · 끝 칸 Also align text _helpers.js:443) · 산 칸 · 지디 261227 frame 판 2)"
   },
   {
    "mol": "mol-wh",
    "label": "top",
    "lab": "@lbl-dimensions",
    "end": "end-slot-pin",
    "rid": "dimensions",
    "endNot": [
     "09",
     "14",
     "15",
     "16",
     "17",
     "18",
     "19",
     "20",
     "21",
     "28",
     "38",
     "39",
     "47",
     "48",
     "57",
     "58",
     "67",
     "69",
     "69m",
     "72",
     "x:slideCell",
     "60"
    ],
    "not": [
     "12",
     "29",
     "35",
     "37",
     "41",
     "43",
     "49",
     "50",
     "51",
     "52",
     "53",
     "55",
     "x:showTableCellProperties",
     "62",
     "63",
     "65",
     "66",
     "59",
     "61",
     "73",
     "x:showAnnotationProperties"
    ],
    "note": "not 29·37·55(지디 261227 (나) · 344 inline 이 이김 — dimensions-w 줄) · 옛 ⓔ6 «0-1 Fixed/Fill» 거둠"
   },
   {
    "mol": "mol-hint",
    "label": "short",
    "lab": "@lbl-ratio",
    "val": {
     "0-0": "16:9 · 259px high"
    },
    "rid": "cpn-ratio-note",
    "only": [
     "40"
    ],
    "note": "#cpn-ratio-note(켬에서 앱이 id 붙임) · js/props/prop-coupon.js 비율 보기 줄 · 조작 0(지디 261230 G1)"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-dimensions",
    "end": "end-slot-pin",
    "rid": "dimensions-w",
    "only": [
     "29",
     "37",
     "55",
     "59",
     "61",
     "73",
     "x:showAnnotationProperties"
    ],
    "note": "29·37·55 크기 = W 칸 하나 + 칸 끝 너비 모드 select(Fixed/Fill) inline(prop-grid.js:3401 _grdWidthRowHtml · _layout-section.js:86 mode.inline · 344 현빈 11612·지디 261205) · 높이 칸 없음(칸·줄이 정함) — 0-1 칸 없음(지디 261227 (나)) · 59·61·73·주석(지디 261227 fix77 · 탑-b 90ccc4ae9): 크기 한 칸(59 stk-size-num·61 stk-icon-size-num·73 stk-count-size-num·주석 annot-label-w+모드) · 끝 핀 앱 0 = endNot",
    "endNot": [
     "59",
     "61",
     "73",
     "x:showAnnotationProperties"
    ]
   },
   {
    "mol": "mol-hint",
    "label": "none",
    "val": {
     "0-0": "@lbl-ratio"
    },
    "end": "end-slot-chain",
    "rid": "grad-ratio",
    "note": "#grad-ratio · js/props/prop-gradient.js:423 · Component 에서 옮김(지디 261229 ⑩)",
    "only": [
     "67"
    ]
   },
   {
    "mod": "mod-grid-picker",
    "label": "none",
    "rid": "grid-pick-block",
    "only": [
     "29",
     "37",
     "55"
    ],
    "note": "그리드 피커 덩이 = 머리(Grid picker · Columns · Rows · 접기) + 피커 한 몸(prop-grid.js:2843·4339) · CTGTB4 gridPicker 한 줄(_grid-picker.js 공용 · 머리 숫자 = slotNumber) → 모듈 줄 칸 하나에 덩이째(stroke-sides 꼴 · 지디 261227 B34 판)"
   },
   {
    "mol": "mol-gpick",
    "label": "none",
    "rid": "grid-picker",
    "only": [
     "31",
     "82",
     "ng"
    ],
    "note": "29·37·55 = grid-pick-block 모듈 줄로(머리 열·행+피커 한 몸 · 지디 261227 B34)"
   },
   {
    "mod": "mod-indiv-pad",
    "label": "top",
    "lab": "Padding",
    "rid": "indiv-pad",
    "not": [
     "14",
     "15",
     "16",
     "17",
     "18",
     "19",
     "22",
     "23",
     "24",
     "25",
     "26",
     "27",
     "40",
     "41",
     "42",
     "47",
     "59",
     "61",
     "64",
     "68",
     "72",
     "73",
     "x:showTableCellProperties"
    ]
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
    "rid": "gap",
    "not": [
     "01",
     "02",
     "03",
     "04",
     "05",
     "06",
     "07",
     "08",
     "11",
     "12",
     "13",
     "14",
     "15",
     "16",
     "17",
     "18",
     "19",
     "20",
     "21",
     "22",
     "23",
     "24",
     "25",
     "26",
     "27",
     "28",
     "31",
     "33",
     "35",
     "36",
     "38",
     "39",
     "40",
     "43",
     "46",
     "47",
     "48",
     "49",
     "50",
     "51",
     "52",
     "53",
     "57",
     "58",
     "59",
     "60",
     "61",
     "64",
     "67",
     "68",
     "69",
     "69m",
     "70",
     "71",
     "72",
     "74",
     "ngc",
     "x:showAnnotationProperties",
     "x:showTableCellProperties",
     "62",
     "63",
     "65",
     "66",
     "73"
    ],
    "note": "not 33(G1 음성 가름 ③ · CTGTB4 33 = layout 줄 0(padding 절만 dvd-padx/pady) · prop-divider.js 배선 없음) · 75 페이지 = 이 줄 0-1 칸(Row gap = #section-gap-number) · 0-0 칸 skip(세로로만 쌓음 prop-page.js:348) — 지디 261227 고칠 것 198 (a) · 앱 22e1d87a0 · misc.js:28·:46(탑 f7 물음 261228)"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-gap",
    "val": {
     "0-0": "ico:gap|8"
    },
    "end": "",
    "shortLab": "@lbl-gap",
    "rid": "gap-1",
    "only": [
     "12",
     "25",
     "27",
     "31",
     "35",
     "36",
     "38",
     "43"
    ],
    "note": "간격 하나 꼴(31·35·36·43 · 가로·세로 따로 없음 · d6 소스 판 · 지디 261227 ⓑ) — gap 줄은 이 넷 not · 12 인용구 더함(CTGTB4 layout gap · Marks 에서 옮김 · 지디 261227 ①)"
   },
   {
    "mol": "mol-check",
    "val": {
     "0-0": "@lbl-exclude-padding"
    },
    "rid": "exclude-padding",
    "not": [
     "01",
     "02",
     "03",
     "04",
     "05",
     "06",
     "07",
     "08",
     "09",
     "10",
     "11",
     "12",
     "13",
     "20",
     "21",
     "22",
     "23",
     "24",
     "25",
     "26",
     "27",
     "32",
     "33",
     "35",
     "38",
     "40",
     "43",
     "49",
     "50",
     "51",
     "52",
     "53",
     "57",
     "58",
     "67",
     "68",
     "69",
     "69m",
     "70",
     "71",
     "72",
     "74",
     "x:showTableCellProperties",
     "59",
     "60",
     "61",
     "62",
     "63",
     "64",
     "65",
     "66",
     "73",
     "x:showAnnotationProperties"
    ],
    "note": "not 33(G1 음성 가름 ③ · CTGTB4 33 = layout 줄 0(padding 절만 dvd-padx/pady) · prop-divider.js 배선 없음)"
   },
   {
    "mol": "mol-check",
    "val": {
     "0-0": "@lbl-exclude-asset-blocks"
    },
    "rid": "page-padx-asset",
    "only": [
     "75"
    ],
    "note": "#page-padx-asset · js/props/prop-page.js:354 · 에셋 블럭만 좌우 페이지 패딩 무시 = exclude-padding(블럭 자기 패딩 빼기)과 다른 기능 → 제 줄(지디 261227 ② · 한 기능 한 집)"
   },
   {
    "mol": "mol-check",
    "val": {
     "0-0": "@lbl-clip-content|on"
    },
    "rid": "clip-content",
    "not": [
     "01",
     "02",
     "03",
     "04",
     "05",
     "06",
     "07",
     "08",
     "09",
     "10",
     "11",
     "12",
     "13",
     "20",
     "21",
     "22",
     "23",
     "24",
     "25",
     "26",
     "27",
     "29",
     "31",
     "32",
     "33",
     "35",
     "36",
     "38",
     "40",
     "41",
     "43",
     "47",
     "49",
     "50",
     "51",
     "52",
     "53",
     "57",
     "58",
     "67",
     "68",
     "69",
     "69m",
     "72",
     "x:showTableCellProperties",
     "59",
     "60",
     "61",
     "62",
     "63",
     "64",
     "65",
     "66",
     "73",
     "x:showAnnotationProperties"
    ],
    "note": "not 20(지디 261227 ② · CTGTB4 20 = icb-clip-toggle 은 Component content · Layout clip 줄 없음 · 한 기능 한 집) · not 33(G1 음성 가름 ③ · CTGTB4 33 = layout 줄 0(padding 절만 dvd-padx/pady) · prop-divider.js 배선 없음)"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-cell-padding",
    "val": {
     "0-0": "0"
    },
    "rid": "grd-cellall-padding",
    "only": [
     "29",
     "37",
     "55"
    ],
    "end": "end-slot-chain"
   },
   {
    "mol": "mol-select",
    "label": "top",
    "lab": "@lbl-horizontal-align",
    "val": {
     "0-0": "Default"
    },
    "rid": "grd-cellall-align",
    "only": [
     "29",
     "37",
     "55"
    ]
   },
   {
    "mol": "mol-select",
    "label": "top",
    "lab": "@lbl-vertical-align",
    "val": {
     "0-0": "Default"
    },
    "rid": "grd-cellall-valign",
    "only": [
     "29",
     "37",
     "55"
    ]
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-total-height",
    "val": {
     "0-0": "0"
    },
    "rid": "lg-all-height-number",
    "only": [
     "09"
    ]
   },
   {
    "mol": "mol-text",
    "label": "top",
    "lab": "@lbl-image-ratio",
    "val": {
     "0-0": "76:24"
    },
    "end": "end-slot-reset",
    "rid": "cvb-img-ratio",
    "only": [
     "31"
    ]
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "@lbl-image-background"
    },
    "end": "end-slot-color",
    "end2": "end-slot-remove",
    "rid": "cvb-imgbg-toggle",
    "only": [
     "31"
    ]
   },
   {
    "mol": "mol-seg1",
    "label": "top",
    "lab": "@lbl-label-mode",
    "val": {
     "0-0": "Separate|Overlay|Hidden"
    },
    "rid": "cvb-label-mode",
    "only": [
     "31"
    ]
   },
   {
    "mode": "num",
    "num": "6",
    "label": "top",
    "lab": "@lbl-label-position",
    "fill": {
     "0-0": "labelpos"
    },
    "val": {},
    "end": false,
    "endPart": "",
    "rid": "cvb-label-pos",
    "only": [
     "31"
    ]
   },
   {
    "mode": "num",
    "num": "3*3",
    "label": "top",
    "lab": "@lbl-vertical-position|@lbl-text-alignment",
    "fill": {
     "0-0": "numn",
     "0-1": "talign"
    },
    "val": {
     "0-0": "0",
     "0-1": "h"
    },
    "end": false,
    "endPart": "",
    "rid": "cvb-tvoffset-number",
    "only": [
     "31"
    ]
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-thickness",
    "val": {
     "0-0": "0"
    },
    "rid": "grb-bar-thickness-number",
    "only": [
     "32"
    ]
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "Segment wave"
    },
    "rid": "grb-seg-wave-toggle",
    "only": [
     "32"
    ]
   },
   {
    "mode": "num",
    "num": "6",
    "label": "none",
    "lab": "",
    "fill": {
     "0-0": "preset"
    },
    "val": {
     "0-0": "20|40|80|120|160|200|240|280"
    },
    "end": false,
    "endPart": "",
    "rid": "gap-preset-row",
    "only": [
     "34"
    ]
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-badge",
    "val": {
     "0-0": "0"
    },
    "rid": "stb-num-size-number",
    "only": [
     "35"
    ]
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-badge-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "stb-badge-gap-number",
    "only": [
     "35"
    ]
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "@lbl-connector"
    },
    "rid": "stb-connector",
    "only": [
     "35"
    ]
   },
   {
    "mol": "mol-select",
    "label": "top",
    "lab": "@lbl-style",
    "val": {
     "0-0": "Line"
    },
    "rid": "stb-connector-style-select",
    "only": [
     "35"
    ]
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-max-width",
    "val": {
     "0-0": "0"
    },
    "rid": "chb-bubble-maxw-val",
    "only": [
     "36"
    ]
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-tail-size",
    "val": {
     "0-0": "0"
    },
    "rid": "chb-tail-val",
    "only": [
     "36"
    ]
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-profile",
    "val": {
     "0-0": "0"
    },
    "rid": "chb-profile-size-num",
    "only": [
     "36"
    ]
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-profile-gap",
    "val": {
     "0-0": "0"
    },
    "rid": "chb-profile-gap-num",
    "only": [
     "36"
    ]
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-profile-position",
    "val": {
     "0-0": "0"
    },
    "rid": "chb-profile-y-num",
    "only": [
     "36"
    ]
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-bubble-padding",
    "val": {
     "0-0": "0"
    },
    "rid": "chb-bubble-padding-val",
    "only": [
     "36"
    ]
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-sheet-height",
    "val": {
     "0-0": "0"
    },
    "rid": "crt-sheeth-number",
    "only": [
     "41"
    ]
   },
   {
    "mol": "mol-select",
    "label": "top",
    "lab": "@lbl-stacking-order",
    "val": {
     "0-0": "Right on top"
    },
    "rid": "crt-overlap",
    "only": [
     "41"
    ]
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "Card width",
    "val": {
     "0-0": "0"
    },
    "rid": "sld-cardw-number",
    "only": [
     "42"
    ]
   },
   {
    "mol": "mol-select",
    "label": "top",
    "lab": "@lbl-layout",
    "val": {
     "0-0": "Default"
    },
    "rid": "sld-mode",
    "only": [
     "42"
    ]
   },
   {
    "mol": "mol-select",
    "label": "top",
    "lab": "@lbl-dots",
    "val": {
     "0-0": "None"
    },
    "rid": "sld-dots-kind",
    "only": [
     "42"
    ]
   },
   {
    "mol": "mol-check",
    "label": "none",
    "val": {
     "0-0": "@lbl-fixed-on-scroll"
    },
    "rid": "sld-scroll-fix",
    "only": [
     "42"
    ]
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-all-sizes",
    "val": {
     "0-0": "0"
    },
    "rid": "lrl-all-height-num",
    "only": [
     "44"
    ]
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-all-gaps",
    "val": {
     "0-0": "0"
    },
    "rid": "lrl-all-gap-num",
    "only": [
     "44"
    ]
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "Cell size",
    "val": {
     "0-0": "0"
    },
    "rid": "rdl-cell-number",
    "only": [
     "46"
    ]
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-radius",
    "val": {
     "0-0": "0"
    },
    "rid": "rdl-radius-number",
    "only": [
     "46"
    ]
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-start-angle",
    "val": {
     "0-0": "0"
    },
    "rid": "rdl-start-number",
    "only": [
     "46"
    ]
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-text-w",
    "val": {
     "0-0": "0"
    },
    "rid": "bn2-tw",
    "only": [
     "47"
    ]
   }
  ],
  "ids": "8910 Layout v1.45 꼴(#15 · 261222)\n설명 · 출처 = 8910 layout_v1.45 · 결정 = 절 = 토글식(끝 접기) · 머리 끝 Slide mode · 줄 = 라벨 중립 분자 + 라벨(파일럿 · 현빈 261222 ⓐ) · 앱과 다른 점 = 앱은 Exclude padding·Clip content 를 한 함수(layoutPadExcludeClipHTML)로 그림 · 빈칸 = 없음 · 줄 = 라벨 중립 분자 + 라벨(현빈 261222 넓힘 · 그림 같음 확인) · 분자로 못 바꾼 줄 = 옛 꼴 그대로 · 라벨 = 낱말 변수 @lbl-…(labels.json · 한/영 · 261222) · 줄 = 원자·분자·모듈 임포트 · 없는 것 = 빈칸(스켈레톤 · 261223)\n절 «Layout» · 끝=end-slot-slide@main,end-slot-fold@main\n분자 mol-wh@main(W·H + 사슬) · 줄 위 라벨 «@lbl-dimensions» · 끝=end-slot-pin@main(높이 고정 📌 · 261223)\n모듈 mod-indiv-pad@main · 줄 위 라벨\n분자 mol-pad2@main(숫자 둘 · Column gap·Row gap · 끝 없음) · 줄 위 라벨 «@lbl-column-gap|@lbl-row-gap» · 값 ico:gap|8 · ico:gap-y|8 · 짧은 라벨 = 한 줄 «@lbl-gap» + 2칸(Typography line-height 줄 같은 꼴) · 한 값 블럭 = 둘째 칸 흐림(판정 3 (가) 반영 중 · 시험 전 · 261223)\n분자 mol-check@main(체크 줄) · 라벨 없음 · 값 @lbl-exclude-padding\n분자 mol-check@main(체크 줄) · 라벨 없음 · 값 @lbl-clip-content|on\n줄 이름(rid · 앱 다리 열쇠 · 바뀌지 않음 · 261223) = head · dimensions · indiv-pad · gap · exclude-padding · clip-content\nonly 규약(지디 판 1 · 261227 · asm.js 머리말) — 블럭 하나 칸(R1X (다-블) · g 판정 c · CTGTB4 Design Layout/Size 그 절) = 줄에 only:[블럭] · 그 블럭에서만 그림·기대 · 줄 rid = 앱 첫 id(다리 열쇠) · 표준 줄 뒤에 블럭 차례(09·29/37/55·31·32·34·35·36·41·42·43·44·46·47)\ngrid-picker = 공용 (다)(R1-091·157 · 31·37·82·ng) · mol-gpick · dimensions 뒤(chart.js GRID_PLACE 자리) · only[31,37,82,ng](남 블럭 빈 칸 0)\n라벨 사전에 없는 글 셋(Segment wave · Card width · Cell size) = 글 그대로 · labels.json 은 L1 몫\ndimensions 끝 📌 = 높이 고정(지디 판 2 · 문서 따름):\n  R1-016(01~08·10~12 글 Hug contents #{p}-ratio) = 같은 일(높이 고정 ↔ 내용 맞춤 · 켬/끔 거꾸로) → 📌 자리에 다리(aria-pressed 뒤집음) · 09 lg-ratio·28·39·48 ss-ratio = 비율 잠금 = 다른 일 → 그 사슬은 Component 로(걷지 말 것)\n  R1-033(14~19·31·47·62·63·65·66·67·69·69m asset/cvb/bn2 -ratio 비율 사슬) = 비율 잠금 = 다른 일 → 사슬은 Component 로(걷지 말 것) · 📌 자리는 흐림\n  R1-158(38 모달 mdl-w/h → dimensions 0-0/0-1 다리 · mdl-ratio 비율 사슬 = 다른 일 → Component · 모드 둘 mdl-wm·mdl-hm = 블럭 하나 칸 → Component)\n261229 ⑩(지디) 옮겨 온 줄 = grad-ratio[67] · 나간 줄 = cmp-ovl-num · cmp-rowh-num[43 → Component]\n261230(지디 G1 · 옛 패널 6) 40 = dimensions + cpn-ratio-note · 49·51·52·53 = indiv-pad 만"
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
    "mol": "mol-seg2",
    "label": "short",
    "lab": "@lbl-preset",
    "rid": "grid-col-presets",
    "note": "#page-grid-col-presets · js/props/prop-page.js:375-378 · 칼럼 프리셋 6·12 · grid-guide 끝 칸이 여닫는 하위 줄(처음 닫힘 · :513·519) · 지디 261227 75 (ㄴ)"
   },
   {
    "mol": "mol-pad2",
    "label": "top",
    "lab": "@lbl-columns|@lbl-gutter",
    "val": {
     "0-0": "ico:hash|12",
     "0-1": "ico:gap|10"
    },
    "end": "",
    "rid": "grid-cols-gutter",
    "note": "#page-grid-cols · #page-grid-gut · js/props/prop-page.js:379-381 · 칼럼 수 2~24 · 거터 0~80px · grid-guide 끝 칸이 여닫는 하위 줄 · 지디 261227 75 (ㄴ)"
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
    "rid": "head",
    "endNot": {
     "end-slot-align-target": [
      "01",
      "02",
      "03",
      "04",
      "05",
      "06",
      "07",
      "08",
      "09",
      "10",
      "11",
      "12",
      "13",
      "14",
      "15",
      "16",
      "17",
      "18",
      "19",
      "20",
      "21",
      "22",
      "23",
      "24",
      "25",
      "26",
      "27",
      "30",
      "31",
      "32",
      "33",
      "35",
      "36",
      "38",
      "41",
      "42",
      "43",
      "44",
      "45",
      "46",
      "47",
      "50",
      "54",
      "56",
      "57",
      "68",
      "69",
      "72",
      "ngc",
      "58",
      "59",
      "60",
      "61",
      "62",
      "66",
      "69m",
      "73",
      "x:showAnnotationProperties",
      "83"
     ],
     "end-slot-ial": [
      "39",
      "47",
      "68",
      "72",
      "ngc",
      "59",
      "60",
      "61",
      "62",
      "66",
      "73",
      "x:showAnnotationProperties",
      "83"
     ],
     "end-slot-fold": [
      "72"
     ]
    }
   },
   {
    "mol": "mol-lalign",
    "label": "top",
    "lab": "@lbl-alignment",
    "end": "end-slot-align-text",
    "rid": "alignment",
    "endNot": [
     "14",
     "15",
     "16",
     "17",
     "18",
     "19",
     "20",
     "21",
     "22",
     "23",
     "24",
     "25",
     "26",
     "27",
     "28",
     "33",
     "38",
     "39",
     "44",
     "45",
     "46",
     "48",
     "56",
     "57",
     "58",
     "69",
     "69m",
     "ng",
     "ngc"
    ],
    "note": "endNot 14~19(지디 261227 ① · 글 정렬 사슬 = 글 없는 에셋엔 늘 막힘 · _helpers.js:443 _alignTextChainHTML off · exceptions/asset.js:7 · 살리면 걷음) · endNot 22(G1 음성 가름 ④ · CTGTB4 22 position = shape 공용·회전·X 뿐 · 글 정렬 사슬 없음)",
    "not": [
     "47",
     "68",
     "59",
     "60",
     "61",
     "66"
    ]
   },
   {
    "mol": "mol-xy",
    "label": "top",
    "lab": "@lbl-position",
    "rid": "position",
    "not": [
     "72",
     "59",
     "60",
     "61",
     "66"
    ]
   },
   {
    "mol": "mol-rot",
    "label": "top",
    "lab": "@lbl-rotation",
    "rid": "rotation",
    "not": [
     "09",
     "12",
     "29",
     "30",
     "32",
     "33",
     "35",
     "37",
     "40",
     "44",
     "45",
     "46",
     "47",
     "55",
     "56",
     "72"
    ]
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
    "rid": "head",
    "endNot": {
     "end-slot-fold": [
      "32"
     ]
    }
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-accent",
    "val": {
     "0-0": "3B82F6 100"
    },
    "rid": "accent",
    "only": [
     "32",
     "49",
     "51",
     "52",
     "53"
    ]
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-text-color",
    "val": {
     "0-0": "111111 100"
    },
    "rid": "text-color",
    "only": [
     "32",
     "49",
     "51",
     "52",
     "53"
    ]
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-subtext",
    "val": {
     "0-0": "94A3B8 100"
    },
    "rid": "secondary",
    "only": [
     "49",
     "51",
     "52",
     "53"
    ]
   },
   {
    "mol": "mol-color",
    "label": "top",
    "lab": "@lbl-badge-text-color",
    "val": {
     "0-0": "FFFFFF 100"
    },
    "rid": "stb-num-color",
    "only": [
     "35"
    ],
    "note": "#stb-num-color · js/props/prop-step.js:183 «배지 글자» · 옛 이름 되살림(Accent·Text color·2nd 이던 것 · 지디 261229) · 이름표 위 = 짧은 자리(약 60px)에 Description color(78px) 안 들어감 → 글 줄임 0"
   },
   {
    "mol": "mol-color",
    "label": "top",
    "lab": "@lbl-title-color",
    "val": {
     "0-0": "222222 100"
    },
    "rid": "stb-title-color",
    "only": [
     "35"
    ],
    "note": "#stb-title-color · js/props/prop-step.js:184 «제목 색» · 옛 이름 되살림(Accent·Text color·2nd 이던 것 · 지디 261229) · 이름표 위 = 짧은 자리(약 60px)에 Description color(78px) 안 들어감 → 글 줄임 0"
   },
   {
    "mol": "mol-color",
    "label": "top",
    "lab": "@lbl-description-color",
    "val": {
     "0-0": "555555 100"
    },
    "rid": "stb-desc-color",
    "only": [
     "35"
    ],
    "note": "#stb-desc-color · js/props/prop-step.js:185 «설명 색» · 옛 이름 되살림(Accent·Text color·2nd 이던 것 · 지디 261229) · 이름표 위 = 짧은 자리(약 60px)에 Description color(78px) 안 들어감 → 글 줄임 0"
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-left-text-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "chb-color-left-color",
    "note": "#chb-color-left-{color · js/props/prop-chat.js:213 · Component 에서 옮김(지디 261229 ⑨ · 현빈 판정 1 261223)",
    "only": [
     "36"
    ]
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-right-text-color",
    "val": {
     "0-0": "000000 100"
    },
    "rid": "chb-color-right-color",
    "note": "#chb-color-right-{color · js/props/prop-chat.js:214 · Component 에서 옮김(지디 261229 ⑨ · 현빈 판정 1 261223)",
    "only": [
     "36"
    ]
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-heading",
    "val": {
     "0-0": "111111 100"
    },
    "rid": "sec-txt-heading",
    "only": [
     "70",
     "71",
     "74"
    ]
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-body",
    "val": {
     "0-0": "555555 100"
    },
    "rid": "sec-txt-body",
    "only": [
     "70",
     "71",
     "74"
    ]
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-caption",
    "val": {
     "0-0": "94A3B8 100"
    },
    "rid": "sec-txt-caption",
    "only": [
     "70",
     "71",
     "74"
    ]
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-label",
    "val": {
     "0-0": "3B82F6 100"
    },
    "rid": "sec-txt-label",
    "only": [
     "70",
     "71",
     "74"
    ]
   }
  ],
  "ids": "8910 Selection Colors v1.5 꼴(차례 ③ · 261222)\n설명 · 줄 = 라벨 중립 분자 + 라벨(현빈 261222 넓힘 · 그림 같음 확인) · 분자로 못 바꾼 줄 = 옛 꼴 그대로 · 라벨 = 낱말 변수 @lbl-…(labels.json · 한/영 · 261222)\n절 «Selection Colors» · 끝=end-slot-fold@main\n분자 mol-color@main(색 칸 한 줄) · 짧은 라벨 «@lbl-accent» · 값 3B82F6 100\n분자 mol-color@main(색 칸 한 줄) · 짧은 라벨 «@lbl-text-color» · 값 111111 100\n분자 mol-color@main(색 칸 한 줄) · 짧은 라벨 «@lbl-secondary» · 값 94A3B8 100\n줄 이름(rid · 앱 다리 열쇠 · 바뀌지 않음 · 261223) = head · accent · text-color · secondary\nonly 줄(지디 판 · 섹션 글 종류 넷 = 앱 text-selection-colors.js typeOrder) = sec-txt-heading · sec-txt-body · sec-txt-caption · sec-txt-label[70 71 74] · 위 셋은 그 밖 selection 블럭만\n261229 ⑨⑩⑪(지디) 옮겨 온 줄 = chb-color-left-color[36] · chb-color-right-color[36]\n261230(지디 G1) secondary 이름표 «2nd» → Subtext"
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
    "rid": "head",
    "endNot": {
     "end-slot-fold": [
      "37"
     ]
    }
   },
   {
    "mol": "mol-seg1",
    "label": "none",
    "val": {
     "0-0": "type:All|Inner|Outer|H|V|None"
    },
    "rid": "grd-stroke-preset",
    "only": [
     "29",
     "37",
     "55"
    ]
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-connector",
    "val": {
     "0-0": "None"
    },
    "rid": "rdl-line-select",
    "only": [
     "46"
    ]
   },
   {
    "mod": "mod-stroke-sides",
    "label": "top",
    "rid": "stroke-sides"
   }
  ],
  "ids": "8910 Stroke v1.17 꼴(차례 ③ · 261222)\n설명 · 줄 = 라벨 중립 분자 + 라벨(현빈 261222 넓힘 · 그림 같음 확인) · 분자로 못 바꾼 줄 = 옛 꼴 그대로 · 라벨 = 낱말 변수 @lbl-…(labels.json · 한/영 · 261222) · 줄 = 원자·분자·모듈 임포트 · 없는 것 = 빈칸(스켈레톤 · 261223)\n절 «Stroke» · 끝=end-slot-fold@main\n모듈 mod-stroke-sides@main · 줄 위 라벨\n줄 이름(rid · 앱 다리 열쇠 · 바뀌지 않음 · 261223) = head · stroke-sides\nonly 줄(U403 D3 · 지디 판 1 · 블럭 하나 칸) = grd-stroke-preset[29 37 55] · rdl-line-select[46]"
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
    "rid": "template-name",
    "not": [
     "ngc"
    ]
   },
   {
    "mol": "mol-select",
    "label": "none",
    "val": {
     "0-0": "Block"
    },
    "rid": "folder",
    "not": [
     "ngc"
    ]
   },
   {
    "mol": "mol-text",
    "label": "none",
    "val": {
     "0-0": "tpl:@lbl-folder-new"
    },
    "rid": "folder-new",
    "not": [
     "ngc"
    ]
   },
   {
    "mol": "mol-text",
    "label": "none",
    "val": {
     "0-0": "tpl:@lbl-tags-comma"
    },
    "rid": "tags-comma",
    "not": [
     "28",
     "39",
     "48",
     "ng",
     "ngc"
    ]
   },
   {
    "mol": "mol-sbtn",
    "label": "none",
    "val": {
     "0-0": "Save as block template"
    },
    "rid": "save",
    "not": [
     "ngc"
    ]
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
    "rid": "head",
    "endOnly": {
     "end-slot-lorem": [
      "01",
      "02",
      "03",
      "04",
      "05",
      "06",
      "07",
      "08",
      "10",
      "11",
      "13",
      "34"
     ],
     "end-slot-style-code": [
      "01",
      "02",
      "03",
      "04",
      "05",
      "06",
      "07",
      "08",
      "10",
      "11",
      "34"
     ]
    }
   },
   {
    "mol": "mol-font",
    "label": "none",
    "rid": "font",
    "not": [
     "09",
     "32",
     "35",
     "36",
     "49",
     "53",
     "68",
     "72",
     "59"
    ]
   },
   {
    "mol": "mol-select-size",
    "label": "none",
    "val": {
     "0-0": "Regular 400",
     "0-1": "36"
    },
    "rid": "weight-size",
    "not": [
     "36",
     "35",
     "49",
     "53",
     "68",
     "72"
    ],
    "note": "not 35(지디 261229 · 크기만 받음 → title-size 줄) · not 72(크기만 받음 → msp-font-size 줄) · not 49·53(number-size 줄)·68(msp-font-size 줄)"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-font-size",
    "val": {
     "0-0": "32"
    },
    "rid": "chb-typo-size-number",
    "only": [
     "36"
    ],
    "note": "#chb-typo-size-number · js/props/prop-chat.js:197 · 챗은 글 크기 하나만 읽음(chat-block.js:87) → 굵기 칸 없는 제 줄 + 옛 패널 이름표 «Font size»(지디 261229)"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-title-size",
    "val": {
     "0-0": "26"
    },
    "rid": "title-size",
    "only": [
     "35",
     "43"
    ],
    "note": "옛 이름표 되살림(지디 261229 · 36 Font size 꼴) · 35 stb-title-size-number(prop-step.js:167 «제목») · 43 cmp-tfont-size-number(prop-comparison.js:223 «Title size») · 43 은 칸 고르면 weight-size 줄이 서므로 그 줄 남김"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-font-size",
    "val": {
     "0-0": "32"
    },
    "rid": "msp-font-size",
    "only": [
     "68",
     "72"
    ],
    "note": "#msp-font-size + #msp-font-size-apply · js/props/prop-multisel.js:743-747 · 옛 이름표 «폰트 크기 · 텍스트 N개» → 표준 글 «Font size» · 수는 title 로(지디 261229) · 68 = zm-typo-size-number(지디 261230)"
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-number-size",
    "val": {
     "0-0": "96"
    },
    "rid": "number-size",
    "only": [
     "49",
     "53"
    ],
    "note": "#ifc-typo-size-number · js/props/prop-infocard.js 숫자 글자 크기(지디 261230 G1)"
   },
   {
    "mod": "mod-text-style",
    "label": "none",
    "state": [],
    "rid": "text-style",
    "not": [
     "09",
     "13",
     "30",
     "31",
     "32",
     "35",
     "36",
     "47",
     "49",
     "53",
     "68",
     "72"
    ]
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
    "rid": "line-height",
    "not": [
     "09",
     "31",
     "32",
     "35",
     "36",
     "49",
     "53",
     "68",
     "72",
     "59",
     "60"
    ]
   },
   {
    "mol": "mol-num",
    "label": "top",
    "lab": "@lbl-letter-spacing",
    "val": {
     "0-0": "0"
    },
    "rid": "letter-spacing",
    "only": [
     "60"
    ],
    "note": "60 글 스티커 = 글자 간격 한 칸(줄높이 없음 · prop-sticker.js:348 showLetterSpacing true·showLineHeight false · stk-typo-ls-col) · line-height not 60 그대로 · 지디 261227 (나) dimensions-w 꼴"
   },
   {
    "mol": "mol-talign",
    "label": "top",
    "lab": "@lbl-text-alignment",
    "rid": "text-alignment",
    "not": [
     "09",
     "30",
     "32",
     "35",
     "36",
     "49",
     "51",
     "52",
     "53",
     "72",
     "59",
     "x:showTableCellProperties"
    ]
   },
   {
    "mol": "mol-num",
    "label": "short",
    "lab": "@lbl-label-size",
    "val": {
     "0-0": "14"
    },
    "rid": "stk-label-size",
    "only": [
     "73"
    ]
   },
   {
    "mol": "mol-select",
    "label": "short",
    "lab": "@lbl-label-weight",
    "val": {
     "0-0": "Regular"
    },
    "rid": "stk-label-weight",
    "only": [
     "73"
    ]
   },
   {
    "mol": "mol-color",
    "label": "short",
    "lab": "@lbl-label-color",
    "val": {
     "0-0": "111111 100"
    },
    "rid": "stk-label-color",
    "only": [
     "73"
    ]
   }
  ],
  "ids": "8910 Typography v1.16 꼴(차례 ③ · 261222)\n설명 · 줄 = 라벨 중립 분자 + 라벨(현빈 261222 넓힘 · 그림 같음 확인) · 분자로 못 바꾼 줄 = 옛 꼴 그대로 · 라벨 = 낱말 변수 @lbl-…(labels.json · 한/영 · 261222) · 줄 = 원자·분자·모듈 임포트 · 없는 것 = 빈칸(스켈레톤 · 261223)\n절 «Typography» · 끝=end-slot-lorem@main · end-slot-style-code@main · end-slot-fold@main(머리 끝 셋 · 261223)\n분자 mol-font@main(폰트 고르기 한 줄) · 라벨 없음\n분자 mol-select-size@main(고르기 + 크기 칸) · 라벨 없음 · 값 Regular 400·36\n모듈 mod-text-style@main · 라벨 없음 · 상태 []\n분자 mol-pad2@main(숫자 둘 + 개별 패딩) · 줄 위 라벨 «@lbl-line-height|@lbl-letter-spacing» · 값 ico:lh|1.6 · ico:ls|0(앞 아이콘) · 짧은 라벨 = 한 줄 «@lbl-spacing» + 2칸(pat-b-22 · 261223) · 끝=없음\n분자 mol-talign@main(글 정렬 · 원자 ctrl-text-align) · 줄 위 라벨 «@lbl-text-alignment»\n줄 이름(rid · 앱 다리 열쇠 · 바뀌지 않음 · 261223) = head · font · weight-size · text-style · line-height · text-alignment\nonly 줄(U403 D3 · 지디 판 1 · 블럭 하나 칸) = stk-label-size · stk-label-weight · stk-label-color[73]\nA4 ④(지디) = 머리 더미·# 는 endOnly — 뺀 블럭 09 12 30 31 32 35 36 38 43 46 47 49 53 59 60 68 72 73 x:showAnnotationProperties x:showTableCellProperties(더미·번호 배선이 없는 블럭 · 34 = Typography 절 없음 · 안 가름)\n261229(지디) weight-size not 36 · chb-typo-size-number[36] = 이름표 있는 글 크기 한 칸\n261230(지디 G1) number-size[49 53] · msp-font-size += 68 · weight-size not += 49 53 68"
 }
};
