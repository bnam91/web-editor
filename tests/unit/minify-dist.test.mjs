/* minify-dist — 배포 빌드 JS minify 훅(scripts/minify-dist.cjs · 0.9.12 APP-MINIFY-DIST-JS-01 · 현빈 261117).
 * 개발 소스는 그대로 두고 «패키징될 사본만» 줄이는지, 깨지기 쉬운 자리를 안 건드리는지 잰다(빌드·앱 실행 없이 · esbuild 만 부른다).
 * M1 고전 스크립트: 주석 0(줄·블럭) · top-level 이름 그대로(<script> 끼리 전역 공유) · 안쪽 이름만 줄임 · /*! 고지는 맨 앞에 남음 · 다시 읽힘
 * M2 ESM: import/export 그대로 · 내보낸 이름 그대로 · 모듈 안 이름은 줄임
 * M3 도우미 0: keepNames·format 안 씀 → 고전 스크립트 top-level 에 var 도우미가 안 생김(남의 전역을 덮지 않는다)
 * M4 고르기: build.files 그대로 — main.js·preload.js·js/ 는 실음 · tests/·scripts/·tools/·node_modules·스테이징은 안 실음 · 훅이 받는 정리본 꼴도 같은 집합
 * M5 스테이징: 임시 앱에서 실릴 JS 만 .minify-stage 에 · 주석 사라짐 · /*! 남음 · 다시 돌리면 지난 찌꺼기 지움
 * M6 asar 검증: 스테이징 사본으로 만든 asar = 문제 0 · 원본으로 만든 asar = «스테이징 사본과 다름» · 고지 잃은 asar = «/*! 고지 사라짐» · .map(asar 안·unpacked) = «.map 실림»
 * M7 소스 글자를 «실행»하는 런타임(main/crash/scrub.js 가 js/report-buffer.js 를 new Function 으로 돌린다) — minify 본도 scrubPaths 가 돈다
 * M8 배선: build.beforePack·afterPack = 이 훅 · files 에 스테이징 묶음 + 본 묶음 제외 + "!**\/*.map" · esbuild 고정 판 devDependency · .gitignore
 * 양성대조(CTL · srv 실측 261117): minifyCode 가 원문을 그대로 돌려주게(«minify 단계 빼기») → M1·M2·M3·M5·M6 빨강(주석·긴 이름 남음 · 원본 asar 칸) · M4·M7·M8 초록
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { mkTmpRoot } = require('./_tmproot.js');

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../');
const MD = require(path.join(ROOT, 'scripts/minify-dist.cjs'));
/* ★esbuild 없는 node_modules(판 워크트리 = 공용 web-editor/node_modules 링크 · 머신마다 다름)에선 esbuild 를 부르는 칸만 건너뛴다(사유 출력) — 지디 261127.
   빌드 대본(minifyCode)은 esbuild 를 «요구»한다(없으면 배포 빌드가 멈춤) · M4·M8(고르기·배선·고정 판 devDependency)은 늘 돈다. */
let NO_ESBUILD = false; try { require.resolve('esbuild', { paths: [ROOT] }); } catch (_) { NO_ESBUILD = 'esbuild 없음(이 node_modules) — minify 칸 건너뜀 · npm ci 로 devDependencies 받은 곳(배포 빌드 맥·CI)에서 잼'; }
if (NO_ESBUILD) console.log(`ℹ minify-dist: ${NO_ESBUILD}`);
const NEED = { skip: NO_ESBUILD };
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

const CLASSIC = `/*! GODITOR 고지 — 역분석 금지 */
// 줄 주석 하나
function topLevelFunction(firstArgument) {
  /* 블럭 주석 */
  var localVariableName = firstArgument + 1;
  function innerHelperName() { return localVariableName; }
  return innerHelperName();
}
var topLevelVar = topLevelFunction(1);
window.openThing = function () { return topLevelVar; };
`;
const ESM = `import { sharedThing } from './shared.js';
// 모듈 주석
function privateHelperName(longParameterName) { return longParameterName * 2; }
export function publicApi(value) { return privateHelperName(value) + sharedThing; }
window.publicApi = publicApi;
`;

