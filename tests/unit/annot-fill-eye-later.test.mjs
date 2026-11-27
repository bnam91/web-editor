/* 미카사 18판 220 · 지디 판정(탑 261127) — 주석 Fill 머리 눈 = 보류 표식 낱말 «칠 숨김은 다음 판»(채팅·그래프 W2 3741cc89f 와 같은 꼴)
 *  막힘 꼴(aria-disabled · tabindex · title)은 fillSectionHTML 이 hiddenWhy 로 그린다 · 진짜 눈 = 0.9.14 FILL-EYE-HIDDEN-KEY-4BLOCKS
 *  (주석은 rebindAll 이 닫힌 명부 ANNOT_DATA_KEYS 만 되돌려 써서 숨김 키가 새 저장 키 = 이 판 손 0) · 소스 단언(지혜맥 DOM 0) */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ANN = fs.readFileSync(path.join(ROOT, 'js', 'props', 'prop-annotation.js'), 'utf8');

test('E1 주석 Fill 눈 툴팁 = «칠 숨김은 다음 판»(기본 «곧 지원» 아님)', () => {
  assert.match(ANN, /const FILL_EYE_LATER = '칠 숨김은 다음 판';/);
  assert.match(ANN, /fillSectionHTML\(\{ prefix: 'annot-fill', hiddenWhy: FILL_EYE_LATER,/);
});
test('E2 [지킴] 눈은 막힘 그대로 — 숨김 키 0 · hide 어댑터 0', () => {
  assert.doesNotMatch(ANN, /hiddenWhy: ''/);
  assert.doesNotMatch(ANN, /setFillHiddenKey|fillHiddenOf/);
});
