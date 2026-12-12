/* s1b-item-group.dom — 0.9.15 S1b 항목 묶음 공용 부품 배선(DOM · 샤샤 · 만든 손 = 네갭 · 고침 0)
 *   계약 = S1B-CONTRACT-네갭.md(ac6f3d57 · 지디 OK) §4 · §5 ⑥⑦ + 탭 누름 · 그림 약속(①~⑤⑧) = tests/unit/s1b-item-group.test.mjs
 *   장면 = 앱 부팅 뒤 모듈을 그대로 import → 패널 오른쪽에 그려 wireItemGroup(root, opts, handlers) · handlers 는 부른 것만 적음(자료 0)
 *   ⑥ 머리 누름·Enter·Space = 그 항목 펼침↔접힘 · 한 번에 하나 · aria-expanded·몸 hidden 같이 · 초점 머리 그대로
 *   ⑦ 끝 슬롯 ▲▼− 누름 = 머리 펼침 무변 · onMove(i, ∓1)·onRemove(i) · ＋ = onAdd · 막힌 단추 = 부름 0 · 부품은 pushHistory 0
 *   탭 = aria-selected 옮김 · 그 항목만 펼침 · All = 다 접힘
 *   ⛔waitForTimeout 0 · 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/s1b-item-group.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function mount(page, o = {}) {
  const errs = await bootApp(page);
  const ok = await page.evaluate(async (o) => {
    let m; try { m = await import('/js/props/_item-group.js'); } catch (e) { return String(e); }
    const host = document.createElement('div'); host.id = 'ig-host'; host.className = 'prop-section';
    (document.getElementById('panel-right') || document.body).appendChild(host);
    const { nest, ...rest } = o;   // nest = 항목 2 몸 안에 안쪽 묶음(지디 261212 ③ 겹 묶음)
    const inner = nest ? m.itemGroupHTML({ prefix: 'inn', kind: 'Row', items: [{ body: '' }, { body: '' }] }) : null;
    const own = (n) => `<div class="prop-row"><input type="text" id="tst-own-${n}" value="v${n}"></div>`;
    const opts = { prefix: 'tst', kind: 'Step', items: [1, 2, 3].map((n) => ({ body: own(n) + (inner && n === 2 ? `<div class="prop-section" id="inn-host"><div class="prop-sec-head">${inner.headTools}</div>${inner.body}</div>` : '') })), ...rest };
    const { headTools, body } = m.itemGroupHTML(opts);
    host.innerHTML = `<div class="prop-sec-head" id="ig-head">${headTools}</div>${body}`;
    window.__ig = [];
    window.__igPush = 0; const ph = window.pushHistory; window.pushHistory = (...a) => { window.__igPush++; return ph?.(...a); };
    window.__igOff = m.wireItemGroup(host, opts, {
      onMove: (i, d) => window.__ig.push(['move', i, d]), onRemove: (i) => window.__ig.push(['remove', i]), onAdd: () => window.__ig.push(['add']),
    });
    if (nest) { window.__igIn = []; m.wireItemGroup(document.getElementById('inn-host'), { prefix: 'inn' }, { onMove: (i, d) => window.__igIn.push(['move', i, d]), onRemove: (i) => window.__igIn.push(['remove', i]), onAdd: () => window.__igIn.push(['add']) }); }
    return true;
  }, o);
  return { errs, ok };
}
const st = (page) => page.evaluate(() => [1, 2, 3].map((n) => [document.getElementById(`tst-item-${n}-head`)?.getAttribute('aria-expanded'), document.getElementById(`tst-item-${n}-body`)?.hidden]));
const C = (a, b, c) => [[a ? 'true' : 'false', !a], [b ? 'true' : 'false', !b], [c ? 'true' : 'false', !c]];

test('⑥ 머리 누름 = 그 항목만 펼침 · 다른 머리 = 앞 것 접힘 · 두 번 = 접힘 · 초점 그대로', async ({ page }) => {
  const { errs, ok } = await mount(page);
  expect(ok, '[전제] _item-group.js import').toBe(true);
  expect(await st(page), '그린 직후 다 접힘').toEqual(C(0, 0, 0));
  await page.click('#tst-item-1-head .ui-item-name');
  expect(await st(page)).toEqual(C(1, 0, 0));
  expect(await page.evaluate(() => document.activeElement?.id), '초점 = 머리(다시 그림 0)').toBe('tst-item-1-head');
  await page.click('#tst-item-2-head .ui-item-name');
  expect(await st(page), '한 번에 하나').toEqual(C(0, 1, 0));
  await page.click('#tst-item-2-head .ui-item-name');
  expect(await st(page), '두 번 = 접힘').toEqual(C(0, 0, 0));
  expect(await page.locator('#tst-own-2').count(), '항목 칸 = 같은 노드(다시 그림 0)').toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('⑥ 키보드 — 머리 초점 Enter · Space = 펼침↔접힘', async ({ page }) => {
  const { errs, ok } = await mount(page);
  expect(ok, '[전제] _item-group.js import').toBe(true);
  await page.focus('#tst-item-3-head');
  await page.keyboard.press('Enter');
  expect(await st(page)).toEqual(C(0, 0, 1));
  await page.keyboard.press('Space');
  expect(await st(page)).toEqual(C(0, 0, 0));
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('⑦ 끝 슬롯 ▲▼− = 펼침 무변 · onMove·onRemove 부름 · ＋ = onAdd · 부품 pushHistory 0', async ({ page }) => {
  const { errs, ok } = await mount(page);
  expect(ok, '[전제] _item-group.js import').toBe(true);
  await page.click('#tst-item-2-head .ui-item-name');
  const before = await st(page);
  await page.click('#tst-item-2-up');
  await page.click('#tst-item-2-down');
  await page.click('#tst-item-2-del');
  await page.click('#tst-item-add');
  expect(await st(page), '끝 슬롯 눌러도 펼침 그대로').toEqual(before);
  expect(await page.evaluate(() => window.__ig)).toEqual([['move', 1, -1], ['move', 1, 1], ['remove', 1], ['add']]);
  expect(await page.evaluate(() => window.__igPush), '부품 = pushHistory 0(블럭 handlers 몫)').toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('⑦ 막힌 단추(첫 ▲ · 끝 ▼ · max ＋) 누름 = 부름 0 · 초점은 감', async ({ page }) => {
  const { errs, ok } = await mount(page, { max: 3, addWhy: '셋까지' });
  expect(ok, '[전제] _item-group.js import').toBe(true);
  for (const id of ['tst-item-1-up', 'tst-item-3-down', 'tst-item-add']) {
    await expect(page.locator(`#${id}`), `[전제] ${id} 막힘`).toHaveAttribute('aria-disabled', 'true');
    await page.click(`#${id}`, { force: true });   // ★S: playwright 는 aria-disabled 단추를 안 누름 → force(진짜 마우스 그대로)
    expect(await page.evaluate(() => document.activeElement?.id), `${id} 초점`).toBe(id);
  }
  expect(await page.evaluate(() => window.__ig), '부름 0').toEqual([]);
  expect(await st(page), '펼침 무변').toEqual(C(0, 0, 0));
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('탭 — 항목 탭 = 그것만 펼침 · aria-selected 옮김 · All = 다 접힘', async ({ page }) => {
  const { errs, ok } = await mount(page, { tabs: true });
  expect(ok, '[전제] _item-group.js import').toBe(true);
  const sel = () => page.evaluate(() => [...document.querySelectorAll('#ig-host [data-part="item-tabs"] [data-item-tab]')].map((b) => [b.dataset.itemTab, b.getAttribute('aria-selected')]));
  expect(await sel(), '기본 = All').toEqual([['1', 'false'], ['2', 'false'], ['3', 'false'], ['all', 'true']]);
  await page.click('#ig-host [data-item-tab="2"]');
  expect(await st(page)).toEqual(C(0, 1, 0));
  expect(await sel()).toEqual([['1', 'false'], ['2', 'true'], ['3', 'false'], ['all', 'false']]);
  await page.click('#ig-host [data-item-tab="3"]');
  expect(await st(page)).toEqual(C(0, 0, 1));
  await page.click('#ig-host [data-item-tab="all"]');
  expect(await st(page), 'All = 다 접힘').toEqual(C(0, 0, 0));
  expect(await sel()).toEqual([['1', 'false'], ['2', 'false'], ['3', 'false'], ['all', 'true']]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('지우개 — wireItemGroup 이 돌려준 함수 부른 뒤 누름 = 부름 0', async ({ page }) => {
  const { errs, ok } = await mount(page);
  expect(ok, '[전제] _item-group.js import').toBe(true);
  expect(await page.evaluate(() => typeof window.__igOff), '[전제] 지우개 함수').toBe('function');
  await page.evaluate(() => window.__igOff());
  await page.click('#tst-item-2-up');
  await page.click('#tst-item-add');
  expect(await page.evaluate(() => window.__ig)).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('겹 묶음 — 안쪽 머리·끝 슬롯 누름 = 바깥 펼침 무변 · 바깥 handlers 부름 0(지디 261212 ③ «제 묶음 직속만»)', async ({ page }) => {
  const { errs, ok } = await mount(page, { nest: true });
  expect(ok, '[전제] _item-group.js import').toBe(true);
  await page.click('#tst-item-2-head .ui-item-name');
  expect(await st(page), '[전제] 바깥 2 펼침').toEqual(C(0, 1, 0));
  const inn = () => page.evaluate(() => [1, 2].map((n) => document.getElementById(`inn-item-${n}-head`)?.getAttribute('aria-expanded')));
  await page.click('#inn-item-1-head .ui-item-name');
  expect(await inn(), '안쪽 1 펼침').toEqual(['true', 'false']);
  expect(await st(page), '바깥 무변').toEqual(C(0, 1, 0));
  await page.click('#inn-item-2-head .ui-item-name');
  expect(await inn(), '안쪽 한 번에 하나').toEqual(['false', 'true']);
  expect(await st(page), '바깥 무변').toEqual(C(0, 1, 0));
  await page.click('#inn-item-1-del');
  await page.click('#inn-item-add');
  expect(await page.evaluate(() => [window.__ig, window.__igIn]), '안쪽 = 안쪽 handlers 만').toEqual([[], [['remove', 0], ['add']]]);
  expect(await st(page), '바깥 무변').toEqual(C(0, 1, 0));
  expect(errs, errs.join(' | ')).toEqual([]);
});
