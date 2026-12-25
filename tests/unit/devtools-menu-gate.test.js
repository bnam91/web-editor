/* devtools-menu-gate — 개발자 도구 «여는 길»이 전부 게이트를 지나는지 원문으로 잰다 (2026-09-19)
 *
 * ★겨누는 것: 오늘 결함의 모양 그대로 — 메뉴의 표준 role 「toggleDevTools」 가 배포판에서도
 *   ⌥⌘I 로 누구나 열었다. 누가 그 role 을 도로 넣거나, main 어딘가에서 openDevTools 를
 *   게이트 없이 부르거나, 가드 등록을 createWindow 뒤로 옮기면 여기가 빨개진다.
 * ★관리자코드 평문 스캔은 «해시로» 한다 — 이 파일에도 평문이 없다.
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { readSrc, toPosix } = require('./_srcread.js');
const { sliceBlock, sliceCall } = require('./_slice-block.js');

const ROOT = path.join(__dirname, '..', '..');
const MAIN = readSrc(ROOT, 'main.js');
const WIRE = readSrc(ROOT, 'main', 'gdt', 'wire.js');
const MODAL = readSrc(ROOT, 'js', 'settings', 'settings-modal.js');
const PRELOAD = readSrc(ROOT, 'preload.js');
const { CODE_KDF, _kdfMatches } = require(path.join(ROOT, 'main', 'devtools-gate.js'));

function walk(dir, out = []) {
  let ents = [];
  try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return out; }
  for (const e of ents) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(m?js|html|json|css)$/.test(e.name)) out.push(p);
  }
  return out;
}

test('M1 ★main/ 어디에도 표준 role 「toggleDevTools」 가 없다(role 은 게이트를 우회한다)', () => {
  const files = [path.join(ROOT, 'main.js'), ...walk(path.join(ROOT, 'main'))];
  const hits = files.filter((f) => /role\s*:\s*['"]toggleDevTools['"]/.test(fs.readFileSync(f, 'utf8')));
  assert.deepStrictEqual(hits.map((f) => toPosix(path.relative(ROOT, f))), []);
  assert.match(WIRE, /devToolsMenuItem\(\{\s*isMac,\s*allowed:\s*devToolsAllowed/);
});

test('M2 ★main 프로세스에서 openDevTools 를 직접 부르는 곳은 devtools-gate.js 뿐이다', () => {
  const files = [path.join(ROOT, 'main.js'), ...walk(path.join(ROOT, 'main'))]
    .filter((f) => !f.endsWith(path.join('main', 'devtools-gate.js')));
  const hits = files.filter((f) => /\.openDevTools\s*\(/.test(fs.readFileSync(f, 'utf8')));
  assert.deepStrictEqual(hits.map((f) => toPosix(path.relative(ROOT, f))), []);
});

test('M3 F12 핸들러는 --enable-logging 조건이 아니라 게이트를 거친다', () => {
  const cw = sliceBlock(MAIN, 'function createWindow()');
  const h = sliceCall(cw, "mainWindow.webContents.on('before-input-event'");
  assert.match(h, /F12/);
  assert.match(h, /_devtoolsGate\.toggleFor\(mainWindow\.webContents\)/);
  // 옛 조건(argv 에 --enable-logging 일 때만 핸들러를 붙임)이 createWindow 안에 남아 있지 않다
  assert.ok(!/argv\.includes\(\s*['"]--enable-logging['"]\s*\)\s*\)\s*\{\s*mainWindow\.webContents\.on\('before-input-event'/.test(cw),
    '--enable-logging 이 F12 를 감싸면 안 된다');
});

test('M4 ★가드 등록(install)은 whenReady·createWindow «앞»에 있다', () => {
  const inst = MAIN.indexOf('_devtoolsGate.install(app)');
  const ready = MAIN.indexOf('app.whenReady()');
  const cw = MAIN.indexOf('\n  createWindow();');
  assert.ok(inst > 0 && ready > 0 && cw > 0);
  assert.ok(inst < ready, 'install 이 whenReady 보다 앞');
  assert.ok(inst < cw, 'install 이 createWindow() 호출보다 앞');
  // 메뉴는 게터를 받아 짓는다(옛 인자 없는 buildAppMenu() 호출이 남아 있지 않다)
  assert.ok(!/\bbuildAppMenu\(\)/.test(MAIN), '인자 없는 buildAppMenu() 는 개발자 도구를 늘 숨긴다');
  assert.match(MAIN, /isDevToolsAllowed:\s*\(\)\s*=>\s*_devtoolsGate\.isAllowed\(\)/);
});

test('M5 계정이 바뀌는 자리(로그인·구글·로그아웃·persistApplied)에서 메뉴/강제닫기를 다시 한다', () => {
  assert.match(sliceCall(MAIN, "ipcMain.handle('auth:logout'"), /_devtoolsAuthChanged\(\)/);
  assert.match(sliceCall(MAIN, "ipcMain.handle('auth:login'"), /_devtoolsAuthChanged\(\)/);
  assert.match(sliceCall(MAIN, "ipcMain.handle('auth:google-login'"), /_devtoolsAuthChanged\(\)/);
  assert.match(sliceBlock(MAIN, 'function persistApplied('), /_devtoolsAuthChanged\(\)/);
  assert.match(sliceBlock(MAIN, 'function _devtoolsAuthChanged('), /_devtoolsGate\.enforce\(\)/);
});

test('M6 ⛔권한 확대 금지: isAdminAuthorized 는 개발자 도구 판정과 섞이지 않는다', () => {
  const body = sliceBlock(MAIN, 'function isAdminAuthorized(');
  assert.ok(!/devtools|ADMIN_EMAIL|coq3820/i.test(body));
});

test('M7 ★관리자코드 평문이 레포 어디에도 없다(scrypt 레코드로 스캔 — 따로 선 6자리 숫자 전수)', async () => {
  const dirs = ['js', 'main', 'pages', 'services', 'tests', 'css'].map((d) => path.join(ROOT, d));
  const files = [...dirs.flatMap((d) => walk(d)), path.join(ROOT, 'main.js'), path.join(ROOT, 'preload.js'), path.join(ROOT, 'index.html')];
  // 0919: 코드는 6자리 — 숫자 토큰 중 «따로 선» 6자리만 느린 KDF 로 잰다(비동기 병렬, 빠른 해시는 번들에서 뺐다)
  const byNum = new Map();
  for (const f of files) {
    let src = '';
    try { src = fs.readFileSync(f, 'utf8'); } catch (_) { continue; }
    for (const n of new Set(src.match(/(?<!\d)\d{6}(?!\d)/g) || [])) {
      if (!byNum.has(n)) byNum.set(n, []);
      byNum.get(n).push(toPosix(path.relative(ROOT, f)));
    }
  }
  const k = CODE_KDF;
  const scrypt = (n) => new Promise((res) => crypto.scrypt(n, Buffer.from(k.salt, 'hex'), k.keylen || 32,
    { N: k.N, r: k.r, p: k.p, maxmem: 256 * 1024 * 1024 }, (e, buf) => res(e ? '' : buf.toString('hex'))));
  const hits = [];
  await Promise.all([...byNum.keys()].map(async (n) => { if ((await scrypt(n)) === k.hash) hits.push(...byNum.get(n)); }));
  assert.ok(files.length > 100, '스캔 대상이 비었으면 검사가 헛돈다');
  assert.ok(byNum.size > 10, '6자리 숫자 토큰이 너무 적다 — 스캔이 헛돈다');
  assert.deepStrictEqual(hits, []);
  // 양성대조: 레코드 검사기 자체가 살아 있다(엉뚱한 값은 false)
  assert.strictEqual(_kdfMatches('000000', k), false);
});

test('M8 톱니바퀴 「디버깅」 탭: 있고 · MVP 비활성 목록에 없고 · 진입 시 렌더 · 입력 키 격리', () => {
  assert.match(MODAL, /data-tab="debug">Debug</);   // ★기대 바뀜(지디 261224 A 한글 · 0.9.16 83 설정 창 테두리 영어): 탭 글 «디버깅» → «Debug» · 열쇠 data-tab="debug" 무변
  assert.match(MODAL, /data-pane="debug"/);
  const dis = MODAL.match(/const MVP_DISABLED_TABS = \[([^\]]*)\]/);
  assert.ok(dis, 'MVP_DISABLED_TABS 선언');
  assert.ok(!/debug/.test(dis[1]));
  assert.match(dis[1], /'dev'/);
  assert.match(MODAL, /if \(tab === 'debug'\) renderDebugPane\(\)/);
  const body = sliceBlock(MODAL, 'async function renderDebugPane(');
  assert.match(body, /type="password"/);
  assert.match(body, /inputmode="numeric"/);
  assert.match(body, /autocomplete="off"/);
  assert.match(body, /e\.stopPropagation\(\)/);
  assert.match(body, /코드가 맞지 않습니다/);
  assert.match(body, /잠시 후 다시 시도하세요/);
  assert.match(PRELOAD, /devtools:\s*\{[\s\S]*?devtools:state[\s\S]*?devtools:unlock[\s\S]*?devtools:open/);
});

/* ── 이벨류에이터 픽스 라운드(2026-09-19): «띄울 때 여는» 디버깅 길(CDP·inspect) ──
   ★main.js 의 차단 블록 «원문»을 잘라 가짜 app·process 로 «실행»한다 — 모양이 아니라 행동을 잰다. */
