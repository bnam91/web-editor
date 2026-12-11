/* golden-0915-r4-s0pos.dom.spec.js — 0.9.15 목표 패널 «정답지»(지디 12-12 06:0x B · 현빈 14841·14866·14844) · R4 그림 블럭(s0pos 몫 · CTGT-OWNERS-0915)
 *   asset 14~19 · cert 41 · slides 42 · bridge 45 · qa 54 · mockup 57·58 — ctgt/<번호>.tsv Component 줄 그대로:
 *     ① 절 차례(Component 쪽 data-sec-state) ② 칸 id 가 그 절 안 ③ 영어 줄 라벨(11 열 첫 «라벨 «…»» · LABEL-DISAMBIG-0915-EN §1·§3·X·Y)
 *     ④ 값 영어(드롭다운 option) ⑤ 끝 슬롯(data-part="end-slot") ⑥ 켬+아래(effectRowHTML · data-part="effect-row") ⑦ 흐림+까닭(aria-disabled + title)
 *   ★지금 앱(c249b77b9)엔 빨강이 맞다 — 시험 먼저(0.9.15 앱 손이 이걸 초록으로 만듦). 단언 지움·약화 0 · 바뀌면 ctgt 줄과 함께.
 *   E 짐작 낱말(지디 판정 전 · 판정 바뀌면 이 표만): crt-mode 값 Stack/Grid(ctgt 41:2 11 열 «값 «Stack · Grid»» · EN 표 §3 = 라벨 «Mode» 만 · 값 줄 없음) · Grid · Callout line color · Slide settings · Preset · cert 값 Fan/Scatter/Steps/Stack/Auto · bridge 값 Round wave/Sharp wave
 *   F-1ⓒ(주사위 · crt-reshuffle) = 답 전 단언 0. 54 qa = 바꿈 0 줄(지금도 초록이어야 · 회귀 그물).
 *   장면 = _c7-scene openBlock(c7 장면과 같은 추가식 · 고른 뒤 패널 멈출 때까지) → Component 탭.
 *   덧(네갭 교차 검토 GOLDEN-XREVIEW-네갭-on-s0pos d63297d2): B1 41 Callouts = 절 머리 ＋/− · M1 Trim Speed · M2 빈 에셋 · M3 sld-add · M4 .sld-ch·↓ · M5 grid-picker-label · M6 upload tip
 *   ⚠️soft 단언 — 블럭마다 빨간 줄이 다 보이게(한 줄 빨강에 멈추지 않음). */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_c7-scene.js');
