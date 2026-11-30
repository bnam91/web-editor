/* graph-pie-shadow-preset — r20(미카사 20판 B · 탑 261127): drag-utils.js _PIE_SH_PRESET 는 css/editor-graph.css 프리셋 두 줄(soft·strong)의 «사본»이다.
 *   ⛔임자는 CSS — 이 검사가 빨강이면 사본(drag-utils.js)을 CSS 에 맞춘다. 패널(prop-graph.js)은 이 사본을 «보이는 값»으로 읽는다. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const cssOf = (css, p) => {
  const m = new RegExp(`\\.graph-block\\[data-drop-shadow="${p}"\\]\\s+\\.grb-pie-svg\\s*\\{\\s*filter:\\s*drop-shadow\\((-?\\d+)(?:px)?\\s+(-?\\d+)(?:px)?\\s+(-?\\d+)(?:px)?`).exec(css);
  return m && { x: +m[1], y: +m[2], blur: +m[3] };
};
const copyOf = (src) => {
  const m = /_PIE_SH_PRESET\s*=\s*\{\s*soft:\s*\{([^}]*)\},\s*strong:\s*\{([^}]*)\}/.exec(src);
  const n = (b) => Object.fromEntries(['x', 'y', 'blur'].map((k) => [k, +new RegExp(`${k}:\\s*(-?\\d+)`).exec(b)[1]]));
  return m && { soft: n(m[1]), strong: n(m[2]) };
};

test('S1 사본 = CSS 프리셋 두 줄(soft·strong x·y·blur)', () => {
  const css = read('css/editor-graph.css'), copy = copyOf(read('js/drag-utils.js'));
  assert.ok(cssOf(css, 'soft') && cssOf(css, 'strong'), '전제: CSS 두 줄을 읽었다');
  assert.ok(copy, '전제: _PIE_SH_PRESET 를 읽었다');
  assert.deepEqual(copy, { soft: cssOf(css, 'soft'), strong: cssOf(css, 'strong') });
});

test('S2 음성대조 — CSS 수 하나를 바꾸면 같은 비교가 빨개진다', () => {
  const css = read('css/editor-graph.css').replace('drop-shadow(0 30px 80px', 'drop-shadow(0 31px 80px');
  assert.notDeepEqual(copyOf(read('js/drag-utils.js')).strong, cssOf(css, 'strong'));
});

test('S3 패널·렌더가 사본을 읽는다(빈 칸 = 프리셋 · 옛 2·2·4 로 안 떨어짐)', () => {
  assert.match(read('js/drag-utils.js'), /_PIE_SH_PRESET\[preset\]/);
  assert.match(read('js/props/prop-graph.js'), /window\.__grbPieShPreset\?\.\[preset\]/);
});
