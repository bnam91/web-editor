/* frame-grid-9470-range-106.dom.spec.js — 현빈 13168 · 시트 0.9.15 106 · 대성 261208(9470 다음다음 판) · 빨강 = 샤샤(13086) · 고침 = 네갭
 *   ① 끌어서 칸 범위 고르기 ② 병합 = 패널 단추 길 ③ [+] = 앞 줄 베끼기(옛 그리드 꼴) · 107 단축키(⌘M · D · 우클릭) = 대기
 *   지디 (ㄱ): 첫 클릭 = 그리드 · 고른 그리드 칸에서 시작 끌기 = 범위 · 안 고른 그리드 = 그리드째 · 칸 안 블럭 위 시작 = 블럭 끌기
 *   X1 진짜 클릭 한 번 그리드 고름 → 칸 A(0·0) 가운데에서 누른 채 칸 D(1·1) 가운데로 진짜 끌기 = 네 칸 다 범위(.fg-cell-selected 또는 .selected)
 *   X1b 끄는 동안 범위 상자·칸 표시 보임 · X1c Esc = 범위 풂 · X1d 칸 안 블럭 위 시작 = 블럭 끌기 · X1e [지킴] 안 고른 그리드 = 그리드째 · 범위 상자(.grd-range-rect) 하나가 네 칸을 감쌈(±1)
 *   X2 X1 범위 뒤 우측 패널 «합치기/병합» 단추 진짜 클릭 = 한 칸이 2×2 를 덮음(rs 2 · cs 2) · 진짜 ⌘Z 한 번 = 네 칸
 *   X3 행 1 칸들 꾸밈(data-bg · background) + 행 track 120px 차림 → 그리드 고르고 행 [+](.fg-add[data-axis=row]) 진짜 클릭 = 새 행 track 120px · 새 칸 data-bg 같음(앞 줄 베끼기 · 내용 글은 안 베낌 짐작)
 *   고름 = 칸 빈 곳 진짜 클릭(9470 ①) · ⛔고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)
const { showComp, rpTab } = require('./_comp-tab.js');   // X2 — C7c 합친 머리 «칸 합치기 (N칸)» = Component 탭(탑 13427 ③)

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page, { deco = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async ({ deco }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 2, colGap: 16, rowGap: 16, cellPad: 8 }); const h = document.getElementById(id);
    h.dataset.gridRows = JSON.stringify([{ s: '80px' }, { s: deco ? '120px' : '80px' }]); window.applyFrameGrid(h);
    if (deco) [...h.children].filter((k) => window.isFrameGridCell(k) && +k.dataset.gr === 1).forEach((k) => { k.dataset.bg = '#ffeecc'; k.style.background = '#ffeecc'; window.deselectAll(); window.selectSection(h.closest('.section-block')); window._activeFrame = k; window.addTextBlock('body', { content: '행2 글 ' + k.dataset.gc }); });
    if (deco) { window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; }
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    return id;
  }, { deco });
  await settle(page);
  return { errs, host };
}
const cellAt = (page, host, r, c) => page.evaluate(({ host, r, c }) => { const k = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x) && +x.dataset.gr === r && +x.dataset.gc === c); const b = k.getBoundingClientRect(); return { id: k.id, cx: b.left + b.width / 2, cy: b.top + b.height / 2, l: b.left, t: b.top, r: b.right, b: b.bottom }; }, { host, r, c });
const model = (page, host) => page.evaluate((host) => { const g = window.readFrameGrid(document.getElementById(host)); return { rows: g.rows, cells: g.cells.map((k) => ({ r: k.r, c: k.c, rs: k.rs, cs: k.cs, bg: k.el.dataset.bg || '' })) }; }, host);
/* 지디 106 = (ㄱ)(대성 261208): 첫 클릭 = 바깥(그리드) · «고른» 그리드 안 칸에서 시작한 끌기 = 칸 범위 · 안 고른 그리드 끌기 = 그리드째 · 칸 안 블럭 위 시작 = 그 블럭 끌기
   → 범위 끌기 전에 진짜 클릭 한 번으로 그리드 고름(근거 지디 (ㄱ)) · held = 끄는 동안(놓기 전) 잴 함수 */
