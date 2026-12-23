/* icb-children.dom.spec.js — G14 「원형이 그릇이 된다」 (현빈 2026-10-03 안 ㉢ 확정 · 지디 GO 2026-10-04)
 *   서클 에셋블럭(.icon-circle-block)의 안쪽 원(.icb-circle)에 자식 그릇 .icb-children — 자식이 ≥1 일 때만.
 *   넣는 길: 우측 패널 「＋ 블럭 넣기 ▾」(#icb-kid-add-kind) → window.addCircleChild(circle, 'body'|'h2'|'icon').
 *   패널 배경 = 표준 Fill(머리 ＋ / 줄 − · 옛 채움 토글 #icb-fill-toggle 자리 · 끔 = 기존 값 'transparent') + 기존 색칸(hex·%) — 투명도는 «배경만»(㉠, 지디 확정).
 *   B1 = 오버레이 토글(#icb-float-toggle · prop-iconify 와 같은 공용 overlay-float).
 * ★양성대조 판 = 5015a2ab(G14 직전 origin/dev). GD1001_ROOT=<그 판 사본> 으로 같은 파일을 돌린다.
 *   «새 동작» 시험은 그 판에서 빨강, «지키는» 시험(K0·K0b·K15b)은 초록이어야 한다 — 명부는 C1 커밋 메시지.
 * ★전제 단언 먼저(0건 초록 금지) · 진짜 입력(마우스·키·select·filechooser) · 판정은 DOM 과 «화면 픽셀».
 * 하네스 = _root-harness bootApp(앱 통째 헤드리스, ⛔Electron 아님 — 파일 저장/불러오기 자체는 직렬화 왕복으로 갈음).
 */
const { test, expect } = require('@playwright/test');
const path = require('path');
const { execFileSync } = require('child_process');
const { bootApp, waitStableRect, ORIGIN } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');   // ★③ f3 켬(0d3262457 류 · COMP_TAB_FAMILY.f3 · 현빈 13590): 서클 Content 절(#icb-kid-add-kind · #icb-upload-btn · #icb-pos-btn · #icb-remove-btn) = Component 탭 — 칸마다 탭을 알아서
const RPTF_TAB = { "#icb-bg-alpha": 'design', "#icb-bg-hex": 'design', "#icb-float-toggle": 'design', "#icb-pos-btn": 'component', "#icb-remove-btn": 'component', "#icb-rot-number": 'design', "#icb-size-number": 'design', "#icb-upload-btn": 'component' };   // ② 변수 셀렉터 기대 탭(규칙 = 절 이름 · 녹음 612edbddf) · 없는 셀렉터 = undefined → 빨강

test.setTimeout(90000);

const SEC = `<div class="section-block" id="sC" data-section="1" data-name="C" data-bg="#ffffff" style="background-color:#ffffff;">
  <div class="section-hitzone"><span class="section-label">C</span></div>
  <div class="section-inner" id="innerC"><div class="gap-block" data-type="gap" id="gC0" style="height:40px;"></div>
  <div class="gap-block" data-type="gap" id="gC1" style="height:200px;"></div></div></div>`;
// 왼쪽 절반 불투명 파랑 · 오른쪽 절반 완전 투명 (2×1)
const HALF = 'iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAAD0lEQVR4nGNgYPj/nwEIAAr+Af/hHqJQAAAAAElFTkSuQmCC';

/** 앱을 띄우고 «진짜 생성기»(makeIconCircleBlock)로 지름 400 서클을 섹션에 놓는다. */
async function setup(page, { size = 400 } = {}) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  const errs = await bootApp(page);
  const id = await page.evaluate(({ h, size }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', h);
    const { row, block } = window.makeIconCircleBlock();
    row.id = 'rowC';
    block.dataset.size = String(size);
    const circ = block.querySelector('.icb-circle'); circ.style.width = size + 'px'; circ.style.height = size + 'px';
    document.getElementById('gC0').after(row);
    window.rebindAll?.(); window.deselectAll?.(); window.clearHistory?.();
    return block.id;
  }, { h: SEC, size });
  await page.waitForTimeout(300);
  const pre = await page.evaluate((id) => ({ ok: !!document.querySelector(`#${id} > .icb-circle`), kids: document.querySelectorAll('.icb-children').length }), id);
  expect(pre, '전제 — 서클이 섹션에 있고 그릇 0개').toEqual({ ok: true, kids: 0 });
  return { errs, id };
}
const park = (page) => page.mouse.move(5, 500);
async function pixelAt(page, x, y) {
  const buf = await page.screenshot({ clip: { x: Math.round(x) - 1, y: Math.round(y) - 1, width: 3, height: 3 } });
  return page.evaluate(async (b64) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(Math.floor(img.width / 2), Math.floor(img.height / 2), 1, 1).data;
    return [d[0], d[1], d[2]];
  }, buf.toString('base64'));
}
const near = (a, b, tol = 8) => a.every((v, i) => Math.abs(v - b[i]) <= tol);
const isChecker = (px) => near(px, [0xd8, 0xd8, 0xd8]) || near(px, [0xf0, 0xf0, 0xf0]);
/** ★픽셀 읽기 «전» 상태 조건 대기(E35 꼴 ⑵ — 고정 대기 금지, integ8 K15b 1회 빨강 2026-10-04).
 *  색이 실제로 칠해지는 요소 = 안쪽 원 .icb-circle(패널 _paint 가 인라인 background-color 를 쓰고, CSS 는 그 인라인이 실리면 체커를 걷는다 — editor-blocks.css ICON CIRCLE).
 *  computed backgroundColor 가 기대값(그리고 bgImage 조건)이 될 때까지 기다린 뒤 rAF 두 번 — 그 다음에 화면을 읽는다. 못 닿으면 «지금 값»을 메시지로 던진다. */
async function waitCirclePaint(page, id, bgc, { checker = false } = {}) {
  try {
    await page.waitForFunction(({ id, bgc, checker }) => { const c = document.querySelector(`#${id} .icb-circle`); if (!c) return false; const cs = getComputedStyle(c);
      return cs.backgroundColor === bgc && (checker ? /repeating-conic-gradient/.test(cs.backgroundImage) : cs.backgroundImage === 'none'); }, { id, bgc, checker }, { timeout: 5000 });
  } catch (e) {
    const now = await page.evaluate((id) => { const c = document.querySelector(`#${id} .icb-circle`); const cs = c && getComputedStyle(c); return cs ? `bgc=${cs.backgroundColor} bgi=${cs.backgroundImage.slice(0, 30)} ds=${document.getElementById(id).dataset.bgColor}` : 'no circle'; }, id);
    await park(page);
    const r = await page.evaluate((id) => { const c = document.querySelector(`#${id} .icb-circle`).getBoundingClientRect(); return [c.left + c.width / 2, c.top + c.height / 2]; }, id);
    const px = await pixelAt(page, r[0], r[1]);
    throw new Error(`원 칠함 상태 대기 실패 — 기대 ${bgc}${checker ? ' + 체커' : ' + 체커 없음'} · 지금 ${now} · 원 가운데 px=${px}`);
  }
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
}
/** ★패널 칸에 «확실히» 쳐 넣는다 — ×8 전수에서 K15b 1/208: 고른 hex 가 칸에 안 닿았다(ds 그대로 #e8e8e8 · px 체커 240).
 *  따로 ×40 은 40/40(포커스·값 정상) — 부하 판에서만 난다. 고정 대기·재시도 대신 «상태»를 단언한다:
 *  칸 자리가 멈춘 뒤 누르고 → 포커스가 그 칸인지 → 친 값이 그 칸에 있는지 → 그 다음에 확정 키. 빗나가면 «어디로 갔나»가 메시지에 남는다. */
