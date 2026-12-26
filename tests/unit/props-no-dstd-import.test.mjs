/* U403 막이(지디 261227 · 탑) — js/props/** 는 js/dstd/** 를 import 하지 않는다
 *  까닭: dstd/apply.js 가 props/_helpers.js 를 import 하고 맨 위에서 그 export 를 읽는다 → props 가 dstd 를 되 import 하면 순환 TDZ 로 부트 멈춤
 *  (43cfc34db _helpers.js:1 «import { FAMILY, FAMILY_SEL } from '../dstd/apply.js'» → G3 41dd5cb68 부트 ReferenceError · 고침 9c022571b = globalThis.dstdApply 로 읽음)
 *  예외 = 없음. 생기면 EXCEPT 에 «파일 → 까닭» 박을 것. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PROPS = path.join(ROOT, 'js', 'props');
const DSTD = path.join(ROOT, 'js', 'dstd');
const EXCEPT = {};

const IMPORT_RE = /\bimport\s*(?:[\w${}\s,*]*\s*from\s*)?['"]([^'"]+)['"]|\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)|\bexport\s*[\w${}\s,*]*\s*from\s*['"]([^'"]+)['"]/g;
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

export function dstdImports(file, src) {
  const out = [];
  for (const m of stripComments(src).matchAll(IMPORT_RE)) {
    const spec = m[1] || m[2] || m[3];
    if (!spec || !spec.startsWith('.')) continue;
    const abs = path.resolve(path.dirname(file), spec);
    if (abs === DSTD || abs.startsWith(DSTD + path.sep)) out.push(spec);
  }
  return out;
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : /\.m?js$/.test(d.name) ? [p] : [];
  });
}

test('PD1 js/props/** 가 js/dstd/** 를 import 하지 않음(순환 TDZ 막이)', () => {
  const files = walk(PROPS);
  assert.ok(files.length > 50, `★전제: props 파일을 실제로 훑음(${files.length})`);
  const bad = files.flatMap((f) => dstdImports(f, fs.readFileSync(f, 'utf8')).map((s) => `${path.relative(ROOT, f)} → ${s}`))
    .filter((x) => !EXCEPT[x.split(' → ')[0]]);
  assert.deepEqual(bad, [], 'props → dstd import 생김(dstd/apply.js 가 props 를 맨 위에서 읽어 순환 TDZ · globalThis.dstdApply 로 읽을 것)');
});

test('PD1-양성 43cfc34db 꼴 import 를 넣은 _helpers 사본 = 잡힘', () => {
  const f = path.join(PROPS, '_helpers.js');
  const src = fs.readFileSync(f, 'utf8');
  assert.deepEqual(dstdImports(f, src), [], '★전제: 지금 _helpers 엔 없음');
  const bad = "import { FAMILY, FAMILY_SEL } from '../dstd/apply.js';\n" + src;
  assert.deepEqual(dstdImports(f, bad), ['../dstd/apply.js']);
  assert.deepEqual(dstdImports(f, "const m = await import('../dstd/apply.js');\n"), ['../dstd/apply.js'], '동적 import 도 잡음');
  assert.deepEqual(dstdImports(f, "// import { X } from '../dstd/apply.js';\n"), [], '주석은 안 잡음');
  assert.deepEqual(dstdImports(f, "import { esc } from './_helpers.js';\n"), [], 'props 안 import 는 안 잡음');
});
