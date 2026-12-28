/* ctab 틀 자가검사(순수 node · DOM 0) — node tools/ctab-selfcheck.mjs */
import assert from 'node:assert/strict';
import { readFileSync, cpSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/* 저장소 package.json 이 commonjs 라 node 가 js/*.js 를 ESM 으로 못 읽음 → 임시 폴더(type: module)에 베껴 읽음 */
const tmp = mkdtempSync(join(tmpdir(), 'ctab-')), dstd = fileURLToPath(new URL('../js/dstd/', import.meta.url));
writeFileSync(join(tmp, 'package.json'), '{"type":"module"}'); cpSync(join(dstd, 'ctab.js'), join(tmp, 'ctab.js')); cpSync(join(dstd, 'ctab'), join(tmp, 'ctab'), { recursive: true });
const { CT, ctabEnt, ctabLabels } = await import(pathToFileURL(join(tmp, 'ctab.js')).href);

const FAMS = ['text', 'asset', 'shape', 'frame', 'card', 'sticker', 'chart', 'misc', 'next'];
assert.deepEqual(Object.keys(CT).sort(), [...FAMS].sort());
const src = readFileSync(new URL('../js/dstd/apply.js', import.meta.url), 'utf8');
const flag = /export const CTAB = \{([^}]*)\}/.exec(src)[1];
for (const f of FAMS) assert.match(flag, new RegExp(`\\b${f}: (false|true)\\b`), `CTAB 에 ${f} 칸`);
/* 묶음 파일: 항목마다 sel·compDoc·그 문서 있음 · 문서 머리 줄 state · 값 줄 rid · 문서 id·라벨 id 가 묶음끼리 안 겹침 */
const seen = new Set();
for (const f of FAMS) {
  const c = CT[f];
  for (const e of c.byBlock) { assert.ok(e.sel && e.compDoc, `${f} 항목 sel·compDoc`); assert.ok(c.docs[e.compDoc]?.rows?.length, `${f} ${e.compDoc} 문서 없음`); }
  for (const [id, d] of Object.entries(c.docs)) {
    assert.equal(d.id, id); assert.ok(!seen.has(id), `문서 id 겹침 ${id}`); seen.add(id);
    assert.equal(d.rows[0]?.kind, 'sec', `${id} 첫 줄 = 머리`);
    for (const r of d.rows) { if (r.kind === 'sec') assert.ok(r.state, `${id} 머리 줄 state`); else if (r.kind !== 'sub') assert.ok(r.rid && r.note, `${id} 값 줄 rid·note`); }
  }
  for (const l of c.labels) { assert.ok(l.id.startsWith(`lbl-ct-${f}-`) && l.en, `${f} 라벨 ${l.id}`); assert.ok(!seen.has(l.id)); seen.add(l.id); }
}
/* ctabEnt: 맞는 항목 없음 = 옛 항목 그대로 · 맞으면 절 열쇠 단위로 덮음 */
const blk = (cls) => ({ matches: (q) => q === cls });
const old = { sel: '.a', p: 'x', compDoc: 'old', sec: { kind: { k: 1 }, content: { c: 1 } }, exc: { kind: { skip: ['z'] } } };
const c = { docs: { new: { id: 'new', rows: [{ kind: 'sec', state: 'kind' }] } }, labels: [{ id: 'lbl-ct-t-a', en: 'A' }], byBlock: [{ sel: '.a', compDoc: 'new', sec: { kind: { k: 2 } } }] };
assert.equal(ctabEnt(c, old, blk('.b')), old);
assert.equal(ctabEnt(undefined, old, blk('.a')), old);
const got = ctabEnt(c, old, blk('.a'));
assert.deepEqual([got.ctab, got.doc.id, got.compDoc, got.p, got.sec.kind, got.sec.content, got.exc.kind], [true, 'new', 'new', 'x', { k: 2 }, { c: 1 }, { skip: ['z'] }]);
assert.equal(ctabEnt(c, null, blk('.a')).doc.id, 'new');   /* 옛 항목 없는 묶음(misc·next) */
assert.deepEqual(Object.keys(ctabLabels(c)), ['lbl-ct-t-a']);
console.log('ctab selfcheck OK');
