/* rp-409-font-default-word-f4.dom.spec.js — #409 글꼴 고르개 첫 항목 «Default (system)» → «Default» · title «Block default font»(지디 · 0.9.15 · 시험 손 f4 · 고칠 손 f9 · 바탕 train 366a5d93c · 앱 0)
 *   장면·손 = rp-font-default-en-f4(#404) 그대로 + 모달·인용
 *   R1 글 · R2 카드 · R3 모달 · R4 인용 [빨]: 목록 첫 항목(data-value "") 글 = «Default» · 그 항목 title = «Block default font» · 다른 글꼴→기본 고른 뒤 이름 칸 = «Default»(카드는 처음 이름 칸도 · 새 글·모달·인용은 처음 «Pretendard»)
 *   G1 [지킴] 글·카드: 기본 고름 = 글꼴 키 지움(data-font-family 없음 · 인라인 처음 값/빈 값) · G2 [지킴] 옛 문서 열기→저장 블럭 바이트 같음 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const DEF = 'Default', DEF_TITLE = 'Block default font';
async function add(page, fn, cls) {
  return page.evaluate(([fn, cls]) => { window.deselectAll(); const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection?.(sec); window._activeFrame = null;
    const pre = new Set(document.querySelectorAll(`#canvas ${cls}`)); (new Function(fn))(); const b = [...document.querySelectorAll(`#canvas ${cls}`)].find((e) => !pre.has(e));
    window.deselectAll(); window.selectBlock?.(b.id); b.scrollIntoView({ block: 'center' }); return b.id; }, [fn, cls]);
}
const trigOf = (page) => page.evaluate(() => { const s = document.querySelector('#panel-right'); if (!s) return null;   // 모달 Typography 는 data-sec 절 밖(unwrapSection)이라 패널 전체에서 찾음
  const t = [...s.querySelectorAll('[id$="-font-trigger"]')].find((e) => e.getClientRects().length); return t ? t.id : null; });
const fam1 = (f) => String(f || '').split(',')[0].trim().replace(/^["']|["']$/g, '').toLowerCase();
async function openList(page, trig) { const p = trig.replace(/-font-trigger$/, ''); await page.locator(`#${trig}`).click(); await raf(page);
  await page.waitForFunction((s) => document.querySelectorAll(s).length > 0, `#${p}-font-list .font-item`, { timeout: 5000 }).catch(() => {}); return p; }
async function pickOther(page, trig, opened = false) {
  const p = opened ? trig.replace(/-font-trigger$/, '') : await openList(page, trig);
  const SEL = `#${p}-font-list .font-item[data-value]:not([data-value=""]):not(.selected)`;
  const vals = await page.locator(SEL).evaluateAll((els) => els.map((e) => e.dataset.value));
  const i = vals.findIndex((v) => !/^(pretendard|system-ui|-apple-system|blinkmacsystemfont|sans-serif)$/.test(fam1(v)));
  expect(i, '[전제] 고를 다른 글꼴 있음').toBeGreaterThanOrEqual(0);
  await page.locator(SEL).nth(i).click(); await raf(page); return vals[i];
}
async function pickDefault(page, trig) { const p = await openList(page, trig); await page.locator(`#${p}-font-list .font-item[data-value=""]`).first().click(); await raf(page); }
const nameOf = (page, trig) => page.evaluate((t) => document.getElementById(t.replace(/-font-trigger$/, '-font-name'))?.textContent.trim() ?? null, trig);
const firstItem = (page, p) => page.evaluate((p) => { const e = document.querySelector(`#${p}-font-list .font-item`); return e ? { v: e.dataset.value, t: e.querySelector('.font-item-name')?.textContent.trim(), title: e.getAttribute('title') || e.querySelector('[title]:not(.font-item-pin)')?.getAttribute('title') || null } : null; }, p);
const bytes = (page, id) => page.evaluate((id) => { const b = document.getElementById(id).cloneNode(true); b.classList.remove('selected'); return b.outerHTML; }, id);
const KINDS = { text: { fn: "window.addTextBlock('body')", cls: '.text-block', draw: (id) => `#${id} [class^="tb-"]` }, card: { fn: 'window.addCanvasBlock()', cls: '.canvas-block', draw: (id) => `#${id} .cvb-card-title` },
  modal: { fn: 'window.addModalBlock()', cls: '.modal-block' }, quote: { fn: 'window.addQuoteBlock()', cls: '.quote-block' } };
async function scene(page, k) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => { document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.addSection(); });
  const id = await add(page, KINDS[k].fn, KINDS[k].cls); await raf(page); await rpTab(page, 'design'); await raf(page);
  let trig = await trigOf(page); if (!trig) { await rpTab(page, 'component'); await raf(page); trig = await trigOf(page); } expect(trig, `[전제] ${k} Typography 글꼴 고르개`).toBeTruthy();
  return { errs, id, trig };
}
const RN = { text: 1, card: 2, modal: 3, quote: 4 };
for (const k of ['text', 'card', 'modal', 'quote']) {
  test(`R${RN[k]} [빨] ${k} 글꼴 고르개 기본 = «${DEF}»`, async ({ page }) => {
    const { errs, trig } = await scene(page, k);
    const name0 = await nameOf(page, trig);
    const p = await openList(page, trig); const first = await firstItem(page, p);
    await pickOther(page, trig, true); await pickDefault(page, trig);   // 1판: Escape 뒤 다시 열기 = 목록 안 보임 → 연 김에 고름
    const name1 = await nameOf(page, trig);
    /* 2판: 새 글 블럭 이름 칸 처음 = «Pretendard»(인라인 박힘) → 처음 이름 칸은 카드만 잼 */
    expect({ name0: k === 'card' ? name0 : DEF, first, name1 }   /* 2판: 새 글·모달·인용 이름 칸 처음 = «Pretendard»(인라인 박힘) → 처음 이름 칸은 카드만 */
      , `${k} 글꼴 기본 글`).toEqual({ name0: DEF, first: { v: '', t: DEF, title: DEF_TITLE }, name1: DEF });
    expect(errs).toEqual([]);
  });
  if (k === 'text' || k === 'card') test(`G1 [지킴] ${k} 다른 글꼴 → 기본 고름 = 블럭 바이트·그림 처음과 같음`, async ({ page }) => {
    const { errs, id, trig } = await scene(page, k);
    const b0 = await bytes(page, id), i0 = await page.evaluate((s) => document.querySelector(s).style.fontFamily, KINDS[k].draw(id));
    const v = await pickOther(page, trig);
    expect(await bytes(page, id), `[전제] 다른 글꼴(${v}) 고르면 바이트 바뀜`).not.toBe(b0);
    await pickDefault(page, trig);
    /* 1판: 새 글 블럭은 처음에 인라인 'Pretendard' 가 박혀 있어 «처음 바이트와 같음» 은 맞는 자가 아님 → «키 지움» = 블럭 글꼴 덮음 0(인라인 font-family 빈 값 · data-font-family 없음) */
    const r = await page.evaluate(([id, s]) => { const b = document.getElementById(id), e = document.querySelector(s); return { inline: e.style.fontFamily, ds: b.dataset.fontFamily ?? null }; }, [id, KINDS[k].draw(id)]);
    /* 2판: 카드는 제 기본 쌓음으로 돌아감(인라인 = 처음 값) · 글은 빈 값 → «처음 값 또는 빈 값» + data-font-family 없음 */
    expect({ ...r, inline: [i0, ''].includes(r.inline) ? 'base' : r.inline }, `${k} 기본 고름 = 글꼴 키 지움(처음 인라인 ${i0})`).toEqual({ inline: 'base', ds: null });
    expect(errs).toEqual([]);
  });
  if (k === 'text' || k === 'card') test(`G2 [지킴] ${k} 옛 문서(글꼴 키 없음) 저장 → 열기 → 저장 = 블럭 바이트 같음`, async ({ page }) => {
    const { errs, id } = await scene(page, k);
    const same = await page.evaluate(async (id) => { const blk = (html) => { const d = document.createElement('div'); d.innerHTML = html; const e = d.querySelector('#' + id); if (!e) return null; e.classList.remove('selected'); return e.outerHTML; };
      const pa = JSON.parse(window.serializeProject()), a = blk(pa.pages[0].canvas);
      document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(pa); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const b = blk(JSON.parse(window.serializeProject()).pages[0].canvas); return a && b ? (a === b || `${a.length}/${b.length}`) : 'none'; }, id);
    expect(same, `${k} 옛 문서 열기→저장 바이트`).toBe(true);
    expect(errs).toEqual([]);
  });
}
