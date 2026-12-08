/* ial-a.dom.spec.js — 0.9.13 234 «IAL 은 모든 블럭에서 켤 수 있어야»(현빈 261126 00:57) · 묶음 A = chat · step · graph · quote · label-group · laurel · coupon.
 * 모범 = icon-overlay.dom.spec.js(I1·I5·I6·I7). 공용 부품(overlay-float · _helpers overlayToggleBtnHTML)은 그대로 — 패널마다 Position 절 머리 단추 #<prefix>-float-toggle 만 단다(prop-cert 꼴).
 * ★빨강 기대(바탕 refs/tp-srv/ial 885677bf2 = 단추 없음): 블럭마다 I1·I5·I7·X1 이 «단추 없음» 전제에서 진다(7 × 4 = 28).
 * 진짜 마우스: 패널 열기 = page.mouse.click(블럭 가운데) · 토글 = page.click(단추). 지혜맥 DOM 0 — 쓰기만(탑이 돌림). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { openPos } = require('./_root-harness.js');   // ★366 P — 접기 단추 누름(사람처럼)

const CASES = [
  { name: 'chat',        cls: 'chat-block',        entry: 'addChatBlock',       px: 'chb' },
  { name: 'step',        cls: 'step-block',        entry: 'addStepBlock',       px: 'stb' },
  { name: 'graph',       cls: 'graph-block',       entry: 'addGraphBlock',      px: 'grb' },
  { name: 'quote',       cls: 'quote-block',       entry: 'addQuoteBlock',      px: 'qt' },
  { name: 'label-group', cls: 'label-group-block', entry: 'addLabelGroupBlock', px: 'lg' },
  { name: 'laurel',      cls: 'laurel-block',      entry: 'addLaurelBlock',     px: 'lrl' },
  { name: 'coupon',      cls: 'coupon-block',      entry: 'addCouponBlock',     px: 'cpn' },
];

/* 섹션 하나 + 그 블럭 하나. 블럭 id = 'ialB' · 섹션 id = 'ialS' */
async function setup(page, C) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ cls, entry }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); sec.id = 'ialS';
    window.deselectAll?.(); window.selectSection(sec);
    const before = new Set(document.querySelectorAll('.' + cls));
    await window[entry]();
    const b = [...document.querySelectorAll('.' + cls)].find((x) => !before.has(x));
    b.id = 'ialB'; window.rebindAll?.();
    window.deselectAll?.(); sec.scrollIntoView({ block: 'start' });
  }, C);
  await page.waitForFunction(() => !!document.getElementById('ialB'));
  return errs;
}
/* 섹션 기준 자리·보이는 크기(모델 px — 배율 무관) */
const geo = (page) => page.evaluate(() => {
  const sec = document.getElementById('ialS'), g = document.getElementById('ialB');
  const s = sec.getBoundingClientRect(), b = g.getBoundingClientRect(), k = s.width / sec.offsetWidth;
  return { x: Math.round((b.left - s.left) / k), y: Math.round((b.top - s.top) / k), w: Math.round(b.width / k), h: Math.round(b.height / k),
    float: g.dataset.overlayBlock === 'true', parent: g.parentElement?.id || g.parentElement?.className, ox: g.dataset.offsetX, oy: g.dataset.offsetY };
});
/* 저장 바이트 = 블럭 자신의 style 글 + dataset(끄면 처음 그대로여야) */
const bytes = (page) => page.evaluate(() => { const g = document.getElementById('ialB'); return { style: g.getAttribute('style') || '', ds: JSON.stringify({ ...g.dataset }) }; });
async function openPanel(page) {
  const [x, y] = await page.evaluate(() => { const r = document.getElementById('ialB').getBoundingClientRect(); return [r.left + r.width / 2, r.top + Math.min(r.height / 2, 40)]; });
  await page.mouse.click(x, y); await page.waitForSelector('#panel-right [id$="-float-toggle"]', { state: 'visible' });
}
const toggleId = (C) => `#${C.px}-float-toggle`;
const isFl = () => document.getElementById('ialB')?.dataset.overlayBlock === 'true';
async function toggle(page, C) { const was = await page.evaluate(isFl); await page.click(toggleId(C)); await page.waitForFunction((w) => (document.getElementById('ialB')?.dataset.overlayBlock === 'true') !== w, was); }
const near = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

