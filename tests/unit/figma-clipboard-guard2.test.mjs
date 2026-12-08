/* figma-clipboard-guard2.test.mjs — 141 재리뷰(86830d628 · 지디 261127) 남은 확정 다섯 + 그럴듯 — «공격 입력»을 실제로 돌려 시간·메모리로 잰다.
 * Z1 zstd 프레임 폭탄 ①: 12바이트 프레임 셋이 저마다 «내용 64MB» 선언(빈 마지막 블럭) → null · arrayBuffers 증가 < 32MB · 프레임 1개만 허용
 * Z2 zstd 프레임 폭탄 ②: 9바이트 프레임 셋(창 64MB · 크기 없음 · 빈 블럭) → null · 증가 < 32MB
 * Z3 [음성] 실측 픽스처(프레임 1개)는 그대로 풀림
 * T1 트리 걷기 지수: 같은 guid 를 층마다 4 노드가 나눠 가진 13층(4^13 ≈ 6천7백만 걸음) → 1초 안 · 걸음 = 노드 수 수준
 * R1 정규식 이차: «(figma)» 15만 번 + 닫힘 없음(≈1MB) → hasFigmaBlock·extractFigmaBuffer 1초 안 false/null · [음성] 정상 꼴은 참
 * O1 객체 부풀림: 빈 메시지 배열 250만(1바이트씩) → null · 2초 안 · VALUE_MAX 이름
 * P1 __proto__: 필드 이름 «__proto__» → 결과의 «제 값»(원형 안 바뀜) · 정의 이름 «constructor»/«__proto__» → 모르는 꼴(Object 함수로 안 샘)
 * W1 글꼴 스타일 «Constructor»·정렬 «constructor» → 굵기 400 · 정렬 없음(함수 문자열 안 샘)
 * B1 base64 상한 = MAX_B64 ≤ 48MB(덩이 둘 × 16MB 의 base64 + 여유) — 256MB → atob 중 ~600MB 막기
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
const tmp = mkTmpRoot('gd-figguard2-');
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
fs.writeFileSync(path.join(tmp, 'figma-clipboard.js'), fs.readFileSync(MOD, 'utf8').replace(/'\.\.\/\.\.\/node_modules\/([^']+)'/g, (_, r) => `'${pathToFileURL(path.join(ROOT, 'node_modules', r)).href}'`));
const M = await import(pathToFileURL(path.join(tmp, 'figma-clipboard.js')).href);

const u32 = (n) => { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, n, true); return b; };
const cat = (...a) => { const o = new Uint8Array(a.reduce((s, x) => s + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const figKiwi = (...chunks) => cat(new TextEncoder().encode('fig-kiwi'), u32(101), ...chunks.flatMap((c) => [u32(c.length), c]));
const html = (bytes) => `<span data-buffer="<!--(figma)${Buffer.from(bytes).toString('base64')}(/figma)-->"></span>`;
const varu = (n) => { const o = []; do { let b = n & 127; n = Math.floor(n / 128); if (n) b |= 128; o.push(b); } while (n); return Uint8Array.from(o); };
const SCH = deflateSync(encodeBinarySchema(parseSchema('message Message { uint a = 1; }')));
const abGrow = (fn) => { global.gc?.(); const a = process.memoryUsage().arrayBuffers; const t = Date.now(); const r = fn(); return { r, mb: (process.memoryUsage().arrayBuffers - a) / 1048576, ms: Date.now() - t }; };

test('Z1 zstd «내용 64MB» 선언 프레임 셋 → null · 메모리 안 늘음', () => {
  const f = Uint8Array.from([0x28, 0xb5, 0x2f, 0xfd, 0xa0, 0x00, 0x00, 0x00, 0x04, 0x01, 0x00, 0x00]);   // 단일 구간 · FCS 4바이트 = 64MB · 마지막 raw 0
  const { r, mb } = abGrow(() => M.decodeFigmaClipboard(html(figKiwi(SCH, cat(f, f, f)))));
  assert.equal(r, null);
  assert.ok(mb < 32, `arrayBuffers +${mb.toFixed(0)}MB`);
});

test('Z2 zstd 9바이트 프레임 셋(창 64MB) → null · 메모리 안 늘음', () => {
  const f = Uint8Array.from([0x28, 0xb5, 0x2f, 0xfd, 0x00, 0x80, 0x01, 0x00, 0x00]);   // 창 서술자 0x80 = 2^26 · 마지막 raw 0
  const { r, mb } = abGrow(() => M.decodeFigmaClipboard(html(figKiwi(SCH, cat(f, f, f)))));
  assert.equal(r, null);
  assert.ok(mb < 32, `arrayBuffers +${mb.toFixed(0)}MB`);
});

test('Z3 [음성] 실측 픽스처(zstd 프레임 1개) 그대로', () => {
  const r = M.decodeFigmaClipboard(fs.readFileSync(path.join(ROOT, 'tests/unit/fixtures/figma-paste/clip-5-autolayout.html'), 'utf8'));
  assert.ok(r && r.message.nodeChanges.length === 5);
});

test('T1 같은 guid 겹친 13층 × 4 → 걸음 = 노드 수 수준(시간 대신 걸음 수)', () => {
  const page = { type: 'CANVAS', guid: { sessionID: 0, localID: 1 } };
  const nodes = [page];
  let parent = page.guid;
  for (let d = 0; d < 13; d++) {
    const g = { sessionID: 5, localID: d };
    for (let k = 0; k < 4; k++) nodes.push({ type: 'FRAME', guid: g, parentIndex: { guid: parent, position: String(k) }, size: { x: 1, y: 1 }, transform: { m02: 0, m12: 0 } });
    parent = g;
  }
  nodes.push({ type: 'RECTANGLE', guid: { sessionID: 6, localID: 1 }, parentIndex: { guid: parent, position: '!' }, size: { x: 1, y: 1 }, transform: { m02: 0, m12: 0 } });
  /* TIME-ASSERTS-REST-01 — 걸음 = visible 읽기 수 · 지킴 없으면 4^13 ≈ 6천7백만 → 10만에서 끊어 빨강(멈추지 않게) */
  let steps = 0; for (const n of nodes) Object.defineProperty(n, 'visible', { get() { if (++steps > 100000) throw new Error('걸음 10만 넘음'); return true; } });
  let r; try { r = M.figmaClipToFrames({ nodeChanges: nodes }); } catch (e) { r = e; }
  assert.ok(steps <= 10 * nodes.length, `노드마다 한 번이 아님 — visible 읽기 ${steps}${steps > 100000 ? '+(끊음)' : ''} · 노드 ${nodes.length}`);   // 옛 «1초 안»
  assert.ok(r.frames.length >= 1);
});

