/* s169-card-size-hit-mk2 — S169(31 고른 카드 · 켬) 재는 시험(미카사2 · 지디 판 270101 · 쓴 손≠고칠 손 · 고침 f3 · 판 f8)
 * 바탕 96ad566be(dev 머리) · 잰 것 = 탑-b 가름(stacked-red-탑-b-verdict.md S169): 흐린 Title size(#cvbsel-size) 자리 누름 → #cvbsel-bg-pick 이 받음
 *   + Card 절 끝 빈 «Card fill» 줄 하나 더 · 뿌리 의심 card.js:166(색 견본 안 input 만 옮김)
 * 판 셋 = all-on · only-card(31 묶음) · all-off(끔 바이트 0 지킴 = 끔 앱 그대로)
 * 장면 = rp-176 ⑥ 과 같은 길: addCanvasBlock → cvbCardSelect(b,[0]) + showSimpleCardProperties(고른 카드 패널)
 *   ① #cvbsel-size 가 보이는 탭에서 그 가운데 점의 맨 위 요소 = #cvbsel-size 의 줄(가장 가까운 [data-rid]) 안 · #cvbsel-bg-pick(과 그 견본) 아님
 *      → 그 점을 page.mouse.click 으로 눌러도 카드 바탕색(dataset.cards) 그대로
 *   ② 패널 안 보이는 «Card fill» 이름표 = 하나
 *   끔 판: #cvbsel-size 가 있으면 ① 같은 단언 · 없으면 적기만 / ② 같은 단언
 * 덧(지디 판 t6773): 아래 «31 켬 누름 자리» = Title color·Description color·Icon color·Icon bg 견본·hex · cvbsel-fit · cvbsel-scope · Design 탭(S66·S68·S69·S170·S171)
 * 기대: A(96ad566be) = 켬 판 빨 · 끔 초 · B(f3 고침 둘) = 다 초 · FAMILY = overlay(앱 파일 손 0) */
const { test, expect } = require('@playwright/test');
const fs = require('fs'); const path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');

const FAMS = ['text', 'asset', 'shape', 'frame', 'card', 'sticker', 'chart', 'misc', 'next'];
const MODES = [['all-on', FAMS], ['only-card', ['card']], ['all-off', []]];
const famOverlay = (on) => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^export const FAMILY = \{[^}]*\}/m, () => `export const FAMILY = { ${FAMS.map((f) => `${f}: ${on.includes(f)}`).join(', ')} }`)]]);
const panelHTML = (page, n) => page.evaluate((k) => new Promise((res) => { const go = (i) => (i ? requestAnimationFrame(() => go(i - 1)) : res(document.getElementById('panel-right').innerHTML)); go(k); }), n);
async function settle(page, msg) { await expect.poll(async () => { const a = await panelHTML(page, 1); return a.length > 0 && a === await panelHTML(page, 2); }, { timeout: 30000, message: msg }).toBe(true); }
async function tabTo(page, tab) { await page.evaluate((tb) => { const b = document.querySelector(`#panel-right [data-rp-tab="${tb}"]`); if (b && !b.disabled && b.getAttribute('aria-selected') !== 'true') b.click(); }, tab); await settle(page, tab + ' 탭'); }
const vis = (page, id) => page.evaluate((i) => { const e = document.getElementById(i); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }, id);