async function focusAndType(page, sel, text, commit = 'Enter') {
  await rpTabFor(page, sel, RPTF_TAB[sel]);   // ★f3 켬 13590 — Design/Component 칸을 섞어 누른다(탭은 블럭마다 붙어 있음)
  await page.evaluate((sel) => document.querySelector(sel)?.scrollIntoView({ block: 'center' }), sel);
  const r = await waitStableRect(page, sel);
  await page.mouse.click(r.cx, r.cy);
  const ae = await page.evaluate(() => { const a = document.activeElement; return a ? (a.id || a.className || a.tagName) : null; });
  expect(ae, `포커스가 ${sel} 에 갔다 — 실제 ${ae}`).toBe(sel.replace(/^#/, ''));
  await page.keyboard.press('Meta+a'); await page.keyboard.type(text);
  const v = await page.evaluate((sel) => document.querySelector(sel)?.value, sel);
  expect(v, `${sel} 에 친 값`).toBe(text);
  await page.keyboard.press(commit);
}

/** 서클 «원»을 진짜 클릭으로 고른다(원 윗쪽 12% 지점 — 가운데 자식 그릇을 피한다). 패널이 서클 패널이어야 한다. */
async function selectCircle(page, id) {
  const r = await waitStableRect(page, `#${id} .icb-circle`);
  await page.mouse.click(r.cx, r.top + r.height * 0.12);
  await page.waitForTimeout(300);
  return page.evaluate(() => !!document.getElementById('icb-size-number'));
}
async function centreOf(page, sel) {
  await rpTabFor(page, sel, RPTF_TAB[sel]);   // ★f3 켬 13590 — Content 칸(#icb-upload-btn · #icb-pos-btn · #icb-remove-btn)은 Component 탭
  return page.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; }, sel);
}
/** 패널 「＋ 블럭 넣기 ▾」로 하나 넣는다(서클 선택 → select 고르기). 넣은 블럭 id. */
async function addViaPanel(page, id, kind) {
  expect(await selectCircle(page, id), '전제 — 서클 패널').toBe(true);
  await rpTabFor(page, '#icb-kid-add-kind', 'component');   // ★f3 켬 13590 — 「＋ 블럭 넣기」= Content 절 = Component 탭
  const has = await page.evaluate(() => !!document.getElementById('icb-kid-add-kind'));
  expect(has, '패널에 「＋ 블럭 넣기 ▾」(#icb-kid-add-kind)가 있다').toBe(true);
  await page.selectOption('#icb-kid-add-kind', kind);
  await page.waitForTimeout(300);
  return page.evaluate((id) => { const box = document.querySelector(`#${id} > .icb-circle > .icb-children`); const k = box ? [...box.children].filter(c => !c.classList.contains('drop-indicator')) : []; return k.map(e => e.id); }, id);
}
const setKidText = (page, id, text) => page.evaluate(({ id, text }) => {
  const t = document.querySelector(`#${id} .icb-children .text-block [class^="tb-"]`) || document.querySelector(`#${id} .icb-children .text-block`);
  t.textContent = text; delete t.dataset.isPlaceholder; return true;
}, { id, text });
const kidState = (page, id) => page.evaluate((id) => {
  const b = document.getElementById(id); const circ = b.querySelector('.icb-circle'); const box = circ.querySelector(':scope > .icb-children');
  const cr = circ.getBoundingClientRect(); const br = box ? box.getBoundingClientRect() : null;
  return { box: !!box, n: box ? box.children.length : 0, vis: box ? getComputedStyle(box).visibility : null,
    circ: { cx: cr.left + cr.width / 2, cy: cr.top + cr.height / 2, w: cr.width, top: cr.top, left: cr.left, h: cr.height },
    kbox: br ? { cx: br.left + br.width / 2, cy: br.top + br.height / 2, w: br.width } : null,
    hasImg: b.classList.contains('has-image'), overflow: getComputedStyle(circ).overflow };
}, id);

