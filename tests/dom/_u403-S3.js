/* _u403-S3 — U403 T1 시험 손 S3 공용 도우미(1파 빨강 · root «나» 자리) · 앱 코드 손 0
 * 기대값 = 돌 때 앱 js/dstd/sections.js(문서 rows · rid · end)를 브라우저에서 import 해 만듦 — 값 하드코딩·스냅샷 0(문서 판이 바뀌면 저절로 새 정답)
 *   칸 «있어야 함» = 그 문서 줄을 앱 asm.sectionLook(앱 APP 모듈 그대로)으로 그린 카탈로그 칸에 자식(조작)이 있을 때만 · 문서에 줄·칸이 없어지면 그 자리는 «잴 것 없음»(통과 · 주석)
 * 마크업 약속 = js/dstd/apply.js(.prop-std · .prop-std-rest · [data-std-doc] · data-std-whole/keep-old/empty/dim · .slot[data-k])
 * 블럭 넣기 = tests/dom/check-census.dom.spec.js STATES 표(돌 때 글로 읽어 vm 으로 값만) · 장면(69m·70·71·73·74·75·82·83·x:*) = 같은 고르기 길(tools app-dump 장면 꼴)
 * 깃발 = dstdApply.FAMILY 다 켬(감사 덤프와 같은 조건) · 보임 = 상자 넓이·높이 > 0 · visibility 안 숨김 · 흐림(data-std-dim) = 있음으로 침 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { expect } = require('@playwright/test');
const { bootApp, ROOT } = require('./_root-harness.js');

const census = fs.readFileSync(path.join(ROOT, 'tests/dom/check-census.dom.spec.js'), 'utf8');
const grabConst = (name) => { const m = census.match(new RegExp(`^const ${name} = ([\\s\\S]*?);\\n`, 'm')); if (!m) throw new Error(`check-census ${name} 못 읽음`); return m[1]; };
const STATES = vm.runInNewContext(`const ICON_SVG = ${grabConst('ICON_SVG')}; ${grabConst('STATES')}`);
const RECIPE = Object.fromEntries(STATES.filter((s) => s[2] !== 'SPECIAL').map(([n, , add, cls]) => [n, { add, cls }]));
/* 묶음 = apply.js FAMILY_SEL(글로 읽음) — «묶음마다 하나 더» 고르기에만 씀 */
const famSrc = fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').match(/export const FAMILY_SEL = (\{[\s\S]*?\n\});/);
const FAMILY_SEL = famSrc ? vm.runInNewContext(`(${famSrc[1]})`) : {};
const SCENE_CLS = { '69m': 'vector-block', 70: 'section-block', 71: 'section-block', 74: 'section-block', 82: 'frame-block', 83: 'frame-block', ng: 'frame-block', ngc: 'frame-block', 73: 'sticker-block', 'x:showAnnotationProperties': 'annotation-block', 'x:showTableCellProperties': 'table-block' };
const famOfBlock = (n) => { const cls = RECIPE[n]?.cls || SCENE_CLS[n]; return (cls && Object.keys(FAMILY_SEL).find((f) => FAMILY_SEL[f].includes('.' + cls))) || 'none'; };
const ALIAS = { ng: '82', ngc: '83' };   /* 같은 앱 패널(같은 장면) */

