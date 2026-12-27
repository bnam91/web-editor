/* c8-layout-std.dom.spec.js — C8 A Layout 짝 빨강(고칠 손 = comp3 · 짠 손 = grad · 현빈 13086 짝 바꿈 · 탑 C8 A)
 *   근거: 현빈 13320 · 13073 L1 · comp3 495c4c562(패딩 제외 → 공용 layoutPadExcludeClipHTML) · ec251bb98(표 Layout 몸 → Component) · 1b06973e5(프레임 정렬 = layoutAlignHTML 6)
 *   L1 chat · laurel · simple-card · slide — «패딩 제외» = 공용 줄(prop-row > label.ui-check «패딩 제외») · Padding 절 · id 그대로 · 누르면 동작(체크 뒤집힘 · 블럭 바이트 바뀜 · ⌘Z 한 번 = 전)
 *   L2 표 — Layout 절 0 · 비율·병합·글 정렬·세로 정렬·열/행 간격·행 높이 = Component Content 절(showComp = Design 숨음 + Component 보이고 눌림)
 *   L3 프레임 — 정렬 줄 = 공용 layoutAlignHTML six([data-part=layout][data-slot=align6] > #ss-align-group 6) · Clip content = 공용 줄
 * 빨강 증명 바탕 = C7c ce86d12d8. ⛔앱 손 0. */
const { test, expect } = require('@playwright/test');   const { installDimField } = require('./_dim-field.js'); test.beforeEach(async ({ page }) => { await installDimField(page); });   // S1 ④ 흐림 읽기 한 벌(지디 조건 ③ · 줄 번호 안 밀게 한 줄)
const { bootApp } = require('./_root-harness.js');
const { showComp } = require('./_comp-tab.js');
/* 탭 줄 범위 밖 패널(탭 없음) = 절 꼴만 Component · 보기 하나 → «보임»만 잰다 */
const compOrDesign = async (page, sel, what) => { if (await page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]:not([disabled])').count()) return showComp(page, sel, { what }); await expect(page.locator(sel).first(), `★${what} — 탭 없는 패널 = 보임`).toBeVisible(); };

async function scene(page, make, show) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async ({ make, show }) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    const before = new Set(sec.querySelectorAll('*'));
    await (0, eval)('window.' + make);
    const isBlk = (e) => /(^|\s)[a-z-]+-block(\s|$)/.test(e.className || '') && !/(^|\s)(section-block|text-block)(\s|$)/.test(e.className);
    const fresh = [...sec.querySelectorAll('*')].filter((e) => !before.has(e) && isBlk(e));
    const b = fresh.find((e) => !fresh.some((o) => o !== e && o.contains(e)));
    if (!b.id) b.id = 'c8l_' + Math.random().toString(36).slice(2, 8);
    window.deselectAll(); window.selectBlock(b.id);
    if (show) window[show]?.(b);
    window.clearHistory?.();
    return b.id;
  }, { make, show });
  await page.locator('#panel-right .prop-section[data-sec]').first().waitFor({ state: 'attached' });
  return { errs, id };
}
/* 공용 «패딩 제외»/«Clip content» 줄 꼴: 그 체크의 .prop-row 안 label.ui-check[data-part=check] · 글 = 이름 · 절 */
const checkRow = (page, cid) => page.evaluate((cid) => {
  const i = document.getElementById(cid); if (!i) return null;
  const sr = i.closest('.prop-std .lrow[data-rid="exclude-padding"]');
  if (i.closest('[data-std-doc]')) return { std: !!sr, live: !i.disabled && i.getAttribute('aria-disabled') !== 'true', doc: i.closest('[data-std-doc]').dataset.stdDoc, vis: i.getClientRects().length > 0 || !!i.closest('label')?.getClientRects().length };   /* ★기대 바뀜(dstd 켬 85aabc7a7): Layout 묶음 = 표준 절 한 절 · «Exclude padding» = 표준 exclude-padding 줄 */
  const lab = i.closest('label.ui-check'), row = i.closest('.prop-row');
  return { part: lab?.dataset.part ?? null, text: (lab?.querySelector('.ui-check-label')?.textContent || '').trim(), rowOnly: !!row && row.querySelectorAll('input,select,button').length === 1,
    sec: i.closest('.prop-section[data-sec]')?.dataset.sec ?? null };
}, cid);

