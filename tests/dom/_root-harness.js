/* _root-harness — 1001 묶음 DOM 시험 공용 부품: «어느 판»의 파일을 싣는지 바꿔 끼운다.
 * ★양성대조: GD1001_ROOT=<고치기 전 판(7699ea33) 체크아웃 경로> 로 돌리면 같은 시험이 옛 판을 잰다.
 *   기본은 이 레포. 시험 파일마다 손으로 경로를 적지 않게 한 곳에 둔다. */
const fs = require('fs');
const path = require('path');
const ROOT = process.env.GD1001_ROOT || path.join(__dirname, '..', '..');
const ORIGIN = 'http://goditor.dom.test';
const MIME = { '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png' };
/* ★★워커 경합 고침(2026-10-14 지디) — ★route 핸들러가 ★goto 마다 ★2.6MB(111파일)를 ★디스크에서 다시 읽었다.
 *   ★워커 4개가 ★동시에 치면 ★같은 검사가 ★3~12배 느려지고 ★timeout 턱을 넘는다
 *   (★실측: workers=1 에서 177/177 초록 · workers=4 저부하에서 ✘1 · 인텔 고부하 전수에서 failed 15).
 *   ⇒ ★읽은 것을 캐시하되 ★★키에 ★mtimeMs＋size 를 넣는다 — ★런 중 파일이 바뀌면 ★자동으로 다시 읽어
 *     ★「옛 내용을 돌려주는 ★거짓 초록」이 ★나지 않는다. ⛔단순 Map 캐시였다면 그 위험이 있었다.
 *   ★두 곳(boot · bootApp)이 같은 일을 하므로 ★여기 한 함수로 둔다(★명부가 둘이면 파생시켜 하나로). */
const _fileCache = new Map();
function _serveFile(f) {
  let st;
  try { st = fs.statSync(f); } catch { return null; }
  if (st.isDirectory()) return null;
  const key = f + '\0' + st.mtimeMs + '\0' + st.size;
  const hit = _fileCache.get(f);
  if (hit && hit.key === key) return hit.body;
  const body = fs.readFileSync(f);
  _fileCache.set(f, { key, body });
  return body;
}

if (process.env.GD1001_ROOT) console.warn(`[1001] ★양성대조 모드 — ${ROOT}`);

async function boot(page, html, { ready = true } = {}) {
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.route(`${ORIGIN}/**`, async (r) => {
    const u = new URL(r.request().url());
    if (u.pathname === '/__h.html') return r.fulfill({ contentType: 'text/html', body: html });
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT)) return r.fulfill({ status: 404, body: '' });
    const b = _serveFile(f);
    if (b === null) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ contentType: MIME[path.extname(f)] || 'text/plain', body: b });
  });
  await page.goto(`${ORIGIN}/__h.html`);
  if (ready) await page.waitForFunction(() => window.__ready === true, null, { timeout: 15000 });
  return errs;
}
const src = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
module.exports = { ROOT, ORIGIN, boot, src };

/* ★311 SETTLE-MIN-MS-3000-LOCKS-NOTHING-01 — 정착 역산 꼴(ft3 · w2d08 · _cr-harness)의 두 수 한 자리. 세 벌을 파생으로 하나로 모았다.
 * ★SETTLE_MIN_MS 3000 출처: 관측 최대 574ms(w2d08 64 · _cr 14 · ft3 5 표본 · 낮은 부하 · 261031 S7 · 판 8dd83281 사본 ×1) · 3000 = 그 최대의 약 5.2 배 · 이 수는 «정착 시간»이 아니라 «예산 온전함»의 바닥이다 · 처음 값은 선례 ft3 에서 옮김 · ⬜ 높은 부하 판 표본 없다.
 * ★SETTLE_ROOM_SHARE 0.6 출처: 미측 — 선례 ft3 에서 옮김 · 잰 값 없음.
 * 뜻: 마감 = 남은 시험 시간 × SETTLE_ROOM_SHARE · 그 몫이 SETTLE_MIN_MS 보다 적으면 재지 않고 이름(SETTLE-BUDGET-EXCEEDS-TEST-TIMEOUT)으로 던진다.
 * 옮겨 온 값(이 수를 정한 값 아님): 유닛 전수 2026-10-31 13:00:48~13:06:52 · 판 816a57f2 · Intel · node v25.8.0 — 총 302s · 가장 느린 시험 css-token-lint ② --rev 167s · cancelled 0. */
