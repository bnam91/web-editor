/* std0914-f6cde.dom.spec.js — 0.9.14 묶음 ⑥ c·d·e Design / Component 탭 나눔 시험(ULTRAPLAN-0914-FINAL §2 · 시험 손 = 고친 손 아님 · std0914-f5 와 같은 꼴)
 *  c(f1a8fa4be) 그래프·레이디얼·스텝(기본·카드)·월계수 · d(cb3cdca50) 채팅·태그 묶음·인용·배너02·모달 · e(5b693c6dc) 인증·슬라이드·브리지
 *   T 탭 줄 = 이름표 바로 아래 · 처음 Design · Component 절 0 이면 Component 흐림 + COMP_NONE_WHY
 *   D Design 보기 절 = 표준 키·표준 차례(sectionOrderFor · typography 있으면 +std) · Component 절은 Design 에서 안 보임 · 새는 칸 0
 *   C 옮긴 칸(Component 보기에서 산 칸)마다 showComp 단언 넷(Design 숨음 · 탭 누름 · 보임 · 눌림)
 *   V 옮긴 칸마다 «값 바꾸면 캔버스 바뀜»(블럭 섹션 outerHTML 다름)
 *   W 흐린 칸마다 까닭(title 이 그 칸이나 조상에)
 *  P 양성대조 — Component 절을 Design 키로 치면 새는 칸 자가 빨강
 *  판정 판 = c·d·e merge + COMP_TAB_FAMILY.f6 켬(묶음 머지 꼴) · 바탕 56538599c(깃발 끔) = T 빨강(태그 묶음·인용 = C8b 범위라 바탕도 초록) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { showComp, rpTab } = require('./_comp-tab.js');

const COMP_NONE_WHY = 'This block has no Component settings';   // ★기대 바뀜(train 영어 낱말 빚 · c36ed65dc→226da7816 · _panel-frame.js:156 COMP_NONE_WHY · 대성 리뷰 · 지디 판 · 탑 261215 · 옛 «이 블럭은 Component 칸이 없어요»)
const MK = (cls, add, show, extra = '') => `${add}; const b = [...document.querySelectorAll('#canvas .${cls}')].pop(); ${extra} window.selectBlock?.(b.id); window.${show}(b); window.__f6B = b;`;
const STATES = [
  ['c', 'graph', MK('graph-block', 'window.addGraphBlock()', 'showGraphProperties')],
  ['c', 'radial', MK('radial-block', 'window.addRadialBlock()', 'showRadialProperties')],
  ['c', 'step', MK('step-block', 'window.addStepBlock()', 'showStepProperties')],
  ['c', 'step-card', MK('step-block', "window.addStepBlock({ stepStyle: 'card' })", 'showStepProperties')],
  ['c', 'laurel', MK('laurel-block', 'window.addLaurelBlock()', 'showLaurelProperties')],
  ['d', 'chat', MK('chat-block', 'window.addChatBlock()', 'showChatProperties')],
  ['d', 'label-group', MK('label-group-block', 'window.addLabelGroupBlock()', 'showLabelGroupProperties')],
  ['d', 'quote', MK('quote-block', 'window.addQuoteBlock()', 'showQuoteProperties')],
  ['d', 'banner02', MK('banner02-block', 'window.addBanner02Block()', 'showBanner02Properties')],
  ['d', 'modal', MK('modal-block', 'window.addModalBlock()', 'showModalProperties')],
  ['e', 'cert', MK('cert-block', 'window.addCertBlock()', 'showCertProperties')],
  ['e', 'slide', MK('slide-block', 'window.addSlideBlock()', 'showSlideProperties')],
  ['e', 'bridge', MK('bridge-block', 'window.addBridgeBlock()', 'showBridgeProperties')],
];

async function scene(page, mk) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (mk) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection();
    window.deselectAll?.(); window.selectSection(sec);
    await new Function(`return (async () => { ${mk} })()`)();
  }, mk);
  await page.waitForFunction(() => !!window.__f6B && !!document.querySelector('#panel-right .prop-block-label'), null, { timeout: 15000 });
  /* 패널이 rAF 두 번 연속 같을 때까지(comp-tab-scope 꼴) */
  await expect.poll(() => page.evaluate(() => new Promise((res) => { const a = document.getElementById('panel-right').innerHTML; requestAnimationFrame(() => requestAnimationFrame(() => res(a === document.getElementById('panel-right').innerHTML))); })), { timeout: 30000 }).toBe(true);
  return errs;
}

