/* rp-design-component-tabs.dom.spec.js — 우측 패널 Design / Component 탭 틀(STD-SECTION-SHARED-PARTS-01 ② · 지디 12455 · 꼴 = 시안 a1828b8 #comptab).
 * ★고친 자리 = js/props/_panel-frame.js renderPanel → mountPanelTabs(모든 블럭 패널이 renderPanel 을 탄다).
 *   T1 패널에 탭 둘(Design · Component · role=tab) — 블럭 이름표(.prop-block-label) 바로 아래 · 처음 = Design
 *   T2 Component 칸 0 블럭(화살표 · #259 뒤 다각형 = Offset Path 있음) = Component 탭 흐림 · disabled · aria-disabled · title «이 블럭은 Component 칸이 없어요» · 몸통 글 0
 *   T3 탭 바꿔도 문서 불변(캔버스 HTML · localStorage 같음) · Component = Design 절 안 보임 · Design 으로 돌아오면 그대로
 *   T4 블럭 바꾸면 Design · 같은 블럭 다시 그리면 고른 탭 유지(저장 0 · UI 만)
 *   T5 (지디 261223 판 ⓐ: 깃발 끔만 · 켬 = T5b) Design = 탭 넣기 전 패널 그대로 — 그린 바로 뒤 기록 = 탭 줄 넣기 하나뿐(Component 몸은 고를 때만) · 끝 절 :last-child 그대로 · Design 일 때 패널 속성 0
 * 양성대조: renderPanel 의 mountPanelTabs 부르기를 지우면 T1~T5 빨강(탭 없음).
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas');
    c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" data-section="1" id="sS"><div class="section-hitzone"></div><div class="section-inner"></div></div>');
    window.rebindAll?.();
    const S = document.getElementById('sS');
    window.selectSection(S); window.addTextBlock('h1');
    window.selectSection(S); window.addTextBlock('body');
    window.selectSection(S); window.addShapeBlock('arrow');   // ★기대 바뀜(#259 뜻 바뀜 · 5b470d661) — 다각형·별에 Offset Path(special = Component 절)가 열려 다각형은 «Component 칸 0 블럭» 아님 → 칸 0 인 화살표로 갈음(T2 전제 단언)
    const tb = [...S.querySelectorAll('.text-block')]; tb[0].id = 'tA'; tb[1].id = 'tB';
    [...S.querySelectorAll('.shape-block')].pop().id = 'sP';
    window.deselectAll?.();
  });
  return errs;
}
const tabsOf = (page) => page.evaluate(() => {
  const p = document.querySelector('#panel-right .panel-body'), t = p.querySelector('.prop-panel-tabs');
  if (!t) return null;
  const b = (k) => { const e = t.querySelector(`[data-rp-tab="${k}"]`); return e && { text: e.textContent.trim(), role: e.getAttribute('role'), sel: e.getAttribute('aria-selected'), dis: e.disabled, adis: e.getAttribute('aria-disabled'), title: e.getAttribute('title') || '', op: getComputedStyle(e).opacity }; };
  const lab = p.querySelector('.prop-block-label');
  const isComp = (s) => { const k = s.getAttribute('data-sec-state') || ''; return (k === 'content' || k === 'kind' || k.startsWith('special:')) && k !== 'special:GIF' && k !== 'special:Layout Guide'; };   // 틀과 같은 가름(12407)
  const shown = [...p.querySelectorAll('.prop-section[data-sec]')].filter(s => !isComp(s) && s.getClientRects().length).length;   // Design 절만 센다
  const cb = p.querySelector('.prop-comp-body');
  return { design: b('design'), component: b('component'), afterLabel: !!lab && lab.nextElementSibling === t, shown, compShown: [...p.querySelectorAll('.prop-section[data-sec-state]')].some((s) => isComp(s) && s.getClientRects().length > 0), /* ★기대 바뀜(366 C 차례 5 · 근거 _panel-frame.js:150 · 지디 12455) — Component 몸 = 그 블럭 comp 절(이름표 안 kind 띠 포함 · 따로 붙이는 .prop-comp-body 빈 상자 아님) */ compText: cb ? cb.textContent.trim() : null };
});
const show = (page, id) => page.evaluate((id) => { const b = document.getElementById(id); if (b.classList.contains('text-block')) window.showTextProperties(b); else window.showShapeProperties(b); }, id);
const click = (page, k) => page.evaluate((k) => document.querySelector(`#panel-right .prop-panel-tabs [data-rp-tab="${k}"]`).click(), k);

