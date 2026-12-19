/* golden-0915-39-buzz.dom.spec.js — 0.9.15 목표 패널 정답지(구운 buzz · ctgt 39.tsv 9adb4756 Component 줄 19 · typo 것 읽기만) · 네갭 · 지디 배치 B 261212
 *   ★지금 앱(c249b77b9) = 빨이 맞음(시험 먼저 · 0.9.15 앱 고침 뒤 초) · 판정 = _golden0915.js(샤샤 · ① 절 차례 ② 칸 id ③ 영어 라벨 ④ 끝 슬롯 ⑤ 흐림+까닭 ⑥ 값 낱말) · 앱 손 0
 *   ROWS = ctgt 줄 그대로(sec = 6 열 · ids = 3 열 «{a,b}» 펼침) · labels = LABEL-DISAMBIG-0915-EN c81bfffb · 구운 판 bee0790b9 ctgtb3 lab(영어일 때) · values = 같은 표 §6 «Custom»(목록 밖 값일 때만) 뺌
 *   뺀 단언(까닭): ['bzf-bg'] 라벨 = EN 판 없음(f6 셋째 묶음) · ['bzf-scale-number'] 라벨 = EN 판 없음(f6 셋째 묶음) · ['bzf-layout'] 라벨 = EN 판 없음(f6 셋째 묶음) · ['bzf-reroll'] 라벨 = EN 판 없음(f6 셋째 묶음) · ['bzf-angle-number', 'bzf-range-number'] 라벨 = EN 판 없음(f6 셋째 묶음) · ['bzf-dir', 'bzf-depth'] 라벨 = EN 판 없음(f6 셋째 묶음) · #bzf-pf-clear = 프로필 그림 있을 때만 · ['bzf-pf-img', 'bzf-pf-file'] 라벨 = EN 판 없음(f6 셋째 묶음) · ['bzf-pf-side'] 라벨 = EN 판 없음(f6 셋째 묶음) · #bzf-pf-side 값 낱말 = 프로필 켰을 때만 보임
 */
