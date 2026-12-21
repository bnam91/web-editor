/* section-hitzone-over-text-193c-f4 — #193 ③ ◑(지디 판 · 탑 261216 · 앱 0 · 바탕 ng 머리) · 줄 파일 따로
 *   줌 40 · 섹션 간격 20 · 위 섹션 바닥에 흐름 글(폭 300) · 아래 섹션 고른 채 — 아래 섹션 머리띠(.section-hitzone 36px)가 위 섹션 글 아래끝과 겹침
 *   B1 [빨] 겹친 자리(띠 안 · 글 안) 진짜 클릭 = 그 글 고름(지금 = 머리띠가 먹음)
 *   BC [대조] 같은 띠의 블럭 없는 자리(글 오른쪽) = 커서 손(pointer) · 클릭 = 아래 섹션 고름(지금 초 유지)
 * 장면 꼴 = section-hitzone-cursor-193-f3(f3) · 간격 = Page 패널 #section-gap-number(진짜 쓰기 길 input/change) · 줌 = applyZoom 40 + 가라앉음.
 * 잼: 글 고름 = 그 글(text-block) 또는 그 글 프레임·안 요소 .selected / activeElement 안(섹션·조상 0) · 고정 대기 0.
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');
const f2 = (p) => p.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const until = async (page, fn, arg) => { await page.waitForFunction(fn, arg, { timeout: 2000 }).catch(() => {}); await f2(page); };

async function scene(page) {
  await page.setViewportSize({ width: 1600, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const s1 = await window.addSection(); s1.id = 'u1'; window.selectSection(s1);
    const b0 = new Set(document.querySelectorAll('.text-block')); window.addTextBlock('body'); const t = [...document.querySelectorAll('.text-block')].find((e) => !b0.has(e)); t.dataset.zz = 'tx';
    const tf = t.closest('.frame-block[data-text-frame]') || t; tf.style.width = '300px';
    s1.style.paddingBottom = '0px'; s1.style.minHeight = '0px'; const in1 = s1.querySelector('.section-inner'); if (in1) { in1.style.paddingBottom = '0px'; in1.style.minHeight = '0px'; [...in1.children].filter((c) => c !== tf && c.compareDocumentPosition(tf) & Node.DOCUMENT_POSITION_PRECEDING).forEach((c) => c.remove()); }   // 글 뒤 형제(기본 간격 블럭 등)·min-height 도 걷음(둘째 판: 글 밑 40 화면px 남음)   // 글을 위 섹션 바닥에 붙임(첫 판: 바닥 패딩 40 화면px 로 띠가 글에 안 닿음)
    const s2 = await window.addSection(); s2.id = 'u2';
    window.deselectAll(); await window.showPageProperties?.();
    const g = document.getElementById('section-gap-number'); if (g) { g.value = '20'; g.dispatchEvent(new Event('input', { bubbles: true })); g.dispatchEvent(new Event('change', { bubbles: true })); g.blur(); }
    window.applyZoom?.(40);
    window.deselectAll(); window.selectSection(document.getElementById('u2'));
  });
  await waitZoomSettled(page, 40); await f2(page);
  await page.evaluate(() => document.getElementById('u2').scrollIntoView({ block: 'center' })); await waitZoomSettled(page, 40); await f2(page);
  return errs;
}
const geo = (page) => page.evaluate(() => { const hz = document.querySelector('#u2 > .section-hitzone').getBoundingClientRect(), tx = document.querySelector('[data-zz="tx"]').getBoundingClientRect(), u1 = document.getElementById('u1').getBoundingClientRect();
  const r = (b) => [b.left, b.top, b.right, b.bottom].map(Math.round); return { hz: r(hz), tx: r(tx), u1: r(u1), gap: getComputedStyle(document.getElementById('canvas')).gap, why: (() => { const u = document.getElementById('u1'), i = u.querySelector('.section-inner'), cs = (e) => e ? `${getComputedStyle(e).paddingBottom}/${getComputedStyle(e).minHeight}` : '-'; return `u1 ${cs(u)} · in ${cs(i)} · 뒤 ${[...(i?.children || [])].map((c) => c.className.split(' ')[0] + ':' + Math.round(c.getBoundingClientRect().bottom)).join(',')}`; })() }; });
const picked = (page) => page.evaluate(() => { const t = document.querySelector('[data-zz="tx"]'), tf = t.closest('.frame-block[data-text-frame]') || t, s = [...document.querySelectorAll('#canvas .selected')];
  return { text: s.some((e) => e === t || e === tf || tf.contains(e)) || !!document.activeElement?.closest?.('[data-zz="tx"]'), u2: document.getElementById('u2').classList.contains('selected'), sel: s.map((e) => e.id || String(e.className).split(' ')[0]) }; });

test('B1 [빨] #193③ 고른 아래 섹션 머리띠가 위 섹션 글과 겹친 자리 클릭 = 그 글 고름', async ({ page }) => {
  const errs = await scene(page);
  const g = await geo(page);
  const y0 = Math.max(g.hz[1], g.tx[1]) + 1, y1 = Math.min(g.hz[3], g.tx[3]) - 1, x = Math.round((Math.max(g.hz[0], g.tx[0]) + Math.min(g.hz[2], g.tx[2])) / 2);
  expect({ overlap: y1 > y0, inU1: (y0 + y1) / 2 < g.u1[3] }, `[전제] 아래 섹션 머리띠 ∩ 위 섹션 글(띠 ${g.hz} · 글 ${g.tx} · 위 섹션 ${g.u1} · 간격 ${g.gap} · ${g.why})`).toEqual({ overlap: true, inU1: true });
  const pt = [x, Math.round((y0 + y1) / 2)];
  await page.mouse.click(pt[0], pt[1]);
  await until(page, () => !!document.querySelector('#canvas .selected'));
  const p = await picked(page);
  expect(p.text, `#193③ 겹친 자리 클릭이 글을 못 고름(고른 것 ${p.sel.join(',')})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('BC [대조] 같은 머리띠 블럭 없는 자리(글 오른쪽) = 손 커서 · 클릭 = 아래 섹션 고름', async ({ page }) => {
  const errs = await scene(page);
  const g = await geo(page);
  const pt = [Math.round(Math.min(g.hz[2] - 10, g.tx[2] + 60)), Math.round((g.hz[1] + g.hz[3]) / 2)];
  expect(pt[0] > g.tx[2] && pt[0] < g.hz[2], `[전제] 띠 안 · 글 오른쪽(점 ${pt} · 띠 ${g.hz} · 글 ${g.tx})`).toBe(true);
  await page.mouse.move(pt[0], pt[1]); await f2(page);
  const cur = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? getComputedStyle(e).cursor : null; }, pt);
  await page.mouse.click(pt[0], pt[1]); await f2(page);
  const p = await picked(page);
  expect({ cursor: cur, u2: p.u2, text: p.text }, '[대조] 띠 빈 자리 = 손 · 아래 섹션 고름').toEqual({ cursor: 'pointer', u2: true, text: false });
  expect(errs, errs.join(' | ')).toEqual([]);
});
