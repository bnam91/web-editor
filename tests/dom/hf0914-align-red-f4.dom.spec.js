/* hf0914-align-red-f4.dom.spec.js — 0.9.14.1 핫픽스 정렬 실패 시험 먼저(★현빈 15545 최종 · 15546·15547 같음 · 지디 · 탑 261214) · f4 · 앱 0 · 바탕 v0.9.14 ffb3db993
 *   대상 = 28·29·37·39·48·55·ng·ngc·묶음 프레임·도형 프레임 + 섹션 70·71·74 · 누름 = page.mouse(좌표 · 숨김 자리 릴레이만 합성)
 *   T1 Position 보이는 정렬 줄 [data-float-align-row] 하나 · 그 안 .prop-align-btn 여섯(가로3·세로3) · inner 0
 *   T2 줄 끝 엔드 슬롯 [data-part=end-slot][data-align-target] 단추 하나 [data-align-target-v=child] on/off · 기본 끔(= 나 · aria-pressed false) · 바로 뒤 줄 마지막 [data-align-text-chain]
 *      (#302 잠정 0.9.16 · 뜻 바뀜: 옛 = 단추 둘 self|child · 기본 self 켜짐)
 *   T3 self 모드 = 사슬 aria-disabled + title(빈 글 0) · child 모드 = 사슬 산
 *   T4 child 모드: 줄 가로 오른 + 세로 위 누름 = 숨김 자리 옛 inner 릴레이(오른+위) 같은 블럭 값 · 한 축(가로 오른)만 = 세로 무변 · ⌘Z 한 번 = 한 누름 되돌림
 *   T5 섹션 빼고 Layout 절 안 보이는 정렬 단추 0(15546·15547) · 겹친 정렬 id(#ss-align-group · #grd-valign-group) 문서엔 있음(숨김 자리)
 *   T8 지디 OK 덧: 48 옛 Banner(앱 저장 픽스처 fixtures/hf48-before-ffb3db993.gdt.json · applyProjectData · 토글 유지 · Banner 2 = 정렬 줄 0 = 대상 밖) · 떠 있는 옛 그리드 29(IAL 켬 · 토글 유지) · 자유배치 프레임 안의 프레임 · 슬라이드 칸(토글 0 · 줄 있으면 사슬 산)
 *   ★15551: 섹션·ngc·떠 있는 프레임 = 토글 0 · 줄 하나 = 자식 정렬 · 끝 사슬(산 · aria-disabled 0) · 일반 블럭 = 토글 유지
 *   N4 28: child 모드 + 사슬 켬 + 줄 가로 오른 = 프레임 바로 안 글 text-align right · N4- 사슬 끔 = 그대로
 *   S1 섹션 70·71·74(15551) = Layout 정렬 줄 하나(#sec-align-group = 자식 정렬) · 토글 0 · 끝 사슬(산)
 *   T7 떠 있는 프레임(28 · IAL 진짜 누름 = overlay 프레임 장면)(15551) = 토글 0 · 줄 하나 = 자식 · 사슬 산
 *   T7 떠 있는 프레임(28 · IAL 켬) = child 고정 · self aria-disabled + title(빈 글 0) — 옛엔 «나» 줄 없던 자리(지디 판)
 *   계약 = 탑·지디 OK ①~⑥(⑤ 떠 있는 프레임 덧) · ⛔글·아이콘 안 봄(title 빈 글 0 만 · 출시본 한국어 title 유지) · 옛 Child align·3×3·15542 판 = 걷음(보관) */
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const press = (sel) => `(() => { const el = ${sel}; el.scrollIntoView({ block: 'center' }); const b = el.getBoundingClientRect(), x = b.left + Math.min(8, b.width / 2), y = b.top + Math.min(8, b.height / 2), t = document.elementFromPoint(x, y) || el;
  const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: x, clientY: y }; ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach((k) => t.dispatchEvent(new (k.startsWith('pointer') ? PointerEvent : MouseEvent)(k, o))); })()`;
