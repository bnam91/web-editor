/* pad-exclude-fixed-width.dom.spec.js — 「패딩 제외」 = Figma «W Fixed» (시트 329 + 330 · 현빈 11585)
 *
 * ★계약(한 자리 = js/drag-utils.js applyBlockFullBleed · 쓰는 문 = setFullBleedWidth)
 *   키 하나 data-fb-w = 패딩 제외 켠 채 사람이 정한 폭(px). 없음 = 옛 온 폭(calc(100% + 2N)) — 옛 문서 바이트·뜻 그대로.
 *   있음 = 폭 min(fbW, 온 폭) · 자리 = 제 가로 정렬(align-self)대로 온 폭 안 왼(바깥 끝)/가운데/오른(바깥 끝) · 정렬 없음 = 가운데.
 *   켜기 = 키 없음에서 시작 · 끄기 = 키 지움 · 온 폭 이상으로 정하면 키 지움(= 온 폭).
 *   그리드 두 키: 켬 ⇒ data-fb-w 가 이긴다 · 끔 ⇒ data-grid-width · 켜기는 여전히 data-grid-width 를 지운다.
 *
 * ★칸 (장면 = 섹션 좌우 패딩 60 · 섹션 860 ⇒ 내용 740 · 온 폭 860)
 *   O1 ① 옛 문서 — (켬, 키 없음)·(끔, 폭 키) 그리드·프레임·에셋 → serialize → applyProjectData → serialize 캔버스 바이트 같다 · data-fb-w 0
 *   O2 ② 켬 + 키 저장 → 다시 열기 → 폭·왼끝 같다(±1) · 왼 정렬 그리드 왼끝 = 섹션 왼끝 · 오른 정렬 프레임 오른끝 = 섹션 오른끝
 *   O3 ③ 손잡이를 온 폭 너머로 끌면 온 폭에서 멈춘다(그리드 e · 프레임 se — 진짜 마우스)
 *   O4 ④ 손잡이 끌기 한 번 뒤 ⌘Z(window.undo) 한 번 = 앞 폭 그대로 · 켬 그대로
 *   O5 ⑤ 329 — 그리드 켬 → 모서리 손잡이로 좁히기 → data-full-bleed "true" · #grd-use-padx 체크 · data-fb-w = 끈 폭
 *   W1~W6 여섯 블럭 «켬 + W 바꾸기 → 고정 폭 · 켬 유지»: 그리드·프레임·에셋·심플카드·배너2 = 패널 W 칸 · 문서(cert) = 모서리 손잡이(W 칸이 없다)
 *   X1 ⑥ HTML 내보내기에 px 폭(min(500px, …))이 실린다
 *   X2 ⑥ Figma JSON — 그리드·프레임 노드 width = fbW
 *   X3 ⑥ PNG(captureSectionImage) — 왼 정렬 빨간 프레임 400 → 그림 첫 줄 빨강이 x≈0 에서 800px(×2) 이어진다
 *   X4 ⑥ 복제(⌘D duplicateInPlace)·복사 붙여넣기 — 사본도 data-fb-w(그리드)
 *   X5 ⑥ 묶기(⌘G groupSelectedBlocks) — 키가 살고 보이는 폭 그대로(자유 프레임 안에선 잠잔다)
 *   X6 ⑥ MCP 쓰는 문(updateGridBlock·updateFrameBlock·updateAssetBlock{width}) — 켬 유지 · data-fb-w · 남의 키(data-width) 안 건드림
 *   N1 ⑦ 음성 — 채팅·월계수·라디알·슬라이드는 켜도 온 폭(calc) 그대로 · data-fb-w 없음
 *   N2 ⑦ 음성 — 끄면 data-fb-w 가 지워진다(그리드·프레임 토글)
 *
 * ⛔waitForTimeout 0건 — waitForFunction·expect.poll 만.
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/pad-exclude-fixed-width.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
const { clickAt } = require('./_click-at.js');

const PAD = 60;
const SPAN = 860;   // 섹션 폭 = 내용 740 + 2×60

async function scene(page) {
  await page.setViewportSize({ width: 1700, height: 1400 });
  const errs = await bootApp(page);
  await page.evaluate((PAD) => {
    const c = document.getElementById('canvas');
    c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend',
      `<div class="section-block" data-section="1" id="pS" style="background-color:#ffffff"><div class="section-hitzone"></div>`
      + `<div class="section-inner" id="pI" data-padding-x="${PAD}" style="padding-left:${PAD}px;padding-right:${PAD}px">`
      + `<div class="gap-block" data-type="gap" style="height:40px"></div></div></div>`);
    window.rebindAll?.();
    window.applyZoom?.(100);
    window.deselectAll?.();
    const ADD = { frame: 'addFrameBlock', asset: 'addAssetBlock', cert: 'addCertBlock', canvas: 'addCanvasBlock', banner02: 'addBanner02Block',
      chat: 'addChatBlock', laurel: 'addLaurelBlock', radial: 'addRadialBlock', slide: 'addSlideBlock' };
    const SEL = { frame: '.frame-block:not([data-text-frame])', asset: '.asset-block', cert: '.cert-block', canvas: '.canvas-block', banner02: '.banner02-block',
      chat: '.chat-block', laurel: '.laurel-block', radial: '.radial-block', slide: '.slide-block' };
    const RENDER = { grid: 'renderGridBlock', canvas: 'renderCanvas', banner02: 'renderBanner02', cert: 'renderCertBlock', chat: 'renderChatBlock',
      laurel: 'renderLaurelBlock', radial: 'renderRadialBlock', slide: 'renderSlideBlock' };
    /** 블럭 하나를 «앱 함수로» 넣고 id 를 붙인다 */
    window.__mk = (kind, id) => {
      const sec = document.getElementById('pS');
      window.deselectAll?.(); window.selectSection(sec);
      let el;
      if (kind === 'grid') {
        const L = (t) => [{ type: 'body', text: t + ' 첫줄' }, { type: 'body', text: t + ' 둘째' }];
        const { row, block } = window.makeGridBlock({ cols: [{ width: 1, lines: L('A') }, { width: 1, lines: L('B') }] });
        document.getElementById('pI').appendChild(row);
        el = block;
      } else {
        window[ADD[kind]]();
        el = [...sec.querySelectorAll(SEL[kind])].pop();
      }
      el.id = id;
      if (RENDER[kind]) window[RENDER[kind]](el);
      window.rebindAll?.(); window.deselectAll?.();
      return el.id;
    };
    /** 패딩 제외 켜기 — 제품이 쓰는 표식 + 그리기(에셋 = usePadx · 프레임 = 공용 함수 · 나머지 = 제 렌더) */
    window.__on = (id) => {
      const b = document.getElementById(id);
      if (b.classList.contains('asset-block')) { b.dataset.usePadx = 'true'; window.applyAssetFullBleed(b); return; }
      b.dataset.fullBleed = 'true';
      const k = Object.keys(RENDER).find((x) => b.classList.contains(x === 'grid' ? 'grid-block' : x + '-block'));
      if (k) window[RENDER[k]](b); else window.applyBlockFullBleed(b);
    };
    window.__m = (id) => {
      const b = document.getElementById(id); if (!b) return null;
      const r = b.getBoundingClientRect(), s = document.getElementById('pS').getBoundingClientRect();
      const z = b.offsetWidth ? r.width / b.offsetWidth : 1;
      return { fb: b.dataset.fullBleed ?? null, usePadx: b.dataset.usePadx ?? null, fbW: b.dataset.fbW ?? null, dsW: b.dataset.width ?? null,
        gridW: b.dataset.gridWidth ?? null, css: b.style.width, ml: b.style.marginLeft, ow: b.offsetWidth,
        left: Math.round((r.left - s.left) / z), right: Math.round((s.right - r.right) / z), z };
    };
  }, PAD);
  return errs;
}
/** 패널 열기 — 프레임은 openPanelForBlock 표에 없다(panel-dispatch) · 캔버스에서 고를 때와 같은 showFrameProperties */
const openPanel = (page, id) => page.evaluate((id) => { const el = document.getElementById(id); return el.matches('.frame-block') ? (window.showFrameProperties(el), true) : window.openPanelForBlock(el); }, id);
const m = (page, id) => page.evaluate((id) => window.__m(id), id);
const fileCanvas = (page) => page.evaluate(() => { const d = JSON.parse(window.serializeProject()); const p = d.pages.find((x) => x.id === d.currentPageId) || d.pages[0]; return p.canvas; });
const reopen = (page) => page.evaluate(async () => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(d); window.clearHistory?.(); });
async function setW(page, sel, v) {
  await page.waitForFunction((s) => !!document.querySelector(s), sel, { timeout: 5000 });
  await page.fill(sel, String(v));
  await page.locator(sel).press('Enter');
}
/** 진짜 마우스로 끈다 — dx 는 «캔버스 px». 손잡이는 화면 dx 를 #canvas-scaler 의 scale 로만 나눈다(overlay-handles _canvasScaleNow) —
 *  ⛔getBoundingClientRect 비(하네스에선 0.40 · Intel ty-fbw2 실측)를 곱하면 0.4 배만 끈다. 마지막 인자는 옛 호출 꼴이라 받고 안 쓴다. */
