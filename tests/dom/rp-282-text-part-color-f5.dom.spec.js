/* rp-282-text-part-color-f5.dom.spec.js — #282 T5-15628-08 재현 → 빨(f5 시험 손 · train a51ef67ad 위 · 앱 0 · 탑 261216)
 *   원문(WAIT-T): 「글 일부만 골라 색 바꾸면 전체가 바뀜」 · 글 색 칸 · 부분 선택 길
 *   ★부분 색 = 고른 글자(BBB)만 · 밖 글자 그대로 — 글 종류(h1·h2·body·caption·label·bullet) × 고르는 손(⇧← 키 · 마우스 끌기) × 색 길(hex 칸 · 스펙트럼)
 *   [대조] 고른 글자 없이(블럭만 고름) hex = 글 전체가 바뀜(전체 길이 산다)
 *   도움 함수 = tests/dom/text-selection-panel.dom.spec.js 앞부분 그대로 베낌(진짜 마우스·키 · 전제 단언 BBB) — 그 파일 T3(body · ⇧← · 스펙트럼+hex)는 이미 초 */
const { test, expect } = require('@playwright/test');
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));   /* W3(CI dom-fixed-wait · 261217) — 고정 대기 13 → rAF·조건 대기 · 단언 손 0 */
const { addFx } = require('./_fx-add.js');
const { bootApp } = require('./_root-harness.js');
const { showAny } = require('./_grid-comp.js');   // ② f2 켬: 그 칸이 보이는 탭을 DOM 탐침으로 가려 보이게(Component·Grid 절로 옮긴 칸 · 기대만 바꿈)
const { openPos } = require('./_root-harness.js');   // ★366 P — 접기 단추 누름(사람처럼)

/* 「바깥」 = 캔버스 빈 곳(패널은 x≥1360). 섹션 아래 회색 바탕. */
const OUTSIDE = { x: 800, y: 960 };
const SEC = '<div class="section-block" id="sA" data-section="1" data-name="sA"><div class="section-hitzone"></div><div class="section-inner" id="inA"></div></div>';

async function setup(page, { noHighlights = false } = {}) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  if (noHighlights) {
    // ★폴백 판: CSS Custom Highlight API 가 «없는» 브라우저 — 칠하기만 없고 동작은 같아야 한다
    await page.addInitScript(() => {
      try { Object.defineProperty(CSS, 'highlights', { get: () => undefined, configurable: true }); } catch (_) {}
    });
  }
  const errs = await bootApp(page);
  await page.evaluate((html) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', html); window.rebindAll?.(); window.deselectAll?.();
    window.applyZoom?.(100);
    document.getElementById('sA').classList.add('selected');
  }, SEC);
  await settle(page);
  return errs;
}

/* 블럭 넣기(준비) — 앱 입구 함수. 돌려주는 것 = 새 블럭 id */
const insert = (page, kind) => page.evaluate((kind) => {
  const before = new Set([...document.querySelectorAll('#canvas [id]')].map(e => e.id));
  document.getElementById('sA').classList.add('selected');
  if (kind === 'text' || kind.startsWith('text:')) window.addTextBlock(kind.split(':')[1] || 'body', { content: 'AAA BBB CCC' });
  else if (kind === 'bubble') window.addSpeechBubbleBlock('left');
  else if (kind === 'grid') window.addGridBlock({});
  else if (kind === 'modal') window.addModalBlock({});
  else if (kind === 'table') window.addTableBlock({});
  const cls = { text: 'text-block', 'text:body': 'text-block', 'text:h1': 'text-block', 'text:h2': 'text-block', 'text:caption': 'text-block', 'text:label': 'text-block', 'text:bullet': 'text-block', bubble: 'speech-bubble-block', grid: 'grid-block', modal: 'modal-block', table: 'table-block' }[kind];
  const fresh = [...document.querySelectorAll('#canvas .' + cls)].filter(e => !before.has(e.id));
  return fresh.length ? fresh[fresh.length - 1].id : null;
}, kind);