for (const [mode, on] of MODES) test(`S169 31 고른 카드 ${mode} — Title size 자리 = 그 칸이 받음 · Card fill 줄 하나`, async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page, { overlay: famOverlay(on) });
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  expect(await page.evaluate(() => ({ ...window.dstdApply.FAMILY })), '[전제] 깃발').toEqual(Object.fromEntries(FAMS.map((f) => [f, on.includes(f)])));
  const id = await page.evaluate(async () => {
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.();
    const sec = await window.addSection(); window.selectSection(sec);
    const before = new Set(document.querySelectorAll('#canvas .canvas-block')); await window.addCanvasBlock();
    const b = [...document.querySelectorAll('#canvas .canvas-block')].find((x) => !before.has(x));
    b.scrollIntoView({ block: 'center' }); window.cvbCardSelect(b, [0]); window.showSimpleCardProperties(b); return b.id;
  });
  await settle(page, '고른 카드 패널');
  let tab = null;
  for (const tb of ['design', 'component']) { await tabTo(page, tb); if (await vis(page, 'cvbsel-size')) { tab = tb; break; } }
  if (on.length) expect(tab, `[전제] ${mode} #cvbsel-size 보이는 탭`).not.toBeNull();
  if (tab) {
    const h = await page.evaluate(() => {
      const s = document.getElementById('cvbsel-size'), r = s.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      const e = document.elementFromPoint(x, y), row = s.closest('[data-rid]'), pick = document.getElementById('cvbsel-bg-pick'), sw = pick?.closest('.prop-color-swatch') || pick;
      return { x, y, at: e ? `${e.tagName}#${e.id}.${String(e.className).slice(0, 40)}` : null, inRow: !!(e && (e === s || s.contains(e) || (row && row.contains(e)))), onPick: !!(e && sw && (e === sw || sw.contains(e))) };
    });
    expect.soft(h.onPick, `★${mode} Title size 자리 맨 위 = #cvbsel-bg-pick 아님 · 잰 ${h.at}`).toBe(false);
    expect.soft(h.inRow, `★${mode} Title size 자리 맨 위 = 그 칸의 줄 안 · 잰 ${h.at}`).toBe(true);
    const c0 = await page.evaluate((i) => document.getElementById(i).dataset.cards, id);
    await page.mouse.click(h.x, h.y);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    expect.soft(await page.evaluate((i) => document.getElementById(i).dataset.cards, id), `${mode} Title size 자리 누름 = 카드 값 그대로`).toBe(c0);
  } else console.log(`[${mode}] #cvbsel-size 없음(끔 판 적기만)`);
  /* ② 있는 탭 통틀어(탭 없으면 한 번) 보이는 «Card fill» 이름표 */
  let fills = 0;
  const tabs = await page.evaluate(() => ['design', 'component'].filter((t) => !!document.querySelector(`#panel-right [data-rp-tab="${t}"]`)));
  for (const tb of (tabs.length ? tabs : [null])) { if (tb) await tabTo(page, tb);
    fills += await page.evaluate(() => [...document.querySelectorAll('#panel-right *')].filter((e) => e.getClientRects().length && [...e.childNodes].some((t) => t.nodeType === 3 && t.textContent.trim() === 'Card fill')).length); }
  expect.soft(fills, `★${mode} 보이는 «Card fill» 이름표 = 하나`).toBe(1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── 같은 뿌리 넷 더 + 이웃 칸(지디 판 270101 t6773 · S66·S68·S69·S170·S171) ──
 * 자리마다: 보이는 탭에서 가운데 점 맨 위 요소 = 그 칸 안(이웃 안 덮음) → 그 점 page.mouse.click → 잡힌 click 의 target = 그 칸 안(그 칸이 받음) → Escape
 *   견본 = .prop-color-swatch(없으면 input) · hex = 같은 줄의 .prop-color-hex
 * 장면: block = 단순 카드 블럭 패널(Title color·Description color 견본·hex · Design 탭) · icon = 아이콘 모드(Icon color·Icon bg 견본·hex) · card = 고른 카드(cvbsel-fit·cvbsel-scope 단추마다)
 * 끔 판: 자리가 없으면 적기만(켬 판은 [전제] 빨) */
const SW = (id) => `(() => { const i = document.getElementById('${id}'); return i ? (i.closest('.prop-color-swatch') || i) : null; })()`;
const HX = (id) => `(() => { const i = document.getElementById('${id}'); const r = i && (i.closest('.prop-color-row') || i.closest('[data-rid]')); return r ? r.querySelector('.prop-color-hex') : null; })()`;
const BTNS = (id) => `[...(document.getElementById('${id}')?.querySelectorAll('button') || [])]`;
const SPOTS = {
  block: [['Title color 견본', SW('cvb-title-color-pick')], ['Title color hex', HX('cvb-title-color-pick')], ['Description color 견본', SW('cvb-desc-color-pick')], ['Description color hex', HX('cvb-desc-color-pick')],
    ['Design 탭', `document.querySelector('#panel-right [data-rp-tab="design"]')`]],
  icon: [['Icon color 견본', SW('cvb-icon-color-pick')], ['Icon color hex', `document.getElementById('cvb-icon-color-hex') || ${HX('cvb-icon-color-pick')}`], ['Icon bg 견본', SW('cvb-iconbg-pick')], ['Icon bg hex', `document.getElementById('cvb-iconbg-hex') || ${HX('cvb-iconbg-pick')}`]],
  card: [['cvbsel-fit', BTNS('cvbsel-fit')], ['cvbsel-scope', BTNS('cvbsel-scope')]],
};
async function cardBlock(page, scene) {
  return page.evaluate(async (scene) => {
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.();
    const sec = await window.addSection(); window.selectSection(sec);
    const before = new Set(document.querySelectorAll('#canvas .canvas-block')); await window.addCanvasBlock();
    const b = [...document.querySelectorAll('#canvas .canvas-block')].find((x) => !before.has(x));
    if (scene === 'icon') { b.dataset.iconMode = 'true'; window.renderCanvas?.(b); }
    b.scrollIntoView({ block: 'center' }); window.deselectAll(); window.selectBlock?.(b.id);
    if (scene === 'card') { window.cvbCardSelect(b, [0]); window.showSimpleCardProperties(b); } else window.openPanelForBlock?.(b);
    return b.id;
  }, scene);
}
/* 자리 k 번째 요소(목록 식이면 k · 한 요소 식이면 0) 의 가운데 맨 위 요소 */
const hitOf = (page, expr, k) => page.evaluate(([expr, k]) => { const v = (0, eval)(expr); const e = Array.isArray(v) ? v[k] : (k ? null : v);
  if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y);
  return { n: Array.isArray(v) ? v.length : 1, x, y, at: t ? `${t.tagName}#${t.id}.${String(t.className).slice(0, 40)}` : null, own: !!(t && (t === e || e.contains(t))), k: (e.dataset.fit || e.dataset.scope || e.id || e.tagName) }; }, [expr, k]);
