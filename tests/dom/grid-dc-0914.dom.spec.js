/* grid-dc-0914.dom.spec.js — 0.9.14 ② 옛 그리드 «대상» 고르개 · 칸 꾸미기 → 표준 절 · Grid picker 머리 · Position 안쪽 정렬 · 탭
 *   근거 = 345 grid v1.1(현빈 OK 13678) · 13671(Grid picker) · 13703(포지션절) · 11848·12108(흐림+까닭) · DESIGN-②-grid.md §2·§3 · 대성 판정(U5 cellpady A R C K · 눈 B A K).
 *   바탕 C8 9cb66a7b9 = #grd-target 없음 → 빨강 · 고친 머리 e3e767711(test.fail 둘 = 알려진 어긋남).
 *   양성대조: T3 — prop-grid.js 에서 #grd-cell-radius 하나를 뺀 판을 실으면 표 자가 그 칸을 «없음» 으로 잡는다. */
const { test, expect } = require('@playwright/test');
const { bootApp, ROOT, src } = require('./_root-harness.js');
const { toChild, toSelf } = require('./_align-child.js');   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 줄 하나 + 끝 토글 · «안의 블럭 정렬» = [data-float-align-row="child"](_align-child.js) · 재는 것 무변

const SEL = { r: 1, c: 1, li: 0 };   // 0 번이 아닌 칸 — «늘 0 행/열에 쓰는» 고침도 빨강
const ALL = ['0,0', '0,1', '1,0', '1,1'], ROW = ['1,0', '1,1'], COL = ['0,1', '1,1'], ONE = ['1,1'];

async function scene(page, { addr = SEL, overlay } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page, { overlay });
  await page.evaluate((addr) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="kS" data-section="1"><div class="section-hitzone"></div><div class="section-inner"><div class="row" id="kR" data-layout="stack"></div></div></div>');
    const { block: g } = window.makeGridBlock({ cols: [0, 1].map(() => ({ width: 1, lines: [{ type: 'body', text: '글' }] })), rows: [{ height: 200 }, { height: 200 }] });
    g.id = 'kG'; document.getElementById('kR').appendChild(g); window.rebindAll?.(); window.renderGridBlock(g); window.applyZoom?.(100);
    window.updateGridBlock('kG', { cells: [0, 1].map(() => [0, 1].map(() => ({ lines: [{ type: 'body', text: '글' }] }))), cellBorderWidth: 1 });   // cols[].lines 는 첫 행만 채운다 · 테두리 켬 = 굵기 칸이 보임
    g.classList.add('selected');   // 앱처럼 «고른» 블럭 — 쓰기 뒤 패널이 다시 그려진다
    window.showGridProperties(g, null);
    if (addr) { window.grdSetActiveLine(g, addr); window.showGridProperties(g, addr); }
  }, addr);
  return errs;
}
const target = async (page, t) => { await page.selectOption('#grd-target', t); await expect(page.locator('#grd-target')).toHaveValue(t); };
const model = (page) => page.evaluate(() => window.getGridModel(document.getElementById('kG')));
/* 캔버스에 «그려진» 값 — 칸마다 */
const canvas = (page) => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#kG .grd-cell')].map((el) => {
  const s = getComputedStyle(el), box = el.getBoundingClientRect();
  const text = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent.trim() ? 1 : 2) }).nextNode();
  const range = document.createRange(); range.selectNodeContents(text); const t = range.getBoundingClientRect();
  return [`${el.dataset.r},${el.dataset.c}`, { bg: s.backgroundColor, img: s.backgroundImage, size: s.backgroundSize, pos: s.backgroundPosition,
    pt: s.paddingTop, pl: s.paddingLeft, rad: s.borderTopLeftRadius, x: Math.round((t.left - box.left) * el.offsetWidth / box.width), y: Math.round((t.top - box.top) * el.offsetWidth / box.width) }];   // 칸 좌표계(CSS px) — 늦게 걸리는 화면 줌에 안 흔들리게
})));
const changed = (a, b, key) => Object.keys(a).filter((k) => (typeof a[k][key] === 'number' ? Math.abs(a[k][key] - b[k][key]) > 6 : a[k][key] !== b[k][key])).sort();   // 6px = 줌 반올림 여유(정렬 이동은 60px 넘음)
/* act → key 가 바뀐 칸이 정확히 cells · 돌려주는 값 = 뒤 캔버스 */
async function writes(page, what, act, key, cells) {
  const before = await canvas(page);
  await act();
  await expect.poll(async () => changed(before, await canvas(page), key), { message: `★${what} — 캔버스에서 ${key} 가 바뀐 칸` }).toEqual(cells);
  return canvas(page);
}
const type = (page, id, v) => async () => { const el = page.locator('#' + id); await el.fill(String(v)); await el.press('Enter'); };
const pick = (page, id, v) => async () => { await page.selectOption('#' + id, v); };
const click = (page, sel) => async () => { await page.click(sel); };
/* 색 = 견본(color input) 길 — 피커가 닫힐 때 내는 input·change */
const color = (page, id, v) => async () => { await page.locator('#' + id).evaluate((el, v) => { el.value = v; for (const n of ['input', 'change']) el.dispatchEvent(new Event(n, { bubbles: true })); }, v); };

/* ── T1 고르개 ── */
test('T1 «대상» 고르개 — 블럭만 = 둘 · 칸 고르면 다섯(처음 = 칸) · 옛 스코프칩 0', async ({ page }) => {
  const errs = await scene(page, { addr: null });
  const opts = () => page.locator('#grd-target option').evaluateAll((os) => os.map((o) => [o.value, o.textContent.trim()]));
  expect(await opts()).toEqual([['block', 'Grid block'], ['all', 'All cells']]);
  await expect(page.locator('#grd-target')).toHaveValue('block');
  await page.evaluate((a) => { const g = document.getElementById('kG'); window.grdSetActiveLine(g, a); window.showGridProperties(g, a); }, SEL);
  expect(await opts()).toEqual([['block', 'Grid block'], ['all', 'All cells'], ['row', 'Row 2'], ['col', 'Column B'], ['cell', 'Cell B2']]);   // ★기대 바뀜(train 영어 낱말 빚 · e8513a0e3 옛 그리드 패널 낱말 · 지디 판 · 탑 261215 · 옛 «칸 B2»)
  await expect(page.locator('#grd-target')).toHaveValue('cell');
  expect(await page.locator('[id^="grd-scope-"], #grd-cell-toggle, #grd-cellall-toggle').count(), '★옛 칩·접이 머리').toBe(0);
  expect(errs).toEqual([]);
});

