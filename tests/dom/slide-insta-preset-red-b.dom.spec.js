/* slide-insta-preset-red-b — 0.9.16 32행 SLIDE-BLOCK-PRESET-INSTA-01 빨(현빈 GO · 지디 261223 · 탑-b · imac-탑-b-빨 · 앱 0 · 바탕 rc-6 c65dc8d3b)
 *   원문 D «슬라이드 블럭에 인스타 프리셋» · G «4:5 · 계정머리·하트 흉내 · 넘김 = 슬라이드블럭 gif · 이번엔 인스타 프리셋만(프레임 안 에셋·텍스트·새그리드 로우 + 하트·저장 아이콘·특수기능 버튼)»
 * ★설계 안 받음(시험 손 ≠ 짓는 손) — 원문 겉 행동만 · 이름을 박지 않는다:
 *   입구 = 보이는 글 /인스타|insta/ 고르기(컴포넌트 추가 메뉴 항목 → 없으면 슬라이드 블럭 오른 패널의 단추·고르개) · 진짜 클릭
 *   아이콘 = 그 요소·조상의 이름 글(data-icon-name · data-layer-name · aria-label · title · alt)에 /heart|하트|like|좋아요/ · /bookmark|save|저장|북마크/
 *   새 그리드 = 칸 안 [data-grid-cell] 칸들(새 그리드 칸 표 · 바탕부터 있는 것)
 * I1 입구 진짜 클릭 = 슬라이드 블럭(프레임 칸 · 칸 2 이상 = 넘길 것) · 오류 0
 * (I2 → P2 로 갈음) 크기 = 현빈 피드백·확정 261223 원문: «프리셋 넣을 때 ① 칸 stack(세로 · 자유 아님) ② 게시물 = 칸 폭 꽉(fill · 절대 자리·offset 0) · 높이 hug ③ 사진 4:5 = 칸 폭 기준 ④ 블럭 높이 = 게시물 높이 + 점 띠 ⑤ 다른 칸·옛 슬라이드 손 0 · 빈 칸에만»
 *   + «인스타그램 프리셋을 사용했을경우에만 자동으로 stack모드로 … 게시물이 슬라이드 칸을 꽉 … 슬라이드 블럭 자체의 폭도 420» · «블럭 폭 바꾸면 따라감» 은 뺌(원문 밖 · 탑-b)
 *   칸 = .sld-track > .sld-cell · stack 판정 = 앱이 읽는 것(지디 판 261223): data-free-layout 없음 · 칸 세로 흐름(block 또는 flex column) · 게시물 position static/relative·offset 0
 *     (이름 표: P1·P4 의 data-cell-layout=free 단언 → 읽히는 키로 · data-cell-layout 은 읽는 곳 0 · 지디 판) · 게시물 = 칸 바로 아래 자식 중 사진을 품은 것 · 사진 = 칸 안 가장 큰 에셋 · 점 띠 = 블럭 안 .sld-dots
 * P1 ①② 칸 자유 표식 0 · 게시물 rect = 칸 rect(자리·폭·높이 ±1) · 게시물 높이 = 제 내용 높이(hug ±1)
 * P2 ③ 사진 폭 = 칸 폭(±1) · 사진 정사각(높이 = 폭 ±1) — 현빈 QA 9503 261223 «처음엔 정사각형으로(420×420 · 앞 4:5 는 걷음)»
 * P3 ④ 블럭 높이 = 게시물 높이 + 점 띠 높이(±1) · 칸·게시물 크기 칸마다 같음
 * P4 저장 → 다시 열기 뒤 크기 같음(±1) · P1~P3 그대로
 * P5 카드(칸·게시물) 폭 420 · 사진 420×420(±1) — 블럭 폭 420 단언 걷음(지시 바뀜 · 지디 원문 QA3 ① «카드 폭 420 + Exclude padding 켬 = 블럭 섹션 패딩까지 꽉»)
 * P9 (현빈 QA ①) 프리셋 뒤 슬라이드 패널 «Exclude padding» 켜짐 · 프리셋 안 건 보통 슬라이드 = 옛 그대로
 * P10 (현빈 QA ②) 게시물 안 구성(머리·사진·단추·글)이 카드(칸) 높이를 꽉 맞춤 — 내용 합 = 카드 높이 ±1 · 넘침 0(어느 자손도 칸 아래로 안 나감 · scrollHeight ≤ 높이) · 빈칸 0
 * 이름 표(현빈 QA 261223): P2 4:5(×1.25) → 정사각 · P5 420×525 → 420×420 · 새 P9·P10 · 블럭 높이 = 게시물 + 점 띠(P3 식)는 그대로(744 숫자 단언 0)
 * P6 ⑤ 옛 보통 슬라이드 A 무변 · B 의 글 든 칸 = 그 글 그대로 · 게시물 0 · freeform 그대로 · B 의 빈 칸에만 게시물
 * P8a~P8d (현빈 답 261223 «가운데 · 왼쪽 캐러셀 둘 다 · 우측 패널에서 고름» — 옛 P8 «첫 칸 게시물 가운데» 갈음 · 이름 표) P8a 가운데 고름 = 둘째 카드 가운데 · P8b 왼쪽 고름 = 첫 카드 왼끝 = 블럭 왼끝 · 보통 슬라이드 무변 · P8c 저장→다시 열기 · P8d 내보내기 PNG 꼴 = 캔버스
 *   (옛 P8 줄:) 인스타 카드(첫 칸 게시물) = 섹션 가로 가운데(±1) · 프리셋 안 건 보통 슬라이드 = 옛 자리·폭 그대로
 * P11~P14 현빈 QA5(바탕 53466bb3d · «늘었다»만 · 견줄 앞 값 = 그 판 실측): P11 ① 카드 간격 > 16 · P12 ③ 캡션 블럭 + 두 줄 넣어도 카드 = 내용 합 ±1 · 사진 420×420 · P13 ④ 카드 안 위·아래 여백 > 10·0 · P14 ⑤ Liked 켬 = 하트 칠 = --ui-ig-like · 끔 = 옛 꼴 · (② 날짜 = 실측만 · 빨 0)
 * P15 (현빈 QA · 지디 값 30) 카드 아래끝 ↔ 점 인디케이터 위끝 = 30 ±1(바탕 bdd53aab0 = 8)
 * P16 (지디 판 ⓒ) 슬라이드 고름 = 우측 패널 «Instagram» 절 Liked·Saved 표준 체크 · 켬 = 하트 색(--ui-ig-like)·저장 채움 · 끔 = 옛 꼴 · 저장→다시 열기
 * P17 (지디 판 · 대조표 결함) 캡션 글 진짜 누름으로 편집 들어감(8 손 안) · 글 침(새 줄) = 카드 높이 따라감 ±1 · 넘침 0
 * P18a~P18c (지디 원문 261224 · 공용 L10a·L10b 이름 맞춤) 인스타 + Left + Exclude 켬 = 첫 카드 +32(다시 열기·끝까지 밀면 마지막 카드 섹션 오른끝·PNG +32) · 지킴: 인스타 아닌 켬 0 · Exclude 끔 32
 * P19a~P19d (지디 원문 261224 재현 · Saved 아이콘 옮겨감) Saved·Liked × 슬라이드·칸 패널 켬→끔 = 아이콘 넷 자리 무변 · 카드 무변 · 그 아이콘 꼴만 · undo 한 번 · 다시 열기 · 끔 = 처음 · PNG 제자리
 * P7K 지킴 — 프리셋 안 넣은 칸 = freeform: 갈래 ㉮ 인스타 아닌 프리셋 있으면 그것 넣은 칸 · ㉯ 늘 = 인스타 넣은 뒤 앞·뒤 보통 슬라이드 칸 (갈래는 #insta P7K 줄에)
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
const RATIO = 1, RATIO_TOL = 0.01;   // 사진 정사각(현빈 QA 261223 · 앞 4:5 걷음) · 1% = 정수 px 반올림 품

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

/* ───────── P · 크기(현빈 피드백 261223) ───────── */
const PX = 1;   // ±1px = 정수 px 반올림 품
const near = (a, b, t = PX) => a !== null && b !== null && Math.abs(a - b) <= t;
const size = (page, id) => page.evaluate((id) => {
  const b = document.getElementById(id); if (!b) return null;
  const R = (e) => e.getBoundingClientRect(), br = R(b);
  const dots = b.querySelector(':scope > .sld-dots'), dr = dots && dots.getClientRects().length ? R(dots) : null;
  const cells = [...b.querySelectorAll(':scope > .sld-track > .sld-cell')];
  const r1 = (v) => Math.round(v * 10) / 10;
  return { bw: r1(br.width), bh: r1(br.height), dotsH: dr ? r1(dr.height) : 0, cells: cells.map((c) => {
    const cr = R(c);
    const photo = [...c.querySelectorAll('.asset-block')].sort((x, y) => R(y).width * R(y).height - R(x).width * R(x).height)[0] || null;
    const post = photo ? [...c.children].find((k) => k.contains(photo)) || null : null;
    const pr = post ? R(post) : null, ar = photo ? R(photo) : null;
    const kids = post ? [...post.children].filter((k) => k.getClientRects().length) : [];
    const cs = post ? getComputedStyle(post) : null;
    const padV = cs ? ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth'].reduce((n, k) => n + (parseFloat(cs[k]) || 0), 0) : 0;
    const hug = kids.length ? Math.max(...kids.map((k) => R(k).bottom)) - Math.min(...kids.map((k) => R(k).top)) + padV : null;
    return { cw: r1(cr.width), ch: r1(cr.height), post: !!post, px: pr ? r1(pr.left - cr.left) : null, py: pr ? r1(pr.top - cr.top) : null, pw: pr ? r1(pr.width) : null, ph: pr ? r1(pr.height) : null,
      hug: hug === null ? null : r1(hug), aw: ar ? r1(ar.width) : null, ah: ar ? r1(ar.height) : null,
      free: [...c.attributes].filter((a) => a.name === 'data-free-layout').map((a) => a.name + '=' + a.value),   // 앱이 읽는 자유 표식만(지디 판 261223 · data-cell-layout 은 읽는 곳 0 → 단언 0)
      pos: post ? getComputedStyle(post).position : null,
      flow: (() => { const cs = getComputedStyle(c); return cs.display === 'block' || cs.display === 'flow-root' || (/flex/.test(cs.display) && /^column/.test(cs.flexDirection)); })() };
  }) };
}, id);
/* 원문 ①②③④ 판정 — 칸마다 · 어긋난 것만 이름으로 */
const sizeBad = (S) => {
  const bad = [];
  if (!S || !S.cells.length) return ['칸 0'];
  S.cells.forEach((c, i) => {
    if (c.free.length) bad.push(`칸${i} 자유 표식 ${c.free.join(',')}`);
    if (!c.flow) bad.push(`칸${i} 세로 흐름 아님`);
    if (c.pos === 'absolute' || c.pos === 'fixed') bad.push(`칸${i} 게시물 자리 ${c.pos}(흐름 배치 아님)`);
    if (!c.post) { bad.push(`칸${i} 게시물 0`); return; }
    if (!near(c.px, 0) || !near(c.py, 0)) bad.push(`칸${i} 게시물 자리 ${c.px},${c.py}`);
    if (!near(c.pw, c.cw)) bad.push(`칸${i} 게시물 폭 ${c.pw} ≠ 칸 ${c.cw}`);
    if (!near(c.ph, c.ch)) bad.push(`칸${i} 게시물 높이 ${c.ph} ≠ 칸 ${c.ch}`);
    if (!near(c.ph, c.hug)) bad.push(`칸${i} 게시물 높이 ${c.ph} ≠ 내용 ${c.hug}(hug)`);
    if (!near(c.aw, c.cw)) bad.push(`칸${i} 사진 폭 ${c.aw} ≠ 칸 ${c.cw}`);
    if (!near(c.ah, c.aw * RATIO)) bad.push(`칸${i} 사진 높이 ${c.ah} ≠ 폭(정사각) ${c.aw === null ? null : c.aw * RATIO}`);
  });
  const c0 = S.cells[0];
  if (c0.post && !near(S.bh, c0.ph + S.dotsH)) bad.push(`블럭 높이 ${S.bh} ≠ 게시물 ${c0.ph} + 점 띠 ${S.dotsH}`);
  S.cells.forEach((c, i) => { if (!near(c.cw, c0.cw) || !near(c.ch, c0.ch)) bad.push(`칸${i} 크기 ${c.cw}×${c.ch} ≠ 칸0 ${c0.cw}×${c0.ch}`); });
  return bad;
};
const pick = (bad, re) => bad.filter((t) => re.test(t));

