/* dstd-decisions10 — 판정 10(현빈 261223 확정 · 10 다 (가)) 화면 시험 · 판정마다 test 하나(D10-1 … D10-10)
 * 통과조건 원천 = rp-serve/catalog/docs/dstd/DECISIONS-10-261223.md 의 (가) 글 + catalog sections/*.json 줄 rid
 * 꼴 = dstd-text.dom.spec.js(앱 띄움 · 넣기 메뉴 add 함수로 새 블럭 · openPanelForBlock · window.dstdApply.FAMILY 켬)
 * 양성대조 = 같은 잼을 깃발 끔 판에서도 돌려 «거짓» 이어야 함(켬일 때만 초 = 표준화가 만든 꼴)
 * 시험만 쓴 손(다리 짓지 않음) · 다리·예외 파일 안 읽음 · 칸 id = 앱 js/props 에서 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const PANEL = '#panel-right .panel-body';
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function start(page) {
  const errs = await bootApp(page);
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  await page.evaluate(() => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = false; }); });
  await page.evaluate(async () => { await window.addSection(); const s = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection(s); });
  return errs;
}

async function addBlock(page, add, sel) {
  const ids0 = await page.evaluate((sel) => [...document.querySelectorAll(`#canvas ${sel}`)].map((e) => e.id), sel);
  await page.evaluate((add) => new Function(`return window.${add}`)(), add);
  await settle(page);
  const id = await page.evaluate(({ sel, ids0 }) => [...document.querySelectorAll(`#canvas ${sel}`)].map((e) => e.id).find((x) => x && !ids0.includes(x)), { sel, ids0 });
  expect(id, `새 블럭 ${add}`).toBeTruthy();
  return id;
}

const fam = (page, f, v) => page.evaluate(({ f, v }) => { window.dstdApply.FAMILY[f] = v; }, { f, v });
const open = async (page, id) => { await page.evaluate((id) => window.openPanelForBlock(document.getElementById(id)), id); await settle(page); };
/* 프레임 = panel-dispatch 표에 없음(openPanelForBlock → false) → dstd-frame 꼴대로 showFrameProperties 로 엶 */
const openFrame = async (page, id) => { await page.evaluate((id) => { const b = document.getElementById(id); if (!window.openPanelForBlock(b)) window.showFrameProperties(b); }, id); await settle(page); };

/* 켬 판 잼 = true · 끔 판 같은 잼 = false(양성대조) · 잼 함수 = 브라우저에서 도는 (arg) => 결과 */
async function onOff(page, id, f, m, arg, what, opener = open) {
  await fam(page, f, true);
  let on;
  try { await opener(page, id); on = await page.evaluate(m, { PANEL, ...arg }); }
  finally { await fam(page, f, false); }
  await opener(page, id);
  const off = await page.evaluate(m, { PANEL, ...arg });
  expect(on, `${what} — 켬`).toEqual(expect.objectContaining({ ok: true }));
  expect(off.ok, `${what} — 끔 대조(그 꼴 아님)`).toBe(false);
  return on;
}