/* ★0920 pkgguard: asar = 스톡 Electron 으로 app.asar 를 띄움(app.isPackaged=false, asar 안에서 로드됨).
   판정 헬퍼는 main.js `_isPackagedBuild` «원문»을 같이 떼어 주입한다(_pkgbuild.js). */
function runLaunchBlock({ packaged, asar = false, argv = ['/A/GODITOR'], switches = [], env = {}, admin = false }) {
  const start = MAIN.indexOf('(function _blockDebugLaunchInPackaged()');
  assert.ok(start > 0, '차단 블록이 main.js 에 있다');
  const end = MAIN.indexOf('})();', start);
  const src = MAIN.slice(start, end + 5);
  const calls = { appExit: 0, procExit: 0 };
  class Exit extends Error {}
  const app = {
    isPackaged: packaged,
    commandLine: { hasSwitch: (s) => switches.includes(s) },
    exit: () => { calls.appExit++; },
  };
  const proc = { argv, execArgv: [], env, exit: () => { calls.procExit++; throw new Exit(); } };
  const req = (p) => (p === './main/devtools-gate' ? require(path.join(ROOT, 'main', 'devtools-gate.js')) : require(p));
  const quiet = { error() {}, warn() {}, log() {} };
  const fn = new Function('app', 'process', 'require', 'isAdminAuthorized', 'console', '_isPackagedBuild', src);
  const { makePkgBuild } = require('./_pkgbuild.js');
  try { fn(app, proc, req, () => admin, quiet, makePkgBuild({ appIsPackaged: packaged, asar })); } catch (e) { if (!(e instanceof Exit)) throw e; }
  return calls;
}

