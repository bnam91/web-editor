/* c8b-13550-check.dom.spec.js — 지디 확인 셋(pos 저장 꼴 diff /tmp/c8b-13550-save.diff 읽음 · 방향 OK · 독립 검토 대신 시험) · 현빈 13550 흐름 X/Y = 흐름 그대로 밀기 · ⛔앱 손 0
 *   B1 ⑴ 절대 자식 자리 — pos 고침 = computed static 흐름 블럭에 X/Y 넣을 때 style.position=relative → 그 블럭이 absolute 자손의 «담는 상자»가 됨
 *        종(STATIC_TYPES · pos 실측 목록 오면 늘림) 마다: 블럭 줄(row) 안 absolute/fixed 자손(+ 시험 탐침 absolute 하나)의 화면 상자를 X=40 전/후 잼
 *        → 밀린 요소(offset 든 요소) 안 자손 = 블럭과 «같은» 만큼 · 밖 = 무변(튐 0)
 *   B2 ⑵ 내보내기 셋 — 흐름 비글 블럭(스텝) X=40·Y=20: PNG(캡처 복제본 블럭 상자) · HTML(내보낸 마크업 left/top · offset) · Figma JSON(노드 x/y) 가 모두 (40,20) 밀림
 *   B3 ⑶ 이력 — 흐름 정렬 누름(패널 단추 · ⌥D = alignSelectedToParent) = 이력 한 칸 · ⌘Z 한 번 되돌림 / X 칸 여러 글자 치고 확정(Enter) = 정확히 한 칸
 * 기다림 = 값·요소 조건 · srv 안 돎(DOM 문 밖) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

/* ⑴ computed static 흐름 블럭 종 — [이름, add 식, 클래스, X 칸 접두] · ★pos 실측 목록 오면 여기 늘림 · 스티커 = 흐름 X/Y 칸 없음(prop-sticker xy:false · 탐색) → 범위 밖 */
const STATIC_TYPES = [
  ['asset(image)', "addAssetBlock('standard')", 'asset-block', 'asset'],
  ['shape-rect', "addShapeBlock('rectangle')", 'shape-block', 'shape'],
  ['icon-text', 'addIconTextBlock()', 'icon-text-block', 'txt'],
  ['iconify', "addIconifyBlock('', '', 64)", 'icon-block', 'icn'],
  ['step', 'addStepBlock()', 'step-block', 'stb'],
];

async function scene(page, make, cls, ready) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, cls }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'c8s'; window.deselectAll(); window.selectSection(sec);
    await (0, eval)('window.' + make); const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'c8b';
    b.scrollIntoView({ block: 'center' }); window.deselectAll(); window.selectBlock('c8b'); window.clearHistory?.();
  }, { make, cls });
  await page.locator(ready).first().waitFor({ state: 'attached' });
  return errs;
}
const ov = (page) => page.evaluate(() => { const b = document.getElementById('c8b'); return !!b.closest('[data-overlay-block="true"]') || b.dataset.overlayBlock === 'true'; });
/* 섹션 기준 블럭 자리(레이아웃 px) */
const at = (page) => page.evaluate(() => { const b = document.getElementById('c8b'), s = b.closest('.section-block'), z = s.getBoundingClientRect().width / s.offsetWidth, r = b.getBoundingClientRect(), q = s.getBoundingClientRect(); return { x: Math.round((r.left - q.left) / z), y: Math.round((r.top - q.top) / z) }; });
const setXY = async (page, p, x, y) => { for (const [ax, v] of [['x', x], ['y', y]]) { if (v == null) continue; const n = page.locator(`#${p}-${ax}-number`); await n.fill(String(v)); await n.press('Enter'); } };
const tip = (page) => page.evaluate(() => window.getHistoryTip());
const cmdZ = async (page) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); };

