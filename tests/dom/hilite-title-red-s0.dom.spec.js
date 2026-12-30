// 형광펜 title 켬 영어 — 빨 시험 (s0pos · 261230 · 지디 배정 ② · 쓴 이 f3 · 판정 f8)
// 기대 먼저 = tests/dom/fixtures/hilite/EXPECT-hilite-title-s0pos-261230.md (md5 = EXP_MD5) · 영어 = 대성 frame-k-scope-ans-ds.md 5aba53ab
// 잴 것 = #panel-right 안 title 속성(두 탭 · 접힘 폄) · EN = 영어 글자째 · KO = «형광펜» 앞머리 · 앱 js/css 안 읽음
// 돌림: GD1001_ROOT=<A|B 나무> npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/hilite-title-red-s0.dom.spec.js --retries=0 --workers=1
//   HL_MODE=D HL_OUT=<폴더> = 덤프만(끔 고정본 뜨기 · 단언 0)
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const { bootApp, ROOT } = require('./_root-harness.js');

const EN = 'Highlight (as wide as the text — or just the selected text)';
const KO_HEAD = '형광펜';
const FX = path.join(__dirname, 'fixtures/hilite');
const EXP = path.join(FX, 'EXPECT-hilite-title-s0pos-261230.md');
const EXP_MD5 = 'b3af0c89';
const OFF = path.join(FX, 'off-3e954b8f9.json');
const MODE = process.env.HL_MODE || 'T';
const OUT = process.env.HL_OUT || '';

/* 묶음 = apply.js FAMILY_SEL(글로 읽음 · _u403-S3 꼴) — text-block 든 묶음 / 안 든 남 묶음 고르기에만 씀 */
const famSrc = fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').match(/export const FAMILY_SEL = (\{[\s\S]*?\n\});/);
const FAMILY_SEL = famSrc ? vm.runInNewContext(`(${famSrc[1]})`) : {};
const hasText = (f) => [].concat(FAMILY_SEL[f] || []).join(' ').includes('.text-block');
const offOverlay = () => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/: true/g, ': false'))]]);

const stable = (page) => page.waitForFunction(() => new Promise((res) => requestAnimationFrame(() => { const a = document.getElementById('panel-right').innerHTML; requestAnimationFrame(() => res(a === document.getElementById('panel-right').innerHTML)); })), null, { timeout: 30000 });
const tab = (page, t) => page.evaluate((x) => { const b = document.querySelector(`#panel-right .prop-panel-tabs [data-rp-tab="${x}"]`); if (!b || b.disabled) return false; if (b.getAttribute('aria-selected') !== 'true') b.click(); return b.getAttribute('aria-selected') === 'true'; }, t);
const unfold = (page) => page.evaluate(() => { let n = 0; for (const s of document.querySelectorAll('#panel-right .panel-body .prop-section[data-sec]'))
  for (const b of s.querySelectorAll('[data-fold-for][aria-expanded="false"]')) { if (b.closest('.prop-section') !== s) continue; b.click(); n++; } return n; });

/* 장면: 깃발 꼴(on = 켤 묶음 이름 목록 · null = 다 끔 부팅) → 섹션 + 본문 글 블럭 → 패널 → 두 탭 */
async function scene(page, on) {
  await page.setViewportSize({ width: 1600, height: 1400 });
  const errs = on === null ? await bootApp(page, { overlay: offOverlay() }) : await bootApp(page);
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  if (on !== null) {
    const famKeys = await page.evaluate(() => Object.keys(window.dstdApply.FAMILY));
    expect(on.filter((k) => !famKeys.includes(k)), `[전제] 고른 묶음이 FAMILY 에 있음 · FAMILY ${famKeys.join(',')}`).toEqual([]);
    await page.evaluate((keys) => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = keys.includes(k); }); }, on);
  }
  const id = await page.evaluate(async () => {
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.();
    await window.addSection(); window.selectSection([...document.querySelectorAll('#canvas .section-block')].pop());
    const before = new Set(document.querySelectorAll('#canvas .text-block'));
    await window.addTextBlock('body');
    const b = [...document.querySelectorAll('#canvas .text-block')].find((e) => !before.has(e));
    if (b) window.openPanelForBlock(b);
    return b ? b.id : null;
  });
  expect(id, '[전제] 글 블럭 지음').toBeTruthy();
  await expect.poll(() => page.evaluate((i) => document.getElementById('panel-right').innerHTML.includes(i), id), { message: '[전제] 패널 = 그 블럭' }).toBe(true);
  await stable(page);
  const r = { titles: [], secs: {} };
  for (const t of ['design', 'component']) {
    if (!(await tab(page, t))) continue;
    await stable(page); if (await unfold(page)) await stable(page);
    const m = await page.evaluate(({ head, i }) => {
      const P = document.getElementById('panel-right');
      const titles = [...P.querySelectorAll('[title]')].map((e) => e.getAttribute('title'));
      const hit = [...P.querySelectorAll('[title]')].find((e) => e.getAttribute('title').startsWith(head));
      const sec = hit?.closest('.prop-section');
      return { titles, sec: sec ? sec.outerHTML.split(i).join('«ID»') : null };
    }, { head: KO_HEAD, i: id });
    r.titles.push(...m.titles); r.secs[t] = m.sec;
  }
  const count = { EN: r.titles.filter((x) => x === EN).length, KO: r.titles.filter((x) => x.startsWith(KO_HEAD)).length };
  expect(count.EN + count.KO, `[전제] 형광펜 자리가 패널에 있음(없으면 장면 못 세움) · ${JSON.stringify(count)}`).toBeGreaterThan(0);
  return { errs, id, count, secs: r.secs };
}

