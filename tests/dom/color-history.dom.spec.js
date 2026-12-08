/* color-history.dom.spec.js — 컬러 히스토리(최근 쓴 색) · 현빈 확정 B안 2026-10-02(지디 경유)
 *   VAR 줄 아래 «최근» 줄 — 점만(글자 없음) · 개수 COLOR_HISTORY_MAX(=7, 우측 인스펙터 240 에서 한 줄 실측) · 프로젝트별(meta.colorHistory)
 *   쌓는 자리 = 색 팝업을 «닫을 때» 그 열림의 마지막 확정 단색 하나(끄는 중·투명도만·그라데이션·안 바꿈은 안 쌓음).
 * 앱 통째(bootApp) · 색 팝업은 진짜 마우스(스와치 mousedown → 스펙트럼 클릭 = 확정 → Esc 로 닫기).
 * ★첫 단언 = 전제(패널 폭 240 · 기본 변수 3개) — 그 조건이 «정말» 섰는지부터.
 * ★같은 판 대조: H3(같은 판에서 VAR 칩 = var() 바인딩 / 최근 칩 = 고정 hex — 둘이 다른 값을 낸다) · H4(변수 3 vs 0 에서 VAR 줄만 갈림).
 *   변이 사본: 상수 8 → H5 빨강 · meta 합쳐쓰기 줄을 «따로 읽고쓰기»로 되돌린 사본 → H8 빨강(커밋 본문에 결과).
 * ★양성대조 판 7699ea33: 기능이 없어 전제에서 지는 «약한» 빨강. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitStableRect } = require('./_root-harness.js');

/* 프로젝트 meta 가짜 = 공용 tests/dom/_fake-meta.js(main 과 같은 { ...cur, ...metaData } 합치기 · load 는 부른 순간 찍음).
   ⚠️첫 판은 여기 따로 둔 가짜가 save 를 «통째 교체»로 흉내 냈다(main 과 다른 의미) — writer 를 patch-only 로 고치자 H8 이 거짓 빨강.
   가짜는 한 벌만 둔다(의미는 unit meta-fake-semantics 가 main.js 와 대조해 잠금). */