async function dragHandle(page, sel, dxCanvas, _z) {
  const h = await waitStableRect(page, sel);
  const sc = await page.evaluate(() => parseFloat(document.getElementById('canvas-scaler')?.style.transform?.match(/scale\(([^)]+)\)/)?.[1] || '1'));
  await page.mouse.move(h.cx, h.cy);
  await page.mouse.down();
  await page.mouse.move(h.cx + dxCanvas * sc, h.cy, { steps: 8 });
  await page.mouse.up();
}
/** 그리드를 «글 줄 클릭»으로 고른다(손잡이 여덟이 서는 길 · grid-cellpady 와 같은 길) */
async function pickGrid(page, id) {
  await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center' }), id);
  await waitStableRect(page, '#' + id);   // ⛔점은 «멈춘 뒤» 잰다 — 먼저 재면 스크롤 중 좌표가 틈 블럭을 맞힌다(Intel ty-fbw O4·O5)
  const p = await page.evaluate((id) => { const t = document.getElementById(id).querySelector('.grd-cell [data-line]'); const r = t.getBoundingClientRect(); return [r.left + 10, r.top + r.height / 2]; }, id);
  await clickAt(page, p[0], p[1], { sel: `[id="${id}"]` }, { label: '그리드 고르기' });
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('[data-grd-resize-dir]').length), { message: '[전제] 그리드 손잡이' }).toBe(8);
}
async function pickFrame(page, id) {
  await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center' }), id);
  const r = await waitStableRect(page, '#' + id);
  await clickAt(page, r.cx, r.cy, { sel: `[id="${id}"]` }, { label: '프레임 고르기' });
  await page.waitForFunction(() => !!document.querySelector('.ss-resize-handle.se'), null, { timeout: 5000 });
}

/* ══ ① 옛 문서 ══ */

/* ★지디 261202 범위 줄임 — 0.9.14 Fixed = «그리드만»(현빈 11585 · 329 모서리 손잡이 풀림 포함). 프레임·에셋·인증·심플카드·배너02 = 옛 동작(켜면 꽉 · 키 안 씀) → 0.9.15.
   이 spec = 그리드 Fixed + 옛 문서 바이트(O1) + 범위 밖 다섯 블럭이 키를 안 쓴다(N3). */
const pad0 = () => { const i = document.getElementById('pI'); i.dataset.paddingX = '0'; i.style.paddingLeft = '0px'; i.style.paddingRight = '0px'; };
test('O1 ① 옛 문서 — (켬·키 없음)·(끔·폭 키) 왕복 캔버스 바이트 같다 · data-fb-w 0', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => {
    window.__mk('grid', 'gOn'); window.__on('gOn');
    window.__mk('grid', 'gOff'); window.updateGridBlock('gOff', { width: 420 });
    window.__mk('frame', 'fOn'); window.__on('fOn');
    window.__mk('frame', 'fOff'); window.updateFrameBlock('fOff', { width: 400 });
    window.__mk('asset', 'aOn'); window.__on('aOn');
  });
  const pre = await page.evaluate(() => ({ g: window.__m('gOn'), f: window.__m('fOn'), gw: window.__m('gOff').gridW }));
  expect(pre.g.css, '[전제] 켬 = 옛 온 폭 calc').toBe(`calc(100% + ${2 * PAD}px)`);
  expect(pre.f.css, '[전제] 프레임 켬 = 옛 온 폭').toBe(`calc(100% + ${2 * PAD}px)`);
  expect(pre.gw, '[전제] 끈 그리드 폭 키').toBe('420');
  const a = await fileCanvas(page);
  expect(a.includes('data-fb-w'), '옛 길은 새 키를 안 만든다').toBe(false);
  await reopen(page);
  const b = await fileCanvas(page);
  expect(b, '★다시 열어 저장한 캔버스 바이트가 같아야 한다').toBe(a);
  expect(errs).toEqual([]);
});

