/* tpl-block-insert-355.dom.spec.js — 355 TEMPLATE-BROWSER-BLOCK-INSERT-LABEL-01(시트 · 미카사 59판 곁 · 지디 · 탑)
 *   B1 블럭 템플릿 카드 고름 → 넣기 단추 글 «+ 블럭 추가»(지금 «+ 섹션 추가»)
 *   B2 [지킴] 섹션 템플릿 카드 고름 → «+ 섹션 추가» 그대로
 *   B3 블럭 카드 더블클릭 = 넣기(그 블럭이 캔버스에 하나 늚 · 브라우저 닫힘)
 *   B4 [지킴] 섹션 카드 더블클릭 = 지금처럼 고르기만(섹션 수 그대로 · 브라우저 열림) — 섹션 템플릿 길 바뀜 0
 *      (앱 7d6e7b9eb 엔 카드 더블클릭 손이 «어느 종류에도» 없다 — 섹션은 Enter·단추·끌기로 넣는다)
 * 장면 = tpl-section-replace 와 같은 electronAPI 더블 둘(saveTemplateCanvas · loadTemplateCanvas) · 템플릿 = 앱의 제 문(saveAsTemplate · saveBlockAsTemplate)
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/tpl-block-insert-355.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  await page.waitForFunction(() => typeof window.addSection === 'function' && typeof window.saveBlockAsTemplate === 'function', null, { timeout: 20000 });
  const r = await page.evaluate(async () => {
    const store = new Map(), base = window.electronAPI;
    window.electronAPI = new Proxy({}, { get: (t, k) => {
      if (k === 'saveTemplateCanvas') return async (id, html) => { store.set(id, html); return { ok: true }; };
      if (k === 'loadTemplateCanvas') return async (id) => store.get(id) ?? null;
      return base[k];
    } });
    window.addSection({ skipDefaultBlock: true });
    const sec = document.querySelector('#canvas .section-block'); window.selectSection(sec);
    window.addTextBlock('body');
    const tb = sec.querySelector('.text-block'); if (!tb) return { ok: false, why: '글 블럭 없음' };
    tb.dataset.tplMark = 'BLK355';
    await window.saveBlockAsTemplate(tb, '355-블럭', 'QA', '');
    sec.dataset.tplMark = 'SEC355';
    await window.saveAsTemplate(sec, '355-섹션', 'QA', 'demo', [], 'section');
    const list = window.loadTemplates();
    const b = list.find((t) => t.name === '355-블럭'), s = list.find((t) => t.name === '355-섹션');
    if (!b || !s) return { ok: false, why: '템플릿 명부에 없음' };
    window.deselectAll?.(); window.selectSection(sec);
    return { ok: true, blk: b.id, blkType: b.type, sec: s.id, secType: s.type };
  });
  return { errs, ...r };
}
const openBrowser = async (page) => {
  await page.keyboard.press('Meta+t');
  await page.waitForFunction(() => { const p = document.getElementById('tpl-browser'); return p && getComputedStyle(p).display === 'flex'; }, null, { timeout: 5000 });
};
const state = (page) => page.evaluate(() => ({
  label: document.getElementById('tpl-browser-insert-btn')?.textContent.trim(),
  blk: document.querySelectorAll('#canvas [data-tpl-mark="BLK355"]').length,
  secs: document.querySelectorAll('#canvas .section-block').length,
  open: getComputedStyle(document.getElementById('tpl-browser')).display === 'flex' && document.getElementById('tpl-browser').classList.contains('open'),   // 열림 = tpl-sort-depth2 꼴(display flex + open)
}));

test('B1 블럭 카드 고름 → «+ 블럭 추가»', async ({ page }) => {
  const s = await scene(page);
  expect(s.ok, s.why || '').toBe(true);
  expect(s.blkType, '[전제] 블럭 템플릿 type').toBe('block');
  await openBrowser(page);
  await page.click(`.tb-card[data-tpl-id="${s.blk}"]`, { timeout: 5000 });
  expect((await state(page)).label).toBe('+ 블럭 추가');
  expect(s.errs).toEqual([]);
});

test('B2 [지킴] 섹션 카드 고름 → «+ 섹션 추가» 그대로 · 블럭 고른 뒤 섹션 고르면 되돌아옴', async ({ page }) => {
  const s = await scene(page);
  expect(s.ok, s.why || '').toBe(true);
  await openBrowser(page);
  await page.click(`.tb-card[data-tpl-id="${s.sec}"]`, { timeout: 5000 });
  expect((await state(page)).label).toBe('+ 섹션 추가');
  await page.click(`.tb-card[data-tpl-id="${s.blk}"]`, { timeout: 5000 });
  await page.click(`.tb-card[data-tpl-id="${s.sec}"]`, { timeout: 5000 });
  expect((await state(page)).label).toBe('+ 섹션 추가');
  expect(s.errs).toEqual([]);
});

test('B3 블럭 카드 더블클릭 = 넣기(그 블럭 +1 · 브라우저 닫힘)', async ({ page }) => {
  const s = await scene(page);
  expect(s.ok, s.why || '').toBe(true);
  await openBrowser(page);
  const before = await state(page);
  await page.dblclick(`.tb-card[data-tpl-id="${s.blk}"]`, { timeout: 5000 });
  await page.waitForFunction((n) => document.querySelectorAll('#canvas [data-tpl-mark="BLK355"]').length > n, before.blk, { timeout: 9000 }).catch(() => {});
  /* 닫기 = open 클래스 걷고 → 사라짐 전이 끝에 display none(closeTemplateBrowser 두 걸음) ⇒ 닫힘 끝을 기다림(tpl-sort-depth2:174 꼴 · 수지맥 1판 = 전이 중 읽어 open=true) */
  await page.waitForFunction(() => { const p = document.getElementById('tpl-browser'); return !p.classList.contains('open') && getComputedStyle(p).display === 'none'; }, null, { timeout: 5000 }).catch(() => {});
  const after = await state(page);
  expect({ blk: after.blk - before.blk, secs: after.secs - before.secs, open: after.open }).toEqual({ blk: 1, secs: 0, open: false });
  expect(s.errs).toEqual([]);
});

test('B4 [지킴] 섹션 카드 더블클릭 = 고르기만(섹션 수 그대로 · 열림) — 섹션 길 바뀜 0', async ({ page }) => {
  const s = await scene(page);
  expect(s.ok, s.why || '').toBe(true);
  await openBrowser(page);
  const before = await state(page);
  await page.dblclick(`.tb-card[data-tpl-id="${s.sec}"]`, { timeout: 5000 });
  await page.waitForFunction((n) => document.querySelectorAll('#canvas .section-block').length !== n, before.secs, { timeout: 2000 }).catch(() => {});   // 바뀌면 곧 잡힘 · 안 바뀌는 게 기대
  const after = await state(page);
  expect({ secs: after.secs - before.secs, open: after.open, selected: await page.evaluate(() => window.__tplNavState?.().selected ?? null) }).toEqual({ secs: 0, open: true, selected: s.sec });
  expect(s.errs).toEqual([]);
});
