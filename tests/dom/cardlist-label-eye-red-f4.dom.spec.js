/* cardlist-label-eye-red-f4 — 0.9.16 카드 목록 Label «Fill (all cards)» 줄 눈 = 라벨 바탕 칠 숨김(Figma 꼴) 빨 먼저(f4 · 현빈 GO · 지디 ㈎ · 탑 261225 · 판 b4591f056 = 9e790d988 + 5863b5656 · 앱 0)
 *   뜻(지디 ㈎): 눈 = 라벨 칸 «바탕 칠»만 숨김 · 라벨 글 보임 · 기존 Label mode «Hidden»(data-card-label-hide) 과 따로 놂
 *   장면 = cardlist-label-alpha-red-f4 setup 그대로(새 섹션 + Card List · 호스트 진짜 클릭 · Label mode 단추 진짜 클릭 · #cdl-label-color-hex 0068FF + Enter)
 *   눈 = #cdl-label-fill-eye 진짜 클릭 · 바탕 = 라벨 칸 [data-card-role="label"] 계산 background-color 알파(none/transparent = 0)
 *   글 = 라벨 칸 안 .text-block: checkVisibility(opacity·visibility) · 계산 color · 글자(눈 앞과 같아야)
 *   E1 눈 누름 = 모든 라벨 바탕 알파 0 · 글 그대로 보임 · data-card-label-hide 안 켜짐   (실패 글에 눈 aria-disabled·title 실음 = «막힘» 읽기)
 *   E2 다시 누름 = 바탕 #0068ff 알파 1
 *   E3 % 50(#cdl-label-color-alpha) 둔 채 눈 끔 → 켬 = 알파 0.5
 *   E4 숨김 둔 채 저장→다시 열기(serializeProject → applyProjectData) = 알파 0 유지
 *   E5 숨김 뒤 ⌘Z 한 번 = 알파 1 · ⇧⌘Z = 알파 0
 *   E6 숨김 뒤 exportHTMLFile → 내려받은 HTML 을 따로 연 페이지 = 라벨 바탕 알파 0 · 글 보임
 *   E6p 장면 = 라벨 제목 글(.tb-h1)에 친 글 «HELLO»(window.editTextBlock = 앱 글 바꾸기 길 · [전제] data-is-placeholder 풀림)
 *       눈 켬 PNG(«이 섹션 내보내기» png · 캡처 = 날 CDP Page.captureScreenshot(앱 captureSectionCdp 자리) · 다운로드 파일 → 브라우저 캔버스로 픽셀)
 *       [전제] 라벨 바탕 점(라벨 상자 안 · 글 상자 밖) ≈ #0068ff · [양성대조] 글 bbox(.tb-h1 getBoundingClientRect) 안 바탕과 거리 > 80 점 > 0
 *       [음성대조] 같은 자리 글 비운 사본 = 글 bbox 안 그런 점 0 → 둘 다 맞아야 자가 산 것 · 글 HELLO 되돌림
 *       → 눈 끔 PNG = 바탕 점 #0068ff 아님(거리 > 80) · 글 bbox 안 바탕과 거리 > 80 점 > 0
 *       ★바꾼 줄(지디 261226): 자리글은 캡처에서 숨어 0 이 당연 · 앞 대조 «78» 은 라벨 상자 가장자리 띠였음 → 글 bbox 로 셈 · 장면 = 친 글
 *   G3 [지킴] 자리글(«제목» data-is-placeholder) 장면 = 캡처 순간 사본 라벨 글 visibility hidden · 눈 켬 PNG 글 bbox 안 바탕과 거리 > 80 점 0
 *   G1 [지킴 · 지디 키 판] 라벨 칸([data-card-role^=label]) 마다 class 에 frame-block 있음 · text-block 없음(공용 키 data-fill-hidden 이 .text-block 에선 «글자 칠» 숨김 = 반대 뜻 위험)
 *   E8 [지디 ㈏] 눈 끔 = 자동 글 색 다시 셈(파란 띠 밝은 글 → 흰 바탕 위 어두운 글) · 글 = 라벨 칸 글 요소(.tb-h1~.tb-label) 계산 color · 거리 = RGB 유클리드 · 문턱 = E6p 와 같은 80
 *     E8a [전제] 장면 글 = 밝음(흰색과 거리 < 80) → 눈 끔 = 흰색과 거리 ≥ 80
 *     E8b 눈 끔 → 켬 = 처음 글 색 그대로
 *     E8c 숨김 뒤 ⌘Z = 바탕 알파 1 + 처음 글 색 · ⇧⌘Z = 알파 0 + 어두운 글(흰색과 ≥ 80)
 *     E8d 사용자 글 색(_setText 꼴: style.color #ff0000 + data-tone-auto 뗌) = 눈 끔·켬 모두 rgb(255, 0, 0)
 *     E8e 숨김 둔 채 저장 바이트 = 라벨 글 color 0(계산 글 색 박힘 0) · 자동 표지 data-tone-auto 남음 · 다시 열기 = 어두운 글(흰색과 ≥ 80)
 *     E8f 숨김 둔 채 저장 → 다시 열기 → 호스트 다시 고름 → 눈 켬 = 바탕 알파 1 + 밝은 글(흰색과 < 80) · ⌘Z 한 번 = 알파 0 + 어두운 글
 *   K2 [양성대조 · E8e 읽개] 숨긴 뒤 라벨 글에 계산 색 rgb(17, 17, 17) 을 inline 으로 손 심으면 E8e 바이트 판정 = 거짓
 *   [전제] E2~E7a = E1 숨김이 먼저 일어나야(지금 판은 거기서 빨)
 *   K1 [양성대조] 라벨 바탕을 손으로 transparent 로 심으면 읽개 = 알파 0 · 글 보임
 *   O1 관찰(단언 0 · console [관찰]) 옛 저장본(칠 숨김 키 없음 = 이 장면 그대로) 다시 열기 = 바탕 보임
 * 안 잰 것: Figma 내보내기 · 그라데이션 칠 · 카드 하나만 고름. */
