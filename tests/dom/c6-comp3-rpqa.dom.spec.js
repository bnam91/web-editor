/* c6-comp3-rpqa.dom.spec.js — 차례 6 · 실앱채점2 ◑ 되돌림 넷(근거 = 인텔 /tmp/GRADE-A57-묶음2.md·묶음3.md) · 짝 빨강(시험 = fill · 고침 = comp3 · 현빈 13086)
 *   125 B2  RP-STD2-MATRIX-B2 — 여러 고름(흐름 · 떠 있는 둘 다) 패널에 Appearance(Opacity) 절 · 바꾸면 고른 블럭 모두 · 이력 한 칸
 *   127 B5  RP-STD2-MATRIX-B5 — 카드(심플) 제목·설명 색 칸 = .prop-color-field 꼴(옛 id 그대로) · 라벨 배경 둘도 .prop-color-field 안
 *   137 B15 RP-STD2-MATRIX-B15 — 여러 고름 머리 = blockHeaderHTML 꼴(prop-block-label > prop-block-icon + prop-block-info) · «N개 선택됨» 글 그대로
 *   219     RPQA-G1-COLLAB-01 — 콜라보 꺼짐 = 개수 칸 disabled + title «콜라보를 켜면…» · 켜면(체크 진짜 클릭) 살아남
 * 바탕 빨강 = C4 f3d71b4a2 · 고침 초록 = comp3 c16ddca83(tp/0914-c6-comp3)
 * 실행(자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/c6-comp3-rpqa.dom.spec.js */
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { bootApp, ROOT } = require('./_root-harness.js');
const { clickAt, freePointOn } = require('./_click-at.js');
const { expectOneUndoStep } = require('./_history-step.js');

const REPO = path.resolve(__dirname, '..', '..');
const SEC = `
<div class="section-block" id="secA" data-section="1" style="height:900px;background:#eee;">
  <div class="section-hitzone"><span class="section-label">A</span></div>
  <div class="section-inner" id="innerA" style="padding-left:32px;padding-right:32px;">
    <div class="frame-block" id="tfA" data-text-frame="true"><div class="text-block" id="tbA" data-type="body"><div class="tb-body" contenteditable="false">글자 하나</div></div></div>
    <div class="frame-block" id="tfB" data-text-frame="true"><div class="text-block" id="tbB" data-type="body"><div class="tb-body" contenteditable="false">글자 둘</div></div></div>
    <div class="gap-block" id="gapA" data-type="gap" style="height:600px;"></div>
  </div>
</div>`;

