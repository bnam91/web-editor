/* dstd-base-cycle — P4 바탕 고리(js/dstd/apply.js) 경계 · U5 꼴
 * C1 js/props/** 안 'dstd/' import 0(props → dstd 거꾸로 = 순환)
 * C2 _panel-frame.js 는 dstd 를 import 하지 않고 globalThis.dstdApply?.( 한 줄로만 부름
 * C3 apply.js FAMILY = 켠 묶음 장부대로(261228 chart 켬 · sticker 켬 = 합친 머리 · 261229 frame·card 켬 = 9/9 · 현빈)
 * 양성대조: C3 은 FAMILY 글에서 true 를 찾는 같은 자로 «text: true» 꼴 문자열을 빨강으로 가름 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []));
const IMP = /(?:import\s[^;]*?from\s*|import\s*\(\s*|import\s+|export\s[^;]*?from\s*)['"`][^'"`]*dstd\//;   /* re-export 덧(U403 탑 261227 · PD1 합침) */
const famOf = (src) => { const m = src.match(/export const FAMILY = \{([^}]*)\}/); return m && [...m[1].matchAll(/(\w+)\s*:\s*(\w+)/g)].map((x) => [x[1], x[2]]); };

test('C1 js/props 안 dstd/ import 0', () => {
  const hit = walk(path.join(ROOT, 'js', 'props')).filter((f) => IMP.test(fs.readFileSync(f, 'utf8')));
  assert.deepEqual(hit.map((f) => path.relative(ROOT, f)), []);
  assert.ok(IMP.test("import { x } from '../dstd/asm.js';"), '양성대조: 자가 import 를 잡아야 함');
  assert.ok(IMP.test("import { FAMILY, FAMILY_SEL } from '../dstd/apply.js';"), '양성대조: 43cfc34db 꼴(_helpers:1 · G3 41dd5cb68 부트 순환 TDZ)');
  assert.ok(IMP.test("export { FAMILY } from '../dstd/apply.js';"), '양성대조: re-export 도 순환');
  assert.ok(IMP.test("const m = await import('../dstd/apply.js');"), '양성대조: 동적 import');
});

test('C2 _panel-frame.js 는 dstd import 0 · 부름 한 줄', () => {
  const s = fs.readFileSync(path.join(ROOT, 'js', 'props', '_panel-frame.js'), 'utf8');
  assert.ok(!IMP.test(s));
  assert.equal(s.split('globalThis.dstdApply?.(propPanel, block, sections);').length - 1, 1);
});

test('C3 apply.js FAMILY = 켠 묶음 장부대로(파일럿 글·에셋·도형 + chart·next·misc · 현빈 261228 «전부 켬» + sticker · 현빈 261228 hy-19 · 합친 머리 · ds-msg/FAMILY-ON-0916.md · 묶음 켤 때마다 이 줄 같이)', () => {
  const F = famOf(fs.readFileSync(path.join(ROOT, 'js', 'dstd', 'apply.js'), 'utf8'));
  assert.ok(F && F.length > 0, 'FAMILY 를 못 찾음');
  assert.deepEqual(F.filter(([, v]) => v === 'true').map(([k]) => k).sort(), ['asset', 'card', 'chart', 'frame', 'misc', 'next', 'shape', 'sticker', 'text']);
  assert.deepEqual(F.filter(([, v]) => v !== 'true').map(([k]) => k).sort(), []);
  assert.deepEqual(famOf('export const FAMILY = { text: true };').filter(([, v]) => v !== 'false'), [['text', 'true']], '양성대조');
});