test('M1 고전 스크립트 — 주석 0 · top-level 이름 그대로 · 안쪽 이름 줄임 · /*! 맨 앞 · 다시 읽힘', NEED, () => {
  const out = MD.minifyCode(CLASSIC, 'fixture.js');
  assert.ok(out.startsWith('/*! GODITOR 고지 — 역분석 금지 */'), out);
  for (const gone of ['줄 주석', '블럭 주석', 'localVariableName', 'innerHelperName', 'firstArgument']) assert.ok(!out.includes(gone), `${gone} 남음: ${out}`);
  for (const kept of ['function topLevelFunction(', 'var topLevelVar=', 'window.openThing=']) assert.ok(out.includes(kept), `${kept} 사라짐: ${out}`);
  assert.ok(out.split('\n').length <= 2, '줄 수');
  const ctx = { window: {} };
  vm.runInNewContext(out, ctx);
  assert.equal(ctx.window.openThing(), 2, '줄인 뒤에도 같은 값');
});

test('M2 ESM — import/export 그대로 · 내보낸 이름 그대로 · 모듈 안 이름 줄임', NEED, () => {
  const out = MD.minifyCode(ESM, 'fixture.mjs');
  assert.match(out, /^import\{sharedThing as \w+\}from"\.\/shared\.js";/);
  assert.match(out, /export\{\w+ as publicApi\}|export function publicApi\(/);
  for (const gone of ['privateHelperName', 'longParameterName', '모듈 주석']) assert.ok(!out.includes(gone), `${gone} 남음: ${out}`);
});

test('M3 도우미 0 — keepNames·format 안 씀 · 고전 스크립트 머리에 var 도우미 없음', NEED, () => {
  assert.equal(MD.ESBUILD_OPTS.keepNames, undefined);
  assert.equal(MD.ESBUILD_OPTS.format, undefined);
  assert.equal(MD.ESBUILD_OPTS.legalComments, 'inline');
  const out = MD.minifyCode(CLASSIC.replace(/^\/\*![^\n]*\n/, ''), 'fixture.js');
  assert.ok(out.startsWith('function topLevelFunction('), out);
});

test('M4 고르기 — build.files 그대로(실음/안 실음)', () => {
  const files = MD.listAppJs(ROOT, PKG.build.files);
  for (const f of ['main.js', 'preload.js', 'js/report-buffer.js', 'main/crash/scrub.js']) assert.ok(files.includes(f), `${f} 빠짐`);
  for (const bad of ['tests/', 'scripts/', 'tools/', 'debug/', 'docs/', 'node_modules/', `${MD.STAGE}/`, 'dist/']) {
    assert.deepEqual(files.filter((f) => f.startsWith(bad)), [], `${bad} 실리면 안 됨`);
  }
  assert.ok(files.length > 300, `앱 JS ${files.length}개 — 비었으면 헛돈다`);
  /* 훅이 받는 건 electron-builder 정리본(문자열 줄 → { filter:[…] } · 스테이징 = { from, filter }) — 1차 빌드에서 0개로 헛돌았다(실측) */
  const normalized = [{ filter: PKG.build.files.filter((f) => typeof f === 'string') }, { from: MD.STAGE, filter: ['**/*'] }];
  assert.deepEqual(MD.listAppJs(ROOT, normalized), files, '정리본도 같은 집합');
});

/* ★314: @electron/asar 3.4.1 createPackage 는 out.end() 만 돌려주고 쓰기 끝을 안 기다린다(lib/disk.js writeFileListToStream)
   → 헤더(이건 쓰기 끝을 기다린 뒤 다음으로 감)가 적은 마지막 바이트까지 파일이 찰 때까지 기다린다(쓰기는 차례대로 덧붙음). */
async function packAsar(asar, src, out) {
  await asar.createPackage(src, out);
  const { header, headerSize } = asar.getRawHeader(out);
  let end = 0;
  (function walk(n) { for (const f of Object.values(n.files || {})) { if (f.files) walk(f); else if (!f.unpacked && f.offset != null) end = Math.max(end, Number(f.offset) + f.size); } })(header);
  const want = 8 + headerSize + end;   // 8 = 헤더 크기 pickle
  for (const t0 = Date.now(); fs.statSync(out).size < want;) {
    if (Date.now() - t0 > 10000) throw new Error(`asar 덜 써짐 ${fs.statSync(out).size}/${want}: ${out}`);
    await new Promise((r) => setImmediate(r));   // 고정 잠 아님 — 조건(크기)을 한 바퀴마다 다시 잰다
  }
}

function fakeApp() {
  const dir = mkTmpRoot('gd-minify-');
  fs.mkdirSync(path.join(dir, 'js'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'tests'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'main.js'), CLASSIC);
  fs.writeFileSync(path.join(dir, 'js/a.js'), ESM);
  fs.mkdirSync(path.join(dir, 'js/io'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'js/io/c.js'), ESM);   // 두 단 깊이 — verifyAsar 가 윈도우(path.sep '\\')에서도 꺼내나(35 독립 리뷰 ①)
  fs.writeFileSync(path.join(dir, 'tests/t.js'), '// 검사 파일\n');
  return dir;
}

test('M5 스테이징 — 실릴 JS 만 · 주석 사라짐 · /*! 남음 · 다시 돌리면 찌꺼기 지움', NEED, () => {
  const dir = fakeApp();
  fs.mkdirSync(path.join(dir, MD.STAGE), { recursive: true });
  fs.writeFileSync(path.join(dir, MD.STAGE, 'old.js'), 'stale');
  const r = MD.stage(dir, ['**/*', '!tests']);
  assert.deepEqual(r.files, ['js/a.js', 'js/io/c.js', 'main.js']);   // js/io/c.js = M6 두 단 깊이 픽스처(fe8da93c2) — 실릴 JS 라 스테이징도 된다
  assert.equal(fs.existsSync(path.join(dir, MD.STAGE, 'old.js')), false, '지난 빌드 찌꺼기');
  assert.equal(fs.existsSync(path.join(dir, MD.STAGE, 'tests/t.js')), false, '안 실릴 파일은 스테이징도 안 함');
  const main = fs.readFileSync(path.join(dir, MD.STAGE, 'main.js'), 'utf8');
  assert.ok(main.startsWith('/*! GODITOR 고지'), '고지');
  assert.ok(!main.includes('줄 주석') && !main.includes('블럭 주석'), `주석 남음: ${main}`);
  assert.ok(r.after < r.before, `${r.before} → ${r.after}`);
  assert.equal(fs.readFileSync(path.join(dir, 'main.js'), 'utf8'), CLASSIC, '원본(개발 소스)은 그대로');
});

test('M6 asar 검증 — 스테이징 asar 통과 · 원본 asar «다름» · 고지 잃으면 «사라짐»', NEED, async () => {
  const asar = require('@electron/asar');
  const dir = fakeApp();
  MD.stage(dir, ['**/*', '!tests']);
  const pack = async (name, fill) => {
    const src = path.join(dir, `_pack-${name}`);
    fs.mkdirSync(path.join(src, 'js/io'), { recursive: true });
    fill(src);
    const out = path.join(dir, `${name}.asar`);
    await packAsar(asar, src, out);
    return out;
  };
  const copyStaged = (src) => { for (const f of ['main.js', 'js/a.js', 'js/io/c.js']) fs.copyFileSync(path.join(dir, MD.STAGE, f), path.join(src, f)); };
  const good = await pack('good', copyStaged);
  assert.deepEqual(MD.verifyAsar(good, dir), []);
  const raw = await pack('raw', (src) => { for (const f of ['main.js', 'js/a.js', 'js/io/c.js']) fs.copyFileSync(path.join(dir, f), path.join(src, f)); });
  assert.ok(MD.verifyAsar(raw, dir).some((p) => p.startsWith('스테이징 사본과 다름')), '원본이 실리면 잡아야 함');
  const stripped = await pack('stripped', (src) => {
    copyStaged(src);
    fs.writeFileSync(path.join(src, 'main.js'), fs.readFileSync(path.join(src, 'main.js'), 'utf8').replace(/^\/\*![^]*?\*\//, ''));
  });
  assert.ok(MD.verifyAsar(stripped, dir).some((p) => p === '/*! 고지 사라짐: main.js'), '고지');
  const extra = await pack('extra', (src) => { copyStaged(src); fs.writeFileSync(path.join(src, 'js/b.js'), '// 원본\n'); });
  assert.ok(MD.verifyAsar(extra, dir).includes('minify 안 된 채 실림: js/b.js'));
  const withMap = await pack('map', (src) => { copyStaged(src); fs.mkdirSync(path.join(src, 'node_modules/dep'), { recursive: true }); fs.writeFileSync(path.join(src, 'node_modules/dep/i.js.map'), '{}'); });
  assert.ok(MD.verifyAsar(withMap, dir).includes('.map 실림: node_modules/dep/i.js.map'), 'asar 안 .map');
  fs.mkdirSync(path.join(dir, 'good.asar.unpacked/node_modules/node-pty'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'good.asar.unpacked/node_modules/node-pty/x.js.map'), '{}');
  assert.ok(MD.verifyAsar(good, dir).includes('.map 실림(unpacked): node_modules/node-pty/x.js.map'), 'unpacked .map');
});

/* 314 MINIFY-DIST-M6-PARALLEL-FLAKY-01 — 전수(DOM 같이)에서만 M6 빨강 «스테이징 사본과 다름: js/io/c.js · main.js · 고지 사라짐»(앞 파일 a.js 는 통과).
   뿌리: @electron/asar 3.4.1 createPackage 는 마지막에 out.end() 만 돌려주고 쓰기 끝을 안 기다린다(lib/disk.js writeFileListToStream)
   → 디스크가 바쁘면 await 뒤에도 꼬리(뒤 파일)가 아직 없다. 여기선 쓰기마다 늦춰 «바쁜 디스크»를 늘 만든다. */
test('M6b 느린 디스크 — createPackage 가 쓰기 끝을 안 기다려도 스테이징 asar 검증 = 문제 0', NEED, async () => {
  const asar = require('@electron/asar');
  const dir = fakeApp();
  MD.stage(dir, ['**/*', '!tests']);
  const src = path.join(dir, '_pack-slow');
  fs.mkdirSync(path.join(src, 'js/io'), { recursive: true });
  for (const f of ['main.js', 'js/a.js', 'js/io/c.js']) fs.copyFileSync(path.join(dir, MD.STAGE, f), path.join(src, f));
  /* «바쁜 디스크»를 시간 없이(고정 잠 0 · unit-fixed-sleep S1): 헤더 두 조각(크기·헤더 — createPackage 가 그 끝을 기다린다)은 그대로 보내고,
     그 뒤 쓰기는 out.end() 가 불린 «다음 바퀴»까지 잡아 둔다 → await createPackage 가 돌아온 순간 꼬리가 아직 디스크에 없다(전수 부하 때와 같은 꼴). */
  const P = fs.WriteStream.prototype, w = P._write, wv = P._writev, e = P.end;
  let release, passed = 0; const gate = new Promise((r) => { release = r; });
  P._write = function (c, enc, cb) { if (passed < 2) { passed++; return w.call(this, c, enc, cb); } gate.then(() => w.call(this, c, enc, cb)); };
  P._writev = function (chunks, cb) { if (passed < 2) { passed += chunks.length; return wv.call(this, chunks, cb); } gate.then(() => wv.call(this, chunks, cb)); };
  P.end = function (...a) { setImmediate(release); return e.apply(this, a); };
  try {
    const out = path.join(dir, 'slow.asar');
    await packAsar(asar, src, out);
    assert.deepEqual(MD.verifyAsar(out, dir), []);
  } finally { P._write = w; P._writev = wv; P.end = e; release(); }
});

test('M9 고르기 — electron-builder 기본 제외(._* · .yarn — electron-builder.{yaml…ts}·.editorconfig 는 JS 가 아니라 목록 밖)와 출력 폴더(directories.output)를 따른다', () => {
  const dir = fakeApp();
  for (const [f, body] of [['js/._a.js', 'x'], ['.yarn/r.js', 'x'], ['out/mac/x.js', 'x'], ['dist/y.js', 'x']]) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), body); }
  const got = MD.listAppJs(dir, ['**/*', '!tests'], 'out');
  assert.deepEqual(got, ['js/a.js', 'js/io/c.js', 'main.js'], `고른 것 ${got}`);
  assert.ok(MD.listAppJs(dir, ['**/*', '!tests']).includes('out/mac/x.js'), '[지킴] 출력 폴더를 안 주면(기본 dist) out/ 은 앱 파일');
});