async function pickGridOnce(page, host) {
  const A = await cellAt(page, host, 0, 1);   // 빈 칸 B1 진짜 클릭 = 그리드
  await page.mouse.click(A.cx, A.cy); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), host), '[전제] 진짜 클릭 한 번 = 그리드 고름').toBe(true);
}
const rangeNow = (page, host) => page.evaluate((host) => { const ks = [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k));
  const rr = document.querySelector('#ss-handles-overlay .grd-range-rect'); const b = rr && rr.getBoundingClientRect();
  return { inR: ks.filter((k) => k.classList.contains('fg-cell-selected')).length, rect: b && b.width > 0 ? { l: b.left, t: b.top, r: b.right, b: b.bottom } : null, dragging: document.querySelector('.dragging')?.id || (document.querySelector('.dragging') ? 'yes' : null) }; }, host);
async function rangeDrag(page, host, { from = null, held = null, pick = true } = {}) {
  if (pick) await pickGridOnce(page, host);
  const A = from || await cellAt(page, host, 0, 0), D = await cellAt(page, host, 1, 1);
  await page.mouse.move(A.cx, A.cy); await page.mouse.down(); await page.mouse.move(A.cx + 8, A.cy + 8, { steps: 3 });
  await page.mouse.move(D.cx, D.cy, { steps: 12 }); await frames2(page);
  const during = held ? await held() : null;
  await page.mouse.up(); await frames2(page);
  return { A: await cellAt(page, host, 0, 0), D, during };
}

