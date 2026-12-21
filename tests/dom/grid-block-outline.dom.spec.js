/* grid-block-outline.dom.spec.js — G17 「블럭 외곽선」(지디 2차 발주 2026-10-03) + G18 정렬 단추 픽셀 지킴.
 *
 * ★G17 — 그리드 «블럭 상자» 네 변을 변마다 켜고 끈다 + 「사방」·「없음」. 정본 = dataset.blockOutline(grid-block.js).
 *   재는 것: 우측 패널 단추를 «진짜 마우스»로 눌러 → 렌더된 블럭의 «계산된» border-*(변마다) · dataset ·
 *   ⌘Z/⇧⌘Z · 저장 왕복(serializeProject → 새로 띄운 앱에 applyProjectData) · PNG 클론 픽셀 · 단독 HTML 산출.
 *   양성대조: GD1001_ROOT=<37ab1c65 체크아웃> 에서 O1~O6 은 빨강이어야 한다(그 판엔 단추·모델이 없다).
 *
 * ★G18 — 그리드 Layout 절 정렬 단추 여섯(가로·세로)이 «고정 판 37ab1c65» 와 단추 마크업·그림(svg) 크기가 같고(340 뒤 · 옛 «줄 픽셀 같음»은 한 줄로 바뀌며 걷음), 눌렀을 때 쓰는 값이 같다.
 *   ⛔비교 판을 HEAD 로 두지 않는다(고친 뒤엔 HEAD = 고친 판이라 대조가 공짜 초록이 된다) — git show 로 핀 판을 싣는다.
 *   이 시험은 «안 바뀜»을 지키는 시험이라 핀에서도 초록이어야 하고, 그림 하나를 바꾼 변이에서 빨강이어야 한다(보고서에 기록).
 *
 * 앱 통째(bootApp) · 헤드리스 · 고디터 인스턴스·MCP 대역 무접촉. 실행:
 *   npx playwright test --config=tests/dom/playwright.dom.config.js grid-block-outline */
const { test, expect } = require('@playwright/test');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { bootApp, ROOT, ORIGIN, waitStableRect } = require('./_root-harness.js');
const { childAlign, toChild } = require('./_align-child.js');   // 0.9.14.1 길만 갈음(현빈 15545·15546 · 지디 판 · 탑) — 옛 숨은 정렬 단추 대신 줄 끝 토글 «안의 블럭 정렬» → [data-float-align-row="child"] 진짜 누름(_align-child.js) · 재는 것 무변
const { rpTab } = require('./_comp-tab.js');
const { showAny } = require('./_grid-comp.js');   // ② f2 켬: 그 칸이 보이는 탭을 DOM 탐침으로 가려 보이게(Component·Grid 절로 옮긴 칸 · 기대만 바꿈)

const SIDES = ['Top', 'Right', 'Bottom', 'Left'];

