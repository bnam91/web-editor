/* cmp-mcp-row-keep-keys — 0.9.14 110 MCP-CMP-ROW-VALIDATE-DROPS-KEYS-01: MCP 행 검증(_validateComparisonRow · _validateComparisonCol)이
 * 렌더러 보존 명부(CMP_ROW_KEEP · CMP_COL_KEEP)의 키를 버리지 않고 «있는 그대로» 넘긴다 — 거절·클램프는 렌더러 한 벌.
 *   R1 그림 칸 imgX·imgY·imgScale·redact·cap·adj = 렌더러 partial 에 그대로
 *   R2 글 칸 lines = 그대로 · 줄이 있으면 text 500자 상한을 안 본다(렌더러 _sanitizeRow 와 같은 규칙)
 *   R3 칼럼 titleBg·titleColor = 그대로
 *   R4 메인 명부 = 렌더러 명부(CMP_ROW_KEEP · CMP_COL_KEEP 키 이름) — 한쪽만 늘면 빨강
 * 하네스 = cmp-b4-mcp-fmt-keys.test.js 와 같은 진짜 디스패처(HTTP) + 가짜 렌더러. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const fs = require('fs');
const path = require('path');
const srv = require('../../main/claude-pm/mcp-server.js');
const { _freePortIn, assertOutsideBand } = require('./_mcp-harness.js');   // #339 네갭 — 고정 포트 대신 띠 안 빈 포트(나란히 돌아도 strict 충돌 0)
srv.setAuthProbe(() => ({ authed: true }));

let started = null; let N = 0; const SEEN = [];
function rpc(method, params) {
  N++; const body = JSON.stringify({ jsonrpc: '2.0', id: N, method, params });
  return new Promise((res, rej) => {
    const req = http.request({ host: '127.0.0.1', port: started.port, path: '/mcp', method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goditor-token': started.token, 'Content-Length': Buffer.byteLength(body) } },
    r => { let o = ''; r.on('data', c => o += c); r.on('end', () => { try { res(JSON.parse(o)); } catch { rej(new Error(o.slice(0, 200))); } }); });
    req.on('error', rej); req.end(body);
  });
}
async function call(name, args) { const r = await rpc('tools/call', { name, arguments: args }); return r.error ? { ok: false, _rpcError: r.error.message } : JSON.parse(r.result.content[0].text); }

test.before(async () => {
  srv.setProjectOps({ list: () => ({ items: [{ id: 'proj_1000000000001', name: 'x', createdAt: 1, updatedAt: 2 }] }),
    open: async ({ projectId }) => ({ ok: true, projectId, activeProjectId: projectId, ready: true, sections: 0, waitedMs: 1 }) });
  srv.setRendererInvoker({ updateComparisonBlock: async (a) => { SEEN.push(a); return { ok: true, blockId: a.blockId }; } });
  started = await srv.startMcpServer({ strictPort: true, port: await _freePortIn(), onActiveProject: () => 'proj_1000000000001' });
  assertOutsideBand(started.port);
  assert.equal((await call('open_project', { projectId: 'proj_1000000000001' })).ok, true);
});
test.after(async () => { await srv.stopMcpServer(); });

const IMG = { type: 'image', text: '아래 글', imgSrc: 'goya-asset://a.png', imgFit: 'contain', imgX: 20, imgY: 80, imgScale: 150, redact: 40, cap: 1, adj: { exposure: 0.2 } };
const LINES = [{ type: 'h3', text: '제목' }, { type: 'body', text: 'x'.repeat(480) }, { type: 'body', text: 'y'.repeat(480) }];

test('R1 그림 칸 위치·확대·블러·아래 글·색보정 키가 렌더러에 그대로', async () => {
  const n0 = SEEN.length;
  const r = await call('update_comparison_block', { blockId: 'cmp_t', cols: [{ title: 'A', rows: [IMG] }, { title: 'B', rows: ['b'] }] });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(SEEN.length, n0 + 1, '[전제] 가짜 렌더러가 불렸다');
  assert.deepEqual(SEEN.at(-1).partial.cols[0].rows[0], IMG);
});

test('R2 글 칸 lines 그대로 · 줄 있으면 text 500자 상한 안 봄', async () => {
  const n0 = SEEN.length;
  const row = { type: 'text', text: LINES.map((l) => l.text).join('\n'), lines: LINES };
  const r = await call('update_comparison_block', { blockId: 'cmp_t', cols: [{ title: 'A', rows: [row] }, { title: 'B', rows: ['b'] }] });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(SEEN.length, n0 + 1, '[전제] 가짜 렌더러가 불렸다');
  assert.deepEqual(SEEN.at(-1).partial.cols[0].rows[0], row);
});

test('R3 칼럼 titleBg·titleColor 그대로', async () => {
  const n0 = SEEN.length;
  const r = await call('update_comparison_block', { blockId: 'cmp_t', cols: [{ title: 'A', titleBg: '#123456', titleColor: '#abcdef', rows: ['a'] }, { title: 'B', rows: ['b'] }] });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(SEEN.length, n0 + 1, '[전제] 가짜 렌더러가 불렸다');
  assert.deepEqual([SEEN.at(-1).partial.cols[0].titleBg, SEEN.at(-1).partial.cols[0].titleColor], ['#123456', '#abcdef']);
});

test('R4 메인 명부 = 렌더러 명부(CMP_ROW_KEEP · CMP_COL_KEEP 키 이름)', () => {
  const R = path.join(__dirname, '..', '..');
  const src = fs.readFileSync(path.join(R, 'js/blocks/comparison-block.js'), 'utf8');
  const keysOf = (name) => {
    const body = src.slice(src.indexOf(`export const ${name} = {`)).split('\n};')[0];
    return [...body.matchAll(/^ {2}([A-Za-z]+):/gm)].map((m) => m[1]).sort();
  };
  const main = fs.readFileSync(path.join(R, 'main/claude-pm/mcp-server.js'), 'utf8');
  const pick = (re) => { const m = main.match(re); assert.ok(m, `메인 명부 없음: ${re}`); return JSON.parse(m[1].replace(/'/g, '"')).sort(); };
  assert.deepEqual(pick(/const CMP_ROW_KEEP_KEYS_MAIN = (\[[^\]]+\])/), keysOf('CMP_ROW_KEEP'));
  assert.deepEqual(pick(/const CMP_COL_KEEP_KEYS_MAIN = (\[[^\]]+\])/), keysOf('CMP_COL_KEEP'));
});
