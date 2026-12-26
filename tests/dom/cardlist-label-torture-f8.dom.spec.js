/* cardlist-label-torture-f8.dom.spec.js — 카드 리스트 라벨 Fill(색·%·눈) 괴롭히기 표(현빈·지디 261226 GO · 탑 · f8 · 판 9fa66a37c)
 *   ★사용자 손으로만 짰다 — 고친 손 문서·커밋 글·f4 시험·실앱 보고를 안 열고, 화면(패널·캔버스)을 띄워 본 것만으로 짬.
 *   기능(사용자 눈): Card List 블럭 › Card 절 › Label › «Fill (all cards)» 줄 = 색 · % · 눈.
 *     % = 라벨 바탕 투명도 · 눈 = 라벨 바탕 칠만 숨김(글은 보임 · 자동 글 색이면 보이는 바탕 따라 바뀜 · 사용자가 고른 글 색은 그대로).
 *   표 = 배치 2(Separate·Overlay) × 내용 4(친 글 · 자리글 · 긴 글(두 줄 넘침) · 사진 없는 카드) × % 3(0·50·100) × 눈 2(켬·끔) = 48 상태
 *        × 길 9(저장→다시 열기 · ⌘Z 5 · ⇧⌘Z 5 · 카드 복제 · 블럭 복사·붙이기 · 카드 추가/삭제 · 배치 바꿈 · PNG · HTML) — 줄이지 않고 다 칸.
 *   덧 U = 사용자가 고른 글 색(빨강 E8452C) 4 상태 × 길 3(바탕 · 다시 열기 · ⌘Z/⇧⌘Z).
 *   상태마다 잼: 라벨 바탕 계산 색·알파 · 글 보임(대비 = 글 색 ↔ «보이는 바탕»(라벨 칠을 그 아래 층 위에 겹친 색)) · 패널 칸(%·눈·색·배치) = 화면 · 콘솔 오류 0.
 *   길 뒤 = «같은 상태 그대로»(복제·붙인 사본·새 카드 포함).
 *   사진 = 64×64 단색 #203040(어두운 사진 · 대비 계산을 숫자로 하려고) · 파일 고름 길(loadImageToAsset)로 넣음.
 *   입구: 글 = 진짜 마우스 두 번 누름 + 키 · 패널 = 진짜 클릭·입력 · 고름 = 레이어 줄 누름 · ⌘Z/⇧⌘Z = 키.
 *     ⛔⌘C/⌘V/⌘D 진짜 키 0(탑 규칙) → 복사·붙이기 = 앱 입구 copySelected/pasteClipboard(⌘C/⌘V 몸) · 카드 복제 = 행 띠 오른쪽 클릭 «복사» → ⌘V 몸 frameGridPasteCells(⌘D 는 칸에서 앱이 막음 «칸은 복제할 수 없어요»).
 *   못 재는 칸(표 머리에 «안 잼» + 까닭): 진짜 OS 파일 저장·다시 켜기(electronAPI 가짜 → serializeProject→applyProjectData 로 갈음) ·
 *     PNG 의 Electron 메인 프로세스 캡처 본체(capture-section-cdp → 같은 CDP Page.captureScreenshot 로 흉내 · 앱 내보내기 몸은 진짜).
 *   판정은 지디 — 빨이면 고치지 않고 칸 이름·기대/실제·재현 손을 expect.soft 글과 TORTURE_OUT 줄에 남김. ⛔고정 대기 0(rAF·조건 기다림만).
 *   TORTURE_OUT=<dir> 이면 테스트마다 <dir>/<이름>.jsonl 로 칸 줄을 씀(표 tsv 는 그걸 모아 만듦). */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp } = require('./_root-harness.js');

const LAYOUTS = ['separate', 'overlay'];
const CONTENTS = ['typed', 'ph', 'long', 'nophoto'];
const ALPHAS = [0, 50, 100];
const EYES = ['on', 'off'];
const KO = { separate: 'Separate', overlay: 'Overlay', typed: '친 글', ph: '자리글', long: '긴 글', nophoto: '사진 없는 카드', on: '눈 켬', off: '눈 끔' };
const IMG = [0x20, 0x30, 0x40];
const LABEL_RGB = [162, 171, 184];   // 기본 라벨 색 A2ABB8(패널에 보이는 값)
const USER_HEX = 'E8452C', USER_RGB = [232, 69, 44];
const TYPED = '가을 신상';
const LONG = '가을 겨울 신상품 기획전 한정 수량 특가 이벤트 지금 바로 만나보세요 놓치지 마세요';
const MIN_CONTRAST = 3;   // WCAG 큰 글(제목 32~40px) AA
/* 톤 = 밝음/어두움 — 흰 글·검은 글 대비가 같아지는 상대 휘도 0.179 를 가름 선으로(그 위 = 밝은 바탕 쪽 = 어두운 글이 맞는 편) */
const _lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const toneOf = (rgbStr) => (_lum(rgbStr.split(',').map(Number)) > 0.179 ? '밝음' : '어두움');

/* 페이지 안 잣대(앱 뜨기 전에 심음 — applyProjectData 로 문서를 갈아도 남음) */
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
const M = (page, id) => page.evaluate(([i, img]) => window.__cla.host(i, img), [id, IMG]);

