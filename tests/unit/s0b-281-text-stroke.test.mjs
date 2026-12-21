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

test('281-2 안쪽 막음 = 안쪽 옵션 하나만 disabled + aria-disabled + 까닭 + 가드(안 넘기면 옛 바이트)', () => {
  /* ★기대 바뀜(281 opt · d0b0fd54e): 옛 = «disabled 아님»(r1 F2 집안 규약) → 지디 12-11 판정 «option 만 disabled · aria-disabled 규약 예외 · 미카사 ◑11»(네이티브 목록은 aria-disabled 를 못 흐림) — 단언 지움 0 · 뜻 뒤집음 */
  assert.match(TPL, /noInside \? body\.replace\('<option value="inside"', `<option value="inside" disabled aria-disabled="true" title="\$\{STROKE_NO_INSIDE_WHY\}"`\)/, '막힌 옵션 = disabled + aria-disabled + 까닭(281 opt)');
  assert.match(TPL, /<option value="inside" disabled/);
  assert.match(code('props/prop-text-wireup-stroke.js'), /selectedOptions\?\.\[0\]\?\.getAttribute\('aria-disabled'\) === 'true'\) \{ alSel\.value = s\.align; return; \}/, '막힌 옵션을 골라도 안 먹는 가드');
  assert.match(TPL, /noInside = false/);
  /* 부품이 내는 옵션 꼴과 맞는지(바꾸기가 헛돌면 막음이 조용히 사라진다) */
  assert.match(code('props/_stroke-section.js'), /<option value="\$\{v\}"\$\{v === align \? ' selected' : ''\}>/);
});

test('281-2b 말풍선 «안쪽» 목록 글 = 까닭 붙임(미카사 281 ◑ · 네이티브 목록은 aria-disabled 를 못 흐림) · 다른 옵션·비말풍선 그대로', () => {
  /* 부품 옵션 꼴(281-2 가 잰 것) + 실제 STROKE_ALIGNS 로 목록을 만들고 · 소스의 noInside 식을 그대로 떼어 돌린다 */
  const SS = code('props/_stroke-section.js');
  const aligns = Function(`return ${SS.match(/STROKE_ALIGNS = Object\.freeze\((\[[^\n]*?\])\);/)[1]}`)();
  const align = 'outside';
  const body = `<select class="prop-select" id="txt-stroke-align" data-part="select" data-field="stroke-align" aria-label="Position">${aligns.map(([v, t]) => `<option value="${v}"${v === align ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
  const expr = TPL.match(/sec\('stroke', noInside \? (body\.replace[^\n]*?) : body, \{/)[1];
  const WHY = TPL.match(/STROKE_NO_INSIDE_WHY = '([^']*)'/)[1];
  const LABEL = TPL.match(/STROKE_NO_INSIDE_LABEL = '([^']*)'/)[1];
  const out = Function('body', 'STROKE_NO_INSIDE_WHY', 'STROKE_NO_INSIDE_LABEL', `return ${expr};`)(body, WHY, LABEL);
  const opts = [...out.matchAll(/<option value="(\w+)"([^>]*)>([^<]*)<\/option>/g)].map(([, v, attrs, text]) => ({ v, attrs, text }));
  assert.deepEqual(opts.map((o) => o.v), ['inside', 'center', 'outside']);
  const inside = opts[0];
  assert.equal(inside.text, 'Inside — 말풍선은 못 써요', '안쪽 옵션 글 = 정확히 «Inside — 말풍선은 못 써요»');   // ★기대 바뀜(S1-cmp · 지디 Stroke 값 영어): 값 낱말만 · 까닭 꼬리 그대로
  assert.match(inside.attrs, /aria-disabled="true"/, '막음 표지 그대로');
  assert.ok(inside.attrs.includes(`title="${WHY}"`), '까닭 title 그대로');
  for (const o of opts.slice(1)) {
    assert.equal(o.text, Object.fromEntries(aligns)[o.v], `${o.v} 글 그대로`);
    assert.doesNotMatch(o.attrs, /aria-disabled|title=/, `${o.v} 막음·까닭 없음`);
  }
  assert.ok(out.includes(`aria-label="Position" title="${WHY}"`), '고르개 까닭 title 그대로');
  /* 양성대조: 안 넘기면(비말풍선) 옛 바이트 — 식이 noInside 갈래에만 있다 */
  assert.match(TPL, /noInside \? body\.replace[^\n]*? : body, \{/);
  assert.ok(body.includes('>Inside</option>') && !body.includes('못 써요'), '비말풍선 원본 목록 = 옛 글');   // ★기대 바뀜(S1-cmp): 값 낱말 Inside
});

test('281-3 새 키 이름 0 — 글자칸 키 한 벌만 · data-stroke-width 손 0', () => {
  const W = code('props/prop-text-wireup-stroke.js');
  for (const k of ['strokeOn', 'strokeW', 'strokeColor', 'strokeAlign']) assert.match(W, new RegExp(`dataset\\.${k}\\b`));
  assert.doesNotMatch(W + TPL, /dataset\.strokeWidth\b|data-stroke-width/);
});
