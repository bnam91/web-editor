/* ial-C — 0.9.13 234 NEW-현빈QA-IAL-ALL-BLOCKS-01 묶음 C(탑 워커 fill · 지디 판정 261126 · 표 ~/tp-briefs/TABLE-233-234.md)
 *   mockup(addMockupBlock) · device mockup(addDeviceMockupBlock(피커 키 · 그 기본 폭)) = 같은 블럭(.mockup-block · showMockupProperties) · 흐름(.row) 안 ⇒ IAL 켬
 *   I1 Position 머리 IAL 단추(진짜 클릭) → 떠 있음 · 자리·보이는 폭/높이 그대로(|Δ|≤1) · 다시 누름 = 원래 .row · 자리 · 저장 바이트(style·dataset) 처음 그대로
 *   I5 저장(serializeProject) → 다시 띄움(bootApp) → applyProjectData → 떠 있고 자리 그대로
 *   I7 토글 = ⌘Z 한 걸음(되돌리면 원래 .row)
 *   X1 패널 X/Y = 120/80 → PNG(라이브 갈린 상자 vs 복제본 갈린 상자 · 화면 보임/숨김 · 탑 261126 W2 꼴) · HTML(내보낸 그 블럭 absolute + left/top) · Figma JSON(그 노드 floating · x/y)
 *   Z0 측정 — zoom·gradient = 늘 떠 있는 꼴(섹션 직속 · position:absolute · 제 x/y) ⇒ IAL 일부러 막음(스티커 선례 prop-sticker.js «IAL 없음») · 패널 단추 0
 * 양성대조 = 바탕 refs/tp-srv/ial 885677bf2(목업 패널 단추 없음) ⇒ I1·I5·I7·X1 여덟 빨강 · Z0 둘 초록(측정)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/ial-C.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const floatIs = (page, id, on) => page.waitForFunction(([bi, on]) => (document.getElementById(bi)?.dataset.overlayBlock === 'true') === on, [id, on]);

const KINDS = {
  mockup: "window.addMockupBlock({ deviceKey: 'iphone', width: 300 })",
  'device-mockup': "window.addDeviceMockupBlock('macbook', window.MOCKUP_DEVICES.macbook.defaultWidth)",   // 피커(mockup-panel.js _doMockupInsert)가 넘기는 꼴 그대로
};

async function setup(page, kind) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  await bootApp(page);
  const ids = await page.evaluate(async (add) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection(sec);
    const before = new Set(document.querySelectorAll('.mockup-block'));
    (0, eval)(add);
    const b = [...document.querySelectorAll('.mockup-block')].find((x) => !before.has(x));
    const cv = document.createElement('canvas'); cv.width = cv.height = 40; const ctx = cv.getContext('2d'); ctx.fillStyle = '#ff0000'; ctx.fillRect(0, 0, 40, 40);
    window.updateMockupBlock(b.id, { imgSrc: cv.toDataURL('image/png') });   // 빨간 화면 = PNG 자리 표식
    window.deselectAll?.(); sec.scrollIntoView({ block: 'start' });
    return { sec: sec.id, id: b.id };
  }, KINDS[kind]);
  await raf(page);
  return ids;
}
/* 섹션 기준 자리·보이는 크기(모델 px) */
const geo = (page, { sec, id }) => page.evaluate(([si, bi]) => { const s0 = document.getElementById(si), b = document.getElementById(bi);
  const s = s0.getBoundingClientRect(), r = b.getBoundingClientRect(), k = s.width / s0.offsetWidth;
  return { x: Math.round((r.left - s.left) / k), y: Math.round((r.top - s.top) / k), w: Math.round(r.width / k), h: Math.round(r.height / k),
    float: b.dataset.overlayBlock === 'true', parent: b.parentElement.id || b.parentElement.className }; }, [sec, id]);