test('M7 소스 글자를 실행하는 런타임 — minify 한 report-buffer.js 도 scrubPaths 가 돈다', NEED, () => {
  const out = MD.minifyCode(fs.readFileSync(path.join(ROOT, 'js/report-buffer.js'), 'utf8'), 'js/report-buffer.js');
  const w = { addEventListener() {}, console: {} };
  new Function('window', out)(w);   // main/crash/scrub.js loadCanonical 과 같은 꼴
  const f = w.ReportBuffer && w.ReportBuffer.scrubPaths;
  assert.equal(typeof f, 'function');
  assert.notEqual(f('/Users/probe/x/y.txt'), '/Users/probe/x/y.txt');
});

/* M10 — 272행 MINIFY-SOURCEMAP-CI-ARTIFACT-01: 소스맵은 앱 «밖»(출력 폴더/sourcemaps) · 실릴 JS 마다 하나 · 원문 담음 · 압축본에 sourceMappingURL 0 · 지난 맵 지움 */
test('M10 소스맵 — 출력 폴더/sourcemaps 에 실릴 JS 마다 하나 · sources·sourcesContent = 원문 · 압축본·스테이징에 맵 흔적 0 · 다시 돌리면 지난 맵 지움', NEED, () => {
  const dir = fakeApp();
  const maps = MD.mapsDirOf(dir, undefined);
  assert.equal(maps, path.join(dir, 'dist', 'sourcemaps'), '기본 출력 폴더 dist(directories.output 없음)');
  fs.mkdirSync(maps, { recursive: true }); fs.writeFileSync(path.join(maps, 'old.js.map'), '{}');
  const r = MD.stage(dir, ['**/*', '!tests']);
  assert.equal(r.maps, maps);
  const got = [];
  (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else got.push(path.relative(maps, p).split(path.sep).join('/')); } })(maps);
  assert.deepEqual(got.sort(), r.files.map((f) => `${f}.map`).sort(), '★실릴 JS 마다 맵 하나 · 지난 맵(old.js.map) 지움');
  for (const rel of r.files) {
    const m = JSON.parse(fs.readFileSync(path.join(maps, `${rel}.map`), 'utf8'));
    assert.equal(m.version, 3);
    assert.deepEqual(m.sources, [rel], `${rel} sources`);
    assert.equal(m.sourcesContent[0], fs.readFileSync(path.join(dir, rel), 'utf8'), `${rel} ★원문 담음`);
    assert.ok(m.mappings.length > 0, `${rel} mappings`);
    assert.ok(!fs.readFileSync(path.join(dir, MD.STAGE, rel), 'utf8').includes('sourceMappingURL'), `${rel} ★압축본에 맵 주소 0(앱이 맵을 안 가리킴)`);
  }
  const staged = [];
  (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else staged.push(p); } })(path.join(dir, MD.STAGE));
  assert.equal(staged.filter((p) => p.endsWith('.map')).length, 0, '★스테이징(= asar 에 들 묶음)에 맵 0');
  assert.ok(!MD.listAppJs(dir, ['**/*', '!tests']).some((f) => f.startsWith('dist/')), '★출력 폴더는 실릴 JS 고르기 밖');
});

