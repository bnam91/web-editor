/* slide-insta-preset-red-b — 0.9.16 32행 SLIDE-BLOCK-PRESET-INSTA-01 빨(현빈 GO · 지디 261223 · 탑-b · imac-탑-b-빨 · 앱 0 · 바탕 rc-6 c65dc8d3b)
 *   원문 D «슬라이드 블럭에 인스타 프리셋» · G «4:5 · 계정머리·하트 흉내 · 넘김 = 슬라이드블럭 gif · 이번엔 인스타 프리셋만(프레임 안 에셋·텍스트·새그리드 로우 + 하트·저장 아이콘·특수기능 버튼)»
 * ★설계 안 받음(시험 손 ≠ 짓는 손) — 원문 겉 행동만 · 이름을 박지 않는다:
 *   입구 = 보이는 글 /인스타|insta/ 고르기(컴포넌트 추가 메뉴 항목 → 없으면 슬라이드 블럭 오른 패널의 단추·고르개) · 진짜 클릭
 *   아이콘 = 그 요소·조상의 이름 글(data-icon-name · data-layer-name · aria-label · title · alt)에 /heart|하트|like|좋아요/ · /bookmark|save|저장|북마크/
 *   새 그리드 = 칸 안 [data-grid-cell] 칸들(새 그리드 칸 표 · 바탕부터 있는 것)
 * I1 입구 진짜 클릭 = 슬라이드 블럭(프레임 칸 · 칸 2 이상 = 넘길 것) · 오류 0
 * I2 4:5 = 게시물 «사진»(칸 안 에셋) 비율 — 에셋 높이/폭 = 1.25(±1%) · 칸 전체는 4:5 아님(계정머리+사진+단추 줄+글 세로 꼴 · 탑-b 바로잡음 261223) · 칸 폭 꽉 채움 단언 0(원문 밖)
 * I3 칸마다(프레임 안): 계정머리 글(에셋 위) · 에셋(그림) · 새 그리드 로우(에셋 아래 · 칸 3 이상 = 하트·저장·특수기능 버튼) · 하트·저장 아이콘 이름
 * I4 넘김 = 슬라이드 블럭 GIF(탑-b 답 261223 · 지디 판 ② 조임): 프리셋 넣으면 효과 = slide-swipe · 보통 슬라이드 블럭이 이미 받는 효과 · GIF 판 = 칸 찍기(slidePrepare)가 칸마다 그림 · 그 판(slidePlan draw t 0→1)이 칸 1→2→3 게시물을 차례로 담음
 * I5 하트(또는 저장) 특수기능 켬(진짜 손: 아이콘 고름(펼침 두 번 누름 → 클릭 파고듦) → 오른 패널 Component 탭 → 이름표 Liked/Saved 체크 · 캔버스 아이콘 다시 누름은 고름만) → 앱 undo() 한 번 = 켜기 «전» 꼴(아이콘 이름·색 다 옛것) · redo() = 켠 꼴 다시(지디 261223 · 진짜 ⌘키 0 = 앱 함수)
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
const RATIO = 5 / 4, RATIO_TOL = 0.01;   // 사진 4:5 = 높이/폭 1.25 · 1% = 정수 px 반올림 품(사진 수백 px 에서 1~3px)

const FX_RE = /특수|special|heart|하트|좋아요|liked|saved/i;   // 오른 패널 켜기 단추 글 — 저장/save 뺌(템플릿 저장 등 남의 단추 오클릭 막음) · like 뺌(“likely” 같은 낱말 걸림)
/* 진짜 마우스를 그 아이콘 가운데에 — 접힌 프레임 슬라이드는 칸이 포인터를 안 받아 트랙이 받음(지혜맥 1c) · 앱 꼴(SLIDE-CLICK-SELECT-DBL-UNFOLD-01) = 고른 슬라이드 위 두 번 누름 = 펼침 → 그 뒤 클릭이 칸 안으로
   접힌 채 고른 슬라이드면 dblclick, 아니면 click · 누른 꼴을 trail 에 'dbl'·'click' 으로(사람 손 수 = dbl 2 + click 1) */