async function center(page, sel) {
  await showAny(page, sel);
  await page.locator(sel).first().scrollIntoViewIfNeeded();
  const b = await page.locator(sel).first().boundingBox();
  if (!b) throw new Error('no box: ' + sel);
  return { x: b.x + b.width / 2, y: b.y + b.height / 2, b };
}
/* 패널 칸을 «진짜 마우스»로 누른다(왼쪽 가까이 — 숫자칸 스피너를 피한다) */
async function clickField(page, sel) {
  const { b } = await center(page, sel);
  await page.mouse.click(b.x + Math.min(12, b.width / 3), b.y + b.height / 2);
  await settle(page);
}
/* 글자칸에 들어가 «AAA BBB CCC» 를 만들고(필요하면 타이핑) BBB 를 ⇧← 로 고른다 */
async function editAndSelectBBB(page, hostSel, { type = false, preClick = false } = {}) {
  const { b } = await center(page, hostSel);
  if (preClick) { await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await settle(page); }
  await page.mouse.dblclick(b.x + b.width - 10, b.y + b.height / 2);   // ★누를 점 바뀜(t13D-10 d6ab57b02 · 261121): 고른 글 상자 «변 가운데 e 손잡이»(7px · 안쪽 3.5px)가 옛 −4 점 경계에 선다 → −10(같은 줄 끝 빈자리 · 뜻 그대로)
  await expect.poll(() => page.evaluate(() => !!document.activeElement?.isContentEditable), { message: '[전제] 편집 들어감' }).toBe(true); await settle(page);
  if (type) {
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('AAA BBB CCC');
  }
  await page.keyboard.press('End');
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowLeft');
  for (let i = 0; i < 3; i++) await page.keyboard.press('Shift+ArrowLeft');
  await settle(page);
}
/* 전제 단언 — 선택 1개 · 펼쳐짐 · "BBB" · 그 글자칸 안 */
async function assertPremise(page, hostSel) {
  const p = await page.evaluate((hs) => {
    const s = getSelection(); const host = document.querySelector(hs);
    return { rc: s.rangeCount, col: s.isCollapsed, str: s.toString(), inHost: !!host && host.contains(s.anchorNode) && host.contains(s.focusNode),
             ce: host && host.getAttribute('contenteditable') };
  }, hostSel);
  expect(p, '전제: 글자칸 안에 BBB 가 선택돼 있어야 한다').toEqual({ rc: 1, col: false, str: 'BBB', inHost: true, ce: 'true' });
}
/* 전제 단언(글자 지정판) — 선택 1개 · 펼쳐짐 · 글자 = want · 그 글자칸 안 */
async function assertPremiseText(page, hostSel, want) {
  const p = await page.evaluate((hs) => {
    const s = getSelection(); const host = document.querySelector(hs);
    return { rc: s.rangeCount, col: s.isCollapsed, str: s.toString(), inHost: !!host && host.contains(s.anchorNode) && host.contains(s.focusNode) };
  }, hostSel);
  expect(p, `전제: 글자칸 안에 ${want} 가 선택돼 있어야 한다`).toEqual({ rc: 1, col: false, str: want, inHost: true });
}
/* 지금 DOM 선택의 글자칸 안 오프셋(전제용) */
const hlOrSel = (page) => page.evaluate(() => {
  const s = getSelection(); const r = s.getRangeAt(0);
  const e = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement;
  const host = e.closest('[contenteditable="true"]');
  const pre = document.createRange(); pre.selectNodeContents(host); pre.setEnd(r.startContainer, r.startOffset);
  return { start: pre.toString().length };
});
/* 글자별 계산 스타일 — [글자, 값] 의 줄 */
const perChar = (page, hostSel, prop) => page.evaluate(([hs, prop]) => {
  const host = document.querySelector(hs); const out = [];
  const w = document.createTreeWalker(host, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const v = getComputedStyle(n.parentElement)[prop]; for (const ch of n.nodeValue) out.push([ch, v]); }
  return out;
}, [hostSel, prop]);
/* BBB 의 값 · BBB 밖 글자들의 값 집합 */
async function split(page, hostSel, prop) {
  const pc = (await perChar(page, hostSel, prop)).filter(([ch]) => ch.trim());
  const text = pc.map(x => x[0]).join('');
  const i = text.indexOf('BBB');
  const inB = [...new Set(pc.slice(i, i + 3).map(x => x[1]))];
  const out = [...new Set([...pc.slice(0, i), ...pc.slice(i + 3)].map(x => x[1]))];
  return { text, inB, out };
}
const highlight = (page) => page.evaluate(() => {
  const h = (typeof CSS !== 'undefined' && CSS.highlights) ? CSS.highlights.get('goditor-text-sel') : null;
  return h ? [...h].map(r => r.toString()) : null;
});
const act = (page) => page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
async function typeEnter(page, v) { await page.keyboard.type(v); await page.keyboard.press('Enter'); await settle(page); }


