/* golden-0915-28-frame.dom.spec.js — 0.9.15 목표 패널 정답지(구운 frame · ctgt 28.tsv 95df93b3 Component 줄 4 · typo 것 읽기만) · 네갭 · 지디 배치 B 261212
 *   ★지금 앱(c249b77b9) = 빨이 맞음(시험 먼저 · 0.9.15 앱 고침 뒤 초) · 판정 = _golden0915.js(샤샤 · ① 절 차례 ② 칸 id ③ 영어 라벨 ④ 끝 슬롯 ⑤ 흐림+까닭 ⑥ 값 낱말) · 앱 손 0
 *   ROWS = ctgt 줄 그대로(sec = 6 열 · ids = 3 열 «{a,b}» 펼침) · labels = LABEL-DISAMBIG-0915-EN c81bfffb · 구운 판 bee0790b9 ctgtb3 lab(영어일 때) · values = 같은 표 §6 «Custom»(목록 밖 값일 때만) 뺌
 *   뺀 단언(까닭): #ss-to-free-btn = Stack 꼴에서만
 */
const { test } = require('@playwright/test');
const { openBlock, judge } = require('./_golden0915.js');
const ROWS = [
 {
  "sec": "special:Frame",
  "f": "ss-layout-mode: kind|button Free(켜진 칩 id 없음) · ss-to-stack-btn / ss-to",
  "ids": [
   "ss-layout-mode",
   "ss-to-stack-btn"
  ],
  "labels": [
   "Layout mode"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "segRow",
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
  "sec": "special:Background",
  "f": "ss-bgopa-num",
  "ids": [
   "ss-bgopa-num"
  ],
  "labels": [
   "Opacity"
  ],
  "full": { "ss-bgopa-num": "Image opacity" },
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber"
 },
 {
  "sec": "special:Background",
  "f": "ss-bg-size",
  "ids": [
   "ss-bg-size"
  ],
  "labels": [
   "Image size"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "dropdown",
  "values": [
   {
    "id": "ss-bg-size",
    "words": [
     "Auto",
     "Cover",
     "Contain"
    ]
   }
  ]
 },
 {
  "sec": "special:Background",
  "f": "ss-bg-pos-btn",
  "ids": [
   "ss-bg-pos-btn"
  ],
  "labels": [
   "Image position"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "action"
 }
];
test('G0915 28 frame — 목표 패널(ctgt 28)', async ({ page }) => {
  test.setTimeout(90000);
  await openBlock(page, "addFrameBlock()", "frame-block");
  await judge(page, ROWS, "frame");
});
