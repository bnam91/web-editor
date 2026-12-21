/* s1b-item-group-optout — 0.9.15 S1b 항목 묶음 «안 그림» 옵션(빨 먼저 · f4 · 지디 261213 00:4x · 앱 0 · 고침 0)
 *   add:false → 절 머리 ＋ 0 · remove:false → 항목 머리 − 0 · reorder:false(⑨)와 같은 꼴 = «늘 안 되는 단추는 안 그림»(지디 261212)
 *   쓸 블럭: 44 월계수(＋·▲▼·− 0 · 칸 수 = 격자 고르개) · 31·40 고정 항목(＋ 0 · − 0) — TRAIN-VS-MOCK-f4 d87239cbc 절 A
 *   ★양성대조: 기본(옵션 안 줌) = 지금 그대로(＋ 하나 · ▲▼− · min − 흐림 «Keep at least N» 조건부) · add:true·remove:true 를 대놓고 줘도 기본과 바이트 같음
 *   s1b-item-group.test.mjs(샤샤) 와 안 겹침: 이 파일 = 새 옵션 둘만 · 부품 정본 = js/props/_item-group.js(네갭)
 *   IG_ROOT = 양성대조용 다른 뿌리(옵션 넣은 사본으로 초록 되는지 · 기본은 저장소 뿌리) */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = process.env.IG_ROOT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const REL = path.join('js', 'props', '_item-group.js');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

/* vm 모으개(s1b-item-group · s1-shared-parts 와 같은 꼴) */
const _EXP = new Map();
function exportsOf(rel) {
  if (_EXP.has(rel)) return _EXP.get(rel);
  _EXP.set(rel, null);
  let src = read(rel);
  const inj = {};
  for (const m of src.matchAll(/^import\s*\{([^}]*)\}\s*from\s*['"](\.{1,2}\/[^'"]+)['"]/gm)) {
    const dep = path.join(path.dirname(rel), m[2]);
    if (!fs.existsSync(path.join(ROOT, dep)) || _EXP.get(dep) === null) continue;
    const x = exportsOf(dep) || {};
    for (const part of m[1].split(',').map((t) => t.trim()).filter(Boolean)) { const [a, b] = part.split(/\s+as\s+/); if (a in x) inj[b || a] = x[a]; }
  }
  const names = [...src.matchAll(/^export\s+(?:const|let|var|function\*?|class)\s+([A-Za-z_$][\w$]*)/gm)].map((m) => m[1]);
  src = src.replace(/^import[\s\S]*?from\s*['"][^'"]+['"];?/gm, '').replace(/^export\s*\{[^}]*\};?/gm, '').replace(/^export\s+(default\s+)?/gm, '');
  const stub = new Proxy(function () {}, { get: (t, k) => (k === 'readyState' ? 'complete' : k === Symbol.toPrimitive ? () => '' : stub), apply: () => null });
  const ctx = { window: stub, document: stub, navigator: stub, requestAnimationFrame: () => 0, setTimeout: () => 0, console, ...inj };
  const pairs = names.map((n) => `${JSON.stringify(n)}: typeof ${n} === 'undefined' ? undefined : ${n}`);
  vm.runInNewContext(`${src}\n;globalThis.__x = { ${pairs.join(', ')} };`, ctx, { filename: rel });
  _EXP.set(rel, ctx.__x);
  return ctx.__x;
}
const has = fs.existsSync(path.join(ROOT, REL));
const IG = has ? exportsOf(REL) : {};
const H = exportsOf(path.join('js', 'props', '_helpers.js'));

const tags = (html) => [...html.matchAll(/<([a-zA-Z][\w-]*)((?:\s+[^\s=>]+(?:="[^"]*")?)*)\s*\/?>/g)].map((m) => ({ tag: m[1].toLowerCase(), at: Object.fromEntries([...m[2].matchAll(/\s([^\s=>]+)(?:="([^"]*)")?/g)].map((a) => [a[1], a[2] ?? ''])), i: m.index }));
const items = (body) => { const t = tags(body); const st = t.filter((x) => x.at['data-part'] === 'item').map((x) => x.i); return st.map((s, k) => body.slice(s, st[k + 1] ?? body.length)); };
const headOf = (it) => it.slice(0, it.indexOf('data-part="item-body"'));
const acts = (it) => tags(headOf(it)).filter((x) => x.tag === 'button' && x.at['data-item-act']).map((x) => x.at['data-item-act']);
const adds = (html) => tags(html).filter((x) => 'data-item-add' in x.at).length;
const mk = (o = {}, n = 3) => IG.itemGroupHTML({ prefix: 'tst', kind: 'Cell', items: Array.from({ length: n }, (_, i) => ({ body: `<i id="tst-own-${i + 1}"></i>` })), ...o });