test('O2 ② 그리드 켬 + data-fb-w → 다시 열기 = 폭·자리 같다 · 왼/오른 정렬은 섹션 바깥 끝 · 없음 = 가운데', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => {
    for (const [id, as, w] of [['g2l', 'flex-start', 500], ['g2r', 'flex-end', 420], ['g2c', '', 300]]) {
      window.__mk('grid', id); window.__on(id); document.getElementById(id).style.alignSelf = as; window.updateGridBlock(id, { width: w });
    }
  });
  const ids = ['g2l', 'g2r', 'g2c'];
  const before = Object.fromEntries(await Promise.all(ids.map(async (id) => [id, await m(page, id)])));
  expect(ids.map((id) => before[id].fbW)).toEqual(['500', '420', '300']);
  expect(ids.map((id) => before[id].ow), '폭 = fbW').toEqual([500, 420, 300]);
  expect(Math.abs(before.g2l.left), `왼 정렬 = 섹션 왼끝(바깥) ${JSON.stringify(before.g2l)}`).toBeLessThanOrEqual(1);
  expect(Math.abs(before.g2r.right), `오른 정렬 = 섹션 오른끝(바깥) ${JSON.stringify(before.g2r)}`).toBeLessThanOrEqual(1);
  expect(Math.abs(before.g2c.left - before.g2c.right), `가운데 ${JSON.stringify(before.g2c)}`).toBeLessThanOrEqual(1);
  await reopen(page);
  for (const id of ids) {
    const a = await m(page, id), b = before[id];
    expect([a.fb, a.fbW], `${id} 켬·키 그대로`).toEqual(['true', b.fbW]);
    expect(Math.abs(a.ow - b.ow) + Math.abs(a.left - b.left), `${id} 폭·왼끝 ${JSON.stringify({ b, a })}`).toBeLessThanOrEqual(1);
  }
  expect(errs).toEqual([]);
});

test('O3 ③ 그리드 손잡이를 온 폭 너머로 끌면 온 폭에서 멈춘다(e)', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.__mk('grid', 'g3'); window.__on('g3'); window.updateGridBlock('g3', { width: 500 }); });
  const g0 = await m(page, 'g3');
  expect(g0.ow, '[전제] 500 에서 시작').toBe(500);
  await pickGrid(page, 'g3');
  await dragHandle(page, '[data-grd-resize-dir="e"]', 450, g0.z);   // 500 + 450 > 860
  const g1 = await m(page, 'g3');
  expect(g1.ow, `★그리드가 온 폭(${SPAN})에서 멈추지 않았다 ${JSON.stringify(g1)}`).toBe(SPAN);
  expect([Math.abs(g1.left), Math.abs(g1.right)], '섹션 밖으로 안 나간다').toEqual([0, 0]);
  expect(g1.fb, '켬 그대로').toBe('true');
  expect(errs).toEqual([]);
});

test('O4 ④ 손잡이 끌기 뒤 ⌘Z 한 번 = 앞 폭 그대로 · 켬 그대로', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.__mk('grid', 'g4'); window.__on('g4'); window.updateGridBlock('g4', { width: 600 }); window.clearHistory?.(); window.pushHistory?.(); });
  const a = await m(page, 'g4');
  await pickGrid(page, 'g4');
  await dragHandle(page, '[data-grd-resize-dir="se"]', -150, a.z);
  const b = await m(page, 'g4');
  expect(b.ow, `[전제] 끌어서 좁아졌다 ${JSON.stringify(b)}`).toBeLessThan(a.ow - 100);
  await page.evaluate(() => window.undo());
  await expect.poll(() => m(page, 'g4').then((x) => x && x.ow), { message: '⌘Z 한 번 = 600' }).toBe(a.ow);
  const c = await m(page, 'g4');
  expect({ fb: c.fb, fbW: c.fbW }, '켬·키 그대로').toEqual({ fb: 'true', fbW: '600' });
  expect(errs).toEqual([]);
});

test('O5 ⑤ 329 — 그리드 켬 → 모서리 손잡이로 좁히기 = 켬 유지 · 체크 유지 · data-fb-w = 끈 폭', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.__mk('grid', 'g5'); window.__on('g5'); });
  const a = await m(page, 'g5');
  expect(a.ow, '[전제] 온 폭').toBe(SPAN);
  await pickGrid(page, 'g5');
  await dragHandle(page, '[data-grd-resize-dir="se"]', -200, a.z);
  const b = await m(page, 'g5');
  const cb = await page.evaluate(() => document.getElementById('grd-use-padx')?.checked ?? null);
  expect(b.fb, `★329 — 패딩 제외가 풀렸다 ${JSON.stringify(b)}`).toBe('true');
  expect(cb, '★패널 체크도 켜진 채').toBe(true);
  expect(b.fbW, 'data-fb-w 가 섰다').toBe(String(b.ow));
  expect(Math.abs(b.ow - (SPAN - 200)), `끈 폭 ${b.ow}`).toBeLessThanOrEqual(2);
  expect(b.gridW, '켬 동안 data-grid-width 안 씀').toBe(null);
  expect(errs).toEqual([]);
});

