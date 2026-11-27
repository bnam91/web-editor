/* ial-B.dom.spec.js — 0.9.13 234 NEW-현빈QA-IAL-ALL-BLOCKS-01 묶음 B(현빈 00:57 «IAL 은 모든 블럭에서 켤 수 있어야» · 지디 판정 261126 · task-ial234.md)
 *   블럭 = infocard 3변형(countup · price · review = 한 패널) · divider · slide · radial · bridge · joker · qa
 *   모범 = tests/dom/icon-overlay.dom.spec.js(I1·I5·I6·I7) · 공용 overlay-float.js 그대로(posElOf = 블럭 자신)
 *   I1 패널 IAL 단추(진짜 마우스) → 떠 있음 · 자리 |Δ|≤1 · 보이는 폭·높이 그대로(233 ② 교훈) · 다시 누르면 원래 부모·style·dataset 처음 그대로
 *   I5 저장(serializeProject) → 다시 열기(applyProjectData) → 떠 있고 자리 그대로
 *   I7 토글 = ⌘Z 한 걸음(되돌리면 원래 부모 · 떠 있지 않음)
 *   X1 내보내기 자리 — PNG(내보낸 그림의 블럭 상자 = 캔버스 상자) · HTML(absolute + left/top = offsetX/Y) · Figma JSON(노드 floating · x/y = offsetX/Y)
 *      qa 는 내보내기 제외 블럭(prop-qa 안내문 · 그 꼴 그대로 «안 실림»을 잰다)
 * 빨강 기대: refs/tp-srv/ial 885677bf2 = 패널에 IAL 단추 없음 → 블럭마다 I1·I5·I7·X1 전제에서 빨강.
 * 공용 고침 8507e78d2 merge + hold 4570a31f0 merge 뒤 = 빨강 0(45/45 · 아래 셋 풀림)
 * (옛) 고친 판 a1081c34d 빨강 기대 = 공용 물음 셋(그 블럭 멈춤 · 패널 단추는 tp/0913-ial-B-hold 에 보류):
 *   joker I1(exitFloat 가 offsetX/Y "0" 을 지움 = 저장 바이트 바뀜) · J1(enterFloat 이 흐름 translate 를 안 걷어 +40/+20 두 번 밀림) — 바탕엔 단추가 없어 전제 빨강
 *   qa X1(export-figma-json 떠 있는 갈래가 _TRAVERSE_SKIP qa-block 을 안 봄 = 떠 있는 QA 가 Figma 에 실림) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const BLOCKS = [
  { name: 'countup', add: 'addCountupBlock', cls: 'infocard-block', btn: 'ifc-float-toggle' },
  { name: 'price', add: 'addPriceCardBlock', cls: 'infocard-block', btn: 'ifc-float-toggle' },
  { name: 'review', add: 'addReviewCardBlock', cls: 'infocard-block', btn: 'ifc-float-toggle' },
  { name: 'divider', add: 'addDividerBlock', cls: 'divider-block', btn: 'dvd-float-toggle' },
  { name: 'slide', add: 'addSlideBlock', cls: 'slide-block', btn: 'sld-float-toggle' },
  { name: 'radial', add: 'addRadialBlock', cls: 'radial-block', btn: 'rdl-float-toggle' },
  { name: 'bridge', add: 'addBridgeBlock', cls: 'bridge-block', btn: 'brg-float-toggle' },
  { name: 'joker', add: 'addJokerBlock', cls: 'joker-block', btn: 'joker-float-toggle', opts: { width: 300, height: 120 } },
  { name: 'qa', add: 'addQABlock', cls: 'qa-block', btn: 'qa-float-toggle', noExport: true },
];

async function setup(page, B) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ add, cls, opts }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'iS'; window.deselectAll(); window.selectSection(sec);
    window[add](opts || {});
    const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'iB';
    window.__iP = b.parentElement.id || (b.parentElement.id = 'iP');
    sec.style.minHeight = '900px';   // 띄운 블럭이 섹션 밖으로 안 나가게(_secClip 0)
    window.deselectAll(); sec.scrollIntoView({ block: 'start' });
  }, B);
  await page.waitForFunction(() => document.getElementById('iB')?.offsetHeight > 0);
  await zoomSettled(page);
  return errs;
}
/* 배율 전이(#canvas-scaler transition 0.15s)가 끝날 때까지 — 도중이면 enterFloat 의 _zoom()(목표 배율)과 rect(전이 중 배율)가 갈려 y 가 몇 px 어긋난다(실측 3~7) */
const zoomSettled = (page) => page.waitForFunction(() => { const s = document.getElementById('iS'); if (!s) return false;
  return Math.abs(s.getBoundingClientRect().width / s.offsetWidth - (window.currentZoom || 40) / 100) < 0.0005; });
