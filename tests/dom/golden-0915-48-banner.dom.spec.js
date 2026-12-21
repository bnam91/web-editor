/* golden-0915-48-banner.dom.spec.js — 0.9.15 목표 패널 정답지(구운 banner · ctgt 48.tsv cae9c4a9 Component 줄 4 · typo 것 읽기만) · 네갭 · 지디 배치 B 261212
 *   ★지금 앱(c249b77b9) = 빨이 맞음(시험 먼저 · 0.9.15 앱 고침 뒤 초) · 판정 = _golden0915.js(샤샤 · ① 절 차례 ② 칸 id ③ 영어 라벨 ④ 끝 슬롯 ⑤ 흐림+까닭 ⑥ 값 낱말) · 앱 손 0
 *   ROWS = ctgt 줄 그대로(sec = 6 열 · ids = 3 열 «{a,b}» 펼침) · labels = LABEL-DISAMBIG-0915-EN c81bfffb · 구운 판 bee0790b9 ctgtb3 lab(영어일 때) · values = 같은 표 §6 «Custom»(목록 밖 값일 때만) 뺌
 *   뺀 단언(까닭): #ss-to-free-btn = Stack 꼴에서만 · ['ss-banner-preset'] 라벨 = EN 판 없음(f6 셋째 묶음) · ['ss-banner-swap-btn'] 라벨 = EN 판 없음(f6 셋째 묶음)
 */
const { test } = require('@playwright/test');
const { openBlock, judge } = require('./_golden0915.js');
const ROWS = [
 {
  "sec": "special:Banner",
  "f": "ss-layout-mode: Free·ss-to-stack-btn / ss-to-free-btn",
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
  "sec": "kind(Type 띠)",
  "f": "ss-banner-preset",
  "ids": [
   "ss-banner-preset"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "kindRow",
  "values": [
   {
    "id": "ss-banner-preset",
    "words": [
     "Horizontal banner (text + image)",
     "Wide banner 4:1 (text + image)"
    ]
   }
  ]
 },
 {
  "sec": "special:Banner",
  "f": "ss-banner-swap-btn",
  "ids": [
   "ss-banner-swap-btn"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "action"
 },
 {
  "sec": "special:Banner",
  "f": "ss-banner-inner-x-slider + ss-banner-inner-x-num",
  "ids": [
   "ss-banner-inner-x-slider",
   "ss-banner-inner-x-num"
  ],
  "labels": [
   "Inner X"
  ],
  "full": { "ss-banner-inner-x-num": "Inner frame X" },
  "endSlot": false,
  "dimIds": [],
  "part": "icon-input(scrub)"
 },
 {
  "sec": "special:Background",
  "f": "ss-bgopa-num · ss-bg-size · ss-bg-pos-btn(ctgt 48:6~8 · 28 꼴 · f3 TALL-CTGT 덧 · 지디 03:2x Opacity)",
  "ids": [
   "ss-bgopa-num",
   "ss-bg-size",
   "ss-bg-pos-btn"
  ],
  "labels": [
   "Opacity",
   "Image size",
   "Image position"
  ],
  "full": { "ss-bgopa-num": "Image opacity" },
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber · dropdown · action",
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
 }
];
test('G0915 48 banner — 목표 패널(ctgt 48)', async ({ page }) => {
  test.setTimeout(90000);
  await openBlock(page, "addBannerBlock()", "frame-block");
  await judge(page, ROWS, "banner");
});
