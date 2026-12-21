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
    /* ★기대 바뀜(C8 A · comp3 aa102ca03 · 현빈 13073 L1 · 12601 R8): 366 범위 밖 글도 «Text align» = Typography 끝 · 범위 밖 글 Layout 절 없어짐 */
    assert.ok(!h.includes('data-sec="layout"') || !secBody(h, 'layout').includes('txt-align-group'), '★범위 밖 글 Layout 에 글 정렬이 남았다');   // 아이콘글 = Layout 절(방향·간격) 남음 · 글 정렬만 걷힘
    assert.ok(labels(secBody(h, 'typography')).some((t) => /^Text align(ment)?$/.test(t)), '★글 정렬 라벨이 Typography 에 없다');
  }
});

test('A#12 Appearance 머리 눈 — 글 전부(label 은 옛 id 그대로)', () => {
  for (const over of [{}, { currentClass: 'tb-h2' }, { isIconText: true }, { isSpeechBubble: true }, { isLiner: true }]) {
    assert.match(secBody(build(over), 'appearance'), /id="txt-app-eye"/, JSON.stringify(over));
  }
  assert.match(secBody(build({ isLabel: true, currentClass: 'tb-label' }), 'appearance'), /id="label-app-eye"/);
});

test('A#14 머리 이름 — Icon Text · Bubble · Liner(이름 없을 때) · 보통 글 = Text Block', () => {
  /* ★기대 바뀜(117 RP-KIND-CONVERT-MENU-01 · 시안 22 — 종류 바꾸기 = 머리 이름 메뉴 · 띠 disabled 넷·Quote 걷음): 이름 = span 또는 메뉴 단추(class 덧) — 글은 그대로 */
  const NM = /class="prop-block-name[^"]*"[^>]*>([^<]*)</;
  const name = (over) => build({ ...NONAME, ...over }).match(NM)[1];
  assert.equal(name({}), 'Text Block');
  assert.equal(name({ isIconText: true }), 'Icon Text');
  assert.equal(name({ isSpeechBubble: true }), 'Bubble');
  assert.equal(name({ isLiner: true }), 'Liner');
  assert.equal(build({ isLiner: true }).match(NM)[1], 'Golden Text', '사용자 이름이 먼저');
});

test('A#16 말풍선 상하패딩 막힘 칸에 title 까닭', () => {
  const tag = build({ isSpeechBubble: true }).match(/<input[^>]*id="txt-pv-number"[^>]*>/)[0];
  assert.match(tag, / readonly aria-disabled="true"/);   // ★기대 바뀜(S1 ④ · DISABLED-TEXT-INPUT-TO-ARIA-01): 흐린 글·숫자 칸 = readonly + aria-disabled + title(native disabled 0)
  assert.doesNotMatch(tag, / disabled[\s>=]/, '★native disabled 가 남았다(S1 ④)');
  assert.match(tag, / title="[^"]+"/);
});

test('A#1 Content 더미 글 칸 없음(★기대 바뀜 189 · 현빈 11577 — Typography 머리 «더미» 켬/끔 단추로 옮김)', () => {
  const html = build();
  assert.doesNotMatch(html, /id="txt-lorem-(unit|count|count-slider|lang|run)"/, '옛 Content 칸(단위·개수·언어·Apply) 0');
});

test('A#21 아이콘글 Layout 라벨 영어 · 방향/세로 id 그대로', () => {
  /* ★기대 바뀜(366 L · 현빈 12601 · 지디·탑 — 한 블럭에만 있는 칸 = Component): «방향»(itb-dir-group) 자리 Layout → Content 절 · 라벨 영어·id 그대로 단언은 그 자리에서 · 세로·간격 = Layout 그대로 */
  const h = build({ isIconText: true, itbVertical: false }), l = secBody(h, 'layout'), c = secBody(h, 'content');
  assert.deepEqual(labels(l).filter((t) => HANGUL.test(t)), []);
  assert.deepEqual(labels(c).filter((t) => t === 'Direction'), ['Direction'], '방향 라벨 영어(Content 자리)');
  assert.match(c, /id="itb-dir-group"/);
  for (const id of ['itb-dy-number-scrub', 'itb-dy-number']) assert.match(c, new RegExp(`id="${id}"`));   // 기대 바뀜(366 A · 현빈 12601 · 탑 판) — Icon Y 도 Content(방향 아래) · #181 꼴 id 그대로
  assert.doesNotMatch(l, /id="itb-dy-number"/, 'Icon Y 는 Layout 에 없음');
  assert.match(l, /id="itb-gap-number"/);   // Gap 은 Layout 남김(12601 지디 판)   // 기대 바뀜(#181 · 현빈 12572 · 지디 ⓑ+ⓒ) — 늘 보이는 itb-dy-slider 걷음 → 숫자 칸 끌기 손잡이 · 방향은 Content(366 L)
});