const clickAt = async (page, sel, trail) => {
  const r = await page.locator(sel).boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2;
  const folded = await page.evaluate((sel) => { const b = document.querySelector(sel)?.closest('.slide-block'); return !!b && b.classList.contains('selected') && !b.classList.contains('sld-unfold'); }, sel);
  if (folded) { await page.mouse.dblclick(x, y); trail?.push('dbl'); } else { await page.mouse.click(x, y); trail?.push('click'); }
};
const hands = (trail) => trail.reduce((n, t) => n + (t === 'dbl' ? 2 : t === 'click' || t === 'panel-click' || t === 'tab-click' || t === 'chk-click' ? 1 : 0), 0);
/* 오른 패널 «Component» 탭 진짜 클릭(이름표로) — 블럭 고유 절(special)은 Component 탭에 그려짐(탑-b 261223 · 진단 2: Design 탭엔 없음) · 이미 켜져 있거나 탭이 없으면 그대로 */
async function openComponentTab(page) {
  const P = page.locator('#panel-right'), name = /^\s*component\s*$/i;
  const tab = P.getByRole('tab', { name }).or(P.getByRole('button', { name })).first();   // 탭은 role=tab 단추(1g: button 역할로만 찾아 못 누름)
  if (!(await tab.isVisible().catch(() => false))) return false;
  await tab.click(); await raf2(page); return true;
}
/* 켜기 체크 = Component 탭 안 이름표 /liked|saved|좋아요|저장됨/ 체크칸 — 진짜 클릭(이름표 있으면 이름표) · 앱 뜻: 캔버스 아이콘 다시 누름 = 고름만(켬 아님) */
const FXCHK_RE = /liked|saved|좋아요|저장됨/i;
const findFxCheck = (page) => page.evaluate((src) => {
  const re = new RegExp(src, 'i');
  document.querySelectorAll('[data-insta-probe="chk"]').forEach((e) => e.removeAttribute('data-insta-probe'));
  for (const e of document.querySelectorAll('#panel-right input[type="checkbox"], #panel-right [role="checkbox"], #panel-right [role="switch"]')) {
    const lab = e.closest('label'), txt = (lab?.textContent || e.getAttribute('aria-label') || e.closest('.prop-row')?.textContent || '').trim();
    const hit = lab && lab.getClientRects().length ? lab : e;
    if (re.test(txt) && hit.getClientRects().length) { hit.dataset.instaProbe = 'chk'; return { label: txt.replace(/\s+/g, ' ').slice(0, 30), checked: !!e.checked || e.getAttribute('aria-checked') === 'true', sec: (e.closest('.prop-section')?.querySelector('.prop-sec-title-text')?.textContent || '').trim() }; }
  }
  return null;
}, FXCHK_RE.source);
const raf2 = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  /* 실앱 칸 찍기 = main.js 'capture-section-cdp'(네이티브) — 하네스 가짜는 null 을 줘 slidePrepare 가 «그림 읽기 실패»(지혜맥 1d) → youtube-thumb-export-size installCdpCapture 와 같은 손 */
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height, scale = 1 }) => {
    const s = Number(scale); const clipScale = (s > 0 && s <= 4) ? s : 1;   // main.js 와 같은 막기
    const r = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: clipScale }, captureBeyondViewport: true, fromSurface: true });
    return r.data;
  });
  await page.evaluate(() => { const old = window.electronAPI; window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : old[k]) }); });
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