test.describe('dstd 판정 10 화면', () => {
  test('D10-1 — card·chart Selection 색이 표준 Selection 절에', async ({ page }) => {
    const errs = await start(page);
    /* 원문: «(가) 표준 Selection 절로 되돌림» · 카탈로그 rid accent·text-color·secondary */
    const m = ({ PANEL, ids }) => {
      const p = document.querySelector(PANEL);
      const sec = p.querySelector('.prop-section[data-sec="selection"][data-std-doc]');
      const where = ids.map((q) => { const e = p.querySelector('#' + q); return e ? (sec?.contains(e) && !!e.closest('.prop-std') && !e.closest('.prop-std-rest')) : 'none'; });
      return { ok: !!sec && where.some((w) => w === true) && where.every((w) => w === true || w === 'none'), where };
    };
    const card = await addBlock(page, 'addInfoCardBlock()', '.infocard-block');
    await onOff(page, card, 'card', m, { ids: ['ifc-accent-hex', 'ifc-text-hex', 'ifc-sub-hex'] }, 'infocard 강조·글자·보조 = 표준 Selection .prop-std');
    const graph = await addBlock(page, 'addGraphBlock()', '.graph-block');
    /* 지디 261223 판정 2 라벨 줄이 판정 1 보다 앞섬(그래프) */
    const g = ({ PANEL }) => {
      const p = document.querySelector(PANEL);
      const e = p.querySelector('#grb-label-hex');
      const inFill = !!e && !!e.closest('.prop-section[data-sec="fill"][data-std-doc] [data-rid="color-text"]') && !e.closest('.prop-std-rest');
      const row = p.querySelector('.prop-section[data-sec="selection"][data-std-doc] [data-rid="secondary"]');
      const cs = row ? [...row.querySelectorAll('input,select,button,textarea')] : [];
      const dim = (c) => c.disabled || c.readOnly || c.getAttribute('aria-disabled') === 'true';
      const secDim = cs.length > 0 && cs.every((c) => dim(c) && /in Fill/.test(c.title));
      return { ok: inFill && secDim, inFill, secDim, t: cs.map((c) => `${c.id}:${dim(c)}:${c.title}`).join(' ') };
    };
    await onOff(page, graph, 'chart', g, {}, '그래프 #grb-label-hex = 표준 Fill color-text 줄 · Selection secondary 흐림 + title «in Fill»');
    expect(errs, 'pageerror 0').toEqual([]);
  });

  test('D10-2 — 표 Fill 색 줄 = 글자색', async ({ page }) => {
    const errs = await start(page);
    /* 원문: «(가) 표준 Fill 색 줄 = 그 블럭의 «주 색»(글자색)으로 받고 예외 장부에 적음» · 카탈로그 rid color */
    const id = await addBlock(page, 'addTableBlock()', '.table-block');
    const m = ({ PANEL }) => {
      const e = document.querySelector(PANEL)?.querySelector('#tbl-text-hex');
      return { ok: !!e && !!e.closest('.prop-section[data-sec="fill"][data-std-doc] .prop-std') && !e.closest('.prop-std-rest') };
    };
    await onOff(page, id, 'chart', m, {}, '표 글자색 칸 = 표준 Fill .prop-std');
    const red = (id) => page.evaluate((id) => [...document.getElementById(id).querySelectorAll('*')].some((e) => getComputedStyle(e).color === 'rgb(255, 0, 0)'), id);
    await fam(page, 'chart', true);
    try {
      await open(page, id);
      expect(await red(id), '바꾸기 전 빨강 글자 0').toBe(false);
      const inp = page.locator('#tbl-text-hex');
      await inp.fill('#FF0000');
      await inp.press('Enter');
      await inp.dispatchEvent('change');
      await page.evaluate(() => document.activeElement?.blur?.());
      await settle(page);
      expect(await red(id), 'Fill 색 줄 #FF0000 → 표 글자색 빨강').toBe(true);
    } finally { await fam(page, 'chart', false); }
    expect(errs, 'pageerror 0').toEqual([]);
  });

  test('D10-3 — 표준 Layout Gap 줄 · 자식 없는 글 블럭은 흐림', async ({ page }) => {
    const errs = await start(page);
    /* 원문: «(가) 표준 Layout 에 Gap 줄을 더하고 자식 없는 블럭은 흐림» · 카탈로그 rid gap(@lbl-gap) */
    const m = ({ PANEL, want }) => {
      const sec = document.querySelector(PANEL)?.querySelector('.prop-section[data-std-doc="section-layout@main"]');
      const row = sec?.querySelector('.prop-std .lrow[data-rid="gap"]');
      if (!row || row.offsetParent === null) return { ok: false, why: 'gap 줄 안 보임' };
      const cs = [...row.querySelectorAll('input,select,button,textarea')];
      if (!cs.length) return { ok: false, why: '칸 0' };
      const dim = (c) => c.disabled || c.readOnly || c.getAttribute('aria-disabled') === 'true';
      if (want === 'live') return { ok: cs.some((c) => !dim(c)) && !row.querySelector('[data-std-dim]'), why: 'live' };
      return { ok: cs.every((c) => dim(c) && !!c.title && (want !== 'dim-stack' || /applies to stack/i.test(c.title)) && (want !== 'dim-grid' || /grid layout/i.test(c.title))), why: cs.map((c) => `${c.id}:${dim(c)}:${c.title}`).join(' ') };
    };
    const frame = await addBlock(page, 'addFrameBlock()', '.frame-block');
    await onOff(page, frame, 'frame', m, { want: 'dim-stack' }, '일반 프레임 = Gap 두 칸 흐림 + title «applies to stack»', openFrame);
    const stack = await addBlock(page, 'addFrameBlock({ fullWidth: true })', '.frame-block[data-full-width="true"]');
    await onOff(page, stack, 'frame', m, { want: 'dim-grid' }, '스택 프레임 = Gap 칸 흐림 + title «grid layout»', openFrame);
    const txt = await addBlock(page, "addTextBlock('body')", '.text-block');
    await onOff(page, txt, 'text', m, { want: 'dim' }, '글 블럭 = Gap 줄 칸 흐림 + title 까닭');
    expect(errs, 'pageerror 0').toEqual([]);
  });

  test('D10-4 — 그림자 3단 = 표준 Drop shadow 카드 프리셋', async ({ page }) => {
    const errs = await start(page);
    /* 원문: «(가) 표준 Drop shadow 카드로 갈음 · 3단은 프리셋 값» · 카탈로그 effects «rid shadow-preset · None·Soft·Strong» */
    const id = await addBlock(page, 'addMockupBlock()', '.mockup-block');
    const m = ({ PANEL }) => {
      const std = document.querySelector(PANEL)?.querySelector('.prop-section[data-sec="effects"][data-std-doc] .prop-std');
      const names = std ? [...std.querySelectorAll('button')].filter((b) => !b.closest('.prop-std-rest') && b.offsetParent !== null).map((b) => b.textContent.trim()) : [];
      return { ok: ['None', 'Soft', 'Strong'].every((n) => names.includes(n)), names };
    };
    await onOff(page, id, 'asset', m, {}, '목업 Effects 표준 카드에 None·Soft·Strong 칩');
    const shadow = (id) => page.evaluate((id) => { const b = document.getElementById(id); return [b, ...b.querySelectorAll('*')].map((e) => { const s = getComputedStyle(e); return `${s.boxShadow}|${s.filter}`; }).join(';'); }, id);
    await fam(page, 'asset', true);
    try {
      await open(page, id);
      const before = await shadow(id);
      const chip = (n) => page.locator(`${PANEL} .prop-section[data-sec="effects"][data-std-doc] .prop-std button`, { hasText: new RegExp(`^${n}$`) }).first();
      await chip('Strong').click();
      await settle(page);
      const strong = await shadow(id);
      expect(strong, 'Strong 누름 → 블럭 그림자 바뀜(기본 Soft 와 다름)').not.toBe(before);
      await chip('None').click();
      await settle(page);
      const none = await shadow(id);
      expect(none, 'None 누름 → 블럭 그림자 바뀜(Strong 과 다름)').not.toBe(strong);
      expect(none, 'None 그림자 ≠ 기본 Soft 그림자').not.toBe(before);
    } finally { await fam(page, 'asset', false); }
    expect(errs, 'pageerror 0').toEqual([]);
  });

  test('D10-5 — Templates 절 표준 틀 · folder-new 줄', async ({ page }) => {
    const errs = await start(page);
    /* 원문: «(가) 표준 Templates 절에 더함» · 카탈로그 rid folder-new(앱 #blk-tpl-folder-new) */
    const id = await addBlock(page, "addTextBlock('body')", '.text-block');
    const m = ({ PANEL }) => {
      const sec = document.querySelector(PANEL)?.querySelector('.prop-section[data-sec="template"][data-std-doc]');
      const row = sec?.querySelector('.lrow[data-rid="folder-new"]');
      return { ok: !!row && !!row.querySelector('#blk-tpl-folder-new') && !row.closest('.prop-std-rest') };
    };
    await onOff(page, id, 'text', m, {}, 'Templates = data-std-doc + folder-new 줄에 새 폴더 칸');
    expect(errs, 'pageerror 0').toEqual([]);
  });

  test('D10-6 — 안 그리는 절은 아예 없음(흐린 절 0)', async ({ page }) => {
    const errs = await start(page);
    /* 원문: «(가) 아예 안 그림» · 예 34 간격(gap-block) */
    const id = await addBlock(page, 'addGapBlock(undefined,{asSibling:true})', '.gap-block');
    const secs = ({ PANEL }) => [...document.querySelector(PANEL).querySelectorAll('.prop-section[data-sec]')].filter((s) => !s.hidden && s.offsetParent !== null).map((s) => s.dataset.sec);
    await open(page, id);
    const off = await page.evaluate(secs, { PANEL });
    const m = ({ PANEL, off }) => {
      const p = document.querySelector(PANEL);
      const vis = [...p.querySelectorAll('.prop-section[data-sec]')].filter((s) => !s.hidden && s.offsetParent !== null);
      const dim = (c) => c.disabled || c.readOnly || c.getAttribute('aria-disabled') === 'true';
      const dead = vis.filter((s) => { if (s.matches('[data-std-dim]')) return true; const cs = [...s.querySelectorAll(':scope > .prop-sec-body input, :scope > .prop-sec-body select, :scope > .prop-sec-body button, :scope > .prop-sec-body textarea')]; return cs.length > 0 && cs.every(dim); }).map((s) => s.dataset.sec);
      const added = vis.map((s) => s.dataset.sec).filter((k) => !off.includes(k));
      const std = p.querySelectorAll('[data-std-doc]').length;
      return { ok: std >= 1 && dead.length === 0 && added.length === 0, dead, added, std };
    };
    await onOff(page, id, 'shape', m, { off }, '간격 블럭 = 표준 절 그림 · 흐린 절 0 · 없던 절 더함 0');
    expect(errs, 'pageerror 0').toEqual([]);
  });

  test('D10-7 — 글 블럭 Hug 는 Design 표준 틀 밖 · 끝 칸 📌 흐림', async ({ page }) => {
    const errs = await start(page);
    /* 원문: «(가) 글 블럭은 Hug 를 Component 탭(첫 판은 지금 자리 그대로) · 끝 칸 📌 은 흐림» · 카탈로그 dimensions end = end-slot-pin */
    const id = await addBlock(page, "addTextBlock('body')", '.text-block');
    const m = ({ PANEL }) => {
      const p = document.querySelector(PANEL);
      const row = p.querySelector('.prop-section[data-std-doc="section-layout@main"] .prop-std .lrow[data-rid="dimensions"]');
      if (!row) return { ok: false, why: 'dimensions 줄 0' };
      const hug = p.querySelector('#txt-ratio');
      const pin = row.querySelector('[data-std-dim]');
      const cs = pin ? [...pin.querySelectorAll('input,select,button,textarea')] : [];
      const dim = (c) => c.disabled || c.readOnly || c.getAttribute('aria-disabled') === 'true';
      return { ok: (!hug || !hug.closest('.prop-std')) && !!pin && !!pin.dataset.stdDim && cs.every((c) => dim(c) && !!c.title), hugInStd: !!hug?.closest('.prop-std'), pin: !!pin };
    };
    await onOff(page, id, 'text', m, {}, 'Hug(#txt-ratio) = .prop-std 밖 · dimensions 끝 칸 흐림+까닭');
    expect(errs, 'pageerror 0').toEqual([]);
  });

  test('D10-8 — Stroke 절에 면별 굵기 칸 없음', async ({ page }) => {
    const errs = await start(page);
    /* 원문: «(가) 같이 걷음»(Per side 를 뺀 결정과 같게) · 카탈로그 stroke rid stroke-sides */
    const id = await addBlock(page, "addAssetBlock('standard')", '.asset-block');
    const m = ({ PANEL }) => {
      const p = document.querySelector(PANEL);
      const secs = [...p.querySelectorAll('.prop-section[data-sec="stroke"]')];
      const per = secs.flatMap((s) => [...s.querySelectorAll('.ui-side-widths, .ui-stroke-sides-btn, [id$="-sides-btn"], [id$="-sides"]')]).map((e) => e.id || e.className);
      return { ok: secs.some((s) => s.matches('[data-std-doc]')) && per.length === 0, per };
    };
    await onOff(page, id, 'asset', m, {}, '에셋 Stroke = 표준 · 면별 굵기 칸 0');
    expect(errs, 'pageerror 0').toEqual([]);
  });

  test('D10-9 — 밑줄 카드(색·두께·위치)가 text-style 줄 안', async ({ page }) => {
    const errs = await start(page);
    /* 원문: «(가) 표준 글 꾸밈 모듈에 밑줄 카드를 더함» · 카탈로그 typography rid text-style */
    const id = await addBlock(page, "addTextBlock('body')", '.text-block');
    const m = ({ PANEL }) => {
      const p = document.querySelector(PANEL);
      const w = ['txt-ul-color-row', 'txt-ul-thick', 'txt-ul-offset'].map((q) => { const e = p.querySelector('#' + q); return !!e && e.offsetParent !== null && !!e.closest('.prop-section[data-sec="typography"][data-std-doc] [data-rid="text-style"]') && !e.closest('.prop-std-rest'); });
      return { ok: w.every(Boolean), w };
    };
    await fam(page, 'text', true);
    try {
      await open(page, id);
      await page.locator('#txt-underline-btn').click();
      await settle(page);
    } finally { await fam(page, 'text', false); }
    await onOff(page, id, 'text', m, {}, '밑줄 누름 → 밑줄 색·두께·위치 = text-style 줄 안(rest 0)');
    expect(errs, 'pageerror 0').toEqual([]);
  });

  test('D10-10 — 회전 없는 블럭 Rotation 줄 흐림 + 까닭', async ({ page }) => {
    const errs = await start(page);
    /* 원문: «(가) 흐림 + 까닭 글»(못 받는 칸 = 숨기지 말고 흐림) · 카탈로그 position rid rotation */
    const id = await addBlock(page, 'addQuoteBlock()', '.quote-block');
    const m = ({ PANEL }) => {
      const row = document.querySelector(PANEL)?.querySelector('.prop-section[data-sec="position"][data-std-doc] .prop-std .lrow[data-rid="rotation"]');
      if (!row || row.offsetParent === null) return { ok: false, why: 'rotation 줄 안 보임' };
      const cs = [...row.querySelectorAll('input,select,button,textarea')];
      const dim = (c) => c.disabled || c.readOnly || c.getAttribute('aria-disabled') === 'true';
      return { ok: cs.length > 0 && cs.every((c) => dim(c) && !!c.title), cs: cs.map((c) => `${c.id}:${dim(c)}:${c.title}`) };
    };
    await onOff(page, id, 'text', m, {}, '인용구 Rotation 줄 보임 · 칸 흐림 + title 까닭');
    expect(errs, 'pageerror 0').toEqual([]);
  });

  for (const B of [{ n: '32 그래프', add: 'addGraphBlock()', sel: '.graph-block', rm: 'grb-fillsec-remove', eye: 'grb-fillsec-eye' }]) {
    test(`D10-2b — ${B.n} 글색 뒤 «−» = 기본 색 · 눈 끔 = 글 숨김`, async ({ page }) => {
      const errs = await start(page);
      /* 지디 261223: − = 기본으로, 눈 = 숨김 — 다른 뜻(int14 실측) */
      /* 글 부위 = 블럭 안에서 제 글 마디(빈 글 아님)를 가진 요소 · 기본 색은 상수 아님 = 깃발 끔 판 같은 흐름 «−» 결과에서 잼 */
      const RED = 'rgb(255, 0, 0)';
      const txt = (id) => page.evaluate((id) => { const b = document.getElementById(id); return [b, ...b.querySelectorAll('*')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => { const s = getComputedStyle(e); const hidden = s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0' || s.color === 'rgba(0, 0, 0, 0)' || s.color === 'transparent' || e.offsetParent === null; return { c: s.color, f: s.fill, hidden }; }); }, id);
      const html = (id) => page.evaluate((id) => document.getElementById(id).outerHTML, id);
      const press = (q) => page.evaluate(({ PANEL, q }) => { const e = document.querySelector(PANEL)?.querySelector(q); if (!e) return false; e.click(); return true; }, { PANEL, q });
      const recolor = async (id) => { const f = page.locator(`${PANEL} #grb-label-hex`).first(); await f.fill('FF0000'); await f.press('Enter'); await f.blur(); await settle(page); return (await txt(id)).some((t) => t.c === RED || t.f === RED); };
      const drop = async (id) => { await page.evaluate((id) => { const b = document.getElementById(id); window.__d10sec = b.closest('.section-block'); b.remove(); }, id); await page.evaluate(() => window.selectSection(window.__d10sec)); await settle(page); };
      const idR = await addBlock(page, B.add, B.sel);
      await open(page, idR);
      expect(await recolor(idR), `${B.n} 끔 판 글색 #ff0000 으로 바뀜`).toBe(true);
      expect(await press('#' + B.rm), `끔 판 «−» #${B.rm} 있음`).toBe(true);
      await settle(page);
      const ref = (await txt(idR)).map((t) => t.c);
      expect(ref.length, '끔 판 글 부위 ≥ 1').toBeGreaterThan(0);
      expect(ref.includes(RED), '끔 판 «−» 뒤 글색 빨강 아님').toBe(false);
      await drop(idR);
      await fam(page, 'chart', true);
      try {
        const idA = await addBlock(page, B.add, B.sel);
        await open(page, idA);
        expect(await recolor(idA), `${B.n} A 글색 #ff0000 으로 바뀜`).toBe(true);
        const a0 = await html(idA);
        expect(await press('#' + B.rm), `«−» #${B.rm} 있음`).toBe(true);
        await settle(page);
        expect(await html(idA), `${B.n} «−» 가 블럭을 바꿈(양성대조)`).not.toBe(a0);
        const a = await txt(idA);
        expect(a.map((t) => t.c), `${B.n} A «−» 뒤 글 부위 색 = 끔 판 «−» 결과 색(기본)`).toEqual(ref);
        expect(a.some((t) => t.c === RED || t.f === RED), `${B.n} A «−» 뒤 빨강 아님`).toBe(false);
        await drop(idA);
        const idB = await addBlock(page, B.add, B.sel);
        expect(idB, '블럭 B = A 와 다른 새 블럭').not.toBe(idA);
        await open(page, idB);
        expect(await recolor(idB), `${B.n} B 글색 #ff0000 으로 바뀜`).toBe(true);
        await open(page, idB);
        const b0 = await html(idB);
        expect(await press(`.prop-section[data-sec="fill"][data-std-doc] .lrow[data-rid="color-text"] #${B.eye}`), `눈 #${B.eye} = Fill color-text 줄 안`).toBe(true);
        await settle(page);
        expect(await html(idB), `${B.n} 눈 끔이 블럭을 바꿈(양성대조)`).not.toBe(b0);
        const bt = await txt(idB);
        expect(bt.length, `${B.n} B 글 부위 ≥ 1`).toBeGreaterThan(0);
        expect(bt.every((t) => t.hidden), `${B.n} B 눈 끔 뒤 글 부위 숨김(투명 또는 숨김)`).toBe(true);
        expect(bt.some((t) => !t.hidden && (t.c === RED || t.f === RED)), `${B.n} B 눈 끔 뒤 보이는 빨강 없음`).toBe(false);
      } finally { await fam(page, 'chart', false); }
      expect(errs, 'pageerror 0').toEqual([]);
    });
  }

  test('D10-2b — 30 표 «−» 막힘 · 눈 막힘(곧 지원)', async ({ page }) => {
    const errs = await start(page);
    /* 지디 261223 판정 2 표 30 «−» 는 설계상 막힘 */
    const id = await addBlock(page, 'addTableBlock()', '.table-block');
        await fam(page, 'chart', true);
    try {
      await open(page, id);
      const st = (q) => page.evaluate(({ PANEL, q }) => { const e = document.querySelector(PANEL)?.querySelector(q); return e ? { blocked: e.disabled || e.getAttribute('aria-disabled') === 'true', title: (e.title || '').trim() } : null; }, { PANEL, q });
      const rm = await st('#tbl-fill-remove');
      expect(rm, '#tbl-fill-remove 있음').toBeTruthy();
      expect(rm.blocked, '#tbl-fill-remove 막힘(aria-disabled=true 또는 disabled)').toBe(true);
      expect(rm.title.length, '#tbl-fill-remove title 까닭 글').toBeGreaterThan(0);
      /* 지디 261223 표 글 숨기기 = 0.9.16 TABLE-FILL-EYE-HIDE-TEXT-01 */
      const eye = await st('#tbl-fill-eye');
      expect(eye, '#tbl-fill-eye 있음').toBeTruthy();
      expect(eye.blocked, '#tbl-fill-eye 막힘(aria-disabled=true 또는 disabled)').toBe(true);
      expect(eye.title, '#tbl-fill-eye title 에 «곧 지원»').toContain('곧 지원');
    } finally { await fam(page, 'chart', false); }
    expect(errs, 'pageerror 0').toEqual([]);
  });

});
