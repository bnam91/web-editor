/* overlay-empty-row-225 — OVERLAY-EMPTY-ROW-LEFT-IN-FLOW-01(0.9.13 225행 · 지디 261125)
 * 결함: 행에 혼자 든 블럭을 띄우면(enterFloat) 흐름에 빈 .row(높이 0)가 남고 저장본(serializeProject)에도 들어갔다 → ⌘] 첫 번이 그 빈 행을 지나감.
 * 고침: overlay-float.js foldEmptyReturnRow — 행 껍데기를 dataset.overlayReturnRow 에 담고 행을 걷는다 · exitFloat 이 같은 섹션 복귀 때 껍데기로 되살린다.
 *       열기(save-load migrateColsFromDOM)도 «떠 있는 블럭이 돌아갈 자리인 빈 행»만 같은 꼴로 접는다(아무도 안 가리키는 빈 행 = 손 0).
 * 머리표: [새 것] f93500071 에서 빨강 · [지킴] f93500071 에서도 초록. */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled } = require('./_root-harness.js');

const SVG = '<svg viewBox="0 0 24 24"><rect width="24" height="24" fill="currentColor"/></svg>';

async function setup(page, { withSibling = false } = {}) {
  await page.setViewportSize({ width: 1500, height: 1300 });
  const errs = await bootApp(page);
  const ids = await page.evaluate(([svg, withSibling]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="sA" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="sA-in"><div class="gap-block" id="gTop" data-type="gap" style="height:40px"></div><div class="gap-block" id="gBot" data-type="gap" style="height:300px"></div></div></div>');
    const { row, block } = window.makeIconifyBlock('mdi:star', svg, 64);
    if (withSibling) { const { block: t } = window.makeIconifyBlock('mdi:circle', svg, 48); t.id = 'tbSib'; row.appendChild(t); }
    document.getElementById('sA-in').insertBefore(row, document.getElementById('gBot'));
    window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100); window.clearHistory?.();
    return { block: block.id, row: row.id, shell: row.cloneNode(false).outerHTML };
  }, [SVG, withSibling]);
  await waitZoomSettled(page, 100);
  return { errs, ...ids };
}
/* 화면·저장본 두 곳의 빈 행 수 — 저장본은 JSON 안 HTML 문자열을 DOM 으로 다시 읽어 센다(속성 안 껍데기 글자는 행이 아니다) */
const emptyRows = (page) => page.evaluate(() => {
  const isEmpty = (r) => ![...r.children].some(k => !k.classList.contains('drop-indicator'));
  const live = [...document.querySelectorAll('#sA .row')].filter(isEmpty).length;
  const strs = []; const walk = (v) => { if (typeof v === 'string') { if (v.includes('section-block')) strs.push(v); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  walk(JSON.parse(window.serializeProject()));
  const t = document.createElement('template'); t.innerHTML = strs.join('');
  const saved = [...t.content.querySelectorAll('.row')].filter(isEmpty).length;
  return { live, saved };
});
const toggle = (page, id) => page.evaluate((id) => {   // wireFloatToggle 과 같은 순서(시작 표본 → 켬/끔 → 끝 표본)
  const OF = window.OverlayFloat, pe = OF.posElOf(document.getElementById(id));
  window.pushHistoryStartSample ? window.pushHistoryStartSample('IAL') : window.pushHistory?.('IAL');
  if (OF.isFloat(pe)) OF.exitFloat(pe); else OF.enterFloat(pe);
  window.pushHistory?.('IAL');
}, id);
/* 블럭이 원래 자리(gTop 뒤 · gBot 앞)의 행 안에 있고 그 행 껍데기가 처음과 같은가 */
const placed = (page, id) => page.evaluate((id) => {
  const b = document.getElementById(id), r = b?.parentElement;
  return { inRow: !!r?.classList.contains('row'), shell: r?.cloneNode(false).outerHTML, prev: r?.previousElementSibling?.id, next: r?.nextElementSibling?.id, float: b?.dataset.overlayBlock ?? null, leftover: b?.dataset.overlayReturnRow ?? null };
}, id);

test('R1 [새 것] 행에 혼자 든 블럭을 띄우면 흐름·저장본에 빈 행 0 · 끄면 행째 제자리(껍데기 같음)', async ({ page }) => {
  const { errs, block, shell } = await setup(page);
  await toggle(page, block);
  expect(await page.evaluate((id) => document.getElementById(id).dataset.overlayBlock, block), '[전제] 떴다').toBe('true');
  expect(await emptyRows(page), '★빈 행(화면·저장본)').toEqual({ live: 0, saved: 0 });
  await toggle(page, block);
  expect(await placed(page, block)).toEqual({ inRow: true, shell, prev: 'gTop', next: 'gBot', float: null, leftover: null });
  expect(errs).toEqual([]);
});

test('R2 [새 것] 띄운 채 저장 → 다시 열기 → 끄면 행째 제자리', async ({ page }) => {
  const { errs, block, shell } = await setup(page);
  await toggle(page, block);
  await page.evaluate(() => { const s = window.serializeProject(); window.applyProjectData(JSON.parse(s)); });
  await expect.poll(() => page.evaluate((id) => !!document.getElementById(id), block), { message: '[전제] 다시 연 판에 블럭' }).toBe(true);
  expect(await emptyRows(page), '★다시 연 뒤 빈 행').toEqual({ live: 0, saved: 0 });
  await toggle(page, block);
  expect(await placed(page, block)).toEqual({ inRow: true, shell, prev: 'gTop', next: 'gBot', float: null, leftover: null });
  expect(errs).toEqual([]);
});

test('R3 [새 것] ⌘Z/⇧⌘Z — 되돌리면 행째 제자리 · 다시 하면 빈 행 0', async ({ page }) => {
  const { errs, block, shell } = await setup(page);
  await toggle(page, block);
  await page.evaluate(() => window.undo());
  await expect.poll(() => placed(page, block)).toEqual({ inRow: true, shell, prev: 'gTop', next: 'gBot', float: null, leftover: null });
  expect(await page.evaluate(() => document.querySelectorAll('#sA .row').length), '★⌘Z 뒤 행 하나(두 겹 0)').toBe(1);
  expect(await emptyRows(page), '★⌘Z 뒤 빈 행').toEqual({ live: 0, saved: 0 });
  await page.evaluate(() => window.redo());
  await expect.poll(() => page.evaluate((id) => document.getElementById(id)?.dataset.overlayBlock, block), { message: '[전제] 다시 떴다' }).toBe('true');
  expect(await emptyRows(page), '★다시 한 뒤 빈 행').toEqual({ live: 0, saved: 0 });
  await toggle(page, block);
  expect(await placed(page, block)).toEqual({ inRow: true, shell, prev: 'gTop', next: 'gBot', float: null, leftover: null });
  expect(errs).toEqual([]);
});

test('R4 [새 것] 옛 문서(떠 있는 블럭이 빈 행을 가리킴) — 열면 접힘 · 끄면 행째 제자리 · [지킴] 아무도 안 가리키는 빈 행은 손 0', async ({ page }) => {
  const { errs, block, row, shell } = await setup(page);
  /* 옛 판 enterFloat 이 남기던 꼴을 손으로 짓는다: 블럭은 섹션 직속 · 행은 빈 채 흐름에 · overlayReturnParent = 그 행 */
  await page.evaluate(([id, rowId]) => {
    const b = document.getElementById(id), r = document.getElementById(rowId), sec = document.getElementById('sA');
    sec.appendChild(b); b.style.position = 'absolute'; b.style.left = '40px'; b.style.top = '60px'; b.dataset.offsetX = '40'; b.dataset.offsetY = '60';
    b.dataset.overlayBlock = 'true'; b.dataset.overlayReturnParent = rowId; b.dataset.overlayReturnAfter = '';
    const stray = document.createElement('div'); stray.className = 'row'; stray.id = 'strayRow'; document.getElementById('gBot').after(stray);
    const s = window.serializeProject(); window.applyProjectData(JSON.parse(s));
  }, [block, row]);
  await expect.poll(() => page.evaluate((id) => !!document.getElementById(id), block), { message: '[전제] 다시 연 판에 블럭' }).toBe(true);
  expect(await page.evaluate((r) => !!document.getElementById(r), row), '★가리킨 빈 행은 접혔다').toBe(false);
  expect(await page.evaluate(() => !!document.getElementById('strayRow')), '[지킴] 아무도 안 가리키는 빈 행은 그대로').toBe(true);
  await toggle(page, block);
  expect(await placed(page, block)).toEqual({ inRow: true, shell, prev: 'gTop', next: 'gBot', float: null, leftover: null });
  expect(errs).toEqual([]);
});

test('G1 [지킴] 다른 블럭이 같이 든 행은 안 걷는다 · 끄면 그 행 맨 앞으로', async ({ page }) => {
  const { errs, block, row } = await setup(page, { withSibling: true });
  await toggle(page, block);
  expect(await page.evaluate((r) => document.getElementById(r)?.children.length, row), '행 + 남은 형제 하나').toBe(1);
  await toggle(page, block);
  expect(await page.evaluate(([b, r]) => { const x = document.getElementById(b); return [x.parentElement?.id, x.nextElementSibling?.id, x.dataset.overlayReturnRow ?? null]; }, [block, row])).toEqual([row, 'tbSib', null]);
  expect(errs).toEqual([]);
});

test('R5 [지킴] 블럭 넣기 → ⌘Z(걷음) 뒤 빈 행 0', async ({ page }) => {
  const { errs } = await setup(page);
  await page.evaluate(([svg]) => { window.pushHistory?.('add'); const { row } = window.makeIconifyBlock('mdi:circle', svg, 48); row.id = 'addedRow'; document.getElementById('gBot').before(row); window.pushHistory?.('add'); }, [SVG]);
  await page.evaluate(() => window.undo());
  await expect.poll(() => page.evaluate(() => !!document.getElementById('addedRow')), { message: '[전제] 넣은 것이 걷혔다' }).toBe(false);
  expect(await emptyRows(page)).toEqual({ live: 0, saved: 0 });
  expect(errs).toEqual([]);
});

test('R6 [새 것] 띄운 뒤 갭에서 ⇧↓ — 빈 행에 멈추지 않고 다음 단위(gBot)로', async ({ page }) => {
  const { errs, block } = await setup(page);
  await toggle(page, block);
  const selId = () => page.evaluate(() => { const s = [...document.querySelectorAll('#canvas .selected')].filter((x) => !x.classList.contains('section-block')); return s.length ? s[s.length - 1].id : null; });
  await page.evaluate(() => { window.selectBlock('gTop'); document.activeElement?.blur?.(); });
  await expect.poll(selId, { message: '[전제] gTop 고름' }).toBe('gTop');
  await page.keyboard.press('Shift+ArrowDown');
  await expect.poll(selId, { message: '★⇧↓ = gBot', timeout: 2000 }).toBe('gBot');
  expect(errs).toEqual([]);
});

/* ══ 2회차(지디 독립 리뷰 F1~F6 · 시험 틈) ══ */
/* 행 하나 더(블럭 혼자) — gTop 뒤 첫 행(rA) 바로 뒤에 붙인다 */
const addRowAfter = (page, afterId, rowId, blockId) => page.evaluate(([svg, afterId, rowId, blockId]) => {
  const { row, block } = window.makeIconifyBlock('mdi:circle', svg, 48); row.id = rowId; block.id = blockId;
  document.getElementById(afterId).after(row); window.rebindAll?.(); window.clearHistory?.();
}, [SVG, afterId, rowId, blockId]);
const order = (page) => page.evaluate(() => [...document.getElementById('sA-in').children].map((x) => x.classList.contains('row') ? `${x.id || 'row?'}[${[...x.children].map((k) => k.id).join(',')}]` : x.id));

test('S1 [새 것·F1] 짓궂은 껍데기(onerror·자식 HTML·옛 HTML 꼴) — 열고 IAL 끄면 스크립트 0 · 자식 = 블럭 하나 · 행은 .row', async ({ page }) => {
  const { errs, block } = await setup(page);
  await toggle(page, block);
  const evil = [
    '<div class="row"><img src=x onerror="window.__pwn=(window.__pwn||0)+1"></div>',
    JSON.stringify({ class: 'zz', onerror: 'window.__pwn=2', onclick: 'window.__pwn=3', 'data-x': '<img src=x onerror=window.__pwn=4>', style: 'min-height:0' }),
  ];
  for (const shell of evil) {
    const r = await page.evaluate(async ([id, shell]) => {
      const b = document.getElementById(id); if (b.dataset.overlayBlock !== 'true') window.OverlayFloat.enterFloat(b);
      b.dataset.overlayReturnRow = shell;
      window.applyProjectData(JSON.parse(window.serializeProject()));   // 만든 파일을 «연» 꼴
      const b2 = document.getElementById(id); window.OverlayFloat.exitFloat(b2);
      /* 양성 시계 — 같은 문서에 진짜 onerror 그림을 넣어 그게 돈 뒤에 잰다(고정 대기 0) */
      await new Promise((res) => { const p = document.createElement('img'); p.onerror = res; p.src = 'x-probe-' + Math.random(); document.body.appendChild(p); });
      await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
      const row = b2.parentElement;
      return { pwn: window.__pwn ?? null, isRow: row.classList.contains('row'), kids: [...row.children].map((k) => k.id), on: [...row.attributes].map((a) => a.name).filter((n) => /^on/i.test(n)) };
    }, [block, shell]);
    expect(r, `★껍데기 ${shell.slice(0, 40)}`).toEqual({ pwn: null, isRow: true, kids: [block], on: [] });
  }
  expect(errs).toEqual([]);
});

for (const first of ['B', 'A']) {
  test(`S2 [새 것·F2] 붙은 두 행 R(A)·R2(B) — B 띄움 → A 띄움 → ${first} 먼저 끔 · 둘 다 정확한 자리`, async ({ page }) => {
    const { errs, block, row } = await setup(page);
    await addRowAfter(page, row, 'rowB', 'tbB');
    const before = await order(page);
    await toggle(page, 'tbB'); await toggle(page, block);
    const ids = first === 'B' ? ['tbB', block] : [block, 'tbB'];
    for (const id of ids) await toggle(page, id);
    expect(await order(page), '★처음과 같은 흐름').toEqual(before);
    expect(await emptyRows(page)).toEqual({ live: 0, saved: 0 });
    expect(errs).toEqual([]);
  });
}

test('S3 [지킴] 같은 행 둘 — 둘 다 띄웠다 끄면 그 행에 둘 · 빈 행 0', async ({ page }) => {
  const { errs, block, row } = await setup(page, { withSibling: true });
  await toggle(page, block); await toggle(page, 'tbSib');
  await toggle(page, block); await toggle(page, 'tbSib');
  expect(await page.evaluate((r) => [...document.getElementById(r).children].map((k) => k.id).sort(), row)).toEqual([block, 'tbSib'].sort());
  expect(await emptyRows(page)).toEqual({ live: 0, saved: 0 });
  expect(errs).toEqual([]);
});

test('S4 [지킴] 띄운 채 다른 섹션으로 옮겨 끄면 그 섹션 흐름 · 원래 섹션 빈 행 0', async ({ page }) => {
  const { errs, block } = await setup(page);
  await toggle(page, block);
  const r = await page.evaluate((id) => {
    document.getElementById('sA').insertAdjacentHTML('afterend', '<div class="section-block" id="sB" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="sB-in"><div class="gap-block" id="gB" data-type="gap" style="height:200px"></div></div></div>');
    const b = document.getElementById(id); document.getElementById('sB').appendChild(b); b.style.left = '20px'; b.style.top = '20px';
    window.OverlayFloat.exitFloat(b);
    return { sec: b.closest('.section-block').id, inner: b.closest('.section-inner')?.id };
  }, block);
  expect(r).toEqual({ sec: 'sB', inner: 'sB-in' });
  expect(await emptyRows(page)).toEqual({ live: 0, saved: 0 });
  expect(errs).toEqual([]);
});

test('S5 [지킴] ⌘D — 떠 있는 블럭 복제 뒤 둘 다 끄면 id 겹침 0 · 빈 행 0 · 둘 다 행 안', async ({ page }) => {
  const { errs, block } = await setup(page);
  await toggle(page, block);
  const r = await page.evaluate((id) => {
    const OF = window.OverlayFloat;
    const before = new Set([...document.querySelectorAll('[data-overlay-block="true"]')]);
    window.selectBlock(id); window.duplicateInPlace();
    const fl = [...document.querySelectorAll('[data-overlay-block="true"]')];
    const copy = fl.find((x) => !before.has(x));
    fl.forEach((x) => OF.exitFloat(x));
    const all = [...document.querySelectorAll('#canvas [id]')].map((x) => x.id);
    return { copied: !!copy, dupIds: all.filter((x, i) => all.indexOf(x) !== i), inRows: fl.map((x) => x.parentElement.classList.contains('row')) };
  }, block);
  expect(r).toEqual({ copied: true, dupIds: [], inRows: [true, true] });
  expect(await emptyRows(page)).toEqual({ live: 0, saved: 0 });
  expect(errs).toEqual([]);
});

test('S6 [새 것·F4] 꾸민 빈 행(패딩)은 열 때 안 접힘 · 협업 수신 흉내(rebindAll preserveHistory) = 이주 0', async ({ page }) => {
  const { errs, block, row } = await setup(page);
  const r = await page.evaluate(([id, rowId]) => {
    const oldForm = (padded) => {   // 옛 판 꼴: 블럭 섹션 직속 · 행은 빈 채 · overlayReturnParent = 그 행
      const b = document.getElementById(id), rw = document.getElementById(rowId);
      document.getElementById('sA').appendChild(b); b.style.position = 'absolute'; b.style.left = '40px'; b.style.top = '60px';
      b.dataset.overlayBlock = 'true'; b.dataset.overlayReturnParent = rowId; b.dataset.overlayReturnAfter = '';
      if (padded) rw.style.padding = '24px 0';
    };
    oldForm(true);
    window.applyProjectData(JSON.parse(window.serializeProject()));
    const padded = !!document.getElementById(rowId);
    document.getElementById(rowId).removeAttribute('style');
    window.rebindAll({ preserveHistory: true });   // collab/sync.js 수신 적용과 같은 부름
    return { padded, syncKept: !!document.getElementById(rowId) };
  }, [block, row]);
  expect(r).toEqual({ padded: true, syncKept: true });
  expect(errs).toEqual([]);
});

test('S7 [새 것·F5] HTML 내보내기에 data-overlay-return-* 새지 않음', async ({ page }) => {
  const { errs, block } = await setup(page);
  await toggle(page, block);
  const r = await page.evaluate(async (id) => {
    const b = document.getElementById(id);
    let blob = null; const oC = URL.createObjectURL, oR = URL.revokeObjectURL, oClick = HTMLAnchorElement.prototype.click;
    URL.createObjectURL = (x) => { blob = x; return 'blob:__stub__'; }; URL.revokeObjectURL = () => {}; HTMLAnchorElement.prototype.click = function () {};
    try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); } finally { URL.createObjectURL = oC; URL.revokeObjectURL = oR; HTMLAnchorElement.prototype.click = oClick; }
    const html = blob ? await blob.text() : '';
    return { pre: !!b.dataset.overlayReturnParent, got: !!html, leak: /data-overlay-return-/.test(html) };
  }, block);
  expect(r).toEqual({ pre: true, got: true, leak: false });
  expect(errs).toEqual([]);
});

