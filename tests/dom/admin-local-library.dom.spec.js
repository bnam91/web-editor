/* admin-local-library — LIB-FIGMA(261118) «관리자 로컬 폴더» 라이브러리 탭 (js/panels/library-panel.js · 명부 ADMIN_LOCAL).
 * 장면은 앱의 제 문으로: 섹션 고름 → Plugins(#fp-plugin-btn) → «내장 라이브러리»(#plugin-library) → 탭 → 칸.
 * main IPC 는 하네스에 없다 ⇒ electronAPI.adminLibraryList/Read 만 가짜(부른 횟수를 센다) · 나머지는 하네스 그대로(null).
 * L1 관리자 + 폴더 있음 → «두들(피그마)»·«미모지(Inclusive)» 탭 · 화살표 = 20 + 1 · 칸 다 읽힘(지연 로드) · 다색 표시 · 나쁜 SVG 는 걸러짐
 *    두들 탭 묶음 = «기본»(102 폴더) + 더보기 폴더 이름 · 더보기 묶음 칸(SVG + 추출 실패 PNG) 다 읽힘
 *    두들 칸 클릭 → 벡터 블럭 +1 · data-color = 원래 색 · data-svg 에 currentColor · 그린 svg 는 원래 색 → 색 바꾸면 stroke 도 바뀐다
 *    미모지 = «캐릭터 N» 묶음 단추 · 칸 클릭 → 에셋 블럭 +1(webp data URL)
 * L2 음성: 일반 계정 → 새 탭 0 · 화살표 20 · adminLibraryList/Read 호출 0
 * L3 관리자인데 폴더 없음(dirs {}) → 새 탭 0 · 화살표 20
 * 양성대조(CTL · _patches/ · 파일 사본 + git apply): ⓐ _adminLocal 의 _isAdmin() 확인을 빼면 → L2 빨강(호출 수) · ⓒ normalizeMonoSvg 건너뜀 → L1 빨강(currentColor)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const DOODLE = '<svg width="20" height="10" viewBox="0 0 20 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1L19 9" stroke-width="2" stroke="#A98467"/></svg>';
const MULTI = '<svg viewBox="0 0 10 10"><path d="M0 0H5V5Z" fill="#ff0000"/><path d="M5 5H9V9Z" fill="#0000ff"/></svg>';
const EVIL = '<svg viewBox="0 0 10 10" onload="window.__pwned=1"><script>window.__pwned=2</script><path d="M0 0H9V9Z" fill="#00aa00"/></svg>';
const LOGO = '<svg width="120" height="40" viewBox="0 0 120 40"><rect width="120" height="40" fill="#03C75A"/></svg>';   // 브랜드 로고(색 원본 · 단색)
const ARROW = '<svg width="131" height="41" viewBox="0 0 131 41" fill="none"><path d="M0 11H82V31H0Z" fill="black"/></svg>';

async function setup(page, { admin, dirs }) {
  const errs = await bootApp(page);
  await page.evaluate(async ({ admin, dirs, svgs }) => {
    const c = document.getElementById('canvas');
    if (!c.querySelector('.section-block')) await window.addSection();
    window.selectSection([...c.querySelectorAll('.section-block')].pop());
    const cv = document.createElement('canvas'); cv.width = 8; cv.height = 8; cv.getContext('2d').fillRect(0, 0, 8, 8);
    const webp = cv.toDataURL('image/webp');
    window.__libCalls = { list: 0, read: 0 };
    const base = window.electronAPI;
    window.electronAPI = new Proxy({}, { get: (_t, k) => {
      if (k === 'adminLibraryList') return async () => { window.__libCalls.list++; return { ok: true, dirs }; };
      if (k === 'adminLibraryRead') return async ({ dir, file }) => { window.__libCalls.read++; return file.endsWith('.svg') ? { ok: true, svg: svgs[file] } : { ok: true, dataUrl: webp }; };
      return base[k];
    } });
    window.__admin._forceState(admin ? { ok: true, isAdmin: true } : { ok: true, isAdmin: false, hasRoleField: true });
  }, { admin, dirs, svgs: { 'Heart_195-288.svg': DOODLE, 'Multi_1-1.svg': MULTI, 'Evil_1-2.svg': EVIL, 'Vector_191-10.svg': ARROW, '두들002_Crispy_doodles/Star_195-466.svg': DOODLE, '두들003_update/Doodle_195-784.svg': MULTI, '결제/Pay_Logo.svg': LOGO } });
  return errs;
}
const DIRS = {
  'doodle-figma-191-38': ['Evil_1-2.svg', 'Heart_195-288.svg', 'Multi_1-1.svg'],
  'arrow-figma-191-2': ['Vector_191-10.svg'],
  'doodle-figma-more': ['두들002_Crispy_doodles/024_195-468.png', '두들002_Crispy_doodles/Star_195-466.svg', '두들003_update/Doodle_195-784.svg'],
  'brand-logos': ['결제/Pay_Logo.svg', '판매채널/Store_Mark.webp'],
  'memoji-inclusive-192-2': ['Frame_1/b-sticker_1_192-9.webp', 'Frame_1/a-sticker_1_192-8.webp', 'Frame_3/c-sticker_1_192-20.webp'],
};
async function openLibrary(page) {
  if (!(await page.isVisible('#plugin-library'))) await page.click('#fp-plugin-btn');
  await page.click('#plugin-library');
  await expect(page.locator('#lib-modal')).toBeVisible();
}
const count = (page, sel) => page.evaluate((s) => window.getSelectedSection().querySelectorAll(s).length, sel);

test('L1 관리자 + 폴더 → 탭 · 지연 로드 · 벡터 넣기(원래 색 · 색 바꾸기) · 미모지 묶음', async ({ page }) => {
  const errs = await setup(page, { admin: true, dirs: DIRS });
  await openLibrary(page);
  await expect(page.locator('.lib-tab[data-col="figma-doodle"]')).toHaveText('두들(피그마)');
  await expect(page.locator('.lib-tab[data-col="memoji-inclusive"]')).toHaveText('미모지(Inclusive)');

  await page.click('.lib-tab[data-col="arrow"]');
  await expect(page.locator('#lib-grid .lib-item')).toHaveCount(21);
  await expect(page.locator('#lib-grid .lib-item[data-loc]')).toHaveCount(1);
  await expect(page.locator('#lib-credit')).toContainText('관리자 로컬');

  await page.click('.lib-tab[data-col="figma-doodle"]');
  await expect(page.locator('#lib-grid .lib-item')).toHaveCount(3);
  await expect(page.locator('#lib-grid .lib-item[data-loaded="1"]')).toHaveCount(3);
  await expect(page.locator('#lib-grid .lib-item[title="Multi 1-1"] .lib-name')).toHaveText('Multi 1-1 ·다색');
  await expect(page.locator('#lib-groups .lib-group')).toHaveText(['기본', '두들002_Crispy_doodles', '두들003_update']);
  await page.click('#lib-groups .lib-group:has-text("두들002_Crispy_doodles")');
  await expect(page.locator('#lib-grid .lib-item')).toHaveText(['024 195-468', 'Star 195-466']);
  await expect(page.locator('#lib-grid .lib-item[data-loaded="1"]')).toHaveCount(2);
  await expect(page.locator('#lib-grid .lib-item[data-loaded="1"] img')).toHaveCount(1);   // PNG 칸 = 그림 · SVG 칸 = 거른 svg
  await page.click('#lib-groups .lib-group:has-text("기본")');
  await expect(page.locator('#lib-grid .lib-item')).toHaveCount(3);
  expect(await page.evaluate(() => ({ p: window.__pwned, s: document.querySelectorAll('#lib-grid script, #lib-grid [onload]').length }))).toEqual({ p: undefined, s: 0 });

  const before = await count(page, '.vector-block');
  await page.click('#lib-grid .lib-item[title="Heart 195-288"]');
  await expect.poll(() => count(page, '.vector-block')).toBe(before + 1);
  const got = await page.evaluate(() => {
    const b = [...window.getSelectedSection().querySelectorAll('.vector-block')].pop();
    const drawn = b.querySelector('.vb-inner path').getAttribute('stroke'); const color = b.dataset.color;
    b.dataset.color = '#123456'; window.renderVector(b);   // 우측 패널 색 바꾸기가 쓰는 길(dataset.color → renderVector)
    return { color, libMono: b.dataset.libMono, cur: /stroke="currentColor"/.test(b.dataset.svg), drawn, after: b.querySelector('.vb-inner path').getAttribute('stroke'), w: b.dataset.w, h: b.dataset.h };
  });
  expect(got).toEqual({ color: '#a98467', libMono: '1', cur: true, drawn: '#a98467', after: '#123456', w: '200', h: '100' });

  await expect(page.locator('#lib-modal'), 'LIB-MODAL-STAY-OPEN-01 — 넣어도 모달은 열린 채(옛 = 닫힘 → 다시 열기)').toBeVisible();
  await page.click('.lib-tab[data-col="memoji-inclusive"]');
  await expect(page.locator('#lib-groups .lib-group')).toHaveText(['캐릭터 1', '캐릭터 3']);
  await expect(page.locator('#lib-grid .lib-item')).toHaveText(['포즈 1', '포즈 2']);
  await expect(page.locator('#lib-grid .lib-item[data-loaded="1"] img')).toHaveCount(2);
  const a0 = await count(page, '.asset-block');
  await page.click('#lib-grid .lib-item[title="포즈 1"]');
  await expect.poll(() => count(page, '.asset-block')).toBe(a0 + 1);
  expect(await page.evaluate(() => ([...window.getSelectedSection().querySelectorAll('.asset-block')].pop().dataset.imgSrc || '').slice(0, 16))).toBe('data:image/webp;');
  expect(errs).toEqual([]);
});

test('L2 음성 — 일반 계정 → 새 탭 0 · 화살표 20 · IPC 호출 0', async ({ page }) => {
  await setup(page, { admin: false, dirs: DIRS });
  await openLibrary(page);
  await expect(page.locator('.lib-tab[data-col="doodle"]')).toHaveCount(1);
  await expect(page.locator('.lib-tab[data-col="figma-doodle"], .lib-tab[data-col="memoji-inclusive"], .lib-tab[data-col="brand-logos"]')).toHaveCount(0);
  await page.click('.lib-tab[data-col="arrow"]');
  await expect(page.locator('#lib-grid .lib-item')).toHaveCount(20);
  expect(await page.evaluate(() => window.__libCalls)).toEqual({ list: 0, read: 0 });
});

test('L3 관리자 · 폴더 없음 → 새 탭 0 · 화살표 20', async ({ page }) => {
  const errs = await setup(page, { admin: true, dirs: {} });
  await openLibrary(page);
  await expect(page.locator('.lib-tab[data-col="doodle"]')).toHaveCount(1);
  await expect(page.locator('.lib-tab[data-col="figma-doodle"], .lib-tab[data-col="memoji-inclusive"], .lib-tab[data-col="brand-logos"]')).toHaveCount(0);
  await page.click('.lib-tab[data-col="arrow"]');
  await expect(page.locator('#lib-grid .lib-item')).toHaveCount(20);
  expect(await page.evaluate(() => window.__libCalls.list)).toBe(1);
  expect(errs, '폴더 없음 = 오류 0').toEqual([]);
});

test('L4 브랜드·인증 로고(LIB-BRAND-LOGO-ASSETS-01) — 관리자 탭 · 묶음 = 폴더 이름 · 로고 SVG = 그림(에셋 · 색 원본) · 벡터 길 아님', async ({ page }) => {
  const errs = await setup(page, { admin: true, dirs: DIRS });
  await openLibrary(page);
  await page.click('.lib-tab[data-col="brand-logos"]');
  await expect(page.locator('.lib-tab[data-col="brand-logos"]')).toHaveText('브랜드·인증 로고');
  await expect(page.locator('#lib-groups .lib-group')).toHaveText(['결제', '판매채널']);   // groups:'folder' = 폴더 이름 그대로(«캐릭터 결제» 아님)
  await expect(page.locator('#lib-grid .lib-item[data-loaded="1"]')).toHaveCount(1);
  const v0 = await count(page, '.vector-block'), a0 = await count(page, '.asset-block');
  await page.click('#lib-grid .lib-item[title="Pay Logo"]');
  await expect.poll(() => count(page, '.asset-block')).toBe(a0 + 1);
  expect(await count(page, '.vector-block'), '로고 = 색 바꾸기 길(벡터) 아님').toBe(v0);
  const src = await page.evaluate(() => [...window.getSelectedSection().querySelectorAll('.asset-block')].pop().dataset.imgSrc || '');
  expect(src.slice(0, 26)).toBe('data:image/svg+xml;base64,');
  const svg = await page.evaluate((u) => new TextDecoder().decode(Uint8Array.from(atob(u.split(',')[1]), (c) => c.charCodeAt(0))), src);
  expect([/#03C75A/i.test(svg), /currentColor/.test(svg)], '거른 SVG 그대로 · 단색 정규화 0').toEqual([true, false]);
  expect(errs).toEqual([]);
});

test('L5 BRAND-03 브랜드 탭 썸네일 = 밝은 체커 바탕(앱 체커 토큰) · 두들 탭 썸네일 = 바탕 없음(무변)', async ({ page }) => {
  const errs = await setup(page, { admin: true, dirs: DIRS });
  await openLibrary(page);
  const bg = () => page.evaluate(() => [...document.querySelectorAll('#lib-grid .lib-item[data-loaded="1"] .lib-thumb')].map((t) => getComputedStyle(t).backgroundImage.startsWith('repeating-conic-gradient')));
  await page.click('.lib-tab[data-col="brand-logos"]');
  await expect(page.locator('#lib-grid .lib-item[data-loaded="1"]')).toHaveCount(1);
  expect(await bg(), '브랜드 = 체커(어두운 칸 #252525 그대로면 빨강)').toEqual([true]);
  await page.click('.lib-tab[data-col="figma-doodle"]');
  await expect(page.locator('#lib-grid .lib-item[data-loaded="1"]')).toHaveCount(3);
  expect(await bg(), '두들 = 바탕 없음(대조)').toEqual([false, false, false]);
  expect(errs).toEqual([]);
});

/* L4 — 지디 144 리뷰 ①(261126): 로컬 라이브러리 «글자 든» SVG 넣기. 썸네일 = 글자(allowText) · 넣은 벡터 블럭 = 기본 세척(글자 없음 · 벡터 넓힘은 현빈 결정 거리)
 *   ⇒ 넣을 때 «빠진 요소: text» 를 같은 낱말로 말한다(옛 = console.warn 만 · 토스트 0). */
