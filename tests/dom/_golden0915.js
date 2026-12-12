/* _golden0915.js — 0.9.15 목표 패널 «정답지» 공용 한 벌(샤샤 _golden-0915 · f4 · f5 · s0fill · s0pos 읽개를 한 파일로 · 탑 261212)
 *   ★지금 앱엔 빨강이 맞음(시험 먼저 · 앱 손 0). 자료 = design ctgt/<번호>.tsv Component 줄(블럭마다 spec 안 ROWS 로 굳힘).
 *   묶음 ① goldenBlock(f4)  — G0 절 차례 · G1 한글 0 · G2 줄마다 · G3 절 안 줄 차례 (test 를 이 파일이 등록)
 *          ② openBlockE · judgeRows · readPanel · secOf(샤샤) — ROWS(sec · ids · labels · endSlot · dimIds · values) 판정 · 별칭 openBlock · judge
 *          ③ scene · expect*(f5)  ④ openPanel · compOrder · facts · hangul · inlineLit(s0fill)  ⑤ readCells · judgeCells(s0pos 셀렉터 한 벌) · openC7(_c7-scene 장면)
 *   공통 규칙: 절 제목 = DOM 제목 글 통째(trim) · special:<제목> 은 secOf 정규식(두 낱말 제목 «Tag Group»·«Cell Lines» 통째) ·
 *             content 하위 절은 Content 로 침 · 값 낱말 = 단추 자기 글 → aria-label → title · 단언 = expect.soft(한 판에 다 보임) 단 «[전제]» = 하드 ·
 *             장면이 부르는 window 함수는 없으면 던짐(?. 0) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const { openBlock: openC7 } = require('./_c7-scene.js');

const HANGUL = /[가-힣]/;
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const SEC_HEAD_TITLE = ':scope > .prop-sec-head .prop-sec-title-text';

/* ═════ ① goldenBlock (f4) ═════ */
/* 절 요소 찾기(special = 머리 제목 글로) → 그 절에 data-gold 표 · content = 형제로 갈라진 하위 절(data-sec="content-…")도 같이 */
const markSec = (page, s) => page.evaluate((s) => {
  document.querySelectorAll('[data-gold]').forEach((e) => e.removeAttribute('data-gold'));
  const all = [...document.querySelectorAll(`#panel-right .prop-section[data-sec="${s.key}"]`)];
  const hit = s.key === 'special' ? all.filter((x) => x.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim() === s.title).slice(0, 1)
    : s.key === 'content' ? all.slice(0, 1).concat([...document.querySelectorAll('#panel-right .prop-section[data-sec^="content-"]')]) : all.slice(0, 1);
  hit.forEach((e) => e.setAttribute('data-gold', '1')); return hit.length > 0;
}, s);
const compSecObjs = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].map((c) => ({ key: c.dataset.sec, title: c.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim() || '' }))
  .filter((s) => s.key === 'kind' || s.key === 'content' || (s.key === 'special' && s.title !== 'GIF' && s.title !== 'Layout Guide')));
const labRe = (l) => new RegExp('^' + l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\b[Nn]\b/g, '\\d+') + '$');
const secName = (s) => s.key === 'special' ? s.title : s.key;

