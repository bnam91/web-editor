/* slide-insta-preset-red-b — 0.9.16 32행 SLIDE-BLOCK-PRESET-INSTA-01 빨(현빈 GO · 지디 261223 · 탑-b · imac-탑-b-빨 · 앱 0 · 바탕 rc-6 c65dc8d3b)
 *   원문 D «슬라이드 블럭에 인스타 프리셋» · G «4:5 · 계정머리·하트 흉내 · 넘김 = 슬라이드블럭 gif · 이번엔 인스타 프리셋만(프레임 안 에셋·텍스트·새그리드 로우 + 하트·저장 아이콘·특수기능 버튼)»
 * ★설계 안 받음(시험 손 ≠ 짓는 손) — 원문 겉 행동만 · 이름을 박지 않는다:
 *   입구 = 보이는 글 /인스타|insta/ 고르기(컴포넌트 추가 메뉴 항목 → 없으면 슬라이드 블럭 오른 패널의 단추·고르개) · 진짜 클릭
 *   아이콘 = 그 요소·조상의 이름 글(data-icon-name · data-layer-name · aria-label · title · alt)에 /heart|하트|like|좋아요/ · /bookmark|save|저장|북마크/
 *   새 그리드 = 칸 안 [data-grid-cell] 칸들(새 그리드 칸 표 · 바탕부터 있는 것)
 * I1 입구 진짜 클릭 = 슬라이드 블럭(프레임 칸 · 칸 2 이상 = 넘길 것) · 오류 0
 * I2 4:5 = 게시물 «사진»(칸 안 에셋) 비율 — 에셋 높이/폭 = 1.25(±1%) · 칸 전체는 4:5 아님(계정머리+사진+단추 줄+글 세로 꼴 · 탑-b 바로잡음 261223) · 칸 폭 꽉 채움 단언 0(원문 밖)
 * I3 칸마다(프레임 안): 계정머리 글(에셋 위) · 에셋(그림) · 새 그리드 로우(에셋 아래 · 칸 3 이상 = 하트·저장·특수기능 버튼) · 하트·저장 아이콘 이름
 * I4 넘김 = 슬라이드 블럭 GIF — 효과 = 한 장씩 넘김 갈래(가로 넘김·제자리·가운데 · 흐름 아님) · slidePlan 이 칸 수대로 그림 계획(길이 > 0)
 * I5 하트(또는 저장) 특수기능 켬(진짜 클릭: 아이콘 → 안 바뀌면 오른 패널의 하트/저장/특수기능 단추) → 앱 undo() 한 번 = 켜기 «전» 꼴(아이콘 이름·색 다 옛것) · redo() = 켠 꼴 다시(지디 261223 · 진짜 ⌘키 0 = 앱 함수)
 * I6 프리셋 하트·저장 아이콘 고름 → 패널의 옛 «채움/선»(Material Symbols [data-ms-fill] 줄) 안 보임 = computed display none·visibility hidden·크기 0(hidden 속성만으론 판정 안 함) · 없음도 안 보임
 * I6K 지킴 — 같은 판 프리셋 아닌 보통 material 아이콘(addIconifyBlock 'material-symbols:favorite') 고름 → 그 줄 보임(바탕부터 초)
 * I7 프리셋 하트 아이콘 고름 → 패널 특수기능(하트/저장) 줄이 제 절(.prop-section)에 있고 그 절 제목 = «Instagram»
 * 관리자 켬(_ng-admin.js · 슬라이드 입구가 관리자에게만) · ⌘ 키 0 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const { bootApp } = require('./_root-harness.js');

const ENTRY_RE = /인스타|insta/i;
const HEART_RE = /heart|하트|like|좋아요|favorite/i;   // favorite = Material Symbols 의 하트 이름(조각 1 지혜맥: 하트 0 · 저장만 걸림)
const SAVE_RE = /bookmark|save|저장|북마크/i;
const STEP_FX = ['slide-swipe', 'slide-fade', 'slide-cut', 'slide-center', 'slide-trail'];   // 한 장씩 넘김 갈래(slide-motion _stepping 의 가로·제자리) — 흐름(flow)·세로·여러 줄 아님
const RATIO = 5 / 4, RATIO_TOL = 0.01;   // 사진 4:5 = 높이/폭 1.25 · 1% = 정수 px 반올림 품(사진 수백 px 에서 1~3px)

const FX_RE = /특수|special|heart|하트|좋아요/i;   // 오른 패널 켜기 단추 글 — 저장/save 뺌(템플릿 저장 등 남의 단추 오클릭 막음) · like 뺌(“likely” 같은 낱말 걸림)
const raf2 = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async () => {
    window.applyZoom?.(100);
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection();
    window.selectSection(c.querySelector('.section-block'));
  });
  return errs;
}
const visBtn = (page, scope, re) => page.evaluate(({ scope, src }) => {
  const re = new RegExp(src, 'i'), vis = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const root = document.querySelector(scope); if (!root) return null;
  for (const e of root.querySelectorAll('button, [role="button"], [role="menuitem"], .fp-menu-item, li, a')) {
    if (vis(e) && !e.disabled && re.test((e.textContent || '') + ' ' + (e.title || '') + ' ' + (e.getAttribute('aria-label') || ''))) { e.dataset.instaProbe = '1'; return (e.textContent || '').trim().slice(0, 40); }
  }
  for (const s of root.querySelectorAll('select')) {
    const o = [...s.options].find((x) => re.test(x.textContent || ''));
    if (o && vis(s)) { s.dataset.instaProbe = 'sel'; return { select: o.value }; }
  }
  return null;
}, { scope, src: re.source });
/* 입구 — 컴포넌트 추가 메뉴 → 없으면 Slides 추가 뒤 오른 패널. 길 기록 */
async function makeInsta(page) {
  const trail = [];
  const before = await page.evaluate(() => document.querySelectorAll('#canvas .slide-block').length);
  await page.click('#fp-component-dropdown .fp-dropdown-trigger'); await raf2(page);
  let hit = await visBtn(page, '#fp-component-dropdown', ENTRY_RE);
  if (hit) { trail.push('menu:' + hit); await page.click('[data-insta-probe="1"]'); }
  else {
    trail.push('menu:없음');
    const slides = page.locator('#fp-add-slide');
    await expect(slides, '[전제] 추가 메뉴 Slides(관리자) 보임').toBeVisible();
    await slides.click(); await raf2(page);
    await expect.poll(() => page.evaluate(() => document.querySelectorAll('#canvas .slide-block').length), { message: '[전제] Slides 추가 = 슬라이드 블럭 +1' }).toBe(before + 1);
    hit = await visBtn(page, '#panel-right', ENTRY_RE);
    trail.push('panel:' + JSON.stringify(hit));
    expect(hit, `★인스타 프리셋 입구 없음(추가 메뉴·슬라이드 패널 · 길 ${trail.join(' → ')})`).not.toBeNull();
    if (hit.select !== undefined) await page.locator('[data-insta-probe="sel"]').selectOption(hit.select);
    else await page.click('#panel-right [data-insta-probe="1"]');
  }
  await raf2(page);
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('#canvas .slide-block').length), { message: '★인스타 고름 = 슬라이드 블럭 있음' }).toBeGreaterThanOrEqual(before + 1);   // 메뉴 길 = 새 블럭 · 패널 길 = Slides 로 이미 +1
  const id = await page.evaluate(() => [...document.querySelectorAll('#canvas .slide-block')].pop()?.id || null);
  return { id, trail };
}
const look = (page, id) => page.evaluate(({ id, H, S }) => {
  const b = document.getElementById(id); if (!b) return null;
  const heart = new RegExp(H, 'i'), save = new RegExp(S, 'i');
  const names = (e) => { const out = []; for (let x = e; x && x !== b; x = x.parentElement) for (const a of ['data-icon-name', 'data-layer-name', 'aria-label', 'title', 'alt']) { const v = x.getAttribute?.(a); if (v) out.push(v); } return out.join(' '); };
  const cells = [...b.querySelectorAll('.sld-track > *')].filter((c) => c.getClientRects().length || c.classList.contains('frame-block'));
  const R = (e) => e.getBoundingClientRect(), br = R(b);
  return { frame: b.dataset.cellMode === 'frame', fx: b.dataset.animFx || null, blockW: br.width, n: cells.length,
    cells: cells.map((c) => {
      const cr = R(c), assets = [...c.querySelectorAll('.asset-block')], asset = assets.sort((x, y) => R(y).width * R(y).height - R(x).width * R(x).height)[0] || null, ar = asset ? R(asset) : null;   // 사진 = 칸 안 가장 큰 에셋(계정머리 아바타 32px 도 에셋 · 조각 1)
      const texts = [...c.querySelectorAll('.text-block')].map((t) => R(t));
      const gcells = [...c.querySelectorAll('[data-grid-cell]')], gr = gcells.length ? gcells.map(R) : [];
      const icons = [...c.querySelectorAll('*')].map(names).filter(Boolean);
      return { w: cr.width, h: cr.height, asset: !!asset, aw: ar ? ar.width : 0, ah: ar ? ar.height : 0, headAbove: !!ar && texts.some((t) => t.bottom <= ar.top + 1),
        gridCells: ar ? gr.filter((g) => g.top >= ar.bottom - 1).length : 0, gridBelow: !!ar && gr.some((g) => g.top >= ar.bottom - 1),   // 사진 아래 새 그리드 칸 수(머리 줄 그리드는 사진 위라 뺌)
        heart: icons.some((t) => heart.test(t)), save: icons.some((t) => save.test(t)), names: [...new Set(icons)].slice(0, 12) };
    }) };
}, { id, H: HEART_RE.source, S: SAVE_RE.source });

