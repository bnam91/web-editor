/* «앱 지금» 덤프 — 시범 앱(기본 ~/.gd-work/ds-dstd-int)을 헤드리스로 띄워 블럭을 넣고 고른 뒤 Design·Component 탭 패널 HTML 을 절마다 떠서 app-dump/<블럭>.json 에 씀(디자인 탭 «앱 지금» 열이 srcdoc 으로 그림)
 * node tools/app-dump.cjs [블럭…|all]   (기본 09) · APP_ROOT=<앱 체크아웃> 로 바꿔 낌 · 앱 파일 손 0(하네스 route 로 읽기만) · 8910 화면 일이라 DOM 문 안에서 돌릴 것
 * 넣는 법 = 앱 tests/dom/check-census.dom.spec.js STATES 표(글로 읽어 vm 으로 값만 · spec 을 돌리지 않음) · SPECIAL·표에 없는 블럭 = 건너뜀(이유 찍음)
 * css = 첫 블럭 화면 규칙을 app-dump/app.css 하나로 · 블럭 화면 규칙이 그것과 다르면 그 블럭 json 에 css 를 따로 박음
 * app-dump/index.json = 폴더의 <블럭>.json 목록(디자인 탭이 판 열을 켜는 자) · 돌 때마다 폴더에서 다시 씀 · node tools/app-dump.cjs --index = 목록만 · ⛔가지(워커)는 index.json 을 커밋하지 않음(합칠 때 대성이 --index)
 * 다시 뜨기 = 앱 head 가 바뀌면 이 줄 한 번(sha·뜬 시각이 json 머리에 남음) */
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const { execFileSync } = require('child_process');
const APP = process.env.APP_ROOT || path.join(process.env.HOME, '.gd-work/ds-dstd-int');
const OUT = process.env.SKEL_SP+'/dump';
const src = fs.readFileSync(path.join(APP, 'tests/dom/check-census.dom.spec.js'), 'utf8');
const grabConst = (name) => { const m = src.match(new RegExp(`^const ${name} = ([\\s\\S]*?);\\n`, 'm')); if (!m) throw new Error(`check-census ${name} 못 읽음`); return m[1]; };
const STATES = vm.runInNewContext(`const ICON_SVG = ${grabConst('ICON_SVG')}; ${grabConst('STATES')}`);
const RECIPE = Object.fromEntries(STATES.filter((s) => s[2] !== 'SPECIAL').map(([n, , add, cls]) => [n, { add, cls }]));
const want = process.argv.slice(2);
const writeIndex = () => { const blocks = fs.readdirSync(OUT).filter((f) => f.endsWith('.json') && f !== 'index.json').map((f) => f.slice(0, -5)).sort(); fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify({ note: 'tools/app-dump.cjs 가 씀(폴더 목록) · 손으로 고치지 마', blocks }) + '\n'); return blocks.length; };
if (want[0] === '--index') { console.log(`app-dump/index.json · 블럭 ${writeIndex()}`); process.exit(0); }
const D = JSON.parse(fs.readFileSync(path.join(process.env.SKEL_CAT, 'design-tab.json'), 'utf8'));
const BLKS = want[0] === 'all' ? D.blocks.map((b) => b.n) : (want.length ? want : ['09']);
/* 장면 블럭(STATES 에 SPECIAL 이거나 없음) — 앱 제 손(클릭 사건·앱 함수)만 · 장면 뒤 window.__adT = 고른 대상(없으면 null) · 70~75 = check-census runState 장면 옮김 · 대성 261226 */
const CLICK = (e) => `(()=>{const el=${e};if(!el)return false;el.scrollIntoView({block:'center',inline:'center'});const b=el.getBoundingClientRect();const o={bubbles:true,cancelable:true,view:window,button:0,clientX:b.left+b.width/2,clientY:b.top+b.height/2};el.dispatchEvent(new MouseEvent('mousedown',o));el.dispatchEvent(new MouseEvent('mouseup',o));el.dispatchEvent(new MouseEvent('click',o));return true;})()`;
const click = async (page, e) => { if (!(await page.evaluate((x) => (0, eval)(x), CLICK(e)))) throw new Error('누를 것 없음 ' + e); };
const fresh = (cls) => `[...document.querySelectorAll('#canvas .${cls}')].filter((e) => !window.__adBefore.has(e))`;
const mark = (page) => page.evaluate(() => { window.__adBefore = new Set(document.querySelectorAll('*')); });
const waitNew = (page, cls) => page.waitForFunction((e) => (0, eval)(e).length > 0, fresh(cls), { timeout: 30000 });
const SVG2 = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="5" height="10" fill="#ff0000"/><rect x="5" width="5" height="10" fill="#0000ff"/></svg>';
const SCENE = {
  '69m': async (page) => { await mark(page); await page.evaluate((v) => window.addVectorBlock(v), SVG2); await waitNew(page, 'vector-block'); await page.evaluate((e) => { window.__adT = (0, eval)(e).pop(); window.deselectAll?.(); }, fresh('vector-block')); await click(page, 'window.__adT'); },
  '70': async (page) => { await mark(page); await page.evaluate(() => window.addSection()); await waitNew(page, 'section-block'); await page.evaluate((e) => { window.__adT = (0, eval)(e).pop(); window.deselectAll?.(); }, fresh('section-block')); await click(page, "window.__adT.querySelector('.section-label')"); },
  '71': async (page) => { await mark(page); await page.evaluate(() => window.addSection()); await waitNew(page, 'section-block'); await page.evaluate((e) => { window.__adT = (0, eval)(e).pop(); window.deselectAll?.(); }, fresh('section-block')); await click(page, 'window.__adT'); },
  '72': async (page) => { await page.evaluate(() => window.addSection()); await mark(page); await page.evaluate(() => { window.addTextBlock('h2'); window.addTextBlock('body'); }); await waitNew(page, 'text-block');
    await page.evaluate((e) => { const t = (0, eval)(e); window.__adT = null; window.__adA = t[0]; window.__adB = t[t.length - 1]; window.deselectAll?.(); }, fresh('text-block')); await click(page, 'window.__adA');
    const p = await page.evaluate(() => { const b = window.__adB.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }); await page.keyboard.down('Shift'); await page.mouse.click(p[0], p[1]); await page.keyboard.up('Shift'); },
  '73': async (page) => { await mark(page); await page.evaluate(() => window.addSection()); await waitNew(page, 'section-block');
    await page.evaluate((e) => { window.__adS = (0, eval)(e).pop(); window.deselectAll?.(); window.toggleCountStickerMode(); }, fresh('section-block')); await mark(page);
    await page.waitForFunction(() => new Promise((res) => { const s = window.__adS; s.scrollIntoView({ block: 'center' }); const a = JSON.stringify(s.getBoundingClientRect()); requestAnimationFrame(() => requestAnimationFrame(() => res(a === JSON.stringify(s.getBoundingClientRect())))); }), null, { timeout: 30000 });
    const sp = await page.evaluate(() => { const s = window.__adS, b = s.getBoundingClientRect(); for (let y = b.top + 12; y < b.bottom - 12; y += 6) for (let x = b.left + 12; x < b.right - 12; x += 6) { const h = document.elementFromPoint(x, y); if (h && s.contains(h) && !h.closest('.sticker-block, .text-block, .asset-block, .frame-block, .shape-block')) return [x, y]; } return null; });
    if (!sp) throw new Error('73: 새 섹션에 빈 점 없음');
    const pre = await page.evaluate((p) => { const h = document.elementFromPoint(p[0], p[1]); return { mode: typeof _cntMode !== 'undefined' ? _cntMode : 'undef', body: document.body.className, hit: h ? (h.id || h.className || h.tagName) : null, inWrap: !!h?.closest('#canvas-wrap'), stk: document.querySelectorAll('.sticker-block').length }; }, sp);
    console.log('73 진단 앞', JSON.stringify(sp), JSON.stringify(pre));
    await page.mouse.click(sp[0], sp[1]);
    await page.waitForTimeout(600);
    /* 진짜 누름이 안 찍히면(캔버스 click 이 도구 손에 안 닿음 · 진단 261226) = 앱 제 함수 _cntStamp(전역 · count-sticker-tool.js:481) 를 같은 점·같은 대상으로 */
    await page.evaluate((p) => { if (![...document.querySelectorAll('.sticker-block')].some((e) => !window.__adBefore.has(e))) _cntStamp({ clientX: p[0], clientY: p[1], target: document.elementFromPoint(p[0], p[1]) }); }, sp);
    console.log('73 진단 뒤', JSON.stringify(await page.evaluate(() => ({ mode: typeof _cntMode !== 'undefined' ? _cntMode : 'undef', stk: document.querySelectorAll('.sticker-block').length, fresh: [...document.querySelectorAll('.sticker-block')].filter((e) => !window.__adBefore.has(e)).length }))));
    await page.waitForFunction(() => [...document.querySelectorAll('.sticker-block')].some((e) => !window.__adBefore.has(e)), null, { timeout: 30000 });
    await page.evaluate(() => { if (typeof _cntMode !== 'undefined' && _cntMode) exitCountStickerMode(); window.__adT = [...document.querySelectorAll('.sticker-block')].filter((e) => !window.__adBefore.has(e)).pop(); window.deselectAll?.(); }); await click(page, 'window.__adT'); },
  '74': async (page) => { await mark(page); await page.evaluate(() => window.addYoutubeThumbSection()); await waitNew(page, 'section-block'); await page.evaluate((e) => { window.__adT = (0, eval)(e).pop(); window.deselectAll?.(); }, fresh('section-block')); await click(page, "window.__adT.querySelector('.section-label')"); },
  '75': async (page) => { await page.evaluate(() => { window.__adT = null; window.deselectAll?.(); }); },
  '82': async (page) => { await mark(page); await page.evaluate(() => window.addFrameGrid()); await waitNew(page, 'frame-block'); await page.evaluate((e) => { window.__adT = (0, eval)(e).find((f) => !f.dataset.gridCell); window.deselectAll?.(); }, fresh('frame-block')); await click(page, 'window.__adT'); },
  '83': async (page) => { await mark(page); await page.evaluate(() => window.addFrameGrid()); await waitNew(page, 'frame-block'); await page.evaluate(() => window.deselectAll?.()); await page.evaluate((e) => { window.__adT = (0, eval)(e).find((f) => f.dataset.gridCell === 'true'); }, fresh('frame-block')); await click(page, 'window.__adT'); },
  'x:showAnnotationProperties': async (page) => { await page.evaluate(() => { window.__adT = window.makeAnnotationBlock({ points: [{ x: 80, y: 80 }, { x: 260, y: 160 }], text: '텍스트', labelRadius: 0 }); document.querySelector('#canvas .section-block:last-of-type')?.appendChild(window.__adT); window.bindAnnotationSelect?.(window.__adT); window.deselectAll?.(); }); await click(page, "window.__adT.querySelector('.annot-label')"); },
  'x:showRowProperties': async (page) => { await mark(page); await page.evaluate(() => window.addPresetRow('img1')); await waitNew(page, 'col'); await page.evaluate((e) => { const c = (0, eval)(e).pop(); window.__adT = c.closest('.row'); window.__adC = c; window.deselectAll?.(); }, fresh('col')); await click(page, 'window.__adC'); },
  'x:showTableCellProperties': async (page) => { await mark(page); await page.evaluate(() => window.addTableBlock()); await waitNew(page, 'table-block'); await page.evaluate((e) => { window.__adT = (0, eval)(e).pop(); window.deselectAll?.(); }, fresh('table-block')); await click(page, 'window.__adT');
    await page.evaluate(() => { const b = window.__adT, r = b.querySelector('tbody tr') ? [...b.querySelectorAll('tbody tr')].findIndex((tr) => !tr.closest('thead')) : 0; window.tblSelectRect(b, Math.max(0, r), 0, Math.max(0, r), 0); window.openPanelForBlock(b); }); },
};
/* 별칭 = 같은 앱 패널(같은 장면) → 다시 재지 않고 그 덤프를 그대로 베끼며 alias 로 밝힘(열 머리 «= 82 덤프») */
const ALIAS = { ng: '82', ngc: '83' };
const skip = BLKS.filter((n) => !RECIPE[n] && !SCENE[n] && !ALIAS[n]);
const todo = BLKS.filter((n) => RECIPE[n] || SCENE[n]);
const aliases = BLKS.filter((n) => ALIAS[n]);
process.env.GD1001_ROOT = APP;
const { chromium } = require(path.join(APP, 'node_modules/playwright'));
const { bootApp } = require(path.join(APP, 'tests/dom/_root-harness.js'));
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120)))));
const FEATSRC = fs.readFileSync(process.env.SKEL_SP+'/feat.js', 'utf8');
/* 규칙 숨김 절(hideEmptySecs data-std-hid)도 덤프 — 셈에 남김(지디 «닫힘 잃음 0») · 그 절 줄은 vis false · U403_DROP_RULEHID=1 = 옛 꼴(절 빠짐 · 양성 대조) */
const KEEP_RULEHID = process.env.U403_DROP_RULEHID !== '1';
const grab = ([f, keepHid]) => { const F = (0, eval)(f); return [...document.querySelectorAll('#panel-right .panel-body .prop-section[data-sec]')].filter((s) => (s.getClientRects().length && getComputedStyle(s).visibility !== 'hidden') || (keepHid && !!s.closest('[data-std-hid]'))).map((s) => ({ sec: s.dataset.sec, unfolded: 'dumpUnfolded' in s.dataset, ruleHid: !!s.closest('[data-std-hid]'), html: s.outerHTML, feat: F(s, 'app') })); };
/* css = 화면 규칙 그대로 · @import 는 가져온 규칙을 펼쳐 넣음(글로 두면 덤프 자리에서 상대 주소 404 · 규칙도 빠짐) */
/* 처음 접힌 절 = 펴고 잼(지디 261227 · «접힘이면 통과» 금지) — 절 머리(몸 밖)의 접기 단추 aria-expanded=false 를 누름 · 편 절은 data-dump-unfolded 로 표 */
const unfold = (page) => process.env.UNFOLD === '0' ? 0 : page.evaluate(() => {   /* UNFOLD=0 = 양성대조용(옛 꼴 · 접힌 채 잼) */ let n = 0; for (const s of document.querySelectorAll('#panel-right .panel-body .prop-section[data-sec]')) { if (!s.getClientRects().length) continue;
  for (const b of s.querySelectorAll('[data-fold-for][aria-expanded="false"], #blk-tpl-toggle[aria-expanded="false"]')) { if (b.closest('.prop-sec-body') || b.closest('.prop-section') !== s) continue; b.click(); s.dataset.dumpUnfolded = ''; n++; } } return n; });