const mclick = async (page, sel) => { const l = page.locator(sel).first(); if (!(await l.count())) return false; await l.scrollIntoViewIfNeeded().catch(() => {}); const b = await l.boundingBox(); if (!b) return false; await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); return true; };
/* openBlock = _golden0915.js openBlockE 꼴(v0.9.14 바탕엔 그 파일 없음) */
async function openBlock(page, add, cls) {
  await page.setViewportSize({ width: 1600, height: 1100 }); await bootApp(page);
  await page.evaluate(() => { window.deselectAll(); window.addSection(); window.__gBefore = new Set(document.querySelectorAll('*')); });
  await page.evaluate((a) => { (0, eval)(a); }, add);
  const sel = `[...document.querySelectorAll('#canvas .${cls}')].filter(e=>!window.__gBefore.has(e))`;
  await page.waitForFunction((e) => (0, eval)(e).length > 0, sel, { timeout: 30000 });
  await page.evaluate((e) => { const el = (0, eval)(e)[0]; window.__gT = el; window.deselectAll(); el.scrollIntoView({ block: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); }, sel);
}
async function boot(page) { await page.setViewportSize({ width: 1600, height: 1100 }); await bootApp(page);
  await page.evaluate(async () => { window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.deselectAll?.(); await window.addSection();
    window.__sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection(window.__sec); window._activeFrame = null; }); }
async function openNg(page, cell) {
  await boot(page);
  await page.evaluate(() => { window.__gT = window.__h = document.getElementById(window.addFrameGrid({ cols: 2, rows: 2 })); });
  await page.evaluate((js) => (0, eval)(js), press('window.__h'));
  await expect.poll(() => page.evaluate(() => window.__h.classList.contains('selected')), { message: '[전제] 새 그리드 호스트 고름', timeout: 6000 }).toBe(true);
  if (!cell) return;
  const hit = await (async () => { for (let i = 0; i < 4; i++) { await page.evaluate((js) => (0, eval)(js), press('[...window.__h.children].find((k) => window.isFrameGridCell(k))')); await raf(page);
    if (await page.evaluate(() => { const c = [...window.__h.children].find((k) => window.isFrameGridCell(k) && k.classList.contains('selected')); if (c) window.__gT = c; return !!c; })) return true; } return false; })();
  if (!hit) { await page.evaluate(() => { window.__gT = [...window.__h.children].find((k) => window.isFrameGridCell(k)); }); await selectViaLayer(page, '새 그리드 칸'); }   // 칸 누름 = 호스트 → 칸 두 번째 · 안 되면 레이어 줄
}
/* 고름 = 레이어 줄 진짜 누름(buildLayerPanel 뒤) · 줄 없으면(도형만 감싼 프레임 등) 프레임 패널 열기 = 보조 · 전제 = 패널 블럭 id = 그 블럭 */
async function selectViaLayer(page, what, fb = 'frame') {
  await page.evaluate(() => { window.deselectAll?.(); window.buildLayerPanel?.(); });
  const li = await page.evaluate(() => { const l = window.__gT._layerItem; if (!l) return null; l.setAttribute('data-f4-li', '1'); return true; });
  if (li) await mclick(page, '[data-f4-li="1"]');
  if (!(await page.evaluate(() => document.querySelector('#panel-right .prop-block-id[data-copy-id]')?.getAttribute('data-copy-id') === window.__gT.id)))
    await page.evaluate((fb) => { if (fb === 'frame') { window.__gT.classList.add('selected'); window.showFrameProperties?.(window.__gT); } else window.selectBlock?.(window.__gT.id); }, fb);
  await expect.poll(() => page.evaluate(() => document.querySelector('#panel-right .prop-block-id[data-copy-id]')?.getAttribute('data-copy-id') === window.__gT.id), { message: `[전제] ${what} 패널(블럭 id)`, timeout: 5000 }).toBe(true);
}
async function openWrap(page, kind) {
  await boot(page);
  if (kind === 'group') await page.evaluate(() => { window.addTextBlock('h2'); window.addTextBlock('body'); const t = [...window.__sec.querySelectorAll('.text-block')].slice(-2); window.deselectAll(); t.forEach((e) => window.toggleBlockSelect?.(e)); window.groupSelectedBlocks?.(); window.__gT = t[0].closest('[data-group="true"]'); });   // 묶음 = [data-group=true] (글 프레임 data-text-frame 아님 · s0pos 실측)
  else await page.evaluate(() => { window.addShapeBlock('rectangle'); const s = [...window.__sec.querySelectorAll('.shape-block')].pop(); window.__gT = s.parentElement?.closest('.frame-block'); });
  expect(await page.evaluate(() => !!window.__gT), `[전제] ${kind} 감싼 프레임`).toBe(true);
  await selectViaLayer(page, `${kind} 프레임`);
}
const SC = [['28', (p) => openBlock(p, 'addFrameBlock()', 'frame-block'), '#ss-align-group'], ['29', (p) => openBlock(p, 'addGridBlock()', 'grid-block'), '#grd-valign-group'],
  ['37', (p) => openBlock(p, 'addInfographicBlock()', 'grid-block'), '#grd-valign-group'], ['39', (p) => openBlock(p, 'addBuzzBlock()', 'frame-block'), null],
  ['48', (p) => openBlock(p, 'addBannerBlock()', 'frame-block'), null], ['55', (p) => openBlock(p, 'addDuoBlock()', 'grid-block'), null],
  ['ng', (p) => openNg(p, false), '#ss-align-group'], ['ngc', (p) => openNg(p, true), '#ss-align-group'], ['group', (p) => openWrap(p, 'group'), '#ss-align-group'], ['shape', (p) => openWrap(p, 'shape'), '#ss-align-group']];
const POS = '#panel-right .prop-section[data-sec="position"]';
const WHY289 = "Can't change when the block has no text";   // #289 공용 흐림 까닭(_helpers.js ALIGN_TEXT_NOTEXT_WHY)
const read = (page, same) => page.evaluate(([POS, same]) => { const vis = (e) => !!e && !!e.getClientRects().length;
  const P = document.querySelector(POS), L = document.querySelector('#panel-right .prop-section[data-sec="layout"]');
  const rows = P ? [...P.querySelectorAll('[data-float-align-row]')].filter(vis) : [], row = rows[0];
  const kids = row ? [...row.children].filter(vis) : [], tg = row?.querySelector('[data-part="end-slot"][data-align-target]'), ch = row?.querySelector('[data-align-text-chain]');
  const v = (k) => tg?.querySelector(`[data-align-target-v="${k}"]`);
  return { pos: !!P, rows: rows.length, inner: document.querySelectorAll('#panel-right [data-float-align-row="inner"]').length, btns: row ? row.querySelectorAll('.prop-align-btn').length : 0,
    tg: !!tg, self: v('self') ? { pressed: v('self').getAttribute('aria-pressed'), dis: v('self').getAttribute('aria-disabled'), title: v('self').getAttribute('title') || '' } : null,
    child: v('child') ? { pressed: v('child').getAttribute('aria-pressed') } : null,
    chainAfterTg: !!(tg && ch && tg.nextElementSibling === ch), chainLast: kids[kids.length - 1] === ch, chainDis: ch?.getAttribute('aria-disabled') ?? null, chainTitle: ch?.getAttribute('title') || '',
    layoutVisBtns: L ? [...L.querySelectorAll('.prop-align-btn, [data-ha], [data-va]')].filter(vis).length : 0, sameHas: same ? !!document.querySelector(same) : null }; }, [POS, same]);
const mode = (page, k) => mclick(page, `${POS} [data-align-target-v="${k}"]`);
const blockState = (page) => page.evaluate(() => { const b = document.getElementById(window.__gT.id) || window.__gT; window.__gT = b; /* 48 옛 Banner: ⌘Z 뒤 style 에 height:260px 덧 = 옛 흠 · ffb3 같음 · 따로 줄(판 밖) → height 만 빼고 견줌 */
  /* 39 Buzz: 넣을 때마다 무작위 씨앗(buzzSeed)·그에 딸린 높이 → 따로 지은 두 장면 견줌에서 뺌(정렬 값 아님 · 아이맥 0cb38bcd5 실측 seed 1786↔9581 · height 584↔612) */
  const ds = { ...b.dataset }; if (ds.buzz) { delete ds.buzzSeed; delete ds.height; }
  const css = b.matches('[data-banner-preset]') ? b.style.cssText.split(';').map((x) => x.trim()).filter((x) => x && !/^height:/.test(x)).join('; ') : b.style.cssText;
  return JSON.stringify({ ds, css: ds.buzz ? css.split(';').map((x) => x.trim()).filter((x) => x && !/^(min-)?height:/.test(x)).join('; ') : css }); });   // ⌘Z 가 블럭 노드를 갈아 끼움 → id 로 다시 잡음

for (const [n, open, same] of SC) {
  test(`T1·T2·T3·T5 ${n} — 줄 하나(여섯) · 토글 self 기본 · 사슬 뒤 · self = 사슬 흐림 · Layout 정렬 단추 0`, async ({ page }) => {
    await open(page); await rpTab(page, 'design'); await raf(page);
    const r = await read(page, same);
    expect(r.pos, `[전제] ${n} Position 절`).toBe(true);
    expect.soft({ rows: r.rows, inner: r.inner, btns: r.btns }, `★${n} T1 정렬 줄 하나 · 여섯 단추 · inner 0`).toEqual({ rows: 1, inner: 0, btns: 6 });
    if (n === 'ngc') expect.soft({ tg: r.tg, last: r.chainLast, dis: r.chainDis, why: r.chainTitle === WHY289 }, '★ngc T6 토글 0 · 줄 = 자식 정렬 · 사슬 줄 끝 · 흐림+까닭(직속 글 0)').toEqual({ tg: false, last: true, dis: 'true', why: true });   // ★기대 바뀜(#289 지디 판 «#287 직계만» · 탑 261219 · s0fill 32c2d14a1 · 직속 글 0 = 사슬 닿을 글 없음)
    else {
      expect.soft(r.tg, `★${n} T2 줄 끝 토글 [data-align-target]`).toBe(true);
      expect.soft({ self: r.self, child: r.child?.pressed ?? null }, `★${n} T2 단추 하나(child) · 기본 끔 = 나(#302 뜻 바뀜 · 옛 = self 켜짐 단추 둘)`).toEqual({ self: null, child: 'false' });
      expect.soft({ dis: r.chainDis, why: r.chainTitle.length > 0 }, `★${n} T3 self 모드 = 사슬 흐림 + 까닭`).toEqual({ dis: 'true', why: true });
      expect.soft({ after: r.chainAfterTg, last: r.chainLast }, `★${n} T2 사슬 = 토글 바로 뒤 · 줄 마지막`).toEqual({ after: true, last: true });
    }
    expect.soft(r.layoutVisBtns, `★${n} T5 Layout 절 보이는 정렬 단추 0`).toBe(0);
    if (same) expect(r.sameHas, `[전제·★] ${n} ${same} id 문서에 있음(숨김 자리)`).toBe(true);
  });
  const toChild = async (page) => { if (n === 'ngc') return true;   // ngc = 토글 0 · 줄 = 자식(15551)
    const ok = await mode(page, 'child'); expect.soft(ok, `★${n} T4 child 토글 있음`).toBe(true); if (!ok) return false; await raf(page);
    /* ★네갭 ② — 토글 누름 뒤 켜진 쪽 = child(aria-pressed · .active) · self 꺼짐 */
    const on = await page.evaluate((POS) => { const q = (k) => document.querySelector(`${POS} [data-align-target-v="${k}"]`); return { child: [q('child')?.getAttribute('aria-pressed'), !!q('child')?.classList.contains('active')], self: [q('self')?.getAttribute('aria-pressed'), !!q('self')?.classList.contains('active')] }; }, POS);
    expect.soft(on, `★${n} T4 child 누름 뒤 켜짐 = child · self 단추 없음(#302 뜻 바뀜 · 옛 = self 꺼짐)`).toEqual({ child: ['true', true], self: [undefined, false] }); return true; };   // 없는 단추 = getAttribute 안 부름 → undefined
  const rowBtn = (k) => `${POS} [data-float-align-row] .prop-align-btn[data-float-align="${k}"]`;
  const relay = (page, sels) => page.evaluate((sels) => { const frame = !!document.querySelector('#panel-right #ss-align-left');
    return sels.map(([fs, gs]) => { const e = document.querySelector('#panel-right ' + (frame ? fs : gs)); if (!e) return (frame ? fs : gs) + ' 없음'; e.click(); return 'ok'; }); }, sels);   // 숨김 자리 = 합성 누름(보조)
  const R_ = ['#ss-align-right', '#grd-halign-group [data-ha="right"]'], T_ = ['#ss-align-top', '#grd-valign-group [data-va="top"]'];
  test(`T4a ${n} — child 모드 가로 오른 한 번 = 옛 inner 가로 오른 같은 값(세로 무변) · 켜짐 = 그 칸 · ⌘Z 한 번 = 되돌림`, async ({ page }) => {
    await open(page); await rpTab(page, 'design'); await raf(page);
    if (!(await toChild(page))) return;
    const r3 = await read(page, same);
    if (n === 'group') expect.soft(r3.chainDis === 'true', `★${n} T3 child 모드 = 사슬 산(직속 글 2)`).toBe(false);
    else expect.soft({ dis: r3.chainDis, why: r3.chainTitle === WHY289 }, `★${n} T3 child 모드 = 사슬 흐림+까닭(직속 글 0)`).toEqual({ dis: 'true', why: true });   // ★기대 바뀜(#289 지디 판 «#287 직계만» · 탑 261219 · s0fill 32c2d14a1 · 직속 글 0 = 사슬 닿을 글 없음) · 48 배너 글 = 속 stack 프레임 안(직속 아님)
    const s0 = await blockState(page);
    expect(await mclick(page, rowBtn('r')), `[전제] ${n} 줄 가로 오른 단추`).toBe(true); await raf(page);
    const s1 = await blockState(page);
    /* ★지디 판 ① — 켜짐 표시 = 저장값과 맞는 칸(가로 오른 뒤 가로 묶음에서 r 만) */
    const lit = await page.evaluate((POS) => ['l', 'c', 'r'].map((k) => { const b = document.querySelector(`${POS} [data-float-align-row] .prop-align-btn[data-float-align="${k}"]`); return !!b && (b.classList.contains('active') || b.getAttribute('aria-pressed') === 'true'); }), POS);
    expect.soft(lit, `★${n} T4 켜짐 = 저장값 칸(가로 오른만)`).toEqual([false, false, true]);
    await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('ControlOrMeta+z'); await raf(page);
    expect.soft(await blockState(page), `★${n} T4 ⌘Z 한 번 = 가로 한 누름 되돌림`).toBe(s0);
    await open(page); await rpTab(page, 'design'); await raf(page);
    expect(await relay(page, [R_]), `[전제] ${n} 숨김 자리 릴레이 가로 오른`).toEqual(['ok']);
    expect.soft(s1, `★${n} T4 한 축(가로 오른)만 = 옛 inner 가로 오른 같은 값(세로 무변)`).toBe(await blockState(page));
  });
  test(`T4b ${n} — child 모드 가로 오른 + 세로 위 = 옛 inner 오른+위 같은 값`, async ({ page }) => {
    await open(page); await rpTab(page, 'design'); await raf(page);
    if (!(await toChild(page))) return;
    expect(await mclick(page, rowBtn('r')), `[전제] ${n} 줄 가로 오른 단추`).toBe(true); await raf(page);
    expect(await mclick(page, rowBtn('t')), `[전제] ${n} 줄 세로 위 단추`).toBe(true); await raf(page);
    const viaRow = await blockState(page);
    await open(page); await rpTab(page, 'design'); await raf(page);
    expect(await relay(page, [R_, T_]), `[전제] ${n} 숨김 자리 릴레이 오른+위`).toEqual(['ok', 'ok']);
    expect.soft(viaRow, `★${n} T4 가로 오른+세로 위 = 옛 inner 오른+위 같은 값`).toBe(await blockState(page));
  });
}


/* N4 child 모드 + 사슬 켬 + 줄 가로 오른 = 프레임 바로 안 글 text-align right · N4- 끔 = 그대로 */
async function frameWithText(page) {
  await openBlock(page, 'addFrameBlock()', 'frame-block');
  await page.evaluate(() => { const sec = window.__gT.closest('.section-block'); window._activeFrame = null; window.selectSection?.(sec); window.addTextBlock?.('body'); const t = [...sec.querySelectorAll('.text-block')].filter((x) => !window.__gT.contains(x)).pop(); let u = t; const r = t?.closest('.row'); if (r && !r.contains(window.__gT)) u = r; window.__gT._acceptIntoFrame?.(u, null); });
  const txt = () => page.evaluate(() => [...window.__gT.querySelectorAll('.text-block')].filter((t) => t.parentElement?.closest('.frame-block:not([data-text-frame="true"]), .grid-block') === window.__gT).map((t) => getComputedStyle(t.querySelector('[contenteditable]') || t).textAlign));
  const t0 = await txt();
  expect(t0.length, '[전제] 프레임 바로 안 글 블럭').toBeGreaterThan(0);
  expect(t0.includes('right'), '[전제] 처음 right 아님').toBe(false);
  await page.evaluate((js) => { window.deselectAll?.(); (0, eval)(js); }, press('window.__gT'));
  await rpTab(page, 'design'); await raf(page);
  return { txt, t0 };
}
for (const on of [true, false]) {
  test(`N4${on ? '' : '-'} 28 — child 모드 + 사슬 ${on ? '켬' : '끔'} + 줄 가로 오른 = 글 text-align ${on ? 'right' : '그대로'}`, async ({ page }) => {
    const { txt, t0 } = await frameWithText(page);
    const ok = await mode(page, 'child');
    expect.soft(ok, '★N4 child 토글 있음').toBe(true);
    if (!ok) return;
    await raf(page);
    const ch = `${POS} [data-align-text-chain]`;
    if ((await page.evaluate(() => !!window.ALIGN_TEXT_CHAIN?.on)) !== on) await mclick(page, ch);
    expect(await page.evaluate(() => !!window.ALIGN_TEXT_CHAIN?.on), `[전제] 사슬 ${on ? '켬' : '끔'}`).toBe(on);
    expect(await mclick(page, `${POS} [data-float-align-row] .prop-align-btn[data-float-align="r"]`), '[전제] 줄 가로 오른 마우스').toBe(true);
    await raf(page);
    expect.soft(await txt(), `★N4${on ? '' : '-'} 글 text-align ${on ? 'right' : '그대로'}`).toEqual(on ? t0.map(() => 'right') : t0);
  });
}

const SEC = [['70', 'addSection()'], ['71', 'addSection()'], ['74', 'addYoutubeThumbSection()']];   // 71(몸 빈 곳) = 같은 섹션 패널 · 라벨로 엶(comp-tab-scope 꼴)
for (const [n, add] of SEC) {
  test(`S1 ${n} 섹션 — Layout 정렬 줄 하나(= 자식) · 토글 0 · 끝 사슬(산)`, async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 1100 }); await bootApp(page);
    await page.evaluate(() => { window.__before = new Set(document.querySelectorAll('#canvas .section-block')); });
    await page.evaluate((a) => (0, eval)('window.' + a), add);
    await page.waitForFunction(() => [...document.querySelectorAll('#canvas .section-block')].some((s) => !window.__before.has(s)), null, { timeout: 30000 });
    await page.evaluate(() => { window.__gT = [...document.querySelectorAll('#canvas .section-block')].filter((s) => !window.__before.has(s)).pop(); window.deselectAll?.(); });
    await page.evaluate((js) => (0, eval)(js), press("window.__gT.querySelector('.section-label')"));
    await expect.poll(() => page.evaluate(() => !!document.querySelector('#panel-right #sec-align-group')), { message: '[전제] 섹션 패널(#sec-align-group)', timeout: 8000 }).toBe(true);
    await rpTab(page, 'design').catch(() => {}); await raf(page);
    const r = await page.evaluate(() => { const g = document.getElementById('sec-align-group'), row = g.closest('.prop-row'); const kids = [...row.children].filter((c) => c.getClientRects().length);
      const tg = row.querySelector('[data-part="end-slot"][data-align-target]'), ch = row.querySelector('[data-align-text-chain]'), v = (k) => tg?.querySelector(`[data-align-target-v="${k}"]`);
      return { tg: !!tg, chainLast: kids[kids.length - 1] === ch, chainDis: ch?.getAttribute('aria-disabled') ?? null }; });
    expect.soft(r, `★${n} S1 섹션 토글 + 사슬`).toEqual({ tg: false, chainLast: true, chainDis: null });
  });
}

