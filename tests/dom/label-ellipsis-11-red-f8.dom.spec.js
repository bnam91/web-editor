/* label-ellipsis-11-red-f8.dom.spec.js — ⑪ 글 잘림 셋 빨 시험(탑-b 261229 · 짓는 손 f8 · 고치는 손 대성)
 * 켬 = 그 판 js/dstd/apply.js FAMILY 그대로 · 끔 = boot 뒤 FAMILY 아홉 false 얼림(asset 도 끔)
 * 기대 근거 = 옛 패널 = b0bc1ebdd 깃발 아홉 false 런타임 잼(탐침 · 커밋 0 · 8896 아홉 false 도 같은 값):
 *   ① 그리드 29·37·55 Design › Stroke 프리셋 단추 Inner·Outer·None = scrollWidth/clientWidth 34/34 · 37/37 · 35/35(안 잘림)
 *   ② Asset(standard) Component › Kind 프리셋 띠 «Standard» 단추 = 66/66(안 잘림)
 *   ③ Chat Design › Fill 색 칸 둘 = hex 칸 보임(47/47 · 103/103) · «%» 상자 오른끝 1394 ≤ 칸(.prop-color-field) 오른끝 1402 · 1450 ≤ 1458
 * 바탕 8896091fe 켬 = ①②③ 빨 기대 · 끔 양성 셋 초(덧 ④⑤ 같은 꼴) · 앱 js/css 안 읽음 · 고정 기다림 0 · 장면마다 test() */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function open(page, add, cls, { off = false, tab = 'design' } = {}) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  if (off) {
    await page.evaluate(() => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = false; }); Object.freeze(F); });
    expect(await page.evaluate(() => Object.values(window.dstdApply.FAMILY).filter(Boolean).length), '[전제] 깃발 아홉 다 false').toBe(0);
  }
  const id = await page.evaluate(async ({ add, cls }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.selectSection([...c.querySelectorAll('.section-block')].pop());
    const before = new Set(document.querySelectorAll('#canvas .' + cls));
    await (0, eval)(add);
    const b = [...document.querySelectorAll('#canvas .' + cls)].find((e) => !before.has(e));
    window.deselectAll(); window.selectBlock(b.id); return b.id;
  }, { add, cls });
  await expect.poll(() => page.evaluate((i) => document.getElementById(i)?.classList.contains('selected') && !!document.querySelector('#panel-right .prop-panel-tabs'), id), { message: '[전제] 블럭 패널' }).toBe(true);
  const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${tab}"]`);
  if ((await t.getAttribute('aria-selected')) !== 'true') await t.click();
  await expect(t, `[전제] ${tab} 탭`).toHaveAttribute('aria-selected', 'true');
  return errs;
}
const LIB = `const v = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();`;
const run = (page, body, arg) => page.evaluate(([l, b, a]) => (0, eval)(`(() => { ${l}\n return (${b})(${JSON.stringify(a)}); })()`), [LIB, body.toString(), arg ?? null]);

/* 그 절 안 보이는 단추 글 → [글, scrollWidth, clientWidth] */
const btnFit = (page, sec, words) => run(page, ({ sec, words }) => [...document.querySelectorAll(`#panel-right .prop-section[data-sec="${sec}"] button`)]
  .filter((e) => v(e) && words.includes(own(e))).map((e) => [own(e), e.scrollWidth, e.clientWidth]), { sec, words });
const fits = (rows) => rows.map(([t, sw, cw]) => `${t} ${sw}/${cw} ${sw <= cw ? '안 잘림' : '잘림'}`);

