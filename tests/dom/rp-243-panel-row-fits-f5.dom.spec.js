/* rp-243-panel-row-fits-f5.dom.spec.js — #243 덧 빨(미카사3 실앱 ✘ · 지디 넓힘 · 탑 261219 · f5 시험 손 · 고칠 손 s0fill · 바탕 train 8e84f6223 · 앱 0)
 *   미카사3: 비교표 Fill «Image background» 줄 ✕ 가 창 1440 에서 x 1440~1466 = 창 밖 → 진짜 클릭 못 함.
 *   지디 넓힘: 1440×900 창 · 블럭 종류마다 고름 → 우측 패널 Design·Component 탭 각각
 *     ★패널 안 보이는 button·input·select 의 rect 오른 끝 ≤ 패널 오른 끝(그리고 ≤ 창 폭)
 *     ★넘는 칸마다 진짜 클릭 단언 = 그 칸 가운데 점의 임자가 그 칸(창 밖이면 점 없음 = 빨)
 *   카드·비교표는 imgBg 를 넣어 ✕·견본이 그려진 꼴로 연다(미카사3 장면).
 *   훑는 범위 = 펼쳐진 절만(접힌 절 안 칸 = rect 0 = 셈 밖 · 한계) · 넘는 곳 목록은 콘솔 OVF 줄 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

const KINDS = [
  ['section', null, null],
  ['text', 'addTextBlock', 'text-block'],
  ['asset', 'addAssetBlock', 'asset-block'],
  ['shape', 'addShapeBlock', 'shape-block'],
  ['frame', 'addFrameBlock', 'frame-block'],
  ['card', 'addCanvasBlock', 'canvas-block'],
  ['comparison', 'addComparisonBlock', 'comparison-block'],
  ['grid', 'addGridBlock', 'grid-block'],
  ['table', 'addTableBlock', 'table-block'],
  ['icon-circle', 'addIconCircleBlock', 'icon-circle-block'],
  ['label-group', 'addLabelGroupBlock', 'label-group-block'],
  ['step', 'addStepBlock', 'step-block'],
  ['speech-bubble', 'addSpeechBubbleBlock', 'speech-bubble-block'],
  ['gap', 'addGapBlock', 'gap-block'],
  ['divider', 'addDividerBlock', 'divider-block'],
  ['chat', 'addChatBlock', 'chat-block'],
  ['coupon', 'addCouponBlock', 'coupon-block'],
  ['modal', 'addModalBlock', 'modal-block'],
  ['banner', 'addBannerBlock', 'frame-block'],   // 배너 = frame-block(data-banner-preset)
  ['graph', 'addGraphBlock', 'graph-block'],
  ['sticker', 'addStickerBlock', 'sticker-block'],
  ['icon-text', 'addIconTextBlock', 'icon-text-block'],
];

/* 패널 안 보이는 칸 중 오른 끝이 패널(또는 창) 밖인 것 + 가운데 점 임자 */
const overflow = (page) => page.evaluate(() => {
  const P = document.getElementById('panel-right'); if (!P) return { err: 'no #panel-right' };
  const pr = P.getBoundingClientRect(), lim = Math.min(pr.right, window.innerWidth);
  const out = [];
  for (const el of P.querySelectorAll('button, input, select')) {
    if (el.type === 'hidden' || !el.getClientRects().length) continue;
    const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    if (r.bottom < pr.top || r.top > Math.min(pr.bottom, window.innerHeight)) continue;   // 패널 안 세로 밖(스크롤) = 셈 밖 · 오른 끝만 잼
    if (r.right <= lim + 0.5) continue;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const own = cx < window.innerWidth && cy < window.innerHeight ? document.elementFromPoint(cx, cy) : null;
    const label = el.id || el.getAttribute('aria-label') || el.title || (el.textContent || '').trim().slice(0, 20) || el.className;
    out.push({ el: `${el.tagName.toLowerCase()}#${label}`, right: Math.round(r.right), lim: Math.round(lim), clickable: !!own && (own === el || el.contains(own) || !!own.closest('label')?.contains(el)) });
  }
  return { panelRight: Math.round(pr.right), win: window.innerWidth, out };
});

