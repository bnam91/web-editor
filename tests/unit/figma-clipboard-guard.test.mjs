/* figma-clipboard-guard.test.mjs — 141 보안 독립 리뷰 넷(대성 261127 · 지디) · js/io/figma-clipboard.js 가 «남이 만든 클립보드»를 견디는가.
 * G1 ① 노드 값 거르기: 글꼴 이름 = 글자·숫자·빈칸·-_ 만(악성 «x'><img…» → 빠짐) · 크기·자간·줄높이 = 유한 숫자·범위 · 자리·폭 = 유한
 * G2 ② 압축 폭탄: deflate 덩이가 상한(64MB) 넘게 풀리면 null(풀다가 멈춤) · zstd 머리의 창/내용 크기가 상한 넘으면 null(풀기 전) · 입력 덩이 상한
 * G3 ③ 스키마 폭탄: 배열 길이 > 남은 바이트 → null · 필드 0 STRUCT 를 담은 스키마 → null · 자기 재귀 STRUCT → null(지킴)
 * G4 그럴듯 ⑴: 자식 10만 개 → 던지지 않음 · 섹션당 자식 상한(LEAF_MAX) · 넘친 수 = skipped
 * (④ editor.js «(figma) 꼴 + 해독 성공 때만 잡기» = DOM figma-clipboard-paste FP9·FP10 · 그럴듯 ⑵ data-name = 0.9.13 FIGMA-IMPORT-STYLE-INJECTION-01 DOM FI3)
 * 양성대조(261127 실측): ③ 두 지킴(_readField «남은 바이트» · _index «필드 0 STRUCT»)은 서로 겹친다 — 하나만 빼면 G3 초록 · 둘 다 빼면 G3 40초 넘게 멈춤(빨강).
 *   G3a·G3c 는 지킴(지킴 없이도 던져서 null) · G3b 가 진짜 멈춤 재현.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { deflateSync } from '../../node_modules/fflate/esm/index.mjs';
import { parseSchema, encodeBinarySchema } from '../../node_modules/kiwi-schema/kiwi-esm.js';
import { Inflate } from '../../node_modules/fflate/esm/browser.js';   // figma-clipboard.js 가 쓰는 그 모듈(같은 파일 URL)
const { mkTmpRoot } = createRequire(import.meta.url)('./_tmproot.js');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const MOD = path.join(ROOT, 'js/io/figma-clipboard.js');
const tmp = mkTmpRoot('gd-figguard-');
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
fs.writeFileSync(path.join(tmp, 'figma-clipboard.js'), fs.readFileSync(MOD, 'utf8').replace(/'\.\.\/\.\.\/node_modules\/([^']+)'/g, (_, r) => `'${pathToFileURL(path.join(ROOT, 'node_modules', r)).href}'`));
const M = await import(pathToFileURL(path.join(tmp, 'figma-clipboard.js')).href);

const u32 = (n) => { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, n, true); return b; };
const cat = (...a) => { const o = new Uint8Array(a.reduce((s, x) => s + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const figKiwi = (...chunks) => cat(new TextEncoder().encode('fig-kiwi'), u32(101), ...chunks.flatMap((c) => [u32(c.length), c]));
const html = (bytes) => `<span data-buffer="<!--(figma)${Buffer.from(bytes).toString('base64')}(/figma)-->"></span>`;
const varu = (n) => { const o = []; do { let b = n & 127; n = Math.floor(n / 128); if (n) b |= 128; o.push(b); } while (n); return Uint8Array.from(o); };
const schemaChunk = (src) => deflateSync(encodeBinarySchema(parseSchema(src)));
/* TIME-ASSERTS-REST-01 — 시간 대신 일 양: fn 동안 푼 덩이 수(Inflate 개수)·풀어낸 바이트 */
const inflateWork = (fn) => {
  const ip = Inflate.prototype.push, seen = new Set(); let out = 0;
  Inflate.prototype.push = function (c, f) { if (!seen.has(this)) { seen.add(this); const od = this.ondata; this.ondata = (d, fin) => { out += d.length; return od(d, fin); }; } return ip.call(this, c, f); };
  try { return { r: fn(), chunks: seen.size, out }; } finally { Inflate.prototype.push = ip; }
};

test('G1 노드 값 거르기 — 글꼴 허용 문자 · 숫자 유한·범위', () => {
  const page = { type: 'CANVAS', guid: { sessionID: 0, localID: 1 } };
  const t = (o) => ({ type: 'TEXT', guid: { sessionID: 1, localID: 2 }, parentIndex: { guid: page.guid, position: '!' }, size: { x: 10, y: 10 }, transform: { m02: 0, m12: 0 }, textData: { characters: '가' }, ...o });
  const run = (o) => M.figmaClipToFrames({ nodeChanges: [page, t(o)], clipboardSelectionRegions: [{ nodes: [{ sessionID: 1, localID: 2 }] }] }).frames[0].children[0].style;
  const s1 = run({ fontName: { family: "x'><img src=x onerror=window.__pwn=1>", style: 'Regular' }, fontSize: 12 });
  assert.equal(s1.fontFamily, undefined, '악성 글꼴 이름 = 안 씀');
  assert.equal(run({ fontName: { family: 'Noto Sans KR' } }).fontFamily, 'Noto Sans KR');
  const s2 = run({ fontSize: Infinity, letterSpacing: { units: 'PIXELS', value: 1e9 }, lineHeight: { units: 'PERCENT', value: NaN } });
  assert.equal(s2.fontSize, 16, '유한 아님 → 기본');
  assert.equal(s2.letterSpacing, undefined, '범위 밖 자간 = 안 씀');
  assert.equal(s2.lineHeight, undefined);
  const c = M.figmaClipToFrames({ nodeChanges: [page, t({ size: { x: NaN, y: 1e12 }, transform: { m02: Infinity, m12: 0 } })], clipboardSelectionRegions: [{ nodes: [{ sessionID: 1, localID: 2 }] }] }).frames[0];
  for (const v of [c.width, c.children[0].x, c.children[0].width, c.children[0].height]) assert.ok(Number.isFinite(v) && Math.abs(v) <= 100000, String(v));
});