async function boot(page) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.addInitScript(installRuler);
  const log = []; page.on('console', (m) => { if (m.type() === 'error') log.push('console: ' + m.text().slice(0, 160)); });
  const errs = await bootApp(page);
  /* 실앱 PNG = main.js 'capture-section-cdp' — 하네스 electronAPI 는 null ⇒ 같은 CDP 명령을 흉내(checker-asset-tone installCdpCapture 와 같은 손) */
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height, scale = 1 }) => (await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale }, captureBeyondViewport: true, fromSurface: true })).data);
  await page.evaluate(() => { const old = window.electronAPI; window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : old[k]) }); });
  return { log, errs };
}

/* 새 문서 + 섹션 + 카드 리스트(메뉴 «Card List» 와 같은 입구) */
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
/* 고름 = 레이어 줄 누름 → Component 탭 → Label 줄 보임 */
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
async function typeTitle(page, id, text) {
  const t = page.locator(`#${id} [data-card-role="title"] .tb-h1`).first();
  for (let i = 0; i < 5; i++) {
    const bb = await t.boundingBox();
    await page.mouse.dblclick(bb.x + bb.width / 2, bb.y + bb.height / 2);
    const ed = await page.waitForFunction(() => !!document.querySelector('.text-block.editing'), null, { timeout: 1500 }).then(() => true, () => false);
    if (ed) break;
  }
  await page.waitForFunction(() => !!document.querySelector('.text-block.editing'), null, { timeout: 3000 });
  await page.keyboard.press('Meta+a'); await page.keyboard.type(text);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('.text-block.editing'), null, { timeout: 3000 });
}
async function photo(page, id) {
  await page.evaluate(async ([i, img]) => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d'); x.fillStyle = `rgb(${img.join(',')})`; x.fillRect(0, 0, 64, 64);
    const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
    await window.loadImageToAsset(document.querySelector(`#${i} [data-card-role="img"]`), new File([blob], 'dark.png', { type: 'image/png' }));
  }, [id, IMG]);
  await page.waitForFunction((i) => document.querySelector(`#${i} [data-card-role="img"]`)?.classList.contains('has-image'), id, { timeout: 5000 });
}
async function setAlpha(page, a) { const f = page.locator('#cdl-label-color-alpha'); await f.fill(String(a)); await f.press('Enter'); await raf2(page); }
async function setMode(page, mode) { await page.click(`[data-cdl="label:mode"][data-mode="${mode}"]`); await raf2(page); }
async function setEye(page, eye) { const p = await page.getAttribute('#cdl-label-fill-eye', 'aria-pressed'); if ((p === 'true') !== (eye === 'off')) { await page.click('#cdl-label-fill-eye'); await raf2(page); } }
async function userColor(page, id, hexVal = USER_HEX) {
  // 제목 글 블럭 고름(레이어 줄) → Design › 글 색 hex 칸에 입력
  await page.evaluate((i) => { const tb = document.querySelector(`#${i} [data-card-role="title"]`); window.deselectAll?.(); (tb._layerItem || tb).click(); }, id);
  const tab = page.locator('#panel-right .panel-tab[data-rp-tab="design"]');
  if (await tab.isEnabled() && await tab.getAttribute('aria-selected') !== 'true') await tab.click();
  const hex = page.locator('#panel-right input[type="color"][aria-label="글자색"]').first().locator('xpath=ancestor::*[contains(@class,"prop-color-field")][1]//input[contains(@class,"prop-color-hex")]');
  await hex.waitFor({ state: 'visible', timeout: 5000 });
  await hex.fill(hexVal); await hex.press('Enter'); await raf2(page);
}

/* 상태 짓기 — 돌아오는 값: { id, steps:[{name, m}] } (⌘Z 대조용 걸음마다 잰 값) */
async function build(page, st) {
  const id = await fresh(page);
  if (!id) throw new Error('[전제] 카드 리스트 한 개가 안 생김');
  const steps = [{ name: 'add', m: await M(page, id) }];
  if (st.content !== 'nophoto') { await photo(page, id); steps.push({ name: 'photo', m: await M(page, id) }); }
  if (st.content === 'typed' || st.content === 'nophoto') { await typeTitle(page, id, TYPED); steps.push({ name: 'type', m: await M(page, id) }); }
  if (st.content === 'long') { await typeTitle(page, id, LONG); steps.push({ name: 'type', m: await M(page, id) }); }
  if (st.user) { await userColor(page, id); steps.push({ name: 'usercolor', m: await M(page, id) }); }
  await pick(page, id);
  if (st.layout !== 'separate') { await setMode(page, st.layout); steps.push({ name: 'mode', m: await M(page, id) }); }
  if (st.a !== 100) { await setAlpha(page, st.a); steps.push({ name: 'alpha', m: await M(page, id) }); }
  if (st.eye === 'off') { await setEye(page, 'off'); steps.push({ name: 'eye', m: await M(page, id) }); }
  return { id, steps };
}

