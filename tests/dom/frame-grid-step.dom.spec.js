/* frame-grid-step.dom.spec.js — 시트 «그리드=프레임모드» 15 GRID-FRAME-GAP-GRIDSTEP-01 · 새 프레임 그리드 «신호등»(칸 차례 강조)
 * 기준 = 옛 grid-step(js/blocks/grid-step.js · tests/dom/grid-step.dom.spec.js G1~G4) — 같은 입구(오른쪽 패널 GIF 단추) · 같은 효과 셋 · 같은 저장 키(data-anim-fx · data-anim-step).
 * F1 호스트 패널 GIF 단추 → 효과 = 신호등 셋 · 미리보기 강조가 칸을 옮겨 감 · F2 GIF 저장(오염 0 · ≤60 · 강조 색 · 바탕 그림 · 칸 3)
 * F3 dataset · 저장 왕복 · F4 캔버스 재생(▶ · 덮개 강조 · Esc) · F5 칸 차례 = 행 우선(DOM 순서가 아니라 자리 · 칸 수 바꾼 뒤)
 * 옛 그리드 = grid-step.dom.spec.js 그대로 초록(회귀 지킴 · 같은 판에서 돌림).
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

const GREEN = '#00ff00';
async function scene(page, { cols = 3, rows = 1 } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  /* 바탕 그림 찍기 = 진짜 CDP 로(grid-step.dom.spec.js scene 과 같은 까닭 · 하네스 electronAPI 가짜는 captureSectionCdp 가 null) */
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height, scale = 1 }) => (await cdp.send('Page.captureScreenshot', {
    format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: scale > 0 && scale <= 4 ? scale : 1 },
    captureBeyondViewport: true, fromSurface: true })).data);
  await page.evaluate(() => { const real = window.electronAPI; window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : real[k]) }); });
  const id = await page.evaluate(async ({ GREEN, cols, rows }) => {
    window.__admin = { state: () => ({ isAdmin: true }) };
    window.DesignSystem.getColorVars = () => ({ primary: GREEN, secondary: '#333333', accent: '#ff6b6b' });
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    const id = window.addFrameGrid({ cols, rows, cellPad: 16 }); const h = document.getElementById(id);
    const names = ['하나', '둘', '셋', '넷', '다섯', '여섯'];
    [...h.children].filter((k) => k.dataset.gridCell === 'true').forEach((k, i) => {
      const b0 = new Set(document.querySelectorAll('.text-block'));
      window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
      window.addTextBlock('body', { content: names[i] || String(i) });
      const t = [...document.querySelectorAll('.text-block')].find((x) => !b0.has(x));
      const unit = t.closest('.row') && t.closest('.row').parentElement?.classList.contains('section-inner') ? t.closest('.row') : t;
      k.appendChild(unit);
    });
    window.rebindAll(); window.clearHistory?.();
    window.deselectAll(); h.classList.add('selected'); window._activeFrame = h; window.showFrameProperties(h);
    return id;
  }, { GREEN, cols, rows });
  return { errs, id };
}
const green = (page, sel) => page.evaluate((sel) => {
  const cv = document.querySelector(sel); if (!cv) return null;
  const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, W = cv.width;
  let n = 0, sx = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i] < 80 && d[i + 1] > 200 && d[i + 2] < 80) { n++; sx += (i / 4) % W; }
  return { n, cx: n ? Math.round(sx / n / (W / 3)) : -1 };
}, sel);
/* ★차림 바뀜(S · 9b1093d3f 탑 14052 교차 2/4 · 현빈 12765 Q2): 새 그리드 호스트·머리띠 GIF 단추 = Export 절 → 표준 GIF 절(#ss-anim-section · 첫 접힘)
   → 사람 길 = GIF 절 머리 접기 단추로 편 뒤 누름 · 단추 id·모달·효과 단언 무변 */