/* ── B1 ⑴ 절대 자식 자리 ── */
for (const [name, make, cls, p] of STATIC_TYPES) {
  test(`B1 13550 ${name} — X 40 넣어도 absolute 자손이 튀지 않음(밀린 요소 안 = 블럭과 같은 만큼 · 밖 = 무변)`, async ({ page }) => {
    const errs = await scene(page, make, cls, `#${p}-x-number`);
    /* 탐침 — 블럭 안 absolute 하나(블럭이 새로 relative 가 되면 담는 상자가 바뀌어 튀는지 보이게 · 저장 안 함) */
    const tagged = await page.evaluate(() => {
      const b = document.getElementById('c8b'), sec = b.closest('.section-block');
      const probe = document.createElement('div'); probe.id = 'c8b-probe'; probe.style.cssText = 'position:absolute;left:5px;top:5px;width:6px;height:6px;pointer-events:none'; b.appendChild(probe);
      let top = b; while (top.parentElement && top.parentElement !== sec && !top.parentElement.classList.contains('section-inner')) top = top.parentElement;
      const els = [...top.querySelectorAll('*')].filter((e) => ['absolute', 'fixed'].includes(getComputedStyle(e).position) && e.getClientRects().length);
      els.forEach((e, i) => { e.dataset.c8bAbs = String(i); });
      window.__c8bAbs0 = els.map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top]; });
      const r = b.getBoundingClientRect(); window.__c8bB0 = [r.left, r.top];
      return els.length;
    });
    expect(tagged, '[전제] absolute 자손 있음(탐침 포함)').toBeGreaterThan(0);
    expect(await ov(page), '[전제] 흐름').toBe(false);
    await setXY(page, p, 40, null);
    await expect.poll(async () => (await ov(page)) === false && (await page.evaluate(() => { const r = document.getElementById('c8b').getBoundingClientRect(); return Math.round(r.left - window.__c8bB0[0]) !== 0; })), { message: '[전제] X 40 = 흐름 그대로 블럭 밀림(13550)' }).toBe(true);
    const bad = await page.evaluate(() => {
      const b = document.getElementById('c8b'), sec = b.closest('.section-block'), r = b.getBoundingClientRect(), dx = r.left - window.__c8bB0[0], dy = r.top - window.__c8bB0[1];
      const anc = []; for (let e = b; e && e !== sec; e = e.parentElement) anc.push(e);
      const car = anc.find((e) => e.dataset.offsetX !== undefined) || b;
      return [...document.querySelectorAll('[data-c8b-abs]')].map((e) => { const i = +e.dataset.c8bAbs, q = e.getBoundingClientRect(), [x0, y0] = window.__c8bAbs0[i], inside = car.contains(e);
        const ex = inside ? dx : 0, ey = inside ? dy : 0; return { id: e.id || e.className?.toString().slice(0, 30), inside, mx: Math.round((q.left - x0 - ex) * 10) / 10, my: Math.round((q.top - y0 - ey) * 10) / 10 }; })
        .filter((v) => Math.abs(v.mx) > 0.5 || Math.abs(v.my) > 0.5);
    });
    expect(bad, `★${name} absolute 자손 튐 0(밀린 요소 안 = 블럭과 같이 · 밖 = 그대로)`).toEqual([]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* ── B2 ⑵ 내보내기 셋 ── */
test('B2 13550 스텝 흐름 X 40 · Y 20 — PNG(캡처 복제본) · HTML · Figma JSON 모두 (40,20) 밀림', async ({ page }) => {
  const errs = await scene(page, 'addStepBlock()', 'step-block', '#stb-x-number');
  /* 잴 것 셋 — 섹션 기준 블럭 자리(각 산출물 단위 = 레이아웃 px) */
  const pngAt = () => page.evaluate(async () => {
    const ex = await import('/js/io/export-image.js');
    document.getElementById('__c8bclone')?.remove();
    const clone = await ex.prepareCloneForCapture(document.getElementById('c8s'), 860, true); ex.renderComponentsInClone?.(clone);
    clone.id = '__c8bclone'; clone.style.position = 'fixed'; clone.style.top = '0px'; clone.style.left = '300px'; clone.style.zIndex = '2147483647';
    if (!clone.isConnected) document.body.appendChild(clone);
    const b = clone.querySelector('#c8b') || clone.querySelector('.step-block'); const cr = clone.getBoundingClientRect(), k = cr.width / 860, r = b.getBoundingClientRect();
    const out = { x: Math.round((r.left - cr.left) / k), y: Math.round((r.top - cr.top) / k) }; clone.remove(); return out;
  });
  const figAt = () => page.evaluate(async () => { const j = await window.buildFigmaExportJSON(['c8s']); let n = null; const walk = (o) => { if (n || !o || typeof o !== 'object') return; if (o.id === 'c8b' || o.blockId === 'c8b' || o.name === 'c8b' || o.pluginData?.blockId === 'c8b') { n = o; return; } Object.values(o).forEach(walk); }; walk(j); return n ? { x: Math.round(n.x), y: Math.round(n.y) } : null; });
  const html = () => page.evaluate(async () => {
    const oc = URL.createObjectURL, ok = HTMLAnchorElement.prototype.click; let cap = null;
    URL.createObjectURL = (b) => { cap = b; return 'blob:c8b'; }; HTMLAnchorElement.prototype.click = function () {};
    try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); } finally { URL.createObjectURL = oc; HTMLAnchorElement.prototype.click = ok; }
    const t = cap ? await cap.text() : ''; const doc = new DOMParser().parseFromString(t, 'text/html'); const b = doc.getElementById('c8b'); if (!b) return null;
    const anc = []; for (let e = b; e && !e.classList?.contains('section-block'); e = e.parentElement) anc.push(e);
    const car = anc.find((e) => e.dataset.offsetX !== undefined || e.style.left || e.style.top);
    return car ? { left: car.style.left, top: car.style.top, ox: car.dataset.offsetX ?? null, oy: car.dataset.offsetY ?? null, pos: car.style.position || '' } : { left: '', top: '', ox: null, oy: null, pos: '' };
  });
  const p0 = await pngAt(), f0 = await figAt();
  expect(f0, '[전제] Figma JSON 에 그 블럭 노드').not.toBe(null);
  await setXY(page, 'stb', 40, 20);
  await expect.poll(() => ov(page), { message: '[전제] 흐름 그대로(13550)' }).toBe(false);
  const p1 = await pngAt(), f1 = await figAt(), h = await html();
  expect({ dx: p1.x - p0.x, dy: p1.y - p0.y }, '★PNG 캡처 복제본 블럭 = (40,20) 밀림').toEqual({ dx: 40, dy: 20 });
  expect(f1 && { dx: f1.x - f0.x, dy: f1.y - f0.y }, '★Figma JSON 노드 x/y = (40,20) 밀림').toEqual({ dx: 40, dy: 20 });
  expect(h, '★HTML 내보내기 = 같은 밀림(left/top 40/20 · offset 키 40/20)').toEqual(expect.objectContaining({ left: '40px', top: '20px', ox: '40', oy: '20' }));
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── B3 ⑶ 이력 ── */
test('B3a 13550 스텝 흐름 정렬 패널 단추 r = 이력 한 칸 · ⌘Z 한 번 되돌림 · 흐름 그대로', async ({ page }) => {
  const errs = await scene(page, 'addStepBlock()', 'step-block', '#panel-right [data-float-align-row^="flow"] [data-float-align="r"]');
  const a0 = await at(page), t0 = await tip(page);
  await page.locator('#panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"] [data-float-align="r"]').first().click();
  await expect.poll(async () => ({ moved: (await at(page)).x !== a0.x, ov: await ov(page) }), { message: '[전제] r = 흐름 그대로 자리 옮김(13547)' }).toEqual({ moved: true, ov: false });
  const t1 = await tip(page);
  expect(t1.pos - t0.pos, `★정렬 누름 = 이력 한 칸(Δpos · top=${t1.action})`).toBe(1);
  await cmdZ(page);
  await expect.poll(() => at(page), { message: '★⌘Z 한 번 = 누르기 전 자리' }).toEqual(a0);
  expect(await ov(page), '★⌘Z 뒤 흐름 그대로').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('B3b 13550 스텝 흐름 ⌥D(alignSelectedToParent) = 이력 한 칸 · ⌘Z 한 번 되돌림', async ({ page }) => {
  const errs = await scene(page, 'addStepBlock()', 'step-block', '#stb-x-number');
  const a0 = await at(page), t0 = await tip(page);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Alt+KeyD');
  await expect.poll(async () => (await at(page)).x !== a0.x, { message: '[전제] ⌥D = 오른쪽으로 옮김' }).toBe(true);
  const t1 = await tip(page);
  expect(t1.pos - t0.pos, `★⌥D = 이력 한 칸(top=${t1.action})`).toBe(1);
  await cmdZ(page);
  await expect.poll(() => at(page), { message: '★⌘Z 한 번 = 앞 자리' }).toEqual(a0);
  expect(await ov(page), '★흐름 그대로').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('B3c 13550 스텝 흐름 X 칸 «4»«0» 치고 Enter = 이력 정확히 한 칸 · ⌘Z 한 번 = 흐름 자리', async ({ page }) => {
  const errs = await scene(page, 'addStepBlock()', 'step-block', '#stb-x-number');
  const a0 = await at(page), t0 = await tip(page);
  const x = page.locator('#stb-x-number');
  await x.click(); await x.press('ControlOrMeta+a'); await page.keyboard.type('40');   // 글자마다 input
  await x.press('Enter');
  await expect.poll(async () => ({ dx: (await at(page)).x - a0.x, ov: await ov(page) }), { message: '[전제] X 40 = 흐름 그대로 밀림(13550)' }).toEqual({ dx: 40, ov: false });
  const t1 = await tip(page);
  expect({ dPos: t1.pos - t0.pos, dLen: t1.len - t0.len }, `★여러 글자 + 확정 = 이력 정확히 한 칸(top=${t1.action})`).toEqual({ dPos: 1, dLen: 1 });
  await cmdZ(page);
  await expect.poll(() => at(page), { message: '★⌘Z 한 번 = 흐름 자리' }).toEqual(a0);
  expect(errs, errs.join(' | ')).toEqual([]);
});
