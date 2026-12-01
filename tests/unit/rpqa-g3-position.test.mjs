/* rpqa-g3-position.test.mjs — RPQA-G3-POSITION-01(시트 0.9.14 254 · #32) 소스 자 — DOM 꼴은 tests/dom/rpqa-g3-position.dom.spec.js(인텔).
 *   innercard·canvas-card(simple-card 패널)·table 의 Position 머리 = 손 IAL 단추 하나(overlayToggleBtnHTML) → 다른 블럭처럼 표준 positionHeadToolsHTML([슬라이드][IAL]).
 *   세 패널 다 회전 줄 없음 → rotCan:false(슬라이드 토글 막힘 + 까닭) · IAL id(icd/cvb/tbl-float-toggle) 그대로 = wireFloatToggle 배선 무변. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { stripComments } = createRequire(import.meta.url)('./_strip-comments.js');
const ROOT = path.join(import.meta.dirname, '..', '..');
const lineOf = (s, needle) => s.split('\n').find((l) => l.includes(needle)) || '';

for (const [rel, p] of [['js/props/prop-innercard.js', 'icd'], ['js/props/prop-simple-card.js', 'cvb'], ['js/props/prop-table.js', 'tbl']]) {
  test(`P1 ${rel} — Position 머리 = positionHeadToolsHTML({ prefix:'${p}', ialId:'${p}-float-toggle', rotCan:false })`, () => {
    const s = stripComments(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    const l = lineOf(s, "sec('position'");
    assert.ok(l, `[전제] ${rel} Position 절`);
    assert.match(l, new RegExp(`positionHeadToolsHTML\\(\\{\\s*prefix:\\s*'${p}',\\s*ialId:\\s*'${p}-float-toggle'[^}]*rotCan:\\s*false`), `${rel}: Position 머리 = 손 IAL 하나 — 슬라이드(end-slot) 없음(#32)`);
    assert.match(s, new RegExp(`buttonId:\\s*'${p}-float-toggle'`), '[지킴] wireFloatToggle 배선 id 그대로');
  });
}
