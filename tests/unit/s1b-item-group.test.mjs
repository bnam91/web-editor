/* s1b-item-group — 0.9.15 S1b «항목 묶음 공용 부품» 그림 약속(유닛 · 샤샤 · 만든 손 = 네갭 · 고침 0)
 *   계약 = srv ~/Downloads/goditor-0915-comp/S1B-CONTRACT-네갭.md(ac6f3d57 · 지디 OK 261212) §1~§3 · §5 ①~⑤·⑧ 꼴(배선 ⑥⑦ = DOM 몫 s1b-item-group.dom.spec.js)
 *   ▲▼ = 8910 std v1.3 TRI 채운 삼각(지디 261212 · 2c7be2a27 :186) · − = _helpers MINUS_ICON_SVG · ＋ = PLUS_ICON_SVG
 *   부를 블럭·칸 = ②시험 P14 줄 오면 블럭 단언 덧(이 파일 = 부품 자체만)
 *   바탕 nk/0915-comp-S1 301138ad3 = 빨(파일 0) · 네갭 nk/0915-comp-S1b 위 초록이 목표 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const REL = path.join('js', 'props', '_item-group.js');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

/* vm 모으개(s1-shared-parts 와 같은 꼴) — 상대 import 는 그 파일 export 값을 넣어 줌 */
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
const TRI = { up: 'M2 6.5 5 3 8 6.5Z', down: 'M2 3.5 5 7 8 3.5Z' };

/* 작은 태그 읽개 — 여는 태그마다 { tag, at:{…}, i(글 자리) } */
const tags = (html) => [...html.matchAll(/<([a-zA-Z][\w-]*)((?:\s+[^\s=>]+(?:="[^"]*")?)*)\s*\/?>/g)].map((m) => ({ tag: m[1].toLowerCase(), at: Object.fromEntries([...m[2].matchAll(/\s([^\s=>]+)(?:="([^"]*)")?/g)].map((a) => [a[1], a[2] ?? ''])), i: m.index }));
const items = (body) => { const t = tags(body); const st = t.filter((x) => x.at['data-part'] === 'item').map((x) => x.i); return st.map((s, k) => body.slice(s, st[k + 1] ?? body.length)); };
const mk = (o = {}) => IG.itemGroupHTML({ prefix: 'tst', kind: 'Step', items: [1, 2, 3].map((n) => ({ body: `<i id="tst-own-${n}"></i>` })), ...o });

test('S1b-0 js/props/_item-group.js — itemGroupHTML · wireItemGroup export [전제]', () => {
  assert.ok(has, `${REL} 없음`);
  assert.equal(typeof IG.itemGroupHTML, 'function');
  assert.equal(typeof IG.wireItemGroup, 'function');
  const r = mk();
  assert.equal(typeof r?.headTools, 'string', '{ headTools, body }');
  assert.equal(typeof r?.body, 'string', '{ headTools, body }');
});

test('S1b-① 그린 직후 다 접힘 — 몸 전부 hidden · 머리 aria-expanded=false', () => {
  assert.ok(has, '[전제] 파일');
  const { body } = mk();
  const t = tags(body);
  const bodies = t.filter((x) => x.at['data-part'] === 'item-body'), heads = t.filter((x) => x.at['data-part'] === 'item-head');
  assert.equal(bodies.length, 3, '[전제] 몸 셋');
  assert.deepEqual(bodies.map((x) => 'hidden' in x.at), [true, true, true]);
  assert.deepEqual(heads.map((x) => [x.at.role, x.at['aria-expanded'], x.at['aria-controls']]), [1, 2, 3].map((n) => ['button', 'false', `tst-item-${n}-body`]));
  for (let n = 1; n <= 3; n++) assert.ok(body.includes(`<i id="tst-own-${n}"></i>`), `항목 ${n} 몸 그대로(id 무변)`);
});

test('S1b-② 이름 = «종류 N» 만(값·좌표 글 0)', () => {
  assert.ok(has, '[전제] 파일');
  const names = [...mk().body.matchAll(/data-part="item-name"[^>]*>([^<]*)</g)].map((m) => m[1].trim());
  assert.deepEqual(names, ['Step 1', 'Step 2', 'Step 3']);
  assert.deepEqual([...mk({ kind: 'Card' }).body.matchAll(/data-part="item-name"[^>]*>([^<]*)</g)].map((m) => m[1].trim()), ['Card 1', 'Card 2', 'Card 3']);
});