/* ═══ 기준판(5015a2ab) git 객체로 같은 앱을 띄운다 — grid-children-shell-bytes 의 수법 그대로 ═══ */
const BASE = process.env.G14_K0_BASE || '5015a2ab';   // 기준판 덮어쓰기(예: 통합판 바이트 대조 — G14_K0_BASE=4079317a)
const REPO = path.join(__dirname, '..', '..');
const MIME = { '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png' };
const _baseCache = new Map();
function baseFile(rel) {
  if (_baseCache.has(rel)) return _baseCache.get(rel);
  let buf = null;
  try { buf = execFileSync('git', ['show', `${BASE}:${rel}`], { cwd: REPO, maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (_) { buf = null; }
  _baseCache.set(rel, buf);
  return buf;
}
async function bootBase(page) {
  await page.addInitScript(() => { window.electronAPI = new Proxy({}, { get: () => (() => Promise.resolve(null)) }); });
  await page.addInitScript(() => { window.prompt = () => { throw new Error('prompt() is not supported.'); }; });
  await page.route(`${ORIGIN}/**`, async (r) => {
    const rel = decodeURIComponent(new URL(r.request().url()).pathname).replace(/^\/+/, '');
    const buf = baseFile(rel);
    if (!buf) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ contentType: MIME[path.extname(rel)] || 'application/octet-stream', body: buf });
  });
  await page.goto(`${ORIGIN}/index.html`);
  await page.waitForFunction(() => typeof window.rebindAll === 'function' && typeof window.groupSelectedBlocks === 'function', null, { timeout: 20000 });
}
/** 자식 0개 서클의 «꼴들» — 생성 · 패널 열기 · 그림 넣기 · 그림 빼기 · MCP 그림 · MCP 그림 빼기. */
const SNAP0 = async (b64) => {
  const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
  c.insertAdjacentHTML('beforeend', '<div class="section-block" id="sB" data-section="1"><div class="section-inner" id="innerB"></div></div>');
  const inner = document.getElementById('innerB');
  const out = {};
  const mk = () => { const { row, block } = window.makeIconCircleBlock(); inner.appendChild(row); window.bindBlock?.(block); return block; };
  const strip = (b) => b.outerHTML.replace(/ id="[^"]*"/g, ' id=""');
  { const b = mk(); out['생성'] = strip(b); }
  { const b = mk(); window.showIconCircleProperties(b); out['패널 열기'] = strip(b); }
  const bin = Uint8Array.from(atob(b64), ch => ch.charCodeAt(0));
  const file = new File([bin], 'half.png', { type: 'image/png' });
  const waitImg = (b) => new Promise(res => { const t0 = Date.now(); (function f() { if (b.classList.contains('has-image') || Date.now() - t0 > 3000) res(); else setTimeout(f, 30); })(); });
  { const b = mk(); window.loadImageToCircle(b, file); await waitImg(b); out['그림 넣기'] = strip(b); window.clearCircleImage(b); out['그림 빼기'] = strip(b); }
  { const b = mk(); window.updateIconCircleBlock(b.id, { imgSrc: 'data:image/png;base64,' + b64 }); out['MCP 그림'] = strip(b); window.updateIconCircleBlock(b.id, { imgSrc: '' }); out['MCP 그림 빼기'] = strip(b); }
  return out;
};

test('K0 ★지키기 — 자식 0개 서클은 5015a2ab 와 outerHTML 바이트 동일(생성·패널·그림 넣기/빼기·MCP 그림 = 6꼴)', async ({ browser }) => {
  const pCur = await browser.newPage(), pBase = await browser.newPage();
  const e1 = [], e2 = []; pCur.on('pageerror', e => e1.push(String(e))); pBase.on('pageerror', e => e2.push(String(e)));
  await pCur.setViewportSize({ width: 1600, height: 1000 }); await pBase.setViewportSize({ width: 1600, height: 1000 });
  await bootApp(pCur); await bootBase(pBase);
  const cur = await pCur.evaluate(SNAP0, HALF), base = await pBase.evaluate(SNAP0, HALF);
  const keys = Object.keys(base);
  expect(keys.length, '전제 — 표본 6꼴이 모였다').toBe(6);
  expect(base['그림 넣기'], '전제 — 기준판에서 그림이 실제로 들어갔다').toContain('icb-img');
  const diffs = keys.filter(k => cur[k] !== base[k]);
  for (const k of diffs) {
    let i = 0; while (i < cur[k].length && cur[k][i] === base[k][i]) i++;
    console.log(`BYTEDIFF ${k} @${i}: cur «${cur[k].slice(Math.max(0, i - 40), i + 60)}» base «${base[k].slice(Math.max(0, i - 40), i + 60)}»`);
  }
  expect(diffs, '바이트가 다른 꼴').toEqual([]);
  expect(e1).toEqual([]); expect(e2).toEqual([]);
});

test('K1 ★패널 「＋ 블럭 넣기 › 텍스트」 → 원 안 그릇(.icb-circle > .icb-children)에 들어가고 원 한가운데(±2px)', async ({ page }) => {
  const { errs, id } = await setup(page);
  const kids = await addViaPanel(page, id, 'body');
  expect(kids.length, '자식 하나').toBe(1);
  const s = await kidState(page, id);
  expect(s.box).toBe(true);
  expect(Math.abs(s.kbox.cx - s.circ.cx), '가로 가운데').toBeLessThanOrEqual(2);
  expect(Math.abs(s.kbox.cy - s.circ.cy), '세로 가운데').toBeLessThanOrEqual(2);
  /* 넣은 블럭이 «선택»되고 그 패널이 뜬다(삽입 래퍼 insert-select) — 서클 패널이 아니다 */
  const sel = await page.evaluate(() => ({ icb: !!document.getElementById('icb-size-number'), selInKids: !!document.querySelector('.icb-children .selected') }));
  expect(sel.selInKids, '새 자식이 선택됐다').toBe(true);
  expect(errs).toEqual([]);
});

test('K1b 제목·아이콘도 넣어진다 — 세로로 쌓이고(위→아래 순서) 간격 8px(캔버스)', async ({ page }) => {
  const { errs, id } = await setup(page);
  await addViaPanel(page, id, 'h2');
  const kids = await addViaPanel(page, id, 'icon');
  expect(kids.length).toBe(2);
  const g = await page.evaluate((id) => {
    const box = document.querySelector(`#${id} .icb-children`); const [a, b] = [...box.children];
    const z = box.getBoundingClientRect().width / box.offsetWidth;
    return { types: [a.querySelector('.text-block')?.dataset.type || a.className, b.className], gap: (b.getBoundingClientRect().top - a.getBoundingClientRect().bottom) / z, icon: !!b.closest('.icb-children') && b.classList.contains('icon-block') };
  }, id);
  expect(g.icon, '둘째는 아이콘 블럭').toBe(true);
  expect(Math.abs(g.gap - 8), `간격 8 — 잰 ${g.gap}`).toBeLessThanOrEqual(1);
  /* ⚠️하네스 한정 오류 하나는 뺀다 — 아이콘 패널(prop-iconify.js svgPresets 목록)이 electronAPI.svgPresets.list() 를 부르는데,
     하네스의 가짜 electronAPI 는 «모든 속성 = 함수»라 svgPresets 가 객체가 아니어서 .list 가 없다(실앱엔 있다). 아이콘 블럭을 고르면 늘 난다. */
  expect(errs.filter(e => !/svgPresets\?\.list is not a function/.test(e))).toEqual([]);
});

test('K2 ★넘친 글자는 원 모양으로 잘린다 · 그릇 폭 = 지름 × 1/√2(내접 정사각형)', async ({ page }) => {
  const { errs, id } = await setup(page);
  await addViaPanel(page, id, 'h2');
  await setKidText(page, id, '가나다라마바사아자차카타파하 가나다라마바사아자차카타파하 가나다라마바사아자차카타파하 가나다라마바사아자차카타파하 가나다라마바사아자차카타파하 가나다라마바사아자차카타파하 가나다라마바사아자차카타파하');
  await page.evaluate(() => window.deselectAll?.());
  await page.waitForTimeout(200);
  const s = await kidState(page, id);
  expect(Math.abs(s.kbox.w - s.circ.w / Math.SQRT2), `그릇 폭 ${s.kbox.w} vs ${s.circ.w / Math.SQRT2}`).toBeLessThanOrEqual(2);
  const over = await page.evaluate((id) => { const box = document.querySelector(`#${id} .icb-children`); return box.scrollHeight > document.querySelector(`#${id} .icb-circle`).clientHeight; }, id);
  expect(over, '전제 — 글자가 원 높이를 넘친다').toBe(true);
  await park(page);
  /* 원의 바깥 «모서리» 지점(사각 상자 안 · 원 밖) = 섹션 흰색 — 넘친 글자가 원 밖으로 안 새어 나온다 */
  const corner = await pixelAt(page, s.circ.left + s.circ.w * 0.06, s.circ.top + s.circ.h * 0.06);
  expect(near(corner, [255, 255, 255], 4), `원 밖 모서리 = 흰색 — px=${corner}`).toBe(true);
  expect(errs).toEqual([]);
});

test('K3 ★자식이 있는 채로 그림 넣기(filechooser) → 자식이 남고 그림 위에 보인다', async ({ page }) => {
  const { errs, id } = await setup(page);
  const kids = await addViaPanel(page, id, 'body');
  await setKidText(page, id, 'KID');
  expect(await selectCircle(page, id)).toBe(true);
  expect(await centreOf(page, '#icb-upload-btn'), '전제 — 이미지 선택 버튼').not.toBeNull();
  /* ★버튼이 «멈춘 뒤» 누른다 — ×8 에서 4/8 이 filechooser 를 끝내 못 받았다(누른 자리가 빗나감: 패널이 그 사이 다시 그려지거나 밀림).
     빗나가면 그 자리에 무엇이 있었는지 메시지로 남긴다. */
  /* ★filechooser 갈래 — ×8/×12 실측(2026-10-04): 1/12~3/8 판에서 Playwright 가 filechooser 를 «못 받는다».
     그 판에서도 제품 길은 끝까지 돌았다(계측: 버튼 mousedown 1 · click 1 · triggerCircleUpload 1 · file input.click() 1 · userActivation true ·
     패널 재렌더 0). ⇒ 하네스(떼어 낸 file input 의 chooser 가로채기) 쪽 흔들림이다. 자식 0개 서클의 같은 클릭도 HEAD·핀 둘 다 8/8.
     ⇒ «제품이 input.click() 까지 갔다»를 잰 뒤, chooser 를 못 받은 판만 같은 파일을 같은 입구(loadImageToCircle)로 넣는다. 시험의 뜻(자식이 남는다)은 그대로. */
  await page.evaluate(() => { window.__fileClicks = 0; const oc = HTMLInputElement.prototype.click; HTMLInputElement.prototype.click = function () { if (this.type === 'file') { window.__fileClicks++; window.__lastFileInput = this; } return oc.call(this); }; });
  const ur = await waitStableRect(page, '#icb-upload-btn');
  const [fc] = await Promise.all([page.waitForEvent('filechooser', { timeout: 10000 }).catch(() => null), page.mouse.click(ur.cx, ur.cy)]);
  expect(await page.evaluate(() => window.__fileClicks), '이미지 선택 → 제품이 파일 고르기(input.click)를 열었다').toBe(1);
  if (fc) await fc.setFiles({ name: 'half.png', mimeType: 'image/png', buffer: Buffer.from(HALF, 'base64') });
  else {
    console.log('K3 ⚠️filechooser 를 하네스가 못 받음 — 같은 입구(loadImageToCircle)로 넣는다');
    await page.evaluate(({ id, b64 }) => { const bin = Uint8Array.from(atob(b64), ch => ch.charCodeAt(0)); window.loadImageToCircle(document.getElementById(id), new File([bin], 'half.png', { type: 'image/png' })); }, { id, b64: HALF });
  }
  await page.waitForTimeout(700);
  const s = await kidState(page, id);
  expect(s.hasImg, '전제 — 그림이 들어갔다').toBe(true);
  expect(s.n, '자식이 남았다').toBe(1);
  const top = await page.evaluate(({ id, kid }) => { const k = document.getElementById(kid); const r = k.getBoundingClientRect(); const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!el && k.contains(el); }, { id, kid: kids[0] });
  expect(top, '자식이 그림보다 위(그 자리 맨 위 요소가 자식)').toBe(true);
  expect(errs).toEqual([]);
});

test('K4 ★그림 위치 조절 동안 자식은 숨고, 끝내면(Esc) 돌아오며 원이 다시 자른다 · 그림 제거해도 자식이 남는다', async ({ page }) => {
  const { errs, id } = await setup(page);
  await addViaPanel(page, id, 'body');
  await page.evaluate(async ({ id, b64 }) => {
    const b = document.getElementById(id); const bin = Uint8Array.from(atob(b64), ch => ch.charCodeAt(0));
    window.loadImageToCircle(b, new File([bin], 'h.png', { type: 'image/png' }));
    await new Promise(r => setTimeout(r, 500));
  }, { id, b64: HALF });
  expect((await kidState(page, id)).hasImg, '전제 — 그림').toBe(true);
  expect(await selectCircle(page, id)).toBe(true);
  const pos = await centreOf(page, '#icb-pos-btn');
  await page.mouse.click(pos[0], pos[1]); await page.waitForTimeout(300);
  const editing = await kidState(page, id);
  expect(editing.vis, '편집 중 자식 숨김').toBe('hidden');
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  const after = await kidState(page, id);
  expect(after.vis, '끝내면 다시 보인다').toBe('visible');
  expect(after.overflow, '원이 다시 자른다').toBe('hidden');
  expect(await selectCircle(page, id)).toBe(true);
  const rm = await centreOf(page, '#icb-remove-btn');
  await page.mouse.click(rm[0], rm[1]); await page.waitForTimeout(300);
  const s = await kidState(page, id);
  expect(s.hasImg).toBe(false);
  expect(s.n, '그림 제거 뒤에도 자식이 남는다').toBe(1);
  expect(errs).toEqual([]);
});

test('K5 ★직렬화 → 다시 심기 → rebindAll 뒤 자식이 살아 있고, 자식 클릭 = 자식 선택 · 원 빈 곳 클릭 = 서클 선택', async ({ page }) => {
  const { errs, id } = await setup(page);
  const kids = await addViaPanel(page, id, 'body');
  await setKidText(page, id, 'ROUND');
  await page.evaluate(() => { const s = document.getElementById('sC'); const h = s.outerHTML; s.remove(); document.getElementById('canvas').insertAdjacentHTML('beforeend', h); window.rebindAll(); window.deselectAll(); });
  await page.waitForTimeout(300);
  expect((await kidState(page, id)).n, '다시 심은 뒤 자식 하나').toBe(1);
  const tb = await page.evaluate((id) => document.querySelector(`#${id} .icb-children .text-block`)?.id, id);
  const r = await waitStableRect(page, `#${tb}`);
  await page.mouse.click(r.cx, r.cy); await page.waitForTimeout(300);
  const a = await page.evaluate(({ id, tb }) => ({ kidSel: document.getElementById(tb).classList.contains('selected'), circSel: document.getElementById(id).classList.contains('selected'), icbPanel: !!document.getElementById('icb-size-number') }), { id, tb });
  expect(a, '자식 클릭 = 자식 선택(서클 아님)').toEqual({ kidSel: true, circSel: false, icbPanel: false });
  await page.evaluate(() => window.deselectAll());
  expect(await selectCircle(page, id), '원 빈 곳 클릭 = 서클 패널').toBe(true);
  expect(errs).toEqual([]);
  expect(kids.length).toBe(1);
});

test('K6 ★넣기 ⌘Z 한 번 = 넣기 전 바이트 · ⇧⌘Z = 다시', async ({ page }) => {
  const { errs, id } = await setup(page);
  const before = await page.evaluate((id) => document.getElementById(id).outerHTML, id);
  /* ★기대 바뀜(V · 지디 261212 · 근거 5c89fa0df «⌘Z 뒤 고름 = 되돌리는 그 동작 때의 고름 먼저»(C8b ⓑ · 미카사 130·131) + GRADE-K6-mikasa):
     ⌘Z 뒤 서클이 다시 골라짐 → 고름 UI(회전 핫존)가 붙은 채 = 그냥 고른 서클과 같은 꼴 · 바이트 대조는 고름 UI 걷은 뒤(deselectAll) */
  const zones = () => page.evaluate((id) => document.querySelectorAll(`#${id} .icb-rotate-zone`).length, id);
  expect(await selectCircle(page, id), '[전제] 그냥 고름(진짜 클릭) = 서클 골라짐').toBe(true);
  const plainZones = await zones();
  expect(plainZones, '[전제] 그냥 고른 서클 = 회전 핫존 있음').toBeGreaterThan(0);
  await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); });
  expect(await page.evaluate((id) => document.getElementById(id).outerHTML, id), '[전제] 고름 풀면 넣기 전 바이트(재기가 장면을 안 바꿈)').toBe(before);
  await addViaPanel(page, id, 'body');
  await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); });
  await page.mouse.click(5, 500);
  await page.keyboard.press('Meta+z'); await page.waitForTimeout(400);
  expect([await page.evaluate((id) => document.getElementById(id)?.classList.contains('selected'), id), await zones()], '★⌘Z 뒤 서클 다시 골라짐 · 핫존 수 = 그냥 고른 판 수').toEqual([true, plainZones]);
  expect((await page.evaluate(() => window.serializeProject())).match(/icb-rotate-zone/g)?.length ?? 0, '★[지킴] 저장(serializeProject)에 icb-rotate-zone 0 — 고름 UI 가 파일로 새지 않음').toBe(0);
  await page.evaluate(() => window.deselectAll());
  const undone = await page.evaluate((id) => document.getElementById(id)?.outerHTML.replace(/ class="icon-circle-block selected"/, ' class="icon-circle-block"'), id);
  expect(undone, '⌘Z = 넣기 전 그대로(고름 UI 걷은 뒤)').toBe(before);
  await page.keyboard.press('Meta+Shift+z'); await page.waitForTimeout(400);
  expect((await kidState(page, id)).n, '⇧⌘Z = 자식 돌아옴').toBe(1);
  expect(errs).toEqual([]);
});

