/* figma-text-box-noclip — 0.9.14 68 FIGMA-TEXT-BOX-CLIP-DEFAULT-01(대성 261126)
 *   렌더러(figma-renderer/sangpe_to_figma.mjs 글 갈래)가 «모든» 글에 씌우는 글 상자 프레임(<variant>_<id> · label_<id> 겉)이
 *   clipsContent 를 안 줘서 플러그인이 명시 true(figma-asset-clip-crop-0912 A3) = Figma 에서 글을 늘리면 잘림.
 * 고침: 그 두 create_frame 에 늘 clipsContent:false 명시(Figma 기본값에 기대지 않기 · 같은 렌더러 :792 image_ 꼴).
 * 자: 진짜 렌더러 + 가짜 figma_cmd.mjs(figma-asset-clip-crop-0912 꼴)로 명령열을 받는다. ⛔실 Figma·REST·토큰 0.
 *   T1 글 상자(body·h1·caption·label 겉)에 clipsContent:false · label 안 칩(label_box_)은 자동 크기라 손 0
 *   T2 [지킴] 글 상자의 clipsContent 를 빼면 명령열 전체 = 바닥(base/cmp-0913-d17e70baf)에서 뜬 고정판(fixtures/figma-text-box-noclip-base.json) — 바뀐 키 = 그 하나
 *   고정판 다시 뜨기(바닥에서만): GD_GOLDEN_WRITE=1 node tests/run-unit.mjs tests/unit/figma-text-box-noclip.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkTmpRoot } from './_tmproot.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..', '..');
const GOLD = path.join(HERE, 'fixtures', 'figma-text-box-noclip-base.json');
const FAKE = `import { appendFileSync } from 'fs';
const a = process.argv; const cmd = a[a.indexOf('--command') + 1]; const p = a[a.indexOf('--params') + 1];
const id = 'n' + process.hrtime.bigint();
appendFileSync(process.env.FAKE_LOG, JSON.stringify({ cmd, params: JSON.parse(p), id }) + '\\n');
console.log(JSON.stringify(cmd === 'get_document_info' ? { children: [] } : { id }));`;
function render(blocks) {
  const dir = mkTmpRoot('renderer-tbnoclip-');
  const src = path.join(ROOT, 'figma-renderer');
  for (const f of fs.readdirSync(src)) if (f.endsWith('.mjs')) fs.copyFileSync(path.join(src, f), path.join(dir, f));
  fs.writeFileSync(path.join(dir, 'figma_cmd.mjs'), FAKE);
  const json = path.join(dir, 'd.json'), log = path.join(dir, 'l.log');
  fs.writeFileSync(json, JSON.stringify({ meta: { canvasWidth: 860, theme: { sectionGap: 100 } }, sections: [{ id: 's', name: 's', background: '#ffffff', paddingBottom: 0, minHeight: 0, blocks }] }));
  const r = spawnSync('node', [path.join(dir, 'sangpe_to_figma.mjs'), 'CH', json], { encoding: 'utf8', env: { ...process.env, FAKE_LOG: log } });
  assert.equal(r.status, 0, r.stderr);
  return fs.readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
}
/* id(hrtime)를 나온 순서 번호로 — 옛·새 명령열을 견줄 수 있게 */
function norm(cmds) {
  const m = new Map(); cmds.forEach((c, i) => m.set(c.id, `#${i}`));
  const fix = (v) => (typeof v === 'string' && m.has(v) ? m.get(v) : Array.isArray(v) ? v.map(fix) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fix(x)])) : v);
  return cmds.map((c) => ({ cmd: c.cmd, params: fix(c.params) }));
}
const BLOCKS = [
  { type: 'text', id: 'tb', variant: 'body', content: '본문 글', style: { fontSize: 24, fontWeight: 400, color: '#111111', textAlign: 'left', lineHeight: 1.5 }, padding: { top: 0, right: 0, bottom: 0, left: 0 } },
  { type: 'text', id: 'th', variant: 'h1', content: '제목', style: { fontSize: 48, fontWeight: 700, color: '#111111', textAlign: 'center' }, padding: { top: 8, right: 0, bottom: 8, left: 0 } },
  { type: 'text', id: 'tc', variant: 'caption', content: '캡션\n둘째 줄', style: { fontSize: 16, color: '#666666' } },
  { type: 'text', id: 'tl', variant: 'label', content: 'NEW', style: { fontSize: 26, fontWeight: 700, color: '#ffffff' }, labelBox: { bg: '#111111', radius: 999, paddingH: 24, paddingV: 8 } },
];
const BOX = /^(?:body|h1|caption|label)_t[bhcl]$/;

test('T1 글 상자 프레임 = clipsContent:false 명시(label 안 칩은 손 0)', () => {
  const cmds = render(BLOCKS);
  const boxes = cmds.filter((c) => c.cmd === 'create_frame' && BOX.test(c.params.name || ''));
  assert.deepEqual(boxes.map((c) => c.params.name).sort(), ['body_tb', 'caption_tc', 'h1_th', 'label_tl'], '글 상자 넷');
  for (const b of boxes) assert.equal(b.params.clipsContent, false, `★${b.params.name} clipsContent 미명시/true = Figma 에서 글을 늘리면 잘림`);
  const chip = cmds.find((c) => c.cmd === 'create_frame' && c.params.name === 'label_box_tl');
  assert.ok(chip && !('clipsContent' in chip.params), 'label 안 칩 = 옛 인자 그대로');
});

test('T2 [지킴] 글 상자 clipsContent 만 빼면 명령열 = 바닥 고정판', () => {
  const got = norm(render(BLOCKS)).map((c) => (c.cmd === 'create_frame' && BOX.test(c.params.name || '') ? { ...c, params: Object.fromEntries(Object.entries(c.params).filter(([k]) => k !== 'clipsContent')) } : c));
  if (process.env.GD_GOLDEN_WRITE === '1') { fs.mkdirSync(path.dirname(GOLD), { recursive: true }); fs.writeFileSync(GOLD, JSON.stringify(got, null, 1) + '\n'); }
  const want = JSON.parse(fs.readFileSync(GOLD, 'utf8'));
  assert.deepEqual(got, want, '글 상자 clipsContent 밖의 명령이 바뀌었다');
});
