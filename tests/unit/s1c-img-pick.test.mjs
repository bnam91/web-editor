/* s1c-img-pick — 0.9.15 S1c «이미지 고르기 공용 부품» 그림 약속(유닛 · 샤샤 · 만든 손 = 네갭 · 고침 0 · 앱 코드 = 현빈 GO 뒤)
 *   계약 = srv ~/Downloads/goditor-0915-comp/S1C-CONTRACT-DRAFT-네갭.md(f9d87a38 · 지디 열린 셋 판정 반영) §1~§3 · §5 ①~⑨(배선 §4 = DOM 몫)
 *   ⇄ = SWAP_ICON_SVG · − = MINUS_ICON_SVG(S1 공용) · 썸네일 = .prop-color-swatch(새 토큰 0) · 아이콘 고르개(10 itb-icon-pick-btn) = 이 부품 밖
 *   Adjust 그림 = NEW-ICON-ASK #1 승인 전 → 단추 자리·차례만 잼(그림 안 잼)
 *   바탕 nk/0915-comp-S1b 52b80d0e5 = 빨(파일 0) · 네갭 S1c 가지(GO 뒤) 위 초록이 목표 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const REL = path.join('js', 'props', '_img-pick.js');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const { stripComments } = createRequire(import.meta.url)('./_strip-comments.js');   // ★S(탑 261212 S-6): 공용 제거기 수입(자기 것 0)

/* vm 모으개(s1-shared-parts · s1b 와 같은 꼴) — 상대 import 는 그 파일 export 값을 넣어 줌 */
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
const IP = has ? exportsOf(REL) : {};
const H = exportsOf(path.join('js', 'props', '_helpers.js'));
const HANGUL = /[ㄱ-ㆎ가-힣]/;

/* 작은 태그 읽개 — 여는 태그마다 { tag, at, i } · 단추 글 = 그 단추 몸 */
const tags = (html) => [...html.matchAll(/<([a-zA-Z][\w-]*)((?:\s+[^\s=>]+(?:="[^"]*")?)*)\s*\/?>/g)].map((m) => ({ tag: m[1].toLowerCase(), at: Object.fromEntries([...m[2].matchAll(/\s([^\s=>]+)(?:="([^"]*)")?/g)].map((a) => [a[1], a[2] ?? ''])), i: m.index }));
const btnBody = (html, act) => { const i = html.indexOf(`data-img-act="${act}"`); if (i < 0) return null; const s = html.indexOf('>', i) + 1; return html.slice(s, html.indexOf('</button>', s)); };
const FULL = (o = {}) => IP.imgPickRowHTML({ prefix: 'tp', src: 'data:image/png;base64,AA', name: 'photo.png', ...o });
const EMPTY = (o = {}) => IP.imgPickRowHTML({ prefix: 'tp', ...o });
/* 줄 안 차례: 라벨 · 썸네일 · 이름 · 끝 슬롯(data-img-act) */
const order = (html) => tags(html).map((x) => (x.at.class?.split(' ').includes('prop-label') ? 'label' : x.at.class?.split(' ').includes('ui-img-thumb') ? 'thumb' : x.at.class?.split(' ').includes('ui-img-name') ? 'name' : x.at['data-img-act'] ? x.at['data-img-act'] : null)).filter(Boolean);

test('S1c-0 js/props/_img-pick.js — imgPickRowHTML · wireImgPickRow export [전제]', () => {
  assert.ok(has, `${REL} 없음`);
  assert.equal(typeof IP.imgPickRowHTML, 'function');
  assert.equal(typeof IP.wireImgPickRow, 'function');
  assert.equal(typeof FULL(), 'string');
});