module.exports.SETTLE_ROOM_SHARE = 0.6;
module.exports.SETTLE_MIN_MS = 3000;

/* ★앱 통째로(index.html + 전 스크립트) 헤드리스로 띄운다 — 창을 안 띄우고 «실제 모듈 + 실제 마우스·키»로 잰다.
 *   (규율 ②: QA 창이 현빈 키 입력을 가로채면 안 된다 — 이건 브라우저 창 자체가 없다.)
 *   electronAPI 는 «모든 호출이 null 을 돌려주는» 가짜.
 *
 * ★이 하네스를 믿는 근거(양성대조 — «뜬다»가 아니라 «맞게 돈다»를 잰 사실, 2026-10-01 태양):
 *   · 「오류 0건으로 뜬다」만으로는 근거가 아니다. 아래는 «고치기 전 판 7699ea33» 에서 같은 시험이 빨강이었던 기록이다.
 *   · frame-zoom-group-select B1-b — 7699ea33 빨강 / 고친 판 초록. 그리고 같은 하네스에서 B1-0·B1-a(⌘클릭 길)는
 *     옛 판에서도 초록 ⇒ 이 하네스는 «선택 방법(⇧ vs ⌘)»의 차이를 실제 앱과 같은 코드로 가른다.
 *     (코드 읽기 진단 둘이 이 하네스 측정으로 «틀렸다»고 판명됐다 — 하네스가 진단보다 앞선다.)
 *   · overlay-align O1~O5 — 7699ea33 빨강(그 판엔 패널이 없다) / 고친 판 초록. O6 은 지키는 시험(양쪽 초록).
 *   · 2026-10-02 asset-drop-position: 이 하네스로 잡은 두 원인(÷배율 없음 · 세로 중심 60→110)을 고친 뒤
 *     실앱 «사람 손» 끌기에서 현빈이 확인(놓은 자리에 들어감). ⚠️한 건에서 맞았다는 것뿐 — 「하네스 = 실앱」으로 넓히지 않는다.
 * ⛔이 하네스로 «못 재는» 축(electronAPI 가짜라서): 파일 저장·불러오기, 템플릿 index/canvas 파일, 스크래치패드 IndexedDB 의
 *   «다른 프로젝트·재기동 뒤» 영속, 네이티브 메뉴·창·포커스. 항목별 명부는 커밋 메시지·지디 보고에 «이름으로» 적는다. */
/* opts.overlay(선택 · CSS 토큰 통일 레인 0 261118): Map<'/경로', Buffer|null> — 그 경로만 이 내용으로(null = 404) 낸다. 없으면 예전과 한 글자도 같은 길.
   («핀 판» 대조용 — tests/dom/_css-token-parity.js. G18 pinnedBoot 처럼 route 를 덧대면 나중 route 가 먼저 돌아 못 끼운다.) */