async function setup(page, boot = bootApp) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await boot(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="gS" data-section="1"><div class="section-hitzone"></div><div class="section-inner">
      <div class="gap-block" data-type="gap" style="height:60px"></div><div class="row" id="gR" data-layout="stack"></div><div class="gap-block" data-type="gap" style="height:300px"></div></div></div>`);
    const { block: g } = window.makeGridBlock({ cols: [{ width: 1, lines: [{ type: 'body', text: 'A' }] }, { width: 1, lines: [{ type: 'body', text: 'B' }] }], rows: [{ height: 'auto' }] });
    g.id = 'gG'; document.getElementById('gR').appendChild(g); window.rebindAll?.(); window.renderGridBlock(g); window.deselectAll?.();
  });
  await waitStableRect(page, '#gG');   // 고정 200ms 대신 — 그려 넣은 그리드의 자리가 멈출 때까지
  return errs;
}
/** 블럭을 진짜 마우스로 한 번 눌러 고른다(첫 클릭 = 블럭 선택 → 우측 패널). */
async function selectGrid(page) {
  const [x, y] = await page.evaluate(() => { const r = document.getElementById('gG').getBoundingClientRect(); return [r.left + 8, r.top + 8]; });
  const ready = () => page.evaluate(() => document.getElementById('gG').classList.contains('selected') && !!document.querySelector('[id^="grd-"]'));
  // 고정 300ms 대신 — 골라졌고 우측 패널(grd-*)이 선 «상태»를 기다린다(안 섰으면 다시 누른다)
  await expect.poll(async () => { if (await ready()) return true; await page.mouse.click(x, y); return ready(); }, { message: '전제 — 그리드가 골라졌고 패널이 섰다', timeout: 10000 }).toBe(true);
}
/** 「눌렀더니 바뀌었다」의 «바뀜» 서명 — 블럭 dataset·style·패널 단추 줄(active 클래스 포함). 고정 대기 대신 이 서명이 변하길 기다린다. */
const sig = (page) => page.evaluate(() => { const g = document.getElementById('gG');
  return JSON.stringify([Object.entries(g.dataset), g.getAttribute('style'), ['grd-outline-group', 'grd-halign-group', 'grd-valign-group'].map(i => document.getElementById(i)?.outerHTML ?? null)]); });
const changedFrom = (page, before, what) => expect.poll(async () => (await sig(page)) !== before, { message: `${what} 뒤 블럭·패널 상태가 바뀌었다`, timeout: 10000 }).toBe(true);
async function clickBtn(page, sel) {
  await showAny(page, sel);
  const p = await page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
  expect(p, `패널에 ${sel} 가 있다`).not.toBeNull();
  const before = await sig(page);
  await page.mouse.click(p[0], p[1]);
  await changedFrom(page, before, `단추 ${sel} 클릭`);
}
const borders = (page) => page.evaluate((S) => { const cs = getComputedStyle(document.getElementById('gG'));
  return Object.fromEntries(S.map(s => [s, `${cs['border' + s + 'Width']} ${cs['border' + s + 'Style']}`])); }, SIDES);
const ds = (page) => page.evaluate(() => document.getElementById('gG').dataset.blockOutline ?? null);
const OFF = '0px none';
async function pressChanged(page, key) { const before = await sig(page); await page.keyboard.press(key); await changedFrom(page, before, key); }

test('O0 전제 — 새 그리드엔 외곽선이 없다(네 변 0px · 키 없음) · 패널에 「블럭 외곽선」 단추 여섯이 «한 줄»에 잘림 없이 뜬다', async ({ page }) => {
  const errs = await setup(page);
  expect(await ds(page)).toBeNull();
  expect(await borders(page)).toEqual({ Top: OFF, Right: OFF, Bottom: OFF, Left: OFF });
  await selectGrid(page);
  expect(await page.evaluate(() => !!document.getElementById('grd-outline-group')), '★기대 바뀜(A6 · 판정서) 꺼짐 = 변 고르개 없음(g3#5)').toBe(false);
  await outlineOn(page);   // ★기대 바뀜(A6 · 판정서) — ＋ 뒤에 단추 여섯을 잰다
  const lay = await page.evaluate(() => {
    const g = document.getElementById('grd-outline-group'); if (!g) return null;
    const bs = [...g.querySelectorAll('button')].map(b => b.getBoundingClientRect());
    const sec = g.closest('.prop-section'); const title = sec.querySelector('.prop-section-title');
    const ref = document.querySelector('#grd-halign-group .prop-align-btn').getBoundingClientRect();
    const body = document.querySelector('#panel-right .panel-body') || document.getElementById('panel-right');
    const br = body.getBoundingClientRect();
    return { n: bs.length, tops: [...new Set(bs.map(r => Math.round(r.top)))], minW: Math.min(...bs.map(r => r.width)), h: bs.map(r => Math.round(r.height)),
      rightMax: Math.max(...bs.map(r => r.right)), bodyRight: br.right, title: title && title.textContent.trim(), refH: Math.round(ref.height),
      icon: [...g.querySelectorAll('svg')].map(s => s.getAttribute('width')) };
  });
  expect(lay, '패널에 #grd-outline-group 이 있다').not.toBeNull();
  expect(lay.title).toBe('Outer stroke');   // ★기대 바뀜(지디·탑 261213 · 사전 L861 Y2 · aria 와 한 낱말 · 옛 «Block Outline»)
  expect(lay.n, '단추 여섯(위·아래·왼쪽·오른쪽·사방·없음)').toBe(6);
  expect(lay.tops.length, `★한 줄이어야 한다 — 단추 윗변이 ${lay.tops.join(',')}`).toBe(1);
  expect(lay.rightMax, '★패널 오른쪽 밖으로 안 나간다').toBeLessThanOrEqual(lay.bodyRight);
  expect(lay.h.every(h => h === lay.refH), `단추 높이가 이웃 정렬 단추(${lay.refH})와 같다: ${lay.h}`).toBe(true);
  console.log(`[O0] 단추 최소폭 ${lay.minW.toFixed(1)}px · 아이콘 width ${[...new Set(lay.icon)]}`);
  expect(errs).toEqual([]);
});

/* ★기대 바뀜(A6 · 판정서) — 「블럭 외곽선」 = 하위 머리 ＋/−(지디 261129 · g3#5 «＋인데 몸에 컨트롤이 보임») · 꺼지면 변 고르개 없음 · ＋ = 네 변.
 *   ⇒ «없음에서 변 하나 켜기» 길은 없다 — ＋(네 변) 뒤 같은 단추로 변을 끈다/켠다. 단추·누름 점(진짜 마우스 가운데)은 그대로. */
const ALL = 'top,right,bottom,left';
const SIDE = (k) => `#grd-outline-group [data-outline-side="${k}"]`;
const outlineOn = (page) => clickBtn(page, 'label:has(> #grd-outline-on)');

test('O1 ★변 하나씩 — ＋ = 네 변 · 누르면 그 변만 꺼지고 다시 누르면 켜진다 · − = 키 지움(계산된 border · dataset)', async ({ page }) => {
  await setup(page); await selectGrid(page);
  await outlineOn(page);
  expect(await ds(page), '＋ = 네 변').toBe(ALL);
  for (const s of SIDES) {
    const k = s.toLowerCase();
    await clickBtn(page, SIDE(k));
    const b = await borders(page);
    for (const t of SIDES) expect(b[t], `${s} 를 껐을 때 ${t}`).toBe(t === s ? OFF : '1px solid');
    expect(await ds(page)).toBe(SIDES.filter(t => t !== s).map(t => t.toLowerCase()).join(','));
    expect(await page.evaluate((k) => document.querySelector(`#grd-outline-group [data-outline-side="${k}"]`).classList.contains('active'), k), '끈 변 단추는 active 아님').toBe(false);
    await clickBtn(page, SIDE(k));
    expect(await ds(page)).toBe(ALL);
  }
  await outlineOn(page);   // − (같은 머리)
  expect(await borders(page)).toEqual({ Top: OFF, Right: OFF, Bottom: OFF, Left: OFF });
  expect(await ds(page), '− = 키가 «지워진다»').toBeNull();
  // 둘만 남기면 둘 다
  await outlineOn(page);
  await clickBtn(page, SIDE('right'));
  await clickBtn(page, SIDE('bottom'));
  expect(await ds(page)).toBe('top,left');
  expect(await borders(page)).toEqual({ Top: '1px solid', Right: OFF, Bottom: OFF, Left: '1px solid' });
});

test('O2 ★「사방」은 네 변 · 「없음」은 전부 끄고 style 에 border 흔적을 안 남긴다', async ({ page }) => {
  await setup(page); await selectGrid(page);
  await outlineOn(page);
  await clickBtn(page, SIDE('top'));
  expect(await ds(page)).toBe('right,bottom,left');
  await clickBtn(page, '#grd-outline-group [data-outline-all="1"]');
  expect(await borders(page)).toEqual({ Top: '1px solid', Right: '1px solid', Bottom: '1px solid', Left: '1px solid' });
  expect(await ds(page)).toBe(ALL);
  await clickBtn(page, '#grd-outline-group [data-outline-all="0"]');
  expect(await borders(page)).toEqual({ Top: OFF, Right: OFF, Bottom: OFF, Left: OFF });
  expect(await ds(page)).toBeNull();
  /* ⛔낱말 «border» 로 재지 마라 — box-sizing:border-box 가 늘 있다(첫 판이 그걸로 거짓 빨강). 변 선언만 본다. */
  const st = await page.evaluate(() => document.getElementById('gG').getAttribute('style') || '');
  expect(st, 'style 에 변 border 선언이 남았다').not.toMatch(/(^|;)\s*border(-(top|right|bottom|left))?(-(width|style|color))?\s*:/);
});

test('O3 굵기·색·꼴은 «모든 칸 테두리» 값을 따른다(새 손잡이 0)', async ({ page }) => {
  await setup(page);
  await page.evaluate(() => window.updateGridBlock('gG', { cellBorderWidth: 3, cellBorderColor: '#7b2ff7', cellBorderStyle: 'dashed' }));
  await selectGrid(page);
  await outlineOn(page);
  const cs = await page.evaluate(() => { const c = getComputedStyle(document.getElementById('gG')); return `${c.borderBottomWidth} ${c.borderBottomStyle} ${c.borderBottomColor}`; });
  expect(cs).toBe('3px dashed rgb(123, 47, 247)');
});

test('O4 ★⌘Z 한 번이 마지막 한 번만 되돌린다 · ⇧⌘Z 로 다시', async ({ page }) => {
  await setup(page); await selectGrid(page);
  await outlineOn(page);
  await clickBtn(page, SIDE('top'));
  expect(await ds(page)).toBe('right,bottom,left');
  await page.evaluate(() => document.activeElement?.blur?.());
  await pressChanged(page, 'Meta+z');
  expect(await ds(page), '⌘Z 1번 = 위만 다시 켜진다(＋ 뒤 네 변)').toBe(ALL);
  expect((await borders(page)).Top).toBe('1px solid');
  await pressChanged(page, 'Meta+z');
  expect(await ds(page), '⌘Z 2번 = 처음(없음)').toBeNull();
  expect(await borders(page)).toEqual({ Top: OFF, Right: OFF, Bottom: OFF, Left: OFF });
  await pressChanged(page, 'Meta+Shift+z');
  expect(await ds(page)).toBe(ALL);
  expect((await borders(page)).Top).toBe('1px solid');
});

test('O5 ★저장 왕복 — serializeProject → 새로 띄운 앱에 applyProjectData 해도 같은 변이 그어져 있고, 다시 그려도 그대로다', async ({ page }) => {
  await setup(page); await selectGrid(page);
  await outlineOn(page); await clickBtn(page, SIDE('right')); await clickBtn(page, SIDE('bottom'));   // ★기대 바뀜(A6 · 판정서) — ＋ 뒤 오·아래 끔 = 위·왼(같은 끝 상태)
  const before = await borders(page);
  const snap = await page.evaluate(() => window.serializeProject());
  await bootApp(page);
  await page.evaluate((d) => window.applyProjectData(d), JSON.parse(snap));
  await expect.poll(() => ds(page), { message: '불러온 앱에 저장한 변이 올라왔다', timeout: 10000 }).toBe('top,left');
  expect(await ds(page)).toBe('top,left');
  expect(await borders(page)).toEqual(before);
  await page.evaluate(() => { const g = document.getElementById('gG'); g.dataset.gap = '40'; window.renderGridBlock(g); });
  expect(await borders(page), '다시 그려도(열 간격 변경) 그대로').toEqual(before);
});

test('O6 ★내보내기 — PNG 클론에 위 변 선이 «픽셀로» 찍히고 아래 변은 안 찍힌다 · 단독 HTML 에도 실린다', async ({ page }) => {
  await setup(page);
  await page.evaluate(() => window.updateGridBlock('gG', { cellBorderColor: '#ff0000', cellBorderWidth: 0 }));
  await selectGrid(page);
  await outlineOn(page); for (const k of ['right', 'bottom', 'left']) await clickBtn(page, SIDE(k));   // ★기대 바뀜(A6 · 판정서) — ＋ 뒤 셋 끔 = 위만(같은 끝 상태)
  await page.evaluate(() => window.deselectAll?.());
  const p = await page.evaluate(async () => {
    const ex = await import('/js/io/export-image.js');
    const clone = await ex.prepareCloneForCapture(document.getElementById('gS'), 860, true);
    ex.renderComponentsInClone(clone);
    clone.id = '__clone'; clone.style.position = 'fixed'; clone.style.zIndex = '2147483647'; clone.style.top = '0px'; clone.style.left = '0px'; clone.style.background = '#ffffff';
    const G = clone.querySelector('.grid-block'); const r = G.getBoundingClientRect(); const cr = clone.getBoundingClientRect();
    return { x: Math.round(r.left - cr.left), y: Math.round(r.top - cr.top), w: Math.round(r.width), h: Math.round(r.height), cw: Math.round(cr.width) };
  });
  await page.evaluate(() => document.getElementById('proj-loading-overlay')?.remove());
  const shot = await page.locator('#__clone').screenshot({ type: 'png' });
  const red = await page.evaluate(async ([b64, p]) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
    const ctx = cv.getContext('2d'); ctx.drawImage(img, 0, 0); const sx = img.width / p.cw;
    const isRed = (x, y) => { const d = ctx.getImageData(Math.round(x * sx), Math.round(y * sx), 1, 1).data; return d[0] > 200 && d[1] < 80 && d[2] < 80; };
    let top = 0, bottom = 0;
    for (let i = 4; i < p.w - 4; i++) { if (isRed(p.x + i, p.y)) top++; if (isRed(p.x + i, p.y + p.h - 1)) bottom++; }
    return { top, bottom, span: p.w - 8 };
  }, [shot.toString('base64'), p]);
  await page.evaluate(() => document.getElementById('__clone')?.remove());
  expect(red.top, `★PNG 위 변 빨간 픽셀 ${red.top}/${red.span}`).toBeGreaterThan(red.span * 0.9);
  expect(red.bottom, 'PNG 아래 변엔 선이 없다(대조)').toBe(0);
  const html = await page.evaluate(async () => {
    let out = null;
    const oc = URL.createObjectURL; URL.createObjectURL = (b) => { out = b; return 'blob:none'; };
    const ck = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () {};
    try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); } finally { URL.createObjectURL = oc; HTMLAnchorElement.prototype.click = ck; }
    return out ? await out.text() : null;
  });
  expect(html, 'HTML 산출물을 못 받았다').toBeTruthy();
  const page2 = await page.context().newPage();
  await page2.setContent(html);
  const h2 = await page2.evaluate(() => { const G = document.getElementById('gG'); if (!G) return null; const c = getComputedStyle(G);
    return { top: `${c.borderTopWidth} ${c.borderTopStyle} ${c.borderTopColor}`, bottom: c.borderBottomWidth }; });
  await page2.close();
  expect(h2, '단독 HTML 에 그리드가 있다').not.toBeNull();
  expect(h2.top).toBe('1px solid rgb(255, 0, 0)');
  expect(h2.bottom).toBe('0px');
});

