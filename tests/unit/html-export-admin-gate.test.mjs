/* html-export-admin-gate.test.mjs — HTML-EXPORT-ADMIN-ONLY-01: HTML 내보내기는 관리자만.
 *   렌더러 메뉴·함수 가드는 «공개 범위»일 뿐이다(콘솔에서 exportHTMLFile 을 부르면 우회된다).
 *   진짜 문 = main will-download(htmlGate) — 판정이 «아님»이면 HTML 파일은 Downloads 로 안 간다.
 *   행위 = main.js ▼DL_FINALIZE 블록의 _makeWillDownload 와 _isAdminOrServerRole 을 떼어 가짜로 돌린다(Electron 안 띄움).
 *   양성대조 CTL: done 의 «await allowP» 줄을 뺀다 → A1·A3 빨강(거절된 HTML 이 Downloads 로 옮겨진다). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sliceBlock } from './_slice-block.js';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = fs.readFileSync(path.join(ROOT, 'main.js'), 'utf8');

function mk() {
  const m = SRC.match(/\/\/ ▼DL_FINALIZE[^\n]*\n([\s\S]*?)\/\/ ▲DL_FINALIZE/);
  return new Function(`${m[1]}\nreturn _makeWillDownload;`)();
}
function fakeFs() {
  const log = [];
  return { log,
    mkdir: async () => {}, access: async () => { throw Object.assign(new Error(), { code: 'ENOENT' }); },
    rename: async (a, b) => { log.push(['rename', a, b]); }, copyFile: async () => {}, unlink: async () => {},
    rm: async (d) => { log.push(['rm', d]); } };
}
function fakeItem(name, mime) {
  const it = { done: null, cancelled: 0 };
  return Object.assign(it, { getFilename: () => name, getMimeType: () => mime, setSavePath: () => {}, getReceivedBytes: () => 1,
    cancel: () => { it.cancelled++; }, once: (ev, fn) => { if (ev === 'done') it.done = fn; } });
}
async function run(name, mime, gate) {
  const f = fakeFs(), col = { items: [], outDir: null }, calls = { n: 0 };
  const it = fakeItem(name, mime);
  mk()({ dirFor: () => '/D', stagingDir: '/S', fsp: f, pathMod: path, getCollector: () => col, onMoveFail: () => {},
    htmlGate: gate && (() => { calls.n++; return gate(); }) })(null, it);
  await it.done(null, 'completed');   // 작은 blob — 판정보다 «먼저» 끝난 꼴
  return { moved: f.log.some(([op]) => op === 'rename'), rec: col.items[0], it, calls };
}

test('A1 ★일반 계정 — export.html 은 Downloads 로 안 간다 · 취소 · state=cancelled', async () => {
  const r = await run('export.html', 'text/html', async () => false);
  assert.equal(r.moved, false); assert.equal(r.rec.state, 'cancelled'); assert.equal(r.it.cancelled, 1);
});
test('A2 관리자 — export.html 은 그대로 옮겨진다', async () => {
  const r = await run('export.html', 'text/html', async () => true);
  assert.equal(r.moved, true); assert.equal(r.rec.state, 'completed'); assert.equal(r.it.cancelled, 0);
});
test('A3 판정이 던지면 «아님» — 이름이 .htm 이어도 · mime 만 text/html 이어도', async () => {
  for (const [n, m] of [['a.htm', ''], ['blob', 'text/html']]) {
    const r = await run(n, m, async () => { throw new Error('offline'); });
    assert.equal(r.moved, false, n);
  }
});
test('A4 HTML 이 아닌 받기(PNG·JSON)는 판정을 안 부르고 그대로', async () => {
  for (const [n, m] of [['a.png', 'image/png'], ['p.json', 'application/json']]) {
    const r = await run(n, m, async () => false);
    assert.equal(r.moved, true, n); assert.equal(r.calls.n, 0, n);
  }
});
test('A5 _isAdminOrServerRole — 앱 관리자 ∨ 서버 role · 모르면 아님', async () => {
  const body = sliceBlock(SRC, 'async function _isAdminOrServerRole');
  const f = (appAdmin, role) => new Function('isAdminAuthorized', 'require', `${body}\nreturn _isAdminOrServerRole;`)(
    () => appAdmin, () => ({ _fetchRole: async () => { if (role instanceof Error) throw role; return role; } }));
  assert.equal(await f(true, new Error('x'))(), true);
  assert.equal(await f(false, { isAdmin: true })(), true);
  assert.equal(await f(false, { isAdmin: false })(), false);
  assert.equal(await f(false, new Error('offline'))(), false);
  assert.equal(await f(false, { isAdmin: 'yes' })(), false);
});
test('A6 구조 — 등록 자리가 htmlGate 를 넘기고 · 렌더러 메뉴는 기본 숨김 · 함수 첫 줄이 가드', () => {
  assert.match(SRC, /htmlGate: _isAdminOrServerRole,/);
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.match(html, /id="html-export-item" style="display:none"/);
  const eh = fs.readFileSync(path.join(ROOT, 'js/io/export-html.js'), 'utf8');
  assert.match(eh, /async function exportHTMLFile\(\) \{\n  if \(!_htmlExportAdmin\(\)\)/);
});
