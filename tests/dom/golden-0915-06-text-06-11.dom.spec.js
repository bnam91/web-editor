/* golden-0915-06-text-06-11.dom.spec.js — 0.9.15 목표 패널 정답지(text-06-11 · ctgt 06.tsv Component 줄 1 · 라벨 = LABEL-DISAMBIG-0915-EN a5fde7ea) · 샤샤 · 지디 배치 B 261212
 *   ★지금 앱(c249b77b9) = 빨이 맞음(시험 먼저 · 0.9.15 앱 고침 뒤 초) · 판정 = _golden-0915.js(절 차례 · 칸 id · 영어 라벨 · 끝 슬롯 · 흐림+까닭) · 앱 손 0
 *   ROWS = ctgt 줄 그대로 굳힘(sec = 6 열 목표 절 · ids = 3 열 칸 id(«{a,b}» 펼침 · <i> 꼴 뺌) · labels = 11 열 «라벨 «…»» · endSlot = 9 열 secAdd · dimIds = 3 열 «막힘» 칸) · «그대로»(공용 줄 절 예외) 줄 뺌 */
const { test } = require('@playwright/test');
const { openBlock, judge } = require('./_golden-0915.js');
const ROWS = [
 {
  "sec": "kind(Type 띠)",
  "f": "kind|button H1 · H2 · H3 · Body · Cap · Bullet · Label(글 꼴 칩",
  "ids": [
   "txt-kind"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "kindRow",
  "values": [
   {
    "id": "txt-kind",
    "words": [
     "H1",
     "H2",
     "H3",
     "Body",
     "Cap",
     "Bullet",
     "Label"
    ]
   }
  ],
  "note": "ctgt 06:2 11 열 «★칩 7 → select option 7(C2 >5) · 바깥 id txt-kind(P14)» 그대로 · 마른 판 261212 단언 채움"
 }
];
test('G0915 06 text-06-11 — 목표 패널(ctgt 06)', async ({ page }) => {
  test.setTimeout(90000);
  await openBlock(page, "addTextBlock('label')", "text-block");
  await judge(page, ROWS, "text-06-11");
});