test('I4 넘김 = 슬라이드 블럭 GIF — 기존 효과 하나 · GIF 판이 칸 1→2→3 게시물을 차례로 담음', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page);
  const L = await look(page, id);
  expect(L && L.n >= 2, '[전제] 칸 2 이상').toBe(true);
  /* 기존 명부 = 프리셋 아닌 보통 슬라이드 블럭이 그 효과를 받는가(slidePlan 셋째 인자 = 명부 안이면 그대로 · 밖이면 블럭 제 효과로 떨어짐) — 이름 박지 않음 */
  const known = await page.evaluate((fx) => {
    window.selectSection(document.querySelector('#canvas .section-block'));
    const before = new Set([...document.querySelectorAll('#canvas .slide-block')]);
    window.addSlideBlock?.();
    const plain = [...document.querySelectorAll('#canvas .slide-block')].find((b) => !before.has(b));
    if (!plain) return { plain: false };
    const other = plain.dataset.animFx === fx ? null : plain.dataset.animFx;
    const r = { plain: true, fx, takes: window.slidePlan(plain, undefined, fx).fx === fx, same: !other };
    plain.closest('.row')?.remove(); plain.remove();
    return r;
  }, L.fx);
  expect(known.plain, '[전제] 보통 슬라이드 블럭 만듦').toBe(true);
  expect(L.fx, '★프리셋 넣은 직후 넘김 효과 = swipe(지디 판 ②)').toBe('slide-swipe');
  expect(known.takes, `★효과 ${L.fx} = 보통 슬라이드 블럭 기존 효과 명부 밖(프리셋이 새 움직임 들임)`).toBe(true);
  /* GIF 판: 칸 찍기 뒤 칸 그림 n 장 · 칸 i 그림을 i 번째 단색으로 바꿔 끼우고(찍기 성공 확인 뒤 · 칸들이 같은 틀이라 실제 그림으론 어느 칸인지 못 가름) t 0→1 60 장면 중 가장 넓은 색 = 보이는 칸 → 처음 보인 차례 */
  const g = await page.evaluate(async (id) => {
    const b = document.getElementById(id);
    const imgs = await window.slidePrepare(b);
    const shot = { n: imgs ? imgs.length : 0, ok: !!imgs && imgs.every((c) => c && c.width > 0 && c.height > 0), err: b._sldImgs?.err || null };
    if (!shot.ok) return { shot };
    const COL = [[255, 0, 0], [0, 200, 0], [0, 0, 255], [255, 200, 0], [200, 0, 200], [0, 200, 200], [120, 60, 0], [0, 0, 0]];
    b._sldImgs.imgs = imgs.map((c, i) => { const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; const x = k.getContext('2d'); x.fillStyle = `rgb(${COL[i % COL.length].join(',')})`; x.fillRect(0, 0, k.width, k.height); return k; });
    const plan = window.slidePlan(b), W = Math.max(1, Math.round(b.offsetWidth)), H = Math.max(1, Math.round(b.offsetHeight));
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d');
    const seq = [];
    for (let f = 0; f < 60; f++) {
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
      plan.draw(ctx, W, H, null, f / 60);
      const d = ctx.getImageData(0, 0, W, H).data, cnt = new Array(imgs.length).fill(0);
      for (let p = 0; p < d.length; p += 16) for (let i = 0; i < imgs.length; i++) { const c = COL[i % COL.length]; if (Math.abs(d[p] - c[0]) < 20 && Math.abs(d[p + 1] - c[1]) < 20 && Math.abs(d[p + 2] - c[2]) < 20) { cnt[i]++; break; } }
      const top = cnt.indexOf(Math.max(...cnt)); seq.push(cnt[top] > 0 ? top : -1);
    }
    const first = []; for (const i of seq) if (i >= 0 && !first.includes(i)) first.push(i);
    return { shot, ms: plan.duration, first, seq: seq.join('') };
  }, id);
  expect(g.shot && g.shot.ok && g.shot.n === L.n, `★칸 찍기 = 칸마다 그림 ${JSON.stringify(g.shot)}`).toBe(true);
  expect({ ms: g.ms > 0, first: g.first }, `★GIF 판이 칸 1→2→3 차례로 담음 ${JSON.stringify(g)}`).toEqual({ ms: true, first: [...Array(L.n).keys()] });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* I4b 지디 판 ② — 사용자가 GIF 패널에서 효과를 바꾸면 그 값 그대로(프리셋 뒤 바꿈이 남음): 슬라이드 고름 → «애니메이션 GIF 만들기» 진짜 클릭 → 목록에서 지금과 다른 첫 효과 진짜 클릭 → 닫음
 *   → 블럭 효과·GIF 계획 = 고른 값 · 고름 풀고 다시 고름 + 다시 그림 뒤에도 그 값(프리셋이 swipe 로 되돌리지 않음) · 이름은 목록 차례로 고름(박지 않음) */
