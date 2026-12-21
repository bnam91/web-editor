/* rpqa-172-shape-zoom.dom.spec.js — 0.9.14 우측패널 검수 g2 «0.9.13 감» 줄 · 도형·줌(탑 out-g2.md · 갈래 172)
 *   A20 g2#20 별 «꼭짓점 둥글기 %» 라벨 잘림 0 · 긴 이름 = 라벨 title · aria-label 온 낱말
 *   A21 g2#21 별점 숫자 칸 막힘(별점 꺼짐) → 까닭 title
 *   A22 g2#22 별·원 «갯수» → «개수»(표준어 · 버즈와 같은 낱말)
 *   A24 g2#24 별·다각형·선·화살표 Effects — «블러로 가리기» 없는 까닭이 «효과 추가» 머리 title 에
 *   A26 g2#26 줌 글자·테두리·줌 이펙트 꺼짐 → 흐린 칸에 손을 대면 까닭 title(손이 닿는 첫 조상 = title)
 *   A28 g2#28 줌 «최대 농도%» → 라벨 «최대 농도» + 단위 칸(%) · 벌림 px · 농도 곡선 %
 *   A29 g2#29 줌 Handles 늘 보이는 설명 문장 0(되돌리기 단추 title 로) · 막힌 되돌리기 = 까닭 title · 손 닿음
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-172-shape-zoom.dom.spec.js */
const { test, expect } = require('@playwright/test');   const { installDimField } = require('./_dim-field.js'); test.beforeEach(async ({ page }) => { await installDimField(page); });   // S1 ④ 흐림 읽기 한 벌(지디 조건 ③ · 줄 번호 안 밀게 한 줄)
const { bootApp } = require('./_root-harness.js');
const { rpTab, rpTabFor } = require('./_comp-tab.js');   // ★④ f4 켬(COMP_TAB_FAMILY.f4 · 현빈 13590): 도형 Kind·Content 칸(개수 · 꼭짓점 …)은 Component 탭 — 라벨 읽기는 두 탭을 다 훑는다

async function open(page, add, cls, openFn, prep = '') {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ add, cls, openFn, prep }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll?.(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    const before = new Set(sec.querySelectorAll('.' + cls)); (0, eval)(add);
    const b = [...sec.querySelectorAll('.' + cls)].find((x) => !before.has(x)); if (!b) throw new Error('새 ' + cls + ' 없음');
    window.__b = b; if (prep) (0, eval)(prep); window[openFn](b);
  }, { add, cls, openFn, prep });
  return errs;
}
const shape = (page, kind) => open(page, `window.addShapeBlock('${kind}')`, 'shape-block', 'showShapeProperties');
const labels1 = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-label')].filter((l) => l.offsetParent).map((l) => l.textContent.trim()));
/* ★기대 바뀜(f4 켬 13590 · C7 ② 별·원 «개수» = Kind 절 = Component): 보이는 라벨 = Design 보기 + Component 보기 합집합 — 옛 «Design 한 보기에 다 보임» 이 «탭 둘»로 갈렸을 뿐 · 단언 그대로 */
const labels = async (page) => { await rpTab(page, 'design'); const d = await labels1(page); await rpTab(page, 'component'); const c = await labels1(page); await rpTab(page, 'design'); return [...d, ...c]; };

test('A20 별 꼭짓점 둥글기 라벨 잘림 0 · title', async ({ page }) => {
  const errs = await shape(page, 'star');
  await rpTabFor(page, '#shape-star-round-num', 'component');   // ★f4 켬 13590: 별 둥글기 = Kind 절 = Component — Design 에선 숨어 scrollWidth 0 ≤ clientWidth 0 으로 헛초록이던 것 · 보이는 라벨을 잰다(빨강이면 B)
  expect(await page.evaluate(() => !!document.getElementById('shape-star-round-num').closest('.prop-row').querySelector('.prop-label').offsetParent), '[전제] 라벨이 보인다(헛초록 막음)').toBe(true);
  const r = await page.evaluate(() => { const n = document.getElementById('shape-star-round-num'); const l = n.closest('.prop-row').querySelector('.prop-label');
    return { text: l.textContent.trim(), title: l.getAttribute('title') || '', sw: l.scrollWidth, cw: l.clientWidth, aria: n.getAttribute('aria-label') }; });
  console.log('A20', JSON.stringify(r));
  expect(r.sw, `라벨 잘림 ${r.sw}/${r.cw}`).toBeLessThanOrEqual(r.cw + 1);
  expect(r.title).toContain('Point radius');   // ★기대 바뀜(#403 뜻 바뀜 · f9 6ef890519 · 옛 = «꼭짓점 둥글기»)
  expect(r.aria).toContain('Point radius');   // ★기대 바뀜(#403 뜻 바뀜 · f9 6ef890519 · 옛 = «꼭짓점 둥글기»)
  expect(errs, errs.join('\n')).toEqual([]);
});

test('A21 별점 숫자 칸 막힘 까닭', async ({ page }) => {
  const errs = await shape(page, 'star');
  const r = await page.evaluate(() => { const n = document.getElementById('shape-star-rating-num'); return { dis: window.__dimState(n), title: n.title }; });   /* ★기대 바뀜(S1 0.9.15 · DISABLED-TEXT-INPUT-TO-ARIA-01): 글·숫자 칸 흐림 = readonly + aria-disabled(native disabled 0) — 흐림 = _dim-field.js __dimState(셋 다 · 반쪽 = mixed) */
  console.log('A21', JSON.stringify(r));
  expect(r.dis).toBe(true);
  expect(r.title, '막힌 별점 칸 까닭').toMatch(/별점/);
  expect(errs, errs.join('\n')).toEqual([]);
});

