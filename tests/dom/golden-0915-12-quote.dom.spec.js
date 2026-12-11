/* golden-0915-12-quote.dom.spec.js — 0.9.15 목표 패널 정답지(quote · ctgt 12.tsv Component 줄 4 · 라벨 = LABEL-DISAMBIG-0915-EN a5fde7ea) · 샤샤 · 지디 배치 B 261212
 *   ★지금 앱(c249b77b9) = 빨이 맞음(시험 먼저 · 0.9.15 앱 고침 뒤 초) · 판정 = _golden-0915.js(절 차례 · 칸 id · 영어 라벨 · 끝 슬롯 · 흐림+까닭) · 앱 손 0
 *   ROWS = ctgt 줄 그대로 굳힘(sec = 6 열 목표 절 · ids = 3 열 칸 id(«{a,b}» 펼침 · <i> 꼴 뺌) · labels = 11 열 «라벨 «…»» · endSlot = 9 열 secAdd · dimIds = 3 열 «막힘» 칸) · «그대로»(공용 줄 절 예외) 줄 뺌 */
const { test } = require('@playwright/test');
const { openBlock, judge } = require('./_golden-0915.js');
const ROWS = [
 {
  "sec": "special:Quote",
  "f": "qt-layout-group(꼴: 한 줄·스택)",
  "ids": [
   "qt-layout-group"
  ],
  "labels": [
   "Form"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "segRow(2)",
  "values": [
   {
    "id": "qt-layout-group",
    "words": [
     "Inline",
     "Stacked"
    ]
   }
  ]
 },
 {
  "sec": "special:Marks",
  "f": "qt-valign-group(layoutAlignHTML)",
  "ids": [
   "qt-valign-group"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "alignBtn"
 },
 {
  "sec": "special:Marks",
  "f": "qt-shape-group: 부호 8(“ ” · « » · 『 』 · ❝ ❞ · / / · [ ] · ( )",
  "ids": [
   "qt-shape-group",
   "qt-shape-add"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "alignBtn 격자(글리프 단추 >5)"
 },
 {
  "sec": "special:Marks",
  "f": "qt-markcol-{color,hex,alpha} · qt-marksize-number · qt-markd",
  "ids": [
   "qt-markcol-color",
   "qt-markcol-hex",
   "qt-markcol-alpha",
   "qt-marksize-number",
   "qt-markdy-number",
   "qt-gap-number",
   "qt-pre-on",
   "qt-post-on"
  ],
  "labels": [
   "Mark color",
   "Mark size",
   "Mark Y",
   "Mark gap",
   "Before",
   "After"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "colorRow + slotNumber(×2) + slotNumber(l"
 }
];
test('G0915 12 quote — 목표 패널(ctgt 12)', async ({ page }) => {
  test.setTimeout(90000);
  await openBlock(page, "addQuoteBlock()", "quote-block");
  await judge(page, ROWS, "quote");
});
