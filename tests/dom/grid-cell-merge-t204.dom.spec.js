/* grid-cell-merge-t204.dom.spec.js — 0.9.11 t2-04 그리드 셀 병합 (현빈 2026-11-10 결정 · 태양 설계 T204-DESIGN-261109)
 *   결정: 병합 = 엑셀식(★왼쪽 위 칸 글만 남김 · 경고 없음) · 해제 = 나머지 빈 칸 · ⌘M · 행/열 가로지르는 이동 막음(토스트) · 안 행/열 지우면 줄어듦.
 *   모델 = 블럭 키 하나 data-merges=[{r,c,rs,cs}] · 앵커 칸 grid-row/column span · 가려진 칸은 안 그림.
 * 길(진짜 손): 블럭 고르기 → 줄 클릭(드릴) → 칸 끌기(범위) → 우클릭 «셀 병합» / ⌘M.
 *   M1 우클릭 병합 — 앵커 상자 = 두 행×두 열 넓이 · 왼쪽 위 글만 · 나머지 칸 비움 · 토스트·확인창 0
 *   M2 ⌘Z 한 번 = 병합 전 dataset 바이트 그대로
 *   M3 ⌘M 병합 → ⌘M 해제(나머지 빈 칸 · 앵커 글 그대로) → ⌘Z 한 번 = 다시 병합
 *   M4 저장→다시 열기 — merges 키·앵커 상자 크기(블럭 기준) 같음
 *   M5 PNG(제품 캡처 파이프라인 prepareCloneForCapture → 브라우저 래스터) — 앵커 색 픽셀 = 합친 넓이 · 가려진 칸 색 0
 *   M6 Figma JSON — 그리드는 일반 폴백 ⇒ 가려진 칸 글 없음 · 앵커 글 한 번(0.9.12 칸 글 내보내기) · 높이 = 화면 높이
 *   M7 행 지우기(병합 안) = 병합 줄어듦 · 열 옮기기(가로지름) = 막힘 + 토스트 · 범위가 합친 칸 일부만 걸치면 통째로 넓힘
 *   M8 MCP 입구(updateGridBlock merges) — 겹침·1×1·범위 밖 거절 · 가려진 칸 patchCell 거절 · 정상값은 가려진 칸 비움
 *   M9 적대 리뷰 1회차 — 가장자리에 닿은 병합 앞 행/열 지우기(모양 유지) · MCP cells 는 가려진 칸에 안 씀 ·
 *      범위 붙여넣기가 병합을 통째 덮으면 풀고 클립 값을 다 씀(0.9.12 현빈 Q8 «엑셀처럼» 계약 변경 · 옛 «가려진 칸에 안 씀») — 범위 «밖» 칸은 그대로
 *   M10 적대 리뷰 2회차 — 합친 칸을 지나는 행 머리띠 고르기 → Delete = 그 행 지우기(병합 줄어듦) · MCP cells 가 가려진 칸에 준 글은 ignoredProps 로 말한다
 *   M11 적대 리뷰 3회차 — 합친 칸을 «걸친» 행 머리띠 ⌘M = 막고 토스트(보이는 상자 밖을 안 비움)
 *   M0 음성대조 — 병합 없는 그리드는 칸 수 R×C · style 에 grid-row 없음(옛 산출 그대로)
 * 양성대조(지디 인텔): grid-block.js gridMergeRange 첫 줄 `return null;` → M1·M3·M4·M5·M6 빨강 /
 *   renderGridBlock 의 `const merges = gridMerges(...)` 를 `const merges = [];` → M1 상자·M5 빨강 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
const { clickAt } = require('./_click-at.js');

const BG = { a1: '#c03030', b1: '#30a030', a2: '#3030c0', b2: '#a0a030', c1: '#30a0a0', c2: '#a030a0', a3: '#806040', b3: '#408060', c3: '#604080' };
const L = (t) => ({ type: 'body', text: t });
const SCENE = {
  cols: [{ width: 1, lines: [L('A1'), { type: 'caption', text: 'A1-sub' }] }, { width: 1, lines: [L('B1')] }, { width: 1, lines: [L('C1')] }],
  rows: [{ height: 'auto' }, { height: 120 }, { height: 'auto' }],
  cells: [[{ bg: BG.a1, padding: 10 }, { bg: BG.b1 }, { bg: BG.c1 }],
    [{ bg: BG.a2, lines: [L('A2')] }, { bg: BG.b2, lines: [L('B2'), { type: 'h3', text: 'B2-h' }] }, { bg: BG.c2, lines: [L('C2')] }],
    [{ bg: BG.a3, lines: [L('A3')] }, { bg: BG.b3, lines: [L('B3')] }, { bg: BG.c3, lines: [L('C3')] }]],
};
/* 실제 내용 든 판: 섹션 둘 · 그리드 위아래 글 블럭·간격 · 둘째 섹션에도 그리드 하나(병합 안 함 — 옆 블럭 무변 확인) */
const SEC = `<div class="section-block" id="sG" data-section="1" data-name="병합"><div class="section-hitzone"></div><div class="section-inner" style="padding-left:32px;padding-right:32px;">
<div class="gap-block" data-type="gap" style="height:80px"></div>
<div class="row" id="rT"><div class="text-block" id="tT" data-type="text"><div class="tb-h2">병합 위 제목</div></div></div>
<div class="row" id="rG"><div class="grid-block" id="gG" data-type="grid" data-gap="16"></div></div>
<div class="row" id="rT2"><div class="text-block" id="tT2" data-type="text"><div class="tb-body">병합 아래 본문</div></div></div>
<div class="gap-block" data-type="gap" style="height:200px"></div></div></div>
<div class="section-block" id="sH" data-section="1" data-name="옆"><div class="section-hitzone"></div><div class="section-inner">
<div class="row" id="rH"><div class="grid-block" id="gH" data-type="grid" data-gap="12"></div></div></div></div>`;

