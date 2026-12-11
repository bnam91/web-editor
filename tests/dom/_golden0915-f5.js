/* _golden0915-f5.js — 0.9.15 목표 패널 정답지 도우미(f5 · 지디 261212 06:0x B · ctgt 31·40·43·49~53·50)
 *   ★정답지 = 목표(ctgt 줄) 단언 · 지금 앱(c249b77b9)엔 빨강이 맞음(시험 먼저 · 앱 손은 LANE-IMPL-f5-0915.md 레인)
 *   단언 꼴(ctgt 열 그대로): 절 차례(6·8 열) · 영어 줄 라벨(11 열 «라벨 «…»») · 칸 id(3 열) · 끝 슬롯(9 열 end-slot) · 고르개(dropdown = select.prop-select) · 흐림+까닭(aria-disabled + title · disabled 0)
 *   한글 0 = census-gate P13 과 같은 뜻(보이는 줄 라벨·고르개 값 · 사용자 글(입력 값)·title·aria 밖) */
const { expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const HANGUL = /[가-힣]/;

/* 장면 = std0914-f6ab scene 꼴(추가식 → 블럭 고름 → 패널) · then = 패널 연 뒤 덧 손(카드 고름 등 · 문자열 식 · b = 블럭) */
async function scene(page, add, cls, { then = '', wait = '#panel-right .prop-block-label' } = {}) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ([add, cls, then]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); (0, eval)(add);
    const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'oS'; window.deselectAll(); window.clearHistory?.();
    b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: r.left + 5, clientY: r.top + 5 };
    b.dispatchEvent(new MouseEvent('mousedown', o)); b.dispatchEvent(new MouseEvent('mouseup', o)); b.dispatchEvent(new MouseEvent('click', o));
    if (then) await (0, eval)(`(async (b) => { ${then} })`)(b);
  }, [add, cls, then]);
  try { await page.waitForFunction((w) => !!document.querySelector(w), wait, { timeout: 10000 }); }
  catch (e) { throw new Error(`[전제] 장면 칸 ${wait} 안 옴(10s · then 뒤) — ${e.message.split('\n')[0]}`); }   // 탑 261212 — 전제 빨 = «[전제]» 글
  await raf(page);
  await rpTab(page, 'component');
  await expect(page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]'), 'Component 탭 눌림').toHaveAttribute('aria-selected', 'true');
  return errs;
}

/* 보이는 Component 절 열쇠 차례 — content · kind · special:<제목> */
const compSecs = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec]')]
  .filter((s) => s.getClientRects().length).map((s) => {
    const k = s.dataset.sec, t = s.dataset.title || s.querySelector(':scope > .prop-sec-head .prop-sec-title-text, :scope .prop-sec-title-text')?.textContent.trim() || '';
    return k === 'special' ? `special:${t}` : k;
  }).filter((k) => k === 'content' || k === 'kind' || (k.startsWith('special:') && k !== 'special:GIF' && k !== 'special:Layout Guide')));

/* 절 차례 = 목표 차례의 부분열(보이는 것만) · must = 꼭 있어야 할 절 */
async function expectSecOrder(page, order, must = order) {
  const got = await compSecs(page);
  for (const m of must) expect(got, `절 ${m} 있음`).toContain(m);
  const idx = got.filter((k) => order.includes(k)).map((k) => order.indexOf(k));
  expect(idx, `절 차례 = ${order.join(' → ')} (보임 ${got.join(' · ')})`).toEqual([...idx].sort((a, b) => a - b));
  expect(got.filter((k) => !order.includes(k)), '목표 표 밖 Component 절 0').toEqual([]);
}

/* 절 안 보이는 줄 라벨(.prop-label) 글 */
const secLabels = (page, key) => page.evaluate((key) => {
  const s = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].find((x) => (x.dataset.sec === 'special' ? `special:${x.dataset.title || x.querySelector('.prop-sec-title-text')?.textContent.trim()}` : x.dataset.sec) === key);
  return s ? [...s.querySelectorAll('.prop-label')].filter((e) => e.getClientRects().length).map((e) => e.textContent.trim()) : null;
}, key);
async function expectLabels(page, key, labels) {
  const got = await secLabels(page, key);
  expect(got, `절 ${key} 있음`).not.toBeNull();
  for (const l of labels) expect(got, `절 ${key} 줄 라벨 «${l}»`).toContain(l);
}
/* 칸 sel 의 줄 라벨(같은 .prop-row 의 .prop-label) */
const rowLabel = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s), r = e?.closest('.prop-row, .prop-color-row'); return r?.querySelector('.prop-label')?.textContent.trim() ?? null; }, sel);
async function expectRowLabel(page, sel, label) { expect(await rowLabel(page, sel), `${sel} 줄 라벨 «${label}»`).toBe(label); }