/* T7 떠 있는 프레임(15551) = 토글 0 · 줄 하나 = 자식 정렬 · 사슬 산 */
test('T7 28 overlay 프레임(IAL 진짜 누름 · data-overlay-block) — 토글 0 · 줄 하나 = 자식 정렬 · 사슬 산', async ({ page }) => {
  await openBlock(page, 'addFrameBlock()', 'frame-block'); await rpTab(page, 'design'); await raf(page);
  const hit = await mclick(page, `${POS} button[title^="Ignore Auto Layout"]`);
  expect(hit, '[전제] IAL 단추 마우스 누름').toBe(true);
  await expect.poll(() => page.evaluate(() => window.__gT.style.position === 'absolute' || window.__gT.dataset.overlayBlock === 'true' || !!window.OverlayFloat?.isFloat?.(window.__gT)), { message: '[전제] 프레임 떠 있음', timeout: 5000 }).toBe(true);
  await rpTab(page, 'design'); await raf(page);
  const r = await read(page, '#ss-align-group');
  expect.soft({ rows: r.rows, inner: r.inner }, '★T7 떠 있는 프레임 정렬 줄 하나 · inner 0').toEqual({ rows: 1, inner: 0 });
  expect.soft({ tg: r.tg, last: r.chainLast, dis: r.chainDis, why: r.chainTitle === WHY289 }, '★T7 토글 0 · 줄 = 자식 정렬 · 사슬 줄 끝 · 흐림+까닭(직속 글 0)').toEqual({ tg: false, last: true, dis: 'true', why: true });   // ★기대 바뀜(#289 지디 판 «#287 직계만» · 탑 261219 · s0fill 32c2d14a1 · 직속 글 0 = 사슬 닿을 글 없음)
});