const { test, expect } = require('@playwright/test');
require('./_ng-admin.js');
const fs = require('fs');
const { bootApp, waitStableRect } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const visible = (page, q) => page.evaluate((q) => { const e = document.querySelector(q); return !!e && e.getClientRects().length > 0; }, q);
const clickQ = async (page, q) => { const p = await page.evaluate((q) => { const e = document.querySelector(q); if (!e || !e.getClientRects().length) return null; e.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, q);
  expect(p, `[전제] 보이는 ${q}`).toBeTruthy(); await page.mouse.click(p.x, p.y); await raf(page); };
const labs = (page, host) => page.evaluate((h) => [...document.getElementById(h).querySelectorAll('[data-card-role="label"]')].map((l) => { const c = getComputedStyle(l).backgroundColor; const m = /rgba?\(([^)]+)\)/.exec(c); const p = m ? m[1].split(',').map((x) => x.trim()) : [];
  return { a: p.length === 4 ? Math.round(+p[3] * 100) / 100 : p.length === 3 ? 1 : null, bg: (l.dataset.bg || '').toLowerCase(), c }; }), host);

async function pickHost(page, host) {
  await waitStableRect(page, `#${host}`);
  const p = await page.evaluate((h) => { const r = document.getElementById(h).getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const e = document.elementFromPoint(x, y); return { x, y, inside: !!e && document.getElementById(h).contains(e) }; }, host);
  expect(p.inside, '[전제] 누를 점 = 카드 목록 안').toBe(true);
  await page.mouse.click(p.x, p.y); await raf(page);
  expect(await page.evaluate((h) => window._activeFrame?.id === h, host), '[전제] 첫 클릭 = 카드 목록 호스트').toBe(true);
  if (!(await visible(page, '[data-cdl="label:mode"]'))) await rpTab(page, 'component');
  expect(await visible(page, '[data-cdl="label:mode"]'), '[전제] Card 절 Label mode 단추 보임').toBe(true);
}
async function setup(page, mode) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  const host = await page.evaluate(async () => {
    window.applyZoom?.(100); const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection(); window.deselectAll(); window.selectSection(c.querySelector('.section-block')); window._activeFrame = null;
    const before = new Set([...document.querySelectorAll('.frame-block')].map((f) => f.id));
    window.addCardListBlock();
    const h = [...document.querySelectorAll('.frame-block')].find((f) => !before.has(f.id) && window.isCardListHost?.(f));
    window.deselectAll(); window._activeFrame = null; window.clearHistory?.(); window.pushHistory?.();
    return h ? h.id : null;
  });
  expect(host, '[전제] 카드 목록 호스트').toBeTruthy();
  await pickHost(page, host);
  await clickQ(page, `[data-cdl="label:mode"][data-mode="${mode}"]`);
  expect(await page.evaluate((h) => { const H = document.getElementById(h); return H.dataset.cardLabelHide !== 'true' && String(H.dataset.cardLabelPos || '').startsWith('overlay-'); }, host), `[전제] Label mode ${mode}`).toBe(mode === 'overlay');
  const hex = page.locator('#cdl-label-color-hex'); await hex.fill('0068FF'); await hex.press('Enter'); await raf(page);
  const l0 = await labs(page, host);
  expect({ n: l0.length > 0, bg: [...new Set(l0.map((l) => l.bg))], a: [...new Set(l0.map((l) => l.a))] }, '[전제] 라벨 칸 칠 #0068ff · 알파 1').toEqual({ n: true, bg: ['#0068ff'], a: [1] });
  return { errs, host, l0 };
}
const pct50 = async (page) => { const a = page.locator('#cdl-label-color-alpha'); await a.click(); await a.fill('50'); await a.press('Enter'); await raf(page); };
const setupT = async (page, mode) => { const s = await setup(page, mode); s.t0 = (await look(page, s.host)).map((l) => l.text); expect(s.t0.every((t) => t && t.vis && t.s), `[전제] 라벨 글 보임 ${JSON.stringify(s.t0)}`).toBe(true); return s; };
const LAB_JS = (root) => [...root.querySelectorAll('[data-card-role="label"]')].map((l) => { const c = getComputedStyle(l).backgroundColor; const m = /rgba?\(([^)]+)\)/.exec(c); const p = m ? m[1].split(',').map((x) => x.trim()) : [];
  const a = c === 'transparent' || c === 'none' ? 0 : p.length === 4 ? Math.round(+p[3] * 100) / 100 : p.length === 3 ? 1 : null;
  const t = l.querySelector('.text-block'); const tc = t ? getComputedStyle(t) : null;
  return { a, bg: (l.dataset.bg || '').toLowerCase(), c, text: t ? { vis: t.checkVisibility({ opacityProperty: true, visibilityProperty: true }), color: tc.color, s: (t.textContent || '').trim() } : null }; });