test('X1 진짜 클릭 한 번 그리드 고름 → 칸 A → 칸 D 진짜 끌기 = 네 칸 범위 · 범위 상자가 네 칸 감쌈(근거 지디 (ㄱ))', async ({ page }) => {
  const s = await scene(page);
  const { A, D } = await rangeDrag(page, s.host);
  const got = await page.evaluate((host) => { const ks = [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k));
    const inR = ks.filter((k) => k.classList.contains('fg-cell-selected') || k.classList.contains('selected')).length;
    const rr = document.querySelector('#ss-handles-overlay .grd-range-rect'); const b = rr && rr.getBoundingClientRect();
    return { inR, rect: b ? { l: b.left, t: b.top, r: b.right, b: b.bottom } : null }; }, s.host);
  expect(got.inR, `X1 범위 칸 수(받음 ${got.inR})`).toBe(4);
  expect(got.rect && Math.abs(got.rect.l - A.l) <= 1 && Math.abs(got.rect.t - A.t) <= 1 && Math.abs(got.rect.r - D.r) <= 1 && Math.abs(got.rect.b - D.b) <= 1, `X1 범위 상자 ${JSON.stringify(got.rect)}`).toBe(true);
  expect(s.errs).toEqual([]);
});
test('X1b 범위 고르는 중(놓기 전) = 범위 상자 · 칸 선택 표시 바로 보임(그리드째 옮김 아님)', async ({ page }) => {
  const s = await scene(page);
  const { during } = await rangeDrag(page, s.host, { held: () => rangeNow(page, s.host) });
  expect({ rect: !!during.rect, cells: during.inR > 0, notGridMove: during.dragging !== s.host }, `X1b 끄는 동안 ${JSON.stringify(during)}`).toEqual({ rect: true, cells: true, notGridMove: true });
  expect(s.errs).toEqual([]);
});
test('X1c 범위 뒤 진짜 Esc = 범위 풂(칸 선택 0 · 범위 상자 0)', async ({ page }) => {
  const s = await scene(page);
  await rangeDrag(page, s.host);
  expect((await rangeNow(page, s.host)).inR, '[전제] 범위 넷').toBe(4);
  await page.keyboard.press('Escape'); await frames2(page);
  const r = await rangeNow(page, s.host);
  expect({ inR: r.inR, rect: r.rect }, 'X1c Esc').toEqual({ inR: 0, rect: null });
  expect(s.errs).toEqual([]);
});
test('X1d 고른 그리드 · 칸 안 블럭 위에서 시작한 끌기 = 그 블럭 끌기(범위 아님)', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate((host) => { const h = document.getElementById(host), sec = h.closest('.section-block'), a = [...h.children].find((k) => window.isFrameGridCell(k) && k.dataset.gr === '0' && k.dataset.gc === '0');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = a; window.addTextBlock('body', { content: '칸 글' }); [...a.querySelectorAll('.text-block')].pop().id = 'tA'; window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; }, s.host);
  await settle(page);
  const t = await waitStableRect(page, '#tA');
  const { during } = await rangeDrag(page, s.host, { from: { cx: t.cx, cy: t.cy }, held: () => page.evaluate(() => ({ inR: document.querySelectorAll('.fg-cell-selected').length, dragTA: !!document.getElementById('tA').closest('.dragging') })) });
  expect(during, 'X1d 블럭 끌기 · 범위 0').toEqual({ inR: 0, dragTA: true });
  expect(s.errs).toEqual([]);
});
test('X1e [지킴] 안 고른 그리드 칸에서 끌기 = 그리드째(범위 0)', async ({ page }) => {
  const s = await scene(page);
  const { during } = await rangeDrag(page, s.host, { pick: false, held: () => page.evaluate((host) => ({ inR: document.querySelectorAll('.fg-cell-selected').length, hostDrag: !!document.getElementById(host).closest('.dragging') || document.querySelector('.dragging')?.contains(document.getElementById(host)) === true }), s.host) });
  expect(during, 'X1e 그리드째 · 범위 0').toEqual({ inR: 0, hostDrag: true });
  expect(s.errs).toEqual([]);
});
test('X2 범위 뒤 패널 «합치기/병합» 단추 진짜 클릭 = 한 칸이 2×2 · 진짜 ⌘Z 한 번 = 네 칸', async ({ page }) => {
  const s = await scene(page);
  await rangeDrag(page, s.host);
  /* ★기대 바뀜(C7c 합친 머리 · 네갭 ⑷ · 탑 13427 ③): #ss-grid-merge-range = special «Grid» = Component 탭 → 누르기 전 Component 탭 진짜 클릭(showComp 넷) · 단언(2×2 · ⌘Z 한 번) 그대로 */
  await rpTab(page, 'design'); await showComp(page, '#ss-grid-merge-range', { what: 'X2 칸 합치기(Component)' });
  const btn = page.locator('#panel-right button', { hasText: /합치기|병합|Merge/ }).filter({ hasNot: page.locator('[disabled]') }).first();
  expect(await btn.count(), '[전제] 패널에 합치기/병합 단추').toBe(1);
  await btn.scrollIntoViewIfNeeded(); const bb = await btn.boundingBox(); await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await frames2(page);
  const m = await model(page, s.host);
  expect(m.cells.filter((k) => k.rs === 2 && k.cs === 2).length, `X2 합친 칸 ${JSON.stringify(m.cells)}`).toBe(1);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await frames2(page);
  expect((await model(page, s.host)).cells.filter((k) => k.rs === 1 && k.cs === 1).length, 'X2 ⌘Z 한 번 = 네 칸').toBe(4);
  expect(s.errs).toEqual([]);
});
/* X3 근거 grid-block.js:4139~4144 copyCell(꾸밈 + 글) · :4184~4189 새 행 = 직전 행 칸 — 옛 [+] 는 칸 내용까지 베낌(네갭 · 지디) → 새 칸 안 블럭 = 앞 줄 같은 칸 블럭과 같은 글 · id 다름 · ⌘Z 한 번 = 행째 없음 */
test('X3 행 [+] 진짜 클릭 = 앞 줄 베끼기(track 120px · data-bg · 칸 안 글 같은 글·다른 id) · 진짜 ⌘Z 한 번 = 행째 없음', async ({ page }) => {
  const s = await scene(page, { deco: true });
  const C = await cellAt(page, s.host, 0, 0); await page.mouse.click(C.cx, C.cy); await frames2(page);   // 첫 = 그리드
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), s.host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
  const kids = (r) => page.evaluate(({ host, r }) => [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k) && +k.dataset.gr === r).sort((a, b) => a.dataset.gc - b.dataset.gc)
    .map((k) => [...k.querySelectorAll('.text-block')].map((t) => ({ id: t.id, txt: t.innerText.trim() }))), { host: s.host, r });
  const prev = await kids(1);
  expect(prev.every((c) => c.length === 1), `[전제] 행 2 칸마다 글 하나 ${JSON.stringify(prev)}`).toBe(true);
  const add = await waitStableRect(page, '#ss-handles-overlay .fg-add[data-axis="row"]');
  await page.mouse.click(add.cx, add.cy); await frames2(page);
  const m = await model(page, s.host), nr = m.cells.filter((k) => k.r === 2), now = await kids(2);
  expect({ rows: m.rows.length, track: m.rows[2], bg: nr.map((k) => k.bg) }, `X3 꾸밈 ${JSON.stringify(m)}`).toEqual({ rows: 3, track: '120px', bg: ['#ffeecc', '#ffeecc'] });
  expect({ count: now.map((c) => c.length), txt: now.map((c) => c[0]?.txt), newIds: now.every((c, i) => c[0] && c[0].id !== prev[i][0].id) }, `X3 내용 ${JSON.stringify(now)}`).toEqual({ count: prev.map((c) => c.length), txt: prev.map((c) => c[0].txt), newIds: true });
  await page.evaluate(() => { window.deselectAll(); document.activeElement?.blur?.(); }); await page.keyboard.press('Meta+z'); await frames2(page);
  expect((await model(page, s.host)).rows.length, 'X3 ⌘Z 한 번 = 행째 없음').toBe(2);
  expect(s.errs).toEqual([]);
});