async function setup(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(([h, sc]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', h);
    for (const id of ['gG', 'gH']) {
      const g = document.getElementById(id);
      g.dataset.cols = JSON.stringify(sc.cols); g.dataset.rows = JSON.stringify(sc.rows); g.dataset.cells = JSON.stringify(sc.cells);
    }
    window.rebindAll?.(); window.deselectAll?.();
    window.renderGridBlock(document.getElementById('gG')); window.renderGridBlock(document.getElementById('gH'));
    document.getElementById('gG').scrollIntoView({ block: 'center' });
    window.clearHistory?.();
    const t = document.getElementById('editor-toast'); if (t) t.textContent = '';
  }, [SEC, SCENE]);
  await waitStableRect(page, '#gG');
  return errs;
}
const cellSel = (r, c) => `#gG > .grd-inner > .grd-cell[data-r="${r}"][data-c="${c}"]`;
const lineSel = (r, c, li = 0) => `#gG [data-r="${r}"][data-c="${c}"][data-line="${li}"]`;
async function selectGrid(page) {
  const c = await waitStableRect(page, cellSel(2, 0));
  await clickAt(page, c.cx, c.cy, { sel: 'div#gG' }, { label: '그리드 고르기' });
  await page.waitForFunction(() => document.getElementById('gG').classList.contains('selected'));
}
async function drill(page, r, c) {
  await selectGrid(page);
  const l = await waitStableRect(page, lineSel(r, c));
  await clickAt(page, l.cx, l.cy, { sel: lineSel(r, c) }, { label: `줄 ${r}${c}` });
  await page.waitForFunction(([r, c]) => { const a = window.grdGetActiveLine(document.getElementById('gG')); return !!a && +a.r === r && +a.c === c; }, [r, c]);
  await page.evaluate(() => document.activeElement?.blur?.());
}
async function dragRange(page, a, b) {
  const ca = await waitStableRect(page, cellSel(a.r, a.c));
  const cb = await waitStableRect(page, cellSel(b.r, b.c));
  await page.mouse.move(ca.cx, ca.cy); await page.mouse.down();
  await page.mouse.move(cb.cx, cb.cy, { steps: 8 }); await page.mouse.up();
}
const model = (page, id = 'gG') => page.evaluate((id) => {
  const g = document.getElementById(id); const m = window.getGridModel(g);
  return { merges: g.dataset.merges ?? null, text: m.cells.map(r => r.map(c => (c.lines || []).map(l => l.text).join('+'))),
    n: g.querySelectorAll(':scope > .grd-inner > .grd-cell').length,
    raw: JSON.stringify({ cols: g.dataset.cols, rows: g.dataset.rows ?? null, cells: g.dataset.cells ?? null, merges: g.dataset.merges ?? null }) };
}, id);
/** 앵커 상자 vs «덮어야 할» 트랙 상자 — 트랙 끝은 그 열(행)의 «한 칸짜리» 칸에서 잰다(합친 칸 말고). */
const spanBox = (page, m) => page.evaluate(({ r, c, rs, cs }) => {
  const inner = '#gG > .grd-inner > .grd-cell';
  const a = document.querySelector(`${inner}[data-r="${r}"][data-c="${c}"]`)?.getBoundingClientRect(), g = document.getElementById('gG').getBoundingClientRect();
  const colCell = (i) => document.querySelector(`${inner}[data-c="${i}"]:not([data-cs])`).getBoundingClientRect();
  const rowCell = (i) => document.querySelector(`${inner}[data-r="${i}"]:not([data-rs])`).getBoundingClientRect();
  const left = colCell(c), right = colCell(c + cs - 1), top = rowCell(r), bot = rowCell(r + rs - 1);
  return { a: a && { x: a.left - g.left, y: a.top - g.top, w: a.width, h: a.height },
    want: { x: left.left - g.left, y: top.top - g.top, w: right.right - left.left, h: bot.bottom - top.top } };
}, m);
const toast = (page) => page.evaluate(() => document.getElementById('editor-toast')?.textContent || '');
const close = (a, b, tol = 1.5) => Math.abs(a - b) <= tol;

test('M0 음성대조 — 병합 없는 그리드는 칸 R×C · 칸 style 에 grid-row 없음(옛 산출) · data-merges 없음', async ({ page }) => {
  const errs = await setup(page);
  const m = await model(page);
  expect(m.n).toBe(9);
  expect(m.merges).toBeNull();
  expect(await page.evaluate(() => [...document.querySelectorAll('#gG .grd-cell')].some(c => c.getAttribute('style').includes('grid-row')))).toBe(false);
  expect(errs).toEqual([]);
});

test('M1 우클릭 «셀 병합» — 왼쪽 위 글만 남김 · 나머지 칸 비움 · 앵커 = 2×2 넓이 · 경고 0', async ({ page }) => {
  const errs = await setup(page);
  let dialogs = 0; page.on('dialog', d => { dialogs++; d.dismiss(); });
  await drill(page, 0, 0);
  await dragRange(page, { r: 0, c: 0 }, { r: 1, c: 1 });
  await expect.poll(() => page.evaluate(() => window.grdGetRange(document.getElementById('gG')))).toEqual({ r0: 0, c0: 0, r1: 1, c1: 1 });
  const c = await waitStableRect(page, cellSel(0, 0));
  await page.mouse.click(c.cx, c.cy, { button: 'right' });
  await page.waitForFunction(() => getComputedStyle(document.getElementById('bcm-cell-merge')).display !== 'none', null, { timeout: 3000 });
  expect(await page.evaluate(() => getComputedStyle(document.getElementById('bcm-cell-unmerge')).display), '해제 항목은 안 보인다(아직 병합 없음)').toBe('none');
  await page.click('#bcm-cell-merge');
  await expect.poll(async () => (await model(page)).merges).toBe('[{"r":0,"c":0,"rs":2,"cs":2}]');
  const m = await model(page);
  expect(m.text).toEqual([['A1+A1-sub', '', 'C1'], ['', '', 'C2'], ['A3', 'B3', 'C3']]);
  expect(m.n, '가려진 칸 셋은 안 그린다').toBe(6);
  const b = await spanBox(page, { r: 0, c: 0, rs: 2, cs: 2 });
  console.log('T204ROW M1 ' + JSON.stringify(b));
  for (const k of ['x', 'y', 'w', 'h']) expect(close(b.a[k], b.want[k]), `앵커 ${k} ${b.a[k]} vs 두 행·두 열 ${b.want[k]}`).toBe(true);
  expect(await toast(page), '경고 없음(현빈 결정)').toBe('');
  expect(dialogs).toBe(0);
  expect((await model(page, 'gH')).n, '옆 섹션 그리드 무변').toBe(9);
  expect(errs).toEqual([]);
});

