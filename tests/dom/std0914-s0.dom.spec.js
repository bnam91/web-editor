/* std0914-s0.dom.spec.js — 0.9.14 S0(공용 부품 · 통합 079809ec6)의 눈에 보이는 쪽을 실앱(DOM)에서 잰다. (ULTRAPLAN-0914-PARALLEL §2 S0-7 · 바이트 쪽은 tests/unit/std0914-s0.test.mjs)
 *   G1 Grid picker(js/props/_grid-picker.js · 부르는 곳 0) — 작은 호스트(우측 패널 몸에 HTML 을 넣고 wireGridPicker)로: 처음 칠함 · hover 미리(숫자 칸이 따라감) · 벗어나면 지금 값 · 클릭 = onPick 한 번 ·
 *      숫자 칸 change = 범위로 잘라 onPick · 같은 값 = 0번 · 접기 토글(aria-expanded · title · 몸 hidden · onToggle)
 *   G2 LAYOUT_FOLD_SKIP — 에셋(14) · 다각형(26) · 벡터(69) Layout 묶음 머리에 접기 토글이 «있고» 눌러 접힘 · 조커(56)만 없다(Position 접기는 넷 다 있음)
 *   G3 362 모서리 — «Individual corners» 켠 프레임: 네 칸 보임 · 라벨 글 0(Top left… 글자가 화면에 없다) · aria-label 4개 유지 · 아이콘 돌림 없음/90/270/180 · 켜면 한 값 칸 아이콘도 네 모서리
 *   N1 ★양성대조 — G1 호스트 없이(wire 안 한) 판이면 hover 가 숫자 칸을 안 바꾼다(= 위 판정이 배선을 본다)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/std0914-s0.dom.spec.js --reporter=line
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/** 작은 호스트 — 패널 몸을 비우고 머리 줄 + 고르개만 넣고 배선(부르는 쪽 몫을 이 시험이 한다). 고른 값 · 접기 기록 = window.__gp */
async function host(page, { wire = true, ...o } = {}) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ wire, o }) => {
    const m = await import('/js/props/_grid-picker.js');
    const body = document.querySelector('#panel-right .panel-body');
    window.deselectAll?.();
    body.innerHTML = m.gridPickerHeadHTML({ id: 'gp', cols: 3, rows: 2, ...o });
    window.__gp = { picks: [], toggles: [] };
    if (wire) m.wireGridPicker({ id: 'gp', max: o.max ?? 8, maxRows: o.maxRows, minCols: o.minCols ?? 1, minRows: o.minRows ?? 1, onPick: (c, r) => window.__gp.picks.push([c, r]), onToggle: (v) => window.__gp.toggles.push(v) });
  }, { wire, o });
  await raf(page);
  return errs;
}
const nums = (page) => page.evaluate(() => [document.getElementById('gp-cols').value, document.getElementById('gp-rows').value]);
const active = (page) => page.evaluate(() => [...document.querySelectorAll('#gp-picker .grid-picker-cell.active')].map((c) => `${c.dataset.c}x${c.dataset.r}`));
const cell = (page, c, r) => page.locator(`#gp-picker .grid-picker-cell[data-c="${c}"][data-r="${r}"]`);
const picks = (page) => page.evaluate(() => window.__gp.picks);
const setNum = async (page, id, v) => { const l = page.locator(`#gp-${id}`); await l.fill(String(v)); await l.blur(); };