const { rpTab } = require('./_comp-tab.js');

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const raf2 = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/* 패널 잼 — Component 절 차례 + 칸마다 { 있음 · 절 · 라벨 · 값 · 끝 슬롯 · 켬+아래 · 흐림 · 까닭 } */
const read = (page, sels) => page.evaluate((sels) => {
  const P = document.getElementById('panel-right');
  const isComp = (k) => (k === 'content' || k === 'kind' || k.startsWith('special:')) && k !== 'special:GIF' && k !== 'special:Layout Guide';
  const order = [...P.querySelectorAll('.prop-section[data-sec]')].map((s) => s.getAttribute('data-sec-state') || '').filter(isComp);
  const own = (e) => (e ? [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim() || e.textContent.trim() : '');
  const cell = {};
  for (const s of sels) {
    const e = P.querySelector(s);
    if (!e) { cell[s] = { n: 0 }; continue; }
    const row = e.closest('.prop-row, .prop-color-row, .ui-lay-slot-num, .ui-s2-cell, .prop-lhls-col');
    const chk = e.type === 'checkbox' ? e.closest('label') : null;
    const fx = e.closest('[data-part="effect-row"]');
    cell[s] = {
      n: P.querySelectorAll(s).length,
      sec: e.closest('.prop-section[data-sec]')?.getAttribute('data-sec-state') || '',
      label: (chk ? chk.textContent.trim() : own(row?.querySelector('.prop-label, .prop-field-label'))) || e.getAttribute('aria-label') || e.getAttribute('title') || '',
      opts: e.tagName === 'SELECT' ? [...e.options].map((o) => o.textContent.trim()) : null,
      tag: e.tagName,
      end: e.getAttribute('data-part') === 'end-slot',
      fx: fx ? fx.id : '', fxBody: !!e.closest('.ui-fx-row-body'),
      dim: e.getAttribute('aria-disabled') === 'true' || !!e.closest('[aria-disabled="true"]'),
      why: e.getAttribute('title') || e.closest('[title]')?.getAttribute('title') || '',
      tip: e.getAttribute('title') || e.getAttribute('aria-label') || '',
      head: !!e.closest('.prop-sec-head'),
      vis: e.getClientRects().length > 0,
    };
  }
  return { order, cell };
}, sels);

/* 기대 한 벌 단언 — W = { 셀렉터: { sec, label, opts, tag, end, fx(같은 effect-row 임자 셀렉터), dim, tip } } */
async function judge(page, name, ORDER, W) {
  const got = await read(page, Object.keys(W));
  if (ORDER) expect.soft(got.order, `★${name} ① Component 절 차례`).toEqual(ORDER);
  for (const [s, w] of Object.entries(W)) {
    const c = got.cell[s];
    expect.soft(c.n, `★${name} ${s} — 칸 하나 있음`).toBe(1);
    if (!c.n) continue;
    if (w.sec) expect.soft(c.sec, `★${name} ${s} ② 절`).toBe(w.sec);
    if (w.label) expect.soft(c.label, `★${name} ${s} ③ 줄 라벨(영어)`).toBe(w.label);
    if (w.opts) expect.soft(c.opts, `★${name} ${s} ④ 값(영어)`).toEqual(w.opts);
    if (w.tag) expect.soft(c.tag, `★${name} ${s} — 부품 꼴(${w.tag})`).toBe(w.tag);
    if (w.end) expect.soft(c.end, `★${name} ${s} ⑤ 끝 슬롯`).toBe(true);
    if (w.tip) expect.soft(c.tip, `★${name} ${s} ⑤ 끝 슬롯 이름(title/aria)`).toBe(w.tip);
    if (w.fx) { const h = got.cell[w.fx] || (await read(page, [w.fx])).cell[w.fx];
      expect.soft([c.fx !== '' && c.fx === h.fx, c.fxBody], `★${name} ${s} ⑥ ${w.fx} 켬+아래 한 벌(같은 effect-row · 몸 안)`).toEqual([true, true]); }
    if (w.fxHead) expect.soft([c.fx !== '', c.fxBody], `★${name} ${s} ⑥ 켬+아래 머리(effect-row 머리)`).toEqual([true, false]);
    if (w.head) expect.soft(c.head, `★${name} ${s} — 절 머리 안(머리 ＋/− 단추)`).toBe(true);
    if (w.vis) expect.soft(c.vis, `★${name} ${s} — 보임`).toBe(true);
    if (w.dim) expect.soft([c.dim, c.why !== ''], `★${name} ${s} ⑦ 흐림 + 까닭`).toEqual([true, true]);
  }
}
async function comp(page) { await rpTab(page, 'component'); await raf2(page); }
const reopen = (page, fn) => page.evaluate((f) => { (0, eval)(f)(window.__ccT); }, fn);

/* ── 14~19 asset ── ctgt 14~19.tsv Component 줄 2~11 · 그림 있음 장면(setAssetImageFromSrc) */
const ASSET_W = {
  '#asset-preset': { sec: 'kind', label: 'Preset', tag: 'SELECT', opts: ['Standard', 'Square', 'Tall', 'Wide', 'Logo', 'A4'] },   // .prop-type-group 단추 6 → select(P1·P12 · 바깥 id asset-preset)
  '#asset-fit-group': { sec: 'content', label: 'Fit', tag: 'SELECT', opts: ['Fill', 'Fit'] },   // §E 아이콘 없는 글 단추 → 드롭다운 · 값 Fill·Fit = 지디 판정(Z15)
  '#asset-pos-btn': { sec: 'content', end: true, tip: 'Image position' },   // P2 꽉 찬 단추 → 그림 줄 끝 슬롯(L42)
  '#asset-replace-btn': { sec: 'content', label: 'Image', end: true, tip: 'Replace image' },   // X1 · imgPickRow 끝 슬롯
  '#asset-remove-btn': { sec: 'content', label: 'Image', end: true, tip: 'Remove image' },
};
/* M2 — 빈 에셋: ctgt 14~19:5 11 열 «asset-upload-btn = 앱에 없음(1120b A3 걷음 · 빈 에셋은 Fill Image 칸)» → 업로드 단추 0 이 목표(교차 검토 M2 «upload end» 와 다름 · ctgt 를 따름 · 갈림 = 지디) */
async function emptyAsset(page, nn) {
  await comp(page);
  expect.soft(await page.locator('#panel-right #asset-upload-btn').count(), `★${nn} 빈 에셋 — asset-upload-btn 0(ctgt 14:5 · 1120b A3)`).toBe(0);
}
for (const [nn, kind] of [['14', 'standard'], ['15', 'square'], ['16', 'tall'], ['17', 'wide'], ['18', 'small']]) {
  test(`${nn} asset(${kind}) — 목표 패널(Preset 띠 · Content 그림 줄 끝 슬롯 · Fit 드롭다운)`, async ({ page }) => {
    await openBlock(page, `addAssetBlock('${kind}')`, 'asset-block');
    await emptyAsset(page, nn);
    await page.evaluate((src) => window.setAssetImageFromSrc(window.__ccT, src), PNG);
    await expect.poll(() => page.evaluate(() => window.__ccT.classList.contains('has-image')), { message: '[전제] 그림 들어감' }).toBe(true);
    await reopen(page, '(b) => window.showAssetProperties(b)'); await comp(page);
    await judge(page, nn, ['kind', 'content'], ASSET_W);
  });
}
test('19 asset(logo) — 목표 패널 + Collab 켬+아래(Collab · Logo count · Logo gap · × size · × color)', async ({ page }) => {
  await openBlock(page, "addAssetBlock('logo')", 'asset-block');
  await emptyAsset(page, '19');
  await page.evaluate((src) => window.setAssetImageFromSrc(window.__ccT, src), PNG);
  await expect.poll(() => page.evaluate(() => window.__ccT.classList.contains('has-image')), { message: '[전제] 그림 들어감' }).toBe(true);
  await reopen(page, '(b) => window.showAssetProperties(b)'); await comp(page);
  /* 콜라보 끔: 개수 = 보이고 흐림+까닭(지금 앱 title 꼴) · 나머지 몸 칸 = 켤 때 */
  await judge(page, '19 끔', ['kind', 'content', 'special:Collab'], {
    ...ASSET_W,
    '#asset-collab-toggle': { sec: 'special:Collab', label: 'Collab', fxHead: true },   // P3 → effectRowHTML(켬+아래)
    '#asset-collab-count-num': { sec: 'special:Collab', label: 'Logo count', fx: '#asset-collab-toggle', dim: true },
  });
  await page.locator('#asset-collab-toggle').check(); await raf2(page); await comp(page);
  await judge(page, '19 켬', ['kind', 'content', 'special:Collab'], {
    '#asset-collab-toggle': { sec: 'special:Collab', label: 'Collab', fxHead: true },
    '#asset-collab-count-num': { sec: 'special:Collab', label: 'Logo count', fx: '#asset-collab-toggle' },
    '#asset-collab-gap-num': { sec: 'special:Collab', label: 'Logo gap', fx: '#asset-collab-toggle' },   // L28
    '#asset-collab-xsize-num': { sec: 'special:Collab', label: '× size', fx: '#asset-collab-toggle' },   // L29
    '#asset-collab-xcolor-hex': { sec: 'special:Collab', label: '× color', fx: '#asset-collab-toggle' },
  });
});

/* M1 — 14 asset 영상(다듬기 준비 = video duration 있음) · ctgt 14:11 vtrim 줄 = 라벨 «Speed» · 꼴 손 0(STD §3 예외) */
test('14 asset 영상 — Trim 절 Speed(예외 꼴 · 라벨만)', async ({ page }) => {
  const WEBM = 'data:video/webm;base64,' + require('fs').readFileSync(require('path').join(__dirname, '..', 'fixtures', 'tiny-video.webm')).toString('base64');
  await openBlock(page, "addAssetBlock('standard')", 'asset-block');
  await page.evaluate((src) => window.setAssetVideoFromSrc(window.__ccT, src), WEBM);
  await expect.poll(() => page.evaluate(() => Number.isFinite(window.__ccT.querySelector('.asset-video')?.duration) && window.__ccT.querySelector('.asset-video').duration > 0), { message: '[전제] 영상 길이 읽힘(다듬기 준비)', timeout: 20000 }).toBe(true);
  await reopen(page, '(b) => window.showAssetProperties(b)'); await comp(page);
  await judge(page, '14 영상', null, {
    '#vtrim-speed': { sec: 'special:Trim', label: 'Speed', tag: 'SELECT' },
  });
});

/* ── 41 cert ── ctgt 41.tsv Component 줄 2~6 · 기본 = 격자 모드 → 스택 모드로 바꿔 배치 줄 */
test('41 cert — 목표 패널(Mode 띠 · Content · Documents 절 · Callouts 켬+아래)', async ({ page }) => {
  await openBlock(page, 'addCertBlock()', 'cert-block'); await comp(page);
  const BASE = {
    '#crt-mode': { sec: 'kind', label: 'Mode', tag: 'SELECT', opts: ['Stack', 'Grid'] },   // §3 Mode · 값 = 옛 스택(겹침)·격자(A4 칸)
    '#crt-samples': { sec: 'content', label: 'Presets' },   // Y4 판정 Samples → Presets(지디 그대로)
    '#crt-callouts': { sec: 'special:Callouts', head: true, end: true },   // B1 · ctgt 41:6 «secAdd(toggle) · 머리 켬 = 절 머리 ＋/−» (19 Collab 의 effectRowHTML 과 다름)
  };
  await judge(page, '41 격자', ['kind', 'content', 'special:Documents', 'special:Callouts'], {
    ...BASE,
    '#crt-grid-picker': { sec: 'special:Documents', label: 'Grid' },   // A3 뒤집음 → 블럭 이름 절 «Documents» · 라벨 = E 짐작
    '#crt-grid-picker-label': { sec: 'special:Documents' },   // M5
  });
  const cTitle = await page.evaluate(() => document.querySelector('#panel-right #crt-callouts')?.closest('.prop-section[data-sec]')?.querySelector('.prop-sec-head .prop-sec-title-text')?.textContent.trim() || '');
  expect.soft(cTitle, '★41 #crt-callouts ③ 라벨 «Callouts» = 절 머리 이름(B1 머리 ＋/−)').toBe('Callouts');
  await page.locator('#crt-mode').selectOption('stack'); await raf2(page); await comp(page);
  await judge(page, '41 스택', ['kind', 'content', 'special:Documents', 'special:Callouts'], {
    ...BASE,
    '#crt-count-number': { sec: 'content', label: 'Sheet count' },   // 장 수 = 스택 모드만(격자 = 칸 수 · prop-cert.js:64 isGrid)
    '#crt-preset': { sec: 'special:Documents', label: 'Arrangement', tag: 'SELECT', opts: ['Fan', 'Scatter', 'Steps', 'Stack', 'Auto'] },   // §3 Arrangement · 값 = E 짐작
  });
  /* B1 켜기 = 머리 ＋ 단추 누름(체크박스 전제 0 · 못 누르면 soft [전제] 실패 뒤 단언 그대로 보임) · 켬 상태 = 절 몸 칸 보임 */
  const on = () => page.evaluate(() => !!document.querySelector('#panel-right #crt-titlesize-number')?.getClientRects().length);
  if (!(await on())) {
    const clicked = await page.locator('#crt-callouts').click({ timeout: 3000 }).then(() => true, () => false);
    expect.soft(clicked, '★41 [전제] Callouts 머리 단추 누름').toBe(true);
    await raf2(page); await comp(page);
  }
  expect.soft(await on(), '★41 Callouts 켬 = 절 몸 보임').toBe(true);
  await judge(page, '41 지시선 켬', ['kind', 'content', 'special:Documents', 'special:Callouts'], {
    '#crt-titlesize-number': { sec: 'special:Callouts', label: 'Title size', vis: true },
    '#crt-descsize-number': { sec: 'special:Callouts', label: 'Description size', vis: true },
    '#crt-title-hex': { sec: 'special:Callouts', label: 'Title color', vis: true },
    '#crt-desc-hex': { sec: 'special:Callouts', label: 'Description color', vis: true },
    '#crt-line-hex': { sec: 'special:Callouts', label: 'Callout line color', vis: true },   // E 짐작
  });
});

/* ── 42 slides ── ctgt 42.tsv Component 줄 2~4 · 기본 = 프레임 칸 모드(칸 줄 · sld-add-cell) */
test('42 slides — 목표 패널(Cell n 줄 ↑↓− 아이콘 · 머리 ＋ Add cell · 칸 고름 Cell width/height · Fill · Slide settings 끝 슬롯)', async ({ page }) => {
  await openBlock(page, 'addSlideBlock()', 'slide-block'); await comp(page);
  await judge(page, '42', ['content'], {
    '.sld-cell-row[data-idx="0"] .sld-cw': { sec: 'content', label: 'Cell 1' },   // L22 «Cell n» · 견본 글 n
    '.sld-cell-row[data-idx="0"] .sld-cell-up': { sec: 'content', tip: 'Move up' },   // P11 글자 ↑ → 아이콘(새 아이콘 자리 · title = E 짐작)
    '.sld-cell-row[data-idx="0"] .sld-cell-down': { sec: 'content', tip: 'Move down' },   // M4 · ↑ 과 짝(E 짐작)
    '.sld-cell-row[data-idx="0"] .sld-ch': { sec: 'content' },   // M4 칸 n 높이
    '.sld-cell-row[data-idx="0"] .sld-cell-del': { sec: 'content', tip: 'Delete' },
    '#sld-add-cell': { sec: 'content', end: true, tip: 'Add cell' },   // P2 꽉 찬 단추 → 머리 ＋ 끝 슬롯(Y8 꼴)
  });
  const glyph = await page.evaluate(() => [...document.querySelectorAll('#panel-right .sld-cell-row button')].map((b) => b.textContent.trim()).filter((t) => /^[↑↓−+＋]$/.test(t)));
  expect.soft(glyph, '★42 P11 — 칸 줄 단추에 글자 기호(↑ ↓ −) 0').toEqual([]);
  const addTxt = await page.locator('#sld-add-cell').textContent();
  expect.soft(/[가-힣]/.test(addTxt || ''), '★42 P2·P13 — 추가 단추 한글 글 0(＋ 아이콘 + title)').toBe(false);
  /* 칸 고름(⑥e 슬라이드 칸 판 겹침 · 지디 갈림) */
  await page.evaluate(() => { const c = window.__ccT.querySelectorAll('.sld-cell')[0]; window._activeFrame = c; window.showSlideProperties(window.__ccT, { cell: c }); });   // 칸 패널 = opts.cell(prop-slide.js:110)
  await raf2(page); await comp(page);
  /* 칸 고름 판 = 지금 앱에 kind 띠가 붙음(마른 판 수지) · ctgt 42 에 그 띠 줄 없음 → 차례 «같음» 대신 content 있음만(띠 = ⑥e 갈림 · 지디) */
  expect.soft((await read(page, [])).order, '★42 칸 고름 ① Component 절에 content').toContain('content');
  await judge(page, '42 칸 고름', null, {
    '#sld-cell-w-number': { sec: 'content', label: 'Cell width' },
    '#sld-cell-h-number': { sec: 'content', label: 'Cell height' },
    '#sld-cell-bg-on': { sec: 'content', label: 'Fill' },   // X38 Background → Fill
    '#sld-cell-back': { sec: 'content', end: true, tip: 'Slide settings' },   // P2 → 끝 슬롯 · E 짐작
  });
});

/* M3 — 42 사진 모드(addSlideBlock 기본 = 프레임 · cellMode ≠ 'frame' = 사진 줄) · ctgt 42:3 «Add image» = sld-add-cell 같은 꼴(머리 ＋ 끝 슬롯) */
test('42 slides 사진 모드 — Add image 머리 ＋ 끝 슬롯', async ({ page }) => {
  await openBlock(page, "addSlideBlock({ cellMode: 'image' })", 'slide-block'); await comp(page);
  await judge(page, '42 사진', ['content'], {
    '#sld-add': { sec: 'content', end: true, tip: 'Add image' },
  });
  const t = await page.locator('#sld-add').textContent().catch(() => '');
  expect.soft(/[가-힣]/.test(t || ''), '★42 P7·P13 — 사진 넣기 단추 한글 글 0(＋ 아이콘 + title)').toBe(false);
});

/* ── 45 bridge ── ctgt 45.tsv Component 줄 2~3 */
test('45 bridge — 목표 패널(Tail 절 · Shape 드롭다운 값 영어 · Tail width/depth/curve)', async ({ page }) => {
  await openBlock(page, 'addBridgeBlock()', 'bridge-block'); await comp(page);
  await judge(page, '45', ['special:Tail'], {
    '#brg-shape': { sec: 'special:Tail', label: 'Shape', tag: 'SELECT', opts: ['V', 'Round wave', 'Sharp wave'] },   // §E 드롭다운(옛 목표 segRow 고침) · 값 E 짐작
    '#brg-w-number': { sec: 'special:Tail', label: 'Tail width' },   // L44
    '#brg-d-number': { sec: 'special:Tail', label: 'Tail depth' },
    '#brg-a-number': { sec: 'special:Tail', label: 'Tail curve' },
  });
});

/* ── 54 qa ── ctgt 54.tsv Component 줄 2 · 바꿈 0(회귀 그물 · 지금도 초록) */
test('54 qa — 목표 패널(Ticket · Checklist · Feedback 보기 글 · 입력 칸 0)', async ({ page }) => {
  /* 빈 체크리스트·빈 피드백 절은 안 그림(sec 빈 몸) → 항목 둘 + 피드백 한 줄 장면(마른 판 1dfbb6cc5 수지: 기본 qa = Ticket 하나뿐) */
  await openBlock(page, "addQABlock({ items: [{ text: 'a' }, { text: 'b' }] })", 'qa-block');
  await reopen(page, "(b) => { b.dataset.feedback = 'f'; window.showQAProperties(b); }"); await raf2(page); await comp(page);
  const got = await read(page, []);
  expect(got.order, '★54 절 차례').toEqual(['special:Ticket', 'special:Checklist', 'special:Feedback']);
  const inputs = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec="special"]')].flatMap((s) => [...s.querySelectorAll('input:not([type=hidden]), select, textarea')]).length);
  expect(inputs, '★54 보기 글 = 입력 칸 0').toBe(0);
});