test('M9 ★배포판을 --remote-debugging-port/--inspect 로 띄우면 «뜨기 전에» 끈다(운영자 admin 도) · dev·평범한 실행은 그대로', () => {
  // 배포판 + CDP → 종료
  let c = runLaunchBlock({ packaged: true, argv: ['/A/GODITOR', '--remote-debugging-port=9222', '--remote-allow-origins=*'] });
  assert.strictEqual(c.procExit, 1, 'CDP 인자면 종료');
  c = runLaunchBlock({ packaged: true, switches: ['remote-debugging-pipe'] });
  assert.strictEqual(c.procExit, 1, 'Chromium 스위치로 들어온 pipe 도 종료');
  c = runLaunchBlock({ packaged: true, argv: ['/A/GODITOR', '--inspect=9229'] });
  assert.strictEqual(c.procExit, 1, '메인 Node 디버거도 종료');
  // 배포판 + 평범한 실행 → 안 끈다
  c = runLaunchBlock({ packaged: true, argv: ['/A/GODITOR', '/Users/x/a.gdt'] });
  assert.strictEqual(c.procExit + c.appExit, 0, '평범한 실행은 그대로');
  // dev → CDP 여도 안 끈다(검증 흐름 보존)
  c = runLaunchBlock({ packaged: false, argv: ['e', '.', '--remote-debugging-port=9334', 'admin'] });
  assert.strictEqual(c.procExit + c.appExit, 0, 'dev 는 CDP 로 검증한다 — 건드리지 않는다');
  // 0919 QA: 운영자 admin(인자+토큰+admin.allow — 셋 다 사용자 손)이어도 배포판 CDP 는 종료
  c = runLaunchBlock({ packaged: true, argv: ['/A/GODITOR', '--remote-debugging-port=9222', 'admin'], admin: true });
  assert.strictEqual(c.procExit, 1, 'admin.allow 자가 발급으로 CDP 를 열면 안 된다');
});