/* 자리 블럭 고르기 — blocks_fix 처음·가운데·끝(최대 3) + 아직 안 든 묶음마다 그 묶음 첫 블럭 하나 · 별칭(ng=82)은 한 번만 */
function pickBlocks(fix) {
  const seen = new Set(), L = fix.filter((n) => { const k = ALIAS[n] || n; if (seen.has(k)) return false; seen.add(k); return true; });
  const out = [...new Set([L[0], L[Math.floor((L.length - 1) / 2)], L[L.length - 1]].filter(Boolean))];
  for (const n of L) { const f = famOfBlock(n); if (!out.some((x) => famOfBlock(x) === f)) out.push(n); }
  return out;
}

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120)))));
const stable = (page) => page.waitForFunction(() => { const h = document.getElementById('panel-right').innerHTML; const same = window.__u3StableLast === h; window.__u3StableLast = h; return same; }, null, { polling: 'raf', timeout: 30000 });   /* 동기 술어 + raf 두 번 같음(P2 · 탑 261227) */
const CLICK = (e) => `(()=>{const el=${e};if(!el)return false;el.scrollIntoView({block:'center',inline:'center'});const b=el.getBoundingClientRect();const o={bubbles:true,cancelable:true,view:window,button:0,clientX:b.left+b.width/2,clientY:b.top+b.height/2};el.dispatchEvent(new MouseEvent('mousedown',o));el.dispatchEvent(new MouseEvent('mouseup',o));el.dispatchEvent(new MouseEvent('click',o));return true;})()`;
const click = async (page, e) => { if (!(await page.evaluate((x) => (0, eval)(x), CLICK(e)))) throw new Error('누를 것 없음 ' + e); };
const fresh = (cls) => `[...document.querySelectorAll('#canvas .${cls}')].filter((e) => !window.__u3Before.has(e))`;
const mark = (page) => page.evaluate(() => { window.__u3Before = new Set(document.querySelectorAll('*')); });
const waitNew = (page, cls) => page.waitForFunction((e) => (0, eval)(e).length > 0, fresh(cls), { timeout: 30000 });
const SVG2 = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="5" height="10" fill="#ff0000"/><rect x="5" width="5" height="10" fill="#0000ff"/></svg>';
const secScene = (adder, label) => async (page) => { await mark(page); await page.evaluate((a) => window[a](), adder); await waitNew(page, 'section-block'); await page.evaluate((e) => { window.__u3T = (0, eval)(e).pop(); window.deselectAll?.(); }, fresh('section-block')); await click(page, label ? "window.__u3T.querySelector('.section-label')" : 'window.__u3T'); };
const SCENE = {
  '69m': async (page) => { await mark(page); await page.evaluate((v) => window.addVectorBlock(v), SVG2); await waitNew(page, 'vector-block'); await page.evaluate((e) => { window.__u3T = (0, eval)(e).pop(); window.deselectAll?.(); }, fresh('vector-block')); await click(page, 'window.__u3T'); },
  70: secScene('addSection', true),
  71: secScene('addSection', false),
  74: secScene('addYoutubeThumbSection', true),
  75: async (page) => { await page.evaluate(() => { window.__u3T = null; window.deselectAll?.(); }); },
  73: async (page) => { await mark(page); await page.evaluate(() => window.addSection()); await waitNew(page, 'section-block');
    await page.evaluate((e) => { window.__u3S = (0, eval)(e).pop(); window.deselectAll?.(); window.toggleCountStickerMode(); }, fresh('section-block')); await mark(page);
    await page.waitForFunction(() => new Promise((res) => { const s = window.__u3S; s.scrollIntoView({ block: 'center' }); const a = JSON.stringify(s.getBoundingClientRect()); requestAnimationFrame(() => requestAnimationFrame(() => res(a === JSON.stringify(s.getBoundingClientRect())))); }), null, { timeout: 30000 });
    const sp = await page.evaluate(() => { const s = window.__u3S, b = s.getBoundingClientRect(); for (let y = b.top + 12; y < b.bottom - 12; y += 6) for (let x = b.left + 12; x < b.right - 12; x += 6) { const h = document.elementFromPoint(x, y); if (h && s.contains(h) && !h.closest('.sticker-block, .text-block, .asset-block, .frame-block, .shape-block')) return [x, y]; } return null; });
    if (!sp) throw new Error('73: 새 섹션에 빈 점 없음');
    /* 진입 가드(count-sticker-tool.js:436-441 · 켠 뒤 50ms 안 click = 먹힘) — 빨리 누르면 스티커 0 → 30초 넘김(73×20 끔 23/60 · 탑 261227) · 앱이 내놓은 armed 를 기다림(고정 대기 아님) */
    const armed0 = await page.evaluate(() => window._countStkState?.().armed); if (!armed0) console.log('[u3 73] 누르기 전 armed=false → armed 기다림');
    await page.waitForFunction(() => window._countStkState?.().armed === true, null, { timeout: 5000 });
    await page.mouse.click(sp[0], sp[1]);
    await page.waitForFunction(() => [...document.querySelectorAll('.sticker-block')].some((e) => !window.__u3Before.has(e)), null, { timeout: 30000 });
    await page.evaluate(() => { if (typeof _cntMode !== 'undefined' && _cntMode) exitCountStickerMode(); window.__u3T = [...document.querySelectorAll('.sticker-block')].filter((e) => !window.__u3Before.has(e)).pop(); window.deselectAll?.(); }); await click(page, 'window.__u3T'); },
  82: async (page) => { await mark(page); await page.evaluate(() => window.addFrameGrid()); await waitNew(page, 'frame-block'); await page.evaluate((e) => { window.__u3T = (0, eval)(e).find((f) => !f.dataset.gridCell); window.deselectAll?.(); }, fresh('frame-block')); await click(page, 'window.__u3T'); },
  83: async (page) => { await mark(page); await page.evaluate(() => window.addFrameGrid()); await waitNew(page, 'frame-block'); await page.evaluate(() => window.deselectAll?.()); await page.evaluate((e) => { window.__u3T = (0, eval)(e).find((f) => f.dataset.gridCell === 'true'); }, fresh('frame-block')); await click(page, 'window.__u3T'); },
  'x:showAnnotationProperties': async (page) => { await page.evaluate(() => { window.__u3T = window.makeAnnotationBlock({ points: [{ x: 80, y: 80 }, { x: 260, y: 160 }], text: '텍스트', labelRadius: 0 }); document.querySelector('#canvas .section-block:last-of-type')?.appendChild(window.__u3T); window.bindAnnotationSelect?.(window.__u3T); window.deselectAll?.(); }); await click(page, "window.__u3T.querySelector('.annot-label')"); },
  'x:showRowProperties': async (page) => { await mark(page); await page.evaluate(() => window.addPresetRow('img1')); await waitNew(page, 'col'); await page.evaluate((e) => { const c = (0, eval)(e).pop(); window.__u3T = c.closest('.row'); window.__u3C = c; window.deselectAll?.(); }, fresh('col')); await click(page, 'window.__u3C'); },
  'x:showTableCellProperties': async (page) => { await mark(page); await page.evaluate(() => window.addTableBlock()); await waitNew(page, 'table-block'); await page.evaluate((e) => { window.__u3T = (0, eval)(e).pop(); window.deselectAll?.(); }, fresh('table-block')); await click(page, 'window.__u3T');
    await page.evaluate(() => { const b = window.__u3T, r = [...b.querySelectorAll('tbody tr')].findIndex((tr) => !tr.closest('thead')); window.tblSelectRect(b, Math.max(0, r), 0, Math.max(0, r), 0); window.openPanelForBlock(b); }); },
};
SCENE.ng = SCENE[82]; SCENE.ngc = SCENE[83];
const OWN_SECTION = new Set(['70', '71', '73', '74', '75']);   /* 제 섹션을 짓는 장면 */

