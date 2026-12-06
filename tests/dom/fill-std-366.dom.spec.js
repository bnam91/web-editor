/* fill-std-366.dom.spec.js — 366 F 갈래 표준 Fill fill_v1.13(머리 접기 · 줄 끝 눈·− 숨김) · 범위 30(COMP_TAB_SCOPE 26 + 23 24 34 72) · 지디 판정 261206
 *  표준 = 8910 58224a7 stdsec(/tmp/stdsec-58224a7.json) — Fill 있는 24 블럭 모두: 머리 엔드슬롯 접기 aria-expanded=true · 줄 끝 눈·− 안 보임 · 몸은 앱과 같음
 *  지디 판정: 가 = 줄 끝 눈·− 숨김(data-std-form 옵트인 재사용 · css/editor-props.css .ui-fill[data-std-form] .ui-fill-btn · id·동작 남김)
 *            나 = 409④ 머리 토글(끔 = 칠 숨김 data-fill-hidden)이 있는 28 · 14~19 · 70 71 74 는 그대로 · 공용 접기(48ae1cdfd)는 토글 없는 블럭만
 *            ② 눈이 산 글 블럭(01~08 · 10 · 11 · 13)과 26 다각형 = 409④ 머리 토글 · ① 눈·− 막힌 12 인용구 · 69 벡터 = 공용 접기(UI 만 · 저장 0)
 *            다 = 72 Fill 남김(표준과 다름) · 23 24 34 56 75 = 앱·표준 모두 Fill 0
 *  R1 공용 접기(12 · 69): 머리 .ui-fold aria-expanded=true · 누르면 몸 숨김 · 블럭 data-fill-hidden 0 · 저장 바이트 그대로
 *  R2 409④ 토글(글 10 · 26): 머리 #<prefix>-toggle aria-expanded=true · 끔 = 블럭 data-fill-hidden="1" + 몸 숨김 · 다시 켬 = 키 걷힘
 *  R3 줄 끝 눈·− 안 보임(위 14 상태 · 큰 Fill 줄 .ui-fill-btn 계산 display none)
 *  G1 칸 id 남김 — 핀 판 Fill 절의 id 가 모두 있음(새 토글 id 만 더함)
 *  G2 기본 바이트 같음 — 범위 밖 Fill 블럭 · 409④ 셋 · Fill 없는 범위 블럭 = 패널 HTML 핀과 같음 · 범위 Fill 블럭 = Fill 절 밖 패널 HTML 핀과 같음
 *  G4 저장 바뀜 0 — 범위 Fill 블럭 섹션 저장 HTML(serializeSectionClone · 패널 열기만) = 핀과 같음
 *  핀 = 4d5fa12d2(열차 880aae5c4 + 탑 공용 접기 48ae1cdfd · 기본 바이트 같음) · 같은 런·같은 크로미움에 pinnedBoot 로 띄움 · 장면·씨앗 = comp-tab-scope.dom.spec.js 그대로
 *  고정 대기 0 — 패널 멈춤 = rAF 두 번 HTML 같음(expect.poll) */
const { test, expect } = require('@playwright/test');
const { bootApp, pinnedBoot } = require('./_root-harness.js');
const PIN = '4d5fa12d2';
/* 핀 둘(바탕만 옮김 · 단언 무변 · 대성 261206): T 갈래 머지(cba038b05)로 글·인용구·72 패널이 Fill 밖(Typography·Layout)도 바뀜 → 그 상태 핀 = T 머리 ff1b14a29(F 없음 · 880 의 벡터 줄 손 0)
   나머지 = 4d5fa12d2 그대로. 두 핀 다 이 가지 역사 안. */
