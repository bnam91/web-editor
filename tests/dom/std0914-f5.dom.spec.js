/* std0914-f5.dom.spec.js — 0.9.14 묶음 ⑤(스티커·어노테이션·줌) Design / Component 탭 나눔 시험(ULTRAPLAN-0914-FINAL §2 · 시험 손 = 고친 손 아님)
 *  블럭 상태마다(59 기본 · 60 글 · 61 아이콘 · 62 코인 · 63 형광펜B · 64 형광펜 · 65 화살표 · 66 글로우 · 73 카운트 · 네모 · 어노테이션 · 68 줌):
 *   T 탭 줄 = 이름표 바로 아래 · 처음 Design · Component 절 0 이면 Component 흐림 + COMP_NONE_WHY
 *   D Design 표준 절 = Design 보기에서 보이는 절이 표준 차례(sectionOrderFor · typography 있으면 +std)대로 · Component 절은 Design 에서 안 보임
 *   C 옮긴 칸(Component 절 안 · 그 보기에서 보이고 산 칸)마다 showComp 단언 넷(Design 숨음 · 탭 누름 · 보임 · 눌림)
 *   V 옮긴 칸마다 «값 바꾸면 캔버스 바뀜»(그 블럭 섹션 outerHTML 이 달라짐) — 숫자·슬라이더·체크·고르개·hex
 *   W 흐린 칸마다 까닭(title 이 그 칸이나 조상에)
 *  S 네모 스티커 Stroke — 켬(FAMILY.sticker) = Stroke 절 0 · #stk-sq-stroke-add 0(0.9.17 16행 · exceptions/sticker.js stroke 59 «사각 = Stroke 절 0» b26b146c6 · prop-sticker.js:471)
 *    끔 = 옛 꼴 그대로: 흐림 자리(머리 ＋ 막힘 + 까닭 title === SQ_STROKE_WHY «원·톱니 … 다음 판(0.9.15)») · 몸 칸 0
 *  P 양성대조 — Component 절 하나를 Design 키로 바꿔 치면(칸이 Design 에 남은 판) 새는 칸 자가 빨강
 *  바탕 56538599c(깃발 f5 끔) = T 빨강 먼저 · f5 가지 merge 판 = 초록 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { showComp, rpTab } = require('./_comp-tab.js');

/* 값을 바꿔도 캔버스가 안 바뀌는 게 맞는 칸(적용 범위만 고르는 토글 등) — 칸마다 까닭 */
const NO_CANVAS = { 'stk-count-group': '«섹션 전체» = 다음 바꿈의 적용 범위만 고름(prop-sticker-count.js:238 _groupOn · 저장·그림 0)' };
const COMP_NONE_WHY = 'This block has no Component settings';   // ★기대 바뀜(train 영어 낱말 빚 · c36ed65dc→226da7816 · _panel-frame.js:156 COMP_NONE_WHY · 대성 리뷰 · 지디 판 · 탑 261215 · 옛 «이 블럭은 Component 칸이 없어요»)
const ICON_SVG = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><circle cx='12' cy='12' r='10' fill='currentColor'/></svg>";
const STK = (o) => `window.addStickerBlock(${o}); const b = [...document.querySelectorAll('#canvas .sticker-block')].pop(); window.selectBlock?.(b.id); window.showStickerProperties(b); window.__f5B = b;`;
const STATES = [
  ['59', 'sticker-default', STK('{}')],
  ['60', 'sticker-text', STK("{ shape: 'text' }")],
  ['61', 'sticker-icon', STK(`{ shape: 'icon', iconName: 'mdi:circle', svg: "${ICON_SVG}", size: 64 }`)],
  ['62', 'sticker-coin', STK("{ shape: 'coin' }")],
  ['63', 'sticker-highlightB', STK("{ shape: 'highlightB' }")],
  ['64', 'sticker-highlight', STK("{ shape: 'highlight' }")],
  ['65', 'sticker-arrow-line', STK("{ shape: 'arrow' }")],
  ['66', 'sticker-glow', STK("{ shape: 'glow' }")],
  ['73', 'sticker-count', "window.addStickerBlock({ shape: 'circle' }); const b = [...document.querySelectorAll('#canvas .sticker-block')].pop(); b.dataset.count = '1'; window.renderStickerBlock?.(b); window.selectBlock?.(b.id); window.showStickerProperties(b); window.__f5B = b;"],
  ['sq', 'sticker-square', STK("{ shape: 'square' }")],
  ['an', 'annotation', "const sec = document.querySelector('#canvas .section-block'); const b = window.makeAnnotationBlock({ points: [[40, 40], [200, 120]], text: 'F5' }); sec.appendChild(b); window.selectBlock?.(b.id); window.showAnnotationProperties(b); window.__f5B = b;"],
  ['68', 'zoom', "window.addZoomBlock(); const b = [...document.querySelectorAll('#canvas .zoom-block')].pop(); window.selectBlock?.(b.id); window.showZoomProperties(b); window.__f5B = b;"],
];

