/* figma-clipboard-decode.test.mjs — 141 FIGMA-CLIPBOARD-PASTE-01 ② «덩어리 풀기»(js/io/figma-clipboard.js).
 * 픽스처 = 미카사 실측 클립보드 public.html 다섯(261126 · Figma 웹 ⌘C) 사본 · figmeta imageHashes 의 S3 서명 주소만 ""(해시 키는 남김).
 * D1 덩이 꼴: text/html 의 <!--(figma)…(/figma)--> base64 → «fig-kiwi» 8바이트 + u32 판 + 길이 붙은 덩이 둘(deflate 스키마 · zstd 메시지).
 * D2 ★첫 덩이 = kiwi 스키마(Grida 문서 «클립보드엔 스키마 없음»과 반대 · 실측 다섯 모두 스키마 동봉 → 박아 둔 스키마 없이 실려 온 것으로 읽는다).
 * D3 노드: 글·사각·그림(해시만)·프레임+자식·오토레이아웃(stackMode) 이 메시지에서 그대로 나온다.
 * D4 CSP(index.html script-src 에 'unsafe-eval' 없음): 해독기는 kiwi compileSchema(new Function)를 안 쓴다 · 결과는 compileSchema 와 같다(시험에서만 대조).
 * D5 (figma) 없거나 깨진 덩어리 → null(붙여넣기 길이 그대로 지나가게).
 * D6 픽스처 위생: amazonaws·X-Amz·Signature·token 0(base64 풀어서도).
 * 양성대조(실측은 커밋 메시지): 해독기 모듈이 없으면 전부 빨강 · _readValue 의 enum 갈래를 숫자 그대로 두면 D2·D3·D4 빨강(261126 실측 3 빨강).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const { mkTmpRoot } = createRequire(import.meta.url)('./_tmproot.js');
import { inflateSync } from '../../node_modules/fflate/esm/index.mjs';
import { decompress } from '../../node_modules/fzstd/esm/index.mjs';
import { decodeBinarySchema, compileSchema } from '../../node_modules/kiwi-schema/kiwi-esm.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const FX = path.join(ROOT, 'tests/unit/fixtures/figma-paste');
const CLIPS = ['clip-1-text', 'clip-2-rect', 'clip-3-image', 'clip-4-frame', 'clip-5-autolayout'];
const html = (c) => fs.readFileSync(path.join(FX, c + '.html'), 'utf8');
const MOD = path.join(ROOT, 'js/io/figma-clipboard.js');
/* js/*.js 는 루트 type:commonjs 라 Node 가 ESM 으로 못 읽는다 — 임시 우산(type:module)에 복사 · node_modules 상대 경로는 절대 file: URL 로 */
let _mod;
const load = () => (_mod ||= (async () => {
  const tmp = mkTmpRoot('gd-figclip-');
  fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
  const f = path.join(tmp, 'figma-clipboard.js');
  fs.writeFileSync(f, fs.readFileSync(MOD, 'utf8').replace(/'\.\.\/\.\.\/node_modules\/([^']+)'/g, (_, r) => `'${pathToFileURL(path.join(ROOT, 'node_modules', r)).href}'`));
  return import(pathToFileURL(f).href);
})());

test('D1 덩이 꼴 — fig-kiwi · 판 101 · 덩이 둘(deflate · zstd)', async () => {
  const { extractFigmaBuffer, splitFigKiwi } = await load();
  for (const c of CLIPS) {
    const buf = extractFigmaBuffer(html(c));
    assert.ok(buf instanceof Uint8Array && buf.length > 1000, c);
    const k = splitFigKiwi(buf);
    assert.equal(k.version, 101, c);
    assert.deepEqual(k.chunks.map((x) => x.codec), ['deflate', 'zstd'], c);
  }
});

test('D2 ★첫 덩이 = kiwi 스키마(Message · NodeChange 정의가 실려 옴)', async () => {
  const { decodeFigmaClipboard } = await load();
  for (const c of CLIPS) {
    const r = decodeFigmaClipboard(html(c));
    const names = new Set(r.schema.definitions.map((d) => d.name));
    assert.ok(names.has('Message') && names.has('NodeChange'), c);
    assert.equal(r.message.type, 'NODE_CHANGES', c);
  }
});

