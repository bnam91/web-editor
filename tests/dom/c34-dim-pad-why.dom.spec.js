/* c34-dim-pad-why.dom.spec.js — C34 R6(032d0e597 · _layCell): 흐린 Padding 칸의 까닭이 손 닿는 곳마다(진짜 블럭·진짜 패널).
 *   세 소비자 = 아이콘 원(Padding X · 세로 배치) · 태그 묶음(Padding X · CSS 고정) · 말풍선(상하 · 꼬리 떨어짐)
 *   단언: 흐린 칸(input disabled) 의 감싸개 .ui-s2-cell · 라벨 span · 끌기 손잡이 title = 까닭(손잡이에 «끌면 바뀐다» 0)
 *         · 손잡이 진짜 끌기 = 칸 값·블럭 직렬화 무변 · 칸 안 title/aria 어디에도 칸 키 «layout-pad-» 0
 *   양성대조: GD1001_ROOT=<1bc0f0c98 나무> = 빨강(감싸개·라벨·손잡이 title 없음 · aria 칸 키). */
const { test, expect } = require('@playwright/test');   const { installDimField } = require('./_dim-field.js'); test.beforeEach(async ({ page }) => { await installDimField(page); });   // S1 ④ 흐림 읽기 한 벌(지디 조건 ③ · 줄 번호 안 밀게 한 줄)
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

const CASES = [
  { name: '아이콘 원', make: 'addIconCircleBlock()', cls: 'icon-circle-block', input: '#icb-padx-number' },
  { name: '태그 묶음', make: 'addLabelGroupBlock()', cls: 'label-group-block', input: '#lg-padx-number' },
  { name: '말풍선', make: 'addSpeechBubbleBlock()', cls: 'text-block', input: '#txt-pv-number' },
];

async function scene(page, make, cls) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ make, cls }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    await (0, eval)('window.' + make);
    const b = [...sec.querySelectorAll('.' + cls)].pop(); if (!b.id) b.id = 'c34b'; window.__c34 = b.id;
    window.deselectAll(); b.scrollIntoView({ block: 'center' });
  }, { make, cls });
  return errs;
}
/* 진짜 누름으로 고름 — 블럭 제 몸 위 점(손잡이 덮개 아님) · 패널 칸이 안 서면 다시 누름(고정 sleep 0) */
async function pick(page, input) {
  await expect(async () => {
    const p = await page.evaluate(() => { const b = document.getElementById(window.__c34), r = b.getBoundingClientRect();
      for (const fy of [0.5, 0.3, 0.7]) for (const fx of [0.5, 0.25, 0.75, 0.1]) { const x = r.left + r.width * fx, y = r.top + r.height * fy, h = document.elementFromPoint(x, y);
        if (h && b.contains(h) && !h.closest('#ss-handles-overlay')) return { x, y }; }
      return null; });
    expect(p, '[전제] 블럭 위 누를 점').not.toBe(null);
    await page.mouse.click(p.x, p.y);
    await page.locator(input).first().waitFor({ state: 'attached', timeout: 4000 });
  }).toPass({ timeout: 20000 });
}
/* 칸이 보이게 — 탭(Design 먼저 · 없으면 Component) → 칸 둘레 접힌 머리 진짜 클릭 */
async function reveal(page, sel) {
  for (const tab of ['design', 'component']) {
    await rpTab(page, tab);
    for (let k = 0; k < 4 && !(await page.locator(sel).isVisible()); k++) {
      const marked = await page.evaluate((sel) => {
        document.querySelectorAll('[data-c34-fold]').forEach((x) => x.removeAttribute('data-c34-fold'));
        const el = document.querySelector(sel);
        const h = [...document.querySelectorAll('#panel-right [data-fold-for][aria-expanded="false"]')].find((b) => document.getElementById(b.dataset.foldFor)?.contains(el));
        if (h) h.setAttribute('data-c34-fold', '1'); return !!h;
      }, sel);
      if (!marked) break;
      await page.locator('[data-c34-fold="1"]').click();
    }
    if (await page.locator(sel).isVisible()) return;
  }
  await expect(page.locator(sel), `${sel} 보임(탭·접기 진짜 클릭 뒤)`).toBeVisible();
}
const cellInfo = (page, sel) => page.evaluate((sel) => {
  const i = document.querySelector(sel), cell = i.closest('.ui-s2-cell'), grip = cell.querySelector('.prop-xy-label'), lab = cell.querySelector(':scope > span');
  const attrs = [...cell.querySelectorAll('*'), cell].flatMap((e) => ['title', 'aria-label'].map((a) => e.getAttribute(a)).filter(Boolean));
  return { disabled: window.__dimState(i), why: i.getAttribute('title') || '', cellTitle: cell.getAttribute('title'), labelTitle: lab?.getAttribute('title') ?? null,   /* ★기대 바뀜(S1 · DISABLED-TEXT-INPUT-TO-ARIA-01): 흐림 = _dim-field.js __dimState(글·숫자 칸 = readonly + aria-disabled 셋 다 · 그 밖 = disabled · 반쪽 = mixed) */
    gripTitle: grip?.getAttribute('title') ?? null, aria: i.getAttribute('aria-label'), keyLeak: attrs.filter((t) => /layout-pad-/.test(t)) };
}, sel);
const snap = (page, sel) => page.evaluate((sel) => ({ v: document.querySelector(sel).value, block: document.getElementById(window.__c34).outerHTML.replace(/ class="[^"]*"/g, '') }), sel);

for (const C of CASES) {
  test(`C34 ${C.name} — 흐린 Padding 감싸개·라벨·손잡이 title = 까닭 · 끌기 = 값 무변 · 칸 키 0`, async ({ page }) => {
    const errs = await scene(page, C.make, C.cls);
    await pick(page, C.input);
    await reveal(page, C.input);
    const c = await cellInfo(page, C.input);
    expect(c.disabled === true && c.why.length > 0, `[전제] ${C.input} 흐림 + 까닭 title`).toBe(true);
    expect({ cell: c.cellTitle, label: c.labelTitle }, '감싸개·라벨 title = 까닭').toEqual({ cell: c.why, label: c.why });
    expect(c.gripTitle || '', '손잡이 title 에 까닭').toContain(c.why);
    expect(c.gripTitle || '', '손잡이에 «끌면 바뀐다» 없음').not.toContain('끌면 바뀐다');
    expect(c.keyLeak, 'title·aria 에 칸 키 «layout-pad-» 0').toEqual([]);
    // 손잡이 진짜 끌기(좌우 80px) = 칸 값·블럭 무변
    const s0 = await snap(page, C.input);
    const g = await page.locator(C.input).evaluate((i) => { const r = i.closest('.ui-s2-cell').querySelector('.prop-xy-label').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await page.mouse.move(g.x, g.y); await page.mouse.down(); await page.mouse.move(g.x + 40, g.y, { steps: 4 }); await page.mouse.move(g.x + 80, g.y, { steps: 4 }); await page.mouse.up();
    expect(await snap(page, C.input), '손잡이 끌기 = 칸 값·블럭 무변').toEqual(s0);
    expect(errs).toEqual([]);
  });
}
