/* std128 W8(탑 261126) — Annotation · Banner02 · Cert 칸을 표준 부품으로(MATRIX.md ③ 각주)
 *  소스 단언(지혜맥 DOM 0) · 칸마다 «표준 부품 씀 / 손짠 걷힘» · 옛 숫자 칸 id 그대로
 *  위험 칸(저장 꼴) = 여기서 안 잰다 — ~/tp-briefs/out-std128-risk-w8.md(Annotation position·fill 그라데이션 · Banner02/Cert typography) */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const src = (p) => fs.readFileSync(path.join(ROOT, 'js', 'props', `prop-${p}.js`), 'utf8');
const ANN = src('annotation'), BN2 = src('banner02'), CRT = src('cert');
const noRange = (s, re, why) => assert.doesNotMatch(s, re, why);

// ── Annotation ──
/* A-content 닻(f8 가름 261231 · 지디 배정 · s0pos · 에셋 IC1 꼴): 단추 title = 켬 영어 갈래 T() 로 감싼 한글 · 앞머리 글자째(f8 글 꼴)
 *   data-mode="text" title="${T('텍스트 — 캔버스에서 라벨을 더블클릭…')}" · 카드 표 낱말(WORDS-ctab-sticker :28)엔 이 title 영어 짝 없음 → 영어 글자째 단언 0(지어내지 않음) */
const ANN_TEXT_HEAD = '텍스트 — 캔버스에서 라벨을 더블클릭';
const annText = (t) => t.includes(`data-mode="text" title="\${T('${ANN_TEXT_HEAD}`);
test('A-content 옛 prop-hint 문장 걷힘(글 고치는 길 = 단추 title · T() 감쌈 글자째)', () => {
  noRange(ANN, /<div class="prop-hint">캔버스에서 라벨을/, 'prop-hint 문장 남음');
  assert.ok(annText(ANN), `data-mode="text" title="\${T('${ANN_TEXT_HEAD}…')}" 글자째`);
});
test('A-content 반례 — 자가 산다(옛 날 글만 · T 아닌 함수 · 한글 한 자 바뀜 = 못 지나감)', () => {
  const KO = `${ANN_TEXT_HEAD}해 글을 고칩니다`;
  const at = (inner) => `<button data-mode="text" title="${inner}">`;
  assert.ok(annText(at(`\${T('${KO}')}`)), '양성: T() 감쌈');
  for (const bad of [at(KO), at(`\${U('${KO}')}`), at(`\${xT('${KO}')}`), at(`\${T('${KO.replace('라벨을', '라벨')}')}`), at(`\${T(' ${KO}')}`)])
    assert.ok(!annText(bad), `반례가 지나감: ${bad}`);
});
test('A-size 낱말 — 괄호 «(없음)» «크기(정사각)» 걷힘', () => {
  noRange(ANN, /'\(없음\)'/); noRange(ANN, /크기\(정사각\)/);
});
test('A-fill 글자색 = fillSectionHTML slotsBelow(부품 안)', () => {
  assert.match(ANN, /fillSectionHTML\(\{ prefix: 'annot-fill'[\s\S]{0,400}slotsBelow:/);
});
test('A-special Endpoints 슬라이더 둘 걷힘 → 숫자 슬롯 · 옛 숫자 id 그대로', () => {
  noRange(ANN, /type="range"[^>]*id="annot-anchor-(size|rot)"/);
  assert.match(ANN, /layoutSlotNumberHTML\(\{ id: 'annot-anchor-size-num'/);
  assert.match(ANN, /layoutSlotNumberHTML\(\{ id: 'annot-anchor-rot-num'/);
});

// ── Banner02 ──
test('B-content 줄 크기 슬라이더 걷힘 · 숫자 칸 data-line-size-num 그대로 · 라벨 두 번(Font+폰트) 걷힘', () => {
  noRange(BN2, /type="range"[^>]*data-line-size=/);
  assert.match(BN2, /data-line-size-num="\$\{idx\}"/);
  noRange(BN2, /prop-field-label">(Font|Letter Spacing|Line Spacing)</);
  noRange(BN2, /기본 \(상속\)/);
});
test('B-layout 정렬 단추 = alignBtn(text) · data-align 그대로', () => {
  assert.match(BN2, /alignBtn\('text', /);
  noRange(BN2, /<button class="prop-align-btn[^"]*" data-align="left"/);
});

// ── Cert ──
test('C-content 장 수 슬라이더 걷힘 → 숫자 슬롯(crt-count-number 그대로)', () => {
  noRange(CRT, /crt-count-slider/);
  assert.match(CRT, /layoutSlotNumberHTML\(\{ id: 'crt-count-number'/);
});
test('C-layout 그리드 피커 = 공용 buildGridPicker', () => {
  assert.match(CRT, /buildGridPicker\(/);
  noRange(CRT, /cell\.className = 'grid-picker-cell'/);
});
test('C-padding/content 체크 = checkHTML 줄(_toggleRow 손짠 걷힘)', () => {
  noRange(CRT, /_toggleRow/);
});
test('C-effects 회전·기울기 슬라이더 걷힘 → 숫자 슬롯(id 그대로)', () => {
  noRange(CRT, /crt-fx-(rot|tilt)-slider/);
  assert.match(CRT, /layoutSlotNumberHTML\(\{ id: 'crt-fx-rot-number'/);
  assert.match(CRT, /layoutSlotNumberHTML\(\{ id: 'crt-fx-tilt-number'/);
});
test('C-special 지시선 글 크기 슬라이더 걷힘 · 색 줄 = prop-color-row', () => {
  noRange(CRT, /crt-(title|desc)size-slider/);
  assert.match(CRT, /layoutSlotNumberHTML\(\{ id: 'crt-titlesize-number'/);
  assert.match(CRT, /<div class="prop-color-row" data-own="special:Callouts">/);
});
