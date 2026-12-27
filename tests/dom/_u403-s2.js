/* _u403-s2 — U403 T1 시험 손 S2 공용 도우미(u403-s2-*.dom.spec.js 만 씀)
 * 잣대 = 감사(skel-tools compare.cjs · feat.js)와 같은 뜻을 DOM 에서 직접 잼(도구 안 부름):
 *   머리 끝  = 절 머리(.prop-sec-head)의 보이는 단추·[data-part=end-slot] 차례 → 끝 칸 이름(카탈로그 asm 이 그린 같은 끝 칸의 svg 지문 · 없으면 감사 HEUR) == 문서 rows[sec].ends
 *   줄       = 문서 줄 rid 가 [data-std-doc] 절 .prop-std 안에 보임(넓이·높이 > 0 · visibility) · rest 아님 · 보이는 문서 줄 중 차례 같음
 *   절 없음  = Design 탭에 [data-std-doc=문서] 절이 보이고 .prop-std 안 문서 줄 하나 이상 보임
 *   절 더함  = 그 블럭 design-tab main 목록(카탈로그 design-tab.json · 있을 때)과 앱 표준 절 있음/없음이 같음
 * 기대값 = 시험이 돌 때 앱 js/dstd/sections.js 를 페이지에서 import(하드코딩 0) · 흐림(data-std-dim) 칸 = 보임으로 침
 * 블럭 넣기 = tests/dom/check-census.dom.spec.js STATES 표를 글로 읽어 씀(app-dump.cjs 와 같은 길) · 장면 블럭 = app-dump SCENE 꼴 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { test, expect } = require('@playwright/test');
const { bootApp, ROOT } = require('./_root-harness.js');
const { unfoldDoc } = require('./_u403-S3.js');   // 접힘 = 있음 판 — 접기 단추 누르는 길 한 곳(S3)

const src = fs.readFileSync(path.join(ROOT, 'tests/dom/check-census.dom.spec.js'), 'utf8');
const grabConst = (name) => src.match(new RegExp(`^const ${name} = ([\\s\\S]*?);\\n`, 'm'))[1];
const STATES = vm.runInNewContext(`const ICON_SVG = ${grabConst('ICON_SVG')}; ${grabConst('STATES')}`);
const RECIPE = Object.fromEntries(STATES.filter((s) => s[2] !== 'SPECIAL').map(([n, , add, cls]) => [n, { add, cls }]));
const ALIAS = { ng: '82', ngc: '83' };
/* design-tab main 목록(절 더함 잣대만) — 저장소 밖 카탈로그 · 없으면 null */
const DT_PATH = process.env.U403_DESIGN_TAB || '/Users/a1/rp-serve/catalog/design-tab.json';
let DT = null;
try { DT = Object.fromEntries(JSON.parse(fs.readFileSync(DT_PATH, 'utf8')).blocks.map((b) => [b.n, b])); } catch { DT = null; }

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120)))));
const stable = (page) => page.waitForFunction(() => { const h = document.getElementById('panel-right').innerHTML; const same = window.__u3StableLast === h; window.__u3StableLast = h; return same; }, null, { polling: 'raf', timeout: 30000 });   /* 동기 술어 + raf 두 번 같음(P2 · 탑 261227) */
const CLICK = (e) => `(()=>{const el=${e};if(!el)return false;el.scrollIntoView({block:'center',inline:'center'});const b=el.getBoundingClientRect();const o={bubbles:true,cancelable:true,view:window,button:0,clientX:b.left+b.width/2,clientY:b.top+b.height/2};el.dispatchEvent(new MouseEvent('mousedown',o));el.dispatchEvent(new MouseEvent('mouseup',o));el.dispatchEvent(new MouseEvent('click',o));return true;})()`;
const click = async (page, e) => { if (!(await page.evaluate((x) => (0, eval)(x), CLICK(e)))) throw new Error('누를 것 없음 ' + e); };
const mark = (page) => page.evaluate(() => { window.__u4Before = new Set(document.querySelectorAll('*')); });
const fresh = (cls) => `[...document.querySelectorAll('#canvas .${cls}')].filter((e) => !window.__u4Before.has(e))`;
const waitNew = (page, cls) => page.waitForFunction((e) => (0, eval)(e).length > 0, fresh(cls), { timeout: 30000 });
const SVG2 = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="5" height="10" fill="#ff0000"/><rect x="5" width="5" height="10" fill="#0000ff"/></svg>';
const pickNew = (page, cls, f = 'pop') => page.evaluate(({ e, f }) => { const L = (0, eval)(e); window.__u4T = f === 'pop' ? L.pop() : L[0]; window.deselectAll?.(); }, { e: fresh(cls), f });
/* 장면 블럭 = app-dump.cjs SCENE 꼴(앱 제 손 · 클릭 사건) · 고른 대상 = window.__u4T */
const SCENE = {
  '69m': async (page) => { await mark(page); await page.evaluate((v) => window.addVectorBlock(v), SVG2); await waitNew(page, 'vector-block'); await pickNew(page, 'vector-block'); await click(page, 'window.__u4T'); },
  '72': async (page) => { await page.evaluate(() => window.addSection()); await mark(page); await page.evaluate(() => { window.addTextBlock('h2'); window.addTextBlock('body'); }); await waitNew(page, 'text-block');
    await page.evaluate((e) => { const t = (0, eval)(e); window.__u4T = null; window.__u4A = t[0]; window.__u4B = t[t.length - 1]; window.deselectAll?.(); }, fresh('text-block')); await click(page, 'window.__u4A');
    const p = await page.evaluate(() => { const b = window.__u4B.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }); await page.keyboard.down('Shift'); await page.mouse.click(p[0], p[1]); await page.keyboard.up('Shift'); },
  '73': async (page) => { await mark(page); await page.evaluate(() => window.addSection()); await waitNew(page, 'section-block');
    await page.evaluate((e) => { window.__u4S = (0, eval)(e).pop(); window.deselectAll?.(); window.toggleCountStickerMode(); }, fresh('section-block')); await mark(page);
    await page.waitForFunction(() => new Promise((res) => { const s = window.__u4S; s.scrollIntoView({ block: 'center' }); const a = JSON.stringify(s.getBoundingClientRect()); requestAnimationFrame(() => requestAnimationFrame(() => res(a === JSON.stringify(s.getBoundingClientRect())))); }), null, { timeout: 30000 });
    const sp = await page.evaluate(() => { const s = window.__u4S, b = s.getBoundingClientRect(); for (let y = b.top + 12; y < b.bottom - 12; y += 6) for (let x = b.left + 12; x < b.right - 12; x += 6) { const h = document.elementFromPoint(x, y); if (h && s.contains(h) && !h.closest('.sticker-block, .text-block, .asset-block, .frame-block, .shape-block')) return [x, y]; } return null; });
    if (!sp) throw new Error('73: 새 섹션에 빈 점 없음');
    await page.mouse.click(sp[0], sp[1]);
    /* 진짜 누름이 안 찍히면 = 앱 제 함수 _cntStamp(같은 점 · app-dump 73 꼴) */
    await page.waitForFunction(() => [...document.querySelectorAll('.sticker-block')].some((e) => !window.__u4Before.has(e)), null, { timeout: 3000 }).catch(() => page.evaluate((p) => _cntStamp({ clientX: p[0], clientY: p[1], target: document.elementFromPoint(p[0], p[1]) }), sp));
    await page.waitForFunction(() => [...document.querySelectorAll('.sticker-block')].some((e) => !window.__u4Before.has(e)), null, { timeout: 30000 });
    await page.evaluate(() => { if (typeof _cntMode !== 'undefined' && _cntMode) exitCountStickerMode(); window.__u4T = [...document.querySelectorAll('.sticker-block')].filter((e) => !window.__u4Before.has(e)).pop(); window.deselectAll?.(); }); await click(page, 'window.__u4T'); },
  '75': async (page) => { await page.evaluate(() => { window.__u4T = null; window.deselectAll?.(); }); },
  '82': async (page) => { await mark(page); await page.evaluate(() => window.addFrameGrid()); await waitNew(page, 'frame-block'); await page.evaluate((e) => { window.__u4T = (0, eval)(e).find((f) => !f.dataset.gridCell); window.deselectAll?.(); }, fresh('frame-block')); await click(page, 'window.__u4T'); },
  '83': async (page) => { await mark(page); await page.evaluate(() => window.addFrameGrid()); await waitNew(page, 'frame-block'); await page.evaluate(() => window.deselectAll?.()); await page.evaluate((e) => { window.__u4T = (0, eval)(e).find((f) => f.dataset.gridCell === 'true'); }, fresh('frame-block')); await click(page, 'window.__u4T'); },
  'x:showAnnotationProperties': async (page) => { await page.evaluate(() => { window.__u4T = window.makeAnnotationBlock({ points: [{ x: 80, y: 80 }, { x: 260, y: 160 }], text: '텍스트', labelRadius: 0 }); document.querySelector('#canvas .section-block:last-of-type')?.appendChild(window.__u4T); window.bindAnnotationSelect?.(window.__u4T); window.deselectAll?.(); }); await click(page, "window.__u4T.querySelector('.annot-label')"); },
  'x:showTableCellProperties': async (page) => { await mark(page); await page.evaluate(() => window.addTableBlock()); await waitNew(page, 'table-block'); await pickNew(page, 'table-block'); await click(page, 'window.__u4T');
    await page.evaluate(() => { const b = window.__u4T, r = b.querySelector('tbody tr') ? [...b.querySelectorAll('tbody tr')].findIndex((tr) => !tr.closest('thead')) : 0; window.tblSelectRect(b, Math.max(0, r), 0, Math.max(0, r), 0); window.openPanelForBlock(b); }); },
};
const NO_SECTION_FIRST = new Set(['73', '75']);