test('M2 ⌘Z 한 번 = 병합 전 dataset 바이트 그대로(글·꾸밈 되살아남)', async ({ page }) => {
  const errs = await setup(page);
  const before = await model(page);
  await drill(page, 0, 0);
  await dragRange(page, { r: 0, c: 0 }, { r: 1, c: 1 });
  await page.keyboard.press('Meta+m');
  await expect.poll(async () => (await model(page)).merges).not.toBeNull();
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => (await model(page)).raw).toBe(before.raw);
  expect((await model(page)).n).toBe(9);
  expect(errs).toEqual([]);
});

test('M3 ⌘M 병합 → ⌘M 해제(나머지 빈 칸 · 앵커 글 그대로) → ⌘Z 한 번 = 다시 병합', async ({ page }) => {
  const errs = await setup(page);
  await drill(page, 1, 1);
  await dragRange(page, { r: 1, c: 1 }, { r: 2, c: 2 });
  await page.keyboard.press('Meta+m');
  await expect.poll(async () => (await model(page)).merges).toBe('[{"r":1,"c":1,"rs":2,"cs":2}]');
  expect((await model(page)).text).toEqual([['A1+A1-sub', 'B1', 'C1'], ['A2', 'B2+B2-h', ''], ['A3', '', '']]);
  const merged = await model(page);
  await page.keyboard.press('Meta+m');   // 범위 = 합친 칸 그대로 골라져 있다 → 해제
  await expect.poll(async () => (await model(page)).merges).toBeNull();
  const m = await model(page);
  expect(m.text, '해제 = 나머지 빈 칸 · 앵커 글 그대로').toEqual([['A1+A1-sub', 'B1', 'C1'], ['A2', 'B2+B2-h', ''], ['A3', '', '']]);
  expect(m.n).toBe(9);
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => (await model(page)).raw).toBe(merged.raw);
  expect(errs).toEqual([]);
});

test('M4 저장→다시 열기 — merges 키·앵커 상자(블럭 기준) 같음', async ({ page }) => {
  await setup(page);
  await drill(page, 0, 1);
  await dragRange(page, { r: 0, c: 1 }, { r: 0, c: 2 });   // 가로 병합(행 0 — 줄이 cols 에 산다)
  await page.keyboard.press('Meta+m');
  await expect.poll(async () => (await model(page)).merges).toBe('[{"r":0,"c":1,"rs":1,"cs":2}]');
  const b0 = await spanBox(page, { r: 0, c: 1, rs: 1, cs: 2 });
  const m0 = await model(page);
  const snap = await page.evaluate(() => window.serializeProject());
  const errs = await bootApp(page);
  await page.setViewportSize({ width: 1500, height: 1100 });
  await page.evaluate((d) => { document.getElementById('canvas').innerHTML = ''; window.applyProjectData(JSON.parse(d)); }, snap);
  await waitStableRect(page, '#gG');
  const m1 = await model(page);
  expect(m1.raw).toBe(m0.raw);
  expect(m1.n).toBe(8);
  expect(m1.text[0]).toEqual(['A1+A1-sub', 'B1', '']);
  const b1 = await spanBox(page, { r: 0, c: 1, rs: 1, cs: 2 });
  console.log('T204ROW M4 ' + JSON.stringify({ b0, b1 }));
  for (const k of ['x', 'y', 'w', 'h']) expect(close(b1.a[k], b0.a[k]), `다시 연 앵커 ${k}`).toBe(true);
  expect(errs).toEqual([]);
});

/* ★M5 진단(인텔 875363566: 앵커 색 54207 / 넓이 89930 ≈ 60%) — 제품(PNG 에서 덜 칠함) vs 자(넓이를 잘못 잡음)를 «값»으로 가른다.
 *   덤프 T204DIAG: ⑴ 화면(라이브) 그리드를 찍어 같은 셈(라이브도 60% 면 PNG 경로 탓 아님) ⑵ 클론 칸마다 상자·계산된 배경·grid-row/column·패딩·테두리
 *   ⑶ 클론 .grd-inner 의 계산된 트랙 ⑷ PNG 안 앵커 색의 경계 상자(minX..maxX·minY..maxY) vs 클론 앵커 상자(같은 원점) ⑸ 앵커 상자 안 색 상위 6개
 *   PNG 원본은 testInfo 출력에 m5-clone.png · m5-live.png 로 남긴다. */
const DIAG_COLORS = ({ b64, box, want }) => (async () => {   // ⛔page 안 eval 금지(앱 CSP 에 unsafe-eval 없음) — page.evaluate 에 함수째 넘긴다
  const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
  const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
  const x = cv.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, cv.width, cv.height).data;
  const t = [1, 3, 5].map(i => parseInt(want.slice(i, i + 2), 16));
  let n = 0, minX = 1e9, minY = 1e9, maxX = -1, maxY = -1;
  for (let y = 0; y < cv.height; y++) for (let X = 0; X < cv.width; X++) {
    const i = (y * cv.width + X) * 4;
    if (Math.abs(d[i] - t[0]) <= 4 && Math.abs(d[i + 1] - t[1]) <= 4 && Math.abs(d[i + 2] - t[2]) <= 4) { n++; minX = Math.min(minX, X); maxX = Math.max(maxX, X); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  }
  const hist = {};
  if (box) for (let y = Math.max(0, Math.round(box.y)); y < Math.min(cv.height, Math.round(box.y + box.h)); y++) for (let X = Math.max(0, Math.round(box.x)); X < Math.min(cv.width, Math.round(box.x + box.w)); X++) {
    const i = (y * cv.width + X) * 4; const k = '#' + [d[i], d[i + 1], d[i + 2]].map(v => (v >> 3 << 3).toString(16).padStart(2, '0')).join(''); hist[k] = (hist[k] || 0) + 1;
  }
  return { img: [cv.width, cv.height], n, bbox: n ? { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 } : null, top: Object.entries(hist).sort((a, b) => b[1] - a[1]).slice(0, 6) };
})();
const CELL_DUMP = ({ rootSel, baseSel }) => { const root = document.querySelector(rootSel), base = document.querySelector(baseSel).getBoundingClientRect();
  return [...root.querySelectorAll('.grid-block .grd-inner > .grd-cell')].map(c => {
  const r = c.getBoundingClientRect(), cs = getComputedStyle(c);
  return { rc: c.dataset.r + c.dataset.c, x: Math.round(r.left - base.left), y: Math.round(r.top - base.top), w: Math.round(r.width), h: Math.round(r.height),
    bg: cs.backgroundColor, gr: cs.gridRow, gc: cs.gridColumn, pad: cs.padding, bd: cs.borderTopWidth + '/' + cs.borderBottomWidth, mh: cs.minHeight, style: (c.getAttribute('style') || '').slice(0, 160) };
  }); };