/* 섹션 기준 자리·크기(모델 px — 배율 무관) */
const geo = (page) => page.evaluate(() => { const sec = document.getElementById('iS'), g = document.getElementById('iB');
  const s = sec.getBoundingClientRect(), b = g.getBoundingClientRect(), k = s.width / sec.offsetWidth;
  return { x: Math.round((b.left - s.left) / k), y: Math.round((b.top - s.top) / k), w: g.offsetWidth, h: g.offsetHeight,
    float: g.dataset.overlayBlock === 'true', parent: g.parentElement.id, ox: g.dataset.offsetX, oy: g.dataset.offsetY }; });
/* 저장 바이트 = 블럭 style 속성 + dataset(선택 표식 selVariant 는 고름 상태라 뺌) */
const bytes = (page) => page.evaluate(() => { const g = document.getElementById('iB'); const d = { ...g.dataset }; delete d.selVariant;
  return JSON.stringify({ style: g.getAttribute('style') || '', d }); });
/* 진짜 마우스로 블럭 클릭 — 첫 클릭이 섹션 고름에 먹히는 판이 있어(실측 9 중 3) 단추가 뜰 때까지 다시 누른다(최대 3번 · 바탕 판은 끝내 안 뜸 = 빨강 그대로) */
async function openPanel(page, B) {
  for (let i = 0; i < 3; i++) {
    const [x, y] = await page.evaluate(() => { const r = document.getElementById('iB').getBoundingClientRect(); return [r.left + Math.min(6, r.width / 2), r.top + Math.min(6, r.height / 2)]; });
    await page.mouse.click(x, y);
    if (await page.waitForFunction((id) => !!document.getElementById(id), B.btn, { timeout: 1500 }).then(() => true, () => false)) return;
  }
}
const toggle = async (page, B, want) => {
  await page.click('#' + B.btn, { timeout: 3000 });
  await page.waitForFunction((w) => (document.getElementById('iB')?.dataset.overlayBlock === 'true') === w, want, { timeout: 3000 }).catch(() => {});
};
const near = (a, b, t = 1) => Math.abs(a - b) <= t;

