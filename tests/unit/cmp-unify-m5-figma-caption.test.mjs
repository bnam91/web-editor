/* 비교 칸 그림 «그림 위 + 글 아래»(0914 cmp-unify M5) — Figma 렌더러(sangpe_to_figma.mjs comparison 절).
 * 자: figma-renderer-images.test.mjs 와 같은 손(진짜 렌더러 + 기록하는 가짜 figma_cmd.mjs · ⛔실 Figma 0).
 * 띠 높이 = round(rFont × 1.5) + 12(에디터 comparison-block.js CMP_IMG_CAP_H 와 같은 식).
 * F1 글 있는 그림 칸 — 그림 프레임 높이 = 행 높이 − 띠 · 그 아래 글 노드(cmp_rc_) 하나 · 글 = row.text
 * F2 [음성] 글 없는 그림 칸 — 그림 프레임 높이 = 행 높이 그대로 · 글 노드 0(옛 명령 그대로)
 * F3(QA 261125 M⑴ · 지디 (나)) 글은 있어도 cap 없음(옛 문서에 남은 글) — 옛 명령 그대로 · 글 노드 0 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkTmpRoot } from './_tmproot.js';

const ROOT = process.env.GD1001_ROOT || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const FAKE = `import { appendFileSync } from 'fs';
const a = process.argv; const cmd = a[a.indexOf('--command') + 1]; const p = a[a.indexOf('--params') + 1];
const id = 'n' + process.hrtime.bigint();
appendFileSync(process.env.FAKE_LOG, JSON.stringify({ cmd, params: JSON.parse(p), id }) + '\\n');
console.log(JSON.stringify(cmd === 'get_document_info' ? { children: [] } : { id }));`;
function render(blocks) {
  const dir = mkTmpRoot('renderer-cmpcap-');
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
const cmp = (text, cap = 1) => ({ type: 'comparison', id: 'c1', featured: -1, compW: 720, rowFont: 20, rowH: 74, rowHeights: [160],
  cols: [{ title: 'A', rows: [{ type: 'image', imgSrc: IMG, imgFit: 'cover', text, ...(cap ? { cap } : {}) }] }, { title: 'B', rows: [{ type: 'text', text: 'b' }] }] });
const CAP = Math.round(20 * 1.5) + 12;

test('F1 글 있는 그림 칸 — 그림 = 행 − 띠 · 아래 글 노드 하나', () => {
  const cmds = render([cmp('아래 글')]);
  const [im] = cmds.filter((c) => c.cmd === 'create_frame' && c.params.name === 'cmp_img_0_0');
  assert.ok(im, '[전제] 그림 프레임');
  assert.equal(im.params.height, 160 - CAP, '그림 높이 = 행 높이 − 띠');
  const caps = cmds.filter((c) => c.cmd === 'create_text' && /^cmp_rc_0_0$/.test(c.params.name || ''));
  assert.equal(caps.length, 1, '★그림 아래 글 노드가 없다');
  assert.equal(caps[0].params.text, '아래 글');
  assert.ok(caps[0].params.y >= im.params.y + im.params.height, '글은 그림 아래');
});

test('F2 [음성] 글 없는 그림 칸 — 옛 명령 그대로', () => {
  const cmds = render([cmp('')]);
  const [im] = cmds.filter((c) => c.cmd === 'create_frame' && c.params.name === 'cmp_img_0_0');
  assert.equal(im.params.height, 160);
  assert.equal(cmds.filter((c) => c.cmd === 'create_text' && /^cmp_rc_/.test(c.params.name || '')).length, 0);
});

test('F3 글 있어도 cap 없음(옛 문서 남은 글) — 옛 명령 그대로 · 글 노드 0', () => {
  const cmds = render([cmp('옛 글', 0)]);
  const [im] = cmds.filter((c) => c.cmd === 'create_frame' && c.params.name === 'cmp_img_0_0');
  assert.equal(im.params.height, 160);
  assert.equal(cmds.filter((c) => c.cmd === 'create_text' && /^cmp_rc_/.test(c.params.name || '')).length, 0);
});

test('F4 cap 이 true·"1" 이어도 같은 규칙(에디터 CMP_ROW_KEEP.cap 정규화와 같게) — 아래 글 노드', () => {
  for (const v of [true, '1']) {
    const b = cmp('글', 0); b.cols[0].rows[0].cap = v;
    assert.equal(render([b]).filter((c) => c.cmd === 'create_text' && /^cmp_rc_0_0$/.test(c.params.name || '')).length, 1, `cap=${JSON.stringify(v)}`);
  }
});