const cssNow = (page) => page.evaluate(() => { const flat = (sh) => { try { return [...sh.cssRules].map((r) => (r instanceof CSSImportRule ? (r.styleSheet ? flat(r.styleSheet) : '') : r.cssText)).join('\n'); } catch { return ''; } }; return [...document.styleSheets].map(flat).join('\n'); });

/* 탭 단추 = 보이고 안 막혔을 때만 · 이미 고른 탭은 안 누름(다시 그리면 칸 id 번호만 바뀜) · 돌림 = 그 탭이 골려 있나(막힌 Component 탭 = false = 빈 덤프) */
const tab = (page, t) => page.evaluate((x) => { const b = document.querySelector(`#panel-right .prop-panel-tabs [data-rp-tab="${x}"]`); if (!b || b.disabled || !b.getClientRects().length) return false; if (b.getAttribute('aria-selected') !== 'true') b.click(); return b.getAttribute('aria-selected') === 'true'; }, t);
const stable = (page) => page.waitForFunction(() => new Promise((res) => requestAnimationFrame(() => { const a = document.getElementById('panel-right').innerHTML; requestAnimationFrame(() => res(a === document.getElementById('panel-right').innerHTML)); })), null, { timeout: 30000 });
/* «효과 있는 판» 장면(대성 261227 ① · 탑): U403_FX=<종류>(예 reflect) 면 덤프 전 보이는 #<P>-fx-add 고르개로 효과 하나 넣음(앱 배선 그대로 change) — 없는 종류면 첫 항목 · 끔 = 옛 덤프 그대로 · head.fx 에 찍음 */
const FX = process.env.U403_FX || '';
async function addFx(page) {
  if (!FX) return null;
  await tab(page, 'design'); await settle(page); if (await unfold(page)) await settle(page);
  const r = await page.evaluate((want) => { const s = [...document.querySelectorAll('#panel-right select[id$="-fx-add"]')].find((e) => e.getClientRects().length && !e.disabled); if (!s) return null;
    const v = [...s.options].map((o) => o.value).filter(Boolean); const pick = v.includes(want) ? want : v[0]; if (!pick) return `${s.id}=항목 없음`; s.value = pick; s.dispatchEvent(new Event('change', { bubbles: true })); return `${s.id}=${pick}`; }, FX);
  if (r) { await settle(page); await stable(page); }
  return r;
}
async function dumpScene(page, n) {
  await page.evaluate(() => { Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = true; }); });
  await page.evaluate(() => { if (typeof _cntMode !== 'undefined' && _cntMode) exitCountStickerMode(); document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.(); });
  if (n !== '70' && n !== '71' && n !== '73' && n !== '74' && n !== '75') await page.evaluate(async () => { await window.addSection(); window.selectSection([...document.querySelectorAll('#canvas .section-block')].pop()); });
  await SCENE[n](page); await settle(page); await stable(page);
  const head = await page.evaluate(() => { const t = window.__adT; return { sels: (window.__u5SELS || []).filter((s) => { try { const q = s.split('|')[1]; const P = document.getElementById('panel-right'); return !!t?.matches(q) || (/^\[data-dstd-panel/.test(q) && !!(P?.matches(q) || P?.querySelector(q))); } catch { return false; } }), fam: t ? window.dstdApply?.famOf?.(t) : undefined, family: { ...window.dstdApply?.FAMILY }, label: document.querySelector('#panel-right .prop-block-label')?.textContent.trim().replace(/\s+/g, ' ').slice(0, 80) }; });
  { const fx = await addFx(page); if (fx) head.fx = fx; }
  await tab(page, 'design'); await settle(page); if (await unfold(page)) await settle(page);
  const design = await page.evaluate(grab, [FEATSRC, KEEP_RULEHID]);
  const hasComp = await tab(page, 'component'); await settle(page); if (hasComp && await unfold(page)) await settle(page);
  const component = hasComp ? await page.evaluate(grab, [FEATSRC, KEEP_RULEHID]) : [];
  return { head, design, component, css: await cssNow(page), scene: 'app' };
}
async function dumpOne(page, n) {
  if (SCENE[n]) return dumpScene(page, n);
  const { add, cls } = RECIPE[n];
  await page.evaluate(() => { Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = true; }); });
  await page.evaluate(async () => { document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.(); await window.addSection(); window.selectSection([...document.querySelectorAll('#canvas .section-block')].pop()); window.__adBefore = new Set(document.querySelectorAll('*')); });
  await page.evaluate((a) => (0, eval)(a), add); await settle(page);
  await page.waitForFunction((c) => [...document.querySelectorAll(`#canvas .${c}`)].some((e) => !window.__adBefore.has(e)), cls, { timeout: 30000 });
  await page.evaluate((c) => window.openPanelForBlock([...document.querySelectorAll(`#canvas .${c}`)].find((e) => !window.__adBefore.has(e))), cls); await settle(page);
  const head = await page.evaluate((c) => { const t = [...document.querySelectorAll(`#canvas .${c}`)].find((e) => !window.__adBefore.has(e));
    return { sels: (window.__u5SELS || []).filter((s) => { try { const q = s.split('|')[1]; const P = document.getElementById('panel-right'); return !!t?.matches(q) || (/^\[data-dstd-panel/.test(q) && !!(P?.matches(q) || P?.querySelector(q))); } catch { return false; } }), fam: window.dstdApply?.famOf?.(t), family: { ...window.dstdApply?.FAMILY }, label: document.querySelector('#panel-right .prop-block-label')?.textContent.trim().replace(/\s+/g, ' ').slice(0, 80) }; }, cls);
  { const fx = await addFx(page); if (fx) head.fx = fx; }
  await tab(page, 'design'); await settle(page); if (await unfold(page)) await settle(page);
  const design = await page.evaluate(grab, [FEATSRC, KEEP_RULEHID]);
  const hasComp = await tab(page, 'component'); await settle(page); if (hasComp && await unfold(page)) await settle(page);
  const component = hasComp ? await page.evaluate(grab, [FEATSRC, KEEP_RULEHID]) : [];
  return { head, design, component, css: await cssNow(page) };
}