test('O7 피그마 JSON — 켠 변만 border 에 실린다 · 끈 그리드는 border 키가 «없다»(그물 대조) · ⚠️렌더러가 읽는지는 미측정', async ({ page }) => {
  await setup(page);
  const find = (j) => { let hit = null; JSON.stringify(j, (k, v) => { if (v && v.id === 'gG') hit = v; return v; }); return hit; };
  const off = find(await page.evaluate(() => (window.flushCurrentPage(), window.buildFigmaExportJSON(null))));
  expect(off, '그리드가 피그마 JSON 에 있다').not.toBeNull();
  expect('border' in off, '끈 그리드엔 border 키가 없다').toBe(false);
  await selectGrid(page);
  await outlineOn(page); await clickBtn(page, SIDE('bottom')); await clickBtn(page, SIDE('left'));   // ★기대 바뀜(A6 · 판정서) — ＋ 뒤 아래·왼 끔 = 위·오(같은 끝 상태)
  const on = find(await page.evaluate(() => (window.flushCurrentPage(), window.buildFigmaExportJSON(null))));
  expect(on.border.top).toEqual({ width: 1, style: 'solid', color: 'rgb(208, 208, 208)' });
  expect(on.border.right).toEqual({ width: 1, style: 'solid', color: 'rgb(208, 208, 208)' });
  expect(on.border.bottom).toBeNull();
  expect(on.border.left).toBeNull();
});