/* goldenBlock(name, { add, cls, blockTitle, rows, pre }) — pre(page) = 블럭 고른 뒤 더 할 손(표 칸 고름 등) */
function goldenBlock(name, { add, cls, blockTitle, rows, pre }) {
  /* pre 가 누르는 Type 띠·Content 칸 = Component 탭(Design 보기에선 숨음) → pre 앞에도 rpTab(마른 판 e00407de 전제 빨 12) */
  const open = async (page) => { const errs = await openC7(page, add, cls); await rpTab(page, 'component'); if (pre) await pre(page); await rpTab(page, 'component'); return errs; };
  test(`G0 ${name} — Component 절 차례 = STD §2(kind → content → ${blockTitle || '블럭 절'} → 부품) · 절 제목 한글 0`, async ({ page }) => {
    const errs = await open(page);
    const want = []; const key = (s) => s.key + ':' + (s.title || '');
    const add1 = (s) => { if (!want.some((w) => key(w) === key(s))) want.push(s); };
    const order = (s) => s.key === 'kind' ? 0 : s.key === 'content' ? 1 : s.title === blockTitle ? 2 : 3;
    // PARITY fixme 줄의 절은 기대에서 뺌(그 줄 test 는 fixme 그대로) — PARITY 32:14 풀리면 G0 에 Slice 덧(줄 parity 끄면 저절로 들어옴)
    rows.filter((r) => !r.parity).forEach((r) => add1(r.sec)); want.sort((a, b) => order(a) - order(b));
    const got = (await compSecObjs(page)).filter((s) => want.some((w) => key(w) === key(s)));
    expect.soft(got.map(secName), `★${name} 절 차례`).toEqual(want.map(secName));
    expect.soft((await compSecObjs(page)).filter((s) => HANGUL.test(s.title)).map((s) => s.title), `★${name} 절 제목 한글 0(STD §2 제목 규칙)`).toEqual([]);
    expect.soft(errs, errs.join(' | ')).toEqual([]);
  });
  test(`G1 ${name} — Component 보기 줄 라벨 한글 0(현빈 14866 ⓐ · P13)`, async ({ page }) => {
    await open(page);
    const ko = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec] .prop-label')].filter((e) => e.getClientRects().length && /[가-힣]/.test(e.textContent)).map((e) => e.textContent.trim()));
    expect.soft(ko, `★${name} 보이는 줄 라벨에 한글`).toEqual([]);
  });
  for (const r of rows) {
    const t = r.parity ? test.fixme : test;   // PARITY 대기(ctgt «손 0») = 목표 꼴 정해지면 켬
    t(`G2 ${name} ctgt:${r.line} ${r.f} — 절 ${secName(r.sec)}${r.labels.length ? ' · 라벨 ' + r.labels.join('·') : ''}${r.endSlot ? ' · 끝 슬롯' : ''}${r.dim ? ' · 흐림+까닭' : ''}${r.why ? ` · fixme 까닭 «${r.why}»` : ''}`, async ({ page }) => {
      await open(page);
      expect.soft(await markSec(page, r.sec), `★ctgt:${r.line} 절 ${secName(r.sec)} 있음`).toBe(true);
      const sec = page.locator('[data-gold="1"]');
      for (const id of r.ids) {
        const e = page.locator(`[id="${id}"]`);
        const n = await e.count();   // 패널 다 그려진 뒤(open·markSec 지남) = 즉시 셈 · toHaveCount 자동 기다림 5s × 없는 id 8 = 30s 넘김(9797865f1 annotation ctgt:7)
        expect.soft(n, `★ctgt:${r.line} #${id} 있음`).toBe(1);
        if (n !== 1) continue;   // 없으면 아래 읽기가 30s 기다리니 건너뜀(있음 빨강은 이미 남음)
        expect.soft(await e.evaluate((x) => !!x.closest('[data-gold="1"]')), `★ctgt:${r.line} #${id} 가 절 ${secName(r.sec)} 안`).toBe(true);
        expect.soft(await e.evaluate((x) => x.disabled === true), `★ctgt:${r.line} #${id} native disabled 0(막힘 = aria-disabled)`).toBe(false);
      }
      /* hidden = 조건부 칸(조건 끔 장면): «안 보임» 단언(없음 ∨ 그림 0) — 켬 장면은 따로 블럭 이름으로 */
      for (const id of r.hidden || []) expect.soft(await page.evaluate((i) => { const e = document.getElementById(i); return !!e && e.getClientRects().length > 0; }, id), `★ctgt:${r.line} #${id} 안 보임(조건 끔)`).toBe(false);
      if (r.ids.length && (await page.locator(`[id="${r.ids[0]}"]`).count())) expect.soft(await page.locator(`[id="${r.ids[0]}"]`).first().evaluate((x) => !!(x.getClientRects().length || x.closest('.prop-row')?.getClientRects().length)), `★ctgt:${r.line} Component 보기에서 보임`).toBe(true);
      if (r.labels.length) {
        const labs = await sec.locator('.prop-label').evaluateAll((ls) => ls.map((l) => l.textContent.trim()));
        for (const l of r.labels) expect.soft(labs.some((x) => labRe(l).test(x)), `★ctgt:${r.line} 라벨 «${l}» (절 라벨들: ${labs.join(' / ')})`).toBe(true);
      }
      /* values = ctgt 11 열 «값 «A · B»»(census-gate val_swap 과 같은 읽기) — 첫 칸이 select 면 option 글 · 아니면 안 단추 글(없으면 aria/title) 차례 그대로 */
      if (r.values && (await page.locator(`[id="${r.ids[0]}"]`).count())) expect.soft(await page.locator(`[id="${r.ids[0]}"]`).first().evaluate((e) => e.tagName === 'SELECT' ? [...e.options].map((o) => o.textContent.trim())
        : [...e.querySelectorAll('button')].map((b) => b.textContent.trim() || b.getAttribute('aria-label') || b.getAttribute('title') || '')), `★ctgt:${r.line} 값 낱말 «${r.values.join(' · ')}»`).toEqual(r.values);
      if (r.title) expect.soft(await sec.locator(`[title="${r.title}"]`).count(), `★ctgt:${r.line} title «${r.title}»(아이콘 단추)`).toBeGreaterThan(0);
      for (const [id, f] of Object.entries(r.full || {})) await expectFullName(page, id, f);   // v2.6.2 줄인 라벨 = 온 이름은 title·aria
      if (r.endSlot && !r.vis) {
        const host = r.ids.length ? page.locator(`[id="${r.ids[0]}"]`).first() : null;
        const n = host ? (await host.count() ? await host.evaluate((x) => (x.closest('.prop-row') || x.closest('.prop-sec-head') || x.parentElement)?.querySelectorAll('[data-part="end-slot"]').length || 0) : 0) : await sec.locator('[data-part="end-slot"]').count();
        expect.soft(n, `★ctgt:${r.line} 끝 슬롯(.prop-chain-btn[data-part="end-slot"])`).toBeGreaterThan(0);
      }
      /* vis = id 없는 «항목마다» 칸(v2.6 ⊇ 문 · 기능 누락 0): 보이는 수 ≥ min · per 가 있으면 = per 수 · not 안 것 뺌 · 끝 슬롯 줄이면 다 data-part=end-slot */
      for (const v of r.vis || []) {
        const got = await page.evaluate((v) => { const sec = document.querySelector('[data-gold="1"]'); const all = [...document.querySelectorAll('#panel-right ' + v.sel)].filter((e) => !(v.not && e.closest(v.not)));
          return { n: all.filter((e) => e.getClientRects().length).length, out: all.filter((e) => !sec || !sec.contains(e)).length, per: v.per ? document.querySelectorAll('#panel-right ' + v.per).length : null, slot: all.filter((e) => e.dataset.part === 'end-slot').length }; }, v);
        expect.soft(got.n, `★ctgt:${r.line} ${v.sel} 보이는 수 ≥ ${v.min}(v2.6 ⊇ · 없애기 0)`).toBeGreaterThanOrEqual(v.min);
        expect.soft(got.out, `★ctgt:${r.line} ${v.sel} 다 절 ${secName(r.sec)} 안`).toBe(0);
        if (v.per) expect.soft(got.n, `★ctgt:${r.line} ${v.sel} 수 = ${v.per} 수(항목마다)`).toBe(got.per);
        if (r.endSlot) expect.soft(got.slot, `★ctgt:${r.line} ${v.sel} 다 끝 슬롯(data-part=end-slot)`).toBe(got.n);
      }
      if (r.dim) expect.soft(await sec.locator('[aria-disabled="true"][title]:not([title=""])').count(), `★ctgt:${r.line} 흐림 = aria-disabled + title 까닭`).toBeGreaterThan(0);
    });
  }
  /* G3 — 절 안 줄 차례(8 열 · STD §2 끝 줄): 같은 절에서 id 있는 줄끼리 DOM 차례가 8 열 오름 */
  const bySec = {}; rows.filter((r) => !r.parity && r.ord != null && r.ids.length).forEach((r) => { (bySec[r.sec.key + ':' + (r.sec.title || '')] ||= []).push(r); });
  for (const [k, rs] of Object.entries(bySec)) {
    if (rs.length < 2) continue;
    test(`G3 ${name} — 절 ${k} 안 줄 차례 = 8 열(${rs.map((r) => r.ord).join(',')})`, async ({ page }) => {
      await open(page);
      const pos = await page.evaluate((ids) => { const all = [...document.querySelectorAll('#panel-right *')]; return ids.map((i) => all.indexOf(document.getElementById(i))); }, rs.map((r) => r.ids[0]));
      const got = rs.map((r, i) => [pos[i], r.ord]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
      expect.soft(pos.every((p) => p >= 0), `★절 ${k} 칸 다 있음`).toBe(true);
      expect.soft(got, `★절 ${k} 줄 차례(DOM 차례로 읽은 8 열 값 = 오름)`).toEqual([...got].sort((a, b) => a - b));
    });
  }
}

