/* rpqa-g3-0913.dom.spec.js — 0.9.14 우측패널 검수 g3 «0.9.13 감» 줄(탑 out-g3.md · 갈래 fill)
 *   R1  g3#1  grid·duo·infographic Layout «가로 정렬 · 모든 열» «세로 정렬 · 블록» 라벨 잘림 0 · 긴 이름 = 라벨 title
 *   R7  g3#7  grid Width 칸(모드 Fill · 비어 회색) title 이 «Fill» 까닭을 말한다
 *   R8  g3#8  infographic «아이콘 크기» 칸에 단위(%)
 *   R12 g3#12 frame Fill 절 줄 틈 고르게(들쭉날쭉 0/13/30/6 → 같은 틈)
 *   R15 g3#15 modal Width 칸 막힘(모드 Fill) → 까닭 title
 *   R20 g3#20 mockup «섹션 [칸] 가져오기» 칸이 쪼그라들지 않음(placeholder 보일 폭)
 *   R22 g3#22 slide(프레임) 칸 줄 두 숫자 칸 = 무엇·단위 title · «＋ 프레임 추가하기» 줄 폭 = 칸 줄 폭
 *   R23 g3#23 slide 첫 칸 ↑ / 끝 칸 ↓ 막힘 → 까닭 title(단추 이름 아님)
 *   R24 g3#24 slide Size·Layout 칸 이름 = 영어 칸 이름(Card width · Height · Gap) · 단위는 칸 이름에 없음
 *   R27 g3#27 infocard(countup) Typography 크기 칸에 라벨
 * 실행(인텔 자물쇠): npx playwright test --config=tests/dom/playwright.dom.config.js --workers=1 --retries=0 --reporter=line tests/dom/rpqa-g3-0913.dom.spec.js */
const { test, expect } = require('@playwright/test');   const { installDimField } = require('./_dim-field.js'); test.beforeEach(async ({ page }) => { await installDimField(page); });   // S1 ④ 흐림 읽기 한 벌(지디 조건 ③ · 줄 번호 안 밀게 한 줄)
const { rpTabFor, rpTab } = require('./_comp-tab.js');   // ★③ f3 켬(COMP_TAB_FAMILY.f3 · 현빈 13590): 목업 섹션 ID 칸(#mkp-sec-id-input · Content 절) = Component 탭 — Design 보기에선 숨음(폭 0) → 폭을 «재는» 시험은 탭을 연 뒤에 잰다(안 열면 «글자 49px > 칸 −28px» 처럼 숨은 칸을 재다 빨강)
const kindPick = async (page, k) => { await page.click('.prop-kind-trigger'); await page.click(`.prop-kind-item[data-kind="${k}"]`); };   // ★기대 바뀜(117 RP-KIND-CONVERT-MENU-01 · 시안 22 — 종류 바꾸기 = 머리 이름 메뉴 종류 체크 항목 · 몸(바꾸기 함수) 그대로)
const { bootApp } = require('./_root-harness.js');

/* 새 섹션에 블럭 하나 넣고 그 패널을 연다 — fn = window 함수 이름 · cls = 새 블럭 클래스 · open = 패널 함수 */
async function open(page, add, cls, openFn) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async ({ add, cls, openFn }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll?.(); const sec = c.querySelector('.section-block'); window.selectSection(sec);
    const before = new Set(sec.querySelectorAll('.' + cls)); (0, eval)(add);
    const b = [...sec.querySelectorAll('.' + cls)].find((x) => !before.has(x)); if (!b) throw new Error('새 ' + cls + ' 없음');
    window.__b = b; window[openFn](b);
  }, { add, cls, openFn });
  return errs;
}
const labelOf = (page, sel) => page.evaluate((sel) => {
  const l = document.querySelector(sel)?.closest('.prop-row')?.querySelector('.prop-label');
  return l ? { text: l.textContent.trim(), title: l.getAttribute('title') || '', clip: l.scrollWidth > l.clientWidth + 1, sw: l.scrollWidth, cw: l.clientWidth } : null;
}, sel);