test('I4b 프리셋 뒤 GIF 패널에서 바꾼 넘김 효과 = 그대로 남음', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page);
  const fx0 = await page.evaluate((id) => document.getElementById(id).dataset.animFx || null, id);
  await page.evaluate((id) => { window.deselectAll?.(); window.selectBlock?.(id); }, id);
  const gifBtn = page.locator('#panel-right').getByRole('button', { name: /애니메이션 GIF/ }).first();
  if (!(await gifBtn.isVisible().catch(() => false))) {   // GIF 절은 첫 접힘(prop-slide fold closed) — 사람처럼 그 절 «Expand» 진짜 클릭(절 제목 글로 찾음)
    const gifSec = page.locator('#panel-right .prop-section').filter({ has: page.locator('.prop-sec-title-text', { hasText: /^\s*GIF\s*$/ }) }).first();
    await gifSec.getByRole('button', { name: /expand|펼치/i }).first().click(); await raf2(page);
  }
  await expect(gifBtn, '[전제] 슬라이드 패널 GIF 단추').toBeVisible();
  await gifBtn.click();
  const items = page.locator('#anim-list .anim-item');
  await expect.poll(() => items.count(), { message: '[전제] GIF 패널 효과 목록' }).toBeGreaterThan(1);
  const pick = await page.evaluate((fx0) => { const el = [...document.querySelectorAll('#anim-list .anim-item')].find((e) => e.dataset.id !== fx0); if (!el) return null; el.dataset.instaFx = '1'; return el.dataset.id; }, fx0);
  expect(pick, '[전제] 지금과 다른 효과 있음').not.toBeNull();
  await page.click('#anim-list .anim-item[data-insta-fx="1"]');
  await page.evaluate(() => { window.closeAnimModal?.(); document.activeElement?.blur?.(); });
  const read = () => page.evaluate((id) => { const b = document.getElementById(id); return { fx: b.dataset.animFx || null, plan: window.slidePlan?.(b)?.fx || null }; }, id);
  await expect.poll(read, { message: `★GIF 패널에서 고른 ${pick} 이 블럭에 남음(전 ${fx0})` }).toEqual({ fx: pick, plan: pick });
  await page.evaluate((id) => { window.deselectAll?.(); window.selectBlock?.(id); window.renderSlideBlock?.(document.getElementById(id)); }, id);
  await raf2(page);
  expect(await read(), `★고름 풀고 다시 고름 + 다시 그림 뒤에도 ${pick}(프리셋이 되돌리지 않음)`).toEqual({ fx: pick, plan: pick });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 아이콘 꼴 = 하트·저장 이름 붙은 요소마다 {이름 글 · 색·채움·선 · 안 svg 채움/선} — 이름·색 다 봄 */
const iconLook = (page, id) => page.evaluate(({ id, H, S }) => {
  const b = document.getElementById(id); if (!b) return null;
  const re = new RegExp(H + '|' + S, 'i'), own = (e) => ['data-icon-name', 'data-layer-name', 'aria-label', 'title', 'alt'].map((a) => e.getAttribute(a) || '').join(' ').trim();
  const paint = (e) => { const c = getComputedStyle(e); return [c.color, c.fill, c.stroke, c.backgroundColor].join(','); };
  return [...b.querySelectorAll('*')].filter((e) => re.test(own(e))).map((e) => ({ name: own(e), paint: paint(e),
    inner: [...e.querySelectorAll('svg, path, use, circle, rect, polygon')].map((x) => paint(x) + '|' + (x.getAttribute('fill') || '') + '|' + (x.getAttribute('stroke') || '') + '|' + (x.getAttribute('href') || x.getAttribute('xlink:href') || '') + '|' + (x.getAttribute('d') || '')).join(';') }));   // 모양 = path d · innerHTML 길이는 뺌(고르면 손잡이 등 고름 장식이 안에 붙어 3724↔596 · 지혜맥 1e)
}, { id, H: HEART_RE.source, S: SAVE_RE.source });

test('I5 하트(또는 저장) 특수기능 켬 → undo 한 번 = 켜기 전 꼴 · redo = 켠 꼴', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page);
  const S0 = await iconLook(page, id);
  expect(S0 && S0.length > 0, '[전제] 하트·저장 아이콘 있음').toBe(true);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const p = await pickIcon(page, id, HEART_RE.source + '|' + SAVE_RE.source);
  expect(p.found && p.picked, `[전제] 하트(또는 저장) 아이콘 고름 ${JSON.stringify(p.trail)}`).toBe(true);
  const trail = [...p.trail];
  /* 켬 = Component 탭 → 이름표 Liked/Saved 체크 진짜 클릭(켜는 길은 패널 체크뿐 · 탑-b 261223) */
  if (await openComponentTab(page)) trail.push('tab-click');
  const chk = await findFxCheck(page);
  trail.push('chk:' + JSON.stringify(chk));
  if (chk) { await page.click('[data-insta-probe="chk"]'); await raf2(page); trail.push('chk-click'); }
  console.log(`#insta clicks I5 = 고름 ${p.clicks} · 켬까지 ${hands(trail)} (${trail.filter((t) => !t.startsWith('{')).join(' ')})`);
  const S1 = await iconLook(page, id);
  expect(same(S1, S0), `★특수기능 켬 = 아이콘 꼴 바뀜 ${JSON.stringify({ trail, S0 })}`).toBe(false);
  await page.evaluate(() => window.undo());
  await expect.poll(() => iconLook(page, id), { message: `★undo 한 번 = 켜기 전 꼴(이름·색) ${JSON.stringify(S0)}` }).toEqual(S0);
  await page.evaluate(() => window.redo());
  await expect.poll(() => iconLook(page, id), { message: `★redo = 켠 꼴 다시 ${JSON.stringify(S1)}` }).toEqual(S1);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 진짜 클릭으로 프리셋 아이콘 고름 — 한 번 = 블럭·칸 고름일 수 있어 아이콘(또는 그 블럭)이 «가장 안쪽 고름» 될 때까지 최대 5번(슬라이드 > 칸 > 그리드 > 칸 > 아이콘) */
