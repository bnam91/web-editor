/* ng-245-plus-yields-modclick-red-b.dom.spec.js — #245 덧 빨(지디 판 · 출발 막음 · 탑-b 261221 · imac-탑-b-빨 · 앱 0 · 바탕 tp/0915-245-final 599bc8477)
 *   범인 a8dbbaca8: 그룹 G1 고름 «아래 ＋»(.fg-add.fg-to-grid 18×18)가 바로 밑 블럭 T2 가운데 덮음 → ⇧클릭이 ＋ 누름 → 그룹이 그리드로(t201 빨)
 *   판: ① 그룹 프레임(data-group="true")엔 «그리드로 ＋» 0 ② 수정키 클릭(⇧·⌘·⌥)은 ＋ 가 안 받고 밑 블럭으로 넘김 · ＋ 자리·꼴 그대로
 *   R1 그룹 고름 = .fg-to-grid 0(아래·우측)
 *   R2 일반 프레임 F 고름 + 아래 ＋ 가 이웃 N 위에 겹친 판 · ＋ 자리 ⇧클릭 = N 골라짐 + F data-layout 안 바뀜
 *   R3 같은 자리 ⌘클릭·⌥클릭 = F 안 바뀜 + «＋ 없을 때 그 자리 같은 클릭»과 같은 결과(기대값 = 같은 시험 안에서 ＋ 를 숨기고 잰 것)
 *   K1 맨 클릭 = 아래·우측 ＋ 그대로 그리드 됨 · K2 일반 프레임 ＋ 둘 보임 · 자리 그대로(아래 = 가운데·밑+6 · 우측 = 오른끝+6·가운데)
 *   ＋ 가 정말 N 위에 겹쳤는지 elementFromPoint 로 먼저 [전제](헛초록 막기) · 마우스·수정키 = Playwright 만 · t201 spec 손 0 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');
const f2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));

async function scene(page) {   // 섹션 흐름 = T0 · T1 · T2 · F(자유 프레임 · 빈) · N(글)
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = [...c.querySelectorAll('.section-block')].pop(); sec.id = 'S';
    sec.querySelectorAll('.frame-block[data-text-frame]').forEach((t) => (t.closest('.row') || t).remove());
    const text = (id) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; window.addTextBlock('body');
      const tb = [...sec.querySelectorAll('.text-block')].pop(); tb.id = id; tb.closest('.frame-block[data-text-frame]').id = 'W' + id; return tb; };
    ['T0', 'T1', 'T2'].forEach(text);
    window.deselectAll(); window.selectSection(sec); const b = new Set(sec.querySelectorAll('.frame-block')); window.addFrameBlock();
    const F = [...sec.querySelectorAll('.frame-block')].find((x) => !b.has(x)); F.id = 'F'; window.updateFrameBlock('F', { width: 600, height: 200 });
    text('N');
    window.rebindAll?.(); window.deselectAll(); window.clearHistory?.(); window.pushHistory?.();
    document.getElementById('F').scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  await f2(page);
  return errs;
}
const ctr = (page, id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id);
async function click(page, id, mod) { const [x, y] = await ctr(page, id); if (mod) await page.keyboard.down(mod); await page.mouse.click(x, y); if (mod) await page.keyboard.up(mod); await f2(page); }
const plus = (page) => page.evaluate(() => [...document.querySelectorAll('.fg-to-grid')].filter((b) => b.getClientRects().length && getComputedStyle(b).display !== 'none')
  .map((b) => { const r = b.getBoundingClientRect(); return { dir: b.dataset.dir, x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, t: r.top, w: r.width, h: r.height }; }));
const snap = (page) => page.evaluate(() => ({ sel: [...document.querySelectorAll('#canvas .selected, #canvas .multi-selected')].map((e) => e.id || e.className.split(' ')[0]).sort(),
  F: document.getElementById('F')?.dataset.layout ?? null, grids: document.querySelectorAll('#canvas .frame-block[data-layout="grid"]').length }));

async function settle(page, id) {   // 자리 굳음 = f2 앞뒤 상자 같음(고정 대기 0)
  let prev = '';
  await expect.poll(async () => { const r = await page.evaluate((id) => { const b = document.getElementById(id).getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(Math.round).join(','); }, id);
    await f2(page); const same = r === prev; prev = r; return same; }, { timeout: 5000, message: `[전제] ${id} 자리 굳음` }).toBe(true);
}
async function pickF(page) {   // 진짜 클릭 — 빈 자유 프레임 가운데 · 점 임자 F
  await settle(page, 'F');
  const [x, y] = await ctr(page, 'F');
  const at = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return { own: e?.closest('.frame-block')?.id === 'F', at: e ? String(e.id || e.className).slice(0, 40) : null }; }, [x, y]);
  expect(at.own, `[전제] F 가운데 점 임자 F(${at.at})`).toBe(true);
  await page.mouse.click(x, y); await f2(page);
  const s = await snap(page);
  expect(s.sel.includes('F'), `[전제] F 고름(진짜 클릭) ${JSON.stringify(s)}`).toBe(true);
}
async function overN(page) {   // ＋(아래) 가운데 = ＋ 가 임자 · ＋ 를 빼면 밑 = N 의 틀 → 정말 겹침
  const d = (await plus(page)).find((p) => p.dir === 'down'); expect(d, '[전제] F 아래 ＋ 보임').toBeTruthy();
  const o = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y), b = e?.closest('.fg-to-grid'); if (!b) return { own: false, at: e ? String(e.id || e.className).slice(0, 40) : null };
    b.style.pointerEvents = 'none'; const u = document.elementFromPoint(x, y); b.style.pointerEvents = 'auto';
    return { own: true, under: !!u?.closest('#WN'), at: u ? String(u.id || u.className).slice(0, 40) : null }; }, [d.x, d.y]);
  expect(o, `[전제] F 아래 ＋ 가 이웃 N 위에 겹침(점 임자 ＋ · 밑 N) ${JSON.stringify(o)}`).toEqual({ own: true, under: true, at: o.at });
  return d;
}
async function modClick(page, p, mod) { await page.keyboard.down(mod); await page.mouse.click(p.x, p.y); await page.keyboard.up(mod); await f2(page); }

test('R1 ★그룹 G1 고름 = «그리드로 ＋»(.fg-to-grid) 0 — 아래·우측 다', async ({ page }) => {
  const errs = await scene(page);
  await click(page, 'T0'); await click(page, 'T1', 'Shift'); await page.keyboard.press('Meta+g'); await f2(page);
  const G = await page.evaluate(() => document.getElementById('T0').closest('.frame-block[data-group="true"]')?.id ?? null);
  expect(G, '[전제] T0+T1 = 그룹(진짜 ⇧클릭 · ⌘G)').toBeTruthy();
  await page.evaluate(() => window.deselectAll()); await f2(page);
  await click(page, 'T0');
  expect(await page.evaluate((G) => document.getElementById(G).classList.contains('selected'), G), '[전제] 그룹 고름(안 고른 그룹 안 글 클릭 = 그룹)').toBe(true);
  const p = await plus(page); console.log('#245 R1', JSON.stringify(p));
  expect(p.map((q) => q.dir), '★R1 그룹 고름 = 그리드로 ＋ 0').toEqual([]);
  expect(errs).toEqual([]);
});

test('R2 ★F 고름 · 아래 ＋ 가 N 위에 겹친 자리 ⇧클릭 = N 골라짐 · F data-layout 안 바뀜', async ({ page }) => {
  const errs = await scene(page);
  await pickF(page); const L0 = (await snap(page)).F;
  const d = await overN(page);
  await modClick(page, d, 'Shift');
  const s = await snap(page); console.log('#245 R2', JSON.stringify(s));
  expect({ N: s.sel.some((i) => i === 'N' || i === 'WN'), F: s.F, grids: s.grids }, `★R2 ⇧클릭 = 밑 N 으로 · ＋ 안 받음 ${JSON.stringify(s)}`).toEqual({ N: true, F: L0, grids: 0 });
  expect(errs).toEqual([]);
});

for (const mod of ['Meta', 'Alt']) {
  test(`R3 ★F 고름 · 아래 ＋ 자리 ${mod === 'Meta' ? '⌘' : '⌥'}클릭 = F 안 바뀜 + ＋ 없을 때 같은 클릭과 같은 결과`, async ({ page }) => {
    const errs = await scene(page);
    await pickF(page); const L0 = (await snap(page)).F; const d0 = await overN(page);
    /* 잣대 = 같은 판 · ＋ 숨긴 채 같은 자리 같은 클릭(시험 안 잼 · 앱 손 0) → 고름만 풀고 ＋ 되살려 진짜 판(새 부팅은 스크롤·고름 흔들림 · ×1 앎) */
    await page.evaluate(() => document.querySelectorAll('.fg-to-grid').forEach((b) => { b.style.display = 'none'; }));
    await modClick(page, d0, mod); const want = await snap(page);
    expect(want.F, '[전제] 잣대 클릭이 F 안 바꿈').toBe(L0);
    await page.evaluate(() => { window.deselectAll(); document.querySelectorAll('.fg-to-grid').forEach((b) => { b.style.display = ''; }); }); await f2(page);
    await pickF(page); const d = await overN(page);
    await modClick(page, d, mod);
    const s = await snap(page); console.log('#245 R3 ' + mod, JSON.stringify({ d0, d, want, s }));
    expect({ F: s.F, s }, `★R3 ${mod} 클릭 = ＋ 안 받음 · ＋ 없을 때와 같음`).toEqual({ F: L0, s: want });
    expect(errs).toEqual([]);
  });
}