for (const [name, add] of [['grid', 'window.addGridBlock()'], ['duo', 'window.addDuoBlock()'], ['infographic', 'window.addInfographicBlock()']]) {
  test(`R1 ${name} Layout 정렬 라벨 잘림 0 · 긴 이름 title`, async ({ page }) => {
    const errs = await open(page, add, 'grid-block', 'showGridProperties');
    /* ★기대 바뀜(C8 A 37b2a8c65 · 가로 정렬 = Component Content 끝 · 세로 = Layout — 「Cell alignment」 한 줄 라벨은 걷음 · 지디 align-row ⓐ OK a24b30f9b) —
       가로 줄 라벨 = «가로 정렬»(.prop-label · 가로 줄 안). 긴 이름(«모든 열» · «블록»)은 묶음 title. 잘림 0 · 긴 이름 title 의 뜻(g3#1)은 그대로 잰다. */
    await rpTab(page, 'component');
    const r = await page.evaluate(() => { const row = document.getElementById('grd-halign-group')?.closest('.prop-row'); const l = row?.querySelector(':scope > .prop-label');
      return { label: l ? { text: l.textContent.trim(), clip: l.scrollWidth > l.clientWidth + 1, sw: l.scrollWidth, cw: l.clientWidth } : null,
        ht: document.getElementById('grd-halign-group')?.getAttribute('title') || '', vt: document.getElementById('grd-valign-group')?.getAttribute('title') ?? null }; });
    console.log('R1', name, JSON.stringify(r));
    expect(r.label?.text, '정렬 줄 라벨').toBe('Alignment');
    expect(r.label.clip, `정렬 라벨 잘림 ${r.label.sw}/${r.label.cw}`).toBe(false);
    expect(r.ht, '가로 묶음 title = 긴 이름').toContain('all columns');
    if (r.vt !== null) expect(r.vt, '세로 묶음 title = 긴 이름').toContain('블록');
    expect(errs, errs.join('\n')).toEqual([]);
  });
}

