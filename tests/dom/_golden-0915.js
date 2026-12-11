/* _golden-0915.js — 0.9.15 목표 패널 정답지 공용 판정(지디 배치 B · 샤샤 261212 · 앱 손 0)
 *   자료 = design ctgt/<번호>.tsv Component 줄(블럭마다 spec 안 ROWS 로 굳힘) · 지금 앱 = 빨이 맞음(시험 먼저 · 0.9.15 고침 뒤 초)
 *   판정(줄마다 expect.soft · 한 판에 다 보임): ① 목표 절 차례 ② 칸 id = 그 목표 절 안 ③ 영어 라벨 = 그 절 안 보이는 글 ④ 끝 슬롯(secAdd·끝 슬롯 꼴) ⑤ 흐림+까닭(막힘 줄) ⑥ 값 낱말(row.values · 고르개·칩 단추 글)
 *   블럭 열기 = check-census.dom.spec.js runState 꼴(새 블럭 · 그 요소에 누름 사건 직접) · Component 탭 = _comp-tab.js rpTab */
const { expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

async function openBlock(page, add, cls, prep) {   // prep = 장면 차림(window.__gT = 새 블럭 · 그린 뒤 패널 다시 열기 포함) — 줄이 보이는 꼴로
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { window.deselectAll?.(); window.addSection(); window.__gBefore = new Set(document.querySelectorAll('*')); });
  await page.evaluate((a) => { (0, eval)(a); }, add);
  const sel = `[...document.querySelectorAll('#canvas .${cls}')].filter(e=>!window.__gBefore.has(e))`;
  await page.waitForFunction((e) => (0, eval)(e).length > 0, sel, { timeout: 30000 });
  await page.evaluate((e) => { const el = (0, eval)(e)[0]; window.__gT = el; window.deselectAll?.(); el.scrollIntoView({ block: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); }, sel);
  if (prep) { await page.evaluate((p) => { (0, eval)(p); }, prep); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); }
  await rpTab(page, 'component');
  return errs;
}
/* 목표 절 글(ctgt 6 열) → { key, title } — kind(Type 띠) · content(…) · special:<제목> */
const secOf = (t) => { const m = /^special:([^(]+?)\s*(?:\(|$)/.exec(t); if (m) return { key: 'special', title: m[1] }; return { key: (/^[a-z]+/.exec(t) || [''])[0], title: null }; };   // 두 낱말 절 제목(«Tag Group») 통째 · 쟝 짚음 261212
const read = (page) => page.evaluate(() => {
  const view = document.querySelector('#panel-right .panel-body')?.getAttribute('data-rp-view');
  const secs = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].filter((s) => s.getClientRects().length).map((s) => {
    const title = s.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim() || null;
    const labs = [...s.querySelectorAll('.prop-label, .prop-field-label, .ui-check-label, [aria-label]')].filter((e) => e.getClientRects().length)
      .map((e) => (e.matches('[aria-label]') && !e.matches('.prop-label, .prop-field-label, .ui-check-label') ? e.getAttribute('aria-label') : e.textContent).trim()).filter(Boolean);
    const ids = [...s.querySelectorAll('[id]')].map((e) => e.id);
    const endSlot = [...s.querySelectorAll(':scope > .prop-sec-head [data-part="end-slot"], :scope > .prop-sec-head .prop-chain-btn')].map((e) => e.id || e.querySelector('[id]')?.id || '').filter(Boolean);
    return { key: s.dataset.sec, title, labs, ids, endSlot };
  });
  const dis = {}; document.querySelectorAll('#panel-right [id]').forEach((e) => { if (e.disabled || e.getAttribute('aria-disabled') === 'true') dis[e.id] = { aria: e.getAttribute('aria-disabled') === 'true', why: !!e.title }; });
  return { view, secs, dis };
});
async function judge(page, ROWS, blockName) {
  const r = await read(page);
  expect.soft(r.view, `[전제] ${blockName} Component 보기`).toBe('component');
  const find = (t) => { const s = secOf(t); return r.secs.find((x) => x.key === s.key && (!s.title || x.title === s.title)); };
  /* ① 목표 절 차례 */
  const want = [...new Set(ROWS.map((x) => { const s = secOf(x.sec); return s.key + (s.title ? ':' + s.title : ''); }))];
  const got = r.secs.map((x) => x.key + (x.key === 'special' && x.title ? ':' + x.title : '')).filter((k) => want.includes(k));
  expect.soft(got, `★① ${blockName} 목표 절 차례`).toEqual(want);
  for (const row of ROWS) {
    const s = find(row.sec);
    expect.soft(!!s, `★② ${blockName} 목표 절 있음 ${row.sec} (${row.f})`).toBe(true);
    if (!s) continue;
    for (const id of row.ids) expect.soft(s.ids.includes(id), `★② ${blockName} #${id} = ${row.sec} 안`).toBe(true);
    for (const l of row.labels) expect.soft(s.labs.includes(l), `★③ ${blockName} 라벨 «${l}» = ${row.sec} 안 보임 (${row.f})`).toBe(true);
    if (row.endSlot) for (const id of row.ids) expect.soft(s.endSlot.includes(id), `★④ ${blockName} #${id} = 절 머리 끝 슬롯`).toBe(true);
    for (const id of row.dimIds) expect.soft(r.dis[id] || null, `★⑤ ${blockName} #${id} 흐림 + 까닭(aria-disabled · title)`).toEqual({ aria: true, why: true });
    /* ⑥ 값 낱말(고르개·칩 단추 글) — row.values = [{ id, words }] · 그 칸 안 보이는 단추 글에 낱말 있음(지디 261212 «낱말이 정답지 핵심») */
    for (const v of row.values || []) {
      /* v.id = 그 칸 안 단추·option · v.sel = 선택자(칸 id 없는 단추 · 예 .chb-align-btn) · 낱말 = 글 · aria-label · title 중 하나(아이콘 단추) */
      const txt = await page.evaluate(({ id, sel }) => { const els = id ? [...(document.getElementById(id)?.querySelectorAll('button, option') || [])] : [...document.querySelectorAll('#panel-right ' + sel)];
        return [...new Set(els.filter((e) => e.tagName === 'OPTION' || e.getClientRects().length).flatMap((e) => [e.textContent.trim(), e.getAttribute('aria-label'), e.getAttribute('title')]).filter(Boolean))]; }, { id: v.id || null, sel: v.sel || null });
      for (const w of v.words) expect.soft(txt.includes(w), `★⑥ ${blockName} ${v.id ? '#' + v.id : v.sel} 값 낱말 «${w}» (지금 ${JSON.stringify(txt)})`).toBe(true);
    }
  }
}
module.exports = { openBlock, judge, read, secOf };