/* 마우스로 BBB 끌어 고름(편집 들어간 뒤) */
async function dragSelectBBB(page, hostSel) {
  const { b } = await center(page, hostSel);
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await settle(page);
  await page.mouse.dblclick(b.x + b.width - 10, b.y + b.height / 2); await expect.poll(() => page.evaluate(() => !!document.activeElement?.isContentEditable), { message: '[전제] 편집 들어감' }).toBe(true); await settle(page);
  const r = await page.evaluate((hs) => { const host = document.querySelector(hs); const w = document.createTreeWalker(host, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const i = n.nodeValue.indexOf('BBB'); if (i >= 0) { const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + 3); const q = g.getBoundingClientRect(); return { x0: q.left, x1: q.right, y: q.top + q.height / 2 }; } }
    return null; }, hostSel);
  if (!r) throw new Error('BBB 못 찾음');
  await page.mouse.move(r.x0 + 1, r.y); await page.mouse.down(); await page.mouse.move(r.x1 - 1, r.y, { steps: 6 }); await page.mouse.up(); await settle(page);
}
async function spectrumOnce(page) {
  await clickField(page, '#txt-color'); await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('.goya-cp-spectrum')].some((x) => x.getBoundingClientRect().width > 0)), { message: '[전제] 스펙트럼 열림' }).toBe(true);
  const sp = await page.evaluate(() => { const e = [...document.querySelectorAll('.goya-cp-spectrum')].find(x => x.getBoundingClientRect().width > 0);
    if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x + b.width * 0.8, y: b.y + b.height * 0.2 }; });
  expect(sp, '[전제] 스펙트럼 열림').not.toBeNull();
  await page.mouse.click(sp.x, sp.y); await settle(page);
  await page.keyboard.press('Escape'); await settle(page);
}
async function hexOnce(page, hex) {
  await clickField(page, '#txt-color-hex');
  await page.keyboard.press('ControlOrMeta+a'); await typeEnter(page, hex);
}

for (const type of ['h1', 'h2', 'body', 'caption', 'label', 'bullet']) {
  for (const how of ['keys', 'drag']) {
    for (const via of ['hex', 'spectrum']) {
      test(`#282 ${type} · ${how} 로 BBB 고름 · ${via} = BBB 만 색 · 밖 그대로`, async ({ page }) => {
        const errs = await setup(page);
        const id = await insert(page, 'text:' + type);
        expect(id, `[전제] ${type} 블럭 생김`).not.toBeNull();
        const host = `#${id} [class^="tb-"]`;
        if (how === 'keys') await editAndSelectBBB(page, host, { preClick: true }); else await dragSelectBBB(page, host);
        await assertPremiseText(page, host, 'BBB');
        const base = await split(page, host, 'color');
        if (via === 'hex') await hexOnce(page, 'CC2929'); else await spectrumOnce(page);
        const r = await split(page, host, 'color');
        expect.soft(r.inB, `${type}·${how}·${via}: BBB 색 바뀜`).not.toEqual(base.inB);
        expect.soft(r.out, `★${type}·${how}·${via}: BBB 밖 글자 그대로(바뀌면 = «전체가 바뀜»)`).toEqual(base.out);
        expect.soft(errs, errs.join(' | ')).toEqual([]);
      });
    }
  }
}

test('#282 [대조] 고른 글자 없이(블럭만) hex = 글 전체가 바뀜', async ({ page }) => {
  const errs = await setup(page);
  const id = await insert(page, 'text:body');
  const host = `#${id} [class^="tb-"]`;
  const { b } = await center(page, host);
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await settle(page);
  await hexOnce(page, 'CC2929');
  const r = await split(page, host, 'color');
  expect([r.inB, r.out], '[대조] 블럭만 고름 = 전체 rgb(204, 41, 41)').toEqual([['rgb(204, 41, 41)'], ['rgb(204, 41, 41)']]);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});

/* ── #282 원문 꼴(미카사 실앱 재현 6/6 · 탑 261217 · 허브 mikasa/REPRO-282-265-미카사.md 36d7b73e) — f5 · 고정 대기 0
 *   원문 블럭 tb_44q60_agnoyut 꼴 그대로(proj_1796561395707 사본): .tb-body color 흰 · 줄 1 = tb-glow 안 «상페대장»(초록 span) + « 고디터» · 줄 2 = div>div>tb-glow>초록 span «3분 훑어보기»
 *   ★편집 → «3분» 앞 캐럿 → ⇧→ 둘(진짜 키) = «3분» 고름 → 우측 hex FFFFFF → «3분» 만 흰 · « 훑어보기» 초록 그대로 · 다른 줄 그대로
 *   [대조] 같은 장면 «상페대장»(초록 조각 통째) 고름 → 흰 = 그 조각만 · 나머지 그대로 */