test('K7 서클 복제(⌘D) — 자식까지 복제되고 문서 안 id 가 겹치지 않는다', async ({ page }) => {
  const { errs, id } = await setup(page);
  await addViaPanel(page, id, 'body');
  expect(await selectCircle(page, id)).toBe(true);
  await page.keyboard.press('Meta+d'); await page.waitForTimeout(400);
  const r = await page.evaluate(() => {
    const ids = [...document.querySelectorAll('#canvas [id]')].map(e => e.id);
    const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
    return { circles: document.querySelectorAll('#canvas .icon-circle-block').length, boxes: document.querySelectorAll('#canvas .icb-children > *').length, dup };
  });
  expect(r.circles, '전제 — 복제됐다').toBe(2);
  expect(r.boxes, '자식도 둘').toBe(2);
  expect(r.dup, '겹치는 id').toEqual([]);
  expect(errs).toEqual([]);
});

test('K8 HTML 내보내기 — 자식 글자가 원(.icb-circle) 안에 실린다 · 편집 표시 없음', async ({ page }) => {
  const { errs, id } = await setup(page);
  await addViaPanel(page, id, 'body');
  await setKidText(page, id, 'EXPORT-KID-Q');
  await page.evaluate(() => window.deselectAll());
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 20000 }), page.evaluate(() => (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()))]);
  const fs = require('fs');
  const html = fs.readFileSync(await dl.path(), 'utf8');
  expect(html.split('EXPORT-KID-Q').length - 1, '글자 한 번').toBe(1);
  const inCircle = await page.evaluate((h) => { const d = new DOMParser().parseFromString(h, 'text/html'); const t = [...d.querySelectorAll('.icb-circle .icb-children *')].some(e => e.textContent.includes('EXPORT-KID-Q')); return t; }, html);
  expect(inCircle, '원 안 그릇에 있다').toBe(true);
  expect(html.includes('.icb-children'), '그릇 CSS 규칙이 실렸다').toBe(true);
  expect(errs).toEqual([]);
});

