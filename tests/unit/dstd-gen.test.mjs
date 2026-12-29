/* dstd-gen — tools/dstd-gen.mjs 가 만든 묶음 파일(js/dstd/bridge/* · exceptions/*) 경계
 * G1 대본 두 번 = 묶음 파일 바이트 같음(조사 폴더 없으면 건너뜀)
 * G2 묶음끼리 블럭 겹침 0
 * G3 next 블럭(82·83·56·표 칸·행)이 첫 판 묶음에 들면 그 묶음 FAMILY 끔(첫 판에 안 나감) · 아니면 next 묶음에 있음(261227 56 합침 뒤 꼴)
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
/* ng·ngc 걷음 — c3bf2a50a 가 frame 손 다리로 옮김('ng'·'ngc' 라벨 · 디자인 = 바탕부터 frame) · next 묶음에서도 뺌 47382bf1f(fixB · Design 다리 바탕과 같음 실측) · 지디 261226 */
const NEXT = ['82', '83', '56', 'x:showTableCellProperties', 'x:showRowProperties'];
/* 묶음 → 블럭 목록 표로 재는 두 판정(G2·G3 와 양성대조가 같은 판정을 씀) */
const overlap = (byB) => { const seen = {}, dup = []; for (const [n, ids] of Object.entries(byB)) for (const id of ids) { if (seen[id] !== undefined) dup.push(`${id} = ${seen[id]} · ${n}`); else seen[id] = n; } return { dup, n: Object.keys(seen).length }; };
const nextIn = (byB) => Object.entries(byB).flatMap(([n, ids]) => ids.filter((b) => NEXT.includes(b)).map((b) => `${n} ${b}`));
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
  const byB = Object.fromEntries(BUNDLES.map((n) => [n, blocksOf(load('bridge', n))]));
  const r = overlap(byB);
  assert.deepEqual(r.dup, []);
  assert.ok(r.n > 0);
  /* 양성대조 — frame 사본에 다른 묶음의 블럭 하나를 심으면 겹침 빨 */
  const other = BUNDLES.find((n) => n !== 'frame' && byB[n].length);
  const planted = overlap({ ...byB, frame: [...byB.frame, byB[other][0]] });
  assert.equal(planted.dup.length, 1, '양성대조 — 두 묶음 같은 id = 겹침 1 ' + JSON.stringify(planted.dup));
});

/* ★기대 바뀜(지디 261227 · 56 next 합침 · 탑 = 시험 손 · 까닭 «DOM N1~N3(u403-56-next-family) 이 뜻을 잼»):
 * 옛 꼴 «bridge.js 가 next 를 import 안 함 · 첫 판 묶음에 next 블럭 0» → 새 꼴 «next 블럭이 첫 판 묶음에 들면 그 묶음 FAMILY = 끔(첫 판에 안 나감)»
 * NEXT 블럭마다: next 묶음에 있거나 · 끔인 첫 판 묶음에 있음(둘 다 아니면 빨) · 양성대조 = 켬 묶음(text)에 next 블럭 심은 사본 = 빨 */
