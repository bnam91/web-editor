/* frame-grid-bbg-why-en-red-tph.dom.spec.js — 빨 시험 · 새 그리드 «블럭 배경» 켬 단추 막힘 까닭(title) 깃발 켬 영어
 * 짐 = js/frame-grid.js:568·569 frameGridBlockBgBlocked 까닭 글 → prop-frame.js:455 #ss-grid-bbg-toggle title (짓는 손 imac-탑-f4 · 켬만 · 끔 바이트 0)
 * 기대 근거 = 대성 WORDS-frame-en-ds.md 8a3f292a(srv ds-msg 정본) · 바탕 A = eacb01124 · 기대 md = frame-grid-bbg-why-expect-tph.md(지혜맥 laneH-jihye)
 * 장면 = frame-grid-9470-block-bg-105 BG9 차림 그대로(free = 자유 배치 프레임 안 · g19 = data-gf-wrap 틀 직속) · 그리드 진짜 클릭으로 고름 · Component 보기에서 잼
 *   켬(앱 그대로 · FAMILY 아홉 true) = title 글자째 영어(곧은 ') · disabled 그대로   ← A 에서 빨 · 고친 판 초
 *   끔(하네스 overlay 로 apply.js FAMILY 아홉 false · 앱 파일 손 0) = title = A 한글 바이트 그대로 · disabled 그대로
 *   심음 양성 = overlay 로 frame-grid.js 두 return 만 켬 영어로 바꾼 판(앱 파일 손 0) → 켬 기대 초 = 이 시험이 고침을 알아봄
 *     심음 바탕 글 = FG_PLANT_ROOT(대본이 A 트리를 줌) 의 js/frame-grid.js · 없으면 ROOT — B 에선 두 한글 return 이 사라지므로 심음은 늘 A 글 위에서(B 를 재는 칸 아님)
 * 끔 양성(kind 둘) + 심음(kind 둘)은 A 에서도 초여야 함 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');
require('./_ng-admin.js');   // 새 그리드 addFrameGrid = 관리자 입구(BG9 와 같은 차림)
const { showComp, rpTab } = require('./_comp-tab.js');

const TOGGLE = '#ss-grid-bbg-toggle';
const KO = {
  g19: '옛 그리드에서 바꾼 «밑 블럭 감싼 틀» 안이라 블럭 배경을 켤 수 없어요',
  free: '자유 배치 프레임 안 그리드는 블럭 배경을 켤 수 없어요',
};
const EN = {
  g19: "Can't add a block background inside a frame converted from an old grid",
  free: "Can't add a block background to a grid inside a freeform frame",
};

const offOverlay = () => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/: true/g, ': false'))]]);
/* 심음 = 두 return 글만 «그릴 때 깃발 읽기» 꼴로(앱 고침과 같은 뜻 · 앱 파일 손 0) — 바꿀 글이 A 에 글자째 없으면 심음 자체가 빨(조용히 지나가지 않게) */
const plantOverlay = () => {
  const src = fs.readFileSync(path.join(process.env.FG_PLANT_ROOT || ROOT, 'js/frame-grid.js'), 'utf8');
  let out = src;
  for (const k of ['g19', 'free']) {
    const from = `return '${KO[k]}';`;
    if (out.split(from).length !== 2) throw new Error(`[심음] frame-grid.js 에 «${from}» 가 한 번만 있어야 함`);
    out = out.replace(from, `return (window.dstdApply?.FAMILY?.frame ? ${JSON.stringify(EN[k])} : '${KO[k]}');`);
  }
  return new Map([['/js/frame-grid.js', out]]);
};

const frames2 = (page) => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))).then(() =>
  Promise.all(document.getElementById('canvas-scaler').getAnimations().map((a) => a.finished.catch(() => null)))));

async function scene(page, kind, overlay) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page, overlay ? { overlay } : undefined);
  const ids = await page.evaluate(async (kind) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
    window.addFrameBlock(); const F = [...sec.querySelectorAll('.frame-block:not([data-text-frame])')].pop(); window.updateFrameBlock(F.id, { width: 700, height: 400 });
    let id;
    if (kind === 'free') { F.dataset.freeLayout = 'true'; window.deselectAll(); window.selectSection(sec); window._activeFrame = F; id = window.addFrameGrid({ cols: 2, rows: 2 }); }
    else { window.deselectAll(); window.selectSection(sec); window._activeFrame = null; id = window.addFrameGrid({ cols: 2, rows: 2 }); F.dataset.gfWrap = ''; F.appendChild(document.getElementById(id)); }
    window.rebindAll({ preserveHistory: true }); window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.(); F.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { host: id };
  }, kind);
  await settle(page);
  const k = await page.evaluate((host) => { const c = [...document.getElementById(host).children].find((x) => window.isFrameGridCell(x)); const b = c.getBoundingClientRect(); return { cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }, ids.host);
  await page.mouse.click(k.cx, k.cy); await frames2(page);
  if (!(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), ids.host))) { await page.mouse.click(k.cx, k.cy); await frames2(page); }
  expect(await page.evaluate((h) => document.getElementById(h).classList.contains('selected'), ids.host), '[전제] 그리드 고름').toBe(true);
  const t = page.locator(TOGGLE);
  expect(await t.count(), `[전제] 켬 단추 ${TOGGLE}`).toBe(1);
  await rpTab(page, 'design'); await showComp(page, TOGGLE, { what: '블럭 배경 켬 단추(Component)' });
  const flag = await page.evaluate(() => window.dstdApply?.FAMILY?.frame);
  return { errs, flag, disabled: await t.first().isDisabled(), title: await t.first().getAttribute('title') };
}

for (const kind of ['g19', 'free']) {
  test(`BW-${kind} 켬 · 블럭 배경 막힘 까닭 title = 영어 글자째`, async ({ page }) => {
    const r = await scene(page, kind);
    expect(r.flag, '[전제] 깃발 frame 켬').toBe(true);
    expect(r.disabled, '[전제] 막힘 = disabled 그대로').toBe(true);
    expect(r.title, `★켬 까닭 title = 대성 WORDS-frame 8a3f292a · 잰 ${JSON.stringify(r.title)}`).toBe(EN[kind]);
    expect(r.errs, r.errs.join(' | ')).toEqual([]);
  });
  test(`BW-${kind} 끔 양성 · title = A 한글 바이트 그대로`, async ({ page }) => {
    const r = await scene(page, kind, offOverlay());
    expect(r.flag, '[전제] 깃발 frame 끔(overlay)').toBe(false);
    expect(r.disabled, '[전제] 막힘 = disabled 그대로').toBe(true);
    expect(r.title, `★끔 = A 글 그대로 · 잰 ${JSON.stringify(r.title)}`).toBe(KO[kind]);
    expect(r.errs, r.errs.join(' | ')).toEqual([]);
  });
  test(`BW-${kind} 심음 양성 · 두 return 만 켬 영어로 바꾼 판 = 켬 기대 초`, async ({ page }) => {
    const r = await scene(page, kind, plantOverlay());
    expect(r.flag, '[전제] 깃발 frame 켬').toBe(true);
    expect(r.disabled, '[전제] 막힘 = disabled 그대로').toBe(true);
    expect(r.title, `★심음 판 켬 title · 잰 ${JSON.stringify(r.title)}`).toBe(EN[kind]);
    expect(r.errs, r.errs.join(' | ')).toEqual([]);
  });
}