for (const dir of ['down', 'right']) {
  test(`K1 [지킴] F 고름 · ${dir === 'down' ? '아래' : '우측'} ＋ 맨 클릭 = F 그리드 됨`, async ({ page }) => {
    const errs = await scene(page);
    await pickF(page);
    const p = (await plus(page)).find((q) => q.dir === dir); expect(p, `[전제] ${dir} ＋ 보임`).toBeTruthy();
    const own = await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('.fg-to-grid'), [p.x, p.y]); expect(own, '[전제] ＋ 점 임자').toBe(true);
    await page.mouse.click(p.x, p.y); await f2(page);
    expect((await snap(page)).F, `K1 ${dir} ＋ 맨 클릭 = 그리드`).toBe('grid');
    expect(errs).toEqual([]);
  });
}

test('K2 [지킴] 일반 프레임 F 고름 = ＋ 둘(아래·우측) 보임 · 자리 그대로(아래 = 가운데·밑+6 · 우측 = 오른끝+6·가운데 · 18×18)', async ({ page }) => {
  const errs = await scene(page);
  await pickF(page);
  const r = await page.evaluate(() => { const b = document.getElementById('F').getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; });
  const p = await plus(page); console.log('#245 K2', JSON.stringify({ r, p }));
  const near = (a, b) => Math.abs(a - b) <= 1;
  const dn = p.find((q) => q.dir === 'down'), rt = p.find((q) => q.dir === 'right');
  expect({ dirs: p.map((q) => q.dir).sort(),
    down: !!dn && near(dn.w, 18) && near(dn.h, 18) && near(dn.x, r.l + r.w / 2) && near(dn.t, r.b + 6),
    right: !!rt && near(rt.w, 18) && near(rt.h, 18) && near(rt.l, r.r + 6) && near(rt.y, r.t + r.h / 2) }, `K2 ${JSON.stringify({ r, p })}`)
    .toEqual({ dirs: ['down', 'right'], down: true, right: true });
  expect(errs).toEqual([]);
});