test('T1 탭 둘 · 이름표 아래 · 처음 Design', async ({ page }) => {
  const errs = await scene(page);
  await show(page, 'tA');
  const r = await tabsOf(page);
  expect(r, '탭 줄이 없다').not.toBeNull();
  expect([r.design.text, r.component.text]).toEqual(['Design', 'Component']);
  expect([r.design.role, r.component.role]).toEqual(['tab', 'tab']);
  expect(r.afterLabel, '이름표 바로 아래').toBe(true);
  expect([r.design.sel, r.component.sel]).toEqual(['true', 'false']);
  expect(r.component.dis, '글 블럭 = Component 칸(종류 띠) 있음 → 누를 수 있음').toBe(false);
  expect(r.shown).toBeGreaterThan(0);
  expect(errs).toEqual([]);
});

test('T2 Component 칸 0 블럭 = 흐림 · disabled · title · 몸통 글 0', async ({ page }) => {
  const errs = await scene(page);
  await show(page, 'sP');
  const pre = await page.evaluate(() => {   // 전제: sP = Component 절 0 블럭(#259 뒤 다각형 아님 · 5b470d661)
    const p = document.querySelector('#panel-right .panel-body');
    const isComp = (k) => (k === 'content' || k === 'kind' || k.startsWith('special:')) && k !== 'special:GIF' && k !== 'special:Layout Guide';
    return { shape: document.getElementById('sP').dataset.shape || document.getElementById('sP').getAttribute('data-shape-type') || '', comp: [...p.querySelectorAll('.prop-section[data-sec-state]')].filter((s) => isComp(s.getAttribute('data-sec-state') || '')).length };
  });
  expect(pre.comp, `전제: sP(${pre.shape}) Component 절 0`).toBe(0);
  const r = await tabsOf(page);
  expect(r.component.dis).toBe(true);
  expect(r.component.adis).toBe('true');
  expect(r.component.title).toBe('This block has no Component settings');   // ★기대 바뀜(공용 P13 · f4 COMMON-P13-WORDS cd139c32 · 네갭 c36ed65dc)(typo #4)
  expect(Number(r.component.op)).toBeLessThan(1);
  expect(r.compShown).toBe(false);
  expect(r.compText ?? '', '몸통 글 0').toBe('');
  await click(page, 'component');
  expect((await tabsOf(page)).design.sel, 'disabled 탭은 안 눌린다').toBe('true');
  expect(errs).toEqual([]);
});

test('T3 탭 바꿔도 문서 불변 · Component = Design 절 숨김', async ({ page }) => {
  const errs = await scene(page);
  await show(page, 'tA');
  const before = await page.evaluate(() => ({ c: document.getElementById('canvas').innerHTML, ls: JSON.stringify(Object.keys(localStorage).sort()) }));
  await click(page, 'component');
  const r = await tabsOf(page);
  expect([r.design.sel, r.component.sel]).toEqual(['false', 'true']);
  expect(r.shown, 'Component 탭 = Design 절 안 보임').toBe(0);
  expect(r.compShown).toBe(true);
  await click(page, 'design');
  const r2 = await tabsOf(page);
  expect(r2.shown).toBeGreaterThan(0);
  expect(r2.compShown).toBe(false);
  const after = await page.evaluate(() => ({ c: document.getElementById('canvas').innerHTML, ls: JSON.stringify(Object.keys(localStorage).sort()) }));
  expect(after).toEqual(before);
  expect(errs).toEqual([]);
});

test('T4 블럭 바꾸면 Design · 같은 블럭 다시 그리면 유지', async ({ page }) => {
  const errs = await scene(page);
  await show(page, 'tA'); await click(page, 'component');
  await show(page, 'tA');
  expect((await tabsOf(page)).component.sel, '같은 블럭 다시 그림 = 고른 탭 유지').toBe('true');
  await show(page, 'tB');
  expect((await tabsOf(page)).design.sel, '블럭 바뀜 = Design').toBe('true');
  await show(page, 'tA');
  expect((await tabsOf(page)).design.sel, '돌아와도 Design(저장 0)').toBe('true');
  expect(errs).toEqual([]);
});