/* ══ G18 — 정렬 단추 픽셀·동작 지킴 (핀 37ab1c65 대비) ══════════════════════════════ */
const PIN = '73976ee63';   /* ★2026-11-24 저녁 핀 옮김 e958f2ab8 → 73976ee63(train/0913-d dev 머지 · 지디 (가) OK · 제품코드 0줄): 현빈 6-2(Position P2 흐름 정렬·X/Y disabled 줄)로 그리드 패널 +37px → 자연 위치 비교 «다른 픽셀 0» · 같은 y 판정에서만 띠로 37px 내린 핀 판 안티에일리어싱 채널 1(33px) · 단추 그림 무변 ⇒ P2 가 든 판으로 · 앞 기록 — 316feb69e 는 체크 부품 이관·중립 켜짐색(ⓒ′ — 정렬 묶음 켬 = 2단 회색 · 현빈 확정) 둘 다 없는 판 → 열차 train/0913-c 전수 정렬 줄 0 에서 908 픽셀 차 · 두 변경이 다 든 e958f2ab8(neutral 머지)로. 옛 주석: */ /* ★핀 옮김(지디 261123 ⑵): 옛 37ab1c65(끝 옵션 칼럼 전 · 정렬 줄 151) → 316feb69e(⑴ 그리드 단추 줄 고친 판 · 정렬 줄 123 — ⑴ 은 외곽선·줄바 줄만 바꿔 정렬 줄은 그대로) */
/** 핀 판에서 «달라진» 앱 파일을 핀 내용으로 덮어 싣는다. 새로 생긴 파일은 404(핀에 없다). */
function pinOverlay() {
  const out = execFileSync('git', ['-C', ROOT, 'diff', '--name-status', PIN, '--', 'js', 'css', 'index.html'], { encoding: 'utf8' });
  const map = new Map();
  for (const line of out.split('\n').filter(Boolean)) {
    const [st, f] = line.split('\t');
    map.set('/' + f, st.startsWith('A') ? null : execFileSync('git', ['-C', ROOT, 'show', `${PIN}:${f}`]));
  }
  return map;
}
/** bootApp 과 «같은» 띄우기 — 다른 점은 덮개 파일만 핀 내용으로 낸다는 것 하나.
 *  ⛔bootApp 위에 page.route 를 «덧대지» 못 한다: 나중에 건 route 가 먼저 돌아서 bootApp 의 것이 다 받아 버린다. */