test('R1 «(figma)» 15만 + 닫힘 없음 → 긴 글에 정규식 0 번 false/null · [음성] 정상 꼴 참', () => {
  const evil = '(figma)'.repeat(150000);
  /* TIME-ASSERTS-REST-01 — 시간 대신 호출 수: 1MB 글에 정규식 exec(test·match·replace 가 부름) 0 번 = indexOf 두 번 길(옛 [\s\S]*? 는 이차) */
  const ex = RegExp.prototype.exec; let longExec = 0;
  RegExp.prototype.exec = function (str) { if (String(str).length > 1000) { longExec++; throw new Error('긴 글 정규식'); } return ex.call(this, str); };   // 세고 끊음(이차 정규식이 멈추지 않게)
  let hb, eb; try { hb = M.hasFigmaBlock(evil); eb = M.extractFigmaBuffer(evil); } catch { /* longExec 로 단언 */ } finally { RegExp.prototype.exec = ex; }
  assert.equal(longExec, 0, `1MB 글에 정규식 ${longExec} 번`);   // 옛 «1초 안»
  assert.equal(hb, false);
  assert.equal(eb, null);
  assert.equal(M.hasFigmaBlock('<!--(figma)ZmlnLWtpd2k=(/figma)-->'), true);   // 넷째 리뷰 P3 뒤 = fig-kiwi 머리여야 참
  assert.deepEqual(Array.from(M.extractFigmaBuffer('<!--(figma)QUJD(/figma)-->')), [65, 66, 67]);
  const src = fs.readFileSync(path.join(ROOT, 'js/editor.js'), 'utf8');
  assert.ok(!/\[\\s\\S\]\*\?\\\(\\\/figma/.test(src), 'editor.js 도 정규식 대신 hasFigmaBlock');
  assert.match(src, /_figClip\.hasFigmaBlock\(html\)/);
});

test('O1 빈 메시지 250만 → null · 값 예산에서 멈춤(시간 대신 읽은 수)', () => {
  const sch = deflateSync(encodeBinarySchema(parseSchema('message E { uint x = 1; } message Message { E[] a = 1; }')));
  const n = 2500000;
  const body = new Uint8Array(n); // 원소마다 0(바로 끝) 1바이트
  const msg = deflateSync(cat(varu(1), varu(n), body, varu(0)));
  const h = html(figKiwi(sch, msg));
  /* TIME-ASSERTS-REST-01 — 원소마다 readVarUint 1(끝 0) · 예산이면 ≈ VALUE_MAX · 다 읽으면 250만 · 여유 1000 = 스키마 해독 몫 */
  const rv = ByteBuffer.prototype.readVarUint; let reads = 0;
  ByteBuffer.prototype.readVarUint = function () { reads++; return rv.call(this); };
  let r; try { r = M.decodeFigmaClipboard(h); } finally { ByteBuffer.prototype.readVarUint = rv; }
  assert.ok(M.VALUE_MAX > 0 && M.VALUE_MAX <= 1000000);
  assert.ok(reads > M.VALUE_MAX / 2, `[전제] 해독이 같은 ByteBuffer 를 씀 — reads ${reads}`);
  assert.ok(reads <= M.VALUE_MAX + 1000, `값 예산에서 안 멈춤 — readVarUint ${reads} 번(예산 ${M.VALUE_MAX})`);   // 옛 «2초 안»
  assert.equal(r, null);
});

test('P1 __proto__ · constructor 이름 → 원형 안 바뀜 · 모르는 꼴', () => {
  const bad = { package: null, definitions: [{ name: 'Message', kind: 'MESSAGE', fields: [{ name: '__proto__', type: 'uint', isArray: false, isDeprecated: false, value: 1 }] }] };
  const r = M.decodeFigmaClipboard(html(figKiwi(deflateSync(encodeBinarySchema(bad)), deflateSync(cat(varu(1), varu(7), varu(0))))));
  assert.ok(r, '풀림');
  assert.ok(Object.hasOwn(r.message, '__proto__') && r.message.__proto__ === 7, '제 값으로');
  assert.equal(({}).polluted, undefined);
  /* 바이너리 스키마는 꼴을 «정의 번호»로 적는다 → 위험한 건 정의 «이름» 자체가 __proto__ · constructor 인 것(이름표에 원형 덮기) */
  const names = { package: null, definitions: [
    { name: '__proto__', kind: 'STRUCT', fields: [{ name: 'x', type: 'uint', isArray: false, isDeprecated: false, value: 1 }] },
    { name: 'constructor', kind: 'STRUCT', fields: [{ name: 'y', type: 'uint', isArray: false, isDeprecated: false, value: 1 }] },
    { name: 'Message', kind: 'MESSAGE', fields: [{ name: 'p', type: '__proto__', isArray: false, isDeprecated: false, value: 1 }, { name: 'c', type: 'constructor', isArray: false, isDeprecated: false, value: 2 }] }] };
  const r2 = M.decodeFigmaClipboard(html(figKiwi(deflateSync(encodeBinarySchema(names)), deflateSync(cat(varu(1), varu(5), varu(2), varu(6), varu(0))))));
  assert.ok(r2, '이름이 __proto__·constructor 인 정의도 제 정의로 풀림');
  assert.deepEqual(JSON.parse(JSON.stringify(r2.message)), { p: { x: 5 }, c: { y: 6 } });
});

test('W1 글꼴 스타일 «Constructor» · 정렬 «constructor» → 굵기 400 · 정렬 없음', () => {
  const page = { type: 'CANVAS', guid: { sessionID: 0, localID: 1 } };
  const t = { type: 'TEXT', guid: { sessionID: 1, localID: 2 }, parentIndex: { guid: page.guid, position: '!' }, size: { x: 10, y: 10 }, transform: { m02: 0, m12: 0 }, textData: { characters: '가' }, fontName: { family: 'Inter', style: 'Constructor' }, textAlignHorizontal: 'constructor' };
  const s = M.figmaClipToFrames({ nodeChanges: [page, t] }).frames[0].children[0].style;
  assert.equal(s.fontWeight, 400);
  assert.equal(s.textAlign, undefined);
});

test('B1 base64 상한 ≤ 48MB', () => {
  assert.ok(M.MAX_B64 <= 48 * 1024 * 1024, String(M.MAX_B64));
  /* TIME-ASSERTS-REST-01 — 시간 대신 호출 수: 상한 넘으면 atob(~600MB 잡던 곳) 0 번 */
  const ab = globalThis.atob; let atobs = 0;
  globalThis.atob = (x) => { atobs++; return ab(x); };
  let r; try { r = M.extractFigmaBuffer('(figma)' + 'A'.repeat(M.MAX_B64 + 4) + '(/figma)'); } finally { globalThis.atob = ab; }
  assert.equal(atobs, 0, `상한 넘은 base64 를 atob ${atobs} 번`);   // 옛 «2초 안»
  assert.equal(r, null);
});