test('S8 [새 것·F6] 글만 든 행은 빈 행이 아니다 — 띄워도 행·글 그대로', async ({ page }) => {
  const { errs, block, row } = await setup(page);
  await page.evaluate((r) => document.getElementById(r).append('글'), row);
  await toggle(page, block);
  expect(await page.evaluate((r) => document.getElementById(r)?.textContent, row)).toBe('글');
  expect(errs).toEqual([]);
});

/* ══ 3회차(지디 리뷰 2라운드 ①②③) ══ */
test('U1 [새 것·①] 골라진(selected) 행에서 띄움 → 끔 — 되살린 행에 selected 0 · 떠 있는 동안 저장본 껍데기에도 0', async ({ page }) => {
  const { errs, block, row } = await setup(page);
  await page.evaluate((r) => document.getElementById(r).classList.add('selected', 'multi-selected'), row);
  await toggle(page, block);
  const saved = await page.evaluate((id) => document.getElementById(id).dataset.overlayReturnRow || '', block);
  await toggle(page, block);
  const cls = await page.evaluate((id) => document.getElementById(id).parentElement.className, block);
  expect({ savedSel: /selected/.test(saved), cls }).toEqual({ savedSel: false, cls: 'row' });
  expect(errs).toEqual([]);
});

test('U2 [새 것·②] 같은 앞 형제 뒤 붙은 두 행 — A 띄움 → B 띄움 → A 끔 → B 끔 = 처음 차례', async ({ page }) => {
  const { errs, block, row } = await setup(page);
  await addRowAfter(page, row, 'rowB', 'tbB');
  const before = await order(page);
  await toggle(page, block); await toggle(page, 'tbB');
  await toggle(page, block); await toggle(page, 'tbB');
  expect(await order(page), '★처음과 같은 흐름').toEqual(before);
  expect(await emptyRows(page)).toEqual({ live: 0, saved: 0 });
  expect(errs).toEqual([]);
});

