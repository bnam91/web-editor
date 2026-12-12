/* golden-0915-36-chat.dom.spec.js — 0.9.15 목표 패널 정답지(chat · ctgt 36.tsv Component 줄 7 · 라벨 = LABEL-DISAMBIG-0915-EN a5fde7ea) · 샤샤 · 지디 배치 B 261212
 *   ★지금 앱(c249b77b9) = 빨이 맞음(시험 먼저 · 0.9.15 앱 고침 뒤 초) · 판정 = _golden0915.js(절 차례 · 칸 id · 영어 라벨 · 끝 슬롯 · 흐림+까닭) · 앱 손 0
 *   ROWS = ctgt 줄 그대로 굳힘(sec = 6 열 목표 절 · ids = 3 열 칸 id(«{a,b}» 펼침 · <i> 꼴 뺌) · labels = 11 열 «라벨 «…»» · endSlot = 9 열 secAdd · dimIds = 3 열 «막힘» 칸) · «그대로»(공용 줄 절 예외) 줄 뺌 */
const { test } = require('@playwright/test');
const { openBlock, judge } = require('./_golden0915.js');
const ROWS = [
 {
  "sec": "content",
  "f": "chb-show-profile · chb-show-name",
  "ids": [
   "chb-show-profile",
   "chb-show-name"
  ],
  "labels": [
   "Profile",
   "Show name"
  ],
  "full": { "chb-show-profile": "Profile image" },
  "endSlot": false,
  "dimIds": [],
  "part": "check(×2)"
 },
 {
  "sec": "content",
  "f": ".chb-prop-item 말 카드: .chb-profile-thumb · .chb-profile-file ",
  "ids": [],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "itemGroup(항목 묶음 상자 · 14784 · 말 카드 반복) + "
 },
 {
  "sec": "content(카드 몸)",
  "f": ".chb-align-btn 좌측 정렬·우측 정렬",
  "ids": [],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "segRow(2)",
  "values": [
   {
    "sel": ".chb-align-btn",
    "words": [
     "Left",
     "Right"
    ]
   }
  ]
 },
 {
  "sec": "content(카드 몸)",
  "f": ".chb-stars-toggle(말풍선 상단에 별점 표시) · .chb-stars-num(막힘: 별점 꺼짐)",
  "ids": [],
  "labels": [],
  "endSlot": false,
  "dimIds": [
   "chb-stars-num"
  ],
  "part": "check + slotNumber(effectRowHTML 켬+아래 한 "
 },
 {
  "sec": "content(카드 몸)",
  "f": ".chb-text-input(textarea) · .chb-del-btn(삭제)",
  "ids": [],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "글 칸 + itemRow −"
 },
 {
  "sec": "content(머리 ＋)",
  "f": "chb-add-msg(+ 대화 추가하기)",
  "ids": [
   "chb-add-msg"
  ],
  "labels": [],
  "endSlot": true,
  "dimIds": [],
  "part": "secAdd"
 },
 {
  "sec": "special:Chat",
  "f": "chb-color-left-{color,hex,alpha} · chb-color-right-{color,he",
  "ids": [
   "chb-color-left-color",
   "chb-color-left-hex",
   "chb-color-left-alpha",
   "chb-color-right-color",
   "chb-color-right-hex",
   "chb-color-right-alpha"
  ],
  "labels": [
   "Left text",
   "Right text"
  ],
  "full": { "chb-color-left-hex": "Left text color", "chb-color-right-hex": "Right text color" },
  "endSlot": false,
  "dimIds": [],
  "part": "colorRow(×2)"
 }
];
test('G0915 36 chat — 목표 패널(ctgt 36)', async ({ page }) => {
  test.setTimeout(90000);
  await openBlock(page, "addChatBlock()", "chat-block");
  await judge(page, ROWS, "chat");
});
