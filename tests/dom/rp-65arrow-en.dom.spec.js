/* rp-65arrow-en.dom.spec.js — 65 화살표 title 영어(켬만) 빨 시험(grade · 261230 · 판정 f8 · 고친 이 f7 · A = 3e954b8f9).
 * 근거 = 대성 낱말 shell-title-words-ds.md 07731be1 «덧 — 65 화살표» + 이 시험 A 덤프. ⛔ f7 가지·커밋·diff 안 읽음.
 * 장면 = 부팅 → 깃발 → addStickerBlock({shape:'arrow'}) → 진짜 클릭 → 패널(접힘 다 폄). s0 = 켬·끔 · hand = 꼴 «손그림» 단추 진짜 클릭(다시 섞기 단추가 서는 꼴) · nohead = 머리 «머리 없음» 진짜 클릭.
 * 잼 = #panel-right 보이는 요소 제 글·title·aria-label·placeholder + select 고른 값·option. 남는 것 = EN_OUT/<장면>.json.
 * EN_CHECK=1 = fixtures/rp-65arrow-en/EXPECT-65arrow-en-261230.md 로 판정(K 남음·E 없음 · s0 끔 = EN_A_DIR 의 A 와 (종류,글) 모둠 같음). */
const { test, expect } = require('@playwright/test');
const fs = require('fs'); const path = require('path');
const { bootApp } = require('./_root-harness.js');
const OUT = process.env.EN_OUT || null;
const CHK = process.env.EN_CHECK === '1' ? require('./_en-check.js') : null;
const EXP = CHK ? CHK.loadExpect(path.join(__dirname, 'fixtures/rp-65arrow-en/EXPECT-65arrow-en-261230.md')) : null;
const put = (name, v) => { if (OUT) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, name + '.json'), JSON.stringify(v, null, 1)); } };
const judge = (name, v) => { if (!CHK) return; expect.soft(CHK.check(name, v, EXP, process.env.EN_A_DIR || null), `${name} 기대 어긋남`).toEqual([]); };
async function setFlags(page, v) { await page.evaluate((v) => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = v; }); }, v); }
async function tab(page, t) {
  const x = page.locator('button.panel-tab[role=tab]', { hasText: new RegExp('^' + t + '$') }).first();
  if (!(await x.count()) || !(await x.isVisible())) return false;
  if ((await x.getAttribute('aria-selected')) !== 'true') { await x.click(); await page.waitForFunction((t) => [...document.querySelectorAll('button.panel-tab[role=tab]')].some((b) => b.textContent.trim() === t && b.getAttribute('aria-selected') === 'true'), t); }
  return true;
}
async function expand(page) { for (let k = 0; k < 6; k++) { const bs = page.locator('#panel-right [data-fold-for][aria-expanded="false"]:visible, #panel-right .ui-fold[aria-expanded="false"]:visible'); if (!(await bs.count())) return; await bs.first().click({ timeout: 2000 }).catch(() => {}); } }
const collect = (page) => page.evaluate(() => {
  const vis = (e) => e.getClientRects().length > 0 && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden';
  const out = [];
  document.getElementById('panel-right').querySelectorAll('*').forEach((e) => {
    if (!vis(e)) return;
    const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    if (own) out.push(['text', own, 0]); if (e.title) out.push(['title', e.title, 0]);
    const a = e.getAttribute('aria-label'); if (a) out.push(['aria', a, 0]); if (e.placeholder) out.push(['placeholder', e.placeholder, 0]);
    if (e.tagName === 'SELECT') { const so = e.options[e.selectedIndex]; if (so) out.push(['selected', so.textContent.trim(), 0]); [...e.options].forEach((o) => out.push(['option', o.textContent.trim(), 0])); }
  });
  return out;
});
const both = async (page) => { const r = {}; for (const t of ['Design', 'Component']) r[t] = (await tab(page, t)) ? (await expand(page), await collect(page)) : null; return r; };
const head = (page) => page.evaluate(() => document.querySelector('#panel-right .prop-block-label')?.textContent.trim().replace(/\s+/g, ' ').slice(0, 80) || null);
async function addArrow(page) {
  return page.evaluate(async () => { window.deselectAll(); const s = await window.addSection(); window.deselectAll(); window.selectSection(s);
    const b0 = new Set(document.querySelectorAll('#canvas [id]')); await window.addStickerBlock({ shape: 'arrow' }); await new Promise((z) => setTimeout(z, 800));
    const bl = [...document.querySelectorAll('#canvas [id]')].filter((e) => !b0.has(e) && /-block\b/.test(e.className)); const top = bl.find((e) => !bl.some((o) => o !== e && o.contains(e))) || bl[0];
    window.deselectAll(); return top ? top.id : null; });
}
/* 패널 다 섬 = #panel-right html 이 100ms 사이 두 번 같음(고정 창 대신 조건 · 유닛 가드 W3 · 지디 판) */
async function settle(page) { let prev = null; await expect.poll(async () => { const h = await page.evaluate(() => document.querySelector('#panel-right')?.innerHTML ?? ''); const same = h === prev; prev = h; return same; }, { intervals: [100], timeout: 10000 }).toBe(true); }
async function pick(page, id) {
  await page.evaluate(() => window.deselectAll()); const bb = await page.locator('#' + id).boundingBox();
  await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-block-label')); await settle(page);
}
async function clickTitle(page, re) {   // 두 탭에서 title 이 re 인 보이는 단추 진짜 클릭
  for (const t of ['Design', 'Component']) { if (!(await tab(page, t))) continue; await expand(page);
    const n = await page.evaluate((src) => { const re = new RegExp(src); const el = [...document.querySelectorAll('#panel-right [title]')].find((e) => re.test(e.title) && e.getBoundingClientRect().width > 0); if (el) { el.dataset.qaHit = '1'; return 1; } return 0; }, re.source);
    if (n) { await page.locator('[data-qa-hit="1"]').click(); await page.evaluate(() => document.querySelector('[data-qa-hit]')?.removeAttribute('data-qa-hit')); await settle(page); return true; } }
  return false;
}
test('65-s0 켬·끔 첫 장면', async ({ page }) => {
  test.setTimeout(90000); const errs = await bootApp(page); await page.setViewportSize({ width: 1440, height: 1600 });
  const id = await addArrow(page); expect(id, '화살표 블럭 안 생김').toBeTruthy();
  const r = { id, errs };
  for (const flag of [true, false]) { const k = flag ? 'on' : 'off'; await setFlags(page, flag); await pick(page, id); r[k] = { head: await head(page), ...(await both(page)) }; }
  put('65-s0', r); judge('65-s0', r);
  expect(r.on.head, '켬 패널 머리 없음(장면 안 섬)').toBeTruthy();
});
for (const [sc, re] of [['65-hand', /^(손그림|Hand-drawn)$/], ['65-nohead', /^(머리 없음|No head)$/]]) test(`${sc} 상태 덤프(켬)`, async ({ page }) => {
  test.setTimeout(90000); const errs = await bootApp(page); await page.setViewportSize({ width: 1440, height: 1600 });
  await setFlags(page, true); const id = await addArrow(page); expect(id).toBeTruthy(); await pick(page, id);
  const hit = await clickTitle(page, re);
  const r = { sc, id, errs, hit, head: await head(page), ...(await both(page)) };
  put(sc, r); judge(sc, r);
  expect(hit, `${sc} 단추 못 찾음(장면 안 섬)`).toBe(true);
});
