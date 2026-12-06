/* figma-fx-shadow-clip.test.mjs — 미카사 110 실 Figma 회송(FIGMA-EXPORT-SHADOW-REFLECTION-SHAPES-01 · 지디 261206)
 *   🟥 네모 바깥 그림자가 Figma 에서 안 보임 = 블럭을 싸는 프레임(shape_ · 그 위 도형 껍데기 frame_)이 블럭 크기 그대로 clipsContent true 라 잘랐다
 *   🟨 벡터 그림자가 상자 끝에서 곧게 잘림 = vector_ 프레임이 같은 까닭
 *   고침 = 바깥 그림자(DROP_SHADOW) 든 블럭의 감싸개만 clipsContent false · 보내는 쪽이 clip:false 를 실은 프레임(그림자 도형 껍데기)도 false
 *   ★다른 블럭 = 명령 바이트 0(clipsContent 키 자체가 안 붙는다 · 안쪽 그림자만이면 자를 것이 없으니 그대로)
 * 가짜 figma_cmd 로 명령만 적는다(figma-fx-effects-renderer 꼴).
 */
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
  const dir = mkTmpRoot('renderer-fx-clip-');
  const src = path.join(ROOT, 'figma-renderer');
  for (const f of fs.readdirSync(src)) if (f.endsWith('.mjs')) fs.copyFileSync(path.join(src, f), path.join(dir, f));
  fs.writeFileSync(path.join(dir, 'figma_cmd.mjs'), FAKE);
  const json = path.join(dir, 'd.json'), log = path.join(dir, 'l.log');
  fs.writeFileSync(json, JSON.stringify({ meta: { canvasWidth: 860, theme: { sectionGap: 100 } }, sections: [{ id: 's', name: 's', background: '#ffffff', paddingBottom: 0, minHeight: 0, blocks: [block] }] }));
  const r = spawnSync('node', [path.join(dir, 'sangpe_to_figma.mjs'), 'CH', json], { encoding: 'utf8', env: { ...process.env, FAKE_LOG: log } });
  assert.equal(r.status, 0, r.stderr);
  return fs.readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
}
const DROP = { type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.4 }, offset: { x: 4, y: 4 }, radius: 8, spread: 0, visible: true, blendMode: 'NORMAL' };
const INNER = { type: 'INNER_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.5 }, offset: { x: 3, y: 4 }, radius: 6, spread: 0, visible: true, blendMode: 'NORMAL' };
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3 126 116" width="100%" height="100%"><path d="M60 100 L0 20 L120 20 Z" fill="#E53935" stroke="#E53935" stroke-width="6"></path></svg>';
const SHAPE = { type: 'shape', id: 'SH', shapeType: 'rectangle', color: '#cccccc', strokeWidth: 0, rotation: 0, width: 100, height: 100 };
const VEC = { type: 'generic', id: 'VB', kind: 'vector', width: 120, height: 110, bg: '', radius: 0, svg: SVG, texts: [] };
const FRAME = { type: 'frame', id: 'FR', width: 100, height: 100, bg: '', radius: 0, free: true, children: [{ x: 0, y: 0, w: 100, block: { ...SHAPE, effects: [DROP] } }] };
const frameOf = (c, name) => c.find((x) => x.cmd === 'create_frame' && x.params.name === name);

test('C1 ★바깥 그림자 도형 = 감싸개 shape_ clipsContent false(110 🟥 네모)', () => {
  const f = frameOf(cmdsOf({ ...SHAPE, effects: [DROP] }), 'shape_SH');
  assert.ok(f, '[전제] shape_ 프레임');
  assert.equal(f.params.clipsContent, false, `★shape_ 가 그림자를 자른다: ${JSON.stringify(f.params)}`);
});
test('C2 ★바깥 그림자 벡터 = 감싸개 vector_ clipsContent false(110 🟨 하트)', () => {
  const f = frameOf(cmdsOf({ ...VEC, effects: [DROP] }), 'vector_VB');
  assert.ok(f, '[전제] vector_ 프레임');
  assert.equal(f.params.clipsContent, false, `★vector_ 가 그림자를 자른다: ${JSON.stringify(f.params)}`);
});
test('C3 ★보내는 쪽 clip:false 프레임(그림자 도형 껍데기) = frame_ clipsContent false', () => {
  const c = cmdsOf({ ...FRAME, clip: false });
  assert.equal(frameOf(c, 'frame_FR')?.params.clipsContent, false, '★frame_ 가 안쪽 도형 그림자를 자른다');
  assert.equal(frameOf(c, 'shape_SH')?.params.clipsContent, false, '안쪽 shape_ 도 안 자른다');
});
test('C4 [지킴] 다른 블럭 = clipsContent 키 0(옛 명령 바이트) — 그림자 없음 · 안쪽 그림자만 · clip 칸 없는 프레임', () => {
  for (const [label, b, name] of [['도형 그림자 없음', SHAPE, 'shape_SH'], ['도형 안쪽만', { ...SHAPE, effects: [INNER] }, 'shape_SH'],
    ['벡터 그림자 없음', VEC, 'vector_VB'], ['벡터 안쪽만', { ...VEC, effects: [INNER] }, 'vector_VB'], ['프레임 clip 칸 없음', { ...FRAME, children: [] }, 'frame_FR']]) {
    const f = frameOf(cmdsOf(b), name);
    assert.ok(f, `[전제] ${label} ${name}`);
    assert.equal('clipsContent' in f.params, false, `${label}: clipsContent 키가 붙었다 ${JSON.stringify(f.params)}`);
  }
});
