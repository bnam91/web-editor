/* figma-vector-outline-pad — VECTOR-OUTLINE-STROKE-01 r4 ①(지디 261206 판정 ②ⓐ)
 *   외곽선 벡터의 svg 는 상자보다 m(굵기 반)씩 넓다(내용 크기 그대로 · 바깥 반 외곽선). 렌더러가 그 svg 를 상자 W×H 로 맞추면 내용이 w/(w+2m) 만큼 줄었다.
 *   고침: 보내는 쪽이 svgPad = m 을 싣고 렌더러가 svg 노드를 (−m, −m) · (W+2m)×(H+2m) 로 놓는다 · 그 프레임은 자르기 끔(외곽선이 상자 밖).
 * 자: 진짜 figma-renderer/sangpe_to_figma.mjs + 기록하는 가짜 figma_cmd.mjs(figma-star-export-0912 꼴) · ⛔실 Figma 0.
 * 칸
 *   R1 ★svgPad 4 · 상자 100×60 → svg 노드 x −4 · y −4 · svg width 108 · height 68 · resize 108×68 · 프레임 clipsContent false
 *   R2 [지킴] svgPad 없음 → 옛 명령 그대로(x 0 · y 0 · svg 100×60 · resize 100×60 · 프레임 clipsContent 키 없음)
 *   R3 [지킴] 꼴 틀린 svgPad(음수·NaN·글자·너무 큼) = 없는 것과 같음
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
function render(blocks) {
  const dir = mkTmpRoot('renderer-vo-pad-');
  const src = path.join(ROOT, 'figma-renderer');
  for (const f of fs.readdirSync(src)) if (f.endsWith('.mjs')) fs.copyFileSync(path.join(src, f), path.join(dir, f));
  fs.writeFileSync(path.join(dir, 'figma_cmd.mjs'), FAKE);
  const json = path.join(dir, 'd.json'), log = path.join(dir, 'l.log');
  fs.writeFileSync(json, JSON.stringify({ meta: { canvasWidth: 860, theme: { sectionGap: 100 } }, sections: [{ id: 's', name: 's', background: '#ffffff', paddingBottom: 0, minHeight: 0, blocks }] }));
  const r = spawnSync('node', [path.join(dir, 'sangpe_to_figma.mjs'), 'CH', json], { encoding: 'utf8', env: { ...process.env, FAKE_LOG: log } });
  assert.equal(r.status, 0, r.stderr);
  return fs.readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
}
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 28 28" width="100%" height="100%" style="flex:none;width:108px;height:68px;margin:-4px"><path d="M2 2h20v20H2z" fill="#000000" stroke="#ff0000" stroke-width="4"/></svg>';
const V = { type: 'generic', kind: 'vector', id: 'V', width: 100, height: 60, svg: SVG };
const look = (cmds) => {
  const sv = cmds.find((c) => c.cmd === 'create_node_from_svg');
  const rs = cmds.find((c) => c.cmd === 'resize_node' && c.params.nodeId === sv?.id);
  const fr = cmds.find((c) => c.cmd === 'create_frame' && /^vector_V$/.test(c.params.name || ''));
  const tag = (/^\s*<svg\b[^>]*>/i.exec(sv?.params.svg || '') || [''])[0];
  return { x: sv?.params.x, y: sv?.params.y, svgW: (/\swidth="([^"]*)"/.exec(tag) || [])[1] ?? null, svgH: (/\sheight="([^"]*)"/.exec(tag) || [])[1] ?? null,
    rw: rs?.params.width, rh: rs?.params.height, clip: fr && 'clipsContent' in fr.params ? fr.params.clipsContent : '없음' };
};

test('R1 ★svgPad 4 — svg 노드 (−4,−4) · 108×68 · 프레임 자르기 끔(외곽선이 상자 밖)', () => {
  assert.deepEqual(look(render([{ ...V, svgPad: 4 }])), { x: -4, y: -4, svgW: '108', svgH: '68', rw: 108, rh: 68, clip: false });
});

test('R2 [지킴] svgPad 없음 = 옛 명령 그대로', () => {
  assert.deepEqual(look(render([V])), { x: 0, y: 0, svgW: '100', svgH: '60', rw: 100, rh: 60, clip: '없음' });
});

test('R3 [지킴] 꼴 틀린 svgPad = 없는 것과 같음', () => {
  for (const bad of [-3, 'x', null, 1e9, Number.NaN]) {
    assert.deepEqual(look(render([{ ...V, svgPad: bad }])), { x: 0, y: 0, svgW: '100', svgH: '60', rw: 100, rh: 60, clip: '없음' }, `svgPad=${String(bad)}`);
  }
});
