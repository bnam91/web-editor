/* figma-divider-drawn-width — 0.9.13 277 FIGMA-DIVIDER-WIDTH-LINELENGTH-MISMATCH-01: 가로 구분선 Figma 폭 = 앱에 그려진 선 폭.
 *   앱(drag-utils.js applyDividerStyle) = 꽉 참(− 좌우 padH) 또는 lineWidth px 가운데 · ⛔옛 lineLength(기본 80 이 박힘)는 가로에 안 씀.
 *   내보내기가 그려진 선의 폭·자리(drawnW·drawnX · 모델 px)를 싣고 렌더러가 그것으로 긋는다.
 *   D1 drawnW 860·drawnX 0 = 860 폭 · lineLength 80 무시 · D2 drawnW 300·drawnX 280 = 그 자리 · D3 [지킴] drawnW 없는 옛 JSON = 옛 식(lineLength %) */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkTmpRoot } from './_tmproot.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const FAKE = `import { appendFileSync } from 'fs';
const a = process.argv; const cmd = a[a.indexOf('--command') + 1]; const p = JSON.parse(a[a.indexOf('--params') + 1]);
const id = 'n' + process.hrtime.bigint();
appendFileSync(process.env.FAKE_LOG, JSON.stringify({ cmd, params: p, id }) + '\\n');
console.log(JSON.stringify(cmd === 'get_document_info' ? { children: [] } : cmd === 'load_font_async' ? { success: true, id } : { id }));`;
function line(block) {
  const dir = mkTmpRoot('renderer-divider-');
  const src = path.join(ROOT, 'figma-renderer');
  for (const f of fs.readdirSync(src)) if (f.endsWith('.mjs')) fs.copyFileSync(path.join(src, f), path.join(dir, f));
  fs.writeFileSync(path.join(dir, 'figma_cmd.mjs'), FAKE);
  const json = path.join(dir, 'd.json'), log = path.join(dir, 'l.log');
  fs.writeFileSync(json, JSON.stringify({ meta: { canvasWidth: 860, theme: { sectionGap: 100 } }, sections: [{ id: 's', name: 's', background: '#ffffff', paddingBottom: 0, minHeight: 0, blocks: [block] }] }));
  const r = spawnSync('node', [path.join(dir, 'sangpe_to_figma.mjs'), 'CH', json], { encoding: 'utf8', env: { ...process.env, FAKE_LOG: log } });
  assert.equal(r.status, 0, r.stderr);
  const all = fs.readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  const f = all.find((c) => c.cmd === 'create_frame' && /^divider_/.test(c.params.name || ''));
  assert.ok(f, '선 틀 없음');
  return f.params;
}
const DV = (extra) => ({ type: 'divider', id: 'dv', color: '#cccccc', weight: 2, lineLength: 80, dir: 'horizontal', padV: 30, height: 62, ...extra });
const W = (p) => [p.width, p.height];

test('D1 drawnW 860 · drawnX 0 → 860 폭(lineLength 80 무시)', () => {
  const base = line(DV({}));
  const p = line(DV({ drawnW: 860, drawnX: 0 }));
  assert.deepEqual(W(p), [860, 2]);
  assert.equal(p.x, base.x - Math.round((860 - base.width) / 2), '왼쪽 끝 = 쓸 폭 왼쪽 끝');
});
test('D2 drawnW 300 · drawnX 280 → 그 폭·그 자리', () => {
  const full = line(DV({ drawnW: 860, drawnX: 0 }));
  const p = line(DV({ drawnW: 300, drawnX: 280 }));
  assert.deepEqual([p.width, p.x - full.x], [300, 280]);
});
test('D3 [지킴] drawnW 없는 옛 JSON = 옛 식(lineLength %)', () => {
  const p = line(DV({}));
  assert.equal(p.width, Math.round(860 * 0.8));
});