async function scene(page, mk) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (mk) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection();
    window.deselectAll?.(); window.selectSection(sec);
    await new Function(`return (async () => { ${mk} })()`)();
  }, mk);
  await page.waitForFunction(() => !!window.__f5B && !!document.querySelector('#panel-right .prop-block-label'), null, { timeout: 15000 });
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
const stdOrder = (page, std) => page.evaluate(async (std) => [...(await import('/js/props/_section-spec.js')).sectionOrderFor(std ? 'std' : '')], std);

/* 칸 하나 값 바꾸기 → 그 블럭 섹션 바이트가 바뀌었나(눌리는데 안 먹는 칸 0) · 버튼은 안 누름(만들기·즐겨찾기 등 = 다른 일) */
const changeOne = (page, id) => page.evaluate(async (id) => {
  const el = document.getElementById(id); if (!el) return 'gone';
  const sec = window.__f5B?.closest?.('.section-block') || document.querySelector('#canvas .section-block');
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

for (const [nn, name, mk] of STATES) {
  test(`F5 ${nn} ${name} — 탭 줄 · Design 표준 절 · 옮긴 칸 Component(보임·누름·먹음) · 흐림 까닭`, async ({ page }) => {
    test.setTimeout(120000);
    const errs = await scene(page, mk);
    const p0 = await readPanel(page);
    /* T */
    expect(p0.tabs, `${nn} T 탭 줄 있음(COMP_TAB_FAMILY.f5)`).toBe(true);
    expect(p0.afterLabel, `${nn} T 탭 줄 = 이름표 바로 아래`).toBe(true);
    expect(p0.view, `${nn} T 처음 = Design`).not.toBe('component');
    const comps = p0.secs.filter((s) => s.comp);
    if (!comps.length) expect([p0.compDisabled, p0.compTitle], `${nn} T Component 절 0 = 흐림 + 까닭`).toEqual([true, COMP_NONE_WHY]);
    else expect(p0.compDisabled, `${nn} T Component 절 있음 = 탭 산다`).toBe(false);
    /* D */
    const order = await stdOrder(page, p0.hasTypo);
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
    if (!ids.length) {   // Component 절은 있으나 산 id 칸 0(흐린 칸·id 없는 칸만) — 절이 Component 보기에서 보이고 Design 에서 숨는지만
      await rpTab(page, 'component');
      const vis = await page.evaluate((C) => [...document.querySelectorAll(`#panel-right :is(${C})`)].map((s) => s.getClientRects().length > 0), COMP_SEL);
      await rpTab(page, 'design');
      expect(vis.length && vis.every(Boolean), `${nn} C Component 절(산 칸 0) = Component 보기에서 보임`).toBe(true);
    }
    const bad = [], gone = [];
    for (const id of ids) {
      /* 앞 칸 바꿈으로 패널이 다시 그려져 그 칸이 없어지거나 숨는 조건 줄(모드 바꿈 등) = 그 판에 없는 칸 → 건너뜀(적어 둠) */
      await rpTab(page, 'component');
      const live = await page.evaluate((id) => { const e = document.getElementById(id); return !!e && e.getClientRects().length > 0 && !e.disabled; }, id);
      await rpTab(page, 'design');
      if (!live) { gone.push(id); continue; }
      await showComp(page, '#' + CSS_ESC(id), { what: `${nn} #${id}` });
      const r = await changeOne(page, id);
      if (r === 'same' && !NO_CANVAS[id]) bad.push(id);
    }
    if (gone.length) test.info().annotations.push({ type: 'gone', description: gone.join(' ') });
    expect(bad, `${nn} V 값 바꿔도 캔버스 그대로인 칸`).toEqual([]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
function CSS_ESC(id) { return id.replace(/([^\w-])/g, '\\$1'); }

const SQ_STROKE_WHY = '원·톱니 테두리 길을 네모에 넓히려면 새 그리기가 필요해요 — 다음 판(0.9.15)';

test('F5 S 네모 스티커 Stroke — 켬 = 절 0 · 끔 = 흐림 자리(머리 ＋ 막힘 + 까닭 · 몸 칸 0)', async ({ page }) => {
  const errs = await scene(page, STK("{ shape: 'square' }"));
  const pre = await page.evaluate(() => ({ shape: window.__f5B?.dataset.shape, sel: window.__f5B?.classList.contains('selected'), on: !!window.dstdApply?.FAMILY?.sticker }));
  expect([pre.shape, pre.sel], 'S [전제] 네모 스티커 골라짐').toEqual(['square', true]);
  test.info().annotations.push({ type: 'flag', description: `FAMILY.sticker ${pre.on ? '켬 — Stroke 절 0 기대' : '끔 — 옛 막힌 ＋ 기대'}` });
  if (pre.on) {   /* 0.9.17 16행(지디 판 · f4 뿌리 fd2ce2d8) — 켬 = 네모 Stroke 절째 없음 · 단추 안 그림(prop-sticker.js:471 sqStrokeNA = !dstd …) */
    const on = await page.evaluate(() => ({ sec: !!document.querySelector('#panel-right .prop-section[data-sec="stroke"]'), add: !!document.getElementById('stk-sq-stroke-add') }));
    expect(on, 'S 켬 = 네모 Stroke 절 0 · #stk-sq-stroke-add 0').toEqual({ sec: false, add: false });
    expect(errs, errs.join(' | ')).toEqual([]);
    return;
  }
  const r = await page.evaluate(() => { const s = document.querySelector('#panel-right .prop-section[data-sec="stroke"]'); if (!s) return null;
    const add = s.querySelector('.prop-sec-head button, .prop-sec-head [data-part="end-slot"]');
    return { add: !!add, dis: !!add && (add.disabled || add.getAttribute('aria-disabled') === 'true'), title: add?.getAttribute('title') || '', live: [...s.querySelectorAll('.prop-sec-body :is(input, select)')].filter((e) => !e.disabled).length }; });
  expect(r, 'S 네모 스티커 Stroke 절 있음').not.toBeNull();
  expect([r.add, r.dis], 'S 머리 ＋ 막힘').toEqual([true, true]);
  expect(r.title, 'S 까닭(탑 덧 · 0.9.15 미룸 문구 그대로)').toBe(SQ_STROKE_WHY);
  expect(r.live, 'S 산 몸 칸 0').toBe(0);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('F5 P 양성대조 — Component 절을 Design 키로 치면 새는 칸 자가 빨강', async ({ page }) => {
  await scene(page, STATES.find(([n]) => n === '68')[2]);
  expect(await compLeak(page), 'P [전제] 고친 판 = 새는 칸 0').toEqual([]);
  /* Design 숨김 = css data-sec-state(editor-props.css panel-frame) — 칸이 Design 절에 남은 판 = 그 절 상태를 Design 키로 */
  const moved = await page.evaluate(() => { const s = document.querySelector('#panel-right .prop-section[data-sec="special"], #panel-right .prop-section[data-sec="kind"], #panel-right .prop-section[data-sec="content"]'); if (!s) return null; s.dataset.sec = 'layout'; s.dataset.secState = 'layout'; s.classList.remove('prop-kind-band'); return s.querySelectorAll('[id]').length; });
  expect(moved, 'P [전제] Component 절 하나 찾음').toBeGreaterThan(0);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const leakAsDesign = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec="layout"] :is(input, select, button)[id]')].filter((e) => e.getClientRects().length > 0).length);
  expect(leakAsDesign, 'P 칸이 Design 에 남은 판 = 자가 잡음(새는 칸 >0)').toBeGreaterThan(0);
});