/* ═════ ② ROWS 판정(샤샤) ═════ */
async function openBlockE(page, add, cls, prep) {   // prep = 장면 차림(window.__gT = 새 블럭 · 그린 뒤 패널 다시 열기 포함) — 줄이 보이는 꼴로
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { window.deselectAll(); window.addSection(); window.__gBefore = new Set(document.querySelectorAll('*')); });
  await page.evaluate((a) => { (0, eval)(a); }, add);
  const sel = `[...document.querySelectorAll('#canvas .${cls}')].filter(e=>!window.__gBefore.has(e))`;
  await page.waitForFunction((e) => (0, eval)(e).length > 0, sel, { timeout: 30000 });
  await page.evaluate((e) => { const el = (0, eval)(e)[0]; window.__gT = el; window.deselectAll(); el.scrollIntoView({ block: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); }, sel);
  if (prep) { await page.evaluate((p) => { (0, eval)(p); }, prep); await raf(page); }
  await rpTab(page, 'component');
  return errs;
}
/* 목표 절 글(ctgt 6 열) → { key, title } — kind(Type 띠) · content(…) · special:<제목> · «content(카드 몸)» = content 하위 절 이름 sub */
const secOf = (t) => { const m = /^special:([^(]+?)\s*(?:\(|$)/.exec(t); if (m) return { key: 'special', title: m[1] }; const k = (/^[a-z]+/.exec(t) || [''])[0]; return { key: k, title: null, sub: k === 'content' ? (/^content\(([^)]*)\)/.exec(t) || [])[1] || null : null }; };
const readPanel = (page) => page.evaluate(() => {
  const view = document.querySelector('#panel-right .panel-body')?.getAttribute('data-rp-view');
  const secs = [];
  for (const s of document.querySelectorAll('#panel-right .prop-section[data-sec]')) {
    if (!s.getClientRects().length) continue;
    if (s.parentElement?.closest('.prop-section[data-sec="content"]')) continue;   // content 안에 중첩된 하위 절 = 바깥 content 의 querySelectorAll 이 이미 담음
    const title = s.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim() || null;
    const labs = [...s.querySelectorAll('.prop-label, .prop-field-label, .ui-check-label, [aria-label]')].filter((e) => e.getClientRects().length)
      .map((e) => (e.matches('[aria-label]') && !e.matches('.prop-label, .prop-field-label, .ui-check-label') ? e.getAttribute('aria-label') : e.textContent).trim()).filter(Boolean);
    const ids = [...s.querySelectorAll('[id]')].map((e) => e.id);
    const endSlot = [...s.querySelectorAll(':scope > .prop-sec-head [data-part="end-slot"], :scope > .prop-sec-head .prop-chain-btn')].map((e) => e.id || e.querySelector('[id]')?.id || '').filter(Boolean);
    secs.push({ key: s.dataset.sec, title, labs, ids, endSlot });
  }
  /* 형제로 갈라진 content 하위 절(data-sec="content-…") = Content 로 합침 → 줄이 하위 절로 감싸여도 «Content 안» */
  const main = secs.find((x) => x.key === 'content');
  for (const x of secs.filter((y) => /^content-/.test(y.key))) { if (main) { main.labs.push(...x.labs); main.ids.push(...x.ids); main.endSlot.push(...x.endSlot); } else { x.key = 'content'; } }
  const dis = {}; document.querySelectorAll('#panel-right [id]').forEach((e) => { if (e.disabled || e.getAttribute('aria-disabled') === 'true') dis[e.id] = { aria: e.getAttribute('aria-disabled') === 'true', why: !!e.title }; });
  return { view, secs: secs.filter((x) => !(main && x !== main && /^content-/.test(x.key))), dis };
});
async function judgeRows(page, ROWS, blockName) {
  const r = await readPanel(page);
  expect(r.view, `[전제] ${blockName} Component 보기`).toBe('component');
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
    for (const [id, f] of Object.entries(row.full || {})) await expectFullName(page, id, f);   // v2.6.2 줄인 라벨 = 온 이름은 title·aria
    /* ⑥ 값 낱말(고르개·칩 단추 글) — row.values = [{ id, words }] · v.sel = 선택자(칸 id 없는 단추 · 예 .chb-align-btn) · 낱말 = 단추 글 · aria-label · title 셋 다 모음(샤샤 원판 그대로 · 하나만 고르면 글 있는 단추의 aria 낱말을 놓쳐 헛빨) */
    for (const v of row.values || []) {
      const txt = await page.evaluate(({ id, sel }) => { const els = id ? [...(document.getElementById(id)?.querySelectorAll('button, option') || [])] : [...document.querySelectorAll('#panel-right ' + sel)];
        return [...new Set(els.filter((e) => e.tagName === 'OPTION' || e.getClientRects().length).flatMap((e) => [e.textContent.trim(), e.getAttribute('aria-label'), e.getAttribute('title')]).filter(Boolean))]; }, { id: v.id || null, sel: v.sel || null });
      for (const w of v.words) expect.soft(txt.includes(w), `★⑥ ${blockName} ${v.id ? '#' + v.id : v.sel} 값 낱말 «${w}» (지금 ${JSON.stringify(txt)})`).toBe(true);
    }
  }
}