const nodes = (r) => r.message.nodeChanges.filter((n) => n.type !== 'DOCUMENT' && n.type !== 'CANVAS');

test('D3 노드 — 글·사각·그림(해시만)·프레임+자식·오토레이아웃', async () => {
  const { decodeFigmaClipboard } = await load();
  const [t] = nodes(decodeFigmaClipboard(html('clip-1-text')));
  assert.equal(t.type, 'TEXT');
  assert.equal(t.textData.characters, '붙여넣기 글 Hello');
  const [rc] = nodes(decodeFigmaClipboard(html('clip-2-rect')));
  assert.equal(rc.type, 'ROUNDED_RECTANGLE');
  const [im] = nodes(decodeFigmaClipboard(html('clip-3-image')));
  const ip = im.fillPaints.find((p) => p.type === 'IMAGE');
  assert.ok(ip && ip.image && ip.image.hash instanceof Uint8Array && ip.image.hash.length === 20, '그림 칠 = 20바이트 해시');
  const r3 = decodeFigmaClipboard(html('clip-3-image'));
  assert.ok(!(r3.message.blobs || []).some((b) => b.bytes && b.bytes.length > 2000), '그림 바이트는 클립보드에 없다(실측)');
  assert.deepEqual(nodes(decodeFigmaClipboard(html('clip-4-frame'))).map((n) => n.type).sort(), ['FRAME', 'ROUNDED_RECTANGLE']);
  const al = nodes(decodeFigmaClipboard(html('clip-5-autolayout')));
  const fr = al.find((n) => n.type === 'FRAME');
  assert.equal(fr.stackMode, 'HORIZONTAL');
  assert.equal(fr.stackSpacing, 10);
  assert.ok(al.some((n) => n.type === 'TEXT' && n.textData.characters === '오토레이아웃 Item'));
});

test('D4 CSP — eval 없이 푼다 · 결과 = kiwi compileSchema 와 같음', async () => {
  const src = fs.readFileSync(MOD, 'utf8');
  assert.ok(!/compileSchema|new Function|\beval\s*\(/.test(src), '해독기에 compileSchema/new Function/eval 0');
  const csp = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/Content-Security-Policy" content="([^"]+)"/)[1];
  assert.ok(!/unsafe-eval/.test(csp), '전제: CSP 가 eval 을 막는다(풀리면 이 단언을 다시 본다)');
  const { decodeFigmaClipboard, extractFigmaBuffer, splitFigKiwi } = await load();
  const norm = (m) => JSON.stringify(m, (k, v) => (v instanceof Uint8Array ? Array.from(v) : v));
  for (const c of CLIPS) {
    const k = splitFigKiwi(extractFigmaBuffer(html(c)));
    const oracle = compileSchema(decodeBinarySchema(inflateSync(k.chunks[0].bytes))).decodeMessage(decompress(k.chunks[1].bytes));
    assert.equal(norm(decodeFigmaClipboard(html(c)).message), norm(oracle), c);
  }
});

test('D5 (figma) 없음 · 깨짐 → null', async () => {
  const { decodeFigmaClipboard, extractFigmaBuffer } = await load();
  assert.equal(extractFigmaBuffer('<p>그냥 글</p>'), null);
  assert.equal(decodeFigmaClipboard('<p>그냥 글</p>'), null);
  assert.equal(decodeFigmaClipboard(''), null);
  assert.equal(decodeFigmaClipboard(null), null);
  assert.equal(decodeFigmaClipboard('<!--(figma)Zm9vYmFy(/figma)-->'), null, '표식 아님');
  const cut = html('clip-1-text').replace(/\(figma\)([A-Za-z0-9+/=\s]{200})[A-Za-z0-9+/=\s]*\(\/figma\)/, '(figma)$1(/figma)');
  assert.equal(decodeFigmaClipboard(cut), null, '잘린 덩어리');
});

test('D6 픽스처 위생 — 서명 주소·토큰 0(base64 풀어서도)', () => {
  for (const c of CLIPS) {
    const h = html(c);
    const dec = [...h.matchAll(/\((?:figmeta|figma)\)([\s\S]*?)\(\/(?:figmeta|figma)\)/g)].map((m) => Buffer.from(m[1], 'base64').toString('latin1')).join('');
    for (const s of [h, dec]) assert.ok(!/amazonaws|X-Amz|Signature|token/i.test(s), c);
  }
});
