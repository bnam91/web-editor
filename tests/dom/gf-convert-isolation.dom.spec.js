/* gf-convert-isolation.dom.spec.js — 판정 3 ②(칸 isolation:isolate) 짚기 셋(대성·지디 261126).
 * (a) 칸 위에 겹친 떠 있는 블럭(스티커 · 섹션 직속 absolute)이 변환 뒤에도 칸 «위» — elementFromPoint + PNG 픽셀 차(변환 전과 같음).
 *     두 차례: 보통(스티커 = 섹션 끝 자식 · sticker-block.js:963) · 짓궂은(스티커를 흐름 앞으로 옮김 — 닿을 길이 있는지 따로 적음).
 * (b) mix-blend-mode — 형광펜 스티커(highlight · multiply · editor-blocks.css:4643~)가 칸 바탕·글과 섞인 그림이 변환 전과 같다(PNG).
 * (c) Figma JSON(isolation 이 안 나감) — 섹션 블럭 차례에서 스티커가 그리드 뒤(= 위) · 새 호스트 칸은 r,c 차례 프레임이고 칸 안 글은 그 칸의 자식(칸 = 한 덩어리).
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/gf-convert-isolation.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const T = (type, text, x) => ({ type, text, ...x });
/* 좁은 열 + 긴 글(넘침) + 칸 바탕 — 칠하는 차례가 드러나는 장면 */
const OPTS = {
  cols: [{ width: 1, bg: '#123456', lines: [T('h1', '가나다라마바')] }, { width: 1, bg: '#ff0000', lines: [T('h2', '넘치는 긴 제목 글자')] }, { width: 2, bg: '#00aa55', lines: [T('body', '본문')] }],
  rows: [{ height: 'auto' }, { height: 160 }],
  cells: [[{}, {}, {}], [{ lines: [T('h2', '아래 칸 글')] }, { bg: '#eeeeee', lines: [T('h1', '짧')] }, { lines: [T('caption', '끝')] }]],
  gap: 16,
};
const PX_MAX = 0.0005;
async function installCdpCapture(page) {
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height }) => {
    const r = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: 1 }, captureBeyondViewport: true, fromSurface: true });
    return r.data;
  });
  await page.evaluate(() => { const old = window.electronAPI; window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : old?.[k]) }); });
}
const png = (page, key) => page.evaluate(async (key) => {
  window.deselectAll?.();
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const url = await window.exportSection(document.querySelector('#canvas .section-block'), 'png', 860, { returnDataUrl: true });
  const im = new Image(); im.src = url; await im.decode();
  const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
  (window.__px ||= {})[key] = g.getImageData(0, 0, im.width, im.height).data;
  return { w: im.width, h: im.height };
}, key);
const pxDiff = (page) => page.evaluate(() => { const a = window.__px.a, b = window.__px.b; let bad = 0;
  for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) > 48 || Math.abs(a[i + 1] - b[i + 1]) > 48 || Math.abs(a[i + 2] - b[i + 2]) > 48) bad++;
  return bad; });
/* 스티커 둘(보통 · 형광펜) — 칸 (0,1)·(1,0) 가운데에 겹쳐 놓는다. 반환: 각 스티커 가운데 화면 점 */
async function scene(page, stickerFirst) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  await installCdpCapture(page);
  const id = await page.evaluate(async ({ o, stickerFirst }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec);
    const { block } = window.addGridBlock(o); block.dataset.rowGap = '10'; window.renderGridBlock(block);
    const S = sec.getBoundingClientRect(), z = S.width / sec.offsetWidth;
    const at = (r, cc) => { const k = block.querySelector(`.grd-cell[data-r="${r}"][data-c="${cc}"]`).getBoundingClientRect(); return { x: Math.round((k.left - S.left) / z + 10), y: Math.round((k.top - S.top) / z + 20) }; };
    window.deselectAll(); window.selectSection(sec);
    window.addStickerBlock({ shape: 'circle', ...at(0, 1), size: 90 });
    window.deselectAll(); window.selectSection(sec);
    window.addStickerBlock({ shape: 'highlight', ...at(1, 0), hlW: 220, hlH: 50 });
    /* 오버레이(IAL) 글 — 섹션 기본 글 블럭을 띄워 칸 (0,2) 위로(overlay-float.js enterFloat · 섹션 끝 자식 · z 는 잰다) */
    const tb = sec.querySelector('.text-block'), pos = window.OverlayFloat.posElOf(tb);
    window.OverlayFloat.enterFloat(pos);
    const p2 = at(0, 2); pos.style.left = p2.x + 'px'; pos.style.top = p2.y + 'px'; pos.classList.add('gf-iso-float');
    const st = [...sec.querySelectorAll('.sticker-block'), pos];
    if (stickerFirst) { const first = sec.firstElementChild; st.forEach((s) => sec.insertBefore(s, first)); }
    st.forEach((s, i) => { s.id ||= 'stk' + i; });
    window.deselectAll(); window.clearHistory?.(); window.pushHistory?.();
    return block.id;
  }, { o: OPTS, stickerFirst });
  return { errs, id };
}
const hits = (page) => page.evaluate(() => [...document.querySelectorAll('#canvas .sticker-block, #canvas .gf-iso-float')].map((s) => {
  const r = s.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return { shape: s.dataset.shape || 'overlay-text', z: getComputedStyle(s).zIndex, blend: getComputedStyle(s).mixBlendMode, top: !!e && s.contains(e) };
}));

