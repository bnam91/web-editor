/* p6-toplabel-row-fit.dom.spec.js — 4080cf984(css · 심플카드 Component «상단 라벨 배경» 줄 넘침) 다른 손 시험 · 고친 손 f3 ≠ 짠 손
 *   줄(.prop-color-row 에 색 칸 + ✕ 단추)이 221px 로 183px 패널을 넘쳐 ✕ 잘림·라벨 깎임 → 줄 scrollWidth ≤ clientWidth · ✕ 가 줄·패널 안 · 라벨 안 깎임
 *   T1 기본(위+아래) · T2 위+아래(줄 살아 있음) / 그 밖 위치(줄 흐림) 둘 다 맞음 · T3 알파 든 다른 색 칸은 새 선택자에 안 걸림(옛 꼴 그대로)
 *   빨강 증명 바탕 = c6296e50d(고침 없음) T1 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');
const RPTF_TAB = { "#cvb-text-bg-top-clear": 'component' };   // ② 변수 셀렉터 기대 탭(규칙 = 절 이름 · 녹음 612edbddf) · 없는 셀렉터 = undefined → 빨강

const ROW = '#cvb-text-bg-top-clear';
async function cardScene(page, labelPos) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate((labelPos) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="p6s" data-section="1"><div class="section-hitzone"></div><div class="section-inner"><div id="slotP"></div></div></div>');
    const cards = Array.from({ length: 4 }, (_, i) => ({ title: `제목${i + 1}`, desc: `설명${i + 1}`, imgSrc: '', cellBg: '' }));
    const made = window.makeCanvasBlock({ cardMode: 'simple', width: 240, height: 300, gridCols: 2, gridRows: 2, cards });
    made.block.id = 'cvb_p6b'; made.block.dataset.labelPos = labelPos;
    document.getElementById('slotP').replaceWith(made.row); window.applyZoom?.(100); window.rebindAll?.(); window.deselectAll?.(); window.renderCanvas(made.block);
    window.selectBlock('cvb_p6b'); window.showSimpleCardProperties?.(made.block);
  }, labelPos);
  await page.waitForFunction(() => !!document.querySelector('#cvb-text-bg-top-clear'));
  await rpTabFor(page, ROW, RPTF_TAB[ROW]);
  await expect(page.locator(ROW), '[전제] ✕ 보임(Component 탭)').toBeVisible();
  return errs;
}
const fit = (page) => page.evaluate(() => {
  const x = document.getElementById('cvb-text-bg-top-clear'), row = x.closest('.prop-color-row'), lab = row.querySelector('.prop-label');
  const r = row.getBoundingClientRect(), b = x.getBoundingClientRect(), p = document.getElementById('panel-right').getBoundingClientRect();
  return { sw: row.scrollWidth, cw: row.clientWidth, lsw: lab.scrollWidth, lcw: lab.clientWidth, bw: b.width,
    inRow: b.left >= r.left - 1 && b.right <= r.right + 1, inPanel: b.left >= p.left - 1 && b.right <= p.right + 1, dbg: JSON.stringify([r.width, b.left, b.right, p.right]) };
});
function expectFit(f, what) {
  expect(f.sw, `★${what} — 줄 scrollWidth ≤ clientWidth ${f.sw}/${f.cw}`).toBeLessThanOrEqual(f.cw + 1);
  expect(f.bw, `★${what} — ✕ 폭 > 0`).toBeGreaterThan(0);
  expect(f.inRow, `★${what} — ✕ 가 줄 안 ${f.dbg}`).toBe(true);
  expect(f.inPanel, `★${what} — ✕ 가 패널 안 ${f.dbg}`).toBe(true);
  expect(f.lsw, `★${what} — 라벨 안 깎임 ${f.lsw}/${f.lcw}`).toBeLessThanOrEqual(f.lcw + 1);
}

test('T1 위+아래 — 상단 라벨 배경 줄 안 넘침 · ✕ 줄·패널 안 · 라벨 안 깎임', async ({ page }) => {
  const errs = await cardScene(page, 'both');
  expectFit(await fit(page), '위+아래');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T2 라벨 위치 위+아래(줄 살아 있음) · 그 밖(줄 흐림) 둘 다 맞음', async ({ page }) => {
  const errs = await cardScene(page, 'both');
  expectFit(await fit(page), '위+아래');
  await page.evaluate(() => { const b = document.getElementById('cvb_p6b'); b.dataset.labelPos = 'bottom'; window.showSimpleCardProperties(b); });
  /* 다시 그린 «새» 패널을 기다림 — 옛 ✕ 도 #panel-right 안이라 옛 줄로는 바로 참(f4 검토) · 아래 위치 = 흐림(aria-disabled · c6296e50d)이 실제로 그려졌는지까지 */
  await page.waitForFunction(() => document.getElementById('cvb-text-bg-top-clear')?.getAttribute('aria-disabled') === 'true');
  await rpTabFor(page, ROW, RPTF_TAB[ROW]);
  await expect(page.locator(ROW), '[전제] 아래 위치에서도 ✕ 보임').toBeVisible();
  expectFit(await fit(page), '아래(흐림)');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('T3 회귀 — 알파 든 색 칸은 새 선택자에 안 걸림(옛 min-width·칼럼 그대로)', async ({ page }) => {
  const css = fs.readFileSync(path.join(__dirname, '../../css/editor-props.css'), 'utf8');
  const m = css.match(/^(\.prop-color-row > \.prop-color-field:has\(\+ \.prop-align-btn--aux\)[^{]*)\{/m);
  expect(m, '[전제] CSS 에 새 선택자 줄').not.toBeNull();
  const sel = m[1].trim();
  const errs = await bootApp(page);
  await page.setViewportSize({ width: 1500, height: 1200 });
  await page.evaluate(async () => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); sec.id = 'p6f'; window.deselectAll(); window.selectSection(sec);
    await window.addFrameBlock(); const b = [...sec.querySelectorAll('.frame-block')].pop(); b.id = 'p6fb'; window.deselectAll(); window.selectBlock('p6fb'); window.showFrameProperties?.(b);
  });
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-color-field > .prop-color-alpha'));
  const r = await page.evaluate((sel) => [...document.querySelectorAll('#panel-right .prop-color-field')].filter((f) => f.querySelector(':scope > .prop-color-alpha'))
    .map((f) => ({ hit: f.matches(sel), minW: getComputedStyle(f).minWidth, cols: getComputedStyle(f).gridTemplateColumns.split(' ').length })), sel);
  expect(r.length, '[전제] 알파 든 색 칸 ≥ 1').toBeGreaterThan(0);
  for (const f of r) {
    expect(f.hit, `★새 선택자에 안 걸림 ${JSON.stringify(f)}`).toBe(false);
    expect(f.minW, `★옛 바닥값 그대로(0 아님) ${JSON.stringify(f)}`).not.toBe('0px');
    expect(f.cols, `★알파 칼럼 포함 3칸 이상 ${JSON.stringify(f)}`).toBeGreaterThanOrEqual(3);
  }
  /* ★위 고리는 늘 참(프레임 패널엔 ✕ 형제가 없어 + 조건에서 이미 빠짐 — f4 검토) → «알파 든 칸 + 같은 줄 ✕» 를 보이는 절 안에 잠깐 지어 :not(알파) 절을 진짜로 잰다
     양성 짝 = 같은 칸에서 알파만 뺀 것(걸려야 함 · 선택자가 아예 안 먹으면 여기서 빨강) */
  const syn = await page.evaluate((sel) => {
    const f = [...document.querySelectorAll('#panel-right .prop-section[data-sec] .prop-color-field')].find((x) => x.querySelector(':scope > .prop-color-alpha') && x.getClientRects().length);
    if (!f) return null;
    const mk = (keepAlpha) => {
      const row = document.createElement('div'); row.className = 'prop-color-row'; row.innerHTML = '<span class="prop-label">p6</span>';
      const c = f.cloneNode(true); c.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id')); c.removeAttribute('id');
      if (!keepAlpha) c.querySelector(':scope > .prop-color-alpha')?.remove();
      const x = document.createElement('button'); x.type = 'button'; x.className = 'prop-align-btn prop-align-btn--aux'; x.textContent = '✕';
      row.append(c, x); f.parentElement.after(row);
      const cs = getComputedStyle(c), o = { hit: c.matches(sel), minW: cs.minWidth, cols: cs.gridTemplateColumns.split(' ').length };
      row.remove(); return o;
    };
    return { alpha: mk(true), plain: mk(false) };
  }, sel);
  expect(syn, '[전제] 보이는 절 안 알파 든 색 칸').not.toBeNull();
  expect(syn.plain.hit, `★양성 짝 — 알파 없는 칸 + ✕ = 새 선택자에 걸림 ${JSON.stringify(syn)}`).toBe(true);
  expect(syn.plain.minW, `★양성 짝 — 바닥값 0 ${JSON.stringify(syn)}`).toBe('0px');
  expect(syn.plain.cols, `★양성 짝 — 알파 칼럼 걷힘(2칸) ${JSON.stringify(syn)}`).toBe(2);
  expect(syn.alpha.hit, `★알파 든 칸 + ✕ = 안 걸림(:not 절) ${JSON.stringify(syn)}`).toBe(false);
  expect(syn.alpha.minW, `★알파 든 칸 + ✕ = 옛 바닥값(0 아님) ${JSON.stringify(syn)}`).not.toBe('0px');
  expect(syn.alpha.cols, `★알파 든 칸 + ✕ = 3칸 그대로 ${JSON.stringify(syn)}`).toBe(3);
  expect(errs, errs.join(' | ')).toEqual([]);
});