for (const [kind, make, cls] of KINDS) {
  test(`#243 넓힘 · ${kind} 패널 칸 오른 끝 ≤ 패널 · 넘는 칸 진짜 클릭`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const errs = await bootApp(page);
    const made = await page.evaluate(async ([make, cls]) => {
      window.confirm = () => true;
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
      if (!make) return { sec: sec.id, id: null, has: true };
      if (typeof window[make] !== 'function') return { sec: sec.id, id: null, has: false };
      const pre = new Set(document.querySelectorAll('.' + cls)); await window[make]();
      const b = [...document.querySelectorAll('.' + cls)].find((e) => !pre.has(e));
      if (b && !b.id) b.id = 'qK' + Math.random().toString(36).slice(2, 7);
      if (b && cls === 'canvas-block') window.updateCanvasBlock?.(b.id, { imgBg: '#112233' });     // 미카사3 장면 = ✕·견본 그려진 꼴
      if (b && cls === 'comparison-block') window.updateComparisonBlock?.(b.id, { imgBg: '#112233' });
      window.deselectAll(); return { sec: sec.id, id: b?.id || null, has: true };
    }, [make, cls]);
    test.skip(!made.has, `${make} 없음(이 판에 그 블럭 만들기 API 0)`);
    expect(!make || !!made.id, `[전제] ${kind} 생김`).toBe(true);
    /* 고름 = 진짜 클릭(블럭 가운데) · 섹션은 selectSection */
    if (made.id) {
      await page.evaluate((i) => document.getElementById(i).scrollIntoView({ block: 'center' }), made.id); await raf(page);
      const r = await page.evaluate((i) => { const b = document.getElementById(i).getBoundingClientRect(); return { x: b.left + Math.min(b.width / 2, 40), y: b.top + Math.min(b.height / 2, 20) }; }, made.id);
      await page.mouse.click(r.x, r.y); await raf(page);
      if (!(await page.evaluate(() => !!document.querySelector('#panel-right .prop-panel-tabs, #panel-right .prop-section')))) { await page.evaluate((i) => window.selectBlock?.(i), made.id); await raf(page); }
    } else { await page.evaluate((s) => { window.deselectAll(); window.selectSection(document.getElementById(s)); }, made.sec); await raf(page); }
    expect(await page.evaluate(() => !!document.querySelector('#panel-right .prop-section, #panel-right .prop-row')), `[전제] ${kind} 패널 열림`).toBe(true);
    const res = {};
    for (const tab of ['design', 'component']) {
      await rpTab(page, tab); await raf(page);
      res[tab] = await overflow(page);
    }
    console.log('OVF', kind, JSON.stringify(res));
    for (const tab of ['design', 'component']) {
      expect.soft(res[tab].err ?? null, `[전제] ${tab} 패널`).toBe(null);
      expect.soft((res[tab].out || []).map((o) => o.el), `★${kind} ${tab}: 칸 오른 끝 ≤ 패널 오른 끝(${res[tab].panelRight}) · 창 ${res[tab].win}`).toEqual([]);
      expect.soft((res[tab].out || []).filter((o) => !o.clickable).map((o) => o.el), `★${kind} ${tab}: 넘는 칸도 진짜 클릭 됨(가운데 점 임자 = 그 칸)`).toEqual([]);
    }
    expect.soft(errs, errs.join(' | ')).toEqual([]);
  });
}

/* ── 덧(지디 · 탑 261219 · s0fill e4778c8d8 위): VAR 칩 줄 = 패널 안 · 마지막 칩 진짜 클릭(가운데 점 임자 = 그 칩 · 눌림 뒤 값 바뀜) ──
 *   여섯 패널(섹션·글·프레임·말풍선·아이콘텍스트·배너 — 첫 판 Accent 칩 1461 넘던 곳) · Design 탭 첫 보이는 VAR 칩 줄 */