/* 판정 — 한 카드 값이 상태 뜻에 맞나(기대/실제 글로) */
function judgeCard(c, st, where) {
  const bad = [];
  if (!c || c.err) return [`${where}: ${c ? c.err : '카드 없음'}`];
  const wantA = st.eye === 'off' ? 0 : st.a / 100;
  if (Math.abs(c.bgA - wantA) > 0.011) bad.push(`${where} 라벨 바탕 알파 기대 ${wantA} 실제 ${c.bgA}(${c.bg})`);
  if (wantA > 0 && c.bg.split('/')[0] !== LABEL_RGB.join(',')) bad.push(`${where} 라벨 바탕 색 기대 ${LABEL_RGB.join(',')} 실제 ${c.bg}`);
  if (c.hidden !== (st.eye === 'off')) bad.push(`${where} 눈 표지 기대 ${st.eye === 'off' ? '숨김' : '보임'} 실제 ${c.hidden ? '숨김' : '보임'}`);
  if (!c.labShown) bad.push(`${where} 라벨 칸이 안 보임(Hidden 모드가 아닌데)`);
  if (c.title) {
    if (st.user) { if (c.title.color !== USER_RGB.join(',')) bad.push(`${where} 사용자 글 색 기대 ${USER_RGB.join(',')} 실제 ${c.title.color}`); }
    /* 뜻 바뀜 까닭(334c48b82 R2 · 지디 261226): 자리글 = 대비 잣대 밖 — 일부러 흐린 편집 안내이고 캡처에서 숨음. 대비 단언은 친 글(R1)에만 남김. */
    else if (!c.title.ph && c.title.cr < MIN_CONTRAST) bad.push(`${where} 제목 대비 기대 ≥${MIN_CONTRAST} 실제 ${c.title.cr}(글 ${c.title.color} ↔ 보이는 바탕 ${c.eff})`);
  } else bad.push(`${where} 제목 글 없음`);
  /* 뜻 바뀜 까닭(334c48b82 R2 · 지디 261226): 설명 자리글 = 대비 대신 «톤은 같이 따라감» — 자리글 톤 ≡ 제목 톤(밝음/어두움 같은 편 · 제 흐림 op 는 안 봄).
     자리글 내용(제목도 자리글)이면 제목 자리글 톤이 기준. 사용자 글 색(덧 U)은 자동 톤이 아니라 안 봄. 친 설명(자리글 아님)은 예전 대비 단언 그대로. */
  if (c.body && !st.user) {
    if (c.body.ph) { if (c.title && toneOf(c.body.color) !== toneOf(c.title.color)) bad.push(`${where} 설명 자리글 톤 기대 ${toneOf(c.title.color)}(제목 ${c.title.color}) 실제 ${toneOf(c.body.color)}(자리글 ${c.body.color} op ${c.body.op})`); }
    else if (c.body.cr < MIN_CONTRAST) bad.push(`${where} 설명 대비 기대 ≥${MIN_CONTRAST} 실제 ${c.body.cr}(글 ${c.body.color} ↔ ${c.eff})`);
  }
  return bad;
}
function judgePanel(p, st, where) {
  if (!p) return [`${where} 패널 Label 줄이 안 보임`];
  const bad = [];
  if (String(p.a) !== String(st.a)) bad.push(`${where} 패널 % 기대 ${st.a} 실제 ${p.a}`);
  if ((p.eye === 'true') !== (st.eye === 'off')) bad.push(`${where} 패널 눈 기대 ${st.eye === 'off' ? '끔(pressed)' : '켬'} 실제 aria-pressed=${p.eye}`);
  if (String(p.hex).toUpperCase() !== 'A2ABB8') bad.push(`${where} 패널 색 기대 A2ABB8 실제 ${p.hex}`);
  if (p.mode !== st.layout) bad.push(`${where} 패널 배치 기대 ${st.layout} 실제 ${p.mode}`);
  return bad;
}
const keyOf = (c) => c && !c.err ? JSON.stringify([c.bg, c.hidden, c.dataBg, c.title?.color, c.title?.text, c.body?.color, c.labShown]) : 'X';
function same(base, got, where) {
  const bad = [];
  if (!got) return [`${where}: 블럭 없음`];
  if (got.pos !== base.pos) bad.push(`${where} 배치 기대 ${base.pos} 실제 ${got.pos}`);
  got.cards.forEach((c, i) => { const b = base.cards[Math.min(i, base.cards.length - 1)]; if (keyOf(c) !== keyOf(b)) bad.push(`${where} 카드${i + 1} 같은 상태 아님 기대 ${keyOf(b)} 실제 ${keyOf(c)}`); });
  return bad;
}

