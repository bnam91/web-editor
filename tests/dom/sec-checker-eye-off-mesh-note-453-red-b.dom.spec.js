/* sec-checker-eye-off-mesh-note-453-red-b.dom.spec.js — #453 SECTION-CHECKER-YIELDS-TO-MESH-NOTE-PRESET-01 빨 덧(샤샤 고칠 것 1 · 탑-b 261221 · imac-탑-b-빨 · 앱 0 · 바탕 s0pos 632eb33d6)
 *   잣대 «칠한 것 있으면 체커 물러남» + «Fill 눈은 메시·노트 안 끔»(아래 눈 끔 규칙 :not([data-bg-mesh]):not([data-bg-note]) 와 같은 뜻)
 *   R6 Fill 눈 끔 + 메시 켬 + 체크 배경 켬 = 보임 메시(체커 물러남) · R7 같은 꼴 노트
 *   K4 [지킴] 체크 배경 켬 + 메시 켬 → 메시 끔 = 체커 돌아옴
 *   켜기 = 패널 진짜 길(#sec-fill-eye · #sec-bg-img-empty 클릭 · Effects 드롭다운 secFx) · 헬퍼 = sec-checker-yields-mesh-note-453-s0pos 꼴 그대로(그 파일 손 0) · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { secFx } = require('./_sec-std-paths.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const visAt = (page, sel) => page.evaluate((sel) => { const e = document.querySelector('#panel-right ' + sel); if (!e || !e.getClientRects().length) return null; e.scrollIntoView({ block: 'center' });
  const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, o = document.elementFromPoint(x, y); return { x, y, own: o === e || e.contains(o) }; }, sel);
async function tab(page, k) { const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${k}"]`); if (await t.count() && (await t.getAttribute('aria-selected')) !== 'true') { await t.click(); await f2(page); } }
async function find(page, sel) { for (const k of ['design', 'component']) { await tab(page, k); const f = await visAt(page, sel); if (f) return f; } return null; }

async function scene(page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { window.applyZoom?.(100); window.deselectAll(); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const S = [...c.querySelectorAll('.section-block')].pop(); S.id = 'secG'; window.rebindAll?.({ preserveHistory: true }); window.deselectAll(); window.clearHistory?.(); window.pushHistory?.(); });
  await f2(page);
  /* 섹션 고름 = 레이어 패널 섹션 줄 진짜 클릭(캔버스 빈 자리 = 틈 블럭 gb_ 과 제목 글이 다 차지) */
  const p = await page.evaluate(() => { const row = document.getElementById('secG')?._layerSectionEl?.querySelector('.layer-section-header'); if (!row || !row.isConnected) return { own: false, at: 'no-row' };
    row.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = row.getBoundingClientRect(), x = Math.round(r.left + Math.min(60, r.width / 2)), y = Math.round(r.top + r.height / 2), e = document.elementFromPoint(x, y);
    return { x, y, own: !!e && (e === row || row.contains(e)), at: e ? String(e.id || e.className).slice(0, 40) : null }; });
  expect(p.own, `[전제] 섹션 레이어 줄 점 임자(${p.at})`).toBe(true);
  await page.mouse.click(p.x, p.y); await f2(page);
  await expect.poll(() => page.evaluate(() => !!document.querySelector('#panel-right #sec-bg-color')), { timeout: 3000, message: '[전제] 섹션 패널 열림(#sec-bg-color)' }).toBe(true);
  return errs;
}
const lookP = (page) => page.evaluate(() => { const s = document.getElementById('secG'), bi = getComputedStyle(s).backgroundImage;
  return { hidden: s.dataset.fillHidden ?? null, bg: s.dataset.bg ?? null, mesh: !!s.dataset.bgMesh, note: !!s.dataset.bgNote, cls: s.classList.contains('sec-bg-empty'), inline: s.style.backgroundImage.slice(0, 80), bi: bi.slice(0, 160),
    checker: /repeating-conic-gradient/.test(bi), painted: bi !== 'none' && !/^repeating-conic-gradient/.test(bi) }; });
async function click(page, sel, what) { const b = await find(page, sel); expect(b && b.own, `[전제] ${what} 보임 · 점 임자`).toBe(true); await page.mouse.click(b.x, b.y); await f2(page); }
async function eyeOff(page) { await click(page, '#sec-fill-eye', '섹션 Fill 눈 단추'); expect((await lookP(page)).hidden, '[전제] Fill 눈 끔(data-fill-hidden=1)').toBe('1'); }
async function checkerOn(page) { await click(page, '#sec-bg-img-empty', '체크 배경 단추'); expect((await lookP(page)).cls, '[전제] 체크 배경 켬(sec-bg-empty)').toBe(true); }
async function fx(page, id, key, on) {   // Effects 드롭다운(#sec-fx-select · 단추는 숨김) = 공용 secFx 길 · 켬/끔 토글
  await expect(page.locator('#panel-right #sec-fx-select'), '[전제] Effects 드롭다운 보임').toBeVisible();
  await secFx(page, id); await f2(page);
  expect(await page.evaluate((k) => !!document.getElementById('secG').dataset[k], key), `[전제] 키 ${key} ${on ? '켬' : '끔'}`).toBe(on);
}

for (const [name, id, key] of [
  ['R6 ★Fill 눈 끔 + 메시 켬 + 체크 배경 켬 = 보임 메시(체커 물러남 · 눈은 메시 안 끔)', 'sec-bg-mesh', 'bgMesh'],
  ['R7 ★Fill 눈 끔 + 노트 켬 + 체크 배경 켬 = 보임 노트(체커 물러남 · 눈은 노트 안 끔)', 'sec-bg-note', 'bgNote'],
]) {
  test(name, async ({ page }) => {
    const errs = await scene(page);
    await eyeOff(page);
    await fx(page, id, key, true);
    const l0 = await lookP(page);
    expect({ hidden: l0.hidden, checker: l0.checker, painted: l0.painted }, `[전제] 눈 끔 + ${key} = 보임 ${key}(눈은 안 끔) ${JSON.stringify(l0)}`).toEqual({ hidden: '1', checker: false, painted: true });
    await checkerOn(page);
    const l = await lookP(page); console.log('#453 ' + name.slice(0, 2), JSON.stringify({ l0, l }));
    expect({ hidden: l.hidden, on: l[key === 'bgMesh' ? 'mesh' : 'note'], cls: l.cls, checker: l.checker, painted: l.painted }, `★${name.slice(0, 2)} 칠한 것 있으면 체커 물러남 ${JSON.stringify(l)}`)
      .toEqual({ hidden: '1', on: true, cls: true, checker: false, painted: true });
    expect(errs).toEqual([]);
  });
}

test('K4 [지킴] 체크 배경 켬 + 메시 켬 → 메시 끔 = 체커 돌아옴', async ({ page }) => {
  const errs = await scene(page);
  await checkerOn(page);
  await fx(page, 'sec-bg-mesh', 'bgMesh', true);
  const l0 = await lookP(page);
  expect({ checker: l0.checker, painted: l0.painted }, `[전제] 메시 켬 = 체커 물러남 ${JSON.stringify(l0)}`).toEqual({ checker: false, painted: true });
  await fx(page, 'sec-bg-mesh', 'bgMesh', false);
  const l = await lookP(page); console.log('#453 K4', JSON.stringify({ l0, l }));
  expect({ mesh: l.mesh, cls: l.cls, checker: l.checker }, `K4 메시 끔 = 체커 돌아옴 ${JSON.stringify(l)}`).toEqual({ mesh: false, cls: true, checker: true });
  expect(errs).toEqual([]);
});
