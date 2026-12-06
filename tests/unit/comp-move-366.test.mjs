/* comp-move-366.test.mjs — 366 L(현빈 12601 · 지디·탑): Design 표준 절 = 여러 블럭 공통 칸만 · 한 블럭에만 있는 칸 = Component 절(kind/content/special) · id·배선·저장 그대로 · 자리만
 *   C1 아이콘글(10) «방향» itb-dir-group = Content 절 안 · Layout 절 밖 · 가로·세로 둘 다 · id 하나 · 단추 data-dir 둘 그대로
 *   C2 [지킴] 아이콘글 Layout 에 아이콘 세로(itb-dy · 가로만)·간격(itb-gap) 그대로 · 보통 글 = 방향 칸 0
 *   (인용구 «한 줄/스택» = DOM comp-move-366 · 템플릿 유닛 틀 없음)
 * 실행: node --test tests/unit/comp-move-366.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { loadTextTemplate, GOLDEN_STATE } = createRequire(import.meta.url)('./_text-template-harness.js');

const build = (over = {}) => loadTextTemplate().buildTextPropsHtml({ ...GOLDEN_STATE, ...over, tb: { ...GOLDEN_STATE.tb, ...(over.tb || {}) } });
const secBody = (h, key) => { const i = h.indexOf(`data-sec="${key}"`); assert.ok(i >= 0, `${key} 절 없음`); const j = h.indexOf('data-sec="', i + 12); return h.slice(i, j < 0 ? undefined : j); };

test('C1 아이콘글 방향 = Content 절 · Layout 밖 · id 하나 · data-dir 둘', () => {
  for (const itbVertical of [false, true]) {
    const h = build({ isIconText: true, itbVertical });
    assert.equal((h.match(/id="itb-dir-group"/g) || []).length, 1, `방향 id 하나(${itbVertical})`);
    assert.match(secBody(h, 'content'), /id="itb-dir-group"/, `★Content 절 안(${itbVertical})`);
    assert.doesNotMatch(secBody(h, 'layout'), /id="itb-dir-group"/, `★Layout 절 밖(${itbVertical})`);
    assert.match(secBody(h, 'content'), /data-dir="horizontal"[\s\S]*data-dir="vertical"/, 'data-dir 둘 그대로');
  }
});

test('C2 [지킴] Layout 아이콘 세로·간격 그대로 · 보통 글 방향 0', () => {
  const l = secBody(build({ isIconText: true, itbVertical: false }), 'layout');
  for (const id of ['itb-dy-slider', 'itb-dy-number', 'itb-gap-number']) assert.match(l, new RegExp(`id="${id}"`), id);
  assert.doesNotMatch(secBody(build({ isIconText: true, itbVertical: true }), 'layout'), /id="itb-dy-/, '세로 방향 = 아이콘 세로 0(옛 그대로)');
  assert.doesNotMatch(build({}), /itb-dir-group/, '보통 글 = 방향 0');
});
