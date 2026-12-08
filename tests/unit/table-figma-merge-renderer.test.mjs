/* table-figma-merge-renderer.test.mjs — ⑶ Figma 합친 칸 B(현빈 17:36 · 시안 block-unify-mocks/04-table-figma-merged-B.png)
 *   합친 칸(Figma JSON 칸의 colSpan/rowSpan · 헤더 합침 mergedHeaderCols 도 th colspan 으로 그려져 같은 키로 실린다)이
 *   Figma 에서도 한 칸 = 걸친 열 폭 하나(+간격) · 사이 세로선/가로선 0 · 글은 합친 칸 가운데 = 캔버스·PNG 와 같은 모양
 *   M0 [지킴] 안 합친 표(선 · 간격 둘) = 명령열 바이트 무변(바탕 base/table-99b3a05c0 에서 뜬 sha256 을 박아 둠)
 *   M1 헤더 colSpan 2 — 글 상자 폭 = 두 열 · 가운데 = 두 열 가운데 · 그 칸 사이 세로선 0(아래 행엔 있음)
 *   M2 본문 rowSpan 2 — 글 = 두 행 높이의 세로 가운데 · 부모 틀이 글을 다 담음(안 잘림) · 그 칸을 가르는 가로선 0
 *   M3 간격 표 colSpan 2 — 칸 상자 하나 폭 = 2열 + 간격 · 가려진 자리 상자 0
 *   자 = 진짜 figma-renderer/sangpe_to_figma.mjs + 가짜 figma_cmd.mjs(명령을 받아 적음 · divider-keys-renderer 와 같은 하네스)
 *   양성대조(CTL) = sangpe_to_figma.mjs 를 바탕으로 되돌림 → M1·M2·M3 빨강 · M0 초록 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkTmpRoot } from './_tmproot.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const FAKE = `import { appendFileSync } from 'fs';
const a = process.argv; const cmd = a[a.indexOf('--command') + 1]; const p = a[a.indexOf('--params') + 1];
const id = 'n' + process.hrtime.bigint();
appendFileSync(process.env.FAKE_LOG, JSON.stringify({ cmd, params: JSON.parse(p), id }) + '\\n');
console.log(JSON.stringify(cmd === 'get_document_info' ? { children: [] } : { id }));`;
function render(blocks) {
  const dir = mkTmpRoot('renderer-table-merge-');
  const src = path.join(ROOT, 'figma-renderer');
  for (const f of fs.readdirSync(src)) if (f.endsWith('.mjs')) fs.copyFileSync(path.join(src, f), path.join(dir, f));
  fs.writeFileSync(path.join(dir, 'figma_cmd.mjs'), FAKE);
  const json = path.join(dir, 'd.json'), log = path.join(dir, 'l.log');
  fs.writeFileSync(json, JSON.stringify({ meta: { canvasWidth: 860, theme: { sectionGap: 100 } }, sections: [{ id: 's', name: 's', background: '#ffffff', paddingBottom: 0, minHeight: 0, blocks }] }));
  const r = spawnSync('node', [path.join(dir, 'sangpe_to_figma.mjs'), 'CH', json], { encoding: 'utf8', env: { ...process.env, FAKE_LOG: log } });
  assert.equal(r.status, 0, r.stderr);
  return fs.readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
}
/* 표 틀(table_tb) 아래 명령만 · 틀 안 절대 좌표(부모 사슬의 x,y 합) */
function tableCmds(blocks) {
  const all = render(blocks), byId = new Map(all.map((c) => [c.id, c]));
  const wrap = all.find((c) => c.cmd === 'create_frame' && c.params.name === 'table_tb');
  const inT = (c) => { let p = c.params.parentId; while (p) { if (p === wrap.id) return true; p = byId.get(p)?.params.parentId; } return false; };
  const abs = (c) => { let x = c.params.x || 0, y = c.params.y || 0, p = c.params.parentId; while (p && p !== wrap.id) { const f = byId.get(p); x += f.params.x || 0; y += f.params.y || 0; p = f.params.parentId; } return { x, y }; };
  return { all, wrap: wrap.params, abs, list: all.filter((c) => c === wrap || inT(c)), byId };
}
/* 바이트 자 — id 를 나온 차례 번호로 바꿔(시각 무관) 명령열 sha256 */
function digest(list) {
  const ix = new Map(list.map((c, i) => [c.id, i]));
  return crypto.createHash('sha256').update(JSON.stringify(list.map((c) => {
    const p = { ...c.params }; for (const k of ['parentId', 'nodeId']) if (p[k] != null) p[k] = ix.has(p[k]) ? `#${ix.get(p[k])}` : '#out';
    return [c.cmd, p];
  }))).digest('hex');
}
const C = (text, extra = {}) => ({ text, align: 'center', color: null, weight: null, fontSize: null, ...extra });
const SP = () => ({ text: '', align: 'center', color: null, weight: null, fontSize: null, _spanned: true });
const TB = (rows, extra = {}) => ({ type: 'table', id: 'tb', rows, colCount: rows[0].cells.length, rowCount: rows.length, showHeader: true, showVLines: true, showHLines: true,
  lineColor: '#cccccc', headerBg: '#f0f0f0', textColor: '#222222', cellAlign: 'center', fontSize: 28, rowH: 0, height: 280, ...extra });