test('S1b-⑩ add:false = 절 머리 ＋ 안 그림(31·40·44 고정 항목) · 몸 안 ＋ 0 · 항목 머리 그대로', () => {
  assert.ok(has, '[전제] 파일');
  const { headTools, body } = mk({ add: false });
  assert.equal(adds(headTools), 0, '머리 ＋ 0');
  assert.ok(!headTools.includes(H.PLUS_ICON_SVG), 'PLUS_ICON_SVG 0');
  assert.equal(adds(body), 0, '몸 안 ＋ 0');
  assert.deepEqual(items(body).map(acts), [['up', 'down', 'del'], ['up', 'down', 'del'], ['up', 'down', 'del']], '항목 머리 ▲▼− 그대로(add 만 끔)');
});

test('S1b-⑪ remove:false = 항목 머리 − 안 그림(흐림 아님) · ＋·▲▼ 그대로', () => {
  assert.ok(has, '[전제] 파일');
  const { headTools, body } = mk({ remove: false });
  for (const [k, it] of items(body).entries()) {
    assert.deepEqual(acts(it), ['up', 'down'], `항목 ${k + 1} 끝 슬롯 = ▲▼ 만`);
    assert.ok(!headOf(it).includes(H.MINUS_ICON_SVG), `항목 ${k + 1} MINUS 그림 0`);
    assert.doesNotMatch(headOf(it), /Keep at least/, `항목 ${k + 1} − 까닭 글 0(흐림 꼴 아님)`);
  }
  assert.equal(adds(headTools), 1, '머리 ＋ 그대로(remove 만 끔)');
});

test('S1b-⑫ 44 꼴 = add:false · remove:false · reorder:false → 끝 슬롯 0 · 머리 = 꺾쇠 + «Cell N» 만', () => {
  assert.ok(has, '[전제] 파일');
  const { headTools, body } = mk({ add: false, remove: false, reorder: false });
  assert.equal(adds(headTools), 0, '머리 ＋ 0');
  for (const [k, it] of items(body).entries()) {
    const h = tags(headOf(it));
    assert.equal(h.filter((x) => x.at['data-part'] === 'end-slot').length, 0, `항목 ${k + 1} 끝 슬롯 0`);
    assert.equal(h.filter((x) => x.at['data-part'] === 'item-head').length, 1, `항목 ${k + 1} 머리 그대로`);
    assert.match(headOf(it), new RegExp(`data-part="item-name"[^>]*>Cell ${k + 1}<`), `항목 ${k + 1} 이름 «Cell ${k + 1}»`);
  }
  assert.deepEqual(tags(body).filter((x) => x.at['data-part'] === 'item-body').map((x) => 'hidden' in x.at), [true, true, true], '다 접힘 그대로');
});

test('S1b-⑬ [양성대조] 기본(옵션 안 줌) = 지금 그대로 — ＋ 하나 · ▲▼− · min − 흐림 «Keep at least N» 조건부', () => {
  assert.ok(has, '[전제] 파일');
  const { headTools, body } = mk();
  assert.equal(adds(headTools), 1, '머리 ＋ 하나');
  assert.deepEqual(items(body).map(acts), [['up', 'down', 'del'], ['up', 'down', 'del'], ['up', 'down', 'del']]);
  const del = (b, k) => tags(b).find((x) => x.at.id === `tst-item-${k}-del`);
  assert.equal(del(body, 1)?.at['aria-disabled'], undefined, '셋일 때 − 열림');
  const one = mk({}, 1).body;
  assert.deepEqual([del(one, 1)?.at['aria-disabled'], del(one, 1)?.at.title], ['true', 'Keep at least 1'], '하나일 때 − 흐림 + 까닭(조건부 흐림 = 그대로)');
});

test('S1b-⑭ [양성대조] add:true · remove:true 대놓고 = 기본과 바이트 같음', () => {
  assert.ok(has, '[전제] 파일');
  assert.deepEqual(mk({ add: true, remove: true }), mk());
  assert.deepEqual(mk({ add: true, remove: true, reorder: false }), mk({ reorder: false }));
});
