/* ci-run-line.test.mjs — tools/ci-run-line.mjs summarize(): gh 없이 run JSON + report 로그 → 한 줄 · rc. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { summarize } from '../../tools/ci-run-line.mjs';

const job = (name, conclusion, status = 'completed') => ({ name, status, conclusion, databaseId: 1 });
const run = (o) => ({ headBranch: 'ci/taeyang/smoke', headSha: '0352196b2abcdef0', url: 'https://x/runs/9', status: 'completed', conclusion: 'failure', ...o });
const LOG = [
  'report\t네 수 + 실패 이름\t2026-12-17T03:00:01.1234567Z junit/junit-unit-1',
  'report\t네 수 + 실패 이름\t2026-12-17T03:00:02.0000000Z [unit] tests 6663 · pass 6658 · fail 1 · skip 4 · cancelled 0 · 조각 3/3',
  'report\t네 수 + 실패 이름\t2026-12-17T03:00:02.0000000Z ✖ ⑴b 기준판 (css-token-lint.test.mjs)',
  'report\t네 수 + 실패 이름\t2026-12-17T03:00:02.0000000Z MACHINE=gh-ubuntu · sha=0352196b2abcdef0',
  'report\t네 수 + 실패 이름\t2026-12-17T03:00:03.0000000Z [dom] tests 9 · pass 9 · fail 0 · skip 0 · errors 0 · 조각 3/3',
  'report\t네 수 + 실패 이름\t2026-12-17T03:00:03.0000000Z MACHINE=gh-macos · sha=0352196b2abcdef0',
].join('\n');

test('RL1 끝난 run = 잡 상태 묶음 + ci-sum 줄 그대로 + url · 실패면 rc 1', () => {
  const r = summarize(run({ jobs: [job('plan', 'success'), job('unit (1)', 'success'), job('unit (2)', 'failure'), job('unit (3)', 'success'), job('dom (1)', 'success'), job('report', 'failure')] }), LOG);
  assert.equal(r.rc, 1);
  assert.equal(r.line, 'ci ci/taeyang/smoke 0352196b2abc failure · 잡 plan✓×1 unit✓✗×3 dom✓×1 report✗×1 · '
    + '[unit] tests 6663 · pass 6658 · fail 1 · skip 4 · cancelled 0 · 조각 3/3 · ✖ ⑴b 기준판 (css-token-lint.test.mjs) · MACHINE=gh-ubuntu · sha=0352196b2abcdef0 · '
    + '[dom] tests 9 · pass 9 · fail 0 · skip 0 · errors 0 · 조각 3/3 · MACHINE=gh-macos · sha=0352196b2abcdef0 · https://x/runs/9');
  assert.ok(!r.line.includes('junit/'), 'ci-sum 줄 밖 로그가 섞였다');
});
test('RL2 success = rc 0 · 도는 중 = rc 4(로그 안 읽음) · report 줄 없음 = rc 3', () => {
  assert.equal(summarize(run({ conclusion: 'success', jobs: [job('report', 'success')] }), LOG).rc, 0);
  const p = summarize(run({ status: 'in_progress', conclusion: '', jobs: [job('unit (1)', null, 'in_progress')] }), '');
  assert.equal(p.rc, 4); assert.match(p.line, /in_progress · 잡 unit…×1/);
  const n = summarize(run({ jobs: [job('report', 'failure')] }), 'report\tx\t2026-12-17T03:00:00Z 아무 말');
  assert.equal(n.rc, 3); assert.match(n.line, /⛔report 줄 없음/);
});