test('W1 그리드 — 켬 + 패널 W 480 = 고정 폭 480 · 켬 유지 · 칸 = 그려진 폭', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.__mk('grid', 'w_grid'); window.__on('w_grid'); });
  expect(await openPanel(page, 'w_grid'), '[전제] 패널 열림').toBe(true);
  const a = await m(page, 'w_grid');
  expect(a.ow, `[전제] 켬 = 온 폭 ${JSON.stringify(a)}`).toBe(SPAN);
  expect(await page.inputValue('#grd-width-number'), '★켬 W 칸 = 그려진 폭(온 폭)').toBe(String(SPAN));
  await setW(page, '#grd-width-number', 480);
  await expect.poll(() => m(page, 'w_grid').then((x) => x.fbW), { message: 'data-fb-w = 480' }).toBe('480');
  const b = await m(page, 'w_grid');
  expect([b.ow, b.fb], `그려진 폭 · 켬 그대로 ${JSON.stringify(b)}`).toEqual([480, 'true']);
  expect(await page.evaluate(() => document.querySelector('#grd-use-padx')?.checked ?? null), '패널 체크 그대로').toBe(true);
  expect(errs).toEqual([]);
});

test('X1 ⑥ HTML 내보내기 — 그리드 Fixed 폭 px 가 실린다', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.__mk('grid', 'x1'); window.__on('x1'); window.updateGridBlock('x1', { width: 500 }); });
  const html = await page.evaluate(async () => {
    const origCreate = URL.createObjectURL; const origClick = HTMLAnchorElement.prototype.click;
    let captured = null;
    URL.createObjectURL = (b) => { captured = b; return 'blob:pad-fixed'; };
    HTMLAnchorElement.prototype.click = function () {};
    try { window.__admin?._forceState?.({ ok: true, isAdmin: true }); await window.exportHTMLFile(); } finally { URL.createObjectURL = origCreate; HTMLAnchorElement.prototype.click = origClick; }
    return captured ? await captured.text() : null;
  });
  expect(html, '[전제] HTML 이 나왔다').not.toBe(null);
  expect(html, '★HTML 에 Fixed 폭(500px)이 안 실렸다').toMatch(/width:\s*min\(500px,/);
  expect(errs).toEqual([]);
});

test('X2 ⑥ Figma JSON — 그리드 노드 width = fbW(라이브 있음 · 없음 둘 다)', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.__mk('grid', 'x2g'); window.__on('x2g'); window.updateGridBlock('x2g', { width: 500 }); });
  const w = await page.evaluate(() => {
    const pick = () => { let v; const walk = (o) => { if (!o || typeof o !== 'object') return; if (o.id === 'x2g') v = o.width; Object.values(o).forEach(walk); }; walk(window.buildFigmaExportJSON(null)); return v; };
    const live = pick();
    const g = document.getElementById.bind(document);
    document.getElementById = (id) => (id === 'x2g' ? null : g(id));   // «열린 페이지 밖» = 라이브 요소 없음(리뷰 330-r1 ①)
    try { return { live, noLive: pick() }; } finally { document.getElementById = g; }
  });
  expect(w, '★Figma 노드 폭 = Fixed 폭').toEqual({ live: 500, noLive: 500 });
  expect(errs).toEqual([]);
});

test('X4 ⑥ 복제·복사 붙여넣기 — 사본도 data-fb-w (그리드 · ⛔프레임은 ⌘D 의 MULTI_SEL 밖이라 그리드로 잰다)', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.__mk('grid', 'x4'); window.__on('x4'); window.updateGridBlock('x4', { width: 450 }); });
  const Q = '.grid-block[data-fb-w="450"]';
  await page.evaluate(() => { window.deselectAll(); document.getElementById('x4').classList.add('selected'); window.duplicateInPlace(); });
  await expect.poll(() => page.evaluate((Q) => document.querySelectorAll('#canvas ' + Q).length, Q), { message: '⌘D 사본' }).toBe(2);
  await page.evaluate(async () => { window.deselectAll(); document.getElementById('x4').classList.add('selected'); window.copySelected(); await window.pasteClipboard(); });
  await expect.poll(() => page.evaluate((Q) => document.querySelectorAll('#canvas ' + Q).length, Q), { message: '붙여넣기 사본' }).toBe(3);
  const ws = await page.evaluate((Q) => [...document.querySelectorAll('#canvas ' + Q)].map((g) => [g.dataset.fullBleed, g.offsetWidth]), Q);
  expect(ws, '사본 셋 다 켬 · 450').toEqual([['true', 450], ['true', 450], ['true', 450]]);
  expect(errs).toEqual([]);
});

test('X5 ⑥ 묶기(⌘G) — 키가 살고 보이는 폭 그대로', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.__mk('grid', 'x5'); window.__on('x5'); window.updateGridBlock('x5', { width: 500 }); });
  const a = await m(page, 'x5');
  await page.evaluate(() => { window.deselectAll(); document.getElementById('x5').classList.add('selected'); window.groupSelectedBlocks(); });
  await page.waitForFunction(() => !!document.getElementById('x5')?.closest('.frame-block[data-group="true"]'), null, { timeout: 5000 });
  const b = await m(page, 'x5');
  expect(b.fbW, '키가 산다').toBe('500');
  expect(Math.abs(b.ow - a.ow), `보이는 폭 ${JSON.stringify({ a, b })}`).toBeLessThanOrEqual(1);
  expect(errs).toEqual([]);
});

test('X6 ⑥ MCP updateGridBlock{width} = 켬 유지 · data-fb-w · 남의 키 고치기는 Fixed 키 안 건드림', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(() => {
    window.__mk('grid', 'x6g'); window.__on('x6g');
    const ok = window.updateGridBlock('x6g', { width: 450 }).ok;
    window.updateGridBlock('x6g', { gap: 12 });
    return { ok, g: window.__m('x6g') };
  });
  expect(r.ok).toBe(true);
  expect([r.g.fb, r.g.fbW, r.g.ow, r.g.gridW]).toEqual(['true', '450', 450, null]);
  expect(errs).toEqual([]);
});

test('N1 ⑦ 채팅·월계수·라디알·슬라이드 — 켜도 온 폭(calc) 그대로 · data-fb-w 없음', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(() => ['chat', 'laurel', 'radial', 'slide'].map((k) => { const id = 'n_' + k; window.__mk(k, id); window.__on(id); const x = window.__m(id); return [k, x.css, x.fbW, x.ow]; }));
  expect(r).toEqual([
    ['chat', `calc(100% + ${2 * PAD}px)`, null, SPAN],
    ['laurel', `calc(100% + ${2 * PAD}px)`, null, SPAN],
    ['radial', `calc(100% + ${2 * PAD}px)`, null, SPAN],
    ['slide', `calc(100% + ${2 * PAD}px)`, null, SPAN],
  ]);
  expect(errs).toEqual([]);
});