/* PNG — 앱 내보내기 몸(exportSection returnDataUrl) → 라벨 칸 왼쪽 안 점(글 밖)의 픽셀 = 보이는 바탕 · 제목 상자 안 최대 대비 = 글 보임 */
async function pngProbe(page, id) {
  return page.evaluate(async ([i]) => {
    const h = document.getElementById(i), sec = h.closest('.section-block');
    let url;
    try { url = await window.exportSection(sec, 'png', 860, { returnDataUrl: true }); } catch (e) { return { err: 'exportSection 던짐: ' + String(e && (e.message || e.type) || e).slice(0, 160) }; }
    if (typeof url !== 'string' || !url.startsWith('data:image/png')) return { err: 'PNG 아님: ' + String(url).slice(0, 60) };
    const im = new Image(); im.src = url; await im.decode();
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    const sr = sec.getBoundingClientRect(), k = im.width / sr.width;
    const out = [];
    for (const cell of [...h.children].filter((e) => e.dataset.gridCell === 'true')) {
      const lab = cell.querySelector('[data-card-role="label"]'), t = cell.querySelector('[data-card-role="title"] .tb-h1');
      const lr = lab.getBoundingClientRect(), tr = t.getBoundingClientRect();
      const px = (cx, cy) => [...x.getImageData(Math.round((cx - sr.left) * k), Math.round((cy - sr.top) * k), 1, 1).data].slice(0, 3);
      const bg = px(lr.left + Math.min(10, lr.width * 0.04), lr.top + lr.height / 2);
      const X0 = Math.max(0, Math.round((tr.left - sr.left) * k)), Y0 = Math.max(0, Math.round((tr.top - sr.top) * k));
      const W = Math.max(1, Math.round(tr.width * k)), H = Math.max(1, Math.round(tr.height * k));
      const d = x.getImageData(X0, Y0, Math.min(W, c.width - X0), Math.min(H, c.height - Y0)).data;
      let best = 1, bestC = null;
      for (let j = 0; j < d.length; j += 16) { const cc = [d[j], d[j + 1], d[j + 2]], r = window.__cla.cr(cc, bg); if (r > best) { best = r; bestC = cc; } }
      out.push({ bg: bg.join(','), textMaxCr: +best.toFixed(2), textPx: bestC ? bestC.join(',') : null });
    }
    return { w: im.width, h: im.height, cards: out };
  }, [id]);
}
/* HTML — 앱 내보내기(다운로드) → 따로 연 페이지에서 같은 잣대로 잼 */
async function htmlProbe(page, context) {
  const [dh] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }),
    page.evaluate(() => { window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.exportHTMLFile(); return null; })]);
  const html = fs.readFileSync(await dh.path(), 'utf8');
  const xp = await context.newPage();
  try {
    await xp.setViewportSize({ width: 1200, height: 1000 });
    await xp.addInitScript(installRuler);
    await xp.route('**/*', (rq) => { const u = rq.request().url(); if (u === 'http://cla.test/export.html') return rq.fulfill({ contentType: 'text/html', body: html });
      if (u.startsWith('data:') || u.startsWith('blob:')) return rq.continue(); return rq.abort(); });
    await xp.goto('http://cla.test/export.html');
    await xp.waitForFunction(() => document.readyState === 'complete');
    return await xp.evaluate((img) => [...document.querySelectorAll('.cardlist-block')].map((h) => ({ pos: h.dataset.cardLabelPos || 'bottom',
      cards: [...h.children].filter((c) => c.dataset.gridCell === 'true').map((c) => window.__cla.card(c, img)) })), IMG);
  } finally { await xp.close(); }
}

