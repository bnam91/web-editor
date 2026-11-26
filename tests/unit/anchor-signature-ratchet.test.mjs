/* anchor-signature-ratchet.test.mjs — ★«서명을 닻으로 쓰는 검사»를 ★늘지 않게 막는 래칫
 *
 * ★★왜 있나 — ★2026-10-07 ★실제로 났다:
 *   `tests/unit/variant-ship-leak.test.mjs` 가 `const statRow = (key, label, list) =>` 를
 *   ★닻으로 ★덩이를 떴다. ★내가 `statRow` 에 ★매개변수 ★하나를 더하자 ★그 닻이 ★못 찾히고
 *   ★그 검사의 `stat` 판정이 ★false 로 떨어졌다 ⇒ ★★「개수 = 갈 곳」을 재던 자가 ★★조용히 ★눈이 멀었다.
 *   ⚠️그때 ★내 unit·DOM 은 ★★전부 초록이었다 — ★영향 묶음을 돌려서야 잡혔다.
 * ⇒ ★★그 꼴은 ★★«빨개지지 않는다». ★★«조용히 초록»이 된다 ⇒ ★머지 게이트의 ★사각이다.
 *
 * ★★처방은 ★래칫이다(지디 판정 2026-10-07 · ⛔㉠「52건 한꺼번에 빨강」이 아니다):
 *   ★까닭 — 닻 52개를 ★다 느슨하게 고치면 ★그 52개가 ★각각 「★느슨해져서 ★아무것도 안 잠그나」를
 *   ★다시 재야 한다(★내 ★하나를 느슨하게 할 때 ★변이 주입 ★한 번이 들었다 ⇒ ★×52).
 *   ⇒ ★먼저 ★«늘지 않게» 막는다. ★기존 52 를 ★고치는 일은 ★그 뒤다.
 *
 * ★★⛔이 자가 ★«못 보는 꼴» — ★적어 둬야 ★다음 사람이 ★안 속는다:
 *   ⑴ ★★닻을 ★«변수»로 넘기는 호출 ★37건 — ★이 자로 ★★못 가른다
 *      (`sliceBlock(src, ANCHOR)` 꼴. ★그 변수가 ★어디서 왔는지 ★따라가야 한다)
 *   ⑵ ★자르개 ★이름을 ★여섯만 안다(CUTTERS) — ★새 이름의 자르개가 생기면 ★안 센다
 *   ⑶ ★출력이 ★빈 파일이 ★1건 있다 ⇒ ★그 파일은 ★원본으로 센다(「0건이 초록」 방지).
 *      ⚠️★★처음엔 ★이것을 ★「거르개가 ★먹었다」로 ★적었다 — ★★틀렸다. ★재 보니
 *        `dom/video-unapplied-warn.dom.spec.js` 가 ★★원본부터 ★0바이트다(커밋 4f090665, 2026-09-22).
 *        ⇒ ★★까닭이 ★다르면 ★실패방식도 다르다 ⇒ ★`emptyKind()` 가 ★그 둘을 ★가른다.
 *        ★그 파일의 ★닻은 ★0건이므로 ★★기준값에 ★영향은 ★0 이다(세어 확인했다).
 *   ⑷ ★여러 줄에 걸친 닻·백틱 닻·"큰따옴표" 닻은 ★안 센다
 *   ⇒ ★★그래서 ★기준값은 ★★«하한»이다. ★늘면 ★빨강이고, ★★줄면 ★기준을 ★내려라(그게 래칫이다).
 *
 * ★★★기준이 ★오르는 길이 ★★«둘»이다 — ⛔구별 못 하면 ★★이 래칫이 ★거짓말한다(지디 규약 2026-10-07):
 *   ⑴ ★★닻이 ★늘었다 ⇒ ★★빨강이어야 한다. ★처방은 ★그 닻에서 ★매개변수를 빼는 것이다.
 *   ⑵ ★★자가 ★«더 보게» 됐다 ⇒ ★★기준을 ★올려 적는다. ★그건 ★「늘었다」가 ★아니다.
 *      ★★그때 ★★«무엇을 더 보게 됐나»를 ★★같이 적어라 — ⛔수만 올리면 ⑴ 과 ★구별이 안 된다.
 *      ★예상되는 ⑵ 의 첫 자리: ★위 ⑴(변수 닻 37건)을 ★분류하게 되는 날.
 *      ★그날 기준은 ★52 보다 ★커지는데 ★그것은 ★★«레포가 나빠진 것»이 ★아니다.
 *   ⇒ ★★그래서 ★BASELINE 을 ★고치는 커밋은 ★★어느 길인지 ★★메시지에 ★적어야 한다.
 *
 * ★★⚠️이 파일 자신에 대하여 — ★처음 돌릴 때 ★★54 가 나왔다(기준 52).
 *   ★★까닭이 ★★«이 래칫 자신»이었다: 대조용 닻 문자열이 ★소스에 ★`sliceBlock(src, '…'` 꼴로
 *   ★글자로 남아 ★자기 자가 ★자기를 ★셌다(sig +2 · name +2 · sel +2 · cond +1 ★전부 딱 그만큼).
 *   ⛔기준을 54 로 ★올리지 않았다 — ★그러면 ★진짜 닻 ★2건이 ★여유로 들어온다.
 *   ⇒ ★★대신 ★자르개 이름을 ★런타임 조립(`_C`)해 ★그 꼴이 ★소스에 ★안 남게 했고,
 *     ★★R0 가 ★이 파일의 ★기여 = 0 을 ★단언한다(★누가 조립을 ★한 줄로 합치면 ★R0 가 빨개진다).
 */
