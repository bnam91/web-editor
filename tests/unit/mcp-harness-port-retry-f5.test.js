/* mcp-harness-port-retry-f5.test.js — #339 덧 빨(지디 · 탑 261216 · 흔들림 19/20 고침 · f5 시험 손 · 고칠 손 s0fill · train a51ef67ad 위 · 앱 0)
 *   병(허브 RUN-339-flake-round7A-f5.log): 두 줄기 동시 — _freePortIn 이 빈 포트를 «열어 보고 닫은» 사이 남이 그 포트를 잡음 → strictPort 띄우기 = «listen EADDRINUSE 127.0.0.1:9373» 실패
 *   ★기대: 하네스가 고른 포트가 EADDRINUSE 면 다른 빈 포트로 다시(띠 밖 · 서버 +1 0) → startHarness 성공
 *   재현: net.Server.prototype.close 를 감싸 «첫 번째 성공한 열어보기»가 닫히는 순간 시험이 그 포트를 먼저 잡음(남 흉내) — 그 포트는 하네스 띠(9370~9389) 안 · 9390~9411 손 0
 *   [전제] 감싸기가 실제로 그 포트를 잡았다 · 지금 꼴 = EADDRINUSE 로 실패(빨 · 양성대조) */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const net = require('node:net');

test('★하네스: 고른 포트를 남이 먼저 잡으면 다른 빈 포트로 다시 · 띠 9390~9411 0 · 서버 +1 0', async () => {
  const origClose = net.Server.prototype.close;
  let stolen = null; const blocker = net.createServer();
  net.Server.prototype.close = function (cb) {
    const a = this.address && this.address();
    if (!stolen && a && typeof a === 'object' && a.port >= 9370 && a.port <= 9389 && this !== blocker) {
      const p = a.port;
      return origClose.call(this, (...args) => {
        stolen = p;
        blocker.once('error', () => { if (cb) cb(...args); });
        blocker.listen(p, '127.0.0.1', () => { if (cb) cb(...args); });
      });
    }
    return origClose.call(this, cb);
  };
  const warns = []; const ow = console.warn; console.warn = (...a) => { warns.push(a.join(' ')); ow.apply(console, a); };
  const { startHarness } = require('./_mcp-harness.js');
  let h = null, err = null;
  try { h = await startHarness({}); } catch (e) { err = e; }
  finally { net.Server.prototype.close = origClose; console.warn = ow; }
  const port = h ? h.port : null;
  if (h) await h.stop();
  const blockerUp = blocker.listening; await new Promise((r) => (blocker.listening ? origClose.call(blocker, r) : r()));
  assert.ok(stolen && blockerUp, `[전제] 시험이 하네스가 고른 포트를 먼저 잡음(${stolen} · 잡힘 ${blockerUp})`);
  assert.equal(err, null, `★고른 포트 ${stolen} 를 남이 잡았는데 하네스가 다시 안 고르고 실패: ${err && err.message}`);
  assert.notEqual(port, stolen, `★다른 포트로(${port})`);
  assert.ok(!(port >= 9390 && port <= 9411), `★띠 9390~9411 안 0(${port})`);
  assert.deepEqual(warns.filter((w) => /trying/.test(w)), [], '★서버 +1 올라가기 0');
});