async function openGifSection(page) {
  const fold = page.locator('#panel-right .prop-section[data-sec="gif"] > .prop-sec-head [data-fold-for]');
  await expect(fold, '[전제] GIF 절 머리 접기 단추').toHaveCount(1);
  if ((await fold.getAttribute('aria-expanded')) !== 'true') await fold.click();
  await expect(fold, '[전제] GIF 절 펴짐').toHaveAttribute('aria-expanded', 'true');
}
async function openOutline(page) {
  await openGifSection(page);
  await expect(page.locator('#open-anim-btn'), '[전제] 그리드 호스트 패널 GIF 단추').toBeVisible();
  await page.click('#open-anim-btn');
  await expect(page.locator('#anim-gif-modal')).toBeVisible();
  await page.click('#anim-list .anim-item[data-id="step-outline"]');
}

test('F1 호스트 패널 GIF 단추 → 신호등 셋 · 미리보기 강조가 칸을 옮겨 감', async ({ page }) => {
  const { errs } = await scene(page);
  await openGifSection(page);   // ★차림(9b1093d3f · 표준 GIF 절 첫 접힘)
  await expect(page.locator('#open-anim-btn'), '그리드 호스트 패널 GIF 단추').toBeVisible();
  await page.click('#open-anim-btn');
  expect(await page.evaluate(() => [...document.querySelectorAll('#anim-list .anim-item')].map((e) => e.dataset.id)), '효과 목록 = 신호등').toEqual(['step-fill', 'step-outline', 'step-pop']);
  await expect(page.locator('#anim-step-past-row'), '지난 칸 칸').toBeVisible();
  await expect(page.locator('#anim-per-line'), '글자 칸 숨김').toBeHidden();
  await page.click('#anim-list .anim-item[data-id="step-outline"]');
  await expect.poll(async () => (await green(page, '#anim-preview-canvas'))?.n, { timeout: 15000, message: '미리보기에 강조 색 없음' }).toBeGreaterThan(0);
  const seen = new Set();
  await expect.poll(async () => { const g = await green(page, '#anim-preview-canvas'); if (g && g.n) seen.add(g.cx); return seen.size; },
    { timeout: 15000, message: '강조가 칸을 옮겨 가지 않음' }).toBeGreaterThanOrEqual(2);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F2 GIF 저장 — 오염 0 · ≤60 · 강조 색 · 바탕 그림 · 칸 3', async ({ page }) => {
  const { errs, id } = await scene(page);
  await openOutline(page);
  await expect.poll(async () => (await green(page, '#anim-preview-canvas'))?.n, { timeout: 15000 }).toBeGreaterThan(0);
  await page.evaluate(() => {
    window.__gif = { frames: 0, err: null, green: false, w: 0 };
    window.__realGIF = window.GIF;
    window.GIF = class {
      constructor(o) { this.o = o; this.h = {}; window.__gif.w = o.width; }
      addFrame(ctx) {
        try { const d = ctx.getImageData(0, 0, this.o.width, this.o.height).data; window.__gif.frames++;
          if (!window.__gif.green) for (let i = 0; i < d.length; i += 4) if (d[i] < 80 && d[i + 1] > 200 && d[i + 2] < 80) { window.__gif.green = true; break; }
        } catch (e) { window.__gif.err = String(e); throw e; }
      }
      on(ev, f) { this.h[ev] = f; }
      render() { this.h.finished?.(new Blob(['GIF89a'], { type: 'image/gif' })); }
    };
  });
  const want = Number((await page.textContent('#anim-loop-info')).match(/GIF (\d+)프레임/)[1]);
  await page.click('.anim-export-btn');
  await expect.poll(() => page.evaluate(() => window.__gif.frames), { message: '[전제] 프레임이 쌓였다' }).toBe(want);
  const g = await page.evaluate((id) => { window.GIF = window.__realGIF; const b = document.getElementById(id);
    return { ...window.__gif, base: !!(b._stepBase && b._stepBase.base && b._stepBase.base.width > 0), cells: b._stepBase?.cells?.length, capErr: b._stepBase?.err ?? null }; }, id);
  expect([g.err, g.green, g.frames <= 60, g.base, g.cells, g.capErr], `GIF 저장 — ${JSON.stringify(g)}`).toEqual([null, true, true, true, 3, null]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F3 저장 — 호스트 dataset · 저장 왕복', async ({ page }) => {
  const { errs, id } = await scene(page);
  await openGifSection(page);   // ★차림(9b1093d3f · 표준 GIF 절 첫 접힘)
  await page.click('#open-anim-btn');
  await page.click('#anim-list .anim-item[data-id="step-pop"]');
  await page.selectOption('#anim-step-past', 'stack');
  await page.evaluate(() => window.closeAnimModal());
  const keys = () => page.evaluate((id) => { const b = document.getElementById(id); return b && { fx: b.dataset.animFx, step: JSON.parse(b.dataset.animStep || '{}') }; }, id);
  expect(await keys(), '호스트에 저장').toEqual({ fx: 'step-pop', step: { past: 'stack' } });
  await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); });
  await expect.poll(keys, { message: '저장 왕복 뒤 다름' }).toEqual({ fx: 'step-pop', step: { past: 'stack' } });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F4 캔버스 재생 — 고른 호스트 ▶ · 덮개 강조 · Esc 끝', async ({ page }) => {
  const { errs, id } = await scene(page);
  await openOutline(page);
  await page.evaluate(() => window.closeAnimModal());
  const box = await page.locator(`#canvas #${id}`).boundingBox();   // #canvas 안만(미리보기·찍기 사본이 같은 id 로 밖에 있다 — grid-step G4 도 #canvas 로 좁힘)
  await page.mouse.move(box.x + 4, box.y + 4);   // 칸 안쪽 여백(글자 블럭 밖) — 호버 대상 = 호스트(글자에 올리면 글자 블럭이 잡힌다)
  await expect(page.locator('#anim-tb-play'), '효과 고른 호스트 ▶').toBeVisible();
  await page.click('#anim-tb-play');
  await expect(page.locator('#anim-canvas-play')).toHaveCount(1);
  await expect.poll(async () => (await green(page, '#anim-canvas-play'))?.n, { timeout: 15000, message: '덮개에 강조 색 없음' }).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('#anim-canvas-play')).toHaveCount(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F5 칸 차례 = 행 우선(자리) — 2×1 → 2×2 로 늘린 뒤(새 칸은 DOM 끝) 차례가 (0,0)(0,1)(1,0)(1,1)', async ({ page }) => {
  const { errs, id } = await scene(page, { cols: 1, rows: 2 });
  const r = await page.evaluate(async (id) => {
    const h = document.getElementById(id);
    window.frameGridResize(h, 2, 2);   // DOM = (0,0)(1,0) 뒤에 (0,1)(1,1)
    /* ★차림 고침(빚 · 네갭 가름): 지금 _settleCells 가 늘린 뒤 DOM 을 이미 행 우선으로 둠 → [전제](DOM ≠ 행 우선) 낡음 · 전제 뜻 그대로 두려고 DOM 을 거꾸로 섞음(자리 = data-gr/gc · 그림 무변) · 본 단언(차례 = 자리 행 우선) 그대로 */
    [...h.children].filter((k) => k.dataset.gridCell === 'true').reverse().forEach((k) => h.appendChild(k));
    const dom = [...h.children].filter((k) => k.dataset.gridCell === 'true').map((k) => `${k.dataset.gr}${k.dataset.gc}`);
    h._stepBase = null; const S = await window.stepPrepare(h);
    const kr = [...h.children].filter((k) => k.dataset.gridCell === 'true').map((k) => ({ rc: `${k.dataset.gr}${k.dataset.gc}`, x: k.offsetLeft, y: k.offsetTop }));
    const at = (c) => kr.reduce((b, k) => (Math.abs(k.x - c.x) + Math.abs(k.y - c.y) < Math.abs(b.x - c.x) + Math.abs(b.y - c.y) ? k : b), kr[0]).rc;
    return { dom, order: (S.cells || []).map(at), n: S.cells?.length };
  }, id);
  console.log('[F5]', JSON.stringify(r));
  expect(r.dom, '[전제] DOM 순서는 행 우선이 아님').not.toEqual(['00', '01', '10', '11']);
  expect(r.order, '차례 = 행 우선').toEqual(['00', '01', '10', '11']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
