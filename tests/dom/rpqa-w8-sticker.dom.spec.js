/* rpqa-w8-sticker.dom.spec.js — 0.9.14 우측패널 검수 g2 «0.9.13 감» 줄 · 스티커 본 패널(탑 out-g2.md · 갈래 w8)
 *   D1  g2#1  즐겨찾기 빈 상태 — 늘 보이는 안내 문장 0(빈 = 칸 없음)
 *   D2  g2#2  코인·빛·화살표 «★ 추가» 흐림 = 까닭 title · aria-disabled
 *   D9  g2#9  둘레 글자 칸 placeholder 잘림 0 · 예시는 title
 *   D10 g2#10 톱니 «톱니 깊이»·«끝 둥글기» 라벨에 % 0 · 단위 칸(%)
 *   D16 g2#16 글 스티커 Typography 정렬 = «Alignment» 라벨 위(같은 절 Font·Letter Spacing 꼴)
 *   D19 g2#19 아이콘 스티커 Fill 늘 보이는 prop-hint 문장 0 → 색 칸 title
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-w8-sticker.dom.spec.js */
const { test, expect } = require('@playwright/test');
const { rpTabFor } = require('./_comp-tab.js');   // ★⑤ f5 켬(COMP_TAB_FAMILY.f5 · 현빈 13590): 스티커 둘레 글자 칸(#stk-ring-text · Special 절) = Component 탭 — Design 보기에선 숨음(폭 0) → 폭을 «재는» 시험은 탭을 연 뒤에 잰다(안 열면 «글자 49px > 칸 −28px» 처럼 숨은 칸을 재다 빨강)
const { bootApp } = require('./_root-harness.js');

const SVG = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor"/></svg>';
async function sticker(page, opts) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (opts) => {
    try { localStorage.removeItem('goditor.stickerFavorites'); } catch (_) {}
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll?.(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    const before = new Set(document.querySelectorAll('.sticker-block')); window.addStickerBlock(opts);
    const b = [...document.querySelectorAll('.sticker-block')].find((x) => !before.has(x)); if (!b) throw new Error('새 스티커 없음');
    window.__b = b; window.showStickerProperties(b);
  }, opts);
  return errs;
}

test('D1 즐겨찾기 빈 상태 문장 0', async ({ page }) => {
  const errs = await sticker(page, { shape: 'circle' });
  const r = await page.evaluate(() => { const g = document.getElementById('stk-fav-grid'); const n = window.listStickerFavorites?.().length;
    return { n, text: g?.innerText.trim() || '', shown: !!g?.offsetParent && g.getBoundingClientRect().height > 0 }; });
  console.log('D1', JSON.stringify(r));
  expect(r.n, '[전제] 즐겨찾기 0').toBe(0);
  expect(r.text, '빈 상태 안내 문장').toBe('');
  expect(r.shown, '빈 그리드 자리').toBe(false);
  expect(errs, errs.join('\n')).toEqual([]);
});

for (const shape of ['coin', 'arrow']) {
  test(`D2 ${shape} ★ 추가 흐림 까닭`, async ({ page }) => {
    const errs = await sticker(page, { shape });
    const r = await page.evaluate(() => { const b = document.getElementById('stk-fav-add'); return { op: getComputedStyle(b).opacity, title: b.title, aria: b.getAttribute('aria-disabled') }; });
    console.log('D2', shape, JSON.stringify(r));
    expect(r.op).toBe('0.4');
    expect(r.title, '흐린 단추 까닭').toBe("This sticker type can't be a favorite");   // ★기대 바뀜(s0pos 4fab5460f · 스티커 패널 낱말 영어 · 지디 15:1x · 단언 수 같음)
    expect(r.aria).toBe('true');
    expect(errs, errs.join('\n')).toEqual([]);
  });
}

test('D9 둘레 글자 placeholder 잘림 0', async ({ page }) => {
  const errs = await sticker(page, { shape: 'circle' });
  await rpTabFor(page, '#stk-ring-text', 'component');   // ★f5 켬 13590
  const r = await page.evaluate(() => { const i = document.getElementById('stk-ring-text'), cs = getComputedStyle(i);
    const ctx = document.createElement('canvas').getContext('2d'); ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const avail = i.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    return { ph: i.placeholder, need: Math.ceil(ctx.measureText(i.placeholder).width), avail: Math.floor(avail), title: i.title }; });
  console.log('D9', JSON.stringify(r));
  expect(r.need, `placeholder ${r.need} > 칸 ${r.avail}`).toBeLessThanOrEqual(r.avail);
  expect(r.title).toContain('TEST COMPLETED');
  expect(errs, errs.join('\n')).toEqual([]);
});

test('D10 톱니 단위 칸', async ({ page }) => {
  const errs = await sticker(page, { shape: 'burst' });
  const r = await page.evaluate(() => Object.fromEntries(['stk-burst-depth-num', 'stk-burst-round-num'].map((id) => { const n = document.getElementById(id);
    return [id, [n.closest('.prop-row').querySelector('.prop-label').textContent.trim(), n.parentElement.querySelector('.prop-unit')?.textContent.trim() || '']]; })));
  console.log('D10', JSON.stringify(r));
  expect(r).toEqual({ 'stk-burst-depth-num': ['Depth', '%'], 'stk-burst-round-num': ['End radius', '%'] });   // ★기대 바뀜(s0pos 4fab5460f · 스티커 패널 낱말 영어 · 지디 15:1x · 단언 수 같음)
  expect(errs, errs.join('\n')).toEqual([]);
});

test('D16 글 스티커 정렬 라벨 Alignment', async ({ page }) => {
  const errs = await sticker(page, { shape: 'text' });
  const r = await page.evaluate(() => { const g = document.getElementById('stk-t-align-group'), s = g.closest('.prop-section');
    return { field: [...s.querySelectorAll('.prop-field-label')].map((e) => e.textContent.trim()), rowLabel: g.closest('.prop-row')?.querySelector('.prop-label')?.textContent.trim() || '' }; });
  console.log('D16', JSON.stringify(r));
  expect(r.field).toContain('Alignment');
  expect(r.rowLabel).toBe('');
  expect(errs, errs.join('\n')).toEqual([]);
});

test('D19 아이콘 스티커 Fill 안내 문장 → title', async ({ page }) => {
  const errs = await sticker(page, { shape: 'icon', iconName: 'mdi:circle', svg: SVG, size: 64 });
  const r = await page.evaluate(() => { const s = document.querySelector('.prop-section[data-sec="fill"]');
    return { hint: s?.querySelectorAll('.prop-hint').length ?? -1, title: s?.querySelector('.prop-color-field')?.title || '' }; });
  console.log('D19', JSON.stringify(r));
  expect(r.hint).toBe(0);
  expect(r.title).toMatch(/currentColor/);
  expect(errs, errs.join('\n')).toEqual([]);
});
