/* golden-0915-47-banner02.dom.spec.js — 0.9.15 목표 패널 정답지(banner02 · ctgt 47.tsv Component 줄 6 · 라벨 = LABEL-DISAMBIG-0915-EN a5fde7ea) · 샤샤 · 지디 배치 B 261212
 *   ★지금 앱(c249b77b9) = 빨이 맞음(시험 먼저 · 0.9.15 앱 고침 뒤 초) · 판정 = _golden-0915.js(절 차례 · 칸 id · 영어 라벨 · 끝 슬롯 · 흐림+까닭) · 앱 손 0
 *   ROWS = ctgt 줄 그대로 굳힘(sec = 6 열 목표 절 · ids = 3 열 칸 id(«{a,b}» 펼침 · <i> 꼴 뺌) · labels = 11 열 «라벨 «…»» · endSlot = 9 열 secAdd · dimIds = 3 열 «막힘» 칸) · «그대로»(공용 줄 절 예외) 줄 뺌 · values = 11 열 «값 낱말»(지디 261212 칩 «전체» → «All») */
const { test } = require('@playwright/test');
const { openBlock, judge } = require('./_golden-0915.js');
const ROWS = [
 {
  "sec": "kind(Type 띠)",
  "f": "bn2-variant(변형 2)",
  "ids": [
   "bn2-variant"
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
  "f": "bn2-line-chips: 줄 칩 Label·Title·Sub·전체(data-line-chip)",
  "ids": [
   "bn2-line-chips"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "segRow(wrap)",
  "values": [
   {
    "id": "bn2-line-chips",
    "words": [
     "All",
     "Label",
     "Title",
     "Caption",
     "Expand all"
    ]
   }
  ]
 },
 {
  "sec": "content",
  "f": "content|select 줄 역할(Label·Title·Subtitle · data-line-kind) ·",
  "ids": [],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "itemGroup(항목 묶음 상자 · 14784 · 글 줄 반복) + d"
 },
 {
  "sec": "content(머리 ＋)",
  "f": "bn2-line-add(+ 텍스트 줄 추가)",
  "ids": [
   "bn2-line-add"
  ],
  "labels": [],
  "endSlot": true,
  "dimIds": [],
  "part": "secAdd"
 },
 {
  "sec": "content",
  "f": "bn2-img-upload · bn2-img-clear · bn2-fit-group(꽉 채우기·원본 비율)",
  "ids": [
   "bn2-img-upload",
   "bn2-img-clear",
   "bn2-fit-group"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "imgPickRow + segRow",
  "values": [
   {
    "id": "bn2-fit-group",
    "words": [
     "Fill",
     "Fit"
    ]
   }
  ]
 },
 {
  "sec": "special:Banner",
  "f": "bn2-swap(좌우 바꾸기)",
  "ids": [
   "bn2-swap"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "action"
 }
];
test('G0915 47 banner02 — 목표 패널(ctgt 47)', async ({ page }) => {
  test.setTimeout(90000);
  await openBlock(page, "addBanner02Block()", "banner02-block", "window.updateBanner02Block(window.__gT.id, { imgSrc: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==' }); window.showBanner02Properties(window.__gT);");   // 장면 차림: 그림 넣은 배너(#bn2-img-clear 는 그림 있을 때만 · prop-banner02.js:217 · 마른 판 261212)
  await judge(page, ROWS, "banner02");
});