test('U3 [새 것·③] 페이지 전환·컴포넌트 넣기 흉내(rebindAll() 맨 부름) = 이주 0 · 프로젝트 열기만 접음', async ({ page }) => {
  const { errs, block, row } = await setup(page);
  const r = await page.evaluate(([id, rowId]) => {
    const b = document.getElementById(id);
    document.getElementById('sA').appendChild(b); b.style.position = 'absolute'; b.style.left = '40px'; b.style.top = '60px';
    b.dataset.overlayBlock = 'true'; b.dataset.overlayReturnParent = rowId; b.dataset.overlayReturnAfter = '';
    window.rebindAll();   // save-load 페이지 전환·템플릿 넣기 등 rebindAll 손님과 같은 부름
    const kept = !!document.getElementById(rowId);
    window.applyProjectData(JSON.parse(window.serializeProject()));
    return { kept, openFolded: !document.getElementById(rowId) };
  }, [block, row]);
  expect(r).toEqual({ kept: true, openFolded: true });
  expect(errs).toEqual([]);
});

/* ══ 4회차(미카사 9판 · Q-225: 표 → 카드 → 이너카드 순서로 만들고 IAL 표 → 이너카드 → 캔버스 카드 = 카드 행이 빈 채 남음) ══
   뿌리: 이너카드의 return-after = 카드 행 → 카드를 띄울 때 «앞 형제로 쥠» 막이(F2)가 걷기를 거절 */
