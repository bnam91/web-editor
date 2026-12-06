/* ial-width-copy.dom.spec.js — IAL-WIDTH-CHANGES-ON-TOGGLE-01 재현(현빈 프로젝트 «사본» · 지디가 준 12-03 사본 · 원본 손·읽기 0)
 *
 * 입력: env PROJ_COPY_DIR = 사본을 푼 폴더(탑이 격리 임시 폴더에 풂) — 그 아래에서 tb_hutg1_7gn16xg 든 proj.json 을 찾아 «읽기만» 한다(쓰기 0)
 * 길: 앱 열기 길(applyProjectData · open-nosave 꼴) → 그 블럭이 든 쪽 → 고름 + 패널 → IAL 단추(#txt-overlay-toggle) 켬 → 끔
 * 잼: 켜기 전 = 켠 뒤 = 끈 뒤 화면 상자(getBoundingClientRect ±1px) · 끈 뒤 ⌘Z 한 칸 = 켠 상태 · 콘솔 [실측]
 * 저장 0: 하네스에 electronAPI 저장 길 없음(localStorage 만) · 이 spec 은 fs 쓰기 0 · 사본 파일 바이트 전후 sha256 같음 단언
 * ⚠ 그림(goya-asset)은 하네스에서 안 실림 — 글 너비 재기엔 무관(높이 바뀌면 [실측]에 나옴)
 * 실행: PROJ_COPY_DIR=<풀린 폴더> npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/ial-width-copy.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const TB = 'tb_hutg1_7gn16xg';
const DIR = process.env.PROJ_COPY_DIR || '';
/* 지디 (가) — 켬 → 끔 왕복에서 허용하는 차 = IAL 이 «돌아갈 자리» 기억용으로 부모 section-inner 에 새로 단 id="anchor_*" 하나뿐(옛 동작 · 그 밖 바이트 같음) */
const newAnchors = (a, b) => [...b.matchAll(/ id="(anchor_[^"]*)"/g)].map((m) => m[1]).filter((id) => !a.includes(`id="${id}"`));
const stripIds = (b, ids) => ids.reduce((s, id) => s.split(` id="${id}"`).join(''), b);
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
function findProj(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) { const r = findProj(f); if (r) return r; }
    else if (e.name.endsWith('.json') && fs.statSync(f).size < 200e6 && fs.readFileSync(f, 'utf8').includes(TB) && fs.readFileSync(f, 'utf8').includes('"pages"')) return f;
  }
  return null;
}
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');

test('C1 사본 tb_hutg1_7gn16xg — IAL 켬·끔 = 화면 상자 그대로 · 끈 뒤 ⌘Z 한 칸 = 켠 상태', async ({ page }) => {
  test.skip(!DIR, 'PROJ_COPY_DIR 없음(사본 판에서만 돈다)');
  test.setTimeout(120000);
  const file = findProj(DIR);
  expect(file, `[전제] ${DIR} 아래 ${TB} 든 proj json`).toBeTruthy();
  const h0 = sha(file);
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  const pg = (data.pages || []).find((p) => String(p.canvas || '').includes(TB));
  expect(!!pg, '[전제] 그 블럭이 든 쪽').toBe(true);
  if (pg.id) data.currentPageId = pg.id;
  data.pages = [pg, ...data.pages.filter((p) => p !== pg)];

  await page.setViewportSize({ width: 1700, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate((d) => window.applyProjectData(d), data);
  await page.evaluate(() => window.applyZoom?.(100)); await waitZoomSettled(page, 100);
  await page.waitForFunction((id) => !!document.getElementById(id), TB, { timeout: 20000 });
  const pick = () => page.evaluate((id) => { const tb = document.getElementById(id); tb.scrollIntoView({ block: 'center' }); window.deselectAll?.(); window.selectBlock?.(id); window.showTextProperties(tb); }, TB);
  await pick(); await raf(page);
  await page.waitForSelector('#txt-overlay-toggle');
  await page.evaluate(() => { document.activeElement?.blur?.(); window.clearHistory?.(); });
  const box = () => page.evaluate((id) => { const tb = document.getElementById(id), e = window.OverlayFloat.posElOf(tb), r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    const chain = []; for (let p = e.parentElement; p && chain.length < 4 && !p.classList.contains('section-block'); p = p.parentElement) { const c = getComputedStyle(p); chain.push(`${p.className.split(' ')[0]}#${p.id}:${c.display}/${c.flexDirection}/${Math.round(p.getBoundingClientRect().width)}/${p.dataset.layout || ''}`); }
    return { r: [r.left, r.top, r.width, r.height].map((v) => Math.round(v)), ov: e.dataset.overlayBlock || null, id: e.id, sw: e.style.width, mw: e.style.maxWidth, dw: e.dataset.width ?? null, cw: cs.width, flex: cs.flex, as: cs.alignSelf, chain }; }, TB);
  const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 1);
  const bdiff = (a, b) => { if (a === b) return null; let i = 0; while (i < a.length && a[i] === b[i]) i++; let j = 0; while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
    return { at: i, pre: a.slice(Math.max(0, i - 80), i), a: a.slice(i, a.length - j), b: b.slice(i, b.length - j) }; };   // 다른 토막 그대로(고정 창 0)
  const ser = () => page.evaluate(() => window.getSerializedCanvas());
  const toggle = async () => { await pick(); await page.locator('#txt-overlay-toggle').click(); await raf(page); await raf(page); };

  const b0 = await box(), s0 = await ser();
  expect(b0.ov, '[전제] 흐름(IAL 꺼짐)').toBe(null);
  await toggle(); const b1 = await box();
  await toggle(); const b2 = await box(), s2 = await ser();
  console.log('[왕복 바이트 차]', JSON.stringify(bdiff(s0, s2)));
  console.log('[실측]', JSON.stringify({ b0, b1, b2 }));
  expect(b1.ov, '[전제] 켬 = 표식').toBe('true');
  expect(near(b1.r, b0.r), `★켬 = 화면 상자 그대로 ${JSON.stringify([b0.r, b1.r])}`).toBe(true);
  expect(b2.ov, '[전제] 끔 = 흐름').toBe(null);
  expect(near(b2.r, b0.r), `★끔 = 처음 상자 그대로 ${JSON.stringify([b0.r, b2.r])}`).toBe(true);
  const ids = newAnchors(s0, s2), inner = await page.evaluate((ids) => ids.map((id) => document.getElementById(id)?.classList.contains('section-inner') ?? null), ids);
  expect([ids.length <= 1, inner.every(Boolean)], `[허용] 새 id = section-inner 의 anchor_* 하나까지 ${JSON.stringify({ ids, inner })}`).toEqual([true, true]);
  expect(stripIds(s2, ids) === s0, '★켬 → 끔 왕복 뒤 저장 바이트(캔버스 직렬화) = 켜기 전 · 허용 차 = section-inner anchor id 하나(지디 덧 ② · (가))').toBe(true);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await raf(page); await raf(page);
  const b3 = await box();
  console.log('[실측 ⌘Z]', JSON.stringify(b3));
  expect([b3.ov, near(b3.r, b1.r)], `★⌘Z 한 칸 = 켠 상태 ${JSON.stringify([b1.r, b3.r])}`).toEqual(['true', true]);
  expect(sha(file), '[지킴] 사본 파일 바이트 그대로(저장 0)').toBe(h0);
  console.log('[콘솔 오류]', JSON.stringify(errs.slice(0, 8)));   // 사본은 그림이 안 실려 오류가 날 수 있음 — 판정엔 안 씀(로그만)
});
