/* frame-grid-handle-outline.dom.spec.js — 현빈 12690 · 지디(샤샤 몫): 새 그리드(.frame-block[data-layout="grid"]) 머리띠·칸 경계 = 옛 그리드 꼴
 *   옛 정본: 머리띠 = css/editor-blocks.css `#ss-handles-overlay > .grd-headband`(t3-04 U2a · 점선 --ui-divider · 두께 --ui-handle-border-w · --ui-radius-sm · 바탕 --ui-bg-elevated · 글 --ui-text-muted · A·B / 1·2)
 *            칸 경계 = 같은 파일 `#canvas .grid-block.selected > .grd-inner > .grd-cell`(--sel-outline-w dashed --sel-color-hover · offset 안쪽)
 *   ★진짜 클릭 — 하단 툴바 #fp-newgrid-btn(page.mouse) 로 만들고, 레이어 호스트 줄(page.mouse) 로 고른다.
 *   H1 머리띠 계산 꼴 = 토큰 값(점선 · 두께 · 색 · 모서리 · 바탕) + 글 붙음 · 새 hex 0 은 «토큰과 같은 계산값»으로 잰다
 *   O1 고른 동안 칸마다 점선 아웃라인(수 = 칸 수 · 색·두께 = 토큰) · O2 고름 풀면 0
 *   S1 저장 0 — 고르기 전·고른 동안 getSerializedCanvas 바이트 같음(꾸밈이 저장에 안 샘)
 *   기다림 = goto load 뒤 전역 한 번 확인 · 두 프레임(rAF) 한 번 · 고리 0 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { ROOT, ORIGIN } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)
const PID = 'proj_1700000012690';
test.describe.configure({ timeout: 90000 });
const MIME = { '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png' };

async function boot(page) {
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.setViewportSize({ width: 1500, height: 1200 });
  await page.addInitScript(() => { window.electronAPI = new Proxy({}, { get: () => (() => Promise.resolve(null)) }); window.prompt = () => null; });
  await page.route(`${ORIGIN}/**`, async (r) => {
    const u = new URL(r.request().url());
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ contentType: MIME[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  await page.goto(`${ORIGIN}/index.html?project=${PID}`);   // load = 모듈 스크립트 다 돈 뒤
  const ok = await page.evaluate(() => typeof window.addFrameGrid === 'function' && typeof window.getSerializedCanvas === 'function' && !!document.getElementById('fp-newgrid-btn'));
  expect(ok, '[전제] 앱 전역·새 그리드 단추').toBe(true);
  return errs;
}
const frames2 = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const clickEl = async (page, sel) => { const b = await page.locator(sel).first().boundingBox(); expect(b, `[전제] ${sel} 화면에 있음`).toBeTruthy(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await frames2(page); };

async function scene(page) {
  await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); sec.querySelectorAll('[data-text-frame]').forEach((t) => t.remove());
    window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
  });
  const before = await page.evaluate(() => document.querySelectorAll('#canvas .frame-block[data-layout="grid"]').length);
  await clickEl(page, '#fp-newgrid-btn');   // ★진짜 클릭 — 만들기
  const id = await page.evaluate((n) => { const a = document.querySelectorAll('#canvas .frame-block[data-layout="grid"]'); return a.length === n + 1 ? a[a.length - 1].id : null; }, before);
  expect(id, '[전제] 단추 한 번 = 새 그리드 하나').toBeTruthy();
  await page.evaluate((hid) => { window.buildLayerPanel?.(); const h = document.getElementById(hid); h.scrollIntoView({ block: 'center', behavior: 'instant' }); h._layerItem?.scrollIntoView({ block: 'center', behavior: 'instant' }); }, id);
  await frames2(page);
  return id;
}
async function selectHost(page, id) {
  const has = await page.evaluate((hid) => !!document.getElementById(hid)._layerItem, id);
  expect(has, '[전제] 호스트 레이어 줄').toBe(true);
  const b = await page.evaluate((hid) => { const r = document.getElementById(hid)._layerItem.getBoundingClientRect(); return { x: r.x + Math.min(40, r.width / 2), y: r.y + r.height / 2 }; }, id);
  await page.mouse.click(b.x, b.y);   // ★진짜 클릭 — 고르기
  await frames2(page);
  expect(await page.evaluate((hid) => document.getElementById(hid).classList.contains('selected'), id), '[전제] 호스트 고름').toBe(true);
}
/* 토큰 → 계산값(같은 층 · 같은 속성으로 재서 견줌) */
const tok = (page, decl) => page.evaluate((d) => { const o = document.getElementById('ss-handles-overlay') || document.body; const e = document.createElement('div'); e.style.cssText = 'position:fixed;left:-99px;top:-99px;border-style:solid;outline-style:solid;' + d; o.appendChild(e); const cs = getComputedStyle(e);
  const v = { bw: cs.borderTopWidth, bc: cs.borderTopColor, bg: cs.backgroundColor, br: cs.borderTopLeftRadius, ow: cs.outlineWidth, oc: cs.outlineColor }; e.remove(); return v; }, decl);