test('N2 ⑦ 끄면 data-fb-w 가 지워진다 — 그리드 패널 토글', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.__mk('grid', 'n2g'); window.__on('n2g'); window.updateGridBlock('n2g', { width: 500 }); });
  expect((await m(page, 'n2g')).fbW, '[전제]').toBe('500');
  await openPanel(page, 'n2g');
  await page.locator('label.ui-check:has(#grd-use-padx)').click();
  await expect.poll(() => page.evaluate(() => document.getElementById('n2g').dataset.fbW ?? null)).toBe(null);
  expect(errs).toEqual([]);
});

test('N3 ★범위 밖(0.9.15) — 프레임·에셋·심플카드·배너02 켬 + W 바꾸기(MCP) = 옛 동작 · data-fb-w 안 씀', async ({ page }) => {
  const errs = await scene(page);
  const r = await page.evaluate(() => {
    window.__mk('frame', 'n3f'); window.__on('n3f'); window.updateFrameBlock('n3f', { width: 440 });
    window.__mk('asset', 'n3a'); window.__on('n3a'); window.updateAssetBlock('n3a', { width: 470 });
    window.__mk('banner02', 'n3b'); window.__on('n3b'); window.updateBanner02Block('n3b', { width: 500 });
    window.__mk('canvas', 'n3c'); const c = document.getElementById('n3c'); c.dataset.cardMode = 'simple'; window.renderCanvas(c); window.__on('n3c');
    window.updateCanvasBlock?.('n3c', { canvasW: 300 });
    return ['n3f', 'n3a', 'n3b', 'n3c'].map((id) => document.getElementById(id).dataset.fbW ?? null);
  });
  expect(r, '★범위 밖 블럭이 Fixed 키를 썼다').toEqual([null, null, null, null]);
  expect(errs).toEqual([]);
});

test('R1 ① 그리드 — 패딩 0 자리의 width:null = data-fb-w 지움(찌꺼기 0 · 리뷰 330-r2 ①)', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.__mk('grid', 'rAg'); window.__on('rAg'); window.updateGridBlock('rAg', { width: 500 }); });
  expect((await m(page, 'rAg')).fbW, '[전제] Fixed').toBe('500');
  await page.evaluate((src) => { new Function(src)(); window.updateGridBlock('rAg', { width: null }); }, `(${pad0})()`);
  expect((await m(page, 'rAg')).fbW, '★키 지움').toBe(null);
  expect(errs).toEqual([]);
});

test('R3 ③ 패딩 0 섹션 그리드 — 켬 + 폭 500 = 500 으로 그려진다(꽉 참 아님)', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => {
    const i = document.getElementById('pI'); i.dataset.paddingX = '0'; i.style.paddingLeft = '0px'; i.style.paddingRight = '0px';
    window.__mk('grid', 'r3g'); window.__on('r3g'); window.updateGridBlock('r3g', { width: 500 });
  });
  const g = await m(page, 'r3g');
  expect({ ow: g.ow, fbW: g.fbW }, `★폭 500 · Fixed 키 안 씀(뚫을 패딩 0) ${JSON.stringify(g)}`).toEqual({ ow: 500, fbW: null });
  expect(errs).toEqual([]);
});

test('R4 ④ 그리드 — 패딩 제외를 끄는 길(떠 있는 그리드 폭 쓰기)이 data-fb-w 를 남기지 않는다', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.__mk('grid', 'r4g'); window.__on('r4g'); window.updateGridBlock('r4g', { width: 500 }); });
  expect((await m(page, 'r4g')).fbW, '[전제] Fixed 500').toBe('500');
  const r = await page.evaluate(() => { const b = document.getElementById('r4g'); b.dataset.overlayBlock = 'true'; window.applyGridOwnWidth(b, 420); return { fb: b.dataset.fullBleed, fbW: b.dataset.fbW ?? null }; });   // 떠 있는 그리드 = 켬이 Fixed 를 못 받는 자리 → T5-⒜ 길(_gridDropFullBleedForManualWidth)
  expect(r, '★끈 길 = 키도 지움').toEqual({ fb: 'false', fbW: null });
  expect(errs).toEqual([]);
});

test('R11 ③ 그리드 — 패딩 0 + 켬 + data-fb-w + data-grid-width = grid-width 로 그림(꽉 참 아님 · 패널 칸과 같음)', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate((src) => { new Function(src)(); window.__mk('grid', 'rBg'); const g = document.getElementById('rBg');
    g.dataset.fullBleed = 'true'; g.dataset.fbW = '400'; g.dataset.gridWidth = '500'; window.renderGridBlock(g); }, `(${pad0})()`);
  const g = await m(page, 'rBg');
  expect(g.ow, `★500 ${JSON.stringify(g)}`).toBe(500);
  expect(errs).toEqual([]);
});

test('R13 ① 떠 있는 Fixed 그리드 — 띄운 채 섹션 패딩 60→30 → 풂 = 새 패딩 마진(옛 패딩 아님) · 키·폭 그대로', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.__mk('grid', 'r13g'); window.__on('r13g'); document.getElementById('r13g').style.alignSelf = 'flex-start'; window.updateGridBlock('r13g', { width: 400 }); });
  const g0 = await m(page, 'r13g');
  expect([g0.fbW, g0.left, g0.ow], '[전제] Fixed 400 · 섹션 바깥 왼끝').toEqual(['400', 0, 400]);
  await page.evaluate(() => { const g = document.getElementById('r13g'), i = document.getElementById('pI');
    window.OverlayFloat.enterFloat(g); i.dataset.paddingX = '30'; window.applyPadXToSection(i, 30); window.OverlayFloat.exitFloat(g); });
  const g = await m(page, 'r13g');
  expect({ fbW: g.fbW, ml: g.ml, left: g.left, ow: g.ow }, `★새 패딩 30 기준 ${JSON.stringify(g)}`).toEqual({ fbW: '400', ml: '-30px', left: 0, ow: 400 });
  expect(errs).toEqual([]);
});