const PIN_T = 'ff1b14a29';
const T_STATES = ['01', '02', '03', '04', '05', '06', '07', '08', '10', '11', '12', '13', '72'];
const STATES = [
['01','text-h1',"addTextBlock('h1')",'text-block'],['02','text-h2-heading',"addTextBlock('h2')",'text-block'],
['03','text-h3',"addTextBlock('h3')",'text-block'],['04','text-body',"addTextBlock('body')",'text-block'],
['05','text-caption',"addTextBlock('caption')",'text-block'],['06','text-label-tag',"addTextBlock('label')",'text-block'],
['07','text-bullet-list',"addTextBlock('bullet')",'text-block'],['08','text-blank',"addBlankTextBlock()",'text-block'],
['10','icon-text',"addIconTextBlock()",'icon-text-block'],['11','speech-bubble',"addSpeechBubbleBlock('left')",'text-block'],
['12','quote',"addQuoteBlock()",'quote-block'],['13','liner',"addLinerBlock('arc-up')",'text-block'],
['26','shape-polygon',"addShapeBlock('polygon')",'shape-block'],['69','vector',"addVectorBlock()",'vector-block'],
// ── 바이트 같음 지킴(G2) — 409④ 셋 · Fill 없는 범위 · 범위 밖 Fill 부품 쓰는 블럭(같은 prop-shape 파일 22 25 27 포함)
['14','asset-standard',"addAssetBlock('standard')",'asset-block'],['28','frame',"addFrameBlock()",'frame-block'],['70','section','SPECIAL'],
['23','shape-line',"addShapeBlock('line')",'shape-block'],['24','shape-arrow',"addShapeBlock('arrow')",'shape-block'],
['34','gap',"addGapBlock(undefined,{asSibling:true})",'gap-block'],['56','joker',"addJokerBlock()",'joker-block'],
['72','multi-select','SPECIAL'],['75','no-selection','SPECIAL'],
['20','icon-circle',"addIconCircleBlock()",'icon-circle-block'],['21','iconify',"addIconifyBlock('', '', 64)",'icon-block'],
['22','shape-rectangle',"addShapeBlock('rectangle')",'shape-block'],['25','shape-ellipse',"addShapeBlock('ellipse')",'shape-block'],
['27','shape-star',"addShapeBlock('star')",'shape-block'],['31','card-cvb',"addCanvasBlock()",'canvas-block'],
['38','modal',"addModalBlock()",'modal-block'],['50','inner-card',"addInnerCardBlock()",'innercard-block'],
['59','sticker-default',"addStickerBlock()",'sticker-block'],['68','zoom',"addZoomBlock()",'zoom-block'],
];
const FOLD = ['12', '69'];                                               // ① 공용 접기
const TOG = ['01', '02', '03', '04', '05', '06', '07', '08', '10', '11', '13', '26'];   // ② 409④ 토글
const FILL = [...TOG, ...FOLD];

async function clickEl(page, expr) {   // comp-tab-scope 그대로 — 그 요소에 직접 누름 사건(겹침에 안 흔들림)
  const ok = await page.evaluate((e) => { const el = (0, eval)(e); if (!el) return false; el.scrollIntoView({ block: 'center', inline: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); return true; }, expr);
  if (!ok) throw new Error('no target ' + expr);
}
const newOf = (cls) => `[...document.querySelectorAll('#canvas .${cls}, .${cls}')].filter(e=>!window.__ccBefore.has(e))`;
const settle = (page, nn) => expect.poll(async () => { const a = await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => res(document.getElementById('panel-right').innerHTML))));
  const b = await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res(document.getElementById('panel-right').innerHTML)))));
  return a === b && a.length > 0; }, { timeout: 60000, message: nn + ' 패널이 안 멈춘다' }).toBe(true);

/* 찍기 — 블럭 id 는 판마다 달라 문서 차례 자리표로 갈음(comp-tab-scope 그대로) · 패널 · Fill 절 · 저장 HTML */
const snap = (page) => page.evaluate(() => {
  const ids = [...new Set([...document.querySelectorAll('#canvas [id], .section-block[id]')].map((e) => e.id).filter((x) => x && x.length > 3))].sort((p, q) => q.length - p.length);
  const norm = (s) => { let h = s; ids.forEach((id, i) => { h = h.split(id).join('⟦ID' + i + '⟧'); }); return h; };
  const pr = document.getElementById('panel-right'), body = pr.querySelector('.panel-body') || pr;
  const fs = body.querySelector('.prop-section[data-sec="fill"]');
  const t = window.__ccT, sec = t && t.closest && t.closest('.section-block');
  return { panel: norm(body.innerHTML), fill: fs ? norm(fs.outerHTML) : null, outside: norm(fs ? body.innerHTML.split(fs.outerHTML).join('⟦FILL⟧') : body.innerHTML),
    fillIds: fs ? [...fs.querySelectorAll('[id]')].map((e) => norm(e.id)) : [], save: sec && window.serializeSectionClone ? norm(window.serializeSectionClone(sec)) : null };
});

