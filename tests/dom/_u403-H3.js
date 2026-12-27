/* _u403-H3 — U403 T2 2파 시험 손 H3 공용 도우미(u403-t2-f5 · f6 · d4 만 씀) · 앱 코드 손 0
 * 블럭 넣기·부트·탭·칸/줄 판정(칸 빠짐 · 옛 몸 줄 · 줄 통째) = ./_u403-S3.js 그대로 require(고치지 않음)
 * 머리 끝·줄 빠짐·절 없음·절 더함 = ./_u403-s2.js judgeInPage 를 여기 베낌(내보내지 않아서 · 뜻 같음) — Component 문서(section-component-*)는 Component 탭에서 잼(앱 applyComp 가 그 탭 절에 그림)
 * 새 판정(1파에 없는 kind) 둘 — 감사 compare.cjs 와 같은 뜻을 DOM 에서 직접:
 *   절 틀(안 머리 수) = 문서 머리 줄(kind:'sec') 제목 가짓수 == 앱 [data-std-doc=문서] 보이는 절 수(Design·Component 두 탭 합) · 문서에 안 머리 없으면 잴 것 없음
 *   줄 차례(여러 절) = 문서 줄 차례(sections.js rows) == 그 문서 보이는 절 전부(DOM 차례)의 .prop-std 맨 위 줄 차례(둘 다 서로 있는 줄만)
 * 기대값 = 돌 때 앱 js/dstd/sections.js 를 페이지에서 import(하드코딩 0) · 절 더함만 design-tab.json main 목록(_u403-s2 와 같은 곳) */
const fs = require('fs');
const { expect } = require('@playwright/test');
const S3 = require('./_u403-S3.js');

const DT_PATH = process.env.U403_DESIGN_TAB || '/Users/a1/rp-serve/catalog/design-tab.json';
const loadDT = (p) => Object.fromEntries(JSON.parse(fs.readFileSync(p, 'utf8')).blocks.map((b) => [b.n, b]));
let DT = null;
try { DT = loadDT(DT_PATH); } catch { DT = null; }
/* 절 더함 잣대 design-tab 을 경로로 고름(양성대조 = 옛 판) · 기본 = 위 DT 그대로 · 준 경로를 못 읽으면 던짐(장면 실패 = 진짜 빨강 · test.fail 로 안 가림) */
const _dtOther = {};
const dtOf = (p) => (!p || p === DT_PATH ? DT : (_dtOther[p] ||= loadDT(p)));

const docOf = (t) => t.split(/[#/]/)[0];
const tabOf = (doc) => (/^section-component-/.test(doc) ? 'component' : 'design');
const KIND = { '칸 빠짐': 's3', '옛 몸 줄(keepOld)': 's3', '줄 통째 앱 덩이(비율 잃음)': 's3', '머리 끝 빠짐/더함': 'head', '줄 빠짐': 'row', '절 없음': 'sec', '절 더함': 'secAdd', '절 틀(안 머리 수)': 'frame', '줄 차례': 'order' };

/* ── _u403-s2.js judgeInPage 베낌(head | row | sec | secAdd) · 돌림 { ok, exp, act, why } ── */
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
    return { ok: JSON.stringify(act) === JSON.stringify(exp), exp, act, why: [head ? `첫 절 ${sec.dataset.secState || sec.dataset.sec}` : '머리 없음', eNote].filter(Boolean).join(' · ') };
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

/* ── 새 판정 ① 절 틀(안 머리 수) · 두 탭을 페이지 안에서 차례로 골라 보이는 [data-std-doc=문서] 절을 모음 ── */
async function frameInPage({ doc }) {
  const S = (await import(new URL('js/dstd/sections.js', location.href).href)).default;
  const D = S[doc];
  if (!D?.rows) return { moot: `sections.js 에 ${doc} 없음` };
  if (!D.rows.some((r) => r.kind === 'sec' && r.rid !== 'head')) return { moot: `${doc} 문서에 안 머리 없음(틀 대조 밖)` };
  const heads = [...new Set(D.rows.filter((r) => r.kind === 'sec').map((r) => r.title))];
  const shownSec = (s) => s.getClientRects().length && getComputedStyle(s).visibility !== 'hidden';
  const wait = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120))));
  const got = new Set(), tried = [];
  for (const t of ['design', 'component']) {
    const b = document.querySelector(`#panel-right .prop-panel-tabs [data-rp-tab="${t}"]`);
    if (b) { if (b.disabled || !b.getClientRects().length) continue; if (b.getAttribute('aria-selected') !== 'true') { b.click(); await wait(); } }
    tried.push(b ? t : '탭없음');
    [...document.querySelectorAll('#panel-right .panel-body .prop-section[data-std-doc]')].filter((s) => s.dataset.stdDoc === doc && shownSec(s)).forEach((s) => got.add(s));
    if (!b) break;
  }
  const parts = [...got].map((s) => s.dataset.secState || s.dataset.sec);
  return { ok: parts.length === heads.length, msg: `문서 머리 ${heads.length}(${heads.join(' / ')}) · 앱 표준 절 ${parts.length}(${parts.join(' / ') || '-'}) · 본 탭 ${tried.join(',')}` };
}

