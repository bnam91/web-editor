/* tag-pad-12768.test.mjs — 현빈 12768 Q4 (나): 태그 = Design Padding 가로 칸(txt-ph · 블럭 바깥) 보임 · 태그 좌우(txt-label-padx · 알약 안쪽) = Component(kind) 칸
 *   U1 태그 패널 HTML — Padding 절 txt-ph·txt-pl·txt-pr·엔드슬롯에 display:none 0 · 상하 칸 라벨 «Padding» 덧 0(좌우 칸이 첫 칸)
 *   U2 태그 좌우 줄 = kind 절 · Padding 절 밖 · id 하나 · 라벨 «태그 좌우» 그대로 · 원형 = 숨김 그대로
 *   U3 타입 바꿈 배선(prop-text-wireup-type) — 태그로 바꿔도 [data-ph] 숨김 0 · 접힌 꼴 강제 0
 * 실행: node --test tests/unit/tag-pad-12768.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { loadTextTemplate, GOLDEN_STATE } = createRequire(import.meta.url)('./_text-template-harness.js');

const build = (over = {}) => loadTextTemplate().buildTextPropsHtml({ ...GOLDEN_STATE, ...over, tb: { ...GOLDEN_STATE.tb, ...(over.tb || {}) } });
const secBody = (h, key) => { const i = h.indexOf(`data-sec="${key}"`); assert.ok(i >= 0, `${key} 절 없음`); const j = h.indexOf('data-sec="', i + 12); return h.slice(i, j < 0 ? undefined : j); };
const TAG = { isLabel: true, currentClass: 'tb-label', labelPadX: 22 };

test('U1 태그 = Padding 가로 칸 보임(옛 A8 숨김 0)', () => {
  const pad = secBody(build(TAG), 'padding');
  assert.match(pad, /id="txt-ph-number"/, '[전제] Padding 절에 가로 칸');
  assert.doesNotMatch(pad, /data-ph="" style="display:none"/, '★태그면 Padding 가로 쪽(txt-ph·pl·pr·엔드슬롯)이 숨음');
  assert.doesNotMatch(pad, /<span>Padding<\/span><div class="prop-icon-input" data-part="number" data-field="layout-pad-y"/, '★상하 칸에 «Padding» 라벨 덧(좌우 칸이 숨은 옛 꼴)');
});

test('U2 태그 좌우 = kind 절 · Padding 절 밖 · id 하나 · 원형 숨김 그대로', () => {
  const h = build(TAG);
  assert.equal((h.match(/id="txt-label-padx-number"/g) || []).length, 1, 'id 하나');
  assert.match(secBody(h, 'kind'), /id="txt-label-padx-number"/, '★태그 좌우 = kind 절');
  assert.doesNotMatch(secBody(h, 'padding'), /txt-label-padx/, '★Padding 절에 태그 좌우 남음');
  assert.match(secBody(h, 'kind'), /<span>Tag padding<\/span>/, '라벨 그대로');   // ★기대 바뀜(지디 261224 A 한글 · 0.9.16): 라벨 «태그 좌우» → «Tag padding» · id txt-label-padx-number·kind 절 무변
  assert.match(build({ ...TAG, labelIsCircle: true }), /id="txt-label-padx-wrap" [^>]*display:none/, '원형 = 숨김 그대로');
});

test('U3 타입 바꿈 배선 — 태그로 바꿔도 Padding 가로 숨김 0', () => {
  const src = fs.readFileSync(new URL('../../js/props/prop-text-wireup-type.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /\[data-ph\]'\)\.forEach\(\(e\) => \{ e\.style\.display = cls === 'tb-label' \? 'none'/, '★타입 바꿈이 태그면 [data-ph] 숨김');
  assert.doesNotMatch(src, /const fold = cls === 'tb-label' \|\|/, '★타입 바꿈이 태그면 접힌 꼴 강제');
});
