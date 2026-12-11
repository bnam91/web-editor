/* std0914-f6ab.dom.spec.js — 0.9.14 묶음 ⑥ F6-a·b 시험 손(고친 손 = 인텔 f6 · e4b1fdb74 a · dd036621f b · 깃발 0d3262457)
 *   대상 6 = 30 표 · 43 비교 · 31 심플카드(canvas-block) · 49 인포카드 · 50 인너카드 · 40 쿠폰 (prop-table-cell 은 칸 고름 패널 = 이 줄 밖)
 *   블럭마다:
 *     A 탭 줄 — 이름표 아래 [Design][Component] · Component 살아 있음(이 블럭은 Component 칸이 있다)
 *     B Design 표준 절 — Appearance 한 줄(data-std366) + 머리 공용 접기([data-fold-for]) · Typography/Effects 있으면 그 머리도 접기 · 접기 누름 = 몸 숨음/다시 보임
 *     C 옮긴 칸 — Component 갈래 절(content · kind · special 중 GIF·Layout Guide 밖)이 Design 에선 숨음 · Component 에선 보임 · 대표 칸 = _comp-tab showComp(숨음·탭 누름·보임·가운데 점 눌림)
 *       ⇒ 양성대조(안): 같은 보기에서 Position 절은 Design 보임 · Component 숨음(재는 자가 «다 숨음/다 보임»으로 거짓 초록 안 냄)
 *     D 값 바꾸면 캔버스 바뀜 — 옮긴 칸(인너카드 = 옮긴 칸 0 → Design 표준 Appearance 모서리 칸)에 값 → 블럭 바이트 바뀜
 *     E 13703 정렬 = Position — 정렬 단추([data-float-align])는 Position 절 안에만 · 다른 절(Layout·Content…)엔 0 · Position 엔 ≥1
 *   콘솔 오류 0.
 *   양성대조(밖): 바탕 56538599c(깃발 f6 끔) = A·B·C 빨강(탭 줄 0 · std366 0 · 접기 0) · 고침(GD1001_ROOT=0d3262457 판) = 초록.
 *   장면 = comp-tab-scope 와 같은 추가식 + 그 요소에 누름 사건(clickEl 꼴) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { showComp, rpTab } = require('./_comp-tab.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
/* nn · 추가식 · 클래스 · 머리 접기 있어야 할 Design 절 · 대표 옮긴 칸(showComp) · D 값 넣기 */
const B = [
  ['30', 'addTableBlock()', 'table-block', ['appearance', 'typography', 'fill', 'stroke'], '#tbl-style-select', { sel: '#tbl-style-select', kind: 'select' }],
  ['43', 'addComparisonBlock()', 'comparison-block', ['appearance', 'typography'], '#cmp-scale-num', { sel: '#cmp-col-add', kind: 'click' }],
  ['31', 'addCanvasBlock()', 'canvas-block', ['appearance', 'typography'], '#cvb-title-color-hex', { sel: '#cvb-title-color-hex', kind: 'hex', v: 'FF0000' }],
  /* ★49 D 기대 바뀜(f4 · 출발 판 1차 43f25e044 · ⓐ·V): 강조 = 가격·리뷰 꼴에서만 산 칸(⑥ 조건부 칸 «받는 척» 고침 b5e41a6f8 · 지디 · prop-infocard.js:28) → 기본 꼴(countup)은 흐림 · D 만 꼴 price 로 만듦(D.add) — A·B·C 는 기본 꼴 그대로(Typography 절 = countup 만 · prop-infocard.js:67) */
  ['49', 'addInfoCardBlock()', 'infocard-block', ['appearance', 'typography'], '#ifc-accent-hex', { sel: '#ifc-accent-hex', kind: 'hex', v: 'FF0000', add: "addInfoCardBlock({ variant: 'price' })" }],
  ['50', 'addInnerCardBlock()', 'innercard-block', ['appearance', 'effects'], null, { sel: '#icd-radius-number', kind: 'num', v: '37', design: true }],
  ['40', 'addCouponBlock()', 'coupon-block', ['appearance'], '#cpn-stub-hex', { sel: '#cpn-stub-hex', kind: 'hex', v: 'FF0000' }],
];

async function scene(page, add, cls) {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ([add, cls]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); (0, eval)(add);
    const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'oS'; window.deselectAll(); window.clearHistory?.();
    b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: r.left + 5, clientY: r.top + 5 };
    b.dispatchEvent(new MouseEvent('mousedown', o)); b.dispatchEvent(new MouseEvent('mouseup', o)); b.dispatchEvent(new MouseEvent('click', o));
  }, [add, cls]);
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-block-label') && !!document.querySelector('#panel-right .prop-section[data-sec="position"]'), null, { timeout: 10000 });
  await raf(page);
  return errs;
}
/* 절 보임 표 — Component 갈래(_panel-frame _isCompKey 와 같은 뜻) · Position */
const secVis = (page) => page.evaluate(() => {
  const P = document.getElementById('panel-right'), T = (s) => s.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim() || '';
  const all = [...P.querySelectorAll('.prop-section[data-sec]')];
  const comp = all.filter((s) => { const k = s.dataset.sec; return k === 'content' || k === 'kind' || (k === 'special' && T(s) !== 'GIF' && T(s) !== 'Layout Guide'); });
  return { comp: comp.map((s) => `${s.dataset.sec}:${T(s)}=${s.getClientRects().length ? 'vis' : 'hid'}`), pos: P.querySelector('.prop-section[data-sec="position"]')?.getClientRects().length ? 'vis' : 'hid' };
});
const blkBytes = (page) => page.evaluate(() => { const b = document.getElementById('oS').cloneNode(true); b.classList.remove('selected'); b.removeAttribute('class'); return b.outerHTML + '|' + document.getElementById('oS').className.replace(/\bselected\b/g, ''); });

