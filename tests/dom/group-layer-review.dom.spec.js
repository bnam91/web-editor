/* group-layer-review — 76행 t13B-03 지디 리뷰(261126) 다섯 칸을 «진짜 ⌘G 그룹» 장면으로 잰다(가짜 dataset.group 장면 아님).
 * 장면: 섹션 › [자유 프레임 R › 그룹 G(K1·K2 를 레이어 줄 클릭 ＋ ⇧클릭 → ⌘G 로 묶음)] · 흐름 글자 TA·TB · 흐름 프레임 F(30° 회전 · rotMarginY) · 섹션 직속 스티커 ST(정본 dataset.x/y) → 저장→열기.
 *   V1 ① 스티커 ST 를 레이어로 G 에 = 부모 G · 화면 자리 그대로 · ⌘Z 한 번 = 섹션 옛 자리 · ⌘⇧Z = 그 자리 · 열기 뒤에도 그대로(정본째 옮김).
 *   V2 ② TA·TB 둘 다 골라(레이어 ⇧클릭) G 에 = 둘 다 화면 자리 그대로(뒤 것이 앞 것 높이만큼 안 어긋남).
 *   V3 ③ 흐름 글자 TA 를 G 에 = dataset.width 가 style 폭과 같다 · 열기 뒤 폭 그대로.  흐름 회전 프레임 F 를 G 에 = 회전 마진 걷힘 · 중심 화면 자리 그대로 · 열기 뒤 그대로.
 *   V4 ④ 섹션 직속 흐름 그룹(TA·TB ⌘G)에서 진입한 글자를 오른쪽으로 끌어도 그 그룹 폭·max-width 무변(섹션 밖으로 안 나감).
 *   V5 ⑤ G 를 고른 채 단추에 초점 · Enter = 단추 몫(선택은 G 그대로 · 자식으로 안 내려감).
 *   ── 리뷰2(지디 261126) ──
 *   V1b ① 그라데이션·줌·선 스티커·돌린 스티커 · R 이 섹션 아래 · 열기 뒤.   V3 전제 = F2 dataset.width 있음(없으면 그냥 통과하던 꼴 막음).
 *   V4 ② 흐름 그룹 = 아래로 높이만(끌기·레이어 넣기) · 폭·max-width·marginTop 무변 · 다음 흐름 블럭과 안 겹침 · 열기 뒤.
 *   V6 ① 진짜 레이어 줄 초점 Enter = 자식 · ⇧Enter = 부모(V5 단추 초점 Enter 는 그대로 막힘).   V7 ③ 반사 여백 margin-bottom 이 남는다.
 *   ④(프레임 ＋ 그 자식 같이 넣기)는 레이어 UI 로 못 만든다(머리 줄은 다중 끌기 명부 .layer-item.active 에 안 든다) — 걸러내기 한 줄만 · 시험 없음.
 *   ── 리뷰3 ── V8 A 음수 margin-top 흐름 그룹 넣기 · V9 E 흐름 그룹 위에서 넣기 = 안 잘림 · V10 F 돌린 흐름 그룹 회전 마진 · V11 B Enter 세 겹 · V12 ④ 조상·자식 같이.
 * 양성대조: 2300950b0(리뷰 전 판)의 js/panels/layer-panel-items.js·js/frame-geometry.js·js/editor.js 로 = V1·V2·V3·V4·V5 빨강 · 6b22d134c(리뷰2 전 판) 로 = V1b·V3·V4·V6·V7 빨강(같은 대본 · 커밋 본문). */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const FR = '.frame-block:not([data-text-frame])';
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const reopen = async (page) => { await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.buildLayerPanel?.(); }); await raf(page); };
const openRows = (page) => page.evaluate(() => document.querySelectorAll('#layer-panel-body .collapsed').forEach((el) => el.classList.remove('collapsed')));
const tagRow = (page, id, tag) => page.evaluate(({ id, tag }) => {
  document.getElementById(tag)?.removeAttribute('id');
  const it = [...document.querySelectorAll('#layer-panel-body .layer-item, #layer-panel-body .layer-row-group')].find((el) => el._dragTarget?.id === id);
  const row = it?.classList.contains('layer-row-group') ? it.querySelector(':scope > .layer-row-header') : it;
  if (row) row.id = tag; return !!row;
}, { id, tag });
async function clickRow(page, id, mod) {
  await openRows(page); expect(await tagRow(page, id, 'lpClick'), `[전제] ${id} 줄`).toBe(true);
  if (mod) await page.keyboard.down(mod);
  await page.locator('#lpClick').click({ position: { x: 40, y: 6 } });
  if (mod) await page.keyboard.up(mod);
  await raf(page);
}
async function dragRow(page, from, to) {
  await openRows(page);
  expect(await tagRow(page, from, 'lpFrom'), `[전제] ${from} 줄`).toBe(true);
  expect(await tagRow(page, to, 'lpTo'), `[전제] ${to} 줄`).toBe(true);
  await page.locator('#lpFrom').dragTo(page.locator('#lpTo'), { targetPosition: { x: 30, y: 2 } });
  await raf(page);
}
/* R 기준 화면 상자(중심) — 흐름 블럭이 빠져도 R 은 안 움직인다(R 이 위) */
const at = (page, id, base) => page.evaluate(({ id, base, FR }) => {
  const e = document.getElementById(id), r = e.getBoundingClientRect(), b = document.getElementById(base).getBoundingClientRect();
  return { par: e.parentElement?.closest(FR)?.id || e.parentElement?.id || null, cx: Math.round(r.left + r.width / 2 - b.left), cy: Math.round(r.top + r.height / 2 - b.top), w: Math.round(r.width), h: Math.round(r.height) };
}, { id, base, FR });
const near = (a, b, d = 2) => Math.abs(a - b) <= d;
const same = (a, b) => near(a.cx, b.cx) && near(a.cy, b.cy);

