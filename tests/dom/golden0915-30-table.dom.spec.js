/* golden0915-30-table.dom.spec.js — 0.9.15 Component 목표 패널 정답지(f4 · 지디 B 261212) · ★지금 앱엔 빨이 맞음(시험 먼저 · 앱 손 0 · 판 0)
 *   정본 = ~/Downloads/goditor-0915-comp/ctgt/30.tsv Component 줄(md5 e03379ea) · 영어 라벨 = ctgt 11 열 «라벨 «…»» · 공용 = _golden0915.js */
const { goldenBlock } = require('./_golden0915.js');

goldenBlock('table', { add: "addTableBlock({ headers: ['A', 'B', 'C'], rows: [['1', '2', '3'], ['4', '5', '6']] })", cls: 'table-block', blockTitle: 'Table',
  rows: [
    {"line": 2, "f": "tbl-style-select(테마 5)", "sec": {"key": "kind"}, "ord": 1, "ids": ["tbl-style-select"], "labels": ["Theme"], "endSlot": false, "dim": false, "parity": false, "values": ["First column bold", "Default", "Striped rows", "No stroke", "Fill by column"]},
    {"line": 3, "f": "tbl-show-header", "sec": {"key": "content"}, "ord": 1, "ids": ["tbl-show-header"], "labels": ["Header"], "endSlot": false, "dim": false, "parity": false},
    {"line": 4, "f": "tbl-grid-picker · tbl-grid-cols · tbl-grid-rows(★정답지 갈음 #198+#214 · 공용 Grid picker 부품 PART-grid-picker-13671 · 옛 tbl-grid-picker-title·-label → 머리 줄 열·행 숫자 칸 · 지디 판 261216)", "sec": {"key": "content"}, "ord": 1, "ids": ["tbl-grid-picker", "tbl-grid-cols", "tbl-grid-rows"], "labels": ["Table"], "endSlot": false, "dim": false, "parity": false},
    {"line": 5, "f": "tbl-col-ratio · tbl-col-ratio-reset", "sec": {"key": "content"}, "ord": 1, "ids": ["tbl-col-ratio", "tbl-col-ratio-reset"], "labels": ["Ratio"], "endSlot": true, "dim": false, "parity": false, "title": "Column ratio"},
    {"line": 6, "f": "tbl-merge-headers · (병합 지우기 tbl-merge-headers-clear 걷음 = #216 지디 ✅)", "sec": {"key": "content"}, "ord": 1, "ids": ["tbl-merge-headers"], "hidden": ["tbl-merge-headers-clear"], "labels": ["Header"], "endSlot": false, "dim": false, "parity": false, "sub": "Merge", "title": "Merge header"},
    {"line": 7, "f": "tbl-align-group: 왼쪽·가운데·오른쪽 정렬(data-align) · tbl-valign-grou", "sec": {"key": "content"}, "ord": 5, "ids": ["tbl-align-group", "tbl-valign-group"], "labels": ["Align"], "endSlot": false, "dim": false, "parity": false, "title": "Text alignment"},
    {"line": 8, "f": "tbl-col-gap · tbl-row-gap", "sec": {"key": "content"}, "ord": 5, "ids": ["tbl-col-gap", "tbl-row-gap"], "labels": ["Gap"], "endSlot": false, "dim": false, "parity": false, "title": "Column gap"},
    {"line": 9, "f": "tbl-rowh-number", "sec": {"key": "special", "title": "Rows"}, "ord": 4, "ids": ["tbl-rowh-number"], "labels": ["Height"], "endSlot": false, "dim": false, "parity": false, "title": "Row height"},
    {"line": 10, "f": ".tbl-row-h-item(data-ri · 행마다)", "sec": {"key": "special", "title": "Rows"}, "ord": 4, "ids": [], "labels": ["Row N"], "endSlot": true, "dim": false, "parity": false},
    {"line": 11, "f": "tbl-header-size-number(0 = 본문 따름)", "sec": {"key": "content"}, "ord": 2, "ids": ["tbl-header-size-number"], "labels": ["Size"], "endSlot": false, "dim": false, "parity": false, "title": "Header text size"},
    {"line": 12, "f": "tbl-col-bg-<i> · tbl-col-fg-<i>(맨 input[type=color] 둘 · 칼럼마다", "sec": {"key": "special", "title": "Column Colors"}, "ord": 3, "ids": [], "labels": ["Column N"], "endSlot": false, "dim": false, "parity": false},
    {"line": 31, "f": "tbl-rowh-toggle(행별 높이 접기 머리 · 행 수 = 머리 뒤 흐린 숫자)", "sec": {"key": "special", "title": "Rows"}, "ord": 4, "ids": ["tbl-rowh-toggle"], "labels": ["Row heights"], "endSlot": false, "dim": false, "parity": false}
  ] });