import test from 'node:test';
import assert from 'node:assert';
import { margin, WHAT_NOW } from './_margin.js';
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { stripComments } = require('./_strip-comments.js');

const ROOT = path.join(import.meta.dirname, '..', '..');
const TESTS = path.join(ROOT, 'tests');
const SELF = 'unit/anchor-signature-ratchet.test.mjs';

/* ★★기준값 — ★«버전관리 안»에 둔다(지디 조건 ① · ⛔스크래치패드 금지).
   ★2026-10-07 ★아래 자로 ★직접 떠서 박았다(⛔남이 준 수를 베끼지 않았다 — 지디 조건 ②).
   ⚠️내 자가 ★두 번 틀렸던 뒤(TAP 파서 · argv 자리) ★고친 자로 ★다시 뜬 수다. */
/* ★2026-10-09 ★내렸다 — ★«⑴ 닻이 늘었다»가 ★아니라 ★«닻 하나를 고쳤다»다(위 두 길 중 어느 쪽도 아닌 ★세 번째 길).
   무엇을 했나: tests/unit/scratch-animate-move.test.mjs 의 닻
     'window._scratchAnimateItemTo = (id, x, y, opts = {}) =>'  ← ★매개변수가 든 서명(sig)
   를 ★'window._scratchAnimateItemTo = ('  로 줄이고, 새 닻도 ★같은 꼴로 적었다.
   ⇒ sig 52→★51 · files 19→★18 (그 파일이 명부에서 빠졌다) · sel 4→★6 · lit 246→★247(닻이 하나 늘었다).
   ★R1 이 「줄었으면 내려라」라 했고 ★R2(양성대조)가 ★안 내리면 빨개진다 — 그 둘이 이 줄을 시킨 자다. */
/* var 37→38: tests/unit/corrupt-unreadable.test.js 의 fnSrc — e169·e168 과 같은 꼴, 변수에 든 것은 매개변수 없는 `function 이름(` 뿐(손으로 봄). */
/* var 38→39: tests/unit/project-read-state.test.js 의 fnSrc(BOOT-CLEANUP-WIPES-CORRUPT-PROJECT-LS-01) — 위 corrupt-unreadable 과 같은 꼴, 변수에 든 것은 매개변수 없는 `function 이름(`·`const 이름 = ` 뿐(손으로 봄 · 서명 닻 아님 · sig·files 무변). */
/* var 39→40(int-4 합침 · 두 가지가 따로 38→39): tests/unit/unreadable-projects-list.test.js 의 fnSrc — corrupt-unreadable 과 같은 꼴(⑵ 쪽 · 닻이 는 것 아님),
   변수 pat 에 드는 것은 `async function 이름(` · `function 이름(` · `const 이름 = ` 셋뿐 — 매개변수 없음(손으로 봄 · CORRUPT-PROJECT-NOT-FINDABLE-IN-APP-01). */
/* var 40→41: tests/unit/save-sync-ok-after-write.test.js 의 fnSrc(SAVE-SYNC-FALSE-FAIL-AFTER-WRITE-01) — corrupt-unreadable 과 같은 꼴, pat 은 매개변수 없는 셋뿐(손으로 봄). */
/* var 41→42: tests/unit/capture-decorblur.test.mjs(230 DECORBLUR-H2C-SHARP · train c535c631d 에서 셋 합친 뒤 드러남) — 잡힌 것은 제 자르개 «정의» `function bodyOf(src, label)` 한 줄(capture-objectfit.test.mjs 와 같은 꼴) · 부르는 자리는 하나뿐이고 닻은 리터럴 'export async function bakeFilterBlurForH2C'(매개변수 없음 · 서명 닻 아님 · 손으로 봄 · 탑 261127). */
const BASELINE = { sig: 51, files: 18, name: 189, sel: 6, cond: 1, lit: 247, var: 42 };

