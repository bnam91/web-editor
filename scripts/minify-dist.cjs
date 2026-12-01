/* minify-dist — 배포 빌드에서 «패키징될 사본만» JS 를 minify 한다(0.9.12 APP-MINIFY-DIST-JS-01 · 현빈 261117).
 *   package.json build.beforePack / build.afterPack 가 이 파일의 같은 이름 내보내기를 부른다(app-builder-lib resolveFunction = m[name]).
 *   CI 는 `npx electron-builder` 를 직접 부르므로 감싸는 npm 스크립트가 아니라 «빌드 설정 훅»이어야 빠지지 않는다.
 *
 *   beforePack: 앱이 실을 JS 를 electron-builder 자신의 FileMatcher(build.files 그대로 + 기본 제외)로 고른다
 *     → esbuild transform(minify) → .minify-stage/<같은 상대 경로>.
 *     build.files 의 { from: ".minify-stage", to: "." } 묶음이 asar 에 «먼저» 들어가 원본을 이긴다
 *     (asarUtil.pack: 앱 본 묶음 fileSets[0] 을 맨 끝에 · 같은 경로는 첫 항목만). ⛔asar 를 뒤에서 고치지 않는다 — 무결성 퓨즈.
 *   afterPack: app.asar 를 열어 앱 JS(node_modules 밖)가 «전부» 스테이징 사본과 같고 /*! 고지가 남았는지 잰다 — 어긋나면 빌드 실패.
 *     .map 은 asar·app.asar.unpacked 어디에도 0(build.files "!**\/*.map" — 의존성 동봉 소스맵 68+19 실측 261117).
 *     앱 JS 소스맵은 beforePack 이 <출력>/sourcemaps/<경로>.map 에 따로 쓴다(272행 · 앱 밖 · CI 가 판 sha 산출물로 올림 · 압축본에 sourceMappingURL 0).
 *     (위 «첫 항목이 이긴다»는 electron-builder 속사정이라 판이 바뀌면 조용히 원본이 실릴 수 있다 → 여기서 막는다.)
 *
 *   개발 소스(js/·main.js·preload.js)는 읽기만 한다 · npm start 무관(electron-builder 만 이 훅을 부른다).
 *   esbuild 규칙:
 *     · format 미지정 — 고전 <script> 는 top-level 이름을 그대로 둔다(파일끼리 전역을 나눠 쓴다 · onclick="x()" 문자열).
 *       import/export 가 있는 파일은 esbuild 가 ESM 으로 읽어 «모듈 안» 이름만 줄인다(내보낸 이름은 그대로).
 *     · keepNames 끔 — 켜면 고전 스크립트 top-level 에 var 도우미(a·r 같은 짧은 이름)를 심어 남의 전역을 덮는다.
 *       함수 .name 에 기대는 우리 코드는 실측 0(r.constructor.name = CSSOM 내장 클래스뿐).
 *     · legalComments inline — /*! · @license · @preserve 주석은 남긴다(역분석 금지 고지).
 *     · target esnext — 문법 낮추기 0 ⇒ 파일 머리에 도우미가 안 생긴다 · charset utf8 — 한글 문자열을 \u 로 안 늘린다.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const STAGE = '.minify-stage';
const JS_RE = /\.(js|mjs|cjs)$/;
const ESBUILD_OPTS = { minify: true, legalComments: 'inline', target: 'esnext', loader: 'js', charset: 'utf8' };

/* 272행 MINIFY-SOURCEMAP-CI-ARTIFACT-01 — 소스맵은 «따로»(external: 압축본에 sourceMappingURL 주석 0 · 앱엔 안 실림) · sourcesContent 담음(CI 산출물에서 충돌 보고 줄 번호를 원본으로 되돌리게) */
function _transform(src, sourcefile) {
  let esbuild; try { esbuild = require('esbuild'); } catch (e) { throw new Error(`[minify-dist] esbuild 없음 — 배포 빌드는 압축 필수 · npm ci 로 devDependencies(esbuild 고정 판)를 받아라 (${e.message.split('\n')[0]})`); }
  return esbuild.transformSync(src, { ...ESBUILD_OPTS, sourcefile, sourcemap: 'external', sourcesContent: true });
}
function minifyCode(src, sourcefile) { return _transform(src, sourcefile).code; }