/* 한 칸(상태 × 길) — 돌려줌: 줄들 [{path, target, ok, bad[], m}] */
async function runPath(page, context, E, st, pathName) {
  const n0 = [E.log.length, E.errs.length];
  const rows = [];
  const row = (target, bad, m, note) => rows.push({ path: pathName, target, ok: bad.length === 0, bad, m, note: note || '' });
  const { id, steps } = await build(page, st);
  const base = await M(page, id);
  const basePanel = await page.evaluate(() => window.__cla.panel());
  const baseBad = [...base.cards.flatMap((c, i) => judgeCard(c, st, `카드${i + 1}`)), ...(st.user ? [] : judgePanel(basePanel, st, '바탕'))];

  if (pathName === 'base') { row('원본', baseBad, { ...base, panel: basePanel }); }
  else if (pathName === 'reopen') {
    await page.evaluate(async () => { const s = window.serializeProject(); window.applyProjectData(JSON.parse(s)); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); });
    const got = await M(page, id);
    if (!got) row('원본', ['다시 연 뒤 같은 id 블럭 없음'], null);
    else { await pick(page, id); const p = await page.evaluate(() => window.__cla.panel());
      row('원본', [...same(base, got, '다시 열기'), ...got.cards.flatMap((c, i) => judgeCard(c, st, `카드${i + 1}`)), ...(st.user ? [] : judgePanel(p, st, '다시 열기'))], { ...got, panel: p }); }
  } else if (pathName === 'undo') {
    // ⌘Z 5 → ⇧⌘Z 5 · 한 걸음 뒤 = 그 앞 걸음 잰 값과 같아야(마지막 걸음이 라벨 걸음일 때) · 다 되돌린 뒤 = 처음과 같음
    await page.evaluate(() => { window.deselectAll?.(); document.activeElement?.blur?.(); });
    const trail = [];
    for (let k = 1; k <= 5; k++) { await page.keyboard.press('Meta+z'); await raf2(page); trail.push(await M(page, id)); }
    const back1 = trail[0], want1 = steps.length >= 2 ? steps[steps.length - 2].m : null;
    const b1 = [];
    if (['mode', 'alpha', 'eye', 'usercolor'].includes(steps[steps.length - 1].name) && want1) b1.push(...same(want1, back1, `⌘Z 1(${steps[steps.length - 1].name} 되돌림)`));
    row('⌘Z 1', b1, back1, `걸음 ${steps.map((s) => s.name).join('→')}`);
    for (let k = 1; k <= 5; k++) { await page.keyboard.press('Meta+Shift+z'); await raf2(page); }
    const got = await M(page, id);
    if (!got) row('⇧⌘Z 5', ['⇧⌘Z 5 뒤 블럭 없음'], null);
    else { await pick(page, id); const p = await page.evaluate(() => window.__cla.panel());
      row('⇧⌘Z 5', [...same(base, got, '⌘Z5→⇧⌘Z5'), ...got.cards.flatMap((c, i) => judgeCard(c, st, `카드${i + 1}`)), ...(st.user ? [] : judgePanel(p, st, '⇧⌘Z 5'))], { ...got, panel: p }); }
  } else if (pathName === 'dupcard') {
    await design(page, id);
    const band = await page.evaluate(() => { const b = [...document.querySelectorAll('#ss-handles-overlay .fg-band')].find((e) => e.dataset.axis === 'row' || /row/.test(e.className) || e.title?.includes('행')); if (!b) return null; const r = b.getBoundingClientRect(); return r.width > 0 ? { x: r.left + r.width / 2, y: r.top + r.height / 2, t: b.title } : null; });
    if (!band) row('새 카드', [], null, '안 잼 — 행 띠(.fg-band) 화면에 없음');
    else {
      await page.mouse.click(band.x, band.y, { button: 'right' });
      const it = page.locator('.fg-band-menu .bcm-item', { hasText: /^(복사|Copy)$/ });   // 뜻 바뀜 까닭: B 90f7e5049 새 그리드 행 띠 메뉴 영어화(복사→Copy) · 같은 항목 · 뜻 같음
      await it.waitFor({ state: 'visible', timeout: 3000 }); await it.click();
      const pasted = await page.evaluate(() => !!window.frameGridPasteCells());   // ⌘V 몸(editor.js 붙여넣기 첫 갈래) — 진짜 ⌘V 키 0
      await page.waitForFunction(([i, n]) => [...document.getElementById(i).children].filter((c) => c.dataset.gridCell === 'true').length > n, [id, base.cards.length], { timeout: 5000 }).catch(() => {});
      const got = await M(page, id);
      const grew = got.cards.length > base.cards.length;
      await pick(page, id); const p = await page.evaluate(() => window.__cla.panel());
      row('원본+새 카드', [...(grew ? [] : [`카드 수 안 늚 ${base.cards.length}→${got.cards.length}`]), ...same(base, got, '카드 복제'), ...got.cards.flatMap((c, i) => judgeCard(c, st, `카드${i + 1}`)), ...(st.user ? [] : judgePanel(p, st, '카드 복제'))], { ...got, panel: p }, `행 띠 오른쪽 클릭 › 복사 › ⌘V 몸(frameGridPasteCells=${pasted})`);
    }
  } else if (pathName === 'copypaste') {
    await pick(page, id);
    await page.evaluate(async () => { window.copySelected(); await window.pasteClipboard(); });
    await page.waitForFunction(() => document.querySelectorAll('#canvas .cardlist-block').length === 2, null, { timeout: 5000 }).catch(() => {});
    const ids = await page.evaluate(() => [...document.querySelectorAll('#canvas .cardlist-block')].map((h) => h.id));
    const cp = ids.find((x) => x !== id);
    if (!cp) row('사본', ['붙인 사본 없음'], null);
    else for (const [tid, tn] of [[id, '원본'], [cp, '사본']]) {
      const got = await M(page, tid); await pick(page, tid); const p = await page.evaluate(() => window.__cla.panel());
      row(tn, [...same(base, got, `복사·붙이기 ${tn}`), ...got.cards.flatMap((c, i) => judgeCard(c, st, `${tn} 카드${i + 1}`)), ...(st.user ? [] : judgePanel(p, st, `복사·붙이기 ${tn}`))], { ...got, panel: p });
    }
  } else if (pathName === 'addcard') {
    await design(page, id);
    const f = page.locator('#ss-grid-cols'); await f.fill('2'); await f.press('Enter');
    await page.waitForFunction((i) => [...document.getElementById(i).children].filter((c) => c.dataset.gridCell === 'true').length === 2, id, { timeout: 5000 }).catch(() => {});
    let got = await M(page, id); await pick(page, id); let p = await page.evaluate(() => window.__cla.panel());
    // 글 크기는 칸 폭 따라 맞춤이라(32px 등) 비교 열쇠(keyOf)에 안 넣음
    row('카드 추가(열 2)', [...(got.cards.length === 2 ? [] : [`카드 수 기대 2 실제 ${got.cards.length}`]), ...same(base, got, '카드 추가'), ...got.cards.flatMap((c, i) => judgeCard(c, st, `카드${i + 1}`)), ...(st.user ? [] : judgePanel(p, st, '카드 추가'))], { ...got, panel: p }, 'Design › Columns 1→2');
    await design(page, id);
    await f.fill('1'); await f.press('Enter');
    await page.waitForFunction((i) => [...document.getElementById(i).children].filter((c) => c.dataset.gridCell === 'true').length === 1, id, { timeout: 5000 }).catch(() => {});
    got = await M(page, id); await pick(page, id); p = await page.evaluate(() => window.__cla.panel());
    row('카드 삭제(열 1)', [...(got.cards.length === 1 ? [] : [`카드 수 기대 1 실제 ${got.cards.length}`]), ...same(base, got, '카드 삭제'), ...got.cards.flatMap((c, i) => judgeCard(c, st, `카드${i + 1}`)), ...(st.user ? [] : judgePanel(p, st, '카드 삭제'))], { ...got, panel: p }, 'Design › Columns 2→1');
  } else if (pathName === 'layout') {
    const other = st.layout === 'separate' ? 'overlay' : 'separate';
    await pick(page, id); await setMode(page, other);
    let got = await M(page, id); let p = await page.evaluate(() => window.__cla.panel());
    const st2 = { ...st, layout: other };
    row(`→${KO[other]}`, [...got.cards.flatMap((c, i) => judgeCard(c, st2, `카드${i + 1}`)), ...(st.user ? [] : judgePanel(p, st2, `→${other}`))], { ...got, panel: p }, '%·눈은 그대로여야');
    await setMode(page, st.layout);
    got = await M(page, id); await pick(page, id); p = await page.evaluate(() => window.__cla.panel());
    row(`→${KO[st.layout]}(돌아옴)`, [...same(base, got, '배치 되돌림'), ...got.cards.flatMap((c, i) => judgeCard(c, st, `카드${i + 1}`)), ...(st.user ? [] : judgePanel(p, st, '배치 되돌림'))], { ...got, panel: p });
  } else if (pathName === 'png') {
    const r = await pngProbe(page, id);
    if (r.err) row('PNG', [], r, '안 잼 — ' + r.err);
    else {
      const bad = [];
      r.cards.forEach((c, i) => {
        const want = base.cards[i].eff.split(',').map(Number), gotC = c.bg.split(',').map(Number);
        const dmax = Math.max(...want.map((v, j) => Math.abs(v - gotC[j])));
        if (dmax > 12) bad.push(`PNG 카드${i + 1} 라벨 바탕 픽셀 기대 ≈${base.cards[i].eff} 실제 ${c.bg}(차 ${dmax})`);
        if (!base.cards[i].title.ph && c.textMaxCr < MIN_CONTRAST) bad.push(`PNG 카드${i + 1} 제목 글 대비 기대 ≥${MIN_CONTRAST} 실제 ${c.textMaxCr}(글 픽셀 ${c.textPx} ↔ 바탕 ${c.bg})`);
      });
      row('PNG', bad, r, base.cards[0].title.ph ? '자리글 = 내보내기 글 판정 안 함(자리글은 입력 안내)' : '');
    }
  } else if (pathName === 'html') {
    const hs = await htmlProbe(page, context);
    if (hs.length !== 1) row('HTML', [`내보낸 HTML 카드 리스트 수 기대 1 실제 ${hs.length}`], hs);
    else {
      const got = { pos: hs[0].pos, cards: hs[0].cards };
      const bad = [];
      got.cards.forEach((c, i) => { const b = base.cards[i];
        if (c.bg !== b.bg) bad.push(`HTML 카드${i + 1} 라벨 바탕 기대 ${b.bg} 실제 ${c.bg}`);
        if (c.title && !c.title.ph && c.title.color !== b.title.color) bad.push(`HTML 카드${i + 1} 제목 색 기대 ${b.title.color} 실제 ${c.title.color}`);
        if (c.title && !c.title.ph && !st.user && c.title.cr < MIN_CONTRAST) bad.push(`HTML 카드${i + 1} 제목 대비 기대 ≥${MIN_CONTRAST} 실제 ${c.title.cr}(글 ${c.title.color} ↔ ${c.eff})`);
        if (c.eff !== b.eff) bad.push(`HTML 카드${i + 1} 보이는 바탕 기대 ${b.eff} 실제 ${c.eff}`); });
      row('HTML', bad, got, base.cards[0].title.ph ? '자리글 = 글 판정 안 함' : '');
    }
  }
  const e = [...E.log.slice(n0[0]), ...E.errs.slice(n0[1])];
  if (e.length) rows.push({ path: pathName, target: '콘솔', ok: false, bad: e.map((x) => '콘솔 오류: ' + x), m: null, note: '' });
  rows.forEach((r) => { r.baseBad = baseBad; });
  return rows;
}