test('R7 grid Width 칸(Fill) title 이 Fill 까닭', async ({ page }) => {
  const errs = await open(page, 'window.addGridBlock()', 'grid-block', 'showGridProperties');
  const r = await page.evaluate(() => { const n = document.getElementById('grd-width-number'); return { mode: document.getElementById('grd-width-mode')?.value, v: n.value, ph: n.placeholder, title: n.title }; });
  console.log('R7', JSON.stringify(r));
  expect(r.mode).toBe('fill');
  expect(r.title, 'Fill 일 때 칸 title 첫머리 = 까닭').toMatch(/^Fill — /);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('R8 infographic 아이콘 크기 단위 %', async ({ page }) => {
  const errs = await open(page, 'window.addInfographicBlock()', 'grid-block', 'showGridProperties');
  const u = await page.evaluate(() => document.getElementById('grd-ifg-icon-scale')?.parentElement?.querySelector('.prop-unit')?.textContent.trim() || '');
  expect(u, '아이콘 크기 칸 단위').toBe('%');
  expect(errs, errs.join('\n')).toEqual([]);
});

test('R12 frame Fill 절 줄 틈 고르게', async ({ page }) => {
  const errs = await open(page, 'window.addFrameBlock()', 'frame-block', 'showFrameProperties');
  const g = await page.evaluate(() => {
    const body = document.querySelector('.prop-section[data-sec="fill"]');
    const rows = [...body.querySelectorAll('.prop-row, .prop-color-row, button.prop-action-btn, [data-part="fill"] > *')]
      .filter((e) => e.offsetParent && !e.closest('.prop-sec-head') && e.getBoundingClientRect().height > 0);
    const top = rows.filter((e) => !rows.some((o) => o !== e && o.contains(e))).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
    const out = [];
    /* 표준 Fill «아래 슬롯» 점선 구분(공용 · 6 + 선 + 6)은 뜻한 구분 — 슬롯으로 들어가는 첫 줄은 앞 줄 끝 → 슬롯 위끝(점선)까지 잰다 */
    for (let i = 1; i < top.length; i++) {
      const a = top[i - 1], b = top[i], sb = b.closest('.ui-fill-slot[data-slot="below"]');
      const t = sb && !sb.contains(a) ? sb.getBoundingClientRect().top : b.getBoundingClientRect().top;
      out.push(Math.round(t - a.getBoundingClientRect().bottom));
    }
    return { gaps: out, rows: top.map((e) => (e.id || e.className).slice(0, 30)) };
  });
  console.log('R12', JSON.stringify(g));
  expect(Math.max(...g.gaps) - Math.min(...g.gaps), `틈 ${g.gaps.join('/')}`).toBeLessThanOrEqual(1);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('R15 modal Width 막힘 까닭 title', async ({ page }) => {
  const errs = await open(page, 'window.addModalBlock()', 'modal-block', 'showModalProperties');
  const r = await page.evaluate(() => { const n = document.getElementById('mdl-w-number'); return { dis: window.__dimState(n), title: n.title }; });   /* ★기대 바뀜(S1 덧 · DISABLED-TEXT-INPUT-TO-ARIA-01): 숫자 칸 흐림 = readonly + aria-disabled → _dim-field.js __dimState */
  console.log('R15', JSON.stringify(r));
  expect(r.dis).toBe(true);
  expect(r.title, '막힌 W 칸 까닭').not.toBe('');
  expect(errs, errs.join('\n')).toEqual([]);
});

test('R20 mockup 섹션 칸 폭', async ({ page }) => {
  const errs = await open(page, 'window.addMockupBlock()', 'mockup-block', 'showMockupProperties');
  await rpTabFor(page, '#mkp-sec-id-input', 'component');   // ★f3 켬 13590
  const w = await page.evaluate(() => document.getElementById('mkp-sec-id-input').getBoundingClientRect().width);
  console.log('R20', w);
  expect(w, '섹션 ID 칸 폭(placeholder sec_xxx 보일 만큼)').toBeGreaterThanOrEqual(60);
  expect(errs, errs.join('\n')).toEqual([]);
});

async function slideFrame(page) {
  const errs = await open(page, 'window.addSlideBlock()', 'slide-block', 'showSlideProperties');
  if (await page.locator('.prop-kind-item[data-kind="frame"]').count()) await kindPick(page, 'frame');   // 기본 슬라이드가 이미 프레임이면 항목 없음 · ★기대 바뀜(117 RP-KIND-CONVERT-MENU-01 · 시안 22 — 종류 바꾸기 = 머리 이름 메뉴 종류 체크 항목 · 몸(바꾸기 함수) 그대로)
  await rpTabFor(page, '.sld-cell-row', 'component');   // ★기대 바뀜(0d3262457 f6 켬 · 13590)
  await page.waitForSelector('.sld-cell-row');
  return errs;
}
test('R22 slide 칸 줄 숫자 칸 title · 추가 줄 폭 = 칸 줄 폭', async ({ page }) => {
  const errs = await slideFrame(page);
  const r = await page.evaluate(() => {
    const row = document.querySelector('.sld-cell-row'), add = document.getElementById('sld-add-cell');
    return { cw: row.querySelector('.sld-cw')?.title || '', ch: row.querySelector('.sld-ch')?.title || '', rowW: Math.round(row.getBoundingClientRect().width), addW: Math.round(add.getBoundingClientRect().width) };
  });
  console.log('R22', JSON.stringify(r));
  expect(r.cw, '첫 숫자 칸 = 폭 %').toMatch(/폭.*%|%.*폭/);
  expect(r.ch, '둘째 숫자 칸 = 높이 %').toMatch(/높이.*%|%.*높이/);
  expect(r.addW, '추가 단추 폭 = 칸 줄 폭').toBe(r.rowW);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('R23 slide 첫 칸 ↑ · 끝 칸 ↓ 막힘 까닭', async ({ page }) => {
  const errs = await slideFrame(page);
  const r = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('.sld-cell-row')];
    const up = rows[0].querySelector('.sld-cell-up'), dn = rows[rows.length - 1].querySelector('.sld-cell-down');
    return { up: [up.disabled, up.title], dn: [dn.disabled, dn.title], n: rows.length };
  });
  console.log('R23', JSON.stringify(r));
  expect(r.up[0]).toBe(true); expect(r.up[1], '첫 칸 ↑ 까닭').toMatch(/맨 앞/);
  expect(r.dn[0]).toBe(true); expect(r.dn[1], '끝 칸 ↓ 까닭').toMatch(/맨 뒤/);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('R24 slide 칸 이름 영어 · 단위 없음', async ({ page }) => {
  const errs = await open(page, 'window.addSlideBlock()', 'slide-block', 'showSlideProperties');
  const r = await page.evaluate(() => {
    const cap = (id) => document.getElementById(id)?.closest('.ui-s2-cell')?.querySelector(':scope > span')?.textContent.trim();
    return { cardw: cap('sld-cardw-number'), h: cap('sld-h-number'), gap: cap('sld-gap-number') };
  });
  console.log('R24', JSON.stringify(r));
  expect(r).toEqual({ cardw: 'Card width', h: 'Height', gap: 'Gap' });
  expect(errs, errs.join('\n')).toEqual([]);
});

test('R27 infocard(countup) 크기 칸 라벨', async ({ page }) => {
  const errs = await open(page, 'window.addCountupBlock()', 'infocard-block', 'showInfoCardProperties');
  const r = await labelOf(page, '#ifc-typo-size-number');
  console.log('R27', JSON.stringify(r));
  expect(r?.text, '크기 칸 라벨').toBe('Size');  // ★뜻 바뀜 까닭(지디 261225 A 한→영 미리 GO · f8): 앱 글 한→영 — 같은 칸·같은 뜻
  expect(errs, errs.join('\n')).toEqual([]);
});
