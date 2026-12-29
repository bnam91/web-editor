/* card31-imgbg 빨 시험(f3 · 안 본 손 · 지디 261229) — 31 단순 카드 Layout «Image background» 줄
 * 근거 = grade-in/g1-card31-imgbg.md(29fc25ac) 시험 장면 1~5 + grade-in/g4-card31-imgbg-label.md(33acbba6) + 8896091fe 런타임 DOM 만
 * ⛔ 안 봄: 고친 앱(7bed845d8 · 0.9.16_card31-imgbg) · b-빨 시험(996ea7f8f · tp/0916-card31-imgbg-t)
 * 털어놓음: 짓기 전 8896 앱 js grep 두 번(prop-simple-card.js · bridge/card.js · 바탕만) — 시험의 요소·값은 다 8896 런타임 DOM 에서 다시 잼(헤드리스 잼 261229)
 * 요소 고르기(8896 런타임): 줄 = 글 «Image background» 인 .ui-check-label 이 든 [data-rid](켬) / .prop-row(끔) · 색 칸 = 그 줄 .prop-color-swatch · ✕ = 그 줄 aria-label «Clear image background color» 단추
 *   넘침 자르는 요소 = .ui-check-label 자신(overflow hidden · ellipsis · 8896 켬 scrollW 92 / clientW 70) → 라벨부터 줄까지 overflow≠visible 인 것 다 scrollW ≤ clientW
 * 8896 에서 빨 = 장면 1(색 칸 = 끝 칸) · 2(✕ = end2 칸) · 3(라벨 잘림) · 초 = 2 의 진짜 클릭 지움(양성) · 4 · 5
 * 고정 대기 0(조건 기다림) · 앱 ⌘C/V/X/D 0 · 기대값 = G1 글 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock, tab } = require('./_u403-S3.js');

const LAB = 'Image background', CLR = 'Clear image background color';
const steady = (page) => page.waitForFunction(() => { const h = document.getElementById('panel-right').innerHTML; const same = window.__igLast === h; window.__igLast = h; return same; }, null, { polling: 'raf', timeout: 15000 });
/* 줄 재기(브라우저) — 켬 = [data-rid] 줄 · 끔 = .prop-row */
const ROW = `(() => { const P = document.getElementById('panel-right'); const lab = [...P.querySelectorAll('.ui-check-label')].find((e) => e.textContent.trim() === ${JSON.stringify(LAB)} && e.getClientRects().length);
  if (!lab) return null; const row = lab.closest('[data-rid]') || lab.closest('.prop-row');
  const box = (e) => { if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return { w: +r.width.toFixed(1), h: +r.height.toFixed(1), l: +r.left.toFixed(1), t: +r.top.toFixed(1), r: +r.right.toFixed(1), b: +r.bottom.toFixed(1) }; };
  const sw = row.querySelector('.prop-color-swatch'), x = [...row.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === ${JSON.stringify(CLR)});
  const clip = []; for (let p = lab; p && p !== row.parentElement; p = p.parentElement) { if (getComputedStyle(p).overflowX !== 'visible' && p.scrollWidth > p.clientWidth) clip.push({ el: p.tagName.toLowerCase() + (p.className ? '.' + String(p.className).split(' ')[0] : ''), sw: p.scrollWidth, cw: p.clientWidth }); }
  const sample = [...P.querySelectorAll('.prop-std .slot[data-k$=":end2"] button')].find((b) => b !== x && b.getClientRects().length);
  return { std: !!lab.closest('.prop-std'), rid: row.dataset.rid || null, swK: sw?.closest('.slot')?.dataset.k || null, xK: x?.closest('.slot')?.dataset.k || null, sw: box(sw), x: box(x), lab: { sw: lab.scrollWidth, cw: lab.clientWidth }, clip, sample: box(sample),
    bg: window.__u3T?.dataset.imgBg || '', mode: window.__u3T?.dataset.labelPos || 'separate', stdDoc: P.querySelectorAll('[data-std-doc]').length }; })()`;