async function bootApp(page, opts) {
  const overlay = opts && opts.overlay;
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.addInitScript(() => { window.electronAPI = new Proxy({}, { get: () => (() => Promise.resolve(null)) }); });
  /* ★Electron 렌더러처럼 prompt() 가 «던진다» (2026-10-02, 현빈 「디자인시스템 컬러변수 추가가 아예 안 된다」 —
     실앱 스택: `Uncaught Error: prompt() is not supported.`). 헤드리스 Chromium 은 prompt 를 대화창으로 띄우고
     Playwright 가 자동으로 닫아 null 을 돌려줘서, prompt 를 쓰는 기능이 이 하네스에선 «안 죽고» 지나갔다
     ⇒ 「한 환경에서만 참인 검사」. 실앱과 같은 꼴로 던지게 해 그 거짓 초록을 없앤다.
     (alert·confirm 은 Electron 에서도 동기 대화창으로 «동작»하므로 그대로 둔다 — Playwright 가 alert=확인·confirm=취소로 닫는다.) */
  await page.addInitScript(() => { window.prompt = () => { throw new Error('prompt() is not supported.'); }; });
  /* 0916 옛 그리드 문(현빈 261222 · 지디 판 «좁게»): 앱은 맨 addGridBlock() 을 관리자만 받고 via 'infographic'·'mcp'·'script' 는 누구나 받는다.
     시험이 맨 addGridBlock/addDuoBlock(같은 함수) 을 부르면 «스크립트 길»(via:'script' · 앱이 이미 허락하는 길)로 얹는다 — via 없을 때만 · 넘긴 via 는 그대로.
     관리자 통째 켬 ⛔(관리자 전용 패널·GIF 도 같이 바뀜). 일반계정 막힘을 재는 시험 = bootApp(page, { gridVia: false }) 한 줄로 끔. */
  /* ★감쌈 = 앱이 쓰는 같은 부름에 via 만 얹는 겉 한 겹(지디 261223 · rc-6 c8b S2 ⌘Z 가 간격 말고 섹션을 되돌린 까닭 · f5 잼):
     앱 js/insert-history.js 의 install() 은 Object.keys(window) 로 «넣기 입구»를 모아 이력 겹(seamWrapped · 「블럭 추가」)을 씌우고
     js/insert-select.js 가 그 명부로 고름 겹(selectWrapped)을 씌운다. 옛 감쌈은 enumerable 없는 접근자라 Object.keys 에서 빠져
     두 겹이 안 씌워졌다(이력 끝 = 「섹션 추가」 그대로 · 인텔 실측 c65dc8d3b).
     ⇒ enumerable 접근자 · 넣은 함수마다 via 겹 하나(그 함수 f 를 부름 · 앱 겹은 그 안에 그대로) · 앱 겹 표지(__insertSeamWrapped 등)는 겉 겹에 옮겨 두 번 씌움 0. */
  if (!(opts && opts.gridVia === false)) await page.addInitScript(() => {
    for (const k of ['addGridBlock', 'addDuoBlock']) {
      let w;
      Object.defineProperty(window, k, { configurable: true, enumerable: true, get: () => w,
        set: (f) => { w = typeof f !== 'function' ? f : Object.assign(function (o) { return f.call(this, o && o.via !== undefined ? o : { ...(o || {}), via: 'script' }); }, f); } });
    }
  });
  await page.route(`${ORIGIN}/**`, async (r) => {
    const u = new URL(r.request().url());
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT)) return r.fulfill({ status: 404, body: '' });
    const ov = overlay ? overlay.get(decodeURIComponent(u.pathname)) : undefined;
    const b = ov !== undefined ? ov : _serveFile(f);
    if (b === null) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ contentType: MIME[path.extname(f)] || 'application/octet-stream', body: b });
  });
  await page.goto(`${ORIGIN}/index.html`);
  await page.waitForFunction(() => typeof window.rebindAll === 'function' && typeof window.groupSelectedBlocks === 'function', null, { timeout: 20000 });
  return errs;
}
module.exports.bootApp = bootApp;