/* 패널 읽기 — 절 키·보임 · Component 절 안 산 칸 id(Component 보기에서 보이는 것만) */
const COMP_SEL = '.prop-section[data-sec="content"], .prop-section[data-sec="kind"], .prop-section[data-sec="special"]';
const readPanel = (page) => page.evaluate((COMP_SEL) => {
  const pr = document.getElementById('panel-right'), body = pr.querySelector('.panel-body') || pr;
  const isComp = (s) => s.matches(COMP_SEL) && !['GIF', 'Layout Guide'].includes(s.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim());
  const secs = [...body.querySelectorAll('.prop-section[data-sec]')].map((s) => ({ key: s.dataset.sec, comp: isComp(s), vis: s.getClientRects().length > 0, hasTypo: false }));
  const tabs = body.querySelector('.prop-panel-tabs');
  const comp = tabs && tabs.querySelector('[data-rp-tab="component"]');
  return { secs, tabs: !!tabs, afterLabel: !!tabs && !!tabs.previousElementSibling?.classList.contains('prop-block-label'), view: body.getAttribute('data-rp-view'),
    compDisabled: comp ? comp.disabled : null, compTitle: comp ? comp.getAttribute('title') : null, hasTypo: !!body.querySelector('.prop-section[data-sec="typography"]') };
}, COMP_SEL);
/* Design 보기에서 보이는 Component 칸 id(새는 칸) — 0 이어야 */
const compLeak = (page) => page.evaluate((COMP_SEL) => [...document.querySelectorAll(`#panel-right :is(${COMP_SEL}) :is(input, select, button, textarea)[id]`)].filter((e) => e.getClientRects().length > 0).map((e) => e.id), COMP_SEL);
const liveCompIds = (page) => page.evaluate((COMP_SEL) => [...document.querySelectorAll(`#panel-right :is(${COMP_SEL}) :is(input, select, button, textarea)[id]`)]
  .filter((e) => e.getClientRects().length > 0 && !e.disabled && e.getAttribute('aria-disabled') !== 'true').map((e) => e.id), COMP_SEL);
const stdOrder = (page, std, panel) => page.evaluate(async ([std, panel]) => [...(await import('/js/props/_section-spec.js')).sectionOrderFor(panel ? panel + (std ? '+std' : '') : (std ? 'std' : ''))], [std, panel]);

/* 칸 하나 값 바꾸기 → 그 블럭 섹션 바이트가 바뀌었나(눌리는데 안 먹는 칸 0) · 버튼은 안 누름(만들기·즐겨찾기 등 = 다른 일) */
const changeOne = (page, id) => page.evaluate(async (id) => {
  const el = document.getElementById(id); if (!el) return 'gone';
  const sec = window.__f6B?.closest?.('.section-block') || document.querySelector('#canvas .section-block');
  const before = sec.outerHTML;
  const fire = (t) => el.dispatchEvent(new Event(t, { bubbles: true }));
  const tag = el.tagName, type = (el.getAttribute('type') || '').toLowerCase();
  if (tag === 'SELECT') { if (el.options.length < 2) return 'skip'; el.selectedIndex = (el.selectedIndex + 1) % el.options.length; fire('input'); fire('change'); }
  else if (type === 'checkbox' || type === 'radio') el.click();
  else if (type === 'number' || type === 'range') {
    const v = parseFloat(el.value) || 0, st = parseFloat(el.step) || 1, mx = el.max === '' ? Infinity : +el.max, mn = el.min === '' ? -Infinity : +el.min;
    const nv = v + st <= mx ? v + st : v - st; if (nv < mn) return 'skip';
    el.value = String(nv); fire('input'); fire('change');
  } else if (el.classList.contains('prop-color-hex')) { el.value = el.value.replace('#', '').toUpperCase() === '123456' ? '#654321' : '#123456'; fire('input'); fire('change'); el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); }
  else return 'skip';
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  return sec.outerHTML !== before ? 'ok' : 'same';
}, id);