goldenBlock('table-cell', { add: "addTableBlock({ headers: ['A', 'B', 'C'], rows: [['1', '2', '3'], ['4', '5', '6']] })", cls: 'table-block', blockTitle: 'Cell', pre: async (page) => { await page.locator('.table-block tbody tr:nth-child(2) td:nth-child(2)').click(); await page.locator('#panel-right [id^="tblc-"]').first().waitFor({ state: 'attached' }); },
  rows: [
    {"line": 13, "f": "tblc-img-add · tblc-img-del", "sec": {"key": "special", "title": "Cell"}, "ord": 6, "ids": ["tblc-img-add", "tblc-img-del"], "labels": ["Image"], "endSlot": true, "dim": true, "parity": false, "title": "Choose image"},
    {"line": 14, "f": "tblc-img-round", "sec": {"key": "special", "title": "Cell"}, "ord": 3, "ids": ["tblc-img-round"], "labels": ["Circle"], "endSlot": false, "dim": false, "parity": false, "title": "Circle image"},
    {"line": 15, "f": "tblc-merge(칸 합치기 / 병합 풀기 ⌘M)", "sec": {"key": "special", "title": "Cell"}, "ord": 7, "ids": ["tblc-merge"], "labels": ["Cells"], "endSlot": true, "dim": false, "parity": false, "title": "Merge cells"}
  ] });


/* G0h — 작은 제목 줄(지디 v2.6.2 판정 · 261213 01:5x #4 = 작은 제목 «Merge» 아래 줄 Header / Cells · ctgt 30 6 열 «content(Merge)» · «special:Cell(Merge)») = Design 표준 꼴 .prop-sec-sub(하위 절 머리 아님) · 그 아래 칸 = 다음 작은 제목 전까지 · 줄임표 0 */
const { test, expect } = require('@playwright/test');
const { openBlock: openC7 } = require('./_c7-scene.js');
const { rpTab } = require('./_comp-tab.js');
const MEMBER = [{"line": 6, "sel": "#tbl-merge-headers", "sub": "Merge", "scene": "table"}, {"line": 15, "sel": "#tblc-merge", "sub": "Merge", "scene": "table-cell"}];
const subHeadOf = (page, sel) => page.evaluate((sel) => [...document.querySelectorAll('#panel-right ' + sel)].filter((e) => e.getClientRects().length).map((e) => {
  const c = e.closest('.prop-section[data-sec]'); if (!c) return null;
  const hs = [...c.querySelectorAll('.prop-sec-sub')].filter((h) => h.getClientRects().length && (h.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING));
  return hs.length ? hs[hs.length - 1].textContent.trim() : '';
}), sel);
for (const [scene, pre] of [['table', null], ['table-cell', async (page) => { await page.locator('.table-block tbody tr:nth-child(2) td:nth-child(2)').click(); await page.locator('#panel-right [id^="tblc-"]').first().waitFor({ state: 'attached' }); }]]) {
  const ms = MEMBER.filter((m) => m.scene === scene); if (!ms.length) continue;
  test(`G0h ${scene} — 작은 제목 아래 줄(${ms.map((m) => m.sub + ' › ' + m.sel).join(' · ')})`, async ({ page }) => {
    await openC7(page, "addTableBlock({ headers: ['A', 'B', 'C'], rows: [['1', '2', '3'], ['4', '5', '6']] })", 'table-block'); await rpTab(page, 'component'); if (pre) { await pre(page); await rpTab(page, 'component'); }
    for (const m of ms) {
      const got = await subHeadOf(page, m.sel);
      expect.soft(got.length, `★ctgt:${m.line} ${m.sel} 보임`).toBeGreaterThan(0);
      expect.soft([...new Set(got)], `★ctgt:${m.line} ${m.sel} = 그 절 안 작은 제목 «${m.sub}» 아래`).toEqual([m.sub]);
    }
  });
}


/* G0c — 칼럼 색 줄(ctgt 30:12 · 지디 261212 조건부 OK): 줄 라벨 «Column N» 하나 · 칩 둘마다 aria = 전체 이름(«Column N fill» · «Column N text color») · 정확히 같음(soft 아님)
 *   칩 aria = 색 input(id 지킴 tbl-col-bg/fg-<i>) 제 aria-label · 없으면 그 칩 .prop-color-field 의 aria-label 든 칸 */
const CHIPS = [{"line": 12, "id": "tbl-col-bg-0", "aria": "Column 1 fill"}, {"line": 12, "id": "tbl-col-fg-0", "aria": "Column 1 text color"}, {"line": 12, "id": "tbl-col-bg-1", "aria": "Column 2 fill"}, {"line": 12, "id": "tbl-col-fg-1", "aria": "Column 2 text color"}, {"line": 12, "id": "tbl-col-bg-2", "aria": "Column 3 fill"}, {"line": 12, "id": "tbl-col-fg-2", "aria": "Column 3 text color"}];
const chipAria = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); if (!e) return null;
  return e.getAttribute('aria-label') || e.closest('.prop-color-field')?.querySelector('[aria-label]')?.getAttribute('aria-label') || ''; }, id);
test('G0c table(colored) — Column Colors 칩 aria 전체 이름', async ({ page }) => {
  await openC7(page, "addTableBlock({ headers: ['A', 'B', 'C'], rows: [['1', '2', '3'], ['4', '5', '6']] })", 'table-block'); await rpTab(page, 'component');
  await page.locator('#tbl-style-select').selectOption('colored'); await page.locator('#tbl-col-bg-0').waitFor({ state: 'attached' }); await rpTab(page, 'component');
  for (const c of CHIPS) expect(await chipAria(page, c.id), `★ctgt:${c.line} #${c.id} aria`).toBe(c.aria);
});
