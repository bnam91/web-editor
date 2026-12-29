/* grid-expad-red-f4.dom.spec.js — grid-expad 확정 결함 셋 빨 시험(지디 t4962 · 짓는 손 f4 · 돌리는 손 f8)
 * 근거 = grade 표 grade-in/g4-grid-expad-8896-b0bc.md(b1f3a0a5) 의 장면·옛 패널(b0bc 끔) 잰 꼴만 · ③ 기대 = 지디 판(1행·1열 = 짝 없는 gap 이름표·칸 둘 다 안 보임)
 * 장면 = 깃발 그 판 파일 그대로 · 섹션 좌우 여백 40(#sec-padx-number 진짜 타자) · 그 섹션에 블럭 놓고 누름 · Design 탭
 * E1 체크칸(29·37) · E2 Position 이름표(29·37·28 · 양성 32) · E3a 2×1 · E3b 양성 2×2 · E3c 1×2 Layout gap 줄(29) — 장면마다 test() 따로(고침 커밋마다 음성 하나)
 * 음성 표(f8): 8896 = E1·E2·E3 빨 · 13b7e04ca 만 -R = E1 만 빨 · 7c1aefd10 만 -R = E2 만 빨 · ③ 새 sha 만 -R = E3 만 빨 · 깃발 아홉 false = 셋 다 초 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const BLOCKS = { 29: ['addGridBlock()', 'grid-block'], 37: ['addInfographicBlock()', 'grid-block'], 28: ['addFrameBlock()', 'frame-block'], 32: ['addGraphBlock()', 'graph-block'] };
const panelHTML = (page, frames) => page.evaluate((n) => new Promise((res) => { const go = (k) => (k ? requestAnimationFrame(() => go(k - 1)) : res(document.getElementById('panel-right').innerHTML)); go(n); }), frames);
async function panelSettled(page, msg) {
  await expect.poll(async () => { const a = await panelHTML(page, 1); const b = await panelHTML(page, 2); return a === b && a.length > 0; }, { timeout: 30000, message: msg }).toBe(true);
}
/* 공통 장면 — 새 섹션 · 좌우 여백 40 진짜 타자 · 블럭 nn 넣고 누름 · Design 탭 */
async function scene(page, nn) {
  const [add, cls] = BLOCKS[nn];
  await page.setViewportSize({ width: 1500, height: 1100 });
  await page.addInitScript(HELPERS);
  const errs = await bootApp(page);
  await page.evaluate(() => { window.deselectAll?.(); window.addSection(); [...document.querySelectorAll('#canvas .section-block')].pop().click(); });
  await page.fill('#sec-padx-number', '40');
  await page.press('#sec-padx-number', 'Enter');
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('#canvas .section-block')].pop().querySelector('.section-inner').style.paddingLeft), { message: '[전제] 섹션 좌우 여백 40' }).toBe('40px');
  await page.evaluate((a) => { window.__before = new Set(document.querySelectorAll('*')); (0, eval)(a); }, add);
  await page.waitForFunction((c) => [...document.querySelectorAll('#canvas .' + c)].some((e) => !window.__before.has(e)), cls);
  await page.evaluate((c) => {
    const t = [...document.querySelectorAll('#canvas .' + c)].find((e) => !window.__before.has(e)); t.id ||= 'expad-t'; window.__t = t; window.__tid = t.id; window.deselectAll?.();
    t.scrollIntoView({ block: 'center' }); const b = t.getBoundingClientRect(); const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + 5, clientY: b.top + 5 };
    t.dispatchEvent(new MouseEvent('mousedown', o)); t.dispatchEvent(new MouseEvent('mouseup', o)); t.dispatchEvent(new MouseEvent('click', o));
  }, cls);
  await panelSettled(page, nn + ' 패널이 안 멈춘다');
  await page.evaluate(() => { const b = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="design"]'); if (b && !b.disabled && b.getAttribute('aria-selected') !== 'true') b.click(); });
  await panelSettled(page, nn + ' Design 탭 패널이 안 멈춘다');
  expect(await page.evaluate(() => window.__t.closest('.section-inner')?.style.paddingLeft), '[전제] 블럭이 여백 40 섹션 안').toBe('40px');
  return errs;
}
/* 잼 도우미 = 페이지에 한 번 박음(evaluate 안에서 window.__expad 로 씀) */
const HELPERS = () => { window.__expad = {
  vis: (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden',
  own: (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim() }; };

for (const nn of [29, 37]) test(`E1 ${nn} «Exclude padding» 체크칸 = 글과 한 덩이 · ≈14×14 · 글 진짜 클릭 = 값 바뀜 · 칸 진짜 클릭 = 값 바뀜 · ⌘Z 한 걸음`, async ({ page }) => {
  const errs = await scene(page, nn);
  const r = await page.evaluate(() => { const { vis, own } = window.__expad;
    const cb = document.getElementById('grd-use-padx'); if (!vis(cb)) return null; const b = cb.getBoundingClientRect();
    const txt = [...document.querySelectorAll('#panel-right *')].filter((e) => vis(e) && own(e) === 'Exclude padding');
    const lab = cb.closest('label');
    return { w: Math.round(b.width), h: Math.round(b.height), texts: txt.length, joined: !!lab && txt.some((t) => lab.contains(t)), checked: cb.checked };
  });
  expect(r, '[전제] #grd-use-padx 보임').not.toBeNull();
  expect(r.texts, '[전제] 보이는 «Exclude padding» 글 하나').toBe(1);
  expect(r.checked, '[전제] 처음 = 끔').toBe(false);
  expect({ joined: r.joined, bar: r.w > 20 || r.h > 20 || Math.abs(r.w - r.h) > 2 }, `★체크칸 = 글과 같은 label 한 덩이 · ≈14×14(막대 아님) · 잰 ${r.w}×${r.h}`).toEqual({ joined: true, bar: false });
  await page.evaluate(() => window.clearHistory?.());
  /* ⌘Z 가 블럭 요소를 새로 그림(옛 window.__t 끊김) → 매번 id 로 산 요소를 다시 찾음 */
  const full = () => page.evaluate(() => ({ checked: document.getElementById('grd-use-padx')?.checked, bleed: document.getElementById(window.__tid)?.dataset.fullBleed ?? 'false' }));
  /* 글 진짜 클릭(그 글 자리 hit) */
  await page.locator('#panel-right').getByText('Exclude padding', { exact: true }).click();
  await expect.poll(full, { message: '★글 클릭 = 켬' }).toEqual({ checked: true, bleed: 'true' });
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press('Meta+z');
  await expect.poll(full, { message: '★⌘Z 한 걸음 = 끔' }).toEqual({ checked: false, bleed: 'false' });
  /* 칸 진짜 클릭 */
  await page.locator('#grd-use-padx').click();
  await expect.poll(full, { message: '★칸 클릭 = 켬' }).toEqual({ checked: true, bleed: 'true' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

for (const nn of [29, 37, 28, 32]) test(`E2 ${nn} Position 절 «Align» 류 이름표 보이는 것 하나(두 번 0)${nn === 32 ? ' — 양성: 지금도 하나' : ''}`, async ({ page }) => {
  const errs = await scene(page, nn);
  const labs = await page.evaluate(() => { const { vis, own } = window.__expad;
    const s = document.querySelector('#panel-right .prop-section[data-sec="position"]'); if (!vis(s)) return null;
    return [...s.querySelectorAll('*')].filter((e) => vis(e) && /^Align(ment)?$/.test(own(e))).map((e) => own(e));
  });
  expect(labs, '[전제] Position 절 보임').not.toBeNull();
  expect(labs.length, '★Position 절 보이는 Align 류 이름표 수 = 1 · 잰 ' + JSON.stringify(labs)).toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* gap 줄 잼 — Layout 절의 보이는 gap 이름표 · 열/행 간격 칸 보임·막힘·값 */
const gapRow = (page) => page.evaluate(() => { const { vis, own } = window.__expad;
  const s = document.querySelector('#panel-right .prop-section[data-sec="layout"]');
  const f = (id) => { const i = document.getElementById(id); return vis(i) ? { dis: i.disabled, val: i.value } : null; };
  return { labels: s ? [...s.querySelectorAll('*')].filter((e) => vis(e) && /^((Col|Row) )?gap$/i.test(own(e))).map((e) => own(e)) : null, col: f('grd-col-gap-number'), row: f('grd-row-gap-number') };
});
async function typeGrid(page, id, v) {
  await page.fill('#' + id, v);
  await page.press('#' + id, 'Enter');
  await panelSettled(page, id + ' ' + v + ' 뒤 패널이 안 멈춘다');
}

/* E3 = 장면 셋 따로(같은 몸 빨 뒤 양성이 안 닿음 막음 · 기대·장면 무변) */
test('E3a 29 Layout gap 줄 — 2열 1행 = 짝 없는 «Row gap» 이름표·칸 둘 다 안 보임 · gap 이름표 하나', async ({ page }) => {
  const errs = await scene(page, 29);
  const one = await gapRow(page);
  expect(one.labels, '[전제] Layout 절 보임').not.toBeNull();
  expect({ labels: one.labels.length, row: one.row }, '★2열 1행 = gap 이름표 하나 · 행 간격 칸 안 보임 · 잰 ' + JSON.stringify(one.labels)).toEqual({ labels: 1, row: null });
  expect(one.labels.includes('Row gap'), '★짝 없는 «Row gap» 이름표 0').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E3b 29 Layout gap 줄 — 양성 2×2(행 2 진짜 타자) = 산 칸 둘', async ({ page }) => {
  const errs = await scene(page, 29);
  await typeGrid(page, 'grd-rows-number', '2');
  const four = await gapRow(page);
  for (const k of ['col', 'row']) {
    expect(four[k], `양성 2×2 = ${k} 간격 칸 보임`).not.toBeNull();
    expect(four[k].dis, `양성 2×2 = ${k} 간격 칸 산 칸(disabled 0)`).toBe(false);
    expect(four[k].val, `양성 2×2 = ${k} 간격 값 보임`).not.toBe('');
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('E3c 29 Layout gap 줄 — 1열 2행(행 2 · 열 1 진짜 타자) = 짝 없는 «Col gap» 이름표·칸 둘 다 안 보임 · gap 이름표 하나', async ({ page }) => {
  const errs = await scene(page, 29);
  await typeGrid(page, 'grd-rows-number', '2');
  await typeGrid(page, 'grd-cols-number', '1');
  const col1 = await gapRow(page);
  expect(col1.labels, '[전제] Layout 절 보임').not.toBeNull();
  expect({ labels: col1.labels.length, col: col1.col }, '★1열 2행 = gap 이름표 하나 · 열 간격 칸 안 보임 · 잰 ' + JSON.stringify(col1.labels)).toEqual({ labels: 1, col: null });
  expect(col1.labels.includes('Col gap'), '★짝 없는 «Col gap» 이름표 0').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});
