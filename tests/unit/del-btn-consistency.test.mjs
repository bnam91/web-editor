/* del-btn-consistency.test.mjs — PANEL-DELETE-BUTTON-CONSISTENCY-01(현빈 12524 · 지디 · 탑-fill) 빨강 먼저 · 꼴은 현빈 답 오면 맞춤
 *   표 = ~/tp-briefs/panel-delete-buttons.md «가. 목록 항목 지우기» 14 자리(열차 573e76891)
 *   D1 공용 부품 delBtnHTML(_helpers.js) — 휴지통 그림(stb-del-btn 꼴 svg) · 글자 ✕/× 0 · 빨강 class(danger) 0 · 툴팁·aria «삭제» · type=button
 *   D2 막힘 = disabled + 까닭이 title(«삭제» 대신)
 *   D3 부르는 쪽 옛 class·data-*·id 를 «더해서» 남김(배선·시험 그대로)
 *   D4 CSS .prop-del-btn = 토큰만(var(--…)) · 빨강 토큰(--ui-danger*) 0 · 리터럴 hex 0
 *   D5 14 자리 전부 delBtnHTML 로 부름 · 옛 손짠 <button …표식…>✕|×|줄 삭제 0
 * 배선(누르면 그 항목 지워짐 · ⌘Z 한 칸)은 DOM spec tests/dom/del-btn-consistency.dom.spec.js 가 잼 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const strip = (s) => s.replace(/^import[^\n]*\n/gm, '').replace(/^export\s+/gm, '');
const H = (() => { try { return vm.runInNewContext(`${strip(rd('js/props/_helpers.js'))}\n({ delBtnHTML: typeof delBtnHTML === 'function' ? delBtnHTML : null })`, { console, window: {}, document: {} }); } catch (e) { return { delBtnHTML: null, err: e }; } })();

/* [파일, 남길 표식(정규식 글), 이름] — 14 자리 */
export const SITES = [
  ['js/props/color-picker.js', 'goya-cp-grad-stop-del', '고르개 그라데이션 스톱'],
  ['js/props/prop-banner02.js', 'data-line-remove', '배너02 줄'],
  ['js/props/prop-chat.js', 'chb-del-btn', '채팅 메시지'],
  ['js/props/prop-comparison.js', 'cmp-row-del', '비교 행'],
  ['js/props/prop-comparison.js', 'cmp-col-del', '비교 칼럼'],
  ['js/props/prop-gradient.js', 'grad-stop-del', '그라데이션 블럭 스톱'],
  ['js/props/prop-graph.js', 'data-seg', '그래프 마디'],
  ['js/props/prop-graph.js', 'data-index', '그래프 항목'],
  ['js/props/prop-grid.js', 'grd-line-del-btn', '그리드 줄'],
  ['js/props/prop-section-particles.js', 'fxpart-chip-del', '파티클 색 칩'],
  ['js/props/prop-section.js', 'sec-mesh-', '섹션 메시 스톱'],
  ['js/props/prop-slide.js', 'sld-cell-del', '슬라이드 칸'],
  ['js/props/prop-slide.js', 'sld-del', '슬라이드 사진'],
  ['js/props/prop-step.js', 'stb-del-btn', '스텝'],
];

test('[전제] 14 자리', () => { assert.equal(SITES.length, 14); });

test('D1 delBtnHTML — 휴지통 svg · 글자 ✕/× 0 · danger 0 · 툴팁 «삭제» · type=button', () => {
  assert.equal(typeof H.delBtnHTML, 'function', '_helpers.js 에 delBtnHTML 없음');
  const h = H.delBtnHTML({ cls: 'x-old', attrs: 'data-idx="3"' });
  assert.match(h, /^<button type="button"/);
  assert.match(h, /class="[^"]*\bprop-del-btn\b[^"]*\bx-old\b/);
  assert.doesNotMatch(h, /danger/);
  assert.match(h, /title="삭제"/); assert.match(h, /aria-label="삭제"/);
  assert.match(h, /<svg[^>]*>[\s\S]*<polyline points="1,3 10,3"\/>[\s\S]*<\/svg>/, '휴지통 그림(stb-del-btn 꼴)');
  assert.doesNotMatch(h.replace(/<svg[\s\S]*<\/svg>/, ''), /[✕×]|삭제<\/button>/, '글자 단추 아님');
  assert.match(h, /data-idx="3"/);
});

test('D2 막힘 = disabled + 까닭 title', () => {
  assert.equal(typeof H.delBtnHTML, 'function');
  const h = H.delBtnHTML({ cls: 'x', disabled: true, why: '칸이 하나뿐이라 못 뺀다' });
  assert.match(h, /\sdisabled[\s>]/); assert.match(h, /title="칸이 하나뿐이라 못 뺀다"/);
});

test('D4 CSS .prop-del-btn = 토큰만 · 빨강 0 · hex 0', () => {
  const css = rd('css/editor-props.css');
  const rules = [...css.matchAll(/([^{}]*\.prop-del-btn[^{}]*)\{([^}]*)\}/g)];
  assert.ok(rules.length > 0, '.prop-del-btn 규칙 없음');
  for (const [, sel, body] of rules) {
    assert.doesNotMatch(body, /--ui-danger/, sel.trim() + ' 빨강');
    assert.doesNotMatch(body, /#[0-9a-fA-F]{3,8}\b/, sel.trim() + ' hex');
  }
});

for (const [file, mark, name] of SITES) {
  test(`D3·D5 ${name}(${file.replace('js/props/', '')}) — delBtnHTML 로 부름 · 옛 표식 «${mark}» 남김 · 손짠 단추 0`, () => {
    const src = rd(file);
    const calls = [...src.matchAll(/delBtnHTML\(\{([\s\S]*?)\}\)/g)].map((m) => m[1]);
    assert.ok(calls.some((c) => c.includes(mark)), `${name}: delBtnHTML({ … ${mark} … }) 없음`);
    const hand = new RegExp(`<button[^>]*${mark.replace(/[-]/g, '\\-')}[^>]*>\\s*(✕|×|줄 삭제|<svg)`);
    assert.doesNotMatch(src, hand, `${name}: 옛 손짠 단추 남음`);
  });
}