function pinnedBoot(overlay) {
  const MIME = { '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png' };
  return async (page) => {
    const errs = [];
    page.on('pageerror', e => errs.push(String(e)));
    await page.addInitScript(() => { window.electronAPI = new Proxy({}, { get: () => (() => Promise.resolve(null)) }); });
    await page.addInitScript(() => { window.prompt = () => { throw new Error('prompt() is not supported.'); }; });
    await page.route(`${ORIGIN}/**`, async (r) => {
      const u = decodeURIComponent(new URL(r.request().url()).pathname);
      const ct = MIME[path.extname(u)] || 'application/octet-stream';
      if (overlay.has(u)) { const b = overlay.get(u); return b === null ? r.fulfill({ status: 404, body: '' }) : r.fulfill({ contentType: ct, body: b }); }
      const f = path.join(ROOT, u);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
      return r.fulfill({ contentType: ct, body: fs.readFileSync(f) });
    });
    await page.goto(`${ORIGIN}/index.html`);
    await page.waitForFunction(() => typeof window.rebindAll === 'function' && typeof window.groupSelectedBlocks === 'function', null, { timeout: 20000 });
    return errs;
  };
}
async function bootWith(page, overlay) {
  return setup(page, overlay ? pinnedBoot(overlay) : bootApp);
}
const ALIGN_SEL = ['#grd-halign-group [data-ha]', '#grd-valign-group [data-va]'];
/* ★261114 r0914u6n — 옛 꼴(각 판을 scrollIntoView center 그대로 찍기)은 핀·지금이 «세로 201px 다른 자리»(508 vs 307)에서 찍었고
     줄 1 에 픽셀 1개 · 채널 1(69 vs 68) 차이가 났다. 패널 위쪽 절이 U6 에서 길어져 핀 판은 스크롤 바닥(0)에 막혀 center 에 못 온다.
   ⇒ 이제 두 판을 «같은 화면 y»(둘의 자연 위치 중 큰 쪽 — 위에 있는 판을 패널 몸 맨 앞 빈 띠로 내린다)에 놓고 잰다. 합격선은 그대로 0(허용오차 없음).
     자연 위치 비교는 «로그로만» 남긴다 — 「자리 차 vs 그림 차」를 런 로그 한 줄로 가르기 위해서다.
   양성대조(같은 y): 지금 판 세로 정렬 묶음에 opacity .98 을 걸면 같은 자로 다른 픽셀 > 0 — 같은 y 로 옮긴 자가 미세한 그림 차를 여전히 본다. */