/* ═════ ③ f5 ═════ */
/* 장면 = std0914-f6ab scene 꼴(추가식 → 블럭 고름 → 패널) · then = 패널 연 뒤 덧 손(카드 고름 등 · 문자열 식 · b = 블럭) */
async function scene(page, add, cls, { then = '', wait = '#panel-right .prop-block-label' } = {}) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ([add, cls, then]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); (0, eval)(add);
    const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'oS'; window.deselectAll(); window.clearHistory();
    b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: r.left + 5, clientY: r.top + 5 };
    b.dispatchEvent(new MouseEvent('mousedown', o)); b.dispatchEvent(new MouseEvent('mouseup', o)); b.dispatchEvent(new MouseEvent('click', o));
    if (then) await (0, eval)(`(async (b) => { ${then} })`)(b);
  }, [add, cls, then]);
  try { await page.waitForFunction((w) => !!document.querySelector(w), wait, { timeout: 10000 }); }
  catch (e) { throw new Error(`[전제] 장면 칸 ${wait} 안 옴(10s · then 뒤) — ${e.message.split('\n')[0]}`); }   // 전제 빨 = «[전제]» 글
  await raf(page);
  await rpTab(page, 'component');
  await expect(page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]'), '[전제] Component 탭 눌림').toHaveAttribute('aria-selected', 'true');
  return errs;
}
/* 보이는 Component 절 열쇠 차례 — content · kind · special:<제목> */
const compSecs = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec]')]
  .filter((s) => s.getClientRects().length).map((s) => {
    const k = s.dataset.sec, t = s.dataset.title || s.querySelector(':scope > .prop-sec-head .prop-sec-title-text, :scope .prop-sec-title-text')?.textContent.trim() || '';
    return k === 'special' ? `special:${t}` : (/^content-/.test(k) ? 'content' : k);
  }).filter((k) => k === 'content' || k === 'kind' || (k.startsWith('special:') && k !== 'special:GIF' && k !== 'special:Layout Guide')));