async function runState(page, [nn, name, add, cls]) {   // comp-tab-scope runState 그대로(73 뺌)
  await page.evaluate((k) => window.__ctsSeed?.(k), Number(nn) || 1);
  await page.evaluate(() => { window.deselectAll?.(); });
  if (add !== 'SPECIAL') {
    await page.evaluate(() => { window.addSection(); });
    await page.evaluate(() => { window.__ccBefore = new Set(document.querySelectorAll('*')); });
    await page.evaluate((a) => { (0, eval)(a); }, add);
    await page.waitForFunction((e) => (0, eval)(e).length > 0, newOf(cls), { timeout: 60000 });
    await page.evaluate((e) => { window.__ccT = (0, eval)(e)[0]; window.deselectAll?.(); }, newOf(cls));
    await clickEl(page, 'window.__ccT');
  } else if (nn === '70') {
    await page.evaluate(() => { window.__ccBefore = new Set(document.querySelectorAll('*')); });
    await page.evaluate(() => window.addSection());
    await page.waitForFunction((e) => (0, eval)(e).length > 0, newOf('section-block'), { timeout: 30000 });
    await page.evaluate((e) => { window.__ccT = (0, eval)(e).pop(); window.deselectAll?.(); }, newOf('section-block'));
    await clickEl(page, "window.__ccT.querySelector('.section-label')");
  } else if (nn === '72') {
    await page.evaluate(() => { window.addSection(); window.__ccBefore = new Set(document.querySelectorAll('*')); window.addTextBlock('h2'); window.addTextBlock('body'); });
    await page.evaluate((e) => { const t = (0, eval)(e); window.__ccT = t[0]; window.__ccU = t[t.length - 1]; window.deselectAll?.(); }, newOf('text-block'));
    await clickEl(page, 'window.__ccT');
    const p = await page.evaluate(() => { const b = window.__ccU.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
    await page.keyboard.down('Shift'); await page.mouse.click(p[0], p[1]); await page.keyboard.up('Shift');
  } else if (nn === '75') {
    await page.evaluate(() => { window.deselectAll?.(); window.__ccT = null; });
  }
  await settle(page, nn);
  return snap(page);
}

/* 머리 접기 누름 — 지금 판에서만(핀엔 없음) · 끔/켬 두 번 · 블럭 키·몸 숨김·저장 HTML */
async function foldProbe(page, nn) {
  const q = () => page.evaluate(() => {
    const fs = document.querySelector('#panel-right .prop-section[data-sec="fill"]'), head = fs && fs.querySelector(':scope > .prop-sec-head');
    const fold = head && head.querySelector('.ui-fold'), tog = head && head.querySelector('[id$="-fill-toggle"]');
    const body = fs && fs.querySelector(':scope > .prop-sec-body');
    const lay = fs && fs.querySelector('.ui-fill .ui-fill-layer');
    const btns = lay ? [...lay.querySelectorAll('.ui-fill-btn')].map((b) => getComputedStyle(b).display) : null;
    return { fold: fold ? fold.getAttribute('aria-expanded') : null, tog: tog ? tog.getAttribute('aria-expanded') : null, togId: tog ? tog.id : null,
      bodyHidden: body ? body.hidden : null, key: window.__ccT ? window.__ccT.getAttribute('data-fill-hidden') : 'no-target', btns };
  });
  const s0 = await q();
  const r = { s0 };
  const sel = s0.fold !== null ? '#panel-right .prop-section[data-sec="fill"] > .prop-sec-head .ui-fold' : (s0.tog !== null ? '#panel-right .prop-section[data-sec="fill"] > .prop-sec-head [id$="-fill-toggle"]' : null);
  if (!sel) return r;
  await clickEl(page, `document.querySelector('${sel}')`); await settle(page, nn);
  r.s1 = await q(); r.save1 = (await snap(page)).save;
  await clickEl(page, `document.querySelector('${sel}')`); await settle(page, nn);
  r.s2 = await q();
  return r;
}

const ROWS = {}; const COL = { errs: [], errsA: [], errsO: [] };
/* 모음은 beforeAll — 한 칸 빨강이 뒤 칸을 건너뛰지 않게(serial 아님). 실패 뒤 일꾼이 새로 뜨면 다시 모은다. */
test.beforeAll(async ({ browser }) => {
  test.setTimeout(900000);
  const page = await browser.newPage();
  const seeded = () => { let s = 1; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; window.__ctsSeed = (k) => { s = k | 0; }; };
  await page.setViewportSize({ width: 1500, height: 1100 });
  const old = await browser.newPage(); await old.setViewportSize({ width: 1500, height: 1100 });
  const oldT = await browser.newPage(); await oldT.setViewportSize({ width: 1500, height: 1100 });
  await page.addInitScript(seeded); await old.addInitScript(seeded); await oldT.addInitScript(seeded);
  const pin = pinnedBoot(PIN), pinT = pinnedBoot(PIN_T);
  const errsA = await bootApp(page); const errsO = [...await pin(old), ...await pinT(oldT)];
  const fontsIn = (pg) => pg.evaluate(async () => { await Promise.all([...document.fonts].map((f) => f.load().catch(() => null))); await document.fonts.ready; return [...document.fonts].filter((f) => f.status === 'loaded').length + '/' + document.fonts.size; });
  expect(await fontsIn(page), '[전제] 두 페이지 실린 글꼴 수 같음').toBe(await fontsIn(old)); expect(await fontsIn(oldT), '[전제] T 핀 글꼴 수 같음').toBe(await fontsIn(old));
  const errs = [];
  for (const st of STATES) {
    try {
      const o = await runState(T_STATES.includes(st[0]) ? oldT : old, st); const a = await runState(page, st);
      ROWS[st[0]] = { name: st[1], a, o, probe: FILL.includes(st[0]) ? await foldProbe(page, st[0]) : null };
    } catch (e) { errs.push(st[0] + ' ' + st[1] + ': ' + String(e.message).slice(0, 200)); }
  }
  await old.close(); await oldT.close(); await page.close();
  console.log(`DBG 핀 덮은 파일 ${pin.overlaySize}(${PIN}) · ${pinT.overlaySize}(${PIN_T}) · 잰 상태 ${Object.keys(ROWS).length}/${STATES.length}`);
  Object.assign(COL, { errs, errsA, errsO });
});

test('C 장면 모음 — 지금 판 · 핀 판(' + PIN + ') 같은 런 · 상태 ' + STATES.length, () => {
  COL.errs.forEach((x) => console.log('  [못 엶] ' + x));
  expect(COL.errs, '못 연 상태 — 장면 문제').toEqual([]);
  expect(COL.errsA, '지금 판 pageerror').toEqual([]); expect(COL.errsO, '핀 판 pageerror').toEqual([]);
});

test('R1 공용 접기(12 인용구 · 69 벡터) — 머리 .ui-fold 열림 · 누르면 몸 숨김 · data-fill-hidden 0 · 저장 그대로', () => {
  const bad = [];
  for (const nn of FOLD) { const r = ROWS[nn]; if (!r) { bad.push(nn + ' 못 잼'); continue; } const p = r.probe;
    console.log(`DBG R1 ${nn} ${JSON.stringify(p && { s0: p.s0, s1: p.s1, s2: p.s2 })}`);
    if (p.s0.fold !== 'true') { bad.push(`${nn} 머리 접기 없음/닫힘(${p.s0.fold})`); continue; }
    if (!(p.s1.fold === 'false' && p.s1.bodyHidden === true && p.s1.key === null)) bad.push(`${nn} 접음 = ${JSON.stringify(p.s1)}`);
    if (p.save1 !== r.a.save) bad.push(`${nn} 접음이 저장 HTML 을 바꿈`);
    if (!(p.s2.fold === 'true' && p.s2.bodyHidden === false)) bad.push(`${nn} 다시 폄 = ${JSON.stringify(p.s2)}`); }
  expect(bad, '★표준 Fill 머리 접기(공용 · UI 만)').toEqual([]);
});

test('R2 409④ 머리 토글(글 01~08 · 10 · 11 · 13 · 26 다각형) — aria-expanded=true · 끔 = data-fill-hidden="1" + 몸 숨김 · 켬 = 키 걷힘', () => {
  const bad = [];
  for (const nn of TOG) { const r = ROWS[nn]; if (!r) { bad.push(nn + ' 못 잼'); continue; } const p = r.probe;
    console.log(`DBG R2 ${nn} ${JSON.stringify(p && { s0: p.s0, s1: p.s1, s2: p.s2 })}`);
    if (p.s0.tog !== 'true') { bad.push(`${nn} 머리 토글 없음/닫힘(${p.s0.tog})`); continue; }
    if (!(p.s1.tog === 'false' && p.s1.bodyHidden === true && p.s1.key === '1')) bad.push(`${nn} 끔 = ${JSON.stringify(p.s1)}`);
    if (!(p.s2.tog === 'true' && p.s2.bodyHidden === false && p.s2.key === null)) bad.push(`${nn} 켬 = ${JSON.stringify(p.s2)}`); }
  expect(bad, '★표준 Fill 머리 토글(409④ · 끔 = 칠 숨김)').toEqual([]);
});

test('R3 줄 끝 눈·− 안 보임(범위 Fill 14 상태)', () => {
  const bad = [];
  for (const nn of FILL) { const r = ROWS[nn]; if (!r) { bad.push(nn + ' 못 잼'); continue; } const b = r.probe.s0.btns;
    if (!b || b.length === 0) bad.push(`${nn} Fill 줄 끝 단추를 못 찾음(id 남김이어야 함)`); else if (b.some((d) => d !== 'none')) bad.push(`${nn} 줄 끝 ${JSON.stringify(b)}`); }
  expect(bad, '★줄 끝 눈·− (data-std-form · id·동작 남김 · 안 보임)').toEqual([]);
});

test('G1 칸 id 남김 — 핀 Fill 절 id 모두 있음', () => {
  const bad = [];
  for (const nn of FILL) { const r = ROWS[nn]; if (!r) { bad.push(nn + ' 못 잼'); continue; }
    const miss = r.o.fillIds.filter((id) => !r.a.fillIds.includes(id)); if (miss.length) bad.push(`${nn} 사라진 id ${miss.join(',')}`); }
  expect(bad, '[지킴] 칸 id').toEqual([]);
});

test('G2 기본 바이트 같음 — 범위 밖 · 409④ 셋 · Fill 없는 범위 = 패널 그대로 · 범위 Fill = Fill 절 밖 그대로', () => {
  const bad = [];
  /* 다른 첫 줄(구조 단위 — 고정 창 아님 · tests/unit/fixed-window-census W1) */
  const at = (a, o) => { const A = a.split('\n'), O = o.split('\n'); let k = 0; while (A[k] === O[k]) k++; return `줄 ${k + 1} 지금 «${A[k] ?? '(끝)'}» · 핀 «${O[k] ?? '(끝)'}»`; };
  for (const [nn] of STATES) { const r = ROWS[nn]; if (!r) { bad.push(nn + ' 못 잼'); continue; }
    if (FILL.includes(nn)) { if (r.a.outside !== r.o.outside) bad.push(`${nn} Fill 절 밖 ${at(r.a.outside, r.o.outside)}`); }
    else if (r.a.panel !== r.o.panel) bad.push(`${nn} ${r.name} 패널 ${at(r.a.panel, r.o.panel)}`); }
  bad.forEach((x) => console.log('  [G2] ' + x));
  expect(bad, '[지킴] 옵트인 밖 바이트').toEqual([]);
});

test('G4 저장 바뀜 0 — 범위 Fill 블럭 섹션 저장 HTML = 핀', () => {
  const bad = [];
  for (const nn of FILL) { const r = ROWS[nn]; if (!r) { bad.push(nn + ' 못 잼'); continue; }
    if (!r.a.save || r.a.save !== r.o.save) bad.push(`${nn} 저장 HTML 다름(지금 ${r.a.save && r.a.save.length} · 핀 ${r.o.save && r.o.save.length})`); }
  expect(bad, '[지킴] 저장 바이트').toEqual([]);
});