/* T8 지디 OK 덧(261214) — 토글 유지: 48 Banner02 · 떠 있는 옛 그리드 29 / 토글 0: 자유배치 프레임 안의 프레임 · 슬라이드 칸 */
async function floatIt(page) {
  const hit = await mclick(page, `${POS} button[title^="Ignore Auto Layout"]`);
  expect(hit, '[전제] IAL 단추 마우스 누름').toBe(true);
  await expect.poll(() => page.evaluate(() => window.__gT.style.position === 'absolute' || window.__gT.dataset.overlayBlock === 'true' || !!window.OverlayFloat?.isFloat?.(window.__gT)), { message: '[전제] 떠 있음', timeout: 5000 }).toBe(true);
  await rpTab(page, 'design'); await raf(page);
}
const T8 = [
  /* ★탑 261214 — 48 = 앱 저장 픽스처(실앱채점2 · fixtures/hf48-before-ffb3db993.gdt.json 8244b604 · 0.9.14 저장 JSON)를 applyProjectData 로 연다 · 예비 길(updateFrameBlock frame_8) 걷음
     다시 열기 바이트는 ffb3 에서도 같지 않음(실앱채점2 실측) → 바이트 견줌 0 · 정렬 줄·inner·토글만 잼 */
  ['48 옛 Banner(픽스처 · 프레임 + data-banner-preset=frame_8)', async (p) => { await boot(p);
    const d = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'hf48-before-ffb3db993.gdt.json'), 'utf8'));
    await p.evaluate(async (d) => { document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(d); window.clearHistory?.(); window.__gT = document.getElementById('ss_bnte5_ow0aj1p'); window.buildLayerPanel?.(); }, d);
    expect(await p.evaluate(() => !!window.__gT?.matches('.frame-block[data-banner-preset="frame_8"]')), '[전제] 픽스처 열림 · .frame-block[data-banner-preset=frame_8]').toBe(true);
    await p.evaluate((js) => { window.deselectAll(); (0, eval)(js); }, press('window.__gT'));
    await expect.poll(() => p.evaluate(() => window.__gT.classList.contains('selected')), { message: '[전제] 배너 고름', timeout: 5000 }).toBe(true);
    await rpTab(p, 'design'); await raf(p); }, true],
  ['29 떠 있는 옛 그리드', async (p) => { await openBlock(p, 'addGridBlock()', 'grid-block'); await rpTab(p, 'design'); await raf(p); await floatIt(p); }, true],
  ['자유배치 프레임 안의 프레임', async (p) => { await boot(p);
    await p.evaluate(() => { window.addFrameBlock(); const fr = [...window.__sec.querySelectorAll('.frame-block')].pop(); fr.dataset.freeLayout = 'true'; fr.style.position = 'relative'; fr.style.height = '420px'; window.rebindAll?.();
      window.selectSection(window.__sec); window._activeFrame = null; window.addFrameBlock(); const inner = [...window.__sec.querySelectorAll('.frame-block')].filter((x) => x !== fr).pop(); let u = inner; const r = inner.closest('.row'); if (r && !r.contains(fr)) u = r; fr._acceptIntoFrame?.(u, null); window.__gT = inner; window.buildLayerPanel?.(); });
    expect(await p.evaluate(() => !!window.__gT.parentElement?.closest('.frame-block[data-free-layout="true"]')), '[전제] 자유배치 프레임 안').toBe(true);
    await p.evaluate(() => { window.deselectAll(); window.__gT._layerItem?.click(); });
    await expect.poll(() => p.evaluate(() => window.__gT.classList.contains('selected')), { message: '[전제] 안의 프레임 고름', timeout: 5000 }).toBe(true);
    await rpTab(p, 'design'); await raf(p); }, false],
  ['슬라이드 칸', async (p) => { await boot(p);
    await p.evaluate(() => { window.addSlideBlock(); const sb = [...window.__sec.querySelectorAll('.slide-block')].pop(); window.__gT = sb?.querySelector('[data-sld-cell="1"]'); });
    expect(await p.evaluate(() => !!window.__gT), '[전제] 슬라이드 칸 있음').toBe(true);
    await selectViaLayer(p, '슬라이드 칸');
    await rpTab(p, 'design').catch(() => {}); await raf(p); }, false],
];
for (const [n, open, keep] of T8) {
  test(`T8 ${n} — 토글 ${keep ? '유지' : '0 · 줄 있으면 사슬 산'}`, async ({ page }) => {
    await open(page);
    const r = await read(page, null);
    if (keep) {
      expect(r.pos, `[전제] ${n} Position 절`).toBe(true);
      /* ★0.9.17 19행 T8-POSHEAD-TOGGLE-TEST-01(f3) — 켬이면 «자식» 토글이 정렬 줄 끝 → Position 머리로 감(777a77a49 _panel-frame _posHeadAlignTarget · 9f34c463a chart.js POS_ALIGN 상자째)
         → read() 의 줄 안 tg 만으론 못 찾음. 토글 = 줄 또는 머리 · 숫자 기대(줄 1 · inner 0 · 토글 있음) 그대로 · 공용 read() 손 0(T2 등 «줄 끝 토글» 단언 그대로). */
      const TGV = `${POS} > .prop-sec-head [data-align-target-v="child"], ${POS} [data-float-align-row] [data-align-target-v="child"]`;
      const vis = (page) => page.evaluate(([POS, TGV]) => { const v = (e) => !!e && !!e.getClientRects().length, P = document.querySelector(POS), b = document.querySelector(TGV);
        return { tg: v(b), where: b ? (b.closest('.prop-sec-head') ? 'head' : 'row') : '', pressed: b?.getAttribute('aria-pressed') ?? null,
          child: P ? [...P.querySelectorAll('[data-float-align-row="child"]')].filter(v).length : 0 }; }, [POS, TGV]);
      const h0 = await vis(page);
      console.log(`T8 ${n} tg=${h0.where || 0} pressed=${h0.pressed} child=${h0.child}`);
      expect.soft({ rows: r.rows, inner: r.inner, tg: r.tg || h0.tg }, `★${n} T8 줄 하나 · inner 0 · 토글 있음(줄 또는 Position 머리)`).toEqual({ rows: 1, inner: 0, tg: true });
      /* 자리 가림(지디 270101 · 미카사 꼴) — 켬 전부 = 머리(777a77a49 옮김) · 끔 전부 = 줄 끝(옛 꼴) · 섞인 깃발 = 안 가림 */
      const fam = await page.evaluate(() => { const v = Object.values(globalThis.dstdApply?.FAMILY || {}); return v.length && v.every(Boolean) ? 'on' : v.some(Boolean) ? 'mix' : 'off'; });
      if (fam !== 'mix') expect(h0.where, `★${n} T8 토글 자리 = ${fam === 'on' ? '켬 → Position 머리' : '끔 → 정렬 줄 끝'}`).toBe(fam === 'on' ? 'head' : 'row');
      /* 죽은 단추 초 막기 — 진짜 마우스로 그 토글을 누르면 보이는 줄이 «자식» 줄로 바뀜 · 단추 눌림 true */
      expect(h0.child, `[전제] ${n} T8 누르기 전 자식 줄 0(처음 = 나)`).toBe(0);
      expect(await mclick(page, TGV), `[전제] ${n} T8 토글 진짜 누름`).toBe(true); await raf(page);
      const h1 = await vis(page);
      expect.soft({ child: h1.child, pressed: h1.pressed }, `★${n} T8 토글 누름 → 자식 줄 1 · 눌림 true(죽은 단추 0)`).toEqual({ child: 1, pressed: 'true' });
    } else {
      console.log(`T8 ${n} rows=${r.rows} inner=${r.inner} tg=${r.tg}`);
      expect.soft(r.tg, `★${n} T8 토글 0`).toBe(false);
      /* ★지디 판(탑 261214 · (나)) — 슬라이드 칸 = Position 절 없음(섹션과 같은 까닭) · Layout 정렬 줄 0.9.14 꼴 그대로 보임 · 사슬 덧 0 · 토글 0 → 진짜 누름 = 칸 값 바뀜(숨은 릴레이 합성 0) */
      if (n === '슬라이드 칸') {
        const vis = await page.evaluate(() => ['left', 'hcenter', 'right', 'top', 'vcenter', 'bottom'].map((k) => { const b = document.querySelector(`#panel-right #ss-align-${k}`); return !!b && b.getClientRects().length > 0; }));
        expect.soft(vis, '★슬라이드 칸 T8 Layout 정렬 줄(#ss-align-* 여섯) 보임').toEqual(Array(6).fill(true));
        expect.soft(r.rows, '★슬라이드 칸 T8 Position 정렬 줄 0(Position 절 없음 · 네갭 덧①)').toBe(0);
        const c0 = await blockState(page);
        expect(await mclick(page, '#panel-right #ss-align-right'), '[전제] 슬라이드 칸 #ss-align-right 진짜 누름').toBe(true); await raf(page);
        expect.soft(await blockState(page), '★슬라이드 칸 T8 진짜 누름 = 칸 값 바뀜').not.toBe(c0);
        return;
      }
      expect.soft(r.rows, `★${n} T8 정렬 줄 있음(빈 통과 0 · 네갭 ①)`).toBeGreaterThan(0);
      expect.soft({ rows: r.rows, inner: r.inner, last: r.chainLast, dis: r.chainDis, why: r.chainTitle === WHY289 }, `★${n} T8 줄 하나 = 자식 · 사슬 줄 끝 · 흐림+까닭(직속 글 0)`).toEqual({ rows: 1, inner: 0, last: true, dis: 'true', why: true })   // ★기대 바뀜(#289 지디 판 «#287 직계만» · 탑 261219 · s0fill 32c2d14a1 · 직속 글 0 = 사슬 닿을 글 없음);
    }
  });
}

/* B2 Banner 2(bn2_) = 핫픽스 밖 · 바뀜 0(지디 판 261214) — Position 정렬 줄 0 · 토글 0 · 사슬 0(옛 판과 같음 · 앞뒤 다 초 = 지킴) */
test('B2 Banner 2 — 정렬 줄·토글·사슬 0(핫픽스 밖 · 바뀜 0)', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => { window.addBanner02Block(); window.__gT = [...window.__sec.querySelectorAll('.banner02-block')].pop(); });
  expect(await page.evaluate(() => !!window.__gT), '[전제] Banner 2 생김').toBe(true);
  await selectViaLayer(page, 'Banner 2', 'block');
  await rpTab(page, 'design').catch(() => {}); await raf(page);
  const r = await page.evaluate(() => ({ rows: document.querySelectorAll('#panel-right [data-float-align-row]').length, tg: document.querySelectorAll('#panel-right [data-align-target]').length, chain: document.querySelectorAll('#panel-right [data-align-text-chain]').length }));
  expect.soft(r, '★B2 Banner 2 정렬 줄·토글·사슬 0(바뀜 0)').toEqual({ rows: 0, tg: 0, chain: 0 });
});
