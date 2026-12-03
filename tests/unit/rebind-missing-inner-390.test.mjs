/* 390 REBIND-MISSING-INNER-HALT-01 — .section-inner 없는 섹션에서 bindSectionDropZone 이 던지면 rebindAll 섹션 고리가 멈춘다
 *   실행: node --test tests/unit/rebind-missing-inner-390.test.mjs · 소스만 읽어 그 함수 하나를 가짜 sec 로 돌린다(DOM 0)
 *   U1 inner 없음 → 던지지 않음 · console.warn 한 줄
 *   U2 양성대조 — inner 있음 → dragover·dragleave·drop 셋 붙음(고치기 전·뒤 초록) */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = fs.readFileSync(path.join(ROOT, 'js/section-drag.js'), 'utf8').replace(/\r\n/g, '\n');
const a = src.indexOf('function bindSectionDropZone(sec) {'), b = src.indexOf('\n}\n', a);
assert.ok(a >= 0 && b > a, 'bindSectionDropZone 못 찾음');
const load = (warns) => new Function('console', 'dragState', 'clearDropIndicators', 'getDragAfterElement',
  src.slice(a, b + 2) + '\nreturn bindSectionDropZone;')({ warn: (...m) => warns.push(m.join(' ')) }, {}, () => {}, () => null);

test('U1 .section-inner 없는 섹션 → 던지지 않고 경고 한 줄', () => {
  const warns = [], fn = load(warns);
  assert.doesNotThrow(() => fn({ id: 'sec_x', querySelector: () => null }), '★inner 없음에서 던져 rebindAll 이 멈춘다');
  assert.equal(warns.length, 1, '★경고 한 줄');
});

test('U2 양성대조 — inner 있으면 놓기 리스너 셋', () => {
  const ev = [], inner = { addEventListener: (t) => ev.push(t) }, fn = load([]);
  fn({ id: 'sec_y', querySelector: (s) => (s === '.section-inner' ? inner : null) });
  assert.deepEqual(ev, ['dragover', 'dragleave', 'drop']);
});