test('G2 압축 폭탄 — deflate 상한 넘으면 null · zstd 머리 큰 창 null · 큰 입력 null', () => {
  const bomb = deflateSync(new Uint8Array(80 * 1024 * 1024), { level: 9 });   // 80MB 0 → ~80KB
  assert.ok(bomb.length < 200000);
  const sch = schemaChunk('message Message { uint a = 1; }');
  const h = html(figKiwi(sch, bomb));
  const w = inflateWork(() => M.decodeFigmaClipboard(h));
  assert.ok(w.out <= M.MAX_CHUNK_OUT + 8 * 1024 * 1024, `상한에서 안 멈춤 — 풀어낸 ${(w.out / 1048576).toFixed(1)}MB(상한 ${M.MAX_CHUNK_OUT / 1048576}MB · 한 걸음 ≤ ~4MB)`);   // 옛 «5초 안»
  assert.equal(w.r, null, '메시지 덩이 80MB = 상한 넘음');
  // zstd 머리: FHD 0 · 창 서술자 0x88 → 창 = 2^(10+17) = 128MB(상한 64MB 넘음 · fzstd 는 그만큼 먼저 잡는다) · 마지막 raw 블럭 1바이트(0 = 메시지 끝)
  const zHead = Uint8Array.from([0x28, 0xb5, 0x2f, 0xfd, 0x00, 0x88, 0x09, 0x00, 0x00, 0x00]);
  assert.equal(M.decodeFigmaClipboard(html(figKiwi(sch, zHead))), null, '큰 창 zstd = 풀기 전 거절');
  assert.equal(M.splitFigKiwi.length >= 1, true);
  assert.ok(M.MAX_CHUNK_IN && M.MAX_CHUNK_OUT, '상한을 이름으로 드러냄');
});

test('G3 스키마 폭탄 — 배열 길이 > 남은 바이트 · 필드 0 STRUCT · 자기 재귀 STRUCT', () => {
  const msgA = deflateSync(cat(varu(1), varu(1e6), new Uint8Array(8), varu(0)));
  assert.equal(M.decodeFigmaClipboard(html(figKiwi(schemaChunk('message Message { uint[] a = 1; }'), msgA))), null, 'G3a 길이 > 남은 바이트');
  const g3b = inflateWork(() => M.decodeFigmaClipboard(html(figKiwi(schemaChunk('struct E { } message Message { E[] a = 1; }'), deflateSync(cat(varu(1), varu(1e6), varu(0)))))));
  assert.equal(g3b.chunks, 1, `G3b 스키마에서 거절 — 메시지 덩이(원소 100만)는 풀지도 않음 · 푼 덩이 ${g3b.chunks}`);   // 옛 «3초 안»
  assert.equal(g3b.r, null, 'G3b 필드 0 STRUCT');
  /* parseSchema 는 자기 재귀를 거절하므로(정직한 쓰개) 정의를 손으로 짜 바이너리로 — 남이 만든 바이트는 그 검사를 안 거친다 */
  const rec = deflateSync(encodeBinarySchema({ package: null, definitions: [
    { name: 'S', kind: 'STRUCT', fields: [{ name: 's', type: 'S', isArray: false, isDeprecated: false, value: 1 }] },
    { name: 'Message', kind: 'MESSAGE', fields: [{ name: 'a', type: 'S', isArray: false, isDeprecated: false, value: 1 }] }] }));
  assert.equal(M.decodeFigmaClipboard(html(figKiwi(rec, deflateSync(cat(varu(1), varu(0)))))), null, 'G3c 자기 재귀');
  const ok = M.decodeFigmaClipboard(html(figKiwi(schemaChunk('message Message { uint[] a = 1; }'), deflateSync(cat(varu(1), varu(3), varu(7), varu(8), varu(9), varu(0))))));
  assert.deepEqual({ ...ok?.message }, { a: [7, 8, 9] }, '[음성] 정상 배열(결과는 원형 없는 객체 · 141 재리뷰)');
});

test('G4 자식 10만 개 → 던지지 않음 · 상한 · skipped', () => {
  const page = { type: 'CANVAS', guid: { sessionID: 0, localID: 1 } };
  const fr = { type: 'FRAME', name: 'Big', guid: { sessionID: 1, localID: 1 }, parentIndex: { guid: page.guid, position: '!' }, size: { x: 100, y: 100 }, transform: { m02: 0, m12: 0 } };
  const kids = Array.from({ length: 100000 }, (_, i) => ({ type: 'RECTANGLE', guid: { sessionID: 2, localID: i }, parentIndex: { guid: fr.guid, position: String(i).padStart(6, '0') }, size: { x: 1, y: 1 }, transform: { m02: 0, m12: i } }));
  const r = M.figmaClipToFrames({ nodeChanges: [page, fr, ...kids], clipboardSelectionRegions: [{ nodes: [fr.guid] }] });
  assert.ok(M.LEAF_MAX > 0 && r.frames[0].children.length === M.LEAF_MAX, String(r.frames[0].children.length));
  assert.equal(r.skipped, 100000 - M.LEAF_MAX);
});
