/* divider-keys-renderer.test.mjs — 시트 «그리드=프레임모드» 10 GRID-FRAME-GAP-DIVIDER-01 · PLAN-grid-frame-mode-261123 §⑦-3 · 렌더러 몫
 *   Figma JSON 의 divider 에 widthPct(5~100)·align(left/center/right)이 실리면 선 폭 = 줄 폭 × % · 자리 = 정렬
 *   ⛔widthPct 없음 = 옛 산출 그대로(lineLength % · 가운데) — R0 지킴 칸
 *   자 = 진짜 figma-renderer/sangpe_to_figma.mjs + 가짜 figma_cmd.mjs(명령을 받아 적음 · figma-asset-clip-crop-0912 와 같은 하네스)
 *   양성대조(CTL) = sangpe_to_figma.mjs 를 바탕(base/gf-ee9f8d925)으로 되돌림 → R1·R2 빨강 · R0 초록 */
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
  const dir = mkTmpRoot('renderer-divider-keys-');
  const src = path.join(ROOT, 'figma-renderer');
  for (const f of fs.readdirSync(src)) if (f.endsWith('.mjs')) fs.copyFileSync(path.join(src, f), path.join(dir, f));
  fs.writeFileSync(path.join(dir, 'figma_cmd.mjs'), FAKE);
  const json = path.join(dir, 'd.json'), log = path.join(dir, 'l.log');
  fs.writeFileSync(json, JSON.stringify({ meta: { canvasWidth: 860, theme: { sectionGap: 100 } }, sections: [{ id: 's', name: 's', background: '#ffffff', paddingBottom: 0, minHeight: 0, blocks }] }));
  const r = spawnSync('node', [path.join(dir, 'sangpe_to_figma.mjs'), 'CH', json], { encoding: 'utf8', env: { ...process.env, FAKE_LOG: log } });
  assert.equal(r.status, 0, r.stderr);
  return fs.readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
}
const line = (blocks) => render(blocks).find((c) => c.cmd === 'create_frame' && /^divider_dv$/.test(c.params.name || '')).params;
const DV = { type: 'divider', id: 'dv', color: '#cccccc', weight: 2, lineLength: 80, dir: 'horizontal', padV: 20, height: 42 };

test('R0 [지킴] widthPct 없음 = 옛 산출(lineLength % · 가운데)', () => {
  const p = line([DV]), full = line([{ ...DV, lineLength: 100 }]);
  assert.equal(p.width, Math.round(full.width * 0.8), '옛 lineLength 80% 가 아니다');
  assert.equal(p.x - full.x, Math.round((full.width - p.width) / 2), '옛 가운데가 아니다');
});

test('R1 widthPct 30 → 줄 폭의 30% · 정렬 없음 = 가운데', () => {
  const full = line([{ ...DV, lineLength: 100 }]), p = line([{ ...DV, widthPct: 30 }]);
  assert.equal(p.width, Math.round(full.width * 0.3));
  assert.equal(p.x - full.x, Math.round((full.width - p.width) / 2));
});

test('R2 align left / right → 왼끝 / 오른끝이 줄 끝', () => {
  const full = line([{ ...DV, lineLength: 100 }]);
  const l = line([{ ...DV, widthPct: 30, align: 'left' }]), r = line([{ ...DV, widthPct: 30, align: 'right' }]);
  assert.deepEqual([l.width, l.x], [Math.round(full.width * 0.3), full.x], 'left');
  assert.deepEqual([r.width, r.x + r.width], [Math.round(full.width * 0.3), full.x + full.width], 'right');
});