test('I1 인스타 프리셋 입구 진짜 클릭 = 슬라이드 블럭(프레임 칸 · 칸 2 이상)', async ({ page }) => {
  const errs = await scene(page);
  const { id, trail } = await makeInsta(page);
  const L = await look(page, id); console.log('#insta I1', JSON.stringify({ trail, L }));
  expect({ block: !!L, frame: L && L.frame, many: !!L && L.n >= 2 }, `★슬라이드 블럭 · 프레임 칸 · 넘길 칸 2 이상 ${JSON.stringify({ trail, n: L && L.n })}`).toEqual({ block: true, frame: true, many: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('I2 4:5 — 칸 안 사진(에셋) 높이/폭 = 1.25(±1%)', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page);
  const L = await look(page, id);
  expect(L && L.n > 0, '[전제] 칸 있음').toBe(true);
  const r = L.cells.map((c) => (c.asset && c.aw > 0 ? +(c.ah / c.aw).toFixed(3) : null));
  expect(r.every((x) => x !== null && Math.abs(x - RATIO) <= RATIO * RATIO_TOL), `★사진 비율 4:5(높이/폭 1.25) 아님 ${JSON.stringify(r)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('I3 칸마다 — 계정머리 글(에셋 위) · 에셋 · 새 그리드 로우(에셋 아래 · 칸 3+) · 하트·저장 아이콘', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page);
  const L = await look(page, id);
  expect(L && L.n > 0, '[전제] 칸 있음').toBe(true);
  const got = L.cells.map((c) => ({ asset: c.asset, head: c.headAbove, row: c.gridCells >= 3 && c.gridBelow, heart: c.heart, save: c.save }));
  expect(got, `★칸 안 꼴 ${JSON.stringify(L.cells)}`).toEqual(L.cells.map(() => ({ asset: true, head: true, row: true, heart: true, save: true })));
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('I4 넘김 = 슬라이드 블럭 GIF — 한 장씩 넘김 효과 · GIF 계획(칸 수 · 길이 > 0)', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page);
  const L = await look(page, id);
  expect(L, '[전제] 블럭').not.toBeNull();
  expect(STEP_FX.includes(L.fx), `★넘김 효과 아님(${L.fx})`).toBe(true);
  const plan = await page.evaluate((id) => { const p = window.slidePlan?.(document.getElementById(id)); return p ? { ms: p.duration, fx: p.fx } : null; }, id);
  expect({ plan: !!plan && plan.ms > 0, fx: plan && plan.fx }, `★GIF 계획 ${JSON.stringify(plan)}`).toEqual({ plan: true, fx: L.fx });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 아이콘 꼴 = 하트·저장 이름 붙은 요소마다 {이름 글 · 색·채움·선 · 안 svg 채움/선} — 이름·색 다 봄 */
const iconLook = (page, id) => page.evaluate(({ id, H, S }) => {
  const b = document.getElementById(id); if (!b) return null;
  const re = new RegExp(H + '|' + S, 'i'), own = (e) => ['data-icon-name', 'data-layer-name', 'aria-label', 'title', 'alt'].map((a) => e.getAttribute(a) || '').join(' ').trim();
  const paint = (e) => { const c = getComputedStyle(e); return [c.color, c.fill, c.stroke, c.backgroundColor].join(','); };
  return [...b.querySelectorAll('*')].filter((e) => re.test(own(e))).map((e) => ({ name: own(e), paint: paint(e),
    inner: [...e.querySelectorAll('svg, path, use, circle, rect, polygon')].map((x) => paint(x) + '|' + (x.getAttribute('fill') || '') + '|' + (x.getAttribute('stroke') || '') + '|' + (x.getAttribute('href') || x.getAttribute('xlink:href') || '')).join(';'),
    html: e.innerHTML.length }));
}, { id, H: HEART_RE.source, S: SAVE_RE.source });

test('I5 하트(또는 저장) 특수기능 켬 → undo 한 번 = 켜기 전 꼴 · redo = 켠 꼴', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page);
  const S0 = await iconLook(page, id);
  expect(S0 && S0.length > 0, '[전제] 하트·저장 아이콘 있음').toBe(true);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const trail = [];
  for (let i = 0; i < 2 && same(await iconLook(page, id), S0); i++) {   // 한 번 = 블럭 고름일 수 있음 → 한 번 더 파고듦
    const hit = await page.evaluate(({ id, H }) => {
      const re = new RegExp(H, 'i'), vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
      document.querySelectorAll('[data-insta-icon]').forEach((e) => e.removeAttribute('data-insta-icon'));
      const e = [...document.getElementById(id).querySelectorAll('*')].find((x) => vis(x) && re.test(['data-icon-name', 'data-layer-name', 'aria-label', 'title', 'alt'].map((a) => x.getAttribute(a) || '').join(' ')));
      if (!e) return false; e.dataset.instaIcon = '1'; return true;
    }, { id, H: HEART_RE.source + '|' + SAVE_RE.source });
    trail.push('icon:' + hit);
    if (!hit) break;
    await page.click('[data-insta-icon="1"]'); await raf2(page);
    if (!same(await iconLook(page, id), S0)) break;
    const btn = await visBtn(page, '#panel-right', FX_RE);
    trail.push('panel:' + JSON.stringify(btn));
    if (btn && btn.select === undefined) { await page.click('#panel-right [data-insta-probe="1"]'); await raf2(page); }
  }
  const S1 = await iconLook(page, id);
  expect(same(S1, S0), `★특수기능 켬 = 아이콘 꼴 바뀜 ${JSON.stringify({ trail, S0 })}`).toBe(false);
  await page.evaluate(() => window.undo());
  await expect.poll(() => iconLook(page, id), { message: `★undo 한 번 = 켜기 전 꼴(이름·색) ${JSON.stringify(S0)}` }).toEqual(S0);
  await page.evaluate(() => window.redo());
  await expect.poll(() => iconLook(page, id), { message: `★redo = 켠 꼴 다시 ${JSON.stringify(S1)}` }).toEqual(S1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 진짜 클릭으로 프리셋 아이콘 고름 — 한 번 = 블럭·칸 고름일 수 있어 아이콘(또는 그 블럭)이 «가장 안쪽 고름» 될 때까지 최대 3번 */
async function pickIcon(page, id, src) {
  const trail = [];
  for (let i = 0; i < 3; i++) {
    const st = await page.evaluate(({ id, src }) => {
      const re = new RegExp(src, 'i'), vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
      const nm = (x) => ['data-icon-name', 'data-layer-name', 'aria-label', 'title', 'alt'].map((a) => x.getAttribute(a) || '').join(' ');
      let e = document.querySelector('[data-insta-icon="1"]');
      if (!e || !vis(e)) { document.querySelectorAll('[data-insta-icon]').forEach((x) => x.removeAttribute('data-insta-icon')); e = [...document.getElementById(id).querySelectorAll('*')].find((x) => vis(x) && re.test(nm(x))); if (e) e.dataset.instaIcon = '1'; }
      if (!e) return { found: false };
      const sel = e.closest('.selected');
      return { found: true, picked: !!sel && !sel.querySelector('.asset-block') && !sel.classList.contains('slide-block') };   // 가장 안쪽 = 사진·슬라이드 통째 아님
    }, { id, src });
    trail.push(JSON.stringify(st));
    if (!st.found || st.picked) return { ...st, trail };
    await page.click('[data-insta-icon="1"]'); await raf2(page);
  }
  const last = await page.evaluate(() => { const e = document.querySelector('[data-insta-icon="1"]'), sel = e && e.closest('.selected'); return !!sel && !sel.querySelector('.asset-block') && !sel.classList.contains('slide-block'); });
  return { found: true, picked: last, trail };
}
/* 보임 = 저와 조상 모두 display none·visibility hidden 아님 + 크기 > 0 (hidden 속성 하나로 판정 안 함) */
const msFillRowShown = (page) => page.evaluate(() => {
  const btns = [...document.querySelectorAll('#panel-right [data-ms-fill]')];
  const shown = (e) => { for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x); if (c.display === 'none' || c.visibility === 'hidden') return false; } const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  return { n: btns.length, shown: btns.some(shown), txt: btns.map((b) => (b.textContent || '').trim()) };
});

test('I6 프리셋 하트·저장 아이콘 고름 → 옛 «채움/선» 줄 안 보임', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page);
  for (const [nm, re] of [['heart', HEART_RE], ['save', SAVE_RE]]) {
    await page.evaluate(() => document.querySelectorAll('[data-insta-icon]').forEach((x) => x.removeAttribute('data-insta-icon')));
    const p = await pickIcon(page, id, re.source);
    expect(p.found && p.picked, `[전제] ${nm} 아이콘 고름(진짜 클릭) ${p.trail.join(' → ')}`).toBe(true);
    const r = await msFillRowShown(page);
    expect(r.shown, `★${nm} 프리셋 아이콘인데 옛 채움/선 줄 보임 ${JSON.stringify(r)}`).toBe(false);
  }
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('I6K 지킴 — 같은 판 보통 material 아이콘 고름 → 채움/선 줄 그대로 보임', async ({ page }) => {
  const errs = await scene(page);
  await makeInsta(page).catch((e) => console.log('#insta I6K 프리셋 없음(바탕) — 보통 아이콘만 봄', String(e.message).slice(0, 80)));   // 지킴은 바탕에서도 초여야 — 프리셋 입구 없음은 이 시험 뜻 밖
  const mid = await page.evaluate(() => {
    window.selectSection(document.querySelector('#canvas .section-block'));
    const r = window.addIconifyBlock('material-symbols:favorite', '<svg viewBox="0 0 24 24"><path d="M2 2h20v20H2z"/></svg>', 64);
    return r && r.block ? r.block.id : null;
  });
  expect(mid, '[전제] 보통 material 아이콘 넣음').not.toBeNull();
  const loc = page.locator('#' + mid);
  await loc.scrollIntoViewIfNeeded();
  for (let i = 0; i < 3 && !(await page.evaluate((m) => document.getElementById(m).classList.contains('selected'), mid)); i++) { await loc.click(); await raf2(page); }
  expect(await page.evaluate((m) => document.getElementById(m).classList.contains('selected'), mid), '[전제] 보통 아이콘 고름(진짜 클릭)').toBe(true);
  await expect.poll(() => msFillRowShown(page).then((r) => r.shown), { message: '보통 material 아이콘 = 채움/선 줄 보임' }).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('I7 프리셋 하트 아이콘 고름 → 특수기능(하트/저장) 줄 = 제 절 · 절 제목 «Instagram»', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page);
  const p = await pickIcon(page, id, HEART_RE.source);
  expect(p.found && p.picked, `[전제] 하트 아이콘 고름(진짜 클릭) ${p.trail.join(' → ')}`).toBe(true);
  const r = await page.evaluate((src) => {
    const re = new RegExp(src, 'i'), vis = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
    const ctl = [...document.querySelectorAll('#panel-right button, #panel-right [role="button"], #panel-right input, #panel-right select, #panel-right label')]
      .filter((e) => vis(e) && re.test((e.textContent || '') + ' ' + (e.title || '') + ' ' + (e.getAttribute('aria-label') || '') + ' ' + (e.closest('.prop-row')?.textContent || '')));
    return ctl.map((e) => { const s = e.closest('.prop-section'); return { txt: (e.textContent || e.title || '').trim().slice(0, 30), sec: s ? ((s.querySelector('.prop-sec-title-text')?.textContent || s.dataset.title || '').trim()) : null }; });
  }, FX_RE.source);
  expect(r.length > 0, `★패널에 특수기능(하트/저장) 줄 없음 ${p.trail.join(' → ')}`).toBe(true);
  expect(r.some((x) => x.sec === 'Instagram'), `★특수기능 줄이 «Instagram» 절에 없음 ${JSON.stringify(r)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
