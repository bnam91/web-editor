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

/* ★기대 바뀜(157 FILL-EYE-HIDDEN-KEY-4BLOCKS · 탑 queue13) — 보류 표식은 진짜 눈으로 바뀜: 키 = 블럭 속성 data-fill-hidden(명부 밖 ·
 *   rebindAll 은 ANNOT_DATA_KEYS 만 덮어쓰고 블럭 속성을 안 지움 → 리로드·⌘Z 에 남음 = rpqa-q157-fill-eye Q1 왕복) · 그리기 = css 한 줄 */
const CSS = fs.readFileSync(path.join(ROOT, 'css', 'editor-blocks.css'), 'utf8');
test('E1 주석 Fill 눈 = 산다(보류 낱말 0 · hiddenWhy \'\' · hidden = fillHiddenOf)', () => {
  assert.doesNotMatch(ANN, /칠 숨김은 다음 판/);
  assert.match(ANN, /fillSectionHTML\(\{ prefix: 'annot-fill', hiddenWhy: '', hidden: fillHiddenOf\(block\),/);
});
test('E2 숨김 = setFillHiddenKey 한 곳 · 그리기 = 라벨 상자 배경만 투명(labelBg 키 그대로)', () => {
  assert.match(ANN, /hide: \(on\) => setFillHiddenKey\(block, on\)/);
  assert.match(CSS, /\.annotation-block\[data-fill-hidden="1"\] \.annot-label \{ background: transparent !important; \}/);
});
