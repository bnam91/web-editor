/* mcp-imgbg-list-f5.test.js — #243 덧 빨(지디 · 탑 261216 · f5 시험 손 · 고칠 손 s0fill · 바탕 = s0fill tp/0915-t243-s0fill 0a1db93d4 · 앱 0)
 *   imgBg(카드·비교표 그림 칸 뒷배경 색) = MCP 데이터 명부에도 있어야(읽기 = 도구 스키마 · 쓰기 = 검증 통과해 렌더러로)
 *   ★add/update_canvas_block · add/update_comparison_block inputSchema 에 imgBg · update 로 imgBg 주면 렌더러 partial 에 imgBg
 *   [대조] 옆 칸 명부 — 카드 textBg · 비교표 radius = 지금도 스키마에 있고 렌더러로 감(초)
 *   ⛔포트 = 47700~47990 22칸 빈 줄을 basePort 로(이 바탕 하네스는 strictPort 앞 · +1 올라가도 9340~9420 안 닿음) */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const net = require('node:net');
const { startHarness, OWN_FORBID } = require('./_mcp-harness.js');

const canListen = (p) => new Promise((res) => { const s = net.createServer(); s.once('error', () => res(false)); s.once('listening', () => s.close(() => res(true))); s.listen(p, '127.0.0.1'); });
async function freeRun() {
  for (let p = 47700; p <= 47968; p += 23) { let ok = true; for (let i = 0; i <= 21 && ok; i++) ok = !OWN_FORBID.has(p + i) && await canListen(p + i); if (ok) return p; }
  throw new Error('[전제] 47700~47990 22칸 빈 줄 없음');
}

let h;
test.before(async () => {
  const base = await freeRun();
  h = await startHarness({ basePort: base, activeProject: 'proj_1', canned: {
    updateCanvasBlock: async ({ blockId, partial }) => ({ ok: true, blockId, applied: partial }),
    updateComparisonBlock: async ({ blockId, partial }) => ({ ok: true, blockId, applied: partial }),
  } });
  assert.ok(h.port < 9340 || h.port > 9420, `[전제] 포트 ${h.port} 가 9340~9420 밖`);
});
test.after(async () => { if (h) await h.stop(); });

const propsOf = async (name) => { const t = (await h.listTools(true)).find((x) => x.name === name); return t ? Object.keys(t.inputSchema?.properties || {}) : null; };
const sent = (method) => h.workCalls().filter((c) => c.method === method).map((c) => (c.args && (c.args[0]?.partial || c.args.partial)) || c.args);

test('[대조] 옆 칸 명부 = 스키마에 있음(카드 textBg · 비교표 radius)', async () => {
  assert.ok((await propsOf('update_canvas_block')).includes('textBg'), '[대조] update_canvas_block textBg');
  assert.ok((await propsOf('update_comparison_block')).includes('radius'), '[대조] update_comparison_block radius');
});

test('★읽기: add/update 카드·비교표 스키마에 imgBg', async () => {
  const got = {};
  for (const n of ['add_canvas_block', 'update_canvas_block', 'add_comparison_block', 'update_comparison_block']) got[n] = (await propsOf(n) || []).includes('imgBg');
  assert.deepEqual(got, { add_canvas_block: true, update_canvas_block: true, add_comparison_block: true, update_comparison_block: true }, `★imgBg 스키마 ${JSON.stringify(got)}`);
});

test('★쓰기: update_canvas_block imgBg → 렌더러 partial.imgBg · [대조] textBg 도 감', async () => {
  h.reset();
  const c = await h.call('update_canvas_block', { blockId: 'cvb_f5a', textBg: '#445566' });
  assert.equal(JSON.stringify(sent('updateCanvasBlock')).includes('#445566'), true, `[대조] textBg 렌더러로 ${JSON.stringify(c.result || c.error)}`);
  h.reset();
  const r = await h.call('update_canvas_block', { blockId: 'cvb_f5a', imgBg: '#112233' });
  const s = sent('updateCanvasBlock');
  assert.ok(JSON.stringify(s).includes('"imgBg":"#112233"'), `★imgBg 렌더러로 안 감 · 응답 ${JSON.stringify(r.result || r.error).slice(0, 300)} · 보냄 ${JSON.stringify(s)}`);
});

test('★쓰기: update_comparison_block imgBg → 렌더러 partial.imgBg · [대조] radius 도 감', async () => {
  h.reset();
  const c = await h.call('update_comparison_block', { blockId: 'cmp_f5a', radius: 10 });
  assert.equal(JSON.stringify(sent('updateComparisonBlock')).includes('"radius":10'), true, `[대조] radius 렌더러로 ${JSON.stringify(c.result || c.error)}`);
  h.reset();
  const r = await h.call('update_comparison_block', { blockId: 'cmp_f5a', imgBg: '#112233' });
  const s = sent('updateComparisonBlock');
  assert.ok(JSON.stringify(s).includes('"imgBg":"#112233"'), `★imgBg 렌더러로 안 감 · 응답 ${JSON.stringify(r.result || r.error).slice(0, 300)} · 보냄 ${JSON.stringify(s)}`);
});