/* 절 차례 = 목표 차례의 부분열(보이는 것만) · must = 꼭 있어야 할 절 */
async function expectSecOrder(page, order, must = order) {
  const got = await compSecs(page);
  for (const m of must) expect.soft(got, `절 ${m} 있음`).toContain(m);
  const idx = got.filter((k) => order.includes(k)).map((k) => order.indexOf(k));
  expect.soft(idx, `절 차례 = ${order.join(' → ')} (보임 ${got.join(' · ')})`).toEqual([...idx].sort((a, b) => a - b));
  expect.soft(got.filter((k) => !order.includes(k)), '목표 표 밖 Component 절 0').toEqual([]);
}
/* 절 안 보이는 줄 라벨(.prop-label) 글 */
const secLabels = (page, key) => page.evaluate((key) => {
  const keyOf = (x) => (x.dataset.sec === 'special' ? `special:${x.dataset.title || x.querySelector('.prop-sec-title-text')?.textContent.trim()}` : x.dataset.sec);
  const s = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].find((x) => keyOf(x) === key);
  return s ? [...s.querySelectorAll('.prop-label')].filter((e) => e.getClientRects().length).map((e) => e.textContent.trim()) : null;
}, key);
async function expectLabels(page, key, labels) {
  const got = await secLabels(page, key);
  expect.soft(got, `절 ${key} 있음`).not.toBeNull();
  if (!got) return;
  for (const l of labels) expect.soft(got, `절 ${key} 줄 라벨 «${l}»`).toContain(l);
}
/* 칸 sel 의 줄 라벨(같은 .prop-row 의 .prop-label) */
const rowLabel = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s), r = e?.closest('.prop-row, .prop-color-row'); return r?.querySelector('.prop-label')?.textContent.trim() ?? null; }, sel);
async function expectRowLabel(page, sel, label) { expect.soft(await rowLabel(page, sel), `${sel} 줄 라벨 «${label}»`).toBe(label); }
/* v2.6.2 줄인 라벨의 온 이름(지디 19:5x 법 · 01:2x OK) — 줄 title(줄 또는 그 라벨) = 온 이름 · 칸 aria-label = 온 이름(짝 칸 X/Y 는 온 이름으로 시작) */
async function expectFullName(page, id, full) {
  const s = await page.evaluate((id) => { const e = document.getElementById(id); if (!e) return null; const r = e.closest('.prop-row, .prop-color-row');
    return { aria: e.getAttribute('aria-label') || '', titles: [r?.getAttribute('title'), r?.querySelector('.prop-label')?.getAttribute('title')].filter(Boolean) }; }, id);
  expect.soft(s, `★#${id} 있음(온 이름 «${full}»)`).not.toBeNull();
  if (!s) return;
  expect.soft(s.titles, `★#${id} 줄 title = 온 이름 «${full}»`).toContain(full);
  expect.soft(s.aria.startsWith(full), `★#${id} aria-label = 온 이름 «${full}»(지금 «${s.aria}»)`).toBe(true);
}
/* 끝 슬롯 = .prop-chain-btn[data-part="end-slot"] · 글 0(아이콘만) · title 또는 aria-label = 영어 이름 */
async function expectEndSlot(page, sel, name) {
  const s = await page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const b = e.matches('[data-part="end-slot"]') ? e : e.closest('[data-part="end-slot"]');
    return { slot: !!b && b.classList.contains('prop-chain-btn'), text: (b || e).textContent.trim(), name: (b || e).getAttribute('title') || (b || e).getAttribute('aria-label') || '', svg: !!(b || e).querySelector('svg') }; }, sel);
  expect.soft(s, `${sel} 있음`).not.toBeNull();
  if (!s) return;
  if (name == null) {   // ctgt 에 이름 없음 = 이름 있음 + 한글 0 만
    expect.soft(!!s.name && !HANGUL.test(s.name), `${sel} 끝 슬롯 이름 영어(«${s.name}»)`).toBe(true);
    name = s.name;
  }
  expect.soft(s, `${sel} = 끝 슬롯 아이콘(글 0 · 이름 «${name}»)`).toEqual({ slot: true, text: '', name, svg: true });
}
/* 고르개 = select.prop-select · 보이는 option 글 */
async function expectSelect(page, sel, options) {
  const s = await page.evaluate((s) => { const e = document.querySelector(s); return e ? { tag: e.tagName, cls: e.classList.contains('prop-select'), opts: e.tagName === 'SELECT' ? [...e.options].map((o) => o.textContent.trim()) : null } : null; }, sel);
  expect.soft(s, `${sel} = select.prop-select «${options.join(' / ')}»`).toEqual({ tag: 'SELECT', cls: true, opts: options });
}
/* 흐림+까닭 = 줄 aria-disabled="true" + title(까닭) · 안 칸 disabled 0 */
async function expectDisabledWhy(page, sel) {
  const s = await page.evaluate((s) => { const e = document.querySelector(s), r = e?.closest('.prop-row, .prop-color-row');
    return r ? { aria: r.getAttribute('aria-disabled'), why: !!(r.getAttribute('title') || r.querySelector('[title]')?.getAttribute('title')), dis: [...r.querySelectorAll('input,select,button')].some((x) => x.disabled) } : null; }, sel);
  expect.soft(s, `${sel} 흐림+까닭(aria-disabled · title · disabled 0)`).toEqual({ aria: 'true', why: true, dis: false });
}
/* 칸 id 있음 */
async function expectIds(page, sels) { for (const s of sels) await expect.soft(page.locator(s).first(), `칸 ${s} 있음`).toBeAttached(); }
/* 한글 0 — 보이는 Component 절의 줄 라벨 · 단추 글 · 고른 option 글 · 절 제목 */
async function expectNoHangul(page) {
  const hits = await page.evaluate(() => {
    const H = /[가-힣]/, out = [];
    for (const s of document.querySelectorAll('#panel-right .prop-section[data-sec]')) {
      if (!s.getClientRects().length) continue;
      const k = s.dataset.sec; if (!(k === 'content' || k === 'kind' || k === 'special' || /^content-/.test(k))) continue;
      for (const e of s.querySelectorAll('.prop-label, .prop-sec-title-text, button, .prop-cell-card-title')) if (e.getClientRects().length && H.test(e.textContent)) out.push(`${k}: «${e.textContent.trim().slice(0, 30)}»`);
      for (const e of s.querySelectorAll('select')) { const o = e.options[e.selectedIndex]; if (e.getClientRects().length && o && H.test(o.textContent)) out.push(`${k}: select ${e.id || e.className} «${o.textContent.trim()}»`); }
    }
    return out;
  });
  expect.soft(hits, '보이는 Component 라벨·값 한글 0(P13)').toEqual([]);
}

