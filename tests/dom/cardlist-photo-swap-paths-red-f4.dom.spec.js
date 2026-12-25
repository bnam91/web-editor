/* cardlist-photo-swap-paths-red-f4 — 카드 목록 Overlay · 눈 끔 · «사진이 바뀌는 다른 길» 셋 빨 먼저(f4 · 지디 GO 261226 · 탑 · 판 ce2f01f26 · 앱 0)
 *   자 = f8 deae96a70 T-swap(어두운 사진 #203040 → 칸 Design › Fill › 고르개 이미지 탭 밝은 사진 #f0f0e0 · 글 흰 그대로 ✘ · 다시 열면 ✅) 의 곁 길.
 *   장면 = T-swap 과 같음: 새 섹션 + Card List · 사진(loadImageToAsset · 처음 넣기 길) · 제목 친 글(진짜 두 번 누름 + 키) · Overlay · 라벨 눈 끔 → 글 톤 = 사진 따라감.
 *   길(모두 «다시 열기 없이» · 잣대 = 제목 글 ↔ 보이는 바탕(사진) 대비 ≥3 · 톤 = 상대 휘도 0.179 가름):
 *     ⓐ 사진 바꿈(T-swap 고르개 길 · 잣대 안 함 = f8 몫) 뒤 ⌘Z = 옛 어두운 사진 → 글 밝음 · ⇧⌘Z = 밝은 사진 → 글 어두움
 *     ⓑ 카드 둘(행 띠 «복사» → ⌘V 몸) · 카드1 어두운 · 카드2 밝은 사진(둘 다 처음 넣기 길 · [전제] 둘 다 대비 ≥3)
 *        → 카드2 칸 복사(frameGridCopyCells = 칸 메뉴 «복사» 몸) → 카드1 칸만 고름 → ⌘V 몸 frameGridPasteCells → 카드1 = 새(밝은) 사진 기준 글 어두움
 *     ⓒ 카드 복제(행 띠 «복사» → ⌘V 몸 · [전제] 사본 사진 = 원본 사진) → 사본 사진을 밝은 것으로 갈음(고르개 길) → 사본 글 어두움 · 원본 글 밝음 그대로
 *   대조: 같은 길을 사용자 글 색 #ff0000(제목 Design 글자색) 으로 = 매 걸음 255,0,0 그대로 · 양성대조 = 자동 글 셋이 이 판(ce2f01f26)에서 빨이어야.
 *   ce2f01f26 실측(×1): ⓒ 자동 빨(사본 글 255 ↔ 밝은 사진 1.15) · ⓐ·ⓑ 자동 초(⌘Z 흰 글 13.48 · ⇧⌘Z·붙임 17 글 16.41) · 사용자 셋 초 —
 *     잣대는 산 것: ⓐ 안 사진 바꿈 직후(잣대 안 함) 같은 잣대가 255 ↔ 240,240,224 = 1.15 잡음(f8 T-swap 값과 같음).
 *   [전제] 사진이 정말 바뀜 = 칸 data-bg-img 가 바라는 값(옛 어두운 값 · 밝은 칸 값)과 같음 — 아니면 대비 셈이 거짓이라 빨이 아니라 멈춤.
 *   ⛔⌘C/⌘V/⌘D 진짜 키 0(탑 규칙) → 앱 입구 몸(frameGridCopyCells·frameGridPasteCells · 행 띠 메뉴 «복사») · ⌘Z/⇧⌘Z = 진짜 키 · 고정 대기 0(조건 기다림만).
 *   도우미(installRuler·fresh·pick·design·setMode·setEye·고르개 사진 바꿈 손) = f8 deae96a70 cardlist-label-torture-f8 에서 베낌(같은 잣대로 재려고).
 * 안 잰 것: 다시 열기(T-swap 몫) · Separate · 눈 켬 · PNG. */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const DARK = [0x20, 0x30, 0x40], LIGHT = [0xf0, 0xf0, 0xe0];
const MIN_CONTRAST = 3;
const _lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const toneOf = (rgbStr) => (_lum(rgbStr.split(',').map(Number)) > 0.179 ? '밝음' : '어두움');
const want = (img) => (_lum(img) > 0.179 ? '어두움' : '밝음');   // 밝은 바탕 = 어두운 글

