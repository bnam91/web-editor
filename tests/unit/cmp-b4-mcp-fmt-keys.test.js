/* cmp-b4-mcp-fmt-keys — 컴패리전 B안 B4: 글 칸 서식 키 11 이 «MCP 경로»로도 렌더러까지 간다(PLAN-cmp-B-261125.md · 지디 B4)
 * 실앱 실측(261126 대성 · 격리 앱 MCP 9421): update_block(cols 에 fontSize·textAlign·cellBg) = ok:true 인데 칸에 키 0 ·
 *   fontSize:'big' 도 ok:true(조용히 버림) — 직접 updateComparisonBlock 은 INVALID. 원인 = mcp-server.js _validateComparisonRow 가
 *   글 칸을 { type, text } 로만 다시 지어 나머지 키를 다 버린다.
 * 재는 자리 = mcp-server 진짜 디스패처(HTTP) · 렌더러는 가짜(«무엇이 넘어가나»만) — graph-bar-thickness-mcp 와 같은 하네스.
 *   K1 update_comparison_block 글 칸 키 11 = 렌더러 partial 에 그대로
 *   K2 update_block(일반 문 · AI 가 실제로 쓰는 길) 도 같다
 *   K3 무효 값(fontSize:'big')도 렌더러로 «넘긴다» — 거절은 렌더러 CMP_ROW_KEEP 한 벌(INVALID) · MCP 가 조용히 버리지 않는다
 *   K4 키 없는 칸 = 지금 산출 그대로({type,text}) · 그림 칸 = 그림 필드만(글 서식 안 실음)
 * 전제: 가짜 렌더러가 실제로 불렸다(호출 수). */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const srv = require('../../main/claude-pm/mcp-server.js');
srv.setAuthProbe(() => ({ authed: true }));

const KEYS = { fontFamily: "'Noto Sans KR', sans-serif", fontSize: 30, fontWeight: 800, fontStyle: 'italic', textDecoration: 'underline', lineHeight: 1.6, letterSpacing: 2, textAlign: 'left', cellVAlign: 'top', textColor: '#ff0000', cellBg: '#00ff00' };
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
const cols = (rowA) => [{ title: 'A', rows: [rowA, { type: 'text', text: '보통' }, { type: 'image', imgSrc: '', fontSize: 30 }] }, { title: 'B', rows: ['b0', 'b1', 'b2'] }];

test.before(async () => {
  srv.setProjectOps({ list: () => ({ items: [{ id: 'proj_1000000000001', name: 'x', createdAt: 1, updatedAt: 2 }] }),
    open: async ({ projectId }) => ({ ok: true, projectId, activeProjectId: projectId, ready: true, sections: 0, waitedMs: 1 }) });
  srv.setRendererInvoker({ updateComparisonBlock: async (a) => { SEEN.push(a); return { ok: true, blockId: a.blockId }; } });
  started = await srv.startMcpServer({ port: 9414, onActiveProject: () => 'proj_1000000000001' });
  assert.equal((await call('open_project', { projectId: 'proj_1000000000001' })).ok, true);
});
test.after(async () => { await srv.stopMcpServer(); });

test('K1 update_comparison_block — 글 칸 서식 키 11 이 렌더러에 그대로', async () => {
  const n0 = SEEN.length;
  const r = await call('update_comparison_block', { blockId: 'cmp_t', cols: cols({ type: 'text', text: '서식', ...KEYS }) });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(SEEN.length, n0 + 1, '[전제] 가짜 렌더러가 불렸다');
  assert.deepEqual(SEEN.at(-1).partial.cols[0].rows[0], { type: 'text', text: '서식', ...KEYS });
});

test('K2 update_block(일반 문) — 같은 키가 렌더러에 그대로', async () => {
  const n0 = SEEN.length;
  const r = await call('update_block', { blockId: 'cmp_t', props: { cols: cols({ type: 'text', text: '서식', ...KEYS }) } });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(SEEN.length, n0 + 1, '[전제] 가짜 렌더러가 불렸다');
  assert.deepEqual(SEEN.at(-1).partial.cols[0].rows[0], { type: 'text', text: '서식', ...KEYS });
});

test('K3 무효 값도 렌더러로 넘긴다(거절은 렌더러 CMP_ROW_KEEP 한 벌) — MCP 가 조용히 버리지 않는다', async () => {
  const n0 = SEEN.length;
  await call('update_comparison_block', { blockId: 'cmp_t', cols: cols({ type: 'text', text: 'x', fontSize: 'big', cellBg: 'url(x)' }) });
  assert.equal(SEEN.length, n0 + 1, '[전제] 가짜 렌더러가 불렸다');
  const row = SEEN.at(-1).partial.cols[0].rows[0];
  assert.deepEqual([row.fontSize, row.cellBg], ['big', 'url(x)']);
});

test('K4 키 없는 글 칸 = {type,text} 그대로 · 그림 칸 = 그림 필드만(글 서식 안 실음)', async () => {
  await call('update_comparison_block', { blockId: 'cmp_t', cols: cols({ type: 'text', text: '서식', ...KEYS }) });
  const p = SEEN.at(-1).partial.cols[0].rows;
  assert.deepEqual(p[1], { type: 'text', text: '보통' });
  assert.deepEqual(p[2], { type: 'image', text: '', imgSrc: '', imgFit: 'cover' });
});

test('K5 메인 명부 = 렌더러 명부(CMP_CELL_FMT_KEYS) 같은 이름·같은 수', () => {
  const fs = require('fs'); const path = require('path');
  const R = path.join(__dirname, '..', '..');
  const pick = (file, re) => JSON.parse(fs.readFileSync(path.join(R, file), 'utf8').match(re)[1].replace(/'/g, '"'));
  assert.deepEqual(pick('main/claude-pm/mcp-server.js', /const CMP_CELL_FMT_KEYS_MAIN = (\[[^\]]+\])/), pick('js/blocks/comparison-block.js', /export const CMP_CELL_FMT_KEYS = (\[[^\]]+\])/));
});
