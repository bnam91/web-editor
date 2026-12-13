/* app-corners-why-on-hold-f4.test.mjs — 표준 Appearance «모서리 따로» 보류 단추 까닭 = 영어 «on hold»(P13 c36ed65dc 눈 APP_EYE_WHY 와 같은 꼴) · f4 · 빨 먼저(지디 판 261213 · 네갭 871811c9d 짚음) · 앱 0
 *  지금 앱 = APP_CORNERS_WHY «Individual corners(모서리 따로) — 보류(…)» → 빨(실패 글에 «보류» 찍힘) · P13 임자가 영어로 고친 뒤 초
 *  자 = appearanceSectionHTML({ radius: corners 없음 }) 이 그리는 #<prefix>-corners 단추(보류 갈래 · aria-disabled) 의 title·aria-label
 *  ★불러오기 = s1-shared-parts.test.mjs:27 vm 올림 꼴(package.json commonjs → js/props ESM 은 import() 못 함 · 32785971b 는 SyntaxError 로 단언 0 = 샤샤 f4e494aa) · 상대 import 는 그 파일 export 값을 넣어 줌 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const _EXP = new Map();
function importsOf(rel, src) {
  const inj = {};
  for (const m of src.matchAll(/^import\s*\{([^}]*)\}\s*from\s*['"](\.{1,2}\/[^'"]+)['"]/gm)) {
    const dep = path.join(path.dirname(rel), m[2]);
    if (!fs.existsSync(path.join(ROOT, dep)) || _EXP.get(dep) === null) continue;
    const x = exportsOf(dep);
    for (const part of m[1].split(',').map((t) => t.trim()).filter(Boolean)) { const [a, b] = part.split(/\s+as\s+/); if (x && a in x) inj[b || a] = x[a]; }
  }
  return inj;
}
function exportsOf(rel) { if (_EXP.has(rel)) return _EXP.get(rel); _EXP.set(rel, null); const x = _exportsOf(rel); _EXP.set(rel, x); return x; }
function _exportsOf(rel) {
  let src = read(rel);
  const inj = importsOf(rel, src);
  const names = [...src.matchAll(/^export\s+(?:const|let|var|function\*?|class)\s+([A-Za-z_$][\w$]*)/gm)].map((m) => m[1]);
  src = src.replace(/^import[\s\S]*?from\s*['"][^'"]+['"];?/gm, '').replace(/^export\s*\{[^}]*\};?/gm, '').replace(/^export\s+(default\s+)?/gm, '');
  const stub = new Proxy(function () {}, { get: (t, k) => (k === 'readyState' ? 'complete' : k === Symbol.toPrimitive ? () => '' : stub), apply: () => null });
  const ctx = { window: stub, document: stub, navigator: stub, requestAnimationFrame: () => 0, setTimeout: () => 0, console, ...inj };
  vm.runInNewContext(`${src}\n;globalThis.__x = { ${names.map((n) => `${JSON.stringify(n)}: typeof ${n} === 'undefined' ? undefined : ${n}`).join(', ')} };`, ctx, { filename: rel });
  return ctx.__x;
}

let ran = 0;
test('C1 모서리 따로 보류 단추 — title·aria-label 에 «on hold»(영어 · P13 꼴)', () => {
  const X = exportsOf(path.join('js', 'props', '_appearance-section.js'));
  assert.equal(typeof X.appearanceSectionHTML, 'function', '[전제] vm 올림으로 appearanceSectionHTML 받음'); ran++;
  const h = X.appearanceSectionHTML({ prefix: 'x', radius: { numberId: 'x-r' } });
  const tag = (h.match(/<button[^>]*id="x-corners"[^>]*>/) || [])[0];
  assert.ok(tag, '[전제] 보류 갈래 모서리 단추(#x-corners) 그려짐'); ran++;
  assert.match(tag, /aria-disabled="true"/, '[전제] 보류 갈래 = aria-disabled'); ran++;
  const title = (tag.match(/title="([^"]*)"/) || [])[1], aria = (tag.match(/aria-label="([^"]*)"/) || [])[1];
  assert.equal(aria, title, '[전제] aria-label = title(온 이름 한 벌)'); ran++;
  console.log(`# C1 title «${title}»`);
  ran++; console.log(`# C1 돈 단언 ${ran}(마지막 = on hold)`); assert.match(title, /on hold/, `★모서리 따로 보류 까닭 = «on hold»(지금 «${title}»)`);
});
