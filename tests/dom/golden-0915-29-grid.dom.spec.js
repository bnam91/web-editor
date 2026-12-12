/* golden-0915-29-grid.dom.spec.js — 0.9.15 목표 패널 정답지(old-grid 29 grid · ctgt 29.tsv md5 293daee3 Component 줄 · 라벨 = LABEL-DISAMBIG-0915-EN a5fde7ea + X 판정 두 묶음 + 지디 261212(Selected Line · Sides · Flatten columns)) · 쟝 · 지디 배치 B 261212
 *   ★지금 앱(c249b77b9) = 빨이 맞음(시험 먼저 · 0.9.15 앱 고침 뒤 초) · 판정 = _golden0915.js(샤샤 · 복사 0) · 앱 손 0
 *   ROWS = ctgt 줄 그대로(sec = 6 열 · Content › 하위 절은 sub 로 적고 판정은 content 절 · ids = 3 열 «{a,b}» 펼침 · labels = 11 열 «라벨 «…»» · endSlot = 절 머리 ＋(secAdd))
 *   뺀 줄(PARITY 대기 · ctgt «손 0»): ctgt:28 grd-kid-add-kind(+ 자식 더하기 sele · 머리(탭 밖) grd-target = 아래 G-head 따로(절 밖이라 judge 밖) */