function installRuler() {
  const P = (s) => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return [0, 0, 0, 0]; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; };
  const mix = (top, base) => [0, 1, 2].map((i) => top[i] * top[3] + base[i] * (1 - top[3]));
  const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  window.__cla = {
    P, mix, lum, cr,
    /* 라벨 칸 «아래»에 보이는 색 — 조상으로 올라가며 칠을 모아 겹침(배경 그림 url = 사진 색 · 불투명 만나면 멈춤 · 바닥 = 흰 종이) */
    under(lab, img) {
      const layers = []; let e = lab.parentElement;
      while (e && e.id !== 'canvas' && e !== document.body) {
        const cs = getComputedStyle(e);
        if (/url\(/.test(cs.backgroundImage)) { layers.push([...img, 1]); break; }
        const c = P(cs.backgroundColor); if (c[3] > 0) { layers.push(c); if (c[3] >= 1) break; }
        e = e.parentElement;
      }
      let base = [255, 255, 255]; for (let i = layers.length - 1; i >= 0; i--) base = mix(layers[i], base);
      return base;
    },
    card(cell, img) {
      const lab = cell.querySelector('[data-card-role="label"]');
      const t = cell.querySelector('[data-card-role="title"] .tb-h1'), b = cell.querySelector('[data-card-role="body"] .tb-body');
      if (!lab) return { err: '라벨 칸 없음' };
      const lcs = getComputedStyle(lab), bg = P(lcs.backgroundColor);
      const under = this.under(lab, img), eff = mix(bg, under);
      const col = (x) => (x ? P(getComputedStyle(x).color) : null);
      const tc = col(t), bc = col(b);
      const lh = t ? parseFloat(getComputedStyle(t).lineHeight) || parseFloat(getComputedStyle(t).fontSize) * 1.2 : 0;   // 'normal' 이면 글 크기 × 1.2
      const r = (x) => Math.round(x);
      return {
        bg: bg.slice(0, 3).map(r).join(',') + '/' + (+bg[3].toFixed(3)), bgA: +bg[3].toFixed(3), dataBg: lab.dataset.bg || '', hidden: lab.dataset.fillHidden === '1',
        labShown: lcs.display !== 'none' && lab.getBoundingClientRect().height > 0,
        under: under.map(r).join(','), eff: eff.map(r).join(','),
        title: t ? { text: t.textContent.trim().slice(0, 40), ph: t.dataset.isPlaceholder === 'true', color: tc.slice(0, 3).join(','), op: +getComputedStyle(t).opacity, cr: +cr(tc, eff).toFixed(2), lines: lh ? Math.round(t.offsetHeight / lh) : 0 } : null,
        body: b ? { ph: b.dataset.isPlaceholder === 'true', color: bc.slice(0, 3).join(','), op: +getComputedStyle(b).opacity, cr: +cr(bc, eff).toFixed(2) } : null,
        toneAttr: [t?.closest('.text-block'), t].map((x) => x?.getAttribute('data-tone-auto')).find((v) => v != null) ?? null,
      };
    },
    host(id, img) {
      const h = document.getElementById(id); if (!h) return null;
      const cells = [...h.children].filter((c) => c.dataset.gridCell === 'true');
      return { id, pos: h.dataset.cardLabelPos || 'bottom', cards: cells.map((c) => this.card(c, img)) };   // 속성 없음 = Separate 기본 «Below»(패널 Label position Below 켜짐) — 배치 갔다 오면 'bottom' 이 박혀서 같은 뜻으로 읽음
    },
    panel() {
      const g = (i) => document.getElementById(i);
      if (!g('cdl-label-color-alpha') || !g('cdl-label-color-alpha').offsetParent) return null;
      return { hex: g('cdl-label-color-hex')?.value, a: g('cdl-label-color-alpha')?.value, eye: g('cdl-label-fill-eye')?.getAttribute('aria-pressed'),
        mode: [...document.querySelectorAll('[data-cdl="label:mode"]')].find((x) => x.classList.contains('active'))?.dataset.mode || null };
    },
  };
}

