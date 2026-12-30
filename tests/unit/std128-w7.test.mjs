/* std128-w7 — 매트릭스 128 W7 몫(Asset · Modal · ModalIcon · Shape · IconCircle) «옛» 칸이 표준 부품을 쓰나(탑 261126 · 칸 근거 ~/tp-briefs/MATRIX.md ③)
 * 소스만 잰다(DOM 은 tests/dom 몫) — 늘 보이는 슬라이더 0(B8) · prop-hint 문장 0(B9 → title) · 숫자 칸 id 그대로.
 * 판정: Asset position «가운데 정렬 (수평)» = 정본 object-h 이름(align-btn-ssot OBJ_NAMES) · flowAlign:false = 부품 계약이 에셋 3칸을 둔다 → 이미 표.
 *       Shape effects 옛 = 몸 슬라이더(:191 :322)만 — hint 는 DOM spec 이 id·글로 재는 자리(rp120·killswitch)라 칸 밖.
 * 손 0 칸: ModalIcon content = prop-iconify.js(W5·태양 몫) · Asset padding/appearance 체크 = 공용 물음 · Modal 배경 그라데이션 = 위험(이관표). */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (f) => fs.readFileSync(path.join(ROOT, 'js', 'props', f), 'utf8');
const noSlider = (s, id) => assert.ok(!new RegExp(`id="${id}-slider"|id="${id}"[^>]*type="range"|type="range"[^>]*id="${id}"`).test(s), `${id} 슬라이더가 남았다`);
const slot = (s, id) => assert.match(s, new RegExp(`layoutSlotNumberHTML\\(\\{ id: '${id}'`), `${id} 가 블럭 슬롯 숫자가 아니다`);

test('AS1 Asset special Collab — 갯수·간격·X 크기 = 블럭 슬롯 숫자(id 그대로) · 슬라이더 0', () => {
  const s = read('prop-asset.js');
  for (const id of ['asset-collab-count-num', 'asset-collab-gap-num', 'asset-collab-xsize-num']) slot(s, id);
  for (const id of ['asset-collab-count', 'asset-collab-gap', 'asset-collab-xsize']) noSlider(s, id);
});

test('AS2 Asset fill — prop-hint 문장 0(까닭 = title)', () => {
  assert.ok(!read('prop-asset.js').includes('class="prop-hint"'), 'prop-hint 가 남았다');
});

test('MD1 Modal content — 아이콘 크기·프로필 크기 = 블럭 슬롯 숫자 · 슬라이더 0 · «자리» = 라벨+값 한 줄', () => {
  const s = read('prop-modal.js');
  slot(s, 'mdl-isize-number'); slot(s, 'mdl-pf-size-number');
  noSlider(s, 'mdl-isize'); noSlider(s, 'mdl-pf-size');
  assert.ok(!s.includes('<span class="prop-field-label">자리</span>'), '«자리» 가 라벨 윗줄 꼴');
});

test('MD2 Modal layout — 정렬 줄 = 텍스트 Layout 꼴(field-label «Alignment» + alignBtn)', () => {
  const s = read('prop-modal.js');
  assert.ok(!/<span class="prop-label">정렬<\/span>/.test(s), '손짠 «정렬» 줄');
  /* ★기대 바뀜(C8 A · 현빈 13073 L1 · 13077 «담는 블럭 아니면 Layout 정렬 걷음» · 12601 글 정렬 = Typography · comp3 8b7f4cbbf): 모달 글 정렬(data-al) = Typography 끝 «Text alignment» · Layout 절에 0 */
  const lay = s.includes("sec('layout'") ? s.slice(s.indexOf("sec('layout'"), s.indexOf("sec('", s.indexOf("sec('layout'") + 5)) : '';
  assert.doesNotMatch(lay, /data-al/, '★모달 글 정렬이 아직 Layout 절에 있다');
  assert.match(s, /Text alignment<\/span>[\s\S]{0,600}'data-al': 'left'/, '★모달 글 정렬 = «Text alignment» 줄이 아니다');
});