/* ── T2·T3 §2 표 — [칸, 산 대상] · B 블럭 A 모든 칸 R 행 C 열 K 칸 · 나머지 대상 = 흐림+까닭(숨김 ✗) ── */
const T = { B: 'block', A: 'all', R: 'row', C: 'col', K: 'cell' };
const DIM_EN = { block: 'the grid block', all: 'all cells', row: 'a row', col: 'a column', cell: 'a cell' };   // #322 흐림 글 쪽 정답(제품 _GRD_TARGET_EN 와 따로 적음 = 독립 자)
const TABLE = [
  ['#grd-float-toggle', 'B'], ['[data-sec="position"] [data-float-align="c"]', 'B'], ['[data-align-text-chain]', 'B'],
  ['#grd-width-mode', 'B'], ['#grd-cellpady-number', 'ARCK'], ['#grd-cellall-padding', 'ARC'], ['#grd-cell-padding', 'K'],
  ['#grd-cellall-align', 'AC'], ['#grd-cellall-valign', 'AR'], ['#grd-cell-align', 'K'], ['#grd-cell-valign', 'K'],
  ['#grd-cols-number', 'B'], ['#grd-rows-number', 'B'], ['#grd-col-gap-number', 'B'], ['#grd-row-gap-number', 'B'],
  ['#grd-col-ratio', 'BC'], ['.grd-row-h-item', 'BR'],
  ['#grd-cellall-bg-hex', 'ARC'], ['#grd-cell-bg-hex', 'K'], ['#grd-cell-img-btn', 'K'],
  ['#grd-border-w-number', 'BA'], ['#grd-stroke-on', 'BA'], ['#grd-opacity', 'B'], ['#grd-app-eye', 'BAK'], ['#grd-cellall-radius', 'A'], ['#grd-cell-radius', 'K'],
  ['#grd-typo-size-number', 'K'], ['#grd-line-add-kind', 'K'], ['#blk-tpl-name', 'B'],
];
/* ★기대 바뀜(#289 지디 판 «#287 직계만» · 탑 261219 · s0fill 32c2d14a1 · 직속 글 0 = 사슬 닿을 글 없음) — 대상 = 블럭일 때 사슬 = 산 → 흐림+«글 없음» 까닭: 옛 그리드 칸 글 줄은 .text-block 아님 · 사슬 켜도 꺼도 칸 글 정렬 같음(그리드 제 정렬 · 아이맥 탐 261219) */
const WHY289 = "Can't change when the block has no text", NOTEXT = (sel, t) => sel === '[data-align-text-chain]' && t === 'block';
const openFolds = (page) => page.evaluate(() => {
  for (let i = 0; i < 3; i++) document.querySelectorAll('#panel-right [aria-expanded="false"]:not([aria-haspopup]):not(select), #panel-right .prop-section-title[role="button"][title="펼치기"]').forEach((e) => e.click());
});
async function judge(page, targets = Object.values(T)) {
  const bad = [];
  for (const t of targets) {
    await target(page, t);
    await openFolds(page);
    if (t === 'block') await toChild(page);   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 줄 하나 + 끝 토글 · «안의 블럭 정렬» = [data-float-align-row="child"](_align-child.js) · 재는 것 무변 — 대상 = 블럭: 사슬·정렬 c 는 «안의 블럭 정렬» 모드에서 산다(«나» 모드 사슬 흐림 = 15545 뜻)
    const probe = () => page.evaluate((sels) => sels.map((s) => {
      const el = document.querySelector('#panel-right ' + s); if (!el) return { st: '없음' };
      if (!el.getClientRects().length) return { st: '숨음' };
      /* ★기대 바뀜(gridset3 · 지디 09:4x · S1 301138ad3 DISABLED-TEXT-INPUT-TO-ARIA-01) — 흐림 = native disabled «또는» aria-disabled="true"(숫자·글 칸 = readonly + aria-disabled) · Appearance 눈(#grd-app-eye)은 모든 대상에서 «보류» aria 흐림(현빈 261124 10:59 · 제 까닭 title 지킴 301138ad3) = 아래 면제(옛 :41 면제 넓힘 · 그 칸 하나 · «보류» title 일 때만) */
      return { st: (el.disabled || el.getAttribute('aria-disabled') === 'true') ? '흐림' : '산', aria: el.getAttribute('aria-disabled'), title: el.title };
    }), TABLE.map(([s]) => s));
    const got = await probe();
    const compTab = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]');   // f2 켬 머리 — 그리드 전용 칸은 Component 탭에 산다: 숨은 칸만 그 탭에서 다시 본다
    if (got.some((g) => g.st === '숨음') && await compTab.count()) {
      await compTab.click(); await openFolds(page);
      const got2 = await probe();
      got2.forEach((g, i) => { if (got[i].st === '숨음') got[i] = g; });
      await page.click('#panel-right .prop-panel-tabs [data-rp-tab="design"]');
    }
    const held = (sel, g) => sel === '#grd-app-eye' && g.aria === 'true' && /— on hold · /.test(g.title);   // ★기대 바뀜(train 영어 낱말 빚 · c36ed65dc→226da7816 «블럭 보이기 — 보류…» → «Block visibility — on hold · sections only for now» · 지디 판 · 탑 261215 · 대성 좁힘: 영어 하나만)   // 눈 보류(어느 대상이든 흐림) — 표 밖
    const nWant = TABLE.filter(([s, live], i) => !held(s, got[i]) && (NOTEXT(s, t) || ![...live].some((k) => T[k] === t))).length, nGot = got.filter((g, i) => !held(TABLE[i][0], g) && g.st === '흐림').length;   // 흐린 칸 수 = 표와 같음(지디 09:4x)
    if (nGot !== nWant) bad.push(`${t} 흐린 칸 수 ${nGot}(기대 ${nWant})`);
    TABLE.forEach(([sel, live], i) => {
      if (held(sel, got[i])) return;
      if (NOTEXT(sel, t)) { const g = got[i]; if (!(g.st === '흐림' && g.aria === 'true' && g.title === WHY289)) bad.push(`${t} ${sel}: ${g.st}·${g.title}(기대 흐림+«${WHY289}» · #289)`); return; }
      const want = [...live].some((k) => T[k] === t) ? '산' : '흐림', g = got[i];
      if (g.st !== want) bad.push(`${t} ${sel}: ${g.st}(기대 ${want})`);
      else if (want === '흐림' && !(g.aria === 'true' && g.title === `Locked: target is ${DIM_EN[t]}${sel === '#grd-cellpady-number' && t === 'block' ? ' — set in All cells' : ''}` && (g.title.length <= 40 || sel === '#grd-cellpady-number'))) bad.push(`${t} ${sel}: 흐림 까닭 aria=${g.aria} title=«${g.title}»`);   /* ★기대 바뀜(#322 · f8 · 지디 261217 ⓑ): 칸·절째·사슬 흐림 title = 한 글(_GRD_DIM_WHY) «글자 그대로» 같음 · 40자 한도 그대로(꼬리 칸만 예외 = 옛 그대로) · 한 곳만 바꾸면 빨 */
      else if (want === '산' && g.aria === 'true' && sel !== '#grd-app-eye') bad.push(`${t} ${sel}: 산 칸인데 aria-disabled`);
    });
  }
  return bad;
}
for (const [name, targets] of [['T2 대상 = 모든 칸·행·열·칸', ['all', 'row', 'col', 'cell']], ['T2a 대상 = 그리드 블럭', ['block']]]) {
  test(`${name} × §2 표 — 산 칸/흐린 칸 · 흐림 = disabled + aria-disabled + 짧은 title · 숨김 0`, async ({ page }) => {
    const errs = await scene(page);
    expect(await judge(page, targets)).toEqual([]);
    expect(errs).toEqual([]);
  });
}
test('T2b 절이 통째 못 받으면 절째 흐림(Q4) — Position(블럭 밖) · Stroke(행·열·칸)', async ({ page }) => {
  const errs = await scene(page);
  const dim = () => page.evaluate(() => ['position', 'stroke'].map((k) => document.querySelector(`#panel-right [data-sec="${k}"]`)?.getAttribute('aria-disabled') === 'true'));
  const got = {};
  for (const t of Object.values(T)) { await target(page, t); got[t] = await dim(); }
  expect(got).toEqual({ block: [false, false], all: [true, false], row: [true, true], col: [true, true], cell: [true, true] });
  expect(errs).toEqual([]);
});
test('T3 [양성대조] 칸 하나(#grd-cell-radius)를 뺀 판 = 표 자가 «없음» 으로 잡는다', async ({ page }) => {
  const file = '/js/props/prop-grid.js', code = src(file.slice(1));
  expect(code.split('id="grd-cell-radius"').length, `[전제] 바꿀 자리 하나 (${ROOT})`).toBe(2);
  await scene(page, { overlay: new Map([[file, code.replace('id="grd-cell-radius"', 'id="zz-gone"')]]) });
  expect((await judge(page)).filter((l) => l.includes('#grd-cell-radius'))).toEqual(Object.values(T).map((t) => `${t} #grd-cell-radius: 없음(기대 ${t === 'cell' ? '산' : '흐림'})`));
});
/* 알려진 어긋남(②시험 → 대성) — §2 표 «블럭 넣기 · GIF · 블럭 배경 = 블럭 밖 «—» = 흐림(숨김 아님)» ↔ d676fc21e 는 칸 고른 채 대상≠블럭이면 아예 안 그림(C8 과 같음).
 *   고치면 이 시험이 «뜻밖의 초록» 으로 빨개진다 → test.fail 줄을 걷어라. */
