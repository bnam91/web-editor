/* golden-0915-09-label-group.dom.spec.js — 0.9.15 목표 패널 정답지(label-group · ctgt 09.tsv Component 줄 5 · 라벨 = LABEL-DISAMBIG-0915-EN a5fde7ea) · 샤샤 · 지디 배치 B 261212
 *   ★지금 앱(c249b77b9) = 빨이 맞음(시험 먼저 · 0.9.15 앱 고침 뒤 초) · 판정 = _golden0915.js(절 차례 · 칸 id · 영어 라벨 · 끝 슬롯 · 흐림+까닭) · 앱 손 0
 *   ROWS = ctgt 줄 그대로 굳힘(sec = 6 열 목표 절 · ids = 3 열 칸 id(«{a,b}» 펼침 · <i> 꼴 뺌) · labels = 11 열 «라벨 «…»» · endSlot = 9 열 secAdd · dimIds = 3 열 «막힘» 칸) · «그대로»(공용 줄 절 예외) 줄 뺌 */
const { test, expect } = require('@playwright/test');
const { openBlock, judge } = require('./_golden0915.js');
const ROWS = [
 {
  "sec": "kind(Type 띠)",
  "f": "lg-kind-group: H1 · H2 · H3 · Body · Cap · Bullet · Label(흐림) + Tags(눌림",
  "ids": [
   "lg-kind-group"
  ],
  "labels": [
   "Text style"
  ],
  "endSlot": false,
  "dimIds": [
   "lg-kind-group"
  ],
  "part": "kindRow",
  "values": [
   {
    "id": "lg-kind-group",
    "words": [
     "Tags"
    ]
   }
  ],
  "note": "ctgt 09:2 새 줄(md5 e7a7f2b9) · 고르개 통째 흐림 + 까닭(LG_NA.kind) · 미카사 TALL-CTGT-MISS 01~24 · 샤샤 판정 · 지디 OK 261212 · 06 kindRow 와 한 꼴"
 },
 {
  "sec": "kind(Type 띠)",
  "f": "lg-style-select(프리셋 4)",
  "ids": [
   "lg-style-select"
  ],
  "labels": [
   "Preset"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "kindRow",
  "note": "라벨 Presets = Y4(지디 261212 · 영어판 a5fde7ea Preset 갈음)"
 },
 {
  "sec": "special:Tag Group",
  "f": "lg-apply-all-btn(전체 적용) · lg-preset-save-btn · lg-preset-use",
  "ids": [
   "lg-apply-all-btn",
   "lg-preset-save-btn",
   "lg-preset-user-row",
   "lg-preset-overwrite-btn",
   "lg-preset-rename-btn",
   "lg-preset-delete-btn",
   "lg-preset-name-row",
   "lg-preset-name-input",
   "lg-preset-name-ok",
   "lg-preset-name-cancel"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "action(×n) + 글 칸"
 },
 {
  "sec": "special:Tag Group",
  "f": ".prop-align-group .prop-align-btn[data-align](왼쪽·가운데·오른쪽 정렬",
  "ids": [],
  "labels": [
   "Alignment"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "alignBtn",
  "note": "★V: 칸 열쇠 lg-kind-group = 글 꼴 칩 묶음 id(0.9.14 prop-label-group.js:108) → 새 줄로 옮김 · 정렬 단추 id 없음(ctgt 09:5 열쇠 고침 e7a7f2b9) · 라벨 Alignment(Z3) 덧 · 단추 셋 = 아래 «정렬 단추 열쇠» 테스트(judge 는 ids·labels·endSlot·dimIds 만 잼 · _golden0915.js:157-160)"
 },
 {
  "sec": "special:Tag Group",
  "f": "lg-all-height-number(전체 높이 · data-own kind) · lg-item-height",
  "ids": [
   "lg-all-height-number",
   "lg-item-height-number"
  ],
  "labels": [
   "All tags height",
   "Selected tag height"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber"
 },
 {
  "sec": "special:Tag Group",
  "f": "lg-item-color-{color,hex,alpha}(태그 글자)",
  "ids": [
   "lg-item-color-color",
   "lg-item-color-hex",
   "lg-item-color-alpha"
  ],
  "labels": [
   "Tag text color"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "colorRow"
 }
];
test('G0915 09 label-group — 목표 패널(ctgt 09)', async ({ page }) => {
  test.setTimeout(90000);
  await openBlock(page, "addLabelGroupBlock()", "label-group-block");
  await judge(page, ROWS, "label-group");
});
test('G0915 09 label-group — 정렬 단추 열쇠(.prop-align-group [data-align] 셋 · 각 aria-pressed · 눌림 하나)', async ({ page }) => {
  /* 지디 261212 조건부 OK: 정렬 줄 ids [] = judge 가 안 잼(_golden0915.js:157 ids · :158 labels 만) → 셀렉터 열쇠로 덧 · 빨 갈래 = 0.9.14 앱(alignBtn 이 aria-pressed 0 · active class 만 · _helpers.js _iconBtnHtml) */
  test.setTimeout(90000);
  await openBlock(page, "addLabelGroupBlock()", "label-group-block");
  const r = await page.evaluate(() => {
    const b = [...document.querySelectorAll('#panel-right .prop-align-group .prop-align-btn[data-align]')].filter((e) => e.getClientRects().length);
    return { al: b.map((e) => e.dataset.align), pr: b.map((e) => e.getAttribute('aria-pressed')), act: b.map((e) => e.classList.contains('active')), sec: b.map((e) => e.closest('[data-sec]')?.dataset.sec ?? null) };
  });
  expect(r.al, '정렬 단추 셋(왼·가운데·오른)').toEqual(['left', 'center', 'right']);
  expect(r.sec.every((x) => x && x !== 'layout' && x !== 'position'), `Component 블럭 절 안(Layout·Position 정렬과 다름) ${JSON.stringify(r.sec)}`).toBe(true);
  expect(r.pr.every((x) => x === 'true' || x === 'false'), `각 aria-pressed ${JSON.stringify(r.pr)}`).toBe(true);
  expect(r.pr.filter((x) => x === 'true').length, '눌림 하나').toBe(1);
  expect(r.pr.map((x) => x === 'true'), '눌림 = active 와 같음').toEqual(r.act);
});
