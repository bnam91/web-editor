/* c34-tabmove-probe — ③ 에셋·이미지(서클·아이콘·목업) · ④ 도형·구분선 칸이 «Component 탭에 정말 있다»는 DOM 근거(f3 · f4 켬 · 현빈 13590 · 지디 조건).
 *   옛 시험을 고친 tests(③④ 옮긴 id · rpTabFor) 가 누르는 Component 칸마다 (블럭 종류, 칸) 한 쌍 = 시험 하나:
 *   블럭 넣기 → 고르기 → rpTab component → 그 칸이 DOM 에 붙었고(attached) 보인다(visible).
 *   ★칸이 아예 안 그려지면(진짜 빠짐) 이 시험이 빨강 — 탭만 고쳐 초록이 되는 길을 막는다. 앱 손 0 · 새 칸 0 — 보기만.
 *   (f5-tabmove-probe 와 같은 꼴 · Intel 에서 돌릴 것 — 여기선 미실행) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const ICON = '<svg viewBox="0 0 24 24"><rect x="0" y="0" width="24" height="24" fill="currentColor"/></svg>';
/* [종류, 만드는 몸(sec = 섹션 · 블럭을 return · async), 패널 여는 함수, 고른 뒤 준비(b = 그 블럭 · 패널 다시 그리기 앞), [칸 셀렉터…], 탭] */
const PAIRS = [
  ['icon-circle', "window.addIconCircleBlock(); return [...sec.querySelectorAll('.icon-circle-block')].pop();", 'showIconCircleProperties', '', ['#icb-kid-add-kind', '#icb-upload-btn', 'label.ui-check:has(#icb-clip-toggle)']],
  ['icon-circle(has-image)', "window.addIconCircleBlock(); return [...sec.querySelectorAll('.icon-circle-block')].pop();", 'showIconCircleProperties', "b.classList.add('has-image');", ['#icb-pos-btn', '#icb-remove-btn']],
  ['mockup(device)', "await window.addDeviceMockupBlock('iphone', 360); return sec.querySelector('.mockup-block');", 'showMockupProperties', '', ['#mkp-device-select']],
  ['mockup', "window.addMockupBlock(); return sec.querySelector('.mockup-block');", 'showMockupProperties', '', ['#mkp-sec-id-input']],
  ['iconify', `const r = document.createElement('div'); r.className = 'row'; r.dataset.layout = 'stack'; sec.querySelector('.section-inner').appendChild(r); const { block } = window.makeIconifyBlock('mdi:star', ${JSON.stringify(ICON)}, 80); r.appendChild(block); window.rebindAll?.(); return block;`, 'showIconifyProperties', '', ['#icn-preset-cat']],
  ['shape star', "window.addShapeBlock('star'); return [...sec.querySelectorAll('.shape-block')].pop();", 'showShapeProperties', '', ['#shape-star-num', '#shape-star-inner-num', '#shape-star-round-num', '#shape-star-count-num', '#shape-star-rating-toggle', '#shape-star-rating-num']],
  ['shape ellipse', "window.addShapeBlock('ellipse'); return [...sec.querySelectorAll('.shape-block')].pop();", 'showShapeProperties', '', ['#shape-ellipse-count-num', '#shape-offset-d', '#shape-offset-apply']],
  ['shape rectangle', "window.addShapeBlock('rectangle'); return [...sec.querySelectorAll('.shape-block')].pop();", 'showShapeProperties', '', ['#shape-offset-d', '#shape-offset-join', '#shape-offset-apply']],
  ['divider', "window.addDividerBlock(); return [...sec.querySelectorAll('.divider-block')].pop();", 'showDividerProperties', '', ['#dvd-alpha', '#dvd-weight-number', '.prop-color-swatch:has(#dvd-color)']],
];
/* Design 탭 칸(옛 시험이 Design 에서 누르는 것 — 표준 Stroke 접기 꼴 · f3 켬): «Component 로 간 줄 알고» 잘못 옮기지 않았음을 같이 잰다 */
const DESIGN_PAIRS = [
  ['icon-circle', "window.addIconCircleBlock(); return [...sec.querySelectorAll('.icon-circle-block')].pop();", 'showIconCircleProperties', '', ['#icb-stroke-width', '#icb-size-number', '#icb-fill-add']],
  /* 별점 두 색 = sec('fill') = Design 탭(prop-shape.js:259~296 · 별점 켠 뒤에만 그려짐 → prep 으로 starRating 먼저) — 수지 32f897ce5 */
  ['shape star(별점)', "window.addShapeBlock('star'); return [...sec.querySelectorAll('.shape-block')].pop();", 'showShapeProperties', "b.dataset.starRating = '3';", ['#shape-star-fill-on-hex', '#shape-star-fill-off-hex']],
];

for (const [kind, make, show, prep, sels, tabK = 'component'] of [...PAIRS, ...DESIGN_PAIRS.map((p) => [...p, 'design'])]) {
  for (const sel of sels) {
    test(`P ${kind} — ${sel} 이 ${tabK === 'design' ? 'Design' : 'Component'} 탭에 붙고 보인다`, async ({ page }) => {
      await page.setViewportSize({ width: 1500, height: 1100 });
      const errs = await bootApp(page);
      const id = await page.evaluate(async ({ make, show, prep }) => {
        const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
        const sec = await window.addSection(); window.deselectAll?.(); window.selectSection(sec);
        const b = await new Function('sec', `return (async () => { ${make} })()`)(sec);
        if (!b) throw new Error('블럭 없음');
        if (!b.id) b.id = 'c34p_' + Math.random().toString(36).slice(2, 7);
        if (prep) new Function('b', prep)(b);
        window.deselectAll?.(); window.selectBlock?.(b.id); window[show](b);
        return b.id;
      }, { make, show, prep });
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
