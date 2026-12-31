/* c7-allow-on-post-b-red.test.mjs — 승격 뒤 c7 L6 허용 표(_c7-allow.d 12~20-post-*) + _onAllow 덧 여섯(removed · labelsAddedDrop · idOrder · rest · slot · addedDrop) 시험(지디 270101 · imac-탑-b-빨 · 앱 0 · 판정 f8)
 * 켬(ON_ALLOW) 에만 실림 · 끔(ALLOW) 손 0 · 근거 빈 줄 = 안 실림(심어서 봄) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import fs from 'fs';
import path from 'path';

const require = createRequire(import.meta.url);
const { mkTmpRoot } = require('./_tmproot.js');   // CI16 T6(f8 가름): 임시 폴더 = 공용 우산(치우기는 _tmproot 가 쥠 · 손 mkdtemp 0)
const ROOT = path.resolve(path.dirname(fileURLToPath(new URL(import.meta.url))), '..', '..');   // CI16 ②-5(f8 가름): .pathname 대신 fileURLToPath
const ALLOW_JS = path.join(ROOT, 'tests', 'dom', '_c7-allow.js');
const { ON_ALLOW, ALLOW } = require(ALLOW_JS);

test('O1 켬에만 실림 — 덧 넷 값', () => {
  assert.deepEqual(ON_ALLOW['43'].removed.slice(-4).sort(), ['cmp-ovl-num', 'cmp-ovl-num-scrub', 'cmp-rowh-num', 'cmp-rowh-num-scrub']);
  for (const n of ['29', '37', '55']) { assert.ok(!ON_ALLOW[n].labelsAdded.includes('Horizontal') && !ON_ALLOW[n].labelsAdded.includes('Vertical'), n); assert.ok(ALLOW[n].labelsAdded.includes('Horizontal'), `끔 ${n} 그대로`); }
  assert.equal(ON_ALLOW['41'].idOrder.indexOf('crt-fullbleed'), 6); assert.equal(ALLOW['41'].idOrder.includes('crt-fullbleed'), false);
  assert.equal(ON_ALLOW['31'].rest, 'same'); assert.equal(ALLOW['31'].rest, 'snap'); assert.equal(ON_ALLOW['31'].std, 'section-layout@main');
  assert.equal(ON_ALLOW['37'].slot, null); assert.equal(ALLOW['37'].slot, 'align6'); assert.equal(ON_ALLOW['29'].slot, 'align6');   // slot 갈음(22-post-8)
  assert.equal(ON_ALLOW['37'].added.includes('grd-flatten-cols'), false); assert.ok(ALLOW['37'].added.includes('grd-flatten-cols'));   // addedDrop
});

test('O2 근거 빈 줄 = 안 실림(덧 넷 · 사본 폴더에 심어 다시 부름)', () => {
  const tmp = mkTmpRoot('c7post-');
  fs.mkdirSync(path.join(tmp, '_c7-allow.d'));
  fs.copyFileSync(ALLOW_JS, path.join(tmp, '_c7-allow.js'));
  fs.writeFileSync(path.join(tmp, '_c7-allow.d', '99-planted.js'), `module.exports = { on: { '43': { removed: [['planted-id', '']], labelsAddedDrop: [['x', ' ']] }, '41': { idOrder: [['a'], ''] }, '31': { rest: ['same', ''] }, '37': { slot: [null, ''], addedDrop: [['grd-flatten-cols', '']] } } };`);
  const P = require(path.join(tmp, '_c7-allow.js'));
  assert.equal(P.ON_ALLOW['43'].removed.includes('planted-id'), false);
  assert.deepEqual(P.ON_ALLOW['41'].idOrder, P.ALLOW['41'].idOrder);
  assert.equal(P.ON_ALLOW['31'].rest, 'snap');
  assert.equal(P.ON_ALLOW['37'].slot, 'align6'); assert.ok(P.ON_ALLOW['37'].added.includes('grd-flatten-cols'));   // 사본엔 심은 빈 줄만 → 끔 그대로
  // 사본 폴더 = _tmproot 우산 안(끝나면 _tmproot 가 치움)
});

test('O3 겹친 줄 합침(지디 270101) — 같은 값 = 줄 하나 · Drop·Out 한 열쇠 · 홑 열쇠 값 다름 = throw', () => {
  const mk = (files) => { const tmp = mkTmpRoot('c7merge-'); fs.mkdirSync(path.join(tmp, '_c7-allow.d')); fs.copyFileSync(ALLOW_JS, path.join(tmp, '_c7-allow.js'));
    for (const [f, t] of Object.entries(files)) fs.writeFileSync(path.join(tmp, '_c7-allow.d', f), t); return path.join(tmp, '_c7-allow.js'); };
  const P = require(mk({ 'a.js': `module.exports = { on: { '29': { added: [['zz-x', '갑']], labelsAddedOut: [['Horizontal', '갑']] } } };`, 'b.js': `module.exports = { on: { '29': { added: [['zz-x', '을']], labelsAddedDrop: [['Horizontal', '을']] } } };` }));
  assert.equal(P.ON_ALLOW['29'].added.filter((x) => x === 'zz-x').length, 1);
  assert.equal(P.ON_ALLOW['29'].labelsAdded.includes('Horizontal'), false);
  assert.throws(() => require(mk({ 'a.js': `module.exports = { on: { '37': { slot: [null, '갑'] } } };`, 'b.js': `module.exports = { on: { '37': { slot: ['align6', '을'] } } };` })), /두 조각 값 다름/);
});