const TXT = '<svg viewBox="0 0 40 10"><path d="M0 0H9V9Z" fill="#00aa00"/><text x="12" y="8" font-size="8">HELLO</text></svg>';
test('L4 글자 든 로컬 SVG 넣기 — 썸네일엔 글자 · 벡터는 글자 빠짐(명시) · 토스트에 «빠진 요소: text»', async ({ page }) => {
  const errs = await setup(page, { admin: true, dirs: { 'arrow-figma-191-2': ['Txt_1-3.svg'] } });
  await page.evaluate((t) => { const base = window.electronAPI; window.electronAPI = new Proxy({}, { get: (_x, k) => (k === 'adminLibraryRead' ? async () => ({ ok: true, svg: t }) : base[k]) }); }, TXT);
  await openLibrary(page);
  await page.click('.lib-tab[data-col="arrow"]');
  const cell = '#lib-grid .lib-item[data-loc]';
  await expect(page.locator(`${cell}[data-loaded="1"]`)).toHaveCount(1);
  expect(await page.locator(`${cell} svg text`).textContent(), '썸네일 = 글자(allowText)').toBe('HELLO');
  const before = await count(page, '.vector-block');
  await page.evaluate(() => { const t = document.getElementById('editor-toast'); if (t) t.textContent = ''; });
  await page.click(cell);
  await expect.poll(() => count(page, '.vector-block')).toBe(before + 1);
  const v = await page.evaluate(() => { const b = [...window.getSelectedSection().querySelectorAll('.vector-block')].pop(); return { text: /<text/i.test(b.dataset.svg || ''), drawn: b.querySelectorAll('svg text').length, path: !!b.querySelector('svg path') }; });
  expect(v, '[한계·명시] 벡터 블럭 = 그림은 오고 글자는 dataset·화면 둘 다 없음').toEqual({ text: false, drawn: 0, path: true });
  expect(await page.evaluate(() => document.getElementById('editor-toast')?.textContent || ''), '★L4 넣기 토스트가 빠진 글자를 말한다').toMatch(/^넣었어요 · .+ · 빠진 요소: text$/);
  expect(errs).toEqual([]);
});