test('G18-0 전제 — 핀 판 덮개가 «실제로 다른 판»을 싣는다(덮을 파일 수 ≥ 0 을 말하고, 지금 판이면 0)', async () => {
  const ov = pinOverlay();
  console.log(`[G18] 핀 ${PIN} 덮개 파일 ${ov.size}개: ${[...ov.keys()].join(' ')}`);
  if (process.env.GD1001_ROOT) expect(ov.size, '핀 체크아웃 자신이면 덮을 것이 없다').toBe(0);
  else expect(ov.size, '★이 브랜치는 핀과 달라야 한다(아니면 대조가 공짜 초록)').toBeGreaterThan(0);
});

/* ★기대 바뀜(340 GRID-PANEL-ALIGN-ONE-ROW-01 · 현빈 12478 · 340 요청 바뀜 · 지디 허락 261205) — 정렬 두 줄이 «한 줄»(묶음 둘이 반 줄씩)이 되어
   단추 폭(.prop-align-btn flex 1 0 28px)·묶음 마크업(data-scope·role·title)이 «뜻대로» 바뀐다 ⇒ 줄(묶음) 픽셀 비교는 걷는다.
   이 자가 지키던 것 = 정렬 단추 «그 자체» ⇒ 단추 하나하나 outerHTML = 핀 · 그림(svg) 크기 같음 · 양성대조(svg scale)로 자가 산다. */