/* X3b·X3c — 미카사 121 덧 «X3 열 [+] 칸 배경 베낌이 데이터만 · 다시 열어야 칠해짐»(대성 261208) · 고침 네갭 3fed55913 의 짝 빨강(바탕 = 그 부모 36e6f484f)
   차림 = 열 2(gc 1) 칸에 배경 키(data-bg · 불투명) → 다시 열기 한 번(열기 복원 save-load.js:1859 dataset.bg → backgroundColor 낱 값 · :1862 bgOpacity → --frame-bg-opacity + has-bg-opacity)
   → 그리드 진짜 클릭 고름 → 열 [+] 진짜 클릭 → «다시 열기 없이» 새 열 칸 = 앞 칸과 같은 그려진 배경 */
async function colPlusScene(page, ds, st = {}) {   // st = 칸 인라인 낱 값(판34: bg 만 준 칸은 다시 열기 뒤에도 안 칠해짐 → 열기 복원 :1859 가 쓰는 낱 값 backgroundColor 를 차림에서 같이 씀)
  const s = await scene(page);
  await page.evaluate(async ({ host, ds, st }) => {
    const h = document.getElementById(host); [...h.children].filter((k) => window.isFrameGridCell(k) && +k.dataset.gc === 1).forEach((k) => { Object.assign(k.dataset, ds); Object.assign(k.style, st); });
    window.deselectAll(); window._activeFrame = null;
    const o = window.serializeProject(); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(JSON.parse(o));   // 열기 복원 길
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.(); document.getElementById(host).scrollIntoView({ block: 'center', behavior: 'instant' });
  }, { host: s.host, ds, st });
  await settle(page);
  const C = await cellAt(page, s.host, 0, 0); await page.mouse.click(C.cx, C.cy); await frames2(page);
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), s.host), '[전제] 진짜 클릭 = 그리드 고름').toBe(true);
  return s;
}
const paint = (page, host, c) => page.evaluate(({ host, c }) => [...document.getElementById(host).children].filter((k) => window.isFrameGridCell(k) && +k.dataset.gc === c).sort((a, b) => a.dataset.gr - b.dataset.gr)
  .map((k) => ({ bg: getComputedStyle(k).backgroundColor, before: getComputedStyle(k, '::before').backgroundColor, op: k.dataset.bgOpacity ?? null, cls: k.classList.contains('has-bg-opacity') })), { host, c });