async function boot(page) {
  const errs = await bootApp(page);
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  return errs;
}

/* 블럭 하나 넣고 고르고 패널 멈춤까지 · 깃발 다 켬 · 캔버스는 비우고 시작 */
async function openBlock(page, n) {
  await page.evaluate(() => { Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = true; }); });
  await page.evaluate(() => { if (typeof _cntMode !== 'undefined' && _cntMode) exitCountStickerMode(); document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.(); window.__u3T = undefined; });
  if (!OWN_SECTION.has(n)) await page.evaluate(async () => { await window.addSection(); window.selectSection([...document.querySelectorAll('#canvas .section-block')].pop()); });
  if (SCENE[n]) await SCENE[n](page);
  else if (RECIPE[n]) {
    const { add, cls } = RECIPE[n];
    await mark(page);
    await page.evaluate((a) => (0, eval)(a), add);
    await waitNew(page, cls);
    await page.evaluate((e) => { window.__u3T = (0, eval)(e)[0]; window.openPanelForBlock(window.__u3T); }, fresh(cls));
  } else throw new Error(`블럭 ${n} 넣는 법 없음(check-census STATES·장면 둘 다 없음)`);
  await settle(page); await stable(page);
  return page.evaluate(() => { const t = window.__u3T; return t === null ? '(고름 없음)' : t ? (t.id || t.className) : '(대상 없음)'; });
}

/* 탭 = 보이고 안 막혔을 때만 누름 · 돌림 = 그 탭이 골려 있나 */
const tab = async (page, t) => { const ok = await page.evaluate((x) => { const b = document.querySelector(`#panel-right .prop-panel-tabs [data-rp-tab="${x}"]`); if (!b) return x === 'design' ? 'notabs' : false; if (b.disabled || !b.getClientRects().length) return false; if (b.getAttribute('aria-selected') !== 'true') b.click(); return b.getAttribute('aria-selected') === 'true'; }, t); await settle(page); return ok; };

/* 접힘 = 있음(지디·대성 판 · 까닭: 앱이 처음 접는 절이 있음 — prop-grid.js gif sec fold:'closed') — 재기 전 그 문서 절(또는 그 절이 든 묶음)이 접혀 있으면
 * 앱 접기 단추(.ui-fold[data-fold-for] · aria-expanded≠true)를 사람 누름과 같은 사건(mousedown·mouseup·click)으로 눌러 편다 · hidden·클래스 강제 0
 * 편 뒤 문서 줄이 안 보이면 판정은 그대로 빨강(«접힘이면 통과» 아님) · 돌림 = 누른 단추 [foldFor:누른 뒤 aria-expanded] */
const unfoldDoc = async (page, doc) => {
  const hit = await page.evaluate((d) => {
    const done = [], out = [];
    for (let i = 0; i < 8; i++) {
      const secs = [...document.querySelectorAll('#panel-right .panel-body .prop-section[data-std-doc]')].filter((s) => s.dataset.stdDoc === d && s.getClientRects().length);
      const b = [...document.querySelectorAll('#panel-right [data-fold-for]')].find((x) => { if (done.includes(x) || x.getAttribute('aria-expanded') === 'true' || !x.getClientRects().length) return false; const box = document.getElementById(x.dataset.foldFor); return !!box && secs.some((s) => box === s || box.contains(s)); });
      if (!b) break;
      done.push(b);
      b.scrollIntoView({ block: 'center', inline: 'center' }); const r = b.getBoundingClientRect();
      const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
      b.dispatchEvent(new MouseEvent('mousedown', o)); b.dispatchEvent(new MouseEvent('mouseup', o)); b.dispatchEvent(new MouseEvent('click', o));
      out.push(`${b.dataset.foldFor}:${b.getAttribute('aria-expanded')}`);
    }
    return out;
  }, doc);
  if (hit.length) await settle(page);
  return hit;
};