test('M5 PNG(제품 캡처 파이프라인) — 앵커 색 픽셀 ≈ 합친 넓이 · 가려진 칸 색 0', async ({ page }, testInfo) => {
  const errs = await setup(page);
  await drill(page, 1, 0);
  await dragRange(page, { r: 1, c: 0 }, { r: 2, c: 1 });
  await page.keyboard.press('Meta+m');
  await expect.poll(async () => (await model(page)).merges).toBe('[{"r":1,"c":0,"rs":2,"cs":2}]');
  await page.evaluate(() => { window.deselectAll?.(); });
  /* ⑴ 라이브 — 화면 그리드를 그대로 찍어 같은 셈(배율이 걸려 있어 넓이는 화면 상자로) */
  const live = await page.evaluate(() => { const g = document.getElementById('gG'); const b = g.getBoundingClientRect(); const a = g.querySelector('.grd-cell[data-r="1"][data-c="0"]').getBoundingClientRect();
    return { box: { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }, area: Math.round(a.width * a.height),
      tracks: { rows: getComputedStyle(g.querySelector('.grd-inner')).gridTemplateRows, cols: getComputedStyle(g.querySelector('.grd-inner')).gridTemplateColumns } }; });
  live.cells = await page.evaluate(CELL_DUMP, { rootSel: '#sG', baseSel: '#gG' });
  const liveShot = await page.locator('#gG').screenshot({ type: 'png' });
  await testInfo.attach('m5-live.png', { body: liveShot, contentType: 'image/png' });
  const liveColors = await page.evaluate(DIAG_COLORS, { b64: liveShot.toString('base64'), box: live.box, want: BG.a2 });
  console.log('T204DIAG M5 live ' + JSON.stringify({ area: live.area, box: live.box, tracks: live.tracks, colors: liveColors, ratio: +(liveColors.n / live.area).toFixed(3) }));
  console.log('T204DIAG M5 liveCells ' + JSON.stringify(live.cells));
  await page.evaluate(async () => {
    const ex = await import('/js/io/export-image.js');
    document.getElementById('__t204clone')?.remove();
    const clone = await ex.prepareCloneForCapture(document.getElementById('sG'), 860, true);
    ex.renderComponentsInClone(clone);
    clone.id = '__t204clone'; clone.style.top = '0px'; clone.style.left = '0px'; clone.style.background = '#ffffff';
    /* ★인텔 da14fdb71 덤프: 클론 앵커 상자(x32 w525)는 맞는데 PNG 의 x32~240 이 #181818(=앱 바탕 #1a1a1a/#1e1e1e 를 8 단위로 묶은 값) —
       grid-save-export-axes 는 «빈 하네스»라 없던 앱 왼쪽 패널(고정)이 (0,0) 에 놓인 클론을 «찍을 때» 덮었다. 제품 PNG 엔 앱 패널이 없다 ⇒ 자 탓.
       ⇒ 찍는 동안만 클론을 맨 위로 — 제품 캡처(CDP 로 클론만 찍음)와 같은 조건. */
    clone.style.zIndex = '2147483647';
    window.__h = Math.ceil(clone.getBoundingClientRect().height);
    /* 넓이는 «클론 안»에서 잰다 — 캔버스는 배율이 걸려 있어 화면 상자와 PNG 픽셀의 자가 다르다 */
    const ar = (r, c) => { const b = clone.querySelector(`.grid-block .grd-cell[data-r="${r}"][data-c="${c}"]`).getBoundingClientRect(); return Math.round(b.width * b.height); };
    window.__area = ar(1, 0); window.__one = ar(1, 2);
    const cb = clone.getBoundingClientRect();
    const an = clone.querySelector('.grid-block .grd-cell[data-r="1"][data-c="0"]').getBoundingClientRect();
    window.__cloneBox = { x: an.left - cb.left, y: an.top - cb.top, w: an.width, h: an.height };
    window.__cloneRect = { w: cb.width, h: cb.height };
    const inner = clone.querySelector('.grid-block .grd-inner');
    window.__cloneTracks = inner ? { rows: getComputedStyle(inner).gridTemplateRows, cols: getComputedStyle(inner).gridTemplateColumns, merges: clone.querySelector('.grid-block')?.dataset.merges || null } : null;
  });
  const cloneCells = await page.evaluate(CELL_DUMP, { rootSel: '#__t204clone', baseSel: '#__t204clone' });
  console.log('T204DIAG M5 cloneCells ' + JSON.stringify(cloneCells));
  const area = await page.evaluate(() => window.__area), one = await page.evaluate(() => window.__one);
  const h = await page.evaluate(() => window.__h);
  await page.setViewportSize({ width: 1500, height: Math.min(4000, Math.max(300, h + 40)) });
  const shot = await page.locator('#__t204clone').screenshot({ type: 'png' });
  await testInfo.attach('m5-clone.png', { body: shot, contentType: 'image/png' });
  { const [box, rect, tracks] = await page.evaluate(() => [window.__cloneBox, window.__cloneRect, window.__cloneTracks]);
    const cc = await page.evaluate(DIAG_COLORS, { b64: shot.toString('base64'), box, want: BG.a2 });
    console.log('T204DIAG M5 clone ' + JSON.stringify({ area, cloneBox: box, cloneRect: rect, tracks, colors: cc, ratio: +(cc.n / area).toFixed(3) })); }
  const px = await page.evaluate(async ([b64, want]) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
    const x = cv.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, cv.width, cv.height).data;
    const hex = (s) => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
    const out = {};
    for (const [k, v] of Object.entries(want)) {
      const t = hex(v); let n = 0;
      for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - t[0]) <= 4 && Math.abs(d[i + 1] - t[1]) <= 4 && Math.abs(d[i + 2] - t[2]) <= 4) n++;
      out[k] = n;
    }
    return { w: img.width, h: img.height, out };
  }, [shot.toString('base64'), { a2: BG.a2, b2: BG.b2, a3: BG.a3, b3: BG.b3, c2: BG.c2 }]);
  console.log('T204ROW M5 ' + JSON.stringify({ area, one, px }));
  expect(px.out.a2 / area, `앵커 색 픽셀 ${px.out.a2} / 합친 상자 넓이 ${area}`).toBeGreaterThan(0.8);
  expect(px.out.a2, '한 칸 넓이보다 확실히 크다').toBeGreaterThan(one * 2.5);
  expect([px.out.b2, px.out.a3, px.out.b3], '가려진 칸 색은 PNG 에 없다').toEqual([0, 0, 0]);
  expect(px.out.c2, '[전제] 안 합친 칸은 찍힌다').toBeGreaterThan(one * 0.5);
  expect(errs).toEqual([]);
});