for (const [name, first] of [['보통 차례(스티커 = 섹션 끝)', false], ['짓궂은 차례(스티커를 흐름 앞으로)', true]]) {
  test(`I1 ${name} — 스티커가 칸 위 · 형광펜 섞임 · PNG 같음`, async ({ page }) => {
    const { errs, id } = await scene(page, first);
    const h0 = await hits(page);
    await png(page, 'a');
    const ok = await page.evaluate((id) => window.gfConvertGridToFrame(document.getElementById(id)).ok, id);
    expect(ok).toBe(true);
    const h1 = await hits(page);
    const b = await png(page, 'b');
    const bad = await pxDiff(page);
    console.log(`[iso ${name}] 앞 ${JSON.stringify(h0)} · 뒤 ${JSON.stringify(h1)} · 다른 픽셀 ${bad} = ${(100 * bad / (b.w * b.h)).toFixed(3)}%`);
    expect(h1).toEqual(h0);
    expect(bad / (b.w * b.h)).toBeLessThanOrEqual(PX_MAX);
    expect(errs).toEqual([]);
  });
}

test('I2 Figma JSON — 스티커가 그리드 뒤(위) · 새 호스트 칸 = r,c 차례 프레임 · 칸 글은 그 칸 자식 · 칸 자르기 끔', async ({ page }) => {
  const { errs, id } = await scene(page, false);
  const shape = async () => page.evaluate(() => {
    const j = window.buildFigmaExportJSON(null, {});
    const sec = (j.sections || [])[0] || {};
    const kind = (b) => (b && (b.type || (b.columns ? 'columns' : '?')));
    const blocks = sec.blocks || [];
    const gi = blocks.findIndex((b) => /^grd_/.test(b.id || '') || (b.type === 'frame' && (b.children || []).length === 6));
    const host = blocks[gi] || {};
    return { order: blocks.map((b) => [kind(b), b.id || '']), gi, floats: blocks.map((b, i) => (/^stk_|^tf|overlay/.test(b.id || '') || b.free ? i : -1)).filter((i) => i >= 0),
      cells: (host.children || []).map((c) => { const b = c.block || c; return [b.name || '', !!b.noClip, (b.children || []).map((k) => kind(k.block || k)).join('+')]; }) };
  });
  const before = await shape();
  await page.evaluate((id) => window.gfConvertGridToFrame(document.getElementById(id)), id);
  const after = await shape();
  console.log('[iso figma] 앞 ' + JSON.stringify(before) + '\n[iso figma] 뒤 ' + JSON.stringify(after));
  expect(after.gi).toBe(before.gi);   // 그리드 자리(섹션 블럭 차례) 그대로
  expect(after.order.slice(after.gi + 1).map((x) => x[1])).toEqual(before.order.slice(before.gi + 1).map((x) => x[1]));   // 그 뒤(= Figma 에서 위) 블럭들 같음
  expect(after.cells.length).toBe(6);
  expect(after.cells.every((c) => c[1] && c[2].length > 0), '칸 = 자르기 끔 프레임 · 칸 글은 그 칸 자식').toBe(true);
  expect(errs).toEqual([]);
});
