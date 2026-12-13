/* liner13-app-reflect-f4.dom.spec.js — 0.9.15 텍스트 스코프 첫 블럭 13 liner 앱 반영 실패 시험 먼저(현빈 15436 · GOAL-0915-OPS · 지디 261214) · f4 · 앱 0 · 바탕 train 9742b7584
 *   정본 = srv goditor-0915-comp/ctgt/13.tsv 9db7bbc4 Component 줄 2~6(칸 5) · 고칠 손 s0pos · 실클릭 QA 실앱채점2
 *   자 = 그 칸이 «공용 부품»으로 그려졌나(꼴 = 부품 마크업) + 절 + 영어 라벨
 *     L2 Preset   #lnr-preset   = 절 special «Liner» · select 드롭다운 · 값 Rounded·Arc up·Arc down·Wave·Circle · 줄 끝 끝 슬롯 = REDRAW_ICON_SVG(_helpers.js:304)
 *     L3 Bend     #lnr-curvature = 절 special «Curve» · layoutSlotNumberHTML(data-part=layout data-slot=number · #…-scrub)
 *     L4 Start angle #lnr-startangle = 같음
 *     L5 Radius   #lnr-radius + #lnr-radius-slider = sliderRowHTML(한 .prop-row 안 range + number · 슬라이더 그대로 · 지디 261213)
 *     L6 Flip     #lnr-flip = checkHTML(label.ui-check[data-part=check] > input.ui-check-box) · title «Flip inside»
 *   V1 값 → 캔버스: 다섯 칸 바꿀 때마다 dataset.liner 키 + 그려진 svg 가 바뀜 · S1 옛 프로젝트 저장 바이트 같음 = 패널 열고 탭 오가도(손 0) 블럭 outerHTML(고름 겉 클래스 뺌)·dataset.liner 무변
 *   ⛔«직접» 줄 글 · 칸 title 낱말(«X · drag to change» 공용 꼴)은 안 잼 — 한글 0 만 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_golden0915.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const HAN = /[ㄱ-ㆎ가-힣]/;

async function open(page) {
  await openBlock(page, "addLinerBlock('arc-up')", 'text-block'); await rpTab(page, 'component'); await raf(page);
}
const read = (page) => page.evaluate(() => {
  const HAN = /[\u3131-\u318E\uAC00-\uD7A3]/;   // 쪽 안(브라우저)에서 쓰는 것
  const P = document.getElementById('panel-right'), $ = (id) => P.querySelector('#' + id);
  const secOf = (e) => { const s = e?.closest('.prop-section[data-sec]'); if (!s) return null; const t = s.querySelector('.prop-section-title'); return { key: s.dataset.sec, title: (t?.textContent || '').trim() }; };
  const row = (e) => e?.closest('.prop-row');
  const labelOf = (e) => (row(e)?.querySelector('.prop-label')?.textContent || '').trim();
  const out = {};
  const pre = $('lnr-preset');
  out.preset = pre && { sec: secOf(pre), tag: pre.tagName, opts: pre.tagName === 'SELECT' ? [...pre.options].map((o) => o.textContent.trim()) : [], label: labelOf(pre),
    endSlot: !!row(pre)?.querySelector('[data-part="end-slot"] path[d="M13 8a5 5 0 1 1-1.6-3.7"]') };
  for (const id of ['lnr-curvature', 'lnr-startangle']) { const e = $(id); const r = e?.closest('[data-part="layout"][data-slot="number"]');
    out[id] = e && { sec: secOf(e), slot: !!r, scrub: !!r?.querySelector('#' + id + '-scrub.ui-app-scrub'), scrubTitle: r?.querySelector('#' + id + '-scrub')?.getAttribute('title') ?? null, label: (r?.querySelector('.prop-label')?.textContent || labelOf(e)).trim(), labelTitle: r?.querySelector('.prop-label')?.getAttribute('title') ?? null, han: HAN.test(((r || row(e))?.outerHTML || '') + ((r || row(e))?.parentElement?.getAttribute('title') || '')) }; }   // 감싼 div title(툴팁)도 셈
  const rad = $('lnr-radius'), sl = $('lnr-radius-slider');
  out.radius = rad && { sec: secOf(rad), sliderSameRow: !!sl && row(sl) === row(rad) && sl.type === 'range' && sl.classList.contains('prop-slider'), label: labelOf(rad), han: HAN.test(row(rad)?.outerHTML || '') };
  const fl = $('lnr-flip'), ck = fl?.closest('label.ui-check[data-part="check"]');
  out.flip = fl && { sec: secOf(fl), check: !!ck && fl.classList.contains('ui-check-box'), label: (ck?.querySelector('.ui-check-label')?.textContent || labelOf(fl)).trim(), title: fl.getAttribute('title') || ck?.getAttribute('title') || row(fl)?.getAttribute('title') || '' };
  return out;
});

test('L2 13 Preset — 절 Liner · 드롭다운 값 다섯 · 끝 슬롯 REDRAW', async ({ page }) => {
  await open(page); const r = (await read(page)).preset;
  expect(r, '[전제] #lnr-preset 있음').toBeTruthy();
  expect.soft(r.sec, '★13:2 절 = special «Liner»').toEqual({ key: 'special', title: 'Liner' });
  expect.soft(r.label, '★13:2 라벨 «Preset»').toBe('Preset');
  expect.soft(r.tag, '★13:2 드롭다운(select)').toBe('SELECT');
  for (const w of ['Rounded', 'Arc up', 'Arc down', 'Wave', 'Circle']) expect.soft(r.opts, `★13:2 값 «${w}»`).toContain(w);
  expect.soft(r.endSlot, '★13:2 줄 끝 끝 슬롯 = REDRAW_ICON_SVG').toBe(true);
});
/* ★기대 바뀜(L4 · 지디 판 261214 · s0pos «Start angle» 11자 = 56px 라벨 칸 넘침) — 보이는 라벨 «Start» + 라벨 title «Start angle»(온 이름) */
for (const [id, lab, line, full] of [['lnr-curvature', 'Bend', 3, null], ['lnr-startangle', 'Start', 4, 'Start angle']]) {
  test(`L${line} 13 ${lab} — 절 Curve · 공용 layoutSlotNumberHTML`, async ({ page }) => {
    await open(page); const r = (await read(page))[id];
    expect(r, `[전제] #${id} 있음`).toBeTruthy();
    expect.soft(r.sec, `★13:${line} 절 = special «Curve»`).toEqual({ key: 'special', title: 'Curve' });
    expect.soft({ slot: r.slot, scrub: r.scrub }, `★13:${line} 공용 슬롯 숫자 칸(data-slot=number · #${id}-scrub)`).toEqual({ slot: true, scrub: true });
    expect.soft(r.label, `★13:${line} 라벨 «${lab}»`).toBe(lab);
    expect.soft(r.scrubTitle, `★13:${line} 끌기 title = 공용 «${lab} · drag to change»(APPGAP ② · P13 G3 같은 꼴)`).toBe(`${lab} · drag to change`);
    if (full) expect.soft(r.labelTitle, `★13:${line} 라벨 title «${full}»(온 이름)`).toBe(full);
    expect.soft(r.han, `★13:${line} 줄 한글 0`).toBe(false);
  });
}
test('L5 13 Radius — 절 Curve · 공용 sliderRowHTML(슬라이더 + 숫자 한 줄)', async ({ page }) => {
  await open(page); const r = (await read(page)).radius;
  expect(r, '[전제] #lnr-radius 있음').toBeTruthy();
  expect.soft(r.sec, '★13:5 절 = special «Curve»').toEqual({ key: 'special', title: 'Curve' });
  expect.soft(r.sliderSameRow, '★13:5 #lnr-radius-slider(range.prop-slider) 와 같은 줄').toBe(true);
  expect.soft(r.label, '★13:5 라벨 «Radius»').toBe('Radius');
  expect.soft(r.han, '★13:5 줄 한글 0').toBe(false);
});
test('L6 13 Flip — 절 Curve · 공용 checkHTML · title «Flip inside»', async ({ page }) => {
  await open(page); const r = (await read(page)).flip;
  expect(r, '[전제] #lnr-flip 있음').toBeTruthy();
  expect.soft(r.sec, '★13:6 절 = special «Curve»').toEqual({ key: 'special', title: 'Curve' });
  expect.soft(r.check, '★13:6 공용 체크(label.ui-check[data-part=check] > input.ui-check-box)').toBe(true);
  expect.soft(r.label, '★13:6 라벨 «Flip»').toBe('Flip');
  expect.soft(r.title, '★13:6 title «Flip inside»').toBe('Flip inside');
});