/* 모듈 meta app(카탈로그 cat-4-0916@60fc893 mods/mod-*.js «export const meta = {… app: '앱 그대로'|'시안'}» 베낌 · 앱 G3 41dd5cb68 엔 mods/ 없음 → 시험이 사본을 듦) — '시안' = 판정 «시안 대기»(셈 안 함) */
const MOD_APP = {"mod-asset-image": "시안", "mod-bg-mesh": "시안", "mod-bg-note": "시안", "mod-bg-particles": "시안", "mod-color-panel": "앱 그대로", "mod-corners": "앱 그대로", "mod-effects": "시안", "mod-fill-rows": "시안", "mod-font-picker": "시안", "mod-grad-stops": "시안", "mod-gradient-panel": "시안", "mod-indiv-pad": "앱 그대로", "mod-item-group": "시안", "mod-recent-chips": "시안", "mod-redact": "시안", "mod-size-row": "시안", "mod-star-colors": "시안", "mod-stroke-ends": "시안", "mod-stroke-sides": "시안", "mod-text-style": "시안"};
/* 문서 줄 mod(Node 쪽 · 제목 표지용) = 앱 js/dstd/sections.js 글로 읽음 */
const SECTIONS = vm.runInNewContext('(' + fs.readFileSync(path.join(ROOT, 'js/dstd/sections.js'), 'utf8').replace(/^[\s\S]*?export default\s*/, '').replace(/;\s*$/, '') + ')');
const modOfTarget = (target) => { const m = /^(section-[^/]+@main)\/([^:]+)/.exec(target); return m ? (SECTIONS[m[1]]?.rows || []).find((r) => r.kind !== 'sec' && r.rid === m[2])?.mod || '' : ''; };
const PENDING_TAG = '[시안 대기 · 셈 안 함]';
const pendingOf = (target) => MOD_APP[modOfTarget(target)] === '시안';
/* 문서 모듈 줄 판정(브라우저 안 · 홀로 섬 — S3 JUDGE·S1 judgeRatio 가 같이 씀) · 돌림 null = 모듈 규칙 밖 | { ok, pending, msg }
 * 문서 줄 {mod:'mod-…'} · 앱 줄 data-mod 같음 · 카탈로그 그림 안 [data-rid] 0 → 앱 덩이 통째가 정답(지디 판 · apply.js:101) */