/* ═════ ④ s0fill 읽개(칸마다 읽음 — 표준) ═════ */
/** make = 섹션 안에서 블럭을 만드는 식(글) · pick = 새 블럭 셀렉터 · show = 패널 여는 window 함수 이름 · prep(b) = 패널 전 상태 식(글 · 선택) */
async function openPanel(page, { make, pick, show, prep = '' }) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, pick, show, prep }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas');
    c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    await (0, eval)(make);
    const b = [...document.querySelectorAll('#canvas ' + pick)].pop();
    if (!b) throw new Error('새 블럭 없음: ' + pick);
    b.id = 'g15B';
    if (prep) (0, eval)(`(function (b) { ${prep} })`)(b);
    window.deselectAll(); window[show](b);
  }, { make, pick, show, prep });
  await rpTab(page, 'component');
  return errs;
}
/** Component 탭 절 차례 = ['kind', 'content', 'special:Line', …] (rpTabFor 와 같은 가름: content · kind · special(GIF·Layout Guide 뺌)) */
const compOrder = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].map((s) => {
  const k = s.dataset.sec, t = s.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim() || '';
  if (k === 'content' || k === 'kind') return k;
  if (k === 'special' && t !== 'GIF' && t !== 'Layout Guide') return 'special:' + t;
  return null;
}).filter(Boolean));
/** 칸 id 마다 사실 — 없으면 { has: false } */
const facts = (page, ids) => page.evaluate((ids) => {
  const out = {};
  for (const id of ids) {
    const e = document.getElementById(id);
    if (!e) { out[id] = { has: false }; continue; }
    const s = e.closest('.prop-section[data-sec]');
    const sk = s ? (s.dataset.sec === 'special' ? 'special:' + (s.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim() || '') : s.dataset.sec) : null;
    const row = e.closest('.prop-row');
    const rows = s ? [...s.querySelectorAll('.prop-row')] : [];
    out[id] = {
      has: true, tag: e.tagName.toLowerCase(), cls: e.className && typeof e.className === 'string' ? e.className : '',
      sec: sk, inHead: !!e.closest('.prop-sec-head'),
      label: row?.querySelector('.prop-label:not(#icn-name-label)')?.textContent.trim() ?? null,   // ★f4 검토 ③: :not([id]) 은 id 단 진짜 줄 라벨을 놓침 → 보기 글 하나만 뺌
      checkLabel: e.closest('.ui-check')?.querySelector('.ui-check-label')?.textContent.trim() ?? null,
      rowIdx: row ? rows.indexOf(row) : -1, rowKey: row ? (row.id || rows.indexOf(row)) : null,
      endSlot: e.dataset.part === 'end-slot',
      name: (e.getAttribute('aria-label') || e.getAttribute('title') || '').trim(),
      title: (e.getAttribute('title') || '').trim(),
      text: e.textContent.replace(/\s+/g, ' ').trim(),
      svg: !!e.querySelector('svg'),
      ariaDisabled: e.getAttribute('aria-disabled'), nativeDisabled: e.disabled === true,
      style: e.getAttribute('style') || '',
      placeholder: e.getAttribute('placeholder'),
      options: e.tagName === 'SELECT' ? [...e.options].map((o) => o.textContent.trim()) : null,
      btns: [...e.querySelectorAll('button')].map((x) => ({ id: x.id, text: x.textContent.replace(/\s+/g, ' ').trim(), name: (x.getAttribute('aria-label') || x.getAttribute('title') || '').trim(), svg: !!x.querySelector('svg') })),
    };
  }
  return out;
}, ids);
/** Component 탭 절 안 «보이는» 한글: 줄 라벨 · 절 제목 · 단추 글 · 골라진 option · 자리 글 (title·aria = 안 보임 → 뺌) */
const hangul = (page) => page.evaluate(() => {
  const H = /[가-힣]/, out = [];
  const comp = [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].filter((s) => {
    const k = s.dataset.sec, t = s.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim();
    return k === 'content' || k === 'kind' || (k === 'special' && t !== 'GIF' && t !== 'Layout Guide');
  });
  for (const s of comp) {
    for (const e of s.querySelectorAll('.prop-label, .prop-sec-title-text, button, input[placeholder]')) {   // ★f4 검토 ③: 보기 글(icn-name-label = 아이콘 이름 값)도 보이는 글이라 같이 셈
      const t = e.matches('input') ? e.placeholder : e.textContent.replace(/\s+/g, ' ').trim();
      if (H.test(t)) out.push(`${s.dataset.sec}: ${e.id ? '#' + e.id : e.className || e.tagName} «${t}»`);
    }
    for (const sel of s.querySelectorAll('select')) {
      const o = sel.options[sel.selectedIndex]; if (o && H.test(o.textContent)) out.push(`${s.dataset.sec}: #${sel.id} option «${o.textContent.trim()}»`);
    }
  }
  return out;
});
/** 인라인 px·hex(P10 · 토큰으로) */
const inlineLit = (style) => /\d+(\.\d+)?px|#[0-9a-fA-F]{3,8}\b|opacity\s*:/.test(style);