/* V1 값 → 캔버스(다섯 칸) — 바꿀 때마다 그 키가 바뀌고 블럭 svg 가 다시 그려진다 */
const canvasSig = (page) => page.evaluate(() => { const b = window.__gT; let cfg = {}; try { cfg = JSON.parse(b.dataset.liner || '{}'); } catch (e) {} return { cfg, svg: (b.querySelector('svg')?.outerHTML || '') }; });
const put = (page, id, v) => page.evaluate(([id, v]) => { const e = document.getElementById(id); if (e.type === 'checkbox') { e.click(); return; } e.value = String(v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);
test('V1 13 값 → 캔버스 — Preset·Bend·Start angle·Radius·Flip 바꿀 때마다 키·svg 바뀜', async ({ page }) => {
  await open(page);
  const steps = [['lnr-curvature', 77, 'curvature'], ['lnr-startangle', 90, 'startAngle'], ['lnr-radius', 220, 'radius'], ['lnr-flip', null, 'flip'], ['lnr-preset', 'wave', 'preset']];
  for (const [id, v, key] of steps) {
    expect(await page.evaluate((id) => !!document.getElementById(id), id), `[전제] #${id} 있음`).toBe(true);
    const a = await canvasSig(page);
    await put(page, id, v); await raf(page);
    await expect.poll(async () => JSON.stringify((await canvasSig(page)).cfg[key]), { message: `[전제] #${id} → dataset.liner.${key} 바뀜`, timeout: 3000 }).not.toBe(JSON.stringify(a.cfg[key]));
    const b = await canvasSig(page);
    expect.soft(b.svg !== a.svg, `★#${id} 바꿈 = 캔버스 svg 다시 그려짐`).toBe(true);
    await rpTab(page, 'component'); await raf(page);
  }
});

/* S1 옛 프로젝트 저장 바이트 같음 — 패널 열고(Component·Design 탭 오감) 손 0 이면 블럭 저장 꼴 무변 */
test('S1 13 패널 열고 탭 오가도 블럭 저장 바이트 같음(손 0)', async ({ page }) => {
  await openBlock(page, "addLinerBlock('arc-up')", 'text-block');
  const snap = () => page.evaluate(() => { const c = window.__gT.cloneNode(true); [c, ...c.querySelectorAll('[class]')].forEach((e) => [...e.classList].forEach((k) => { if (/^(selected|gd-hov-|multi-selected)/.test(k)) e.classList.remove(k); })); return { html: c.outerHTML, cfg: window.__gT.dataset.liner }; });
  const a = await snap();
  await rpTab(page, 'component'); await raf(page); await rpTab(page, 'design'); await raf(page); await rpTab(page, 'component'); await raf(page);
  const b = await snap();
  expect.soft(b.cfg, '★dataset.liner 무변').toBe(a.cfg);
  expect.soft(b.html, '★블럭 outerHTML 무변(고름 겉 클래스 뺌)').toBe(a.html);
});

/* L3b 막힘 상태(지디 판 261214) — 프리셋 «둥글게»(round) = Bend 막힘 · 그 줄 한글 0 · 까닭 title·aria 정확 «Bend — set by Radius» */
test('L3b 13 Bend 막힘(프리셋 round) — 줄 한글 0 · 까닭 title·aria «Bend — set by Radius»', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { const s = document.getElementById('lnr-preset'); s.value = 'round'; s.dispatchEvent(new Event('change', { bubbles: true })); });
  await expect.poll(() => page.evaluate(() => { try { return JSON.parse(window.__gT.dataset.liner).preset; } catch (e) { return null; } }), { message: '[전제] 프리셋 round', timeout: 3000 }).toBe('round');
  await rpTab(page, 'component'); await raf(page);
  const r = await page.evaluate(() => { const HAN = /[\u3131-\u318E\uAC00-\uD7A3]/; const e = document.getElementById('lnr-curvature'); if (!e) return null;
    const slot = e.closest('[data-part="layout"][data-slot="number"]') || e.closest('.prop-row'), wrap = slot?.parentElement;
    const blocked = e.disabled || e.getAttribute('aria-disabled') === 'true';
    return { blocked, han: HAN.test((slot?.outerHTML || '') + (wrap?.getAttribute('title') || '')),
      titles: [e.getAttribute('title'), slot?.getAttribute('title'), wrap?.getAttribute('title')].filter(Boolean),
      arias: [e.getAttribute('aria-label'), e.getAttribute('aria-description')].filter(Boolean) }; });
  expect(r, '[전제] #lnr-curvature 있음').toBeTruthy();
  expect(r.blocked, '[전제] round = Bend 막힘').toBe(true);
  expect.soft(r.han, '★13:3 막힘 Bend 줄 한글 0(감싼 title 포함)').toBe(false);
  expect.soft(r.titles, '★13:3 막힘 까닭 title «Bend — set by Radius»').toContain('Bend — set by Radius');
  expect.soft(r.arias, '★13:3 막힘 까닭 aria «Bend — set by Radius»').toContain('Bend — set by Radius');
  /* APPGAP ③ — 반지름 안내 줄 = 둠(영어 글) · round 에서 보임 */
  const hint = await page.evaluate(() => { const h = document.getElementById('lnr-radius-hint'); return h ? { shown: !h.hidden && !!h.getClientRects().length, han: /[\u3131-\u318E\uAC00-\uD7A3]/.test(h.textContent + (h.getAttribute('title') || '')) } : null; });
  expect.soft(hint, '★13:5 반지름 안내 줄 있음 · 보임 · 한글 0(APPGAP ③)').toEqual({ shown: true, han: false });
});