for (const [nn, add, cls, folds, compSel, D] of B) {
  test.describe(`⑥ ${nn} ${cls}`, () => {
    test(`A ${nn} 탭 줄 — [Design][Component] · Component 살아 있음`, async ({ page }) => {
      const errs = await scene(page, add, cls);
      const s = await page.evaluate(() => { const P = document.getElementById('panel-right'), t = P.querySelector('.prop-panel-tabs');
        return { tabs: t ? [...t.querySelectorAll('[data-rp-tab]')].map((b) => b.dataset.rpTab) : null, comp: t?.querySelector('[data-rp-tab="component"]')?.disabled ?? null,
          afterLabel: !!t && !!P.querySelector('.prop-block-label') && !!(P.querySelector('.prop-block-label').compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING) }; });
      expect(s).toEqual({ tabs: ['design', 'component'], comp: false, afterLabel: true });
      expect(errs, errs.join(' | ')).toEqual([]);
    });

    test(`B ${nn} Design 표준 절 — Appearance 한 줄 · 머리 공용 접기(${folds.join('·')}) · 접기 누름 = 몸 숨음/보임`, async ({ page }) => {
      const errs = await scene(page, add, cls);
      await rpTab(page, 'design');
      const s = await page.evaluate((folds) => { const P = document.getElementById('panel-right'), q = (k) => P.querySelector(`.prop-section[data-sec="${k}"]`);
        return { std366: !!q('appearance')?.querySelector('[data-std366]'),
          fold: Object.fromEntries(folds.map((k) => { const s = q(k); return [k, !!s && s.getClientRects().length > 0 && (!!s.querySelector(':scope > .prop-sec-head [data-fold-for]') || !!s.querySelector(':scope > .prop-sec-head [id$="-fill-toggle"]'))]; })) }; }, folds);
      expect(s).toEqual({ std366: true, fold: Object.fromEntries(folds.map((k) => [k, true])) });
      /* 접기 누름 — Appearance 머리 접기 단추 → 몸 숨음 → 다시 → 보임 */
      const btn = page.locator('#panel-right .prop-section[data-sec="appearance"] > .prop-sec-head [data-fold-for]').first();
      const body = () => page.evaluate(() => document.querySelector('#panel-right .prop-section[data-sec="appearance"] > .prop-sec-body')?.getClientRects().length > 0);
      expect(await body(), '처음 열림').toBe(true);
      await btn.click(); await raf(page); expect(await body(), '접기 누름 = 몸 숨음').toBe(false);
      await btn.click(); await raf(page); expect(await body(), '다시 누름 = 보임').toBe(true);
      expect(errs, errs.join(' | ')).toEqual([]);
    });

    test(`C ${nn} 옮긴 칸 — Component 갈래 절 Design 숨음 · Component 보임 · 대표 칸 누름${compSel ? ` (${compSel})` : ''}`, async ({ page }) => {
      const errs = await scene(page, add, cls);
      await rpTab(page, 'design');
      const d = await secVis(page);
      expect(d.comp.length, '[전제] Component 갈래 절 ≥1').toBeGreaterThan(0);
      expect({ pos: d.pos, comp: d.comp }, 'Design 보기').toEqual({ pos: 'vis', comp: d.comp.map((x) => x.replace(/=\w+$/, '=hid')) });
      if (compSel) await showComp(page, compSel, { what: `${nn} ${compSel}` });
      else await rpTab(page, 'component');
      const k = await secVis(page);
      expect({ pos: k.pos, comp: k.comp }, 'Component 보기').toEqual({ pos: 'hid', comp: k.comp.map((x) => x.replace(/=\w+$/, '=vis')) });
      expect(errs, errs.join(' | ')).toEqual([]);
    });

    test(`D ${nn} 값 바꾸면 캔버스 바뀜 (${D.sel}${D.design ? ' · Design' : ' · Component'})`, async ({ page }) => {
      const errs = await scene(page, D.add || add, cls);
      await rpTab(page, D.design ? 'design' : 'component');
      const before = await blkBytes(page);
      const el = page.locator(`#panel-right ${D.sel}`).first();
      await expect(el, `${D.sel} 보임`).toBeVisible();
      if (D.kind === 'click') await el.click();
      else if (D.kind === 'select') { const v = await el.evaluate((s) => [...s.options].find((o) => o.value !== s.value)?.value); expect(v, '[전제] 다른 고름').toBeTruthy(); await el.selectOption(v); }
      else { await el.click(); await el.fill(D.v); await el.press('Enter'); await el.evaluate((e) => e.dispatchEvent(new Event('change', { bubbles: true }))); }
      await expect.poll(() => blkBytes(page), { message: `${D.sel} 값 → 블럭 바이트 바뀜` }).not.toBe(before);
      expect(errs, errs.join(' | ')).toEqual([]);
    });

    test(`E ${nn} 13703 정렬 = Position 절 안에만`, async ({ page }) => {
      const errs = await scene(page, add, cls);
      const s = await page.evaluate(() => { const P = document.getElementById('panel-right'), a = [...P.querySelectorAll('[data-float-align]')];
        return { inPos: a.filter((x) => x.closest('.prop-section[data-sec="position"]')).length > 0, outside: a.filter((x) => !x.closest('.prop-section[data-sec="position"]')).map((x) => x.closest('.prop-section')?.dataset.sec || '?') }; });
      expect(s).toEqual({ inPos: true, outside: [] });
      expect(errs, errs.join(' | ')).toEqual([]);
    });
  });
}
