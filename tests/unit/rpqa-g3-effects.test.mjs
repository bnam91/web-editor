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

/* 까닭 = 옛 꼴 '글' 또는 새 꼴 _fr('<빈 글 아닌 영어>', '글') 둘만(결과 본 뒤 재는 자리 고침 · 지디 판) · 삼항 꼴 등 다른 꼴은 안 받는다 */
const fxHead = (p) => new RegExp(`headTools:\\s*fxAddOffHTML\\('${p}',\\s*(?:'[^']+'|_fr\\('[^']+',\\s*'[^']+'\\))\\)`);
for (const [rel, p] of [['js/props/prop-modal.js', 'mdl'], ['js/props/prop-mockup.js', 'mkp'], ['js/props/prop-innercard.js', 'icd']]) {
  test(`E1 ${rel} — Effects 머리 = fxAddOffHTML('${p}', 까닭)`, () => {
    /* 반례 — 자가 산다(옛·새 꼴 잡힘 · 빈 영어/빈 한글/삼항 꼴 안 잡힘) */
    assert.match(`headTools: fxAddOffHTML('${p}', '까닭') }`, fxHead(p));
    assert.match(`headTools: fxAddOffHTML('${p}', _fr('Why', '까닭')) }`, fxHead(p));
    assert.doesNotMatch(`headTools: fxAddOffHTML('${p}', _fr('', '까닭')) }`, fxHead(p), '빈 영어를 받았다');
    assert.doesNotMatch(`headTools: fxAddOffHTML('${p}', _fr('Why', '')) }`, fxHead(p), '빈 한글을 받았다');
    assert.doesNotMatch(`headTools: fxAddOffHTML('${p}', '') }`, fxHead(p), '빈 까닭을 받았다');
    assert.doesNotMatch(`headTools: fxAddOffHTML('${p}', (x ? 'Why' : '까닭')) }`, fxHead(p), '삼항 꼴까지 넓혔다');
    assert.match(effectsCall(rel), fxHead(p), `${rel}: Effects 머리에 «효과 추가»(막힌 ＋ · 까닭)가 없다 — #17·#31`);
  });
}
test('E2 innercard Effects 몸 = effectRowHTML(손짠 prop-type-group 0)', () => {
  const c = effectsCall('js/props/prop-innercard.js');
  assert.match(c, /effectRowHTML\(\{\s*id:\s*'icd-fx-shadow'/, '#31: 효과 줄 아님');
  assert.doesNotMatch(c, /prop-type-group/, '#31: 손짠 세그먼트(단추 틈 0) 남음');
  assert.match(c, /data-sh="none"[\s\S]*data-sh="soft"[\s\S]*data-sh="strong"/, '[지킴] data-sh 배선 셋 그대로');
});