/* ★M6 진단(인텔 875363566: toBe 불일치) — 코드 읽기 근거: Figma 일반 폴백은 글자를 `[class^="tb-"]`·`.annot-label` 로만 줍는다(export-figma-json.js:1099)
 *   그런데 그리드 줄 HTML 에는 tb- 클래스가 없다(grid-block.js 의 tb- 는 tb-hl·tb-dot 리치텍스트 명부뿐) ⇒ 그리드 칸 글은 «원래» Figma 로 안 나간다(기존 한계 · 병합과 무관).
 *   ⇒ 옛 단언 「B2 정확히 한 번」은 없는 능력을 전제한 자였다. 덤프 T204DIAG M6 이 그 값을(texts·JSON 전체에 B2/C2 등장 수) 보여 준다.
 *   남기는 단언(병합이 바꿀 수 있는 것만): 그리드가 나간다 · 높이 = 화면 높이 · 가려진 칸 글(C2)은 JSON 어디에도 없다.
 *   ★0.9.12(현빈 결정 #4 · FIGMA-GRID-CELL-TEXT-NOT-EXPORTED-01): 칸 글(.grd-line)이 나가게 됐다 ⇒ 옛 단언 「B2 정확히 한 번」을 되살린다. */
test('M6 Figma JSON — 그리드가 나가고 높이 = 화면 높이 · 가려진 칸 글 없음 · 앵커 글 한 번', async ({ page }) => {
  const errs = await setup(page);
  await drill(page, 1, 1);
  await dragRange(page, { r: 1, c: 1 }, { r: 1, c: 2 });
  await page.keyboard.press('Meta+m');
  await expect.poll(async () => (await model(page)).merges).toBe('[{"r":1,"c":1,"rs":1,"cs":2}]');
  const r = await page.evaluate(async () => {
    const ps = { bg: '#eeeeee', padX: 0 };
    const { state } = await import('/js/globals.js');
    state.pages = [{ canvas: document.getElementById('canvas').innerHTML, pageSettings: ps }]; state.pageSettings = ps;
    const json = window.buildFigmaExportJSON(null);
    const g = json.sections[0].blocks.find(b => b.kind === 'grid');
    const flat = JSON.stringify(json);
    /* 0.9.12 — 칸 글이 나가면서 옆 섹션 그리드 gH(같은 SCENE · 병합 안 함)의 C2·B2 도 «화면 그대로» 실린다 ⇒ 병합 그리드 gG 몫은 gG 블럭 안에서 센다 */
    const gH = json.sections[1] && json.sections[1].blocks.find(b => b.kind === 'grid');
    const inG = JSON.stringify(g || {}), inH = JSON.stringify(gH || {});
    return { g, liveH: document.querySelector('#gG').offsetHeight, nB2: inG.split('"B2"').length - 1, nC2: inG.split('C2').length - 1, nB1: inG.split('"B1"').length - 1,
      nC2all: flat.split('C2').length - 1, nC2H: inH.split('"C2"').length - 1, kinds: json.sections[0].blocks.map(b => b.type + ':' + (b.kind || '')) };
  });
  const texts = (r.g?.texts || []).map(t => t.t);
  console.log('T204DIAG M6 ' + JSON.stringify({ texts, h: r.g?.height, liveH: r.liveH, nB2: r.nB2, nB1: r.nB1, nC2: r.nC2, nC2H: r.nC2H, nC2all: r.nC2all, kinds: r.kinds }));
  expect(r.g, '[전제] 그리드가 나갔다').toBeTruthy();
  expect(r.nC2, '가려진 칸 글은 병합 그리드(gG) 어디에도 없다').toBe(0);
  expect([r.nC2H, r.nC2all], '[지킴] 옆 그리드 gH(병합 안 함)의 C2 는 «한 번»만 — JSON 전체의 C2 도 그 하나뿐').toEqual([1, 1]);
  expect(r.nB2, '합친 칸(앵커) 글은 JSON 에 정확히 한 번 — 0.9.12 FIGMA-GRID-CELL-TEXT-NOT-EXPORTED-01 로 칸 글이 나간다').toBe(1);
  expect(close(r.g.height, r.liveH, 1), `높이 ${r.g.height} vs 화면 ${r.liveH}`).toBe(true);
  expect(errs).toEqual([]);
});

test('M7 행 지우기(병합 안) = 줄어듦 · 열 옮기기(가로지름) = 막힘+토스트 · 범위가 합친 칸 일부만 걸치면 통째로 넓힘', async ({ page }) => {
  const errs = await setup(page);
  await drill(page, 0, 0);
  await dragRange(page, { r: 0, c: 0 }, { r: 1, c: 1 });
  await page.keyboard.press('Meta+m');
  await expect.poll(async () => (await model(page)).merges).toBe('[{"r":0,"c":0,"rs":2,"cs":2}]');
  /* 범위 (1,2)→(2,1) 를 끌면 합친 칸(0,0)-(1,1)을 걸친다 → (0,0)-(2,2) 로 넓어진다 */
  await dragRange(page, { r: 2, c: 1 }, { r: 1, c: 2 });
  await expect.poll(() => page.evaluate(() => window.grdGetRange(document.getElementById('gG')))).toEqual({ r0: 0, c0: 0, r1: 2, c1: 2 });
  /* 열 옮기기: 열 1(합친 칸 안)을 끝으로 → 막힘 */
  const moved = await page.evaluate(() => window.moveGridCol(document.getElementById('gG'), 1, 2));
  expect(moved).toBe(false);
  expect(await toast(page)).toContain('합친 칸');
  expect((await model(page)).merges).toBe('[{"r":0,"c":0,"rs":2,"cs":2}]');
  /* 행 0(합친 칸 안) 지우기 → 병합이 한 행 줄어 (0,0) 1×2 가 된다 */
  const del = await page.evaluate(() => window.grdDeleteBand(document.getElementById('gG'), 'row', 0));
  expect(del).toBe(true);
  expect((await model(page)).merges).toBe('[{"r":0,"c":0,"rs":1,"cs":2}]');
  /* 열 2(합친 칸 밖)는 옮겨진다 — 합친 칸이 안 찢긴다 */
  const ok2 = await page.evaluate(() => window.moveGridCol(document.getElementById('gG'), 2, 0));
  expect(ok2).toBe(true);
  expect((await model(page)).merges).toBe('[{"r":0,"c":1,"rs":1,"cs":2}]');
  expect(errs).toEqual([]);
});