const bytes = (page, id) => page.evaluate((bi) => { const b = document.getElementById(bi); return { style: b.getAttribute('style'), data: JSON.stringify({ ...b.dataset }) }; }, id);
async function openPanel(page, id, sec = 'position') {
  const [x, y] = await page.evaluate((bi) => { const r = document.getElementById(bi).getBoundingClientRect(); return [r.left + r.width / 2, r.top + Math.min(r.height / 2, 200)]; }, id);
  await page.mouse.click(x, y);
  await page.waitForFunction((k) => !!document.querySelector(`#panel-right .prop-section[data-sec="${k}"]`), sec);
}
const toggle = async (page, id) => { const on = await page.evaluate((bi) => document.getElementById(bi).dataset.overlayBlock !== 'true', id); await page.click('#mkp-float-toggle'); await floatIs(page, id, on); await raf(page); };
const near = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
/* 갈린 상자 — 그 요소(sel)를 «보임/숨김» 두 번 찍어(loc 상자) 픽셀이 갈린 좌상단(px)·수 */
async function diffBox(page, loc, sel) {
  const A = (await page.locator(loc).screenshot({ type: 'png' })).toString('base64');
  await page.evaluate((q) => { document.querySelector(q).style.visibility = 'hidden'; }, sel);
  const B = (await page.locator(loc).screenshot({ type: 'png' })).toString('base64');
  await page.evaluate((q) => { document.querySelector(q).style.visibility = ''; }, sel);
  return page.evaluate(async ([a, b]) => {
    const px = async (b64) => { const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
      const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const ctx = cv.getContext('2d'); ctx.drawImage(img, 0, 0);
      return { d: ctx.getImageData(0, 0, cv.width, cv.height).data, w: img.width, h: img.height }; };
    const A = await px(a), B = await px(b);
    let x0 = 1e9, y0 = 1e9, n = 0;
    for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) { const i = (y * A.w + x) * 4;
      if (Math.abs(A.d[i] - B.d[i]) + Math.abs(A.d[i + 1] - B.d[i + 1]) + Math.abs(A.d[i + 2] - B.d[i + 2]) > 90) { n++; x0 = Math.min(x0, x); y0 = Math.min(y0, y); } }
    return { x0, y0, n, w: A.w };
  }, [A, B]);
}