const { test } = require('@playwright/test');
const { openBlock, judge } = require('./_golden0915.js');
const ROWS = [
 {
  "sec": "special:Buzz",
  "f": "ss-layout-mode Free·Stack(둘 다 막힘 · 까닭 _BUZZ_KIND_WHY · id 없음)",
  "ids": [
   "ss-layout-mode"
  ],
  "labels": [
   "Layout mode"
  ],
  "endSlot": false,
  "dimIds": [
   "ss-to-stack-btn"
  ],
  "part": "segRow(흐림)",
  "values": [
   {
    "id": "ss-layout-mode",
    "words": [
     "Freeform",
     "Stack"
    ]
   }
  ]
 },
 {
  "sec": "kind(Type 띠)",
  "f": "bzf-style",
  "ids": [
   "bzf-style"
  ],
  "labels": [
   "Style"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "kindRow",
  "note": "★39 kind 절 단언(#bzf-style = kind 절 안 · ②) = #372 몫(지디 ⓒ2 261217 · 대성 · 탑 261219 · 고칠 손 f7 · 빨 rp-372-buzz-style-in-kind-f8) — 이제 켬: #372 고침 뒤 ② 초록이어야 · #364 몫 = 낱말·꼴(Style · 영어 여섯)만",
  "values": [
   {
    "id": "bzf-style",
    "words": [
     "Card",
     "Pill",
     "Bubble",
     "Tail bubble",
     "Tape note",
     "Strip"
    ]
   }
  ]
 },
 {
  "sec": "special:Buzz",
  "f": "bzf-bg: special|button 솔리드·그라데이션(id 없음)",
  "ids": [
   "bzf-bg"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "segRow",
  "values": [
   {
    "id": "bzf-bg",
    "words": [
     "Solid",
     "Gradient"
    ]
   }
  ]
 },
 {
  "sec": "special:Buzz",
  "f": "bzf-n-minus · bzf-n-count · bzf-n-plus",
  "ids": [
   "bzf-n-minus",
   "bzf-n-count",
   "bzf-n-plus"
  ],
  "labels": [
   "Count"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "stepper"
 },
 {
  "sec": "special:Buzz",
  "f": "bzf-scale-number",
  "ids": [
   "bzf-scale-number"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber"
 },
 {
  "sec": "special:Buzz",
  "f": "bzf-layout: special|button 흩어짐·스택",
  "ids": [
   "bzf-layout"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "segRow",
  "values": [
   {
    "id": "bzf-layout",
    "words": [
     "Scatter",
     "Stack"
    ]
   }
  ]
 },
 {
  "sec": "special:Buzz",
  "f": "bzf-reroll",
  "ids": [
   "bzf-reroll"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "action"
 },
 {
  "sec": "special:Buzz",
  "f": "bzf-seed · bzf-redraw(↻)",
  "ids": [
   "bzf-seed",
   "bzf-redraw"
  ],
  "labels": [
   "Pattern"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber(끝 슬롯 ↻)"
 },
 {
  "sec": "special:Buzz",
  "f": "bzf-spread-number · bzf-overlap",
  "ids": [
   "bzf-spread-number",
   "bzf-overlap"
  ],
  "labels": [
   "Overlap"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber + check"
 },
 {
  "sec": "special:Buzz",
  "f": "bzf-offset-number · bzf-gap-number",
  "ids": [
   "bzf-offset-number",
   "bzf-gap-number"
  ],
  "labels": [
   "Card gap"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber(layoutGapSlot)"
 },
 {
  "sec": "special:Buzz",
  "f": "bzf-width-number",
  "ids": [
   "bzf-width-number"
  ],
  "labels": [
   "Card width"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber"
 },
 {
  "sec": "special:Buzz",
  "f": "bzf-angle-number · bzf-range-number",
  "ids": [
   "bzf-angle-number",
   "bzf-range-number"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber"
 },
 {
  "sec": "special:Buzz",
  "f": "bzf-dir: 번갈아·한 방향·무작위 · bzf-depth: 없음·약하게·강하게(id 없음)",
  "ids": [
   "bzf-dir",
   "bzf-depth"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "segRow(×2)",
  "values": [
   {
    "id": "bzf-dir",
    "words": [
     "Alternate",
     "One way",
     "Random"
    ]
   },
   {
    "id": "bzf-depth",
    "words": [
     "None",
     "Light",
     "Strong"
    ]
   }
  ]
 },
 {
  "sec": "special:Profile",
  "f": "bzf-pf-on",
  "ids": [
   "bzf-pf-on"
  ],
  "labels": [
   "Show profile"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "check"
 },
 {
  "sec": "special:Profile",
  "f": "bzf-pf-img · bzf-pf-file(숨은 file 입력) · bzf-pf-clear",
  "ids": [
   "bzf-pf-img-pick",   /* ★기대 바뀜(S1c 부품 id · ID-MAP-S1C-f3 39:17 · 지디 00:5x): 장면 = 새 버즈(프로필 그림 없음) = 빈 장면 → pick «Choose image»(그림 있으면 -swap) */
   "bzf-pf-file"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "imgPickRow"
 },
 {
  "sec": "special:Profile",
  "f": "bzf-pf-emoji",
  "ids": [
   "bzf-pf-emoji"
  ],
  "labels": [
   "Emoji"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "글 칸(prop-input · 그대로)"
 },
 {
  "sec": "special:Profile",
  "f": "bzf-pf-side: 왼쪽·오른쪽(id 없음)",
  "ids": [
   "bzf-pf-side"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "segRow"
 },
 {
  "sec": "special:Profile",
  "f": "bzf-pfsize-slider + bzf-pfsize-number · bzf-pfgap-slider + bzf-pfgap-n",
  "ids": [
   "bzf-pfsize-slider",
   "bzf-pfsize-number",
   "bzf-pfgap-slider",
   "bzf-pfgap-number"
  ],
  "labels": [
   "Profile size",
   "Profile gap"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "icon-input(scrub)(×2)"
 },
 {
  "sec": "special:Profile",
  "f": "bzf-pf-overlay",
  "ids": [
   "bzf-pf-overlay"
  ],
  "labels": [
   "Overlay"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "check"
 }
];
test('G0915 39 buzz — 목표 패널(ctgt 39)', async ({ page }) => {
  test.setTimeout(90000);
  await openBlock(page, "addBuzzBlock()", "frame-block");
  await judge(page, ROWS, "buzz");
});