test('M8 MCP 입구 merges — 겹침·1×1·범위 밖·모르는 필드 거절 · 가려진 칸 patchCell 거절 · 정상값은 가려진 칸 비움', async ({ page }) => {
  const errs = await setup(page);
  const r = await page.evaluate(() => {
    const U = (p) => { const x = window.updateGridBlock('gG', p); return x.ok ? 'ok' : x.code + ':' + x.message; };
    return {
      overlap: U({ merges: [{ r: 0, c: 0, rs: 2, cs: 2 }, { r: 1, c: 1, rs: 1, cs: 2 }] }),
      one: U({ merges: [{ r: 0, c: 0, rs: 1, cs: 1 }] }),
      out: U({ merges: [{ r: 2, c: 2, rs: 2, cs: 1 }] }),
      extra: U({ merges: [{ r: 0, c: 0, rs: 2, cs: 1, x: 1 }] }),
      good: U({ merges: [{ r: 1, c: 0, rs: 2, cs: 1 }] }),
      hidden: U({ patchCell: { r: 2, c: 0, bg: '#000000' } }),
      anchor: U({ patchCell: { r: 1, c: 0, bg: '#000000' } }),
    };
  });
  expect(r.overlap).toContain('overlaps');
  expect(r.one).toContain('one cell');
  expect(r.out).toContain('out of range');
  expect(r.extra).toContain('unknown field');
  expect(r.good).toBe('ok');
  expect(r.hidden).toContain('hidden by a merge');
  expect(r.anchor).toBe('ok');
  const m = await model(page);
  expect(m.text[2][0], '가려진 칸 비움(UI 와 같은 규칙)').toBe('');
  expect(m.text[1][0]).toBe('A2');
  const un = await page.evaluate(() => window.updateGridBlock('gG', { merges: null }).ok);
  expect(un).toBe(true);
  expect((await model(page)).merges).toBeNull();
  expect(errs).toEqual([]);
});

test('M9 가장자리에 닿은 병합 — 앞 행/열을 지워도 모양 유지 · MCP cells 는 가려진 칸에 안 쓴다(해제 = 빈 칸) · 붙여넣기는 통째 덮은 병합을 풀고(Q8) 밖 칸은 안 건드림', async ({ page }) => {
  const errs = await setup(page);
  const r = await page.evaluate(() => {
    const g = document.getElementById('gG');
    const out = {};
    const txt = () => window.getGridModel(g).cells.map(row => row.map(c => (c.lines || []).map(l => l.text).join('+')));
    window.updateGridBlock('gG', { merges: [{ r: 1, c: 1, rs: 2, cs: 2 }] });       // 마지막 행·열에 닿는 2×2
    /* 붙여넣기(0.9.12 Q8 계약 변경) — 2×2 클립을 병합 B2:C3 에 통째로 ⇒ 병합 풀림 · 넷 다 씀 · 행 0·열 0(범위 밖)은 그대로 */
    const pclip = { h: 2, w: 2, cells: [[{ lines: [{ type: 'body', text: 'P1' }] }, { lines: [{ type: 'body', text: 'P2' }] }], [{ lines: [{ type: 'body', text: 'P3' }] }, { lines: [{ type: 'body', text: 'P4' }] }]] };
    out.beforePaste = txt();
    out.paste = window.pasteGridRange(g, pclip, { r: 1, c: 1 });
    out.pasteMerges = g.dataset.merges ?? null;
    out.afterPaste = txt();
    window.updateGridBlock('gG', { merges: [{ r: 1, c: 1, rs: 2, cs: 2 }] });       // 다시 합쳐 아래 지우기·MCP 를 옛 꼴 그대로 잰다
    out.delRow = window.removeGridRow(g, 0) && g.dataset.merges;                   // → {r:0,c:1,rs:2,cs:2}
    out.delCol = window.removeGridCol(g, 0) && g.dataset.merges;                   // → {r:0,c:0,rs:2,cs:2}
    const m = window.getGridModel(g);
    const full = m.cells.map(row => row.map(c => ({ lines: [{ type: 'body', text: 'X' }] })));
    out.mcp = window.updateGridBlock('gG', { cells: full }).ok;
    out.afterMcp = window.getGridModel(g).cells.map(row => row.map(c => (c.lines || []).map(l => l.text).join('+')));
    window.gridUnmergeAt(g, 0, 0);
    out.afterUnmerge = window.getGridModel(g).cells.map(row => row.map(c => (c.lines || []).map(l => l.text).join('+')));
    return out;
  });
  expect(r.delRow).toBe('[{"r":0,"c":1,"rs":2,"cs":2}]');
  expect(r.delCol).toBe('[{"r":0,"c":0,"rs":2,"cs":2}]');
  expect(r.paste).toEqual({ written: 4, dropped: 0 });
  expect(r.pasteMerges, '통째 덮은 병합은 풀린다(Q8)').toBeNull();
  expect(r.afterPaste.map(row => row.slice(1)).slice(1), '가려졌던 칸에도 클립 값').toEqual([['P1', 'P2'], ['P3', 'P4']]);
  expect(r.afterPaste[0], '범위 밖 행 0 그대로').toEqual(r.beforePaste[0]);
  expect(r.afterPaste.map(row => row[0]), '범위 밖 열 0 그대로').toEqual(r.beforePaste.map(row => row[0]));
  expect(r.mcp).toBe(true);
  expect(r.afterMcp).toEqual([['X', ''], ['', '']]);
  expect(r.afterUnmerge, '해제 = 나머지 빈 칸(숨은 글이 안 나온다)').toEqual([['X', ''], ['', '']]);
  expect(errs).toEqual([]);
});

