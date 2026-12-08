/* ial-shared-234.dom.spec.js — 0.9.13 234 IAL 모든 블럭 · 공용 부품 물음 넷(대성 ial-d · 묶음 A·B·C · 탑 실측 261126) — overlay-float.js · export-figma-json.js
 *   S1 배율 전이 «도중» 띄워도 자리 그대로 — 옛: enterFloat 이 _zoom()(목표값)으로 나눠 100→60 직후 표 블럭 dx 21 · dy 177 점프(전이 끝난 뒤 0)
 *   S2 켬→끔 = 처음 바이트 — 옛: exitFloat 이 인라인 position(relative)을 '' 로 · 흐름 때 offsetX/Y(조커 0)를 지움(quote·coupon·mockup·joker)
 *   S3 흐름에서 translate 로 옮겨진 블럭을 띄워도 보이는 자리 그대로 — 옛: rect(이동 포함)로 left/top 을 굳히고 transform 이 남아 이동이 두 번
 *   S4 떠 있는 qa 블럭(admin 체크리스트 · 내용 아님)도 Figma JSON 에 안 실림 — 옛: 떠 있는 갈래가 _TRAVERSE_SKIP 제외를 안 봄
 * 빨강 기대: 885677bf2 = S1 · S2(quote·coupon·mockup·joker) · S3 · S4 빨강 / S2 table(음성대조) 초록. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function make(page, fn) {
  return page.evaluate(async (fn) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    window.addTextBlock?.('h2'); window.deselectAll(); window.selectSection(sec);
    const before = new Set(c.querySelectorAll('*')); const res = window[fn](); if (res && res.then) await res;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const fr = [...c.querySelectorAll('[class*="-block"]')].filter((e) => !before.has(e) && !e.classList.contains('section-block'));
    const b = fr.filter((e) => !fr.some((o) => o !== e && o.contains(e)))[0]; if (!b.id) b.id = 'shB'; window.deselectAll(); return b.id;
  }, fn);
}
const model = (page, id) => page.evaluate((id) => { const b = document.getElementById(id); const pos = window.OverlayFloat.posElOf(b); const sec = pos.closest('.section-block');
  const k = sec.getBoundingClientRect().width / sec.offsetWidth; const s = sec.getBoundingClientRect(), e = pos.getBoundingClientRect();
  return { x: (e.left - s.left) / k, y: (e.top - s.top) / k, w: e.width / k }; }, id);

test('S1 배율 전이 도중(100→60 직후) 띄워도 자리·폭 그대로', async ({ page }) => {
  const errs = await bootApp(page);
  const id = await make(page, 'addTableBlock');
  await page.evaluate(() => window.applyZoom(100));
  await expect.poll(() => page.evaluate(() => { const s = document.querySelector('#canvas .section-block'); return +(s.getBoundingClientRect().width / s.offsetWidth).toFixed(2); })).toBe(1);
  const a = await page.evaluate((id) => { window.applyZoom(60); const b = document.getElementById(id); const pos = window.OverlayFloat.posElOf(b); const sec = pos.closest('.section-block');
    const k = sec.getBoundingClientRect().width / sec.offsetWidth, s = sec.getBoundingClientRect(), e = pos.getBoundingClientRect();
    const r = { x: (e.left - s.left) / k, y: (e.top - s.top) / k, w: e.width / k, k }; window.OverlayFloat.enterFloat(pos); return r; }, id);
  expect(a.k, '[전제] 잴 때 아직 전이 전(화면 배율 ≠ 목표 0.6)').not.toBeCloseTo(0.6, 2);
  await expect.poll(() => page.evaluate(() => { const s = document.querySelector('#canvas .section-block'); return +(s.getBoundingClientRect().width / s.offsetWidth).toFixed(2); })).toBe(0.6);
  const b = await model(page, id);
  expect(Math.abs(b.x - a.x), `★dx ${(b.x - a.x).toFixed(1)}`).toBeLessThanOrEqual(1);
  expect(Math.abs(b.y - a.y), `★dy ${(b.y - a.y).toFixed(1)}`).toBeLessThanOrEqual(1);
  expect(Math.abs(b.w - a.w), '폭 그대로').toBeLessThanOrEqual(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

for (const fn of ['addTableBlock', 'addQuoteBlock', 'addCouponBlock', 'addMockupBlock', 'addJokerBlock']) {
  test(`S2 켬→끔 = 처음 바이트(style·dataset·부모) — ${fn}${fn === 'addTableBlock' ? ' [음성대조]' : ''}`, async ({ page }) => {
    const errs = await bootApp(page);
    const id = await make(page, fn);
    const r = await page.evaluate(async (id) => {
      const b = document.getElementById(id); const pos = window.OverlayFloat.posElOf(b);
      const snap = () => JSON.stringify({ style: pos.getAttribute('style') || '', ds: { ...pos.dataset }, parent: pos.parentElement === null ? null : pos.parentElement.className, next: pos.nextElementSibling?.id || null });
      const a = snap(); window.OverlayFloat.enterFloat(pos); await new Promise((r) => setTimeout(r, 50));
      const floated = pos.dataset.overlayBlock === 'true';
      window.OverlayFloat.exitFloat(pos); await new Promise((r) => setTimeout(r, 50));
      return { a, c: snap(), floated };
    }, id);
    expect(r.floated, '[전제] 떴다').toBe(true);
    expect(r.c, '★끈 뒤 바이트 = 처음').toBe(r.a);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('S3 흐름에서 translate(30px,20px) 로 옮긴 블럭을 띄워도 보이는 자리 그대로(이동 두 번 아님)', async ({ page }) => {
  const errs = await bootApp(page);
  const id = await make(page, 'addCouponBlock');
  await page.evaluate((id) => { window.applyZoom(100); const pos = window.OverlayFloat.posElOf(document.getElementById(id)); pos.style.transform = 'translate(30px, 20px)'; }, id);
  await page.waitForFunction(() => { const s = document.querySelector('#canvas .section-block'); return Math.abs(s.getBoundingClientRect().width / s.offsetWidth - 1) < 0.01; });
  const a = await model(page, id);
  await page.evaluate((id) => window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(document.getElementById(id))), id);
  const b = await model(page, id);
  expect(Math.abs(b.x - a.x), `★dx ${(b.x - a.x).toFixed(1)}`).toBeLessThanOrEqual(1);
  expect(Math.abs(b.y - a.y), `★dy ${(b.y - a.y).toFixed(1)}`).toBeLessThanOrEqual(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('S4 떠 있는 qa 블럭 = Figma JSON 에 안 실림(흐름 qa 와 같음) · 떠 있는 표는 실림(양성대조)', async ({ page }) => {
  const errs = await bootApp(page);
  const qa = await make(page, 'addQABlock');
  await page.evaluate((id) => window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(document.getElementById(id))), qa);
  const j1 = await page.evaluate(() => JSON.stringify(window.buildFigmaExportJSON()));
  expect(j1.length, '[전제] JSON 이 나왔다').toBeGreaterThan(50);
  expect(j1.includes(`"${qa}"`), `★떠 있는 qa(${qa})가 Figma JSON 에 실렸다`).toBe(false);
  const tbl = await page.evaluate(async () => { const sec = document.querySelector('#canvas .section-block'); window.deselectAll(); window.selectSection(sec);
    const before = new Set(document.querySelectorAll('.table-block')); window.addTableBlock(); await new Promise((r) => requestAnimationFrame(r));
    const t = [...document.querySelectorAll('.table-block')].find((x) => !before.has(x)); t.id = t.id || 'shT'; window.OverlayFloat.enterFloat(window.OverlayFloat.posElOf(t)); return t.id; });
  const j2 = await page.evaluate(() => JSON.stringify(window.buildFigmaExportJSON()));
  expect(j2.includes(`"${tbl}"`) && /"floating":true/.test(j2), `[양성대조] 떠 있는 표(${tbl})는 floating 으로 실린다`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* S5 미카사 Q-234(train/0913-i f0e9b5a32 · 배율 40%) — 떠 있는 이너카드 «뒤에» 캔버스 카드를 IAL 켬 → ⌘Z 한 걸음(캔버스만 되돌림)
 *   = 이너카드 폭·style.width 그대로여야 · 옛: 스냅숏 복원 뒤 다시 렌더(renderInnerCard cssText width:100%) → keepFreePos 가 폭을 안 되살려 716 → 860
 * 빨강 기대: 8507e78d2 = S5 빨강. */