const look = (page, host) => page.evaluate(({ h, f }) => (0, eval)(`(${f})`)(document.getElementById(h)), { h: host, f: LAB_JS.toString() });
const as = (L) => [...new Set(L.map((l) => l.a))];
const texts = (L) => L.map((l) => l.text);
const eyeState = (page) => page.evaluate(() => { const e = document.getElementById('cdl-label-fill-eye'); return e ? { ariaDisabled: e.getAttribute('aria-disabled'), title: e.getAttribute('title'), pressed: e.getAttribute('aria-pressed') } : null; });
const hideKey = (page, host) => page.evaluate((h) => document.getElementById(h).dataset.cardLabelHide || null, host);
const key = async (page, k) => { await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press(k); await raf(page); };
async function eye(page) { if (!(await visible(page, '#cdl-label-fill-eye'))) await rpTab(page, 'component'); await clickQ(page, '#cdl-label-fill-eye'); }
async function hideFill(page, s, mode) {   // E1 길 + [전제] 숨김 일어남
  const e0 = await eyeState(page);
  await eye(page);
  const L = await look(page, s.host);
  expect(as(L), `[전제] 눈 누름 = 라벨 바탕 숨김(${mode} · 눈 ${JSON.stringify(e0)} · 칸 ${JSON.stringify(L.map((l) => l.c))})`).toEqual([0]);
  return L;
}

/* E6p — 섹션 PNG 내보내기(annot-export-show A 꼴: 섹션 히트존 진짜 클릭 → Export 펼침 → png → 단추 → 다운로드) · 픽셀 = 브라우저 디코더(새 의존성 0) */
const bgPoint = (page, host) => page.evaluate((h) => { const H = document.getElementById(h), l = H.querySelector('[data-card-role="label"]'), r = l.getBoundingClientRect(), sec = H.closest('.section-block'), sr = sec.getBoundingClientRect();
  const tr = [...l.querySelectorAll('.text-block')].map((t) => t.getBoundingClientRect());   // 점 = 라벨 상자 안 · 글 상자(+4px) 밖 · 기하로(선택 겹 그림이 elementFromPoint 를 가림)
  const c = []; for (let fy = 0.1; fy < 0.95; fy += 0.2) for (let fx = 0.05; fx < 0.99; fx += 0.15) c.push([r.left + Math.max(4, r.width * fx), r.top + Math.max(4, r.height * fy)]);
  const ok = c.find(([x, y]) => x < r.right - 4 && y < r.bottom - 4 && !tr.some((t) => x > t.left - 4 && x < t.right + 4 && y > t.top - 4 && y < t.bottom + 4)) || null;
  const card = l.parentElement; return { sec: sec.id, sw: sr.width, pt: ok ? [ok[0] - sr.left, ok[1] - sr.top] : null, box: [r.left - sr.left, r.top - sr.top, r.width, r.height], cardBg: getComputedStyle(card).backgroundColor }; }, host);