const STROKE = ['Inner', 'Outer', 'None'];
const GRIDS = [['29', 'window.addGridBlock()'], ['37', 'window.addInfographicBlock()'], ['55', 'window.addDuoBlock()']];
async function strokeScene(page, add, off) {
  const errs = await open(page, add, 'grid-block', { off });
  let rows;
  await expect.poll(async () => { rows = await btnFit(page, 'stroke', STROKE); return rows.map((r) => r[0]); }, { message: '[전제] Stroke 프리셋 단추 셋 보임' }).toEqual(STROKE);
  return { errs, rows };
}
for (const [n, add] of GRIDS) test(`① ${n} Design › Stroke 프리셋 Inner·Outer·None 글 안 잘림(scrollWidth ≤ clientWidth)`, async ({ page }) => {
  const { errs, rows } = await strokeScene(page, add, false);
  expect(rows.filter(([, sw, cw]) => sw > cw).map(([t, sw, cw]) => `${t} ${sw}/${cw}`), `${n} Stroke 잘린 단추(글 넓이/칸 넓이) · 잰 ${JSON.stringify(fits(rows))}`).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('① 끔 양성 — 29·37·55 Stroke 프리셋 글 안 잘림(옛 패널 꼴)', async ({ page }) => {
  test.setTimeout(90000);
  for (const [n, add] of GRIDS) {
    const { errs, rows } = await strokeScene(page, add, true);
    expect(rows.filter(([, sw, cw]) => sw > cw), `${n} 끔 잘린 단추`).toEqual([]);
    expect(errs, errs.join(' | ')).toEqual([]);
  }
});

async function assetScene(page, off) {
  const errs = await open(page, "window.addAssetBlock('standard')", 'asset-block', { off, tab: 'component' });
  let rows;
  await expect.poll(async () => { rows = await btnFit(page, 'kind', ['Standard']); return rows.length; }, { message: '[전제] Component › Kind «Standard» 단추 보임' }).toBe(1);
  return { errs, row: rows[0] };
}
test('② Asset Component › Kind 비율 띠 «Standard» 글 안 잘림', async ({ page }) => {
  const { errs, row } = await assetScene(page, false);
  expect(row[1], `«Standard» scrollWidth ≤ clientWidth — 값 ${row[1]}/${row[2]}`).toBeLessThanOrEqual(row[2]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('② 끔 양성 — Asset «Standard» 글 안 잘림(옛 패널 꼴)', async ({ page }) => {
  const { errs, row } = await assetScene(page, true);
  expect(row[1], `끔 «Standard» — 값 ${row[1]}/${row[2]}`).toBeLessThanOrEqual(row[2]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* Chat Fill 색 칸마다: hex 칸 보임(넓이 > 0 · 글 안 잘림) · «%» 상자가 그 칸(.prop-color-field) 상자 안 */
const chatFill = (page) => run(page, () => [...document.querySelectorAll('#panel-right .prop-section[data-sec="fill"] .prop-color-field')].filter((f) => v(f) && f.querySelector('input[type="color"]')).map((f) => {
  const hex = f.querySelector('input.prop-color-hex'), pct = [...f.querySelectorAll('*')].find((e) => v(e) && own(e) === '%');
  const fb = f.getBoundingClientRect(), pb = pct?.getBoundingClientRect();
  return { hex: hex ? { vis: v(hex) && hex.clientWidth > 0, fit: hex.scrollWidth <= hex.clientWidth, v: `${hex.value} ${hex.scrollWidth}/${hex.clientWidth}` } : null,
    pct: pb ? { inside: pb.left >= fb.left - 0.5 && pb.right <= fb.right + 0.5, v: `% ${Math.round(pb.left)}–${Math.round(pb.right)} · 칸 ${Math.round(fb.left)}–${Math.round(fb.right)}` } : null };
}));
async function chatScene(page, off) {
  const errs = await open(page, 'window.addChatBlock()', 'chat-block', { off });
  let fields;
  await expect.poll(async () => { fields = await chatFill(page); return fields.length; }, { message: '[전제] Chat Fill 색 칸 둘' }).toBe(2);
  return { errs, fields };
}
const chatOk = (fields) => fields.map((f) => ({ hex: !!f.hex?.vis && !!f.hex?.fit, pctInside: !!f.pct?.inside }));
test('③ Chat Fill 색 칸 = hex 글 보임 · «%» 상자가 그 칸 상자 밖으로 안 넘침', async ({ page }) => {
  const { errs, fields } = await chatScene(page, false);
  expect(chatOk(fields), `Chat Fill 칸 잰 값 ${JSON.stringify(fields.map((f) => [f.hex?.v, f.pct?.v]))}`).toEqual([{ hex: true, pctInside: true }, { hex: true, pctInside: true }]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('③ 끔 양성 — Chat Fill hex 보임 · «%» 칸 안(옛 패널 꼴)', async ({ page }) => {
  const { errs, fields } = await chatScene(page, true);
  expect(chatOk(fields), `끔 Chat Fill 칸 잰 값 ${JSON.stringify(fields.map((f) => [f.hex?.v, f.pct?.v]))}`).toEqual([{ hex: true, pctInside: true }, { hex: true, pctInside: true }]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ④(탑-b 덧) Fill Color 줄 hex 글 보임 — 옛 패널(b0bc 아홉 false) 잼: InnerCard #icd-bg-hex · Coupon #cpn-body-hex · Canvas #cvb-textbg-hex = 75/75 ·
 *   Countup·InfoCard·PriceCard·ReviewCard = Fill «Add fill»(.ui-fill-add) 진짜 클릭 뒤 #ifc-bg-hex 75/75 (8896 켬 = 40/25 · 40/12) */
const CARDS = [['InnerCard', 'window.addInnerCardBlock()', 'innercard-block', false], ['Coupon', 'window.addCouponBlock()', 'coupon-block', false], ['Canvas', 'window.addCanvasBlock()', 'canvas-block', false],
  ['Countup', 'window.addCountupBlock()', 'infocard-block', true], ['InfoCard', 'window.addInfoCardBlock()', 'infocard-block', true], ['PriceCard', 'window.addPriceCardBlock()', 'infocard-block', true], ['ReviewCard', 'window.addReviewCardBlock()', 'infocard-block', true]];
const fillHex = (page) => run(page, () => [...document.querySelectorAll('#panel-right .prop-section[data-sec="fill"] input.prop-color-hex')].filter((h) => v(h) && h.value).map((h) => ({ id: h.id, v: `${h.value} ${h.scrollWidth}/${h.clientWidth}`, ok: h.clientWidth > 0 && h.scrollWidth <= h.clientWidth })));
async function cardHex(page, [name, add, cls, needAdd], off) {
  const errs = await open(page, add, cls, { off });
  if (needAdd) {
    const p = await run(page, () => { const b = document.querySelector('#panel-right .prop-section[data-sec="fill"] .ui-fill-add'); if (!b || !v(b)) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    expect(p, `[전제] ${name} Fill «Add fill» 단추`).not.toBeNull();
    await page.mouse.click(p.x, p.y);
  }
  let rows;
  await expect.poll(async () => { rows = await fillHex(page); return rows.length > 0; }, { message: `[전제] ${name} Fill 색 줄 hex 칸` }).toBe(true);
  return { errs, rows };
}
for (const off of [false, true]) test(off ? '④ 끔 양성 — 일곱 블럭 Fill Color hex 글 보임(옛 패널 꼴)' : '④ InnerCard·Coupon·Canvas·Countup·InfoCard·PriceCard·ReviewCard Fill Color hex 글 보임(scrollWidth ≤ clientWidth)', async ({ page }) => {
  test.setTimeout(180000);
  const bad = [], allErrs = [];
  for (const c of CARDS) {
    const { errs, rows } = await cardHex(page, c, off);
    for (const r of rows) if (!r.ok) bad.push(`${c[0]} #${r.id} ${r.v}`);
    allErrs.push(...errs);
  }
  expect(bad, `${off ? '끔 ' : ''}hex 글 잘린 블럭(값 글/칸)`).toEqual([]);
  expect(allErrs, allErrs.join(' | ')).toEqual([]);
});

/* ⑤(탑-b 덧) 37 Component › Kind Preset 고르기 «Default» 글 안 잘림 — 고르개는 scrollWidth 로 못 재서 = 글 넓이(같은 글꼴 measureText) ≤ clientWidth − 왼·오른 padding
 *   옛 패널 잼: 35.3 ≤ 149 − 6 − 24 = 119 (8896 켬 = 56 − 30 = 26) */
const presetFit = (page) => run(page, () => { const s = document.getElementById('grd-ifg-preset'); if (!s || !v(s)) return null; const cs = getComputedStyle(s); const cx = document.createElement('canvas').getContext('2d'); cx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const t = s.options[s.selectedIndex]?.text || ''; const w = cx.measureText(t).width, room = s.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); return { t, w: +w.toFixed(1), room, ok: w <= room }; });
for (const off of [false, true]) test(off ? '⑤ 끔 양성 — 37 Preset «Default» 글 안 잘림(옛 패널 꼴)' : '⑤ 37 Component › Kind Preset 고르기 «Default» 글 안 잘림', async ({ page }) => {
  const errs = await open(page, 'window.addInfographicBlock()', 'grid-block', { off, tab: 'component' });
  let r;
  await expect.poll(async () => { r = await presetFit(page); return r?.t; }, { message: '[전제] 37 #grd-ifg-preset 보임 · 고른 글 «Default»' }).toBe('Default');
  expect(r.ok, `${off ? '끔 ' : ''}«Default» 글 넓이 ${r.w} ≤ 칸 안 넓이 ${r.room}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ⑥(지디 261229 판 · ⑫⑬ G4 눈 몫) 같은 절 안 색 칠 줄(hex 줄) = 라벨 자리 하나 — 한 줄이라도 위면 다 위 · 옆이면 다 옆
 *   ★기대 출처 = 지디 판(옛 패널 값 아님 · 옛은 칠 줄에 표준 이름표가 없어 다 옆) · 켬만 · Chat(Left·Right fill) · Step(Color·Badge fill) Design › Fill
 *   자리 = 그 줄(.lrow) 이름표 상자 아래끝 ≤ 색 칸(.prop-color-field) 위끝 + 1 → «위» · 이름표 오른끝 ≤ 칸 왼끝 + 1 → «옆» · 그 밖 «겹침»
 *   Step 은 카드 꼴(#stb-style = card)로 바꿔 두 칠 줄 함께 보임 · [전제] 칠 줄 ≥2
 *   8896091fe 켬 잼: Chat #chb-bg-left-hex·#chb-bg-right-hex 다 «옆» · Step(card) #stb-card-bg-hex·#stb-num-bg-hex 다 «옆» = 지킴(초) */
const fillLabelSides = (page) => run(page, () => [...document.querySelectorAll('#panel-right .prop-section[data-sec="fill"] input.prop-color-hex')].filter(v).map((h) => {
  const row = h.closest('.lrow') || h.closest('.prop-row'), f = h.closest('.prop-color-field') || h;
  const lab = row ? [...row.querySelectorAll('*')].find((x) => v(x) && own(x) && !x.closest('.prop-color-field') && own(x) !== '%') : null;
  if (!lab) return { hex: h.id, lab: null, side: '이름표 없음' };
  const lb = lab.getBoundingClientRect(), fb = f.getBoundingClientRect();
  return { hex: h.id, lab: own(lab), side: lb.bottom <= fb.top + 1 ? '위' : lb.right <= fb.left + 1 ? '옆' : '겹침' };
}));
/* Step = 기본 꼴은 보이는 칠 줄 하나라 견줌이 안 섬 → Component › Kind «Style»(#stb-style) 고르개로 카드 꼴(card) 고른 뒤 Design 탭(탑 261229) */
async function stepCard(page) {
  const tab = (t) => page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${t}"]`);
  await tab('component').click(); await expect(tab('component'), '[전제] Component 탭').toHaveAttribute('aria-selected', 'true');
  await page.selectOption('#panel-right select#stb-style', 'card');
  await expect.poll(() => page.evaluate(() => document.querySelector('#canvas .step-block')?.dataset.stepStyle), { message: '[전제] Step 꼴 = card' }).toBe('card');
  await tab('design').click(); await expect(tab('design'), '[전제] Design 탭').toHaveAttribute('aria-selected', 'true');
}
for (const [name, add, cls] of [['Chat', 'window.addChatBlock()', 'chat-block'], ['Step', 'window.addStepBlock()', 'step-block']]) test(`⑥ ${name} Design › Fill 칠 줄(hex) 이름표 자리 = 하나(다 위 또는 다 옆)`, async ({ page }) => {
  const errs = await open(page, add, cls);
  if (name === 'Step') await stepCard(page);
  let rows;
  await expect.poll(async () => { rows = await fillLabelSides(page); return rows.length; }, { message: `[전제] ${name} Fill 칠 줄 ≥2 보임(같은 절 두 줄 견줌)` }).toBeGreaterThanOrEqual(2);
  expect(rows.filter((r) => r.lab === null), `[전제] ${name} 칠 줄마다 이름표 ${JSON.stringify(rows)}`).toEqual([]);
  expect([...new Set(rows.map((r) => r.side))].length, `${name} 칠 줄 이름표 자리 ${JSON.stringify(rows.map((r) => `${r.lab}(#${r.hex}) ${r.side}`))}`).toBe(1);
  expect(rows.filter((r) => r.side === '겹침'), `${name} 이름표·칸 겹침 0`).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