const SRC282 = '<div class="section-block" id="sR" data-section="1" data-name="sR"><div class="section-hitzone"></div><div class="section-inner" id="inR">'
  + '<div class="frame-block" id="ss_f5r282" data-text-frame="true" data-bg="transparent" style="background: transparent; width: 100%; box-sizing: border-box;" draggable="true">'
  + '<div class="text-block" data-type="body" id="tb_f5r282" style="--tb-glow-color: #000000; --tb-glow-k: 1;">'
  + '<div class="tb-body" style="font-family: Paperlogy, Pretendard, sans-serif; color: rgb(255, 255, 255); font-size: 110px; font-weight: 600; line-height: 1.1; letter-spacing: 0.5px; text-align: center; font-style: italic;" data-placeholder="본문 내용을 입력하세요." draggable="false">'
  + '<span class="tb-glow"><span style="color: rgb(61, 254, 4);">상페대장</span> 고디터&nbsp;</span><div><div><span class="tb-glow"><span style="color: rgb(61, 254, 4);">3분 훑어보기</span></span></div></div>'
  + '</div></div></div></div></div>';
const pieces282 = (page) => page.evaluate(() => { const c = document.querySelector('#tb_f5r282 .tb-body'); const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); const out = []; let n;
  while ((n = w.nextNode())) for (const ch of n.nodeValue) { if (!ch.trim()) continue; const col = getComputedStyle(n.parentElement).color; const last = out[out.length - 1]; if (last && last[1] === col) last[0] += ch; else out.push([ch, col]); }
  return out; });
async function src282(page, word) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate((html) => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); c.insertAdjacentHTML('beforeend', html); window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100); }, SRC282);
  const tb = page.locator('#tb_f5r282 .tb-body'); await tb.scrollIntoViewIfNeeded(); const b = await tb.boundingBox();
  await page.mouse.dblclick(b.x + b.width / 2, b.y + b.height / 4);
  await expect.poll(() => page.evaluate(() => { const a = document.activeElement; return !!a && a.isContentEditable && !!a.closest('#tb_f5r282'); }), { message: '[전제] 원문 꼴 글 편집 들어감' }).toBe(true);
  const n = await page.evaluate((w) => { const c = document.querySelector('#tb_f5r282 .tb-body'); const tw = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let t;
    while ((t = tw.nextNode())) { const i = t.nodeValue.indexOf(w); if (i >= 0) { const s = getSelection(); s.removeAllRanges(); const r = document.createRange(); r.setStart(t, i); r.collapse(true); s.addRange(r); return [...w].length; } } return 0; }, word);
  expect(n, `[전제] «${word}» 글 노드 있음`).toBeGreaterThan(0);
  for (let i = 0; i < n; i++) await page.keyboard.press('Shift+ArrowRight');
  await expect.poll(() => page.evaluate(() => getSelection().toString()), { message: `[전제] 고른 글 = «${word}»` }).toBe(word);
  const f = page.locator('#panel-right #txt-color-hex'); await f.scrollIntoViewIfNeeded(); const fb = await f.boundingBox();
  await page.mouse.click(fb.x + Math.min(12, fb.width / 3), fb.y + fb.height / 2);
  await expect.poll(() => page.evaluate(() => document.activeElement?.id), { message: '[전제] hex 칸 초점' }).toBe('txt-color-hex');
  await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type('FFFFFF'); await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => document.getElementById('txt-color-hex')?.value?.toUpperCase()), { message: 'hex 칸 = FFFFFF' }).toBe('FFFFFF');
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  return errs;
}
const G = 'rgb(61, 254, 4)', Wt = 'rgb(255, 255, 255)';
test('#282 원문 꼴 ★여러 줄·줄마다 색 조각 · «3분» 만 고르고 흰 = «3분» 만 흰 · « 훑어보기» 초록 그대로', async ({ page }) => {
  const errs = await src282(page, '3분');
  expect.soft(await pieces282(page), '★고른 «3분» 만 흰 · 같은 조각 나머지 «훑어보기» 초록 그대로 · 다른 줄 그대로').toEqual([['상페대장', G], ['고디터3분', Wt], ['훑어보기', G]]);   /* 같은 색 이웃 글자는 한 묶음(«고디터»·«3분» 둘 다 흰) · 오늘 = [상페대장 G][고디터3분훑어보기 흰] */
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
test('#282 원문 꼴 [대조] 초록 조각 통째(«상페대장») 고르고 흰 = 그 조각만 흰', async ({ page }) => {
  const errs = await src282(page, '상페대장');
  expect(await pieces282(page), '[대조] 조각 통째 = 그 조각만 흰 · 나머지 그대로').toEqual([['상페대장고디터', Wt], ['3분훑어보기', G]]);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