test('S1c-① 있음 = 라벨 · 썸네일 · 이름 · ⇄ · − 차례 · 줄 data-part img-pick · id', () => {
  assert.ok(has, '[전제] 파일');
  const h = FULL();
  const row = tags(h)[0];
  assert.deepEqual([row.at['data-part'], row.at.id, row.at.class?.split(' ').includes('prop-row')], ['img-pick', 'tp-img-row', true]);
  assert.deepEqual(order(h), ['label', 'thumb', 'name', 'swap', 'del']);
  assert.match(h, /<span class="[^"]*prop-label[^"]*">Image<\/span>/, '라벨 기본 «Image»');
  /* ★V(지디 261212 WORDS 공통 법 · s0pos): title = 짧은 동사 · aria-label = 동사 + 대상 (옛: title = aria 같은 긴 말) */
  for (const [act, id, aria, title] of [['swap', 'tp-img-swap', 'Replace image', 'Replace'], ['del', 'tp-img-del', 'Remove image', 'Remove']]) {
    const b = tags(h).find((x) => x.at['data-img-act'] === act);
    assert.deepEqual([b.tag, b.at.class, b.at['data-part'], b.at.id, b.at['aria-label'], b.at.title], ['button', 'prop-icon-btn', 'end-slot', id, aria, title], act);
  }
  const hv = FULL({ media: 'video' });
  for (const [act, aria, title] of [['swap', 'Replace video', 'Replace'], ['del', 'Remove video', 'Remove']]) {
    const b = tags(hv).find((x) => x.at['data-img-act'] === act);
    assert.deepEqual([b.at['aria-label'], b.at.title], [aria, title], `video ${act}`);
  }
  assert.deepEqual(order(FULL({ adjust: true })), ['label', 'thumb', 'name', 'swap', 'del', 'adjust'], 'Adjust = 셋째 끝 슬롯');
  const adj = tags(FULL({ adjust: true })).find((x) => x.at['data-img-act'] === 'adjust');
  assert.deepEqual([adj.at.class, adj.at['data-part'], adj.at.id, adj.at['aria-label'], adj.at.title], ['prop-icon-btn', 'end-slot', 'tp-img-adjust', 'Adjust image', 'Adjust']);
  assert.match(FULL({ label: 'Profile' }), />Profile<\/span>/, '라벨 인자');
});

test('S1c-② ⇄ = SWAP_ICON_SVG · − = MINUS_ICON_SVG', () => {
  assert.ok(has, '[전제] 파일');
  const h = FULL();
  assert.equal(btnBody(h, 'swap').trim(), H.SWAP_ICON_SVG);
  assert.equal(btnBody(h, 'del').trim(), H.MINUS_ICON_SVG);
});