test('T2c 칸 고른 채 대상 = 칸 이어도 블럭 넣기 · GIF 단추가 흐린 채 있다', async ({ page }) => {
  test.fail(true, 'DESIGN-② §2·Q4 ↔ 앱: 지금은 안 그림 — 대성 판정 대기');
  await scene(page);
  await target(page, 'cell');
  expect(await page.evaluate(() => ['grd-kid-add-kind', 'open-anim-btn'].map((id) => document.getElementById(id)?.disabled ?? '없음'))).toEqual([true, true]);
});

/* ── T4 옮긴 칸 = 값 바꾸면 캔버스가 «그 대상 칸만» 바뀜 ── */
test('T4a 배경 — 모든 칸 · 행(그 행만) · 열(patchCol 열 기본값) · 칸', async ({ page }) => {
  const errs = await scene(page);
  await target(page, 'all');   // 칸 고른 채 모든 칸 = U2 빈틈(배선 0) 자리
  await writes(page, '모든 칸 배경', color(page, 'grd-cellall-bg', '#112233'), 'bg', ALL);
  await target(page, 'row');
  await writes(page, '행 배경', color(page, 'grd-cellall-bg', '#445566'), 'bg', ROW);
  let m = await model(page);
  expect(m.cells.map((r) => r.map((c) => c.bg.toLowerCase()))).toEqual([['#112233', '#112233'], ['#445566', '#445566']]);
  await target(page, 'cell');
  await writes(page, '칸 배경', color(page, 'grd-cell-bg', '#778899'), 'bg', ONE);
  await scene(page);   // 열 = 칸 값이 없는 새 판(칸 값이 있으면 열 기본값을 이긴다)
  await target(page, 'col');
  await writes(page, '열 배경', color(page, 'grd-cellall-bg', '#aa0000'), 'bg', COL);
  m = await model(page);
  expect(String(m.cols[1].bg).toLowerCase(), '★열 기본값에 씀').toBe('#aa0000');
  expect(m.cells.flat().map((c) => c.bg ?? null), '★칸에는 안 씀').toEqual([null, null, null, null]);
  await target(page, 'cell');
  await color(page, 'grd-cell-bg', '#00aa00')();
  await target(page, 'col');
  await expect(page.locator('#grd-cellall-bg-hex'), '★칸 값이 이기는 칸이 있으면 «여러 값»').toHaveAttribute('placeholder', '여러 값');
  expect(errs).toEqual([]);
});

