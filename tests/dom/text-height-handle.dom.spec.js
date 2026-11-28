/* text-height-handle — 현빈 9510 tb_svlkp_644rzz8(0.9.13 215행 · 지디 261124): «텍스트 블럭 핸들로 높이 조절 안 됨»
 *   실측(9510 사본 · 격리 9520 · 같은 판 bb85e952f · 진짜 마우스): 키우기(s↓·n↑·se) = 됨 · ★줄이기 = 인라인 height 402px 에서 멈춤(내용 114) — 흐름 글 프레임에 남은 인라인 height 가
 *   높이 모델(«최소 높이» fixedH · min-height · 내용보다 작게는 auto) 밖이라 바닥(내용 높이)을 그것으로 잘못 쟀다 → 누르는 순간 같은 값의 최소 높이로 옮기고 인라인을 걷음(js/overlay-handles.js)
 * T1 9510 꼴(흐름 글 · 인라인 height 402 · 내용 짧음) — s 를 위로 크게 = 내용 높이까지 줄어듦 · 키 0(auto) · 인라인 height 0
 * T2 [음성] 인라인 없는 글 = 옛 그대로(키우기 → fixedH · 내용 밑으로 줄이기 → auto)
 * T3 줄인 뒤 저장 왕복 = 내용 높이 그대로(인라인 다시 안 생김)
 * T4 표(재기만 · 단언 = 손잡이 있는 것만): 글 h2·body·label · 인용 · 스티커 글 — 손잡이 s 있나 · s↓ 키움 · s↑ 줄임
 * ★전제: 흐름 글 상자 손잡이 = 관리자만(t13E-10) → 시험은 관리자 꼴(animGifVisible 참)
 * 양성대조: _patches/text-height-CTL.patch(옛 overlay-handles.js) ⇒ T1·T3 빨강 · T2 초록
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, kind, stale) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async ([kind, stale]) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    window.addTextBlock(kind); const tb = [...sec.querySelectorAll('.text-block')].pop(); const tf = tb.closest('.frame-block'); if (stale) tf.style.height = stale + 'px'; window.clearHistory?.(); return tb.id; }, [kind, stale]);
  return { errs, id };
}
const pick = async (page, id) => {
  /* ★전제: 흐름 글의 상자 손잡이 = 관리자만(t13E-10 · overlay-handles.js boxOk = animGifVisible) — 현빈 9510 = 관리자 꼴 · 일반 계정은 흐름 글 손잡이 자체가 없음 */
  await page.evaluate((id) => { window.animGifVisible = () => true; window.deselectAll(); document.getElementById(id).scrollIntoView({ block: 'center' }); }, id); await raf(page);
  const r = await page.evaluate((id) => { const b = document.getElementById(id).getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }, id);
  await page.mouse.click(r[0], r[1]); await raf(page);
};
const meas = (page, id) => page.evaluate((id) => { const tb = document.getElementById(id); const tf = tb.closest('.frame-block'); return { frameH: tf.offsetHeight, contentH: tb.offsetHeight, styleH: tf.style.height, fixedH: tf.dataset.fixedH ?? null }; }, id);
const dragS = async (page, dy, dir = 's') => {
  const p = await page.evaluate((dir) => { const h = document.querySelector(`[data-tbx-dir="${dir}"]`); if (!h) return null; const x = h.getBoundingClientRect(); return [x.left + x.width / 2, x.top + x.height / 2]; }, dir);
  if (!p) return false;
  await page.mouse.move(p[0], p[1]); await page.mouse.down(); for (let i = 1; i <= 8; i++) await page.mouse.move(p[0], p[1] + dy * i / 8); await page.mouse.up(); await raf(page);
  return true;
};

test('T1 9510 꼴 — 인라인 height 402 · s 위로 = 내용 높이까지 줄어듦 · 키 0', async ({ page }) => {
  const { errs, id } = await scene(page, 'body', 402);
  await pick(page, id);
  const m0 = await meas(page, id);
  expect(m0.frameH, '[전제] 인라인 402 가 높이를 쥐고 있다(내용보다 큼)').toBeGreaterThan(m0.contentH + 100);
  expect(await dragS(page, -400), '[전제] s 손잡이').toBe(true);
  const m1 = await meas(page, id);
  console.log('[T1]', JSON.stringify({ m0, m1 }));
  expect([m1.frameH <= m1.contentH + 2, m1.styleH, m1.fixedH], '★내용 높이까지 줄어듦 · 인라인 height 0 · 키 0(auto)').toEqual([true, '', null]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T2 [음성] 인라인 없는 글 = 옛 그대로 — 키우기 = fixedH · 내용 밑으로 = auto', async ({ page }) => {
  const { errs, id } = await scene(page, 'body', 0);
  await pick(page, id);
  const m0 = await meas(page, id);
  await dragS(page, 80);
  const m1 = await meas(page, id);
  expect([m1.frameH > m0.frameH + 40, !!m1.fixedH], '★키우기 = 높이 늘고 fixedH').toEqual([true, true]);
  await dragS(page, -400);
  const m2 = await meas(page, id);
  expect([m2.frameH <= m2.contentH + 2, m2.fixedH], '★내용 밑으로 = auto').toEqual([true, null]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T3 줄인 뒤 저장 왕복 = 내용 높이 그대로', async ({ page }) => {
  const { id } = await scene(page, 'body', 402);
  await pick(page, id); await dragS(page, -400);
  const snap = await page.evaluate(() => window.serializeProject());
  const errs = await bootApp(page);
  await page.setViewportSize({ width: 1500, height: 1100 });
  await page.evaluate((d) => { document.getElementById('canvas').innerHTML = ''; window.applyProjectData(JSON.parse(d)); }, snap);
  await page.waitForFunction((id) => !!document.getElementById(id), id);
  const m = await meas(page, id);
  expect([m.frameH <= m.contentH + 2, m.styleH], '★다시 열어도 내용 높이 · 인라인 0').toEqual([true, '']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T4 표 — 글 h2·body·label · 인용 · 스티커 글 : 손잡이 s · s↓ 키움 · s↑ 줄임', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const rows = {};
  for (const [name, make, sel] of [['h2', "window.addTextBlock('h2')", '.text-block'], ['body', "window.addTextBlock('body')", '.text-block'], ['label', "window.addTextBlock('label')", '.text-block'], ['quote', 'window.addQuoteBlock?.()', '.quote-block'], ['stickerText', "window.addStickerBlock({ shape: 'text' })", '.sticker-block']]) {
    const id = await page.evaluate(async ([make, sel]) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); await eval(make); const b = [...document.querySelectorAll(sel)].pop(); return b?.id || null; }, [make, sel]);
    if (!id) { rows[name] = 'make-fail'; continue; }
    await pick(page, id);
    const box = () => page.evaluate((id) => { const b = document.getElementById(id); const u = b.closest('.frame-block[data-text-frame]') || b; return Math.round(u.offsetHeight); }, id);
    const h0 = await box(); const hasS = await dragS(page, 80); const h1 = await box(); if (hasS) await dragS(page, -400); const h2 = await box();
    rows[name] = { handleS: hasS, grow: h1 > h0 + 20, shrinkBack: h2 <= h0 + 2 };
  }
  console.log('[T4 표]', JSON.stringify(rows));
  for (const [k, v] of Object.entries(rows)) if (v.handleS) expect([v.grow, v.shrinkBack], `★${k}: 손잡이 있으면 키우고 되줄임`).toEqual([true, true]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
