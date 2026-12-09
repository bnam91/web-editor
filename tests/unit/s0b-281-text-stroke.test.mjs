/* s0b-281-text-stroke — S0-B 281(ULTRAPLAN-0914 · ~/Downloads/goditor-13251/S0B-281-DESIGN.md) 고친 손 자가 검사
 * 10 아이콘글·11 말풍선 = 글 블럭과 같은 글자칸 키 한 벌(data-stroke-on/-w/-color/-align) · 새 이름 0 · 말풍선 = 안쪽 막힘
 * ⚠️되돌리면 빨개진다: 325 줄 제외 조건에 말풍선·아이콘글이 돌아오거나 · 말풍선 안쪽 막음이 빠지거나 · 새 키 이름이 생기면. */
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const { stripCommentsTA } = require('./_strip-comments.js');
const { readSrc } = require('./_srcread.js');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const code = (f) => stripCommentsTA(readSrc(HERE, '../../js', f));
const TPL = code('props/prop-text-template.js');

test('281-1 Stroke 절 제외 = 라이너·stroke 없음만(말풍선·아이콘글 안 뺌)', () => {
  const line = TPL.split('\n').find((l) => /sec\('stroke', ''\) : strokeSection\(/.test(l));
  assert.ok(line, 'Stroke 절 고르는 줄이 있다');
  assert.match(line, /\(!stroke \|\| isLiner\) \?/);
  assert.doesNotMatch(line, /isSpeechBubble \|\||isIconText \|\|/, '말풍선·아이콘글이 제외로 돌아왔다');
  assert.match(line, /noInside: isSpeechBubble/, '말풍선만 안쪽 막음');
});

test('281-2 안쪽 막음 = 안쪽 옵션 하나만 aria-disabled + 까닭 + 가드(안 넘기면 옛 바이트)', () => {
  assert.match(TPL, /noInside \? body\.replace\('<option value="inside"', `<option value="inside" aria-disabled="true" title="\$\{STROKE_NO_INSIDE_WHY\}"`\)/, '막힌 옵션 = aria-disabled + 까닭(r1 F2 · disabled 아님)');
  assert.doesNotMatch(TPL, /<option value="inside" disabled/);
  assert.match(code('props/prop-text-wireup-stroke.js'), /selectedOptions\?\.\[0\]\?\.getAttribute\('aria-disabled'\) === 'true'\) \{ alSel\.value = s\.align; return; \}/, '막힌 옵션을 골라도 안 먹는 가드');
  assert.match(TPL, /noInside = false/);
  /* 부품이 내는 옵션 꼴과 맞는지(바꾸기가 헛돌면 막음이 조용히 사라진다) */
  assert.match(code('props/_stroke-section.js'), /<option value="\$\{v\}"\$\{v === align \? ' selected' : ''\}>/);
});

test('281-3 새 키 이름 0 — 글자칸 키 한 벌만 · data-stroke-width 손 0', () => {
  const W = code('props/prop-text-wireup-stroke.js');
  for (const k of ['strokeOn', 'strokeW', 'strokeColor', 'strokeAlign']) assert.match(W, new RegExp(`dataset\\.${k}\\b`));
  assert.doesNotMatch(W + TPL, /dataset\.strokeWidth\b|data-stroke-width/);
});