test('MD3 Modal fill — 아이콘색 줄에 prop-label 문장 0(라스터 까닭 = title)', () => {
  assert.ok(!read('prop-modal.js').includes('>이미지는 색 변경 불가</span>'));
});

test('SH1 Shape kind — 꼭짓점·통통함·둥글기 = 블럭 슬롯 숫자 · 슬라이더 0', () => {
  const s = read('prop-shape.js');
  for (const id of ['shape-star-num', 'shape-star-inner-num', 'shape-star-round-num']) slot(s, id);
  for (const id of ['shape-star', 'shape-star-inner', 'shape-star-round']) noSlider(s, id);
});

test('SH2 Shape effects — 가림 강도 = 블럭 슬롯 숫자 · 슬라이더 0 · 옛 Inner shadow 세기 칸은 걷힘(★기대 바뀜 t13B-05 W4 · 효과 카드로 흡수)', () => {
  const s = read('prop-shape.js');
  slot(s, 'shape-redact-blur-num');
  noSlider(s, 'shape-redact-blur');
  assert.ok(!s.includes('shape-ellipse-shadow'), '옛 Inner shadow 칸이 남았다');
});

/* IC1 켬 영어 꼴(f8 판 (가) · 지디 배정 261231 · std2-hint-b10 T1·S1 꼴) — 단추 title = 깃발 두 갈래 글자째:
 *   title="${<깃발> ? 'Or drag a file onto the block' : '또는 블록에 파일을 드래그'}" · 깃발 = window.dstdApply?.FAMILY?.<묶음> 또는 그것만 담은 이름(const X = !!window.dstdApply?.FAMILY?.<묶음>) */
const IC1_EN = 'Or drag a file onto the block', IC1_KO = '또는 블록에 파일을 드래그';
const ic1 = (t) => {
  const m = new RegExp(`id="icb-upload-btn" title="\\$\\{(window\\.dstdApply\\?\\.FAMILY\\?\\.\\w+|[A-Za-z_$][\\w$]*) \\? '${IC1_EN}' : '${IC1_KO}'\\}"`).exec(t);
  if (!m) return false;
  return m[1].startsWith('window.') || new RegExp(`const ${m[1].replace(/\$/g, '\\$')} = !!window\\.dstdApply\\?\\.FAMILY\\?\\.\\w+;`).test(t);
};
test('IC1 IconCircle content — prop-hint 0(«또는 블록에 파일을 드래그» = 단추 title · 켬 영어 두 갈래 글자째)', () => {
  const s = read('prop-icon-circle.js');
  assert.ok(!s.includes('class="prop-hint"'));
  assert.ok(ic1(s), `icb-upload-btn title = 깃발 ? '${IC1_EN}' : '${IC1_KO}'`);
});
test('IC1 반례 — 자가 산다(옛 한글만 · 빈 영어 · 한글 한 자 바뀜 · 두 갈래 뒤바뀜 · 깃발 아닌 이름 = 못 지나감)', () => {
  const t = (c, en, ko) => `<button id="icb-upload-btn" title="\${${c} ? '${en}' : '${ko}'}">`;
  assert.ok(ic1(t('window.dstdApply?.FAMILY?.asset', IC1_EN, IC1_KO)), '양성: 깃발 바로');
  assert.ok(ic1(`const _EN = !!window.dstdApply?.FAMILY?.asset;\n` + t('_EN', IC1_EN, IC1_KO)), '양성: 깃발 이름');
  for (const bad of [`<button id="icb-upload-btn" title="${IC1_KO}">`, t('window.dstdApply?.FAMILY?.asset', '', IC1_KO), t('window.dstdApply?.FAMILY?.asset', IC1_EN, IC1_KO.replace('드래그', '끌기')),
    t('window.dstdApply?.FAMILY?.asset', IC1_KO, IC1_EN), t('_EN', IC1_EN, IC1_KO), `const _EN = true;\n` + t('_EN', IC1_EN, IC1_KO)])
    assert.ok(!ic1(bad), `반례가 지나감: ${bad}`);
});