const row = (page) => page.evaluate((e) => (0, eval)(e), ROW);
/* ✕ 를 화면 안으로(패널 스크롤 · 8896 런타임 ✕ top 744~819 = 창 밖) → 다시 잼 · 고정 대기 0 */
const showX = async (page) => { await page.evaluate((a) => { const x = [...document.querySelectorAll('#panel-right button')].find((b) => b.getAttribute('aria-label') === a); x?.scrollIntoView({ block: 'center', inline: 'center' }); }, CLR); await steady(page); return row(page); };
const note = (n, v) => test.info().annotations.push({ type: n, description: JSON.stringify(v) });

async function open31(page, mode) {
  await boot(page);
  const t = await openBlock(page, '31');
  await tab(page, 'design'); await steady(page);
  if (mode !== 'separate') {   /* 모드 단추 = 8896 런타임 data-mode(separate · overlay · hide) · 사람 누름과 같은 click */
    await page.evaluate((m) => document.querySelector(`#panel-right button[data-mode="${m}"]`).click(), mode);
    await page.waitForFunction(() => (window.__u3T?.dataset.labelPos || '').startsWith('overlay'), null, { timeout: 10000 });
    await steady(page);
  }
  const r = await row(page);
  if (!r) throw new Error(`[전제] 31(${t}) ${mode}: «${LAB}» 줄 없음`);
  return r;
}
async function setColor(page) {   /* 색 넣음 = 줄 색 칸 input[type=color] 값 + input·change(사람 고르개가 내는 사건) · 그 뒤 ✕ 나타남을 기다림 */
  await page.evaluate((e) => { const P = document.getElementById('panel-right'); const lab = [...P.querySelectorAll('.ui-check-label')].find((x) => x.textContent.trim() === 'Image background'); const i = (lab.closest('[data-rid]') || lab.closest('.prop-row')).querySelector('.prop-color-swatch input[type=color]'); i.value = '#ff0000'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, null);
  await page.waitForFunction(() => window.__u3T?.dataset.imgBg === '#ff0000', null, { timeout: 10000 });
  await steady(page);
  return row(page);
}

for (const mode of ['separate', 'overlay']) {
  test(`① 31 ${mode} · 색 없음: ✕ 안 보임 · 색 칸 = 끝 칸(:end)`, async ({ page }) => {
    const r = await open31(page, mode); note('잼', r);
    expect(r.std, '[전제] 켬 = 표준 줄').toBe(true);
    expect(r.x, `✕ 안 보임(색 없음) — 값 ${JSON.stringify(r.x)}`).toBeNull();
    expect(r.swK, `색 칸 = 줄 끝 칸(data-k …:end) — 값 ${r.swK}`).toMatch(/:end$/);
  });
  test(`② 31 ${mode} · 색 넣음: ✕ 보임 · ✕ = end2 칸 · 크기 ≥22 · 색 칸 안 덮음 · 진짜 클릭 지움`, async ({ page }) => {
    await open31(page, mode);
    await setColor(page); const r = await showX(page); note('잼', r);
    expect(r.x, '✕ 보임(색 있음)').not.toBeNull();
    /* 양성(먼저 · 8896 초) — 진짜 마우스 클릭(✕ 가운데) → 색 지워짐 · ✕ 사라짐 */
    const hit = await page.evaluate(({ x }) => { const e = document.elementFromPoint(x.l + x.w / 2, x.t + x.h / 2); return e?.getAttribute('aria-label') || e?.closest('button')?.getAttribute('aria-label') || e?.tagName; }, r);
    const r0 = r;
    await page.mouse.click(r.x.l + r.x.w / 2, r.x.t + r.x.h / 2);
    await page.waitForFunction(() => !window.__u3T?.dataset.imgBg, null, { timeout: 10000 }).catch(() => {});
    await steady(page);
    const r2 = await row(page); note('지운 뒤', { hit, bg: r2.bg, x: r2.x });
    expect.soft(hit, '✕ 가운데 점 = ✕(덮는 것 0)').toBe(CLR);
    expect.soft(r2.bg, '진짜 클릭 → 색 지워짐').toBe('');
    expect.soft(r2.x, '지운 뒤 ✕ 사라짐').toBeNull();
    /* 자리·크기(G1 ② · 견본 = 같은 패널 표준 end2 칸 단추가 있으면 그것) */
    expect.soft(r0.xK, `✕ = 줄 둘째 끝 칸(data-k …:end2) — 값 ${r0.xK}`).toMatch(/:end2$/);
    expect.soft(Math.min(r0.x.w, r0.x.h), `✕ 히트 박스 ≥ 22 — 값 ${r0.x.w}×${r0.x.h}`).toBeGreaterThanOrEqual(22);
    expect.soft(r0.x.l >= r0.sw.r - 0.5 || r0.x.r <= r0.sw.l + 0.5, `✕ 가 색 칸을 안 덮음 — ✕ ${JSON.stringify(r0.x)} · 색 칸 ${JSON.stringify(r0.sw)}`).toBe(true);
    if (r0.sample) expect.soft([r0.x.w, r0.x.h], `✕ 크기 = 견본 end2 단추 ${r0.sample.w}×${r0.sample.h}`).toEqual([r0.sample.w, r0.sample.h]);
    else note('견본', '같은 패널에 표준 end2 단추 0 → 크기 대조 없음(≥22 만)');
  });
  test(`③ 31 ${mode} · 라벨 안 잘림(색 없음 · 색 있음)`, async ({ page }) => {
    const a = await open31(page, mode);
    const b = await setColor(page); note('잼', { none: a.lab, noneClip: a.clip, color: b.lab, colorClip: b.clip });
    expect.soft(a.clip, `색 없음: 라벨~줄 넘침 자름 0 — 값 ${JSON.stringify(a.clip)}`).toEqual([]);
    expect.soft(b.clip, `색 있음: 라벨~줄 넘침 자름 0 — 값 ${JSON.stringify(b.clip)}`).toEqual([]);
  });
}

test('④ 75 Layout Guide 두 줄(grid-guide · padding-guide) = 손 0(색 칸 = :0-1 · end2 0) · scrollW 잼', async ({ page }) => {
  await boot(page);
  await openBlock(page, '75'); await tab(page, 'design'); await steady(page);
  const g = await page.evaluate(() => ['grid-guide', 'padding-guide'].map((rid) => { const r = document.querySelector(`#panel-right .prop-std [data-rid="${rid}"]`); if (!r) return { rid, row: null };
    const lab = r.querySelector('.ui-check-label'), sw = r.querySelector('.prop-color-swatch');
    return { rid, row: true, lab: lab && { t: lab.textContent.trim(), sw: lab.scrollWidth, cw: lab.clientWidth }, swK: sw?.closest('.slot')?.dataset.k || null, end2: !!r.querySelector('.slot[data-k$=":end2"]') }; }));
  note('잼', g);
  for (const x of g) {
    expect(x.row, `[전제] 75 ${x.rid} 줄`).toBe(true);
    expect.soft(x.swK, `75 ${x.rid} 색 칸 자리 그대로(mol-check-color :0-1)`).toMatch(/:0-1$/);
    expect.soft(x.end2, `75 ${x.rid} end2 칸 0`).toBe(false);
  }
});

test('⑤ 끔(깃발 아홉 false) = 바탕 끔: 표준 0 · 한 .prop-row 에 라벨·색 칸(·✕) · ✕ 진짜 클릭 지움', async ({ page }) => {
  await boot(page);
  await openBlock(page, '31');
  await page.evaluate(() => { Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = false; }); window.openPanelForBlock(window.__u3T); });
  await tab(page, 'design'); await steady(page);
  const a = await row(page);
  await setColor(page); const b = await showX(page); note('잼', { a, b });
  expect(a.stdDoc, '끔 = 표준 절 0').toBe(0);
  expect(a.std, '끔 = 표준 줄 아님').toBe(false);
  expect(a.x, '끔 · 색 없음 = ✕ 0').toBeNull();
  expect(b.x, '끔 · 색 있음 = ✕ 보임').not.toBeNull();
  await page.mouse.click(b.x.l + b.x.w / 2, b.x.t + b.x.h / 2);
  await page.waitForFunction(() => !window.__u3T?.dataset.imgBg, null, { timeout: 10000 });
  expect((await row(page)).bg, '끔 · ✕ 진짜 클릭 → 색 지워짐').toBe('');
});