/* 지디 261223 판 ⓐ: 현빈 261223 «디자인탭 = 카탈로그 표준 절» 이 «몸 손 0» 보다 앞섬 → 깃발(dstdApply.FAMILY text·shape) 끔 = 옛 단언 그대로 · 켬 = 다시 그림 받고 T5b(같은 id 칸 값 → 블럭 반영 + 이력 +1)로 갈음 */
const T5_ON = [['tA', 'txt-rot-number', '15'], ['sP', 'shape-rot-num', '15']];
const setFam = (page, v) => page.evaluate((v) => { window.dstdApply.FAMILY.text = v; window.dstdApply.FAMILY.shape = v; }, v);

test('T5b 지디 261223 판 ⓐ 깃발 켬 = 다시 그린 패널의 같은 id 칸이 살아 있음(블럭 반영 + 이력 +1)', async ({ page }) => {
  const errs = await scene(page);
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  await setFam(page, true);
  for (const [id, ctl, v] of T5_ON) {
    const r = await page.evaluate(({ id, ctl, v }) => {
      const b = document.getElementById(id); if (b.classList.contains('text-block')) window.showTextProperties(b); else window.showShapeProperties(b);
      const el = document.getElementById(ctl); if (!el) return { miss: true };
      const html0 = b.outerHTML, h0 = (window.historyStack || []).length;
      el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
      document.activeElement?.blur?.();
      return { changed: document.getElementById(id).outerHTML !== html0, h0 };
    }, { id, ctl, v });
    expect(r.miss, `${id}: ${ctl} 있음`).toBeFalsy();
    expect(r.changed, `${id}: ${ctl} 값 → 블럭 반영`).toBe(true);
    await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
    expect(await page.evaluate(() => (window.historyStack || []).length), `${id}: 이력 +1`).toBe(r.h0 + 1);
  }
  expect(errs).toEqual([]);
});

test('T5 Design = 탭 넣기 전 패널 그대로(탭 줄 넣기 말고 손 0) · 지디 261223 판 ⓐ 깃발 끔에서만', async ({ page }) => {
  const errs = await scene(page);
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  await setFam(page, false);
  for (const id of ['tA', 'sP']) {
    const r = await page.evaluate((id) => {
      const p = document.querySelector('#panel-right .panel-body'), recs = [];
      const mo = new MutationObserver((m) => recs.push(...m)); mo.observe(p, { childList: true, subtree: true, attributes: true, characterData: true });
      const b = document.getElementById(id); if (b.classList.contains('text-block')) window.showTextProperties(b); else window.showShapeProperties(b);
      recs.push(...mo.takeRecords()); mo.disconnect();
      const ours = (n) => n && n.nodeType === 1 && (n.matches('.prop-panel-tabs, .prop-comp-body') || !!n.closest('.prop-panel-tabs, .prop-comp-body'));
      const fill = recs.findIndex((x) => x.type === 'childList' && x.target === p && x.addedNodes.length > 2);   // innerHTML 갈음 = 패널 그림
      const compAdded = recs.some((x) => [...x.addedNodes].some((n) => n.nodeType === 1 && n.matches('.prop-comp-body')));
      const next = recs.slice(fill + 1, fill + 2).map((x) => x.type === 'childList' && !x.removedNodes.length && [...x.addedNodes].length === 1 && ours(x.addedNodes[0]) ? x.addedNodes[0].className : 'other:' + x.type + ':' + (x.target.id || x.target.className));
      const secs = [...p.querySelectorAll(':scope > .prop-section[data-sec]')];
      return { fill, next, compAdded, view: p.getAttribute('data-rp-view'), lastIsLast: !!secs.length && secs[secs.length - 1] === p.lastElementChild };
    }, id);
    expect(r.fill, '패널 그림 기록').toBeGreaterThanOrEqual(0);
    expect(r.next, `${id}: 그린 바로 뒤 = 탭 줄 넣기만(Component 몸은 고를 때만)`).toEqual(['panel-tabs prop-panel-tabs']);
    expect(r.compAdded, `${id}: Design = Component 몸 안 넣음`).toBe(false);
    expect(r.lastIsLast, `${id}: Design = 끝 절이 그대로 :last-child(패널 끝 여백 · text-panel-frame-u2 B1)`).toBe(true);
    expect(r.view, 'Design = 패널 속성 0').toBeNull();
  }
  expect(errs).toEqual([]);
});