async function scene(page, { rLast = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1800 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async ({ FR, rLast }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.__sec = sec.id;
    const into = (par, sel, fn) => { window.deselectAll(); window.selectSection(sec); window._activeFrame = par ? document.getElementById(par) : null;
      const b = new Set(sec.querySelectorAll(sel)); fn(); const e = [...sec.querySelectorAll(sel)].find((x) => !b.has(x)); window.deselectAll(); window._activeFrame = null; return e; };
    const place = (el, l, t) => { el.style.left = l + 'px'; el.style.top = t + 'px'; el.dataset.offsetX = String(l); el.dataset.offsetY = String(t); };
    const R = into(null, FR, () => window.addFrameBlock()).id;
    window.updateFrameBlock(R, { width: 900, height: 500 });
    const K1 = into(R, FR, () => window.addFrameBlock()), K2 = into(R, FR, () => window.addFrameBlock());
    for (const [k, l] of [[K1, 40], [K2, 280]]) { window.updateFrameBlock(k.id, { width: 160, height: 100 }); place(k, l, 40); }
    window.selectSection(sec);
    const TA = into(null, '.text-block', () => window.addTextBlock('body'));
    const TB = into(null, '.text-block', () => window.addTextBlock('body'));
    const F = into(null, FR, () => window.addFrameBlock()); window.updateFrameBlock(F.id, { width: 200, height: 120, rotateDeg: 30 });
    window.applyFrameRotationMargin?.(F);
    const F2 = into(null, FR, () => window.addFrameBlock());   // 손 안 댄 흐름 프레임 — dataset.width 기본값(리뷰2 V3 전제)
    const S = into(null, '.shape-block', () => window.addShapeBlock('rectangle')); const SH = S.closest('.frame-block');
    SH.dataset.rfMarginY = '20'; SH.style.marginBottom = '20px';   // 반사 여백 꼴(effects-reflect _setHostMargin 이 거는 키·자리 그대로 · 리뷰2 ③)
    window.selectSection(sec); window.addStickerBlock({ count: '1', x: 600, y: 60 });
    const ST = sec.querySelector('.sticker-block');
    if (rLast) { const inner = sec.querySelector(':scope > .section-inner'); let u = document.getElementById(R); while (u.parentElement !== inner) u = u.parentElement; inner.appendChild(u); }
    window.deselectAll();
    const unit = (t) => t.closest('.frame-block[data-text-frame]') || t;
    return { R, K1: K1.id, K2: K2.id, TA: TA.id, TAU: unit(TA).id, TB: TB.id, TBU: unit(TB).id, F: F.id, F2: F2.id, SH: SH.id, ST: ST.id };
  }, { FR, rLast });
  await reopen(page);
  await page.evaluate(() => { window.applyZoom(60); window.clearHistory?.(); }); await waitZoomSettled(page, 60);
  await page.evaluate((R) => document.getElementById(R).scrollIntoView({ block: 'start' }), ids.R); await raf(page);
  // 진짜 ⌘G — 레이어 줄 클릭 ＋ ⇧클릭 → ⌘G
  await clickRow(page, ids.K1); await clickRow(page, ids.K2, 'Shift');
  await page.keyboard.press('Meta+g'); await raf(page);
  const G = await page.evaluate((K1) => document.getElementById(K1).parentElement.closest('.frame-block[data-group="true"]')?.id || null, ids.K1);
  expect(G, '[전제] ⌘G 로 진짜 그룹').not.toBe(null);
  await page.evaluate(() => { window.deselectAll(); window.buildLayerPanel?.(); window.clearHistory?.(); window.pushHistory?.('장면'); }); await raf(page);
  return { errs, G, ...ids };
}