for (const offOrder of [['tbl', 'cvb', 'icd'], ['icd', 'cvb', 'tbl'], ['cvb', 'icd', 'tbl']]) {
  test(`V1 [새 것] 표·캔버스 카드·이너카드 — IAL 표 → 이너카드 → 카드 = 빈 행 0 · 끄기 ${offOrder.join('→')} = 처음 차례`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1300 });
    const errs = await bootApp(page);
    const ids = await page.evaluate(async () => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
      const sec = await window.addSection(); sec.id = 'sA'; window.applyZoom?.(100);
      const make = (fn, sel) => { window.deselectAll(); window.selectSection(sec); const before = new Set(sec.querySelectorAll(sel)); fn(); const b = [...sec.querySelectorAll(sel)].find(x => !before.has(x)); return b?.id; };
      const tbl = make(() => window.addTableBlock(), '.table-block');
      const cvb = make(() => window.addCanvasBlock(), '.canvas-block');
      const icd = make(() => window.addInnerCardBlock(), '.innercard-block');
      window.deselectAll(); window.clearHistory?.();
      return { tbl, cvb, icd };
    });
    await waitZoomSettled(page, 100);
    expect(Object.values(ids).every(Boolean), `[전제] 셋 다 만들어짐 ${JSON.stringify(ids)}`).toBe(true);
    const flow = () => page.evaluate(() => [...document.querySelector('#sA .section-inner').children].filter(x => x.id).map(x => x.classList.contains('row') ? `row[${[...x.children].map(k => k.id).join(',')}]` : x.className.split(' ')[0]));
    const before = await flow();
    for (const k of ['tbl', 'icd', 'cvb']) await toggle(page, ids[k]);
    expect(await page.evaluate(() => [...document.querySelectorAll('#sA .row')].filter(r => ![...r.children].some(k => !k.classList.contains('drop-indicator'))).length), '★셋 다 띄운 뒤 빈 행').toBe(0);
    for (const k of offOrder) await toggle(page, ids[k]);
    expect(await flow(), '★처음과 같은 흐름').toEqual(before);
    expect(errs).toEqual([]);
  });
}