/* 미카사 빨강 2-1(대성 · 34928d8de) — «모든 칸 배경» hex 글 칸(grd-cellall-bg-hex)에 치면 안 써진다: _grdWireAllCellsSection 이 wireHexText 에 없는 이름 apply: 를 넘김
 *   (받는 쪽은 onApply/onCommit) · C8 9cb66a7b9 에도 같음(② 탓 아님) · 같은 함수 하나가 모든 칸·이 행·이 열을 다 맡는다 → 세 대상 × (Enter · Tab) = 칸 배경 바뀜 + ⌘Z 한 번 = 앞 값 · 빈 칸 = 배경 지움.
 *   빨강이 기대(고치면 초록) — test.fail 안 씀(고친 쪽이 초록으로 닫는다). */
const hexCommit = (page, v, key) => async () => { const el = page.locator('#grd-cellall-bg-hex'); await el.fill(v); await el.press(key); };
for (const [t, cells] of [['all', ALL], ['row', ROW], ['col', COL]]) for (const key of ['Enter', 'Tab']) {
  test(`T4g 「${t}」 배경 hex 글 칸 ${key} — 칸 배경 바뀜 · ⌘Z 한 번 = 앞 값 · 빈 칸 = 지움`, async ({ page }) => {
    const errs = await scene(page);
    await target(page, t);
    const before = await canvas(page);
    const after = await writes(page, `${t} hex ${key}`, hexCommit(page, '#FF0000', key), 'bg', cells);
    expect(cells.map((k) => after[k].bg), '★칸 배경').toEqual(cells.map(() => 'rgb(255, 0, 0)'));
    await page.evaluate(() => document.activeElement?.blur?.());
    await page.keyboard.press('Meta+z');
    await expect.poll(async () => changed(before, await canvas(page), 'bg'), { message: '★⌘Z 한 번 = 앞 값' }).toEqual([]);
    await page.keyboard.press('Meta+Shift+z');
    await expect.poll(async () => changed(before, await canvas(page), 'bg'), { message: '다시 하기' }).toEqual(cells);
    await expect(page.locator('#grd-cellall-bg-hex'), '★Tab 뒤에도 칸이 비워지지 않는다').toHaveValue(/ff0000/i);
    await hexCommit(page, '', key)();
    await expect.poll(async () => changed(before, await canvas(page), 'bg'), { message: '★빈 칸 = 배경 지움' }).toEqual([]);
    expect(errs).toEqual([]);
  });
}

for (const [t, id, cells] of [['all', 'grd-cellall', ALL], ['row', 'grd-cellall', ROW], ['col', 'grd-cellall', COL], ['cell', 'grd-cell', ONE]]) {
  test(`T4b 칸 안쪽 여백 · 네 변 사슬 — 대상 ${t}`, async ({ page }) => {
    const errs = await scene(page);
    await target(page, t);
    await writes(page, `${t} 안쪽 여백`, type(page, `${id}-padding`, 17), 'pl', cells);
    await page.click(`#${id}-pad-chain`);
    await writes(page, `${t} 왼쪽 여백`, type(page, `${id}-pad-l`, 31), 'pl', cells);
    expect(errs).toEqual([]);
  });
  test(`T4c 칸 위아래 여백(cellpady) — 대상 ${t} = 위만 바뀌고 좌우 그대로`, async ({ page }) => {
    const errs = await scene(page);
    await target(page, t);
    const before = await canvas(page);
    const after = await writes(page, `${t} 위아래`, type(page, 'grd-cellpady-number', 23), 'pt', cells);
    expect(changed(before, after, 'pl'), '★좌우 여백').toEqual([]);
    expect(cells.map((k) => after[k].pt)).toEqual(cells.map(() => '23px'));
    expect(errs).toEqual([]);
  });
}

test('T4d 모서리 — 모든 칸 · 칸', async ({ page }) => {
  const errs = await scene(page);
  await target(page, 'all');
  await writes(page, '모든 칸 모서리', type(page, 'grd-cellall-radius', 9), 'rad', ALL);
  await target(page, 'cell');
  await writes(page, '칸 모서리', type(page, 'grd-cell-radius', 21), 'rad', ONE);
  expect(errs).toEqual([]);
});

for (const [t, id, key, v, cells] of [
  ['all', 'grd-cellall-align', 'x', 'right', ALL], ['col', 'grd-cellall-align', 'x', 'right', COL], ['cell', 'grd-cell-align', 'x', 'right', ONE],
  ['all', 'grd-cellall-valign', 'y', 'bottom', ALL], ['row', 'grd-cellall-valign', 'y', 'bottom', ROW], ['cell', 'grd-cell-valign', 'y', 'bottom', ONE],
]) {
  test(`T4e 정렬 #${id} — 대상 ${t}`, async ({ page }) => {
    const errs = await scene(page);
    await target(page, t);
    await writes(page, `${t} ${id}`, pick(page, id, v), key, cells);
    if (t === 'col') expect((await model(page)).cols[1].align, '★열 기본값에 씀').toBe(v);
    expect(errs).toEqual([]);
  });
}

test('T4f 칸 배경 그림 — 넣기 · 맞춤 · 위치 · 지우기(대상 칸)', async ({ page }) => {
  const errs = await scene(page);
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpEqQAAAABJRU5ErkJggg==', 'base64');
  await writes(page, '그림 넣기', () => page.setInputFiles('#grd-cell-img-input', { name: 'a.png', mimeType: 'image/png', buffer: png }), 'img', ONE);
  await writes(page, '맞춤', click(page, '#grd-cell-fit-group [data-cell-fit="contain"]'), 'size', ONE);
  await writes(page, '가로 위치', click(page, '#grd-cell-pos-x [data-cpos-h="left"]'), 'pos', ONE);
  await writes(page, '세로 위치', click(page, '#grd-cell-pos-y [data-cpos-v="top"]'), 'pos', ONE);
  await writes(page, '그림 지우기', click(page, '#grd-cell-img-clear'), 'img', ONE);
  expect(errs).toEqual([]);
});