/* ★자리가 «멈춘 뒤»의 화면 좌표 — 같은 병을 세 번 고쳐서 묶었다(2026-10-02, 지디 「네 번째가 온다」).
 *   bootApp 뒤엔 배율 맞추기(applyZoom 의 비동기 가운데 맞추기 등)가 늦게 끝나, 좌표를 «먼저» 재고 누르면 그 사이 요소가 움직여 빗나간다.
 *   부하에서만 드러난다(단독 통과≠안 흔들림). 앞선 셋: grid-fullbleed-rerender R3(화면 px 로 잼) · A1 Q7b(배율 직후 스크롤) ·
 *   color-history 준비(클릭 빗나감 — 72 중 14 빨강의 한 원인).
 *   ⇒ 그 요소의 화면 사각형이 interval 간격 «두 번 연속 같을 때»까지 기다렸다가 돌려준다. 끝내 안 멈추면 «던진다»(조용히 옛 값을 주지 않는다).
 *   돌려주는 것: { left, top, width, height, cx, cy } (반올림한 화면 px). */
/* ★`index` 는 ★2026-10-10 에 ★더했다(t1bstar) — ★★같은 선택자가 ★여럿일 때 ★몇째를 재나.
 *   ★까닭: ★별 블록이 ★둘인 칸(★`shape-star-b1b3` E4)이 ★둘째 블록의 ★좌표를 ★재야 했다.
 *   ⛔★새 자를 ★따로 ★짓지 ★않았다 — ★그러면 ★«재는 자»가 ★둘이 된다.
 *   ★기본값 0 이라 ★기존 호출(★선택자 ★하나)은 ★★한 글자도 ★안 바뀐다. */
/* 98 셋째 — orNull = 잴 때 요소가 없으면 그 자리에서 null(«없으면 null» 분기 자리용). 멈춤 판정은 한 정의(아래 고리)를 같이 쓴다. */
/* ★`center` 는 2026-12-17 에 더했다(#39 DOM-RECT-NO-STABLE-WAIT · 탑-b «공용 헬퍼 옵션 하나») — 늦은 배치 꼴(ce7e28fe3·c49f1261c):
 *   멈춘 뒤 «다시 가운데로»(scrollIntoView center) · «다시 멈춘» 사각형. 멈춘 자리가 화면 밖일 수 있어서(지혜맥 y −2402).
 *   기본 false = 기존 호출 한 글자도 안 바뀜. orNull 이면 첫 잼에서 없을 때 null(가운데 맞추기 0). */