test('R14 ② 여럿 고름 정렬(왼) — Fixed 그리드 둘 = 바로 섹션 바깥 왼끝(다음 다시 그리기 기다리지 않음)', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { for (const [id, w] of [['r14a', 400], ['r14b', 300]]) { window.__mk('grid', id); window.__on(id); window.updateGridBlock(id, { width: w }); } });
  expect((await m(page, 'r14a')).left, '[전제] 가운데').toBe(Math.round((SPAN - 400) / 2));
  const ok = await page.evaluate(() => {
    window.deselectAll(); ['r14a', 'r14b'].forEach((id) => document.getElementById(id).classList.add('selected'));
    window.showFlowMultiSelPanel();
    const b = document.querySelector('#panel-right .prop-align-btn[data-align="left"], .prop-align-btn[data-align="left"]'); b?.click(); return !!b;
  });
  expect(ok, '[전제] 여럿 고름 정렬 단추').toBe(true);
  const a = await m(page, 'r14a'), b = await m(page, 'r14b');
  expect([a.left, b.left], `★둘 다 왼끝 ${JSON.stringify([a, b])}`).toEqual([0, 0]);
  expect(errs).toEqual([]);
});

/* ══ 리뷰 330-r5 (지디 261202) ═══════════════════════════════════════
 *   R17 ① 섹션 일괄 정렬(#sec-align-left → collectBulkAlignTargets → alignFlowBlock)도 Fixed 그리드를 바로 다시 놓는다
 *   R18 ② ⌘G 로 묶인 Fixed 그리드 → 다음 그리기(renderGridBlock) = 보이는 상자 그대로 · 패딩 제외 꺼짐 · 폭 = data-grid-width
 *        (프레임 자식엔 패딩 제외 개념 없음 — Figma · 지디 판단 «들어갈 때 끄고 px 상자로»)
 *   R19 ② 자유 프레임에 진짜 마우스로 끌어 넣은 Fixed 그리드 → 다음 그리기 = 상자 그대로 · 꺼짐(0.9.15 48행 빈자리 당김) */
test('R17 ① 섹션 일괄 정렬(왼) — Fixed 그리드 = 바로 섹션 바깥 왼끝', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.__mk('grid', 'r17'); window.__on('r17'); window.updateGridBlock('r17', { width: 400 }); });
  expect((await m(page, 'r17')).left, '[전제] 가운데').toBe(Math.round((SPAN - 400) / 2));
  await page.evaluate(() => { window.deselectAll(); window.selectSection(document.getElementById('pS')); });
  await page.waitForSelector('#sec-align-left', { timeout: 5000 });   // showSectionProperties 는 async(_presetsReady) — 패널은 다음 틱
  const ok = await page.evaluate(() => { const b = document.getElementById('sec-align-left'); b?.click(); return !!b; });
  expect(ok, '[전제] 섹션 일괄 정렬 단추').toBe(true);
  const a = await m(page, 'r17');
  expect([a.left, a.ow, a.fbW], `★섹션 바깥 왼끝 ${JSON.stringify(a)}`).toEqual([0, 400, '400']);
  expect(errs).toEqual([]);
});

test('R18 ② ⌘G 묶인 Fixed 그리드 → 다음 그리기 = 상자 그대로 · 패딩 제외 꺼짐 · data-grid-width', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.__mk('grid', 'r18'); window.__on('r18'); window.updateGridBlock('r18', { width: 500 }); });
  const a = await m(page, 'r18');
  await page.evaluate(() => { window.deselectAll(); document.getElementById('r18').classList.add('selected'); window.groupSelectedBlocks(); });
  await page.waitForFunction(() => !!document.getElementById('r18')?.closest('.frame-block[data-group="true"]'), null, { timeout: 5000 });
  await page.evaluate(() => window.renderGridBlock(document.getElementById('r18')));   // 칸·열 편집이 부르는 그 그리기
  const b = await m(page, 'r18');
  const d = { left: Math.abs(b.left - a.left) <= 1, ow: Math.abs(b.ow - a.ow) <= 1, fb: b.fb === 'true', fbW: b.fbW, gridW: b.gridW };
  expect(d, `★튐 ${JSON.stringify({ a, b })}`).toEqual({ left: true, ow: true, fb: false, fbW: null, gridW: '500' });
  expect(errs).toEqual([]);
});

test('R19 ② 자유 프레임에 끌어 넣은 Fixed 그리드 → 다음 그리기 = 상자 그대로 · 패딩 제외 꺼짐', async ({ page }) => {
  const errs = await scene(page);
  const fr = await page.evaluate(() => {
    const before = new Set([...document.querySelectorAll('#canvas .frame-block')].map((e) => e.id));
    window.deselectAll(); window._activeFrame = null; window.selectSection(document.getElementById('pS'));
    window.addFrameBlock();
    const f = [...document.querySelectorAll('#canvas .frame-block:not([data-text-frame])')].find((e) => !before.has(e.id));
    f.style.height = '400px';
    window.__mk('grid', 'r19'); window.__on('r19'); window.updateGridBlock('r19', { width: 400 });
    window.deselectAll(); window._activeFrame = null;
    return { id: f.id, free: f.dataset.freeLayout, out: !f.contains(document.getElementById('r19')) };
  });
  expect([fr.free, fr.out], '[전제] 자유 프레임 · 그리드는 밖').toEqual(['true', true]);
  let g = await waitStableRect(page, '#r19');
  await page.mouse.click(g.left + g.width * 0.25, g.top + g.height / 2);
  await page.waitForFunction(() => document.getElementById('r19').classList.contains('selected'), null, { timeout: 5000 });
  g = await waitStableRect(page, '#r19');
  const sx = g.left + g.width * 0.25, sy = g.top + g.height / 2;
  expect(await page.evaluate(({ x, y }) => !!document.elementFromPoint(x, y)?.closest('#r19'), { x: sx, y: sy }), '[전제] 그리드 칸 안을 잡았다').toBe(true);
  const f = await waitStableRect(page, '#' + fr.id);
  const tx = f.left + f.width * 0.5, ty = f.top + f.height * 0.5;
  await page.mouse.move(sx, sy); await page.mouse.down();
  for (let i = 1; i <= 20; i++) await page.mouse.move(sx + (tx - sx) * i / 20, sy + (ty - sy) * i / 20);
  await page.mouse.up();
  await page.waitForFunction((id) => document.getElementById(id).contains(document.getElementById('r19')) && document.getElementById('r19').closest('[style*="absolute"]'), fr.id, { timeout: 5000 });
  const unitOf = () => page.evaluate((fid) => {
    const g = document.getElementById('r19'); const u = g.parentElement.id === fid ? g : g.closest('.row');
    const r = u.getBoundingClientRect(); return { l: Math.round(r.left), w: g.offsetWidth, fb: g.dataset.fullBleed, fbW: g.dataset.fbW ?? null, gridW: g.dataset.gridWidth ?? null };
  }, fr.id);
  const a = await unitOf();
  await page.evaluate(() => window.renderGridBlock(document.getElementById('r19')));
  const b = await unitOf();
  expect({ l: Math.abs(b.l - a.l) <= 1, w: Math.abs(b.w - a.w) <= 1, on: b.fb === 'true', fbW: b.fbW, gridW: b.gridW }, `★튐 ${JSON.stringify({ a, b })}`)
    .toEqual({ l: true, w: true, on: false, fbW: null, gridW: String(a.w) });
  expect(errs).toEqual([]);
});