/* ── T5 Grid picker 머리(13671) ── */
test('T5 Grid picker 머리 = [열 칸 | 행 칸 | 접기 끝 슬롯] · Layout 맨 위 · 숫자 → 캔버스 칸 수', async ({ page }) => {
  const errs = await scene(page, { addr: null });
  const head = await page.evaluate(() => {
    const row = document.getElementById('grd-cols-number')?.closest('.ui-s2-main');
    const ratio = document.getElementById('grd-col-ratio'), toggle = document.getElementById('grd-size-toggle');
    return { cells: row && [...row.children].map((k) => k.querySelector('input')?.id || k.id), end: toggle?.dataset.part,
      layout: !!row?.closest('[data-sec="layout"]'), top: !!(row && ratio && row.compareDocumentPosition(ratio) & Node.DOCUMENT_POSITION_FOLLOWING) };
  });
  expect(head).toEqual({ cells: ['grd-cols-number', 'grd-rows-number', 'grd-size-toggle'], end: 'end-slot', layout: true, top: true });
  const count = () => page.locator('#kG .grd-cell').count();
  await type(page, 'grd-cols-number', 3)();
  await expect.poll(count).toBe(6);
  await type(page, 'grd-rows-number', 3)();
  await expect.poll(count).toBe(9);
  await type(page, 'grd-rows-number', 99)();
  await expect(page.locator('#grd-rows-number'), '★범위 8 로 자름').toHaveValue('8');
  await expect.poll(count).toBe(24);
  expect(errs).toEqual([]);
});
/* ② U11(지디 판정 · 13671 부품 꼴 · 343 원문에 «처음 접힘» 없음) */
test('T5b Grid picker 는 처음 펼침 · 첫 누름 = 접힘 · 다시 그려도 접힌 채', async ({ page }) => {
  const errs = await scene(page, { addr: null });
  const t = page.locator('#grd-size-toggle');
  await expect(t).toHaveAttribute('aria-expanded', 'true');
  await t.click();
  await expect(t).toHaveAttribute('aria-expanded', 'false');
  await page.evaluate(() => window.showGridProperties(document.getElementById('kG'), null));
  await expect(t).toHaveAttribute('aria-expanded', 'false');
  expect(errs).toEqual([]);
});

/* ── T6 Position 안쪽 정렬 6 + 사슬(13703) ── */
const inner = '#panel-right [data-sec="position"] [data-float-align-row="child"]';   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 줄 하나 + 끝 토글 · «안의 블럭 정렬» = [data-float-align-row="child"](_align-child.js) · 재는 것 무변
test('T6 Position «안의 블럭 기준» 정렬 줄 = 하나(6 단추 + «글자 정렬도 같이» 사슬)', async ({ page }) => {
  const errs = await scene(page, { addr: null });
  await toChild(page);   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 줄 하나 + 끝 토글 · «안의 블럭 정렬» = [data-float-align-row="child"](_align-child.js) · 재는 것 무변
  expect(await page.locator(`${inner} [data-float-align]`).evaluateAll((bs) => bs.map((b) => b.dataset.floatAlign))).toEqual(['l', 'c', 'r', 't', 'm', 'b']);
  await expect(page.locator(`${inner} [data-align-text-chain]`)).toHaveCount(1);   // 패널 전체엔 흐름 줄(flow)의 사슬이 하나 더 있다
  await expect(page.locator(`${inner} [data-align-text-chain]`)).toHaveAttribute('aria-pressed', 'true');
  expect(errs).toEqual([]);
});
test('T6b Position 안쪽 정렬을 누르면 캔버스 모든 칸이 따라옴', async ({ page }) => {
  const errs = await scene(page, { addr: null });
  await openFolds(page); await toChild(page);   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 줄 하나 + 끝 토글 · «안의 블럭 정렬» = [data-float-align-row="child"](_align-child.js) · 재는 것 무변 — 모드 = 고른 블럭 id 기억(다시 그려도 child)
  for (const [k, key] of [['r', 'x'], ['c', 'x'], ['l', 'x'], ['b', 'y'], ['m', 'y'], ['t', 'y']]) {
    await openFolds(page);
    await writes(page, `안쪽 정렬 ${k}`, () => page.locator(`${inner} [data-float-align="${k}"]`).first().click(), key, ALL);
  }
  expect(errs).toEqual([]);
});

