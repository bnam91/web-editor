/* golden-0915-ng-new-grid.dom.spec.js — 0.9.15 목표 패널 정답지(구운 new-grid · ctgt ng.tsv 0c97c628 Component 줄 13 · typo 것 읽기만) · 네갭 · 지디 배치 B 261212
 *   ★지금 앱(c249b77b9) = 빨이 맞음(시험 먼저 · 0.9.15 앱 고침 뒤 초) · 판정 = _golden0915.js(샤샤 · ① 절 차례 ② 칸 id ③ 영어 라벨 ④ 끝 슬롯 ⑤ 흐림+까닭 ⑥ 값 낱말) · 앱 손 0
 *   ROWS = ctgt 줄 그대로(sec = 6 열 · ids = 3 열 «{a,b}» 펼침) · labels = LABEL-DISAMBIG-0915-EN c81bfffb · 구운 판 bee0790b9 ctgtb3 lab(영어일 때) · values = 같은 표 §6 «Custom»(목록 밖 값일 때만) 뺌
 *   ngc = ctgt ngc.tsv 5f4f779b Component 줄 3 — 같은 파일(여는 길 한 벌)
 *   여는 길 = 이 파일 openGrid(샤샤 openBlock 은 못 씀: ⑴ 새 그리드 = 관리자 문(frameGridCreateOk) → __admin._forceState(다른 그리드 spec 꼴) ⑵ openBlock 의 글 eval 이 그리드 뒤 CSP 에 막힘 ⑶ 칸 = 첫 누름 호스트 · 다음 누름 칸(앱 길))
 *   ★«Cell Lines» 두 낱말 절 = 샤샤 secOf 고침 1ab597d8a 뒤에야 바로 찾음(11a3eeba8 secOf = «Cell» 만) — 탑 08:30 한 벌 때 같이 감
 *   뺀 단언(까닭): ['ss-grid-bbg-toggle'] 라벨 = EN 판 없음(f6 셋째 묶음) · #ss-grid-bbg-off = 블럭 배경 켰을 때만 · #ss-grid-bbg-off-self = 블럭 배경 켰을 때만 · [] 라벨 = EN 판 없음(f6 셋째 묶음) · #ss-grid-merge-range = 칸 범위 골랐을 때만 · [] 라벨 = EN 판 없음(f6 셋째 묶음) · #ss-grid-ratio-reset 값 낱말 ['Equal'] = 단추 자기 글(도우미 ⑥ 은 칸 안 button·option 만 봄 → 탑 합칠 때 덧 거리) · ['ss-grid-rowh-0', 'ss-grid-rowh-1'] 라벨 = EN 판 없음(f6 셋째 묶음) · #ss-grid-band-rowh = 띠(band) 꼴에서만 · [] 라벨 = EN 판 없음(f6 셋째 묶음) · #ss-grid-band-colw = 띠(band) 꼴에서만 · [] 라벨 = EN 판 없음(f6 셋째 묶음) · ['ss-gl-box-w', 'ss-gl-col-w'] 라벨 = EN 판 없음(f6 셋째 묶음) · ['ss-gl-box-color', 'ss-gl-col-color'] 라벨 = EN 판 없음(f6 셋째 묶음) · ['ss-gl-box-style', 'ss-gl-outer-style'] 라벨 = EN 판 없음(f6 셋째 묶음) · ['ss-gl-col-inset', 'ss-gl-row-inset'] 라벨 = EN 판 없음(f6 셋째 묶음) · ['ss-gl-outer-s0', 'ss-gl-outer-s1'] 라벨 = EN 판 없음(f6 셋째 묶음) · ['ss-gcell-at', 'ss-gcell-span'] 라벨 = EN 판 없음(f6 셋째 묶음) · ['ss-gcell-merge-right', 'ss-gcell-merge-down'] 라벨 = EN 판 없음(f6 셋째 묶음) · #ss-gcell-merge-right 값 낱말 ['Merge right', 'Merge down', 'Unmerge cells'] = 단추 자기 글(도우미 ⑥ 은 칸 안 button·option 만 봄 → 탑 합칠 때 덧 거리)
 */