/** 본 묶음 패턴만 — package.json 날것(문자열 줄)과 electron-builder 가 훅에 넘기는 정리본([{ filter:[…] }, { from, filter }]) 둘 다 받는다(실측).
 *  from 이 있는 묶음(스테이징 등)은 본 묶음이 아니다. */
function mainPatterns(files) {
  const out = [];
  for (const f of files || []) {
    if (typeof f === 'string') out.push(f);
    else if (f && f.from == null && f.to == null) out.push(...[].concat(f.filter || []));
  }
  return out;
}

/** 앱 본 묶음과 같은 판정 —build.files 패턴 + electron-builder 기본 제외(getMainFileMatchers 와 같은 두 줄) + 출력·빌드자원·스테이징. */
function _filter(appDir, patterns, outDir = 'dist') {
  const { FileMatcher, excludedExts, excludedNames } = require('app-builder-lib/out/fileMatcher');
  const m = new FileMatcher(appDir, '.', (p) => p, mainPatterns(patterns));
  /* 출력 폴더 = build.directories.output(기본 dist) — 프로젝트 밖·위(..)면 셀 것 없음 · app-builder-lib fileMatcher.js:144-147 과 같은 판정 */
  const rel = path.relative(appDir, path.resolve(appDir, outDir)).split(path.sep).join('/');
  const outs = new Set(['dist']); if (rel && !rel.startsWith('.')) outs.add(rel);
  /* electron-builder 기본 제외(fileMatcher.js:157-168) 를 다 따른다 — 덜 빼면 «더 많이» 골라 afterPack 이 못 잡는다(35 독립 리뷰 ② 261127) */
  for (const p of [...[...outs].map((o) => `!${o}{,/**/*}`), '!build', `!${STAGE}`, `!**/*.{${excludedExts},pdb}`, '!**/._*', '!**/electron-builder.{yaml,yml,json,json5,toml,ts}', `!**/{${excludedNames}}`, '!.yarn{,/**/*}', '!.editorconfig', '!.yarnrc.yml']) m.addPattern(p);
  return m.createFilter();
}

/** 앱이 실을 JS 의 appDir 상대 경로('/' 구분) — node_modules 는 따로 모아 싣고(의존성) 이번 범위 밖. */
function listAppJs(appDir, patterns, outDir) {
  const keep = _filter(appDir, patterns, outDir);
  const out = [];
  (function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name === 'node_modules' || ent.name === '.git') continue;
      const full = path.join(dir, ent.name);
      const st = fs.lstatSync(full);
      if (st.isSymbolicLink() || !keep(full, st)) continue;
      if (st.isDirectory()) walk(full);
      else if (JS_RE.test(ent.name)) out.push(path.relative(appDir, full).split(path.sep).join('/'));
    }
  })(appDir);
  return out.sort();
}

/** 스테이징 — 매번 비우고 새로 쓴다(지난 빌드 찌꺼기가 실리지 않게). 돌려줌 = 상대 경로 목록. */
/** 소스맵 자리 = 출력 폴더 안(electron-builder 가 앱에서 빼는 곳 · _filter 도 뺀다) — CI 가 <출력>/sourcemaps 를 판 sha 이름 산출물로 올린다(release-*.yml) */
const mapsDirOf = (appDir, outDir) => path.join(appDir, outDir || 'dist', 'sourcemaps');

function stage(appDir, patterns, outDir) {
  const dir = path.join(appDir, STAGE), maps = mapsDirOf(appDir, outDir);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.rmSync(maps, { recursive: true, force: true });   // 지난 빌드 맵이 섞이면 다른 판 줄 번호로 읽힌다
  const files = listAppJs(appDir, patterns, outDir);
  let before = 0, after = 0;
  for (const rel of files) {
    const src = fs.readFileSync(path.join(appDir, rel), 'utf8');
    const { code, map } = _transform(src, rel);
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), code);
    fs.mkdirSync(path.dirname(path.join(maps, rel)), { recursive: true });
    fs.writeFileSync(path.join(maps, `${rel}.map`), map);
    before += Buffer.byteLength(src); after += Buffer.byteLength(code);
  }
  return { files, before, after, maps };
}

