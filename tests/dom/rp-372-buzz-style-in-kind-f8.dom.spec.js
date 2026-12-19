/* rp-372-buzz-style-in-kind-f8 — #372 버즈 Style 고르개 자리 옮김(탑 261219 · 빨 손 f8 · 고칠 손 f7 · 앱 0 · 바탕 train 0e791298c)
 *   근거: 골든 39 kindRow 단언(#bzf-style = kind(Type 띠) 안 · 지디 ⓒ2 261217 «새 줄 몫» · 대성) · 지금 = Buzz special 절 안(prop-frame-buzz.js:119 kindSelectRowHTML)
 *   K1 ★ 39 버즈 고름 → #bzf-style = Component kind 절(.prop-section[data-sec="kind"]) 안 · 그 절 «맨 위»(보이는 첫 입력칸)
 *   K2 ★ Buzz special 절(data-sec="special" · 제목 Buzz) 안 #bzf-style 0 · 패널 통틀어 하나
 *   K3 [지킴] 값 바꿈(진짜 select) = frame data-buzz-style 바뀜 · ⌘Z = 앞 값 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_golden0915.js');
const f2 = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const where = (page) => page.evaluate(() => {
  const all = [...document.querySelectorAll('#panel-right #bzf-style')], s = all[0], sec = s?.closest('.prop-section[data-sec]');
  const title = (x) => x?.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim() || '';
  const kind = document.querySelector('#panel-right .prop-section[data-sec="kind"]');
  const vis = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const first = kind ? [...kind.querySelectorAll('select, input, button, [role="radio"], [role="tab"]')].filter((e) => vis(e) && !e.closest('.prop-sec-head')).shift() : null;
  const buzz = [...document.querySelectorAll('#panel-right .prop-section[data-sec="special"]')].find((x) => title(x) === 'Buzz');
  return { n: all.length, sec: sec ? sec.dataset.sec + (sec.dataset.sec === 'special' ? ':' + title(sec) : '') : null, kindFirst: first ? (first.id || first.tagName) : null, inBuzz: buzz ? buzz.querySelectorAll('#bzf-style').length : null, hasKind: !!kind };
});

test('K1 ★#372 39 버즈 = #bzf-style 이 Component kind 절 맨 위', async ({ page }) => {
  const errs = await openBlock(page, 'addBuzzBlock()', 'frame-block');
  await f2(page);
  const w = await where(page);
  expect(w.n, `[전제] #bzf-style 있음 ${JSON.stringify(w)}`).toBeGreaterThan(0);
  expect({ sec: w.sec, kindFirst: w.kindFirst }, `★#372 Style 고르개 = kind 절 · 그 절 첫 칸 ${JSON.stringify(w)}`).toEqual({ sec: 'kind', kindFirst: 'bzf-style' });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('K2 ★#372 Buzz special 절 안 #bzf-style 0 · 패널 통틀어 하나', async ({ page }) => {
  const errs = await openBlock(page, 'addBuzzBlock()', 'frame-block');
  await f2(page);
  const w = await where(page);
  expect({ n: w.n, inBuzz: w.inBuzz ?? 0 }, `★#372 Buzz 절엔 없고 하나만 ${JSON.stringify(w)}`).toEqual({ n: 1, inBuzz: 0 });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('K3 [지킴] Style 바꿈 = data-buzz-style 바뀜 · ⌘Z = 앞 값', async ({ page }) => {
  const errs = await openBlock(page, 'addBuzzBlock()', 'frame-block');
  await f2(page);
  const st = () => page.evaluate(() => window.__gT?.dataset.buzzStyle ?? null);
  const fid = await page.evaluate(() => { const f = window.__gT; if (!f.id) f.id = 'bz372'; return f.id; });
  const before = await st();
  const opts = await page.evaluate(() => [...document.querySelectorAll('#panel-right #bzf-style option')].map((o) => o.value).filter(Boolean));
  const to = opts.find((v) => v !== before);
  expect(to, `[전제] 다른 Style 값 있음 ${JSON.stringify(opts)} · 지금 ${before}`).toBeTruthy();
  await page.locator('#panel-right #bzf-style').scrollIntoViewIfNeeded();
  await page.selectOption('#panel-right #bzf-style', to); await f2(page);
  expect(await st(), `Style ${to} → data-buzz-style`).toBe(to);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z'); await f2(page);
  expect(await page.evaluate((id) => document.getElementById(id)?.dataset.buzzStyle ?? null, fid), `⌘Z = 앞 값 ${before}`).toBe(before);
  expect(errs, errs.join(' | ')).toEqual([]);
});