for (const kind of ['star', 'ellipse']) {
  test(`A22 ${kind} 개수 낱말`, async ({ page }) => {
    const errs = await shape(page, kind);
    const l = await labels(page);
    console.log('A22', kind, JSON.stringify(l));
    expect(l).toContain(kind === 'star' ? 'Star count' : 'Count');   // ★기대 바뀜(#403 뜻 바뀜 · f9 6ef890519 · 옛 = «개수» · 별 = Star count · 원 = Count · LABEL-DISAMBIG)
    expect(l).not.toContain('갯수');
    expect(errs, errs.join('\n')).toEqual([]);
  });
}

for (const kind of ['star', 'polygon', 'line', 'arrow']) {
  test(`A24 ${kind} Effects — 블러로 가리기 없는 까닭`, async ({ page }) => {
    const errs = await shape(page, kind);
    const r = await page.evaluate(() => { const s = document.querySelector('.prop-section[data-sec="effects"]'); return { redact: !!document.getElementById('shape-redact-toggle'), head: s?.querySelector('#shape-fx-add, #shape-fx-add-btn')?.title ||   /* ★기대 바뀜(13108 E1): 까닭 title = 몸 드롭다운 #shape-fx-add(prop-shape.js:301 replace) · 옛 = 머리 select/button */ '' }; });
    console.log('A24', kind, JSON.stringify(r));
    expect(r.redact).toBe(false);
    expect(r.head, '머리 title 에 까닭').toMatch(/블러로 가리기/);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}

const zoomOff = (page) => open(page, 'window.addZoomBlock()', 'zoom-block', 'showZoomProperties',
  "Object.assign(window.__b.dataset, { tx: 'off', bd: 'off', shadow: 'off' }); window.renderZoomBlock?.(window.__b);");

test('A26 줌 꺼진 칸 — 손 닿는 첫 조상에 까닭 title', async ({ page }) => {
  const errs = await zoomOff(page);
  const r = await page.evaluate(() => {
    const sels = ['#zm-typo-size-number', '[id^="zm-txc"]', '#zm-bdw-num', '[id^="zm-bdc"]', '#zm-spread-num', '[id^="zm-shc"]', '#zm-maxop-num', '#zm-curve-num'];
    return sels.map((s) => { const el = document.querySelector(s); if (!el) return [s, 'none']; let a = el; while (a && getComputedStyle(a).pointerEvents === 'none') a = a.parentElement;
      return [s, (a === el ? '(손 닿음)' : a?.getAttribute('title')) || '']; });
  });
  console.log('A26', JSON.stringify(r));
  for (const [s, t] of r) expect(t, `${s} 까닭`).not.toBe('');
  /* ★기대 바뀜(⑤ f5 켬 · 현빈 13540 ⑨ · prop-zoom.js:195 std 길 · stroke-std.dom.spec S15 zoom 과 같은 근거): 표준 Stroke = 끔 = 굵기 칸 0 · 몸 늘 펼침(흐림 dim 없음) → 굵기 칸은 «켜는 길»이라 손이 닿아야 하고
     색 칸도 «테두리 꺼짐» 흐림 까닭 title 이 없다 · 나머지 여섯(글자·줌 이펙트 칸)은 옛 흐림 그대로 = 아래 옛 단언 그대로 */
  for (const [s, t] of r) {
    if (s === '#zm-bdw-num') expect(t, `${s} 표준 Stroke — 끔(굵기 0)에서도 칸이 손 닿아 켠다`).toBe('(손 닿음)');
    else if (s === '[id^="zm-bdc"]') expect(t, `${s} 표준 Stroke — «테두리 꺼짐» 흐림 까닭이 없다`).not.toMatch(/꺼짐/);
    else expect(t, `${s} 칸 자체가 손 닿으면 안 됨(꺼짐)`).not.toBe('(손 닿음)');
  }
  expect(errs, errs.join('\n')).toEqual([]);
});

test('A28 줌 Effects 단위 칸', async ({ page }) => {
  const errs = await open(page, 'window.addZoomBlock()', 'zoom-block', 'showZoomProperties');
  const r = await page.evaluate(() => Object.fromEntries(['zm-spread-num', 'zm-maxop-num', 'zm-curve-num'].map((id) => { const n = document.getElementById(id);
    return [id, [n.closest('.prop-row').querySelector('.prop-label').textContent.trim(), n.parentElement.querySelector('.prop-unit')?.textContent.trim() || '']]; })));
  console.log('A28', JSON.stringify(r));
  expect(r).toEqual({ 'zm-spread-num': ['벌림', 'px'], 'zm-maxop-num': ['최대 농도', '%'], 'zm-curve-num': ['농도 곡선', '%'] });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('A29 줌 Handles 설명 문장 → title · 막힌 되돌리기 까닭', async ({ page }) => {
  const errs = await open(page, 'window.addZoomBlock()', 'zoom-block', 'showZoomProperties');
  const r = await page.evaluate(() => { const s = document.querySelector('.prop-section[data-sec="special"]'); const b = document.getElementById('zm-ab-reset');
    return { text: s.innerText.includes('빨간 점'), dis: b.disabled, title: b.title, pe: getComputedStyle(b).pointerEvents }; });
  console.log('A29', JSON.stringify(r));
  expect(r.text, '늘 보이는 설명 문장').toBe(false);
  expect(r.dis).toBe(true);
  expect(r.title).toMatch(/빨간 점/);
  expect(r.title).toMatch(/자동/);
  expect(r.pe, '막힌 단추도 title 이 뜨게 손 닿음').not.toBe('none');
  expect(errs, errs.join('\n')).toEqual([]);
});