const { test } = require('@playwright/test');
const { judge } = require('./_golden0915.js');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
async function openGrid(page, cell) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.deselectAll?.(); await window.addSection();
    window.selectSection([...document.querySelectorAll('#canvas .section-block')].pop()); window._activeFrame = null;
    window.__gHost = document.getElementById(window.addFrameGrid({ cols: 2, rows: 2 })); });
  await page.waitForFunction(() => !!window.__gHost, null, { timeout: 15000 });
  const press = (c) => page.evaluate((c) => { const h = window.__gHost, el = c ? [...h.children].find((k) => window.isFrameGridCell(k)) : h; window.__gT = el; el.scrollIntoView({ block: 'center' });
    const b = el.getBoundingClientRect(), x = c ? b.left + b.width / 2 : b.left + 3, y = c ? b.top + b.height / 2 : b.top + 3, t = document.elementFromPoint(x, y) || el;
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: x, clientY: y };
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach((k) => t.dispatchEvent(new (k.startsWith('pointer') ? PointerEvent : MouseEvent)(k, o))); }, c);
  await page.evaluate(() => window.deselectAll?.());
  await press(cell);
  if (cell && !(await page.evaluate(() => window.__gT.classList.contains('selected')))) { await page.waitForTimeout(400); await press(cell); }   // 첫 누름 = 호스트 · 다음 = 칸
  await rpTab(page, 'component');
  return errs;
}
const ROWS_NG = [
 {
  "sec": "special:Grid",
  "f": "ss-grid-bbg-toggle",
  "ids": [
   "ss-grid-bbg-toggle"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "action"
 },
 {
  "sec": "special:Grid",
  "f": "ss-grid-bbg-off · ss-grid-bbg-off-self",
  "ids": [],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "action"
 },
 {
  "sec": "special:Grid",
  "f": "ss-grid-merge-range",
  "ids": [],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "action"
 },
 {
  "sec": "special:Grid",
  "f": "ss-grid-ratio · ss-grid-ratio-reset",
  "ids": [
   "ss-grid-ratio",
   "ss-grid-ratio-reset"
  ],
  "labels": [
   "Ratio"
  ],
  "full": { "ss-grid-ratio": "Column ratio" },
  "endSlot": false,
  "dimIds": [],
  "part": "글 칸(글 식 «1:2:1» · 예외) + action"
 },
 {
  "sec": "special:Grid",
  "f": "ss-grid-rowh-{0,1}(행 수만큼 · <i>)",
  "ids": [
   "ss-grid-rowh-0",
   "ss-grid-rowh-1"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber(×행)"
 },
 {
  "sec": "special:Grid",
  "f": "ss-grid-band-rowh",
  "ids": [],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber"
 },
 {
  "sec": "special:Grid",
  "f": "ss-grid-band-colw",
  "ids": [],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber"
 },
 {
  "sec": "special:Cell Lines",
  "f": "ss-gl-box-w · ss-gl-col-w · ss-gl-row-w · ss-gl-outer-w",
  "ids": [
   "ss-gl-box-w",
   "ss-gl-col-w",
   "ss-gl-row-w",
   "ss-gl-outer-w"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber(×4)"
 },
 {
  "sec": "special:Cell Lines",
  "f": "ss-gl-box-color · ss-gl-col-color · ss-gl-row-color · ss-gl-outer-colo",
  "ids": [
   "ss-gl-box-color",
   "ss-gl-col-color",
   "ss-gl-row-color",
   "ss-gl-outer-color"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "colorRow"
 },
 {
  "sec": "special:Cell Lines",
  "f": "ss-gl-box-style · ss-gl-outer-style(3) · ss-gl-col-span · ss-gl-row-sp",
  "ids": [
   "ss-gl-box-style",
   "ss-gl-outer-style",
   "ss-gl-col-span",
   "ss-gl-row-span"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "segRow(×4)",
  "values": [
   {
    "id": "ss-gl-box-style",
    "words": [
     "Solid",
     "Dashed",
     "Dotted"
    ]
   },
   {
    "id": "ss-gl-outer-style",
    "words": [
     "Solid",
     "Dashed",
     "Dotted"
    ]
   },
   {
    "id": "ss-gl-col-span",
    "words": [
     "Per cell",
     "Continuous"
    ]
   },
   {
    "id": "ss-gl-row-span",
    "words": [
     "Per cell",
     "Continuous"
    ]
   }
  ]
 },
 {
  "sec": "special:Cell Lines",
  "f": "ss-gl-col-inset · ss-gl-row-inset",
  "ids": [
   "ss-gl-col-inset",
   "ss-gl-row-inset"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber(layoutGapSlot)"
 },
 {
  "sec": "special:Cell Lines",
  "f": "ss-gl-outer-{s0,s1,s2,s3}(위·오른·아래·왼)",
  "ids": [
   "ss-gl-outer-s0",
   "ss-gl-outer-s1",
   "ss-gl-outer-s2",
   "ss-gl-outer-s3"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "check(×4)"
 },
 {
  "sec": "special:Background",
  "f": "ss-bgopa-num · ss-bg-size · ss-bg-pos-btn",
  "ids": [
   "ss-bgopa-num",
   "ss-bg-size",
   "ss-bg-pos-btn"
  ],
  "labels": [
   "Opacity",
   "Image size",
   "Image position"
  ],
  "full": { "ss-bgopa-num": "Image opacity" },
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber · dropdown · action",
  "values": [
   {
    "id": "ss-bg-size",
    "words": [
     "Auto",
     "Cover",
     "Contain"
    ]
   }
  ]
 }
];
const ROWS_NGC = [
 {
  "sec": "special:Cell",
  "f": "ss-gcell-at · ss-gcell-span(보기 글)",
  "ids": [
   "ss-gcell-at",
   "ss-gcell-span"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [],
  "part": "보기 글(예외)"
 },
 {
  "sec": "special:Cell",
  "f": "ss-gcell-merge-right · ss-gcell-merge-down · ss-gcell-unmerge",
  "ids": [
   "ss-gcell-merge-right",
   "ss-gcell-merge-down",
   "ss-gcell-unmerge"
  ],
  "labels": [],
  "endSlot": false,
  "dimIds": [
   "ss-gcell-unmerge"
  ],
  "part": "action(×3)"
 },
 {
  "sec": "special:Background",
  "f": "ss-bgopa-num · ss-bg-size · ss-bg-pos-btn",
  "ids": [
   "ss-bgopa-num",
   "ss-bg-size",
   "ss-bg-pos-btn"
  ],
  "labels": [
   "Opacity",
   "Image size",
   "Image position"
  ],
  "full": { "ss-bgopa-num": "Image opacity" },
  "endSlot": false,
  "dimIds": [],
  "part": "slotNumber · dropdown · action",
  "values": [
   {
    "id": "ss-bg-size",
    "words": [
     "Auto",
     "Cover",
     "Contain"
    ]
   }
  ]
 }
];
test('G0915 ng new-grid — 목표 패널(ctgt ng · 호스트)', async ({ page }) => {
  test.setTimeout(90000);
  await openGrid(page, false);
  await judge(page, ROWS_NG, 'new-grid');
});
test('G0915 ngc new-grid 칸 — 목표 패널(ctgt ngc · 칸 A1)', async ({ page }) => {
  test.setTimeout(90000);
  await openGrid(page, true);
  await judge(page, ROWS_NGC, 'new-grid cell');
});
