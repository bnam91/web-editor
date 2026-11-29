/* table-unify-figma-render-keys.test.mjs — 0.9.14 표 새 키를 Figma 렌더러(sangpe_to_figma.mjs table 절)가 그린다(QA 261125 ⓑ · 지디).
 * 자: 진짜 렌더러 + 기록하는 가짜 figma_cmd.mjs(cmp-unify-m5-figma-caption 과 같은 손 · ⛔실 Figma 0).
 *   R1 tableW 600 → 표 틀 폭 600(없으면 쓸 폭 그대로)
 *   R2 colGap 10 · rowGap 6 → 칸 x = ci×(칸폭+10) · 행 y = ri×(행높이+6) · 칸마다 테두리 틀(간격이면 선 대신 칸 상자)
 *   R3 cellVAlign top/bottom → 글 y 위/아래 붙음
 *   R4 칸 그림 img{src,size,pos,h} → 그 칸 맨 위 그림 틀 + set_image_fill + (확대·자리) apply_image_transform CROP · 글은 그림 아래
 *   R5 [음성] 새 키 없음 = 옛 명령 그대로(칸 상자·그림·변환 0) */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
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
  const dir = mkTmpRoot('renderer-tblkeys-');
  const src = path.join(ROOT, 'figma-renderer');
  for (const f of fs.readdirSync(src)) if (f.endsWith('.mjs')) fs.copyFileSync(path.join(src, f), path.join(dir, f));
  fs.writeFileSync(path.join(dir, 'figma_cmd.mjs'), FAKE);
  const json = path.join(dir, 'd.json'), log = path.join(dir, 'l.log');
  fs.writeFileSync(json, JSON.stringify({ meta: { canvasWidth: 860, theme: { sectionGap: 100 } }, sections: [{ id: 's', name: 's', background: '#ffffff', paddingBottom: 0, minHeight: 0, blocks }] }));
  const r = spawnSync('node', [path.join(dir, 'sangpe_to_figma.mjs'), 'CH', json], { encoding: 'utf8', env: { ...process.env, FAKE_LOG: log } });
  assert.equal(r.status, 0, r.stderr);
  return fs.readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
}
const IMG = 'data:image/png;base64,R1JJRA==';
const cell = (text, extra = {}) => ({ text, align: 'center', color: '#222222', weight: 400, fontSize: 20, ...extra });
const tbl = (extra = {}, cells1 = [cell('a'), cell('b')]) => ({ type: 'table', id: 't1', colCount: 2, rowCount: 2, showHeader: true, showVLines: true, showHLines: true, lineColor: '#cccccc', headerBg: '#f0f0f0', textColor: '#222222', cellAlign: 'center', fontSize: 20, rowH: 0, height: 200,
  rows: [{ header: true, cells: [cell('H1'), cell('H2')] }, { header: false, cells: cells1 }], ...extra });
const frames = (cmds, re) => cmds.filter((c) => c.cmd === 'create_frame' && re.test(c.params.name || ''));
const texts = (cmds, re) => cmds.filter((c) => c.cmd === 'create_text' && re.test(c.params.name || ''));

test('R1 tableW → 표 틀 폭', () => {
  const [w] = frames(render([tbl({ tableW: 600 })]), /^table_t1$/);
  assert.equal(w.params.width, 600);
});
test('R2 colGap·rowGap → 칸 자리 · 칸 상자', () => {
  const cmds = render([tbl({ colGap: 10, rowGap: 6 })]);
  const [w] = frames(cmds, /^table_t1$/); const W = w.params.width;
  const rows = frames(cmds, /^trow_/); assert.equal(rows.length, 2);
  const rh = rows[0].params.height; assert.equal(rows[1].params.y, rh + 6, '둘째 행 y = 행 높이 + rowGap');
  const boxes = frames(cmds, /^tcellbox_1_/); assert.equal(boxes.length, 2, '간격이면 칸 상자');
  const cw = (W - 10) / 2; assert.equal(Math.round(boxes[1].params.x), Math.round(cw + 10), '둘째 칸 x = 칸폭 + colGap');
});
test('R3 cellVAlign top/bottom', () => {
  const ty = (va) => texts(render([tbl({ cellVAlign: va })]), /^tcell_1_0$/)[0].params.y;
  assert.ok(ty('top') < ty('middle') && ty('middle') < ty('bottom'), `${ty('top')} < ${ty('middle')} < ${ty('bottom')}`);
});
test('R4 칸 그림 — 맨 위 그림 틀 · 채움 · CROP 변환 · 글은 그 아래', () => {
  const cmds = render([tbl({}, [cell('a', { img: { src: IMG, size: 130, pos: [20, 80], h: 60 } }), cell('b')])]);
  const [im] = frames(cmds, /^tcellimg_1_0$/); assert.ok(im, '그림 틀');
  assert.equal(im.params.height, 60);
  const fill = cmds.find((c) => c.cmd === 'set_image_fill' && c.params.nodeId === im.id); assert.ok(fill, '채움');
  const tf = cmds.find((c) => c.cmd === 'apply_image_transform' && c.params.nodeId === im.id); assert.ok(tf, '확대·자리 변환');
  assert.equal(tf.params.scaleMode, 'CROP'); assert.ok(Math.abs(tf.params.scale - 1 / 1.3) < 1e-6);
  assert.ok(Math.abs(tf.params.translateX - (1 - 1 / 1.3) * 0.2) < 1e-6 && Math.abs(tf.params.translateY - (1 - 1 / 1.3) * 0.8) < 1e-6);
  const [t] = texts(cmds, /^tcell_1_0$/); assert.ok(t.params.y >= im.params.y + im.params.height, '글은 그림 아래');
});
test('R5 [음성] 새 키 없음 = 옛 명령(칸 상자·그림·변환 0)', () => {
  const cmds = render([tbl()]);
  assert.equal(frames(cmds, /^(tcellbox|tcellimg)_/).length, 0);
  assert.equal(cmds.filter((c) => c.cmd === 'apply_image_transform').length, 0);
});
