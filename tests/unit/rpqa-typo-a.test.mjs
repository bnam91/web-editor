/* rpqa-typo-a — 0.9.14 우측패널 검수 g1 typo 묶음 A(0.9.13 감 · 템플릿만 · 탑 261128 out-g1)
 *   #4  «Alignment» 낱말 두 번(Position 블럭 정렬 · Layout 글 정렬) → Layout 쪽 = «Text align»
 *   #12 Appearance 머리 눈(보류 표식) — 글 h2·body·…·아이콘글·말풍선·라이너에도(label 은 이미)
 *   #14 머리 블럭 이름 — 아이콘글·말풍선·라이너가 다 «Text Block» → Icon Text · Bubble · Liner(레이어 패널 낱말)
 *   #16 말풍선 상하패딩 칸 막힘인데 title(까닭) 없음
 *   #1  Content «더미 글/개수/채우기» 한글 → 영어(같은 패널 다른 절 = 영어) · 슬라이더는 남김(현빈 261123 t13E-08 2차)
 *   #21 아이콘글 Layout «방향/아이콘 세로» 한글 → 영어 · 아이콘 세로 슬라이더는 남김(0.1 걸음 · 템플릿 주석)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { loadTextTemplate, GOLDEN_STATE } = createRequire(import.meta.url)('./_text-template-harness.js');

const build = (over = {}) => loadTextTemplate().buildTextPropsHtml({ ...GOLDEN_STATE, ...over, tb: { ...GOLDEN_STATE.tb, ...(over.tb || {}) } });
const NONAME = { tb: { id: 'tb_x', dataset: {} } };
const secBody = (h, key) => { const i = h.indexOf(`data-sec="${key}"`); assert.ok(i >= 0, `${key} 절 없음`); const j = h.indexOf('data-sec="', i + 12); return h.slice(i, j < 0 ? undefined : j); };
const labels = (s) => [...s.matchAll(/class="prop-(?:field-)?label[^"]*"[^>]*>([^<]*)</g)].map((m) => m[1].trim());
const HANGUL = /[가-힣]/;

test('A#4 «Alignment» 라벨은 패널에 한 번(Position) · Layout 글 정렬 = «Text align»', () => {
  for (const over of [{}, { isIconText: true }, { isSpeechBubble: true }]) {
    const h = build(over);
    assert.ok(labels(h).filter((t) => t === 'Alignment').length <= 1, `Alignment ${labels(h).filter((t) => t === 'Alignment').length}번`);
    assert.ok(labels(secBody(h, 'layout')).includes('Text align'), 'Layout 글 정렬 라벨');
  }
});

test('A#12 Appearance 머리 눈 — 글 전부(label 은 옛 id 그대로)', () => {
  for (const over of [{}, { currentClass: 'tb-h2' }, { isIconText: true }, { isSpeechBubble: true }, { isLiner: true }]) {
    assert.match(secBody(build(over), 'appearance'), /id="txt-app-eye"/, JSON.stringify(over));
  }
  assert.match(secBody(build({ isLabel: true, currentClass: 'tb-label' }), 'appearance'), /id="label-app-eye"/);
});

test('A#14 머리 이름 — Icon Text · Bubble · Liner(이름 없을 때) · 보통 글 = Text Block', () => {
  const name = (over) => build({ ...NONAME, ...over }).match(/class="prop-block-name">([^<]*)</)[1];
  assert.equal(name({}), 'Text Block');
  assert.equal(name({ isIconText: true }), 'Icon Text');
  assert.equal(name({ isSpeechBubble: true }), 'Bubble');
  assert.equal(name({ isLiner: true }), 'Liner');
  assert.equal(build({ isLiner: true }).match(/class="prop-block-name">([^<]*)</)[1], 'Golden Text', '사용자 이름이 먼저');
});

test('A#16 말풍선 상하패딩 막힘 칸에 title 까닭', () => {
  const tag = build({ isSpeechBubble: true }).match(/<input[^>]*id="txt-pv-number"[^>]*>/)[0];
  assert.match(tag, / disabled/);
  assert.match(tag, / title="[^"]+"/);
});

test('A#1 Content 더미 글 라벨·단추 영어 · 슬라이더·id 그대로', () => {
  const c = secBody(build(), 'content');
  assert.deepEqual(labels(c).filter((t) => HANGUL.test(t)), []);
  assert.doesNotMatch(c.match(/<button[^>]*id="txt-lorem-run"[^>]*>([^<]*)</)[1], HANGUL);
  for (const id of ['txt-lorem-unit', 'txt-lorem-count-slider', 'txt-lorem-count', 'txt-lorem-lang', 'txt-lorem-run']) assert.match(c, new RegExp(`id="${id}"`));
});

test('A#21 아이콘글 Layout 라벨 영어 · 방향/세로 id 그대로', () => {
  const l = secBody(build({ isIconText: true, itbVertical: false }), 'layout');
  assert.deepEqual(labels(l).filter((t) => HANGUL.test(t)), []);
  for (const id of ['itb-dir-group', 'itb-dy-slider', 'itb-dy-number', 'itb-gap-number']) assert.match(l, new RegExp(`id="${id}"`));
});
