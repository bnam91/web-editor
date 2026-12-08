/* slide-preview-fx-white-cell — 0.9.13 236행 SLIDE-PREVIEW-FX-WHITE-CELL-01(채점 261125 · 미카사 humanqa 12·15·28)
 *   슬라이드 GIF 패널 미리보기에서 효과를 바꾼 뒤 칸이 그림 없이 «흰 칸»만 움직임(6초 기다려도).
 *   W1 프레임 칸 셋(칸 배경 빨강 = 찍힌 그림의 표시) → GIF 패널 → 효과를 연달아 바꿈(흐름 → 제자리 페이드 → 세로 흐름 → 페이드) →
 *      미리보기 캔버스에 빨강이 다시 보인다(흰 칸 아님) · block._sldImgs 가 지금 효과의 그림(오류 0 · 칸 수만큼 canvas)
 * ⛔고정 대기 0(조건 대기 · poll 6초 = 채점 «6초 기다려도»).
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
/* 현빈 12765 Q2 — GIF 단추 = 표준 GIF 절 몸(첫 접힘) · 누르기 전 사람 길대로 절 머리 접기 단추(＋)를 누름(펼쳐 있으면 그대로) */
const openGif = async (page) => { await page.waitForSelector('#open-anim-btn', { state: 'attached' }); const t = page.locator('#panel-right .prop-section[data-sec="gif"] > .prop-sec-head [data-fold-for]'); if ((await t.count()) && (await t.getAttribute('aria-expanded')) !== 'true') await t.click(); };