test('M10 합친 칸을 지나는 행 머리띠 → Delete = 그 행 지우기(병합 줄어듦) · MCP cells 가 가려진 칸 글은 ignoredProps 로 말한다', async ({ page }) => {
  const errs = await setup(page);
  const mcp = await page.evaluate(() => {
    window.updateGridBlock('gG', { merges: [{ r: 0, c: 0, rs: 2, cs: 1 }] });
    const m = window.getGridModel(document.getElementById('gG'));
    const cells = m.cells.map(row => row.map(c => ({ ...c })));
    cells[1][0] = { lines: [{ type: 'body', text: 'HIDDEN' }] };
    const r = window.updateGridBlock('gG', { cells });
    return { ok: r.ok, ignored: r.ignoredProps || [], hint: r.hint || '' };
  });
  expect(mcp.ok).toBe(true);
  expect(mcp.ignored).toEqual(['cells[1][0].lines']);
  expect(mcp.hint).toContain('hidden by the merge');
  await page.evaluate(() => window.clearHistory?.());
  await selectGrid(page);
  await page.waitForSelector('#ss-handles-overlay > .grd-headband[data-axis="row"][data-i="1"]');
  const b = await waitStableRect(page, '#ss-handles-overlay > .grd-headband[data-axis="row"][data-i="1"]');
  await page.mouse.click(b.cx, b.cy);
  await expect.poll(() => page.evaluate(() => window.grdGetRange(document.getElementById('gG')))).toEqual({ r0: 1, c0: 0, r1: 1, c1: 2, axis: 'row' });
  /* 범위 상자 = 그 행만(합친 칸 앵커가 위 행에 있어도 위로 안 늘어난다) */
  const box = await page.evaluate(() => {
    const r = document.querySelector('#ss-handles-overlay > .grd-range-rect').getBoundingClientRect();
    const t = document.querySelector('#gG > .grd-inner > .grd-cell[data-r="1"]:not([data-rs])').getBoundingClientRect();
    return { top: r.top, h: r.height, tTop: t.top, tH: t.height };
  });
  expect(Math.abs(box.top - box.tTop) <= 1.5 && Math.abs(box.h - box.tH) <= 1.5, JSON.stringify(box)).toBe(true);
  await page.keyboard.press('Delete');
  await expect.poll(async () => (await model(page)).merges).toBeNull();   // 2×1 → 1×1 = 사라짐
  const m = await model(page);
  expect(m.text.length).toBe(2);
  expect(m.text[0][0]).toBe('A1+A1-sub');
  expect(await toast(page)).not.toContain('아직 안 돼요');
  expect(errs).toEqual([]);
});

async function tapRowBand(page, i) {
  const sel = `#ss-handles-overlay > .grd-headband[data-axis="row"][data-i="${i}"]`;
  await page.waitForSelector(sel);
  const b = await waitStableRect(page, sel);
  await page.mouse.click(b.cx, b.cy);
  await expect.poll(() => page.evaluate(() => window.grdGetRange(document.getElementById('gG'))?.axis)).toBe('row');
}
test('M11 합친 칸을 «걸친» 행 머리띠 ⌘M = 막고 토스트(상자 밖 칸 무변)', async ({ page }) => {
  const errs = await setup(page);
  /* (「합친 칸 안의 머리띠 = 해제」 꼴은 손으로 못 만든다 — 행 전체가 합쳐지면 잴 트랙이 없어 그 머리띠가 안 뜬다 · 판정 코드만 있음) */
  await page.evaluate(() => { window.updateGridBlock('gG', { merges: [{ r: 1, c: 1, rs: 2, cs: 1 }] }); window.clearHistory?.(); const t = document.getElementById('editor-toast'); if (t) t.textContent = ''; });
  const before = await model(page);
  await selectGrid(page);
  await tapRowBand(page, 1);
  await page.keyboard.press('Meta+m');
  /* 적대 리뷰 4회차: 그 머리띠 상자는 그려진다(열 0·2 는 한 칸짜리 트랙이 있다) */
  expect(await page.evaluate(() => !!document.querySelector('#ss-handles-overlay > .grd-range-rect'))).toBe(true);
  await expect.poll(() => toast(page)).toContain('합친 칸에 걸쳐');
  expect((await model(page)).raw, '아무 칸도 안 바뀐다').toBe(before.raw);
  expect(errs).toEqual([]);
});

/* ★278행 GRID-CMD-M-EATS-SECTION-MERGE-01(대성 261126 · 미카사 11판) — 그리드를 고르고 칸 범위 없이 ⌘M = 섹션 합치기로 새면 안 되고 이유를 말한다.
 *   gH 는 둘째 섹션(sH) 안이라 «바로 위 섹션과 합치기»가 돌면 섹션이 하나로 준다 · mergeSelectedSectionUp 부름 수도 센다. 길 셋: 그리드만 · 줄 드릴 · 범위 뒤 Esc.
 *   바닥 판(b3d2c38d9) 실측: 세 길 모두 섹션 둘 그대로 · 토스트 «» = 조용한 무동작(이유 없음) → 이유 칸이 빨강. */