for (const C of CASES) {
  test.describe(`IAL ${C.name}`, () => {
    test(`I1 ${C.name} ★단추 누름 → 뜬다 · 자리·보이는 크기 그대로 · 다시 누르면 원래 자리·바이트 그대로`, async ({ page }) => {
      const errs = await setup(page, C);
      const g0 = await geo(page), b0 = await bytes(page);
      await openPanel(page);
      await expect(page.locator(toggleId(C)), `${C.name} 패널 Position 머리에 IAL 단추`).toBeVisible();
      await toggle(page, C);
      const g1 = await geo(page);
      expect(g1.float, '떠 있음').toBe(true);
      expect(near(g1, g0), `자리 Δ (${g0.x},${g0.y})→(${g1.x},${g1.y})`).toBeLessThanOrEqual(1);
      expect(Math.abs(g1.w - g0.w) + Math.abs(g1.h - g0.h), `보이는 크기 ${g0.w}×${g0.h}→${g1.w}×${g1.h}(233 ②)`).toBeLessThanOrEqual(1);
      await toggle(page, C);
      const g2 = await geo(page);
      expect({ float: g2.float, parent: g2.parent }).toEqual({ float: false, parent: g0.parent });
      expect(near(g2, g0), '끈 뒤 원래 자리').toBeLessThanOrEqual(1);
      expect(await bytes(page), '끈 뒤 저장 바이트(style·dataset) 처음 그대로').toEqual(b0);
      expect(errs).toEqual([]);
    });

    test(`I5 ${C.name} ★저장 → 다시 열기 → 떠 있고 자리 그대로`, async ({ page }) => {
      await setup(page, C);
      await openPanel(page);
      await expect(page.locator(toggleId(C)), '[전제] IAL 단추').toBeVisible();
      await toggle(page, C);
      const g0 = await geo(page);
      expect(g0.float).toBe(true);
      await page.evaluate(() => window.flushSave?.());
      const snap = await page.evaluate(() => window.serializeProject());
      await bootApp(page);
      await page.evaluate((d) => window.applyProjectData(d), JSON.parse(snap));
      await page.waitForFunction(() => !!document.getElementById('ialB') && !!document.getElementById('ialS'));
      await page.evaluate(() => document.getElementById('ialS').scrollIntoView({ block: 'start' }));
      const g1 = await geo(page);
      expect({ float: g1.float, x: g1.x, y: g1.y }).toEqual({ float: true, x: g0.x, y: g0.y });
    });

    test(`I7 ${C.name} ★토글 = ⌘Z 한 걸음(되돌리면 원래 흐름)`, async ({ page }) => {
      await setup(page, C);
      const g0 = await geo(page);
      await openPanel(page);
      await expect(page.locator(toggleId(C)), '[전제] IAL 단추').toBeVisible();
      await toggle(page, C);
      expect((await geo(page)).float).toBe(true);
      await page.keyboard.press('Meta+z'); await page.waitForFunction(() => document.getElementById('ialB')?.dataset.overlayBlock !== 'true');
      const g1 = await geo(page);
      expect({ float: g1.float, parent: g1.parent }).toEqual({ float: false, parent: g0.parent });
      expect(near(g1, g0)).toBeLessThanOrEqual(1);
    });

    test(`X1 ${C.name} ★내보내기 자리 — PNG · HTML · Figma JSON 이 모델 좌표(offsetX/Y)`, async ({ page }) => {
      await setup(page, C);
      await openPanel(page);
      await expect(page.locator(toggleId(C)), '[전제] IAL 단추').toBeVisible();
      await toggle(page, C);
      await openPos(page);   // ★기대 바뀜(366 P · 현빈 12581 Position 처음 접힘) — Position 칸 만지기 전 접기 단추 누름 · 단언 그대로
      await page.fill(`#${C.px}-x-number`, '60'); await page.press(`#${C.px}-x-number`, 'Enter');
      await page.fill(`#${C.px}-y-number`, '50'); await page.press(`#${C.px}-y-number`, 'Enter');
      await expect.poll(() => page.evaluate(() => document.getElementById('ialB').dataset.offsetY)).toBe('50');
      const m = await page.evaluate(() => { const g = document.getElementById('ialB'); return { ox: +g.dataset.offsetX, oy: +g.dataset.offsetY }; });
      expect(m, '[전제] 패널 X/Y 가 모델에 닿았다').toEqual({ ox: 60, oy: 50 });

      /* PNG — ★자 고침(탑 게이트 261126 · ★기대 바뀜(표준 Position · 탑 워커 261126)): «있음/없음 갈린 상자»는 블럭 «내용» 자리라(투명 상자 + 가운데 내용) 모델 offsetX 와 직접 못 견준다.
         ⇒ 같은 자로 라이브 캔버스(섹션 스샷 · 블럭 보임/숨김)의 갈린 상자 vs PNG 복제본의 갈린 상자를 견준다(배율 = 그림 폭 / 860). */
      const diffBox = (a, b) => page.evaluate(async ([a, b]) => {
        const px = async (b64) => { const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
          const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const ctx = cv.getContext('2d'); ctx.drawImage(img, 0, 0);
          return { d: ctx.getImageData(0, 0, cv.width, cv.height).data, w: img.width, h: img.height }; };
        const A = await px(a), B = await px(b), W = Math.min(A.w, B.w), H = Math.min(A.h, B.h);
        let x0 = 1e9, y0 = 1e9, n = 0;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * A.w + x) * 4, j = (y * B.w + x) * 4;
          if (Math.abs(A.d[i] - B.d[j]) + Math.abs(A.d[i + 1] - B.d[j + 1]) + Math.abs(A.d[i + 2] - B.d[j + 2]) > 30) { n++; x0 = Math.min(x0, x); y0 = Math.min(y0, y); } }
        const k = A.w / 860;
        return { x: x0 / k, y: y0 / k, n };
      }, [a.toString('base64'), b.toString('base64')]);
      /* 라이브 — 고름·호버 표식이 갈린 상자에 안 끼게 풀고 찍는다 */
      /* ★자 고침3(탑 게이트 2 · 261126): 고른 채면 선택 테두리·손잡이(#ss-handles-overlay)가 상자 가장자리를 갈린 픽셀로 잡는다 → 풀고 덮개를 숨긴 «내용만» 견준다 */
      await page.evaluate(() => { window.deselectAll?.(); const o = document.getElementById('ss-handles-overlay'); if (o) o.style.visibility = 'hidden'; });
      await page.mouse.move(2, 2); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      const liveA = await page.locator('#ialS').screenshot({ type: 'png' });
      await page.evaluate(() => { document.getElementById('ialB').style.visibility = 'hidden'; });
      const liveB = await page.locator('#ialS').screenshot({ type: 'png' });
      await page.evaluate(() => { document.getElementById('ialB').style.visibility = ''; });
      const live = await diffBox(liveA, liveB);
      await page.evaluate(() => { const o = document.getElementById('ss-handles-overlay'); if (o) o.style.visibility = ''; });
      await page.evaluate(async () => {
        const ex = await import('/js/io/export-image.js');
        document.getElementById('__ialclone')?.remove();
        const clone = await ex.prepareCloneForCapture(document.getElementById('ialS'), 860, true);
        ex.renderComponentsInClone?.(clone);
        /* ★자 고침4(탑 · 수지 스샷 대조 261126): left 0 이면 앱 왼쪽 패널(폭 240)이 복제본을 덮어 요소 스샷 0~240 이 A/B 같음 → 첫 갈린 픽셀이 늘 240 뒤. 패널 밖 + 맨 위로 */
        clone.id = '__ialclone'; clone.style.position = 'fixed'; clone.style.top = '0px'; clone.style.left = '300px'; clone.style.zIndex = '2147483647'; clone.style.background = '#ffffff';
      });
      const shotA = await page.locator('#__ialclone').screenshot({ type: 'png' });
      await page.evaluate(() => { const f = document.querySelector('#__ialclone [data-overlay-block="true"]'); if (f) f.style.visibility = 'hidden'; });
      const shotB = await page.locator('#__ialclone').screenshot({ type: 'png' });
      await page.evaluate(() => document.getElementById('__ialclone')?.remove());
      const png = await diffBox(shotA, shotB);
      expect(live.n, '[전제] 라이브 캔버스에 블럭이 찍혔다').toBeGreaterThan(200);
      expect(png.n, '[전제] 복제본에 떠 있는 블럭이 찍혔다').toBeGreaterThan(200);
      expect(Math.abs(png.x - live.x), `PNG 좌측 ${png.x.toFixed(1)} vs 라이브 ${live.x.toFixed(1)}`).toBeLessThanOrEqual(4);
      expect(Math.abs(png.y - live.y), `PNG 상단 ${png.y.toFixed(1)} vs 라이브 ${live.y.toFixed(1)}`).toBeLessThanOrEqual(4);

      /* HTML — 내보낸 문자열에서 그 블럭 = absolute + left/top */
      const html = await page.evaluate(async () => {
        const oc = URL.createObjectURL, ok = HTMLAnchorElement.prototype.click; let cap = null;
        URL.createObjectURL = (b) => { cap = b; return 'blob:ial-a'; }; HTMLAnchorElement.prototype.click = function () {};
        try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); }   /* HTML 내보내기 = 관리자만(100 HTML-EXPORT-ADMIN-ONLY-01) — W4 03144ee60 · f7f79658e 52 파일과 같은 꼴 */ finally { URL.createObjectURL = oc; HTMLAnchorElement.prototype.click = ok; }
        return cap ? await cap.text() : '';
      });
      const hp = await page.evaluate(({ html, cls }) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const el = doc.querySelector(`.${cls}[data-overlay-block="true"]`) || doc.querySelector(`[data-overlay-block="true"]`);
        return el ? { pos: el.style.position, left: el.style.left, top: el.style.top } : null;
      }, { html, cls: C.cls });
      expect(hp, 'HTML 에 떠 있는 그 블럭').not.toBeNull();
      expect(hp).toEqual({ pos: 'absolute', left: '60px', top: '50px' });

      /* Figma JSON — 그 블럭 노드 floating + x/y = 모델 좌표 */
      const fig = await page.evaluate(async () => {
        const j = await window.buildFigmaExportJSON(['ialS']);
        const hits = []; const walk = (o) => { if (!o || typeof o !== 'object') return; if (o.floating === true) hits.push({ x: o.x, y: o.y }); Object.values(o).forEach(walk); };
        walk(j); return hits;
      });
      expect(fig, 'Figma JSON 떠 있는 노드 하나 · 모델 좌표').toEqual([{ x: 60, y: 50 }]);
    });
  });
}
