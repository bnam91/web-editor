/* figma-clipboard-guard3.test.mjs — 141 셋째 리뷰(04a66621e · 지디 261127) 남은 확정 둘 + 그럴듯(Worker · 스키마 크기) — 공격 입력을 실제로 돌린다.
 * F1 선택에 같은 FRAME guid 15만 번 → 프레임(=섹션) ≤ FRAME_MAX(50) · 1초 안 · framesDropped
 * F2 CANVAS 아래 서로 다른 FRAME 1000개(선택 없음) → 50 · framesDropped 950
 * F3 같은 뿌리 두 번 → 섹션 하나(중복 제거)
 * V1 빈 배열 필드 26개 × 원소 20만(필드를 안 세던 값 예산) → null · 2초 안
 * S1 스키마 덩이가 MAX_SCHEMA_OUT(2MB · 실측 78KB) 넘음 → null
 * K1 decodeFigmaInWorker — 답 없는 Worker 는 timeoutMs 에 끊고(terminate) 거절 · 답하면 그 값 · 못 읽음 → 거절
 * 양성대조(실측은 커밋 메시지).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { deflateSync } from '../../node_modules/fflate/esm/index.mjs';
import { parseSchema, encodeBinarySchema, ByteBuffer } from '../../node_modules/kiwi-schema/kiwi-esm.js';
const { mkTmpRoot } = createRequire(import.meta.url)('./_tmproot.js');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const MOD = path.join(ROOT, 'js/io/figma-clipboard.js');
const tmp = mkTmpRoot('gd-figguard3-');
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
fs.writeFileSync(path.join(tmp, 'figma-clipboard.js'), fs.readFileSync(MOD, 'utf8').replace(/'\.\.\/\.\.\/node_modules\/([^']+)'/g, (_, r) => `'${pathToFileURL(path.join(ROOT, 'node_modules', r)).href}'`));
const M = await import(pathToFileURL(path.join(tmp, 'figma-clipboard.js')).href);

const u32 = (n) => { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, n, true); return b; };
const cat = (...a) => { const o = new Uint8Array(a.reduce((s, x) => s + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const figKiwi = (...chunks) => cat(new TextEncoder().encode('fig-kiwi'), u32(101), ...chunks.flatMap((c) => [u32(c.length), c]));
const html = (bytes) => `<span data-buffer="<!--(figma)${Buffer.from(bytes).toString('base64')}(/figma)-->"></span>`;
const varu = (n) => { const o = []; do { let b = n & 127; n = Math.floor(n / 128); if (n) b |= 128; o.push(b); } while (n); return Uint8Array.from(o); };
const page = { type: 'CANVAS', guid: { sessionID: 0, localID: 1 } };
const frame = (id) => ({ type: 'FRAME', name: 'F' + id, guid: { sessionID: 1, localID: id }, parentIndex: { guid: page.guid, position: String(id).padStart(6, '0') }, size: { x: 100, y: 100 }, transform: { m02: 0, m12: 0 } });
const rect = (id, parent) => ({ type: 'RECTANGLE', guid: { sessionID: 2, localID: id }, parentIndex: { guid: parent, position: '!' }, size: { x: 10, y: 10 }, transform: { m02: 0, m12: 0 } });

test('F1 같은 FRAME guid 15만 번 → 섹션 ≤ 50 · 뿌리 한 번(시간 대신 걸음 수)', () => {
  const f = frame(1);
  const kids = Array.from({ length: 200 }, (_, i) => rect(i, f.guid));
  /* TIME-ASSERTS-REST-01 — 걸음 = 노드 «visible» 읽기 수(_walk·뿌리 고르기가 노드마다 먼저 읽음) · 뿌리 한 번이면 ~노드 수 · 15만 뿌리면 30만 */
  let steps = 0; for (const n of [f, ...kids]) Object.defineProperty(n, 'visible', { get() { steps++; return true; } });
  const r = M.figmaClipToFrames({ nodeChanges: [page, f, ...kids], clipboardSelectionRegions: [{ nodes: Array(150000).fill(f.guid) }] });
  assert.ok(steps <= 1000, `같은 뿌리를 여러 번 걸음 — visible 읽기 ${steps}(노드 ${kids.length + 1})`);   // 옛 «1초 안»
  assert.ok(M.FRAME_MAX === 50);
  assert.ok(r.frames.length <= M.FRAME_MAX, String(r.frames.length));
});