test('P1 ①② 칸 = stack(자유 표식 0) · 게시물 = 칸 폭 꽉·자리 0 · 높이 = 칸 = 내용(hug)', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page); await raf2(page);
  const S = await size(page, id); console.log('#insta P1', JSON.stringify(S));
  expect(S && S.cells.length > 0, '[전제] 칸 있음').toBe(true);
  expect(pick(sizeBad(S), /자유 표식|게시물 (0|자리|폭|높이)/), `★칸·게시물 ${JSON.stringify(S.cells)}`).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P2 ③ 사진 정사각 = 칸 폭 기준 — 사진 폭 = 칸 폭 · 높이 = 폭 (I2 갈음 · 420×420 는 P5)', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page); await raf2(page);
  const S = await size(page, id);
  expect(S && S.cells.length > 0, '[전제] 칸 있음').toBe(true);
  expect(pick(sizeBad(S), /사진|게시물 0/), `★사진 ${JSON.stringify(S.cells.map((c) => ({ cw: c.cw, aw: c.aw, ah: c.ah })))}`).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P3 ④ 블럭 높이 = 게시물 높이 + 점 띠 · 칸·게시물 크기 칸마다 같음', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page); await raf2(page);
  const S = await size(page, id);
  expect(S && S.cells.length > 0, '[전제] 칸 있음').toBe(true);
  expect(pick(sizeBad(S), /블럭 높이|크기|게시물 (0|높이)/), `★블럭 ${JSON.stringify({ bh: S.bh, dotsH: S.dotsH, cells: S.cells.map((c) => [c.cw, c.ch, c.ph]) })}`).toEqual([]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('P4 저장 → 다시 열기 뒤 = 같은 크기 · ①~④ 그대로', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page); await raf2(page);
  const A = await size(page, id);
  await page.evaluate(async () => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(d); window.clearHistory?.(); });
  await expect.poll(() => page.evaluate((id) => !!document.getElementById(id), id), { message: '[전제] 다시 열기 = 그 블럭 있음' }).toBe(true);
  await raf2(page); await raf2(page);
  const B = await size(page, id); console.log('#insta P4', JSON.stringify({ A, B }));
  const same = (x, y) => x.cells.length === y.cells.length && near(x.bw, y.bw) && near(x.bh, y.bh) && x.cells.every((c, i) => ['cw', 'ch', 'pw', 'ph', 'aw', 'ah'].every((k) => near(c[k], y.cells[i][k])));
  expect({ same: same(A, B), bad: sizeBad(B) }, `★다시 연 뒤 ${JSON.stringify(B)}`).toEqual({ same: true, bad: [] });
  expect(errs, errs.join(' | ')).toEqual([]);
});

const IG_W = 420, IG_H = 420;   // 현빈 확정 261223: 슬라이드 블럭 폭 420 · 칸 420 · 게시물 420 · 사진 정사각 420×420(현빈 QA · 앞 420×525 걷음)
test('P5 카드(칸·게시물) 폭 420 · 사진 420×420 (블럭 폭 단언 0 · 지시 바뀜)', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page); await raf2(page);
  const S = await size(page, id); console.log('#insta P5', JSON.stringify(S));
  expect(S && S.cells.length > 0, '[전제] 칸 있음').toBe(true);
  /* 지시 바뀜(지디 원문 QA3 ① · 탑-b 261223): 블럭 폭 420 단언 걷음 — 블럭 = Exclude padding 켬으로 섹션 패딩까지 꽉(P9) · 420 = 카드(칸·게시물) */
  expect({ cells: S.cells.map((c) => near(c.cw, IG_W) && near(c.pw, IG_W) && near(c.aw, IG_W) && near(c.ah, IG_H)) },
    `★카드 420 · 사진 420×420 ${JSON.stringify({ bw: S.bw, cells: S.cells.map((c) => [c.cw, c.pw, c.aw, c.ah]) })}`).toEqual({ cells: S.cells.map(() => true) });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 보통 슬라이드 블럭 하나 — 추가 메뉴 Slides 진짜 클릭 */
async function addPlainSlide(page) {
  const before = await page.evaluate(() => document.querySelectorAll('#canvas .slide-block').length);
  await page.click('#fp-component-dropdown .fp-dropdown-trigger'); await raf2(page);
  await page.locator('#fp-add-slide').click(); await raf2(page);
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('#canvas .slide-block').length), { message: '[전제] Slides 추가 = +1' }).toBe(before + 1);
  return page.evaluate(() => [...document.querySelectorAll('#canvas .slide-block')].pop().id);
}
/* 자리 잼은 그 블럭 레이아웃 px(offset* · 배율 무관)가 두 장면 연달아 같을 때(넣은 직후 배치가 덜 앉음 · 0e4a8740f 실측 793→796) */
async function settle(page, id) { let a = null; for (let i = 0; i < 30; i++) { const b = await page.evaluate((id) => { const e = document.getElementById(id); return e ? [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight] : null; }, id); if (a && JSON.stringify(a) === JSON.stringify(b)) return; a = b; await raf2(page); } }
const snap = async (page, id) => { await settle(page, id); return snap0(page, id); };
const snap0 = (page, id) => page.evaluate((id) => {
  const b = document.getElementById(id); if (!b) return null;
  const at = (e) => [...e.attributes].filter((a) => a.name !== 'class').map((a) => a.name + '=' + a.value).sort().join(' ');
  const r = (e) => { const x = e.getBoundingClientRect(); return [Math.round(x.width), Math.round(x.height)]; };
  return { at: at(b), r: r(b), cells: [...b.querySelectorAll(':scope > .sld-track > .sld-cell')].map((c) => ({ at: at(c), r: r(c), html: [...c.querySelectorAll('.text-block, .asset-block, .frame-block')].map((e) => `${e.className.split(' ')[0]}#${e.id}${e.matches('.text-block') ? ':' + e.textContent.trim() : ''}`).join('|') })) };   // 블럭 꼴 서명(id·글) — innerHTML 은 고름 꾸밈이 섞여 거짓 빨(지혜맥 진단 5)
}, id);

