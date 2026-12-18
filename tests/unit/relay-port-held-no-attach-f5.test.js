/* relay-port-held-no-attach-f5.test.js — #339 덧 빨(지디 · 탑 261216 · f5 시험 손 · 고칠 손 s0fill · train 77d48eb8e 위 · 앱 0)
 *   병(ng c407a9853 유닛 sec-figma-relay-origin W1~W5): «빈 포트로 띄운 중계에 남의 서버가 대답(404)» = 빈 포트 받고 쓰는 사이 남이 잡음(MCP +1 과 같은 갈래).
 *   실측(f5 · 아이맥): 시험 쪽이 127.0.0.1:P 를 먼저 쥔 채 진짜 figma-plugin/socket.js 를 FIGMA_RELAY_PORT=P 로 띄우면
 *     중계는 «running on port P» 를 찍고(Bun.serve 가 와일드카드로 앉음) · 127.0.0.1:P 로 붙는 클라이언트는 남의 서버(404)에 닿는다.
 *   ★기대: 받은 포트에 남이 있으면 중계 띄우기(하네스)가 «붙지 말고 실패» — running 을 믿고 넘어가 남에게 붙지 않는다.
 *   [전제] 같은 포트가 비어 있으면 = 그 포트로 뜨고 Origin 없음 클라이언트가 채널 가입(W4 꼴).
 *   하네스 = sec-figma-relay-origin.test.js startRelay 와 같은 꼴(running 줄 · 종료) + 포트만 시험이 줌.
 *   ⛔3055(사용자 중계) · 9340~9420 · OWN_FORBID 손 0 — 재현 띠 47600~47990.
 *   bun 이 없는 곳 = 진짜 중계 칸을 «안 만든다»(원 시험과 같은 규약). */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const net = require('net');
const http = require('http');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const WebSocket = require('ws');
const { OWN_FORBID } = require('./_mcp-harness.js');

const SOCKET = path.join(__dirname, '..', '..', 'figma-plugin', 'socket.js');
const LIMIT = { timeout: 20000 };
function findBun() {
  const exe = process.platform === 'win32' ? 'bun.exe' : 'bun';
  const c = [path.join(os.homedir(), '.bun', 'bin', exe), '/opt/homebrew/bin/bun', '/usr/local/bin/bun'].find((p) => fs.existsSync(p));
  if (c) return c;
  try { return spawnSync(exe, ['--version']).status === 0 ? exe : null; } catch (_) { return null; }
}
const BUN = findBun();

const canListen = (p) => new Promise((res) => {
  const s = net.createServer(); s.once('error', () => res(false));
  s.once('listening', () => s.close(() => res(true))); s.listen(p, '127.0.0.1');
});
async function freePort() {
  for (let p = 47600; p <= 47990; p++) if ((p < 9340 || p > 9420) && !OWN_FORBID.has(p) && p !== 3055 && await canListen(p)) return p;
  throw new Error('[전제] 47600~47990 에 빈 포트 없음');
}

/** sec-figma-relay-origin startRelay 꼴 — running 줄이면 resolve · 종료면 reject · stop = 끝날 때까지 기다림 */
function startRelay(port) {
  return new Promise((resolve, reject) => {
    const p = spawn(BUN, [SOCKET], { env: { ...process.env, FIGMA_RELAY_PORT: String(port) }, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    const ended = new Promise((r) => p.once('exit', r));
    const stop = async () => { p.kill(); await ended; };
    const on = (b) => { out += b; const m = out.match(/running on port (\d+)/); if (m) resolve({ port: Number(m[1]), stop, out: () => out }); };
    p.stdout.on('data', on); p.stderr.on('data', on);
    p.on('error', reject);
    p.on('exit', (c) => reject(new Error(`중계 종료 ${c}: ${out}`)));
  });
}
function tryJoin(port) {
  return new Promise((resolve) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}`);
    const done = (r) => { try { ws.terminate(); } catch (_) {} resolve(r); };
    ws.on('unexpected-response', (_q, res) => done({ ok: false, status: res.statusCode }));
    ws.on('error', (e) => done({ ok: false, status: e.message }));
    ws.on('open', () => ws.send(JSON.stringify({ type: 'join', channel: 'f5-ch', id: 'j1' })));
    ws.on('message', (m) => { if (String(m).includes('Joined channel: f5-ch')) done({ ok: true, joined: true }); });
    ws.on('close', (code) => done({ ok: false, status: `closed ${code}` }));
  });
}

if (BUN) {
  test('[전제] 받은 포트가 비어 있으면 = 그 포트로 뜨고 채널 가입', LIMIT, async () => {
    const P = await freePort();
    const r = await startRelay(P);
    try {
      assert.equal(r.port, P, `[전제] ${P} 를 줬는데 ${r.port}`);
      assert.deepEqual(await tryJoin(P), { ok: true, joined: true }, '[전제] 빈 포트 중계에 채널 가입 안 됨');
    } finally { await r.stop(); }
  });

  test('★받은 포트에 남이 있으면 = 중계 띄우기가 «붙지 말고 실패»(남의 서버에 붙어 404 0)', LIMIT, async () => {
    const P = await freePort();
    let hits = 0;
    const other = http.createServer((q, s) => { hits++; s.writeHead(404); s.end('not the relay'); });
    await new Promise((res, rej) => { other.once('error', rej); other.listen(P, '127.0.0.1', res); });
    let r = null, err = null, joined = null;
    try {
      try { r = await startRelay(P); } catch (e) { err = e; }
      if (r) joined = await tryJoin(P);
    } finally { if (r) await r.stop(); await new Promise((res) => other.close(res)); }
    assert.equal(r, null, `★남(127.0.0.1:${P} · 404 서버)이 쥔 포트인데 중계가 «running on port ${r && r.port}» 로 떴다고 함 · 붙어 보니 ${JSON.stringify(joined)} · 남 서버가 받은 요청 ${hits}`);
    assert.ok(err, '★실패해야 하는데 오류가 없음');
    assert.equal(hits, 0, `★남의 서버에 요청이 닿음(${hits})`);
  });
}