for (const B of BLOCKS) {
  test.describe(B.name, () => {
    test(`I1 ${B.name} — IAL 단추 → 떠 있음 · 자리·크기 그대로 · 다시 누르면 원래 바이트`, async ({ page }) => {
      const errs = await setup(page, B);
      await openPanel(page, B);
      expect(await page.isVisible('#' + B.btn), `★I1 ${B.name} 패널에 IAL 단추`).toBe(true);
      const g0 = await geo(page), b0 = await bytes(page);
      await toggle(page, B, true);
      const g1 = await geo(page);
      expect(g1.float, '★I1 떠 있음').toBe(true);
      expect(near(g1.x, g0.x) && near(g1.y, g0.y), `★I1 자리 ${JSON.stringify([g0.x, g0.y])} → ${JSON.stringify([g1.x, g1.y])}`).toBe(true);
      expect(near(g1.w, g0.w) && near(g1.h, g0.h), `★I1 보이는 크기 ${g0.w}×${g0.h} → ${g1.w}×${g1.h}`).toBe(true);
      await toggle(page, B, false);
      const g2 = await geo(page);
      expect({ float: g2.float, parent: g2.parent }, '★I1 되돌림').toEqual({ float: false, parent: g0.parent });
      expect(near(g2.x, g0.x) && near(g2.y, g0.y), '★I1 되돌린 자리').toBe(true);
      expect(await bytes(page), '★I1 되돌린 style·dataset = 처음').toBe(b0);
      expect(errs, errs.join(' | ')).toEqual([]);
    });

    test(`I5 ${B.name} — 저장·다시 열기 뒤에도 떠 있고 자리 그대로`, async ({ page }) => {
      const errs = await setup(page, B);
      await openPanel(page, B);
      await toggle(page, B, true);
      const g0 = await geo(page);
      expect(g0.float, '[전제] 떠 있음').toBe(true);
      await page.evaluate(() => window.flushSave?.());
      const snap = await page.evaluate(() => window.serializeProject());
      await bootApp(page);
      await page.evaluate((d) => window.applyProjectData(d), JSON.parse(snap));
      await page.waitForFunction(() => document.getElementById('iB')?.offsetHeight > 0);
      await page.evaluate(() => document.getElementById('iS').scrollIntoView({ block: 'start' }));
      await zoomSettled(page);
      const g1 = await geo(page);
      expect({ float: g1.float, x: g1.x, y: g1.y }, '★I5').toEqual({ float: true, x: g0.x, y: g0.y });
      expect(errs, errs.join(' | ')).toEqual([]);
    });

    test(`I7 ${B.name} — 토글 = ⌘Z 한 걸음`, async ({ page }) => {
      const errs = await setup(page, B);
      const g0 = await geo(page);
      await openPanel(page, B);
      await toggle(page, B, true);
      expect((await geo(page)).float, '[전제] 떠 있음').toBe(true);
      await page.mouse.move(5, 5);
      await page.keyboard.press('Meta+z');
      await page.waitForFunction(() => document.getElementById('iB')?.dataset.overlayBlock !== 'true', null, { timeout: 3000 }).catch(() => {});
      const g1 = await geo(page);
      expect({ float: g1.float, parent: g1.parent }, '★I7 되돌림').toEqual({ float: false, parent: g0.parent });
      expect(near(g1.x, g0.x) && near(g1.y, g0.y), '★I7 자리').toBe(true);
      expect(errs, errs.join(' | ')).toEqual([]);
    });

    test(`X1 ${B.name} — 내보내기 자리(PNG · HTML · Figma)`, async ({ page }) => {
      const errs = await setup(page, B);
      await openPanel(page, B);
      await toggle(page, B, true);
      const g = await geo(page);
      expect(g.float, '[전제] 떠 있음').toBe(true);
      const ox = +g.ox, oy = +g.oy;
      /* Figma — 노드 id = 블럭 id */
      const fg = await page.evaluate(() => { window.flushCurrentPage?.(); const j = window.buildFigmaExportJSON(null); let n = null;
        JSON.stringify(j, (k, v) => { if (v && v.id === 'iB' && n == null) n = { x: v.x, y: v.y, floating: v.floating }; return v; }); return n; });
      /* HTML — 내보낸 문자열에서 그 블럭 */
      const html = await page.evaluate(async (cls) => { const OB = window.Blob, oc = HTMLAnchorElement.prototype.click; let b = null; HTMLAnchorElement.prototype.click = function () {};
        window.Blob = function (p, o) { b = (p || []).join(''); return new OB(p, o); };
        try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); }   /* HTML 내보내기 = 관리자만(100 HTML-EXPORT-ADMIN-ONLY-01 · 5689fa434 b/adm) — f7f79658e 52 파일과 같은 꼴(이 파일은 그 쓸기 밖에서 들어옴) */ catch (e) { b = 'THREW:' + (e && e.message); } window.Blob = OB; HTMLAnchorElement.prototype.click = oc;
        if (String(b).startsWith('THREW')) return { threw: b };
        const d = new DOMParser().parseFromString(String(b), 'text/html'); const el = d.getElementById('iB') || d.querySelector('.' + cls);
        return el ? { pos: el.style.position, left: el.style.left, top: el.style.top } : null; }, B.cls);
      if (B.noExport) {
        expect(fg, '★X1 qa Figma 제외').toBeNull();
        expect(html?.threw, 'HTML 내보내기 던짐').toBeUndefined();
        expect(html, '★X1 qa HTML 제외').toBeNull();
      } else {
        expect(fg, '★X1 Figma 노드').not.toBeNull();
        expect(fg, '★X1 Figma 자리').toEqual({ x: ox, y: oy, floating: true });
        expect(html?.threw, 'HTML 내보내기 던짐').toBeUndefined();
        expect(html, '★X1 HTML 블럭').not.toBeNull();
        expect(html, '★X1 HTML 자리').toEqual({ pos: 'absolute', left: ox + 'px', top: oy + 'px' });
        /* PNG — 내보낸 그림 속 블럭 상자 = 모델 좌표(offsetX/Y) */
        const pn = await page.evaluate(async () => {
          const ex = await import('/js/io/export-image.js');
          const sec = document.getElementById('iS');
          document.getElementById('__iclone')?.remove();
          const clone = await ex.prepareCloneForCapture(sec, 860, true);
          ex.renderComponentsInClone?.(clone);
          clone.id = '__iclone'; clone.style.top = '0px'; clone.style.left = '0px';
          const cb = clone.querySelector('.' + (document.getElementById('iB').classList[0]) + '[data-overlay-block="true"]');
          if (!cb) return null;
          const c = clone.getBoundingClientRect(), r = cb.getBoundingClientRect(), k = c.width / clone.offsetWidth;
          return { x: Math.round((r.left - c.left) / k), y: Math.round((r.top - c.top) / k) };
        });
        expect(pn, '★X1 PNG 사본에 떠 있는 블럭').not.toBeNull();
        expect(near(pn.x, ox, 2) && near(pn.y, oy, 2), `★X1 PNG 자리 ${JSON.stringify(pn)} vs 모델 ${ox},${oy}`).toBe(true);
      }
      expect(errs, errs.join(' | ')).toEqual([]);
    });
  });
}