async function bootU4(page) {
  const errs = await bootApp(page);
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  await stable(page);   /* 고정 대기 걷음(H2/W3 · 탑 261227) */
  return errs;
}
/* 블럭 하나 넣고 패널 열기(Design 탭) — 깃발 다 켬(기존 dstd spec 꼴) · 판을 비우고 새 섹션에서 */
async function placeBlock(page, n0) {
  const n = ALIAS[n0] || n0;
  await page.evaluate(() => { Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = true; }); });
  await page.evaluate(() => { if (typeof _cntMode !== 'undefined' && _cntMode) exitCountStickerMode(); document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.(); window.__u4T = undefined; });
  if (!NO_SECTION_FIRST.has(n) && n !== '72') await page.evaluate(async () => { await window.addSection(); window.selectSection([...document.querySelectorAll('#canvas .section-block')].pop()); });
  if (SCENE[n]) await SCENE[n](page);
  else if (RECIPE[n]) {
    const { add, cls } = RECIPE[n];
    await mark(page);
    await page.evaluate((a) => (0, eval)(a), add);
    await waitNew(page, cls);
    await page.evaluate((e) => { window.__u4T = (0, eval)(e)[0]; window.openPanelForBlock(window.__u4T); }, fresh(cls));
  } else throw new Error(`넣는 법 없음 ${n0}`);
  await settle(page); await stable(page);
  await page.evaluate(() => { const b = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="design"]'); if (b && !b.disabled && b.getClientRects().length && b.getAttribute('aria-selected') !== 'true') b.click(); });
  await settle(page);
  return page.evaluate(() => ({ fam: window.__u4T ? String(window.__u4T.className).split(' ')[0] : 'none', label: document.querySelector('#panel-right .prop-block-label')?.textContent.trim().replace(/\s+/g, ' ').slice(0, 60) || '' }));
}