/* APPGAP ④ — «Custom» = 저장 값이 목록 밖일 때만 보이는 읽기 줄(고를 길 0) · 목록 안(arc-up)이면 숨음 */
const customOf = (page) => page.evaluate(() => { const s = document.getElementById('lnr-preset'); if (!s) return null; const o = [...s.options].find((x) => x.textContent.trim() === 'Custom');
  return { has: !!o, hidden: o ? (o.hidden || getComputedStyle(o).display === 'none') : null, selected: o ? o.selected : null, disabled: o ? o.disabled : null, value: s.value }; });
test('L2b 13 Preset «Custom» — 목록 안(arc-up) = 숨음 · 목록 밖 저장 값 = 보이고 골라짐', async ({ page }) => {
  await open(page);
  const a = await customOf(page);
  expect(a, '[전제] #lnr-preset 있음').toBeTruthy();
  expect.soft(a.has ? a.hidden : true, '★13:2 목록 안 값(arc-up) = «Custom» 줄 숨음(또는 없음)').toBe(true);
  await page.evaluate(() => { const b = window.__gT; const c = JSON.parse(b.dataset.liner || '{}'); c.preset = 'zz-outside'; b.dataset.liner = JSON.stringify(c); window.deselectAll?.(); window.selectBlock?.(b.id); });
  await rpTab(page, 'component'); await raf(page);
  const b = await customOf(page);
  /* ★기대 바뀜(지디 판 261214 · 읽기 줄) — 목록 밖 = «Custom» 선택된 채 보임 · 되돌려 고를 길 0(disabled) · 다른 프리셋 고르면 그 값 */
  expect.soft(b && { has: b.has, hidden: b.hidden, selected: b.selected, disabled: b.disabled }, '★13:2 목록 밖 저장 값 = «Custom» 선택된 채 보임 · disabled(읽기 줄)').toEqual({ has: true, hidden: false, selected: true, disabled: true });
  if (b?.has) {
    await page.evaluate(() => { const s = document.getElementById('lnr-preset'); s.value = 'wave'; s.dispatchEvent(new Event('change', { bubbles: true })); });
    const p = await page.evaluate(() => { try { return JSON.parse(window.__gT.dataset.liner).preset; } catch (e) { return null; } });
    expect.soft(p, '★13:2 Custom 에서 다른 프리셋 고르면 그 값(wave)').toBe('wave');
  }
});

/* L2c select 안 잘림 0(지디 판 261214 · U3 낱말 대조의 짝 — 유닛은 소스만 재서 폭은 여기서) — 다섯 프리셋 각각 #lnr-preset scrollWidth ≤ clientWidth */
test('L2c 13 Preset — 다섯 프리셋 각각 select 안 잘림 0(scrollWidth ≤ clientWidth)', async ({ page }) => {
  await open(page);
  const bad = [];
  for (const v of ['round', 'arc-up', 'arc-down', 'wave', 'circle']) {
    await page.evaluate((v) => { const s = document.getElementById('lnr-preset'); s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })); }, v);
    await rpTab(page, 'component'); await raf(page);
    const m = await page.evaluate(() => { const s = document.getElementById('lnr-preset'); return s ? { sw: s.scrollWidth, cw: s.clientWidth, t: s.selectedOptions[0]?.textContent.trim() } : null; });
    expect(m, `[전제] ${v} 뒤 #lnr-preset 있음`).toBeTruthy();
    if (m.sw > m.cw) bad.push(`${v}(${m.t} ${m.sw}>${m.cw})`);
  }
  expect.soft(bad, '★13:2 select 안 잘림 0').toEqual([]);
});