const PATHS = ['base', 'reopen', 'undo', 'dupcard', 'copypaste', 'addcard', 'layout', 'png', 'html'];
const OUT = process.env.TORTURE_OUT;
const writeRows = (name, all) => { if (OUT) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, name + '.jsonl'), all.map((r) => JSON.stringify(r)).join('\n') + '\n'); } };
const reproOf = (st, p) => `새 섹션 › Card List › ${st.content === 'nophoto' ? '' : '사진 넣기 › '}${st.content === 'typed' || st.content === 'nophoto' ? `제목 두 번 눌러 «${TYPED}» › ` : st.content === 'long' ? '제목 두 번 눌러 긴 글 › ' : ''}${st.user ? `제목 글 색 #${USER_HEX} › ` : ''}Component › Label mode ${KO[st.layout]} › % ${st.a} › ${st.eye === 'off' ? '눈 끔 › ' : ''}길 ${p}`;

for (const layout of LAYOUTS) for (const content of CONTENTS) {
  test(`표 ${KO[layout]} × ${KO[content]} (6 상태 × 9 길)`, async ({ page, context }) => {
    test.setTimeout(1200000);
    const E = await boot(page);
    const all = [];
    for (const a of ALPHAS) for (const eye of EYES) {
      const st = { layout, content, a, eye };
      if (process.env.CLA_STATES && !process.env.CLA_STATES.split(',').includes(`${a}:${eye}`)) continue;   // 손 판 좁히기(표 판엔 안 씀)
      for (const p of (process.env.CLA_PATHS ? process.env.CLA_PATHS.split(',') : PATHS)) {
        let rows;
        try { rows = await runPath(page, context, E, st, p); } catch (e) { rows = [{ path: p, target: '실행', ok: false, bad: ['실행 멈춤: ' + String(e.message).split('\n')[0].slice(0, 200)], m: null, note: '' }]; }
        for (const r of rows) { r.st = st; r.repro = reproOf(st, p); all.push(r);
          expect.soft(r.bad, `[칸 ${KO[layout]}·${KO[content]}·%${a}·${KO[eye]}·${p}·${r.target}] 재현: ${r.repro}`).toEqual([]); }
      }
    }
    writeRows(`${layout}-${content}`, all);
    if (!process.env.CLA_STATES && !process.env.CLA_PATHS) expect(all.length, '[전제] 칸 줄 수').toBeGreaterThanOrEqual(6 * PATHS.length);
  });
}