async function _stableRect(page, selector, { center = false, ...o } = {}, orNull) {
  const r = await _stableRectOnce(page, selector, o, orNull);
  if (!center || !r) return r;
  await page.evaluate(([sel, idx]) => document.querySelectorAll(sel)[idx]?.scrollIntoView({ block: 'center' }), [selector, o.index || 0]);
  return _stableRectOnce(page, selector, o, orNull);
}
async function _stableRectOnce(page, selector, { interval = 150, tries = 40, index = 0 } = {}, orNull) {
  let prev = null;
  for (let i = 0; i < tries; i++) {
    const r = await page.evaluate(([sel, idx]) => { const e = document.querySelectorAll(sel)[idx]; if (!e) return null; const b = e.getBoundingClientRect();
      return { left: Math.round(b.left), top: Math.round(b.top), width: Math.round(b.width), height: Math.round(b.height) }; }, [selector, index]);
    if (!r && orNull) return null;
    if (r && prev && r.left === prev.left && r.top === prev.top && r.width === prev.width && r.height === prev.height) {
      return { ...r, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    }
    prev = r;
    await page.waitForTimeout(interval);
  }
  throw new Error(`waitStableRect: ${selector}[${index}] 가 ${tries * interval}ms 안에 멈추지 않았다(또는 없다) — 옛 좌표로 누르지 않는다`);
}
const waitStableRect = (page, selector, opts) => _stableRect(page, selector, opts, false);
const waitStableRectOrNull = (page, selector, opts) => _stableRect(page, selector, opts, true);
module.exports.waitStableRect = waitStableRect;
module.exports.waitStableRectOrNull = waitStableRectOrNull;
/* 흔들림 굳힘 둘째(지디 · 탑 261220 · f3 TRIAGE2 ⓑ) — «누를 점 임자» 기다림 한 자리: 사각형이 멎고 + 그 가운데(또는 at 점)의 elementFromPoint 가 그 요소(또는 안)일 때까지.
   부하에서 손잡이·겹친 층이 rAF 로 늦게 자리 잡거나 막 생긴 층이 덮어 «한 번 잰 점»이 빗나가던 꼴. 누름은 부르는 쪽이 한 번(고리 0). 끝내 안 되면 [전제] 로 빨강. */
async function waitHitRect(page, selector, { at = null, timeout = 10000, ...o } = {}) {
  const { expect } = require('@playwright/test');
  let rc = null;
  await expect.poll(async () => {
    rc = await waitStableRect(page, selector, o);
    const p = at || [rc.cx, rc.cy];
    return page.evaluate(([x, y, s, i]) => { const e = document.elementFromPoint(x, y), w = document.querySelectorAll(s)[i]; return !!(e && w && (e === w || w.contains(e))); }, [p[0], p[1], selector, o.index || 0]);
  }, { timeout, message: `[전제] 누를 점 임자 = ${selector}` }).toBe(true);
  return rc;
}
module.exports.waitHitRect = waitHitRect;
/* 98 — 누름 자리 = 늦은 배치가 멈춘 뒤 · 다시 가운데로 · 다시 멈춘 사각형(c49f1261c 의 settledRect 를 공용으로 · rect 만 다시 잡으면 가운데가 화면 밖일 수 있다 — ce7e28fe3) */
/* opts.orNull = 없으면 null(waitStableRectOrNull) — scrollIntoView 뒤 «없으면 null» 자리용 */
async function settledRect(page, selector, opts = {}) {
  const w = opts.orNull ? waitStableRectOrNull : waitStableRect;
  if (!(await w(page, selector, opts))) return null;
  await page.evaluate(([s, i]) => document.querySelectorAll(s)[i]?.scrollIntoView({ block: 'center' }), [selector, opts.index || 0]);
  return w(page, selector, opts);
}
module.exports.settledRect = settledRect;

/* ★배율 전제(180·210 · 지디 261028) — «#canvas-scaler 행렬이 그 배율과 같고 멎었다» 까지 기다린다.
 *   ⛔`currentZoom === zoom` 만으로는 모자라다 — 맨 applyZoom(탭 복원·첫 배율·검사 setup)은 currentZoom 을 «바로» 세우고
 *     transform 은 css/editor-canvas.css 의 transition 0.15s 로 보간한다(S5 실측 ×3: zoomStep·⌘0 은 보간 0 · 맨 applyZoom 은 1).
 *     그 사이 잰 화면 px 는 낡은 배율이다(141 ㉮ · 180).
 *   멎음 = 행렬 축척 ≈ zoom/100 · transform 전이 0 · 연속 두 rAF 같은 행렬. 동기 술어 + polling raf(Promise 술어는 한 번만 불린다 — 182).
 *   상한을 넘으면 «ZOOM-NOT-SETTLED» 이름으로 던진다(조용히 넘기지 않는다). */
async function waitZoomSettled(page, zoom, { timeout = 3000 } = {}) {
  try {
    await page.waitForFunction((z) => {
      const sc = document.getElementById('canvas-scaler');
      if (!sc || window.currentZoom !== z) return false;
      const m = getComputedStyle(sc).transform;
      const a = m === 'none' ? 1 : new DOMMatrix(m).a;
      const moving = sc.getAnimations().some((x) => x.transitionProperty === 'transform');
      const same = window.__zsLast === m; window.__zsLast = m;
      return Math.abs(a - z / 100) < 1e-3 && !moving && same;
    }, zoom, { polling: 'raf', timeout });
  } catch (e) {
    const s = await page.evaluate(() => { const sc = document.getElementById('canvas-scaler'); return { currentZoom: window.currentZoom, transform: sc && getComputedStyle(sc).transform, moving: sc ? sc.getAnimations().length : null }; }).catch(() => null);
    throw new Error(`ZOOM-NOT-SETTLED — ${zoom}% 로 ${timeout}ms 안에 안 멎었다 · ${JSON.stringify(s)} · ${String(e && e.message).slice(0, 120)}`);
  }
}
module.exports.waitZoomSettled = waitZoomSettled;

/* ★같은 런·같은 브라우저에서 «핀 판 파일»로 띄운다(R2 에서 옮김 · 212 J323X) — 핀과 내용이 다른 파일만 덮고, 핀에 없는 새 파일은 404.
 *   ⇒ 두 판을 같은 맥·같은 크로미움으로 찍으니 «한 환경에서만 참인 리터럴»이 필요 없다.
 *   ⛔.git 없는 사본(pin-tree · 변이)에서는 무효로 멈춘다 — 핀 내용을 꺼낼 나무가 없다(라이브 트리로 안 떨어진다 · 2026-10-06 지디). */
function pinnedBoot(pin) {
  if (!fs.existsSync(path.join(ROOT, '.git'))) throw new Error(`INVALID: ${ROOT} 에 .git 이 없다 — 핀 내용을 꺼낼 git 나무가 없어 이 시험은 돌 수 없다`);
  const { execFileSync } = require('child_process');
  const overlay = new Map();
  const pinFiles = execFileSync('git', ['-C', ROOT, 'ls-tree', '-r', '--name-only', pin, '--', 'js', 'css', 'index.html'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  const pinSet = new Set(pinFiles);
  for (const f of pinFiles) { const pinBuf = execFileSync('git', ['-C', ROOT, 'show', `${pin}:${f}`], { maxBuffer: 64 * 1024 * 1024 }); const p = path.join(ROOT, f);
    if (!fs.existsSync(p) || !fs.readFileSync(p).equals(pinBuf)) overlay.set('/' + f, pinBuf); }
  const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  for (const f of [...walk('js'), ...walk('css')]) if (!pinSet.has(f)) overlay.set('/' + f, null);
  const boot = async (pg) => { const errs = []; pg.on('pageerror', e => errs.push(String(e)));
    await pg.addInitScript(() => { window.electronAPI = new Proxy({}, { get: () => (() => Promise.resolve(null)) }); });
    await pg.route(`${ORIGIN}/**`, async (r) => { const u = decodeURIComponent(new URL(r.request().url()).pathname); const ct = MIME[path.extname(u)] || 'application/octet-stream';
      if (overlay.has(u)) { const b = overlay.get(u); return b === null ? r.fulfill({ status: 404, body: '' }) : r.fulfill({ contentType: ct, body: b }); }
      const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
      return r.fulfill({ contentType: ct, body: fs.readFileSync(f) }); });
    await pg.goto(`${ORIGIN}/index.html`); await pg.waitForFunction(() => typeof window.rebindAll === 'function', null, { timeout: 20000 }); return errs; };
  boot.overlaySize = overlay.size;
  return boot;
}
module.exports.pinnedBoot = pinnedBoot;

/* ★366 P(현빈 12581) — 범위 패널의 Position 절은 처음 접힘. Position 칸을 만지는 시험은 사람처럼 접기 단추를 «진짜로 눌러» 편다(이미 열렸으면 손 0).
 *   펼침 기억 = 블럭마다(_foldMemo) — 같은 블럭 다시 그림은 열린 채 · 새 블럭(붙여넣기·복제)은 다시 접힘 → 그 블럭 패널에서 또 부른다. */
async function openPos(page) {
  const b = page.locator('#panel-right .prop-section[data-sec="position"] > .prop-sec-head > [data-fold-for]').first();
  if (await b.count() && (await b.getAttribute('aria-expanded')) !== 'true') await b.click();
}
module.exports.openPos = openPos;
