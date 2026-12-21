/* s1b-item-group-look.dom — 0.9.15 S1b 항목 묶음 «꼴» 정답지(f3 · 지디 261213 00:15 · 탑) — 빨 먼저(앱 고침 0 · 만든 손 = 네갭)
 *   근거 = srv CMP-S1b-실앱채점2.md ◑ 셋: C12 막힌 ▲▼ 꼴 · C14 머리 hover · C16 탭 줄 — 동작은 s1b-item-group.dom.spec.js(샤샤) 몫 · 여기 = computed 꼴만
 *   나눔: f3 = C12·C14·C16 + C1b·C1c(덧 2 · 지디 05:5x · 아래) · 샤샤 = C1 .ui-item-* 상자 · C4 끝 슬롯 자리 · C15 몸 여백(같은 파일 안 씀)
 *   장면 = 샤샤 spec 과 같음(앱 부팅 → _item-group.js import → #panel-right 에 절 하나) · 흐림 값 = 토큰 --ui-disabled-opacity 를 읽어 견줌(숫자 박음 0)
 *   ⛔waitForTimeout 0 · 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/s1b-item-group-look.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function mount(page, o = {}) {
  const errs = await bootApp(page);
  const ok = await page.evaluate(async (o) => {
    let m; try { m = await import('/js/props/_item-group.js'); } catch (e) { return String(e); }
    const host = document.createElement('div'); host.id = 'ig-host'; host.className = 'prop-section';
    (document.getElementById('panel-right') || document.body).appendChild(host);
    const opts = { prefix: 'tst', kind: 'Step', items: [1, 2, 3].map((n) => ({ body: `<div class="prop-row"><input type="text" id="tst-own-${n}" value="v${n}"></div>` })), ...o };
    const { headTools, body } = m.itemGroupHTML(opts);
    host.innerHTML = `<div class="prop-sec-head" id="ig-head">${headTools}</div>${body}`;
    m.wireItemGroup(host, opts, {});
    return true;
  }, o);
  return { errs, ok };
}
const look = (page, sel) => page.evaluate((sel) => {
  const el = document.querySelector(sel); if (!el) return null;
  const s = getComputedStyle(el);
  return { opacity: s.opacity, cursor: s.cursor, bg: s.backgroundColor, color: s.color };
}, sel);

test('C12 막힌 첫 ▲ · 끝 ▼ = 흐림(--ui-disabled-opacity) + cursor not-allowed · 안 막힌 ▲▼ = 흐림 0', async ({ page }) => {
  const { errs, ok } = await mount(page);
  expect(ok, '[전제] _item-group.js import').toBe(true);
  const tok = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--ui-disabled-opacity').trim());
  expect(tok, '[전제] 토큰 --ui-disabled-opacity 있음').not.toBe('');
  for (const id of ['tst-item-1-up', 'tst-item-3-down']) {
    expect(await page.getAttribute(`#${id}`, 'aria-disabled'), `[전제] #${id} 막힘`).toBe('true');
    const s = await look(page, `#${id}`);
    expect.soft(Number(s.opacity), `★C12 #${id} 흐림 = 토큰 ${tok}(지금 ${s.opacity})`).toBeCloseTo(Number(tok), 2);
    expect.soft(s.cursor, `★C12 #${id} cursor = not-allowed(S1 흐림 규약)`).toBe('not-allowed');
  }
  for (const id of ['tst-item-2-up', 'tst-item-2-down']) {
    const s = await look(page, `#${id}`);
    expect.soft(s.opacity, `안 막힌 #${id} = 흐림 0`).toBe('1');
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C14 항목 머리 hover = 꼴 바뀜(바탕 또는 글색) · 떠나면 되돌아옴', async ({ page }) => {
  const { errs, ok } = await mount(page);
  expect(ok, '[전제] _item-group.js import').toBe(true);
  await page.mouse.move(0, 0);
  const H = '#tst-item-2-head', N = '#tst-item-2-head .ui-item-name';
  const b0 = { head: await look(page, H), name: await look(page, N) };
  await page.hover(N);
  const b1 = { head: await look(page, H), name: await look(page, N) };
  expect.soft(b1.head.bg !== b0.head.bg || b1.name.color !== b0.name.color, `★C14 머리 hover 변화 0(바탕 ${b0.head.bg} → ${b1.head.bg} · 글 ${b0.name.color} → ${b1.name.color})`).toBe(true);
  await page.mouse.move(0, 0);
  const b2 = { head: await look(page, H), name: await look(page, N) };
  expect.soft([b2.head.bg, b2.name.color], '떠나면 되돌아옴').toEqual([b0.head.bg, b0.name.color]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C16 tabs:true = 탭 줄 가로 한 줄(탭마다 같은 높이 줄 · 줄 높이 = 탭 하나)', async ({ page }) => {
  const { errs, ok } = await mount(page, { tabs: true });
  expect(ok, '[전제] _item-group.js import').toBe(true);
  const r = await page.evaluate(() => {
    const row = document.querySelector('#tst-items > [data-part="item-tabs"]');
    const tabs = [...(row?.querySelectorAll('[data-item-tab]') || [])].map((t) => { const b = t.getBoundingClientRect(); return { k: t.dataset.itemTab, top: Math.round(b.top), h: Math.round(b.height), w: Math.round(b.width) }; });
    return { n: tabs.length, tabs, rowH: row ? Math.round(row.getBoundingClientRect().height) : null };
  });
  expect(r.n, '[전제] 탭 넷(Step 1~3 + All)').toBe(4);
  expect(r.tabs.every((t) => t.w > 0 && t.h > 0), '[전제] 탭 보임').toBe(true);
  const tops = [...new Set(r.tabs.map((t) => t.top))];
  expect.soft(tops.length, `★C16 탭 = 가로 한 줄(top 하나 · 지금 ${JSON.stringify(r.tabs)})`).toBe(1);
  expect.soft(r.rowH <= Math.max(...r.tabs.map((t) => t.h)) + 1, `★C16 탭 줄 높이 = 탭 하나(줄 ${r.rowH})`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── S1b 덧 2(지디 261213 05:5x · 근거 CMP-S1b-실앱채점2.md «다시 대조 — train 67fd1473e» C1 ◑ + 덧 본 것) — 빨 먼저 · 만든 손 = 네갭
 *   C1b 묶음 바깥 상자 = 시안 두 겹(바깥 상자 + 항목 카드) · 값 = 항목 카드(.ui-item-group > .ui-item)가 이미 쓰는 기존 토큰 값을 그 자리에서 읽어 견줌(숫자 박음 0)
 *   C1c 접힌 카드 = 머리만(몸 높이 0 · 머리 아래 빈 줄 0 = 카드 안쪽 아래 끝 − 머리 아래 끝 ≤ 1px) */