/* ── T8 Position 흐름 정렬 6(② U10 · 지디) — 부모 축이 산 쪽 셋을 정한다 · 담는 블럭이라 «안의 블럭 기준» 줄과 둘 다 ── */
const flow = '#panel-right [data-sec="position"] [data-float-align-row="flow"]';
const flowState = (page) => page.locator(`${flow} [data-float-align]`).evaluateAll((bs) => bs.map((b) => [b.dataset.floatAlign, b.disabled ? (b.getAttribute('aria-disabled') === 'true' ? b.title : '흐림표 없음') : '산']));
const place = (page) => page.evaluate(() => {   // 부모 안 자리(CSS px · 줌 무관)
  const g = document.getElementById('kG'), p = g.parentElement, a = g.getBoundingClientRect(), b = p.getBoundingClientRect(), k = p.offsetWidth / b.width;
  return { self: g.style.alignSelf, x: Math.round((a.left - b.left) * k), y: Math.round((a.top - b.top) * k), roomX: Math.round((b.width - a.width) * k), roomY: Math.round((b.height - a.height) * k) };
});
const PARENTS = [
  { name: '세로 쌓기 부모', row: false, live: ['l', 'c', 'r'], why: 'Vertical position follows the flow order', axis: 'x', room: 'roomX' },
  { name: '가로 줄 부모', row: true, live: ['t', 'm', 'b'], why: 'Horizontal position follows the flow order', axis: 'y', room: 'roomY' },
];
for (const P of PARENTS) {
  test(`T8 흐름 정렬 6 · ${P.name} — 산 셋/흐린 셋+까닭 · 누르면 align-self 와 자리 · «안의 블럭 기준» 줄도 있음`, async ({ page }) => {
    const errs = await scene(page, { addr: null });
    if (P.row) await page.evaluate(() => {
      Object.assign(document.getElementById('kR').style, { display: 'flex', flexDirection: 'row', alignItems: 'flex-start', height: '900px' });   // flex-start = 세로로 늘어나지 않게(늘면 옮길 틈 0)
      window.showGridProperties(document.getElementById('kG'), null);
    });
    else await type(page, 'grd-width-number', 400)();
    expect(await page.evaluate(() => { const c = getComputedStyle(document.getElementById('kR')); return c.display.includes('flex') && c.flexDirection.startsWith('row'); }), '[전제] 부모 축').toBe(P.row);
    await expect.poll(async () => (await place(page))[P.room], { message: '[전제] 옮길 틈' }).toBeGreaterThan(50);
    expect(await flowState(page)).toEqual(['l', 'c', 'r', 't', 'm', 'b'].map((k) => [k, P.live.includes(k) ? '산' : P.why]));
    await toChild(page);   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 줄 하나 + 끝 토글 · «안의 블럭 정렬» = [data-float-align-row="child"](_align-child.js) · 재는 것 무변 — 줄 하나: 흐름 줄(나) 잰 뒤 «안의 블럭» 줄로 바꿔 잼 → 다시 «나»로 누름
    await expect(page.locator(`${inner} [data-float-align]`)).toHaveCount(6);
    await expect(page.locator(`${inner} [data-align-text-chain]`)).toHaveCount(1);
    await toSelf(page);
    const at = [];
    for (const [i, self] of ['flex-start', 'center', 'flex-end'].entries()) {
      await page.locator(`${flow} [data-float-align="${P.live[i]}"]`).click();
      await expect.poll(async () => (await place(page)).self, { message: `★${P.live[i]} align-self` }).toBe(self);
      at.push((await place(page))[P.axis]);
    }
    expect(at[1] - at[0], `★캔버스 자리 ${at}`).toBeGreaterThan(20);
    expect(at[2] - at[1], `★캔버스 자리 ${at}`).toBeGreaterThan(20);
    expect(errs).toEqual([]);
  });
}
test('T8b 대상 = 칸 — 흐름 정렬 6 은 다 흐림(블럭 몫)', async ({ page }) => {
  const errs = await scene(page);
  expect((await flowState(page)).map(([k, v]) => [k, v !== '산'])).toEqual(['l', 'c', 'r', 't', 'm', 'b'].map((k) => [k, true]));
  expect(errs).toEqual([]);
});
/* ── T9 ② U9 — 대상이 옮겨 간 칸은 흐림 title 이 «어디서 바꾸나» 를 말한다 ── */
test('T9 «그리드 블럭» 에서 흐린 위아래 여백 = «All cells» 에서 바꿔요(set in All cells)', async ({ page }) => {
  const errs = await scene(page, { addr: null });
  await expect(page.locator('#grd-cellpady-number')).toHaveAttribute('title', 'Locked: target is the grid block — set in All cells');   // ★기대 바뀜(#322 · f8 · 지디 ⓑ): 글자 그대로
  expect(errs).toEqual([]);
});

/* ── T7 탭 — COMP_TAB_FAMILY.f2 는 출고 false(탑이 머지 때 켬) → 이 시험 안에서만 켠 사본을 싣는다(앱 파일 손 0) ── */
test('T7 [f2 켬] Design / Component 탭 — Content(줄바) = Component · 대상·표준 절 칸 = Design', async ({ page }) => {
  const file = '/js/props/_panel-frame.js', code = src(file.slice(1));
  const on = code.replace(/(COMP_TAB_FAMILY = \{[^}]*?f2: )(false|true)/, '$1true');
  expect(on, '[전제] f2 깃발이 있다').toMatch(/COMP_TAB_FAMILY = \{[^}]*f2: true/);
  const errs = await scene(page, { overlay: new Map([[file, on]]) });
  const vis = () => page.evaluate(() => ['grd-target', 'grd-line-add-kind', 'grd-cell-bg-hex', 'grd-cell-padding', 'grd-cell-radius', 'grd-cell-align', 'grd-cols-number', 'grd-col-ratio']
    .filter((id) => document.getElementById(id)?.getClientRects().length));
  await expect(page.locator('#panel-right .prop-panel-tabs [data-rp-tab]')).toHaveCount(2);
  expect(await vis(), 'Design 보기').toEqual(['grd-target', 'grd-cell-bg-hex', 'grd-cell-padding', 'grd-cell-radius', 'grd-cell-align', 'grd-cols-number']);   // U12 — 열 비율·블럭 넣기는 Design 에 없다
  await page.click('#panel-right .prop-panel-tabs [data-rp-tab="component"]');
  await expect.poll(vis, { message: 'Component 보기' }).toEqual(['grd-target', 'grd-line-add-kind', 'grd-col-ratio']);   // U12(지디 13590 블럭 전용 = Component) — 그리드 전용 칸은 «Grid» 절
  expect(errs).toEqual([]);
});

/* ── T10 U12 — 그리드 전용 칸 = Component «Grid» 절(#grd-grid-section · data-sec=special) · 표준 절엔 없다 ── */
test('T10 [U12] 열 비율·행 높이·블럭 외곽선·칸 사이 줄·블럭 넣기 = special Grid 절 · layout/stroke 절엔 없다', async ({ page }) => {
  const errs = await scene(page, { addr: null });   // 블럭만 고른 상태(줄 주소 있으면 블럭 넣기 칸은 안 그림)
  const where = await page.evaluate(() => Object.fromEntries(['#grd-col-ratio', '#grd-rowh-toggle', '#grd-outline-on', '#grd-rule-on', '#grd-kid-add-kind', '#grd-cellpady-number', '#grd-cols-number']
    .map((s) => [s, document.querySelector('#panel-right ' + s)?.closest('.prop-section[data-sec]')?.dataset.sec ?? '없음'])));
  expect(where).toEqual({ '#grd-col-ratio': 'special', '#grd-rowh-toggle': 'special', '#grd-outline-on': 'special', '#grd-rule-on': 'special', '#grd-kid-add-kind': 'special', '#grd-cellpady-number': 'padding', '#grd-cols-number': 'layout' });
  expect(await page.evaluate(() => document.querySelector('#grd-grid-section')?.dataset.sec)).toBe('special');
  expect(errs).toEqual([]);
});

/* 미카사 ❌② 2-6(대성 · 34928d8de) — 대상 «열»: 위아래 여백(cellpady)만 쳤는데 같은 열 칸의 좌우 여백이 지워진다(padding '12px/12px' → '12px/0px').
 *   T4c 는 좌우가 처음부터 0 이라 못 잡았다 → 먼저 «모든 칸» 으로 모든 변 여백 12 를 주고 위아래만 23 으로. 행·칸은 좌우 그대로(미카사 R·K ✓) — 열만 빨강이 기대. */
