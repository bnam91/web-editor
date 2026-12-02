/* card-unify-dom-settle.test.mjs — 79 res1 ❶(대성 · 수지 D3 261202): 카드 DOM spec 셋의 setup 이 «배치 안정»을 기다리나.
 *   D3 실측: 카드 폭이 setup 직후 ~130ms 동안 자란다(220/225→277 · currentZoom 100 그대로 · 7698121ce 에도 있음 = 열차·79 탓 아님).
 *   setup 이 카드 수만 기다리고 돌아가면, 부하(인텔 60 파일 묶음)에선 옛 좌표를 재고 눌러 K1·K2·P1·P2·C1 이 빨강이었다.
 *   ⇒ 각 spec 의 setup 몸통(주석 뗀)에서 «카드 수 기다림» 뒤에 waitStableRect(_root-harness 의 한 자)를 부르는지 본다. 누름 점·기대는 이 자 밖.
 *   몸통 = «async function setup(» 부터 짝 맞는 } 까지(고정 창 0). */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { stripComments } = createRequire(import.meta.url)('./_strip-comments.js');

const ROOT = path.join(import.meta.dirname, '..', '..');
const SPECS = ['card-unify-select', 'card-unify-panel', 'card-unify-clip'];

function setupBody(src) {
  const i = src.indexOf('async function setup(');
  assert.notEqual(i, -1, '★setup 을 못 찾았다');
  let j = src.indexOf('{', src.indexOf(')', i)), d = 0;
  for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && --d === 0) return src.slice(i, j + 1); }
  assert.fail('★setup 몸통이 안 닫힌다');
}

test('S0 ★자가 산다 — 기다림 없는 미끼 = 거짓 · 있는 미끼 = 참', () => {
  const ok = (b) => { const k = b.indexOf('[data-cvb-card-idx]'); return k !== -1 && b.indexOf('waitStableRect(', k) !== -1; };
  assert.equal(ok(setupBody('async function setup(page) { await page.waitForFunction(() => q("[data-cvb-card-idx]")); return 1; }')), false);
  assert.equal(ok(setupBody('async function setup(page) { await page.waitForFunction(() => q("[data-cvb-card-idx]")); await waitStableRect(page, "#x"); return 1; }')), true);
});

for (const n of SPECS) {
  test(`S1 ${n} — setup 이 카드 수 기다림 «뒤»에 waitStableRect 로 배치 안정을 기다린다`, () => {
    const src = stripComments(fs.readFileSync(path.join(ROOT, 'tests/dom', `${n}.dom.spec.js`), 'utf8'));
    const body = setupBody(src);
    const k = body.indexOf('[data-cvb-card-idx]');
    assert.notEqual(k, -1, `[전제] ${n} setup 이 카드 수를 기다린다`);
    assert.notEqual(body.indexOf('waitStableRect(', k), -1, `${n} setup: 카드 수만 기다리고 돌아간다 — 배치(폭)가 ~130ms 더 움직이는 동안 잰 좌표로 누른다`);
    assert.match(src, /require\('\.\/_root-harness\.js'\)/, `[전제] ${n} 이 _root-harness 를 쓴다`);
  });
}