const { INSTALL_FAKE_META_SRC } = require('./_fake-meta.js');
async function setup(page, { meta = false } = {}) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await bootApp(page);
  await page.evaluate(([meta, fm]) => {
    localStorage.removeItem('we_color_history_v1');
    if (meta) (new Function(fm))();
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="sA" data-section="1"><div class="section-inner"><div class="gap-block" data-type="gap" style="height:60px"></div><div class="row" id="rT"><div class="text-block" data-type="body" id="tT"><div class="tb-body">글자</div></div></div><div class="gap-block" data-type="gap" style="height:200px"></div></div></div>`);
    window.rebindAll?.();
    document.dispatchEvent(new CustomEvent('colorhistory-changed'));
  }, [meta, INSTALL_FAKE_META_SRC]);
  /* ⚠️클릭 «전에» 자리가 멈출 때까지 — 부하에선 기동 뒤 배율 맞추기가 늦게 끝나 잰 좌표와 누르는 순간 사이에 글 블럭이 움직여
     빗나갔다(실측). 공용 도우미 waitStableRect(_root-harness.js)로 — 같은 병을 세 번 고쳐 묶은 것. */
  const st = await waitStableRect(page, '#tT');
  await page.mouse.click(st.left + 10, st.cy);
  /* ⚠️고정 대기(300ms)로 두면 부하에서 패널이 그려지기 «전»에 재서 흔들렸다(실측: --repeat-each=8 에서 72 중 14 빨강 — 전부
     칩 상자·최근 줄이 «아직 없음»). ⇒ 칩 상자가 붙을 때까지 기다린다(기능 탓 아님 — 시험 준비의 타이밍). */
  /* ★기대 바뀜(373 · 현빈 12173④ — 최근 줄은 패널에서 걷고 색 고르개 견본 줄로) — 기다리는 것 = 칩 상자 자체 */
  await page.waitForSelector('#txt-color-chips', { state: 'attached', timeout: 10000 });
  /* ⚠️프로젝트 id 는 블럭을 고른 «뒤»에 넣는다 — 먼저 넣으면 브랜치 시스템이 그 프로젝트를 «main(읽기 전용)»으로 잠가
     클릭이 선택이 안 됐다(실측: 「main은 읽기 전용이에요」 띠 · 부하에서 H7 8/8 빨강). 기능이 아니라 고정 데이터 순서 탓. */
  if (meta) await page.evaluate(() => { window.activeProjectId = 'pA'; });
}
const pre = (page) => page.evaluate(() => ({ panelW: Math.round(document.getElementById('panel-right').getBoundingClientRect().width), vars: Object.keys(window.DesignSystem.getColorVars()).length, box: !!document.getElementById('txt-color-chips') }));
const hist = (page) => page.evaluate(() => window.DesignSystem.getColorHistory());
/* ★기대 바뀜(373 · 현빈 12173④·12175) — «최근» = 색 고르개 맨 아래 견본 줄(▾ 최근 사용색 · 최대 6). 패널 본체 줄은 없다(panelRows = 0).
   고르개를 열고 ▾ 를 «최근 사용색» 으로 돌린 뒤 잰다 · 닫기는 부르는 쪽(Escape). */
async function recentRow(page) {
  await openSwatch(page);
  await page.selectOption('.goya-cp-popover [data-el="swSrc"]', 'recent');
  return page.evaluate(() => { const r = document.querySelector('.goya-cp-popover [data-el="swRow"]'); if (!r) return null; const sw = [...r.querySelectorAll('.goya-cp-swatch')];
    return { panelRows: document.querySelectorAll('#panel-right .cv-recent-row').length, chips: sw.map(c => c.dataset.hex), labelText: sw.map(c => c.textContent.trim()).join(''), tops: sw.map(c => Math.round(c.getBoundingClientRect().top)) }; });
}
async function openSwatch(page) {
  const sw = await page.evaluate(() => { const el = document.getElementById('txt-color').closest('.prop-color-swatch'); el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.move(sw[0], sw[1]); await page.mouse.down(); await page.mouse.up(); await page.waitForSelector('.goya-cp-popover:not([hidden])', { timeout: 5000 });
}
const blockColor = (page) => page.evaluate(() => { const e = [...document.querySelectorAll('#tT, #tT *')].find(x => x.style && x.style.color); return e ? e.getAttribute('style').match(/color:\s*([^;]+)/)?.[1].trim() : null; });

/* 색 팝업: 스와치 mousedown → 스펙트럼을 (fx,fy) 들에서 차례로 클릭(클릭마다 «확정») → Esc 로 닫기 */
async function popupPick(page, points) {
  /* ⚠️패널이 길어지면(TEXT-LOREM-FILL-01 Content «더미 글» 줄 · 261121) 스와치가 창(1000) 아래로 밀려 좌표 클릭이 화면 밖 — 사람처럼 먼저 보이게 굴린다 */
  const sw = await page.evaluate(() => { const el = document.getElementById('txt-color').closest('.prop-color-swatch'); el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await page.mouse.move(sw[0], sw[1]); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(150);
  for (const [fx, fy] of points) {
    const sp = await page.evaluate(() => { const r = document.querySelector('.goya-cp-popover [data-el="spectrum"]').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
    await page.mouse.click(sp[0] + sp[2] * fx, sp[1] + sp[3] * fy); await page.waitForTimeout(80);
  }
  const committed = await page.evaluate(() => document.getElementById('txt-color').value.toLowerCase());
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  return committed;
}

test('H1 ★팝업을 «닫을 때» 그 열림의 마지막 확정 하나만 쌓인다 — 더듬기 중간값·열고 안 바꾼 것은 안 쌓인다', async ({ page }) => {
  await setup(page);
  expect(await pre(page), '전제 — 패널 폭 240 · 기본 변수 3 · 칩 자리').toEqual({ panelW: 240, vars: 3, box: true });
  const last = await popupPick(page, [[0.2, 0.3], [0.7, 0.6], [0.9, 0.2]]);   // 한 열림에서 세 번 확정
  expect(await hist(page)).toEqual([last]);
  await popupPick(page, []);                                                  // 열고 아무것도 안 하고 닫기
  expect(await hist(page)).toEqual([last]);
});
test('H2 같은 색은 맨 앞으로(중복 없음) · 넘치면 뒤에서 버려 COLOR_HISTORY_MAX 개', async ({ page }) => {
  await setup(page);
  expect(await pre(page), '전제 — 패널 폭 240 · 기본 변수 3 · 칩 자리').toEqual({ panelW: 240, vars: 3, box: true });
  const r = await page.evaluate(() => { const D = window.DesignSystem; ['#111111', '#222222', '#333333'].forEach(D.pushColorHistory); D.pushColorHistory('#111111');
    const a = D.getColorHistory(); for (let i = 0; i < 10; i++) D.pushColorHistory('#0000' + String(i).padStart(2, '0')); return { a, b: D.getColorHistory(), max: D.COLOR_HISTORY_MAX }; });
  expect(r.a).toEqual(['#111111', '#333333', '#222222']);
  expect(r.max).toBe(7);
  expect(r.b.length).toBe(7);
  expect(r.b[0]).toBe('#000009');
});
test('H3 ★★누르면 하는 일이 다르다 — VAR 칩 = var(--color-…, #hex) 바인딩 / 최근 칩 = 고정 #hex', async ({ page }) => {
  await setup(page);
  await page.evaluate(() => window.DesignSystem.pushColorHistory('#2e8b57'));
  await page.waitForTimeout(100);
  await page.click('#txt-color-chips .cv-chip[data-cv-name="accent"]'); await page.waitForTimeout(150);
  expect(await blockColor(page)).toMatch(/^var\(--color-accent,\s*#ff6b6b\)$/);
  /* ★기대 바뀜(373) — 최근 칩 자리 = 색 고르개 견본 줄(▾ 최근 사용색) */
  await recentRow(page);
  await page.click('.goya-cp-popover .goya-cp-swatch[data-hex="#2e8b57"]'); await page.waitForTimeout(150);
  await page.keyboard.press('Escape'); await page.waitForSelector('.goya-cp-popover', { state: 'hidden' });
  const c = await blockColor(page);
  expect(c, '최근 칩은 var() 가 «아니다»').not.toMatch(/var\(/);
  expect(c.toLowerCase()).toMatch(/#2e8b57|rgb\(46,\s*139,\s*87\)/);
});
/* ★기대 바뀜(373 · 현빈 12173④) — 옛: 패널 «최근» 줄 보임/숨김 → 새: 패널 줄 0(늘) · 견본 줄(▾ 최근 사용색)에 점만 · 변수 0 이어도 고르개 견본은 그대로 */
test('H4 변수 0 + 최근 있음 → VAR 줄 숨고 최근 견본은 고르개에 그대로 · 최근 0 → 견본 0 · 점만(글자 없음) · 패널 최근 줄 0', async ({ page }) => {
  await setup(page);
  expect(await pre(page), '전제 — 패널 폭 240 · 기본 변수 3 · 칩 자리').toEqual({ panelW: 240, vars: 3, box: true });
  let rr = await recentRow(page);
  expect({ panelRows: rr.panelRows, chips: rr.chips }, '최근 0 → 견본 0').toEqual({ panelRows: 0, chips: [] });
  await page.keyboard.press('Escape'); await page.waitForSelector('.goya-cp-popover', { state: 'hidden' });
  await page.evaluate(() => window.DesignSystem.pushColorHistory('#7b4397')); await page.waitForTimeout(100);
  rr = await recentRow(page);
  expect({ panelRows: rr.panelRows, chips: rr.chips, labelText: rr.labelText }).toEqual({ panelRows: 0, chips: ['#7b4397'], labelText: '' });
  await page.keyboard.press('Escape'); await page.waitForSelector('.goya-cp-popover', { state: 'hidden' });
  await page.evaluate(() => Object.keys(window.DesignSystem.getColorVars()).forEach(n => window.DesignSystem.removeColorVar(n))); await page.waitForTimeout(150);
  expect(await page.evaluate(() => Object.keys(window.DesignSystem.getColorVars()).length), '전제 — 변수 0').toBe(0);
  expect(await page.evaluate(() => document.getElementById('txt-color-chips').hidden)).toBe(true);
  expect((await recentRow(page)).chips).toEqual(['#7b4397']);
});
/* ★기대 바뀜(373 · 현빈 12173④ «최대 6개까지만 보이게») — 옛: 패널 줄 7(COLOR_HISTORY_MAX) → 새: 고르개 견본 6(저장은 7 그대로 · H2) */
test('H5 ★최근 견본 6개가 «한 줄»(모든 견본 top 같음) — 저장 7 이어도 보이는 건 6', async ({ page }) => {
  await setup(page);
  expect(await pre(page), '전제 — 패널 폭 240 · 기본 변수 3 · 칩 자리').toEqual({ panelW: 240, vars: 3, box: true });
  await page.evaluate(() => { for (let i = 0; i < 12; i++) window.DesignSystem.pushColorHistory('#' + (0x101010 * (i + 1) % 0xffffff).toString(16).padStart(6, '0')); });
  await page.waitForTimeout(100);
  const rr = await recentRow(page);
  expect(rr.chips).toEqual((await hist(page)).slice(0, 6));
  expect(new Set(rr.tops).size, `견본 top 들: ${rr.tops.join(',')}`).toBe(1);
});
test('H6 최근 칩 우클릭 → 인라인 이름 폼(디자인시스템 탭과 같은 꼴) → 그 색으로 변수가 생기고 VAR 줄에 나타난다', async ({ page }) => {
  await setup(page);
  expect(await pre(page), '전제 — 패널 폭 240 · 기본 변수 3 · 칩 자리').toEqual({ panelW: 240, vars: 3, box: true });
  await page.evaluate(() => window.DesignSystem.pushColorHistory('#c0392b')); await page.waitForTimeout(100);
  /* ★기대 바뀜(373) — 우클릭 자리 = 고르개 견본(▾ 최근 사용색) · 폼은 고르개 안에 선다 */
  await recentRow(page);
  await page.click('.goya-cp-popover .goya-cp-swatch[data-hex="#c0392b"]', { button: 'right' }); await page.waitForTimeout(150);
  expect(await page.evaluate(() => document.getElementById('cv-recent-var-form')?.className)).toBe('var-add-form');
  await page.keyboard.type('fromRecent'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.DesignSystem.getColorVars().fromRecent)).toBe('#c0392b');
  expect(await page.isVisible('#txt-color-chips .cv-chip[data-cv-name="fromRecent"]')).toBe(true);
});
test('H7 ★프로젝트별 — A 에서 쌓은 최근은 meta 에 없는 B 를 열면 안 보이고, A 로 돌아오면 다시 보인다', async ({ page }) => {
  await setup(page, { meta: true });
  expect(await pre(page), '전제 — 패널 폭 240 · 기본 변수 3 · 칩 자리').toEqual({ panelW: 240, vars: 3, box: true });
  const r = await page.evaluate(async () => { const D = window.DesignSystem;
    D.pushColorHistory('#f3a712'); D.pushColorHistory('#16a085'); await new Promise(x => setTimeout(x, 200));
    const a = D.getColorHistory(); const metaA = window.__meta.pA?.colorHistory;
    window.activeProjectId = 'pB'; const b = await D.restoreColorHistoryFromMeta('pB');
    window.activeProjectId = 'pA'; const a2 = await D.restoreColorHistoryFromMeta('pA');
    return { a, metaA, b, a2 }; });
  expect(r.metaA).toEqual(['#16a085', '#f3a712']);
  expect(r.b).toEqual([]);
  expect(r.a2).toEqual(['#16a085', '#f3a712']);
});
test('H8 ★meta 합쳐쓰기 경합 — 변수 추가 «직후» 색 확정해도 meta 에 colorVars·colorHistory 둘 다 남는다', async ({ page }) => {
  await setup(page, { meta: true });
  expect(await pre(page), '전제 — 패널 폭 240 · 기본 변수 3 · 칩 자리').toEqual({ panelW: 240, vars: 3, box: true });
  const m = await page.evaluate(async () => { window.DesignSystem.setColorVar('brandX', '#123456'); window.DesignSystem.pushColorHistory('#abcdef');
    await new Promise(x => setTimeout(x, 400)); return window.__meta.pA; });
  expect(m.colorVars?.brandX).toBe('#123456');
  expect(m.colorHistory).toEqual(['#abcdef']);
});
test('H9 어두운 색 점도 보인다 — 최근 칩 점 테두리는 밝다 · 변수 칩 점 테두리는 그대로(어둡다)', async ({ page }) => {
  await setup(page);
  expect(await pre(page), '전제 — 패널 폭 240 · 기본 변수 3 · 칩 자리').toEqual({ panelW: 240, vars: 3, box: true });
  await page.evaluate(() => window.DesignSystem.pushColorHistory('#1b1b1b')); await page.waitForTimeout(100);
  /* ★기대 바뀜(373) — 최근 점 자리 = 고르개 견본 · 밝은 테두리 = --ui-text-dim(#969696) 토큰 */
  await recentRow(page);
  const b = await page.evaluate(() => ({ recent: getComputedStyle(document.querySelector('.goya-cp-popover .goya-cp-swatch[data-hex="#1b1b1b"]')).borderTopColor, v: getComputedStyle(document.querySelector('#txt-color-chips .cv-chip-dot')).borderTopColor }));
  expect(b.recent).toBe('rgb(150, 150, 150)');
  expect(b.v).toBe('rgba(0, 0, 0, 0.25)');
});
