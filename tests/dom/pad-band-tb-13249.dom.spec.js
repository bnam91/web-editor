/* pad-band-tb-13249.dom.spec.js — 현빈 13249 ③ 세로(위·아래) 패딩 띠(대성 패치 · 지디 승인 · 그리기만) · 짠 손 = c8b-test(패치 손과 다름) · ⛔앱 손 0
 *   패치 = window._showPadTHint(prop-section.js) + 프레임 ::before border-top/bottom = var(--gdt-pad-t)(css/editor-canvas.css)
 *   B1 ① 프레임 «상하 패딩» 칸(#ss-pady-num · 진짜 입력)을 만지면 띠가 뜸(::before border-top·bottom = 패딩값 · --gdt-pad-t) → 400ms 거둠 뒤 0 · 변수 걷힘 — 바탕(패치 전) 빨강
 *   B2 ② [지킴] 좌우 띠 그대로(#ss-padx-num → border-left/right = 값 · 위아래 0) — 둘 다 초록
 *   B3 ③ [지킴] 내보내기 깨끗 — 띠 켠 채(좌우 + 위아래 변수 · gdt-pad-on): PNG(exportSection) 띠 색 화소 0 · HTML(exportHTMLFile) 띠 흔적 0 · Figma JSON 띠 흔적 0 — 둘 다 초록
 *      양성대조 = 가드 안 지나는 html2canvas 직행에 띠 색 화소 > 0(좌우 띠는 바탕에도 있어 두 판 다 삶 · pad-hint D12 잣대 꼴)
 *   장면 = frame-padding.dom.spec.js setup 꼴(스택 프레임 · 흰 바탕 = 띠 색 HINT_ON_WHITE 실측값) · 기다림 = 값 조건(고정 sleep 0) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const STACK_ASSET = `<div class="row" data-layout="stack"><div class="asset-block" id="k" data-align="left" style="width:200px;height:60px;align-self:flex-start;background:#0000ff"></div></div>`;
async function setup(page) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate((kid) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" data-section="1" id="sec1" style="width:860px;background:#ffffff"><div class="section-hitzone"></div><div class="section-inner"></div></div>');
    const ss = window.makeFrameBlock({ fullWidth: true });
    ss.style.width = '860px'; ss.dataset.width = '860'; ss.style.backgroundColor = '#ffffff'; ss.dataset.bg = '#ffffff'; ss.style.minHeight = '200px';
    ss.insertAdjacentHTML('beforeend', kid);
    document.querySelector('#sec1 .section-inner').appendChild(ss);
    window.rebindAll?.(); window.showFrameProperties(ss); window.__ss = ss.id;
  }, STACK_ASSET);
  await page.locator('#ss-pady-num').waitFor({ state: 'attached' });
  return errs;
}
const band = (page) => page.evaluate(() => { const ss = document.getElementById(window.__ss), cs = getComputedStyle(ss, '::before');
  return { on: document.body.classList.contains('gdt-pad-on'), t: cs.borderTopWidth, b: cs.borderBottomWidth, l: cs.borderLeftWidth, r: cs.borderRightWidth,
    vt: ss.style.getPropertyValue('--gdt-pad-t').trim(), vl: ss.style.getPropertyValue('--gdt-pad-l').trim() }; });
const touch = async (page, id, v) => { const n = page.locator(`#${id}`); await n.fill(String(v)); };   // fill = input(진짜 입력 · frame-padding setPad 꼴)
const cleared = (page) => expect.poll(() => band(page).then((b) => ({ on: b.on, vt: b.vt, vl: b.vl })), { message: '400ms 거둠 = 클래스 · 변수 걷힘', timeout: 3000 }).toEqual({ on: false, vt: '', vl: '' });

test('B1 13249 ③ 상하 패딩 칸 만지면 위·아래 띠(=값) · 거둔 뒤 0 · 변수 걷힘', async ({ page }) => {
  const errs = await setup(page);
  expect((await band(page)).t, '[전제] 만지기 전 위 띠 0').toBe('0px');
  await touch(page, 'ss-pady-num', 30);
  await expect.poll(() => band(page).then((b) => ({ on: b.on, t: b.t, b: b.b })), { message: '★상하 패딩 만지는 동안 = 위·아래 띠 30px(13249 ③ · 바탕 = 띠 0)' }).toEqual({ on: true, t: '30px', b: '30px' });
  expect((await band(page)).vt, '★띠 변수 --gdt-pad-t = 30px').toBe('30px');
  await cleared(page);
  expect(await band(page).then((b) => [b.t, b.b]), '★거둔 뒤 위·아래 띠 0').toEqual(['0px', '0px']);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('B2 [지킴] 좌우 패딩 칸 = 좌우 띠 그대로 · 위·아래 0', async ({ page }) => {
  const errs = await setup(page);
  await touch(page, 'ss-padx-num', 40);
  await expect.poll(() => band(page).then((b) => ({ on: b.on, l: b.l, r: b.r, t: b.t, b: b.b })), { message: '★좌우 = 40 · 위아래 0(좌우만 만짐)' }).toEqual({ on: true, l: '40px', r: '40px', t: '0px', b: '0px' });
  await cleared(page);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('B3 [지킴] 띠 켠 채 내보내기 — PNG 띠 화소 0 · HTML·Figma JSON 띠 흔적 0(양성대조 = 직행 캡처엔 띠)', async ({ page }) => {
  test.setTimeout(120000);
  const errs = await setup(page);
  const r = await page.evaluate(async () => {
    await import('/js/io/export-image.js');
    const sec = document.getElementById('sec1'), ss = document.getElementById(window.__ss);
    /* 띠 켬 — 거둠 타이머 없이 직접(내보내기 도는 동안 400ms 가 끄면 공짜 초록) · 좌우(바탕에도 있음) + 위아래(패치) */
    ss.style.setProperty('--gdt-pad-l', '20px'); ss.style.setProperty('--gdt-pad-r', '20px'); ss.style.setProperty('--gdt-pad-t', '30px'); document.body.classList.add('gdt-pad-on');
    const HINT_ON_WHITE = [230, 251, 255];   // rgba(0,214,255,.10) over #fff — pad-hint D12 실측값
    const count = async (url) => { const img = new Image(); img.src = url; await img.decode(); const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let n = 0;
      for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - HINT_ON_WHITE[0]) <= 8 && Math.abs(d[i + 1] - HINT_ON_WHITE[1]) <= 10 && Math.abs(d[i + 2] - HINT_ON_WHITE[2]) <= 10) n++; return n; };
    let unguarded = null, ungErr = null; try { const cv = await window.html2canvas(sec, { backgroundColor: '#ffffff', scale: 1, logging: false }); unguarded = await count(cv.toDataURL('image/png')); } catch (e) { ungErr = String(e && e.message || e).slice(0, 200); }   // 표지 수(-1·-2) 대신 오류 글
    /* ★자 고침(Intel 3de48d8c6 «png -2»): -2 = 내 표지(exportSection 이 던짐)였지 화소 수가 아님 — 하네스 electronAPI 가 native 캡처 길로 보내 던졌음
       → fill-std secPngRed(native=false) 꼴로 captureSection 없음 = html2canvas 길 · 던지면 표지 대신 오류 글을 돌려받아 단언이 그 글을 보임 */
    const realApi = window.electronAPI;
    window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSection' ? undefined : (realApi && typeof realApi[k] === 'function' ? realApi[k].bind(realApi) : (() => Promise.resolve(null)))) });
    let png = null, pngErr = null;
    try { const url = await window.exportSection(sec, 'png', 860, { returnDataUrl: true }); if (typeof url !== 'string' || !url.startsWith('data:image/png')) pngErr = `데이터 URL 아님: ${String(url).slice(0, 60)}`; else png = await count(url); }
    catch (e) { pngErr = String(e && e.message || e).slice(0, 200); }
    finally { window.electronAPI = realApi; }
    const oc = URL.createObjectURL, ok = HTMLAnchorElement.prototype.click; let cap = null;
    URL.createObjectURL = (b) => { cap = b; return 'blob:pad'; }; HTMLAnchorElement.prototype.click = function () {};
    try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); } finally { URL.createObjectURL = oc; HTMLAnchorElement.prototype.click = ok; }
    const html = cap ? await cap.text() : '';
    window.flushCurrentPage?.();
    const fig = JSON.stringify(await window.buildFigmaExportJSON(['sec1']) ?? null);
    const live = getComputedStyle(ss, '::before').borderLeftWidth;
    return { unguarded, ungErr, png, pngErr, live, htmlLen: html.length, htmlBand: (() => { const d = new DOMParser().parseFromString(html, 'text/html'); return d.body.classList.contains('gdt-pad-on') || [...d.querySelectorAll('[style]')].some((e) => /--gdt-pad-/.test(e.getAttribute('style'))) || !!d.querySelector('.gdt-pad-on'); })(),   /* 마크업만 잼 — 함께 실린 css 글에 규칙 이름이 있어도 «켜진 띠» 는 아님 */ figLen: fig.length, figBand: /gdt-pad|padhint|pad-band/i.test(fig) };
  });
  console.log('[B3]', JSON.stringify(r));
  expect(r.live, '[전제] 띠 켜짐(라이브 ::before 좌우 20)').toBe('20px');
  expect(r.ungErr, '[전제] 직행 캡처 돎').toBe(null);
  expect(r.unguarded, '[양성대조] 가드 안 지나는 직행 캡처엔 띠 색 화소 있음(잣대 삶)').toBeGreaterThan(0);
  expect(r.pngErr, '[전제] PNG 내보내기 돎(던지지 않음)').toBe(null);
  expect(r.png, '★PNG 내보내기 = 띠 색 화소 0(절대 수 ≥ 0)').toBe(0);
  expect(r.htmlLen, '[전제] HTML 내보냄').toBeGreaterThan(100);
  expect(r.htmlBand, '★HTML 내보내기 = 켜진 띠 흔적(body.gdt-pad-on · 인라인 --gdt-pad-*) 0').toBe(false);
  expect(r.figLen, '[전제] Figma JSON 만듦').toBeGreaterThan(10);
  expect(r.figBand, '★Figma JSON = 띠 흔적 0').toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});