for (const [t, id, cells] of [['row', 'grd-cellall', ROW], ['col', 'grd-cellall', COL], ['cell', 'grd-cell', ONE]]) {
  test(`T11 대상 ${t} — 모든 변 여백 12 를 준 뒤 위아래 여백만 23 = 좌우 여백 12 그대로`, async ({ page }) => {
    const errs = await scene(page);
    await target(page, 'all');   // 처음 12 는 «모든 칸» 으로(칸 값) — 그 뒤 열·행·칸 대상으로 위아래만 건드린다(미카사 2-6 길 · 열 기본값엔 좌우가 없다)
    await writes(page, '모든 칸 여백', type(page, 'grd-cellall-padding', 12), 'pl', ALL);
    await target(page, t);
    const before = await canvas(page);
    expect(ALL.map((k) => before[k].pl), '[전제] 좌 여백 12').toEqual(ALL.map(() => '12px'));
    await writes(page, `${t} 위아래`, type(page, 'grd-cellpady-number', 23), 'pt', cells);
    const after = await canvas(page);
    expect(cells.map((k) => after[k].pt)).toEqual(cells.map(() => '23px'));
    expect(ALL.map((k) => after[k].pl), '★좌우 여백 12 그대로(지워지면 0px)').toEqual(ALL.map(() => '12px'));
    expect(errs).toEqual([]);
  });
}

/* 미카사 ❌③ 5-6(지디 판정 · flowAlign6 꼴) — 떠 있는 그리드(IAL = #grd-float-toggle 켬)의 Position = «안의 블럭 기준» 6(13703) + «제 자리(섹션 기준)» 6 둘 다 · 지금은 안쪽 6 + X/Y 뿐.
 *   섹션 기준 단추를 누르면 그리드가 섹션 안에서 움직이고 ⌘Z 한 번 = 앞 자리. 빨강이 기대. */
const sectionSix = '#panel-right [data-sec="position"] [data-float-align]:not([data-float-align-row="inner"] *):not([data-float-align-row="flow"] *)';
test('T12 떠 있는 그리드 — Position 에 섹션 기준 정렬 6 도 있다 · 누르면 그리드 자리 바뀜 · ⌘Z 한 번 = 앞 자리', async ({ page }) => {
  const errs = await scene(page, { addr: null });
  await type(page, 'grd-width-number', 400)();   // 섹션보다 좁아야 가운데가 «움직인다»(꽉 차면 x 0 그대로)
  await page.click('#grd-float-toggle'); await page.waitForTimeout(300);
  await expect.poll(() => page.evaluate(() => document.getElementById('kG').dataset.overlayBlock), { message: '[전제] 떠 있음' }).toBe('true');
  await openFolds(page);
  await toChild(page);   // 0.9.14.1 길만 갈음(현빈 15545 · 지디 판 · 탑) — 줄 하나 + 끝 토글 · «안의 블럭 정렬» = [data-float-align-row="child"](_align-child.js) · 재는 것 무변 — 안의 블럭 줄 잰 뒤 «나»(섹션 기준) 줄로
  await expect(page.locator(`${inner} [data-float-align]`), '[전제] 안의 블럭 기준 6').toHaveCount(6);
  await toSelf(page);
  expect(await page.locator(sectionSix).evaluateAll((bs) => bs.map((b) => b.dataset.floatAlign)), '★섹션 기준 6').toEqual(['l', 'c', 'r', 't', 'm', 'b']);
  expect(await page.locator('#panel-right [data-sec="position"] [data-align-text-chain]').count(), '★떠 있는 담는 블럭도 «글자 정렬도 같이» 사슬 한 벌(13121 P2)').toBe(1);
  const x = () => page.evaluate(() => { const g = document.getElementById('kG').getBoundingClientRect(), s = document.getElementById('kS').getBoundingClientRect(); return Math.round(g.left - s.left); });
  const x0 = await x();
  await page.locator(`${sectionSix}[data-float-align="c"]`).click();
  await expect.poll(x, { message: '★가운데 = 그리드 x 바뀜' }).not.toBe(x0);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(x, { message: '★⌘Z 한 번 = 앞 자리' }).toBe(x0);
  expect(errs).toEqual([]);
});

/* 미카사 ◑ 1-9(지디 판정) — ⌘Z 뒤에도 «대상» 고르개가 그대로(지금은 «그리드 블럭» 으로 풀림). 빨강이 기대. */
test('T13 대상 = 모든 칸 에서 값을 바꾸고 ⌘Z 한 번 → 대상 고르개 «모든 칸» 그대로', async ({ page }) => {
  const errs = await scene(page);
  await target(page, 'all');
  await writes(page, '모든 칸 여백', type(page, 'grd-cellall-padding', 12), 'pl', ALL);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => changed(await canvas(page), await canvas(page), 'pl')).toEqual([]);
  await expect(page.locator('#grd-target'), '★⌘Z 뒤에도 대상').toHaveValue('all');
  expect(errs).toEqual([]);
});

/* 대성 실앱채점2 ✘1-9b — 블럭만 고른 채(칸 안 고름) 대상 «모든 칸» → 모서리 → ⌘Z 한 번 → 대상 «모든 칸» 그대로(1887511a9 에선 «그리드 블럭» 으로 풀림 · 칸 드릴 길 T13 은 초록). */
test('T13b 블럭 고름(칸 아님) → 대상 모든 칸 → 모서리 → ⌘Z 한 번 → 대상 «모든 칸» 그대로', async ({ page }) => {
  const errs = await scene(page, { addr: null });
  await target(page, 'all');
  await writes(page, '모든 칸 모서리', type(page, 'grd-cellall-radius', 9), 'rad', ALL);
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.keyboard.press('Meta+z');
  await expect.poll(async () => (await canvas(page))['0,0'].rad, { message: '[전제] ⌘Z 로 모서리 풀림' }).not.toBe('9px');
  await expect(page.locator('#grd-target'), '★⌘Z 뒤에도 대상').toHaveValue('all');
  expect(errs).toEqual([]);
});