test('W1 효과 연달아 바꿔도 미리보기 칸 그림이 남는다(흰 칸 아님)', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => {
    window.__admin = { state: () => ({ isAdmin: true }) };
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection();
    window.selectSection(c.querySelector('.section-block'));
    const made = window.addSlideBlock();
    made.block.querySelectorAll('.sld-cell').forEach((cell) => { cell.dataset.bg = '#ff0000'; cell.style.backgroundColor = '#ff0000'; });
    window.renderSlideBlock(made.block);
    made.block.scrollIntoView({ block: 'center' });
    window.selectBlock(made.block.id);
    return made.block.id;
  });
  await openGif(page);   // ★기대 바뀜(12765 Q2) — GIF 단추 = 접힌 GIF 절 몸 · 머리 접기 단추로 펼침
  await page.click('#open-anim-btn');
  const red = () => page.evaluate(() => {
    const cv = document.getElementById('anim-preview-canvas'); if (!cv || !cv.width) return -1;
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0;
    for (let i = 0; i < d.length; i += 16) if (d[i] > 200 && d[i + 1] < 60 && d[i + 2] < 60) n++;
    return n;
  });
  await expect.poll(red, { message: '[전제] 첫 미리보기에 빨강 칸', timeout: 6000 }).toBeGreaterThan(50);
  for (const fx of ['slide-fade', 'slide-vflow', 'slide-fade']) await page.click(`#anim-list .anim-item[data-id="${fx}"]`);
  const diag = () => page.evaluate((id) => { const b = document.getElementById(id), s = b._sldImgs; return { key: s?.key?.slice(0, 12), err: s?.err || null, imgs: (s?.imgs || []).map((x) => (x ? x.tagName || 'obj' : null)) }; }, id);
  await expect.poll(red, { message: `★효과 바꾼 뒤 미리보기에 빨강(흰 칸 아님) · ${JSON.stringify(await diag())}`, timeout: 6000 }).toBeGreaterThan(50);
  const d = await diag();
  expect([d.err, d.imgs.every(Boolean), d.imgs.length], `★지금 효과 그림 = 칸 셋 · 오류 0 · ${JSON.stringify(d)}`).toEqual([null, true, 3]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* W2 — 미카사 원문(humanqa 12 · 판 ef03022b9): «효과 10개(가로 흐름~격자 줌아웃) 0.9초 간격 클릭 · 효과를 바꾼 뒤 미리보기 칸이 사진 없이 흰 칸만(6초 · 실화면도)».
 *   칸 안 = 진짜 «사진»(img · data URL 빨강) · 효과 10개를 목록 순서대로 쉼 없이 클릭(찍기가 겹치게) → 미리보기에 빨강 · 캔버스 재생 전 _sldImgs 도 사진 셋 */
test('W2 사진 칸 · 효과 10개 연달아 → 미리보기 사진 남음', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const id = await page.evaluate(async () => {
    window.__admin = { state: () => ({ isAdmin: true }) };
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection();
    window.selectSection(c.querySelector('.section-block'));
    const made = window.addSlideBlock();
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = '#ff0000'; x.fillRect(0, 0, 64, 64);
    const url = cv.toDataURL('image/png');
    made.block.querySelectorAll('.sld-cell').forEach((cell) => { cell.insertAdjacentHTML('beforeend', `<img src="${url}" style="display:block;width:100%;height:100%;object-fit:cover;">`); });
    await Promise.all([...made.block.querySelectorAll('.sld-cell img')].map((im) => im.decode().catch(() => {})));
    made.block.scrollIntoView({ block: 'center' });
    window.selectBlock(made.block.id);
    return made.block.id;
  });
  await openGif(page);   // ★기대 바뀜(12765 Q2) — GIF 단추 = 접힌 GIF 절 몸 · 머리 접기 단추로 펼침
  await page.click('#open-anim-btn');
  const red = () => page.evaluate(() => {
    const cv = document.getElementById('anim-preview-canvas'); if (!cv || !cv.width) return -1;
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0;
    for (let i = 0; i < d.length; i += 16) if (d[i] > 200 && d[i + 1] < 60 && d[i + 2] < 60) n++;
    return n;
  });
  await expect.poll(red, { message: '[전제] 첫 미리보기에 사진(빨강)', timeout: 6000 }).toBeGreaterThan(50);
  const ids = await page.evaluate(() => [...document.querySelectorAll('#anim-list .anim-item')].map((e) => e.dataset.id));
  for (const fx of ids.slice(1, 11)) await page.click(`#anim-list .anim-item[data-id="${fx}"]`);
  const last = ids.slice(1, 11).pop();
  const diag = () => page.evaluate((id) => { const s = document.getElementById(id)._sldImgs; return { fx: document.querySelector('#anim-list .anim-item.active')?.dataset.id, err: s?.err || null, imgs: (s?.imgs || []).map((x) => (x ? 1 : 0)) }; }, id);
  await expect.poll(red, { message: `★효과 10개 뒤(${last}) 미리보기에 사진 · ${JSON.stringify(await diag())}`, timeout: 6000 }).toBeGreaterThan(50);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* W3 — ★미카사 Q-236 단서: 칸 사진 = 외부화 goya-asset://(칸 클릭 → Standard 에셋 → PNG 끌어놓기) · GIF 파일엔 정상 · 미리보기만 흰 칸.
 *   뿌리 가설 = 미리보기는 H2C(199 · forceH2C)로 찍는데 html2canvas 는 goya-asset:// 를 못 읽는다(thumb-goya-asset T-149 와 같은 뿌리) · GIF 저장은 native.
 *   장면 = asset-upload-goya 와 같은 꼴: electronAPI Proxy 로 assets:readAsDataUri(IPC)만 진짜 바이트(빨강 PNG)를 준다 · 칸 img src = goya-asset://p1/ast_red.png */
test('W3 칸 사진이 goya-asset:// 여도 미리보기에 사진 화소', async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const warns = [];
  page.on('console', (m) => { if (m.type() === 'warning' && /\[slide\]/.test(m.text())) warns.push(m.text()); });
  const id = await page.evaluate(async () => {
    window.__admin = { state: () => ({ isAdmin: true }) };
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = '#ff0000'; x.fillRect(0, 0, 64, 64);
    const red = cv.toDataURL('image/png');
    window.activeProjectId = 'p1';
    const read = async () => ({ ok: true, dataUri: red });
    window.electronAPI = new Proxy(window.electronAPI, { get: (t, k) => (k === 'assetsReadAsDataUri' ? read : t[k]) });   // ⛔{...} 로 펼치지 마라 — 하네스 가짜는 Proxy
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection();
    window.selectSection(c.querySelector('.section-block'));
    const made = window.addSlideBlock();
    made.block.querySelectorAll('.sld-cell').forEach((cell) => { cell.insertAdjacentHTML('beforeend', '<img src="goya-asset://p1/ast_red.png" style="display:block;width:100%;height:100%;object-fit:cover;">'); });
    made.block.scrollIntoView({ block: 'center' });
    window.selectBlock(made.block.id);
    return made.block.id;
  });
  await openGif(page);   // ★기대 바뀜(12765 Q2) — GIF 단추 = 접힌 GIF 절 몸 · 머리 접기 단추로 펼침
  await page.click('#open-anim-btn');
  const red = () => page.evaluate(() => {
    const cv = document.getElementById('anim-preview-canvas'); if (!cv || !cv.width) return -1;
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0;
    for (let i = 0; i < d.length; i += 16) if (d[i] > 200 && d[i + 1] < 60 && d[i + 2] < 60) n++;
    return n;
  });
  await expect.poll(red, { message: `★처음 미리보기에 goya-asset 사진(빨강) · 경고 ${JSON.stringify(warns)}`, timeout: 6000 }).toBeGreaterThan(50);
  await page.click('#anim-list .anim-item[data-id="slide-fade"]');
  await expect.poll(red, { message: `★효과 바꾼 뒤도 사진 · 경고 ${JSON.stringify(warns)}`, timeout: 6000 }).toBeGreaterThan(50);
  expect(errs, errs.join(' | ')).toEqual([]);
});