test('M8 배선 — 훅 · 스테이징 묶음 · esbuild 고정 판 · .gitignore', () => {
  const b = PKG.build;
  assert.equal(b.beforePack, './scripts/minify-dist.cjs');
  assert.equal(b.afterPack, './scripts/minify-dist.cjs');
  assert.equal(typeof MD.beforePack, 'function');
  assert.equal(typeof MD.afterPack, 'function');
  assert.ok(b.files.includes(`!${MD.STAGE}`), '본 묶음이 스테이징 폴더를 통째로 싣지 않게');
  assert.ok(b.files.includes('!**/*.map'), '.map 제외 — 의존성 동봉 소스맵(asar 68 · node-pty unpacked 19 실측)까지 뺀다');
  assert.ok(b.files.some((f) => f && f.from === MD.STAGE && f.to === '.'), '스테이징 묶음');
  assert.match(PKG.devDependencies.esbuild, /^\d+\.\d+\.\d+$/, '고정 판');
  assert.match(fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8'), /^\.minify-stage\/$/m);
  /* 272행 — 두 배포 일이 dist/sourcemaps 를 판 sha 이름 산출물로 올린다(없으면 실패 · 오래 둠) · 맵 폴더는 git 밖(dist/) */
  for (const os of ['mac', 'win']) {
    const y = fs.readFileSync(path.join(ROOT, `.github/workflows/release-${os}.yml`), 'utf8');
    const step = y.split(/\n(?=      - name: )/).find((b) => b.includes('path: dist/sourcemaps/')) || '';
    assert.match(step, new RegExp(`name: ${os}-sourcemaps-\\$\\{\\{ github\\.sha \\}\\}`), `${os} 소스맵 산출물 = 판 sha 이름`);
    assert.match(step, /if-no-files-found: error/, `${os} 맵 없으면 실패`);
    assert.doesNotMatch(step, /if: always\(\)/, `${os} 빌드 실패 뒤엔 안 돈다(272 후속 · 군소리 빨강 0)`);
    assert.match(step, /retention-days: (\d+)/); assert.ok(Number(step.match(/retention-days: (\d+)/)[1]) >= 30, `${os} 오래 둠`);
  }
  assert.match(fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8'), /^dist\/$/m, '맵 폴더(dist/sourcemaps)는 git 밖');
});
