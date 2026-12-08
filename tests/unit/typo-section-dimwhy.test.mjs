/* U-S0-1 — _typo-section.js buildTypographySectionHtml «못 받는 칸 흐림» 옵션 dimWhy(ULTRAPLAN-0914 S0-A · 184·198·491 · 탑-typo)
 *   ⑴ 안 넘김 · {} · 빈 까닭 = 옛 산출 바이트 그대로(T1 골든 무변의 유닛 쪽 못)
 *   ⑵ 넘긴 칸만 disabled + aria-disabled="true" + title=까닭 · 다른 칸 손 0
 *   ⑶ 까닭은 이스케이프 · 태그 이름 바로 뒤에 찍어 뒤 title(Font 라벨 걷은 꼴 · 글로우 단추)보다 앞 = 까닭이 이김
 *   소스를 vm 에 그대로 올려 부른다(베끼지 않음 · modal-typo-model.test.mjs 와 같은 길)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const _req = createRequire(import.meta.url);
const { readSrc } = _req('./_srcread.js');
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const strip = (rel) => readSrc(ROOT, rel).replace(/^import[^\n]*\n/gm, '').replace(/^export\s+/gm, '');
const ctx = { window: {}, console, escHtml: (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') };
vm.createContext(ctx);
vm.runInContext(`${strip('js/props/prop-text-utils.js')}\n;${strip('js/props/_fill-section.js')}\n;${strip('js/props/_typo-section.js')}\n;globalThis.B = buildTypographySectionHtml;`, ctx, { filename: 'js/props/_typo-section.js' });
const B = ctx.B;

const BASE = { p: 'txt', font: 'Pretendard', weight: '700', size: 24, lh: 1.4, ls: 0, showDots: true, showGlow: true, showUnderline: true };
const KEYS = { font: ['txt-font-trigger'], weight: ['txt-font-weight'], size: ['txt-size-number'], lineHeight: ['txt-lh-number'], letterSpacing: ['txt-ls-number'],
  style: ['txt-bold-btn', 'txt-italic-btn', 'txt-underline-btn', 'txt-strike-btn', 'txt-highlight-btn', 'txt-dot-btn', 'txt-glow-btn'] };
const tagOf = (h, id) => { const i = h.indexOf(`id="${id}"`); assert.ok(i > 0, `${id} 없음`); return h.slice(h.lastIndexOf('<', i), h.indexOf('>', i) + 1); };
const DIS = (why) => ` disabled aria-disabled="true" title="${why}"`;

test('S0-1 ⑴ dimWhy 안 넘김 · {} · 빈 까닭 = 옛 산출 그대로', () => {
  for (const o of [BASE, { ...BASE, fontLabel: false, showHighlightOpts: true }, { p: 'mdl-typo', font: '', weight: '', size: 36, lh: 1.7, ls: 0, sizeMin: 10, sizeMax: 60 }]) {
    const a = B(o);
    assert.equal(B({ ...o, dimWhy: {} }), a);
    assert.equal(B({ ...o, dimWhy: { font: '', size: '', style: '' } }), a);
    assert.ok(!a.includes('aria-disabled'), '기본 산출에 막힘 꼴이 있다');
  }
});

for (const [k, ids] of Object.entries(KEYS)) {
  test(`S0-1 ⑵ dimWhy.${k} — 그 칸만 막힘 + 까닭`, () => {
    const why = `${k} 는 이 블럭이 안 받아요`, h = B({ ...BASE, dimWhy: { [k]: why } });
    for (const id of ids) assert.ok(tagOf(h, id).includes(DIS(why)), `${id} 막힘 꼴 아님: ${tagOf(h, id)}`);
    for (const [k2, ids2] of Object.entries(KEYS)) if (k2 !== k) for (const id of ids2) assert.ok(!tagOf(h, id).includes('aria-disabled'), `${k} 만 넘겼는데 ${id} 도 막힘`);
    assert.equal(h.split('aria-disabled="true"').length - 1, ids.length);
  });
}

test('S0-1 ⑶ 까닭 이스케이프 · 뒤 title 보다 앞(까닭이 이김)', () => {
  const h = B({ ...BASE, fontLabel: false, dimWhy: { font: '"따옴" <태그>', style: '스타일 X' } });
  const t = tagOf(h, 'txt-font-trigger');
  assert.ok(t.includes('title="&quot;따옴&quot; &lt;태그&gt;"'), t);
  assert.ok(t.indexOf('title="&quot;') < t.indexOf('title="Font"'), '까닭 title 이 Font title 뒤 — HTML 은 앞 것을 씀');
  const g = tagOf(h, 'txt-glow-btn'); assert.ok(g.indexOf('title="스타일 X"') < g.indexOf('title="글로우'), g);
});
