/* s1b-item-group-slots — 0.9.15 S1b 항목 묶음 옵션 슬롯 둘(빨 먼저 · f5 · 지디 261213 00:5x · 앱 0 · 고침 0)
 *   ⑮ items[i].name = 항목 제 이름(31:10 층 Shape / Image / Text · 40:3 칸 Top line · Big number · Unit · Bottom line · Stub/header text) — 없으면 «<kind> N» 그대로
 *   ⑯ items[i].check = 항목 머리 보이기 check 자리(40:3 · checkHTML 공용 꼴 · id·checked·ariaLabel 그대로 넘김) — 없으면 머리 그대로
 *   근거 = TRAIN-VS-CTGT-f5.md 새 절 A(d87239cbc · ✗ 제 이름 · ✗ 머리 check) · 옵션 이름(name · check) = 제안 · 네갭이 바꾸면 이 파일 같이
 *   ⑰ 기본: 옵션 안 줌 / undefined = 기본과 같음 · − aria 만 «Remove <noun>»(지디 261213 01:3x · 기본 바뀜) · s1b-item-group(샤샤) · s1b-item-group-optout(f4) 와 안 겹침(새 파일 하나 · 남의 파일 손 0)
 *   check 누름이 펼침을 안 바꾸는 배선 = DOM 몫(이 파일 = 그림 약속만)
 *   IG_ROOT = 양성대조용 다른 뿌리(옵션 넣은 사본으로 초록 되는지 · 기본은 저장소 뿌리) */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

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
const nameOf = (it) => (headOf(it).match(/data-part="item-name"[^>]*>([^<]*)</) || [])[1];
const ariaOf = (it) => tags(headOf(it)).filter((x) => x.tag === 'button' && x.at['data-item-act']).map((x) => x.at['aria-label']);
const checksOf = (it) => tags(headOf(it)).filter((x) => x.tag === 'input' && x.at.type === 'checkbox');
const mk = (rows, o = {}) => IG.itemGroupHTML({ prefix: 'tst', kind: 'Cell', items: rows.map((r, i) => ({ body: `<i id="tst-own-${i + 1}"></i>`, ...r })), ...o });
const LAYERS = ['Shape', 'Image', 'Text'];
const FIELDS = ['Top line', 'Big number', 'Unit', 'Bottom line', 'Stub/header text'];

test('S1b-⑮ name = 항목 머리 이름(31:10 층 셋) · ▲▼− aria 도 그 이름', () => {
  assert.ok(has, '[전제] 파일');
  const { body } = mk(LAYERS.map((name) => ({ name })), { reorder: false });
  assert.deepEqual(items(body).map(nameOf), LAYERS, '이름 = Shape / Image / Text («Cell N» 아님)');
  const b2 = mk(LAYERS.map((name) => ({ name }))).body;
  assert.deepEqual(items(b2).map(ariaOf)[1], ['Image Move up', 'Image Move down', 'Remove Image'], '끝 슬롯 aria = 제 이름 · − = W 동사+대상 «Remove <name>»(지디 261213 01:1x · «<name> Remove» ✗)');
});

test('S1b-⑮b name = 40:3 칸 다섯 · 섞임(이름 없는 항목 = «Cell N») · 이스케이프', () => {
  assert.ok(has, '[전제] 파일');
  assert.deepEqual(items(mk(FIELDS.map((name) => ({ name }))).body).map(nameOf), FIELDS, '칸 다섯 이름');
  assert.deepEqual(items(mk([{ name: 'Shape' }, {}, { name: 'Text' }]).body).map(nameOf), ['Shape', 'Cell 2', 'Text'], '이름 없는 항목 = «<kind> N» 그대로');
  assert.equal(nameOf(items(mk([{ name: '<b>A&B</b>' }]).body)[0]), '&lt;b&gt;A&amp;B&lt;/b&gt;', '이름 이스케이프(escHtml)');
});