test('S1c-③ 썸네일 = .prop-color-swatch(새 토큰 0) · 그림 url · 이름 + title', () => {
  assert.ok(has, '[전제] 파일');
  const t = tags(FULL());
  const th = t.find((x) => x.at.class?.split(' ').includes('ui-img-thumb'));
  assert.ok(th.at.class.split(' ').includes('prop-color-swatch'), `썸네일 class ${th.at.class}`);
  assert.equal(th.at['aria-hidden'], 'true');
  assert.match(th.at.style || '', /background-image:\s*url\(/);
  const nm = t.find((x) => x.at.class?.split(' ').includes('ui-img-name'));
  assert.equal(nm.at.title, 'photo.png');
  assert.match(FULL(), /class="ui-img-name"[^>]*>photo\.png</);
  assert.doesNotMatch(read(REL), /--[\w-]*thumb[\w-]*\s*:/, '새 토큰 정의 0');
});

test('S1c-④ 빈 show = ⇄ 자리 «Choose image» · − aria-disabled + title · disabled 0 · Adjust 0 · 이름 0', () => {
  assert.ok(has, '[전제] 파일');
  const h = EMPTY({ adjust: true, delWhy: '그림이 없어요' });
  assert.deepEqual(order(h).filter((x) => x !== 'label' && x !== 'thumb'), ['pick', 'del'], '끝 슬롯 = Choose image · −');
  const pick = tags(h).find((x) => x.at['data-img-act'] === 'pick');
  assert.deepEqual([pick.tag, pick.at.id], ['button', 'tp-img-pick']);
  assert.equal(btnBody(h, 'pick').replace(/<[^>]*>/g, '').trim(), 'Choose image');
  const del = tags(h).find((x) => x.at['data-img-act'] === 'del');
  assert.deepEqual([del.at['aria-disabled'], del.at.title, 'disabled' in del.at], ['true', '그림이 없어요', false]);
  const del2 = tags(EMPTY()).find((x) => x.at['data-img-act'] === 'del');
  assert.deepEqual([del2.at['aria-disabled'], del2.at.title], ['true', 'No image'], 'delWhy 없으면 «No image»');
  assert.equal(tags(h).filter((x) => x.tag === 'button' && 'disabled' in x.at).length, 0, 'disabled 속성 0');
  assert.equal(tags(h).filter((x) => x.at.class?.split(' ').includes('ui-img-name')).length, 0, '이름 0');
  assert.ok(tags(h).some((x) => x.at.class?.split(' ').includes('prop-color-swatch')), '빈 견본 썸네일 있음');
  assert.equal(tags(h).filter((x) => x.at['data-img-act'] === 'swap').length, 0, '⇄ 0(그 자리 = Choose image)');
});

test('S1c-⑤ 빈 hide = 줄 hidden · id 남음', () => {
  assert.ok(has, '[전제] 파일');
  const row = tags(EMPTY({ empty: 'hide' }))[0];
  assert.deepEqual([row.at.id, 'hidden' in row.at, row.at['data-part']], ['tp-img-row', true, 'img-pick']);
  assert.ok(!('hidden' in tags(FULL({ empty: 'hide' }))[0].at), '그림 있으면 hide 여도 보임');
  assert.ok(!('hidden' in tags(EMPTY())[0].at), '기본 show = 보임');
});

test('S1c-⑥ 꽉 찬 글 단추·빨강 삭제 0', () => {
  assert.ok(has, '[전제] 파일');
  for (const h of [FULL(), FULL({ adjust: true }), EMPTY()]) {
    assert.doesNotMatch(h, /prop-btn-full|prop-action-btn|\bdanger\b/, '꽉 찬 글 단추·.danger');
    assert.doesNotMatch(h, /삭제|이미지 선택|지우기/, '옛 글');
  }
});

test('S1c-⑦ 글·aria 영어(한글 0 · 까닭 title 인자는 셈 밖)', () => {
  assert.ok(has, '[전제] 파일');
  for (const h of [FULL(), FULL({ adjust: true }), EMPTY(), EMPTY({ empty: 'hide' })]) {
    const vis = h.replace(/<[^>]*>/g, ' ');
    const attrs = tags(h).flatMap((x) => [x.at['aria-label'], x.at.title]).filter(Boolean);
    assert.deepEqual([vis, ...attrs].filter((s) => HANGUL.test(s)), []);
  }
});

test('S1c-⑧ 블럭 파일·이 부품 안 ⇄·− 그림 정의 0(_helpers 공용만)', () => {
  assert.ok(has, '[전제] 파일');
  assert.doesNotMatch(stripComments(read(REL)), /<svg\b/, '_img-pick.js 안 svg 글 0(공용 상수만)');
  assert.match(read(REL), /SWAP_ICON_SVG/);
  assert.match(read(REL), /MINUS_ICON_SVG/);
});

test('S1c-⑨ 아이콘 고르개(10 itb-icon-pick-btn) = 이 부품 아님', () => {
  const files = ['js/props/prop-text-template.js', 'js/props/prop-icon-text.js'].filter((f) => fs.existsSync(path.join(ROOT, f)) && read(f).includes('itb-icon-pick-btn'));
  assert.ok(files.length >= 1, '[전제] itb-icon-pick-btn 자리');
  for (const f of files) {
    const s = stripComments(read(f));
    const i = s.indexOf('itb-icon-pick-btn');
    const near = s.slice(Math.max(0, s.lastIndexOf('\n', i - 400)), s.indexOf('\n', i + 400));
    assert.doesNotMatch(near, /imgPickRowHTML|data-part="img-pick"/, `${f} 아이콘 고르개 = img-pick 부품 0`);
  }
});

/* ── 계약 덧(지디 261212 · f3 REVIEW-S1C-CONTRACT G1~G6 · 새 px·hex·저장 키 0) · 인자 이름 = 지디 줄 그대로(remove · mixed · attrs) — 네갭 계약 고침본 나오면 이름 맞춤 ── */
test('S1c-G1 이름 = 있을 때만 그림(name 없음 → .ui-img-name 0 · 썸네일·⇄·− 그대로)', () => {
  assert.ok(has, '[전제] 파일');
  const h = FULL({ name: '' });
  assert.equal(tags(h).filter((x) => x.at.class?.split(' ').includes('ui-img-name')).length, 0);
  assert.deepEqual(order(h), ['label', 'thumb', 'swap', 'del']);
});
test('S1c-G3 remove:false → − 안 그림(흐림 ✗ · «늘 안 되는 단추는 안 그림»)', () => {
  assert.ok(has, '[전제] 파일');
  for (const h of [FULL({ remove: false }), EMPTY({ remove: false })]) assert.equal(tags(h).filter((x) => x.at['data-img-act'] === 'del').length, 0);
  assert.deepEqual(order(FULL({ remove: false })), ['label', 'thumb', 'name', 'swap'], '차례 = ⇄ 만');
});
test('S1c-G4 mixed:true → 썸네일 = Design Mixed 견본(ui-fill-mixed · data-mixed) · − 켬 · 이름 0', () => {
  assert.ok(has, '[전제] 파일');
  const h = IP.imgPickRowHTML({ prefix: 'tp', mixed: true });
  const th = tags(h).find((x) => x.at.class?.split(' ').includes('ui-img-thumb'));
  assert.ok(th && th.at.class.split(' ').includes('prop-color-swatch') && th.at.class.split(' ').includes('ui-fill-mixed') && th.at['data-mixed'] === '1', `썸네일 ${th?.at.class} data-mixed=${th?.at['data-mixed']}`);
  const del = tags(h).find((x) => x.at['data-img-act'] === 'del');
  assert.ok(del && del.at['aria-disabled'] !== 'true', '− = 하나라도 있으면 켬');
  assert.equal(tags(h).filter((x) => x.at.class?.split(' ').includes('ui-img-name')).length, 0, '이름 0');
  assert.equal(tags(h).filter((x) => x.at['data-img-act'] === 'swap' || x.at['data-img-act'] === 'pick').length, 1, '⇄(또는 고르개) 하나');
});
test('S1c-G6 prefix 에 idx · attrs = 표지(data-*)로 줄에 붙음 · 줄 class = prop-row ui-img-pick', () => {
  /* ★V(지디 261212 f3 읽기 덧 ①): 옛 class 를 줄에 달지 않음(블럭 = 줄마다 wireImgPickRow · 옛 위임 class 버림) → «옛 class 남김» 단언 걷고 «attrs 가 표지로 붙나» 로 */
  assert.ok(has, '[전제] 파일');
  const row = tags(FULL({ prefix: 'cmp-r3', attrs: { 'data-idx': '3' } }))[0];
  assert.equal(row.at.id, 'cmp-r3-img-row');
  assert.equal(row.at['data-idx'], '3');
  const cl = (row.at.class || '').split(' ');
  assert.ok(cl.includes('prop-row') && cl.includes('ui-img-pick'), `class ${row.at.class}`);
  assert.equal(row.at['data-part'], 'img-pick');
});

/* ── 지디 S1c 앱 리뷰(4651695a8 · 261212): ② 두 번 이스케이프 · ③ Adjust 빈 몸 = 부르는 블럭 0 ── */
test('S1c-R② pickLabel «A & B» → ⇄ aria·title 둘 다 한 번만 이스케이프(«A &amp; B» · «&amp;amp;» 0)', () => {
  assert.ok(has, '[전제] 파일');
  for (const [h, act] of [[FULL({ pickLabel: 'A & B' }), 'swap'], [EMPTY({ pickLabel: 'A & B' }), 'pick']]) {
    const tag = new RegExp(`<button[^>]*data-img-act="${act}"[^>]*>`).exec(h)?.[0];
    assert.ok(tag, `[전제] ${act} 단추`);
    const aria = /aria-label="([^"]*)"/.exec(tag)?.[1], title = /title="([^"]*)"/.exec(tag)?.[1];
    assert.equal(aria, 'A &amp; B', `${act} aria`);
    assert.equal(title, 'A &amp; B', `${act} title = pickLabel 그대로(한 번 이스케이프)`);   // ★V(지디 b338c5fe3 리뷰): 아닌-단언 → 같음 · 법 = pickLabel 주면 title = pickLabel
    assert.doesNotMatch(h, /&amp;amp;/, `${act} 두 번 이스케이프 0`);
  }
  /* pickLabel 안 주면 title = «Replace»(그림 있음) · «Choose»(빈 장면) — 지디 261212 법 */
  const t = (h, act) => /title="([^"]*)"/.exec(new RegExp(`<button[^>]*data-img-act="${act}"[^>]*>`).exec(h)?.[0] || '')?.[1];
  assert.deepEqual([t(FULL(), 'swap'), t(EMPTY(), 'pick')], ['Replace', 'Choose']);
});
test('S1c-R③ Adjust 몸 빈 단추인 동안 = adjust:true 부르는 블럭 0 [지킴]', () => {
  assert.ok(has, '[전제] 파일');
  const adjBody = btnBody(FULL({ adjust: true }), 'adjust');
  if (adjBody === null || adjBody.trim() !== '') return;   // 그림 채워지면 이 지킴 끝(그때 부를 수 있음)
  const walk = (dir) => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((d) => d.isDirectory() ? walk(path.join(dir, d.name)) : d.name.endsWith('.js') ? [path.join(dir, d.name)] : []);
  const bad = walk('js').filter((f) => f !== REL).filter((f) => { const s = stripComments(read(f)); return [...s.matchAll(/imgPickRowHTML\s*\(\s*\{([\s\S]*?)\}\s*\)/g)].some((m) => /\badjust\s*:\s*(?!false\b)/.test(m[1])); });
  assert.deepEqual(bad, [], 'Adjust 그림(NEW-ICON-ASK #1) 정해지기 전 adjust 켜는 블럭');
});