for (const kind of Object.keys(KINDS)) {
  test(`I1 ${kind} — IAL 단추 → 떠 있음 · 자리·보이는 크기 그대로 · 다시 누름 = 원래 .row · 저장 바이트 처음 그대로`, async ({ page }) => {
    const ids = await setup(page, kind);
    await openPanel(page, ids.id);
    const g0 = await geo(page, ids), b0 = await bytes(page, ids.id);
    expect(await page.isVisible('#mkp-float-toggle'), '★목업 패널 Position 머리에 IAL 단추').toBe(true);
    await toggle(page, ids.id);
    const g1 = await geo(page, ids);
    expect(g1.float, '★떠 있음').toBe(true);
    expect(near(g1, g0), `★자리 그대로 ${JSON.stringify([g0, g1])}`).toBeLessThanOrEqual(1);
    expect(Math.max(Math.abs(g1.w - g0.w), Math.abs(g1.h - g0.h)), '★보이는 폭·높이 그대로(233 ②)').toBeLessThanOrEqual(1);
    await toggle(page, ids.id);
    const g2 = await geo(page, ids);
    expect({ float: g2.float, parent: g2.parent }, '★다시 누름 = 원래 .row').toEqual({ float: false, parent: g0.parent });
    expect(near(g2, g0)).toBeLessThanOrEqual(1);
    expect(await bytes(page, ids.id), '★저장 바이트(style·dataset) 처음 그대로').toEqual(b0);
  });

  test(`I5 ${kind} — 저장 → 다시 열기 뒤에도 떠 있고 자리 그대로`, async ({ page }) => {
    const ids = await setup(page, kind);
    await openPanel(page, ids.id); await toggle(page, ids.id);
    const g0 = await geo(page, ids);
    const snap = await page.evaluate(() => window.serializeProject());
    await bootApp(page);
    await page.evaluate((d) => window.applyProjectData(d), JSON.parse(snap));
    await page.waitForFunction((bi) => !!document.getElementById(bi), ids.id); await raf(page);
    await page.evaluate((si) => document.getElementById(si).scrollIntoView({ block: 'start' }), ids.sec);
    const g1 = await geo(page, ids);
    expect({ float: g1.float, x: g1.x, y: g1.y }, '★다시 열어도 떠 있고 자리 그대로').toEqual({ float: true, x: g0.x, y: g0.y });
  });

  test(`I7 ${kind} — 토글 = ⌘Z 한 걸음(되돌리면 원래 .row)`, async ({ page }) => {
    const ids = await setup(page, kind);
    await openPanel(page, ids.id);
    const g0 = await geo(page, ids);
    await toggle(page, ids.id);
    expect((await geo(page, ids)).float).toBe(true);
    await page.keyboard.press('Meta+z'); await floatIs(page, ids.id, false); await raf(page);
    const g1 = await geo(page, ids);
    expect({ float: g1.float, parent: g1.parent }, '★⌘Z 한 번 = 원래 .row').toEqual({ float: false, parent: g0.parent });
    expect(near(g1, g0)).toBeLessThanOrEqual(1);
  });

  test(`X1 ${kind} — 떠 있는 자리(X/Y 120/80) = PNG · HTML · Figma JSON 같은 자리`, async ({ page }) => {
    const ids = await setup(page, kind);
    await openPanel(page, ids.id); await toggle(page, ids.id);
    await page.fill('#mkp-x-number', '120'); await page.press('#mkp-x-number', 'Enter');
    await page.fill('#mkp-y-number', '80'); await page.press('#mkp-y-number', 'Enter');
    await expect.poll(() => page.evaluate((bi) => [document.getElementById(bi).dataset.offsetX, document.getElementById(bi).dataset.offsetY], ids.id)).toEqual(['120', '80']);
    /* PNG 자 = 탑 261126 «라이브 갈린 상자 vs 복제본 갈린 상자»(W2 꼴) — 화면(.mkp-screen) 보임/숨김 두 장 갈린 상자를 라이브 섹션과 캡처 복제본에서 각각 · 두 자리가 같아야(틀 노치·둥근 화면·그림자는 양쪽 같아 지워진다)
     * 그림자(drop-shadow)는 화면을 숨기면 꼴이 바뀌어 상자를 번지게 한다 ⇒ 재는 동안만 양쪽 다 끔 · 복제본 = 맨 앞(왼 패널 ≈240px 이 고정 복제본 위에 그려지던 것) */
    const m = await page.evaluate(([si, bi]) => { const sec = document.getElementById(si), b = document.getElementById(bi); window.__f0 = b.style.filter; b.style.filter = 'none';
      return { ox: +b.dataset.offsetX, oy: +b.dataset.offsetY, kl: sec.getBoundingClientRect().width / sec.offsetWidth }; }, [ids.sec, ids.id]);
    expect([m.ox, m.oy], '[전제] 패널 X/Y 가 모델에 닿았다').toEqual([120, 80]);
    const live = await diffBox(page, `#${ids.sec}`, `#${ids.id} .mkp-screen`);
    await page.evaluate(async ([si, bi]) => {
      const b = document.getElementById(bi); b.style.filter = window.__f0;
      const ex = await import('/js/io/export-image.js');
      document.getElementById('__xclone')?.remove();
      const clone = await ex.prepareCloneForCapture(document.getElementById(si), 860, true);
      ex.renderComponentsInClone?.(clone);
      clone.id = '__xclone'; clone.style.position = 'fixed'; clone.style.top = '0px'; clone.style.left = '300px'; clone.style.background = '#ffffff'; clone.style.zIndex = '2147483647';
      const cf = clone.querySelector('[data-overlay-block="true"]'); if (cf) cf.style.filter = 'none';
    }, [ids.sec, ids.id]);
    const bb = await diffBox(page, '#__xclone', '#__xclone [data-overlay-block="true"] .mkp-screen');
    await page.evaluate(() => document.getElementById('__xclone')?.remove());
    expect([live.n > 200, bb.n > 500], '[전제] 라이브·복제본 둘 다 화면이 찍혔다').toEqual([true, true]);
    const k = bb.w / 860, L = { x: live.x0 / m.kl, y: live.y0 / m.kl }, C = { x: bb.x0 / k, y: bb.y0 / k };
    /* 갈린 픽셀 문턱 90(진한 것만 · 배율 0.4 라이브의 흐린 안티에일리어싱 가장자리가 첫 픽셀을 당기던 것 · 7e376d44 수지 133.0 vs 137.5) · PNG 는 soft = 빨강이어도 HTML·Figma 단언까지 돈다
     * 4px = W2 여유 + 라이브 배율(≈0.4 · 1px ≈ 2.5 모델 px) 반올림 */
    expect.soft(Math.abs(C.x - L.x), `★PNG 좌 복제 ${C.x.toFixed(1)} vs 라이브 ${L.x.toFixed(1)}`).toBeLessThanOrEqual(4);
    expect.soft(Math.abs(C.y - L.y), `★PNG 위 복제 ${C.y.toFixed(1)} vs 라이브 ${L.y.toFixed(1)}`).toBeLessThanOrEqual(4);
    const [dh] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.evaluate(() => { (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); return null; })]);
    const html = require('fs').readFileSync(await dh.path(), 'utf8');
    const tag = (html.match(new RegExp(`<div[^>]*id="${ids.id}"[^>]*>`)) || [''])[0];
    const st = (tag.match(/style="([^"]*)"/) || ['', ''])[1];
    expect({ abs: /position:\s*absolute/.test(st), left: /left:\s*120px/.test(st), top: /top:\s*80px/.test(st) }, `★HTML 그 블럭 = absolute · left 120 · top 80 (${st})`).toEqual({ abs: true, left: true, top: true });
    const fig = await page.evaluate((bi) => { const find = (o) => { if (!o || typeof o !== 'object') return null; if (o.id === bi && o.type === 'mockup') return o; for (const v of Object.values(o)) { const f = find(v); if (f) return f; } return null; };
      const n = find(window.buildFigmaExportJSON(null)); return n ? { floating: n.floating ?? null, x: n.x ?? null, y: n.y ?? null } : null; }, ids.id);
    expect(fig, '★Figma JSON 그 노드 = floating · x/y 모델 좌표').toEqual({ floating: true, x: 120, y: 80 });
  });
}

