/* dstd-gen — tools/dstd-gen.mjs 가 만든 묶음 파일(js/dstd/bridge/* · exceptions/*) 경계
 * G1 대본 두 번 = 묶음 파일 바이트 같음(조사 폴더 없으면 건너뜀)
 * G2 묶음끼리 블럭 겹침 0
 * G3 첫 판 묶음(bridge.js 가 합치는 것)에 next 블럭(ng·ngc·82·83·56·표 칸·행) 0 · bridge.js 는 next 를 안 합침
 * G4 다리·dim 열쇠 rid 가 sections.js 그 절에 다 있음 · 양성대조: 없는 rid 하나 넣은 가짜 → 빨강 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { generate, write, BUNDLES } from '../../tools/dstd-gen.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
const D = path.join(ROOT, 'js', 'dstd');
const evalDefault = (src) => new Function(src.replace(/^\s*export default\s+/m, 'return '))();
const load = (dir, n) => evalDefault(fs.readFileSync(path.join(D, dir, `${n}.js`), 'utf8'));
// 묶음 블럭 목록 = 옛 blocks ∪ byBlock[].blocks|blk|block(쉼표 '70,71' 쪼갬) · 묶음 안 겹침은 한 번
const blocksOf = (b) => [...new Set([...(b.blocks || []), ...(b.byBlock || []).flatMap((e) => [...(e.blocks || []), ...[e.blk, e.block].filter(Boolean).flatMap((v) => String(v).split(',').map((x) => x.trim()))])])];
const NEXT = ['ng', 'ngc', '82', '83', '56', 'x:showTableCellProperties', 'x:showRowProperties'];
const SURVEY = path.join(os.homedir(), 'rp-serve', 'catalog', 'docs', 'dstd', 'g1.json');

const ridMiss = (sections, bundle, exc) => {
  const miss = [];
  const has = (sec, key) => {
    const rows = sections[`section-${sec}@main`]?.rows || [];
    const rid = key.split(':')[0];
    return rows.some((r) => r.rid === rid || (r.rid && rid.startsWith(r.rid + '-') && /^\d+$/.test(rid.slice(r.rid.length + 1))));
  };
  for (const [sec, m] of Object.entries(bundle.sec || {})) for (const k of Object.keys(m)) if (!has(sec, k)) miss.push(`${sec} ${k}`);
  for (const [sec, x] of Object.entries(exc || {})) for (const k of Object.keys(x.dim || {})) if (!has(sec, k)) miss.push(`${sec} dim ${k}`);
  return miss;
};

test('G1 대본 두 번 = 묶음 파일 바이트 같음', { skip: !fs.existsSync(SURVEY) && '조사 폴더 없음' }, () => {
  const a = fs.mkdtempSync(path.join(os.tmpdir(), 'dstd-gen-a-')), b = fs.mkdtempSync(path.join(os.tmpdir(), 'dstd-gen-b-'));
  const fa = write(generate(), a), fb = write(generate(), b);
  assert.equal(fa.length, fb.length);
  fa.forEach((f, i) => assert.ok(fs.readFileSync(f).equals(fs.readFileSync(fb[i])), path.relative(a, f)));
  assert.ok(fa.length >= BUNDLES.length * 2, '묶음 파일 수');
});

test('G2 묶음끼리 블럭 겹침 0', () => {
  const seen = {};
  for (const n of BUNDLES) for (const id of blocksOf(load('bridge', n))) { assert.equal(seen[id], undefined, `${id} = ${seen[id]} · ${n}`); seen[id] = n; }
  assert.ok(Object.keys(seen).length > 0);
});

test('G3 첫 판 묶음에 next 블럭 0', () => {
  const gate = fs.readFileSync(path.join(D, 'bridge.js'), 'utf8');
  const first = [...gate.matchAll(/from '\.\/bridge\/([a-z]+)\.js'/g)].map((m) => m[1]);
  assert.ok(first.length > 0 && !first.includes('next'), first.join(','));
  for (const n of first) assert.deepEqual(blocksOf(load('bridge', n)).filter((b) => NEXT.includes(b)), [], n);
  assert.deepEqual(NEXT.filter((b) => !blocksOf(load('bridge', 'next')).includes(b)), [], 'next 묶음에 다 있음');
});

test('G4 다리·dim 열쇠 rid 가 sections.js 에 다 있음(+ 양성대조)', () => {
  const S = evalDefault(fs.readFileSync(path.join(D, 'sections.js'), 'utf8'));
  for (const n of BUNDLES) assert.deepEqual(ridMiss(S, load('bridge', n), load('exceptions', n)), [], n);
  const fake = { sec: { position: { 'position:0-0': '{p}-x-number', 'no-such-rid:0-0': '{p}-y' } } };
  assert.deepEqual(ridMiss(S, fake, {}), ['position no-such-rid:0-0'], '양성대조');
});