/* 덧 U — 사용자가 고른 글 색은 눈·% 따라 안 바뀜(Overlay·Separate × 눈 켬/끔 · % 50 · 친 글 + 사진) */
test('덧 U 사용자 글 색 4 상태 × 3 길', async ({ page, context }) => {
  test.setTimeout(600000);
  const E = await boot(page);
  const all = [];
  for (const layout of LAYOUTS) for (const eye of EYES) {
    const st = { layout, content: 'typed', a: 50, eye, user: true };
    for (const p of ['base', 'reopen', 'undo']) {
      let rows;
      try { rows = await runPath(page, context, E, st, p); } catch (e) { rows = [{ path: p, target: '실행', ok: false, bad: ['실행 멈춤: ' + String(e.message).split('\n')[0].slice(0, 200)], m: null, note: '' }]; }
      for (const r of rows) { r.st = st; r.repro = reproOf(st, p); all.push(r);
        expect.soft(r.bad, `[칸 U·${KO[layout]}·%50·${KO[eye]}·${p}·${r.target}] 재현: ${r.repro}`).toEqual([]); }
    }
  }
  writeRows('U-usercolor', all);
});

/* R2 양성대조 — 톤을 반대로 심은 «사본»(블럭 cloneNode · 원본 손 0)에서 자리글 톤 줄이 빨이어야(자가 «본다») · 원본은 같은 자로 초록 */
test('R2 양성대조 자리글 톤 반대 심은 사본 = 빨', async ({ page }) => {
  test.setTimeout(120000);
  await boot(page);
  const st = { layout: 'overlay', content: 'typed', a: 50, eye: 'on' };
  const { id } = await build(page, st);
  const cp = await page.evaluate(([i]) => { const h = document.getElementById(i), c = h.cloneNode(true); c.id = i + '_plant'; c.querySelectorAll('[id]').forEach((e) => { e.id += '_plant'; });
    const t = c.querySelector('[data-card-role="title"] .tb-h1'), b = c.querySelector('[data-card-role="body"] .tb-body');
    const tc = getComputedStyle(h.querySelector('[data-card-role="title"] .tb-h1')).color, light = window.__cla.lum(window.__cla.P(tc)) > 0.179;
    b.style.setProperty('color', light ? 'rgb(20,20,20)' : 'rgb(240,240,240)', 'important');   // 제목 톤의 반대로 심음
    h.after(c); return c.id; }, [id]);
  const orig = await M(page, id), plant = await M(page, cp);
  const ob = judgeCard(orig.cards[0], st, '원본'), pb = judgeCard(plant.cards[0], st, '심은 사본');
  console.log('[R2 양성대조] 원본', JSON.stringify(ob), '· 심은 사본', JSON.stringify(pb));
  expect(plant.cards[0].body.ph, '[전제] 사본 설명 = 자리글').toBe(true);
  expect(ob.filter((x) => x.includes('자리글 톤')), '원본 = 자리글 톤 초록').toEqual([]);
  expect(pb.filter((x) => x.includes('자리글 톤')).length, '심은 사본 = 자리글 톤 빨').toBe(1);
});

/* T-swap(지디 261226 · 앱 ce2f01f26 관문 덧) — Overlay · 어두운 사진 · 눈 끔 → 글 밝아짐 → 저장(밝은 글이 inline 으로 박힘) → 그 카드 사진을 밝은 것(#f0f0e0)으로 바꿈
 *   → 글이 어두워짐(대비 ≥3) + 다시 열기 뒤에도 어두움(옛 흰색이 안 살아남) · 같은 길을 사용자 글 색 #ff0000 으로 = 글 색 안 바뀜.
 *   사진 바꿈 = 카드 칸 고름(레이어 줄) › Design › Fill «+» › 색 칸 › 고르개 «이미지» 탭 › 이미지 칸 누름 → 파일 고름 창(filechooser) — Overlay 에선 사진이 카드 칸 배경(그리드 칸 = 고르개 이미지 탭 길)이라 */
const LIGHT = [0xf0, 0xf0, 0xe0];
const Mi = (page, id, img) => page.evaluate(([i, im]) => window.__cla.host(i, im), [id, img]);
const savedTitleStyle = (page, id) => page.evaluate(([i]) => { const d = JSON.parse(window.serializeProject()); const html = d.pages.map((p) => p.canvas || '').join('');
  const t = document.createElement('template'); t.innerHTML = html; const h = t.content.getElementById(i); const e = h && h.querySelector('[data-card-role="title"] .tb-h1');
  return e ? { style: e.getAttribute('style') || '', color: e.style.color || '' } : null; }, [id]);