/* ── #245 덧 둘(샤샤 고칠 것 ⓓ·8 · 탑-b 261221 · 바탕 868d8eb0a · 위 줄 손 0)
 *   R4 맥 ctrl+클릭 = click 안 오고 contextmenu 만 → ＋ 가 안 넘기면 밑 N 메뉴·고름 둘 다 0
 *      몸짓 = Playwright Control 누른 채 mouse.click — 인텔 맥 Chromium 에서 잼(탐침 261221): pointerdown·mousedown(b0 ctrl) → contextmenu(b0) → pointerup·mouseup · click 0
 *      = 진짜 맥 순서(mousedown → contextmenu · click 0)와 같음 → 따로 쏘지 않음
 *      잣대 = 같은 판에서 ＋ 숨기고 같은 ctrl+클릭(메뉴 뜸 + 고름) · 메뉴 열림 = window._openBlockContextMenu 부름 수(엿봄만 · 원래 함수 그대로 부름) + #block-context-menu 보임
 *   R5 한글 입력기가 altKey 를 먹는 판 — 앱은 window._optionKeyHeld 로 ⌥ 를 앎(editor.js keydown AltLeft · overlay-handles.js 꼴)
 *      몸짓 = document 에 keydown{code:AltLeft} 를 보내 앱 제 리스너가 깃발 켬(이벤트 altKey 는 거짓) → 수정키 없는 진짜 클릭 · 끝에 keyup
 *   K4 [지킴] 맨 우클릭 on ＋ = 868d8eb0a 에서 잰 그대로 */