for (const [name, make, show, cid, wantSec = 'padding'] of [
  ['chat', 'addChatBlock()', 'showChatProperties', 'chb-fullbleed-toggle'],
  ['laurel', 'addLaurelBlock()', 'showLaurelProperties', 'lrl-fullbleed-toggle'],
  ['simple-card', 'addCanvasBlock()', 'showSimpleCardProperties', 'cvb-fullbleed-toggle'],
  ['slide', 'addSlideBlock()', 'showSlideProperties', 'sld-fullbleed', 'layout'],   // 슬라이드 = Layout 맨 아래(g3#26 · layout_v1.4 2군 · prop-slide.js 주석 · comp3 그대로)
]) {
  test(`L1 ${name} — «패딩 제외» = 공용 줄(Padding 절) · id ${cid} 그대로 · 누르면 동작 · ⌘Z 한 번`, async ({ page }) => {
    const { errs, id } = await scene(page, make, show);
    const r = await checkRow(page, cid);
    expect(r, `[전제] ${cid} 있음`).not.toBeNull();
    expect(r, `★${name} 공용 줄(label.ui-check «패딩 제외» · 줄에 칸 하나) · ${wantSec} 절`).toEqual(r && 'std' in r ? { std: true, live: true, doc: 'section-layout@main', vis: true } : { part: 'check', text: 'Exclude padding', rowOnly: true, sec: wantSec });   /* ★기대 바뀜(S1 0.9.15 · DESIGN-LABEL-WORDS-UNIFY-01 · 지디 261212): 공용 라벨 영어 */
    const box = page.locator(`label.ui-check:has(> #${cid}), label.ui-check:has(#${cid})`).first();
    await expect(box, '★체크 보임').toBeVisible();
    /* 블럭 «키» = data-* 묶음(속 그림은 다시 그려질 수 있어 바이트 대신 키로 잼) */
    const st = () => page.evaluate(([cid, id]) => { const b = document.getElementById(id); const d = b ? { ...b.dataset } : {}; return { on: document.getElementById(cid)?.checked ?? null, bytes: JSON.stringify(d) + '|' + (b?.getAttribute('style') || '') }; }, [cid, id]);
    const s0 = await st();
    await box.click();
    await expect.poll(() => st().then((s) => [s.on !== s0.on, s.bytes !== s0.bytes]), { message: `★${name} 누르면 체크 뒤집힘 · 블럭 바뀜` }).toEqual([true, true]);
    await page.evaluate(() => { document.activeElement?.blur?.(); window.undo(); });
    await expect.poll(() => st().then((s) => s.bytes), { message: '★⌘Z 한 번 = 전(키·style)' }).toBe(s0.bytes);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('L2 표 — Layout 절 0 · 비율·병합·글 정렬·세로 정렬·열/행 간격·행 높이 = Component Content 절', async ({ page }) => {
  const { errs } = await scene(page, 'addTableBlock()', 'showTableProperties');
  expect(await page.locator('#panel-right .prop-section[data-sec="layout"]').count(), '★표 Layout 절 0(Size·Padding 묶음은 따로)').toBe(0);
  for (const [sel, what] of [['#tbl-col-ratio', '열 비율'], ['#tbl-merge-headers', '머리 병합'], ['#tbl-align-group', '글 정렬'], ['#tbl-valign-group', '세로 정렬'], ['#tbl-col-gap', '열 간격'], ['#tbl-row-gap', '행 간격'], ['#tbl-rowh-number', '행 높이']]) {
    expect(await page.evaluate((s) => document.querySelector(s)?.closest('.prop-section[data-sec]')?.dataset.sec ?? null, sel), `★${what}(${sel}) = Content 절`).toBe('content');
    await compOrDesign(page, sel, `표 ${what}`);
    await page.evaluate(() => { const t = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="design"]'); if (t && t.getAttribute('aria-selected') !== 'true') t.click(); });
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('L3 프레임 — 정렬 줄 = 공용 layoutAlignHTML six(6) · Clip content = 공용 줄', async ({ page }) => {
  const { errs } = await scene(page, 'addFrameBlock()', 'showFrameProperties');
  const a = await page.evaluate(() => { const g = document.getElementById('ss-align-group'); const slot = g?.closest('[data-part="layout"][data-slot="align6"]');
    return { slot: !!slot, n: g ? g.querySelectorAll('.prop-align-btn').length : -1 }; });
  expect(a, '★정렬 = 공용 layoutAlignHTML six 슬롯 · 단추 6').toEqual({ slot: true, n: 6 });
  const c = await checkRow(page, 'ss-clip-toggle');
  expect(c && [c.part, c.text, c.rowOnly], '★Clip content = 공용 줄(label.ui-check «Clip content»)').toEqual(['check', 'Clip content', true]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('L4 스텝 — 배치 정렬 #stb-align-group = Component Type(kind) 절 끝(12829 · comp3 aa102ca03) · Design 숨음 · Component 보이고 눌림', async ({ page }) => {
  const { errs } = await scene(page, 'addStepBlock()', 'showStepProperties');
  const r = await page.evaluate(() => { const g = document.getElementById('stb-align-group'); const s = g?.closest('.prop-section[data-sec]'), body = s?.querySelector(':scope > .prop-sec-body') || s;
    const last = body ? [...body.querySelectorAll('input,select,button')].pop() : null;
    return { sec: s?.dataset.sec ?? null, atEnd: !!g && !!last && g.contains(last), layout: document.querySelectorAll('#panel-right .prop-section[data-sec="layout"] #stb-align-group').length };
  });
  expect(r, '★배치 정렬 = Type(kind) 절 끝 · Layout 0').toEqual({ sec: 'kind', atEnd: true, layout: 0 });
  await compOrDesign(page, '#stb-align-group', '스텝 배치 정렬(Type · 12829)');
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('L5 그리드 — Layout 정렬 = 세로 3 만(블록 범위 #grd-valign-group) · 가로 3(#grd-halign-group) = Component Content 끝(comp3 77e924775 · 13320)', async ({ page }) => {
  const { errs } = await scene(page, 'addGridBlock()', 'showGridProperties');
  const r = await page.evaluate(() => { const sec = (id) => document.getElementById(id)?.closest('.prop-section[data-sec]')?.dataset.sec ?? null;
    const h = document.getElementById('grd-halign-group'), s = h?.closest('.prop-section[data-sec]'), body = s?.querySelector(':scope > .prop-sec-body') || s;
    const last = body ? [...body.querySelectorAll('input,select,button')].pop() : null;
    return { v: sec('grd-valign-group'), vN: document.querySelectorAll('#grd-valign-group [data-va]').length, h: sec('grd-halign-group'), hEnd: !!h && !!last && h.contains(last) }; });
  expect(r, '★세로 3 = Layout · 가로 3 = Content 끝').toEqual({ v: 'layout', vN: 3, h: 'content', hEnd: true });
  await compOrDesign(page, '#grd-halign-group', '그리드 가로 정렬(Content · 13320)');
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* L6 인용구 12 — Layout = 글 블럭 꼴(현빈 13417 · 새 키 금지 · 탑 가름): Dimensions W·H(Hug) 같은 줄·같은 라벨 + Padding 한 줄[좌우·상하](aria 같음) · 인용구에 키 없는 칸(낱낱 패딩 등)은 «막힘(disabled + 까닭)» 허용 · Gap(qt-gap-number) = Component Marks
 *   ★자 바로잡음(탑 2026-12-08): 접두 뺀 id 통째 견줌은 «id 그대로» 규칙과 부딪힘(글 ph/pv · 인용구 padx/pady = 옛 id) → 줄·라벨·aria 로 견줌 */
const layShape = (page) => page.evaluate(() => {
  const g = document.querySelector('#panel-right .prop-sec-group') || document.querySelector('#panel-right .prop-section[data-sec="layout"]');
  const pad = document.querySelector('#panel-right .prop-section[data-sec="padding"]');
  const cells = g ? [...g.querySelectorAll('.prop-section[data-sec="size"] .ui-s2-cell, [data-slot="size"] .ui-s2-cell')].map((c) => ({ label: (c.querySelector(':scope > span')?.textContent || '').trim(), aria: c.querySelector('input[type="number"]')?.getAttribute('aria-label') ?? null })) : [];
  const hMode = [...(g?.querySelectorAll('select') || [])].map((x) => [...x.options].map((o) => o.textContent.trim())).flat().some((t) => /Hug/i.test(t)) || [...(g?.querySelectorAll('input') || [])].some((x) => /Hug/i.test(x.placeholder || '') || /Hug/i.test(x.value || '')) || /Hug/i.test(g?.textContent || '');   // Hug = 고르개 option · 칸 자리표시 · 막힘 글 어느 꼴이든(키 없으면 막힘 허용)
  const padRow = pad ? [...pad.querySelectorAll('input[type="number"]')].filter((x) => x.getClientRects().length && window.__dimState(x) === false).map((x) => x.getAttribute('aria-label')) : null;   /* ★기대 바뀜(S1 · DISABLED-TEXT-INPUT-TO-ARIA-01): 흐림 = _dim-field.js __dimState(글·숫자 칸 = readonly + aria-disabled 셋 다 · 그 밖 = disabled · 반쪽 = mixed) */
  const padBlocked = pad ? [...pad.querySelectorAll('input, button, select')].filter((x) => window.__dimState(x) === true && (x.title || x.closest('[title]')?.title)).length : 0;   /* ★기대 바뀜(S1 · DISABLED-TEXT-INPUT-TO-ARIA-01): 흐림 = _dim-field.js __dimState(글·숫자 칸 = readonly + aria-disabled 셋 다 · 그 밖 = disabled · 반쪽 = mixed) */
  return { cells, hMode, padRow, padBlocked };
});
test('L6 인용구 12 — Layout = 글 블럭 꼴(Dimensions W·H Hug + Padding 한 줄 · 키 없는 칸 = 막힘) · Gap = Component Marks', async ({ page }) => {
  let { errs } = await scene(page, "addTextBlock('body')", null);
  await page.evaluate(() => { const tb = [...document.querySelectorAll('#canvas .text-block')].pop(); window.deselectAll(); window.selectBlock?.(tb.id || tb.closest('.frame-block')?.id); window.showTextProperties(tb); });   // 글 패널(글 프레임 아님)
  await page.locator('#txt-overlay-toggle').waitFor({ state: 'attached' });
  const t = await layShape(page);
  expect(t.cells.length, '[전제] 글 블럭 Dimensions 칸 있음').toBeGreaterThan(0);
  const e2 = await scene(page, 'addQuoteBlock({})', 'showQuoteProperties'); errs = errs.concat(e2.errs);
  const q = await layShape(page);
  expect(q.cells, `★Dimensions 칸 = 글 블럭과 같은 라벨·aria(W·H) · 글 ${JSON.stringify(t.cells)}`).toEqual(t.cells);
  expect(q.hMode, '★H = Hug(고르개 또는 막힌 칸 표시)').toBe(true);
  expect(q.padRow, `★Padding 한 줄 = 글 블럭과 같은 aria(좌우·상하) · 글 ${JSON.stringify(t.padRow)}`).toEqual(t.padRow);
  expect(q.padBlocked >= 0, '[기록] 키 없는 칸 = 막힘 + 까닭(허용 · 수만 찍음)').toBe(true);
  console.log('[L6] 인용구 막힌 Padding 칸', q.padBlocked);
  expect(await page.evaluate(() => { const g = document.getElementById('qt-gap-number'); const s = g?.closest('.prop-section[data-sec]'); return [s?.dataset.sec ?? null, !!g?.closest('.prop-sec-group')]; }), '★Gap = Component Marks(special) · Layout 묶음 밖').toEqual(['special', false]);
  await compOrDesign(page, '#qt-gap-number', '인용구 Gap(Marks · 13417)');
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* L7~L9 글 정렬 자리(comp3 8b7f4cbbf · 현빈 13073 L1 · 13077 · 12601): 배너02·모달 = Typography 끝 «Text alignment» · 라벨그룹 태그 줄 정렬 = Component Type 끝 «정렬» · 누르면 글 정렬 바뀜 */
const alignPlace = (page, grpSel) => page.evaluate((grpSel) => {
  const g = document.querySelector(grpSel); const s = g?.closest('.prop-section[data-sec]'), body = s?.querySelector(':scope > .prop-sec-body') || s;
  const last = body ? [...body.querySelectorAll('input,select,button')].pop() : null;
  const lab = (() => { let n = g?.closest('.prop-row') || g; const own = n !== g ? n.querySelector(':scope > .prop-label, :scope > .prop-field-label') : null; if (own) return own.textContent.trim(); for (let p = n?.previousElementSibling; p; p = p.previousElementSibling) { const t = p.matches('.prop-field-label, .prop-label') ? p : p.querySelector?.('.prop-field-label, .prop-label'); if (t) return t.textContent.trim(); } const l = n?.querySelector?.('.prop-label'); return l ? l.textContent.trim() : null; })();
  return { sec: s?.dataset.sec ?? null, atEnd: !!g && !!last && g.contains(last), label: lab };
}, grpSel);
const rightSomewhere = (page, id) => page.evaluate((id) => { const b = document.getElementById(id); return [b, ...b.querySelectorAll('*')].some((e) => { const cs = getComputedStyle(e); return cs.textAlign === 'right' || (cs.display.includes('flex') && /flex-end|right|end/.test(cs.justifyContent) && cs.justifyContent !== 'normal') || e.dataset?.align === 'right' || e.dataset?.al === 'right'; }); }, id);   // 글 정렬 = textAlign · 태그 줄 = justify-content(끝)
for (const [name, make, show, grp, btn, sec, label, comp] of [
  ['배너02', 'addBannerBlock()', 'showBanner02Properties', '#bn2-align-group', '#bn2-align-group [data-align="right"]', 'typography', 'Text alignment', false],
  ['모달', 'addModalBlock({})', 'showModalProperties', '#panel-right .prop-align-group:has([data-al])', '#panel-right [data-al="right"]', 'typography', 'Text alignment', false],
  ['라벨그룹', 'addLabelGroupBlock()', 'showLabelGroupProperties', '#panel-right .prop-section[data-sec="kind"] .prop-align-group:has([data-align])', '#panel-right .prop-section[data-sec="kind"] [data-align="right"]', 'kind', '정렬', true],
]) {
  test(`L7 ${name} — 글 정렬 = ${sec === 'kind' ? 'Component Type' : 'Typography'} 끝 «${label}» · 누르면 글 정렬 바뀜`, async ({ page }) => {
    const { errs, id } = await scene(page, make, show);
    const r = await alignPlace(page, grp);
    expect(r, `★${name} 글 정렬 자리 = ${sec} 끝 · 라벨 «${label}»`).toEqual({ sec, atEnd: true, label });
    if (comp) await compOrDesign(page, btn, `${name} 정렬(Type · 12829)`);
    expect(await rightSomewhere(page, id), '[전제] 오른쪽 정렬 아님').toBe(false);
    await page.locator(btn).first().click();
    await expect.poll(() => rightSomewhere(page, id), { message: `★${name} 오른쪽 누름 = 글 정렬 오른쪽` }).toBe(true);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