/* ★기대 바뀜(0.9.14.1 · 현빈 15546 «섹션 빼고 Layout 절 보이는 정렬 단추 0» · 지디 판) — 지금 판(now) 세로 묶음 = 숨은 릴레이: 숨음을 단언하고 마크업(outerHTML)만 핀과 견줌 · 그림(svg) 크기 = 보이는 가로 셋만 견줌 */
const alignBtns = async (page, now = false) => { await selectGrid(page);
  const html = [], svg = [];
  for (const sel of ALIGN_SEL) {   // ② f2 켬 — 가로·세로 정렬 묶음이 다른 탭일 수 있다: 묶음마다 그 탭을 가려 보이게 한 뒤 그 묶음만 잰다(핀 판은 탭 없음 = 지금 보기)
    const vg = sel.startsWith('#grd-valign');
    if (vg && now) await expect(page.locator('#grd-valign-group'), '★지금 판 세로 묶음 = 숨은 릴레이(15546)').toBeHidden(); else await showAny(page, sel);
    const r = await page.evaluate((S) => { const bs = [...document.querySelectorAll(S)];
      return { html: bs.map(b => b.outerHTML), svg: bs.map(b => { const v = b.querySelector('svg')?.getBoundingClientRect(); return v ? [+v.width.toFixed(2), +v.height.toFixed(2)] : null; }) }; }, sel);
    html.push(...r.html);
    if (!vg || !now) svg.push(...r.svg);
    else {   // ★지디 판(탑 261214 · G18 약해짐 0) — 지금 판 세로 그림 = Position «안의 블럭 정렬» 줄 세로 단추 t·m·b(옛 세로 묶음 top·middle·bottom 자리) svg 크기 = 핀 옛 세로 묶음 svg 와 같아야
      await rpTab(page, 'design'); await toChild(page);
      svg.push(...(await page.evaluate(() => ['t', 'm', 'b'].map((k) => { const v = document.querySelector(`#panel-right [data-float-align-row="child"] [data-float-align="${k}"] svg`)?.getBoundingClientRect(); return v ? [+v.width.toFixed(2), +v.height.toFixed(2)] : null; }))));
    }
  }
  return { html, svg }; };
