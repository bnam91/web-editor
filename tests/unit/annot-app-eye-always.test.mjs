/* 미카사 20판 B 곁(탑 261127) — 주석 Appearance 머리 눈 = 표준 appearanceHeadToolsHTML 늘(다른 블럭과 같은 꼴)
 *  옛: 글 라벨 + 치수선 아님 → headTools {} → 눈 없음 · 블럭 숨김 키는 어느 블럭에도 없음 → 부품 보류 표식(aria-disabled · APP_EYE_WHY 7-2) · 소스 단언(지혜맥 DOM 0) */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ANN = fs.readFileSync(path.join(ROOT, 'js', 'props', 'prop-annotation.js'), 'utf8');
const APP = fs.readFileSync(path.join(ROOT, 'js', 'props', '_appearance-section.js'), 'utf8');
const appSec = ANN.split('\n').find((l) => /sec\('appearance'/.test(l)) || '';

test('AE1 주석 Appearance 머리 눈 = 조건 없이 늘(글 라벨 · 치수선 아님에도)', () => {
  assert.match(appSec, /\{ headTools: appearanceHeadToolsHTML\(\{ prefix: 'annot' \}\)(, \.\.\._fd)? \}\),\s*$/);   // _fd = 깃발 켬 fold:'open' · 끔 {} (U403 F7 0f92fc26e · 눈 늘 그대로)
  assert.doesNotMatch(appSec, /\? \{ headTools:/);
});
test('AE2 [지킴] 눈 = 부품 보류 표식(aria-disabled · 까닭 툴팁) · 블럭 숨김 키 0', () => {
  assert.match(APP, /id="\$\{prefix\}-app-eye" data-part="end-slot" aria-disabled="true" aria-label="\$\{APP_EYE_WHY\}" title="\$\{APP_EYE_WHY\}"/);
  assert.doesNotMatch(ANN, /annot-app-eye['"]\)?\.addEventListener/);
});
