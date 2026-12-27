/* t366-typo.dom.spec.js — 366 갈래 T(현빈 12581 · 지디 261206 Q2 · 8910 typography_v1.11) 실기
 *   D1 범위 글 블럭(body · h1 · 말풍선 · 아이콘텍스트) = 절 순서 position → layout → typography → fill · Text align(#txt-align-group)이 Typography 안 · Layout 에 0
 *   D2 Typography 머리 엔드슬롯 = … 더미(#txt-lorem-toggle) → 접기 토글 맨 끝
 *   D3 접기 토글: 누름 = 몸 접힘(aria-expanded false) · 다시 = 펼침 · 같은 블럭 다시 고름 = 접힘 유지(저장 0)
 *   D4 정렬 단추(옮긴 자리) 누름 = 글 정렬 바뀜(배선 그대로) · 세로 3 = disabled
 *   D5 간격 px(8910 표준): Font 줄 → 다음 줄 6 · 꾸밈 단추 줄 → Line height 줄 16
 *   (범위 밖 패널 바이트 = comp-tab-scope.dom.spec.js S3 가 잼) */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');
test.describe.configure({ mode: 'serial' });

async function clickEl(page, expr) {
  const ok = await page.evaluate((e) => { const el = (0, eval)(e); if (!el) return false; el.scrollIntoView({ block: 'center', inline: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); return true; }, expr);
  if (!ok) throw new Error('no target ' + expr);
}
const settle = (page) => expect.poll(async () => { const a = await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(document.getElementById('panel-right').innerHTML))));
  const b = await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(document.getElementById('panel-right').innerHTML))))); return a === b && a.length > 0; }, { timeout: 30000 }).toBe(true);
async function pick(page, add) {
  await page.evaluate(() => { window.deselectAll?.(); window.addSection(); window.__t366Before = new Set(document.querySelectorAll('.text-block, .icon-text-block')); });
  await page.evaluate((a) => (0, eval)(a), add);
  await page.evaluate(() => { window.__t366 = [...document.querySelectorAll('.text-block, .icon-text-block')].filter((e) => !window.__t366Before.has(e)).pop(); window.deselectAll?.(); });
  await clickEl(page, 'window.__t366'); await settle(page);
}
const read = (page) => page.evaluate(() => {
  const pr = document.getElementById('panel-right'), secs = [...pr.querySelectorAll('.prop-section[data-sec]')].filter((s) => s.getClientRects().length).map((s) => s.dataset.sec);
  const ty = pr.querySelector('.prop-section[data-sec="typography"]'), head = ty && ty.querySelector(':scope > .prop-sec-head');
  const ends = head ? [...head.querySelectorAll(':scope > button')].map((b) => b.id || (b.dataset.foldFor ? 'FOLD' : b.getAttribute('aria-label'))) : [];
  const gap = (a, b) => (a && b ? Math.round(b.getBoundingClientRect().top - a.getBoundingClientRect().bottom) : null);
  /* 8910 live(w4-8910-verdict · section-typography@main · 블럭 04 · 절 Typography · 행 rid text-style 다음 = rid line-height) — 깃발 켬 판은 표준 행(.lrow)이 칸을 감싸 다음 형제 0 → 자 = 그 행 ↔ 다음 행(font → weight-size · text-style → line-height) · 끔 판 옛 칸 자 그대로 */
  const rowOf = (e, rid) => e?.closest(`.prop-std .lrow[data-rid="${rid}"]`) || e;
  const fp = rowOf(ty && ty.querySelector('.font-picker'), 'font'), sg = rowOf(ty && ty.querySelector('.prop-style-group'), 'text-style');
  const nextVis = (e) => { let n = e && e.nextElementSibling; while (n && !n.getClientRects().length) n = n.nextElementSibling; return n; };   // 숨은 번호 줄 묶음(#txt-code-fold-body · display none)은 건너뜀 — 수지 ×20 gStyle −736 = 그 숨은 칸을 잰 값
  return { secs, inTy: !!(ty && ty.querySelector('#txt-align-group')), inLay: !!pr.querySelector('.prop-section[data-sec="layout"] #txt-align-group'), ends,
    vDis: ty ? [...ty.querySelectorAll('[aria-label="Vertical align"] button')].filter((b) => b.disabled).length : 0,
    gFont: gap(fp, nextVis(fp)), gStyle: gap(sg, nextVis(sg)) };
});
const CASES = [['01 h1', "window.addTextBlock('h1')"], ['04 body', "window.addTextBlock('body')"], ['10 icon-text', "window.addIconTextBlock()"], ['11 bubble', "window.addSpeechBubbleBlock('left')"], ['13 liner', "window.addLinerBlock('arc-up')"]];
const QUOTE = "window.addQuoteBlock()";