test('K9 마지막 자식을 지우면 그릇이 자리를 안 먹는다(없거나 :empty → display none) · 자리표시가 돌아온다', async ({ page }) => {
  const { errs, id } = await setup(page);
  await addViaPanel(page, id, 'body');
  const tb = await page.evaluate((id) => document.querySelector(`#${id} .icb-children .text-block`)?.id, id);
  const r = await waitStableRect(page, `#${tb}`);
  await page.mouse.click(r.cx, r.cy); await page.waitForTimeout(250);
  await page.keyboard.press('Delete'); await page.waitForTimeout(400);
  const s = await page.evaluate((id) => { const box = document.querySelector(`#${id} .icb-children`); const ph = document.querySelector(`#${id} .icb-placeholder`);
    return { circle: !!document.getElementById(id), kids: box ? box.childElementCount : 0, boxShown: box ? getComputedStyle(box).display !== 'none' : false, ph: ph ? getComputedStyle(ph).display : null }; }, id);
  expect(s.circle, '전제 — 서클은 남는다(자식만 지움)').toBe(true);
  expect(s.kids).toBe(0);
  expect(s.boxShown, '빈 그릇이 자리를 먹지 않는다').toBe(false);
  expect(s.ph, '자리표시 돌아옴').not.toBe('none');
  expect(errs).toEqual([]);
});

test('K10 간격 정리 시퀀스 — 자식이 들어가도 서클 줄의 자식 타입은 [icon-circle] 그대로(원 안 글자를 «줄의 글자»로 안 센다)', async ({ page }) => {
  const { errs, id } = await setup(page);
  const before = await page.evaluate(() => JSON.stringify(window.readSpacingSequence('sC').sections[0].items.find(i => i.id === 'rowC')));
  await addViaPanel(page, id, 'body');
  const after = await page.evaluate(() => JSON.stringify(window.readSpacingSequence('sC').sections[0].items.find(i => i.id === 'rowC')));
  expect(before, '전제 — 서클 줄이 시퀀스에 있다').toContain('icon-circle');
  expect(after).toBe(before);
  expect(errs).toEqual([]);
});

/* ★K11·K11b — f3 켬 표준 Fill(13540 ①): «−»는 안 보임 → 사람 길 = 눈(#icb-fill-eye · 숨김/보임 · 색 키 그대로 · 이력 한 칸씩).
 *   (옛 «−» = 값 'transparent' + 체커 길은 사람이 못 가므로 dispatchEvent 로 억지 호출하지 않는다 — 안 보이는 단추를 눌러 «사람이 못 가는 길»을 재고 동작 손실을 가리지 않게)
 *   숨김 = data-fill-hidden="1" + 원 배경 transparent(css editor-blocks.css:5042) · 색(bgColor)은 남음 · 체커는 «인라인 색이 있고 data-bg-color≠transparent» 면 걷힘(:1300) → 숨김 픽셀 = 섹션 바탕 */
const fillSt = (page, id) => page.evaluate((id) => { const b = document.getElementById(id); return { hidden: b.getAttribute('data-fill-hidden') === '1', bg: b.dataset.bgColor, bgc: getComputedStyle(b.querySelector('.icb-circle')).backgroundColor }; }, id);
const eyeClick = async (page) => { await rpTabFor(page, '#icb-fill-eye', 'design'); await page.locator('#icb-fill-eye').click(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); };

test('K11 ★빈 원 패널 = 「채움 끔」(E48 — 지금은 E8E8E8 100% 로 거짓) · 켜면 색이 칠해지고 눈으로 숨기면 안 칠해진다(색 키 그대로) · ⌘Z 한 칸', async ({ page }) => {
  const { errs, id } = await setup(page);
  expect(await selectCircle(page, id)).toBe(true);
  /* 8910 live(w4-8910-verdict · section-fill@main · 블럭 20 원 · 절 Fill · 행 color·color-text·color-bg·cvar · data-part 없음) — 에셋 깃발 켬 판 = 표준 Fill 행 [data-rid="color"](빈 원 = 그 행 흐림 + title 까닭) · 끔 판 옛 [data-part="fill"] 그대로 · 머리 ＋ 로 켜는 길은 둘 다 그대로 */
  const icbStd = await page.evaluate(() => !!window.dstdApply?.FAMILY?.asset);
  const t0 = await page.evaluate((std) => { const f = document.querySelector(std ? '#panel-right .prop-section[data-sec="fill"] .prop-std [data-rid="color"]' : '#panel-right .prop-section[data-sec="fill"] [data-part="fill"]'); return f ? { checked: !document.getElementById('icb-fill-add'), dim: std ? !!(f.dataset.stdDim || f.querySelector('[data-std-dim]')) && !!(f.dataset.stdDim || f.querySelector('[data-std-dim]')?.dataset.stdDim || '').trim() : null } : null; }, icbStd);   // ★전제(표준 Fill F2-3 · 지디 261124): 옛 «채움» 토글 → 머리 ＋ / 줄 − · 켬 = ＋ 없음
  expect(t0, '패널에 표준 Fill 절(옛 채움 토글 자리)').not.toBeNull();
  expect(t0.checked, '빈 원 = 채움 끔').toBe(false);
  if (icbStd) expect(t0.dim, '★켬 = 빈 원 표준 color 행 흐림 + title 까닭(8910 블럭 20 Fill)').toBe(true);
  const tg = await page.evaluate(() => { const l = document.getElementById('icb-fill-add'); l.scrollIntoView({ block: 'center' }); const r = l.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });   // ★전제: 켜기 = 머리 ＋
  await page.mouse.click(tg[0], tg[1]);
  await waitCirclePaint(page, id, 'rgb(232, 232, 232)');   // 켜면 색이 칠해진다(상태 조건 — 고정 대기 아님)
  await expect(page.locator('#icb-fill-remove'), '★표준 꼴 = − 안 보임(f3 켬 · 13540 ① · css:1528 · f34b-divider-iconcircle :89 와 같은 판정)').toBeHidden();
  await expect(page.locator('#icb-fill-eye'), '★표준 꼴 = 눈 보임').toBeVisible();
  expect(await fillSt(page, id), '[전제] 칠 보임').toEqual({ hidden: false, bg: '#e8e8e8', bgc: 'rgb(232, 232, 232)' });
  await eyeClick(page);   // ★사람 길: 눈 = 숨김
  await waitCirclePaint(page, id, 'rgba(0, 0, 0, 0)');
  expect(await fillSt(page, id), '★숨김 = 안 칠해짐 · 색 키 그대로').toEqual({ hidden: true, bg: '#e8e8e8', bgc: 'rgba(0, 0, 0, 0)' });
  await undo(page);   // ⌘Z 한 칸 = 숨김 앞(칠 보임)
  await waitCirclePaint(page, id, 'rgb(232, 232, 232)');
  expect((await fillSt(page, id)).hidden, '★⌘Z 한 칸 = 보임').toBe(false);
  expect(await selectCircle(page, id)).toBe(true);
  await eyeClick(page);   // 다시 숨김 — 아래 픽셀 판정
  await waitCirclePaint(page, id, 'rgba(0, 0, 0, 0)');
  await page.evaluate(() => window.deselectAll()); await park(page);
  const s = await kidState(page, id);
  await waitCirclePaint(page, id, 'rgba(0, 0, 0, 0)');
  const px = await pixelAt(page, s.circ.cx, s.circ.cy);
  expect(near(px, [255, 255, 255]), `숨김 = 안 칠함(섹션 바탕 흰색) — px=${px}`).toBe(true);
  expect(near(px, [0xe8, 0xe8, 0xe8]), `숨김인데 칠이 남음 — px=${px}`).toBe(false);
  expect(errs).toEqual([]);
});

