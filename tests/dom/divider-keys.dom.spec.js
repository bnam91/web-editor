/* divider-keys.dom.spec.js — 시트 «그리드=프레임모드» 10 GRID-FRAME-GAP-DIVIDER-01 · PLAN-grid-frame-mode-261123 §⑦-3
 *   옛 칸 안 구분선 줄(grid-block.js:2321 · widthPct 5~100 % · 왼/가운데/오른 · 굵기 1~40)을 divider-block 이 무손실로 받으려면
 *   divider-block 에 키 둘(lineWidthPct · lineAlign) + 굵기 상한 40(데이터·패널 둘 다).
 *   ⛔키 없는 divider = 옛 그림·옛 Figma JSON 바이트 그대로(K0 · 지키는 칸).
 *   K0 [지킴] 키 없음 — 선 스타일에 width 없음(꽉참) · px 너비(lineWidth 300)는 옛 꼴 그대로(가운데) · Figma JSON 키 집합 무변
 *   K1 lineWidthPct 40 → 선 = 줄 폭의 40% · 가운데(정렬 키 없음 = 가운데 — px 너비와 같은 기본)
 *   K2 lineAlign left / right → 선의 왼끝 / 오른끝이 줄 끝에 붙는다
 *   K3 lineWidthPct 100 · 'abc' = 꽉참(키 없음과 같음)
 *   K4 updateDividerBlock — lineWeight 40 받음 · 41 거절 · lineWidthPct/lineAlign 받음(100·center = 키 지움) · 'diag' 거절
 *   K5 패널 굵기 상한 40(슬라이더·숫자 칸) · 40 을 치면 40 이 저장된다
 *   K6 패널 «%너비·정렬» 칸 = 가로 선이면 늘(대성 261125 2차 · 처음엔 «키 있을 때만») · 키 없음 = 100 · «px 로 되돌리기»(키 있을 때만) = 두 키 지움
 *   K7 Figma JSON — 키 있으면 widthPct·align 실림 · 없으면 안 실림
 *   양성대조(CTL) = 고친 제품 파일을 바탕(base/gf-ee9f8d925)으로 되돌림 → K1·K2·K4·K5·K6·K7 빨강 · K0·K3 초록(지키는 칸).
 * 키·칸 값 넣기만 evaluate · 고정 대기 0. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');   // 구분선 special:Line 줄 = f4 켬(78adffde0 · 0.9.14 ④ 탭 이사)으로 Component 탭 — 칸 치기 전에 그 탭

const DVD = (extra = '') => `<div class="divider-block" data-type="divider" id="dvK" data-line-color="#cccccc" data-line-style="solid" data-line-weight="2"
  data-pad-v="20" data-pad-h="0" data-line-dir="horizontal" data-line-length="80" ${extra}><hr class="dvd-line" style="border-top:2px solid #cccccc;"></div>`;
async function setup(page, extra = '') {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  await page.waitForFunction(() => typeof window.applyDividerStyle === 'function' && typeof window.updateDividerBlock === 'function');
  await page.evaluate((d) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="dS" data-section="1"><div class="section-hitzone"></div><div class="section-inner">
      <div class="row" id="dR" data-layout="stack">${d}</div></div></div>`);
    window.rebindAll?.(); window.deselectAll?.(); window.applyDividerStyle(document.getElementById('dvK'));
  }, DVD(extra));
  return errs;
}
/* 선·블럭 상자(블럭 안쪽 = 패딩 뺀 줄 폭) */
const geo = (page) => page.evaluate(() => {
  const b = document.getElementById('dvK'), l = b.querySelector('.dvd-line');
  /* 모델 px(캔버스 배율 무관 · divider-width 와 같은 자) — 화면 사각형 ÷ 배율(블럭 화면 폭 ÷ offsetWidth) · 재현 2a52b642 r1: 배율 ~0.4 를 안 나눠 K0 px 300 이 120 으로 읽힘 */
  const br = b.getBoundingClientRect(), lr = l.getBoundingClientRect(), cs = getComputedStyle(b), k = br.width / b.offsetWidth;
  const left = br.left + parseFloat(cs.paddingLeft) * k, right = br.right - parseFloat(cs.paddingRight) * k;
  return { w: Math.round(lr.width / k), full: Math.round((right - left) / k), dl: Math.round((lr.left - left) / k), dr: Math.round((right - lr.right) / k), style: l.getAttribute('style') };
});
const figmaBlock = (page) => page.evaluate(() => {
  const j = window.buildFigmaExportJSON(null);   // 전체(다른 시험과 같은 입구) · 빌더가 페이지를 스스로 굳힌다
  const find = (o) => { if (!o || typeof o !== 'object') return null; if (o.type === 'divider' && o.id === 'dvK') return o; for (const v of Object.values(o)) { const r = find(v); if (r) return r; } return null; };
  return find(typeof j === 'string' ? JSON.parse(j) : j);
});

