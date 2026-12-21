/* golden-0915-38-modal.dom.spec.js — 0.9.15 목표 패널 정답지(modal · ctgt 38.tsv Component 줄 4 · 라벨 = LABEL-DISAMBIG-0915-EN a5fde7ea) · 샤샤 · 지디 배치 B 261212
 *   ★지금 앱(c249b77b9) = 빨이 맞음(시험 먼저 · 0.9.15 앱 고침 뒤 초) · 판정 = _golden0915.js(절 차례 · 칸 id · 영어 라벨 · 끝 슬롯 · 흐림+까닭) · 앱 손 0
 *   ROWS = ctgt 줄 그대로 굳힘(sec = 6 열 목표 절 · ids = 3 열 칸 id(«{a,b}» 펼침 · <i> 꼴 뺌) · labels = 11 열 «라벨 «…»» · endSlot = 9 열 secAdd · dimIds = 3 열 «막힘» 칸) · «그대로»(공용 줄 절 예외) 줄 뺌 */
const { test } = require('@playwright/test');
const { openBlock, judge } = require('./_golden0915.js');
const ROWS = [
 {
  "sec": "kind(Type 띠)",
  "f": "mdl-variant(형태 6 · #364 지디 ⓐ2 261217 = grid-2 «2-column grid» 덧 · 옛 «Framed» 뺌(프레임화 = 머리 메뉴 «Frame» · #117 · K5))",
  "ids": [
   "mdl-variant"
  ],
  "labels": [
   "Variant"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "kindRow",
  "values": [
   {
    "id": "mdl-variant",
    "words": [
     "Default box",
     "Title + Body",
     "Icon + Text",
     "Icon stack",
     "2-column grid",
     "Dashed stroke"
    ]
   }
  ]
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
  "f": "mdl-pf-side-group(왼쪽·오른쪽) · 지디 02:5x 줄 셋 ①",
  "ids": [
   "mdl-pf-side-group"
  ],
  "labels": [
   "Side"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "segRow"
 },
 {
  "sec": "special:Profile",
  "f": "mdl-pf-size-number · 지디 02:5x 줄 셋 ②",
  "ids": [
   "mdl-pf-size-number"
  ],
  "labels": [
   "Size"
  ],
  "full": { "mdl-pf-size-number": "Profile size" },
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber"
 },
 {
  "sec": "special:Profile",
  "f": "mdl-pf-overlay · 지디 02:5x 줄 셋 ③",
  "ids": [
   "mdl-pf-overlay"
  ],
  "labels": [
   "Overlay"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "check"
 }
];
const ICON_ROWS = ROWS.filter((r) => !r.sec.startsWith('special:Profile'));   // 아이콘 꼴(isIcon) 에서만 그리는 줄
const PROFILE_ROWS = ROWS.filter((r) => r.sec.startsWith('kind') || r.sec.startsWith('special:Profile'));   // plain + 프로필 있음(isPlainish · pfKind) 에서만
/* 장면 차림(마른 판 261212): 기본 변형(plain)은 아이콘 줄을 안 그리고 · 프로필 줄은 프로필(이모지·그림)이 있어야 그림 → 두 장면으로 나눔 · 단언 지움 0 */
test('G0915 38 modal — 목표 패널(ctgt 38) · 아이콘 꼴(variant icon)', async ({ page }) => {
  test.setTimeout(90000);
  await openBlock(page, "addModalBlock({ variant: 'icon' })", "modal-block");
  await judge(page, ICON_ROWS, "modal(icon)");
});
test('G0915 38 modal — 목표 패널(ctgt 38) · 프로필 있음(variant plain)', async ({ page }) => {
  test.setTimeout(90000);
  await openBlock(page, "addModalBlock({ variant: 'plain' })", "modal-block", "window.__gT.dataset.profileEmoji = '🙂'; window.renderModalBlock?.(window.__gT); window.showModalProperties(window.__gT);");
  await judge(page, PROFILE_ROWS, "modal(profile)");
});
