/* comp-move-366.test.mjs — 366 L(현빈 12601 · 지디·탑): Design 표준 절 = 여러 블럭 공통 칸만 · 한 블럭에만 있는 칸 = Component 절(kind/content/special) · id·배선·저장 그대로 · 자리만
 *   C1 아이콘글(10) «방향» itb-dir-group = Content 절 안 · Layout 절 밖 · 가로·세로 둘 다 · id 하나 · 단추 data-dir 둘 그대로
 *   C2 [지킴] 아이콘글 Layout 에 간격(itb-gap) 그대로 · 아이콘 세로(itb-dy)는 A 가 Content 로 옮김 · 보통 글 = 방향 칸 0(Icon Y → Component 는 A 갈래 #181 몫 · 탑)
 *   C3 아이콘글 아이콘 크기(itb-icon-size-number) = Content 절 · Size·Layout 밖 · 가로·세로 둘 다
 *   C4 태그(06) 태그 높이(label-pill-height-number) = Kind 절 · Size 밖 · 보통 글 = 0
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
  assert.match(l, /id="itb-gap-number"/, 'itb-gap-number');   // 366 A(탑 «10 Icon Y → Component» · #181 줄) — Icon Y 는 Content 로 옮김(rpqa-typo-a A#21 · slide-181 T4) · 간격만 Layout 지킴
  assert.doesNotMatch(l, /id="itb-dy-/, '★Icon Y = Layout 밖(A 옮김)');
  assert.doesNotMatch(secBody(build({ isIconText: true, itbVertical: true }), 'layout'), /id="itb-dy-/, '세로 방향 = 아이콘 세로 0(옛 그대로)');
  assert.doesNotMatch(build({}), /itb-dir-group/, '보통 글 = 방향 0');
});

test('C3 아이콘글 아이콘 크기 = Content · Size·Layout 밖', () => {
  const h = build({ isIconText: true, itbVertical: false }), c = secBody(h, 'content');
  for (const id of ['itb-icon-size-number']) {
    assert.equal((h.match(new RegExp(`id="${id}"`, 'g')) || []).length, 1, `${id} 하나`);
    assert.match(c, new RegExp(`id="${id}"`), `★${id} = Content`);
    for (const k of ['size', 'layout']) assert.doesNotMatch(secBody(h, k), new RegExp(`id="${id}"`), `★${id} ${k} 밖`);
  }
  const v = build({ isIconText: true, itbVertical: true });
  assert.match(secBody(v, 'content'), /id="itb-icon-size-number"/, '세로 방향도 아이콘 크기 = Content');
});

test('C4 태그 높이 = Kind · Size 밖 · 보통 글 0', () => {
  const h = build({ isLabel: true, currentClass: 'tb-label' });
  assert.equal((h.match(/id="label-pill-height-number"/g) || []).length, 1, 'id 하나');
  assert.match(secBody(h, 'kind'), /id="label-pill-height-number"/, '★태그 높이 = Kind');
  assert.doesNotMatch(secBody(h, 'size'), /id="label-pill-height-number"/, '★Size 밖');
  assert.doesNotMatch(build({}), /label-pill-height-number/, '보통 글 = 0');
});

/* C5 ★기대 바뀜(지디 확정 · 현빈 OK live 75 · 12601 «표준 개념(Padding) = Design» · Figma 페이지 패널 Component 없음)
 *   페이지(75) «에셋블록 제외»(page-padx-asset) = Padding 절(Layout 묶음) · Content 절 0 — f96e6b4d2 의 75 옮김 되돌림 · id 하나 */
test('C5 페이지 에셋블록 제외 = Padding 절 · 페이지 Content 절 0', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../../js/props/prop-page.js', import.meta.url), 'utf8');
  assert.equal((src.match(/id: 'page-padx-asset'/g) || []).length, 1, 'id 하나');
  const pad = src.indexOf("sec('padding'"), next = src.indexOf("sec('", pad + 5), at = src.indexOf("id: 'page-padx-asset'");
  assert.ok(pad >= 0 && at > pad && at < next, '★page-padx-asset = Padding 절 안');
  assert.doesNotMatch(src, /sec\('content'/, '★페이지 Content 절 0(Component 탭 흐림)');
});