/* 앱 PNG 길 = electronAPI.captureSectionCdp(main.js capture-section-cdp) — 하네스 가짜엔 없음 → annot-export-show 꼴로 날 CDP Page.captureScreenshot 을 그 자리에(같은 명령·인자) */
async function cdpShot(page) {
  if (await page.evaluate(() => !!window.__cdpShotOn)) return;
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height }) => (await cdp.send('Page.captureScreenshot', {
    format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: 1 }, captureBeyondViewport: true, fromSurface: true })).data);
  await page.evaluate(() => { const real = window.electronAPI || {}; window.electronAPI = new Proxy(real, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : t[k]) }); window.__cdpShotOn = true; });
}
async function secPng(page, secId) {
  await cdpShot(page);
  await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; document.activeElement?.blur?.(); });
  await page.evaluate((s) => document.querySelector(`#${s} .section-hitzone`)?.scrollIntoView({ block: 'center', behavior: 'instant' }), secId);
  const hz = await waitStableRect(page, `#${secId} .section-hitzone`);
  await page.mouse.click(hz.left + 10, hz.top + hz.height / 2);
  await page.waitForFunction((i) => window.getSelectedSection?.()?.id === i && !!document.getElementById('sec-export-btn'), secId, { timeout: 6000 });
  if (!(await visible(page, '#sec-export-btn'))) await page.click('#sec-export-toggle');
  await page.selectOption('#sec-export-format', 'png');
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.click('#sec-export-btn')]);
  return fs.readFileSync(await dl.path()).toString('base64');
}
const px = (page, b64, g) => page.evaluate(async ([b64, g]) => {
  const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = 'data:image/png;base64,' + b64; });
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
  const k = im.width / g.sw, P = (a, b) => [...x.getImageData(Math.round(a * k), Math.round(b * k), 1, 1).data].slice(0, 3);
  const bg = P(g.pt[0], g.pt[1]); const [bx, by, bw, bh] = g.box.map((v) => Math.round(v * k));
  const d = x.getImageData(bx, by, Math.max(1, bw), Math.max(1, bh)).data; let other = 0;
  for (let i = 0; i < d.length; i += 4) if (Math.hypot(d[i] - bg[0], d[i + 1] - bg[1], d[i + 2] - bg[2]) > 80) other++;
  let txt = null; if (g.tbox) { const [tx, ty, tw, th] = g.tbox.map((v) => Math.round(v * k)); const e = x.getImageData(tx, ty, Math.max(1, tw), Math.max(1, th)).data; txt = 0; for (let i = 0; i < e.length; i += 4) if (Math.hypot(e[i] - bg[0], e[i + 1] - bg[1], e[i + 2] - bg[2]) > 80) txt++; }
  return { img: [im.width, im.height], k: Math.round(k * 100) / 100, bg, other, txt }; }, [b64, g]);
const tbox = (page, host) => page.evaluate((h) => { const H = document.getElementById(h), t = H.querySelector('[data-card-role="label"] .tb-h1'), sr = H.closest('.section-block').getBoundingClientRect(), r = t.getBoundingClientRect(); return [r.left - sr.left, r.top - sr.top, r.width, r.height]; }, host);
const typeHello = (page, host, text = 'HELLO') => page.evaluate(({ h, text }) => [...document.getElementById(h).querySelectorAll('[data-card-role="label"] .tb-h1')].map((t) => { window.editTextBlock(t.closest('.text-block').id, { content: text }); return { s: t.textContent, ph: t.getAttribute('data-is-placeholder') }; }), { h: host, text });
const dist = (a, b) => Math.round(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]));
const BLUE = [0, 104, 255];

