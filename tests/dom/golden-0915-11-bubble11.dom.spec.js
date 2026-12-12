/* golden-0915-11-bubble11.dom.spec.js — 0.9.15 목표 패널 정답지(bubble11 · ctgt 11.tsv Component 줄 3 · 라벨 = LABEL-DISAMBIG-0915-EN a5fde7ea) · 샤샤 · 지디 배치 B 261212
 *   ★지금 앱(c249b77b9) = 빨이 맞음(시험 먼저 · 0.9.15 앱 고침 뒤 초) · 판정 = _golden-0915.js(절 차례 · 칸 id · 영어 라벨 · 끝 슬롯 · 흐림+까닭) · 앱 손 0
 *   ROWS = ctgt 줄 그대로 굳힘(sec = 6 열 목표 절 · ids = 3 열 칸 id(«{a,b}» 펼침 · <i> 꼴 뺌) · labels = 11 열 «라벨 «…»» · endSlot = 9 열 secAdd · dimIds = 3 열 «막힘» 칸) · «그대로»(공용 줄 절 예외) 줄 뺌 */
const { test } = require('@playwright/test');
const { openBlock, judge } = require('./_golden-0915.js');
const ROWS = [
 {
  "sec": "kind(Type 띠)",
  "f": "kind|button H1 · H2 · H3 · Body · Cap · Bullet(글 꼴 칩 6",
  "ids": [
   "txt-kind"
  ],
  "labels": [
   "Text style"
  ],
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
     "Bullet"
    ]
   }
  ],
  "note": "ctgt 11:2 새 줄(md5 3ea06610) · 미카사 TALL-CTGT-MISS 01~24 · 샤샤 판정 · 지디 OK 261212 · 06 kindRow 와 한 꼴"
 },
 {
  "sec": "special:Bubble",
  "f": "bubble-style-select(스타일 3)",
  "ids": [
   "bubble-style-select"
  ],
  "labels": [
   "Style"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "segRow",
  "values": [
   {
    "id": "bubble-style-select",
    "words": [
     "Default"
    ]
   }
  ]
 },
 {
  "sec": "special:Bubble",
  "f": "bubble-tail-left · bubble-tail-center · bubble-tail-right(말꼬",
  "ids": [
   "bubble-tail-left",
   "bubble-tail-center",
   "bubble-tail-right"
  ],
  "labels": [
   "Tail"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "alignBtn",
  "values": [
   {
    "sel": "#bubble-tail-left, #bubble-tail-center, #bubble-tail-right",
    "words": [
     "Left tail",
     "No tail",
     "Right tail"
    ]
   }
  ]
 },
 {
  "sec": "special:Bubble",
  "f": "bubble-show-sender(발신자 이름)",
  "ids": [
   "bubble-show-sender"
  ],
  "labels": [
   "Sender name"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "check"
 }
];
test('G0915 11 bubble11 — 목표 패널(ctgt 11)', async ({ page }) => {
  test.setTimeout(90000);
  await openBlock(page, "addSpeechBubbleBlock('left')", "text-block");
  await judge(page, ROWS, "bubble11");
});