const raf2 = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const cells = (page, id) => page.evaluate((i) => [...document.getElementById(i).children].filter((c) => c.dataset.gridCell === 'true').length, id);
const bgImgs = (page, id) => page.evaluate((i) => [...document.getElementById(i).children].filter((c) => c.dataset.gridCell === 'true').map((c) => c.dataset.bgImg || ''), id);
const card = (page, id, k, img) => page.evaluate(([i, k, im]) => window.__cla.card([...document.getElementById(i).children].filter((c) => c.dataset.gridCell === 'true')[k], im), [id, k, img]);
/* 글 색이 바라는 것이 될 때까지 3초까지 조건 기다림(안 되면 그대로 잼 → 빨이면 진짜 안 따라감) */
const settle = (page, id, k, wantColor) => page.waitForFunction(([i, k, w]) => { const c = [...document.getElementById(i).children].filter((x) => x.dataset.gridCell === 'true')[k];
  const t = c && c.querySelector('[data-card-role="title"] .tb-h1'); if (!t) return false; const v = getComputedStyle(t).color.match(/\d+/g).slice(0, 3).map(Number);
  if (w === 'user') return v.join(',') === '255,0,0'; const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
  const L = 0.2126 * f(v[0]) + 0.7152 * f(v[1]) + 0.0722 * f(v[2]); return (L > 0.179 ? '밝음' : '어두움') === w; }, [id, k, wantColor], { timeout: 3000 }).then(() => '맞춤', () => '3초 안 안 맞음');