async function pickIcon(page, id, src) {
  const trail = [];
  for (let i = 0; i < 6; i++) {   // 최대 6 걸음(펼침 dbl 1 + 칸 > 그리드 > 칸 > 아이콘 · 여유 1)
    const st = await page.evaluate(({ id, src }) => {
      const B = document.getElementById(id).getBoundingClientRect();   // 블럭 상자 안(트랙이 밀어 블럭 밖에 잘린 칸의 아이콘은 안 봄)
      const re = new RegExp(src, 'i'), vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top >= B.top - 1 && r.bottom <= B.bottom + 1 && r.left >= B.left - 1 && r.right <= B.right + 1 && r.bottom > 0 && r.top < innerHeight; };
      const nm = (x) => ['data-icon-name', 'data-layer-name', 'aria-label', 'title', 'alt'].map((a) => x.getAttribute(a) || '').join(' ');
      let e = document.querySelector('[data-insta-icon="1"]');
      if (!e || !vis(e)) { document.querySelectorAll('[data-insta-icon]').forEach((x) => x.removeAttribute('data-insta-icon')); e = [...document.getElementById(id).querySelectorAll('*')].find((x) => vis(x) && re.test(nm(x))); if (e) e.dataset.instaIcon = '1'; }
      if (!e) return { found: false };
      const sel = e.closest('.selected');
      return { found: true, picked: !!sel && sel === (e.closest('.icon-block') || e) };   // 닿음 = 고른 것이 바로 그 아이콘(블럭·칸·그리드 줄 고름은 아직)
    }, { id, src });
    if (!st.found || st.picked) return { ...st, trail, clicks: hands(trail) };   // clicks = 아이콘에 닿기까지 사람 손 누름 수(두 번 누름 = 2 · 지디 판 거리 · 탑-b 261223)
    await clickAt(page, '[data-insta-icon="1"]', trail); await raf2(page);
  }
  const last = await page.evaluate(() => { const e = document.querySelector('[data-insta-icon="1"]'), sel = e && e.closest('.selected'); return !!sel && sel === (e.closest('.icon-block') || e); });
  return { found: true, picked: last, trail, clicks: hands(trail) };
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
    console.log(`#insta clicks I6 ${nm} = ${p.clicks}`);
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
  console.log(`#insta clicks I7 heart = ${p.clicks}`);
  expect(p.found && p.picked, `[전제] 하트 아이콘 고름(진짜 클릭) ${p.trail.join(' → ')}`).toBe(true);
  const tabbed = await openComponentTab(page);
  console.log(`#insta clicks I7 = 고름 ${p.clicks} + Component 탭 ${tabbed ? 1 : 0}`);
  const r = await page.evaluate((src) => {
    const re = new RegExp(src, 'i'), vis = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
    const ctl = [...document.querySelectorAll('#panel-right button, #panel-right [role="button"], #panel-right input, #panel-right select, #panel-right label')].filter((e) => !(e.closest('label') && e.tagName === 'INPUT'))
      .filter((e) => vis(e) && re.test((e.textContent || '') + ' ' + (e.title || '') + ' ' + (e.getAttribute('aria-label') || '') + ' ' + (e.closest('.prop-row')?.textContent || '')));
    return ctl.map((e) => { const s = e.closest('.prop-section'); return { txt: (e.textContent || e.title || '').trim().slice(0, 30), sec: s ? ((s.querySelector('.prop-sec-title-text')?.textContent || s.dataset.title || '').trim()) : null }; });
  }, FX_RE.source);
  const secs = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section')].filter((x) => x.getClientRects().length).map((x) => (x.querySelector('.prop-sec-title-text')?.textContent || x.dataset.title || '?').trim() + ':' + [...x.querySelectorAll('button, label, select')].filter((e) => e.getClientRects().length).map((e) => (e.textContent || e.title || '').trim().slice(0, 14)).filter(Boolean).slice(0, 6).join('/')));
  expect(r.length > 0, `★패널에 특수기능(하트/저장) 줄 없음 ${p.trail.join(' → ')} · 보이는 절 ${JSON.stringify(secs)}`).toBe(true);
  expect(r.some((x) => x.sec === 'Instagram'), `★특수기능 줄이 «Instagram» 절에 없음 ${JSON.stringify(r)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