async function clickColPlus(page) { const add = await waitStableRect(page, '#ss-handles-overlay .fg-add[data-axis="col"]'); await page.mouse.click(add.cx, add.cy); await frames2(page); }

/* 판36(수지 · 고침 전 36e6f484f 위 0ee6d35a6) 판정: X3b = [지킴] — 인라인 낱 값 backgroundColor 칸은 고침 전 [+] 도 베낌(초록) = 빨강 증명 아님 · 3fed55913 커밋 글 까닭(«줄임말만 베껴 낱 값 칸 화면 0»)은 이 장면에선 안 섬
   X3c = 빨강 증명(고침 전 새 열 ::before 투명 · bgOpacity null · has-bg-opacity false) — 실제 고친 것 = 불투명 dataset·CSS 변수·클래스 베끼기
   기록: X3b = 지킴 — 고침 전에도 초록(판36) · X3c = 빨강 증명 — 판36 고침 전 빨강 → 판37 고침 뒤(3fed55913 · 수지 7a4999b6a) 초록 · X3 9/9 */
test('X3b [지킴] 열 [+] 진짜 클릭 = 새 열 칸 computed backgroundColor = 앞 칸(다시 열기 없이 · 열기 복원 낱 값 배경)', async ({ page }) => {
  const s = await colPlusScene(page, { bg: '#ffeecc' }, { backgroundColor: '#ffeecc' });   // 판34 차림 고침: 낱 값 배경 칸(열기 복원 save-load.js:1859 꼴) · [전제] 그려짐 서야 본 단언이 증명
  const prev = await paint(page, s.host, 1);
  expect(prev.every((k) => k.bg === 'rgb(255, 238, 204)'), `[전제] 앞 열 칸 배경 그려짐 ${JSON.stringify(prev)}`).toBe(true);
  await clickColPlus(page);
  expect((await model(page, s.host)).cells.some((k) => k.c === 2), '[전제] 열 [+] = 열 3 생김').toBe(true);
  const now = await paint(page, s.host, 2);
  expect(now.map((k) => k.bg), `X3b 새 열 그려진 배경 · 앞 ${JSON.stringify(prev)}`).toEqual(prev.map((k) => k.bg));
  expect(s.errs).toEqual([]);
});
test('X3c [빨강 증명] 열 [+] 진짜 클릭 = 새 열 칸 dataset.bgOpacity · 불투명 그림(::before 배경 · has-bg-opacity) = 앞 칸(다시 열기 없이)', async ({ page }) => {
  const s = await colPlusScene(page, { bg: '#ffeecc', bgOpacity: '0.5' });
  const prev = await paint(page, s.host, 1);
  expect(prev.every((k) => k.op === '0.5' && k.cls), `[전제] 앞 열 칸 불투명 복원(has-bg-opacity) ${JSON.stringify(prev)}`).toBe(true);
  await clickColPlus(page);
  expect((await model(page, s.host)).cells.some((k) => k.c === 2), '[전제] 열 [+] = 열 3 생김').toBe(true);
  const now = await paint(page, s.host, 2);
  expect(now, `X3c 새 열 · 앞 ${JSON.stringify(prev)}`).toEqual(prev);
  expect(s.errs).toEqual([]);
});