test('P6 ⑤ 옛 슬라이드 손 0 · 글 든 칸 손 0(freeform 그대로) · 빈 칸에만 게시물', async ({ page }) => {
  const errs = await scene(page);
  const a = await addPlainSlide(page);
  const A0 = await snap(page, a);
  const b = await addPlainSlide(page);
  /* [전제] B 의 둘째 칸에 글 하나(칸 = 넣을 프레임 · 앱 추가 함수 · 사람 손 대신 차림) */
  const txt = await page.evaluate((b) => { const c = document.querySelectorAll(`#${b} > .sld-track > .sld-cell`)[1]; if (!c) return null; window._activeFrame = c; window.addTextBlock?.('body'); const t = c.querySelector('.text-block'); return t ? t.textContent.trim() : null; }, b);
  expect(txt !== null, '[전제] B 둘째 칸에 글 있음').toBe(true);
  const B0 = await snap(page, b);
  /* B 고름(진짜 클릭 · 이미 골랐으면 그대로) → 오른 패널 입구 */
  if (!(await page.evaluate((b) => document.getElementById(b).classList.contains('selected'), b))) {
    const r = await page.locator(`#${b} > .sld-track`).boundingBox(); await page.mouse.click(r.x + 20, r.y + 20);
  }
  await expect.poll(() => page.evaluate((b) => document.getElementById(b).classList.contains('selected'), b), { message: '[전제] B 고름' }).toBe(true);
  const hit = await visBtn(page, '#panel-right', ENTRY_RE);
  expect(hit, '★B 패널에 인스타 프리셋 입구 없음').not.toBeNull();
  if (hit.select !== undefined) await page.locator('[data-insta-probe="sel"]').selectOption(hit.select);
  else await page.click('#panel-right [data-insta-probe="1"]');
  await expect.poll(async () => (await size(page, b))?.cells.some((c) => c.post), { message: '[전제] 프리셋 들어감(어느 칸이든 게시물)' }).toBe(true);
  await raf2(page);
  const S = await size(page, b), A1 = await snap(page, a), B1 = await snap(page, b);
  const out = { oldSame: JSON.stringify(A1) === JSON.stringify(A0), textCellKept: !!B1.cells[1] && B1.cells[1].html === B0.cells[1].html && !S.cells[1].post,
    emptyGot: S.cells.every((c, i) => i === 1 || c.post), cells: S.cells.length === B0.cells.length, textCellFree: !!S.cells[1] && S.cells[1].free.length > 0 };
  console.log('#insta P6', JSON.stringify({ out, n0: B0.cells.length, n1: S.cells.length }));
  expect(out, `★⑤ ${JSON.stringify({ A0: A0.at, A1: A1.at, cell1: [B0.cells[1]?.html.length, B1.cells[1]?.html.length] })}`).toEqual({ oldSame: true, textCellKept: true, emptyGot: true, cells: true, textCellFree: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 손으로 만든 칸·다른 프리셋 = freeform 그대로(현빈 확정 «인스타그램 프리셋을 사용했을경우에만» stack) */
const freeOf = (page, id) => page.evaluate((id) => [...document.querySelectorAll(`#${id} > .sld-track > .sld-cell`)].map((c) => [...c.attributes].some((a) => /free/i.test(a.name) || /^free$/i.test(a.value))), id);
test('P7K 지킴 — 보통 슬라이드 칸 · 인스타 아닌 프리셋(하나 이상) 넣은 칸 = freeform 그대로', async ({ page }) => {
  const errs = await scene(page);
  const a = await addPlainSlide(page);
  const plain = await freeOf(page, a);
  expect(plain.length > 0 && plain.every(Boolean), `★손으로 만든 칸 freeform ${JSON.stringify(plain)}`).toBe(true);
  /* 다른 프리셋 = 인스타 입구가 든 고르개의 다른 값(빈 값 뺌) */
  const opts = await page.evaluate((src) => {
    const re = new RegExp(src, 'i'), vis = (e) => e.getClientRects().length > 0;
    const s = [...document.querySelectorAll('#panel-right select')].find((x) => vis(x) && [...x.options].some((o) => re.test(o.textContent || '')));
    if (!s) return null; s.dataset.presetProbe = '1';
    return [...s.options].filter((o) => o.value && !re.test(o.textContent || '')).map((o) => o.value);
  }, ENTRY_RE.source);
  expect(opts !== null, '[전제] 슬라이드 패널 Preset 고르개(인스타 든 것) 보임').toBe(true);
  const got = {};
  if (opts.length) {   // 갈래 ㉮ 다른 프리셋 있음 → 그 프리셋 넣은 칸 freeform
    for (const v of opts.slice(0, 3)) {
      const b = await addPlainSlide(page);
      await expect.poll(() => page.evaluate((b) => document.getElementById(b).classList.contains('selected'), b), { message: '[전제] 새 블럭 고름' }).toBe(true);
      await page.evaluate((src) => { const re = new RegExp(src, 'i'); const s = [...document.querySelectorAll('#panel-right select')].find((x) => x.getClientRects().length && [...x.options].some((o) => re.test(o.textContent || ''))); if (s) s.dataset.presetProbe = '1'; }, ENTRY_RE.source);
      await page.locator('#panel-right select[data-preset-probe="1"]').selectOption(v); await raf2(page); await raf2(page);
      got['preset:' + v] = await freeOf(page, b);
    }
  }
  /* 갈래 ㉯(다른 프리셋 0 · 탑-b 덧 261223) 및 늘: 인스타 넣은 뒤에도 프리셋 안 넣은 보통 슬라이드 칸 = freeform — 앞 블럭 A · 뒤에 새로 만든 C (같은 블럭 다른 칸 = P6 의 글 든 칸) */
  await makeInsta(page); await raf2(page);
  got['plainBefore'] = await freeOf(page, a);
  const c = await addPlainSlide(page);
  got['plainAfter'] = await freeOf(page, c);
  console.log('#insta P7K 갈래', opts.length ? '㉮ 다른 프리셋 ' + opts.length + ' + ㉯' : '㉯ 다른 프리셋 0 → 보통 칸만', JSON.stringify(got));
  expect(Object.values(got).every((f) => f.length > 0 && f.every(Boolean)), `★프리셋 아닌 칸 freeform ${JSON.stringify(got)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* P8a~P8d 현빈 답(지디 원문 261223) «가운데 · 왼쪽 캐러셀 둘 다 넣고 우측 패널에서 고름» — 옛 P8(첫 칸 게시물 가운데 단언)은 이 넷으로 갈음(이름 표)
 *   고르는 칸 = 우측 패널 줄 글 «레이아웃 | Layout mode» select 안 option 글(가운데 = /center|가운데/ · 왼쪽 = /left|왼쪽/ — «기본» 은 왼쪽으로 안 받음 · 탑-b 판 261223: 현빈이 못 찾은 결함 · 공용 가지가 Left carousel 로) 또는 단추 — id 안 박음
 *   이름 표(탑-b 판 261223): P8a 고르개 찾기 = 사람 글 «레이아웃|Layout mode» 로 고침(옵션 «가운데 캐러셀» 있으니 초) · P8b~d 는 인스타 가지에서 정직한 빨(공용 가지 merge 뒤 초)
 *   가운데 = 지금 꼴(53466bb3d): 둘째 카드(칸 1) 가운데 = 섹션 가운데 · 왼쪽 = 첫 카드 왼끝 = 블럭(트랙) 왼끝 */
async function pickCarousel(page, id, mode) {
  await selectSlide(page, id);
  const re = mode === 'left' ? 'left|왼쪽' : 'center|centre|가운데';
  for (const t of ['design', 'component']) {
    const tab = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${t}"]`); if (await tab.count()) { await tab.click(); await raf2(page); }
    const got = await page.evaluate((src) => {
      const re = new RegExp(`^\\s*(${src})`, 'i'), vis = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
      /* 고르개 = 사람이 보는 줄 글 «레이아웃 | Layout mode» 인 select(탑-b 판 261223 · id 안 박음) → 그 안에서 고를 꼴의 option 글 · 왼쪽 꼴 글은 /left|왼쪽/ 만(«기본» 은 왼쪽으로 안 읽음 = 현빈 못 찾은 결함 · 공용 가지가 «Left carousel» 로 바꿈) */
      for (const sel of document.querySelectorAll('#panel-right select')) { if (!vis(sel)) continue; const lab = ((sel.closest('.prop-row')?.querySelector('.prop-label, label')?.textContent || '') + ' ' + (sel.getAttribute('aria-label') || '')).trim(); if (!/레이아웃|layout\s*mode/i.test(lab)) continue; const o = [...sel.options].find((x) => re.test(x.textContent.trim())); if (o) { sel.dataset.instaCarousel = 'sel'; return { kind: 'select', v: o.value }; } }
      for (const sel of document.querySelectorAll('#panel-right select')) { if (!vis(sel)) continue; const opts = [...sel.options]; if (opts.some((o) => /center|가운데/i.test(o.textContent)) && opts.some((o) => /left|왼쪽/i.test(o.textContent))) { const o = opts.find((x) => re.test(x.textContent.trim())); if (o) { sel.dataset.instaCarousel = 'sel'; return { kind: 'select', v: o.value }; } } }
      for (const b of document.querySelectorAll('#panel-right button, #panel-right [role="radio"]')) { if (!vis(b)) continue; const t = ((b.textContent || '') + ' ' + (b.title || '') + ' ' + (b.getAttribute('aria-label') || '')).trim(); if (re.test(t) && /carousel|캐러셀|슬라이드|정렬|align|layout/i.test((b.closest('.prop-row, .prop-section')?.textContent || ''))) { b.dataset.instaCarousel = 'btn'; return { kind: 'btn' }; } }
      return null;
    }, re);
    if (got) { if (got.kind === 'select') await page.locator('[data-insta-carousel="sel"]').selectOption(got.v); else await page.click('[data-insta-carousel="btn"]'); await raf2(page); await settle(page, id); return true; }
  }
  return false;
}
const cardsRel = (page, id) => page.evaluate((id) => { const b = document.getElementById(id), sec = b.closest('.section-block'), R = (e) => e.getBoundingClientRect(), sl = R(sec).left, tl = R(b.querySelector(':scope > .sld-track')).left;
  return { secCx: Math.round(R(sec).width / 2 * 10) / 10, trackL: Math.round((R(b).left - sl) * 10) / 10, cards: [...b.querySelectorAll(':scope > .sld-track > .sld-cell')].map((c) => { const post = [...c.children].find((k) => k.querySelector('.asset-block')) || c; const r = R(post); return { l: Math.round((r.left - sl) * 10) / 10, cx: Math.round((r.left + r.width / 2 - sl) * 10) / 10, w: Math.round(r.width) }; }) }; }, id);
test('P8a 우측 패널 «가운데» 캐러셀 고름 = 둘째 카드 가운데 = 섹션 가운데(±1)', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page); await raf2(page); await settle(page, id);
  expect(await pickCarousel(page, id, 'center'), '★우측 패널에 «가운데» 캐러셀 고를 거리 없음').toBe(true);
  const g = await cardsRel(page, id); console.log('#insta P8a', JSON.stringify(g));
  expect(g.cards.length >= 2 && Math.abs(g.cards[1].cx - g.secCx) <= 1, `★가운데 꼴 ${JSON.stringify(g)}`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('P8b 우측 패널 «왼쪽» 캐러셀 고름 = 첫 카드 왼끝 = 섹션 왼끝 + 32(±1 · 지디 32 판) · 프리셋 안 건 보통 슬라이드 무변', async ({ page }) => {
  const errs = await scene(page);
  const a = await addPlainSlide(page); await settle(page, a);
  const A0 = await page.evaluate((a) => { const e = document.getElementById(a); return [e.offsetLeft, e.offsetWidth]; }, a);
  const { id } = await makeInsta(page); await raf2(page); await settle(page, id);
  expect(await pickCarousel(page, id, 'left'), '★우측 패널에 «왼쪽» 캐러셀 고를 거리 없음').toBe(true);
  const g = await cardsRel(page, id); console.log('#insta P8b', JSON.stringify(g));
  await settle(page, a);
  const A1 = await page.evaluate((a) => { const e = document.getElementById(a); return [e.offsetLeft, e.offsetWidth]; }, a);
  /* ★기대 바뀜(지디 원문 261224 «인스타 프리셋 + Left carousel + Exclude 켬 = 첫 카드 32 안» · P18a 와 같은 자 · 이름 표: P8b 첫 카드 = 블럭 왼끝 → 섹션 왼끝 + 32) — 인스타 프리셋은 Exclude 켬으로 넣음(P9) */
  expect({ left: g.cards.length > 0 && Math.abs(g.cards[0].l - 32) <= 1, plain: JSON.stringify(A0) === JSON.stringify(A1) }, `★왼쪽 꼴 첫 카드 섹션 +32 ${JSON.stringify({ g, A0, A1 })}`).toEqual({ left: true, plain: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('P8c 고른 캐러셀 꼴(왼쪽) = 저장 → 다시 열기 뒤 그대로', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page); await raf2(page); await settle(page, id);
  expect(await pickCarousel(page, id, 'left'), '★우측 패널에 «왼쪽» 캐러셀 고를 거리 없음').toBe(true);
  const g0 = await cardsRel(page, id);
  await page.evaluate(async () => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(d); window.clearHistory?.(); });
  await expect.poll(() => page.evaluate((id) => !!document.getElementById(id), id), { message: '[전제] 다시 연 문서에 그 블럭' }).toBe(true);
  await settle(page, id);
  const g1 = await cardsRel(page, id); console.log('#insta P8c', JSON.stringify({ g0, g1 }));
  expect(g1.cards.map((c) => c.l), '★다시 연 뒤 카드 자리').toEqual(g0.cards.map((c) => c.l));
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('P8d 내보내기 PNG 꼴 = 캔버스 꼴(가운데·왼쪽 둘 다 · 보이는 카드 왼끝 ±2)', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page); await raf2(page); await settle(page, id);
  await page.evaluate((id) => { document.getElementById(id).closest('.section-block').style.background = 'rgb(30, 30, 30)'; }, id);   // [전제] 섹션을 어둡게 = 흰 카드 가장자리를 PNG 에서 찾기 쉽게
  const out = {};
  for (const mode of ['center', 'left']) {
    expect(await pickCarousel(page, id, mode), `★우측 패널에 «${mode}» 캐러셀 고를 거리 없음`).toBe(true);
    await page.evaluate(() => window.deselectAll?.()); await raf2(page);
    const g = await cardsRel(page, id);
    const png = await page.evaluate(async (id) => {
      const b = document.getElementById(id), sec = b.closest('.section-block'), R = (e) => e.getBoundingClientRect();
      const c = b.querySelector(':scope > .sld-track > .sld-cell'), head = [...c.querySelectorAll('.text-block')][0] || c;
      const yRel = (R(head).top + R(head).height * 0.2 - R(sec).top) / R(sec).height;
      const url = await window.exportSection(sec, 'png', 860, { returnDataUrl: true });
      const img = new Image(); await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = typeof url === 'string' ? url : url?.dataUrl; });
      const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const x = cv.getContext('2d'); x.drawImage(img, 0, 0);
      const y = Math.round(yRel * (img.height - 1)), d = x.getImageData(0, y, img.width, 1).data, k = img.width / R(sec).width;
      const starts = []; let inW = false; for (let i = 0; i < img.width; i++) { const w = d[i * 4] > 200 && d[i * 4 + 1] > 200 && d[i * 4 + 2] > 200; if (w && !inW) starts.push(Math.round(i / k * 10) / 10); inW = w; }
      return { w: img.width, k, y, starts: starts.slice(0, 4) };
    }, id);
    const want = g.cards.map((c) => Math.max(0, c.l)).filter((v) => v < g.secCx * 2).slice(0, 2);
    out[mode] = { want, got: png.starts.slice(0, want.length), png };
  }
  console.log('#insta P8d', JSON.stringify(out));
  const ok = (m) => out[m].want.length > 0 && out[m].want.every((v, i) => out[m].got[i] !== undefined && Math.abs(out[m].got[i] - v) <= 2);
  expect({ center: ok('center'), left: ok('left') }, `★PNG ≠ 캔버스 ${JSON.stringify(out)}`).toEqual({ center: true, left: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* P9 현빈 QA ① «Exclude padding 기본 켜고 넣기(프리셋 걸 때만)» — 슬라이드 패널에서 사람이 보는 그 칸(줄 글 «Exclude padding» 의 체크) */
const excludePad = (page) => page.evaluate(() => {
  const vis = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
  for (const inp of document.querySelectorAll('#panel-right input[type="checkbox"]')) {
    if (!vis(inp)) continue;
    const row = inp.closest('.prop-row, label, .prop-section');
    if (row && /exclude\s*padding/i.test(row.textContent || '')) return inp.checked;
  }
  return null;
});
async function selectSlide(page, id) {
  await page.evaluate(() => window.deselectAll?.()); await raf2(page);
  const r = await page.locator(`#${id}`).boundingBox();   // 블럭 가운데 누름 — 가운데 캐러셀 꼴(53466bb3d)에선 트랙 왼끝이 섹션 밖(x 104)이라 왼위 모서리 누름이 빗나감
  await page.mouse.click(r.x + r.width / 2, r.y + 20); await raf2(page);
  await expect.poll(() => page.evaluate((id) => document.getElementById(id).classList.contains('selected'), id), { message: '[전제] 슬라이드 고름' }).toBe(true);
  const d = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="design"]');
  if (await d.count()) { await d.click(); await raf2(page); }
}
test('P9 인스타 프리셋 뒤 슬라이드 «Exclude padding» 켜짐 · 프리셋 안 건 보통 슬라이드 = 옛 그대로', async ({ page }) => {
  const errs = await scene(page);
  const a = await addPlainSlide(page);
  await selectSlide(page, a);
  const plain0 = await excludePad(page);
  expect(plain0, '[전제] 슬라이드 패널 «Exclude padding» 칸 보임').not.toBeNull();
  const { id } = await makeInsta(page); await raf2(page);
  await selectSlide(page, id);
  const insta = await excludePad(page);
  await selectSlide(page, a);
  const plain1 = await excludePad(page);
  console.log('#insta P9', JSON.stringify({ plain0, insta, plain1 }));
  expect({ insta, plainSame: plain1 === plain0 }, '★Exclude padding').toEqual({ insta: true, plainSame: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* P10 현빈 QA ② «안 구성을 보고 맞춤 · 넘침·빈칸 0» — 게시물 자식 내용 합 = 카드(칸) 높이 · 어느 자손도 칸 밖 0 · scrollHeight ≤ 높이 */
test('P10 게시물 안 구성 = 카드 높이 꽉 맞춤(내용 합 ±1 · 넘침 0 · 빈칸 0)', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page); await raf2(page); await settle(page, id);
  const fit = await page.evaluate((id) => [...document.querySelectorAll(`#${id} > .sld-track > .sld-cell`)].map((c) => {
    const ch = c.offsetHeight, post = [...c.children].find((k) => k.querySelector('.asset-block'));
    if (!post) return { post: false };
    const kids = [...post.children].filter((k) => k.offsetParent !== null || k.getClientRects().length);
    const cs = getComputedStyle(post), pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0) + (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
    const gap = parseFloat(cs.rowGap) || 0;
    const sum = kids.reduce((n, k) => n + k.offsetHeight + (parseFloat(getComputedStyle(k).marginTop) || 0) + (parseFloat(getComputedStyle(k).marginBottom) || 0), 0) + pad + gap * Math.max(0, kids.length - 1);
    const over = c.scrollHeight - c.clientHeight;
    const cb = c.getBoundingClientRect().bottom, deep = Math.max(...[...c.querySelectorAll('*')].filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect().bottom)) - cb;
    return { post: true, ch, sum: Math.round(sum * 10) / 10, over, deep: Math.round(deep * 10) / 10 };
  }), id);
  console.log('#insta P10', JSON.stringify(fit));
  expect(fit.length > 0 && fit.every((f) => f.post), '[전제] 칸마다 게시물').toBe(true);
  expect(fit.map((f) => ({ fill: Math.abs(f.sum - f.ch) <= 1, over: f.over <= 1, deep: f.deep <= 1 })), `★카드 맞춤 ${JSON.stringify(fit)}`).toEqual(fit.map(() => ({ fill: true, over: true, deep: true })));
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── 현빈 QA5(9503 · 원문 그대로 · 탑-b 261223 · 바탕 53466bb3d) — 값 크기는 단언 0 · «늘었다»만(견줄 앞 값 = 53466bb3d 실측 · 값은 짓는 손 근거) ── */
const QA5_BASE = { gap: 16, padTop: 10, padBot: 0 };   // 53466bb3d 지혜맥 실측 261223: 카드 사이 16 · 카드 안 위 여백 10(머리 그리드 안쪽) · 아래 0
const cardGeo = (page, id) => page.evaluate((id) => {
  const R = (e) => e.getBoundingClientRect(), cells = [...document.querySelectorAll(`#${id} > .sld-track > .sld-cell`)];
  return { gaps: cells.slice(1).map((c, i) => Math.round((R(c).left - R(cells[i]).right) * 10) / 10), cards: cells.map((c) => {
    const post = [...c.children].find((k) => k.querySelector('.asset-block')); if (!post) return null;
    const kids = [...post.children].filter((k) => k.getClientRects().length), pr = R(post), f = kids[0], l = kids.at(-1);
    const top = (R(f).top - pr.top) + (parseFloat(getComputedStyle(f).paddingTop) || 0);   // 게시물 안쪽(제 padding 은 첫 자식 자리에 이미 듦) + 첫 줄 제 위 안쪽
    const bot = (pr.bottom - R(l).bottom) + (parseFloat(getComputedStyle(l).paddingBottom) || 0);
    return { padTop: Math.round(top * 10) / 10, padBot: Math.round(bot * 10) / 10 };
  }) };
}, id);
test('P11 QA5 ① 카드끼리 간격 > 앞 값(16)', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page); await raf2(page); await settle(page, id);
  const g = await cardGeo(page, id); console.log('#insta P11', JSON.stringify(g));
  expect(g.gaps.length > 0, '[전제] 카드 둘 이상').toBe(true);
  expect(g.gaps.every((x) => x > QA5_BASE.gap), `★카드 간격 ${JSON.stringify(g.gaps)} — ${QA5_BASE.gap} 보다 넓어야`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('P12 QA5 ③ 캡션 글 블럭 있음 · 두 줄 넣으면 카드 높이 = 내용 합 ±1 · 넘침 0 · 사진 420×420 그대로', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page); await raf2(page); await settle(page, id);
  const cap = await page.evaluate((id) => {
    const c = document.querySelector(`#${id} > .sld-track > .sld-cell`), R = (e) => e.getBoundingClientRect();
    const photo = [...c.querySelectorAll('.asset-block')].sort((x, y) => R(y).width * R(y).height - R(x).width * R(x).height)[0];
    const below = [...c.querySelectorAll('.text-block')].filter((t) => R(t).top >= R(photo).bottom - 1 && !/좋아요|like/i.test(t.textContent));
    const t = below.at(-1); if (!t) return null; t.dataset.instaCap = '1';
    (t.querySelector('[contenteditable]') || t.querySelector('.tb-body') || t).innerHTML = 'username 첫째 줄 캡션 글귀<br>둘째 줄 캡션 글귀';   // [전제] 캡션 두 줄(사람 입력 대신 차림)
    return t.textContent.trim();
  }, id);
  expect(cap, '★카드 안 사진 아래 캡션 글 블럭 없음').not.toBeNull();
  await raf2(page); await settle(page, id);
  const fit = await page.evaluate((id) => {
    const c = document.querySelector(`#${id} > .sld-track > .sld-cell`), R = (e) => e.getBoundingClientRect();
    const post = [...c.children].find((k) => k.querySelector('.asset-block')), kids = [...post.children].filter((k) => k.getClientRects().length);
    const cs = getComputedStyle(post), pad = ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth'].reduce((n, k) => n + (parseFloat(cs[k]) || 0), 0);
    const sum = kids.reduce((n, k) => n + k.offsetHeight + (parseFloat(getComputedStyle(k).marginTop) || 0) + (parseFloat(getComputedStyle(k).marginBottom) || 0), 0) + pad + (parseFloat(cs.rowGap) || 0) * Math.max(0, kids.length - 1);
    const photo = [...c.querySelectorAll('.asset-block')].sort((x, y) => R(y).width * R(y).height - R(x).width * R(x).height)[0];
    const cb = R(c).bottom, deep = Math.max(...[...c.querySelectorAll('*')].filter((e) => e.getClientRects().length).map((e) => R(e).bottom)) - cb;
    return { ch: c.offsetHeight, sum: Math.round(sum), over: c.scrollHeight - c.clientHeight, deep: Math.round(deep * 10) / 10, aw: Math.round(R(photo).width), ah: Math.round(R(photo).height), capLines: Math.round(R(document.querySelector('[data-insta-cap="1"]')).height) };
  }, id);
  console.log('#insta P12', JSON.stringify({ cap, fit }));
  expect({ fill: Math.abs(fit.sum - fit.ch) <= 1, over: fit.over <= 1, deep: fit.deep <= 1, photo: near(fit.aw, 420) && near(fit.ah, 420) }, `★캡션 두 줄 ${JSON.stringify(fit)}`).toEqual({ fill: true, over: true, deep: true, photo: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('P13 QA5 ④ 카드 안 위·아래 여백 > 앞 값(위 10 · 아래 0)', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page); await raf2(page); await settle(page, id);
  const g = await cardGeo(page, id); console.log('#insta P13', JSON.stringify(g));
  expect(g.cards.length > 0 && g.cards.every(Boolean), '[전제] 카드마다 게시물').toBe(true);
  expect(g.cards.map((c) => ({ top: c.padTop > QA5_BASE.padTop, bot: c.padBot > QA5_BASE.padBot })), `★위·아래 여백 ${JSON.stringify(g.cards)}`).toEqual(g.cards.map(() => ({ top: true, bot: true })));
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('P14 QA5 ⑤ 우측 패널 Liked 켬 → 그 하트 칠 = 토큰 --ui-ig-like 값 · 끔 → 옛 꼴', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page);
  const S0 = await iconLook(page, id);
  const p = await pickIcon(page, id, HEART_RE.source);
  expect(p.found && p.picked, '[전제] 하트 아이콘 고름').toBe(true);
  await openComponentTab(page);
  const chk = await findFxCheck(page);
  expect(chk, '★우측 패널 하트 켜기 칸(Liked) 없음').not.toBeNull();
  await page.click('[data-insta-probe="chk"]'); await raf2(page);
  const tok = await page.evaluate(() => { const v = getComputedStyle(document.documentElement).getPropertyValue('--ui-ig-like').trim(); const e = document.createElement('span'); e.style.color = v; document.body.appendChild(e); const c = getComputedStyle(e).color; e.remove(); return { v, c }; });
  const S1 = await iconLook(page, id);
  const lit = S1.filter((x, i) => HEART_RE.test(x.name) && JSON.stringify(x) !== JSON.stringify(S0[i]));
  expect(await findFxCheck(page), '[전제] 켠 뒤 패널이 다시 그려져도 Liked 칸 다시 찾음').not.toBeNull();   // 켬 = 패널 다시 그림 → 앞 표식 사라짐
  await page.click('[data-insta-probe="chk"]'); await raf2(page);
  const S2 = await iconLook(page, id);
  console.log('#insta P14', JSON.stringify({ tok, lit: lit.map((x) => [x.name, x.paint]) }));
  expect({ tok: !!tok.v, one: lit.length >= 1, color: lit.length >= 1 && lit.every((x) => x.paint.split(',')[0].trim() === tok.c || x.paint.replace(/\s/g, '').includes(tok.c.replace(/\s/g, ''))), off: JSON.stringify(S2) === JSON.stringify(S0) },
    `★하트 색 온오프 ${JSON.stringify({ tok, lit, S2eq: JSON.stringify(S2) === JSON.stringify(S0) })}`).toEqual({ tok: true, one: true, color: true, off: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* P15 현빈 QA(지디 원문 · 탑-b 261223) «칸↔점 갭(카드와 점 인디케이터 사이) 지금 8은 너무 적다 → 30 내외» · 지디 값 = 30 고정
 *   잼 = 카드(첫 칸 게시물) 아래끝 ↔ 점 띠 안 «보이는 점» 위끝 · 30 ±1 · 바탕 bdd53aab0 실측 8 */
const DOT_GAP = 30;
test('P15 카드 아래끝 ↔ 점 인디케이터 위끝 = 30(±1)', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page); await raf2(page); await settle(page, id);
  const g = await page.evaluate((id) => {
    const b = document.getElementById(id), R = (e) => e.getBoundingClientRect();
    const c = b.querySelector(':scope > .sld-track > .sld-cell'), post = c && [...c.children].find((k) => k.querySelector('.asset-block'));
    const dots = [...(b.querySelector(':scope > .sld-dots')?.children || [])].filter((d) => d.getClientRects().length && R(d).height > 0);
    if (!post || !dots.length) return { post: !!post, dots: dots.length };
    const top = Math.min(...dots.map((d) => R(d).top));
    return { post: true, dots: dots.length, cardBottom: Math.round(R(post).bottom * 10) / 10, dotTop: Math.round(top * 10) / 10, gap: Math.round((top - R(post).bottom) * 10) / 10 };
  }, id);
  console.log('#insta P15', JSON.stringify(g));
  expect(g.post && g.dots > 0, `[전제] 카드·점 있음 ${JSON.stringify(g)}`).toBe(true);
  expect(Math.abs(g.gap - DOT_GAP) <= 1, `★카드↔점 갭 ${g.gap} ≠ ${DOT_GAP}(±1)`).toBe(true);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* P16 지디 판 ⓒ(현빈 «하트 켜고 끄기가 우측 패널에 안 보임») — 슬라이드(블럭) 고르면 우측 패널에 «Instagram» 절 · 표준 체크 Liked·Saved(아이콘 따로 안 고름)
 *   켬 → 하트 칠 = --ui-ig-like · 저장 아이콘 채움(이름 outline → 채운 이름) · 끔 → 옛 꼴 · 저장 → 다시 열기 그대로 */
const igChecks = (page) => page.evaluate(() => {
  const vis = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
  const sec = [...document.querySelectorAll('#panel-right .prop-section')].find((x) => vis(x) && /^\s*instagram/i.test((x.querySelector('.prop-section-title, .prop-section-header, h4')?.textContent || '')));
  if (!sec) return null;
  const out = {};
  for (const [k, re] of [['liked', /liked/i], ['saved', /saved/i]]) {
    const lab = [...sec.querySelectorAll('label, .prop-row')].find((l) => vis(l) && re.test(l.textContent || ''));
    const i = lab && (lab.querySelector('input[type="checkbox"]') || (lab.htmlFor && document.getElementById(lab.htmlFor)));
    if (i && vis(i)) { i.dataset.igChk = k; out[k] = i.checked; }
  }
  return out;
});
const igIcons = (page, id) => page.evaluate((id) => { return [...document.querySelectorAll(`#${id} > .sld-track > .sld-cell [data-icon-name]`)].filter((e) => /favorite|heart|bookmark/i.test(e.getAttribute('data-icon-name'))).map((e) => [e.getAttribute('data-icon-name'), getComputedStyle(e).color]); }, id);   // 카드 모두(가운데 캐러셀은 가운데 카드가 지금 카드)
test('P16 슬라이드 고름 = 우측 패널 «Instagram» 절 Liked·Saved 표준 체크 · 켬 = 하트 색·저장 채움 · 끔 = 옛 꼴 · 저장→다시 열기', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page); await raf2(page); await settle(page, id);
  const I0 = await igIcons(page, id);
  await selectSlide(page, id);
  let ch = null;
  for (const t of ['design', 'component']) { const tab = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${t}"]`); if (await tab.count()) { await tab.click(); await raf2(page); } ch = await igChecks(page); if (ch && 'liked' in ch && 'saved' in ch) break; }
  expect(ch, '★슬라이드 고름 = 우측 패널 «Instagram» 절 없음').not.toBeNull();
  expect({ liked: 'liked' in ch, saved: 'saved' in ch }, `★Instagram 절 체크 ${JSON.stringify(ch)}`).toEqual({ liked: true, saved: true });
  const tok = await page.evaluate(() => { const v = getComputedStyle(document.documentElement).getPropertyValue('--ui-ig-like').trim(); const e = document.createElement('span'); e.style.color = v; document.body.appendChild(e); const c = getComputedStyle(e).color; e.remove(); return c; });
  await page.click('[data-ig-chk="liked"]'); await raf2(page); await igChecks(page);
  await page.click('[data-ig-chk="saved"]'); await raf2(page);
  const I1 = await igIcons(page, id);
  const heartOn = I1.some(([n, c]) => /favorite|heart/i.test(n) && !/outline|border/i.test(n) && c === tok);
  const saveOn = I1.some(([n]) => /bookmark/i.test(n) && !/outline|border/i.test(n));
  await page.evaluate(async () => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(d); window.clearHistory?.(); });
  await expect.poll(() => page.evaluate((id) => !!document.getElementById(id), id), { message: '[전제] 다시 연 문서에 그 블럭' }).toBe(true);
  const I2 = await igIcons(page, id);
  await selectSlide(page, id);
  for (const t of ['design', 'component']) { const tab = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${t}"]`); if (await tab.count()) { await tab.click(); await raf2(page); } ch = await igChecks(page); if (ch && 'liked' in ch) break; }
  await page.click('[data-ig-chk="liked"]'); await raf2(page); await igChecks(page);
  await page.click('[data-ig-chk="saved"]'); await raf2(page);
  const I3 = await igIcons(page, id);
  console.log('#insta P16', JSON.stringify({ I0, I1, I2, I3, tok }));
  expect({ heartOn, saveOn, reopen: JSON.stringify(I2) === JSON.stringify(I1), off: JSON.stringify(I3) === JSON.stringify(I0) }, '★하트·저장 켜고 끄기').toEqual({ heartOn: true, saveOn: true, reopen: true, off: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* P17 지디 판(대조표 · 캡션 손 입력 = 결함) — 실앱처럼 캡션 글 진짜 누름(펼침 두 번 누름 · 파고듦 · 글 두 번 누름)으로 편집 들어감 → 글 침(Enter 로 새 줄) → 카드 높이 = 내용 합(±1) · 넘침 0 · 친 글 들어감
 *   누름 셈 = 사람 손(두 번 누름 2 · 누름 1) · 8 손 안에 편집 못 들어가면 빨 */
test('P17 캡션 글 진짜 두 번 누름 = 편집 들어감 · 글 침(새 줄) = 카드 높이 따라감(±1) · 넘침 0', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page); await raf2(page); await settle(page, id);
  const capState = () => page.evaluate((id) => {
    const b = document.getElementById(id), R = (e) => e.getBoundingClientRect(), sec = b.closest('.section-block'), sx = R(sec).left + R(sec).width / 2;
    const c = [...b.querySelectorAll(':scope > .sld-track > .sld-cell')].sort((x, y) => Math.abs(R(x).left + R(x).width / 2 - sx) - Math.abs(R(y).left + R(y).width / 2 - sx))[0];   // 지금 카드 = 섹션 가운데에 가장 가까운 카드(가운데 캐러셀 첫 카드는 섹션 밖)
    const photo = [...c.querySelectorAll('.asset-block')].sort((x, y) => R(y).width * R(y).height - R(x).width * R(x).height)[0];
    const t = [...c.querySelectorAll('.text-block')].filter((x) => R(x).top >= R(photo).bottom - 1 && !/좋아요|like/i.test(x.textContent)).at(-1);
    if (!t) return null; const r = R(t);
    const ed = t.querySelector('[contenteditable="true"]') || (t.isContentEditable ? t : null);
    return { x: r.left + Math.min(40, r.width / 2), y: r.top + r.height / 2, folded: b.classList.contains('selected') && !b.classList.contains('sld-unfold'), sel: !!t.closest('.selected') && t.closest('.selected') === t, editing: !!ed && (document.activeElement === ed || ed.contains(document.activeElement)), txt: t.textContent };
  }, id);
  let st = await capState(); let hands = 0;
  expect(st, '[전제] 카드 안 캡션 글 블럭').not.toBeNull();
  for (let i = 0; i < 8 && !st.editing; i++) {
    if (st.folded || st.sel) { await page.mouse.dblclick(st.x, st.y); hands += 2; } else { await page.mouse.click(st.x, st.y); hands += 1; }
    await raf2(page); st = await capState();
  }
  console.log('#insta P17 hands', hands, 'editing', st.editing);
  expect(st.editing, `★캡션 글 진짜 누름 ${hands} 손에도 편집 안 들어감`).toBe(true);
  await page.keyboard.press('End'); await page.keyboard.press('Enter'); await page.keyboard.type('셋째 줄 캡션'); await page.keyboard.press('Escape'); await raf2(page); await settle(page, id);
  const fit = await page.evaluate((id) => {
    const cells = [...document.querySelectorAll(`#${id} > .sld-track > .sld-cell`)], c = cells.find((x) => x.textContent.includes('셋째 줄 캡션')) || cells[0], post = [...c.children].find((k) => k.querySelector('.asset-block')), kids = [...post.children].filter((k) => k.getClientRects().length);
    const cs = getComputedStyle(post), pad = ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth'].reduce((n, k) => n + (parseFloat(cs[k]) || 0), 0);
    const sum = kids.reduce((n, k) => n + k.offsetHeight + (parseFloat(getComputedStyle(k).marginTop) || 0) + (parseFloat(getComputedStyle(k).marginBottom) || 0), 0) + pad + (parseFloat(cs.rowGap) || 0) * Math.max(0, kids.length - 1);
    return { ch: c.offsetHeight, sum: Math.round(sum), over: c.scrollHeight - c.clientHeight, txt: cells.some((x) => x.textContent.includes('셋째 줄 캡션')) };
  }, id);
  console.log('#insta P17', JSON.stringify(fit));
  expect({ typed: fit.txt, fill: Math.abs(fit.sum - fit.ch) <= 1, over: fit.over <= 1 }, `★캡션 친 뒤 ${JSON.stringify(fit)}`).toEqual({ typed: true, fill: true, over: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* P18a~P18c 지디 원문(261224 · 공용 L10a·L10b 와 이름 맞춤): «인스타 프리셋 + Left carousel + Exclude padding 켬 일 때만 첫 카드 시작 = 32 안(밀기 시작 자리 · 끝까지 밀면 가장자리) · 인스타 아닌 옛 슬라이드는 그림 무변»
 *   P18a 인스타 + Left + Exclude 켬 = 첫 카드 왼끝 = 섹션 왼끝 +32(±1) · 저장→다시 열기 같음 · 막대 끝까지 = 마지막 카드 오른끝 = 섹션 오른끝(±1) · 내보낸 PNG 첫 장면도 +32(±2)
 *   P18b [지킴] 인스타 아닌 Left + Exclude 켬 = +0 그대로 · P18c [지킴] Left + Exclude 끔 = +32 그대로 */
const secCards = (page, id) => page.evaluate((id) => { const b = document.getElementById(id), s = b.closest('.section-block'), R = (e) => e.getBoundingClientRect(), sr = R(s); return { sw: Math.round(sr.width * 10) / 10, cards: [...b.querySelectorAll(':scope > .sld-track > .sld-cell, :scope > .sld-track > *')].filter((c, i, a) => a.indexOf(c) === i).map((c) => ({ l: Math.round((R(c).left - sr.left) * 10) / 10, r: Math.round((R(c).right - sr.left) * 10) / 10 })) }; }, id);
const exBox = (page) => page.evaluate(() => { for (const i of document.querySelectorAll('#panel-right input[type="checkbox"]')) { if (!i.getClientRects().length) continue; const row = i.closest('.prop-row, label, .prop-section'); if (row && /exclude\s*padding/i.test(row.textContent || '')) { i.dataset.insEx = '1'; return i.checked; } } return null; });
async function setExIns(page, id, want) { await selectSlide(page, id); const d = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="design"]'); if (await d.count()) { await d.click(); await raf2(page); } const ex = await exBox(page); expect(ex, '[전제] Exclude padding 칸').not.toBeNull(); if (ex !== want) { await page.click('[data-ins-ex="1"]'); await raf2(page); await settle(page, id); } }
async function pushEnd(page, id) { await selectSlide(page, id); const r = page.locator('input[type="range"].sld-hscroll:visible').first(); if (!(await r.count())) return false; await r.focus(); for (let i = 0; i < 3; i++) await page.keyboard.press('End'); for (let i = 0; i < 40; i++) await page.keyboard.press('ArrowRight'); await raf2(page); return true; }
const reopenIns = async (page, id) => { await page.evaluate(async () => { window.deselectAll?.(); const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; await window.applyProjectData(d); window.clearHistory?.(); }); await expect.poll(() => page.evaluate((id) => !!document.getElementById(id), id), { message: '[전제] 다시 연 문서' }).toBe(true); await settle(page, id); };
test('P18a 인스타 프리셋 + Left carousel + Exclude 켬 = 첫 카드 섹션 +32 · 다시 열기 같음 · 끝까지 밀면 마지막 카드 오른끝 = 섹션 오른끝 · PNG 첫 장면 +32', async ({ page }) => {
  const errs = await scene(page);
  const { id } = await makeInsta(page); await raf2(page); await settle(page, id);
  expect(await pickCarousel(page, id, 'left'), '[전제] Left carousel 고를 거리').toBe(true);
  await setExIns(page, id, true);
  await page.evaluate(() => window.deselectAll?.()); await raf2(page);
  const g0 = await secCards(page, id);
  /* PNG 첫 장면 — 섹션 어둡게(흰 카드 가장자리 찾기) */
  await page.evaluate((id) => { document.getElementById(id).closest('.section-block').style.background = 'rgb(30, 30, 30)'; }, id);
  const pngL = await page.evaluate(async (id) => {
    const b = document.getElementById(id), sec = b.closest('.section-block'), R = (e) => e.getBoundingClientRect(), c = b.querySelector(':scope > .sld-track > *'), head = [...c.querySelectorAll('.text-block')][0] || c;
    const yRel = (R(head).top + R(head).height * 0.2 - R(sec).top) / R(sec).height;
    const url = await window.exportSection(sec, 'png', 860, { returnDataUrl: true });
    const img = new Image(); await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = typeof url === 'string' ? url : url?.dataUrl; });
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const x = cv.getContext('2d'); x.drawImage(img, 0, 0);
    const y = Math.round(yRel * (img.height - 1)), d = x.getImageData(0, y, img.width, 1).data, k = img.width / R(sec).width;
    for (let i = 0; i < img.width; i++) if (d[i * 4] > 200 && d[i * 4 + 1] > 200 && d[i * 4 + 2] > 200) return Math.round(i / k * 10) / 10;
    return null;
  }, id);
  await reopenIns(page, id);
  const g1 = await secCards(page, id);
  const pushed = await pushEnd(page, id); await page.evaluate(() => window.deselectAll?.()); await raf2(page);
  const g2 = await secCards(page, id);
  console.log('#insta P18a', JSON.stringify({ g0: g0.cards.map((c) => c.l), pngL, g1: g1.cards.map((c) => c.l), pushed, last: g2.cards.at(-1), sw: g2.sw }));
  expect({ first: Math.abs(g0.cards[0].l - 32) <= 1, reopen: Math.abs(g1.cards[0].l - 32) <= 1, endEdge: pushed && Math.abs(g2.cards.at(-1).r - g2.sw) <= 1, png: pngL !== null && Math.abs(pngL - 32) <= 2 },
    `★인스타 첫 카드 32 ${JSON.stringify({ g0: g0.cards[0], g1: g1.cards[0], last: g2.cards.at(-1), sw: g2.sw, pngL })}`).toEqual({ first: true, reopen: true, endEdge: true, png: true });
  expect(errs, errs.join(' | ')).toEqual([]);
});
for (const [name, insta, ex, want] of [['P18b [지킴] 인스타 아닌 Left carousel + Exclude 켬 = 첫 카드 섹션 +0 그대로', false, true, 0], ['P18c [지킴] 인스타 Left carousel + Exclude 끔 = 첫 카드 섹션 +32 그대로', true, false, 32]]) {
  test(name, async ({ page }) => {
    const errs = await scene(page);
    const id = insta ? (await makeInsta(page)).id : await addPlainSlide(page);
    await raf2(page); await settle(page, id);
    expect(await pickCarousel(page, id, 'left'), '[전제] Left carousel 고를 거리').toBe(true);
    await setExIns(page, id, ex);
    await page.evaluate(() => window.deselectAll?.()); await raf2(page);
    const g0 = await secCards(page, id);
    await reopenIns(page, id);
    const g1 = await secCards(page, id);
    console.log(`#insta ${name.slice(0, 4)}`, JSON.stringify({ g0: g0.cards[0], g1: g1.cards[0] }));
    expect({ now: Math.abs(g0.cards[0].l - want) <= 1, reopen: Math.abs(g1.cards[0].l - want) <= 1 }, `★첫 카드 ${g0.cards[0].l} → ${g1.cards[0].l} ≠ ${want}`).toEqual({ now: true, reopen: true });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* P19a~P19d 지디 원문(261224 재현 · 9503 = 503d81eb0 · Left carousel 인스타 슬라이드) «슬라이드 패널 Saved 켜기 → 카드 칸 자리(32/484/936 · 420×599) 그대로인데 카드 안 저장(책갈피) 아이콘이 오른끝(카드 안 x≈384)에서 x≈255 로 옮겨감 · 다시 끄면 안 돌아옴 · ⌘Z 두 번에야 384 · 안 건드린 슬라이드는 오른끝 그대로»
 *   Saved·Liked × 슬라이드 패널·칸 패널 — 켬 → 카드마다 아이콘 넷(하트·말풍선·보내기·저장) 자리 = 켜기 전(±1) · 카드 칸 자리·크기 무변 · 켬 = 그 아이콘 꼴(이름·색)만 바뀜
 *   undo 한 번 = 켜기 전(자리·꼴) · redo = 켠 꼴 · 저장→다시 열기 같음 · 끔 = 처음(자리·꼴) · 켠 꼴 PNG 한 장 = 그 아이콘 제자리에 칠(흰 아님)
 *   ⌘ 키 대신 window.undo/redo(실 ⌘ 0 규칙 · I5 와 같은 길) */
const igGeo = (page, id) => page.evaluate((id) => {
  const b = document.getElementById(id), k = b.getBoundingClientRect().width / b.offsetWidth, R = (e) => e.getBoundingClientRect(), r1 = (v) => Math.round(v * 10) / 10;
  return [...b.querySelectorAll(':scope > .sld-track > .sld-cell')].map((c) => {
    const cr = R(c);
    const icons = [...c.querySelectorAll('[data-icon-name]')].filter((e) => e.getClientRects().length).map((e) => { const r = R(e); return { n: e.getAttribute('data-icon-name'), col: getComputedStyle(e).color, x: r1((r.left - cr.left) / k), y: r1((r.top - cr.top) / k), w: r1(r.width / k) }; });
    return { x: c.offsetLeft, y: c.offsetTop, w: c.offsetWidth, h: c.offsetHeight, icons };
  });
}, id);
const KIND_RE = { liked: /^(liked|좋아요)$/i, saved: /^(saved|저장됨)$/i }, ICON_RE = { liked: /favorite|heart/i, saved: /bookmark/i };
const posOf = (G) => G.map((c) => ({ x: c.x, y: c.y, w: c.w, h: c.h, icons: c.icons.map((i) => [i.x, i.y]) }));
const lookOf = (G) => G.map((c) => c.icons.map((i) => [i.n, i.col]));
const posNear = (A, B) => A.length === B.length && A.every((c, i) => { const d = B[i]; return c.x === d.x && c.y === d.y && c.w === d.w && c.h === d.h && c.icons.length === d.icons.length && c.icons.every(([x, y], j) => Math.abs(x - d.icons[j][0]) <= 1 && Math.abs(y - d.icons[j][1]) <= 1); });
async function pickCell0(page, id) {
  await selectSlide(page, id);
  const box = await page.locator(`#${id} > .sld-track > .sld-cell`).first().boundingBox();
  await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2); await raf2(page);   // 펼침
  for (const [fx, fy] of [[0.5, 0.995], [0.995, 0.5], [0.005, 0.5], [0.5, 0.005]]) {   // 칸 빈 가장자리 = 칸 고름(자식 안 누름)
    if (await page.evaluate((id) => !!document.getElementById(id).querySelector(':scope > .sld-track > .sld-cell.selected'), id)) return true;
    const b2 = await page.locator(`#${id} > .sld-track > .sld-cell`).first().boundingBox();
    await page.mouse.click(b2.x + b2.width * fx, b2.y + b2.height * fy); await raf2(page);
  }
  return page.evaluate((id) => !!document.getElementById(id).querySelector(':scope > .sld-track > .sld-cell.selected'), id);
}
async function igToggle(page, id, via, kind) {
  if (via === 'slide') { await selectSlide(page, id); return igFind(page, id, 'slide', kind); }
  const sel = await pickCell0(page, id);   // 칸 패널 = 먼저 칸 고름 · 거기 체크 없으면 그 아이콘 고름(P14·I5 와 같은 길)
  const a = sel ? await igFind(page, id, 'cell', kind) : null; if (a) return a;
  const p = await pickIcon(page, id, ICON_RE[kind].source); if (!(p.found && p.picked)) return null;
  const b = await igFind(page, id, 'icon', kind); return b && { ...b, cellSel: sel };
}
async function igFind(page, id, path, kind) {
  for (const t of ['design', 'component']) {
    const tab = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${t}"]`); if (await tab.count()) { await tab.click(); await raf2(page); }
    const hit = await page.evaluate((src) => {
      const re = new RegExp(src, 'i'), vis = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
      document.querySelectorAll('[data-ig19]').forEach((e) => e.removeAttribute('data-ig19'));
      for (const i of document.querySelectorAll('#panel-right input[type="checkbox"]')) {
        const lab = i.closest('label') || (i.id && document.querySelector(`label[for="${i.id}"]`)), txt = ((lab?.textContent || i.closest('.prop-row')?.textContent || i.getAttribute('aria-label') || '')).trim();
        if (re.test(txt)) { const h = lab && vis(lab) ? lab : i; if (!vis(h)) continue; h.dataset.ig19 = '1'; return { txt, on: i.checked }; }
      }
      return null;
    }, KIND_RE[kind].source);
    if (hit) { await page.click('[data-ig19="1"]'); await raf2(page); await settle(page, id); return { path, tab: t, ...hit }; }
  }
  return null;
}
for (const [tag, via, kind] of [['P19a', 'slide', 'saved'], ['P19b', 'slide', 'liked'], ['P19c', 'cell', 'saved'], ['P19d', 'cell', 'liked']]) {
  test(`${tag} ${via === 'slide' ? '슬라이드' : '칸'} 패널 ${kind === 'saved' ? 'Saved' : 'Liked'} 켬→끔 = 카드마다 아이콘 넷 자리 무변(±1) · 카드 자리·크기 무변 · 켬 = 그 아이콘 꼴만 · undo 한 번 = 켜기 전 · 다시 열기 같음 · 끔 = 처음 · PNG 제자리`, async ({ page }) => {
    const errs = await scene(page);
    const { id } = await makeInsta(page); await raf2(page); await settle(page, id);
    expect(await pickCarousel(page, id, 'left'), '[전제] Left carousel').toBe(true);
    await page.evaluate(() => window.deselectAll?.()); await raf2(page); await settle(page, id);
    const G0 = await igGeo(page, id);
    expect(G0.every((c) => c.icons.length >= 4), `[전제] 카드마다 아이콘 넷 ${JSON.stringify(G0.map((c) => c.icons.map((i) => i.n)))}`).toBe(true);
    const t1 = await igToggle(page, id, via, kind);
    expect(t1, `[전제] ${via} 패널 ${kind} 체크`).not.toBeNull();
    await page.evaluate(() => window.deselectAll?.()); await raf2(page); await settle(page, id);
    const G1 = await igGeo(page, id);
    /* PNG 한 장(켠 꼴) — 첫 카드 그 아이콘 «켜기 전 제자리» 가운데 = 칠(흰 아님) */
    const at = G0[0].icons.find((i) => ICON_RE[kind].test(i.n));
    const png = await page.evaluate(async ({ id, at }) => {
      const b = document.getElementById(id), sec = b.closest('.section-block'), R = (e) => e.getBoundingClientRect(), c = b.querySelector(':scope > .sld-track > .sld-cell'), k = R(b).width / b.offsetWidth;
      if (!at) return null;
      const cr = R(c), sr = R(sec), cx = (cr.left + (at.x + at.w / 2) * k - sr.left) / sr.width, cy = (cr.top + (at.y + at.w / 2) * k - sr.top) / sr.height;
      const url = await window.exportSection(sec, 'png', 860, { returnDataUrl: true });
      const img = new Image(); await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = typeof url === 'string' ? url : url?.dataUrl; });
      const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const x = cv.getContext('2d'); x.drawImage(img, 0, 0);
      const px = Math.round(cx * img.width), py = Math.round(cy * img.height), d = x.getImageData(px - 3, py - 3, 7, 7).data;
      let dark = 255; for (let i = 0; i < d.length; i += 4) dark = Math.min(dark, Math.round((d[i] + d[i + 1] + d[i + 2]) / 3));
      return { px, py, dark };
    }, { id, at });
    await page.evaluate(() => window.undo()); await raf2(page); await settle(page, id);
    const Gu = await igGeo(page, id);
    await page.evaluate(() => window.redo()); await raf2(page); await settle(page, id);
    const Gr = await igGeo(page, id);
    await reopenIns(page, id);
    const G2 = await igGeo(page, id);
    const t2 = await igToggle(page, id, via, kind);
    await page.evaluate(() => window.deselectAll?.()); await raf2(page); await settle(page, id);
    const G3 = await igGeo(page, id);
    const L0 = lookOf(G0), L1 = lookOf(G1);
    const onlyTgt = L1.every((card, ci) => card.every((ic, j) => ICON_RE[kind].test(L0[ci][j]?.[0] || '') ? true : JSON.stringify(ic) === JSON.stringify(L0[ci][j])));
    const tgtChanged = L1.some((card, ci) => card.some((ic, j) => ICON_RE[kind].test(L0[ci][j]?.[0] || '') && JSON.stringify(ic) !== JSON.stringify(L0[ci][j])));
    console.log(`#insta ${tag}`, JSON.stringify({ t1, t2, png, G0: posOf(G0)[0], G1: posOf(G1)[0], Gu: posOf(Gu)[0], G3: posOf(G3)[0], L0: L0[0], L1: L1[0], L3: lookOf(G3)[0] }));
    expect({
      onPos: posNear(posOf(G1), posOf(G0)), onLook: tgtChanged && onlyTgt,
      undo1: posNear(posOf(Gu), posOf(G0)) && JSON.stringify(lookOf(Gu)) === JSON.stringify(L0),
      redo: posNear(posOf(Gr), posOf(G1)) && JSON.stringify(lookOf(Gr)) === JSON.stringify(L1),
      reopen: posNear(posOf(G2), posOf(G1)) && JSON.stringify(lookOf(G2)) === JSON.stringify(L1),
      off: !!t2 && posNear(posOf(G3), posOf(G0)) && JSON.stringify(lookOf(G3)) === JSON.stringify(L0),
      png: !!png && png.dark < 128,
    }, `★${tag} ${JSON.stringify({ G0: posOf(G0), G1: posOf(G1), Gu: posOf(Gu), G3: posOf(G3), png })}`).toEqual({ onPos: true, onLook: true, undo1: true, redo: true, reopen: true, off: true, png: true });
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
