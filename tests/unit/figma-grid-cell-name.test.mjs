/* figma-grid-cell-name.test.mjs — 현빈 12800 · 지디 판정 261207 — 새 그리드 칸 Figma 레이어 이름 = 보내는 쪽 block.name(A•1 · 사용자 이름)
 *   G1 칸 프레임(noClip · name 실림) → create_frame name = 그 이름
 *   G2 [지킴] name 없는 프레임 → 옛 이름 frame_<id> 그대로(다른 프레임 명령 바이트 0)
 * 가짜 figma_cmd 로 명령만 적는다(figma-fx-shadow-clip 꼴). */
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
function cmdsOf(block) {
  const dir = mkTmpRoot('renderer-cell-name-');
  const src = path.join(ROOT, 'figma-renderer');
  for (const f of fs.readdirSync(src)) if (f.endsWith('.mjs')) fs.copyFileSync(path.join(src, f), path.join(dir, f));
  fs.writeFileSync(path.join(dir, 'figma_cmd.mjs'), FAKE);
  const json = path.join(dir, 'd.json'), log = path.join(dir, 'l.log');
  fs.writeFileSync(json, JSON.stringify({ meta: { canvasWidth: 860, theme: { sectionGap: 100 } }, sections: [{ id: 's', name: 's', background: '#ffffff', paddingBottom: 0, minHeight: 0, blocks: [block] }] }));
  const r = spawnSync('node', [path.join(dir, 'sangpe_to_figma.mjs'), 'CH', json], { encoding: 'utf8', env: { ...process.env, FAKE_LOG: log } });
  assert.equal(r.status, 0, r.stderr);
  return fs.readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
}
const cell = (id, name) => ({ x: 0, y: 0, w: 100, block: { type: 'frame', id, width: 100, height: 60, bg: '', radius: 0, free: true, noClip: true, children: [], ...(name ? { name } : {}) } });
const HOST = (kids) => ({ type: 'frame', id: 'H', width: 300, height: 60, bg: '', radius: 0, free: true, children: kids });
const frames = (c) => c.filter((x) => x.cmd === 'create_frame').map((x) => x.params.name);

test('G1 ★칸 프레임 name 실림 → Figma 레이어 이름 = 그 이름(A•1 · 사용자 이름)', () => {
  const names = frames(cmdsOf(HOST([cell('K1', 'A•1'), cell('K2', '히어로')])));
  assert.ok(names.includes('A•1'), `★A•1 없음: ${JSON.stringify(names)}`);
  assert.ok(names.includes('히어로'), `★사용자 이름 없음: ${JSON.stringify(names)}`);
  assert.ok(!names.includes('frame_K1') && !names.includes('frame_K2'), `옛 이름 남음: ${JSON.stringify(names)}`);
});
test('G2 [지킴] name 없는 프레임 = frame_<id> 그대로', () => {
  const names = frames(cmdsOf(HOST([cell('K1')])));
  assert.ok(names.includes('frame_H') && names.includes('frame_K1'), JSON.stringify(names));
});
/* 110(샤샤 리뷰 #10 · intel-탑-b-ngopen) — 칸 Clip content 켬(보내는 쪽 clip:true) = noClip 이어도 clipsContent 키 0(Figma 기본 자름) · 안 켠 칸 = false 그대로 */
test('G3 ★켬 칸(noClip + clip:true) = clipsContent false 안 보냄 · [지킴] 안 켠 칸 = false', () => {
  const on = { ...cell('K1', 'A•1') }; on.block = { ...on.block, clip: true };
  const c = cmdsOf(HOST([on, cell('K2', 'A•2')])).filter((x) => x.cmd === 'create_frame');
  const p = (n) => c.find((x) => x.params.name === n)?.params;
  assert.equal(p('A•1')?.clipsContent, undefined, JSON.stringify(p('A•1')));
  assert.equal(p('A•2')?.clipsContent, false, JSON.stringify(p('A•2')));
});
