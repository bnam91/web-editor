/* c8-pos-callers.test.mjs — C8 B Position 짝 빨강(고칠 손 = pos · 짠 손 = grad · 현빈 13086 · 탑 C8 B ②)
 *   열 패널 = 공용 부품 positionSectionHTML 을 부른다 · window.floatPositionRowHTML 직접 부름 0(근거 13073 P1 · 13320 공용 모듈)
 *   DOM(c8-pos-std)은 바탕에서도 같은 꼴이라 [지킴] — 빨강 증명은 «코드 길» = 이 소스 잣대
 *   빨강 기대: 바탕 C7c ce86d12d8 = 열 중 직접 부름 남은 패널 빨강 · pos 판 = 초록 */
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSrc } from './_srcread.js';

const P = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'js', 'props');
const FILES = ['coupon', 'graph', 'innercard', 'iconify', 'table', 'chat', 'laurel', 'simple-card', 'step', 'grid'];
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1');   // 주석 속 낱말은 셈 밖

for (const f of FILES) {
  test(`C8B ${f} — Position = positionSectionHTML 부름 · floatPositionRowHTML 직접 부름 0`, () => {
    const s = strip(readSrc(P, `prop-${f}.js`));
    assert.match(s, /positionSectionHTML\(\s*\{/, `★prop-${f}.js 가 공용 positionSectionHTML 을 안 부른다`);
    assert.doesNotMatch(s, /(?:window\.)?floatPositionRowHTML\?\.\(/, `★prop-${f}.js 에 floatPositionRowHTML 직접 부름이 남았다(공용 부품 안에서만)`);
  });
}