async function waitZoomSettled(page) {   // sticker-multisel-c1 과 같은 자(배율 보간 끝 = 계산 배율 · 도는 전환 0)
  await page.waitForFunction(() => { const S = document.getElementById('canvas-scaler'), z = Number(window.currentZoom);
    if (!S || !Number.isFinite(z) || S.getAnimations().length) return false;
    const tf = getComputedStyle(S).transform, m = /^matrix\(([^,]+),/.exec(tf), k = tf === 'none' ? 1 : m ? Number(m[1]) : NaN;
    return Math.abs(k - z / 100) < 1e-3; }, null, { timeout: 5000 });
}
async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate((html) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', html); window.rebindAll?.(); window.deselectAll?.(); }, SEC);
  await waitZoomSettled(page);
  return errs;
}
async function clickBlock(page, id, mod) {   // 진짜 마우스 — 누르는 점이 그 블럭 위인지 clickAt 이 먼저 단언
  await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center' }), id);
  const [x, y] = await freePointOn(page, `[id="${id}"]`);
  if (mod) await page.keyboard.down(mod);
  try { await clickAt(page, x, y, { sel: `[id="${id}"]` }, { label: `${mod || 'plain'}→${id}` }); } finally { if (mod) await page.keyboard.up(mod); }
}
const panelName = (page) => page.evaluate(() => document.querySelector('#panel-right .prop-block-name')?.textContent?.trim() || '');
const head = (page) => page.evaluate(() => { const l = document.querySelector('#panel-right .prop-block-label');
  return l ? { icon: !!l.querySelector(':scope > .prop-block-icon svg'), info: !!l.querySelector(':scope > .prop-block-info'), name: l.querySelector(':scope > .prop-block-info > .prop-block-name')?.textContent.trim() || '', crumb: l.querySelector('.prop-breadcrumb')?.textContent.trim() || '' } : null; });
const opSec = (page) => page.evaluate(() => { const s = document.querySelector('#panel-right .prop-section[data-sec="appearance"]'), n = document.getElementById('msp-opacity');
  return { sec: !!s, num: !!n && !!s && s.contains(n), val: n ? n.value : null }; });
const ops = (page, ids) => page.evaluate((ids) => ids.map((id) => Math.round(window.readBlockOpacity(document.getElementById(id)))), ids);

/* 흐름 둘: 글 A 클릭 → 글 B ⇧클릭 = showFlowMultiSelPanel(«블록 멀티선택») */
async function flowTwo(page) {
  const errs = await scene(page);
  await clickBlock(page, 'tbA', null);
  await clickBlock(page, 'tbB', 'Shift');
  await expect.poll(() => panelName(page), { message: '전제: 흐름 둘 고름 = «2개 선택됨»' }).toBe('2개 선택됨');
  await expect.poll(() => head(page).then((h) => h && h.crumb)).toContain('멀티선택');
  return errs;
}
/* 떠 있는 둘: 스티커 둘 ⌘클릭 = showOverlayMultiSelPanel(«떠 있는 블럭 — 서로 맞춤») */
async function floatTwo(page) {
  const errs = await scene(page);
  const ids = await page.evaluate(() => { const out = []; for (const [x, y] of [[60, 120], [360, 120]]) { window.deselectAll?.(); window.selectSection?.(document.getElementById('secA'));
    const before = new Set(document.querySelectorAll('#secA > .sticker-block')); window.addStickerBlock({ shape: 'circle', x, y });
    const n = [...document.querySelectorAll('#secA > .sticker-block')].filter((b) => !before.has(b)); out.push(n.length === 1 ? n[0].id : 'ERR'); }
    window.deselectAll?.(); return out; });
  expect(ids, '전제: 스티커 둘이 섰다').not.toContain('ERR');
  await clickBlock(page, ids[0], null);
  await clickBlock(page, ids[1], 'Meta');
  await expect.poll(() => panelName(page), { message: '전제: 떠 있는 둘 고름 = «2개 선택됨»' }).toBe('2개 선택됨');
  await expect.poll(() => head(page).then((h) => h && h.crumb)).toContain('떠 있는 블럭');
  return { errs, ids };
}
async function opEdit(page, ids, label) {
  const o0 = await ops(page, ids);
  expect(o0, '전제: 고른 블럭 처음 불투명도 100').toEqual(ids.map(() => 100));
  await expectOneUndoStep(page, async () => {
    await page.fill('#msp-opacity', '40'); await page.press('#msp-opacity', 'Enter');
    await expect.poll(() => ops(page, ids), { message: `${label} — 고른 블럭 모두 40` }).toEqual(ids.map(() => 40));
  }, label);
}

test('125 B2a 흐름 여러 고름 — Appearance(Opacity) 절 · 바꾸면 둘 다 · 이력 한 칸', async ({ page }) => {
  const errs = await flowTwo(page);
  expect(await opSec(page), '★흐름 여러 고름 패널에 Appearance 절 + #msp-opacity').toMatchObject({ sec: true, num: true });
  await opEdit(page, ['tbA', 'tbB'], '흐름 여러 고름 불투명도');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('125 B2b 떠 있는 여러 고름 — Appearance(Opacity) 절 · 바꾸면 둘 다 · 이력 한 칸', async ({ page }) => {
  const { errs, ids } = await floatTwo(page);
  expect(await opSec(page), '★떠 있는 여러 고름 패널에 Appearance 절 + #msp-opacity').toMatchObject({ sec: true, num: true });
  await opEdit(page, ids, '떠 있는 여러 고름 불투명도');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('127 B5 카드 — 제목·설명 색 · 라벨 배경 둘 = .prop-color-field 꼴(옛 id 그대로)', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec);
    const made = window.makeCanvasBlock({ cardMode: 'simple' }); (sec.querySelector('.section-inner') || sec).appendChild(made.row); window.rebindAll?.(); window.deselectAll?.(); window.selectBlock?.(made.block.id); });
  await page.waitForSelector('#cvb-title-color-hex', { state: 'attached' });
  const ID = [['cvb-title-color-pick', 'cvb-title-color-hex'], ['cvb-desc-color-pick', 'cvb-desc-color-hex'], ['cvb-text-bg-pick', 'cvb-text-bg-raw'], ['cvb-text-bg-top-pick', 'cvb-text-bg-top-raw']];
  const r = await page.evaluate((ID) => ID.map(([c, h]) => { const ce = document.getElementById(c), he = document.getElementById(h), f = ce && ce.closest('.prop-color-field');
    return { c, there: !!ce && !!he, color: ce ? ce.type : null, field: !!f, same: !!f && f.contains(he), sw: !!f && !!f.querySelector('.prop-color-swatch') }; }), ID);
  console.log('B5', JSON.stringify(r));
  expect(r.filter((x) => !x.there).map((x) => x.c), '[지킴] 옛 id 그대로(색·글 칸 둘 다)').toEqual([]);
  expect(r.filter((x) => !(x.field && x.same && x.sw && x.color === 'color')).map((x) => x.c), '★네 칸 다 .prop-color-field(견본 + 글 칸 한 상자)').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('137 B15 여러 고름 머리 = blockHeaderHTML 꼴 — 흐름·떠 있는 둘 다 아이콘 + 정보 · «2개 선택됨» 그대로 · 손짠 머리 0', async ({ page }) => {
  /* 소스 — prop-multisel.js 여러 고름 패널 셋(freeLayout · 떠 있는 · 흐름) 머리는 공용 blockHeaderHTML 만(손짠 «prop-block-label» 글 0) */
  const src = fs.readFileSync(path.join(REPO, 'js/props/prop-multisel.js'), 'utf8');
  const hand = (src.match(/header:\s*`\s*<div class="prop-block-label"/g) || []).length, viaFn = (src.match(/header:\s*blockHeaderHTML\(/g) || []).length;
  console.log('B15 src', JSON.stringify({ hand, viaFn }));
  expect(hand, '★손짠 머리(header: `<div class="prop-block-label"…) 0').toBe(0);
  expect(viaFn, '★여러 고름 머리 셋 = blockHeaderHTML').toBe(3);
  const errs = await flowTwo(page);
  const h1 = await head(page);
  await page.evaluate(() => window.deselectAll?.());
  const f = await floatTwo(page);
  const h2 = await head(page);
  console.log('B15 dom', JSON.stringify({ flow: h1, float: h2 }));
  for (const [nm, h] of [['흐름', h1], ['떠 있는', h2]]) {
    expect(h && h.name, `[지킴] ${nm} 머리 글 «2개 선택됨» 그대로`).toBe('2개 선택됨');
    expect(h && h.info && h.icon, `★${nm} 머리 = prop-block-label > prop-block-icon(svg) + prop-block-info (blockHeaderHTML 풀 구조)`).toBe(true);
  }
  expect([...errs, ...f.errs], [...errs, ...f.errs].join(' | ')).toEqual([]);
});

/* 끔 판(f8 가름 261231 · s0pos): dstd FAMILY 다 false 로 낸 apply.js(앱 파일 손 0 · overlay) = 옛 한글 바이트 갈래 */
const offOverlay = () => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/: true/g, ': false'))]]);
test('219 콜라보 꺼짐 = 개수 칸 disabled + 까닭 title · 체크 켜면 살아남', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec); window.addAssetBlock('logo');
    window.__b = sec.querySelector('.asset-block'); window.showAssetProperties(window.__b); });
  await page.waitForSelector('#asset-collab-count-num', { state: 'attached' });
  const st = () => page.evaluate(() => { const n = document.getElementById('asset-collab-count-num'), t = document.getElementById('asset-collab-toggle');
    return { on: !!t && t.checked, dis: !!n && (n.disabled || n.getAttribute('aria-disabled') === 'true'), title: n ? (n.title || n.closest('.prop-row')?.getAttribute('title') || '') : null, collab: window.__b.dataset.collab || '1' }; });
  const off = await st();
  console.log('219 off', JSON.stringify(off));
  expect([off.on, off.collab], '전제: 콜라보 꺼짐(체크 끔 · collab 1)').toEqual([false, '1']);
  expect(off.dis, '★꺼짐 = 개수 칸 disabled').toBe(true);
  expect(off.title, '★까닭 title = 켬 영어 글자째(f8 가름 261231 · 끔 옛 한글 = 아래 219-off)').toBe('Turn on Collab to edit');
  /* 켜기 = 체크 진짜 클릭(라벨 부품 · 사람 손) */
  /* 합본 20bd636af(366 C 차례 5): Collab = special:* = Component 절 → Design 보기에선 숨김(rect 0 → 누름 점 (8,0) topbar) · 그럴 때만 Component 탭을 진짜 클릭해 연다 */
  const hidden = () => page.evaluate(() => { const t = document.getElementById('asset-collab-toggle'), l = t && (t.closest('label') || t); return !l || !l.getClientRects().length || !l.getBoundingClientRect().height; });
  if (await hidden()) {
    const tp = await page.evaluate(() => { const b = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]'); if (!b || b.disabled) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    expect(tp, '전제: 체크가 숨었으면 Component 탭이 있고 살아 있다').not.toBeNull();
    await clickAt(page, tp[0], tp[1], { sel: '[data-rp-tab="component"]' }, { label: 'Component 탭' });
    await expect.poll(hidden, { message: '전제: Component 탭에서 콜라보 체크 보임' }).toBe(false);
  }
  const [x, y] = await page.evaluate(() => { const t = document.getElementById('asset-collab-toggle'), l = t.closest('label') || t; l.scrollIntoView({ block: 'center' }); const r = l.getBoundingClientRect(); return [r.left + 8, r.top + r.height / 2]; });
  await clickAt(page, x, y, { sel: '[id="asset-collab-section"]' }, { label: '콜라보 체크' });
  await expect.poll(() => st().then((s) => s.collab), { message: '전제: 켜짐(collab ≥ 2)' }).not.toBe('1');
  const on = await st();
  console.log('219 on', JSON.stringify(on));
  expect([on.on, on.dis], '★켜면 개수 칸 살아남(disabled 아님)').toEqual([true, false]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('219-off 깃발 끔 — 콜라보 꺼짐 까닭 title = 옛 «콜라보를 켜면…» · 개수 칸 disabled', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page, { overlay: offOverlay() });
  expect(await page.evaluate(() => Object.values(window.dstdApply?.FAMILY || { x: 1 }).every((v) => v === false)), '[전제] FAMILY 다 false').toBe(true);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll?.(); window.selectSection(sec); window.addAssetBlock('logo');
    window.showAssetProperties(sec.querySelector('.asset-block')); });
  await page.waitForSelector('#asset-collab-count-num', { state: 'attached' });
  const off = await page.evaluate(() => { const n = document.getElementById('asset-collab-count-num');
    return { dis: !!n && (n.disabled || n.getAttribute('aria-disabled') === 'true'), title: n ? (n.title || n.closest('.prop-row')?.getAttribute('title') || '') : null }; });
  expect(off.dis, '★꺼짐 = 개수 칸 disabled').toBe(true);
  expect(off.title, '★끔 = 옛 까닭 title «콜라보를 켜면…»').toMatch(/^콜라보를 켜면/);
  expect(errs, errs.join(' | ')).toEqual([]);
});
