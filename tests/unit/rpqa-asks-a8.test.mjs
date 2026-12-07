/* rpqa-asks-a8 — 0.9.14 우측패널 검수 판정 A8(지디 261128 · g1#8 · g1#9) 태그
 *   #8 ★기대 바뀜(현빈 12768 Q4 (나)) — 태그도 글 «좌우패딩»(블럭 바깥 · txt-ph/pl/pr) 보임 · «태그 좌우»(labelPadX · 알약 안쪽) = Component(Kind) · 원형이 아니면 보임 · 키·id 무변
 *   #9 Tag Style(#label-style-section · id 그대로) = ★327 Kind 절 «Style» 드롭다운(옛 Appearance 단추 6 · 그 전 Typography)
 *   보통 글은 그대로(좌우패딩 보임 · Tag Style 0)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { loadTextTemplate, GOLDEN_STATE } = createRequire(import.meta.url)('./_text-template-harness.js');

const build = (over = {}) => loadTextTemplate().buildTextPropsHtml({ ...GOLDEN_STATE, ...over, tb: { ...GOLDEN_STATE.tb, ...(over.tb || {}) } });
const secBody = (h, key) => { const i = h.indexOf(`data-sec="${key}"`); assert.ok(i >= 0, `${key} 절 없음`); const j = h.indexOf('data-sec="', i + 12); return h.slice(i, j < 0 ? undefined : j); };
const TAG = { isLabel: true, currentClass: 'tb-label', labelShape: 'pill' };

test('A8#8 → ★기대 바뀜(현빈 12768 Q4 (나)) 태그 — 글 좌우패딩(블럭 바깥) 보임 · 태그 좌우(알약 안쪽) = Component(Kind) · 보통 글 = 그대로', () => {
  /* ★기대 바뀜(현빈 12768 Q4 (나) · 지디 · 탑): 옛 A8#8 «태그면 글 좌우패딩 숨김 · 태그 좌우 = Padding 첫 칸» → 태그도 Design Padding 가로 칸(txt-ph · 블럭 바깥) 보임 ·
     태그 좌우(txt-label-padx · 알약 안쪽) = 태그에만 있는 칸이라 Component(Kind · 12601 길) · id·키·배선 무변 · 옛 기대: 좌우 쪽 칸마다 data-ph style=display:none · 첫 숫자 칸 = txt-label-padx-number */
  const h = build(TAG), pad = secBody(h, 'padding');
  for (const id of ['txt-ph-number', 'txt-pl-number', 'txt-pr-number']) assert.match(pad, new RegExp(`<div class="ui-s2-cell"[^>]* data-ph="">(?:(?!<div class="ui-s2-cell").)*?id="${id}"`, 's'), `태그도 ${id} 칸 숨김 없음(id 무변)`);
  assert.doesNotMatch(pad, /data-ph="" style="display:none"/, '★태그면 Padding 가로 쪽이 숨음(옛 A8)');
  assert.match(pad, /id="txt-ph-chain"[^>]* data-ph="" aria-pressed/, '태그도 Individual 엔드슬롯 보임');
  const nums = [...pad.matchAll(/<input type="number"[^>]*id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(nums[0], 'txt-ph-number', `첫 숫자 칸 = 글 좌우패딩(블럭 바깥) (${nums.join(',')})`);
  assert.doesNotMatch(pad, /txt-label-padx/, '★태그 좌우가 Padding 절에 남음');
  assert.match(secBody(h, 'kind'), /id="txt-label-padx-number"/, '★태그 좌우 = Kind(Component)');
  assert.doesNotMatch(secBody(build({}), 'padding'), /data-ph="" style="display:none"/, '보통 글 = 보임');
});

test('A8#9 Tag Style = Kind 절 «Style» 드롭다운 · Appearance·Typography 엔 없음 (★기대 바뀜 327 · 지디·탑 261201 — 옛 = Appearance 단추 6)', () => {
  const h = build(TAG);
  const kind = secBody(h, 'kind');
  assert.match(kind, /id="label-style-section"/);
  for (const k of ['appearance', 'typography']) assert.doesNotMatch(secBody(h, k), /id="label-style-section"|id="label-shape-/);
  const opts = [...kind.matchAll(/<option value="([a-z]+)"( selected)?>/g)];
  assert.deepEqual(opts.map((m) => m[1]), ['pill', 'box', 'outline', 'circle', 'oval', 'text'], '여섯 꼴 그대로');
  assert.deepEqual(opts.filter((m) => m[2]).map((m) => m[1]), ['pill'], '지금 꼴이 골라져 있다');
  assert.match(kind, /<select class="prop-select" id="label-shape-select"/);
});
