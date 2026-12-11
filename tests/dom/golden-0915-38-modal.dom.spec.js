/* golden-0915-38-modal.dom.spec.js — 0.9.15 목표 패널 정답지(modal · ctgt 38.tsv Component 줄 4 · 라벨 = LABEL-DISAMBIG-0915-EN a5fde7ea) · 샤샤 · 지디 배치 B 261212
 *   ★지금 앱(c249b77b9) = 빨이 맞음(시험 먼저 · 0.9.15 앱 고침 뒤 초) · 판정 = _golden-0915.js(절 차례 · 칸 id · 영어 라벨 · 끝 슬롯 · 흐림+까닭) · 앱 손 0
 *   ROWS = ctgt 줄 그대로 굳힘(sec = 6 열 목표 절 · ids = 3 열 칸 id(«{a,b}» 펼침 · <i> 꼴 뺌) · labels = 11 열 «라벨 «…»» · endSlot = 9 열 secAdd · dimIds = 3 열 «막힘» 칸) · «그대로»(공용 줄 절 예외) 줄 뺌 */
const { test } = require('@playwright/test');
const { openBlock, judge } = require('./_golden-0915.js');
const ROWS = [
 {
  "sec": "kind(Type 띠)",
  "f": "mdl-variant(형태 6)",
  "ids": [
   "mdl-variant"
  ],
  "labels": [
   "Variant"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "kindRow"
 },
 {
  "sec": "content",
  "f": "mdl-icon-pick · mdl-icon-more · mdl-isize-number",
  "ids": [
   "mdl-icon-pick",
   "mdl-icon-more",
   "mdl-isize-number"
  ],
  "labels": [
   "Icon",
   "Icon size"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "imgPickRow(«아이콘 선택») + slotNumber"
 },
 {
  "sec": "special:Profile",
  "f": "mdl-pf-img-btn · mdl-pf-img-input · mdl-pf-emoji · mdl-pf-cl",
  "ids": [
   "mdl-pf-img-btn",
   "mdl-pf-img-input",
   "mdl-pf-emoji",
   "mdl-pf-clear"
  ],
  "labels": [
   "Emoji"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "imgPickRow + 글 칸"
 },
 {
  "sec": "special:Profile",
  "f": "mdl-pf-side-group(왼쪽·오른쪽) · mdl-pf-size-number · mdl-pf-over",
  "ids": [
   "mdl-pf-side-group",
   "mdl-pf-size-number",
   "mdl-pf-overlay"
  ],
  "labels": [
   "Side",
   "Profile size",
   "Overlay"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "segRow + slotNumber + check"
 }
];
test('G0915 38 modal — 목표 패널(ctgt 38)', async ({ page }) => {
  test.setTimeout(90000);
  await openBlock(page, "addModalBlock()", "modal-block");
  await judge(page, ROWS, "modal");
});
