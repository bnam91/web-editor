/* std128-w6 — 매트릭스 128 W6 칸(Page · Section · Row · Gap) «표준 부품 씀» 단언 (탑 261126 · MATRIX.md ③ 각주)
 *   소스(주석 걷음)를 재는 단언 — align-btn-ssot 와 같은 손. 칸 하나 = 테스트 하나. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../');
const { stripComments } = createRequire(import.meta.url)('./_strip-comments.js');
const src = (f) => stripComments(fs.readFileSync(path.join(REPO, f), 'utf8'));
const PAGE = src('js/props/prop-page.js');
const SEC = src('js/props/prop-section.js');
const ROW = src('js/props/prop-row.js');

test('W6-P1 Page layout — Bulk Align 단추 = alignBtn · 괄호 낱말 없음', () => {
  assert.doesNotMatch(PAGE, /<button class="prop-align-btn" id="page-align-/, '손짠 정렬 단추가 남았다');
  for (const k of ['left', 'center', 'right']) assert.doesNotMatch(PAGE, new RegExp(`id: 'page-align-${k}'`), `page-align-${k} 가 남았다`);   // ★기대 바뀜(PAGE-BULK-ALIGN-REMOVE-01 · 현빈 12635) — 페이지 Bulk Align 줄 걷음(옛: alignBtn 꼴 단언)
  assert.doesNotMatch(PAGE, /Bulk Align \(비활성\)/, '«(비활성)» 괄호 낱말(검사 2·6)');
});

test('W6-P2 Page padding — 표준 패딩 슬롯 + checkHTML · prop-hint 0', () => {
  assert.match(PAGE, /layoutPadSlotHTML\(\{ xId: 'page-padx-number', yId: 'page-pady-number'/);
  assert.match(PAGE, /checkHTML\(\{ id: 'page-padx-asset'/);
  assert.doesNotMatch(PAGE, /prop-hint/, 'prop-hint 문장이 남았다');
});

test('W6-P3 Page export — 섹션 Export 와 같은 꼴(라벨 없는 select 둘 한 줄)', () => {
  assert.doesNotMatch(PAGE, /<span class="prop-label">(형식|폭)<\/span>/, '«형식»«폭» 라벨 줄(검사 1)');
  assert.match(PAGE, /<select class="prop-select" id="page-export-format"[^>]*>[\s\S]*?<\/select>\s*<select class="prop-select" id="page-export-width"/, '꼴·폭 select 가 한 줄이 아니다');
});

test('W6-S1 Section layout — Alignment 단추 = alignBtn', () => {
  assert.doesNotMatch(SEC, /<button class="prop-align-btn" id="sec-align-/, '손짠 정렬 단추가 남았다');
  /* 사이 = 같은 줄 안 · 괄호 아닌 글 또는 _fr('<빈 글 아닌 영어>', '<한글>') 부름만(결과 본 뒤 재는 자리 고침 · 지디 판 · 줄 넘김 0) */
  const W6 = (k) => new RegExp(`alignBtn\\('object-h', '${k}'(?:[^)\\n]|_fr\\('[^'\\n]+',\\s*'[^'\\n]+'\\))*id: 'sec-align-${k}'`);
  /* 반례 — 옛·새 꼴 잡힘 · 줄 넘긴 옆 단추 id / 빈 영어 안 잡힘 */
  assert.match("alignBtn('object-h', 'left', { label: '왼쪽 정렬', attrs: { id: 'sec-align-left' } }),", W6('left'));
  assert.match("alignBtn('object-h', 'left', { label: _fr('Align left', '왼쪽 정렬'), title: _fr('Align left', '왼쪽 정렬'), attrs: { id: 'sec-align-left' } }),", W6('left'));
  assert.doesNotMatch("alignBtn('object-h', 'left', { label: _fr('', '왼쪽 정렬'), attrs: { id: 'sec-align-left' } }),", W6('left'), '★자가 넓다 — 빈 영어');
  assert.doesNotMatch("alignBtn('object-h', 'left', { label: '왼쪽 정렬',\n  attrs: { id: 'sec-align-left' } }),", W6('left'), '★자가 넓다 — 줄을 넘긴다');
  assert.doesNotMatch("alignBtn('object-h', 'left', { label: '왼쪽 정렬' }),\n  alignBtn('object-h', 'center', { attrs: { id: 'sec-align-left' } })", W6('left'), '★자가 넓다 — 옆 단추 id 를 집는다');
  for (const k of ['left', 'center', 'right']) assert.match(SEC, W6(k), `sec-align-${k} 가 alignBtn 이 아니다`);   // ★기대 바뀜(현빈 12935 — 가로 3 그림 = 8910 표준 object-h · 옛 'text')
});

test('W6-S2 Section padding — 아래 패딩 라벨 영어(검사 2)', () => {
  /* ★기대 바뀜(현빈 12781 · 시안 layout_v1.23·70): 아래 패딩 = Individual padding 아래 칸(aria «Bottom padding» · 영어 그대로 · 옛 = 따로 Bottom 줄 라벨) */
  assert.match(SEC, /bId: 'sec-padb-number'/);
  assert.match(src('js/props/_layout-section.js'), /aria: 'Bottom padding'/);
});

test('W6-S3 Section fill — 노트 무늬 슬라이더 0 → 표준 슬롯 숫자(검사 4)', () => {
  assert.doesNotMatch(SEC, /sliderRowHTML\(/, '노트 sliderRowHTML 이 남았다');
  for (const k of ['gap', 'width', 'opacity']) assert.match(SEC, new RegExp(`layoutSlotNumberHTML\\(\\{ id: 'sec-note-${k}-number'`), `sec-note-${k}-number 가 슬롯 숫자가 아니다`);
});

test('W6-R1 Row layout — 비율 줄 한 벌 · 라벨 영어', () => {
  assert.equal((ROW.match(/id="row-col-ratio"/g) || []).length, 1, '비율 줄 마크업이 두 벌이다');
  assert.doesNotMatch(ROW, />비율</, '«비율» 한글 라벨(검사 2)');
});