for (const v of ['auto', 'user']) {
  test(`T-swap ${v === 'auto' ? '자동 글' : '사용자 글 색 #ff0000'} — 어두운→밝은 사진 바꿈 · 저장·다시 열기`, async ({ page }) => {
    test.setTimeout(180000);
    const E = await boot(page);
    const st = { layout: 'overlay', content: 'typed', a: 100, eye: 'off' };
    const id = await fresh(page);
    await photo(page, id); await typeTitle(page, id, TYPED);
    if (v === 'user') await userColor(page, id, 'FF0000');
    await pick(page, id); await setMode(page, 'overlay'); await setEye(page, 'off');
    const m0 = await Mi(page, id, IMG), c0 = m0.cards[0];
    console.log(`[T-swap ${v}] ① 어두운 사진·눈 끔`, JSON.stringify({ title: c0.title, eff: c0.eff }));
    if (v === 'auto') {
      expect.soft(toneOf(c0.title.color), `[T-swap ① 글 밝아짐] 어두운 사진 위 자동 글 톤 · 글 ${c0.title.color} ↔ ${c0.eff}`).toBe('밝음');
      expect.soft(c0.title.cr, '[T-swap ① 대비 ≥3]').toBeGreaterThanOrEqual(MIN_CONTRAST);
    } else expect.soft(c0.title.color, '[T-swap ① 사용자 글 색 그대로]').toBe('255,0,0');
    const sv = await savedTitleStyle(page, id);
    console.log(`[T-swap ${v}] ② 저장 제목 style`, JSON.stringify(sv));
    if (v === 'auto') expect.soft(sv && sv.color && toneOf((sv.color.match(/\d+/g) || []).slice(0, 3).join(',')) === '밝음', `[T-swap ② 저장에 밝은 글 inline] ${JSON.stringify(sv)}`).toBe(true);
    // ③ 그 카드 사진 바꿈
    const b64 = await page.evaluate((c) => { const k = document.createElement('canvas'); k.width = 64; k.height = 64; const x = k.getContext('2d'); x.fillStyle = `rgb(${c.join(',')})`; x.fillRect(0, 0, 64, 64); return k.toDataURL('image/png').split(',')[1]; }, LIGHT);
    const before = await page.evaluate((i) => { const cell = [...document.getElementById(i).children].find((c) => c.dataset.gridCell === 'true'); const s = cell.dataset.bgImg || ''; window.deselectAll?.(); cell._layerItem?.click(); return s.length; }, id);
    // 칸 패널 Design › Fill 색 칸 누름 → 고르개 «이미지» 탭 → 이미지 칸 누름 → 파일 고름 창(진짜 파일 고름 꼴)
    const dtab = page.locator('#panel-right .panel-tab[data-rp-tab="design"]');
    if (await dtab.getAttribute('aria-selected') !== 'true') await dtab.click();
    if (!(await page.locator('#ss-bg-color').count())) await page.click('#ss-fill-add');   // 칸 Fill 이 빈 꼴(data-empty)이면 «+» 로 색 칸부터
    await page.locator('#ss-bg-color').locator('xpath=ancestor::*[contains(@class,"prop-color-swatch")][1]').click();
    await page.locator('.goya-cp-popover .goya-cp-tab[data-tab="image"]').click();
    const [fc] = await Promise.all([page.waitForEvent('filechooser', { timeout: 5000 }), page.locator('.goya-cp-popover [data-el="imgZone"]').click()]);
    await fc.setFiles({ name: 'light.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') });
    await page.waitForFunction(([i, n]) => { const cell = [...document.getElementById(i).children].find((c) => c.dataset.gridCell === 'true'); return (cell.dataset.bgImg || '').length !== n; }, [id, before], { timeout: 8000 });
    await raf2(page);
    // 다시 그리기가 늦을 수 있어 «글 색이 바뀔 때까지» 3초까지 조건 기다림(안 바뀌면 그대로 잼 → 빨이면 진짜 안 따라감)
    const waited = await page.waitForFunction(([i, c]) => getComputedStyle(document.querySelector(`#${i} [data-card-role="title"] .tb-h1`)).color.replace(/[^\d,]/g, '') !== c, [id, c0.title.color], { timeout: 3000 }).then(() => '바뀜', () => '3초 안 안 바뀜');
    console.log(`[T-swap ${v}] ③ 기다림: ${waited}`);
    const m1 = await Mi(page, id, LIGHT), c1 = m1.cards[0];
    console.log(`[T-swap ${v}] ③ 밝은 사진으로 바꾼 뒤`, JSON.stringify({ title: c1.title, eff: c1.eff, under: c1.under }));
    const chk = (c, tag) => {
      expect.soft(c.eff, `[T-swap ${tag} 전제] 보이는 바탕 = 밝은 사진`).toBe(LIGHT.join(','));
      if (v === 'auto') { expect.soft(toneOf(c.title.color), `[T-swap ${tag} 글 어두워짐] 글 ${c.title.color} ↔ ${c.eff}`).toBe('어두움');
        expect.soft(c.title.cr, `[T-swap ${tag} 대비 ≥3] 글 ${c.title.color} ↔ ${c.eff}`).toBeGreaterThanOrEqual(MIN_CONTRAST); }
      else expect.soft(c.title.color, `[T-swap ${tag} 사용자 글 색 안 바뀜]`).toBe('255,0,0');
    };
    chk(c1, '③');
    // ④ 다시 열기 — 옛 흰색이 안 살아남
    await page.evaluate(async () => { const s = window.serializeProject(); window.applyProjectData(JSON.parse(s)); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); });
    const m2 = await Mi(page, id, LIGHT), c2 = m2.cards[0];
    const sv2 = await savedTitleStyle(page, id);
    console.log(`[T-swap ${v}] ④ 다시 연 뒤`, JSON.stringify({ title: c2.title, eff: c2.eff, saved: sv2 }));
    chk(c2, '④');
    expect.soft([...E.log, ...E.errs], `[T-swap ${v}] 콘솔 오류 0`).toEqual([]);
  });
}