test('H1 머리띠 = 옛 .grd-headband 꼴(점선 · --ui-handle-border-w · --ui-divider · --ui-radius-sm · --ui-bg-elevated · 글 붙음)', async ({ page }) => {
  const errs = await boot(page); const id = await scene(page); await selectHost(page, id);
  const bands = await page.evaluate(() => [...document.querySelectorAll('#ss-handles-overlay > .fg-band')].map((b) => { const cs = getComputedStyle(b);
    return { axis: b.dataset.axis, bs: cs.borderTopStyle, bw: cs.borderTopWidth, bc: cs.borderTopColor, bg: cs.backgroundColor, br: cs.borderTopLeftRadius, txt: b.textContent.trim() }; }));
  expect(bands.length, '[전제] 머리띠 = 열 2 + 행 1').toBe(3);
  const t = await tok(page, 'border-width:var(--ui-handle-border-w);border-color:var(--ui-divider);background:var(--ui-bg-elevated);border-radius:var(--ui-radius-sm);');
  for (const b of bands) {
    expect(b.bs, `${b.axis} 점선`).toBe('dashed');
    expect(b.bw, `${b.axis} 두께 = --ui-handle-border-w`).toBe(t.bw);
    expect(b.bc, `${b.axis} 색 = --ui-divider`).toBe(t.bc);
    expect(b.br, `${b.axis} 모서리 = --ui-radius-sm`).toBe(t.br);
    expect(b.bg, `${b.axis} 바탕 = --ui-bg-elevated`).toBe(t.bg);
    expect(b.txt, `${b.axis} 글(A·B / 1·2)`).not.toBe('');
  }
  expect(bands.filter((b) => b.axis === 'col').map((b) => b.txt), '열 글 = A B').toEqual(['A', 'B']);
  expect(bands.filter((b) => b.axis === 'row').map((b) => b.txt), '행 글 = 1').toEqual(['1']);
  expect(errs).toEqual([]);
});

test('O1 O2 고른 동안 칸마다 점선 아웃라인(수 = 칸 수 · --sel-outline-w · --sel-color-hover) · 고름 풀면 0', async ({ page }) => {
  const errs = await boot(page); const id = await scene(page); await selectHost(page, id);
  const read = () => page.evaluate((hid) => [...document.getElementById(hid).children].filter((k) => window.isFrameGridCell(k)).map((k) => { const cs = getComputedStyle(k); return { os: cs.outlineStyle, ow: cs.outlineWidth, oc: cs.outlineColor }; }), id);
  const t = await tok(page, 'outline-width:var(--sel-outline-w);outline-color:var(--sel-color-hover);');
  const on = await read();
  expect(on.length, '[전제] 칸 2').toBe(2);
  expect(on.filter((o) => o.os === 'dashed').length, 'O1 점선 아웃라인 수 = 칸 수').toBe(on.length);
  for (const o of on) { expect(o.ow, 'O1 두께 = --sel-outline-w').toBe(t.ow); expect(o.oc, 'O1 색 = --sel-color-hover').toBe(t.oc); }
  await page.evaluate(() => window.deselectAll()); await frames2(page);
  const off = await read();
  expect(off.filter((o) => o.os === 'dashed').length, 'O2 고름 풀면 칸 점선 0').toBe(0);
  expect(errs).toEqual([]);
});

test('S1 저장 0 — 고르기 전·고른 동안 저장 바이트 같음', async ({ page }) => {
  const errs = await boot(page); const id = await scene(page);
  const a = await page.evaluate(() => window.getSerializedCanvas());
  await selectHost(page, id);
  const b = await page.evaluate(() => window.getSerializedCanvas());
  expect(typeof a === 'string' ? a.length : JSON.stringify(a).length, '[전제] 저장본 있음').toBeGreaterThan(100);
  expect(JSON.stringify(b), 'S1 저장 바이트 같음').toBe(JSON.stringify(a));
  expect(errs).toEqual([]);
});