for (const [mode, on] of MODES) for (const scene of ['block', 'icon', 'card']) test(`31 켬 누름 자리 ${mode} ${scene} — 그 칸이 받음 · 이웃 안 덮음`, async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page, { overlay: famOverlay(on) });
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  expect(await page.evaluate(() => ({ ...window.dstdApply.FAMILY })), '[전제] 깃발').toEqual(Object.fromEntries(FAMS.map((f) => [f, on.includes(f)])));
  const fresh = async () => { await cardBlock(page, scene); await settle(page, scene + ' 패널');
    return page.evaluate(() => ['design', 'component'].filter((t) => !!document.querySelector(`#panel-right [data-rp-tab="${t}"]`))); };
  let tabs = await fresh();
  for (const [name, expr] of SPOTS[scene]) {
    for (let k = 0; k < 8; k++) {
      tabs = await fresh();   /* 자리마다 장면 새로(Escape·누름이 카드·블럭 고름을 풀거나 패널을 다시 그림 · 대성 잼 ①) */
      let h = null;
      for (const tb of (tabs.length ? tabs : [null])) { if (tb) await tabTo(page, tb); h = await hitOf(page, expr, k); if (h) break; }
      if (!h) { if (k === 0) { if (on.length) expect.soft(h, `[전제] ${mode} ${scene} ${name} 보임`).not.toBeNull(); else console.log(`[${mode}] ${scene} ${name} 없음(끔 적기만)`); } break; }
      expect.soft(h.own, `★${mode} ${scene} ${name}[${h.k}] 가운데 맨 위 = 그 칸(이웃 안 덮음) · 잰 ${h.at}`).toBe(true);
      /* 받음 = 누르기 앞에 그 칸에 표 달고 click 손 안에서 바로 셈(누르면 패널이 다시 그려져 칸이 떨어짐 · 손 안 eval 0 · 대성 잼 ②) */
      await page.evaluate(([expr, k]) => { document.querySelectorAll('[data-mk2-spot]').forEach((x) => x.removeAttribute('data-mk2-spot'));
        const v = (0, eval)(expr); const e = Array.isArray(v) ? v[k] : v; e.setAttribute('data-mk2-spot', '1');
        window.__hitGot = null; window.__hitH = (ev) => { if (window.__hitGot === null) { const t = ev.target; window.__hitGot = { own: !!(t && t.closest && t.closest('[data-mk2-spot]')), at: t ? `${t.tagName}#${t.id}` : null }; } };
        document.addEventListener('click', window.__hitH, true); }, [expr, k]);
      await page.mouse.click(h.x, h.y);
      const got = await page.evaluate(() => { document.removeEventListener('click', window.__hitH, true); return window.__hitGot || { own: false, at: null }; });
      expect.soft(got.own, `★${mode} ${scene} ${name}[${h.k}] 좌표 클릭 = 그 칸이 받음 · 받은 ${got.at}`).toBe(true);
      await page.keyboard.press('Escape');
      if (k + 1 >= h.n) break;
    }
  }
  if (scene === 'card') tabs = await fresh();
  /* 고른 카드 장면 = Card fill 줄 하나(S169 와 같은 단언) */
  if (scene === 'card') { let fills = 0;
    for (const tb of (tabs.length ? tabs : [null])) { if (tb) await tabTo(page, tb);
      fills += await page.evaluate(() => [...document.querySelectorAll('#panel-right *')].filter((e) => e.getClientRects().length && [...e.childNodes].some((t) => t.nodeType === 3 && t.textContent.trim() === 'Card fill')).length); }
    expect.soft(fills, `★${mode} card 보이는 «Card fill» 이름표 = 하나`).toBe(1); }
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── 덧 둘(지디 판 · 대성 잼 뒤) ──
 * ① 장면 셋 마다 보이는 색 줄 목록(있는 탭 통틀어 · .prop-color-hex 마다 «이름|견본 보임») = 같은 spec all-off 판(따로 창) 목록(f8 · 대성 잼 식)
 * ② Title·Description·Icon color 값 한 번씩 바꿈(hex 칸 12AB34 + Enter) → dataset titleColor/descColor/iconColor = #12ab34 · Title·Description 은 그려진 글 색도(탑-b · 대성 잼 · 지킴용 = A 켬도 초 기대) */