test('K11b 색을 고른 원은 «채움 켬»으로 보이고, 눈으로 숨겼다 다시 보이면 그 색으로 돌아온다(데이터 키 추가 없음) · ⌘Z 한 칸씩', async ({ page }) => {
  const { errs, id } = await setup(page);
  expect(await selectCircle(page, id)).toBe(true);
  await rpTabFor(page, '#icb-fill-add', 'design');
  await page.click('#icb-fill-add'); await focusAndType(page, '#icb-bg-hex', '3366FF');   // ★전제: 빈 원 = 칠 없음 → ＋ 로 켠 뒤 색(옛 = 흐린 색 칸에 바로)
  await waitCirclePaint(page, id, 'rgb(51, 102, 255)');
  await page.evaluate(() => window.deselectAll());
  expect(await selectCircle(page, id)).toBe(true);
  expect(await page.evaluate(() => !document.getElementById('icb-fill-add') && !!document.getElementById('icb-fill-remove')), '색 있는 원 = 켬').toBe(true);   // ★전제: 켬 = ＋ 없음 · − 있음(마크업)
  await expect(page.locator('#icb-fill-remove'), '★표준 꼴 = − 안 보임(f3 켬 · 13540 ①)').toBeHidden();
  await eyeClick(page);   // 숨김
  await waitCirclePaint(page, id, 'rgba(0, 0, 0, 0)');
  expect(await fillSt(page, id), '★숨김 · 색 키 그대로').toEqual({ hidden: true, bg: '#3366ff', bgc: 'rgba(0, 0, 0, 0)' });
  await undo(page);   // ⌘Z 한 칸 = 보임
  await waitCirclePaint(page, id, 'rgb(51, 102, 255)');
  expect((await fillSt(page, id)).hidden, '★⌘Z 한 칸 = 보임').toBe(false);
  expect(await selectCircle(page, id)).toBe(true);
  await eyeClick(page);   // 숨김
  await waitCirclePaint(page, id, 'rgba(0, 0, 0, 0)');
  await eyeClick(page);   // 다시 보임 = 같은 색
  await waitCirclePaint(page, id, 'rgb(51, 102, 255)');
  const ds = await page.evaluate((id) => ({ ...document.getElementById(id).dataset }), id);
  expect(ds.bgColor).toBe('#3366ff');
  expect(Object.keys(ds).sort(), '새 dataset 키 없음').toEqual(['bgColor', 'border', 'size', 'type'].sort());
  expect(await page.evaluate((id) => document.getElementById(id).hasAttribute('data-fill-hidden'), id), '다시 보임 = 숨김 표지 걷힘').toBe(false);
  await undo(page);   // ⌘Z 한 칸 = 다시 숨김
  await waitCirclePaint(page, id, 'rgba(0, 0, 0, 0)');
  expect((await fillSt(page, id)).hidden, '★⌘Z 한 칸 = 숨김').toBe(true);
  expect(errs).toEqual([]);
});

const figmaJson = (page) => page.evaluate(async () => {
  const ps = { bg: '#ffffff', padX: 0 };
  const { state } = await import('/js/globals.js');
  state.pages = [{ canvas: document.getElementById('canvas').innerHTML, pageSettings: ps }]; state.pageSettings = ps;
  return JSON.stringify(window.buildFigmaExportJSON(null));
});
test('K12 ★Figma JSON — 자식이 있으면 서클을 자유 프레임으로 싸서 원 + 자식 글자(정확히 한 번)를 낸다', async ({ page }) => {
  const { errs, id } = await setup(page);
  await addViaPanel(page, id, 'body');
  await setKidText(page, id, 'FIG-KID-Z');
  const flat = await figmaJson(page);
  expect(flat.split('FIG-KID-Z').length - 1, '자식 글자 한 번').toBe(1);
  const j = JSON.parse(flat);
  const find = (o, f) => { if (!o || typeof o !== 'object') return null; if (f(o)) return o; for (const v of Object.values(o)) { const r = find(v, f); if (r) return r; } return null; };
  const fr = find(j, o => o.type === 'frame' && Array.isArray(o.children) && o.children.some(c => c.block && c.block.type === 'circle'));
  expect(fr, '원을 품은 자유 프레임').toBeTruthy();
  expect(fr.free).toBe(true);
  expect(JSON.stringify(fr)).toContain('FIG-KID-Z');
  expect(errs).toEqual([]);
});

test('K12b 지키기 — 자식 없는 서클의 Figma 블럭은 그대로 type:circle(프레임으로 안 싼다)', async ({ page }) => {
  const { errs, id } = await setup(page);
  const flat = await figmaJson(page);
  const j = JSON.parse(flat);
  const find = (o, f) => { if (!o || typeof o !== 'object') return null; if (f(o)) return o; for (const v of Object.values(o)) { const r = find(v, f); if (r) return r; } return null; };
  const c = find(j, o => o.type === 'circle' && o.id === id);
  expect(c, '전제 — 서클이 나갔다').toBeTruthy();
  expect(find(j, o => o.type === 'frame' && Array.isArray(o.children) && o.children.some(k => k.block && k.block.id === id)), '프레임으로 안 쌌다').toBeNull();
  expect(errs).toEqual([]);
});

test('K13 레이어 패널 — 자식이 있는 서클은 펼쳐진다(쉐브론 + 그 밑에 자식 줄)', async ({ page }) => {
  const { errs, id } = await setup(page);
  await addViaPanel(page, id, 'body');
  await page.evaluate(() => window.buildLayerPanel?.());
  await page.waitForTimeout(200);
  const r = await page.evaluate((id) => {
    const circ = document.getElementById(id); const kid = circ.querySelector('.icb-children > *');
    const items = [...document.querySelectorAll('.layer-item')];
    const kidItem = items.find(it => it._dragTarget === kid || (it._dragTarget && kid.contains(it._dragTarget)) || (it._dragTarget && it._dragTarget.contains && it._dragTarget.contains(kid) && it._dragTarget !== circ && !it._dragTarget.contains(circ)));
    if (!kidItem) return { kidItem: false };
    const grp = kidItem.closest('.layer-row-children')?.parentElement;
    const head = grp?.querySelector(':scope > .layer-row-header .layer-item');
    return { kidItem: true, chevron: !!grp?.querySelector(':scope > .layer-row-header .layer-chevron'), headIsCircle: !!head && (head._dragTarget === circ || (head._dragTarget && head._dragTarget.contains(circ))) };
  }, id);
  expect(r).toEqual({ kidItem: true, chevron: true, headIsCircle: true });
  expect(errs).toEqual([]);
});