async function spyMenu(page) { await page.evaluate(() => { const o = window._openBlockContextMenu; window.__bcmOpens = 0; window._openBlockContextMenu = function (...a) { window.__bcmOpens++; return o.apply(this, a); }; }); }
const menuLook = (page) => page.evaluate(() => { const m = document.getElementById('block-context-menu'); return { menu: !!m && getComputedStyle(m).display !== 'none', opens: window.__bcmOpens }; });
async function menuReset(page) {
  await page.keyboard.press('Escape'); await f2(page);
  await page.evaluate(() => { window.deselectAll(); window.__bcmOpens = 0; document.querySelectorAll('.fg-to-grid').forEach((b) => { b.style.display = ''; }); }); await f2(page);
  expect((await menuLook(page)).menu, '[전제] 잣대 뒤 메뉴 닫힘(Esc)').toBe(false);
}
async function ctrlClick(page, p) { await page.keyboard.down('Control'); await page.mouse.click(p.x, p.y); await page.keyboard.up('Control'); await f2(page); }
const optHeld = (page, on) => page.evaluate((on) => document.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: 'AltLeft', key: 'Alt', bubbles: true })), on);

test('R4 ★F 고름 · 아래 ＋ 가 N 위 겹친 자리 ctrl+클릭(맥 = contextmenu · click 0) = ＋ 숨긴 판 같은 클릭과 같음(메뉴 뜸 + 고름) · F 안 바뀜 · 메뉴 1번', async ({ page }) => {
  const errs = await scene(page); await spyMenu(page);
  await pickF(page); const L0 = (await snap(page)).F; const d0 = await overN(page);
  await page.evaluate(() => document.querySelectorAll('.fg-to-grid').forEach((b) => { b.style.display = 'none'; }));
  await ctrlClick(page, d0); const want = { ...(await snap(page)), ...(await menuLook(page)) };
  expect({ menu: want.menu, opens: want.opens, F: want.F }, `[전제] 잣대(＋ 없음) ctrl+클릭 = 메뉴 1번 · F 그대로 ${JSON.stringify(want)}`).toEqual({ menu: true, opens: 1, F: L0 });
  await menuReset(page);
  await pickF(page); const d = await overN(page);
  await ctrlClick(page, d);
  const got = { ...(await snap(page)), ...(await menuLook(page)) }; console.log('#245 R4', JSON.stringify({ want, got }));
  expect(got, `★R4 ctrl+클릭 = ＋ 안 받음 · 밑 N 메뉴·고름 = ＋ 없을 때와 같음 · 메뉴 1번`).toEqual(want);
  expect(errs).toEqual([]);
});

test('R5 ★F 고름 · 아래 ＋ 가 N 위 겹친 자리 · _optionKeyHeld 켬(altKey 거짓 · 한글 입력기) 클릭 = F 그리드 안 됨 · ＋ 숨긴 판 같은 클릭과 같음', async ({ page }) => {
  const errs = await scene(page);
  await pickF(page); const L0 = (await snap(page)).F; const d0 = await overN(page);
  await page.evaluate(() => document.querySelectorAll('.fg-to-grid').forEach((b) => { b.style.display = 'none'; }));
  await optHeld(page, true); expect(await page.evaluate(() => window._optionKeyHeld), '[전제] 앱 ⌥ 깃발 켬(keydown AltLeft)').toBe(true);
  await page.mouse.click(d0.x, d0.y); await f2(page); const want = await snap(page);
  await optHeld(page, false);
  expect(want.F, '[전제] 잣대 클릭이 F 안 바꿈').toBe(L0);
  await page.evaluate(() => { window.deselectAll(); document.querySelectorAll('.fg-to-grid').forEach((b) => { b.style.display = ''; }); }); await f2(page);
  await pickF(page); const d = await overN(page);
  await optHeld(page, true); expect(await page.evaluate(() => window._optionKeyHeld), '[전제] 앱 ⌥ 깃발 켬').toBe(true);
  await page.mouse.click(d.x, d.y); await f2(page);
  const got = await snap(page); await optHeld(page, false); console.log('#245 R5', JSON.stringify({ want, got }));
  expect({ F: got.F, got }, '★R5 ⌥ 깃발(altKey 거짓) 클릭 = ＋ 안 받음 · ＋ 없을 때와 같음').toEqual({ F: L0, got: want });
  expect(errs).toEqual([]);
});

test('K4 [지킴] F 고름 · 아래 ＋ 맨 우클릭 = 868d8eb0a 에서 잰 그대로', async ({ page }) => {
  const errs = await scene(page); await spyMenu(page);
  await pickF(page); const d = await overN(page);
  await page.mouse.click(d.x, d.y, { button: 'right' }); await f2(page);
  const got = { ...(await snap(page)), ...(await menuLook(page)) }; console.log('#245 K4', JSON.stringify(got));
  expect(got, 'K4 맨 우클릭 on ＋ = 그대로(잰 값 868d8eb0a ×1: F 고름 그대로 · 그리드 0 · 메뉴 0)').toEqual({ sel: ['F', 'S'], F: null, grids: 0, menu: false, opens: 0 });
  expect(errs).toEqual([]);
});