/* ── 57·58 mockup ── ctgt 57·58.tsv Component 줄 2~5 */
for (const [nn, add] of [['57', 'addMockupBlock()'], ['58', "addMockupBlock({ deviceKey: 'iphone' })"]]) {
  test(`${nn} mockup — 목표 패널(Device 띠 · Section 줄 끝 슬롯 Capture · Image 끝 슬롯${nn === '57' ? ' · Linked 눈 아이콘' : ''})`, async ({ page }) => {
    await openBlock(page, add, 'mockup-block'); await comp(page);
    const W = {
      '#mkp-device-select': { sec: 'kind', label: 'Device', tag: 'SELECT' },   // X46
      '#mkp-sec-id-input': { sec: 'content', label: 'Section' },   // §3
      '#mkp-capture-btn': { sec: 'content', label: 'Section', end: true, tip: 'Capture' },   // X45 · 섹션 줄 끝 슬롯
      '#mkp-upload-btn': { sec: 'content', label: 'Image', end: true, tip: 'Image' },   // X1 · imgPickRow 끝 슬롯 · M6 title «Image»
    };
    await judge(page, nn, ['kind', 'content'], W);
    if (nn === '57') {   // 섹션 이어 둔 장면 = Linked 줄
      await page.evaluate(() => { const s = document.querySelector('#canvas .section-block'); window.__ccT.dataset.sourceSec = s.id; window.showMockupProperties(window.__ccT); });
      await raf2(page); await comp(page);
      await judge(page, '57 이어 둠', ['kind', 'content'], {
        '#mkp-toggle-sec-btn': { sec: 'content', label: 'Linked', end: true, tip: 'Hide section' },   // §3 Linked · 눈 아이콘 EYE_ICONS · title Hide/Show section
      });
      const txt = await page.locator('#mkp-toggle-sec-btn').textContent();
      expect.soft(/[가-힣]/.test(txt || ''), '★57 P2·P13 — 섹션 숨기기 단추 한글 글 0(눈 아이콘 + title)').toBe(false);
    }
  });
}