/* 판정판·바탕 둘 다 빨강 = F6 회귀 아님 · C8b 범위(F6-d 고친 손 «손 0») — 고쳐지면 test.fail 이 빨강으로 뒤집혀 알린다
 *  label-group = D Design 절 차례 어긋남 · quote = W 흐린 정렬 단추(prop-align-btn ×3) 까닭 title 없음 */
/* ★기대 바뀜(0d3262457 f6 켬 · 13590) — quote(흐린 정렬 단추 까닭)는 pos 5b8469271 로 고쳐져 test.fail 이 «예상 밖 통과»로 뒤집힘 → 표에서 뺌 · label-group 은 시험 자 쪽 낡음(아래 PANEL_OF): 앱이 8910 itext 꼴(Padding → Layout)을 일부러 따름 */
const KNOWN = {};
const PANEL_OF = { 'label-group': 'itext', cert: 'padBeforeLayout', laurel: 'padBeforeLayout', radial: 'padBeforeLayout' };   // ★기대 바뀜(s0pos 0706da557 · 지디 (가)) — 41·44·46 renderPanel panel:'padBeforeLayout'(padding 을 layout 앞 · 31 카드는 이 표 밖)   // prop-label-group.js panel:'itext'(C8b 09) · _section-spec SECTION_ORDER_EXCEPT.itext(366 T · 8910 표준 덤프: Dimensions → Padding → 고유 줄)
for (const [nn, name, mk] of STATES) {
  test(`F6 ${nn} ${name} — 탭 줄 · Design 표준 절 · 옮긴 칸 Component(보임·누름·먹음) · 흐림 까닭`, async ({ page }) => {
    test.setTimeout(120000);
    test.fail(!!KNOWN[name], KNOWN[name]);
    const errs = await scene(page, mk);
    const p0 = await readPanel(page);
    /* T */
    expect(p0.tabs, `${nn} T 탭 줄 있음(COMP_TAB_FAMILY.f6)`).toBe(true);
    expect(p0.afterLabel, `${nn} T 탭 줄 = 이름표 바로 아래`).toBe(true);
    expect(p0.view, `${nn} T 처음 = Design`).not.toBe('component');
    const comps = p0.secs.filter((s) => s.comp);
    if (!comps.length) expect([p0.compDisabled, p0.compTitle], `${nn} T Component 절 0 = 흐림 + 까닭`).toEqual([true, COMP_NONE_WHY]);
    else expect(p0.compDisabled, `${nn} T Component 절 있음 = 탭 산다`).toBe(false);
    /* D */
    const order = await stdOrder(page, p0.hasTypo, PANEL_OF[name]);
    const shown = p0.secs.filter((s) => s.vis).map((s) => s.key);
    expect(shown.filter((k) => !order.includes(k)), `${nn} D Design 절 = 표준 키만`).toEqual([]);
    const rank = shown.map((k) => order.indexOf(k));
    expect(rank, `${nn} D Design 절 차례 = 표준(${shown.join('→')})`).toEqual([...rank].sort((a, b) => a - b));
    expect(p0.secs.filter((s) => s.comp && s.vis).map((s) => s.key), `${nn} D Component 절은 Design 에서 안 보임`).toEqual([]);
    expect(await compLeak(page), `${nn} D Design 보기에 새는 Component 칸 0`).toEqual([]);
    /* W — 흐린 칸 까닭 */
    const noWhy = await page.evaluate(() => [...document.querySelectorAll('#panel-right :is(input, select, button, textarea)')]
      .filter((e) => (e.disabled || e.getAttribute('aria-disabled') === 'true') && !e.closest('[title]')).map((e) => e.id || e.className));
    expect(noWhy, `${nn} W 흐린 칸 = 까닭(title) 있음`).toEqual([]);
    if (!comps.length) { expect(errs, errs.join(' | ')).toEqual([]); return; }
    /* C · V — Component 보기에서 산 칸 모음 → 칸마다 */
    await rpTab(page, 'component');
    const ids = await liveCompIds(page);
    await rpTab(page, 'design');
    expect(ids.length, `${nn} C [전제] Component 에 산 칸 ≥1`).toBeGreaterThan(0);
    const bad = [];
    for (const id of ids) {
      await rpTab(page, 'design');
      if (!(await page.evaluate((id) => !!document.getElementById(id), id))) continue;   // 앞 칸 바꿈으로 패널이 다시 그려져 사라진 칸(조건 줄) = 그 판에 없음
      if (PRECOND[id]) { await PRECOND[id](page); await rpTab(page, 'design'); }   // ★기대 바뀜(0d3262457 f6 켬 · 13590) — 값 → 캔버스 판정의 «앞 조건»(앱이 그 조건에서만 캔버스를 바꾸는 칸)
      await showComp(page, '#' + CSS_ESC(id), { what: `${nn} #${id}` });
      const r = await changeOne(page, id);
      if (PRECOND[id]) await page.evaluate(() => { const b = window.__f6B; b.querySelectorAll('.label-item.selected').forEach((e) => e.classList.remove('selected')); window.deselectAll?.(); window.selectBlock?.(b.id); });   // 앞 조건 걷음 — 뒤 칸들은 «고른 태그 없음» 패널에서 그대로 잰다
      if (r === 'same') bad.push(id);
    }
    expect(bad, `${nn} V 값 바꿔도 캔버스 그대로인 칸`).toEqual([]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
/* ★기대 바뀜(0d3262457 f6 켬 · 13590) — 값 바꿈이 «고른 태그»에만 입혀지는 칸: lg-style-select 변경 핸들러 = `if (!selectedItem) return`(prop-label-group.js · 칸 title «태그를 눌러 고르면 그 태그에 바로 입힙니다») → 고른 태그가 없으면 캔버스가 안 바뀌는 게 뜻이다. 건너뛰지 않고 앞 조건(태그 하나 고름 · 패널을 그 태그로 다시 엶)을 세운 뒤 같은 판정을 한다 */
const PRECOND = {
  'lg-style-select': (page) => page.evaluate(() => { const b = window.__f6B, it = b?.querySelector('.label-item'); if (!it) return; b.querySelectorAll('.label-item.selected').forEach((e) => e.classList.remove('selected')); it.classList.add('selected'); window.showLabelGroupProperties(b, it); }),
};
function CSS_ESC(id) { return id.replace(/([^\w-])/g, '\\$1'); }


test('F6 P 양성대조 — Component 절을 Design 키로 치면 새는 칸 자가 빨강', async ({ page }) => {
  await scene(page, STATES.find(([, n]) => n === 'chat')[2]);
  expect(await compLeak(page), 'P [전제] 고친 판 = 새는 칸 0').toEqual([]);
  const moved = await page.evaluate(() => { const s = document.querySelector('#panel-right .prop-section[data-sec="special"], #panel-right .prop-section[data-sec="kind"], #panel-right .prop-section[data-sec="content"]'); if (!s) return null; s.dataset.sec = 'layout'; return s.querySelectorAll('[id]').length; });
  expect(moved, 'P [전제] Component 절 하나 찾음').toBeGreaterThan(0);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const leakAsDesign = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec="layout"] :is(input, select, button)[id]')].filter((e) => e.getClientRects().length > 0).length);
  expect(leakAsDesign, 'P 칸이 Design 에 남은 판 = 자가 잡음(새는 칸 >0)').toBeGreaterThan(0);
});
