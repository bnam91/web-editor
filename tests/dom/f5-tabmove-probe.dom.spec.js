/* f5-tabmove-probe — ⑤ 스티커·주석 칸이 «Component 탭에 정말 있다»는 DOM 근거(a95404185 f5 켬 · 현빈 13590 · 지디 조건).
 *   옛 시험을 고친 tests(⑤ f5 탭 옮김 · rpTabFor) 가 누르는 Component 칸마다 (블럭 종류, 칸) 한 쌍 = 시험 하나:
 *   블럭 넣기 → 고르기 → rpTab component → 그 칸이 DOM 에 붙었고(attached) 보인다(visible).
 *   ★칸이 아예 안 그려지면(진짜 빠짐) 이 시험이 빨강 — 탭만 고쳐 초록이 되는 길을 막는다. 앱 손 0 · 새 칸 0 — 보기만.
 *   (p6-tabmove-probe 와 같은 꼴 · Intel 에서 돌릴 것 — 여기선 미실행) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const SEC = '[id="secF5"]';
/* [종류, 만드는 쪽('sticker'|'annot'), makeStickerBlock/makeAnnotationBlock 옵션, 고른 뒤 준비(b = 그 블럭 · 만들기 뒤 · 고르기 전), [칸 셀렉터…]] */
const PAIRS = [
  ['sticker circle(mark)', 'sticker', { shape: 'circle', text: '99.9%' }, '', ['#stk-mark-section', '#stk-ring-text']],   // #stk-ring-text = rpqa-w8-sticker D9 · sticker-ring-label-clip(idg345fix)
  ['sticker circle(shape)', 'sticker', { shape: 'circle' }, '', ['#stk-shape-group']],
  ['sticker burst', 'sticker', { shape: 'burst' }, '', ['#stk-mark-section', '#stk-burst-section', '#stk-burst-teeth-num', '#stk-burst-depth-num', '#stk-burst-round-num', 'label.ui-check:has(#stk-burst-ring)']],
  ['sticker highlightB', 'sticker', { shape: 'highlightB', x1: 100, y1: 200, x2: 300, y2: 200 }, '', ['#stk-hlb-thick-num', '#stk-shape-group']],
  ['count(marking)', 'sticker', { shape: 'circle' }, "b.dataset.count = '1';", ['#stk-count-presets', '#stk-count-style', '#stk-count-shape', '#stk-count-label', '#stk-count-label-pos', '#stk-count-start', '#stk-count-renumber', 'label.ui-check:has(#stk-count-group)']],
  ['count(marking icon)', 'sticker', { shape: 'circle' }, "b.dataset.count = '1'; b.dataset.countStyle = 'icon';", ['#stk-count-glyph', '#stk-count-icon-pick']],
  ['coin', 'sticker', { shape: 'coin', seed: 201 }, '', ['#stk-coin-reroll', '#stk-coin-seed', '#stk-coin-metal', '#stk-coin-glyphs', '#stk-coin-glyph', '#stk-coin-k-num', '#stk-coin-gloss-num', '#stk-coin-blur-num', 'label.ui-check:has(#stk-coin-lock)']],
  ['coin custom', 'sticker', { shape: 'coin', seed: 201, coinMetal: 'custom' }, '', ['#stk-coin-face-hex', '#stk-coin-side-hex']],
  ['arrow', 'sticker', { shape: 'arrow', x1: 100, y1: 200, x2: 300, y2: 200 }, '', ['#stk-arrow-kind', '#stk-arrow-head', '#stk-arrow-tip']],   // 선 칩·굵기 = B14 표준 Stroke 절(Design) → 아래 DESIGN_PAIRS
  ['arrow curve', 'sticker', { shape: 'arrow', arrowKind: 'curve', x1: 100, y1: 200, x2: 300, y2: 200 }, '', ['#stk-arrow-bend-num']],
  ['arrow hand', 'sticker', { shape: 'arrow', arrowKind: 'hand', x1: 100, y1: 200, x2: 300, y2: 200 }, '', ['#stk-arrow-reroll']],
  ['annotation', 'annot', { points: [[200, 160], [500, 160]], text: '라벨' }, '', ['#annot-preset-select', '#annot-shape-group', '#annot-label-dx', '#annot-label-dy', '#annot-label-reset', '#annot-lb-more', '#annot-label-border-alpha']],
  ['annotation triangle', 'annot', { points: [[200, 160], [500, 160]], text: '라벨' }, "b.dataset.anchorShape = 'triangle'; window.renderAnnotation?.(b);", ['#annot-anchor-rot-num', '#annot-anchor-rot-reset']],
];

/* ★기대 바뀜(870dc10de probe 빨강 2 · 앱 손 0): 화살표 선 칩 #stk-arrow-dash · 굵기 #stk-arrow-thick-num = B14 표준 Stroke 절(prop-sticker-arrow.js:80 · sticker-arrow-c4 :518)
   = Design 탭 칸 — 옛 시험(sticker-arrow-c4 :238 :529)도 rpTabFor 가 Design 으로 감 · 여기선 «Design 탭에 붙고 보인다» 로 잰다(진짜 빠짐이면 여전히 빨강) */
const DESIGN_PAIRS = [['arrow', 'sticker', { shape: 'arrow', x1: 100, y1: 200, x2: 300, y2: 200 }, '', ['#stk-arrow-dash', '#stk-arrow-thick-num']]];

for (const [kind, how, opts, prep, sels, tabK = 'component'] of [...PAIRS, ...DESIGN_PAIRS.map((p) => [...p, 'design'])]) {
  for (const sel of sels) {
    test(`P ${kind} — ${sel} 이 ${tabK === 'design' ? 'Design' : 'Component'} 탭에 붙고 보인다`, async ({ page }) => {
      await page.setViewportSize({ width: 1500, height: 1100 });
      const errs = await bootApp(page);
      const id = await page.evaluate(({ how, opts, prep }) => {
        document.getElementById('canvas').innerHTML = '<div class="section-block" id="secF5" style="position:relative;height:420px;background:#f4f4f6"><div class="section-inner"></div></div>';
        window.rebindAll?.();
        const sec = document.getElementById('secF5');
        if (how === 'sticker') {
          const b = window.makeStickerBlock({ x: 120, y: 80, ...opts });
          sec.appendChild(b); window.bindStickerSelect?.(b);
          if (prep) new Function('b', prep)(b);
          window.renderStickerBlock?.(b); window._selectSticker(b);
          return b.id;
        }
        const b = window.makeAnnotationBlock(opts); b.id = b.id || 'anF5'; sec.querySelector('.section-inner').appendChild(b);
        if (prep) new Function('b', prep)(b);
        window.deselectAll(); window.selectBlock(b.id); window.showAnnotationProperties(b);
        return b.id;
      }, { how, opts, prep });
      await raf(page);
      await rpTab(page, tabK);
      const tab = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${tabK}"]`);
      await expect(tab, `[전제] ${kind} — ${tabK} 탭이 살아 있다`).toBeEnabled();
      await expect(tab, `[전제] ${kind} — ${tabK} 탭이 눌려 있다`).toHaveAttribute('aria-selected', 'true');
      const f = page.locator(`#panel-right ${sel}`).first();
      await expect(f, `★${kind} ${sel} — 패널에 그려졌다(attached)`).toBeAttached();
      await expect(f, `★${kind} ${sel} — ${tabK} 탭에서 보인다(visible)`).toBeVisible();
      expect(errs, errs.join(' | ')).toEqual([]);
      expect(id).toBeTruthy();
    });
  }
}