test('F2 서로 다른 FRAME 1000개 → 50 · framesDropped 950', () => {
  const fs_ = Array.from({ length: 1000 }, (_, i) => frame(i + 1));
  const r = M.figmaClipToFrames({ nodeChanges: [page, ...fs_] });
  assert.equal(r.frames.length, 50);
  assert.equal(r.framesDropped, 950);
  assert.equal(r.frames[0].name, 'F1', '앞에서부터');
});

test('F3 같은 뿌리 두 번 → 섹션 하나', () => {
  const f = frame(1);
  const r = M.figmaClipToFrames({ nodeChanges: [page, f, rect(1, f.guid)], clipboardSelectionRegions: [{ nodes: [f.guid, f.guid] }] });
  assert.equal(r.frames.length, 1);
  assert.equal(r.frames[0].children.length, 1);
});

test('V1 빈 배열 필드 26개 × 20만 → null · 값 예산에서 멈춤(시간 대신 읽은 수)', () => {
  const fields = Array.from({ length: 26 }, (_, i) => `uint[] f${i} = ${i + 1};`).join(' ');
  const sch = deflateSync(encodeBinarySchema(parseSchema(`message E { ${fields} } message Message { E[] e = 1; }`)));
  const one = cat(...Array.from({ length: 26 }, (_, i) => cat(varu(i + 1), varu(0))), varu(0));   // 필드마다 [번호, 길이 0] · 끝 0
  const n = 200000;
  const body = new Uint8Array(one.length * n); for (let i = 0; i < n; i++) body.set(one, i * one.length);
  const msg = deflateSync(cat(varu(1), varu(n), body, varu(0)));
  const h = html(figKiwi(sch, msg));
  /* GUARD3-V1-TIME-FLAKY-01 — 옛 «2초 안» 은 부하(load 381)에서 2106ms 로 빨강. 지키는 것 = 값 예산에서 멈춤 → 읽은 varuint 수로 단언
     (필드마다 번호·길이 둘 · 예산 VALUE_MAX 면 ≈ 2×VALUE_MAX · 다 읽으면 26×20만×2 = 1040만 · 여유 1000 = 스키마 해독 몫) */
  const rv = ByteBuffer.prototype.readVarUint; let reads = 0;
  ByteBuffer.prototype.readVarUint = function () { reads++; return rv.call(this); };
  let r; try { r = M.decodeFigmaClipboard(h); } finally { ByteBuffer.prototype.readVarUint = rv; }
  assert.ok(M.VALUE_MAX > 0 && M.VALUE_MAX <= 1000000, String(M.VALUE_MAX));
  assert.ok(reads > M.VALUE_MAX, `[전제] 해독이 같은 ByteBuffer 를 씀 · 예산까지는 읽음 — reads ${reads}`);
  assert.ok(reads <= 2 * M.VALUE_MAX + 1000, `값 예산에서 안 멈춤 — readVarUint ${reads} 번(예산 ${M.VALUE_MAX})`);
  assert.equal(r, null);
});

test('S1 스키마 덩이 > MAX_SCHEMA_OUT → null', () => {
  assert.ok(M.MAX_SCHEMA_OUT > 0 && M.MAX_SCHEMA_OUT <= 4 * 1024 * 1024);
  const fields = Array.from({ length: 200000 }, (_, i) => ({ name: 'field_name_' + i, type: 'uint', isArray: false, isDeprecated: false, value: i + 1 }));
  const bin = encodeBinarySchema({ package: null, definitions: [{ name: 'Message', kind: 'MESSAGE', fields }] });
  assert.ok(bin.length > M.MAX_SCHEMA_OUT, String(bin.length));
  assert.equal(M.decodeFigmaClipboard(html(figKiwi(deflateSync(bin), deflateSync(varu(0))))), null);
});