async function boot(page) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.addInitScript(installRuler);
  const log = []; page.on('console', (m) => { if (m.type() === 'error') log.push('console: ' + m.text().slice(0, 160)); });
  const errs = await bootApp(page);
  return { log, errs };
}
async function fresh(page) {
  return page.evaluate(async () => {
    window.applyProjectData({ version: 2, currentPageId: 'page_1', pages: [{ id: 'page_1', name: 'Page 1', label: '', pageSettings: { bg: '#ffffff', padX: 0 }, canvas: '' }] });
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec);
    await window.addCardListBlock();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const hs = document.querySelectorAll('#canvas .cardlist-block');
    return hs.length === 1 ? hs[0].id : null;
  });
}
async function pick(page, id) {
  await page.evaluate((i) => { const h = document.getElementById(i); window.deselectAll?.(); h._layerItem?.click(); }, id);
  await page.waitForFunction((i) => document.getElementById(i)?.classList.contains('selected'), id, { timeout: 5000 });
  const tab = page.locator('#panel-right .panel-tab[data-rp-tab="component"]');
  if (await tab.getAttribute('aria-selected') !== 'true') await tab.click();
  await page.locator('#cdl-label-color-alpha').waitFor({ state: 'visible', timeout: 5000 });
}
async function design(page, id) {
  await page.evaluate((i) => { const h = document.getElementById(i); window.deselectAll?.(); h._layerItem?.click(); }, id);
  await page.waitForFunction((i) => document.getElementById(i)?.classList.contains('selected'), id, { timeout: 5000 });
  const tab = page.locator('#panel-right .panel-tab[data-rp-tab="design"]');
  if (await tab.getAttribute('aria-selected') !== 'true') await tab.click();
  await page.locator('#ss-grid-cols').waitFor({ state: 'visible', timeout: 5000 });
}
async function setMode(page, mode) { await page.click(`[data-cdl="label:mode"][data-mode="${mode}"]`); await raf2(page); }
async function setEye(page, eye) { const p = await page.getAttribute('#cdl-label-fill-eye', 'aria-pressed'); if ((p === 'true') !== (eye === 'off')) { await page.click('#cdl-label-fill-eye'); await raf2(page); } }
async function typeTitleAt(page, id, k, text) {
  const t = page.locator(`#${id} [data-card-role="title"] .tb-h1`).nth(k);
  for (let i = 0; i < 5; i++) {
    const bb = await t.boundingBox();
    await page.mouse.dblclick(bb.x + bb.width / 2, bb.y + bb.height / 2);
    if (await page.waitForFunction(() => !!document.querySelector('.text-block.editing'), null, { timeout: 1500 }).then(() => true, () => false)) break;
  }
  await page.waitForFunction(() => !!document.querySelector('.text-block.editing'), null, { timeout: 3000 });
  await page.keyboard.press('Meta+a'); await page.keyboard.type(text);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('.text-block.editing'), null, { timeout: 3000 });
}
/* 처음 넣기 길(파일 고름 몸 loadImageToAsset) — k 번째 카드 사진 칸 */
async function photoAt(page, id, k, rgb) {
  await page.evaluate(async ([i, k, rgb]) => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d'); x.fillStyle = `rgb(${rgb.join(',')})`; x.fillRect(0, 0, 64, 64);
    const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
    await window.loadImageToAsset(document.querySelectorAll(`#${i} [data-card-role="img"]`)[k], new File([blob], 'p.png', { type: 'image/png' }));
  }, [id, k, rgb]);
  await page.waitForFunction(([i, k]) => document.querySelectorAll(`#${i} [data-card-role="img"]`)[k]?.classList.contains('has-image'), [id, k], { timeout: 5000 });
}
async function userColorAt(page, id, k) {
  await page.evaluate(([i, k]) => { const tb = document.querySelectorAll(`#${i} [data-card-role="title"]`)[k]; window.deselectAll?.(); (tb._layerItem || tb).click(); }, [id, k]);
  const tab = page.locator('#panel-right .panel-tab[data-rp-tab="design"]');
  if (await tab.isEnabled() && await tab.getAttribute('aria-selected') !== 'true') await tab.click();
  const hex = page.locator('#panel-right input[type="color"][aria-label="글자색"]').first().locator('xpath=ancestor::*[contains(@class,"prop-color-field")][1]//input[contains(@class,"prop-color-hex")]');
  await hex.waitFor({ state: 'visible', timeout: 5000 });
  await hex.fill('FF0000'); await hex.press('Enter'); await raf2(page);
}
/* 카드 복제 = 행 띠 오른쪽 클릭 «복사» → ⌘V 몸(f8 dupcard 손) */
async function dupCard(page, id) {
  const n0 = await cells(page, id);
  await design(page, id);
  const band = await page.evaluate(() => { const b = [...document.querySelectorAll('#ss-handles-overlay .fg-band')].find((e) => e.dataset.axis === 'row' || /row/.test(e.className) || e.title?.includes('행')); if (!b) return null; const r = b.getBoundingClientRect(); return r.width > 0 ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; });
  expect(band, '[전제] 행 띠(.fg-band) 화면에 있음').toBeTruthy();
  await page.mouse.click(band.x, band.y, { button: 'right' });
  const it = page.locator('.fg-band-menu .bcm-item').filter({ hasText: /^(복사|Copy)$/ });   // train 영어 글(«Copy») · 옛 «복사» 둘 다
  await it.waitFor({ state: 'visible', timeout: 3000 }); await it.click();
  expect(await page.evaluate(() => !!window.frameGridPasteCells()), '[전제] ⌘V 몸 frameGridPasteCells 참').toBe(true);
  await page.waitForFunction(([i, n]) => [...document.getElementById(i).children].filter((c) => c.dataset.gridCell === 'true').length > n, [id, n0], { timeout: 5000 });
}
/* 사진 바꿈 = 칸 고름(레이어 줄) › Design › Fill 색 칸 › 고르개 «이미지» 탭 › 이미지 칸 → 파일 고름 창(f8 T-swap 손) */
async function swapPhotoAt(page, id, k, rgb) {
  const b64 = await page.evaluate((c) => { const q = document.createElement('canvas'); q.width = 64; q.height = 64; const x = q.getContext('2d'); x.fillStyle = `rgb(${c.join(',')})`; x.fillRect(0, 0, 64, 64); return q.toDataURL('image/png').split(',')[1]; }, rgb);
  const before = await page.evaluate(([i, k]) => { const cell = [...document.getElementById(i).children].filter((c) => c.dataset.gridCell === 'true')[k]; window.deselectAll?.(); cell._layerItem?.click(); return cell.dataset.bgImg || ''; }, [id, k]);
  const dtab = page.locator('#panel-right .panel-tab[data-rp-tab="design"]');
  if (await dtab.getAttribute('aria-selected') !== 'true') await dtab.click();
  if (!(await page.locator('#ss-bg-color').count())) await page.click('#ss-fill-add');
  await page.locator('#ss-bg-color').locator('xpath=ancestor::*[contains(@class,"prop-color-swatch")][1]').click();
  await page.locator('.goya-cp-popover .goya-cp-tab[data-tab="image"]').click();
  const [fc] = await Promise.all([page.waitForEvent('filechooser', { timeout: 5000 }), page.locator('.goya-cp-popover [data-el="imgZone"]').click()]);
  await fc.setFiles({ name: 'swap.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') });
  await page.waitForFunction(([i, k, b]) => ([...document.getElementById(i).children].filter((c) => c.dataset.gridCell === 'true')[k].dataset.bgImg || '') !== b, [id, k, before], { timeout: 8000 });
  await page.keyboard.press('Escape'); await raf2(page);   // 고르개 닫음
  return before;
}
/* 장면: 카드 n 장 · 사진(처음 넣기) · 제목 친 글 · (사용자 색) · Overlay · 눈 끔 */
async function scene(page, v, photos) {
  const id = await fresh(page);
  expect(id, '[전제] 카드 리스트 한 개').toBeTruthy();
  for (let k = 1; k < photos.length; k++) await dupCard(page, id);
  expect(await cells(page, id), `[전제] 카드 ${photos.length} 장`).toBe(photos.length);
  for (let k = 0; k < photos.length; k++) await photoAt(page, id, k, photos[k]);
  for (let k = 0; k < photos.length; k++) await typeTitleAt(page, id, k, k ? `카드 ${k + 1}` : '가을 신상');
  if (v === 'user') for (let k = 0; k < photos.length; k++) await userColorAt(page, id, k);
  await pick(page, id); await setMode(page, 'overlay'); await setEye(page, 'off');
  for (let k = 0; k < photos.length; k++) {
    await settle(page, id, k, v === 'user' ? 'user' : want(photos[k]));
    const c = await card(page, id, k, photos[k]);
    expect({ eff: c.eff, hidden: c.hidden, ph: c.title.ph }, `[전제] 카드${k + 1} 눈 끔 · 보이는 바탕 = 사진 · 친 글(${JSON.stringify(c.title)})`).toEqual({ eff: photos[k].join(','), hidden: true, ph: false });
    if (v === 'user') expect(c.title.color, `[전제] 카드${k + 1} 사용자 글 색`).toBe('255,0,0');
    else expect({ tone: toneOf(c.title.color), ok: c.title.cr >= MIN_CONTRAST }, `[전제] 카드${k + 1} 처음 넣기 길 글 톤·대비(${c.title.color} ↔ ${c.eff} · ${c.title.cr})`).toEqual({ tone: want(photos[k]), ok: true });
  }
  return id;
}
/* 걸음 판정 — 자동 = 톤·대비 ≥3 · 사용자 = 255,0,0 */
async function judge(page, id, k, img, v, tag) {
  const waited = await settle(page, id, k, v === 'user' ? 'user' : want(img));
  const c = await card(page, id, k, img);
  const got = v === 'user' ? { color: c.title.color } : { tone: toneOf(c.title.color), crOk: c.title.cr >= MIN_CONTRAST };
  const exp = v === 'user' ? { color: '255,0,0' } : { tone: want(img), crOk: true };
  console.log(`[${tag}] 카드${k + 1}`, JSON.stringify({ color: c.title.color, eff: c.eff, cr: c.title.cr, waited, toneAttr: c.toneAttr }));
  expect.soft(got, `${tag} · 카드${k + 1} 글 ${c.title.color} ↔ 보이는 바탕 ${c.eff} · 대비 ${c.title.cr} · 기다림 ${waited} · toneAttr ${c.toneAttr}`).toEqual(exp);
}
const noErr = (E, tag) => expect.soft([...E.log, ...E.errs], `${tag} 콘솔·페이지 오류 0`).toEqual([]);

