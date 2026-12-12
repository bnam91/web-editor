/* golden-0915-13-liner13.dom.spec.js — 0.9.15 목표 패널 정답지(liner13 · ctgt 13.tsv Component 줄 2 · 라벨 = LABEL-DISAMBIG-0915-EN a5fde7ea) · 샤샤 · 지디 배치 B 261212
 *   ★지금 앱(c249b77b9) = 빨이 맞음(시험 먼저 · 0.9.15 앱 고침 뒤 초) · 판정 = _golden-0915.js(절 차례 · 칸 id · 영어 라벨 · 끝 슬롯 · 흐림+까닭) · 앱 손 0
 *   ROWS = ctgt 줄 그대로 굳힘(sec = 6 열 목표 절 · ids = 3 열 칸 id(«{a,b}» 펼침 · <i> 꼴 뺌) · labels = 11 열 «라벨 «…»» · endSlot = 9 열 secAdd · dimIds = 3 열 «막힘» 칸) · «그대로»(공용 줄 절 예외) 줄 뺌 */
const { test } = require('@playwright/test');
const { openBlock, judge } = require('./_golden-0915.js');
const ROWS = [
 {
  "sec": "special:Liner",
  "f": "lnr-preset(Preset 5: 둥글게·위 아치·아래 오목·물결·원형)",
  "ids": [
   "lnr-preset"
  ],
  "labels": [
   "Preset"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "dropdown(«직접» 줄 + ↺ 다시 적용 · 쿠폰 꼴)",
  "values": [
   {
    "id": "lnr-preset",
    "words": [
     "Rounded",
     "Arc up",
     "Arc down",
     "Wave"
    ]
   }
  ]
 },
 {
  "sec": "special:Curve",
  "f": "lnr-curvature · lnr-startangle · lnr-radius(빈 값 = 자동) · lnr-",
  "ids": [
   "lnr-curvature",
   "lnr-startangle",
   "lnr-radius",
   "lnr-flip"
  ],
  "labels": [
   "Bend",
   "Start angle",
   "Radius",
   "Flip"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber(×3) + check"
 }
];
test('G0915 13 liner13 — 목표 패널(ctgt 13)', async ({ page }) => {
  test.setTimeout(90000);
  await openBlock(page, "addLinerBlock('arc-up')", "text-block");
  await judge(page, ROWS, "liner13");
});