const { test, expect } = require('@playwright/test');
const { openBlock, judge } = require('./_golden0915.js');
const ROWS = [
 {
  "sec": "content",
  "sub": "Nested Lines",
  "f": "ctgt:3 grd-nest-hint · grd-nest-outer-btn",
  "ids": [
   "grd-nest-hint",
   "grd-nest-outer-btn"
  ],
  "labels": [
   "Select parent row"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "보기 글 + action"
 },
 {
  "sec": "content",
  "sub": "Columns",
  "f": "ctgt:4 grd-nest-valign-group: 위·가운데·아래(data-nva)",
  "ids": [
   "grd-nest-valign-group"
  ],
  "labels": [
   "Column alignment"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "alignBtn"
 },
 {
  "sec": "content",
  "sub": "Lines",
  "f": "ctgt:5 grd-line-add-kind(줄 더하기 select «+ 줄 추가…»)",
  "ids": [
   "grd-line-add-kind"
  ],
  "labels": [],
  "endSlot": true,
  "dimIds": [],
  "part": "secAdd(+ 종류 메뉴)"
 },
 {
  "sec": "content",
  "sub": "Selected Line",
  "f": "ctgt:6 grd-line-kind(줄 종류)",
  "ids": [
   "grd-line-kind"
  ],
  "labels": [
   "Line style"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "dropdown"
 },
 {
  "sec": "content",
  "sub": "Lines",
  "f": "ctgt:7 grd-line-dup-btn · grd-line-del-btn",
  "ids": [
   "grd-line-dup-btn",
   "grd-line-del-btn"
  ],
  "labels": [
   "Duplicate row"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "itemRow(⧉ · −)"
 },
 {
  "sec": "content",
  "sub": "Lines",
  "f": "ctgt:8 grd-cell-add-icon-btn(+ 아이콘 (K))",
  "ids": [
   "grd-cell-add-icon-btn"
  ],
  "labels": [
   "Add icon (K)"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "secAdd"
 },
 {
  "sec": "content",
  "sub": "Lines",
  "f": "ctgt:9 grd-line-summary(보기 글)",
  "ids": [
   "grd-line-summary"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "보기 글(예외)"
 },
 {
  "sec": "content",
  "sub": "Selected Line",
  "f": "ctgt:10 grd-line-gap-h",
  "ids": [
   "grd-line-gap-h"
  ],
  "labels": [
   "Spacer"
  ],
  "full": { "grd-line-gap-h": "Spacer height" },
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber"
 },
 {
  "sec": "content",
  "sub": "Divider",
  "f": "ctgt:11 grd-divider-h",
  "ids": [
   "grd-divider-h"
  ],
  "labels": [
   "Divider weight"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber"
 },
 {
  "sec": "content",
  "sub": "Divider",
  "f": "ctgt:12 grd-divider-w-slider + grd-divider-w",
  "ids": [
   "grd-divider-w-slider",
   "grd-divider-w"
  ],
  "labels": [
   "Divider length"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "icon-input(scrub)"
 },
 {
  "sec": "content",
  "sub": "Divider",
  "f": "ctgt:13 grd-divider-{color,hex}(alpha 없음 · «기본» 빈 값)",
  "ids": [
   "grd-divider-color",
   "grd-divider-hex"
  ],
  "labels": [
   "Divider color"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "colorRow"
 },
 {
  "sec": "content",
  "sub": "Selected Line",
  "f": "ctgt:14 grd-line-align(가로 정렬 · 이 줄 · select 4 = 기본·왼·가운데·오",
  "ids": [
   "grd-line-align"
  ],
  "labels": [
   "Row alignment"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "dropdown"
 },
 {
  "sec": "content",
  "sub": "Pill",
  "f": "ctgt:15 grd-badge-{color,hex}(알약 배경 · alpha 없음 · «없음» 빈 값)",
  "ids": [
   "grd-badge-color",
   "grd-badge-hex"
  ],
  "labels": [
   "Pill fill"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "colorRow"
 },
 {
  "sec": "content",
  "sub": "Pill",
  "f": "ctgt:16 grd-badge-radius-slider + grd-badge-radius",
  "ids": [
   "grd-badge-radius-slider",
   "grd-badge-radius"
  ],
  "labels": [
   "Pill radius"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "icon-input(scrub)"
 },
 {
  "sec": "content",
  "sub": "Selected Line",
  "f": "ctgt:17 grd-line-reset",
  "ids": [
   "grd-line-reset"
  ],
  "labels": [
   "↺ Reset"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "action"
 },
 {
  "sec": "content",
  "sub": "Image",
  "f": "ctgt:18 grd-img-pick-btn",
  "ids": [
   "grd-img-pick-btn"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "imgPickRow"
 },
 {
  "sec": "content",
  "sub": "Image",
  "f": "ctgt:19 grd-img-width-pct · grd-img-height · grd-img-radiu",
  "ids": [
   "grd-img-width-pct",
   "grd-img-height",
   "grd-img-radius"
  ],
  "labels": [
   "Image width",
   "Image height",
   "Image radius"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber(×3)"
 },
 {
  "sec": "content",
  "sub": "Columns",
  "f": "ctgt:20 grd-halign-group: 왼쪽·가운데(수평)·오른쪽 정렬(data-ha · 모든 열",
  "ids": [
   "grd-halign-group"
  ],
  "labels": [
   "Horizontal alignment"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "alignBtn"
 },
 {
  "sec": "special:Grid",
  "sub": null,
  "f": "ctgt:21 grd-col-ratio · grd-col-ratio-reset",
  "ids": [
   "grd-col-ratio",
   "grd-col-ratio-reset"
  ],
  "labels": [
   "Ratio"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "글 칸(글 식 예외) + action"
 },
 {
  "sec": "special:Grid",
  "sub": null,
  "f": "ctgt:22 grd-flatten-cols(«줄 묶음»으로 접기)",
  "ids": [
   "grd-flatten-cols"
  ],
  "labels": [
   "Flatten columns"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "secAdd(머리 … 더보기 메뉴 항목 · Design MORE_ICON"
 },
 {
  "sec": "special:Block Outline",
  "sub": null,
  "f": "ctgt:23 grd-outline-on(블럭 외곽선 머리 ＋/−)",
  "ids": [
   "grd-outline-on"
  ],
  "labels": [],
  "endSlot": true,
  "dimIds": [],
  "part": "secAdd(toggle)"
 },
 {
  "sec": "special:Block Outline",
  "sub": null,
  "f": "ctgt:24 grd-outline-group(위·오른·아래·왼·사방·없음 = edgeSelect)",
  "ids": [
   "grd-outline-group"
  ],
  "labels": [
   "Sides"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "edgeSelect(표준 Stroke 부품 · 그대로)"
 },
 {
  "sec": "special:Block Outline",
  "sub": null,
  "f": "ctgt:25 grd-outline-stroke-*(굵기 등 strokeSectionHTML) · grd",
  "ids": [
   "grd-outline-color",
   "grd-outline-hex"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "표준 Stroke 부품 + colorRow"
 },
 {
  "sec": "special:Cell Lines",
  "sub": null,
  "f": "ctgt:26 grd-rule-on(칸 사이 줄 머리 ＋/−)",
  "ids": [
   "grd-rule-on"
  ],
  "labels": [],
  "endSlot": true,
  "dimIds": [],
  "part": "secAdd(toggle)"
 },
 {
  "sec": "special:Cell Lines",
  "sub": null,
  "f": "ctgt:27 grd-{col,row}rule-{all,w,inset,span,color,hex}",
  "ids": [
   "grd-colrule-all",
   "grd-colrule-w",
   "grd-colrule-inset",
   "grd-colrule-span",
   "grd-colrule-color",
   "grd-colrule-hex",
   "grd-rowrule-all",
   "grd-rowrule-w",
   "grd-rowrule-inset",
   "grd-rowrule-span",
   "grd-rowrule-color",
   "grd-rowrule-hex"
  ],
  "labels": [
   "Columns",
   "Rows",
   "Line weight / Inset",
   "Span",
   "Line color"
  ],
  "endSlot": false,
  "dimIds": [],
  "part": "check + slotNumber + segRow + colorRow"
 }
];
test('G0915 29 grid — 목표 패널(ctgt 29)', async ({ page }) => {
  test.setTimeout(90000);
  await openBlock(page, "addGridBlock()", "grid-block");
  await judge(page, ROWS, "grid");
});
test('G0915 29 grid — 머리 대상 고르개 라벨·값 낱말(ctgt:2 · LABEL-EN :210)', async ({ page }) => {
  test.setTimeout(90000);
  await openBlock(page, "addGridBlock()", "grid-block");
  const h = await page.evaluate(() => { const r = document.getElementById('grd-target-row'); return { lab: r?.querySelector('.prop-label')?.textContent.trim() ?? null, opts: [...(document.getElementById('grd-target')?.options || [])].map((o) => o.textContent.trim()) }; });
  expect.soft(h.lab, '★③ grid 머리 라벨 «Target»').toBe('Target');
  for (const w of ['Grid block', 'All cells']) expect.soft(h.opts.includes(w), `★⑥ grid #grd-target 값 낱말 «${w}» (지금 ${JSON.stringify(h.opts)})`).toBe(true);
});
