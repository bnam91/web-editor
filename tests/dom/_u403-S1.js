/* _u403-S1 — U403 T1 시험 손 S1 공용 부품(u403-d1·d2·d3 만 씀)
 * 블럭 넣기 = 기존 dstd-*.dom.spec.js BLOCKS 표 · check-census STATES 의 add 식 그대로(장면 블럭 70·71·74·82·83·69m·73·x:* = 같은 앱 손)
 * 기대값 = 앱 js/dstd/sections.js 를 시험이 돌 때 import 해서 읽음(문서 rows·ends·rid) — 값 하드코딩 0
 * 마크업 약속 = js/dstd/apply.js: 절 [data-std-doc] · 표준 줄 .prop-std [data-rid] · 남은 덩이 .prop-std-rest · 흐림 [data-std-dim] · 끝 칸 data-part=end-slot */
const { expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { modRow, MOD_APP } = require('./_u403-S3.js');   // 모듈 줄 판정 = S3 JUDGE 와 한 손

const SVG2 = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="5" height="10" fill="#ff0000"/><rect x="5" width="5" height="10" fill="#0000ff"/></svg>';
/* [add 식, 블럭 class, 묶음] · 장면 = scene 이름 */
const B = {
  '01': ["addTextBlock('h1')", 'text-block', 'text'], '02': ["addTextBlock('h2')", 'text-block', 'text'], '03': ["addTextBlock('h3')", 'text-block', 'text'],
  '04': ["addTextBlock('body')", 'text-block', 'text'], '05': ["addTextBlock('caption')", 'text-block', 'text'], '06': ["addTextBlock('label')", 'text-block', 'text'],
  '07': ["addTextBlock('bullet')", 'text-block', 'text'], '08': ["addBlankTextBlock('body')", 'text-block', 'text'], '09': ['addLabelGroupBlock()', 'label-group-block', 'text'],
  '10': ['addIconTextBlock()', 'icon-text-block', 'text'], '11': ['addSpeechBubbleBlock()', 'speech-bubble-block', 'text'], '12': ['addQuoteBlock()', 'quote-block', 'text'],
  '13': ['addLinerBlock()', 'liner-block', 'text'],
  '14': ["addAssetBlock('standard')", 'asset-block', 'asset'], '15': ["addAssetBlock('square')", 'asset-block', 'asset'], '16': ["addAssetBlock('tall')", 'asset-block', 'asset'],
  '17': ["addAssetBlock('wide')", 'asset-block', 'asset'], '18': ["addAssetBlock('small')", 'asset-block', 'asset'], '19': ["addAssetBlock('logo')", 'asset-block', 'asset'],
  '20': ['addIconCircleBlock()', 'icon-circle-block', 'asset'], '21': ["addIconifyBlock('', '', 64)", 'icon-block', 'asset'],
  '57': ['addMockupBlock()', 'mockup-block', 'asset'], '58': ["addDeviceMockupBlock('iphone',300)", 'mockup-block', 'asset'], '67': ['addGradientBlock()', 'gradient-block', 'asset'],
  '69': ['addVectorBlock()', 'vector-block', 'asset'], '69m': [`addVectorBlock(${JSON.stringify(SVG2)})`, 'vector-block', 'asset'],
  '22': ["addShapeBlock('rectangle')", 'shape-block', 'shape'], '23': ["addShapeBlock('line')", 'shape-block', 'shape'], '24': ["addShapeBlock('arrow')", 'shape-block', 'shape'],
  '25': ["addShapeBlock('ellipse')", 'shape-block', 'shape'], '26': ["addShapeBlock('polygon')", 'shape-block', 'shape'], '27': ["addShapeBlock('star')", 'shape-block', 'shape'],
  '33': ['addDividerBlock()', 'divider-block', 'shape'], '34': ['addGapBlock(undefined,{asSibling:true})', 'gap-block', 'shape'], '44': ['addLaurelBlock()', 'laurel-block', 'shape'],
  '45': ['addBridgeBlock()', 'bridge-block', 'shape'], '46': ['addRadialBlock()', 'radial-block', 'shape'],
  '28': ['addFrameBlock()', 'frame-block', 'frame'], '38': ['addModalBlock()', 'modal-block', 'frame'], '39': ['addBuzzBlock()', 'frame-block', 'frame'],
  '42': ['addSlideBlock()', 'slide-block', 'frame'], '47': ['addBanner02Block()', 'banner02-block', 'frame'], '48': ["addBannerBlock('frame_8')", 'frame-block', 'frame'],
  '68': ['addZoomBlock()', 'zoom-block', 'frame'],
  '31': ['addCanvasBlock()', 'canvas-block', 'card'], '35': ['addStepBlock()', 'step-block', 'card'], '36': ['addChatBlock()', 'chat-block', 'card'],
  '41': ['addCertBlock()', 'cert-block', 'card'], '43': ['addComparisonBlock()', 'comparison-block', 'card'],
  '29': ['addGridBlock()', 'grid-block', 'chart'], '30': ['addTableBlock()', 'table-block', 'chart'], '32': ['addGraphBlock()', 'graph-block', 'chart'],
  '37': ['addInfographicBlock()', 'grid-block', 'chart'], '55': ['addDuoBlock()', 'grid-block', 'chart'],
  '59': ['addStickerBlock()', 'sticker-block', 'sticker'], '73': ["addStickerBlock({ shape: 'circle', count: '1' })", 'sticker-block', 'sticker'],
  /* 장면(app-dump SCENE 과 같은 앱 손) */
  '70': ['scene', 'section-block', 'frame'], '71': ['scene', 'section-block', 'frame'], '74': ['scene', 'section-block', 'frame'],
  '82': ['scene', 'frame-block', 'frame'], '83': ['scene', 'frame-block', 'frame'], ng: ['scene', 'frame-block', 'frame'], ngc: ['scene', 'frame-block', 'frame'],
  'x:showAnnotationProperties': ['scene', 'annotation-block', 'sticker'], 'x:showTableCellProperties': ['scene', 'table-block', 'chart'],
};
const famOf = (n) => B[n]?.[2];

/* 처음·가운데·끝(최대 3) + 다른 묶음마다 하나 더(브리프) · 넣는 법 없는 블럭은 뺌 */
function pickBlocks(list) {
  const ALIAS = { ng: '82', ngc: '83' };   /* 별칭 = 같은 앱 패널(app-dump ALIAS) → 하나만 */
  const L = [...new Set(list.map((n) => (ALIAS[n] && list.includes(ALIAS[n]) ? ALIAS[n] : n)))].filter((n) => B[n]);
  const p = [...new Set([L[0], L[Math.floor((L.length - 1) / 2)], L[L.length - 1]])].filter(Boolean);
  for (const n of L) if (!p.some((x) => famOf(x) === famOf(n))) p.push(n);
  return p;
}

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 60)))));
/* 진짜 누름 꼴 사건(app-dump CLICK 과 같음) — 섹션 라벨·섹션 몸·그리드 칸 고르기 길 */
const clickEl = (page, js) => page.evaluate((js) => { const el = (0, eval)(js); if (!el) return false; el.scrollIntoView({ block: 'center', inline: 'center' }); const b = el.getBoundingClientRect();
  const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
  el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); return true; }, js);