const _notice = (s) => (s.startsWith('/*!') ? s.slice(0, s.indexOf('*/') + 2) : null);

/** asar 안 앱 JS 가 스테이징과 «같은 집합·같은 내용»인지 + 원본 머리 /*! 고지가 그대로인지. 돌려줌 = 문제 목록(빈 배열 = 통과). */
function verifyAsar(asarPath, appDir) {
  const asar = require('@electron/asar');
  const stageDir = path.join(appDir, STAGE);
  const staged = new Set(listStaged(stageDir));
  const all = asar.listPackage(asarPath, { isPack: false }).map((p) => p.replace(/^[\\/]+/, '').split(/[\\/]/).join('/'));
  const packed = all.filter((p) => JS_RE.test(p) && !p.startsWith('node_modules/') && !p.includes('/node_modules/'));
  const problems = [];
  /* .map 0 — build.files 의 "!**\/*.map" 이 앱·의존성(asar 안)과 asarUnpack(node-pty 등 app.asar.unpacked) 둘 다에서 뺐는지 */
  for (const rel of all) if (/\.map$/i.test(rel)) problems.push(`.map 실림: ${rel}`);
  for (const rel of listStaged(`${asarPath}.unpacked`)) if (/\.map$/i.test(rel)) problems.push(`.map 실림(unpacked): ${rel}`);
  for (const rel of packed) {
    if (!staged.has(rel)) { problems.push(`minify 안 된 채 실림: ${rel}`); continue; }
    const got = asar.extractFile(asarPath, rel.split('/').join(path.sep)).toString('utf8');   // @electron/asar 는 path.sep 로 쪼갠다(filesystem.js:60) — '/' 그대로면 윈도우에서 두 단 깊이부터 not found(35 독립 리뷰 ① 261127)
    if (got !== fs.readFileSync(path.join(stageDir, rel), 'utf8')) problems.push(`스테이징 사본과 다름(원본이 이김?): ${rel}`);
    const n = _notice(fs.readFileSync(path.join(appDir, rel), 'utf8'));
    if (n && !got.startsWith(n)) problems.push(`/*! 고지 사라짐: ${rel}`);
  }
  const packedSet = new Set(packed);
  for (const rel of staged) if (!packedSet.has(rel)) problems.push(`스테이징했는데 안 실림: ${rel}`);
  return problems;
}

function listStaged(stageDir) {
  const out = [];
  if (!fs.existsSync(stageDir)) return out;   // app.asar.unpacked 는 asarUnpack 이 없으면 안 생긴다
  (function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else out.push(path.relative(stageDir, full).split(path.sep).join('/'));
    }
  })(stageDir);
  return out.sort();
}

async function beforePack(context) {
  const appDir = path.resolve(context.packager.info.appDir);   // electron-builder 가 './' 로 준다(실측) — 상대면 매처가 전부 거른다
  const r = stage(appDir, context.packager.config.files, context.packager.config.directories?.output);
  console.log(`  • minify-dist  JS ${r.files.length}개  ${r.before} → ${r.after} 바이트 (${((100 * r.after) / r.before).toFixed(1)}%) · 소스맵 ${r.maps}(앱 밖 · CI 산출물)`);
}

async function afterPack(context) {
  const appDir = path.resolve(context.packager.info.appDir);   // electron-builder 가 './' 로 준다(실측) — 상대면 매처가 전부 거른다
  const asarPath = path.join(context.packager.getResourcesDir(context.appOutDir), 'app.asar');
  const problems = verifyAsar(asarPath, appDir);
  if (problems.length) throw new Error(`minify-dist 검증 실패 ${problems.length}건:\n  ${problems.slice(0, 20).join('\n  ')}`);
  console.log(`  • minify-dist  asar 검증 통과 (${asarPath})`);
}

module.exports = { beforePack, afterPack, minifyCode, listAppJs, stage, verifyAsar, mapsDirOf, STAGE, ESBUILD_OPTS };
