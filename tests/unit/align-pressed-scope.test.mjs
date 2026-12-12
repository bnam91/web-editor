/* align-pressed-scope (유닛) — 정렬 맞춤 관찰기가 붙는 자리(지디 9e1715f09 리뷰 · 샤샤 · 대성 «그릇 나중 생김» 장면 261212)
 *   _helpers.js 를 vm 에 가짜 document·MutationObserver 로 올려 «어디에 observe 하나» 만 잼(DOM 판 align-pressed-scope.dom 과 짝)
 *   A 패널 뿌리 있음 = #panel-right 에 바로 · B 없음 = DOMContentLoaded(once) 뒤 그때 뿌리에 · 둘 다 document 전체 0 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = fs.readFileSync(path.join(ROOT, 'js', 'props', '_helpers.js'), 'utf8')
  .replace(/^import[\s\S]*?from\s*['"][^'"]+['"];?/gm, '').replace(/^export\s*\{[^}]*\};?/gm, '').replace(/^export\s+(default\s+)?/gm, '');

function load(panelAtLoad) {
  const html = { id: '__html' }, panel = { id: 'panel-right' };
  const seen = [], listeners = [];
  let panelNow = panelAtLoad;
  class MO { constructor(cb) { this.cb = cb; this.align = String(cb).includes('prop-align-btn'); } observe(t, o) { if (this.align) seen.push({ t: t === html ? 'html' : t?.id ?? String(t), subtree: !!o?.subtree }); } disconnect() {} }
  const stub = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : stub), apply: () => null });
  const document = new Proxy({
    documentElement: html,
    getElementById: (id) => (id === 'panel-right' && panelNow ? panel : null),
    addEventListener: (ev, fn, opt) => listeners.push({ ev, fn, once: !!opt?.once }),
    querySelector: () => null, querySelectorAll: () => [],
  }, { get: (t, k) => (k in t ? t[k] : stub) });
  vm.runInNewContext(SRC, { window: stub, document, navigator: stub, MutationObserver: MO, requestAnimationFrame: () => 0, setTimeout: () => 0, console });
  return { seen, listeners, appear: () => { panelNow = true; } };
}

test('A 패널 뿌리 있음 = #panel-right 에 바로 붙음 · document 전체 0', () => {
  const r = load(true);
  assert.deepEqual(r.seen, [{ t: 'panel-right', subtree: true }]);
});
test('B 패널 뿌리 늦게 = 처음엔 안 붙음 · DOMContentLoaded(once) 뒤 #panel-right 에 붙음 · document 전체 0', () => {
  const r = load(false);
  assert.deepEqual(r.seen, [], '불러올 때 붙음 0(뿌리 없음)');
  const dcl = r.listeners.filter((l) => l.ev === 'DOMContentLoaded');
  assert.equal(dcl.length, 1, '[전제] DOMContentLoaded 듣개 하나');
  assert.equal(dcl[0].once, true, '한 번만');
  r.appear(); dcl[0].fn();
  assert.deepEqual(r.seen, [{ t: 'panel-right', subtree: true }]);
});
