/* 0.9.13 217(미카사 15판 ◑) — Figma JSON 글 색 = 화면 프리셋 색(h2 화면 #1a1a1a 인데 내보내기 #111111)
 *   원인: 순회는 «저장 문자열»(DOMParser 문서)을 읽어 computed 가 비고 TEXT_DEFAULTS 표(색 전부 #111111)로 떨어졌다.
 *   자: export-figma-json.js 의 TEXT_DEFAULTS + _getTextStyle 를 잘라 가짜 요소(computed 빈 값 = 떼어진 문서와 같다)로 부른다.
 *   C1 인라인 색 없음 → 섹션 인라인 --preset-<종류>-color 가 이김 · C2 섹션 값 없으면 라이브 :root 같은 변수 · C3 둘 다 없으면 표 = css/editor-base.css 값
 *   C4 [지킴] 인라인 색은 그대로 · C5 표 값 = editor-base.css :root 와 같다(종류 ↔ 변수 짝)
 * 양성대조: 고치기 전 판(af05b05ae) export-figma-json.js 로 돌리면 C1·C2·C3·C5 빨강(GD1001_ROOT) */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { sliceBlock } = require('./_slice-block.js');
const HERE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ROOT = process.env.GD1001_ROOT || HERE;
const EXP = fs.readFileSync(path.join(ROOT, 'js/io/export-figma-json.js'), 'utf8');
const CSS = fs.readFileSync(path.join(HERE, 'css/editor-base.css'), 'utf8');

function load(rootVars = {}) {
  const win = { getComputedStyle: () => ({ color: '', fontFamily: '', getPropertyValue: () => '' }) };   // 떼어진 문서 = computed 빈 값
  const doc = { documentElement: {}, getElementById: () => null };
  const gcs = (el) => ({ getPropertyValue: (k) => (el === doc.documentElement ? rootVars[k] || '' : '') });
  return new Function('window', 'document', 'getComputedStyle', 'textShadowSource',
    `${sliceBlock(EXP, 'const TEXT_DEFAULTS = {')};\n${sliceBlock(EXP, 'function _getTextStyle(')}\nreturn _getTextStyle;`)(win, doc, gcs, () => '');
}
const styleOf = (o = {}) => ({ color: '', fontSize: '', fontWeight: '', letterSpacing: '', lineHeight: '', textAlign: '', fontFamily: '', getPropertyValue: (k) => o[k] || '', ...o });
function text(kind, { inline = '', sec = {} } = {}) {
  const secEl = { style: styleOf(sec) };
  const inner = { classList: [`tb-${kind}`], style: styleOf({ color: inline }), querySelector: () => null, closest: (s) => (s === '.section-block' ? secEl : null) };
  return [inner, { id: '', style: styleOf() }];
}

test('C1 인라인 색 없음 → 섹션 인라인 --preset-<종류>-color', () => {
  const f = load({ '--preset-h2-color': '#222222' });
  assert.equal(f(...text('h2', { sec: { '--preset-h2-color': '#abcdef' } })).color, '#abcdef');
});
test('C2 섹션 값 없음 → 라이브 :root 같은 변수', () => {
  const f = load({ '--preset-caption-color': '#123456' });
  assert.equal(f(...text('caption')).color, '#123456');
});
test('C3 둘 다 없음 → 표 = 화면 프리셋 값(h2 = #1a1a1a · 옛 #111111)', () => {
  const f = load();
  assert.deepEqual(['h1', 'h2', 'h3', 'body', 'caption', 'label'].map((k) => f(...text(k)).color), ['#111111', '#1a1a1a', '#333333', '#555555', '#999999', '#ffffff']);
});
test('C4 [지킴] 인라인 색 = 그대로', () => {
  const f = load({ '--preset-h2-color': '#222222' });
  assert.equal(f(...text('h2', { inline: 'rgb(1, 2, 3)', sec: { '--preset-h2-color': '#abcdef' } })).color, 'rgb(1, 2, 3)');
});
test('C5 표 값 = css/editor-base.css :root --preset-<종류>-color', () => {
  const f = load();
  for (const k of ['h1', 'h2', 'h3', 'body', 'caption', 'label']) {
    const m = new RegExp(`--preset-${k}-color:\\s*(#[0-9a-fA-F]{6})`).exec(CSS);
    assert.ok(m, `[전제] css 에 --preset-${k}-color`);
    assert.equal(f(...text(k)).color.toLowerCase(), m[1].toLowerCase(), `${k} 표 ≠ css`);
  }
});