test('M9b ★0920 pkgguard: 스톡 Electron + app.asar(app.isPackaged=false) 로 CDP·--inspect 를 켜면 종료 · NODE_OPTIONS --require 도', () => {
  let c = runLaunchBlock({ packaged: false, asar: true, argv: ['/r/electron', '/tmp/x/app.asar', '--remote-debugging-port=9502'] });
  assert.strictEqual(c.procExit, 1, '★스톡 Electron + asar + CDP 가 열렸다');
  c = runLaunchBlock({ packaged: false, asar: true, argv: ['/r/electron', '/tmp/x/app.asar', '--inspect=9229'] });
  assert.strictEqual(c.procExit, 1);
  c = runLaunchBlock({ packaged: false, asar: true, argv: ['/r/electron', '/tmp/x/app.asar'], env: { NODE_OPTIONS: '--require /tmp/evil.js' } });
  assert.strictEqual(c.procExit, 1, '퓨즈 없는 런타임의 NODE_OPTIONS 코드 주입');
  // 퓨즈 있는 정식 배포본은 NODE_OPTIONS 를 무시한다 → 전역 --require 가 있어도 앱은 뜬다(오탐 방지)
  c = runLaunchBlock({ packaged: true, argv: ['/A/GODITOR'], env: { NODE_OPTIONS: '--require /corp/tool.js' } });
  assert.strictEqual(c.procExit + c.appExit, 0, '정식 배포본이 안 먹는 NODE_OPTIONS 때문에 안 떴다');
  // 스톡 Electron + asar + 평범한 실행 → 안 끈다
  c = runLaunchBlock({ packaged: false, asar: true, argv: ['/r/electron', '/tmp/x/app.asar'] });
  assert.strictEqual(c.procExit + c.appExit, 0);
  // 음성대조: dev 폴더 로드는 CDP·NODE_OPTIONS 그대로
  c = runLaunchBlock({ packaged: false, asar: false, argv: ['e', '.', '--remote-debugging-port=9334'], env: { NODE_OPTIONS: '--require x' } });
  assert.strictEqual(c.procExit + c.appExit, 0, 'dev 가 막혔다');
});

test('M10 차단 블록 자리: path·fs 선언 뒤, userData 이사·크래시 기록기·단일인스턴스 잠금보다 앞', () => {
  const at = MAIN.indexOf('(function _blockDebugLaunchInPackaged()');
  assert.ok(at > MAIN.indexOf("const path = require('path')"), 'path 뒤');
  assert.ok(at > MAIN.indexOf("const fs = require('fs')"), 'fs 뒤');
  assert.ok(at < MAIN.indexOf('(function _migrateUserDataDir()'), '이사 앞');
  assert.ok(at < MAIN.indexOf("require('./main/crash')"), '크래시 기록기 앞');
  assert.ok(at < MAIN.indexOf('app.whenReady('), 'whenReady 앞');
  // ⛔조이는 테스트 훅(GODITOR_FORCE_PACKAGED_GATE)으로 «푸는» 길이 생기면 안 된다
  const end = MAIN.indexOf('})();', at);
  assert.ok(!/GODITOR_FORCE_PACKAGED_GATE|GODITOR_ALLOW/.test(MAIN.slice(at, end)), 'env 로 푸는 비상구 없음');
});

test('M11 빌드 퓨즈: RunAsNode·NODE_OPTIONS·--inspect(+SIGUSR1) 를 끈다', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const f = pkg.build && pkg.build.electronFuses;
  assert.ok(f, 'build.electronFuses 가 있다');
  assert.strictEqual(f.runAsNode, false);
  assert.strictEqual(f.enableNodeOptionsEnvironmentVariable, false);
  assert.strictEqual(f.enableNodeCliInspectArguments, false);
  // 퓨즈를 바꾸면 arm64 ad-hoc 서명이 깨질 수 있어 electron-builder 가 다시 서명하게 한다(T-056 2라운드)
  assert.strictEqual(f.resetAdHocDarwinSignature, true);
  // 0919 QA: app.asar 를 풀어 devtools-gate.js 를 고쳐 다시 묶거나(무결성), asar 를 지우고 resources/app 폴더를 두면(asar 전용)
  //   «메인 프로세스에서 잠근다»는 전제가 깨진다 — 두 퓨즈로 막는다.
  assert.strictEqual(f.enableEmbeddedAsarIntegrityValidation, true, 'asar 무결성 검증 퓨즈');
  assert.strictEqual(f.onlyLoadAppFromAsar, true, 'asar 에서만 앱 로드 퓨즈');
  assert.notStrictEqual(pkg.build.asar, false, 'asar 를 끄면 onlyLoadAppFromAsar 로 앱이 안 뜬다');
  // runAsNode=false 면 main 의 child_process.fork 가 깨진다 — 앱 코드에 fork 가 없어야 한다
  const files = ['main.js', ...walk(path.join(ROOT, 'main')).map(p => path.relative(ROOT, p)), ...walk(path.join(ROOT, 'services')).map(p => path.relative(ROOT, p))]
    .filter(p => /\.m?js$/.test(p));
  const code = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');   // 주석 제외(설명 문장은 사용처가 아니다)
  const forks = files.filter(p => /\bfork\s*\(|ELECTRON_RUN_AS_NODE/.test(code(p)));
  assert.deepStrictEqual(forks, [], 'main/services 에 fork·ELECTRON_RUN_AS_NODE 사용처 없음');
});
