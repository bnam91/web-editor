/* ci-sum.test.mjs — tools/ci-sum.mjs(CI 결과 한 자리): 샤드 합 · 실패 이름 · 못 읽음 rc 3 · 끝 줄 MACHINE. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { mkTmpRoot } = createRequire(import.meta.url)('./_tmproot.js');
const TOOL = fileURLToPath(new URL('../../tools/ci-sum.mjs', import.meta.url));
const run = (args) => spawnSync(process.execPath, [TOOL, ...args], { encoding: 'utf8', env: { ...process.env, GITHUB_STEP_SUMMARY: '' } });
const unitXml = (n, fails = []) => `<?xml version="1.0" encoding="utf-8"?>\n<testsuites>\n\t<testcase name="ok" time="0.1" classname="test" file="/r/tests/unit/a.test.mjs"/>\n${fails.map((f) => `\t<testcase name="${f}" time="0.1" classname="test" file="/r/tests/unit/b.test.mjs">\n\t\t<failure type="testCodeFailure" message="x">e</failure>\n\t</testcase>\n`).join('')}\t<!-- tests ${n} -->\n\t<!-- suites 0 -->\n\t<!-- pass ${n - fails.length - 1} -->\n\t<!-- fail ${fails.length} -->\n\t<!-- cancelled 0 -->\n\t<!-- skipped 1 -->\n</testsuites>\n`;

test('CS1 unit 샤드 둘 = 수 합 · 실패 이름(파일) · rc 1 · 끝 줄 MACHINE·sha', () => {
  const d = mkTmpRoot('ci-sum-');
  fs.writeFileSync(path.join(d, '1.xml'), unitXml(10));
  fs.writeFileSync(path.join(d, '2.xml'), unitXml(5, ['깨짐 &lt;a&gt;']));
  const r = run(['unit', 'gh-ubuntu', 'abc123', path.join(d, '1.xml'), path.join(d, '2.xml')]);
  assert.match(r.stdout, /^\[unit\] tests 15 · pass 12 · fail 1 · skip 2 · cancelled 0 · 조각 2\/2$/m);
  assert.match(r.stdout, /^✖ 깨짐 <a> \(b\.test\.mjs\)$/m);
  assert.match(r.stdout, /MACHINE=gh-ubuntu · sha=abc123\n$/);
  assert.equal(r.status, 1);
  assert.equal(run(['unit', 'm', 's', path.join(d, '1.xml')]).status, 0, '초록 한 조각 = rc 0');
  fs.writeFileSync(path.join(d, '3.xml'), unitXml(3, ['파일없음']).replace(' file="/r/tests/unit/b.test.mjs"', ''));
  assert.match(run(['unit', 'm', 's', path.join(d, '3.xml')]).stdout, /^✖ 파일없음$/m, 'node 22 꼴(file= 없음)에 빈 괄호');
});
test('CS2 dom(playwright JUnit) 뿌리 수 · 못 읽은 조각 ⇒ rc 3(못 잰다 ≠ 통과) · 조각 0 ⇒ rc 3', () => {
  const d = mkTmpRoot('ci-sum-');
  fs.writeFileSync(path.join(d, 'd.xml'), '<testsuites id="" name="" tests="4" failures="1" skipped="1" errors="0" time="9">\n<testcase name="A 빨" classname="rp-352.dom.spec.js" time="1">\n<failure message="x"/>\n</testcase>\n</testsuites>');
  fs.writeFileSync(path.join(d, 'bad.xml'), '<x/>');
  const ok = run(['dom', 'gh-macos', 's', path.join(d, 'd.xml')]);
  assert.match(ok.stdout, /^\[dom\] tests 4 · pass 2 · fail 1 · skip 1 · errors 0/m);
  assert.match(ok.stdout, /^✖ A 빨 \(rp-352\.dom\.spec\.js\)$/m);
  const bad = run(['dom', 'gh-macos', 's', path.join(d, 'd.xml'), path.join(d, 'bad.xml')]);
  assert.equal(bad.status, 3); assert.match(bad.stdout, /⛔못 읽음/);
  assert.equal(run(['unit', 'm', 's']).status, 3);
  assert.equal(run(['x', 'm', 's']).status, 2);
});

test('CS3 조각 모자람(CI_SUM_EXPECT) ⇒ rc 3 · 시험 0 조각 ⇒ rc 1 (빈 조각·안 돈 조각은 초가 아니다)', () => {
  const d = mkTmpRoot('ci-sum-');
  const ok = path.join(d, 'ok.xml'), zero = path.join(d, 'zero.xml');
  fs.writeFileSync(ok, '<testsuites tests="3" failures="0" skipped="0" errors="0">\n</testsuites>');
  fs.writeFileSync(zero, '<testsuites tests="0" failures="0" skipped="0" errors="0">\n</testsuites>');
  const env = (n) => ({ ...process.env, GITHUB_STEP_SUMMARY: '', CI_SUM_EXPECT: n });
  const short = spawnSync(process.execPath, [TOOL, 'dom', 'm', 's', ok], { encoding: 'utf8', env: env('3') });
  assert.equal(short.status, 3); assert.match(short.stdout, /조각 1\/3/); assert.match(short.stdout, /⛔조각 모자람 1\/3/);
  const full = spawnSync(process.execPath, [TOOL, 'dom', 'm', 's', ok], { encoding: 'utf8', env: env('1') });
  assert.equal(full.status, 0, '기대 1 · 받은 1 = 초');
  const z = run(['dom', 'm', 's', ok, zero]);
  assert.equal(z.status, 1); assert.match(z.stdout, /⛔빈 조각\(시험 0\)/);
});
