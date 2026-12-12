/* golden0915-30-table.dom.spec.js — 0.9.15 Component 목표 패널 정답지(f4 · 지디 B 261212) · ★지금 앱엔 빨이 맞음(시험 먼저 · 앱 손 0 · 판 0)
 *   정본 = ~/Downloads/goditor-0915-comp/ctgt/30.tsv Component 줄(md5 7a51b30e) · 영어 라벨 = ctgt 11 열 «라벨 «…»» · 공용 = _golden0915.js */
const { goldenBlock } = require('./_golden0915.js');

goldenBlock('table', { add: "addTableBlock({ headers: ['A', 'B', 'C'], rows: [['1', '2', '3'], ['4', '5', '6']] })", cls: 'table-block', blockTitle: 'Table',
  rows: [
    {"line": 2, "f": "tbl-style-select(테마 5)", "sec": {"key": "kind"}, "ord": 1, "ids": ["tbl-style-select"], "labels": ["Theme"], "endSlot": false, "dim": false, "parity": false, "values": ["First column bold", "Default", "Striped rows", "No stroke", "Fill by column"]},
    {"line": 3, "f": "tbl-show-header", "sec": {"key": "content"}, "ord": 1, "ids": ["tbl-show-header"], "labels": ["Header"], "endSlot": false, "dim": false, "parity": false},
    {"line": 4, "f": "tbl-grid-picker · tbl-grid-picker-title · tbl-grid-picker-la", "sec": {"key": "content"}, "ord": 1, "ids": ["tbl-grid-picker", "tbl-grid-picker-title", "tbl-grid-picker-label"], "labels": ["Table"], "endSlot": false, "dim": false, "parity": false},
    {"line": 5, "f": "tbl-col-ratio · tbl-col-ratio-reset", "sec": {"key": "content"}, "ord": 1, "ids": ["tbl-col-ratio", "tbl-col-ratio-reset"], "labels": ["Column ratio"], "endSlot": true, "dim": false, "parity": false},
    {"line": 6, "f": "tbl-merge-headers · tbl-merge-headers-clear", "sec": {"key": "content"}, "ord": 1, "ids": ["tbl-merge-headers", "tbl-merge-headers-clear"], "labels": ["Merge header"], "endSlot": true, "dim": false, "parity": false},
    {"line": 7, "f": "tbl-align-group: 왼쪽·가운데·오른쪽 정렬(data-align) · tbl-valign-grou", "sec": {"key": "content"}, "ord": 5, "ids": ["tbl-align-group", "tbl-valign-group"], "labels": ["Text align", "Text vertical align"], "endSlot": false, "dim": false, "parity": false},
    {"line": 8, "f": "tbl-col-gap · tbl-row-gap", "sec": {"key": "content"}, "ord": 5, "ids": ["tbl-col-gap", "tbl-row-gap"], "labels": ["Column gap", "Row gap"], "endSlot": false, "dim": false, "parity": false},
    {"line": 9, "f": "tbl-rowh-number", "sec": {"key": "special", "title": "Rows"}, "ord": 4, "ids": ["tbl-rowh-number"], "labels": ["Row height"], "endSlot": false, "dim": false, "parity": false},
    {"line": 10, "f": ".tbl-row-h-item(data-ri · 행마다)", "sec": {"key": "special", "title": "Rows"}, "ord": 4, "ids": [], "labels": ["Row N"], "endSlot": true, "dim": false, "parity": false},
    {"line": 11, "f": "tbl-header-size-number(0 = 본문 따름)", "sec": {"key": "special", "title": "Table"}, "ord": 4, "ids": ["tbl-header-size-number"], "labels": ["Header text size"], "endSlot": false, "dim": false, "parity": false},
    {"line": 12, "f": "tbl-col-bg-<i> · tbl-col-fg-<i>(맨 input[type=color] 둘 · 칼럼마다", "sec": {"key": "special", "title": "Column Colors"}, "ord": 3, "ids": [], "labels": ["Column N fill", "Column N text color"], "endSlot": false, "dim": false, "parity": false},
    {"line": 31, "f": "tbl-rowh-toggle(행별 높이 접기 머리 · 행 수 = 머리 뒤 흐린 숫자)", "sec": {"key": "special", "title": "Rows"}, "ord": 4, "ids": ["tbl-rowh-toggle"], "labels": ["Row heights"], "endSlot": false, "dim": false, "parity": false}
  ] });

goldenBlock('table-cell', { add: "addTableBlock({ headers: ['A', 'B', 'C'], rows: [['1', '2', '3'], ['4', '5', '6']] })", cls: 'table-block', blockTitle: 'Cell', pre: async (page) => { await page.locator('.table-block tbody tr:nth-child(2) td:nth-child(2)').click(); await page.locator('#panel-right [id^="tblc-"]').first().waitFor({ state: 'attached' }); },
  rows: [
    {"line": 13, "f": "tblc-img-add · tblc-img-del", "sec": {"key": "special", "title": "Cell"}, "ord": 6, "ids": ["tblc-img-add", "tblc-img-del"], "labels": ["Image"], "endSlot": true, "dim": true, "parity": false, "title": "Choose image"},
    {"line": 14, "f": "tblc-img-round", "sec": {"key": "special", "title": "Cell"}, "ord": 3, "ids": ["tblc-img-round"], "labels": ["Circle image"], "endSlot": false, "dim": false, "parity": false},
    {"line": 15, "f": "tblc-merge(칸 합치기 / 병합 풀기 ⌘M)", "sec": {"key": "special", "title": "Cell"}, "ord": 7, "ids": ["tblc-merge"], "labels": [], "endSlot": true, "dim": false, "parity": false, "title": "Merge cells"}
  ] });