const box = (page, sel) => page.evaluate((sel) => {
  const el = document.querySelector(sel); if (!el) return null;
  const s = getComputedStyle(el);
  return { bw: s.borderTopWidth, bs: s.borderTopStyle, bc: s.borderTopColor, br: s.borderTopLeftRadius, pad: [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].join(' ') };
}, sel);

test('C1b 묶음 바깥 상자 = 항목 카드와 같은 테두리·둥금·안 여백(두 겹)', async ({ page }) => {
  const { errs, ok } = await mount(page);
  expect(ok, '[전제] _item-group.js import').toBe(true);
  const card = await box(page, '#tst-items > .ui-item');
  const grp = await box(page, '#tst-items');
  expect(card, '[전제] 항목 카드 있음').not.toBeNull();
  expect(parseFloat(card.bw) > 0 && card.bs !== 'none', `[전제] 항목 카드 테두리 있음(${JSON.stringify(card)})`).toBe(true);
  expect.soft(grp.bs !== 'none' && parseFloat(grp.bw) > 0, `★C1b #tst-items 바깥 상자 테두리 0(지금 ${grp.bw} ${grp.bs})`).toBe(true);
  expect.soft([grp.bw, grp.bs, grp.bc], '★C1b 바깥 상자 테두리 = 항목 카드 값').toEqual([card.bw, card.bs, card.bc]);
  expect.soft(grp.br, '★C1b 바깥 상자 둥금 = 항목 카드 값').toBe(card.br);
  expect.soft(grp.pad, '★C1b 바깥 상자 안 여백 = 항목 카드 값').toBe(card.pad);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('C1c 접힌 카드 = 머리만(몸 높이 0 · 머리 아래 빈 줄 0)', async ({ page }) => {
  const { errs, ok } = await mount(page);
  expect(ok, '[전제] _item-group.js import').toBe(true);
  const r = await page.evaluate(() => [1, 2, 3].map((n) => {
    const it = document.getElementById(`tst-item-${n}`), hd = document.getElementById(`tst-item-${n}-head`), bd = document.getElementById(`tst-item-${n}-body`);
    if (!it || !hd || !bd) return null;
    const s = getComputedStyle(it), ib = it.getBoundingClientRect(), hb = hd.getBoundingClientRect();
    const innerBottom = ib.bottom - parseFloat(s.borderBottomWidth) - parseFloat(s.paddingBottom);
    return { n, exp: hd.getAttribute('aria-expanded'), bodyH: bd.offsetHeight, gap: Math.round((innerBottom - hb.bottom) * 10) / 10 };
  }));
  expect(r.every(Boolean), '[전제] 카드 셋 · 머리 · 몸 있음').toBe(true);
  for (const x of r) {
    expect(x.exp, `[전제] 카드 ${x.n} 접힘`).toBe('false');
    expect.soft(x.bodyH, `★C1c 카드 ${x.n} 접힌 몸 높이 = 0`).toBe(0);
    expect.soft(x.gap <= 1, `★C1c 카드 ${x.n} 머리 아래 빈 줄 0(머리 아래 끝 → 카드 안쪽 끝 ${x.gap}px)`).toBe(true);
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});
