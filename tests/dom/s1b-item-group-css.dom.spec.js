/* s1b-item-group-css — S1b 항목 묶음 꼴(실앱채점2 CMP-S1b ❌3 + ◑3 · 지디 GO · 샤샤 · 빨 먼저 → 네갭 css 만 · 새 px·hex·토큰 0)
 *   C1 .ui-item-* 규칙이 걸림 · 항목 카드 = 테두리·둥금(권 = 항목 카드만 · 겉 상자 = 지디 물음 중 → 안 잼)
 *   C4 끝 슬롯(▲▼−) = 머리 오른쪽 끝에 붙음(− 오른쪽 = 머리 안쪽 오른끝)
 *   C15 펼친 몸 = 카드 왼끝에서 들여 씀(여백 > 0 · 값 = 기존 토큰 · 숫자는 안 묶음)
 *   (◑ 셋 = 막힌 ▲▼ 흐림 · 탭 가로 · 머리 hover 빨 = f3 edbc4d3c6a 가 냄(지디 OK) → 여기선 걷음)
 *   ◑d 항목 탭 줄 class = ui-item-tabs 하나 · prop-panel-tabs 0 · 항목 탭 누름 = 패널 Design/Component 가름 안 켜짐 + [양성] 진짜 패널 탭은 켜짐
 *   장면 = 앱 부팅 → /js/props/_item-group.js 를 진짜 절 몸(.prop-section[data-sec] > .prop-sec-body · #panel-right 안)에 그림 + wireItemGroup
 *   ⛔waitForTimeout 0 · 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/s1b-item-group-css.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function mount(page, o = {}) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  const ok = await page.evaluate(async (o) => {
    let m; try { m = await import('/js/props/_item-group.js'); } catch (e) { return String(e); }
    const pr = document.getElementById('panel-right'); const pb = pr.querySelector('.panel-body') || pr; pb.replaceChildren();
    const sec = document.createElement('div'); sec.className = 'prop-section'; sec.dataset.sec = 'content'; sec.id = 'igc-sec';
    const opts = { prefix: 'igc', kind: 'Step', items: [1, 2, 3].map((n) => ({ body: `<div class="prop-row"><span class="prop-label">Title</span><input type="text" class="prop-input" id="igc-own-${n}" value="v${n}"></div>` })), ...o };
    const { headTools, body } = m.itemGroupHTML(opts);
    sec.innerHTML = `<div class="prop-section-title-row prop-sec-head"><div class="prop-section-title"><span class="prop-sec-title-text">Steps</span></div>${headTools}</div><div class="prop-sec-body">${body}</div>`;
    pb.appendChild(sec);
    m.wireItemGroup(sec, opts, {});
    return true;
  }, o);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  return { errs, ok };
}
const visOpacity = (page, sel) => page.evaluate((sel) => { let op = 1; for (let x = document.querySelector(sel); x && x !== document.body; x = x.parentElement) op *= +getComputedStyle(x).opacity; return op; }, sel);

test('C1 .ui-item-* 규칙 걸림 · 항목 카드 = 테두리 + 둥금', async ({ page }) => {
  const { errs, ok } = await mount(page);
  expect(ok, '[전제] _item-group.js import').toBe(true);
  const r = await page.evaluate(() => {
    let rules = 0; for (const ss of document.styleSheets) { let rs; try { rs = ss.cssRules; } catch { continue; } const walk = (L) => { for (const x of L) { if (x.selectorText && /\.ui-item(?![-\w]*-group-x)/.test(x.selectorText)) rules++; if (x.cssRules) walk(x.cssRules); } }; walk(rs); }
    const c = getComputedStyle(document.getElementById('igc-item-1'));
    return { rules, bw: c.borderTopWidth, bs: c.borderTopStyle, rad: c.borderTopLeftRadius };
  });
  expect(r.rules, 'css 에 .ui-item 규칙').toBeGreaterThan(0);
  expect([r.bs !== 'none' && parseFloat(r.bw) > 0, parseFloat(r.rad) > 0], `항목 카드 테두리·둥금 ${JSON.stringify(r)}`).toEqual([true, true]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C4 끝 슬롯 ▲▼− = 머리 오른쪽 끝에 붙음', async ({ page }) => {
  const { errs, ok } = await mount(page);
  expect(ok, '[전제] _item-group.js import').toBe(true);
  const r = await page.evaluate(() => {
    const hd = document.getElementById('igc-item-2-head'); const del = document.getElementById('igc-item-2-del'); const up = document.getElementById('igc-item-2-up');
    const hb = hd.getBoundingClientRect(), cs = getComputedStyle(hd);
    const inner = hb.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth);
    return { gap: Math.round(inner - del.getBoundingClientRect().right), order: up.getBoundingClientRect().left < del.getBoundingClientRect().left };
  });
  expect(r.order, '[전제] ▲ 가 − 왼쪽').toBe(true);
  expect(r.gap, `− 오른쪽 빈 자리(px)`).toBeLessThanOrEqual(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C15 펼친 몸 = 카드 왼끝에서 들여 씀(여백 > 0)', async ({ page }) => {
  const { errs, ok } = await mount(page);
  expect(ok, '[전제] _item-group.js import').toBe(true);
  await page.click('#igc-item-1-head .ui-item-name');
  const r = await page.evaluate(() => {
    const card = document.getElementById('igc-item-1').getBoundingClientRect(); const row = document.querySelector('#igc-item-1-body .prop-row');
    return { open: !document.getElementById('igc-item-1-body').hidden, inset: Math.round(row.getBoundingClientRect().left - card.left) };
  });
  expect(r.open, '[전제] 펼침').toBe(true);
  expect(r.inset, '몸 줄 왼 들여(px)').toBeGreaterThan(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('◑d 항목 탭 줄 class = ui-item-tabs 하나(prop-panel-tabs 0) · 항목 탭 누름 = 패널 Design/Component 가름 안 켜짐 · [양성] 진짜 패널 탭은 켜짐', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const { openBlock } = require('./_golden0915.js');
  const errs = await openBlock(page, "addTextBlock('body')", 'text-block');
  const ok = await page.evaluate(async () => {
    const m = await import('/js/props/_item-group.js');
    const pb = document.querySelector('#panel-right .panel-body');
    const sec = document.createElement('div'); sec.className = 'prop-section'; sec.dataset.sec = 'content'; sec.dataset.secState = 'content'; sec.id = 'igc-sec';   // ★S: 진짜 절과 같게 data-sec-state(editor-props.css:136 Component 보기 거름)
    const opts = { prefix: 'igc', kind: 'Step', items: [{ body: '' }, { body: '' }], tabs: true };
    const { headTools, body } = m.itemGroupHTML(opts);
    sec.innerHTML = `<div class="prop-section-title-row prop-sec-head"><div class="prop-section-title"><span class="prop-sec-title-text">Steps</span></div>${headTools}</div><div class="prop-sec-body">${body}</div>`;
    pb.prepend(sec); m.wireItemGroup(sec, opts, {});
    return !!document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab]');
  });
  expect(ok, '[전제] 진짜 패널 탭 있음').toBe(true);
  const cls = await page.evaluate(() => [...document.querySelector('#igc-items [data-part="item-tabs"]').classList]);
  expect(cls.includes('ui-item-tabs') && !cls.includes('prop-panel-tabs'), `항목 탭 줄 class ${JSON.stringify(cls)}`).toBe(true);
  const view = () => page.evaluate(() => document.querySelector('#panel-right .panel-body')?.getAttribute('data-rp-view'));
  const realTab = (k) => `#panel-right .prop-panel-tabs:not(.ui-item-tabs) [data-rp-tab="${k}"]`;
  await page.click(realTab('component'));   // 항목 묶음 절(content) = Component 보기에서 보임
  expect(await view(), '[전제] Component 보기').toBe('component');
  await page.click('#igc-items [data-item-tab="2"]');
  expect(await view(), '항목 탭 누름 = 패널 보기 무변(Component 그대로)').toBe('component');
  await page.click(realTab('design'));
  expect(await view(), '[양성] 진짜 패널 탭 = 켜짐(Design = component 아님 · _comp-tab.js 와 같은 읽기)').not.toBe('component');   // ★S: Design 보기 = data-rp-view ≠ component
  expect(errs || [], (errs || []).join(' | ')).toEqual([]);
});
