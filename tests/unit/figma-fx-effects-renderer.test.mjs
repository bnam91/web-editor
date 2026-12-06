/* figma-fx-effects-renderer.test.mjs — FIGMA-EXPORT-SHADOW-REFLECTION-SHAPES-01(지디 261206 설계 OK) 렌더러 쪽
 * 블럭 JSON 의 effects(DROP_SHADOW/INNER_SHADOW)를 그 블럭 «바깥 노드»에 set_effects 한 번 — 도형 = svg 노드(윤곽) · 그림 = image_ 프레임 · 프레임 = frame_ · 벡터 = svg 노드.
 * effects 칸 없는 블럭 = set_effects 0(옛 명령 그대로). 가짜 figma_cmd 로 명령만 적는다(figma-annot-line-anchor 꼴). */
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
  const dir = mkTmpRoot('renderer-fx-effects-');
  const src = path.join(ROOT, 'figma-renderer');
  for (const f of fs.readdirSync(src)) if (f.endsWith('.mjs')) fs.copyFileSync(path.join(src, f), path.join(dir, f));
  fs.writeFileSync(path.join(dir, 'figma_cmd.mjs'), FAKE);
  const json = path.join(dir, 'd.json'), log = path.join(dir, 'l.log');
  fs.writeFileSync(json, JSON.stringify({ meta: { canvasWidth: 860, theme: { sectionGap: 100 } }, sections: [{ id: 's', name: 's', background: '#ffffff', paddingBottom: 0, minHeight: 0, blocks: [block] }] }));
  const r = spawnSync('node', [path.join(dir, 'sangpe_to_figma.mjs'), 'CH', json], { encoding: 'utf8', env: { ...process.env, FAKE_LOG: log } });
  assert.equal(r.status, 0, r.stderr);
  return fs.readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
}
const FX = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.5 }, offset: { x: 2, y: 3 }, radius: 4, spread: 0, visible: true, blendMode: 'NORMAL' },
  { type: 'INNER_SHADOW', color: { r: 1, g: 0, b: 0, a: 0.25 }, offset: { x: 0, y: 1 }, radius: 2, spread: 0, visible: true, blendMode: 'NORMAL' }];
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="100%" height="100%"><path d="M2 2h20v20H2z" fill="#000000"></path></svg>';
const CASES = {
  shape: { block: { type: 'shape', id: 'SH', shapeType: 'rectangle', color: '#cccccc', strokeWidth: 0, rotation: 0, width: 120, height: 80 }, target: (c) => c.find((x) => x.cmd === 'create_node_from_svg' && x.params.parentId === c.find((y) => y.cmd === 'create_frame' && y.params.name === 'shape_SH')?.id) },
  image: { block: { type: 'image', id: 'IM', imgSrc: '', height: 120, sizePct: 100, padX: 0 }, target: (c) => c.find((x) => x.cmd === 'create_frame' && x.params.name === 'image_IM') },
  frame: { block: { type: 'frame', id: 'FR', width: 300, height: 120, bg: '#eeeeee', children: [] }, target: (c) => c.find((x) => x.cmd === 'create_frame' && x.params.name === 'frame_FR') },
  vector: { block: { type: 'generic', id: 'VB', kind: 'vector', width: 120, height: 120, bg: '', radius: 0, svg: SVG, texts: [] }, target: (c) => c.find((x) => x.cmd === 'create_node_from_svg') },
};
for (const [k, { block, target }] of Object.entries(CASES)) {
  test(`R-${k} ★effects 든 ${k} = 바깥 노드에 set_effects 한 번(값 그대로)`, () => {
    const c = cmdsOf({ ...block, effects: FX });
    const node = target(c);
    assert.ok(node, `[전제] ${k} 바깥 노드`);
    const fx = c.filter((x) => x.cmd === 'set_effects' && x.params.nodeId === node.id);
    assert.equal(fx.length, 1, `★${k} 바깥 노드(${node.params.name || node.cmd})에 set_effects 가 한 번이 아님: ${fx.length}`);
    assert.deepEqual(fx[0].params.effects, FX, '★effects 값 그대로');
  });
  test(`R-${k}0 [지킴] effects 칸 없는 ${k} = set_effects 0(옛 명령)`, () => {
    assert.equal(cmdsOf(block).filter((x) => x.cmd === 'set_effects').length, 0);
  });
}

test('R-image-blur ★r2 ① 그림 + 꾸밈 흐림(decorBlur) — 같은 노드면 마지막 set_effects 에 그림자·LAYER_BLUR 둘 다(흐림이 그림자를 덮어 지우기 ⛔)', () => {
  const c = cmdsOf({ type: 'image', id: 'IB', src: 'data:image/png;base64,R1JJRA==', height: 120, sizePct: 100, padX: 0, decorBlur: 8, effects: FX });
  const node = c.find((x) => x.cmd === 'create_frame' && x.params.name === 'image_IB');
  assert.ok(node, '[전제] image_ 프레임');
  const fx = c.filter((x) => x.cmd === 'set_effects' && x.params.nodeId === node.id);
  assert.ok(fx.length >= 1, '[전제] set_effects');
  const types = fx[fx.length - 1].params.effects.map((e) => e.type);
  assert.deepEqual([...new Set(types)].sort(), ['DROP_SHADOW', 'INNER_SHADOW', 'LAYER_BLUR'], `★마지막 set_effects = 그림자·흐림 다 · 지금 ${JSON.stringify(types)}`);
});