/* Z0 측정 — 늘 떠 있는 꼴이면 IAL 일부러 막음(까닭 = 패널 주석 · 스티커 선례) */
for (const [kind, add, cls] of [['zoom', 'window.addZoomBlock()', 'zoom-block'], ['gradient', 'window.addGradientBlock()', 'gradient-block']]) {
  test(`Z0 ${kind} — 늘 떠 있음(섹션 직속 · absolute · 제 x/y) · 패널 IAL 단추 0(일부러 막음)`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    const id = await page.evaluate(async ([add, cls]) => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const sec = await window.addSection(); window.deselectAll?.(); window.selectSection(sec);
      (0, eval)(add); const b = sec.querySelector('.' + cls); window.deselectAll?.(); sec.scrollIntoView({ block: 'start' }); return b.id;
    }, [add, cls]);
    await raf(page);
    await openPanel(page, id, 'size');   // 그라데이션은 Position 절 자체가 없다 · 둘 다 Size 절은 있다
    const o = await page.evaluate((bi) => { const b = document.getElementById(bi);
      return { direct: b.parentElement.classList.contains('section-block'), abs: getComputedStyle(b).position, xy: b.dataset.x != null && b.dataset.y != null,
        panel: !!document.querySelector('#panel-right .prop-section'), ial: !!document.querySelector('#panel-right [id$="-float-toggle"]') }; }, id);
    expect(o, '★늘 떠 있는 꼴 · 패널은 열렸고 IAL 단추 0').toEqual({ direct: true, abs: 'absolute', xy: true, panel: true, ial: false });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