const VAR_KINDS = KINDS.filter(([k]) => ['section', 'text', 'frame', 'speech-bubble', 'icon-text', 'banner'].includes(k));
for (const [kind, make, cls] of VAR_KINDS) {
  test(`#243 덧 · ${kind} VAR 칩 줄 패널 안 · 마지막 칩 진짜 클릭 = 값 바뀜`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const errs = await bootApp(page);
    const made = await page.evaluate(async ([make, cls]) => {
      window.confirm = () => true;
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
      if (!make) return { sec: sec.id, id: null };
      const pre = new Set(document.querySelectorAll('.' + cls)); await window[make]();
      const b = [...document.querySelectorAll('.' + cls)].find((e) => !pre.has(e));
      if (b && !b.id) b.id = 'qV' + Math.random().toString(36).slice(2, 7);
      window.deselectAll(); return { sec: sec.id, id: b?.id || null };
    }, [make, cls]);
    expect(!make || !!made.id, `[전제] ${kind} 생김`).toBe(true);
    const target = made.id || made.sec;
    if (made.id) {
      await page.evaluate((i) => document.getElementById(i).scrollIntoView({ block: 'center' }), made.id); await raf(page);
      const r = await page.evaluate((i) => { const b = document.getElementById(i).getBoundingClientRect(); return { x: b.left + Math.min(b.width / 2, 40), y: b.top + Math.min(b.height / 2, 20) }; }, made.id);
      await page.mouse.click(r.x, r.y); await raf(page);
      if (!(await page.evaluate(() => !!document.querySelector('#panel-right .prop-panel-tabs, #panel-right .prop-section')))) { await page.evaluate((i) => window.selectBlock?.(i), made.id); await raf(page); }
    } else { await page.evaluate((s) => { window.deselectAll(); window.selectSection(document.getElementById(s)); }, made.sec); await raf(page); }
    await rpTab(page, 'design'); await raf(page);
    const row = await page.evaluate(() => {
      const P = document.getElementById('panel-right'), pr = P.getBoundingClientRect(), lim = Math.min(pr.right, window.innerWidth);
      const chips = [...P.querySelectorAll('.cv-chip:not(.recent)')].filter((e) => e.getClientRects().length && e.getBoundingClientRect().width > 0);
      if (!chips.length) return null;
      const box = chips[0].parentElement, mine = chips.filter((e) => e.parentElement === box), last = mine[mine.length - 1];
      /* ★기대 바뀜(dstd 표준 절 켬 · 표준 줄이 늘어 칩 줄이 첫 화면 아래로 내려감) — 세로만 굴림(패널 굴림 그릇 scrollTop · 옆 굴림 0 그대로) 뒤 잼 · 옛 = 굴림 없이 화면 안 */
      let sc = box; while (sc && !(sc.scrollHeight > sc.clientHeight && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
      if (sc && last.getBoundingClientRect().bottom > window.innerHeight) sc.scrollTop += last.getBoundingClientRect().top - window.innerHeight / 2;
      /* 스크롤 0 — scrollIntoView 는 옆으로도 굴려 넘침을 숨긴다(v1 바탕 초 = 그 탓) · 세로 화면 밖이면 [전제] 빨 */
      const r = last.getBoundingClientRect();
      return { inView: r.top >= 0 && r.bottom <= window.innerHeight, n: mine.length, name: last.dataset.cvName, right: Math.round(r.right), lim: Math.round(lim), x: r.left + r.width / 2, y: r.top + r.height / 2,
        maxRight: Math.round(Math.max(...mine.map((e) => e.getBoundingClientRect().right))) };
    });
    expect(row, `[전제] ${kind} Design 패널에 VAR 칩 줄 보임`).not.toBe(null);
    expect(row.inView, `[전제] ${kind} VAR 칩 줄이 세로 굴림 뒤 화면 세로 안(옆 굴림 0 으로 잼)`).toBe(true);
    expect.soft(row.maxRight <= row.lim, `★${kind} VAR 칩 줄 오른 끝 ${row.maxRight} ≤ 패널 오른 끝 ${row.lim}`).toBe(true);
    const owner = await page.evaluate(({ x, y }) => { const e = x < window.innerWidth && y < window.innerHeight ? document.elementFromPoint(x, y) : null; return e?.closest('.cv-chip')?.dataset.cvName ?? null; }, row);
    expect.soft(owner, `★${kind} 마지막 칩(${row.name}) 가운데 점 임자 = 그 칩`).toBe(row.name);
    const before = await page.evaluate((i) => document.getElementById(i).outerHTML, target);
    await page.mouse.click(row.x, row.y); await raf(page);
    expect.soft(await page.evaluate((i) => document.getElementById(i).outerHTML, target) !== before, `★${kind} 마지막 칩 진짜 클릭 = 블럭 값 바뀜`).toBe(true);
    expect.soft(await page.evaluate((n) => document.querySelector(`#panel-right .cv-chip[data-cv-name="${n}"]`)?.getAttribute('aria-pressed') ?? null, row.name), `★${kind} 눌린 칩 = active(aria-pressed)`).toBe('true');
    expect.soft(errs, errs.join(' | ')).toEqual([]);
  });
}