const plain = () => [{ header: true, cells: [C('항목'), C('항목'), C('내용'), C('항목')] }, ...[1, 2, 3].map((n) => ({ header: false, cells: [C(`항목 ${n}`), C(''), C(''), C('')] }))];
const named = (t, n) => t.list.filter((c) => c.params.name === n);

test('M0 [지킴] 안 합친 표 = 명령열 바이트 무변(선 표 · 간격 표)', () => {
  assert.equal(digest(tableCmds([TB(plain())]).list), 'c153ff79a37e2730870f619b1f8043c779b9d857f707c5b1063730e5db3b9578');
  assert.equal(digest(tableCmds([TB(plain(), { colGap: 6, rowGap: 6 })]).list), '63e20cc8994f258622432544f7034baac505eea251b77683b1ef5a8d969ad9e9');
});

test('M1 헤더 colSpan 2 → 글 상자 = 두 열 폭 · 두 열 가운데 · 사이 세로선 0', () => {
  const rows = plain(); rows[0].cells = [C('항목', { colSpan: 2 }), SP(), C('내용'), C('항목')];
  const t = tableCmds([TB(rows)]), W = t.wrap.width, cw = Math.floor(W / 4);
  const tx = named(t, 'tcell_0_0')[0];
  assert.ok(tx, '합친 칸 글 없음');
  const a = t.abs(tx);
  assert.deepEqual([tx.params.width, a.x + tx.params.width / 2], [2 * cw - 16, cw], '글 상자 폭 = 두 열 · 가운데 = 두 열 가운데');
  assert.deepEqual([named(t, 'vline_0_1').length, named(t, 'vline_1_1').length, named(t, 'vline_0_2').length], [0, 1, 1], '합친 칸 사이 세로선만 0');
});

test('M2 본문 rowSpan 2 → 글 = 두 행 세로 가운데 · 안 잘림 · 그 칸 가르는 가로선 0', () => {
  const rows = plain(); rows[1].cells[0] = C('항목 1', { rowSpan: 2 }); rows[2].cells[0] = SP();
  const t = tableCmds([TB(rows)]), W = t.wrap.width, cw = Math.floor(W / 4), rowH = Math.floor(280 / 4), tH = 28 * 1.3;
  const tx = named(t, 'tcell_1_0')[0];
  assert.ok(tx, '합친 칸 글 없음');
  const a = t.abs(tx), par = t.byId.get(tx.params.parentId).params;
  assert.equal(a.y, rowH + Math.max(0, Math.round((2 * rowH - tH) / 2)), '두 행 세로 가운데');
  assert.ok((par.height ?? Infinity) >= tx.params.y + tH, `부모 틀(${par.name} h=${par.height})이 글을 자른다`);
  const h1 = named(t, 'hline_1');
  assert.ok(h1.length > 0, '아래 열들 가로선은 남아야');
  assert.ok(h1.every((c) => t.abs(c).x >= cw), `가로선이 합친 칸(0~${cw})을 가른다 ${JSON.stringify(h1.map((c) => [t.abs(c).x, c.params.width]))}`);
  assert.equal(Math.max(...h1.map((c) => t.abs(c).x + c.params.width)), W, '가로선 오른끝 = 표 끝');
  assert.equal(named(t, 'hline_0').reduce((s, c) => s + c.params.width, 0), W, '합침 없는 경계 = 옛 한 줄');
});

test('M3 간격 표 colSpan 2 → 칸 상자 하나(2열+간격) · 가려진 자리 상자 0', () => {
  const rows = plain(); rows[1].cells = [C('항목 1', { colSpan: 2 }), SP(), C(''), C('')];
  const t = tableCmds([TB(rows, { colGap: 6, rowGap: 6 })]), W = t.wrap.width, cw = Math.floor((W - 18) / 4);
  assert.deepEqual([named(t, 'tcellbox_1_0').map((c) => c.params.width), named(t, 'tcellbox_1_1').length], [[2 * cw + 6], 0]);
});