test('G18-1 ★정렬 단추 여섯 — 단추 하나하나 outerHTML = 핀 · 그림(svg) 크기 같음 (+양성대조)', async ({ browser }) => {
  const ctxA = await browser.newContext(); const ctxB = await browser.newContext();
  const a = await ctxA.newPage(); const b = await ctxB.newPage();
  await bootWith(a, null); await bootWith(b, pinOverlay());
  const A = await alignBtns(a, true); const B = await alignBtns(b);
  console.log(`[G18-1] 단추 ${A.html.length} · svg 지금 ${JSON.stringify(A.svg)} / 핀 ${JSON.stringify(B.svg)}`);
  expect(A.html.length, '[전제] 정렬 단추 여섯').toBe(6);
  /* ★기대 바뀜(gridset3 · 지디 09:4x · 9e1715f09 정렬 단추 aria-pressed · f49c623a2) — 지금 판 단추엔 aria-pressed 한 속성만 더해짐: 그 값 = 눌림(.active)과 같음을 단언한 뒤 그 속성 «하나만» 걷고 핀과 바이트 견줌 · 그 밖 덧·지움은 그대로 빨강 */
  const PRESSED = / aria-pressed="(true|false)"/;
  expect(A.html.map((h) => (h.match(PRESSED) || [])[1] === String(/^<button class="[^"]*\bactive\b/.test(h))), 'aria-pressed = 눌림(.active)과 같다').toEqual(A.html.map(() => true));
  /* 낡음 갈음(f3 261220 · #418 · 뜻 유지): 정렬 단추 이름 한글 → 영어(2c21c5dc1·cd70c36bc 옛 그리드 낱말 · s0fill) — 핀 쪽 title·aria-label 글만 옮겨 견줌(그 밖 바이트 그대로) */
  const EN = { '왼쪽 정렬': 'Align left', '가운데 정렬 (수평)': 'Align center', '오른쪽 정렬': 'Align right', '위쪽 정렬': 'Align top', '가운데 정렬 (수직)': 'Align middle', '아래쪽 정렬': 'Align bottom' };
  const Ben = B.html.map((h) => h.replace(/(title|aria-label)="([^"]*)"/g, (m, k, v) => `${k}="${EN[v] ?? v}"`));
  expect(B.html.filter((h) => !/title="(왼쪽|가운데|오른쪽|위쪽|아래쪽) 정렬/.test(h)), '전제 — 핀 단추 여섯 다 옛 한글 이름').toEqual([]);
  expect(A.html.map((h) => h.replace(PRESSED, '')), '단추 마크업(outerHTML)이 핀과 다르다(aria-pressed 하나 걷은 뒤 · 이름 영어 옮김)').toEqual(Ben);
  expect(A.svg, '단추 그림(svg) 크기가 핀과 다르다').toEqual(B.svg);
  /* 양성대조 — 같은 자에 svg 크기 차이 하나(scale 1.2 · rect 로 잰다) */
  await a.evaluate(() => { const st = document.createElement('style'); st.id = '__g18pos'; st.textContent = '#grd-halign-group svg{transform:scale(1.2)}'; document.head.appendChild(st); });   // 양성대조 자리 = 보이는 가로 묶음(세로 = 숨음 · 0.9.14.1)
  const P = await alignBtns(a, true);
  expect(P.svg, '★양성대조 — svg 를 키워도 같다면 이 자는 아무것도 안 잰다').not.toEqual(B.svg);
  /* ★양성대조 둘(지디 판 G18 · 세로 되살림) — 자식 줄 세로 svg 만 키우면 세로 견줌이 빨개야(가로는 위 첫 대조) */
  await a.evaluate(() => { document.getElementById('__g18pos')?.remove(); const st = document.createElement('style'); st.id = '__g18pos2'; st.textContent = '#panel-right [data-float-align-row="child"] [data-float-align] svg{transform:scale(1.2)}'; document.head.appendChild(st); });
  const P2 = await alignBtns(a, true);
  expect(P2.svg.slice(0, 3), '[전제] 대조 둘 = 가로 셋은 그대로').toEqual(B.svg.slice(0, 3));
  expect(P2.svg.slice(3), '★양성대조 둘 — 자식 줄 세로 svg 를 키워도 같다면 세로 견줌은 아무것도 안 잰다').not.toEqual(B.svg.slice(3));
  await ctxA.close(); await ctxB.close();
});

test('G18-2 ★정렬 단추 여섯을 차례로 누르면 핀 판과 «같은 값»을 쓴다(valign · 열 align)', async ({ browser }) => {
  const run = async (overlay) => {
    const ctx = await browser.newContext(); const pg = await ctx.newPage();
    await bootWith(pg, overlay); await selectGrid(pg);
    const log = [];
    for (const s of ['[data-ha="center"]', '[data-ha="right"]', '[data-ha="left"]', '[data-va="middle"]', '[data-va="bottom"]', '[data-va="top"]']) {
      if (!overlay && s.includes('va')) { await rpTab(pg, 'design'); await childAlign(pg, s.match(/"(\w+)"/)[1]); }   // Position = Design 탭(가로 = Component 에서 누른 뒤 · 9ec726d3e 실측 토글 (0,0))   // 0.9.14.1 길만 갈음(현빈 15545·15546 · 지디 판 · 탑) — 옛 숨은 정렬 단추 대신 줄 끝 토글 «안의 블럭 정렬» → [data-float-align-row="child"] 진짜 누름(_align-child.js) · 재는 것 무변 — 지금 판 세로 = Position «안의 블럭 정렬» 줄(핀 판 = 옛 세로 묶음)
      else await clickBtn(pg, `#grd-${s.includes('ha') ? 'h' : 'v'}align-group ${s}`);
      log.push(await pg.evaluate(() => { const g = document.getElementById('gG');
        return `${g.dataset.valign || ''}|${JSON.parse(g.dataset.cols).map(c => c.align || '').join(',')}|${[...document.querySelectorAll('#grd-halign-group .active, #grd-valign-group .active')].map(b => b.dataset.ha || b.dataset.va).join(',')}`; }));
    }
    await ctx.close();
    return log;
  };
  const now = await run(null); const pin = await run(pinOverlay());
  console.log(`[G18-2] ${now.join(' / ')}`);
  expect(now).toEqual(pin);
});