/* ── 새 판정 ② 줄 차례(문서가 앱 절 여럿으로 갈림 · Component kind/content/special) — _u403-S1 judgeOrder 꼴을 보이는 절 전부로 ── */
async function orderInPage({ doc }) {
  const S = (await import(new URL('js/dstd/sections.js', location.href).href)).default;
  const D = S[doc];
  if (!D?.rows) return { moot: `sections.js 에 ${doc} 없음` };
  const vis = (e) => { if (!e || getComputedStyle(e).visibility === 'hidden') return false; const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
  const set = D.rows.filter((r) => r.kind !== 'sec').map((r) => r.rid);
  const baseRid = (rid) => (set.includes(rid) ? rid : set.includes(rid.replace(/-\d+$/, '')) ? rid.replace(/-\d+$/, '') : rid);
  const secs = [...document.querySelectorAll('#panel-right .panel-body .prop-section[data-std-doc]')].filter((s) => s.dataset.stdDoc === doc && s.getClientRects().length && getComputedStyle(s).visibility !== 'hidden');
  if (!secs.length) return { ok: false, msg: `[data-std-doc=${doc}] 보이는 절 없음` };
  const got0 = secs.flatMap((s) => [...s.querySelectorAll('.prop-std [data-rid]')]).filter((r) => !r.parentElement.closest('.prop-std [data-rid]') && vis(r)).map((r) => baseRid(r.dataset.rid)).filter((r, i, a) => r !== a[i - 1]);
  const want = set.filter((r) => got0.includes(r)), got = got0.filter((r) => set.includes(r));
  return { ok: want.length > 1 && JSON.stringify(want) === JSON.stringify(got), msg: `문서 차례 ${want.join('>')} · 앱 차례 ${got.join('>')} · 절 ${secs.map((s) => s.dataset.secState || s.dataset.sec).join('/')}` };
}

/* 블럭 하나 → 판정 하나 · 돌림 { ok, msg } | { moot } + placed */
async function judgeOne(page, s, n, dtPath = s.dt) {
  const doc = docOf(s.target), t = tabOf(doc), k = KIND[s.kind];
  if (!k) throw new Error('모르는 kind ' + s.kind);
  const placed = await S3.openBlock(page, n);
  if (k === 'frame') return { ...(await page.evaluate(frameInPage, { doc })), placed };
  const tb = await S3.tab(page, t);
  const note = tb === true || tb === 'notabs' ? '' : ` · ${t} 탭 못 고름`;
  let r;
  const uf = k === 's3' || k === 'order' || k === 'row' || k === 'sec' ? await S3.unfoldDoc(page, doc) : [];   // 절·줄 보임 = 접힌 절은 앱 접기 단추로 펴고 잼(접힘 = 있음 판 · 머리 끝·절 더함·절 틀은 접힘과 무관)
  const ign = s.ign ?? S3.IGN;   // 규칙 not/endNot 걷음(양성대조 · U403_IGNORE_NOT=1)
  if (k === 's3') r = await page.evaluate(S3.JUDGE, { ...S3.judgeOf(s.kind, s.target), tab: t, n, ign });
  else if (k === 'order') r = await page.evaluate(orderInPage, { doc });
  else {
    const rid = /\/([^:#]+)$/.exec(s.target)?.[1] || null;
    const D = dtOf(dtPath);
    if (k === 'secAdd' && !D) throw new Error(`절 더함 잣대 design-tab 못 읽음(${dtPath || DT_PATH}) — U403_DESIGN_TAB 주고 돌려야(판 탓 · «절 없음» 기대로 새지 않게)`);
    const mainSecs = D && D[n] ? D[n].secs.filter((x) => x.main).map((x) => x.k) : null;
    const x = await page.evaluate(judgeInPage, { doc, kind: k, rid, mainSecs, n, ign });
    r = { ok: x.ok, msg: `기대 ${JSON.stringify(x.exp)} · 실제 ${JSON.stringify(x.act)}${x.why ? ' · ' + x.why : ''}` };
  }
  if (r.msg && note) r.msg += note;
  if (r.msg && uf.length) r.msg += ` · 접힘 폄 ${uf.join(',')}`;
  return { ...r, placed };
}

/* 자리 하나 = test 하나 · 블럭 전부(blocks_fix) 잰 뒤: 장면 실패 = 그냥 던짐(진짜 빨강 · test.fail 로 안 가림) → root 다 = test.fail(U403_NOFAIL=1 이면 안 붙임) → 블럭마다 expect.soft */
async function runSpot(test, page, s, neg) {
  const errs = await S3.boot(page);
  const R = [];
  for (const n of s.fix) {
    try { R.push({ n, ...(await judgeOne(page, s, n)) }); } catch (e) { R.push({ n, err: String(e.message).split('\n')[0].slice(0, 200) }); }
  }
  console.log(`[u403-h3] ${test.info().title} :: ${R.map((r) => `${r.n}=${r.err ? 'ERR ' + r.err : r.moot ? 'MOOT ' + r.moot : (r.ok ? '초' : '빨') + ' ' + r.msg}`).join(' || ')}`);
  const bad = R.filter((r) => r.err);
  if (bad.length) throw new Error(`장면 실패(빨강으로 안 침) ${bad.map((r) => `${r.n}: ${r.err}`).join(' | ')}`);
  /* 양성대조(s.posRed) = 판정 빨강만 셈 — pageerror 는 test.fail 걸기 전에 딱 잼(다른 까닭 빨강이 «기대 빨강»으로 새지 않게) */
  if (s.posRed) expect(errs.filter((e) => !/ResizeObserver/.test(e)), `pageerror 0(양성대조 ${s.posRed})`).toEqual([]);
  if (s.posRed) test.fail(true, `${s.posRed} — 옛 design-tab(${s.dt}) 을 기대로 주면 빨강이어야 함`);
  else if (!neg && s.root === '다' && !s.closed && !process.env.U403_NOFAIL) test.fail(true, '[M0 전 빨강=예상] root 다 · 문서 판 합친 뒤 판정');
  for (const r of R) {
    if (r.moot) test.info().annotations.push({ type: '잴 것 없음', description: `${r.n}: ${r.moot}` });
    else if (!neg && !s.posRed && s.e5?.[r.n]) { test.info().annotations.push({ type: 'e5-판', description: `${r.n}: ${s.e5[r.n]}` }); expect.soft(r.ok, `${s.spot} 블럭 ${r.n}(${r.placed}) · e5 판 «${s.e5[r.n]}» = 틈 그대로여야 · 실제 = ${r.msg || '문서대로(틈 닫힘 → 장부 다시)'}`).toBe(false); }
    else expect.soft(r.ok, `${s.posRed ? `${s.spot} ${s.posRed}` : neg ? '음성' : s.spot} 블럭 ${r.n}(${r.placed}) · 기대 = ${s.target} 문서대로(sections.js${KIND[s.kind] === 'secAdd' ? ' · design-tab main' : ''}) · 실제 = ${r.msg}`).toBe(true);
  }
  expect.soft(errs.filter((e) => !/ResizeObserver/.test(e)), 'pageerror 0').toEqual([]);
  return R;
}

/* SPOTS = [{ spot, chunk, kind, target, root, fix, detail, closed?, posDt? }] · NEG = [{ kind, target, fix, why }](초록이어야)
 * closed = 문서 고침으로 닫힌 판 sha → test.fail 걷은 보통 test(회귀 막이) · posDt 있으면 양성대조 test 하나 더(옛 design-tab 을 기대로 → test.fail = 빨강이어야) */
function defineSpots(test, SPOTS, NEG = []) {
  test.use({ viewport: { width: 1600, height: 1400 } });
  for (const s of SPOTS) {
    test(`${s.spot} ${s.kind} ${s.target}${s.closed ? ` [문서 고침으로 닫힘 · ${s.closed}]` : s.root === '다' ? ' [M0 전 빨강=예상]' : ''}`, async ({ page }) => {
      test.setTimeout(60000 + s.fix.length * 40000);
      await runSpot(test, page, s, false);
    });
    if (s.posDt) {
      const tag = `양성 ${/design-tab-([0-9a-f]+)\.json$/.exec(s.posDt)?.[1] || s.posDt}`;
      test(`${s.spot} ${tag} ${s.kind} ${s.target}`, async ({ page }) => {
        test.setTimeout(60000 + s.fix.length * 40000);
        await runSpot(test, page, { ...s, dt: s.posDt, posRed: tag }, true);
      });
    }
  }
  for (const s of NEG) {
    test(`음성 ${s.kind} ${s.target} · ${s.fix.join(',')} (${s.why})`, async ({ page }) => {
      test.setTimeout(60000 + s.fix.length * 40000);
      await runSpot(test, page, s, true);
    });
  }
}

/* 양성대조(not) — H3 제 judgeInPage 베낌(줄 빠짐) · 규칙 걷으면(ign) 뒤집혀야 · 근거: G2(960b4ee92) 01 gap «줄 gap 없음(다리 skip)» + sections.js layout gap.not ∋ 01 */
function defineNotControl(test, n = '01', target = 'section-layout@main/gap') {
  const s = { spot: '양성대조', kind: '줄 빠짐', target };
  test(`양성대조 not · ${n} ${target} · 규칙 지킴 = 초록(문서 not)`, async ({ page }) => {
    test.setTimeout(120000);
    const errs = await S3.boot(page);
    const r = await judgeOne(page, { ...s, ign: false }, n);
    expect(r.ok, `블럭 ${n}(${r.placed}) · 실제 = ${r.msg}`).toBe(true);
    expect(r.msg, '판정 = 문서 not 이 가름').toContain(`문서 not(${n})`);
    expect(errs.filter((e) => !/ResizeObserver/.test(e)), 'pageerror 0').toEqual([]);
  });
  test(`양성대조 not · ${n} ${target} · 규칙 걷음 = 빨강이어야`, async ({ page }) => {
    test.setTimeout(120000);
    const errs = await S3.boot(page);
    const r = await judgeOne(page, { ...s, ign: true }, n);
    expect(errs.filter((e) => !/ResizeObserver/.test(e)), 'pageerror 0(test.fail 앞 · 다른 까닭 빨강 막음)').toEqual([]);
    test.fail(true, 'not 걷으면 줄 있어야로 잼 → 앱(01 gap 안 그림)과 달라 빨강');
    expect(r.ok, `블럭 ${n}(${r.placed}) · 규칙 걷음 · 실제 = ${r.msg}`).toBe(true);
  });
}

module.exports = { defineSpots, defineNotControl, runSpot, judgeOne, frameInPage, orderInPage, judgeInPage };