test('S1b-③ 머리 끝 슬롯 차례 = ▲(TRI) ▼(TRI) −(MINUS_ICON_SVG) · 모든 항목 같음', () => {
  assert.ok(has, '[전제] 파일');
  for (const [k, it] of items(mk().body).entries()) {
    const head = it.slice(0, it.indexOf('data-part="item-body"'));
    const acts = tags(head).filter((x) => x.tag === 'button' && x.at['data-item-act']);
    assert.deepEqual(acts.map((x) => x.at['data-item-act']), ['up', 'down', 'del'], `항목 ${k + 1}`);
    assert.deepEqual(acts.map((x) => x.at['data-part']), ['end-slot', 'end-slot', 'end-slot']);
    const seg = (a) => head.slice(head.indexOf(`data-item-act="${a}"`), head.indexOf('</button>', head.indexOf(`data-item-act="${a}"`)));
    assert.ok(seg('up').includes(TRI.up) && seg('down').includes(TRI.down), `항목 ${k + 1} ▲▼ = TRI`);
    assert.ok(seg('del').includes(H.MINUS_ICON_SVG), `항목 ${k + 1} − = MINUS_ICON_SVG`);
    const del = acts.find((x) => x.at['data-item-act'] === 'del');   // 지디 261212 std 직접: 항목 머리 − = button.prop-icon-btn + end-slot · title «Remove»
    assert.deepEqual([del.at.class, del.at.title], ['prop-icon-btn', 'Remove'], `항목 ${k + 1} − 꼴`);
    assert.doesNotMatch(seg('up') + seg('down'), /[↑↓▲▼]/, '글자 화살 0');
  }
});

test('S1b-④ ＋ = 절 머리 하나(Add <종류> · PLUS_ICON_SVG) · 몸 안 더하기 단추 0', () => {
  assert.ok(has, '[전제] 파일');
  const { headTools, body } = mk();
  const add = tags(headTools).filter((x) => 'data-item-add' in x.at);
  assert.equal(add.length, 1, '머리 ＋ 하나');
  assert.deepEqual([add[0].at.id, add[0].at['aria-label'], add[0].at.title, add[0].at['data-part']], ['tst-item-add', 'Add Step', 'Add Step', 'end-slot']);
  assert.ok(headTools.includes(H.PLUS_ICON_SVG), '＋ 그림 = PLUS_ICON_SVG');
  assert.equal(tags(body).filter((x) => 'data-item-add' in x.at).length, 0, '몸 안 ＋ 0');
  assert.doesNotMatch(body, /항목 더하기|항목 추가|Add item/, '몸 안 꽉 찬 더하기 단추 0');
});

test('S1b-⑤ 막힘 = aria-disabled + title · disabled 속성 0(첫 ▲ · 끝 ▼ · min − · max ＋)', () => {
  assert.ok(has, '[전제] 파일');
  const btn = (html, sel) => tags(html).find((x) => x.tag === 'button' && Object.entries(sel).every(([k, v]) => x.at[k] === v));
  const { body } = mk();
  const st = (id) => { const b = btn(body, { id }); return b ? [b.at['aria-disabled'] === 'true', !!b.at.title, 'disabled' in b.at] : null; };
  assert.deepEqual(st('tst-item-1-up'), [true, true, false], '첫 ▲');
  assert.deepEqual(st('tst-item-3-down'), [true, true, false], '끝 ▼');
  assert.deepEqual(st('tst-item-2-up').slice(0, 1).concat(st('tst-item-2-down')[0]), [false, false], '가운데 ▲▼ 열림');
  assert.equal(tags(body).filter((x) => x.tag === 'button' && 'disabled' in x.at).length, 0, 'disabled 속성 0');
  const one = IG.itemGroupHTML({ prefix: 'tst', kind: 'Step', items: [{ body: '' }], min: 1, delWhy: '하나는 남아야' });
  assert.deepEqual([btn(one.body, { id: 'tst-item-1-del' })?.at['aria-disabled'], btn(one.body, { id: 'tst-item-1-del' })?.at.title], ['true', '하나는 남아야'], 'min − 막힘');
  assert.equal(tags(one.body).filter((x) => x.at['data-part'] === 'item-head').length, 1, '하나뿐이어도 머리 그대로');
  const full = IG.itemGroupHTML({ prefix: 'tst', kind: 'Step', items: [{ body: '' }, { body: '' }], max: 2, addWhy: '둘까지' });
  const a = tags(full.headTools).find((x) => 'data-item-add' in x.at);
  assert.deepEqual([a?.at['aria-disabled'], a?.at.title, a && 'disabled' in a.at], ['true', '둘까지', false], 'max ＋ 막힘');
});