test('S1b-⑯ check = 항목 머리 안 check 하나(40:3 보이기) · 이름 앞 · id·checked·aria 그대로', () => {
  assert.ok(has, '[전제] 파일');
  const rows = FIELDS.map((name, i) => ({ name, check: { id: `tst-on-${i + 1}`, checked: i !== 3, ariaLabel: `Show ${name}` } }));
  const { body } = mk(rows, { reorder: false });
  for (const [k, it] of items(body).entries()) {
    const c = checksOf(it);
    assert.equal(c.length, 1, `항목 ${k + 1} 머리 check 하나`);
    assert.equal(c[0].at.id, `tst-on-${k + 1}`, `항목 ${k + 1} check id`);
    assert.equal('checked' in c[0].at, k !== 3, `항목 ${k + 1} checked = 넘긴 값`);
    assert.equal(c[0].at['aria-label'], `Show ${FIELDS[k]}`, `항목 ${k + 1} check aria`);
    const h = headOf(it);
    assert.ok(h.indexOf(`id="tst-on-${k + 1}"`) < h.indexOf('data-part="item-name"'), `항목 ${k + 1} check = 이름 앞`);
    assert.ok(!/<button[^>]*>[^]*?type="checkbox"[^]*?<\/button>/.test(h), `항목 ${k + 1} check 가 단추 안 아님`);
    assert.ok(/class="ui-check-box/.test(h), `항목 ${k + 1} check = checkHTML 공용 꼴(ui-check-box · 새 토큰 0)`);
  }
  assert.equal(checksOf(items(mk([{ name: 'A' }, { name: 'B', check: { id: 'tst-on-b', checked: true, ariaLabel: 'Show B' } }]).body)[0]).length, 0, 'check 안 준 항목 = check 0');
});

test('S1b-⑰ [기본] 옵션 안 줌 / undefined = 기본과 같음 · 이름 «Cell N»·check 0·▲▼ aria 그대로 · − aria «Remove cell»(지디 01:3x = 기본 바뀜 → 이 줄도 빨 먼저)', () => {
  assert.ok(has, '[전제] 파일');
  const base = (o) => IG.itemGroupHTML({ prefix: 'tst', kind: 'Cell', items: [0, 1, 2].map((i) => ({ body: `<i id="tst-own-${i + 1}"></i>` })), ...o });
  assert.deepEqual(mk([{}, {}, {}]), base({}), '빈 옵션 = 기본');
  assert.deepEqual(mk([{ name: undefined, check: undefined }, {}, {}]), base({}), 'undefined = 기본');
  assert.deepEqual(items(base({}).body).map(nameOf), ['Cell 1', 'Cell 2', 'Cell 3'], '기본 이름 «Cell N» 그대로');
  assert.deepEqual(items(base({}).body).map((it) => checksOf(it).length), [0, 0, 0], '기본 머리 check 0');
  assert.deepEqual(items(base({}).body).map(ariaOf)[0], ['Cell 1 Move up', 'Cell 1 Move down', 'Remove cell'], '기본 aria — ▲▼ 그대로 · − = «Remove <noun>» 소문자 명사(지디 261213 01:3x · «Cell 1 Remove» ✗)');
});

/* ⑱ 양성대조(지디 261213 01:4x) — 기본 꼴에서 aria-label 값만 지우면 나머지 바이트 = 지금(498222c13) 그대로 · 지문 = sha256 앞 16 */
const noAria = (o) => JSON.stringify(o).replace(/aria-label=\\"[^"\\]*\\"/g, 'aria-label=\\"\\"');
const FP18 = ['8f2f1db1d816cc83', '4b6652315300242d', '8708bbacb47aa228'];   // 498222c13 에서 잰 값(셋 · 하나 · reorder:false)
const fp = (o) => crypto.createHash('sha256').update(noAria(o)).digest('hex').slice(0, 16);
test('S1b-⑱ [양성대조] 기본 꼴 = aria-label 값 뺀 나머지 바이트 그대로(셋 · 하나 · reorder:false)', () => {
  assert.ok(has, '[전제] 파일');
  const g = (o, n) => IG.itemGroupHTML({ prefix: 'tst', kind: 'Cell', items: Array.from({ length: n }, (_, i) => ({ body: `<i id="tst-own-${i + 1}"></i>` })), ...o });
  assert.deepEqual([fp(g({}, 3)), fp(g({}, 1)), fp(g({ reorder: false }, 3))], FP18, '지문(aria-label 값 뺌) = 498222c13 그대로');
});