test('S5 떠 있는 이너카드 뒤 다른 블럭(캔버스) IAL 켬 → ⌘Z 한 걸음 = 이너카드 폭·style 그대로', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const mk = async (fn) => { const before = new Set(c.querySelectorAll('*')); const r = window[fn](); if (r && r.then) await r; await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
      const fr = [...c.querySelectorAll('[class*="-block"]')].filter((e) => !before.has(e) && !e.classList.contains('section-block')); const b = fr.filter((e) => !fr.some((o) => o !== e && o.contains(e)))[0]; window.deselectAll(); window.selectSection(sec); return b.id; };
    const icd = await mk('addInnerCardBlock'); const cvb = await mk('addCanvasBlock'); window.applyZoom(40); window.deselectAll(); return { icd, cvb };
  });
  await page.waitForFunction(() => { const s = document.querySelector('#canvas .section-block'); return Math.abs(s.getBoundingClientRect().width / s.offsetWidth - 0.4) < 0.01; });
  /* IAL 단추와 같은 손(overlay-float.js wireFloatToggle: 시작 표본 → enterFloat → 끝 표본) — 이 가지엔 이너카드·캔버스 패널 단추가 아직 없다(대성 묶음 D) */
  const ial = async (id) => {
    await page.evaluate((id) => { const pos = window.OverlayFloat.posElOf(document.getElementById(id));
      if (typeof window.pushHistoryStartSample === 'function') window.pushHistoryStartSample('Ignore Auto Layout 켬'); else window.pushHistory?.('Ignore Auto Layout 켬');
      window.OverlayFloat.enterFloat(pos); window.pushHistory?.('Ignore Auto Layout 켬'); }, id);
    await page.waitForFunction((id) => document.getElementById(id)?.dataset.overlayBlock === 'true', id);
  };
  await ial(ids.icd);
  const a = await page.evaluate((id) => { const b = document.getElementById(id); return { ow: b.offsetWidth, sw: b.style.width, fz: b.dataset.overlayFrozenWidth || null }; }, ids.icd);
  expect(a.sw, '[전제] 이너카드 띄움 = 굳힌 px 폭').toMatch(/px$/);
  await ial(ids.cvb);
  await page.mouse.click(5, 1090);
  await page.keyboard.press('Meta+z');
  await expect.poll(() => page.evaluate((id) => document.getElementById(id)?.dataset.overlayBlock || null, ids.cvb), { message: '[전제] ⌘Z 한 걸음 = 캔버스만 흐름으로' }).toBe(null);
  const b = await page.evaluate((id) => { const x = document.getElementById(id); return { ow: x.offsetWidth, sw: x.style.width, fz: x.dataset.overlayFrozenWidth || null, float: x.dataset.overlayBlock }; }, ids.icd);
  expect(b.float, '이너카드는 여전히 떠 있음').toBe('true');
  expect({ ow: b.ow, sw: b.sw }, `★이너카드 폭 그대로 ${JSON.stringify({ a, b })}`).toEqual({ ow: a.ow, sw: a.sw });
  expect(errs, errs.join(' | ')).toEqual([]);
});