/* E8 — 라벨 글 색(앱 _textEl = TEXT_SEL 첫 요소) */
const TXT = '.tb-h1, .tb-h2, .tb-h3, .tb-body, .tb-caption, .tb-label';
const WHITE = [255, 255, 255];
const rgb = (c) => (/rgba?\(([^)]+)\)/.exec(c || '') || [, '0,0,0'])[1].split(',').slice(0, 3).map((x) => +x.trim());
const txtColors = (page, host) => page.evaluate(({ h, q }) => [...document.getElementById(h).querySelectorAll('[data-card-role="label"]')].map((l) => { const t = l.querySelector(q); return t ? getComputedStyle(t).color : null; }), { h: host, q: TXT });
const one = (L) => { const u = [...new Set(L)]; return u.length === 1 ? u[0] : JSON.stringify(u); };
const fromWhite = (c) => dist(rgb(c), WHITE);
/* 저장 바이트(serializeProject 문자열) 안 라벨 글 요소 여는 꼬리표 ~ 뒤 400 글자의 color 값들 */
const savedColors = (page, host) => page.evaluate(({ h, q }) => { const S = window.serializeProject(); const ids = [...document.getElementById(h).querySelectorAll('[data-card-role="label"]')].map((l) => l.querySelector(q)?.closest('.text-block')?.id).filter(Boolean);
  return ids.map((id) => { const i = S.indexOf(`id=\\"${id}\\"`) >= 0 ? S.indexOf(`id=\\"${id}\\"`) : S.indexOf(`id="${id}"`); if (i < 0) return { id, found: false };
    const seg = S.slice(Math.max(0, S.lastIndexOf('<', i)), i + 400); return { id, found: true, colors: (seg.match(/(?<![a-z-])color:\s*[^;"\\]+/gi) || []).map((x) => x.replace(/\s+/g, '')), tone: /data-tone-auto/.test(seg) }; }); }, { h: host, q: TXT });
/* E8e 바이트 판정 = 글 color 0 · 자동 표지 남음(K2 가 이 판정이 박힌 계산 색을 잡는지 봄) */
const bytesOk = (b) => ({ color0: b.every((x) => x.colors.length === 0), tone: b.every((x) => x.tone) });

for (const mode of ['overlay', 'separate']) {
  test(`E1 ${mode} · 눈 누름 = 라벨 바탕 투명 · 글 그대로 · Hidden 안 켜짐`, async ({ page }) => {
    const s = await setupT(page, mode);
    const e0 = await eyeState(page);
    await eye(page);
    const L = await look(page, s.host);
    expect({ a: as(L), text: texts(L), hide: await hideKey(page, s.host) }, `카드 Label Fill 눈 누름(${mode} · 눈 ${JSON.stringify(e0)})`).toEqual({ a: [0], text: s.t0, hide: null });
    expect(s.errs).toEqual([]);
  });
  test(`E2 ${mode} · 눈 다시 누름 = 바탕 #0068ff 돌아옴`, async ({ page }) => {
    const s = await setupT(page, mode); await hideFill(page, s, mode);
    await eye(page);
    const L = await look(page, s.host);
    expect({ a: as(L), bg: [...new Set(L.map((l) => l.bg))], text: texts(L) }, `카드 Label Fill 눈 다시 누름(${mode})`).toEqual({ a: [1], bg: ['#0068ff'], text: s.t0 });
    expect(s.errs).toEqual([]);
  });
  test(`E3 ${mode} · % 50 둔 채 눈 끔→켬 = 알파 0.5`, async ({ page }) => {
    const s = await setupT(page, mode);
    await pct50(page);
    expect(as(await look(page, s.host)), '[전제] % 50 = 알파 0.5(9e790d988 고침)').toEqual([0.5]);
    await hideFill(page, s, mode);
    await eye(page);
    expect(as(await look(page, s.host)), `카드 Label % 50 눈 끔→켬 알파(${mode})`).toEqual([0.5]);
    expect(s.errs).toEqual([]);
  });
  test(`E4 ${mode} · 숨김 둔 채 저장→다시 열기 = 숨김 유지`, async ({ page }) => {
    const s = await setupT(page, mode); await hideFill(page, s, mode);
    await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); }); await raf(page);
    const L = await look(page, s.host);
    expect({ n: L.length, a: as(L), text: texts(L) }, `카드 Label Fill 숨김 다시 열기(${mode})`).toEqual({ n: s.l0.length, a: [0], text: s.t0 });
    expect(s.errs).toEqual([]);
  });
  test(`E5 ${mode} · 숨김 뒤 ⌘Z = 보임 · ⇧⌘Z = 숨김`, async ({ page }) => {
    const s = await setupT(page, mode); await hideFill(page, s, mode);
    await key(page, 'Meta+z'); const u = as(await look(page, s.host));
    await key(page, 'Meta+Shift+z'); const r = as(await look(page, s.host));
    expect({ undo: u, redo: r }, `카드 Label Fill 숨김 ⌘Z·⇧⌘Z(${mode})`).toEqual({ undo: [1], redo: [0] });
    expect(s.errs).toEqual([]);
  });
  test(`E6 ${mode} · 숨김 뒤 HTML 내보내기 = 바탕 투명`, async ({ page, context }) => {
    const s = await setupT(page, mode); await hideFill(page, s, mode);
    const [dh] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.evaluate(() => { window.__admin?._forceState?.({ ok: true, isAdmin: true }); window.exportHTMLFile(); return null; })]);
    const html = fs.readFileSync(await dh.path(), 'utf8');
    const xp = await context.newPage();
    await xp.route('**/*', (rq) => { const u = rq.request().url(); if (u === 'http://clx.test/export.html') return rq.fulfill({ contentType: 'text/html', body: html }); if (u.startsWith('data:') || u.startsWith('blob:')) return rq.continue(); return rq.abort(); });
    await xp.goto('http://clx.test/export.html');
    const L = await xp.evaluate((f) => (0, eval)(`(${f})`)(document), LAB_JS.toString());
    expect(L.length, '[전제] 내보낸 HTML 라벨 칸 수 = 라이브').toBe(s.l0.length);
    expect({ a: as(L), textVis: [...new Set(L.map((l) => l.text?.vis))] }, `카드 Label Fill 숨김 HTML 내보내기(${mode})`).toEqual({ a: [0], textVis: [true] });
    expect(s.errs).toEqual([]);
  });
  test(`E6p ${mode} · 친 글 HELLO · 숨김 뒤 PNG = 라벨 바탕 #0068ff 없음 · 글 남음`, async ({ page }) => {
    const s = await setupT(page, mode);
    const t0 = await typeHello(page, s.host);
    expect([...new Set(t0.map((x) => JSON.stringify(x)))], '[전제] 라벨 제목 = 친 글 HELLO · 자리글 풀림').toEqual([JSON.stringify({ s: 'HELLO', ph: null })]);
    await raf(page);
    const g = { ...(await bgPoint(page, s.host)), tbox: await tbox(page, s.host) };
    expect(g.pt, `[전제] 라벨 안 글 밖 바탕 점(${JSON.stringify(g)})`).toBeTruthy();
    const on = await px(page, await secPng(page, g.sec), g);
    expect({ blue: dist(on.bg, BLUE) <= 30, txt: on.txt > 0 }, `[전제·양성대조] 눈 켬 PNG 바탕 ≈ #0068ff · 글 bbox 점 > 0(${JSON.stringify(on)})`).toEqual({ blue: true, txt: true });
    await page.evaluate((h) => document.getElementById(h).querySelectorAll('[data-card-role="label"] .tb-h1').forEach((t) => { t.textContent = '\u00a0'.repeat(5); }), s.host);   // 같은 자리 빈 글 = 줄 높이 지킴(빈 글이면 라벨이 줄어 bbox 에 바탕 밖이 들어옴 · 첫 판 5337)
    const tb2 = await tbox(page, s.host);
    expect(tb2.map(Math.round), '[전제] 비운 사본 글 상자 = 앞과 같은 자리').toEqual(g.tbox.map(Math.round));
    const empty = await px(page, await secPng(page, g.sec), g);
    expect(empty.txt, `[음성대조] 글 비운 사본 = 글 bbox 점 0(${JSON.stringify(empty)})`).toBe(0);
    await typeHello(page, s.host); await raf(page);
    await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await raf(page);
    await pickHost(page, s.host);
    await hideFill(page, s, mode);
    const off = await px(page, await secPng(page, g.sec), g);
    expect({ notBlue: dist(off.bg, BLUE) > 80, text: off.txt > 0 }, `카드 Label Fill 숨김 PNG(${mode} · 눈 끔 ${JSON.stringify(off)} · 카드 바탕 ${g.cardBg} · 눈 켬 ${JSON.stringify(on)})`).toEqual({ notBlue: true, text: true });
    expect(s.errs).toEqual([]);
  });
  test(`G3 ${mode} · [지킴] 자리글 = 캡처에서 숨음(사본 visibility hidden · PNG 글 점 0)`, async ({ page }) => {
    const s = await setupT(page, mode);
    const ph = await page.evaluate((h) => [...document.getElementById(h).querySelectorAll('[data-card-role="label"] .tb-h1')].map((t) => t.getAttribute('data-is-placeholder')), s.host);
    expect([...new Set(ph)], '[전제] 라벨 제목 = 자리글').toEqual(['true']);
    const g = { ...(await bgPoint(page, s.host)), tbox: await tbox(page, s.host) };
    await cdpShot(page);
    await page.evaluate(() => { const base = window.electronAPI; window.__cap = [];
      window.electronAPI = new Proxy(base, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => { const canvas = document.getElementById('canvas');
        window.__cap.push([...document.querySelectorAll('[data-card-role="label"] .tb-h1')].filter((e) => !canvas.contains(e)).map((e) => getComputedStyle(e).visibility)); return t.captureSectionCdp(o); } : t[k]) }); });
    const on = await px(page, await secPng(page, g.sec), g);
    const cap = await page.evaluate(() => window.__cap);
    expect({ capVis: [...new Set(cap.flat())], txt: on.txt }, `자리글 캡처(${mode} · ${JSON.stringify(on)})`).toEqual({ capVis: ['hidden'], txt: 0 });
    expect(s.errs).toEqual([]);
  });
  test(`G1 ${mode} · [지킴] 라벨 칸 = frame-block · text-block 아님`, async ({ page }) => {
    const s = await setupT(page, mode);
    const cls = await page.evaluate((h) => [...document.getElementById(h).querySelectorAll('[data-card-role^="label"]')].map((l) => ({ frame: l.classList.contains('frame-block'), text: l.classList.contains('text-block') })), s.host);
    expect(cls.length, '[전제] 라벨 칸 있음').toBeGreaterThan(0);
    expect([...new Set(cls.map((c) => JSON.stringify(c)))], `카드 라벨 칸 class(${mode})`).toEqual([JSON.stringify({ frame: true, text: false })]);
    expect(s.errs).toEqual([]);
  });
  test(`E8a ${mode} · 눈 끔 = 자동 글 색 어두워짐`, async ({ page }) => {
    const s = await setupT(page, mode);
    const c0 = one(await txtColors(page, s.host));
    expect(fromWhite(c0), `[전제] 장면 라벨 글 = 밝음(${c0})`).toBeLessThan(80);
    await hideFill(page, s, mode);
    const c1 = one(await txtColors(page, s.host));
    expect(fromWhite(c1), `카드 Label 눈 끔 뒤 라벨 글 색 흰색과 거리(${mode} · 앞 ${c0} · 뒤 ${c1})`).toBeGreaterThanOrEqual(80);
    expect(s.errs).toEqual([]);
  });
  test(`E8b ${mode} · 눈 끔→켬 = 처음 밝은 글`, async ({ page }) => {
    const s = await setupT(page, mode);
    const c0 = one(await txtColors(page, s.host));
    await hideFill(page, s, mode);
    const c1 = one(await txtColors(page, s.host));
    expect(fromWhite(c1), `[전제] 눈 끔 = 어두운 글(${c1})`).toBeGreaterThanOrEqual(80);
    await eye(page);
    expect(one(await txtColors(page, s.host)), `카드 Label 눈 켬 뒤 라벨 글 색(${mode})`).toBe(c0);
    expect(s.errs).toEqual([]);
  });
  test(`E8c ${mode} · 숨김 뒤 ⌘Z = 켬+밝은 글 · ⇧⌘Z = 숨김+어두운 글`, async ({ page }) => {
    const s = await setupT(page, mode);
    const c0 = one(await txtColors(page, s.host));
    await hideFill(page, s, mode);
    expect(fromWhite(one(await txtColors(page, s.host))), '[전제] 눈 끔 = 어두운 글').toBeGreaterThanOrEqual(80);
    await key(page, 'Meta+z'); const u = { a: as(await look(page, s.host)), c: one(await txtColors(page, s.host)) };
    await key(page, 'Meta+Shift+z'); const r = { a: as(await look(page, s.host)), c: one(await txtColors(page, s.host)) };
    expect({ undo: u, redoA: r.a, redoDark: fromWhite(r.c) >= 80 }, `카드 Label 눈 ⌘Z·⇧⌘Z 글 색(${mode} · redo 글 ${r.c})`).toEqual({ undo: { a: [1], c: c0 }, redoA: [0], redoDark: true });
    expect(s.errs).toEqual([]);
  });
  test(`E8d ${mode} · 사용자 글 색 #ff0000 = 눈 끔·켬 그대로`, async ({ page }) => {
    const s = await setupT(page, mode);
    await page.evaluate(({ h, q }) => { document.getElementById(h).querySelectorAll('[data-card-role="label"]').forEach((l) => { const t = l.querySelector(q); t.style.color = '#ff0000'; delete t.dataset.toneAuto; }); window.pushHistory?.(); }, { h: s.host, q: TXT });
    expect(one(await txtColors(page, s.host)), '[전제] 사용자 글 색 심음').toBe('rgb(255, 0, 0)');
    await hideFill(page, s, mode); const off = one(await txtColors(page, s.host));
    await eye(page); const on = one(await txtColors(page, s.host));
    expect({ off, on }, `카드 Label 사용자 글 색 눈 끔·켬(${mode})`).toEqual({ off: 'rgb(255, 0, 0)', on: 'rgb(255, 0, 0)' });
    expect(s.errs).toEqual([]);
  });
  test(`E8e ${mode} · 숨김 저장 바이트 = 글 color 0 · 자동 표지 남음 · 다시 열기 = 어두운 글`, async ({ page }) => {
    const s = await setupT(page, mode);
    const b0 = await savedColors(page, s.host);
    expect({ found: b0.length > 0 && b0.every((x) => x.found), tone: b0.every((x) => x.tone) }, `[전제] 저장 바이트에서 라벨 글·자동 표지 찾음(${JSON.stringify(b0)})`).toEqual({ found: true, tone: true });
    await hideFill(page, s, mode);
    expect(fromWhite(one(await txtColors(page, s.host))), '[전제] 눈 끔 = 어두운 글').toBeGreaterThanOrEqual(80);
    const b1 = await savedColors(page, s.host);
    await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); }); await raf(page);
    const c2 = one(await txtColors(page, s.host));
    // 바꾼 줄(지디 261226): 옛 «숨기기 전 바이트와 같음» → 숨기면 자동 inline 흰색이 지워지는 게 맞음 · 뜻 = 계산 색 0 + 자동 표지 남음
    expect({ ...bytesOk(b1), reopenDark: fromWhite(c2) >= 80 }, `카드 Label 숨김 저장 바이트·다시 열기(${mode} · 바이트 ${JSON.stringify(b1)} · 다시 연 글 ${c2})`).toEqual({ color0: true, tone: true, reopenDark: true });
    expect(s.errs).toEqual([]);
  });
  test(`E8f ${mode} · 숨김 저장→다시 열기→눈 켬 = 밝은 글 · ⌘Z = 숨김+어두운 글`, async ({ page }) => {
    const s = await setupT(page, mode);
    const c0 = one(await txtColors(page, s.host));
    await hideFill(page, s, mode);
    await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); window.pushHistory?.(); }); await raf(page);
    expect({ a: as(await look(page, s.host)), dark: fromWhite(one(await txtColors(page, s.host))) >= 80 }, '[전제] 다시 연 뒤 = 숨김 + 어두운 글').toEqual({ a: [0], dark: true });
    await page.evaluate(() => { window.deselectAll(); window._activeFrame = null; }); await raf(page);
    await pickHost(page, s.host);
    await eye(page);
    const on = { a: as(await look(page, s.host)), c: one(await txtColors(page, s.host)) };
    await key(page, 'Meta+z');
    const un = { a: as(await look(page, s.host)), c: one(await txtColors(page, s.host)) };
    expect({ onA: on.a, onLight: fromWhite(on.c) < 80, unA: un.a, unDark: fromWhite(un.c) >= 80 }, `카드 Label 다시 연 뒤 눈 켬·⌘Z(${mode} · 처음 ${c0} · 켬 ${on.c} · ⌘Z ${un.c})`).toEqual({ onA: [1], onLight: true, unA: [0], unDark: true });
    expect(s.errs).toEqual([]);
  });
  test(`E7a ${mode} · 눈 끔 → Hidden 켬 → 원래 모드 = 여전히 칠 숨김`, async ({ page }) => {
    const s = await setupT(page, mode); await hideFill(page, s, mode);
    await clickQ(page, '[data-cdl="label:mode"][data-mode="hide"]');
    expect(await hideKey(page, s.host), '[전제] Hidden 켬').toBe('true');
    await clickQ(page, `[data-cdl="label:mode"][data-mode="${mode}"]`);
    expect(await hideKey(page, s.host), '[전제] Hidden 끔').toBe(null);
    expect(as(await look(page, s.host)), `카드 Label 눈 끔 → Hidden 켬·끔 뒤 바탕(${mode})`).toEqual([0]);
    expect(s.errs).toEqual([]);
  });
  test(`E7b ${mode} · [지키기] Hidden 켬 → 원래 모드(눈 손 0) = 바탕 그대로`, async ({ page }) => {
    const s = await setupT(page, mode);
    await clickQ(page, '[data-cdl="label:mode"][data-mode="hide"]');
    expect(await hideKey(page, s.host), '[전제] Hidden 켬').toBe('true');
    await clickQ(page, `[data-cdl="label:mode"][data-mode="${mode}"]`);
    expect({ a: as(await look(page, s.host)), hide: await hideKey(page, s.host) }, `카드 Label Hidden 켬·끔 뒤 바탕(${mode})`).toEqual({ a: [1], hide: null });
    expect(s.errs).toEqual([]);
  });
}
test('K1 [양성대조] 라벨 바탕 손으로 transparent = 읽개 알파 0 · 글 보임', async ({ page }) => {
  const s = await setupT(page, 'overlay');
  await page.evaluate((h) => document.getElementById(h).querySelectorAll('[data-card-role="label"]').forEach((l) => { l.style.background = ''; l.style.backgroundColor = 'transparent'; }), s.host);
  const L = await look(page, s.host);
  expect({ a: as(L), text: texts(L) }, '[양성대조] 심은 투명 바탕 읽힘').toEqual({ a: [0], text: s.t0 });
  console.log(`[관찰] K1 눈 ${JSON.stringify(await eyeState(page))}`);
  expect(s.errs).toEqual([]);
});
test('K2 [양성대조 · E8e 읽개] 숨긴 뒤 계산 색 inline 손 심음 = 바이트 판정 거짓', async ({ page }) => {
  const s = await setupT(page, 'overlay'); await hideFill(page, s, 'overlay');
  await page.evaluate(({ h, q }) => document.getElementById(h).querySelectorAll('[data-card-role="label"]').forEach((l) => { const t = l.querySelector(q); t.style.color = 'rgb(17, 17, 17)'; }), { h: s.host, q: TXT });
  const b = await savedColors(page, s.host);
  expect(bytesOk(b).color0, `[양성대조] 박힌 계산 색 잡음(${JSON.stringify(b)})`).toBe(false);
  expect(s.errs).toEqual([]);
});
test('O1 관찰(단언 0) 옛 저장본 다시 열기 = 바탕 보임', async ({ page }) => {
  const s = await setupT(page, 'overlay');
  const keys = await page.evaluate((h) => Object.keys(document.getElementById(h).dataset).filter((k) => /hide|eye|fillHid|bgHid/i.test(k)), s.host);
  await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); }); await raf(page);
  console.log(`[관찰] O1 ${JSON.stringify({ hideLikeKeys: keys, a: as(await look(page, s.host)) })}`);
  expect(s.errs).toEqual([]);
});