const CUTTERS = ['sliceBlock', 'bodyOf', 'arrowBodyOf', 'arrowBody', 'ruleOf', 'balanced'];
const CALL = new RegExp(`(?:${CUTTERS.join('|')})\\(\\s*[A-Za-z_$][\\w$]*\\s*,\\s*'([^']+)'`, 'g');
const VARCALL = new RegExp(`(?:${CUTTERS.join('|')})\\(\\s*[A-Za-z_$][\\w$]*\\s*,\\s*[A-Za-z_$][\\w$]*\\s*[,)]`, 'g');
const SIG  = /(?:function\s+[\w$]+\s*\(|=>|(?:const|let|var)\s+[\w$]+\s*=\s*\()/;
const COND = /^\s*(?:if|for|while|switch)\s*\(/;

/** 닻 문자열의 ★위험 등급. ★sig = ★«매개변수가 든» 서명 ⇒ ★인자 하나만 더해도 눈이 먼다. */
export function anchorKind(a) {
  if (COND.test(a)) return 'cond';
  if (SIG.test(a) && /\(\s*[A-Za-z_$]/.test(a)) return 'sig';
  if (/[.#][\w-]+|::|\s>\s|\[[\w-]+/.test(a)) return 'sel';
  return 'name';
}

/* ★★대조용 닻을 ★런타임에 ★조립한다 — ★이 파일 소스에 ★`자르개(src, '…'` 꼴이 ★남지 않게.
   ⛔한 줄로 합치지 마라: ★R0 가 빨개진다(그게 ★이 조립의 ★재는 자다). */
const _C = 'slice' + 'Block', _R = 'rule' + 'Of';
const probe = (cut, anchor) => `${cut}(src, '${anchor}');\n`;

/** 출력이 빈 까닭 — ★둘을 ★가른다. ⛔「거르개가 먹었다」로 ★뭉치면 ★처방이 달라진다. */
export function emptyKind(raw, stripped) {
  if (stripped.trim()) return null;
  return raw.trim() ? 'stripperAte' : 'fileEmpty';   /* ★전자만 거르개의 흠이다 */
}

function censusOne(src, c, sigFiles, rel) {
  let s = stripComments(src);
  const ek = emptyKind(src, s);
  if (ek) { c[ek]++; (c.emptyList ||= []).push(rel + '(' + ek + ')'); s = src; }
  for (const m of s.matchAll(CALL)) {
    const k = anchorKind(m[1]); c[k]++; c.lit++;
    if (k === 'sig' && sigFiles) sigFiles.add(rel);
  }
  c.var += [...s.matchAll(VARCALL)].length;
}
function blank() { return { sig: 0, name: 0, sel: 0, cond: 0, var: 0, lit: 0, stripperAte: 0, fileEmpty: 0 }; }

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'node_modules') walk(f, out); }
    else if (/\.(?:js|mjs|cjs)$/.test(e.name)) out.push(f);
  }
  return out;
}

/** tests/ 전수. ★extra = 임시로 더해 보는 가상 파일 [rel, src] (양성·음성대조용). */
function census(extra = null) {
  const files = walk(TESTS);
  const c = blank(), sigFiles = new Set();
  const srcs = files.map(f => [path.relative(TESTS, f), fs.readFileSync(f, 'utf8')]);
  if (extra) srcs.push(extra);
  for (const [rel, src] of srcs) censusOne(src, c, sigFiles, rel);
  return { ...c, files: sigFiles.size, total: files.length, sigList: [...sigFiles].sort() };
}

/* ─────────────────────────────────────────────
   R0 ★★자기검사 — ★래칫이 ★자기를 세지 않는다
   ⇐ 되돌리면 빨강: `_C` 조립을 한 줄로 합치면 이 칸이 0 이 아니게 된다.
   ───────────────────────────────────────────── */
test('R0 ★래칫 자신의 기여 = 0 (★재는 자가 자기를 세면 기준이 썩는다)', () => {
  const src = fs.readFileSync(path.join(TESTS, SELF), 'utf8');
  const c = blank();
  censusOne(src, c, null, SELF);
  console.log(`  R0 ★자기 기여 — sig ${c.sig} · name ${c.name} · sel ${c.sel} · cond ${c.cond} · lit ${c.lit}`);
  assert.strictEqual(c.lit, 0,
    `★이 래칫 파일이 ★리터럴 닻 ${c.lit}건을 ★스스로 들고 있다 — 기준값이 ★자기 오염만큼 부푼다.\n`
    + `  ⇒ ★처방: 대조 문자열의 ★자르개 이름을 ★조립해라(\`_C\`). ⛔한 줄로 합치지 마라.`);
});

/* ─────────────────────────────────────────────
   T0 ★입력이 살아 있다 — ★자가 «무언가를 실제로 보고 있나»
   ───────────────────────────────────────────── */
test('T0 ★입력이 살아 있다 — 파일·거르개·분류기', () => {
  const c = census();
  assert.ok(c.total > 200, `★tests/ 에서 ${c.total}개를 찾았다 — 200 이상이어야 한다(아래가 공회전)`);
  assert.ok(c.lit > 100, `★리터럴 닻이 ${c.lit}건 — 100 이상이어야 한다(자르개 이름이 바뀌었나)`);
  /* ★거르개 양성대조 — ★주석 속 닻은 ★안 세어진다 */
  const st = stripComments(`const a=1;\n/* ${probe(_C, 'function f(x) {')} */\n${probe(_C, '.cls')}`);
  assert.ok(!st.includes('function f(x)'), '★거르개가 주석 속 닻을 남겼다 — 수가 ★주석에 따라 흔들린다');
  assert.ok(st.includes('.cls'), '★거르개가 코드까지 먹었다');
  /* ★분류기 양성대조 — ★네 등급이 ★실제로 갈린다 */
  assert.strictEqual(anchorKind('function applyZoom(z, opts) {'), 'sig');
  assert.strictEqual(anchorKind('function _clampToSection('), 'name');
  assert.strictEqual(anchorKind('body.gdt-pad-on .section-inner::before'), 'sel');
  assert.strictEqual(anchorKind('if (A && B) {'), 'cond');
});

/* ─────────────────────────────────────────────
   R1 ★래칫 — ★서명 닻이 ★늘지 않았다
   ───────────────────────────────────────────── */
test('R1 ★서명 닻이 ★늘지 않았다 (기준 51 · 파일 18 · 2026-10-09 실측)', () => {
  const c = census();
  console.log(`  R1 ★지금 — 서명 ${c.sig}건 · 파일 ${c.files}개 · 이름 ${c.name} · 선택자 ${c.sel}`
    + ` · 조건식 ${c.cond} · 리터럴 ${c.lit} · 변수닻 ${c.var}(★못 가른다) · ★빈 파일 ${c.fileEmpty}건 · ★거르개가 먹은 파일 ${c.stripperAte}건`
    + (c.emptyList ? ` ${c.emptyList.join(' ')}` : ''));
  margin('anchor R1 서명', c.sig, BASELINE.sig);
  margin('anchor R1 파일', c.files, BASELINE.files);
  assert.ok(c.sig <= BASELINE.sig,
    `★서명 닻이 ${c.sig}건 — 기준 ${BASELINE.sig} 를 넘었다. ★새 검사가 «매개변수가 든 서명»을 닻으로 썼다.\n`
    + `  ⇒ ★처방: 닻에서 ★매개변수 목록을 ★빼라(예: 'const f = (' · 'function f(').\n`
    + `  ⇒ ★까닭: 누가 ★인자 하나만 더해도 ★그 검사가 ★조용히 눈이 먼다(2026-10-07 실측).`);
  assert.ok(c.files <= BASELINE.files,
    `★서명 닻을 쓰는 파일이 ${c.files}개 — 기준 ${BASELINE.files} 를 넘었다:\n  ${c.sigList.join('\n  ')}${WHAT_NOW}`);
  /* ★★줄었으면 ★기준을 내려라 — ★그게 래칫이다(⛔느슨히 두면 다시 늘 수 있다) */
  if (c.sig < BASELINE.sig)
    console.log(`  R1 ⚠️★${c.sig} 로 ★줄었다(기준 ${BASELINE.sig}) ⇒ ★★BASELINE.sig 를 ${c.sig} 로 내려라`);
  /* ★★거르개가 ★«내용 있는» 파일을 ★먹으면 ★그 파일의 ★주석 속 예시가 ★세어진다 ⇒ ★자의 흠이다.
     ⛔빈 파일(fileEmpty)과 ★섞어 세지 않는다 — ★까닭이 다르면 ★처방이 다르다. */
  assert.strictEqual(c.stripperAte, 0,
    `★거르개가 ★내용 있는 파일 ${c.stripperAte}건을 ★먹었다 — ★그 파일에선 ★주석 속 예시가 ★세어진다`
    + ` [${(c.emptyList || []).join(' ')}]`);
});

/* ─────────────────────────────────────────────
   R2 ★★양성대조 — ★서명 닻 하나를 ★더하면 ★래칫이 ★빨개지나
   ⛔안 빨개지면 ★이 래칫은 ★「안 재고 있다」다.
   ───────────────────────────────────────────── */
test('R2 ★양성대조 — 서명 닻을 ★하나 더하면 ★기준을 넘는다', () => {
  const base = census();
  const added = census(['__probe__.test.mjs', probe(_C, 'function probeFn(a, b) {')]);
  assert.strictEqual(added.sig, base.sig + 1,
    `★서명 닻 하나를 더했는데 ${base.sig} → ${added.sig} 다 — ★분류기가 그 꼴을 ★안 센다(래칫이 죽었다)`);
  assert.ok(added.sig > BASELINE.sig,
    `★하나 더해도 기준 ${BASELINE.sig} 를 ★안 넘는다(지금 ${base.sig}) — ★기준이 ★느슨하다. 내려라`);
  /* ★그 닻이 ★진짜로 ★눈이 머는 꼴인가 — ★매개변수를 하나 더하면 ★못 찾힌다 */
  const body = 'function probeFn(a, b, c) { return 1; }';
  assert.ok(!body.includes('function probeFn(a, b) {'),
    '★매개변수를 더해도 그 닻이 ★여전히 찾힌다 — 이 꼴은 ★위험하지 않다(분류기를 다시 봐라)');
  assert.ok(body.includes('function probeFn('), '★이름까지만 닻은 ★살아남는다 — 그게 처방인 까닭');
});

/* ─────────────────────────────────────────────
   R3 ★★음성대조 — ★«함수 이름까지만» 닻은 ★기준을 안 건드린다
   ★그게 ★「위험 높음/낮음」을 ★가르는 자가 ★살아 있다는 ★증인이다.
   ───────────────────────────────────────────── */
test('R3 ★음성대조 — 이름까지만 · 선택자 · 조건식 닻은 ★초록이다', () => {
  const base = census();
  for (const [lbl, cut, anchor, box] of [
    ['이름까지만', _C, 'function probeFn(',       'name'],
    ['선택자',     _R, 'body.x .y::before',       'sel' ],
    ['조건식',     _C, 'if (A && B) {',           'cond'],
  ]) {
    const c = census(['__probe__.test.mjs', probe(cut, anchor)]);
    assert.strictEqual(c.sig, base.sig,
      `★${lbl} 닻을 더했는데 ★서명 수가 ${base.sig} → ${c.sig} 로 늘었다 — ★분류기가 ★과하게 잡는다`);
    /* ★★그 닻이 ★«다른 칸»에는 들어갔나 — 아니면 ★아무것도 안 세는 것이다(0 이 초록인 꼴) */
    assert.strictEqual(c[box], base[box] + 1,
      `★${lbl} 닻이 ★${box} 칸에도 ★안 들어갔다(${base[box]} → ${c[box]}) — ★자가 ★그 줄을 ★못 봤다`);
  }
});

/* ─────────────────────────────────────────────
   R4 ★곁 칸도 잠근다 — ★분류기가 ★«등급을 옮기는» 식으로 느슨해지는 것을 막는다
   (예: SIG 정규식을 좁히면 sig 는 줄고 name 이 그만큼 는다 ⇒ R1 만으론 초록)
   ───────────────────────────────────────────── */
test('R4 ★네 칸 합이 ★리터럴 총수와 같다 (등급 이동으로 ★래칫을 피할 수 없다)', () => {
  const c = census();
  assert.strictEqual(c.sig + c.name + c.sel + c.cond, c.lit,
    `★등급 합 ${c.sig + c.name + c.sel + c.cond} ≠ 리터럴 ${c.lit} — ★분류기에 ★새 칸이 생겼다`);
  margin('anchor R4 리터럴(바닥)', c.lit, BASELINE.lit, 'floor');
  margin('anchor R4 변수', c.var, BASELINE.var, 'equal');
  assert.ok(c.lit >= BASELINE.lit,
    `★리터럴 닻이 ${c.lit} < 기준 ${BASELINE.lit} — ★줄었으면 ★기준을 내려라(⛔자르개가 안 세어지는 중일 수도)`);
  assert.strictEqual(c.var, BASELINE.var,
    `★변수 닻이 ${c.var}건(기준 ${BASELINE.var}) — ★이 자로 ★못 가르는 칸이다. ★수가 바뀌면 ★기준도 갱신하고\n`
    + `  ⇒ ★늘었다면 ★그 ${c.var - BASELINE.var}건이 ★서명을 변수에 담은 것인지 ★손으로 봐라`);
});