const famText = () => Object.keys(FAMILY_SEL).find(hasText);
const famOther = () => (FAMILY_SEL.card && !hasText('card') ? 'card' : Object.keys(FAMILY_SEL).find((f) => !hasText(f)));

if (MODE !== 'D') test('E0 기대 고정 — EXPECT md5', () => {
  expect(crypto.createHash('md5').update(fs.readFileSync(EXP)).digest('hex').slice(0, 8)).toBe(EXP_MD5);
});

test('R0 양성 대조 — 심은 «형광펜 탐침» title 을 KO 셈이 잡음', async ({ page }) => {
  await scene(page, Object.keys(FAMILY_SEL));
  // 같은 DOM 에서 심기 앞·뒤를 셈(장면 셈은 두 탭 합이라 견줄 수 없음 · D 판 3≠2 = 이 자 탓 · 결과 본 뒤 고침)
  const n = await page.evaluate((h) => { const c = () => [...document.querySelectorAll('#panel-right [title]')].filter((e) => e.getAttribute('title').startsWith(h)).length;
    const a = c(); const s = document.createElement('span'); s.title = h + ' 탐침'; document.getElementById('panel-right').appendChild(s); return [a, c()]; }, KO_HEAD);
  expect(n[1]).toBe(n[0] + 1);
});

for (const [name, on, tag] of [['H-all', () => Object.keys(FAMILY_SEL), ''], ['H-text ⓐ', () => [famText()], ''], ['H-other ⓑ', () => [famOther()], ' [판정 any]']]) {
  test(`${name} 켬 — 형광펜 title 영어 · 한글 0${tag}`, async ({ page }) => {
    const keys = on();
    expect(keys.length > 0 && keys.every(Boolean), `[전제] 묶음 고름 ${JSON.stringify(keys)}`).toBe(true);
    if (name.startsWith('H-other')) expect(hasText(keys[0]), `[전제] ${keys[0]} = text-block 없는 묶음`).toBe(false);
    const S = await scene(page, keys);
    if (MODE === 'D') { if (OUT) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, `${name.split(' ')[0]}.json`), JSON.stringify({ keys, ...S }, null, 1)); } return; }
    expect(S.count.KO, `★켬 ${keys.join(',')} 한글 형광펜 title 남음 · ${JSON.stringify(S.count)}`).toBe(0);
    expect(S.count.EN, `★켬 ${keys.join(',')} 영어 형광펜 title 없음 · ${JSON.stringify(S.count)}`).toBeGreaterThan(0);
    expect(S.errs, S.errs.join(' | ')).toEqual([]);
  });
}

test('H-off ⓒ 다 끔 — 옛 한글 그대로 · 영어 0 · 형광펜 절 바이트 = A 고정본', async ({ page }) => {
  const S = await scene(page, null);
  if (MODE === 'D') { if (OUT) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, 'off.json'), JSON.stringify(S.secs)); fs.writeFileSync(path.join(OUT, 'H-off.json'), JSON.stringify(S, null, 1)); } return; }
  expect(S.count.EN, `★끔 영어 샘 · ${JSON.stringify(S.count)}`).toBe(0);
  expect(S.count.KO, `★끔 옛 한글 없음 · ${JSON.stringify(S.count)}`).toBeGreaterThan(0);
  const want = JSON.parse(fs.readFileSync(OFF, 'utf8'));
  const diff = Object.keys(want).filter((t) => S.secs[t] !== want[t]).map((t) => {
    const g = S.secs[t] ?? '', w = want[t] ?? ''; let i = 0; while (i < g.length && i < w.length && g[i] === w[i]) i++;
    return `${t} 첫 다른 자리 ${i} got ${JSON.stringify(g.slice(Math.max(0, i - 60), i + 60))} want ${JSON.stringify(w.slice(Math.max(0, i - 60), i + 60))}`; });
  expect(diff, '끔 형광펜 절 바이트 다름').toEqual([]);
  expect(S.errs, S.errs.join(' | ')).toEqual([]);
});
