/* rpqa-g3-effects.test.mjs — RPQA-G3-EFFECTS-01(245) 소스 자 — DOM 꼴은 tests/dom/rpqa-g3-effects.dom.spec.js(인텔)가 잰다.
 *   modal·mockup·innercard 의 Effects 절 = 머리 fxAddOffHTML(막힌 «효과 추가» · 까닭) · innercard 몸 = effectRowHTML(손짠 prop-type-group 0).
 *   잴 자리 = 각 파일 «sec('effects'» 부터 그 sec( 호출의 짝 맞는 ) 까지(고정 창 0 · 괄호 셈). */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { stripComments } = createRequire(import.meta.url)('./_strip-comments.js');
const ROOT = path.join(import.meta.dirname, '..', '..');

function effectsCall(rel) {
  const s = stripComments(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
  const i = s.indexOf("sec('effects'");
  assert.notEqual(i, -1, `[전제] ${rel} Effects 절`);
  let d = 0, inTpl = 0;
  for (let j = s.indexOf('(', i); j < s.length; j++) {
    const ch = s[j];
    if (ch === '`') inTpl ^= 1;
    if (inTpl && !(ch === '$' && s[j + 1] === '{')) continue;
    if (ch === '(') d++; else if (ch === ')' && --d === 0) return s.slice(i, j + 1);
  }
  assert.fail(`${rel}: Effects sec( 가 안 닫힌다`);
}

for (const [rel, p] of [['js/props/prop-modal.js', 'mdl'], ['js/props/prop-mockup.js', 'mkp'], ['js/props/prop-innercard.js', 'icd']]) {
  test(`E1 ${rel} — Effects 머리 = fxAddOffHTML('${p}', 까닭)`, () => {
    assert.match(effectsCall(rel), new RegExp(`headTools:\\s*fxAddOffHTML\\('${p}',\\s*'[^']+'\\)`), `${rel}: Effects 머리에 «효과 추가»(막힌 ＋ · 까닭)가 없다 — #17·#31`);
  });
}
test('E2 innercard Effects 몸 = effectRowHTML(손짠 prop-type-group 0)', () => {
  const c = effectsCall('js/props/prop-innercard.js');
  assert.match(c, /effectRowHTML\(\{\s*id:\s*'icd-fx-shadow'/, '#31: 효과 줄 아님');
  assert.doesNotMatch(c, /prop-type-group/, '#31: 손짠 세그먼트(단추 틈 0) 남음');
  assert.match(c, /data-sh="none"[\s\S]*data-sh="soft"[\s\S]*data-sh="strong"/, '[지킴] data-sh 배선 셋 그대로');
});