/* 끝 슬롯 = .prop-chain-btn[data-part="end-slot"] · 글 0(아이콘만) · title 또는 aria-label = 영어 이름 */
async function expectEndSlot(page, sel, name) {
  const s = await page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const b = e.matches('[data-part="end-slot"]') ? e : e.closest('[data-part="end-slot"]');
    return { slot: !!b && b.classList.contains('prop-chain-btn'), text: (b || e).textContent.trim(), name: (b || e).getAttribute('title') || (b || e).getAttribute('aria-label') || '', svg: !!(b || e).querySelector('svg') }; }, sel);
  expect(s, `${sel} 있음`).not.toBeNull();
  if (name == null) {   // ctgt 에 이름 없음 = 이름 있음 + 한글 0 만
    expect(!!s.name && !HANGUL.test(s.name), `${sel} 끝 슬롯 이름 영어(«${s.name}»)`).toBe(true);
    name = s.name;
  }
  expect(s, `${sel} = 끝 슬롯 아이콘(글 0 · 이름 «${name}»)`).toEqual({ slot: true, text: '', name, svg: true });
}
/* 고르개 = select.prop-select · 보이는 option 글 */
async function expectSelect(page, sel, options) {
  const s = await page.evaluate((s) => { const e = document.querySelector(s); return e ? { tag: e.tagName, cls: e.classList.contains('prop-select'), opts: e.tagName === 'SELECT' ? [...e.options].map((o) => o.textContent.trim()) : null } : null; }, sel);
  expect(s, `${sel} = select.prop-select «${options.join(' / ')}»`).toEqual({ tag: 'SELECT', cls: true, opts: options });
}
/* 흐림+까닭 = 줄 aria-disabled="true" + title(까닭) · 안 칸 disabled 0 */
async function expectDisabledWhy(page, sel) {
  const s = await page.evaluate((s) => { const e = document.querySelector(s), r = e?.closest('.prop-row, .prop-color-row');
    return r ? { aria: r.getAttribute('aria-disabled'), why: !!(r.getAttribute('title') || r.querySelector('[title]')?.getAttribute('title')), dis: [...r.querySelectorAll('input,select,button')].some((x) => x.disabled) } : null; }, sel);
  expect(s, `${sel} 흐림+까닭(aria-disabled · title · disabled 0)`).toEqual({ aria: 'true', why: true, dis: false });
}
/* 칸 id 있음 */
async function expectIds(page, sels) { for (const s of sels) await expect(page.locator(s).first(), `칸 ${s} 있음`).toBeAttached(); }
/* 한글 0 — 보이는 Component 절의 줄 라벨 · 단추 글 · 고른 option 글 · 절 제목 */
async function expectNoHangul(page) {
  const hits = await page.evaluate(() => {
    const H = /[가-힣]/, out = [];
    for (const s of document.querySelectorAll('#panel-right .prop-section[data-sec]')) {
      if (!s.getClientRects().length) continue;
      const k = s.dataset.sec; if (!(k === 'content' || k === 'kind' || k === 'special')) continue;
      for (const e of s.querySelectorAll('.prop-label, .prop-sec-title-text, button, .prop-cell-card-title')) if (e.getClientRects().length && H.test(e.textContent)) out.push(`${k}: «${e.textContent.trim().slice(0, 30)}»`);
      for (const e of s.querySelectorAll('select')) { const o = e.options[e.selectedIndex]; if (e.getClientRects().length && o && H.test(o.textContent)) out.push(`${k}: select ${e.id || e.className} «${o.textContent.trim()}»`); }
    }
    return out;
  });
  expect(hits, '보이는 Component 라벨·값 한글 0(P13)').toEqual([]);
}
module.exports = { rpTab, scene, compSecs, expectSecOrder, expectLabels, expectRowLabel, expectEndSlot, expectSelect, expectDisabledWhy, expectIds, expectNoHangul, raf, HANGUL };