/* ═════ ⑤ s0pos 셀렉터 한 벌(원래 golden-0915-r4-s0pos 안 read · judge — 이름 겹침 때문에 readCells · judgeCells) ═════ */
/* 패널 잼 — Component 절 차례 + 칸마다 { 있음 · 절 · 라벨 · 값 · 끝 슬롯 · 켬+아래 · 흐림 · 까닭 } */
const readCells = (page, sels) => page.evaluate((sels) => {
  const P = document.getElementById('panel-right');
  const isComp = (k) => (k === 'content' || k === 'kind' || k.startsWith('special:')) && k !== 'special:GIF' && k !== 'special:Layout Guide';
  const order = [...P.querySelectorAll('.prop-section[data-sec]')].map((s) => s.getAttribute('data-sec-state') || '').filter(isComp);
  const own = (e) => (e ? [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim() || e.textContent.trim() : '');
  const cell = {};
  for (const s of sels) {
    const e = P.querySelector(s);
    if (!e) { cell[s] = { n: 0 }; continue; }
    const row = e.closest('.prop-row, .prop-color-row, .ui-lay-slot-num, .ui-s2-cell, .prop-lhls-col');
    const chk = e.type === 'checkbox' ? e.closest('label') : null;
    const fx = e.closest('[data-part="effect-row"]');
    cell[s] = {
      n: P.querySelectorAll(s).length,
      sec: e.closest('.prop-section[data-sec]')?.getAttribute('data-sec-state') || '',
      label: (chk ? chk.textContent.trim() : own(row?.querySelector('.prop-label, .prop-field-label'))) || e.getAttribute('aria-label') || e.getAttribute('title') || '',
      opts: e.tagName === 'SELECT' ? [...e.options].map((o) => o.textContent.trim()) : null,
      tag: e.tagName,
      end: e.getAttribute('data-part') === 'end-slot',
      fx: fx ? fx.id : '', fxBody: !!e.closest('.ui-fx-row-body'),
      dim: e.getAttribute('aria-disabled') === 'true' || !!e.closest('[aria-disabled="true"]'),
      why: e.getAttribute('title') || e.closest('[title]')?.getAttribute('title') || '',
      tip: e.getAttribute('title') || e.getAttribute('aria-label') || '',
      head: !!e.closest('.prop-sec-head'),
      vis: e.getClientRects().length > 0,
    };
  }
  return { order, cell };
}, sels);

/* 기대 한 벌 단언 — W = { 셀렉터: { sec, label, opts, tag, end, fx(같은 effect-row 임자 셀렉터), dim, tip } } */
async function judgeCells(page, name, ORDER, W) {
  const got = await readCells(page, Object.keys(W));
  if (ORDER) expect.soft(got.order, `★${name} ① Component 절 차례`).toEqual(ORDER);
  for (const [s, w] of Object.entries(W)) {
    const c = got.cell[s];
    expect.soft(c.n, `★${name} ${s} — 칸 하나 있음`).toBe(1);
    if (!c.n) continue;
    if (w.sec) expect.soft(c.sec, `★${name} ${s} ② 절`).toBe(w.sec);
    if (w.label) expect.soft(c.label, `★${name} ${s} ③ 줄 라벨(영어)`).toBe(w.label);
    if (w.opts) expect.soft(c.opts, `★${name} ${s} ④ 값(영어)`).toEqual(w.opts);
    if (w.tag) expect.soft(c.tag, `★${name} ${s} — 부품 꼴(${w.tag})`).toBe(w.tag);
    if (w.end) expect.soft(c.end, `★${name} ${s} ⑤ 끝 슬롯`).toBe(true);
    if (w.tip) expect.soft(c.tip, `★${name} ${s} ⑤ 끝 슬롯 이름(title/aria)`).toBe(w.tip);
    if (w.fx) { const h = got.cell[w.fx] || (await readCells(page, [w.fx])).cell[w.fx];
      expect.soft([c.fx !== '' && c.fx === h.fx, c.fxBody], `★${name} ${s} ⑥ ${w.fx} 켬+아래 한 벌(같은 effect-row · 몸 안)`).toEqual([true, true]); }
    if (w.fxHead) expect.soft([c.fx !== '', c.fxBody], `★${name} ${s} ⑥ 켬+아래 머리(effect-row 머리)`).toEqual([true, false]);
    if (w.head) expect.soft(c.head, `★${name} ${s} — 절 머리 안(머리 ＋/− 단추)`).toBe(true);
    if (w.vis) expect.soft(c.vis, `★${name} ${s} — 보임`).toBe(true);
    if (w.dim) expect.soft([c.dim, c.why !== ''], `★${name} ${s} ⑦ 흐림 + 까닭`).toEqual([true, true]);
  }
}

module.exports = { goldenBlock, openBlock: openBlockE, judge: judgeRows, openBlockE, judgeRows, readPanel, secOf, scene, compSecs, expectSecOrder, expectLabels, expectRowLabel, expectFullName, expectEndSlot, expectSelect, expectDisabledWhy, expectIds, expectNoHangul, rpTab, raf, HANGUL,
  openPanel, compOrder, facts, hangul, inlineLit, readCells, judgeCells, openC7 };