test('K14 ★B1 — 서클 패널에 오버레이 토글이 있고, 누르면 띄우고(data-overlay-block) 다시 누르면 원래 줄로 돌아온다', async ({ page }) => {
  const { errs, id } = await setup(page);
  await addViaPanel(page, id, 'body');
  expect(await selectCircle(page, id)).toBe(true);
  const b = await centreOf(page, '#icb-float-toggle');
  expect(b, '패널에 오버레이 토글(#icb-float-toggle)').not.toBeNull();
  await page.mouse.click(b[0], b[1]); await page.waitForTimeout(300);
  const on = await page.evaluate((id) => ({ fl: document.getElementById(id).dataset.overlayBlock, kids: document.querySelectorAll(`#${id} .icb-children > *`).length }), id);
  expect(on, '띄움 + 자식 그대로').toEqual({ fl: 'true', kids: 1 });
  const b2 = await centreOf(page, '#icb-float-toggle');
  await page.mouse.click(b2[0], b2[1]); await page.waitForTimeout(300);
  const off = await page.evaluate((id) => ({ fl: document.getElementById(id).dataset.overlayBlock || null, parent: document.getElementById(id).parentElement?.id }), id);
  expect(off).toEqual({ fl: null, parent: 'rowC' });
  expect(errs).toEqual([]);
});

test('K15 ★자식이 있어도 패널 손잡이가 먹는다 — 지름(그릇 비례) · 회전(자식도 같이) · 배경 hex(자식 밖 원 픽셀) · 투명도 50 은 배경만(자식 글자색 그대로)', async ({ page }) => {
  const { errs, id } = await setup(page);
  await addViaPanel(page, id, 'body');
  await setKidText(page, id, 'K');
  expect(await selectCircle(page, id)).toBe(true);
  const typeInto = (sel, v, commit = 'Tab') => focusAndType(page, sel, v, commit);
  await typeInto('#icb-size-number', '320');
  let s = await kidState(page, id);
  expect(Math.abs(s.kbox.w - s.circ.w / Math.SQRT2), '그릇이 지름 따라 준다').toBeLessThanOrEqual(2);
  await typeInto('#icb-rot-number', '30');
  const rot = await page.evaluate((id) => { const k = document.querySelector(`#${id} .icb-children > *`); const m = new DOMMatrix(getComputedStyle(document.getElementById(id)).transform); return { blockRot: Math.round(Math.atan2(m.b, m.a) * 180 / Math.PI), kidInside: !!k.closest(`#${id}`) }; }, id);
  expect(rot).toEqual({ blockRot: 30, kidInside: true });
  await typeInto('#icb-rot-number', '0');
  const colBefore = await page.evaluate((id) => getComputedStyle(document.querySelector(`#${id} .icb-children .text-block [class^="tb-"]`) || document.querySelector(`#${id} .icb-children .text-block`)).color, id);
  await rpTabFor(page, '#icb-fill-add', 'design');   // ★f3 켬 — 앞에서 Content 칸(Component 탭)을 눌렀다면 Design 으로
  await page.click('#icb-fill-add'); await typeInto('#icb-bg-hex', 'FF0000', 'Enter');   // ★전제(표준 Fill F2-3): 빈 원 = 칠 없음 → ＋ 로 켠 뒤 색
  await typeInto('#icb-bg-alpha', '50', 'Enter');
  await page.evaluate(() => window.deselectAll()); await park(page);
  s = await kidState(page, id);
  await waitCirclePaint(page, id, 'rgba(255, 0, 0, 0.5)');
  const px = await pixelAt(page, s.circ.cx, s.circ.top + s.circ.h * 0.12);
  expect(near(px, [255, 127, 127]), `자식 밖 원 = 반투명 빨강 — px=${px}`).toBe(true);
  const colAfter = await page.evaluate((id) => getComputedStyle(document.querySelector(`#${id} .icb-children .text-block [class^="tb-"]`) || document.querySelector(`#${id} .icb-children .text-block`)).color, id);
  expect(colAfter, '투명도 ㉠ = 배경만 — 자식 글자색 그대로').toBe(colBefore);
  const op = await page.evaluate((id) => ({ blk: getComputedStyle(document.getElementById(id)).opacity, box: getComputedStyle(document.querySelector(`#${id} .icb-children`)).opacity }), id);
  expect(op).toEqual({ blk: '1', box: '1' });
  expect(errs).toEqual([]);
});

test('K15b 지키기 — 자식 없는 원: 배경 hex 가 칠해진다(측정표 13가지 중 대표 · A1 수정 유지)', async ({ page }) => {
  const { errs, id } = await setup(page);
  expect(await selectCircle(page, id)).toBe(true);
  await rpTabFor(page, '#icb-fill-add', 'design');
  await page.click('#icb-fill-add'); await focusAndType(page, '#icb-bg-hex', '00AA00');   // ★전제(표준 Fill F2-3): 빈 원 = 칠 없음 → ＋ 로 켠 뒤 색
  await page.evaluate(() => window.deselectAll()); await park(page);
  const s = await kidState(page, id);
  await waitCirclePaint(page, id, 'rgb(0, 170, 0)');   // ★상태 조건 대기(옛 판: Enter 뒤 고정 250ms — integ8 c8beb642 1회 빨강)
  const px = await pixelAt(page, s.circ.cx, s.circ.cy);
  expect(near(px, [0, 170, 0]), `원 가운데 = 고른 색 — px=${px}`).toBe(true);
  expect(errs).toEqual([]);
});

test('K16 MCP 읽기(getCanvasState) — 원 안 자식이 보이고 부모 사슬이 서클에 닿는다', async ({ page }) => {
  const { errs, id } = await setup(page);
  await addViaPanel(page, id, 'body');
  await setKidText(page, id, 'MCP-KID');
  const st = await page.evaluate(() => JSON.stringify(window.getCanvasState('sC')));
  const j = JSON.parse(st);
  const blocks = (j.sections ? j.sections[0].blocks : j.blocks) || [];
  const kid = blocks.find(b => b.type === 'text' || (b.text || '').includes('MCP-KID'));
  expect(kid, '자식 글자 블럭이 읽힌다').toBeTruthy();
  const byId = Object.fromEntries(blocks.map(b => [b.blockId, b]));
  let p = kid.parentId, hops = 0; while (p && p !== id && hops < 5) { p = byId[p]?.parentId; hops++; }
  expect(p, '부모 사슬 끝 = 서클').toBe(id);
  expect(errs).toEqual([]);
});

/* ═══ K17 «지우기 네 갈래» (지디 추가 조건 2026-10-04, E55 교훈 — G19 에서 «선택한 자식 삭제 = 그리드 통째 삭제») ═══
 * ⒜ 자식 선택(클릭) → Delete/Backspace = 그 자식만 · 서클·다른 자식 남음   ⒝ 서클 선택 → Delete = 서클 + 자식 함께
 * ⒞ 자식 글자 편집 중 ⌫ = 글자만                                           ⒟ 각각 뒤 ⌘Z = 한 단계 되돌림
 * ⒠ ★«선택 목록»을 남긴다 — E55 단서는 자식과 함께 섹션이 같이 선택돼 있던 것. 각 시험이 G14SEL 줄로 찍는다. */
