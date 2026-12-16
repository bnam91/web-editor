/* mcp-frame-expected-project.test.js — 98-b(지디 · 탑 261213 · f4 · 시험만 · 고침 대성)
 *   update_frame_block 에 expectedProject 를 주면 = 게이트(mcp-server.js:596~)가 «실제로» 그 값을 써서 PROJECT_MISMATCH 를 가름
 *   → 그런데 응답 warnings 에 「ignored unknown argument(s): expectedProject … NO effect」 가 붙음(:313 _unknownArgKeys = 스키마에 없음) = 거짓 경고
 *   ★F1 = 맞는 expectedProject → 성공 + warnings 에 expectedProject 0 (지금 빨) · F2 양성대조 = 틀린 값 → PROJECT_MISMATCH · 아무것도 안 씀 · F3 양성대조 = 진짜 모르는 인자 → 경고 그대로
 *   하네스 = mcp-project-gate.test.js 꼴(진짜 디스패처 _handleRpc 를 HTTP 로 · 포트 = _freePortIn) */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const srv = require('../../main/claude-pm/mcp-server.js');
const { _freePortIn, assertOutsideBand } = require('./_mcp-harness.js');
srv.setAuthProbe(() => ({ authed: true }));

let ACTIVE = null, started = null, CALLS = 0, WRITES = 0;
const PROJECTS = [{ id: 'proj_1000000000001', name: '열린 프로젝트' }, { id: 'proj_1000000000002', name: '남의 프로젝트' }];
function rpc(method, params) {
  CALLS++;
  const body = JSON.stringify({ jsonrpc: '2.0', id: CALLS, method, params });
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: started.port, path: '/mcp', method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goditor-token': started.token, 'Content-Length': Buffer.byteLength(body) } }, (res) => {
      let out = ''; res.on('data', (c) => { out += c; }); res.on('end', () => { try { resolve(JSON.parse(out)); } catch (e) { reject(new Error(`bad response: ${out.slice(0, 200)}`)); } });
    });
    req.on('error', reject); req.end(body);
  });
}
async function call(name, args = {}) { const r = await rpc('tools/call', { name, arguments: args }); if (r.error) return { ok: false, _rpcError: r.error.message }; return JSON.parse(r.result.content[0].text); }

test.before(async () => {
  srv.setProjectOps({
    list: () => ({ items: PROJECTS.map((p) => ({ ...p, createdAt: 1, updatedAt: 2 })) }),
    open: async ({ projectId }) => { ACTIVE = projectId; return { ok: true, projectId, activeProjectId: projectId, ready: true, sections: 0, waitedMs: 1 }; },
  });
  srv.setRendererInvoker({ updateFrameBlock: async ({ blockId }) => { WRITES++; return { ok: true, blockId }; }, getCanvasState: async () => ({ ok: true, sections: [] }) });
  started = await srv.startMcpServer({ strictPort: true, port: await _freePortIn(), onActiveProject: () => ACTIVE });
  assert.ok(Number.isInteger(started.port) && started.port > 0, `서버가 포트를 못 받았다: ${started.port}`);
  assertOutsideBand(started.port);
  ACTIVE = PROJECTS[0].id;
  const o = await call('open_project', { projectId: PROJECTS[0].id });
  assert.equal(o.ok, true, '[전제] open_project 성공(게이트 확정)');
});
test.after(async () => { await srv.stopMcpServer(); });

const mentions = (r, k) => (r.warnings || []).filter((w) => String(w).includes(k));

test('F1 ★맞는 expectedProject 준 update_frame_block = 성공 · warnings 에 expectedProject «ignored · NO effect» 0', async () => {
  const before = WRITES;
  const r = await call('update_frame_block', { blockId: 'ss_test1', bg: '#ffffff', expectedProject: PROJECTS[0].id });
  assert.equal(r.ok, true, `[전제] 맞는 값이면 성공: ${JSON.stringify(r).slice(0, 300)}`);
  assert.equal(WRITES, before + 1, '[전제] 렌더러에 한 번 씀');
  assert.deepEqual(mentions(r, 'expectedProject'), [], '★게이트가 쓰는 인자를 «무시됨·효과 없음» 이라 말한다(거짓 경고)');
});

test('F2 양성대조 — 틀린 expectedProject = PROJECT_MISMATCH · 아무것도 안 씀', async () => {
  const before = WRITES;
  const r = await call('update_frame_block', { blockId: 'ss_test1', bg: '#ffffff', expectedProject: PROJECTS[1].id });
  assert.equal(r.ok, false, '틀린 값인데 통과했다');
  assert.equal(r.code, 'PROJECT_MISMATCH');
  assert.equal(WRITES, before, '틀린 값인데 렌더러에 썼다');
});

test('F3 양성대조 — 진짜 모르는 인자는 경고 그대로(경고 길이 살아 있음)', async () => {
  const r = await call('update_frame_block', { blockId: 'ss_test1', bg: '#ffffff', expectedProject: PROJECTS[0].id, zzNotAField: 1 });
  assert.equal(r.ok, true, `[전제] 모르는 인자 있어도 비파괴 경로 = 성공: ${JSON.stringify(r).slice(0, 300)}`);
  assert.equal(mentions(r, 'zzNotAField').length, 1, '모르는 인자 경고가 사라졌다');
});