/* 색 줄 = 보이는 .prop-color-hex 마다 «이름(aria-label · 없으면 id) | 견본 보임»(id 의 -hex/-raw → -pick · 그 pick 의 .prop-color-swatch 가 있고 보이고 offsetWidth < 40 · 레이아웃 px = 유닛 Z3) — 끔 패널엔 [data-rid] 0 이라 줄 잡는 식 갈음(대성 잼) */
const colorRows = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-color-hex')].filter((h) => h.getClientRects().length).map((h) => {
  const pid = (h.id || '').replace(/-(hex|raw)$/, '-pick'), pk = pid ? document.getElementById(pid) : null, sw = pk ? (pk.closest('.prop-color-swatch') || null) : null;
  const shown = !!(sw && sw.getClientRects().length && sw.offsetWidth < 40);
  return `${h.getAttribute('aria-label') || h.id}|${shown ? '견본' : '견본 없음'}`; }));
async function colorLabels(page) { const tabs = await page.evaluate(() => ['design', 'component'].filter((t) => !!document.querySelector(`#panel-right [data-rp-tab="${t}"]`)));
  const out = []; for (const tb of (tabs.length ? tabs : [null])) { if (tb) await tabTo(page, tb); out.push(...await colorRows(page)); } return out.sort(); }