async function boot(page) {
  const errs = await bootApp(page);
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  await page.evaluate(() => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = true; }); });   /* 깃발 다 켬(브리프 · 감사 덤프와 같은 판) */
  return errs;
}

/* 블럭 n 을 새 섹션에 넣고 패널을 연 뒤 Design 탭 · 돌림 = 블럭 요소 id(window.__u4T 에도 둠) */
async function openBlock(page, n) {
  const [add, cls] = B[n];
  await page.evaluate(() => { document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.(); window.__u4Before = new Set(document.querySelectorAll('*')); });
  const fresh = (c) => `[...document.querySelectorAll('#canvas .${c}')].filter((e) => !window.__u4Before.has(e))`;
  const waitNew = (c) => page.waitForFunction((e) => (0, eval)(e).length > 0, fresh(c), { timeout: 20000 });
  const isSec = ['70', '71', '74'].includes(n);
  if (!isSec) await page.evaluate(async () => { await window.addSection(); window.selectSection([...document.querySelectorAll('#canvas .section-block')].pop()); window.__u4Before = new Set(document.querySelectorAll('*')); });
  if (add !== 'scene') {
    await page.evaluate((a) => new Function(`return window.${a}`)(), add);
    await waitNew(cls);
    await page.evaluate((e) => { window.__u4T = (0, eval)(e).pop(); window.openPanelForBlock(window.__u4T); }, fresh(cls));
  } else if (isSec) {
    await page.evaluate((y) => (y ? window.addYoutubeThumbSection() : window.addSection()), n === '74');
    await waitNew('section-block');
    await page.evaluate((e) => { window.__u4T = (0, eval)(e).pop(); window.deselectAll?.(); }, fresh('section-block'));
    if (!(await clickEl(page, n === '71' ? 'window.__u4T' : "window.__u4T.querySelector('.section-label')"))) throw new Error(`${n}: 누를 것 없음`);
  } else if (['82', '83', 'ng', 'ngc'].includes(n)) {
    await page.evaluate(() => window.addFrameGrid());
    await waitNew('frame-block');
    const cell = n === '83' || n === 'ngc';
    await page.evaluate(({ e, cell }) => { window.deselectAll?.(); window.__u4T = (0, eval)(e).find((f) => (f.dataset.gridCell === 'true') === cell); }, { e: fresh('frame-block'), cell });
    if (!(await clickEl(page, 'window.__u4T'))) throw new Error(`${n}: 누를 것 없음`);
  } else if (n === 'x:showAnnotationProperties') {
    await page.evaluate(() => { const a = window.makeAnnotationBlock({ points: [{ x: 80, y: 80 }, { x: 260, y: 160 }], text: '텍스트', labelRadius: 0 }); a.id = a.id || 'u4Annot';
      document.querySelector('#canvas .section-block:last-of-type').appendChild(a); window.bindAnnotationSelect?.(a); window.deselectAll?.(); window.__u4T = a; });
    if (!(await clickEl(page, "window.__u4T.querySelector('.annot-label')"))) throw new Error(`${n}: 누를 것 없음`);
  } else if (n === 'x:showTableCellProperties') {
    await page.evaluate(() => window.addTableBlock());
    await waitNew('table-block');
    await page.evaluate((e) => { window.__u4T = (0, eval)(e).pop(); window.deselectAll?.(); }, fresh('table-block'));
    await clickEl(page, 'window.__u4T');
    await page.evaluate(() => { const b = window.__u4T, r = [...b.querySelectorAll('tbody tr')].findIndex((tr) => !tr.closest('thead')); window.tblSelectRect(b, Math.max(0, r), 0, Math.max(0, r), 0); window.openPanelForBlock(b); });
  }
  await settle(page);
  await page.evaluate(() => { const b = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="design"]'); if (b && !b.disabled && b.getAttribute('aria-selected') !== 'true') b.click(); });
  await settle(page);
  const id = await page.evaluate(() => window.__u4T?.id || '(id 없음)');
  expect(await page.evaluate(() => !!window.__u4T), `${n}: 블럭 만듦`).toBe(true);
  return id;
}

/* ── 판정 함수(브라우저 안) · 보임 = 상자 넓이·높이 > 0 · visibility 안 숨김 · 흐림([data-std-dim] 조상) = 보임으로 침(브리프) ── */
const PRE = `
  const vis = (e) => { if (!e || getComputedStyle(e).visibility === 'hidden') return false; const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
  const shown = (e) => vis(e) || !!e.closest('[data-std-dim]');
  const norm = (t) => t.trim().replace(/\\s+/g, ' ');
  const PANEL = document.querySelector('#panel-right .panel-body');
  const secsOf = (doc) => [...PANEL.querySelectorAll('.prop-section[data-std-doc]')].filter((s) => s.dataset.stdDoc === doc && vis(s));
  const S = (await import('/js/dstd/sections.js')).default;
  const ridsOf = (doc) => (S[doc]?.rows || []).filter((r) => r.kind !== 'sec').map((r) => r.rid);
  const baseRid = (rid, set) => (set.includes(rid) ? rid : set.includes(rid.replace(/-\\d+$/, '')) ? rid.replace(/-\\d+$/, '') : rid);
  const sigOf = (c) => String(c.id || String(c.className || '').slice(0, 60));
`;
const run = (page, body, arg) => page.evaluate(new Function('arg', `return (async () => { ${PRE} ${body} })();`), arg);

/* 칸 더함(rest) — sig = 감사가 본 덩이 [id||class, 글] · subj = 그 덩이 안 조작(6ffa1c85c 에서 잰 것 · «무엇»이지 기대값 아님)
 * 기대(문서 판 뒤): ① 그 절 rest 에 sig 덩이(조작 품은 · 보임) 0 ② subj 조작마다 패널에 있고 보임(또는 흐림) · rest 밖 · 어느 [data-std-doc] 절의 .prop-std 줄 안 · 그 줄 rid ∈ 그 절 문서 rows(sections.js) */
const judgeRest = (page, doc, sig, subj) => run(page, `
  const { doc, sig, subj } = arg; const secs = secsOf(doc);
  const inRest = secs.flatMap((s) => [...s.querySelectorAll('.prop-std-rest')].flatMap((x) => [...x.children])).filter(vis)
    .filter((c) => sigOf(c) === sig[0] && norm(c.textContent).slice(0, 50) === sig[1] && [...c.querySelectorAll('input,select,button,textarea')].some(vis)).map((c) => sigOf(c) + '«' + norm(c.textContent).slice(0, 30) + '»');
  const find = (k) => { const m = /^([A-Z]+)\\.[^\\[]*\\[(.*)\\]$/.exec(k); if (!m) return PANEL.querySelectorAll('#' + CSS.escape(k)); return [...PANEL.querySelectorAll(m[1].toLowerCase())].filter((e) => (e.getAttribute('aria-label') || e.textContent.trim().slice(0, 12)) === m[2]); };
  const one = (k) => { const L = [...find(k)].filter(shown); if (!L.length) return k + ' = 패널에 없음/안 보임';
    for (const e of L) { if (e.closest('.prop-std-rest')) return k + ' = rest 안(문서 줄 밖)';
      const row = e.closest('.prop-std [data-rid]'), sec = e.closest('.prop-section[data-std-doc]');
      if (!row || !sec) return k + ' = 표준 줄 밖';
      let top = row; while (top.parentElement?.closest('.prop-std [data-rid]')) top = top.parentElement.closest('.prop-std [data-rid]');
      const set = ridsOf(sec.dataset.stdDoc); if (!set.includes(baseRid(top.dataset.rid, set))) return k + ' = 줄 ' + top.dataset.rid + ' 이 ' + sec.dataset.stdDoc + ' 문서에 없음'; }
    return null; };
  return { secs: secs.length, inRest, bad: subj.map(one).filter(Boolean) };`, { doc, sig, subj });

/* 머리 끝 차례 — 기대 = 문서 머리 줄 ends(sections.js) · 실제 = 절 머리의 보이는 단추·끝 칸(바깥 것만)을 앱 id/class 로 부품 이름에 맞춤(못 맞춘 단추 = app:<id>) */
const judgeEnds = (page, doc) => run(page, `
  const { doc } = arg; const s = secsOf(doc)[0]; if (!s) return { want: null, got: null };
  const head = s.querySelector(':scope > .prop-sec-head, :scope > .prop-section-title-row');
  const want = ((S[doc]?.rows || []).find((r) => r.kind === 'sec')?.ends || []).filter(Boolean);
  const els = head ? [...head.querySelectorAll('button, [data-part="end-slot"]')].filter((b, i, a) => !a.some((x) => x !== b && x.contains(b))).filter(vis) : [];
  const NAME = [[(b) => /lorem-toggle$/.test(b.id), 'end-slot-lorem'], [(b) => /code-fold-toggle$/.test(b.id), 'end-slot-style-code'], [(b) => b.classList.contains('ui-fold'), 'end-slot-fold'], [(b) => b.classList.contains('ui-lay-slide'), 'end-slot-slide']];
  const got = els.map((b) => (NAME.find(([f]) => f(b)) || [])[1] || 'app:' + (b.id || b.getAttribute('aria-label') || b.className));
  return { want, got };`, { doc });

/* 줄 차례 — 기대 = 문서 rows 차례(sections.js) 중 앱에 보이는 줄 · 실제 = 절 .prop-std 맨 위 줄(보임) 차례 */
const judgeOrder = (page, doc) => run(page, `
  const { doc } = arg; const s = secsOf(doc)[0]; if (!s) return { want: null, got: null };
  const set = ridsOf(doc);
  const got0 = [...s.querySelectorAll('.prop-std [data-rid]')].filter((r) => !r.parentElement.closest('.prop-std [data-rid]') && vis(r)).map((r) => baseRid(r.dataset.rid, set)).filter((r, i, a) => r !== a[i - 1]);
  return { want: set.filter((r) => got0.includes(r)), got: got0.filter((r) => set.includes(r)) };`, { doc });

/* 비율 — 기대 = 문서 줄(sections.js)을 앱 조립(asm.sectionLook · 앱이 쓰는 같은 모듈)으로 그린 칸 틀 · 실제 = 패널 그 줄의 칸 틀(feat 꼴: 줄 위 라벨 = lab · 칸 품은 덩이 = 열|비율)
 * 모듈 줄(mod) = S3 JUDGE 와 같은 modRow(앱 줄 data-mod 같음 · 카탈로그 그림 안 [data-rid] 0 → 앱 덩이 통째가 정답 · 지디 판 «mod-indiv-pad meta app = 앱 그대로») → 돌림 mod · 그 밖 모듈 줄만 옛 «그리개 없음(뼈대)» 셈 */
const judgeRatio = (page, doc, rid) => run(page, `
  const { doc, rid } = arg; const s = secsOf(doc)[0]; const row = (S[doc]?.rows || []).find((r) => r.rid === rid); if (!s || !row) return { want: null, got: null, why: !s ? '절 없음' : '문서 줄 없음' };
  const sig = (r, live) => { const look = r && (r.querySelector(':scope > .look') || r.querySelector('.look')); if (!look) return '(look 없음)';
    return [...look.children].filter((c) => !c.classList.contains('idline') && (!live || vis(c))).filter((c) => c.classList.contains('toplab') || c.querySelector('.slot[data-k]'))
      .map((c) => (c.classList.contains('toplab') ? 'lab' : c.style.gridColumn + '|' + c.style.gridTemplateColumns)).join(' ; '); };
  const P = ['_helpers', '_layout-section', '_position-section', '_panel-frame', '_section-spec', 'color-picker', '_fill-section', '_stroke-section', '_effects-section', '_appearance-section', '_typo-section', '_img-pick', 'color-var-chips', '_grid-picker'];
  const APP = Object.assign({}, ...(await Promise.all(P.map((m) => import('/js/props/' + m + '.js')))));
  const draw = (A) => { const t = document.createElement('div'); t.innerHTML = A.sectionLook(APP, [row]); return t.querySelector('[data-rid="' + CSS.escape(rid) + '"]'); };
  const A1 = await import('/js/dstd/asm.js'); const d1 = draw(A1); const want = sig(d1, false);
  const modRow = ${modRow}; const mod = modRow(row, s.querySelector('[data-rid="' + CSS.escape(rid) + '"]'), !!(d1 && d1.querySelector('[data-rid]')), ${JSON.stringify(MOD_APP)});
  let why = '';
  if (row.mod && !mod) { const A0 = await import('/js/dstd/asm.js?u403-bare'); if (sig(draw(A0), false) === want) why = '앱에 모듈 ' + row.mod + ' 그리개 없음(뼈대)'; }
  return { want, got: sig(s.querySelector('[data-rid="' + CSS.escape(rid) + '"]'), true), why, mod };`, { doc, rid });

/* 자리 하나 = test 하나 · 블럭마다 재고(못 만듦·못 잼 = 그냥 던짐 = 진짜 빨강) → 다 잰 뒤에만 test.fail()(root «다» · U403_NOFAIL=1 이면 안 붙임 = 실패 글 읽기용) → expect.soft
 * sp = { u, kind, target, detail, blocks, sig?, subj? } · 음성 대조 = neg:true(test.fail 0 · 초록이어야 함) */
async function runSpot(test, page, sp) {
  await boot(page);
  const doc = sp.target.split(/[/#]/)[0], R = [];
  for (const n of sp.blocks) {
    const id = await openBlock(page, n);
    let r;
    if (/\/rest$/.test(sp.target)) r = await judgeRest(page, doc, sp.sig, sp.subj[n] || []);
    else if (sp.kind === '머리 끝 차례') r = await judgeEnds(page, doc);
    else if (sp.kind === '줄 차례') r = await judgeOrder(page, doc);
    else if (sp.kind === '비율') r = await judgeRatio(page, doc, sp.target.split('/')[1]);
    else throw new Error('모르는 kind ' + sp.kind);
    R.push({ n, id, r });
  }
  if (!sp.neg && !sp.green && !sp.closed && !process.env.U403_NOFAIL) test.fail(true, '[M0 전 빨강=예상] root 다 · 문서 판 합친 뒤 판정');
  for (const { n, id, r } of R) {
    const m = `${sp.u} 블럭 ${n}(${id}) ${sp.target}`;
    if (r.secs !== undefined) {
      expect.soft(r.secs, `${m} · 절 [data-std-doc=${doc}] 보임`).toBeGreaterThan(0);
      expect.soft(r.inRest, `${m} · rest 에 감사 덩이 ${sp.sig.join('«')}» 남음`).toEqual([]);
      expect.soft(r.bad, `${m} · 덩이 조작이 문서 줄 안·보임`).toEqual([]);
    } else {
      expect.soft(r.got, `${m} · 절 찾음`).not.toBeNull();
      if (sp.green) expect.soft(r.mod?.msg || `모듈 규칙 안 탐 · got ${r.got} · want ${r.want} · ${r.why || ''}`, `${m} · 판정 = 문서 모듈 규칙(sp.green)`).toContain('문서 모듈(');
      if (r.mod) { if (r.mod.pending) test.info().annotations.push({ type: 'pending-design', description: `${m}: ${r.mod.msg}` }); expect.soft(r.mod.ok, `${m} · ${r.mod.msg}`).toBe(true); continue; }
      if (r.why !== undefined) expect.soft(r.why, `${m} · 칸 틀 기대 = 문서 줄 조립(want ${r.want})`).toBe('');
      expect.soft(r.got, `${m} · 기대(sections.js) ${JSON.stringify(r.want)}`).toEqual(r.want);
    }
  }
  return R;
}

module.exports = { B, famOf, pickBlocks, boot, openBlock, settle, judgeRest, judgeEnds, judgeOrder, judgeRatio, runSpot };