test('S1b-⑧ 탭 = tabs 참일 때만 · 항목마다 «종류 N» + All(기본 고름)', () => {
  assert.ok(has, '[전제] 파일');
  assert.equal(tags(mk().body).filter((x) => x.at['data-part'] === 'item-tabs').length, 0, 'tabs 거짓 = 탭 DOM 0');
  const { body } = mk({ tabs: true });
  const t = tags(body);
  assert.equal(t.filter((x) => x.at['data-part'] === 'item-tabs' && x.at.role === 'tablist').length, 1, '탭 줄 하나');
  const tabs = [...body.matchAll(/<button[^>]*data-item-tab="([^"]*)"[^>]*aria-selected="([^"]*)"[^>]*>|<button[^>]*aria-selected="([^"]*)"[^>]*data-item-tab="([^"]*)"[^>]*>/g)].map((m) => [m[1] ?? m[4], m[2] ?? m[3]]);
  assert.deepEqual(tabs, [['1', 'false'], ['2', 'false'], ['3', 'false'], ['all', 'true']]);
  assert.ok(t.findIndex((x) => x.at['data-part'] === 'item-tabs') < t.findIndex((x) => x.at['data-part'] === 'item'), '탭 줄 = 몸 맨 위');
  assert.deepEqual(t.filter((x) => x.at['data-part'] === 'item-body').map((x) => 'hidden' in x.at), [true, true, true], '탭 있어도 다 접힘(All)');
});

test('S1b-파일 · 블럭 파일 안 ▲▼ 그림 정의 0(_item-group.js 또는 공용 _*.js 한 곳)', () => {
  assert.ok(has, '[전제] 파일');
  const walk = (dir) => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((d) => d.isDirectory() ? walk(path.join(dir, d.name)) : d.name.endsWith('.js') ? [path.join(dir, d.name)] : []);
  for (const d of Object.values(TRI)) {
    const at = walk('js').filter((f) => read(f).replace(/\/\*[\s\S]*?\*\//g, '').includes(d));
    assert.equal(at.length, 1, `TRI ${d} 자리 ${JSON.stringify(at)}`);
    assert.match(at[0], /^js[\\/]props[\\/]_[^\\/]+\.js$/, '공용 파일');
  }
});

test('S1b-⑨ reorder=false = 머리 ▲▼ 안 그림 · − 만(지디 261212 «늘 안 되는 단추는 안 그림» · 계약 덧)', () => {
  assert.ok(has, '[전제] 파일');
  const { body } = mk({ reorder: false });
  for (const [k, it] of items(body).entries()) {
    const head = it.slice(0, it.indexOf('data-part="item-body"'));
    const acts = tags(head).filter((x) => x.tag === 'button' && x.at['data-item-act']).map((x) => x.at['data-item-act']);
    assert.deepEqual(acts, ['del'], `항목 ${k + 1} 끝 슬롯`);
    assert.doesNotMatch(head, new RegExp(`${TRI.up}|${TRI.down}`.replace(/\./g, '\\.')), `항목 ${k + 1} TRI 그림 0`);
  }
  assert.deepEqual([...mk().body.matchAll(/data-item-act="(up|down|del)"/g)].slice(0, 3).map((m) => m[1]), ['up', 'down', 'del'], '[지킴] 기본(reorder 안 줌) = ▲▼− 그대로');
});
