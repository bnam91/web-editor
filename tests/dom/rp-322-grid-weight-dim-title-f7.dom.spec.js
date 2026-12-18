/* rp-322-grid-weight-dim-title-f7.dom.spec.js — #322 덧 빨(시험 손 f7 · 고칠 손 f8 · 탑 261217 · 지디 실앱 ◑ intel-미카사3)
 *   그리드 줄 패널의 굵기 select(#grd-typo-font-weight)가 Target 때문에 흐려지면 title = 공용 대상 흐림 글(_GRD_DIM_WHY «Locked: target is …»).
 *   결함: prop-grid.js 굵기 배선이 명시 굵기 없을 때 title = «역할 기본값»(한글)로 덮어 공용 글이 사라진다.
 *   W0 지킴 = 적어도 한 Target 에서 굵기 select 가 흐려진다(빈 통과 막음) · W1 빨 = 그때 title 이 «Locked: target is » 로 시작 · 한글 0 · 같은 절 다른 대상-흐림 칸과 같은 글.
 * 하네스 = _root-harness bootApp(grid-line-bold-role 과 같은 장면 · 줄 li 0 = body · 명시 굵기 없음). */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

test.setTimeout(120000);
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

test('#322 굵기 select 대상 흐림 title = 공용 «Locked: target is …» · 한글 0', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="bS" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="bI" style="padding-left:40px;padding-right:40px"></div></div>');
    const { row, block } = window.makeGridBlock({ cols: [{ width: 1, lines: [{ type: 'body', text: 'body 글자' }] }, { width: 1, lines: [{ type: 'body', text: 'b' }] }], rows: [{ height: 'auto' }] });
    block.id = 'bG'; document.getElementById('bI').appendChild(row); window.rebindAll?.(); window.renderGridBlock(block);
    const b = document.getElementById('bG'); window.deselectAll?.(); b.classList.add('selected');
    const addr = { r: 0, c: 0, li: 0 };
    window.grdSetActiveLine?.(b, addr); window.showGridProperties(b, addr);
  });
  await raf(page);
  const targets = await page.evaluate(() => [...(document.getElementById('grd-target')?.options || [])].map((o) => o.value));
  expect(targets.length, '전제 — Target select 가 있다').toBeGreaterThan(1);

  const seen = [];
  for (const t of targets) {
    await page.evaluate((t) => { const s = document.getElementById('grd-target'); s.value = t; s.dispatchEvent(new Event('change', { bubbles: true })); }, t);
    await raf(page);   // 고정 대기 0(census W3·W4) — change 처리는 동기 · 두 프레임이면 그려짐
    const r = await page.evaluate(() => {
      const w = document.getElementById('grd-typo-font-weight');
      if (!w || !('grdDim' in w.dataset)) return null;
      const sec = w.closest('.prop-section[data-sec]');
      const peer = [...(sec?.querySelectorAll('[data-grd-dim]') || [])].find((e) => e !== w && e !== sec && e.title)?.title ?? null;
      return { title: w.title, peer };
    });
    if (r) seen.push({ t, ...r });
  }
  expect(seen.length, '★W0 지킴 — 굵기 select 가 대상 흐림을 받는 Target 이 하나도 없다(장면이 빈 통과)').toBeGreaterThan(0);
  for (const s of seen) {
    expect(s.title, `★W1 Target ${s.t} — 굵기 select 흐림 title = 공용 «Locked: target is …»`).toMatch(/^Locked: target is /);
    expect(/[ㄱ-ㆎ가-힣]/.test(s.title), `★W1 Target ${s.t} — title 한글 0 (지금 «${s.title}»)`).toBe(false);
    if (s.peer) expect(s.title, `★W1 Target ${s.t} — 같은 절 다른 대상-흐림 칸과 같은 글`).toBe(s.peer);
  }
  expect(errs, 'pageerror 0').toEqual([]);
});