/* ══ 리뷰 330-r6 (지디 261202 · ~/.gd-work/reviews/330-r6-261202.md) ═══════════════════
 *   R20 ① 왼쪽 Fixed 400 → ⌘G → 칸 그리기(넘김) → ⌘⇧G = 패딩 제외 흔적(calc·음수 여백·min) 안 되살아남 · 가운데 정렬 먹음
 *   R21 ② 자유 프레임 입구가 단 data-grid-width-auto 는 넘김에서 걷힘 → 섹션으로 나와 syncAutoGridWidth 가 폭 안 지움
 *   R22 ③ px 아닌 폭(옛 r5 저장본 늘임)이면 offsetX 그대로 */
const group = (page, id) => page.evaluate(async (id) => {
  window.deselectAll(); document.getElementById(id).classList.add('selected'); window.groupSelectedBlocks();
}, id).then(() => page.waitForFunction((id) => !!document.getElementById(id)?.closest('.frame-block[data-group="true"]'), id, { timeout: 5000 }));
const ungroup = (page, id) => page.evaluate((id) => window.ungroupBlock(document.getElementById(id).closest('.frame-block[data-group="true"]')), id);

test('R20 ① ⌘G → 그리기 → ⌘⇧G = 패딩 제외 흔적 0 · 가운데 정렬 먹음', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.__mk('grid', 'r20'); window.__on('r20'); window.updateGridBlock('r20', { width: 400 }); });
  await page.evaluate(() => { window.deselectAll(); window.selectSection(document.getElementById('pS')); });
  await page.waitForSelector('#sec-align-left', { timeout: 5000 });
  await page.click('#sec-align-left');
  expect((await m(page, 'r20')).left, '[전제] Fixed 왼쪽 = 섹션 바깥 왼끝').toBe(0);
  await group(page, 'r20');
  await page.evaluate(() => window.renderGridBlock(document.getElementById('r20')));
  await ungroup(page, 'r20');
  const a = await page.evaluate(() => { const b = document.getElementById('r20'); return { w: b.style.width, ml: b.style.marginLeft, mr: b.style.marginRight, fm: b.dataset.fbMaxW ?? null, fb: b.dataset.fullBleed ?? null }; });
  expect([/calc|min\(/.test(a.w + a.ml + a.mr), /^-/.test(a.ml), a.fm, a.fb === 'true'], `★풀기 = 흔적 0 ${JSON.stringify(a)}`).toEqual([false, false, null, false]);
  await page.evaluate(() => { window.deselectAll(); window.selectSection(document.getElementById('pS')); });
  await page.waitForSelector('#sec-align-center', { timeout: 5000 });
  await page.click('#sec-align-center');
  expect((await m(page, 'r20')).left, '★가운데 정렬 먹음').toBe(Math.round((SPAN - 400) / 2));
  expect(errs).toEqual([]);
});

test('R21 ② 넘김이 data-grid-width-auto 걷음 → 섹션으로 나와도 폭 그대로', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.__mk('grid', 'r21'); window.__on('r21'); window.updateGridBlock('r21', { width: 500 }); });
  await group(page, 'r21');
  await page.evaluate(() => { const b = document.getElementById('r21'); b.dataset.gridWidthAuto = '1'; window.renderGridBlock(b); });   // 자유 프레임 입구(fitGridWidthToFreeFrame)가 다는 표식
  const k = await page.evaluate(() => document.getElementById('r21').dataset.gridWidthAuto ?? null);
  await ungroup(page, 'r21');
  await page.evaluate(() => { const b = document.getElementById('r21'); window.syncAutoGridWidth(b.closest('.row') || b); window.renderGridBlock(b); });
  const b = await m(page, 'r21');
  expect([k, b.gridW, b.ow], `★auto 걷힘 · 폭 500 그대로 ${JSON.stringify(b)}`).toEqual([null, '500', 500]);
  expect(errs).toEqual([]);
});

test('R22 ③ px 아닌 폭이면 offsetX 그대로', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => { window.__mk('grid', 'r22'); window.__on('r22'); window.updateGridBlock('r22', { width: 400 }); });
  await group(page, 'r22');
  const ox = await page.evaluate(() => {
    const b = document.getElementById('r22'); b.dataset.fullBleed = 'true'; b.dataset.fbW = '400'; b.style.width = '100%'; b.style.left = '0px'; b.dataset.offsetX = '37';   // 옛 r5 판 저장본 꼴(t2-08 늘임)
    window.renderGridBlock(b); return b.dataset.offsetX;
  });
  expect(ox, '★offsetX 37 그대로').toBe('37');
  expect(errs).toEqual([]);
});

/* ══ 리뷰 330-r7 (지디 261203 · ~/.gd-work/reviews/330-r7-261203.md) ═══════════════════
 *   R23 ① 의 다른 길 — 그룹 안에서 «폭 바꾸기»로 끄면(손잡이·슬라이더 applyGridOwnWidth · 패널 W updateGridBlock) 그리기 넘김을 안 거친다
 *       ⌘G → 그룹 안 W 300 → 400(묶을 때 폭) → ⌘⇧G = min()/calc 여백·fbMaxW 안 되살아남 · 가운데 정렬 먹음
 * 양성대조: d0449ce3a → R23 빨강. */