function modRow(row, a, catNested, modApp) {
  if (!row || !row.mod || !a || a.dataset.mod !== row.mod || catNested) return null;
  const CTRL = 'input,select,button,textarea';
  const vis = (e) => { if (!e || getComputedStyle(e).visibility === 'hidden') return false; const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
  const desc = (e) => (e ? (e.id || String(e.className || '').split(' ')[0] || e.tagName) : '-');
  const own = [...a.querySelectorAll('.slot[data-k]')].filter((s) => s.closest('[data-rid]') === a);
  const first = (a.querySelector(':scope > .look') || a).firstElementChild;
  const nAll = a.querySelectorAll(CTRL).length, nVis = [...a.querySelectorAll(CTRL)].filter(vis).length, dimW = a.dataset.stdDim, emp = 'stdEmpty' in a.dataset || own.some((x) => 'stdEmpty' in x.dataset && !x.dataset.stdDim);
  const ids = [...a.querySelectorAll('[id]')].slice(0, 2).map((e) => e.id).join(',');
  const pending = (modApp || {})[row.mod] === '시안';
  return { ok: !!dimW || (nAll > 0 && !emp), pending, msg: `문서 모듈(${row.mod}) = 덩이 통째${pending ? ' · 시안 대기' : ''} · 앱 ${'stdWhole' in a.dataset ? '줄 통째' : '뼈대 칸'} 덩이 ${desc(first)} · 조작 ${nAll}(보임 ${nVis})${ids ? ` · id ${ids}` : ''}${dimW ? ` · 흐림(있음) «${dimW}»` : ''}${emp ? ' · stdEmpty(다리 덩이 못 찾음)' : ''}` };
}

const IGN = process.env.U403_IGNORE_NOT === '1';   // 규칙 not/endNot 걷음(양성대조 판 · 기본 끔)
/* 판정(브라우저 안) — 돌림 { moot?: 까닭 } | { ok, msg } */
const JUDGE0 = async (J, modRow, MOD_APP) => {
  const S = (await import(new URL('js/dstd/sections.js', location.href).href)).default;
  const vis = (e) => { if (!e || getComputedStyle(e).visibility === 'hidden') return false; const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
  const CTRL = 'input,select,button,textarea';
  const pr = document.querySelector('#panel-right');
  const secsVis = () => [...pr.querySelectorAll('.panel-body .prop-section[data-sec]')].filter((s) => s.getClientRects().length && getComputedStyle(s).visibility !== 'hidden');
  const kOf = (s) => s.dataset.k.split(':').pop();
  const ownSlots = (row) => [...row.querySelectorAll('.slot[data-k]')].filter((s) => s.closest('[data-rid]') === row);
  const ctlN = (el) => [...el.querySelectorAll(CTRL)].filter(vis).length;
  const desc = (e) => (e ? (e.id || String(e.className || '').split(' ')[0] || e.tagName) : '-');
  /* 카탈로그 칸 = 문서 줄을 앱 asm.sectionLook 으로 그린 것(앱 apply.js 와 같은 APP 모듈 · 같은 낱말) */
  const catRow = async (row) => {
    const ASM = await import(new URL('js/dstd/asm.js', location.href).href);
    const mods = ['_helpers', '_layout-section', '_position-section', '_panel-frame', '_section-spec', 'color-picker', '_fill-section', '_stroke-section', '_effects-section', '_appearance-section', '_typo-section', '_img-pick', 'color-var-chips', '_grid-picker'];
    const APP = Object.assign({}, ...(await Promise.all(mods.map((m) => import(new URL(`js/props/${m}.js`, location.href).href)))));
    const box = document.createElement('div'); box.innerHTML = ASM.sectionLook(APP, [row], row.end2Only ? B : undefined);   // asm.js:667 sectionLook 은 end2Only 줄에서 block 없으면 end2 지움 · 앱 apply 는 블럭 넘김(A2 485632f 로 드러남 · 지디 261230) box.querySelectorAll('.idline').forEach((e) => e.remove());
    const r = box.querySelector(`[data-rid="${CSS.escape(row.rid)}"]`) || box;
    const out = ownSlots(r).map((s) => ({ k: kOf(s), kids: s.children.length, ctl: s.querySelectorAll(CTRL).length }));
    out.nested = !!r.querySelector('[data-rid]');   // 모듈 그리개가 안 줄을 그렸나(apply.js:101 !row.querySelector('[data-rid]') 와 같은 잣대)
    return out;
  };
  const doc = S[J.doc];
  /* 문서 not/endNot(카탈로그 · 지디 261227) = 앱 asm.js notFor·endNotFor(apply onlyOk 한 블럭) · skelpd/compare.cjs 와 같은 잣대 · J.ign = 양성대조(규칙 걷음) */
  const B = J.n == null ? null : String(J.n);
  const notN = (r) => !J.ign && B != null && Array.isArray(r?.not) && r.not.includes(B);
  const endNotN = (r) => !J.ign && B != null && typeof r?.end === 'string' && Array.isArray(r?.endNot) && r.endNot.includes(B);
  if (J.kind === 'nopair') {
    const bad = secsVis().filter((s) => s.dataset.sec === J.sec && !s.dataset.stdDoc && (J.sec !== 'kind' || ctlN(s)));
    const lab = (s) => [...s.querySelectorAll('.prop-label, .prop-field-label, .labtxt')].filter(vis).map((e) => e.textContent.trim()).filter(Boolean).slice(0, 4).join('/');
    return { ok: bad.length === 0, msg: bad.length ? `탭 ${J.tab} · 문서 짝 없는 옛 몸 절 data-sec=${J.sec} ${bad.length}개 · 칸 ${bad.map(ctlN).join(',')} · 라벨 «${bad.map(lab).join(' | ')}»` : `탭 ${J.tab} · data-sec=${J.sec} 옛 몸 0(표준 ${secsVis().filter((s) => s.dataset.sec === J.sec).length})` };
  }
  if (!doc?.rows) return { moot: `sections.js 에 ${J.doc} 없음` };
  const std = secsVis().filter((s) => s.dataset.stdDoc === J.doc);
  if (J.kind === 'sec') {
    const K = /^section-(.+)@main$/.exec(J.doc)[1];
    if (!std.length) { const old = secsVis().filter((s) => s.dataset.sec === K || (K === 'layout' && s.dataset.sec === 'size'));
      return { ok: false, msg: old.length ? `표준 아님 — 앱 data-sec=${old.map((s) => s.dataset.sec).join(',')} · [data-std-doc] 없음 · .prop-std ${old.map((s) => s.querySelectorAll('.prop-std').length).join(',')} · 칸 ${old.map(ctlN).join(',')}` : `절 안 보임(${J.doc})` }; }
    const want = doc.rows.filter((r) => r.kind !== 'sec').map((r) => r.rid);
    const got = std.flatMap((s) => [...s.querySelectorAll('.prop-std [data-rid]')]).filter((r) => vis(r) && !r.parentElement.closest('[data-rid]')).map((r) => r.dataset.rid);
    const idx = got.map((r) => want.indexOf(r)), order = idx.every((v, i) => v >= 0 && (i === 0 || v > idx[i - 1]));
    const notGot = got.filter((r) => notN(doc.rows.find((x) => x.kind !== 'sec' && x.rid === r)));
    return { ok: got.length > 0 && order && !notGot.length, msg: `표준 절 · 문서 줄 [${want.join('>')}] · 앱 보이는 줄 [${got.join('>')}]${order ? '' : ' · 차례/낯선 줄'}${notGot.length ? ` · 문서 not(${B}) 인데 보임 [${notGot.join(',')}]` : ''}` };
  }
  const row = doc.rows.find((r) => r.kind !== 'sec' && r.rid === J.rid);
  if (!row) return { moot: `문서 ${J.doc} 에 줄 ${J.rid} 없음` };
  if (notN(row)) { const on = std.flatMap((s) => [...s.querySelectorAll(`.prop-std [data-rid="${CSS.escape(J.rid)}"]`)]).filter(vis);
    return { ok: !on.length, msg: `문서 not(${B}) — 줄 ${J.rid} 없어야 · 실제 ${on.length ? '보임' : '없음'}` }; }
  if (!std.length) return { ok: false, msg: `절 ${J.doc} 표준 아님([data-std-doc] 보이는 절 0 · 앱 절 ${secsVis().map((s) => s.dataset.sec).join(',')})` };
  const cat = await catRow(row);
  const ar = std.flatMap((s) => [...s.querySelectorAll(`.prop-std [data-rid="${CSS.escape(J.rid)}"]`)]);
  const a = ar.find(vis);
  if (!a) return { ok: false, msg: ar.length ? `줄 ${J.rid} 안 보임` : `줄 ${J.rid} 없음(다리 skip)` };
  const first = (a.querySelector(':scope > .look') || a).firstElementChild;
  if ('stdKeepOld' in a.dataset) return { ok: false, msg: `옛 몸 줄(keepOld) — 줄 자리에 옛 덩이 ${desc(first)}` };
  /* 문서 모듈 줄(sections.js {mod:'mod-…'} · 칸 값 0) = 앱 덩이 통째가 정답(지디 판 · apply.js:101 앱 줄 data-mod + 그리개 0 → 다리 덩이 통째) · 칸 0-0 = 그리개 0 뼈대 칸이라 칸·비율 대조 밖 · 뼈대 칸에 다리 덩이가 든 꼴도 같은 일 */
  const mr = modRow(row, a, cat.nested, MOD_APP); if (mr) return mr;
  const eN = endNotN(row), endLive = (s) => !!s && s.children.length > 0 && ctlN(s) > 0;   // endNot 빨강 = 끝 칸 산 채(compare.cjs vis·ctl·!empty)
  const catKeys = cat.filter((c) => c.kids && !(eN && c.k === 'end')).map((c) => c.k);
  if (J.kind === 'row') {
    if (row.mod) return { moot: `문서 줄 ${J.rid} = 모듈(${row.mod}) · 칸 비율 대조 밖` };
    if ('stdWhole' in a.dataset) return { ok: false, msg: `줄 통째 앱 덩이(비율 잃음) — 문서 칸 [${catKeys.join(',')}] → 앱 덩이 ${desc(first)}` };
    const got = ownSlots(a).filter((s) => s.children.length).map(kOf);
    const endBad = eN && endLive(ownSlots(a).find((x) => kOf(x) === 'end'));
    return { ok: catKeys.every((k) => got.includes(k)) && !endBad, msg: `문서 칸 [${catKeys.join(',')}] · 앱 칸 [${got.join(',')}]${eN ? ` · 문서 endNot(${B}) — 끝 칸 ${endBad ? '산 채 그림' : '없음'}` : ''}` };
  }
  /* kind slot */
  if (eN && J.k === 'end') { const e = ownSlots(a).find((x) => kOf(x) === 'end'); return { ok: !endLive(e), msg: `문서 endNot(${B}) — 끝 칸 없어야 · 실제 ${endLive(e) ? `산 채 그림 · id ${[...e.querySelectorAll('[id]')].slice(0, 2).map((x) => x.id).join(',')}` : e ? '빈/조작 0' : '없음'}` }; }
  const c = cat.find((x) => x.k === J.k);
  if (!c || !c.kids) return { moot: `문서 줄 ${J.rid} 카탈로그 칸 ${J.k} ${c ? '빈칸' : '없음'}` };
  if ('stdWhole' in a.dataset) return { ok: false, msg: `칸 ${J.k} 없음 — 줄 통째 앱 덩이 ${desc(first)}${'stdEmpty' in a.dataset ? ' · stdEmpty' : ''}` };
  const s = ownSlots(a).find((x) => kOf(x) === J.k);
  const noEnd = (k) => !(eN && k === 'end');   // endNot = 앱이 끝 칸 안 그림 → 차례 대조에서 뺌
  const order = ownSlots(a).map(kOf).filter(noEnd).join(',') === cat.map((x) => x.k).filter(noEnd).join(',');
  if (!s) return { ok: false, msg: `칸 ${J.k} 없음 · 앱 칸 [${ownSlots(a).map(kOf).join(',')}]` };
  if (s.dataset.stdDim) return { ok: order, msg: `칸 ${J.k} 흐림(있음) «${s.dataset.stdDim}»${order ? '' : ' · 칸 차례 다름'}` };
  if ('stdEmpty' in s.dataset) return { ok: false, msg: `칸 ${J.k} 다리 칸 못 찾음(stdEmpty · 흐림 아님) · 문서 칸 조작 ${c.ctl}` };
  if (!vis(s)) return { ok: false, msg: `칸 ${J.k} 안 보임` };
  if (!s.children.length) return { ok: false, msg: `칸 ${J.k} 다리 skip 으로 비움` };
  if (c.ctl && !ctlN(s)) return { ok: false, msg: `칸 ${J.k} 조작 0(문서 칸 조작 ${c.ctl})` };
  return { ok: order, msg: `칸 ${J.k} 있음 · 조작 ${ctlN(s)} · id ${[...s.querySelectorAll('[id]')].slice(0, 2).map((e) => e.id).join(',')}${order ? '' : ' · 칸 차례 다름'}` };
};

/* page.evaluate 로 넘길 판정 = JUDGE0 + modRow·MOD_APP 를 글로 묶음(브라우저엔 바깥 이름 안 감) */
const JUDGE = new Function('J', `return (${JUDGE0})(J, ${modRow}, ${JSON.stringify(MOD_APP)});`);

/* 자리 target → 판정 꼴 */
function judgeOf(kind, target) {
  let m;
  if ((m = /^app:(design|component)\/(.+)$/.exec(target))) return { kind: 'nopair', tab: m[1], sec: m[2] };
  if ((m = /^(section-[^/]+@main)\/([^:]+):(.+)$/.exec(target))) return { kind: 'slot', tab: 'design', doc: m[1], rid: m[2], k: m[3] };
  if ((m = /^(section-[^/]+@main)\/([^:]+)$/.exec(target))) return { kind: 'row', tab: 'design', doc: m[1], rid: m[2] };
  if ((m = /^(section-[^/]+@main)$/.exec(target))) return { kind: 'sec', tab: 'design', doc: m[1] };
  throw new Error('모르는 target ' + target);
}

/* 블럭마다 판정 · expect.soft(블럭 id · 기대 · 실제) · 돌림 = [{n, ok, msg}] */
/* e5 = { 블럭: '판 · 까닭' } — e5 장부(CT-SKEL-NARROW · blk60)가 «닫힘(까닭)·일부러 둠·깃발 대기» 로 판 낸 틈 = 그 블럭은 «틈 그대로»(r.ok false)를 잼(회귀 막이 · 셈 안 숨김 · 고쳐지면 빨 = 장부 다시) · 지디 261227 ③ */
async function judgeBlocks(page, test, J, blocks, expectGreen = true, e5 = {}) {
  const errs = await boot(page);
  const res = [];
  for (const n of blocks) {
    let r;
    try {
      const t = await openBlock(page, n);
      const tb = await tab(page, J.tab);
      if (!tb) r = J.kind === 'nopair' ? { ok: true, msg: `탭 ${J.tab} 없음/막힘 → 그 탭 절 0` } : { ok: false, msg: `탭 ${J.tab} 못 고름` };
      else {
        const uf = J.doc ? await unfoldDoc(page, J.doc) : [];   // 접힌 절 = 펴고 잼(접힘 = 있음 판 · 편 뒤 줄 없으면 빨강 그대로)
        r = await page.evaluate(JUDGE, { ...J, n, ign: IGN });
        if (uf.length && r.msg) r.msg += ` · 접힘 폄 ${uf.join(',')}`;
      }
      r.target = t;
    } catch (e) { r = { err: String(e.message).split('\n')[0].slice(0, 200) }; }
    res.push({ n, ...r });
    if (r.err) expect.soft(r.err, `블럭 ${n} 장면 실패(빨강 아님)`).toBeUndefined();
    else if (r.moot) test.info().annotations.push({ type: '잴 것 없음', description: `${n}: ${r.moot}` });
    if (r.pending) test.info().annotations.push({ type: 'pending-design', description: `${n}: ${r.msg}` });   // 시안 모듈이 가른 판정 = 닫힘으로 안 셈
    else if (e5[n]) { test.info().annotations.push({ type: 'e5-판', description: `${n}: ${e5[n]}` }); expect.soft(r.ok, `블럭 ${n}(${r.target}) · e5 판 «${e5[n]}» = 틈 그대로여야 · 실제 = ${r.msg || '문서대로(틈 닫힘 → 장부 다시)'}`).toBe(false); }
    else expect.soft(r.ok, `블럭 ${n}(${r.target}) · 기대 = ${J.kind === 'nopair' ? '문서 짝 없는 옛 몸 절 0' : `${J.doc}${J.rid ? '/' + J.rid : ''}${J.k ? ':' + J.k : ''} 문서대로`} · 실제 = ${r.msg}`).toBe(expectGreen);
  }
  console.log(`[u403-s3] ${test.info().title} :: ${res.map((r) => `${r.n}=${r.err ? 'ERR ' + r.err : r.moot ? 'MOOT ' + r.moot : (r.ok ? '초' : '빨') + ' ' + r.msg}`).join(' || ')}`);
  expect.soft(errs.filter((e) => !/ResizeObserver/.test(e)), 'pageerror 0').toEqual([]);
  return res;
}

/* 양성대조(not) — 규칙 걷으면(ign) not 블럭 자리가 뒤집혀야 · 근거: G2(960b4ee92) 01 gap «줄 gap 없음(다리 skip)» + sections.js layout gap.not ∋ 01 */
function defineNotControl(test, n = '01', target = 'section-layout@main/gap:0-0') {
  const J = judgeOf('칸 빠짐', target);
  test(`양성대조 not · ${n} ${target} · 규칙 지킴 = 초록(문서 not)`, async ({ page }) => {
    test.setTimeout(120000);
    const errs = await boot(page); await openBlock(page, n); expect(await tab(page, J.tab), '탭').toBeTruthy();
    const r = await page.evaluate(JUDGE, { ...J, n });
    expect(r.ok, `블럭 ${n} · 실제 = ${r.msg}`).toBe(true);
    expect(r.msg, '판정 = 문서 not 이 가름').toContain(`문서 not(${n})`);
    expect(errs.filter((e) => !/ResizeObserver/.test(e)), 'pageerror 0').toEqual([]);
  });
  test(`양성대조 not · ${n} ${target} · 규칙 걷음 = 빨강이어야`, async ({ page }) => {
    test.setTimeout(120000);
    const errs = await boot(page); await openBlock(page, n); expect(await tab(page, J.tab), '탭').toBeTruthy();
    expect(errs.filter((e) => !/ResizeObserver/.test(e)), 'pageerror 0(test.fail 앞 · 다른 까닭 빨강 막음)').toEqual([]);
    const r = await page.evaluate(JUDGE, { ...J, n, ign: true });
    test.fail(true, 'not 걷으면 문서 줄 있어야로 잼 → 앱(01 gap 안 그림)과 달라 빨강');
    expect(r.ok, `블럭 ${n} · 규칙 걷음 · 실제 = ${r.msg}`).toBe(true);
  });
}

/* 모듈 줄(감사 U403-404 01 indiv-pad:0-0 · U403-405 14 effects:0-0) — ① 앱 덩이 통째 = 초록 + 판정 글 «문서 모듈(» ② 양성대조: 같은 줄에서 앱 data-mod 를 걷어(모듈 아닌 줄 꼴 · 줄 통째 그대로) 옛 길로 재면 빨강이어야 */
function defineModControl(test, spot, n, target) {
  const J = judgeOf('칸 빠짐', target);
  const pre = async (page) => { const errs = await boot(page); await openBlock(page, n); expect(await tab(page, J.tab), '탭').toBeTruthy(); await unfoldDoc(page, J.doc); return errs.filter((e) => !/ResizeObserver/.test(e)); };
  const pend = pendingOf(target);   // 모듈 meta app = 시안 → 재되 닫힘으로 안 셈
  test(`${pend ? PENDING_TAG + ' ' : ''}${spot} 모듈 줄 · ${n} ${target} · 앱 덩이 통째 = 초록(문서 모듈)`, async ({ page }) => {
    test.setTimeout(120000);
    if (pend) test.info().annotations.push({ type: 'pending-design', description: `${spot} ${modOfTarget(target)} 시안 미확정` });
    const errs = await pre(page);
    const r = await page.evaluate(JUDGE, { ...J, n });
    expect(r.moot, '잴 것 없음 아님').toBeUndefined();
    expect(r.msg, '판정 = 문서 모듈 규칙이 가름').toContain('문서 모듈(');
    expect(!!r.pending, '시안 대기 표지 = 모듈 meta app «시안»').toBe(pend);
    expect(r.ok, `블럭 ${n} · 실제 = ${r.msg}`).toBe(true);
    expect(errs, 'pageerror 0').toEqual([]);
  });
  test(`양성대조 모듈 · ${n} ${target} · data-mod 걷은 줄(모듈 아님 꼴) 통째 = 빨강이어야`, async ({ page }) => {
    test.setTimeout(120000);
    const errs = await pre(page);
    expect(errs, 'pageerror 0(test.fail 앞 · 다른 까닭 빨강 막음)').toEqual([]);
    const sh = await page.evaluate(({ doc, rid }) => { const a = [...document.querySelectorAll(`#panel-right .prop-section[data-std-doc="${doc}"] .prop-std [data-rid="${CSS.escape(rid)}"]`)].find((e) => e.getClientRects().length); if (!a) return null; const had = a.dataset.mod || ''; delete a.dataset.mod; return { had, whole: 'stdWhole' in a.dataset }; }, J);
    expect(sh?.had, '전제 = 앱 줄에 data-mod 있었음').toBeTruthy();
    expect(sh.whole, '전제 = 줄 통째 앱 덩이 꼴(apply.js stdWhole)').toBe(true);
    const r = await page.evaluate(JUDGE, { ...J, n });
    expect(r.moot, '전제 = 옛 길이 잼(잴 것 없음 아님)').toBeUndefined();
    expect(r.msg, '전제 = 모듈 규칙 안 탐').not.toContain('문서 모듈(');
    test.fail(true, '모듈 표지 없으면 칸 0-0 대조 → 줄 통째 앱 덩이 = 빨강');
    expect(r.ok, `블럭 ${n} · data-mod 걷음 · 실제 = ${r.msg}`).toBe(true);
  });
}

/* 자리 표 → test 들 · NEG = { target: [블럭…] } 음성 대조(초록이어야) */
function defineSpots(test, SPOTS, NEG = {}) {
  test.use({ viewport: { width: 1600, height: 1400 } });
  for (const s of SPOTS) {
    const J = judgeOf(s.kind, s.target);
    const blocks = pickBlocks(s.fix);
    test(`${pendingOf(s.target) ? PENDING_TAG + ' ' : ''}${s.spot} ${s.kind} ${s.target}${s.root === '다' ? ' [M0 전 빨강=예상]' : ''}`, async ({ page }) => {
      if (s.root === '다') test.fail();
      test.setTimeout(60000 + blocks.length * 30000);
      await judgeBlocks(page, test, J, blocks, true, s.e5 || {});
    });
  }
  for (const [target, blocks] of Object.entries(NEG)) {
    const kind = SPOTS.find((s) => s.target === target)?.kind || '';
    test(`${pendingOf(target) ? PENDING_TAG + ' ' : ''}음성 ${kind} ${target} · ${blocks.join(',')}`, async ({ page }) => {
      test.setTimeout(60000 + blocks.length * 30000);
      await judgeBlocks(page, test, judgeOf(kind, target), blocks);
    });
  }
}

module.exports = { defineSpots, defineNotControl, defineModControl, pickBlocks, judgeOf, openBlock, JUDGE, boot, tab, unfoldDoc, IGN, modRow, MOD_APP, modOfTarget, pendingOf, PENDING_TAG };