test('G1a 처음 = 지금 값(3×2)이 숫자 칸 + 고르개에 칠해짐 · 머리 라벨·접기 단추 꼴', async ({ page }) => {
  const errs = await host(page);
  expect(await nums(page)).toEqual(['3', '2']);
  expect((await active(page)).length, '3×2 = 6칸 칠함').toBe(6);
  expect(await page.locator('#gp-picker .grid-picker-cell').count(), '8×8 = 64칸').toBe(64);
  expect(await page.locator('[data-grid-picker="gp"] .ui-s2-cell > span').first().textContent()).toBe('Grid picker');
  const f = page.locator('#gp-fold');
  expect([await f.getAttribute('aria-expanded'), await f.getAttribute('aria-controls'), await f.getAttribute('title')]).toEqual(['true', 'gp-body', 'Collapse']);
  expect(await page.locator('#gp-body').isVisible()).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G1b hover = 미리(숫자 칸이 따라감 · 칠함 c×r) · 벗어나면 지금 값으로 · 호버만으론 onPick 0', async ({ page }) => {
  const errs = await host(page);
  await cell(page, 5, 4).hover();
  expect(await nums(page), '미리 값이 숫자 칸에').toEqual(['5', '4']);
  expect((await active(page)).length, '5×4 = 20칸 칠함').toBe(20);
  await page.mouse.move(5, 5);   // 고르개 밖
  await expect.poll(() => nums(page), { message: '벗어나면 지금 값(3,2)으로' }).toEqual(['3', '2']);
  expect((await active(page)).length).toBe(6);
  expect(await picks(page), 'hover 만으론 아무것도 안 고름').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G1c 칸 클릭 = onPick(열, 행) 한 번', async ({ page }) => {
  const errs = await host(page);
  await cell(page, 6, 3).click();
  expect(await picks(page)).toEqual([[6, 3]]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G1d 숫자 칸 change = 범위로 잘라 onPick · 같은 값 0번 · 열 바꿔도 행은 그대로', async ({ page }) => {
  const errs = await host(page);
  await setNum(page, 'cols', 3);       // 지금 값(3×2)과 같음 → onPick 0
  expect(await picks(page), '같은 값 = 부름 0').toEqual([]);
  await setNum(page, 'cols', 5);
  expect(await picks(page)).toEqual([[5, 2]]);
  await setNum(page, 'rows', 99);      // 상한(8)으로 잘림
  expect(await nums(page)).toEqual(['5', '8']);
  expect((await picks(page)).at(-1)).toEqual([5, 8]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G1e 옵션 범위(max 6 · maxRows 4 · minCols 2) — 고르개 칸 수 · 죽은 칸 클릭 0 · 숫자 잘림', async ({ page }) => {
  const errs = await host(page, { max: 6, maxRows: 4, minCols: 2, cols: 3, rows: 2 });
  expect(await page.locator('#gp-picker .grid-picker-cell').count(), '6열 × 4행 = 24칸').toBe(24);
  expect(await page.locator('#gp-cols').getAttribute('max')).toBe('6');
  expect(await page.locator('#gp-rows').getAttribute('max')).toBe('4');
  expect(await page.locator('#gp-cols').getAttribute('min')).toBe('2');
  await cell(page, 1, 1).click({ force: true });   // 1열 = minCols 밖 = 죽은 칸
  expect(await picks(page), '죽은 칸 = 눌러도 0').toEqual([]);
  await setNum(page, 'cols', 9);
  expect((await picks(page)).at(-1)).toEqual([6, 2]);
  await setNum(page, 'cols', 1);       // 하한(minCols 2)으로 올림
  expect((await picks(page)).at(-1)).toEqual([2, 2]);
  expect((await nums(page))[0]).toBe('2');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G1f 접기 토글 — aria-expanded · title · aria-label · 몸 hidden · onToggle · 다시 누르면 펼침', async ({ page }) => {
  const errs = await host(page);
  const f = page.locator('#gp-fold');
  await f.click();
  expect([await f.getAttribute('aria-expanded'), await f.getAttribute('title'), await f.getAttribute('aria-label')]).toEqual(['false', 'Expand', 'Expand']);
  expect(await page.locator('#gp-body').isHidden(), '몸 접힘').toBe(true);
  expect(await page.evaluate(() => window.__gp.toggles)).toEqual([false]);
  await f.click();
  expect([await f.getAttribute('aria-expanded'), await f.getAttribute('title')]).toEqual(['true', 'Collapse']);   // ★뜻 바뀜 까닭(지디 261225 A 한→영 · 탑 GO · f8): 앱 글 한→영 — 같은 칸·같은 뜻
  expect(await page.locator('#gp-body').isVisible()).toBe(true);
  expect(await page.evaluate(() => window.__gp.toggles)).toEqual([false, true]);
  expect(await picks(page), '접기는 고름 아님').toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('G1g open:false = 처음부터 접힘(몸 hidden · aria-expanded false · 단추 title 펼치기)', async ({ page }) => {
  const errs = await host(page, { open: false });
  expect(await page.locator('#gp-body').isHidden()).toBe(true);
  expect([await page.locator('#gp-fold').getAttribute('aria-expanded'), await page.locator('#gp-fold').getAttribute('title')]).toEqual(['false', 'Expand']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('N1 ★양성대조 — 배선 안 한 호스트는 hover 가 숫자 칸을 안 바꾼다 · 클릭도 0', async ({ page }) => {
  const errs = await host(page, { wire: false });
  expect(await page.locator('#gp-picker .grid-picker-cell').count(), '배선 전 = 고르개가 비어 있다').toBe(0);
  expect(await nums(page)).toEqual(['3', '2']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ───────── G2 LAYOUT_FOLD_SKIP ───────── */
const SAMPLES = [
  ['polygon', "window.addShapeBlock('polygon')", '.shape-block[data-shape-type="polygon"]', 'showShapeProperties', true],
  ['vector', 'window.addVectorBlock()', '.vector-block', 'showVectorProperties', true],
  ['asset', 'window.addAssetBlock()', '.asset-block', 'showAssetProperties', true],
  ['joker', 'window.addJokerBlock()', '.joker-block', 'showJokerProperties', false],
];
for (const [name, add, sel, show, hasFold] of SAMPLES) {
  test(`G2 ${name} Layout 묶음 머리 접기 = ${hasFold ? '있음(눌러 접힘 · 다시 펼침)' : '없음(조커만 LAYOUT_FOLD_SKIP)'} · Position 접기 있음`, async ({ page }) => {
    await page.setViewportSize({ width: 1700, height: 1100 });
    const errs = await bootApp(page);
    const made = await page.evaluate(async ([add, sel, show]) => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const s = await window.addSection(); window.selectSection(s);
      await (0, eval)(add);
      const b = [...document.querySelectorAll(`#canvas ${sel}`)].pop();
      if (!b) return false;
      window.deselectAll(); window.selectBlock?.(b.id); window[show](b);
      return true;
    }, [add, sel, show]);
    expect(made, `[전제] ${name} 블럭이 만들어졌다`).toBe(true);
    await raf(page);
    const LAYF = page.locator('#panel-right .prop-sec-group > .prop-sec-head > .ui-fold');
    if (hasFold) expect(await page.locator('#panel-right .prop-sec-group').count(), '[전제] Layout 묶음 자체는 있다').toBeGreaterThan(0);   // 조커 = Layout 묶음 자체가 없다(표준 Layout 절 = ③ 몫) → 접기 0
    expect(await LAYF.count(), `${name} Layout 접기 토글 수`).toBe(hasFold ? 1 : 0);
    expect(await page.locator('#panel-right .prop-section[data-sec="position"] > .prop-sec-head > .ui-fold').count(), 'Position 접기').toBe(1);
    if (hasFold) {
      const body = () => page.evaluate(() => { const g = document.querySelector('#panel-right .prop-sec-group'); return [...g.children].filter((c) => !c.classList.contains('prop-sec-head')).some((c) => c.getClientRects().length > 0); });
      expect(await LAYF.getAttribute('aria-expanded'), '처음 펼침').toBe('true');
      expect(await body(), '처음 몸 보임').toBe(true);
      await LAYF.click(); await raf(page);
      expect([await LAYF.getAttribute('aria-expanded'), await body()], '누르면 접힘').toEqual(['false', false]);
      await LAYF.click(); await raf(page);
      expect([await LAYF.getAttribute('aria-expanded'), await body()], '다시 누르면 펼침').toEqual(['true', true]);
    }
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* ───────── G3 362 모서리 ───────── */
test('G3 362 — 모서리 따로 켠 프레임: 네 칸 · 라벨 글 0 · aria-label 4개 · 아이콘 돌림 없음/90/270/180', async ({ page }) => {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection?.(sec);
    window.addFrameBlock();
  });
  await expect(page.locator('#ss-radius-num')).toHaveCount(1);
  const single = () => page.evaluate(() => document.getElementById('ss-radius-num-scrub')?.innerHTML ?? null);
  const before = await single();
  await page.locator('#ss-corners').click(); await raf(page);
  const grp = page.locator('#panel-right .ui-app-corners');
  await expect(grp, '[전제] 켜면 네 칸 줄이 보인다').toBeVisible();
  const o = await page.evaluate(() => {
    const g = document.querySelector('#panel-right .ui-app-corners');
    const cells = [...g.querySelectorAll('.ui-s2-cell')].filter((c) => c.offsetParent);
    const rot = (t) => { const p = document.querySelector(`#ss-radius-num-${t}-scrub svg path`); return /rotate\((\d+) 6 6\)/.exec(p?.getAttribute('transform') || '')?.[1] ?? 'none'; };
    return {
      n: cells.length,
      spans: cells.map((c) => c.querySelector(':scope > span')?.textContent ?? null),
      text: g.innerText.replace(/\s+/g, ' ').trim(),
      aria: cells.map((c) => c.querySelector('input').getAttribute('aria-label')),
      grip: cells.map((c) => c.querySelector('.prop-xy-label').getAttribute('title')),
      rot: ['tl', 'tr', 'bl', 'br'].map(rot),
      svgs: cells.map((c) => c.querySelectorAll('.prop-xy-label svg').length),
    };
  });
  expect(o.n, '네 칸 보임').toBe(4);
  expect(o.spans, '라벨 글(span) 0').toEqual([null, null, null, null]);
  for (const t of ['Top left', 'Top right', 'Bottom left', 'Bottom right']) expect(o.text, `화면 글에 «${t}» 없음`).not.toContain(t);
  expect([...o.aria].sort(), 'aria-label 4개 유지').toEqual(['Bottom left', 'Bottom right', 'Top left', 'Top right']);
  expect(o.grip.every((t) => /^(Top|Bottom) (left|right) · drag to change$/.test(t)), `끌기 title 이름 유지 ${o.grip}`).toBe(true);   // ★기대 바뀜(P13 c36ed65dc 끌기 title «X · drag to change» · f3 BISECT 08997ab8 · «X — » → «X · drag to change»)
  expect(o.rot, '╭ 0(없음) · ╮ 90 · ╰ 270 · ╯ 180').toEqual(['none', '90', '270', '180']);
  expect(o.svgs, '칸마다 아이콘 하나').toEqual([1, 1, 1, 1]);
  const on = await single();
  expect(on, '켜면 한 값 칸 아이콘 = 네 모서리(바뀜)').not.toBe(before);
  expect(on).toContain('M7.5 1.5h2');
  await page.locator('#ss-corners').click(); await raf(page);
  expect(await single(), '끄면 모서리 하나 아이콘으로').toBe(before);
  expect(errs, errs.join(' | ')).toEqual([]);
});
