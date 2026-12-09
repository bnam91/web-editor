/* std128 W8b(탑 261127 · 현빈 02:01 결정 «위험 칸 GO · 저장 무변») — R1 Annotation · R8 Cert (소스 단언 · 지혜맥 DOM 0)
 *  R1 labelDx/Dy → 블럭 고유 special «Label Offset» 절(표준 숫자 슬롯 · 같은 id annot-label-dx/dy · 키 무변) · Position 절 = 표준 몸(positionSectionHTML · 회전 없음)
 *  R8 Cert 지시선(Callouts) 글 크기 슬라이더 → 숫자 칸(키 titleSize/descSize 무변) — W8 첫 묶음 73227d0a7 이 이미 함 · 여기는 지킴 줄
 *  ⛔R3(배경 그라데이션)·R7(배너 줄별 글꼴 · 0.9.14) = 손 0 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const src = (p) => fs.readFileSync(path.join(ROOT, 'js', 'props', `prop-${p}.js`), 'utf8');
const ANN = src('annotation'), CRT = src('cert');

test('R1a Annotation Position 몸 = 표준 positionSectionHTML(손짠 dx/dy 줄 걷힘)', () => {
  assert.match(ANN, /sec\('position', positionSectionHTML\(\{ prefix: 'annot', (flowAlign6: compTabInScope\(block\), )?posEl: block \}\)/);   // ★기대 바뀜(S0-5 흐름 정렬 6 · ⑤) — flowAlign6 인자 하나 덧(f5 깃발 문)
  assert.doesNotMatch(ANN, /<input type="number" class="prop-number" id="annot-label-(dx|dy)"/);
});
test('R1b dx/dy = special «Label Offset» 표준 숫자 슬롯 · 같은 id · 라벨 끌기 · 되돌리기 단추 같이', () => {
  const i = ANN.indexOf("title: 'Label Offset'");
  assert.ok(i > 0, 'Label Offset 절 없음');
  const body = ANN.slice(ANN.lastIndexOf("sec('special'", i), i);
  assert.match(body, /layoutSlotNumberHTML\(\{ id: 'annot-label-dx'/);
  assert.match(body, /layoutSlotNumberHTML\(\{ id: 'annot-label-dy'/);
  assert.match(body, /id="annot-label-reset"/);
  assert.match(ANN, /wireNumberScrub\(propPanel\.querySelector\('#annot-label-dx-scrub'\)/);
  assert.match(ANN, /wireNumberScrub\(propPanel\.querySelector\('#annot-label-dy-scrub'\)/);
});
test('R8 [지킴] Cert 지시선 글 크기 = 숫자 칸(슬라이더 0 · 키 무변)', () => {
  assert.doesNotMatch(CRT, /type="range"|sliderRowHTML\(/);
  assert.match(CRT, /crtNum\('crt-titlesize-number', 'titleSize'/);
  assert.match(CRT, /crtNum\('crt-descsize-number', 'descSize'/);
});
