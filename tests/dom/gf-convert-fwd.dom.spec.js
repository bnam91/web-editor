/* gf-convert-fwd.dom.spec.js — 그리드=프레임모드 7 CONV-FWD «옛 grid-block → 프레임 그리드» 렌더 동등(PLAN ③-3 판정 2).
 * 자: 같은 폭에서 옛/새 칸 사각형 · 줄(블럭) 사각형 ±1px · 글자 · 계산된 font-size/weight/color/line-height/text-align 같음.
 *   변환 한 번 = ⌘Z 한 번(옛 블럭이 그대로 돌아온다) · 거절이면 아무것도 안 바뀌고 이유가 돌아온다.
 * 장면: 2×2 · 열 폭 1:2 · 행 auto/120 · 간격 16/10 · 열 기본값(배경·패딩) · 칸 배경·세로 가운데·모서리 · 역할 다섯 + gap + marginTop + 줄 색 · 병합 없음/있음 둘.
 * ⛔고정 대기 0. 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/gf-convert-fwd.dom.spec.js --workers=1 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const T = (type, text, x) => ({ type, text, ...x });
const OPTS = {
  cols: [
    { width: 1, bg: '#eeeeee', padding: 12, lines: [T('h2', '제목'), T('body', '본문 한 줄', { marginTop: 8 })] },
    { width: 2, align: 'center', lines: [T('label', '라벨'), { type: 'gap', height: 20 }, T('caption', '캡션', { color: '#ff0000' })] },
  ],
  rows: [{ height: 'auto' }, { height: 120 }],
  cells: [[{}, { bg: '#123456' }], [{ lines: [T('h3', '셋째')], valign: 'middle', radius: 8 }, { lines: [T('h1', '큰 글')] }]],
  gap: 16,
};   // 행 간격은 만드는 문이 안 받는다 → dataset.rowGap 으로(아래 scene)
async function scene(page, merges) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async ({ o, merges }) => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    window.deselectAll(); window.selectSection(sec);
    const { block } = window.addGridBlock(o);
    block.dataset.rowGap = '10';
    if (merges) block.dataset.merges = JSON.stringify(merges);
    window.renderDuoBlock(block);
    window.deselectAll(); window.clearHistory?.(); window.pushHistory?.();
    return block.id;
  }, { o: OPTS, merges });
  return { errs, id };
}
/* 옛: .grd-cell 과 그 [data-line] · 새: 칸 프레임과 그 안 블럭(글자는 [class^=tb-] · gap 은 블럭) — 호스트/블럭 왼위 기준 */
const snapOld = (page, id) => page.evaluate((id) => {
  const b = document.getElementById(id), I = b.querySelector('.grd-inner'), B = I.getBoundingClientRect(), z = B.width / I.offsetWidth;   // 캔버스 배율로 나눔(=CSS px)
  const rr = (e) => { const r = e.getBoundingClientRect(); return [Math.round((r.left - B.left) / z), Math.round((r.top - B.top) / z), Math.round(r.width / z), Math.round(r.height / z)]; };
  const sty = (e) => { const s = getComputedStyle(e); return [s.fontSize, s.fontWeight, s.color, s.lineHeight, s.textAlign]; };
  return [...b.querySelectorAll('.grd-inner > .grd-cell')].map((k) => ({ rc: [+k.dataset.r, +k.dataset.c], box: rr(k),
    lines: [...k.children].filter((e) => e.hasAttribute('data-line')).map((e) => ({ box: rr(e), text: e.textContent, sty: e.classList.contains('grd-gap') ? null : sty(e) })) }));
}, id);
const snapNew = (page, hostId) => page.evaluate((id) => {
  const h = document.getElementById(id), cs = getComputedStyle(h);
  const H = h.getBoundingClientRect(), z = H.width / h.offsetWidth, pl = parseFloat(cs.paddingLeft) || 0, pt = parseFloat(cs.paddingTop) || 0;
  const rr = (e) => { const r = e.getBoundingClientRect(); return [Math.round((r.left - H.left) / z - pl), Math.round((r.top - H.top) / z - pt), Math.round(r.width / z), Math.round(r.height / z)]; };
  const sty = (e) => { const s = getComputedStyle(e); return [s.fontSize, s.fontWeight, s.color, s.lineHeight, s.textAlign]; };
  return [...h.children].filter((k) => k.dataset.gridCell === 'true').map((k) => ({ rc: [+k.dataset.gr, +k.dataset.gc], box: rr(k),
    lines: [...k.querySelectorAll('.gap-block, .text-block [class^="tb-"]')].map((e) => ({ box: rr(e), text: e.classList.contains('gap-block') ? '' : e.textContent, sty: e.classList.contains('gap-block') ? null : sty(e) })) }));
}, hostId);
const near = (a, b) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= 1);
function same(o, n) {
  const bad = [];
  if (o.length !== n.length) return [`칸 수 ${o.length} ≠ ${n.length}`];
  o.forEach((k, i) => {
    const m = n[i];
    if (String(k.rc) !== String(m.rc)) bad.push(`칸 차례 ${k.rc} ≠ ${m.rc}`);
    if (!near(k.box, m.box)) bad.push(`칸 ${k.rc} 상자 ${k.box} ≠ ${m.box}`);
    if (k.lines.length !== m.lines.length) { bad.push(`칸 ${k.rc} 줄 수 ${k.lines.length} ≠ ${m.lines.length}`); return; }
    k.lines.forEach((l, j) => {
      const q = m.lines[j];
      if (!near(l.box, q.box)) bad.push(`칸 ${k.rc} 줄 ${j} 상자 ${l.box} ≠ ${q.box}`);
      if (l.text !== q.text) bad.push(`칸 ${k.rc} 줄 ${j} 글 «${l.text}» ≠ «${q.text}»`);
      if (String(l.sty) !== String(q.sty)) bad.push(`칸 ${k.rc} 줄 ${j} 꼴 ${l.sty} ≠ ${q.sty}`);
    });
  });
  return bad;
}

