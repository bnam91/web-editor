/* figma-grid-cell-text-noclip — 그리드(프레임 모드) 칸 안 글의 Figma 글 상자 «자르기 끔» (GRID-FRAME-MODE P2 ③c · 미카사 재실기 261124)
 * 까닭: 렌더러는 «모든» 글 블럭을 글 상자 프레임(`<variant>_<id>`) 안에 그린다 — Figma 새 프레임 기본 = 자르기 켬.
 *   칸 안 글 상자는 칸에 꼭 맞게 놓이므로 Figma 에서 글을 늘리면 잘린다(미카사 ①). ⇒ 내보내기가 칸 안 글에 `noClip:true` 를 달고
 *   렌더러는 그 글 상자만 clipsContent:false. ⛔다른 글 상자는 «옛 인자 그대로»(키 0) — 모든 내보내기의 글 모양을 바꾸지 않는다.
 * 자: 진짜 sangpe_to_figma.mjs + 가짜 figma_cmd.mjs(명령 기록) · ⛔실 Figma·REST·토큰 0 (figma-slide-cell-shadow 와 같은 하네스).
 * N1 noClip 글 → 글 상자 create_frame 에 clipsContent:false · N2 [지킴] 보통 글 → 글 상자 clipsContent:false 명시(C7c 68 정본 · 옛 «키 없음»)
 * 양성대조: 렌더러 고치기 전(455d0daf4)에서 N1 빨강.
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
  const dir = mkTmpRoot('renderer-gridtext-');
  const src = path.join(ROOT, 'figma-renderer');
  for (const f of fs.readdirSync(src)) if (f.endsWith('.mjs')) fs.copyFileSync(path.join(src, f), path.join(dir, f));
  fs.writeFileSync(path.join(dir, 'figma_cmd.mjs'), FAKE);
  const json = path.join(dir, 'd.json'), log = path.join(dir, 'l.log');
  fs.writeFileSync(json, JSON.stringify({ meta: { canvasWidth: 860, theme: { sectionGap: 100 } }, sections: [{ id: 's', name: 's', background: '#ffffff', paddingBottom: 0, minHeight: 0, blocks }] }));
  const r = spawnSync('node', [path.join(dir, 'sangpe_to_figma.mjs'), 'CH', json], { encoding: 'utf8', env: { ...process.env, FAKE_LOG: log } });
  assert.equal(r.status, 0, r.stderr);
  return fs.readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
}
const text = (id, extra = {}) => ({ type: 'text', variant: 'body', id, content: '칸 1·1', height: 58, liveWidth: 167, style: { fontSize: 36, fontWeight: 400, fontFamily: 'Pretendard', color: '#111111', textAlign: 'left', lineHeight: 1.6, letterSpacing: 0, textShadow: '' }, padding: { top: 0, right: 0, bottom: 0, left: 0 }, ...extra });
const grid = (t) => ({ type: 'frame', id: 'host', width: 796, height: 226, bg: '', radius: 0, free: true, children: [{ x: 0, y: 0, w: 191, block: { type: 'frame', id: 'cell', width: 191, height: 82, bg: '#dfe8f5', radius: 0, free: true, children: [{ x: 12, y: 12, w: 167, block: t }] } }] });
const box = (cmds, id) => cmds.find((c) => c.cmd === 'create_frame' && c.params.name === `body_${id}`);

test('N1 칸 안 글(noClip) → 글 상자 자르기 끔', () => {
  const b = box(render([grid(text('t1', { noClip: true }))]), 't1');
  assert.ok(b, '글 상자 프레임이 없다');
  assert.equal(b.params.clipsContent, false);
  assert.deepEqual([b.params.x, b.params.y, b.params.width, b.params.height], [12, 12, 167, 58], '자리·크기 = 칸 기준 그대로');
});

/* ★기대 바뀜(C7c 합친 머리 · 대성 승인 · 네갭 가름 /tmp/nk-c7c-unit5.md N2): C7c 68 FIGMA-TEXT-BOX-CLIP-DEFAULT-01(bbfc46089 «Figma 글 상자 프레임 clipsContent:false 늘 명시»)이 정본
   — 9470 noClip(칸 글만 false)은 그 위 집합이라 보통 글도 false 명시 · 뜻(보통 글 상자는 안 자른다 = Figma 기본 true 에 안 기댐) 그대로 */
test('N2 [지킴] 보통 글 → 글 상자 인자 clipsContent:false 명시(C7c 68 정본 · 옛 «키 없음»)', () => {
  const b = box(render([text('t2')]), 't2');
  assert.ok(b);
  assert.equal(b.params.clipsContent, false);
});

/* ③d(미카사 재실기 2 · 261124) — 칸 프레임도 자르기 끔. 앱은 칸이 내용만큼 자라(행 track auto/최소 px · 실측: 긴 글 → 칸 715px · scrollH = clientH) 글을 안 자른다.
 *   Figma 칸은 고정 크기 프레임이라 자르면 앱과 다르다 ⇒ 내보내기가 칸 노드에 noClip:true · 렌더러 프레임 갈래가 그 프레임만 clipsContent:false. */
const fr = (cmds, id) => cmds.find((c) => c.cmd === 'create_frame' && c.params.name === `frame_${id}`);
test('N3 칸 프레임(noClip) → 자르기 끔', () => {
  const g = grid(text('t3', { noClip: true })); g.children[0].block.noClip = true;
  const f = fr(render([g]), 'cell');
  assert.ok(f, '칸 프레임이 없다');
  assert.equal(f.params.clipsContent, false);
});
test('N4 [지킴] 보통 프레임(호스트 포함) → clipsContent 키 없음(옛 그대로)', () => {
  const f = fr(render([grid(text('t4', { noClip: true }))]), 'host');
  assert.ok(f);
  assert.equal(Object.prototype.hasOwnProperty.call(f.params, 'clipsContent'), false);
});
