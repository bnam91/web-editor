/* mcp-port-busy-no-climb-f5.test.js — ★급 빨(지디 · 탑 261216 · 현빈 창 지킴 · f5 시험 손 · 고칠 손 s0fill · train 77d48eb8e 위 · 앱 0)
 *   병(허브 MCP-FRAME-9392-s0fill.txt 원문): «port 9391 busy — trying 9392 … listening on http://127.0.0.1:9392»
 *     = 시험이 받은 포트가 막히면 mcp-server.js startMcpServer 가 +1 씩 올라가(최대 +21) 남의 자리(현빈 창)에 앉는다.
 *   ★기대: 받은 포트가 막혀 있으면 서버는 «그 포트 못 씀»으로 실패 · 다른 포트에 listen 0(+1 올라가기 0).
 *   [전제] 같은 포트가 비어 있으면 그 포트 그대로 받는다(포트 고르기·하네스가 산다).
 *   ⛔이 시험은 9340~9420 근처를 막지도 쓰지도 않는다 — 그 띠 «밖»(47000~47975)에서 22칸 빈 줄을 골라 재현한다.
 *   앱 기본 동작(사용자 앱이 +1 로 올라가는 것)은 안 잰다 — 하네스로 띄운 시험 서버만 잰다. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const net = require('node:net');
const { startHarness, OWN_FORBID } = require('./_mcp-harness.js');

const CLIMB = 21;                      // mcp-server.js 폴백이 올라가는 칸 수(p - port > 20 에서 멈춤)
const NEAR_LO = 9340, NEAR_HI = 9420;  // 9345~9365 커넥터 띠 + 9390~9411 OWN_FORBID 띠를 다 덮는 «안 건드림» 띠

const canListen = (p) => new Promise((res) => {
  const s = net.createServer();
  s.once('error', () => res(false));
  s.once('listening', () => s.close(() => res(true)));
  s.listen(p, '127.0.0.1');
});
async function freeRun() {   // P..P+CLIMB 이 «다» 빈 첫 줄
  for (let p = 47000; p <= 47975; p += 25) {
    let ok = true;
    for (let i = 0; i <= CLIMB && ok; i++) ok = await canListen(p + i);
    if (ok) return p;
  }
  throw new Error('[전제] 47000~47996 에 22칸 빈 줄이 없다');
}
const outsideNear = (p) => (p < NEAR_LO || p > NEAR_HI) && !OWN_FORBID.has(p);

let P = null;
test.before(async () => {
  P = await freeRun();
  for (let i = 0; i <= CLIMB; i++) assert.ok(outsideNear(P + i), `[전제] 고른 줄이 금지 띠에 닿음: ${P + i}`);
});

test('[전제] 받은 포트가 비어 있으면 = 그 포트 그대로 받는다', async () => {
  const h = await startHarness({ basePort: P });
  try { assert.equal(h.port, P, `[전제] 빈 포트 ${P} 를 줬는데 ${h.port} 에 앉음`); }
  finally { await h.stop(); }
  assert.ok(await canListen(P), `[전제] stop 뒤 ${P} 가 안 풀림`);
});

test('★받은 포트가 막혀 있으면 = «그 포트 못 씀»으로 실패 · +1 올라가기 0(다른 포트 listen 0)', async () => {
  const blocker = net.createServer();
  await new Promise((res, rej) => { blocker.once('error', rej); blocker.listen(P, '127.0.0.1', res); });
  const warns = [];
  const origWarn = console.warn;
  console.warn = (...a) => { warns.push(a.join(' ')); origWarn.apply(console, a); };
  let h = null, err = null;
  try { h = await startHarness({ basePort: P }); } catch (e) { err = e; }
  finally { console.warn = origWarn; }
  const climbed = h ? h.port : null;
  if (h) await h.stop();
  const busyAbove = [];
  for (let i = 1; i <= CLIMB; i++) if (!(await canListen(P + i))) busyAbove.push(P + i);
  await new Promise((res) => blocker.close(res));

  assert.equal(climbed, null, `★막힌 ${P} 대신 ${climbed} 에 listen 함(+${climbed - P} 올라감) · 경고: ${warns.filter((w) => /busy/.test(w)).join(' | ')}`);
  assert.ok(err, '★실패해야 하는데 오류가 없음');
  assert.match(String(err && (err.code || '') + ' ' + err.message), new RegExp(`${P}|EADDRINUSE|busy|in use`), `★실패 글에 «그 포트 못 씀»이 없음: ${err && err.message}`);
  assert.deepEqual(warns.filter((w) => /trying/.test(w)), [], '★다음 포트로 올라가려 함(trying …)');
  assert.deepEqual(busyAbove, [], `★위 포트에 남은 listen: ${busyAbove.join(' ')}`);
});