let SELS = [];
(async () => {
  /* 앱 package.json 에 type module 없음 → js/dstd 사본 + {"type":"module"} 에서 import(e5 첫 판 «Cannot use import statement» 261227) */
  const ESM = path.join(process.env.SKEL_SP || OUT, 'dstd-esm'); fs.cpSync(path.join(APP, 'js/dstd'), path.join(ESM, 'js/dstd'), { recursive: true }); fs.writeFileSync(path.join(ESM, 'package.json'), '{"type":"module"}');
  const { BRIDGE } = await import(require('url').pathToFileURL(path.join(ESM, 'js/dstd/bridge.js')).href);
  SELS = Object.entries(BRIDGE).flatMap(([f, b]) => (b.byBlock || []).filter((e) => e.sel).map((e) => f + '|' + e.sel));
  const sha = execFileSync('git', ['-C', APP, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
  const dirty = execFileSync('git', ['-C', APP, 'status', '--porcelain', '--untracked-files=no'], { encoding: 'utf8' }).trim() ? ' · 커밋 안 된 고침 있음' : '';
  fs.mkdirSync(OUT, { recursive: true });
  for (const n of skip) console.log(`건너뜀 ${n} · 넣는 법 없음(check-census STATES 에 없음 또는 SPECIAL)`);
  let base = null, bad = 0;
  const G = 8;
  for (let k = 0; k < todo.length; k += G) {
    const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 1600, height: 1400 } });
    const errs = await bootApp(page); await page.waitForTimeout(1500);
    await page.evaluate((L) => { window.__u5SELS = L; }, SELS);   /* e5: 다리 byBlock 선택자 «묶음|sel» — apply.js pick 과 같은 matches */
    for (const n of todo.slice(k, k + G)) {
      try {
        const r = await dumpOne(page, n);
        if (!r.design.length) throw new Error('Design 탭 빈 덤프');
        if (base === null) { base = r.css; fs.writeFileSync(path.join(OUT, 'app.css'), base); }
        const out = { note: 'tools/app-dump.cjs 가 씀 · 손으로 고치지 마', block: n, app: path.basename(APP), sha: sha + dirty, at: new Date().toISOString(), add: RECIPE[n]?.add || `scene ${n}`, ...(r.scene ? { scene: r.scene } : {}), ...r.head, design: r.design, component: r.component, ...(r.css === base ? { cssRef: 'app.css' } : { css: r.css }), pageerrors: errs.slice(0, 5) };
        fs.writeFileSync(path.join(OUT, `${n}.json`), JSON.stringify(out) + '\n');
        console.log(`app-dump ${n} · ${out.sha} · fam ${r.head.fam} 깃발 ${r.head.family[r.head.fam]} · design ${r.design.map((x) => x.sec).join(',')} · component ${r.component.map((x) => x.sec).join(',') || '-'} · css ${r.css === base ? 'app.css' : `따로 ${r.css.length}`} · pageerror ${errs.length}`);
      } catch (e) { bad++; console.log(`실패 ${n} · ${String(e.message).split('\n')[0].slice(0, 160)}`); }
    }
    await b.close();
  }
  for (const n of aliases) { const f = path.join(OUT, `${ALIAS[n]}.json`); if (!fs.existsSync(f)) { bad++; console.log(`실패 ${n} · 별칭 ${ALIAS[n]} 덤프 없음`); continue; }
    const o = JSON.parse(fs.readFileSync(f, 'utf8')); fs.writeFileSync(path.join(OUT, `${n}.json`), JSON.stringify({ ...o, block: n, alias: ALIAS[n] }) + '\n'); console.log(`app-dump ${n} · = ${ALIAS[n]} 덤프(같은 앱 패널 · 베낌)`); }
  console.log(`끝 · 뜸 ${todo.length + aliases.length - bad} · 실패 ${bad} · 건너뜀 ${skip.length}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