test('D1·D2·D4·D5 범위 글 블럭 — 순서 · 정렬 자리 · 엔드슬롯 · 간격', async ({ page }) => {
  test.setTimeout(240000); await page.setViewportSize({ width: 1500, height: 1100 }); await bootApp(page);
  const bad = [];
  for (const [nm, add] of CASES) {
    await pick(page, add); const r = await read(page);
    const i = (k) => r.secs.indexOf(k);
    if (!(i('typography') > -1 && i('typography') < i('fill') && i('layout') < i('typography'))) bad.push(`${nm} D1 순서 ${r.secs.join('>')}`);
    if (!r.inTy || r.inLay) bad.push(`${nm} D1 Text align 자리 Typography ${r.inTy} · Layout ${r.inLay}`);
    if (r.ends[r.ends.length - 1] !== 'FOLD') bad.push(`${nm} D2 접기 토글이 맨 끝 아님 ${r.ends.join(',')}`);
    if (r.ends.includes('txt-lorem-toggle') && r.ends.indexOf('txt-lorem-toggle') > r.ends.indexOf('FOLD')) bad.push(`${nm} D2 더미가 접기 뒤`);
    if (!r.ends.includes('txt-lorem-toggle')) bad.push(`${nm} D2 더미 단추 없음 ${r.ends.join(',')}`);   // 12777 R12 — 표준 엔드슬롯 = [번호 · 더미 · 접기](10 아이콘텍스트 = 못 받는 칸이면 흐림으로라도 자리)
    if (r.vDis !== 3) bad.push(`${nm} D4 세로 3 흐림 아님 ${r.vDis}`);
    if (nm === '04 body') { if (r.gFont !== 6) bad.push(`${nm} D5 Font 줄 → 다음 ${r.gFont}`); if (r.gStyle !== 16) bad.push(`${nm} D5 꾸밈 단추 → LH ${r.gStyle}`); }
    if (nm === '04 body') {   /* D5 양성대조(탑 · 자 고침이라): 꾸밈 줄 아래 여백을 일부러 4px 늘린 판 → 자 차가 +4 여야(보이는 다음 칸을 잰다는 증거) · 되돌림 */
      /* 8910 live(w4-8910-verdict · section-typography@main · 행 rid text-style → line-height) — 깃발 켬 판 양성대조도 같은 자(표준 행) */
      const pc = await page.evaluate(() => { const sg0 = document.querySelector('#panel-right .prop-section[data-sec="typography"] .prop-style-group'), sg = sg0.closest('.prop-std .lrow[data-rid="text-style"]') || sg0; let n = sg.nextElementSibling; while (n && !n.getClientRects().length) n = n.nextElementSibling;
        const g = () => n.getBoundingClientRect().top - sg.getBoundingClientRect().bottom, g0 = g(), was = sg.style.marginBottom;
        sg.style.marginBottom = 'calc(var(--ui-space-4) + 4px)'; const g1 = g(); sg.style.marginBottom = was; return Math.round(g1 - g0); });   // 두 측정 견줌(화면 px 상수 비교 0 · dom-screen-px-census)
      if (pc !== 4) bad.push(`${nm} D5 양성대조 — 여백 +4 판인데 자 차 ${pc}(4 여야)`);
    }
    console.log('[T366]', nm, JSON.stringify(r));
  }
  /* D4 — 옮긴 단추가 그대로 산다 */
  await pick(page, "window.addTextBlock('body')");
  await clickEl(page, "document.querySelector('.prop-section[data-sec=\"typography\"] #txt-align-group [data-align=\"center\"]')");
  const ta = await page.evaluate(() => getComputedStyle(window.__t366.querySelector('[contenteditable]') || window.__t366).textAlign);
  if (ta !== 'center') bad.push('D4 가운데 누름 → 글 정렬 ' + ta);
  /* 12 인용구 — 순서 · Font 라벨 0 · 접기 끝(정렬 줄 = 인용구는 글 정렬 칸 없음 · 손 0) */
  await page.evaluate(() => { window.deselectAll?.(); window.addSection(); window.__t366Before = new Set(document.querySelectorAll('.quote-block')); });
  await page.evaluate((a) => (0, eval)(a), QUOTE);
  await page.evaluate(() => { window.__t366 = [...document.querySelectorAll('.quote-block')].filter((e) => !window.__t366Before.has(e)).pop(); window.deselectAll?.(); });
  await clickEl(page, 'window.__t366'); await settle(page);
  const q = await read(page), qi = (k) => q.secs.indexOf(k);
  const qFont = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec="typography"] .prop-field-label')].some((l) => l.textContent.trim() === 'Font'));
  if (!(qi('typography') > -1 && qi('typography') < qi('fill'))) bad.push('12 순서 ' + q.secs.join('>'));
  if (qFont) bad.push('12 Font 라벨 남음');
  if (q.ends[q.ends.length - 1] !== 'FOLD') bad.push('12 접기 끝 아님 ' + q.ends.join(','));
  if (q.vDis !== 3) bad.push('12 R13 Text alignment 세로 3 흐림 아님 ' + q.vDis);   // 12777 R13 — 표준 = 가로 3 | 세로 3(typography_v1.4) 한 줄
  { const w = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec="typography"] [data-typo-align] .prop-align-btn')].map((b) => b.getBoundingClientRect().width));
    const top = await page.evaluate(() => new Set([...document.querySelectorAll('#panel-right .prop-section[data-sec="typography"] [data-typo-align] .prop-align-btn')].map((b) => Math.round(b.getBoundingClientRect().top))).size);
    if (w.length !== 6 || top !== 1 || Math.max(...w) - Math.min(...w) > 1) bad.push('12 R13 정렬 줄 = 한 줄 6칸 같은 폭 아님 ' + JSON.stringify({ n: w.length, rows: top, w })); }
  /* 12 인용구 가로 정렬 = Typography(지디 12601 덧) · Layout 엔 세로만 · 누름 = 그대로 산다 */
  const qa = await page.evaluate(() => { const h = document.getElementById('qt-align-group'), v = document.getElementById('qt-valign-group'); return { h: h?.closest('.prop-section[data-sec]')?.dataset.sec, v: v?.closest('.prop-section[data-sec]')?.dataset.sec }; });
  if (qa.h !== 'typography' || qa.v !== 'special') bad.push('12 정렬 자리 가로 ' + qa.h + ' · 세로 ' + qa.v);   // ★기대 바뀜(C7 ② · 유닛 S14 25fa0b7cc 짝): 세로 = special:Marks «꼴» 밑 · 옛 = layout
  await clickEl(page, "document.querySelector('#qt-align-group [data-al=\"right\"]')");
  if (!(await page.evaluate(() => document.querySelector('#qt-align-group [data-al="right"]').classList.contains('active')))) bad.push('12 가로 정렬 누름 안 먹음');
  console.log('[T366] 12', JSON.stringify(q));
  expect(bad, '★366 T 실기').toEqual([]);
});

