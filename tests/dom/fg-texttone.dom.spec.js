/* fg-texttone.dom.spec.js — 시트 «그리드=프레임모드» 39 GRID-FRAME-GAP-TEXTTONE-01(지디 GO · 대성 배정 261126)
 *   새 프레임 그리드 칸 안 글 블럭 — 그리드 안 층(칸 Fill · 호스트 Fill)이 어두우면 글자 자동 대비(옛 그리드와 같은 자 backdropRgbAt · 같은 색 표 _GRID_ROLE_COLOR_ON_DARK)
 *   X1 칸 Fill #111111 → 칸 제목(h3) #ffffff · 본문 #f2f2f2 · 인라인 + 표식 data-tone-auto
 *   X2 호스트 Fill #111111(칸 투명) → 같음
 *   X3 [음성] 사용자가 고른 글자색(#ff0000)은 안 덮음
 *   X4 바탕이 다시 밝아지면 자동 색 걷힘(표식째)
 *   X5 Figma JSON 칸 글 색 = 자동 색(#ffffff)
 *   G1 [지킴] 그리드 아닌 보통 프레임 어두운 바탕 위 글 = 무변 · G2 [지킴] 옛 그리드 어두운 바탕 = 그대로 밝아짐(85→242) · G3 [지킴] 섹션만 어두움 = 무변
 *   양성대조 = 고침 앞 바탕 → X1·X2·X4·X5 빨강 · X3·G1·G2 초록. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
require('./_ng-admin.js');   // 13579 ④ 새 그리드 «처음부터 만들기» = 관리자 입구(ADMIN-GATE-13579 꼴 A · (나)) → 이 spec 차림 = 관리자 켬(우리 도움 한 자리 · _root-harness 손 0)

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  const s = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const id = window.addFrameGrid({ cols: 2, rows: 1 });
    const cells = [...document.getElementById(id).children].filter((k) => k.dataset.gridCell === 'true');
    window._activeFrame = cells[0]; window.addTextBlock('h3', { content: '제목' });
    window._activeFrame = cells[0]; window.addTextBlock('body', { content: '본문' });
    window._activeFrame = null; window.deselectAll();
    const tb = [...cells[0].querySelectorAll('.text-block')];
    return { host: id, c0: cells[0].id, t: tb[0].id, b: tb[1].id };
  });
  return { errs, s };
}
const inner = (id) => `document.getElementById('${id}').querySelector('[class^="tb-"]')`;
const tone = (page, id) => page.evaluate((id) => { const e = document.getElementById(id).querySelector('[class^="tb-"]'); return { inline: e.style.color || null, mark: e.dataset.toneAuto ?? null, computed: getComputedStyle(e).color }; }, id);
const fill = (page, id, bg) => page.evaluate(([id, bg]) => window.updateFrameBlock(id, { bg }).ok, [id, bg]);
const WHITE = 'rgb(255, 255, 255)', OFF = 'rgb(242, 242, 242)';

test('X1 칸 Fill 어두움 → 제목 #fff · 본문 #f2f2f2(인라인 + 표식)', async ({ page }) => {
  const { errs, s } = await scene(page);
  expect(await fill(page, s.c0, '#111111')).toBe(true);
  await expect.poll(async () => [(await tone(page, s.t)).computed, (await tone(page, s.b)).computed]).toEqual([WHITE, OFF]);
  const t = await tone(page, s.t);
  expect([t.inline, t.mark]).toEqual([WHITE, WHITE]);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('X2 호스트 Fill 어두움(칸 투명) → 같음', async ({ page }) => {
  const { errs, s } = await scene(page);
  expect(await fill(page, s.host, '#111111')).toBe(true);
  await expect.poll(async () => [(await tone(page, s.t)).computed, (await tone(page, s.b)).computed]).toEqual([WHITE, OFF]);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('X3 [음성] 사용자가 고른 글자색은 안 덮음', async ({ page }) => {
  const { errs, s } = await scene(page);
  await page.evaluate((t) => window.editTextBlock(t, { color: '#ff0000' }), s.t);
  expect(await fill(page, s.c0, '#111111')).toBe(true);
  await expect.poll(async () => (await tone(page, s.b)).computed).toBe(OFF);   // [전제] 같은 칸 다른 글은 바뀌었다(관측자가 돌았다)
  expect(await tone(page, s.t)).toEqual({ inline: 'rgb(255, 0, 0)', mark: null, computed: 'rgb(255, 0, 0)' });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('X4 바탕이 다시 밝아지면 자동 색 걷힘(표식째)', async ({ page }) => {
  const { errs, s } = await scene(page);
  const before = await tone(page, s.t);
  expect(await fill(page, s.c0, '#111111')).toBe(true);
  await expect.poll(async () => (await tone(page, s.t)).computed).toBe(WHITE);
  expect(await fill(page, s.c0, '#ffffff')).toBe(true);
  await expect.poll(() => tone(page, s.t)).toEqual(before);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('X5 Figma JSON 칸 글 색 = 자동 색', async ({ page }) => {
  const { errs, s } = await scene(page);
  expect(await fill(page, s.c0, '#111111')).toBe(true);
  await expect.poll(async () => (await tone(page, s.t)).computed).toBe(WHITE);
  const col = await page.evaluate((t) => {
    const j = window.buildFigmaExportJSON(null), o = typeof j === 'string' ? JSON.parse(j) : j;
    const find = (x) => { if (!x || typeof x !== 'object') return null; if (x.id === t && x.style) return x; for (const v of Object.values(x)) { const f = find(v); if (f) return f; } return null; };
    const n = find(o); return n ? String(n.style.color).toLowerCase() : null;
  }, s.t);
  expect(['#ffffff', 'rgb(255, 255, 255)']).toContain(col);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('G1 [지킴→294 꼴] 그리드 아닌 보통 프레임 어두운 바탕 위 글 = 자동 대비(294 정본)', async ({ page }) => {
  const { errs } = await scene(page);
  const r = await page.evaluate(async () => {
    window.deselectAll(); window.selectSection(document.querySelector('.section-block')); window._activeFrame = null;
    const seen = new Set(document.querySelectorAll('#canvas .text-block'));
    window.addTextBlock('h3', { content: '밖' });   // 섹션에 보통 글(제 감싸개 프레임 안 · 그리드 밖)
    const tb = [...document.querySelectorAll('#canvas .text-block')].find((x) => !seen.has(x));
    const f = tb.closest('.frame-block');
    const e = tb.querySelector('[class^="tb-"]'); const before = [e.style.color, getComputedStyle(e).color];
    window.updateFrameBlock(f.id, { bg: '#111111' });
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(res, 300))));
    return { grid: !!tb.closest('[data-layout="grid"]'), fbg: getComputedStyle(f).backgroundColor, before, after: [e.style.color, getComputedStyle(e).color], mark: e.dataset.toneAuto ?? null };
  });
  expect([r.grid, r.fbg]).toEqual([false, 'rgb(17, 17, 17)']);   // [전제] 그리드 밖 · 그 프레임이 정말 어두워졌다
  /* 294 FRAME-TEXT-AUTO-TONE-01(0.9.13 · 208877ceb ⓐ «MCP updateFrameBlock 배경 키(bg·bgImage·bgOpacity)») — 보통 프레임 칠이 어두워지면 그 안 글도 자동 대비(인라인 #fff + 표식).
   * 옛 기대(«보통 프레임 글 무변»)는 294 앞(11-26) 기준이라 낡음 → 294 꼴로: 밝아진다. 그리드 아님(위 전제) = 이 spec 의 «그리드 칸만 자동 대비» 가 아니라 «프레임 일반 정본» 몫. */
  expect([r.after, r.mark]).toEqual([['rgb(255, 255, 255)', 'rgb(255, 255, 255)'], 'rgb(255, 255, 255)']);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('G2 [지킴] 옛 그리드 어두운 바탕 → 그대로 밝아짐', async ({ page }) => {
  const { errs } = await scene(page);
  const r = await page.evaluate(async () => {
    window.deselectAll(); window.selectSection(document.querySelector('.section-block')); window._activeFrame = null;
    window.addGridBlock(); const g = [...document.querySelectorAll('#canvas .grid-block')].pop();
    const col = () => { const w = document.createTreeWalker(g, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) if (n.textContent.trim()) return getComputedStyle(n.parentElement).color; return null; };
    const before = col(); window.updateGridBlock(g.id, { blockBg: { on: true, color: '#111111' } });
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(res, 300))));
    return [before, col()];
  });
  expect(r).toEqual(['rgb(85, 85, 85)', 'rgb(242, 242, 242)']);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('G3 [지킴] 섹션만 어두움(칸·호스트 투명) → 그리드 칸 글 무변(섹션·테마 몫 · 대성 261126 판정 ①)', async ({ page }) => {
  const { errs, s } = await scene(page);
  const before = await tone(page, s.t);
  await page.evaluate(() => { const sec = document.querySelector('.section-block'); sec.style.backgroundColor = '#111111'; });
  await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(res, 300)))));
  await expect.poll(async () => (await tone(page, s.b)).mark).toBe(null);
  expect(await tone(page, s.t)).toEqual(before);
  expect(errs, errs.join('\n')).toEqual([]);
});