test('M12 그리드 맥락 · 칸 범위 없음 ⌘M = 섹션 합치기 안 함(섹션 둘 그대로 · 칸 무변 · 이유 토스트)', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => document.getElementById('gH').scrollIntoView({ block: 'center' }));
  const hCell = (r, c) => `#gH > .grd-inner > .grd-cell[data-r="${r}"][data-c="${c}"]`;
  await page.evaluate(() => { const f = window.mergeSelectedSectionUp; window.__secMergeCalls = 0; window.mergeSelectedSectionUp = (...a) => { window.__secMergeCalls++; return f?.(...a); }; });
  const before = await model(page, 'gH');
  const nSec = () => page.evaluate(() => document.querySelectorAll('#canvas > .section-block').length);
  const probe = (tag) => page.evaluate((tag) => {
    const g = document.getElementById('gH');
    return `${tag} sel=[${[...document.querySelectorAll('#canvas .selected')].map(e => e.id || e.className.split(' ')[0]).join(',')}] rng=${JSON.stringify(window.grdGetRange?.(g) || null)} line=${JSON.stringify(window.grdGetActiveLine?.(g) || null)} ae=${document.activeElement?.tagName}.${document.activeElement?.className || ''}`;
  }, tag);
  const res = [];
  for (const way of ['grid', 'drill', 'esc']) {
    const c = await waitStableRect(page, hCell(2, 0));
    await clickAt(page, c.cx, c.cy, { sel: 'div#gH' }, { label: '그리드 gH 고르기' });
    await page.waitForFunction(() => document.getElementById('gH').classList.contains('selected'));
    if (way !== 'grid') {
      const l = await waitStableRect(page, `#gH [data-r="1"][data-c="1"][data-line="0"]`);
      await clickAt(page, l.cx, l.cy, { sel: `#gH [data-r="1"][data-c="1"][data-line="0"]` }, { label: '줄 11' });
      await page.waitForFunction(() => !!window.grdGetActiveLine(document.getElementById('gH')));
      await page.evaluate(() => document.activeElement?.blur?.());
    }
    if (way === 'esc') {
      const a = await waitStableRect(page, hCell(1, 1)), b = await waitStableRect(page, hCell(2, 2));
      await page.mouse.move(a.cx, a.cy); await page.mouse.down(); await page.mouse.move(b.cx, b.cy, { steps: 8 }); await page.mouse.up();
      await page.waitForFunction(() => !!window.grdGetRange(document.getElementById('gH')));
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !window.grdGetRange(document.getElementById('gH')));
    }
    await page.evaluate(() => { const t = document.getElementById('editor-toast'); if (t) t.textContent = ''; });
    console.log('[실측] M12 ' + await probe(way + ' 앞'));
    await page.keyboard.press('Meta+m');
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));   // 키 처리(동기) 뒤 두 프레임
    const got = { way, calls: await page.evaluate(() => window.__secMergeCalls), sec: await nSec(), same: (await model(page, 'gH')).raw === before.raw, toast: await toast(page) };
    console.log('[실측] M12 ' + await probe(way + ' 뒤') + ' ' + JSON.stringify(got));
    res.push(got);
    if (got.sec !== 2) break;   // 섹션이 합쳐졌으면 장면이 깨졌다 — 다음 길은 못 잰다
  }
  for (const g of res) {
    expect(g.calls, `${g.way}: 섹션 합치기 문을 안 부른다`).toBe(0);
    expect(g.sec, `${g.way}: 섹션 합치기로 새지 않는다`).toBe(2);
    expect(g.same, `${g.way}: 칸 무변`).toBe(true);
    expect(g.toast, `${g.way}: 이유 = 칸 범위`).toContain('칸');
  }
  expect(errs).toEqual([]);
});

/* ★278행 후속(미카사 Q-278 손 순서 · 지디 ⓐ 261126) — 칸 1·1 두 번(고르기 → 드릴) → 칸 1·2 ⇧클릭 → ⌘M.
 *   옛 판: ⇧클릭이 블럭 넣고빼기(toggleBlockSelect)로 가 그리드가 풀리고 섹션만 남아 ⌘M = 섹션 합치기(13→12).
 *   기대(구글 시트 «⇧클릭 = 앵커에서 그 칸까지 범위 넓히기»): 범위 A1:B1 · 섹션 고름 그대로 · ⌘M = 칸 병합 · 섹션 수 그대로 · ⌘Z 한 번 = 병합 전. */
test('M13 드릴한 칸에서 ⇧클릭 = 칸 범위 넓히기(섹션 고름 아님) → ⌘M 칸 병합 · 섹션 수 그대로 · ⌘Z 한 번', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate(() => document.getElementById('gH').scrollIntoView({ block: 'center' }));
  const hCell = (r, c) => `#gH > .grd-inner > .grd-cell[data-r="${r}"][data-c="${c}"]`;
  const hLine = `#gH [data-r="0"][data-c="0"][data-line="0"]`;
  const before = await model(page, 'gH');
  const nSec = () => page.evaluate(() => document.querySelectorAll('#canvas > .section-block').length);
  const sel = () => page.evaluate(() => [...document.querySelectorAll('#canvas .selected')].map(e => e.id || e.className.split(' ')[0]).join(','));
  const n0 = await nSec();
  const l = await waitStableRect(page, hLine);
  await clickAt(page, l.cx, l.cy, { sel: 'div#gH' }, { label: '칸 1·1 — 그리드 고르기' });
  await page.waitForFunction(() => document.getElementById('gH').classList.contains('selected'));
  await clickAt(page, l.cx, l.cy, { sel: hLine }, { label: '칸 1·1 — 드릴' });
  await page.waitForFunction(() => !!window.grdGetActiveLine(document.getElementById('gH')));
  const b = await waitStableRect(page, hCell(0, 1));
  await page.keyboard.down('Shift'); await page.mouse.click(b.cx, b.cy); await page.keyboard.up('Shift');
  const after = { sel: await sel(), rng: await page.evaluate(() => window.grdGetRange(document.getElementById('gH'))), multi: await page.evaluate(() => document.querySelectorAll('#canvas .section-block.multi-selected').length) };
  console.log('[실측] M13 ⇧클릭 뒤 ' + JSON.stringify(after));
  await page.keyboard.press('Meta+m');
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const merged = { sec: await nSec(), merges: (await model(page, 'gH')).merges };
  console.log('[실측] M13 ⌘M 뒤 ' + JSON.stringify(merged));
  expect(merged.sec, '★섹션 합치기로 새지 않는다').toBe(n0);
  expect(after.sel, '★⇧클릭 뒤에도 그리드가 골라져 있다(섹션만 남지 않음)').toBe('sH,gH');
  expect(after.multi, '섹션 여럿 고름 0').toBe(0);
  expect(after.rng, '★범위 = 드릴한 칸(앵커) ~ ⇧클릭 칸').toEqual({ r0: 0, c0: 0, r1: 0, c1: 1 });
  expect(merged.merges, '★⌘M = 그 범위 칸 병합').toBe('[{"r":0,"c":0,"rs":1,"cs":2}]');
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => (await model(page, 'gH')).raw, '⌘Z 한 번 = 병합 전 바이트').toBe(before.raw);
  expect(await nSec()).toBe(n0);
  expect(errs).toEqual([]);
});