test('V1 ① 스티커를 레이어로 그룹에 = 화면 자리 그대로 · 열기 뒤에도 · ⌘Z 한 번', async ({ page }) => {
  const s = await scene(page);
  const a0 = await at(page, s.ST, s.R);
  await dragRow(page, s.ST, s.K1);
  await expect.poll(async () => (await at(page, s.ST, s.R)).par, '부모 G').toBe(s.G);
  const a1 = await at(page, s.ST, s.R);
  expect(same(a1, a0), `화면 ${JSON.stringify(a0)} → ${JSON.stringify(a1)}`).toBe(true);
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => { const a = await at(page, s.ST, s.R); return [a.par !== s.G, same(a, a0)]; }, '⌘Z 한 번 = 섹션 옛 자리').toEqual([true, true]);
  await page.keyboard.press('Meta+Shift+z');
  await expect.poll(async () => { const a = await at(page, s.ST, s.R); return [a.par, same(a, a0)]; }, '⌘⇧Z = 그룹 안 같은 자리').toEqual([s.G, true]);
  await reopen(page);
  const a2 = await at(page, s.ST, s.R);
  expect([a2.par, same(a2, a0)], `열기 뒤 ${JSON.stringify(a2)}`).toEqual([s.G, true]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('V2 ② 흐름 글자 둘을 함께 그룹에 = 둘 다 화면 자리 그대로', async ({ page }) => {
  const s = await scene(page);
  const a0 = await at(page, s.TAU, s.R), b0 = await at(page, s.TBU, s.R);
  await clickRow(page, s.TAU); await clickRow(page, s.TBU, 'Shift');
  await dragRow(page, s.TAU, s.K1);
  await expect.poll(async () => [(await at(page, s.TAU, s.R)).par, (await at(page, s.TBU, s.R)).par], '둘 다 G').toEqual([s.G, s.G]);
  const a1 = await at(page, s.TAU, s.R), b1 = await at(page, s.TBU, s.R);
  expect([same(a1, a0), same(b1, b0)], `TA ${JSON.stringify(a0)}→${JSON.stringify(a1)} · TB ${JSON.stringify(b0)}→${JSON.stringify(b1)}`).toEqual([true, true]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('V3 ③ 흐름 글자·회전 프레임을 그룹에 = 폭 정본·회전 마진 · 열기 뒤 그대로', async ({ page }) => {
  const s = await scene(page);
  expect(await page.evaluate((F) => document.getElementById(F).dataset.rotMarginY != null, s.F), '[전제] F 회전 마진').toBe(true);
  const dw0 = await page.evaluate((id) => document.getElementById(id).dataset.width ?? null, s.F2);
  expect(dw0, '[전제] 흐름 프레임 F2 에 dataset.width(정본)가 있다').not.toBe(null);
  const t0 = await at(page, s.TAU, s.R), q0 = await at(page, s.F2, s.R);
  await dragRow(page, s.F2, s.K1);
  await expect.poll(async () => (await at(page, s.F2, s.R)).par).toBe(s.G);
  const ds = await page.evaluate((id) => { const e = document.getElementById(id); return { sw: e.style.width, dw: e.dataset.width ?? null, ow: e.offsetWidth }; }, s.F2);
  expect([ds.dw + 'px', ds.ow + 'px'], `F2 dataset.width ${dw0} → ${ds.dw} · style ${ds.sw}`).toEqual([ds.sw, ds.sw]);
  await dragRow(page, s.TAU, s.K1);
  await expect.poll(async () => (await at(page, s.TAU, s.R)).par).toBe(s.G);
  const f0 = await at(page, s.F, s.R);
  await dragRow(page, s.F, s.K1);
  await expect.poll(async () => (await at(page, s.F, s.R)).par).toBe(s.G);
  const f1 = await at(page, s.F, s.R);
  const fm = await page.evaluate((F) => { const e = document.getElementById(F); return { mt: e.style.marginTop || '', rm: e.dataset.rotMarginY ?? null }; }, s.F);
  expect([same(f1, f0), fm.rm, parseFloat(fm.mt) || 0], `F ${JSON.stringify(f0)}→${JSON.stringify(f1)} · ${JSON.stringify(fm)}`).toEqual([true, null, 0]);
  await reopen(page);
  const t2 = await at(page, s.TAU, s.R), f2 = await at(page, s.F, s.R), q2 = await at(page, s.F2, s.R);
  expect([same(t2, t0), near(t2.w, t0.w), same(f2, f0), same(q2, q0), near(q2.w, q0.w)], `열기 뒤 TA ${JSON.stringify(t2)} · F ${JSON.stringify(f2)} · F2 ${JSON.stringify(q0)}→${JSON.stringify(q2)}`).toEqual([true, true, true, true, true]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('V4 ④ 섹션 직속 흐름 그룹 = 아래로 높이만 큰다(끌기·레이어 넣기) · 폭 무변 · 다음 블럭과 안 겹침 · 열기 뒤 그대로', async ({ page }) => {
  const s = await scene(page);
  await clickRow(page, s.TAU); await clickRow(page, s.TBU, 'Shift');
  await page.keyboard.press('Meta+g'); await raf(page);
  const FG = await page.evaluate((id) => { const g = document.getElementById(id).parentElement.closest('.frame-block[data-group="true"]'); return g && getComputedStyle(g).position !== 'absolute' ? g.id : null; }, s.TAU);
  expect(FG, '[전제] 흐름 그룹').not.toBe(null);
  const box = (id) => page.evaluate((id) => { const g = document.getElementById(id), r = g.getBoundingClientRect(); return { sw: g.style.width, mw: g.style.maxWidth, w: g.offsetWidth, h: g.offsetHeight, b: r.bottom, mt: g.style.marginTop || '' }; }, id);
  const nextTop = (id) => page.evaluate((id) => { let u = document.getElementById(id); const inner = u.closest('.section-inner'); while (u.parentElement !== inner) u = u.parentElement; const n = u.nextElementSibling; return n ? n.getBoundingClientRect().top : null; }, id);
  const g0 = await box(FG);
  await page.evaluate(() => window.deselectAll());
  const t = await at(page, s.TA, s.R), rb = await page.evaluate((R) => document.getElementById(R).getBoundingClientRect().toJSON(), s.R);
  const x = rb.left + t.cx, y = rb.top + t.cy;
  for (let i = 0; i < 3 && !(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.TA)); i++) { await page.mouse.dblclick(x, y); await raf(page); }
  expect(await page.evaluate((id) => document.getElementById(id).classList.contains('selected'), s.TA), '[전제] 진입 ＋ 글자').toBe(true);
  await page.mouse.move(x, y); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(x + 20 * i, y + 8 * i); await raf(page); }
  await page.mouse.up(); await raf(page);
  const g1 = await box(FG), tu = await page.evaluate((id) => { const e = document.getElementById(id); return { top: parseFloat(e.style.top) || 0, h: e.offsetHeight, par: e.parentElement.id }; }, s.TAU);
  expect(tu.par, '[전제] 글자는 그룹 안').toBe(FG);
  expect([g1.sw, g1.mw, g1.w, g1.mt], '폭·max-width·marginTop 무변').toEqual([g0.sw, g0.mw, g0.w, g0.mt]);
  expect(g1.h >= tu.top + tu.h, `높이 ${g0.h} → ${g1.h} ⊇ 글자 ${tu.top}+${tu.h}`).toBe(true);
  const n1 = await nextTop(FG);
  expect(n1 === null || n1 >= g1.b - 1, `다음 흐름 블럭 top ${n1} ≥ 그룹 bottom ${g1.b}`).toBe(true);
  // 레이어로 아래 블럭(F) 넣기 = 높이가 F 를 덮게
  await dragRow(page, s.F, s.TBU);
  await expect.poll(async () => (await at(page, s.F, s.R)).par).toBe(FG);
  const g2 = await box(FG), fb = await page.evaluate((id) => { const e = document.getElementById(id); return { top: parseFloat(e.style.top) || 0, h: e.offsetHeight }; }, s.F);
  expect([g2.sw, g2.w, g2.h >= fb.top + fb.h - 1], `레이어 넣기 뒤 폭 그대로 · 높이 ${g2.h} ⊇ F ${fb.top}+${fb.h}`).toEqual([g0.sw, g0.w, true]);
  const b2 = await box(FG);
  await reopen(page);
  const b3 = await box(FG);
  expect([b3.sw, b3.w, b3.h], '열기 뒤 그대로').toEqual([b2.sw, b2.w, b2.h]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('V5 ⑤ 그룹을 고른 채 단추 초점 Enter = 단추 몫(선택 그대로)', async ({ page }) => {
  const s = await scene(page);
  await clickRow(page, s.G);
  const picked = () => page.evaluate(() => { const a = [...document.querySelectorAll('#canvas .selected')]; return a.filter((x) => !a.some((y) => y !== x && x.contains(y))).map((e) => e.id).sort(); });
  await expect.poll(picked, '[전제] G 만').toEqual([s.G]);
  await page.evaluate(() => { const b = document.createElement('button'); b.id = 'zzBtn'; b.textContent = 'x'; b.onclick = () => { window.__btn = (window.__btn || 0) + 1; }; document.body.appendChild(b); b.focus(); });
  await page.keyboard.press('Enter'); await raf(page);
  expect([await picked(), await page.evaluate(() => window.__btn || 0)], '선택 G 그대로 · 단추 눌림').toEqual([[s.G], 1]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('V1b ① 그라데이션·줌·선 스티커·돌린 스티커(dataset.x/y) — R 이 섹션 아래일 때도 화면 자리 그대로 · 열기 뒤 그대로', async ({ page }) => {
  const s = await scene(page, { rLast: true });
  const made = await page.evaluate(() => {
    const sec = document.getElementById(window.__sec), out = {};
    const mk = (k, fn) => { window.deselectAll(); window.selectSection(sec); const b = new Set(sec.querySelectorAll('[id]')); fn(); const e = [...sec.querySelectorAll('[data-x][data-y]')].find((x) => !b.has(x)); window.deselectAll(); out[k] = e?.id || null; return e; };
    mk('GR', () => window.addGradientBlock({ x: 520, y: 40 }));
    mk('ZM', () => window.addZoomBlock({ x: 300, y: 40 }));
    mk('LN', () => window.addStickerBlock({ shape: 'arrow' }));
    const rs = mk('RS', () => window.addStickerBlock({ count: '2', x: 700, y: 120 }));
    if (rs) { rs.dataset.rotation = '35'; window.renderStickerBlock?.(rs); }
    window.buildLayerPanel?.(); return out;
  });
  expect(Object.values(made).every(Boolean), `[전제] 넷 다 만듦 ${JSON.stringify(made)}`).toBe(true);
  const before = {};
  for (const [k, id] of Object.entries(made)) before[k] = await at(page, id, s.R);
  for (const [k, id] of Object.entries(made)) {
    await dragRow(page, id, s.K1);
    await expect.poll(async () => (await at(page, id, s.R)).par, `${k} 부모 G`).toBe(s.G);
    const a = await at(page, id, s.R);
    expect(same(a, before[k]), `${k} ${JSON.stringify(before[k])} → ${JSON.stringify(a)}`).toBe(true);
  }
  await reopen(page);
  for (const [k, id] of Object.entries(made)) {
    const a = await at(page, id, s.R);
    expect([a.par, same(a, before[k])], `열기 뒤 ${k} ${JSON.stringify(before[k])} → ${JSON.stringify(a)}`).toEqual([s.G, true]);
  }
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('V6 ① 레이어 줄 초점 Enter = 그 줄 그룹의 자식 · 자식 줄 초점 ⇧Enter = 그룹', async ({ page }) => {
  const s = await scene(page);
  const picked = () => page.evaluate(() => { const a = [...document.querySelectorAll('#canvas .selected')]; return a.filter((x) => !a.some((y) => y !== x && x.contains(y))).map((e) => e.id).sort(); });
  await clickRow(page, s.G);
  await expect.poll(picked, '[전제] G 만').toEqual([s.G]);
  expect(await page.evaluate(() => document.activeElement?.id), '[전제] 초점 = G 레이어 줄').toBe('lpClick');
  await page.keyboard.press('Enter'); await raf(page);
  expect(await picked(), 'Enter = 자식 K1·K2').toEqual([s.K1, s.K2].sort());
  await clickRow(page, s.K1);
  await expect.poll(picked, '[전제] K1 만').toEqual([s.K1]);
  expect(await page.evaluate(() => document.activeElement?.id), '[전제] 초점 = K1 레이어 줄').toBe('lpClick');
  await page.keyboard.press('Shift+Enter'); await raf(page);
  expect(await picked(), '⇧Enter = 그룹').toEqual([s.G]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('V7 ③ 반사 여백(rfMarginY) 걸린 도형 래퍼를 그룹에 = margin-bottom 그대로(DOM = dataset)', async ({ page }) => {
  const s = await scene(page);
  await dragRow(page, s.SH, s.K1);
  await expect.poll(async () => (await at(page, s.SH, s.R)).par).toBe(s.G);
  const m = await page.evaluate((id) => { const e = document.getElementById(id); return [e.dataset.rfMarginY ?? null, e.style.marginBottom]; }, s.SH);
  expect(m, 'dataset.rfMarginY 와 margin-bottom 이 같다').toEqual(['20', '20px']);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

/* ── 리뷰3(지디 261126) — A·B·E·F·④ ── */
async function flowGroup(page, s) {   // TA·TB 를 레이어 줄로 골라 ⌘G = 섹션 직속 흐름 그룹
  await clickRow(page, s.TAU); await clickRow(page, s.TBU, 'Shift');
  await page.keyboard.press('Meta+g'); await raf(page);
  const FG = await page.evaluate((id) => { const g = document.getElementById(id).parentElement.closest('.frame-block[data-group="true"]'); return g && getComputedStyle(g).position !== 'absolute' ? g.id : null; }, s.TAU);
  expect(FG, '[전제] 흐름 그룹').not.toBe(null);
  await page.evaluate(() => { window.deselectAll(); window.buildLayerPanel?.(); }); await raf(page);
  return FG;
}

test('V8 A 음수 margin-top 흐름 그룹을 다른 그룹에 = 화면 자리 그대로 · 열기 뒤 그대로', async ({ page }) => {
  const s = await scene(page);
  const FG = await flowGroup(page, s);
  /* block-factory.js t5-08 «흐름 블럭 + 위에 떠 있던 것» ⌘G 가 남기는 꼴(marginTop = −dy) — 그 값을 직접 건다 */
  await page.evaluate((id) => { document.getElementById(id).style.marginTop = '-30px'; }, FG); await raf(page);
  const a0 = await at(page, FG, s.R);
  await dragRow(page, FG, s.K1);
  await expect.poll(async () => (await at(page, FG, s.R)).par, '부모 G').toBe(s.G);
  const a1 = await at(page, FG, s.R);
  expect(same(a1, a0), `${JSON.stringify(a0)} → ${JSON.stringify(a1)}`).toBe(true);
  await reopen(page);
  const a2 = await at(page, FG, s.R);
  expect([a2.par, same(a2, a0)], `열기 뒤 ${JSON.stringify(a2)}`).toEqual([s.G, true]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('V9 E 흐름 그룹 «위»에서 레이어로 끌어온 블럭 = 그룹 안에 보인다(잘림 0)', async ({ page }) => {
  const s = await scene(page);
  const FG = await flowGroup(page, s);
  await dragRow(page, s.K2, s.TBU);   // K2 는 R 안(흐름 그룹 위쪽)
  await expect.poll(async () => (await at(page, s.K2, s.R)).par, '부모 FG').toBe(FG);
  const r = await page.evaluate(({ K, G }) => { const k = document.getElementById(K).getBoundingClientRect(), g = document.getElementById(G).getBoundingClientRect(); return { inside: k.top >= g.top - 1 && k.bottom <= g.bottom + 1 && k.left >= g.left - 1 && k.right <= g.right + 1, top: parseFloat(document.getElementById(K).style.top) }; }, { K: s.K2, G: FG });
  expect(r, '그룹 상자 안 · top ≥ 0').toEqual({ inside: true, top: Math.max(0, r.top) });
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('V10 F 돌린 흐름 그룹이 아래로 커지면 회전 보정 마진도 다시 잰다', async ({ page }) => {
  const s = await scene(page);
  const FG = await flowGroup(page, s);
  await page.evaluate((id) => { window.updateFrameBlock(id, { rotateDeg: 20 }); window.applyFrameRotationMargin?.(document.getElementById(id)); window.buildLayerPanel?.(); }, FG); await raf(page);
  const m0 = await page.evaluate((id) => { const g = document.getElementById(id); return { rm: parseFloat(g.dataset.rotMarginY) || 0, h: g.offsetHeight }; }, FG);
  expect(m0.rm > 0, '[전제] 회전 마진').toBe(true);
  await dragRow(page, s.F, s.TBU);   // F(흐름 · 아래)를 넣어 높이를 키운다
  await expect.poll(async () => (await at(page, s.F, s.R)).par).toBe(FG);
  const m1 = await page.evaluate((id) => { const g = document.getElementById(id); return { rm: parseFloat(g.dataset.rotMarginY) || 0, h: g.offsetHeight, mt: parseFloat(g.style.marginTop) || 0 }; }, FG);
  const want = await page.evaluate((id) => { const g = document.getElementById(id), d = 20 * Math.PI / 180; return Math.round(Math.max(0, (Math.abs(g.offsetWidth * Math.sin(d)) + Math.abs(g.offsetHeight * Math.cos(d)) - g.offsetHeight) / 2)); }, FG);
  expect([m1.h > m0.h, Math.abs(m1.rm - want) <= 1, m1.mt === m1.rm], `높이 ${m0.h}→${m1.h} · 회전 마진 ${m0.rm}→${m1.rm}(기대 ${want}) · margin-top ${m1.mt}`).toEqual([true, true, true]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('V11 B 레이어 줄 초점에서 Enter 세 번 = 세 겹 내려간다(R → G → K1·K2 → K1 안)', async ({ page }) => {
  const s = await scene(page);
  const X = await page.evaluate((K1) => { const sec = document.getElementById(window.__sec); window.deselectAll(); window.selectSection(sec); window._activeFrame = document.getElementById(K1);
    const b = new Set(sec.querySelectorAll('.text-block')); window.addTextBlock('body'); const t = [...sec.querySelectorAll('.text-block')].find((x) => !b.has(x)); window.deselectAll(); window._activeFrame = null; window.buildLayerPanel?.();
    return t && t.closest('.frame-block[data-text-frame]')?.parentElement?.id === K1 ? t.id : null; }, s.K1);
  expect(X, '[전제] K1 안 글자').not.toBe(null);
  const picked = () => page.evaluate(() => { const a = [...document.querySelectorAll('#canvas .selected')]; return a.filter((x) => !a.some((y) => y !== x && x.contains(y))).map((e) => e.id).sort(); });
  await clickRow(page, s.R);
  await expect.poll(picked, '[전제] R').toEqual([s.R]);
  const seen = [];
  for (let i = 0; i < 3; i++) { await page.keyboard.press('Enter'); await raf(page); seen.push(await picked()); }
  expect(seen).toEqual([[s.G], [s.K1, s.K2].sort(), [X]]);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('V12 ④ 프레임과 그 자식이 같이 골라진 채 그룹에 = 자식은 프레임 안 그대로', async ({ page }) => {
  const s = await scene(page);
  const C = await page.evaluate((F2) => { const sec = document.getElementById(window.__sec); window.deselectAll(); window.selectSection(sec); window._activeFrame = document.getElementById(F2);
    const b = new Set(sec.querySelectorAll('.text-block')); window.addTextBlock('body'); const t = [...sec.querySelectorAll('.text-block')].find((x) => !b.has(x)); window.deselectAll(); window._activeFrame = null; window.buildLayerPanel?.();
    const u = t?.closest('.frame-block[data-text-frame]'); return u && u.parentElement.id === F2 ? u.id : null; }, s.F2);
  expect(C, '[전제] F2 안 글자').not.toBe(null);
  /* 레이어 UI 로는 머리 줄 ＋ 그 자식 줄을 같이 끌 수 없다(머리 줄은 .layer-item.active 명부 밖) — 그 명부를 직접 세운다(선택 세우기 · 리뷰3 «evaluate 로라도») */
  await openRows(page);
  expect(await tagRow(page, s.F2, 'lpFrom'), '[전제] F2 줄').toBe(true);
  expect(await tagRow(page, s.K1, 'lpTo'), '[전제] K1 줄').toBe(true);
  await page.evaluate(({ F2, C }) => { const f = document.getElementById('lpFrom'); f.addEventListener('dragstart', () => { window.layerMultiDragTargets = [document.getElementById(F2), document.getElementById(C)]; }); }, { F2: s.F2, C });
  await page.locator('#lpFrom').dragTo(page.locator('#lpTo'), { targetPosition: { x: 30, y: 2 } }); await raf(page);
  await expect.poll(async () => (await at(page, s.F2, s.R)).par, 'F2 → G').toBe(s.G);
  expect(await page.evaluate((C) => document.getElementById(C).parentElement.id, C), '자식은 F2 안').toBe(s.F2);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

/* ── 리뷰3 ④(현빈 13:39 «피그마/FigCraft 기준») — 자르는 프레임은 스크롤되지 않는다(FigCraft crates/doc/src/node.rs:492-494 clip 만 · 스크롤은 present 전용 proto.rs:828-834) ── */
test('V13 ④ 자르는 프레임 R 밖으로 나간 자식을 scrollIntoView·끌기 해도 R.scrollLeft 0 · 화면 자리 = 저장 좌표', async ({ page }) => {
  const s = await scene(page);
  await page.evaluate((K2) => { const k = document.getElementById(K2); k.style.left = '820px'; k.dataset.offsetX = '820'; }, s.K2);   // R(900) 오른쪽 밖으로 넘침(그룹 G 도 따라 넘침)
  await page.evaluate(({ G, K2 }) => { document.getElementById(G).style.width = '1100px'; document.getElementById(G).style.maxWidth = 'none'; document.getElementById(K2).scrollIntoView({ block: 'center', inline: 'center' }); }, s); await raf(page);
  const sc = await page.evaluate(({ R, G, K2 }) => { const r = document.getElementById(R), g = document.getElementById(G), k = document.getElementById(K2), z = parseFloat(document.getElementById('canvas-scaler').style.transform.match(/scale\(([^)]+)\)/)[1]);
    return { sl: r.scrollLeft, st: r.scrollTop, dx: Math.round((k.getBoundingClientRect().left - r.getBoundingClientRect().left) / z - r.clientLeft), want: (parseFloat(g.style.left) || 0) + (parseFloat(k.style.left) || 0) + g.clientLeft, ov: getComputedStyle(r).overflowX }; }, s);
  expect([sc.sl, sc.st, Math.abs(sc.dx - sc.want) <= 1], `R scroll ${sc.sl},${sc.st} · K2 R 기준 ${sc.dx} vs 저장 ${sc.want} · overflow ${sc.ov}`).toEqual([0, 0, true]);
  /* 옛 저장본 꼴 — 인라인 overflow:hidden 프레임도 되돌아간다 */
  await page.evaluate(({ R, K2 }) => { document.getElementById(R).style.overflow = 'hidden'; document.getElementById(R).scrollLeft = 150; document.getElementById(K2).scrollIntoView({ inline: 'center' }); }, s);
  await expect.poll(() => page.evaluate((R) => document.getElementById(R).scrollLeft, s.R), '인라인 hidden 도 scrollLeft 0').toBe(0);
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});

test('V14 ④ [지킴] 내용 자르기 끔 프레임 = 넘친 자식 보임(손 0) · HTML 내보내기 = 켬은 잘림·끔은 보임', async ({ page }) => {
  const s = await scene(page);
  const ids = await page.evaluate(({ R, F2 }) => {
    const r = document.getElementById(R), f = document.getElementById(F2);
    f.dataset.clipContent = 'false';
    window.updateFrameBlock(F2, { width: 300 });   // 가운데 놓인 좁은 프레임 — 왼쪽 밖 40px 이 섹션 안(다른 그릇에 안 잘리게)
    const mk = (host, id) => { const d = document.createElement('div'); d.id = id; d.style.cssText = 'position:absolute;left:-40px;top:10px;width:30px;height:30px;background:#f00;pointer-events:auto !important';   /* 덮개(B안 · 안 고른 프레임 자손 none)를 이겨야 맞춤으로 «보임»을 잰다 */ host.appendChild(d); return id; };
    if (getComputedStyle(f).position === 'static') f.style.position = 'relative';
    return { inR: mk(r, 'zzOutR'), inF: mk(f, 'zzOutF') };
  }, s);
  const hit = (pg, id) => pg.evaluate((id) => { const e = document.getElementById(id); if (!e) return 'gone'; const b = e.getBoundingClientRect(); return document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)?.id === id; }, id);
  expect([await hit(page, ids.inR), await hit(page, ids.inF), await page.evaluate((R) => getComputedStyle(document.getElementById(R)).overflow, s.R), await page.evaluate((F2) => getComputedStyle(document.getElementById(F2)).overflowX, s.F2)], '캔버스: 켬(R) 잘림 · 끔(F2) 보임 · 켬 = clip · 끔 = visible').toEqual([false, true, 'clip', 'visible']);
  const html = await page.evaluate(async () => {
    const oc = URL.createObjectURL, ok = HTMLAnchorElement.prototype.click; let cap = null;
    URL.createObjectURL = (b) => { cap = b; return 'blob:t13b'; }; HTMLAnchorElement.prototype.click = function () {};
    try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); }   /* HTML 내보내기 = 관리자만(100 HTML-EXPORT-ADMIN-ONLY-01) — ial-a X1 과 같은 꼴 · 옛 V14 는 관리자를 안 켜 cap null */ finally { URL.createObjectURL = oc; HTMLAnchorElement.prototype.click = ok; }
    return cap ? await cap.text() : null;
  });
  expect(html, '[전제] HTML 내보내기').not.toBe(null);
  const ex = await page.context().newPage();
  await ex.setViewportSize({ width: 1500, height: 1800 });
  await ex.setContent(html, { waitUntil: 'load' });
  await ex.evaluate((id) => document.getElementById(id)?.scrollIntoView({ block: 'center' }), ids.inF);
  expect([await hit(ex, ids.inR), await hit(ex, ids.inF)], '내보낸 HTML: 켬 잘림 · 끔 보임').toEqual([false, true]);
  await ex.close();
  expect(s.errs, s.errs.join(' | ')).toEqual([]);
});