/* 판정(페이지 안 · 자족) — kind: head | row | sec | secAdd · 돌림 { ok, exp, act, why } */
async function judgeInPage({ doc, kind, rid, mainSecs, n, ign }) {
  const S = (await import(new URL('js/dstd/sections.js', location.href).href)).default;
  const ASM = await import(new URL('js/dstd/asm.js', location.href).href);
  const D = S[doc];
  if (!D) return { ok: false, why: `sections.js 에 ${doc} 없음`, exp: null, act: null };
  const vis = (e) => { if (!e || getComputedStyle(e).visibility === 'hidden') return false; const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
  const panel = document.querySelector('#panel-right .panel-body');
  const secs = [...panel.querySelectorAll('.prop-section[data-std-doc]')].filter((s) => s.dataset.stdDoc === doc && s.getClientRects().length && getComputedStyle(s).visibility !== 'hidden');
  const shown = [...panel.querySelectorAll('.prop-section[data-sec]')].filter((s) => s.getClientRects().length && getComputedStyle(s).visibility !== 'hidden').map((s) => s.dataset.stdDoc || `old:${s.dataset.sec}`);
  const headRow = D.rows.find((r) => r.kind === 'sec');
  const subHeads = new Set(D.rows.filter((r) => r.kind === 'sec' && r.rid !== 'head').map((r) => r.rid));
  const docRids = D.rows.filter((r) => r.kind !== 'sec' && !subHeads.has(r.rid)).map((r) => r.rid);
  /* 문서 not/endNot/endOnly(카탈로그 · 지디 261227) = 앱 asm.js notFor·endsFor(apply onlyOk 한 블럭) · skelpd/compare.cjs endsOf·onlyOk 와 같은 잣대 · ign = 양성대조(not·endNot 걷음) */
  const B = n == null ? null : String(n);
  const ruleRow = rid ? D.rows.find((r) => r.kind !== 'sec' && r.rid === rid) : null;
  const notN = !ign && B != null && Array.isArray(ruleRow?.not) && ruleRow.not.includes(B);
  const headNot = (h, e) => !ign && B != null && !!h?.endNot && !Array.isArray(h.endNot) && (h.endNot[e] || []).includes(B);
  const endsN = (h) => (h?.ends || []).filter(Boolean).filter((e) => B == null || ((!h.endOnly?.[e] || h.endOnly[e].includes(B)) && !headNot(h, e)));
  if (kind === 'row' && notN) { const on = secs.flatMap((s) => [...s.querySelectorAll(`[data-rid="${CSS.escape(rid)}"]`)]).filter(vis);
    return { ok: !on.length, exp: `문서 not(${B}) — ${rid} 없음`, act: on.length ? `${rid} 보임` : `${rid} 없음`, why: `보이는 절 ${shown.join(',')}` }; }
  if (kind === 'secAdd') {
    const key = /^section-(.+)@main$/.exec(doc)[1];
    const want = mainSecs ? mainSecs.includes(key) : false;
    return { ok: want === (secs.length > 0), exp: want ? '절 있음(design-tab main)' : '절 없음(design-tab main 아님)', act: secs.length ? '앱 표준 절 보임' : '앱 표준 절 없음', why: `보이는 절 ${shown.join(',')}` };
  }
  if (kind === 'sec') {
    const sec = secs[0];
    const std = sec?.querySelector('.prop-std');
    const visR = std ? [...std.querySelectorAll('[data-rid]')].filter((r) => docRids.includes(r.dataset.rid) && vis(r)).map((r) => r.dataset.rid) : [];
    return { ok: !!sec && !!std && visR.length > 0, exp: `절 보임 + 문서 줄 ${docRids.join('>')}`, act: sec ? `절 있음 · .prop-std ${!!std} · 보이는 문서 줄 ${visR.join('>') || '0'}` : '절 안 보임', why: `보이는 절 ${shown.join(',')}` };
  }
  if (!secs.length) return { ok: false, exp: kind, act: `[data-std-doc=${doc}] 보이는 절 없음`, why: `보이는 절 ${shown.join(',')}` };
  if (kind === 'head') {
    const exp = endsN(headRow);
    const eCut = (headRow?.ends || []).filter((e) => headNot(headRow, e)), eNote = eCut.length ? `문서 endNot(${B}) 뺌 ${eCut.join(',')}` : '';
    const sig = (b) => { const d = [...b.querySelectorAll('svg path, svg rect, svg circle, svg line, svg polyline')].map((e) => e.getAttribute('d') || e.tagName + (e.getAttribute('x') || '') + (e.getAttribute('cx') || '') + (e.getAttribute('points') || '')).join('|');
      return { id: b.id || '', cls: String(b.className?.baseVal ?? b.className ?? ''), aria: b.getAttribute('aria-label') || '', title: b.getAttribute('title') || '', text: d ? '' : b.textContent.trim().slice(0, 20), d: d.slice(0, 160) }; };
    const outer = (L) => L.filter((b, i, a) => !a.some((x) => x !== b && x.contains(b)));
    /* 끝 칸 이름 지문 = 카탈로그 asm 이 그 끝 칸을 그린 단추(같은 모듈 · 앱이 그린 뒤라 A 있음) */
    const endSig = {};
    for (const name of [...new Set([...exp, ...ASM.asmEnds()])]) {
      try { const t = document.createElement('div'); t.innerHTML = ASM.sectionLook(undefined, [{ ...headRow, ends: [name], rid: 'head' }]);
        for (const b of outer([...t.querySelectorAll('.eb.secb button, .eb.secb [data-part]')])) { const g = sig(b); if (g.d && !endSig[g.d]) endSig[g.d] = name; } } catch (e) { /* 그 끝 칸 못 그림 = 지문 없음 */ }
    }
    const HEUR = [[(b) => /ui-fold/.test(b.cls), 'end-slot-fold'], [(b) => b.id.endsWith('lorem-toggle'), 'end-slot-lorem'], [(b) => b.id.endsWith('code-fold-toggle'), 'end-slot-style-code'], [(b) => /ui-lay-slide/.test(b.cls), 'end-slot-slide'],
      [(b) => b.aria === 'Dark overlay', 'end-slot-overlay'], [(b) => b.title === 'Reroll' || b.aria === 'Reroll', 'end-slot-dice'], [(b) => b.aria === 'More', 'head-menu'], [(b) => /reset/i.test(b.id) || b.title === '기본값으로', 'end-slot-reset'], [(b) => b.aria === 'Individual padding', 'end-slot-indiv-pad']];
    const name = (g) => endSig[g.d] || (HEUR.find(([f]) => f(g)) || [])[1] || `app:${g.id || g.aria || g.title || g.text || g.cls}`;
    const sec = secs[0];
    const head = sec.classList.contains('prop-sec-part') ? sec.closest('.prop-sec-group')?.querySelector(':scope > .prop-sec-head, :scope > .prop-section-title-row') : sec.querySelector(':scope > .prop-sec-head, :scope > .prop-section-title-row');
    const act = head ? outer([...head.querySelectorAll('button, [data-part="end-slot"]')]).filter(vis).map((b) => name(sig(b))) : [];
    return { ok: JSON.stringify(act) === JSON.stringify(exp), exp, act, why: [head ? '' : '머리 없음', eNote].filter(Boolean).join(' · ') };
  }
  if (kind === 'row') {
    const all = secs.flatMap((s) => [...s.querySelectorAll('[data-rid]')]);
    const rows = all.filter((r) => r.dataset.rid === rid);
    const row = rows.find(vis) || rows[0];
    const where = !row ? '줄 노드 없음(다리 skip 으로 지움)' : !vis(row) ? `줄 있으나 안 보임(${[row, ...(() => { const a = []; for (let p = row.parentElement; p && p !== panel; p = p.parentElement) a.push(p); return a; })()].map((e) => (getComputedStyle(e).display === 'none' || e.hidden ? (e.id || e.className || e.tagName).toString().slice(0, 30) : '')).filter(Boolean).slice(0, 2).join(' ‹ ') || '크기 0'})` : row.closest('.prop-std-rest') ? 'rest 안' : !row.closest('.prop-std') ? '.prop-std 밖' : '';
    const visTop = all.filter((r) => docRids.includes(r.dataset.rid) && vis(r)).map((r) => r.dataset.rid).filter((x, i, a) => a.indexOf(x) === i);
    const docVis = docRids.filter((x) => visTop.includes(x));
    const orderOk = !docRids.includes(rid) || !visTop.includes(rid) || visTop.indexOf(rid) === docVis.indexOf(rid);
    return { ok: !where && orderOk, exp: `${rid} 보임 · 문서 차례 ${docRids.join('>')}`, act: where || (orderOk ? '보임' : `차례 다름 앱 ${visTop.join('>')}`), why: '' };
  }
  return { ok: false, why: `모르는 kind ${kind}` };
}

const IGN = process.env.U403_IGNORE_NOT === '1';   // 규칙 not/endNot 걷음(양성대조 판 · 기본 끔)
/* 자리 → 판정 kind */
const KIND = { '머리 끝 빠짐/더함': 'head', '줄 빠짐': 'row', '절 없음': 'sec', '절 더함': 'secAdd' };
function parseTarget(t) { const m = /^([^#/]+)(?:#head|\/(.+))?$/.exec(t); return { doc: m[1], rid: m[2] || null }; }

async function judgeBlock(page, spot, n) {
  const { doc, rid } = parseTarget(spot.target);
  const kind = KIND[spot.kind];
  const placed = await placeBlock(page, n);
  if (kind === 'secAdd' && !DT) throw new Error(`절 더함 잣대 design-tab 못 읽음(${DT_PATH}) — U403_DESIGN_TAB 주고 돌려야(판 탓 · «절 없음» 기대로 새지 않게)`);
  const mainSecs = DT && DT[n] ? DT[n].secs.filter((s) => s.main).map((s) => s.k) : null;
  const uf = kind === 'row' || kind === 'sec' ? await unfoldDoc(page, doc) : [];   // 절·줄 보임 = 접힌 절은 앱 접기 단추로 펴고 잼(지디·대성 «접힘 = 있음» · 편 뒤 줄 없으면 빨강 그대로)
  const r = await page.evaluate(judgeInPage, { doc, kind, rid, mainSecs, n, ign: spot.ign ?? IGN });
  if (uf.length) r.why = `${r.why ? r.why + ' · ' : ''}접힘 폄 ${uf.join(',')}`;
  return { ...r, placed };
}

/* 자리 하나 = test 하나 · 블럭마다 expect.soft(블럭 id·기대·실제) · root 다 = test.fail */
function defineSpot(spot) {
  const title = `${spot.spot} ${spot.kind} ${spot.target}${spot.closed ? ` [앱 고침으로 닫힘 · ${spot.closed}]` : spot.root === '다' ? ' [M0 전 빨강=예상]' : ''}`;
  test(title, async ({ page }) => {
    if (spot.root === '다' && !spot.closed) test.fail();   /* closed = 앱이 고쳐 통 → 표지 걷은 보통 test(회귀 막이) */
    test.setTimeout(60000 + spot.blocks.length * 30000);
    const errs = await bootU4(page);
    for (const n of spot.blocks) {
      let r;
      try { r = await judgeBlock(page, spot, n); } catch (e) { throw new Error(`블럭 ${n} 장면 실패(빨강으로 안 침): ${String(e.message).split('\n')[0]}`); }
      if (spot.e5?.[n]) { test.info().annotations.push({ type: 'e5-판', description: `${n}: ${spot.e5[n]}` }); expect.soft(r.ok, `블럭 ${n}(${r.placed.fam} · ${r.placed.label}) · e5 판 «${spot.e5[n]}» = 틈 그대로여야 · 실제 ${JSON.stringify(r.act)}`).toBe(false); continue; }
      expect.soft(r.ok, `블럭 ${n}(${r.placed.fam} · ${r.placed.label}) · 기대 ${JSON.stringify(r.exp)} · 실제 ${JSON.stringify(r.act)}${r.why ? ' · ' + r.why : ''}`).toBe(true);
    }
    expect(errs, 'pageerror 0').toEqual([]);
  });
}
/* 음성 대조 = 같은 판정을 문서가 맞게 그려지는 블럭에 — 초록이어야 자가 «차이만» 잼 */
function defineNegative(spot, n, why) {
  test(`${spot.spot} 음성 ${n} ${spot.kind} ${spot.target} (${why})`, async ({ page }) => {
    test.setTimeout(90000);
    const errs = await bootU4(page);
    const r = await judgeBlock(page, spot, n);
    expect(r.ok, `음성 블럭 ${n}(${r.placed.fam}) · 기대 ${JSON.stringify(r.exp)} · 실제 ${JSON.stringify(r.act)}${r.why ? ' · ' + r.why : ''}`).toBe(true);
    expect(errs, 'pageerror 0').toEqual([]);
  });
}

/* 양성대조(not) — 규칙 걷으면(ign) not 블럭 자리가 뒤집혀야 · 근거: G2(960b4ee92) 01 gap «줄 gap 없음(다리 skip)» + sections.js layout gap.not ∋ 01 */
function defineNotControl(n = '01', target = 'section-layout@main/gap') {
  const spot = { spot: '양성대조', kind: '줄 빠짐', target };
  test(`양성대조 not · ${n} ${target} · 규칙 지킴 = 초록(문서 not)`, async ({ page }) => {
    test.setTimeout(120000);
    const errs = await bootU4(page);
    const r = await judgeBlock(page, { ...spot, ign: false }, n);
    expect(r.ok, `블럭 ${n} · 기대 ${JSON.stringify(r.exp)} · 실제 ${JSON.stringify(r.act)}`).toBe(true);
    expect(String(r.exp), '판정 = 문서 not 이 가름').toContain(`문서 not(${n})`);
    expect(errs, 'pageerror 0').toEqual([]);
  });
  test(`양성대조 not · ${n} ${target} · 규칙 걷음 = 빨강이어야`, async ({ page }) => {
    test.setTimeout(120000);
    const errs = await bootU4(page);
    const r = await judgeBlock(page, { ...spot, ign: true }, n);
    expect(errs, 'pageerror 0(test.fail 앞 · 다른 까닭 빨강 막음)').toEqual([]);
    test.fail(true, 'not 걷으면 줄 있어야로 잼 → 앱(01 gap 안 그림)과 달라 빨강');
    expect(r.ok, `블럭 ${n} · 규칙 걷음 · 기대 ${JSON.stringify(r.exp)} · 실제 ${JSON.stringify(r.act)}`).toBe(true);
  });
}

module.exports = { defineSpot, defineNegative, defineNotControl, judgeBlock, bootU4, placeBlock };