test('K0 [지킴] 키 없는 divider — 선 꽉참(스타일에 width 없음) · px 너비 300 = 옛 꼴(가운데) · Figma JSON 키 집합 무변', async ({ page }) => {
  const errs = await setup(page);
  const g = await geo(page);
  expect([g.w === g.full, /width/.test(g.style)], `꽉참 · width 없음 ${JSON.stringify(g)}`).toEqual([true, false]);
  const fj = await figmaBlock(page);
  /* ★기대 바뀜(C7c 합친 머리 · 대성 판67 · C = C7c 뜻한 바뀜): C7c 56f2ad92d(0.9.13 277) 가로 구분선 Figma 폭 = 그려진 선 — 내보내기가 drawnW·drawnX 를 실음(merge 판정 «구분선 = drawnW 먼저») · 옛 키 여덟은 그대로 */
  expect(Object.keys(fj || {}).sort(), 'Figma JSON 키 = 옛 집합 + C7c 277 drawnW·drawnX').toEqual(['color', 'dir', 'drawnW', 'drawnX', 'height', 'id', 'lineLength', 'padV', 'type', 'weight']);
  await page.evaluate(() => { const b = document.getElementById('dvK'); b.dataset.lineWidth = '300'; window.applyDividerStyle(b); });
  const p = await geo(page);
  expect([p.w, Math.abs(p.dl - p.dr) <= 1, /margin-left: auto/.test(p.style) && /margin-right: auto/.test(p.style)], `px 300 가운데 ${JSON.stringify(p)}`).toEqual([300, true, true]);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('K1 lineWidthPct 40 → 줄 폭의 40% · 가운데(정렬 키 없음)', async ({ page }) => {
  const errs = await setup(page, 'data-line-width-pct="40"');
  const g = await geo(page);
  expect([Math.abs(g.w - Math.round(g.full * 0.4)) <= 1, Math.abs(g.dl - g.dr) <= 1], JSON.stringify(g)).toEqual([true, true]);
  expect(errs, errs.join('\n')).toEqual([]);
});

for (const [al, side] of [['left', 'dl'], ['right', 'dr']]) {
  test(`K2 lineAlign ${al} + lineWidthPct 30 → ${al === 'left' ? '왼' : '오른'}끝이 줄 끝에 붙는다`, async ({ page }) => {
    const errs = await setup(page, `data-line-width-pct="30" data-line-align="${al}"`);
    const g = await geo(page);
    expect([Math.abs(g.w - Math.round(g.full * 0.3)) <= 1, Math.abs(g[side]) <= 1], JSON.stringify(g)).toEqual([true, true]);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}

for (const v of ['100', 'abc']) {
  test(`K3 lineWidthPct «${v}» = 꽉참(키 없음과 같음)`, async ({ page }) => {
    const errs = await setup(page, `data-line-width-pct="${v}"`);
    const g = await geo(page);
    expect([g.w === g.full, /width/.test(g.style)], JSON.stringify(g)).toEqual([true, false]);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}

test('K4 updateDividerBlock — 굵기 40 받음 · 41 거절 · %너비·정렬 받음 · 100/center = 키 지움 · diag 거절', async ({ page }) => {
  const errs = await setup(page);
  const r = await page.evaluate(() => {
    const u = (p) => window.updateDividerBlock('dvK', p), b = document.getElementById('dvK');
    const out = {};
    out.w40 = [u({ lineWeight: 40 }).ok, b.dataset.lineWeight];
    out.w41 = [u({ lineWeight: 41 }).ok, b.dataset.lineWeight];
    out.pa = [u({ lineWidthPct: 30, lineAlign: 'right' }).ok, b.dataset.lineWidthPct ?? null, b.dataset.lineAlign ?? null];
    out.bad = [u({ lineAlign: 'diag' }).ok, u({ lineWidthPct: 2 }).ok, b.dataset.lineAlign ?? null, b.dataset.lineWidthPct ?? null];
    out.clear = [u({ lineWidthPct: 100, lineAlign: 'center' }).ok, 'lineWidthPct' in b.dataset, 'lineAlign' in b.dataset];
    return out;
  });
  expect(r).toEqual({ w40: [true, '40'], w41: [false, '40'], pa: [true, '30', 'right'], bad: [false, false, 'right', '30'], clear: [true, false, false] });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('K5 패널 굵기 상한 40 — 슬라이더·숫자 칸 max 40 · 40 을 치면 40 저장', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => { const b = document.getElementById('dvK'); b.classList.add('selected'); window.showDividerProperties(b); });
  await expect(page.locator('#dvd-weight-number')).toHaveCount(1);
  const mx = await page.evaluate(() => [document.getElementById('dvd-weight-slider')?.max ?? null, document.getElementById('dvd-weight-number').max]);
  expect(mx).toEqual(['40', '40']);
  await rpTab(page, 'component');
  await page.fill('#dvd-weight-number', '40');
  await page.dispatchEvent('#dvd-weight-number', 'change');
  await expect.poll(() => page.evaluate(() => document.getElementById('dvK').dataset.lineWeight)).toBe('40');
  expect(errs, errs.join('\n')).toEqual([]);
});

test('K6 패널 %너비·정렬 = 늘(키 없음 = 100) · 바꾸면 저장 · «px 로 되돌리기» = 두 키 지움', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => { const b = document.getElementById('dvK'); b.classList.add('selected'); window.showDividerProperties(b); });
  await expect(page.locator('#dvd-weight-number')).toHaveCount(1);
  expect(await page.evaluate(() => [document.getElementById('dvd-wpct-number')?.value ?? null, !!document.getElementById('dvd-align-group'), !!document.getElementById('dvd-wpct-reset')]), '키 없음 = 칸 100 · 되돌리기 없음').toEqual(['100', true, false]);
  await page.evaluate(() => { const b = document.getElementById('dvK'); b.dataset.lineWidthPct = '50'; window.applyDividerStyle(b); window.showDividerProperties(b); });
  await expect(page.locator('#dvd-wpct-number')).toHaveCount(1);
  expect(await page.inputValue('#dvd-wpct-number'), '보이는 값 = 저장 값').toBe('50');
  await rpTab(page, 'component');
  await page.fill('#dvd-wpct-number', '25');
  await page.dispatchEvent('#dvd-wpct-number', 'change');
  await expect.poll(() => page.evaluate(() => document.getElementById('dvK').dataset.lineWidthPct)).toBe('25');
  await page.click('#dvd-align-group [data-align="right"]');
  await expect.poll(() => page.evaluate(() => document.getElementById('dvK').dataset.lineAlign ?? null)).toBe('right');
  const g = await geo(page);
  expect([Math.abs(g.w - Math.round(g.full * 0.25)) <= 1, Math.abs(g.dr) <= 1], JSON.stringify(g)).toEqual([true, true]);
  await page.click('#dvd-wpct-reset');
  await expect.poll(() => page.evaluate(() => { const d = document.getElementById('dvK').dataset; return ['lineWidthPct' in d, 'lineAlign' in d, document.getElementById('dvd-wpct-number')?.value ?? null]; })).toEqual([false, false, '100']);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('K7 Figma JSON — 키 있으면 widthPct·align 실림 · 없으면 안 실림(K0)', async ({ page }) => {
  const errs = await setup(page, 'data-line-width-pct="30" data-line-align="left"');
  const fj = await figmaBlock(page);
  expect([fj?.widthPct ?? null, fj?.align ?? null]).toEqual([30, 'left']);
  expect(errs, errs.join('\n')).toEqual([]);
});