const selList = (page) => page.evaluate(() => [...document.querySelectorAll('#canvas .selected, #canvas .group-selected, #canvas .section-block.selected')]
  .map(e => `${(e.className.match(/[a-z0-9-]*-block/) || [e.className.split(' ')[0]])[0]}#${e.id}`));
async function twoKids(page, id) {
  await addViaPanel(page, id, 'body');
  await page.evaluate(() => window.deselectAll());
  await addViaPanel(page, id, 'h2');
  const ids = await page.evaluate((id) => {
    const tbs = [...document.querySelectorAll(`#${id} .icb-children .text-block`)];
    const set = (tb, t) => { const c = tb.querySelector('[class^="tb-"]') || tb; c.textContent = t; delete c.dataset.isPlaceholder; };
    set(tbs[0], 'ONE'); set(tbs[1], 'TWO');
    return tbs.map(t => t.id);
  }, id);
  await page.evaluate(() => { window.deselectAll(); window.pushHistory?.(); });
  return ids;
}
/* 구조 서명 — 원·그릇·자식의 id 와 글자. ⛔outerHTML 바이트로 안 잰다: 선택·회전 손잡이(.icb-rotate-zone)·속성 순서가 rebind 로 바뀐다(K17b 첫 판 실측). */
const snapC = (page, id) => page.evaluate((id) => { const b = document.getElementById(id); if (!b) return null;
  const kids = [...b.querySelectorAll('.icb-children > *')];
  return { kids: [...b.querySelectorAll('.icb-children .text-block')].map(t => t.textContent.trim()), html: JSON.stringify({ parent: b.parentElement?.id, kidIds: kids.map(k => k.id), tb: kids.map(k => k.querySelector('.text-block')?.id) }) }; }, id);
const undo = async (page) => { await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); }); await page.mouse.click(5, 500); await page.keyboard.press('Meta+z'); await page.waitForTimeout(400); };

for (const key of ['Delete', 'Backspace']) {
  test(`K17a ★자식 선택 → ${key} = 그 자식만(서클·다른 자식 남음) · ⌘Z 한 번 = 되돌림`, async ({ page }) => {
    const { errs, id } = await setup(page);
    const [one] = await twoKids(page, id);
    const before = await snapC(page, id);
    expect(before.kids, '전제 — 자식 둘').toEqual(['ONE', 'TWO']);
    const r = await waitStableRect(page, `#${one}`);
    await page.mouse.click(r.cx, r.cy); await page.waitForTimeout(300);
    const sel = await selList(page);
    console.log(`G14SEL K17a-${key} 선택 목록: ${JSON.stringify(sel)}`);
    /* ⒠ 섹션 .selected 는 이 앱의 «활성 섹션» 표시라 블럭을 고르면 늘 같이 붙는다(대조 K17-대조가 잰다) — 판정은 «서클·다른 블럭이 끼었나»로. */
    expect(sel.filter(s => !s.startsWith('section-block')), `고른 것 = 그 자식 하나 — ${JSON.stringify(sel)}`).toEqual([`text-block#${one}`]);
    await page.keyboard.press(key); await page.waitForTimeout(400);
    const after = await snapC(page, id);
    expect(after, '서클이 남는다').not.toBeNull();
    expect(after.kids, '그 자식만 지워졌다').toEqual(['TWO']);
    await undo(page);
    const back = await snapC(page, id);
    expect(back?.kids, '⌘Z 한 번 = 자식 둘').toEqual(['ONE', 'TWO']);
    expect(back.html, '⌘Z 한 번 = 지우기 전 바이트').toBe(before.html);
    expect(errs).toEqual([]);
  });
}

test('K17b 서클 선택 → Delete = 서클 + 자식 함께 · ⌘Z 한 번 = 자식까지 돌아옴', async ({ page }) => {
  const { errs, id } = await setup(page);
  await twoKids(page, id);
  const before = await snapC(page, id);
  expect(await selectCircle(page, id)).toBe(true);
  const sel = await selList(page);
  console.log(`G14SEL K17b 선택 목록: ${JSON.stringify(sel)}`);
  await page.keyboard.press('Delete'); await page.waitForTimeout(400);
  const gone = await page.evaluate((id) => ({ circle: !!document.getElementById(id), kids: document.querySelectorAll('.icb-children .text-block').length, row: !!document.getElementById('rowC') }), id);
  expect(gone, '서클·자식·줄 모두 사라짐').toEqual({ circle: false, kids: 0, row: false });
  await undo(page);
  const back = await snapC(page, id);
  expect(back?.kids, '⌘Z 한 번 = 서클 + 자식 둘').toEqual(['ONE', 'TWO']);
  expect(back.html).toBe(before.html);
  expect(errs).toEqual([]);
});

test('K17c 자식 글자 편집 중 ⌫ = 글자 한 자만(서클·자식 그대로) · 편집 끝낸 뒤 ⌘Z 한 번 = 글자 되돌림', async ({ page }) => {
  const { errs, id } = await setup(page);
  const [one] = await twoKids(page, id);
  const before = await snapC(page, id);
  const r = await waitStableRect(page, `#${one}`);
  await page.mouse.click(r.cx, r.cy); await page.waitForTimeout(250);
  await page.mouse.dblclick(r.cx, r.cy); await page.waitForTimeout(300);
  const ed = await page.evaluate((one) => ({ editing: document.getElementById(one).classList.contains('editing') || !!document.activeElement?.isContentEditable, sel: null }), one);
  console.log(`G14SEL K17c 선택 목록(편집 중): ${JSON.stringify(await selList(page))} · editing=${ed.editing}`);
  expect(ed.editing, '전제 — 글자 편집 모드에 들어갔다').toBe(true);
  await page.keyboard.press('End');
  await page.keyboard.press('Backspace'); await page.waitForTimeout(300);
  const mid = await snapC(page, id);
  expect(mid, '서클 남음').not.toBeNull();
  /* 캐럿 자리는 하네스에서 정확히 못 잡는다(End 뒤에도 앞쪽이 지워진 판 있음) — 뜻은 «글자 한 자만»: 길이 3→2 · 다른 자식 그대로 · 서클 그대로 */
  expect(mid.kids.length, '자식 둘 그대로').toBe(2);
  expect(mid.kids[0].length, `글자 한 자만 지워졌다 — ${mid.kids[0]}`).toBe(2);
  expect(mid.kids[1]).toBe('TWO');
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  await undo(page);
  const back = await snapC(page, id);
  console.log(`G14SEL K17c ⌘Z 뒤 자식: ${JSON.stringify(back?.kids)}`);
  expect(back?.kids, '⌘Z 한 번 = 글자 되돌림').toEqual(before.kids);
  expect(errs).toEqual([]);
});

test('K17-대조 ⒠ 섹션 직속 보통 글자 블럭을 클릭해도 섹션 .selected 가 같이 붙는다(= 앱의 활성 섹션 표시) — 선택 목록 기록', async ({ page }) => {
  const { errs } = await setup(page);
  const tbId = await page.evaluate(() => {
    const r = document.createElement('div'); r.className = 'row'; r.id = 'rowT';
    r.innerHTML = '<div class="text-block" data-type="body" id="tb_ctl"><div class="tb-body" contenteditable="false">CTL</div></div>';
    document.getElementById('gC1').before(r); window.rebindAll(); window.deselectAll(); return 'tb_ctl';
  });
  const r = await waitStableRect(page, `#${tbId}`);
  await page.mouse.click(r.cx, r.cy); await page.waitForTimeout(300);
  const sel = await selList(page);
  console.log(`G14SEL K17-대조 선택 목록: ${JSON.stringify(sel)}`);
  expect(sel).toContain(`text-block#${tbId}`);
  expect(errs).toEqual([]);
});