async function sceneAt(page, on, scene, withDesc = false) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page, { overlay: famOverlay(on) });
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  const id = await cardBlock(page, scene);
  /* Description color 칸 = 카드에 설명 글이 없으면 막힘(aria-disabled) → 그 장면만 카드마다 desc 글 넣음(대성 잼) */
  if (withDesc) await page.evaluate((i) => { const b = document.getElementById(i); const cs = JSON.parse(b.dataset.cards || '[]'); cs.forEach((c, k) => { if (!c.desc) c.desc = '설명' + (k + 1); }); b.dataset.cards = JSON.stringify(cs); window.renderCanvas?.(b); window.openPanelForBlock?.(b); }, id);
  await settle(page, scene + ' 패널'); return { errs, id };
}
for (const [mode, on] of MODES) for (const scene of ['block', 'icon', 'card']) test(`31 색 줄 이름표 ${mode} ${scene} = all-off 잣대`, async ({ page, browser }) => {
  let ref = null;
  if (on.length) { const rp = await browser.newPage(); try { await sceneAt(rp, [], scene); ref = await colorLabels(rp); } finally { await rp.close(); } }
  const { errs } = await sceneAt(page, on, scene);
  const got = await colorLabels(page); if (!ref) ref = got;
  expect(ref.length, `[전제] ${mode} ${scene} all-off 잣대 색 줄 수 > 0 · ${JSON.stringify(ref)}`).toBeGreaterThan(0);
  expect.soft(got, `★${mode} ${scene} 보이는 색 줄 이름표 = all-off ${JSON.stringify(ref)}`).toEqual(ref);
  expect(errs, errs.join(' | ')).toEqual([]);
});
const EDIT = [['block', 'Title color', 'cvb-title-color-pick', 'titleColor', '.cvb-card-title'], ['block', 'Description color', 'cvb-desc-color-pick', 'descColor', '.cvb-card-desc'], ['icon', 'Icon color', 'cvb-icon-color-pick', 'iconColor', null]];
for (const [mode, on] of MODES) for (const [scene, name, pick, key, drawn] of EDIT) test(`31 ${name} 값 바꿈 ${mode} — 블럭 반영`, async ({ page }) => {
  const { errs, id } = await sceneAt(page, on, scene, key === 'descColor');
  const hx = pick === 'cvb-icon-color-pick' ? `document.getElementById('cvb-icon-color-hex') || ${HX(pick)}` : HX(pick);
  let shown = false;
  const tabs = await page.evaluate(() => ['design', 'component'].filter((t) => !!document.querySelector(`#panel-right [data-rp-tab="${t}"]`)));
  for (const tb of (tabs.length ? tabs : [null])) { if (tb) await tabTo(page, tb); if (await page.evaluate((e) => { const h = (0, eval)(e); return !!h && h.getClientRects().length > 0; }, hx)) { shown = true; break; } }
  expect(shown, `[전제] ${mode} ${name} hex 칸 보임`).toBe(true);
  await page.evaluate((e) => { const h = (0, eval)(e); h.setAttribute('data-mk2-hx', '1'); }, hx);
  const l = page.locator('#panel-right [data-mk2-hx="1"]'); await l.fill('12AB34'); await l.press('Enter');
  /* 잣대(대성 잼 · 좁힘): dataset 열쇠 = #12ab34 · Title·Description 은 그려진 글(.cvb-card-title/-desc) 계산 색도 · Icon 은 이 장면에 그려진 곳 없음 = dataset 만 */
  await expect.poll(() => page.evaluate(([i, k]) => (document.getElementById(i).dataset[k] || '').toLowerCase(), [id, key]), { timeout: 5000, message: `★${mode} ${name} 12AB34 → dataset.${key}` }).toBe('#12ab34');
  if (drawn) await expect.poll(() => page.evaluate(([i, d]) => { const e = document.getElementById(i).querySelector(d); return e ? getComputedStyle(e).color : null; }, [id, drawn]), { timeout: 5000, message: `★${mode} ${name} 12AB34 → 그려진 글 ${drawn}` }).toBe('rgb(18, 171, 52)');
  expect(errs, errs.join(' | ')).toEqual([]);
});