for (const [k, setW] of [['own', (id, v) => window.applyGridOwnWidth(document.getElementById(id), v)], ['upd', (id, v) => window.updateGridBlock(id, { width: v })]]) {
  test(`R23 ① 그룹 안 W 300→400(${k}) → ⌘⇧G = 패딩 제외 흔적 0 · 가운데 정렬 먹음`, async ({ page }) => {
    const errs = await scene(page);
    const id = 'r23' + k;
    await page.evaluate((id) => { window.__mk('grid', id); window.__on(id); window.updateGridBlock(id, { width: 400 }); }, id);
    await group(page, id);
    await page.evaluate(([id, f]) => { const setW = eval(f); setW(id, 300); setW(id, 400); }, [id, setW.toString()]);
    await ungroup(page, id);
    const a = await page.evaluate((id) => { const b = document.getElementById(id); return { w: b.style.width, ml: b.style.marginLeft, mr: b.style.marginRight, fm: b.dataset.fbMaxW ?? null, fb: b.dataset.fullBleed ?? null }; }, id);
    expect([/calc|min\(/.test(a.w + a.ml + a.mr), /^-/.test(a.ml), a.fm, a.fb === 'true'], `★풀기 = 흔적 0 ${JSON.stringify(a)}`).toEqual([false, false, null, false]);
    await page.evaluate(() => { window.deselectAll(); window.selectSection(document.getElementById('pS')); });
    await page.waitForSelector('#sec-align-center', { timeout: 5000 });
    await page.click('#sec-align-center');
    expect((await m(page, id)).left, '★가운데 정렬 먹음').toBe(Math.round((SPAN - 400) / 2));
    expect(errs).toEqual([]);
  });
}

/* ══ 리뷰 330-r8 (지디 261203 · ~/.gd-work/reviews/330-r8-261203.md) ═══════════════════
 *   패널 «패딩 제외» 체크 끄기 길은 끄기 한 문(_gridDropFullBleedForManualWidth)을 안 지난다
 *   R24 ⌘G → 체크 끔 → W 300→400 → ⌘⇧G = 흔적 0 · fbMaxW 0 · 가운데 정렬 먹음
 *   R25 ⌘G → 체크 끔만 → ⌘⇧G = 흔적 0 (남은 data-grid-width 가 gw 와 같아도)
 * 양성대조: 0249f1d3b → R24·R25 빨강. */
const padxOff = (page, id) => page.evaluate((id) => {
  const b = document.getElementById(id); window.showGridProperties(b, null);
  const cb = document.getElementById('grd-use-padx'); if (!cb) return 'no-cb';
  cb.checked = false; cb.dispatchEvent(new Event('change', { bubbles: true })); return b.dataset.fullBleed;
}, id);
for (const [n, widen] of [['R24', true], ['R25', false]]) {
  test(`${n} ⌘G → 패딩 제외 체크 끔${widen ? ' → W 300→400' : ''} → ⌘⇧G = 흔적 0 · 가운데 정렬 먹음`, async ({ page }) => {
    const errs = await scene(page);
    const id = n.toLowerCase();
    await page.evaluate((id) => { window.__mk('grid', id); window.__on(id); window.updateGridBlock(id, { width: 400 }); }, id);
    await group(page, id);
    expect(await padxOff(page, id), '[전제] 체크 끔').toBe('false');
    if (widen) await page.evaluate((id) => { window.updateGridBlock(id, { width: 300 }); window.updateGridBlock(id, { width: 400 }); }, id);
    await ungroup(page, id);
    const a = await page.evaluate((id) => { const b = document.getElementById(id); return { w: b.style.width, ml: b.style.marginLeft, mr: b.style.marginRight, fm: b.dataset.fbMaxW ?? null, fb: b.dataset.fullBleed ?? null }; }, id);
    expect([/calc|min\(/.test(a.w + a.ml + a.mr), /^-/.test(a.ml), a.fm, a.fb === 'true'], `★풀기 = 흔적 0 ${JSON.stringify(a)}`).toEqual([false, false, null, false]);
    await page.evaluate(() => { window.deselectAll(); window.selectSection(document.getElementById('pS')); });
    await page.waitForSelector('#sec-align-center', { timeout: 5000 });
    await page.click('#sec-align-center');
    expect((await m(page, id)).left, '★가운데 정렬 먹음').toBe(Math.round((SPAN - 400) / 2));
    expect(errs).toEqual([]);
  });
}

/* ══ 리뷰 330-r9 (지디 261203 · ~/.gd-work/reviews/330-r9-261203.md) ═══════════════════
 *   R26 이미지(에셋)는 fullBleed 깃발을 안 쓰고 패딩 제외가 기본(제 손으로 calc 폭·음수 여백) — ⌘G → ⌘⇧G 에 그 폭·여백이 돌아온다.
 *   ⌘⇧G 의 «꺼진 패딩 제외» 가드가 깃발 빈 블럭을 «꺼짐»으로 읽으면 px 고정 · 여백 0 · padX 만큼 밀림.
 * 양성대조: cb3926b64 → R26 빨강 · 0249f1d3b → 초록. */
test('R26 이미지(패딩 제외 기본 · 깃발 없음) ⌘G → ⌘⇧G = calc 폭·음수 여백·자리 되돌아옴', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate(() => window.__mk('asset', 'r26'));
  const st = (id) => page.evaluate((id) => { const b = document.getElementById(id); return { w: b.style.width, ml: b.style.marginLeft, mr: b.style.marginRight, fb: b.dataset.fullBleed ?? null }; }, id);
  const s0 = await st('r26'), b0 = await m(page, 'r26');
  expect([/calc/.test(s0.w), /^-|calc\(-/.test(s0.ml), s0.fb], `[전제] 이미지 = 패딩 제외 기본 · 깃발 없음 ${JSON.stringify(s0)}`).toEqual([true, true, null]);
  await group(page, 'r26');
  await ungroup(page, 'r26');
  const s1 = await st('r26'), b1 = await m(page, 'r26');
  expect(s1, '★풀기 = 폭·여백 처음 그대로').toEqual(s0);
  expect([b1.left, b1.ow], '★자리·폭 처음 그대로').toEqual([b0.left, b0.ow]);
  expect(errs).toEqual([]);
});