const famOf = (src) => { const m = src.match(/export const FAMILY = \{([^}]*)\}/); return m && Object.fromEntries([...m[1].matchAll(/(\w+)\s*:\s*(\w+)/g)].map((x) => [x[1], x[2] === 'true'])); };
/* ★표 칸 = chart 묶음 몫(지디 판 ⓐ · 현빈 261228 «전부 켬» · 다리 js/dstd/bridge/chart.js:148-162 표 칸 장면 = 의도) → chart 묶음 안의 x:showTableCellProperties 는 next 규칙 밖 · chart 켬일 때만 첫 판에 나감 · 다른 켬 묶음에 들면 그대로 빨 */
const NEXT_OWN = { 'x:showTableCellProperties': 'chart' };
const nextOn = (byF, fam) => Object.entries(byF).flatMap(([n, ids]) => ids.filter((b) => NEXT.includes(b) && fam[n] !== false && NEXT_OWN[b] !== n).map((b) => `${n} ${b}`));
const firstOut = (byF, fam) => Object.entries(byF).filter(([n]) => fam[n] === true).flatMap(([, ids]) => ids);
test('G3 next 블럭 = 첫 판 묶음이면 그 묶음 FAMILY 끔', () => {
  const gate = fs.readFileSync(path.join(D, 'bridge.js'), 'utf8');
  const first = [...gate.matchAll(/from '\.\/bridge\/([a-z]+)\.js'/g)].map((m) => m[1]).filter((n) => n !== 'next');
  assert.ok(first.length > 0, first.join(','));
  const fam = famOf(fs.readFileSync(path.join(D, 'apply.js'), 'utf8'));
  assert.ok(fam && Object.keys(fam).length, '[전제] apply.js FAMILY 를 읽음');
  const byF = Object.fromEntries(first.map((n) => [n, blocksOf(load('bridge', n))]));
  assert.deepEqual(nextOn(byF, fam), [], 'next 블럭이 켬 묶음에 듦 = 첫 판에 나감 · ' + JSON.stringify(fam));
  const nextB = fs.existsSync(path.join(D, 'bridge', 'next.js')) ? blocksOf(load('bridge', 'next')) : [];
  const offFirst = Object.entries(byF).filter(([n]) => fam[n] === false).flatMap(([, ids]) => ids);
  assert.deepEqual(NEXT.filter((b) => !nextB.includes(b) && !offFirst.includes(b) && !(byF[NEXT_OWN[b]] || []).includes(b)), [], 'next 블럭이 next 묶음에도 끔 묶음에도 몫 묶음에도 없음(잃음)');
  /* 표 칸 = chart 켬일 때만 첫 판에 나감 */
  const TC = 'x:showTableCellProperties';
  assert.ok((byF.chart || []).includes(TC), '[전제] 표 칸 장면 = chart 다리에 있음');
  assert.equal(firstOut(byF, fam).includes(TC), fam.chart === true, '표 칸 첫 판 나감 = chart 켬과 같음 · chart ' + fam.chart);
  /* 음성 ① — chart 끔 FAMILY 사본 → 표 칸 첫 판에 안 나감 · next 판정 그대로 */
  const famOff = { ...fam, chart: false };
  assert.equal(firstOut(byF, famOff).includes(TC), false, '음성 ① chart 끔 사본 = 표 칸 안 나감');
  assert.deepEqual(nextOn(byF, famOff), [], '음성 ① chart 끔 사본 = next 빨 0');
  /* 음성 ② — chart 밖 켬 묶음 사본에 표 칸 심음 = 빨 */
  const other = first.find((n) => n !== 'chart' && fam[n] === true);
  assert.ok(other, '[전제] chart 밖 켬 묶음 하나 있음');
  assert.deepEqual(nextOn({ ...byF, [other]: [...byF[other], TC] }, fam), [`${other} ${TC}`], '음성 ② chart 밖 켬 묶음에 표 칸 심음 = 빨');
  /* 양성대조 — 켬 묶음 사본에 next 블럭 하나를 심으면 빨 */
  const onKey = first.find((n) => fam[n] === true);
  assert.ok(onKey, '[전제] 켬 묶음 하나 있음');
  assert.deepEqual(nextOn({ ...byF, [onKey]: [...byF[onKey], NEXT[0]] }, fam), [`${onKey} ${NEXT[0]}`], '양성대조 — 켬 묶음에 next 블럭 심음 = 빨');
});

test('G4 다리·dim 열쇠 rid 가 sections.js 에 다 있음(+ 양성대조)', () => {
  const S = evalDefault(fs.readFileSync(path.join(D, 'sections.js'), 'utf8'));
  for (const n of BUNDLES) assert.deepEqual(ridMiss(S, load('bridge', n), load('exceptions', n)), [], n);
  const fake = { sec: { position: { 'position:0-0': '{p}-x-number', 'no-such-rid:0-0': '{p}-y' } } };
  assert.deepEqual(ridMiss(S, fake, {}), ['position no-such-rid:0-0'], '양성대조');
});
