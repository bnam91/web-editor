/* rpqa-g3-featured.test.mjs — RPQA-G3-FEATURED-01(시트 0.9.14 255 · #39) — comparison «강조 크기 1.2» 단위 없음 → 공용 숫자 칸 단위 슬롯(unit) = «×»(배율).
 *   칸 id(cmp-scale-num)·범위 1~1.5·step 0.05·저장 키 featScale 무변 · 단위 = 공용 layoutSlotNumberHTML 의 unit(.prop-unit) 그대로. DOM 꼴 = tests/dom/rpqa-g3-featured.dom.spec.js(인텔). */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { stripComments } = createRequire(import.meta.url)('./_strip-comments.js');
const ROOT = path.join(import.meta.dirname, '..', '..');

test("F1 comparison «강조 크기» 칸 = layoutSlotNumberHTML(… unit: '×') · id·범위 그대로", () => {
  const s = stripComments(fs.readFileSync(path.join(ROOT, 'js/props/prop-comparison.js'), 'utf8'));
  const l = s.split('\n').find((x) => x.includes("id: 'cmp-scale-num'") && x.includes('layoutSlotNumberHTML')) || '';
  assert.ok(l, '[전제] 강조 크기 칸');
  assert.match(l, /min: 1, max: 1\.5, step: 0\.05/, '[지킴] 범위·눈금');
  assert.match(l, /unit: '×'/, '#39: 강조 크기에 단위(배율 ×)가 없다');
});