/* 미카사 ◑ 5-1(지디 판정 · 절마다 사슬 하나) — 블럭만 고른 Position 절에 «글자 정렬도 같이» 사슬이 둘(흐름 줄 + 안쪽 줄) → 하나. 빨강이 기대. */
test('T14 Position 절 «글자 정렬도 같이» 사슬 = 절마다 하나', async ({ page }) => {
  const errs = await scene(page, { addr: null });
  await openFolds(page);
  expect(await page.locator('#panel-right [data-sec="position"] [data-align-text-chain]').count()).toBe(1);
  expect(errs).toEqual([]);
});

/* 대성·지디 ② 문 덧 ⑵(37) — T4g 를 «인포그래픽» 블럭에도: 대상 모든 칸·행·열 × Enter·Tab → 칸 배경 + ⌘Z 한 번. 칸 수는 블럭이 정한다 → 기대 칸은 DOM 의 data-r·data-c 로 셈. */
for (const t of ['all', 'row', 'col']) for (const key of ['Enter', 'Tab']) {
  test(`T4i 인포그래픽 「${t}」 배경 hex ${key} — 칸 배경 바뀜 · ⌘Z 한 번 = 앞 값`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page);
    const sel = await page.evaluate(async () => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
      await window.addSection(); window.deselectAll?.(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
      const before = new Set(sec.querySelectorAll('.grid-block')); window.addInfographicBlock();
      const g = [...sec.querySelectorAll('.grid-block')].find((x) => !before.has(x)); if (!g) throw new Error('새 grid-block 없음');
      g.id = 'kG'; g.classList.add('selected'); window.showGridProperties(g, null);
      const m = window.getGridModel(g); const r = Math.min(1, m.rows.length - 1), cc = Math.min(1, m.cols.length - 1);
      const addr = { r, c: cc, li: 0 }; window.grdSetActiveLine(g, addr); window.showGridProperties(g, addr);
      return addr;
    });
    await target(page, t);
    const cellsOf = () => page.evaluate(({ t, sel }) => [...document.querySelectorAll('#kG .grd-cell')].filter((el) => t === 'all' || (t === 'row' ? +el.dataset.r === sel.r : +el.dataset.c === sel.c)).map((el) => `${el.dataset.r},${el.dataset.c}`).sort(), { t, sel });
    const cells = await cellsOf();
    expect(cells.length, '[전제] 대상 칸 있음').toBeGreaterThan(0);
    const before = await canvas(page);
    const after = await writes(page, `인포그래픽 ${t} hex ${key}`, hexCommit(page, '#FF0000', key), 'bg', cells);
    expect(cells.map((k) => after[k].bg), '★칸 배경').toEqual(cells.map(() => 'rgb(255, 0, 0)'));
    await page.evaluate(() => document.activeElement?.blur?.());
    await page.keyboard.press('Meta+z');
    await expect.poll(async () => changed(before, await canvas(page), 'bg'), { message: '★⌘Z 한 번 = 앞 값' }).toEqual([]);
    expect(errs).toEqual([]);
  });
}

/* 미카사 ◑ 1-4(지디 판정 · 쟝 가름 = 살림 data-scope="block all") — 대상 «모든 칸» 에서 Stroke 미리셋 단추가 산다 + 누르면 캔버스 칸 테두리가 바뀐다. 지금 흐림이면 빨강. */
test('T15 대상 = 모든 칸 — Stroke 미리셋 단추가 산다 · 누르면 칸 테두리가 바뀐다', async ({ page }) => {
  const errs = await scene(page);
  await target(page, 'all');
  await openFolds(page);
  const btns = page.locator('#panel-right #grd-stroke-preset [data-stroke-preset]');
  expect(await btns.evaluateAll((bs) => bs.map((b) => [b.dataset.strokePreset, b.disabled]))).toEqual(await btns.evaluateAll((bs) => bs.map((b) => [b.dataset.strokePreset, false])));   // ★하나도 안 흐림(1열이 아니라 v 도 산다)
  const border = () => page.evaluate(() => [...document.querySelectorAll('#kG .grd-cell')].map((el) => { const s = getComputedStyle(el); return [s.borderTopWidth, s.borderRightWidth, s.borderBottomWidth, s.borderLeftWidth].join('/'); }).join('|'));
  const b0 = await border();
  const other = await btns.evaluateAll((bs) => bs.find((b) => b.getAttribute('aria-pressed') !== 'true')?.dataset.strokePreset);
  await page.locator(`#panel-right #grd-stroke-preset [data-stroke-preset="${other}"]`).click();
  await expect.poll(border, { message: `★미리셋 ${other} → 칸 테두리 바뀜` }).not.toBe(b0);
  expect(errs).toEqual([]);
});

/* 미카사 ❌② 2-6 덧 장면(대성) — 칸엔 제 padSides 가 «없고» 열(B) 기본 좌우만 8 → 대상 열·행·칸 위아래 12 → 어느 칸도 보이는 좌우 여백이 그대로(8 → 0 으로 안 지워짐). d0745ca5a 에서도 빨강 기대(쟝 덧 커밋 뒤 초록). */
for (const [t, cells] of [['col', COL], ['row', ROW], ['cell', ONE]]) {
  test(`T11b 열 기본 좌우 8(칸엔 값 없음) → 대상 ${t} 위아래 12 = 모든 칸의 보이는 좌우 여백 그대로`, async ({ page }) => {
    const errs = await scene(page);
    await target(page, 'col');
    await writes(page, '열 B 기본 여백 8', type(page, 'grd-cellall-padding', 8), 'pl', COL);
    const before = await canvas(page);
    expect(COL.map((k) => before[k].pl), '[전제] B열 칸 좌 8').toEqual(COL.map(() => '8px'));
    expect(await page.evaluate(() => window.getGridModel(document.getElementById('kG')).cells.flat().map((c) => c.padSides ?? null)), '[전제] 칸엔 제 padSides 없음').toEqual([null, null, null, null]);
    await target(page, t);
    await writes(page, `${t} 위아래`, type(page, 'grd-cellpady-number', 12), 'pt', cells);
    const after = await canvas(page);
    expect(ALL.map((k) => after[k].pl), '★좌우 여백 그대로').toEqual(ALL.map((k) => before[k].pl));
    expect(errs).toEqual([]);
  });
}