for (const v of ['auto', 'user']) {
  const V = v === 'auto' ? '자동 글' : '사용자 글 색 #ff0000';
  test(`ⓐ ${V} — 사진 바꿈 뒤 ⌘Z 옛 사진 · ⇧⌘Z 새 사진 = 글 따라감(다시 열기 없이)`, async ({ page }) => {
    test.setTimeout(180000);
    const E = await boot(page);
    const id = await scene(page, v, [DARK]);
    const darkSrc = (await bgImgs(page, id))[0];
    await swapPhotoAt(page, id, 0, LIGHT);
    const lightSrc = (await bgImgs(page, id))[0];
    expect(lightSrc && lightSrc !== darkSrc, '[전제] 고르개 길로 사진 바뀜').toBe(true);
    { const w = await settle(page, id, 0, v === 'user' ? 'user' : want(LIGHT)); const c = await card(page, id, 0, LIGHT); console.log('[ⓐ 사진 바꿈 직후(잣대 안 함 · f8 T-swap 몫)] 카드1', JSON.stringify({ color: c.title.color, eff: c.eff, cr: c.title.cr, waited: w })); }
    await page.evaluate(() => { window.deselectAll?.(); document.activeElement?.blur?.(); });
    await page.keyboard.press('Meta+z'); await raf2(page);
    expect((await bgImgs(page, id))[0], '[전제] ⌘Z = 옛 어두운 사진').toBe(darkSrc);
    await judge(page, id, 0, DARK, v, `ⓐ ⌘Z(밝은→어두운 사진)`);
    await page.keyboard.press('Meta+Shift+z'); await raf2(page);
    expect((await bgImgs(page, id))[0], '[전제] ⇧⌘Z = 밝은 사진').toBe(lightSrc);
    await judge(page, id, 0, LIGHT, v, `ⓐ ⇧⌘Z(어두운→밝은 사진)`);
    noErr(E, 'ⓐ');
  });
  test(`ⓑ ${V} — 밝은 사진 카드 칸 복사 → 어두운 칸에 ⌘V 몸 = 새 사진 기준 글`, async ({ page }) => {
    test.setTimeout(180000);
    const E = await boot(page);
    const id = await scene(page, v, [DARK, LIGHT]);
    const src = await bgImgs(page, id);
    const copied = await page.evaluate((i) => { const cs = [...document.getElementById(i).children].filter((c) => c.dataset.gridCell === 'true'); return window.frameGridCopyCells([cs[1]]); }, id);
    expect(copied, '[전제] 카드2 칸 복사(frameGridCopyCells) 참').toBe(true);
    await page.evaluate((i) => { const c = [...document.getElementById(i).children].filter((x) => x.dataset.gridCell === 'true')[0]; window.deselectAll?.(); c._layerItem?.click(); }, id);
    expect(await page.evaluate(() => !!window.frameGridPasteCells()), '[전제] 카드1 칸만 고름 · ⌘V 몸 frameGridPasteCells 참').toBe(true);
    await raf2(page);
    expect(await bgImgs(page, id), '[전제] 붙인 뒤 카드1 사진 = 카드2 밝은 사진').toEqual([src[1], src[1]]);
    await judge(page, id, 0, LIGHT, v, `ⓑ 붙여넣기로 덮은 카드1(어두운→밝은 사진)`);
    await judge(page, id, 1, LIGHT, v, `ⓑ 복사 원본 카드2(그대로)`);
    noErr(E, 'ⓑ');
  });
  test(`ⓒ ${V} — 카드 복제 뒤 사본 사진 갈음 = 사본 글 따라감 · 원본 그대로`, async ({ page }) => {
    test.setTimeout(180000);
    const E = await boot(page);
    const id = await scene(page, v, [DARK]);
    await dupCard(page, id);
    const s0 = await bgImgs(page, id);
    expect({ n: s0.length, same: s0[1] === s0[0] && !!s0[0] }, '[전제] 복제 = 카드 둘 · 사본 사진 = 원본 사진').toEqual({ n: 2, same: true });
    await judge(page, id, 1, DARK, v, `ⓒ 복제 직후 사본(어두운 사진)`);
    await swapPhotoAt(page, id, 1, LIGHT);
    const s1 = await bgImgs(page, id);
    expect({ orig: s1[0] === s0[0], copy: s1[1] !== s0[1] && !!s1[1] }, '[전제] 사본만 사진 바뀜').toEqual({ orig: true, copy: true });
    await judge(page, id, 1, LIGHT, v, `ⓒ 사본 사진 갈음 뒤(어두운→밝은)`);
    await judge(page, id, 0, DARK, v, `ⓒ 원본(어두운 사진 그대로)`);
    noErr(E, 'ⓒ');
  });
}