test('K1 decodeFigmaInWorker — 시간 넘음 끊기 · 답 · 못 읽음', async () => {
  const made = [];
  class Fake {
    constructor(url, opts) { this.url = String(url); this.opts = opts; this.terminated = false; made.push(this); }
    postMessage(m) { this.sent = m; if (Fake.reply) { const d = Fake.reply; queueMicrotask(() => this.onmessage?.({ data: d })); } }
    terminate() { this.terminated = true; }
  }
  Fake.reply = null;
  const t = Date.now();
  await assert.rejects(M.decodeFigmaInWorker('<x>', { timeoutMs: 50, WorkerCtor: Fake }), /시간/);
  assert.ok(Date.now() - t < 1000);
  assert.equal(made[0].terminated, true, '끊음');
  assert.match(made[0].url, /figma-clipboard-worker\.js$/);
  assert.deepEqual(made[0].opts, { type: 'module' });
  Fake.reply = { ok: true, out: { frames: [1], missingImages: 0, skipped: 0 } };
  assert.deepEqual(await M.decodeFigmaInWorker('<x>', { timeoutMs: 500, WorkerCtor: Fake }), { frames: [1], missingImages: 0, skipped: 0 });
  assert.equal(made[1].terminated, true, '답한 뒤에도 끊음');
  Fake.reply = { ok: false };
  await assert.rejects(M.decodeFigmaInWorker('<x>', { timeoutMs: 500, WorkerCtor: Fake }), /못 읽/);
  const src = fs.readFileSync(path.join(ROOT, 'js/io/figma-clipboard-worker.js'), 'utf8');
  assert.match(src, /decodeFigmaClipboard/);
  assert.match(src, /figmaClipToFrames/);
});

/* ── 넷째 리뷰 그럴듯(지디 261127 · 수렴 뒤 작은 셋) ── */
test('P1 블럭 예산은 붙여넣기 전체 공용 — 50 프레임 × 2000 사각 → 블럭 ≤ BLOCK_MAX · blocksDropped', () => {
  const frames = Array.from({ length: 50 }, (_, i) => frame(i + 1));
  const rects = frames.flatMap((f, i) => Array.from({ length: 2000 }, (_, k) => rect(i * 2000 + k, f.guid)));
  /* TIME-ASSERTS-REST-01(지디 GO · 118) — 시간 대신 일 양: 걸음 = visible 읽기(노드마다 한 번) · 지은 블럭 = 사각 size 읽기(_leaf 는 예산 검사 뒤에만 읽음) */
  let steps = 0; const built = new Set();
  for (const n of [...frames, ...rects]) Object.defineProperty(n, 'visible', { get() { steps++; return true; } });
  for (const n of rects) { const sz = n.size; Object.defineProperty(n, 'size', { get() { built.add(n); return sz; } }); }   // 폭·높이 두 번 읽으니 사각 수로
  const r = M.figmaClipToFrames({ nodeChanges: [page, ...frames, ...rects] });
  assert.ok(M.BLOCK_MAX === 5000);
  assert.ok(steps <= 2 * (frames.length + rects.length), `걸음이 노드 수 수준 아님 — visible 읽기 ${steps}(노드 ${frames.length + rects.length})`);   // 옛 «2초 안»
  assert.ok(built.size <= M.BLOCK_MAX, `예산 넘어 블럭을 지음 — 사각 ${built.size} 개(예산 ${M.BLOCK_MAX})`);
  const total = r.frames.reduce((s, f) => s + f.children.length, 0);
  assert.equal(total, M.BLOCK_MAX);
  assert.equal(r.blocksDropped, 50 * 2000 - M.BLOCK_MAX);
});

test('P3 hasFigmaBlock — (figma) 뒤 base64 가 «fig-kiwi»(ZmlnLWtpd2) 로 시작할 때만', () => {
  assert.equal(M.hasFigmaBlock('<p>(figma)hello(/figma)</p>'), false, '글자만');
  assert.equal(M.hasFigmaBlock('<!--(figma)Zm9vYmFy(/figma)-->'), false, 'base64 지만 fig-kiwi 아님');
  assert.equal(M.hasFigmaBlock('<!--(figma)\n  ZmlnLWtpd2kAAAAA(/figma)-->'), true, '공백 건너 fig-kiwi');
  assert.equal(M.hasFigmaBlock(fs.readFileSync(path.join(ROOT, 'tests/unit/fixtures/figma-paste/clip-1-text.html'), 'utf8')), true, '실측');
});