for (const [name, merges] of [['병합 없음', null], ['병합 1칸(왼 열 두 행)', [{ r: 0, c: 0, rs: 2, cs: 1 }]]]) {
  test(`V1 ${name} — 칸·줄 상자 ±1 · 글 · 꼴 같음 · ⌘Z 한 번에 옛 블럭`, async ({ page }) => {
    const { errs, id } = await scene(page, merges);
    const before = await snapOld(page, id);
    const res = await page.evaluate((id) => { const r = window.gfConvertGridToFrame(document.getElementById(id)); return { ok: r.ok, why: r.why || [], host: r.host ? r.host.id : null }; }, id);
    expect(res.why).toEqual([]);
    expect(res.ok).toBe(true);
    expect(same(before, await snapNew(page, res.host))).toEqual([]);
    expect(await page.evaluate(() => !!document.querySelector('#canvas .grid-block')), '옛 블럭은 사라짐').toBe(false);
    expect(res.host, 'id 지킴(리뷰 1 ⑤) — 호스트 = 옛 블럭 id').toBe(id);
    await page.evaluate(() => document.activeElement?.blur?.());
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0)))));   // 끝 표본 재찍기(rAF 2 → 매크로태스크) 뒤 — 변환기가 먼저 건 같은 사슬이 먼저 돈다 · 고정 대기 0
    await page.keyboard.press('ControlOrMeta+z');
    await expect.poll(() => page.evaluate((id) => !!document.getElementById(id)?.classList.contains('grid-block'), id)).toBe(true);
    expect(await page.evaluate(() => !!document.querySelector('#canvas .frame-block[data-gf-from]'))).toBe(false);
    expect(errs).toEqual([]);
  });
}

test('V2 거절 — graph 줄이 있으면 바꾸지 않고 이유', async ({ page }) => {
  const { errs, id } = await scene(page, null);
  const res = await page.evaluate((id) => {
    const b = document.getElementById(id);
    const cols = JSON.parse(b.dataset.cols); cols[0].lines.push({ type: 'graph', items: [{ label: 'a', value: 50 }] });
    b.dataset.cols = JSON.stringify(cols); window.renderDuoBlock(b);
    const html = b.outerHTML; const r = window.gfConvertGridToFrame(b);
    return { ok: r.ok, why: (r.why || []).join(' '), same: document.getElementById(id)?.outerHTML === html };
  }, id);
  expect(res.ok).toBe(false);
  expect(res.why).toContain('막대 그래프');
  expect(res.same).toBe(true);
  expect(errs).toEqual([]);
});