/* J1 조커 — 흐름에서도 X/Y 를 translate 로 쥔다(block-factory makeJokerBlock · prop-joker applyX). 공용 enterFloat 은 rect(translate 포함)로 left/top 을 굳히고 transform 을 안 걷는다 → 두 번 밀리나 · exitFloat 은 offsetX/Y 를 지운다 → transform 과 갈리나 */
test('J1 joker translate(40,20) — 띄워도 자리 그대로 · 끄면 바이트 처음 그대로', async ({ page }) => {
  const B = { ...BLOCKS.find((b) => b.name === 'joker'), opts: { width: 300, height: 120, x: 40, y: 20 } };
  const errs = await setup(page, B);
  await openPanel(page, B);
  const g0 = await geo(page), b0 = await bytes(page);
  expect(JSON.parse(b0).style, '[전제] 흐름 translate').toContain('translate(40px, 20px)');
  await toggle(page, B, true);
  const g1 = await geo(page);
  expect(g1.float, '[전제] 떠 있음').toBe(true);
  expect(near(g1.x, g0.x) && near(g1.y, g0.y), `★J1 자리 ${JSON.stringify([g0.x, g0.y])} → ${JSON.stringify([g1.x, g1.y])}`).toBe(true);
  await toggle(page, B, false);
  const g2 = await geo(page);
  expect(near(g2.x, g0.x) && near(g2.y, g0.y), `★J1 되돌린 자리 ${JSON.stringify([g0.x, g0.y])} → ${JSON.stringify([g2.x, g2.y])}`).toBe(true);
  expect(await bytes(page), '★J1 되돌린 style·dataset').toBe(b0);
  expect(errs, errs.join(' | ')).toEqual([]);
});