test('D3 접기 토글 — 접힘·펼침 · 같은 블럭 다시 고름 = 유지', async ({ page }) => {
  test.setTimeout(120000); await page.setViewportSize({ width: 1500, height: 1100 }); await bootApp(page);
  await pick(page, "window.addTextBlock('body')");
  const fold = "document.querySelector('.prop-section[data-sec=\"typography\"] > .prop-sec-head > [data-fold-for]')";
  const st = () => page.evaluate((f) => { const b = (0, eval)(f), body = b && b.closest('.prop-section').querySelector(':scope > .prop-sec-body'); return [b && b.getAttribute('aria-expanded'), body && body.hidden]; }, fold);
  expect(await st()).toEqual(['true', false]);
  await clickEl(page, fold); expect(await st()).toEqual(['false', true]);
  await page.evaluate(() => window.deselectAll?.()); await clickEl(page, 'window.__t366'); await settle(page);
  expect(await st(), '★같은 블럭 다시 고름 = 접힘 유지').toEqual(['false', true]);
  await clickEl(page, fold); expect(await st()).toEqual(['true', false]);
});

test('D6 72 다중 선택 — 앱 일괄 크기 칸 그대로 · Typography 머리 끝 접기 · 절 끝 16(마지막이면)', async ({ page }) => {
  test.setTimeout(120000); await page.setViewportSize({ width: 1500, height: 1100 }); await bootApp(page);
  await page.evaluate(() => { window.deselectAll?.(); window.addSection(); window.__mBefore = new Set(document.querySelectorAll('.text-block')); window.addTextBlock('h2'); window.addTextBlock('body'); });
  await page.evaluate(() => { const t = [...document.querySelectorAll('.text-block')].filter((e) => !window.__mBefore.has(e)); window.__mA = t[0]; window.__mB = t[t.length - 1]; window.deselectAll?.(); });
  await clickEl(page, 'window.__mA');
  const p = await page.evaluate(() => [...document.querySelectorAll('.text-block')].indexOf(window.__mB)).then((i) => waitStableRect(page, '.text-block', { center: true, index: i })).then((r) => [r.cx, r.cy]);   // #39 누름 자리 = waitStableRect(center)
  await page.keyboard.down('Shift'); await page.mouse.click(p[0], p[1]); await page.keyboard.up('Shift'); await settle(page);
  const r = await page.evaluate(() => { const ty = document.querySelector('#panel-right .prop-section[data-sec="typography"]'); const head = ty && ty.querySelector(':scope > .prop-sec-head');
    const al = ty ? [...ty.querySelectorAll('[data-typo-align] .prop-align-btn')] : [];
    const last = ty && !ty.nextElementSibling; return { al: al.length, alDis: al.filter((b) => b.disabled && b.title).length, alRows: new Set(al.map((b) => Math.round(b.getBoundingClientRect().top))).size, fs: !!document.querySelector('#msp-font-size'), ap: !!document.querySelector('#msp-font-size-apply'), fold: !!(head && head.lastElementChild && head.lastElementChild.dataset.foldFor), last, pb: ty ? getComputedStyle(ty).paddingBottom : null }; });
  console.log('[T366] 72', JSON.stringify(r));
  const bad = [];
  if (!r.fs || !r.ap) bad.push('72 일괄 크기 칸 없음');
  if (!r.fold) bad.push('72 접기 끝 아님');
  if (r.last && r.pb !== '16px') bad.push('72 절 끝 ' + r.pb);
  if (r.al !== 6 || r.alRows !== 1 || r.alDis !== 6) bad.push(`72 R15 Text alignment 줄(한 줄 6칸 · 일괄 글 정렬 없음 = 흐림+까닭) 아님 n${r.al} 줄${r.alRows} 흐림${r.alDis}`);   // 12777 R15 — 표준 72 Typography 2줄(크기 | 정렬 26.8×6)
  expect(bad).toEqual([]);
});
