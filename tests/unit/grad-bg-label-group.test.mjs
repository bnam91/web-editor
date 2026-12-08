/* grad-bg-label-group — LabelGroup 태그 배경(dataset.bg)이 그라데이션을 받아 그린다 (탑 grad 블럭 2/5 · 261127)
 * 까닭: `style.backgroundColor = <linear-gradient…>` 는 브라우저가 버린다(색만 받는 속성) → 태그가 옛 색 그대로.
 *   칠은 `style.background` 로 — 단색 hex 는 같은 결과(옛 문서 바이트 그대로 · dataset.bg 키 무변).
 * 칸
 *   LG1 applyLabelStyleToItem(프리셋·내 프리셋 적용) — 그라데이션 bg → style.background · dataset.bg 글자 그대로
 *   LG2 옛 hex 프리셋 — dataset.bg 바이트 그대로(새 키 0)
 *   LG3 태그를 칠하는 다른 자리(makeLabelItem · block-factory 셋 · 패널) — `item.style.backgroundColor =` 0
 *   LG4 패널 lg-item-bg — onGradient + gradientValue(재오픈 시드) + gradientCss(칩) = 피커 그라데이션 탭이 열린다
 * 양성대조: label-presets.js applyLabelStyleToItem 의 `style.background` 를 `style.backgroundColor` 로 되돌리면 LG1 빨강
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { readSrc } = require('./_srcread.js');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const GRAD = 'linear-gradient(90deg, rgb(255, 0, 0) 0%, rgb(0, 0, 255) 100%)';

function loadPresets() {
  const src = readSrc(ROOT, 'js/label-presets.js');
  const names = [...src.matchAll(/export\s+(?:const|function)\s+([A-Za-z0-9_$]+)/g)].map((m) => m[1]);
  return new Function('localStorage', src.replace(/\bexport\s+/g, '') + `\n;return { ${names.join(', ')} };`)({ getItem: () => null, setItem: () => {} });
}
const fakeItem = () => ({ style: {}, dataset: {}, classList: { toggle() {}, contains: () => false } });

test('LG1 프리셋 적용 — 그라데이션 bg 는 style.background 로 칠한다', () => {
  const M = loadPresets();
  const it = fakeItem();
  M.applyLabelStyleToItem(it, { bg: GRAD, color: '#ffffff', border: 'none' });
  assert.equal(it.style.background, GRAD, '★칠 = background(backgroundColor 는 그라데이션을 버린다)');
  assert.equal(it.dataset.bg, GRAD, '저장 키 dataset.bg 에 글자 그대로');
});

test('LG2 옛 hex — dataset.bg 바이트 그대로', () => {
  const M = loadPresets();
  const it = fakeItem();
  M.applyLabelStyleToItem(it, { bg: '#ff0000', color: '#00ff00', border: 'none' });
  assert.equal(it.dataset.bg, '#ff0000');
  assert.equal(it.style.background, '#ff0000');
});

test('LG3 태그 칠하는 자리에 backgroundColor 쓰기 0', () => {
  for (const f of ['js/label-presets.js', 'js/drag-utils.js', 'js/block-factory.js', 'js/props/prop-label-group.js']) {
    const src = readSrc(ROOT, f);
    const hits = src.split('\n').filter((l) => /\b(item|selectedItem)\.style\.backgroundColor\s*=/.test(l));
    assert.deepEqual(hits, [], `${f}: 태그 칠이 backgroundColor — 그라데이션을 버린다`);
  }
});

test('LG4 패널 lg-item-bg — 그라데이션 탭 켬(onGradient · gradientValue · gradientCss)', () => {
  const src = readSrc(ROOT, 'js/props/prop-label-group.js');
  const i = src.indexOf("wireColorField('lg-item-bg'");
  assert.ok(i > 0, '[전제] lg-item-bg 배선');
  const body = src.slice(i, src.indexOf('});', i));
  assert.match(body, /onGradient\s*:/, 'onGradient 없음 = cpModes solid 만');
  assert.match(body, /gradientValue\s*:/, '재오픈 시드 없음 = 다시 열면 Solid 탭');
  assert.match(src, /colorFieldHTML\(\{\s*idPrefix:\s*'lg-item-bg'[^}]*gradientCss/, '칩이 그라데이션을 못 보임');
});
