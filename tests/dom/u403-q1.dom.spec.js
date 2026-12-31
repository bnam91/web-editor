/* U403 Q1 실앱 목록 줄마다 한 번 누름 = 됨/안 됨 표(지디 261227 «현빈 손 앞 우리 QA» · 탑 = 시험 손 · 고친 손 아님)
 *   목록 = srv ds-msg/U403-Q1-realapp-checklist-draft-261227.md 53c7e329(대성+탑-b 최종 32 줄) · 대상 blk60 bdd5a5d01
 *   깃발 = 목록 «켜는 법» 그대로: text·asset·shape·frame·card·sticker·chart·misc 켬 · next 끔(openBlock 이 다 켠 뒤 next 끄고 다시 고름 — Q1 블럭 중 next 묶음(.joker-block) 없음)
 *   줄마다 [Q1] <번호> 됨|안 됨 · 잰 것 — 한 줄 빨이 다른 줄을 멈추지 않게 soft · «다시 그림» = 다른 고름 뒤 다시 고름 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
const Q = () => {   // 브라우저 쪽 도우미
  const P = () => document.getElementById('panel-right');
  const vis = (e) => { if (!e || !e.getClientRects().length || getComputedStyle(e).visibility === 'hidden') return false; const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
  const live = (e) => vis(e) && !e.disabled && e.getAttribute('aria-disabled') !== 'true';
  const isFold = (e) => e.classList.contains('ui-fold') || e.hasAttribute('aria-expanded') && /Collapse|Expand|접기/.test(`${e.title} ${e.getAttribute('aria-label') || ''}`);
  const sec = (n) => [...P().querySelectorAll(`.prop-section[data-sec="${n}"]`)].find(vis) || null;
  const ctls = (s) => (s ? [...s.querySelectorAll('input,select,button,textarea')].filter((e) => live(e) && !isFold(e)) : []);
  const $ = (id) => document.getElementById(id);
  const rid = (e) => e?.closest('[data-rid]')?.dataset.rid || '';
  const rest = (e) => !!e?.closest('.prop-std-rest');
  const blk = () => (window.__q1Id && $(window.__q1Id)) || (window.__q1El?.isConnected ? window.__q1El : null);   // id 없는 블럭(주석) = 잡은 노드
  const snap = () => { const b = blk(); return b ? b.outerHTML : ''; };
  const set = (e, v) => { if (typeof e === 'string') e = $(e); if (!e) return false; e.focus?.(); e.value = String(v); for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true })); e.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); e.blur?.(); return true; };
  const click = (e) => { if (typeof e === 'string') e = $(e); if (!e) return false; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }; e.dispatchEvent(new MouseEvent('mousedown', o)); e.dispatchEvent(new MouseEvent('mouseup', o)); e.dispatchEvent(new MouseEvent('click', o)); return true; };
  const ownSlot = (b) => { const s = b.closest('.slot[data-k]'); return !!s && s.querySelectorAll('button').length === 1; };
  return { P, vis, live, isFold, sec, ctls, $, rid, rest, blk, snap, set, click, ownSlot };
};
const QSRC = `window.Q1 = (${Q.toString()})();`;
const align6 = (page) => page.evaluate(() => { const r = document.querySelector('#panel-right .prop-section[data-sec="position"] [data-float-align-row="flow"]'); if (!r) return null; return Object.fromEntries(['l', 'c', 'r', 't', 'm', 'b'].map((k) => { const e = r.querySelector(`[data-float-align="${k}"]`); return [k, e ? (Q1.live(e) ? 'on' : Q1.vis(e) ? 'lock' : 'hid') : '-']; })); });
const rowWrap = (page) => page.evaluate(() => { const b = Q1.blk(); let it = b; while (it.parentElement && !it.parentElement.matches('.row, .section-inner, .section-block')) it = it.parentElement; let p = it.parentElement; if (!p.classList.contains('row')) { const r = document.createElement('div'); r.className = 'row'; p.insertBefore(r, it); r.appendChild(it); p = r; } p.removeAttribute('data-layout'); return { parent: p.className, axis: window.flowCrossAxis ? window.flowCrossAxis(it) : getComputedStyle(p).flexDirection }; });
const sum6 = (o) => o ? `가로 ${['l', 'c', 'r'].map((k) => o[k]).join('/')} · 세로 ${['t', 'm', 'b'].map((k) => o[k]).join('/')}` : '정렬 줄 없음';
let LOG = [];
const row = (id, ok, detail) => { const s = `[Q1] ${id} ${ok ? '됨' : '안 됨'} · ${detail}`; console.log(s); LOG.push(s); expect.soft(ok, s).toBe(true); };
const ev = (page, fn, arg) => page.evaluate(`(${fn.toString()})(${JSON.stringify(arg ?? null)})`);

async function open(page, n, fam) {
  await openBlock(page, n);
  await page.evaluate(({ src, fam }) => { (0, eval)(src); const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = fam ? !!fam[k] : true; }); if (!fam) F.next = false; window.__q1Id = window.__u3T?.id || null; window.__q1El = window.__u3T || null; }, { src: QSRC, fam });
  await redraw(page);
}
async function redraw(page) {
  await page.evaluate(() => { const b = Q1.blk(); window.deselectAll?.(); if (b) window.openPanelForBlock(b); });
  await settle(page); await settle(page);
}
async function tab(page, t) { await page.evaluate((x) => { const b = document.querySelector(`#panel-right [data-rp-tab="${x}"]`); if (b && b.getAttribute('aria-selected') !== 'true') Q1.click(b); }, t); await settle(page); }
const changes = async (page, act) => { const a = await page.evaluate(() => Q1.snap()); await page.evaluate(act); await settle(page); const b = await page.evaluate(() => Q1.snap()); return a !== b; };
const valOf = (page, id) => page.evaluate((i) => document.getElementById(i)?.value ?? null, id);

test.beforeEach(() => { LOG = []; });
test.afterEach(() => { console.log(`[Q1 묶음 끝] ${LOG.filter((s) => / 됨 · /.test(s)).length} 됨 · ${LOG.filter((s) => / 안 됨 · /.test(s)).length} 안 됨`); });

test('Q1 A 스티커', async ({ page }) => {
  test.setTimeout(300000); const errs = await boot(page);
  // A1·A2 크기 한 칸
  for (const [id, n, num] of [['A1', '59', 'stk-size-num'], ['A2', '61', 'stk-icon-size-num'], ['A2', '73', 'stk-count-size-num']]) {
    await open(page, n);
    const c = await page.evaluate(() => Q1.ctls(Q1.sec('size')).map((e) => e.id || e.className));
    const v = Number(await valOf(page, num)); const ch = await changes(page, `Q1.set('${num}', ${(v || 60) + 13})`);
    row(id, c.length === 1 && c[0] === num && ch, `${n} Layout 산 칸 ${JSON.stringify(c)} · ${num} ${v}→${v + 13} 블럭 바뀜 ${ch}`);
  }
  // A3 64 W·H + 사슬
  await open(page, '64');
  { const c = await page.evaluate(() => Q1.ctls(Q1.sec('size')).map((e) => e.id));
    const w0 = Number(await valOf(page, 'stk-hl-w-num')); const chW = await changes(page, `Q1.set('stk-hl-w-num', ${w0 + 20})`);
    const h0 = Number(await valOf(page, 'stk-hl-h-num')); const chH = await changes(page, `Q1.set('stk-hl-h-num', ${h0 + 6})`);
    const on0 = await page.evaluate(() => { const b = Q1.$('stk-hl-ratio'); return b?.getAttribute('aria-pressed') === 'true' || b?.classList.contains('active'); });
    if (!on0) { await page.evaluate(() => Q1.click('stk-hl-ratio')); await settle(page); }
    const on1 = await page.evaluate(() => { const b = Q1.$('stk-hl-ratio'); return b?.getAttribute('aria-pressed') === 'true' || b?.classList.contains('active'); });
    const h1 = await valOf(page, 'stk-hl-h-num'); await page.evaluate(() => Q1.set('stk-hl-w-num', Number(Q1.$('stk-hl-w-num').value) + 30)); await settle(page); const h2 = await valOf(page, 'stk-hl-h-num');
    row('A3', ['stk-hl-w-num', 'stk-hl-h-num', 'stk-hl-ratio'].every((x) => c.includes(x)) && chW && chH && on1 && h1 !== h2, `64 칸 ${JSON.stringify(c)} · W 바꿈 ${chW} · H 바꿈 ${chH} · 사슬 켬 ${on0}→${on1} · W+30 뒤 H ${h1}→${h2}`); }
  // A4 60 너비 칸·모드
  await open(page, '60');
  { const m0 = await valOf(page, 'stk-t-boxw-mode');
    await page.evaluate(() => Q1.set('stk-t-boxw-mode', 'fixed')); await settle(page);
    const r = await page.evaluate(() => ({ num: Q1.live(Q1.$('stk-t-boxw-num')), same: Q1.rid(Q1.$('stk-t-boxw-num')) === Q1.rid(Q1.$('stk-t-boxw-mode')) && !!Q1.rid(Q1.$('stk-t-boxw-mode')), rid: Q1.rid(Q1.$('stk-t-boxw-mode')) }));
    const ch = r.num ? await changes(page, "Q1.set('stk-t-boxw-num', 260)") : false;
    await page.evaluate(() => Q1.set('stk-t-boxw-mode', 'auto')); await settle(page); const hugHid = await page.evaluate(() => !Q1.live(Q1.$('stk-t-boxw-num')));
    row('A4', r.num && r.same && ch, `60 모드 ${m0}→fixed · 너비 칸 산 ${r.num} · 같은 줄(${r.rid}) ${r.same} · 260 블럭 바뀜 ${ch} · Hug 로 되돌리면 칸 숨음/잠김 ${hugHid}`); }
  // A5 60 패딩 한 줄 두 칸
  { const r = await page.evaluate(() => ({ x: Q1.rid(Q1.$('stk-t-pad-x-num')), y: Q1.rid(Q1.$('stk-t-pad-y-num')), px: Q1.blk().dataset.padX, py: Q1.blk().dataset.padY, vx: Q1.$('stk-t-pad-x-num')?.value }));
    await page.evaluate((v) => Q1.set('stk-t-pad-x-num', Number(v || 0) + 5), r.vx); await settle(page);
    const a = await page.evaluate(() => ({ px: Q1.blk().dataset.padX, py: Q1.blk().dataset.padY }));
    row('A5', !!r.x && r.x === r.y && a.px !== r.px && a.py === r.py, `60 패딩 줄 ${r.x}/${r.y} · 좌우 ${r.px}→${a.px} · 상하 ${r.py}→${a.py}`); }
  // A6 Layout 묶음 없음
  { const out = []; for (const n of ['62', '63', '65', '66']) { await open(page, n); out.push([n, await page.evaluate(() => !Q1.sec('size') && !Q1.sec('layout'))]); }
    row('A6', out.every((x) => x[1]), `Layout 절 없음 ${JSON.stringify(out)}`); }
  // A7 Fill 색 필드 · 끝 눈·− 없음 — 맑은 판에서(59 = 인자 없는 addStickerBlock = 앱이 앞 스티커 꼴을 이어 씀 · sticker-block.js:11 _lastStickerStyle)
  errs.push(...(await boot(page)));
  { const EXP = { 59: 'stk-bg-hex', 61: 'stk-icon-color-hex', 63: 'stk-hlb-color-hex', 64: 'stk-hl-color-hex', 65: 'stk-arrow-color-hex', 73: 'stk-bg-hex' }; const out = []; for (const n of ['59', '61', '63', '64', '65', '73']) { await open(page, n);
      for (let k = 0; k < 3 && !(await page.evaluate((i) => Q1.live(Q1.$(i)), EXP[n])); k++) await redraw(page);   // 패널 = 이 블럭 것(기대 id 산) 될 때까지 다시 고름(최대 3 · 고정 대기 아님)
      const r = await page.evaluate(() => { const s = Q1.sec('fill'); const hex = s && [...s.querySelectorAll('input')].find((e) => /-hex$/.test(e.id) && Q1.live(e)); const end = s ? [...s.querySelectorAll('button')].filter((b) => Q1.vis(b) && (/eye|remove/i.test(b.id) || /숨기|Remove|지우|Hide/i.test(`${b.title} ${b.getAttribute('aria-label') || ''}`))).map((b) => b.id || b.title) : ['절 없음']; return { hex: hex?.id || '', rid: Q1.rid(hex), rest: Q1.rest(hex), end }; });
      const ch = r.hex ? await changes(page, `Q1.set('${r.hex}', '3a7bd5')`) : false;
      out.push({ n, ...r, ch, ok: r.hex === EXP[n] && r.rid === 'color' && !r.rest && ch && !r.end.length }); }
    row('A7', out.every((x) => x.ok), out.map((x) => `${x.n} ${x.hex}@${x.rid}${x.rest ? '(rest)' : ''} 바뀜 ${x.ch} 끝 ${JSON.stringify(x.end)}`).join(' | ')); }
  // A8 60 눈 = 화면 칠 꺼짐·같은 색 되살림
  await open(page, '60');
  { const count = async () => { const r = await page.evaluate(() => { const b = Q1.blk().getBoundingClientRect(); return { x: b.left, y: b.top, width: b.width, height: b.height }; });
      const png = (await page.screenshot({ clip: r })).toString('base64');
      return page.evaluate(async (d) => { const im = new Image(); im.src = `data:image/png;base64,${d}`; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const a = g.getImageData(0, 0, c.width, c.height).data; /* 색 너그러움 12 = 0..1 비 0.045(11/255=0.0431 안 · 12/255=0.0471 밖 · 같은 가름 · px 아님 · Z3) */ let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - 0x3a) / 255 < 0.045 && Math.abs(a[i + 1] - 0x7b) / 255 < 0.045 && Math.abs(a[i + 2] - 0xd5) / 255 < 0.045) n++; return n; }, png); };
    await page.evaluate(() => Q1.set('stk-t-bg-hex', '3a7bd5')); await settle(page); await redraw(page);
    const n0 = await count(); await page.evaluate(() => Q1.click('stk-t-fill-eye')); await settle(page); const n1 = await count(); await redraw(page); const n2 = await count();
    await page.evaluate(() => Q1.click('stk-t-fill-eye')); await settle(page); const n3 = await count();
    const minus = await page.evaluate(() => !!Q1.$('stk-t-fill-remove') && Q1.vis(Q1.$('stk-t-fill-remove')));
    row('A8', n0 > 200 && n1 <= n0 * 0.05 && n2 <= n0 * 0.05 && n3 >= n0 * 0.8 && !minus, `60 칠 화소 ${n0} → 눈 끔 ${n1} → 다시 그림 ${n2} → 눈 켬 ${n3} · − 보임 ${minus}`); }
  // A9 60 글자 간격
  { const r = await page.evaluate(() => ({ rid: Q1.rid(Q1.$('stk-typo-ls-number')), rest: Q1.rest(Q1.$('stk-typo-ls-number')), v: Q1.$('stk-typo-ls-number')?.value }));
    const nv = Number(r.v || 0) + 3; const ch = await changes(page, `Q1.set('stk-typo-ls-number', ${nv})`); await redraw(page); const v2 = await valOf(page, 'stk-typo-ls-number');
    row('A9', r.rid === 'letter-spacing' && !r.rest && ch && Number(v2) === nv, `60 칸 줄 ${r.rid}${r.rest ? '(rest)' : ''} · ${r.v}→${nv} 블럭 바뀜 ${ch} · 다시 그린 뒤 ${v2}`); }
  // A10 60 회전 줄
  { const ids = ['stk-t-rot-num', 'stk-t-rot-90', 'stk-t-flip-h', 'stk-t-flip-v']; const rids = await page.evaluate((I) => I.map((i) => Q1.rid(Q1.$(i))), ids);
    const chs = [await changes(page, "Q1.set('stk-t-rot-num', 30)")]; for (const b of ids.slice(1)) chs.push(await changes(page, `Q1.click('${b}')`));
    row('A10', new Set(rids).size === 1 && !!rids[0] && chs.every(Boolean), `60 줄 ${JSON.stringify(rids)} · 숫자·90°·가로·세로 바뀜 ${JSON.stringify(chs)}`); }
  // A11 62 X·Y
  await open(page, '62');
  { const r = await page.evaluate(() => ({ x: Q1.rid(Q1.$('stk-coin-x')), y: Q1.rid(Q1.$('stk-coin-y')), v: Q1.$('stk-coin-x')?.value, w: Q1.$('stk-coin-y')?.value }));
    const chX = await changes(page, `Q1.set('stk-coin-x', ${Number(r.v || 0) + 15})`); const chY = await changes(page, `Q1.set('stk-coin-y', ${Number(r.w || 0) + 15})`);
    row('A11', !!r.x && r.x === r.y && chX && chY, `62 줄 ${r.x}/${r.y} · X 바뀜 ${chX} · Y 바뀜 ${chY}`); }
  // A12 73 라벨 크기·굵기·색
  await open(page, '73');
  { const r = await page.evaluate(() => ['stk-count-label-size-num', 'stk-count-label-weight', 'stk-clabel-hex'].map((i) => { const e = Q1.$(i); return { i, rid: Q1.rid(e), rest: Q1.rest(e), v: e?.value, opt: e?.tagName === 'SELECT' ? [...e.options].map((o) => o.value).find((o) => o !== e.value) : null }; }));
    const chs = []; chs.push(await changes(page, `Q1.set('stk-count-label-size-num', ${Number(r[0].v || 12) + 3})`)); chs.push(await changes(page, `Q1.set('stk-count-label-weight', ${JSON.stringify(r[1].opt ?? '700')})`)); chs.push(await changes(page, "Q1.set('stk-clabel-hex', 'd53a3a')"));
    row('A12', r.every((x) => x.rid && !x.rest) && chs.every(Boolean), `73 ${r.map((x) => `${x.i}@${x.rid}${x.rest ? '(rest)' : ''}`).join(' ')} · 바뀜 ${JSON.stringify(chs)}`); }
  // A13 61 회전
  await open(page, '61');
  { const ch = await changes(page, "Q1.set('stk-icon-rot-num', 30)"); const rid = await page.evaluate(() => Q1.rid(Q1.$('stk-icon-rot-num')));
    row('A13', ch && !!rid, `61 회전 30 블럭 바뀜 ${ch} · 줄 ${rid}`); }
  // A14 59 Burst 절 = 버스트일 때만
  await open(page, '59'); await tab(page, 'component');
  { const st = async () => page.evaluate(() => Q1.live(Q1.$('stk-burst-teeth-num')));
    const a = await st(); await page.evaluate(() => Q1.click(Q1.P().querySelector('[data-shape="burst"]'))); await settle(page); await tab(page, 'component'); const b = await st();
    await page.evaluate(() => Q1.click(Q1.P().querySelector('[data-shape="circle"]'))); await settle(page); await tab(page, 'component'); const c = await st();
    row('A14', !a && b && !c, `59 원 Burst 칸 ${a} → 버스트 ${b} → 원 ${c}`); }
  // A15 62 Coin 재질 custom 일 때만 앞·옆면 색
  await open(page, '62'); await tab(page, 'component');
  { const ms = await page.evaluate(() => [...Q1.P().querySelectorAll('[data-coin-metal]')].filter(Q1.vis).map((b) => b.dataset.coinMetal));
    const face = () => page.evaluate(() => [...Q1.P().querySelectorAll('[id^="stk-coin-face"],[id^="stk-coin-side"]')].some(Q1.live));
    const other = ms.find((m) => m !== 'custom'); const seq = [];
    if (ms.includes('custom')) { await page.evaluate(() => Q1.click(Q1.P().querySelector('[data-coin-metal="custom"]'))); await settle(page); await tab(page, 'component'); seq.push(['custom', await face()]); }
    if (other) { await page.evaluate((m) => Q1.click(Q1.P().querySelector(`[data-coin-metal="${m}"]`)), other); await settle(page); await tab(page, 'component'); seq.push([other, await face()]); }
    const own = await page.evaluate(() => [...Q1.P().querySelectorAll('[data-coin-metal]')].filter(Q1.vis).every(Q1.ownSlot));
    row('A15', seq.length === 2 && seq[0][1] && !seq[1][1], `62 재질 ${JSON.stringify(ms)} · 앞·옆면 색 보임 ${JSON.stringify(seq)} · 단추마다 제 칸 ${own}`); }
  // A16 63 Highlight 선 꼴
  await open(page, '63'); await tab(page, 'component');
  { const out = []; for (const s of ['line', 'wavy', 'marker']) { const ok = await page.evaluate((x) => !!Q1.P().querySelector(`[data-style="${x}"]`), s); if (!ok) { out.push([s, '없음']); continue; }
      const own = await page.evaluate((x) => Q1.ownSlot(Q1.P().querySelector(`[data-style="${x}"]`)), s);
      const ch = await changes(page, `Q1.click(Q1.P().querySelector('[data-style="${s}"]'))`); await tab(page, 'component');
      const wv = await page.evaluate(() => [...Q1.P().querySelectorAll('.stk-hlb-wavy-row')].some(Q1.vis)); out.push([s, own, ch, wv]); }
    row('A16', out.every((x) => x[1] === true && (x[0] === 'line' || x[2]) && x[3] === (x[0] === 'wavy')), `63 [꼴·제 칸·바뀜·진폭 줄] ${JSON.stringify(out)}`); }
  // A17 65 Arrow Line
  await open(page, '65'); await tab(page, 'component');
  { const grp = await page.evaluate(() => Object.fromEntries(['arrow-kind', 'arrow-head', 'arrow-tip'].map((a) => [a, [...Q1.P().querySelectorAll(`[data-${a}]`)].filter(Q1.vis).map((b) => [b.dataset[a.replace(/-(\w)/, (_, c) => c.toUpperCase())], Q1.ownSlot(b)])])));
    const kinds = []; for (const [k] of grp['arrow-kind'] || []) { const ch = await changes(page, `Q1.click(Q1.P().querySelector('[data-arrow-kind="${k}"]'))`); await tab(page, 'component');
      kinds.push([k, ch, await page.evaluate(() => Q1.vis(Q1.$('stk-arrow-bend-row'))), await page.evaluate(() => Q1.vis(Q1.$('stk-arrow-reroll-row')))]); }
    const n = Object.fromEntries(Object.entries(grp).map(([a, l]) => [a, l.length])); const own = Object.values(grp).flat().every((x) => x[1]);
    const cond = kinds.every(([k, , bend, rr]) => bend === (k === 'curve') && rr === (k === 'hand'));
    row('A17', n['arrow-kind'] === 4 && n['arrow-head'] === 3 && n['arrow-tip'] === 2 && own && cond && kinds.filter((x) => x[1]).length >= 3, `65 수 ${JSON.stringify(n)} · 제 칸 ${own} · [종류·바뀜·휨·다시섞기] ${JSON.stringify(kinds)}`); }
  // A18 73 Marking
  await open(page, '73'); await tab(page, 'component');
  { const n = await page.evaluate(() => Object.fromEntries(['count-style', 'count-shape', 'label-pos'].map((a) => { const L = [...Q1.P().querySelectorAll(`[data-${a}]`)].filter(Q1.vis); return [a, [L.length, L.every(Q1.ownSlot)]]; })));
    const rows = () => page.evaluate(() => [Q1.vis(Q1.$('stk-count-start-row')), Q1.vis(Q1.$('stk-count-renumber-row'))]);
    const r0 = await rows(); await page.evaluate(() => Q1.click(Q1.P().querySelector('[data-count-style="icon"]'))); await settle(page); await tab(page, 'component'); const r1 = await rows();
    await page.evaluate(() => Q1.click(Q1.P().querySelector('[data-count-style="num"]'))); await settle(page); await tab(page, 'component'); const r2 = await rows();
    row('A18', n['count-style'][0] === 3 && n['count-shape'][0] === 3 && n['label-pos'][0] === 4 && Object.values(n).every((x) => x[1]) && r0.every(Boolean) && !r1.some(Boolean) && r2.every(Boolean), `73 [수·제 칸] ${JSON.stringify(n)} · Start·Renumber 숫자 ${r0} → 아이콘 ${r1} → 숫자 ${r2}`); }
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('Q1 B 주석', async ({ page }) => {
  test.setTimeout(180000); const errs = await boot(page); const A = 'x:showAnnotationProperties';
  await open(page, A);
  { await page.evaluate(() => Q1.set('annot-label-w-mode', 'fixed')); await settle(page);
    const w = await page.evaluate(() => { const m = Q1.$('annot-label-w-mode'); const s = m?.closest('[data-rid]'); const n = s && [...s.querySelectorAll('input[type=number]')].find(Q1.live); return { rid: Q1.rid(m), n: n?.id || '' }; });
    const chW = w.n ? await changes(page, `Q1.set('${w.n}', 220)`) : false;
    const pads = await page.evaluate(() => [...(Q1.sec('size')?.querySelectorAll('input[type=number]') || [])].filter((e) => Q1.live(e) && /pad/.test(e.id)).map((e) => e.id));
    const lab = () => page.evaluate(() => { const l = Q1.blk()?.querySelector('[class*="label"]'); const c = l && getComputedStyle(l); return c ? [c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft].join(' ') : ''; });
    const p0 = await lab(); await page.evaluate(() => Q1.set('annot-label-pad-num', Number(Q1.$('annot-label-pad-num').value || 0) + 7)); await settle(page); const p1 = await lab();
    row('B1', !!w.n && chW && pads.length === 1 && p0 !== p1 && new Set(p1.split(' ')).size <= 2, `너비 줄 ${w.rid} 칸 ${w.n} 220 바뀜 ${chW} · 패딩 칸 ${JSON.stringify(pads)} · 라벨 패딩 ${p0} → ${p1}`); }
  { const a = await align6(page);
    const chs = []; for (const k of ['l', 'c', 'r']) chs.push(await changes(page, `Q1.click(document.querySelector('#panel-right [data-float-align-row="flow"] [data-float-align="${k}"]'))`));
    const w = await rowWrap(page); await redraw(page); const b = await align6(page);
    const secOk = !!a && ['l', 'c', 'r'].every((k) => a[k] === 'on') && ['t', 'm', 'b'].every((k) => a[k] === 'lock');
    const rowOk = !!b && ['t', 'm', 'b'].every((k) => b[k] === 'on') && ['l', 'c', 'r'].every((k) => b[k] === 'lock');
    row('B2', secOk && chs.filter(Boolean).length >= 2, `주석 Design Position 섹션 안(음성) ${sum6(a)} · 가로 누름 바뀜 ${JSON.stringify(chs)}`);
    console.log(`[Q1 탐침] B2+ 주석 가로 줄 안(양성 · 시험이 .row 감쌈 = 앱엔 주석 가로 줄 장면 없음 flowalign6-3456:22) 부모 ${JSON.stringify(w)} → ${sum6(b)} · 세로 풀림 ${rowOk}`); }
  { const ids = await page.evaluate(() => { const s = Q1.sec('fill'); return s ? [...s.querySelectorAll('input')].filter((e) => /-hex$/.test(e.id) && Q1.live(e)).map((e) => e.id) : []; });
    const chs = []; for (const i of ids) chs.push(await changes(page, `Q1.set('${i}', '${chs.length ? 'd53a3a' : '3ad57b'}')`));
    const whole = await page.evaluate(() => { const s = Q1.sec('fill'); const h = s && [...s.querySelectorAll('input')].find((e) => /-hex$/.test(e.id)); const r = h?.closest('[data-rid]'); return { rid: Q1.rid(h), whole: !!r && 'stdWhole' in r.dataset, mod: r?.dataset.mod || '' }; });
    row('B3', ids.length >= 2 && chs.every(Boolean), `Fill hex ${JSON.stringify(ids)} 바뀜 ${JSON.stringify(chs)} · 줄 ${JSON.stringify(whole)}(현빈 261223 ② 한 몸)`); }
  await tab(page, 'component');
  { const own = await page.evaluate(() => ['annot-label-mode-text', 'annot-label-mode-image'].map((i) => !!Q1.$(i) && Q1.ownSlot(Q1.$(i))));
    await page.evaluate(() => Q1.click('annot-label-mode-image')); await settle(page); await tab(page, 'component');
    const up = await page.evaluate(() => Q1.live(Q1.$('annot-label-img-upload')));
    row('B4', own.every(Boolean) && up, `글/그림 제 칸 ${JSON.stringify(own)} · 그림 판 올리기 산 ${up}`); }
  await tab(page, 'design');
  { const r = await page.evaluate(() => { const s = Q1.sec('size'); const n = s && [...s.querySelectorAll('input[type=number]')].filter(Q1.live); const ratio = s ? [...s.querySelectorAll('button,input')].filter((e) => Q1.vis(e) && /ratio/i.test(`${e.id} ${e.title}`)).map((e) => e.id) : []; return { n: (n || []).map((e) => e.id), ratio }; });
    const ch = r.n.length ? await changes(page, `Q1.set('${r.n[0]}', Number(Q1.$('${r.n[0]}').value || 80) + 20)`) : false;
    row('B5', r.n.length >= 1 && ch && !r.ratio.length, `그림 판 Layout 숫자 ${JSON.stringify(r.n)} 바뀜 ${ch} · 비율 ${JSON.stringify(r.ratio)}`); }
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('Q1 C 페이지·목업·벡터', async ({ page }) => {
  test.setTimeout(240000); const errs = await boot(page);
  await open(page, '75');
  const opts = () => page.evaluate(() => ({ cols: Q1.live(Q1.$('page-grid-cols')), pre: [...document.querySelectorAll('#page-grid-col-presets .prop-preset-btn, [data-page-grid-preset]')].filter(Q1.vis).map((b) => b.textContent.trim()) }));
  const grid = async () => { if (!(await page.evaluate(() => Q1.$('page-grid-on')?.checked))) { await page.evaluate(() => Q1.click('page-grid-on')); await settle(page); } };
  const ob = async () => { await page.evaluate(() => Q1.click('page-grid-opts-btn')); await settle(page); };
  await grid(); const o0 = await opts(); await ob(); const o1 = await opts(); await ob(); const o2 = await opts();
  row('C1', !o0.cols && o1.cols && o1.pre.join() === '6,12' && !o2.cols && !o2.pre.length, `75 그리드 켬 닫힘 ${JSON.stringify(o0)} → 열림 ${JSON.stringify(o1)} → 닫힘 ${JSON.stringify(o2)}`);
  { const c2 = async (lbl) => { await grid(); if (!(await opts()).cols) await ob();
      await page.evaluate(() => Q1.set('page-grid-cols', 5)); await settle(page); await redraw(page); await grid(); if (!(await opts()).cols) await ob(); const v5 = await valOf(page, 'page-grid-cols');
      await page.evaluate(() => Q1.click([...document.querySelectorAll('#page-grid-col-presets .prop-preset-btn, [data-page-grid-preset]')].find((b) => b.textContent.trim() === '6'))); await settle(page); const v6 = await valOf(page, 'page-grid-cols'); return [lbl, v5, v6]; };
    const on = await c2('켬'); await page.evaluate(() => { window.dstdApply.FAMILY.misc = false; }); await redraw(page); const off = await c2('misc 끔'); await page.evaluate(() => { window.dstdApply.FAMILY.misc = true; }); await redraw(page);
    row('C2', [on, off].every((x) => x[1] === '5' && x[2] === '6'), `[판·다시 그린 뒤·프리셋 6 뒤] ${JSON.stringify([on, off])}`); }
  { const st = () => page.evaluate(() => [Q1.$('page-export-toggle')?.getAttribute('aria-expanded'), Q1.vis(Q1.$('page-export-form'))]);
    const s0 = await st(); await page.evaluate(() => Q1.click('page-export-toggle')); await settle(page); const s1 = await st(); await page.evaluate(() => Q1.click('page-export-toggle')); await settle(page); const s2 = await st();
    row('C3', s0[1] !== s1[1] && s1[1] !== s2[1], `75 Export [aria·폼 보임] ${JSON.stringify([s0, s1, s2])}`); }
  await open(page, '58');
  { const bs = await page.evaluate(() => [...document.querySelectorAll('#mkp-shadow-group button')].filter(Q1.vis).map((b, i) => [i, b.title || b.textContent.trim(), Q1.ownSlot(b), b.classList.contains('active')]));
    const chs = []; for (const [i, , , act] of [...bs].sort((a, b) => a[3] - b[3])) chs.push([i, act, await changes(page, `Q1.click([...document.querySelectorAll('#mkp-shadow-group button')].filter(Q1.vis)[${i}])`)]);
    row('C4', bs.length >= 2 && bs.every((x) => x[2]) && chs.filter((x) => !x[1]).every((x) => x[2]), `58 그림자 단추 ${JSON.stringify(bs.map((x) => [x[1], x[2]]))} · [i·처음 켜짐·바뀜] ${JSON.stringify(chs)}`); }
  await open(page, '58');
  { const a = await align6(page); const w = await rowWrap(page); await redraw(page); const b = await align6(page);
    const secOk = !!a && ['l', 'c', 'r'].every((k) => a[k] === 'on') && ['t', 'm', 'b'].every((k) => a[k] === 'lock'); const rowOk = !!b && ['t', 'm', 'b'].every((k) => b[k] === 'on') && ['l', 'c', 'r'].every((k) => b[k] === 'lock');
    console.log(`[Q1 탐침] C6 58 정렬 6 섹션 안(음성) ${sum6(a)} · 가로 줄 안(양성 · .row data-layout 걷음 = 앱 가로 줄) 부모 ${JSON.stringify(w)} → ${sum6(b)} · 섹션 꼴 ${secOk} · 세로 풀림 ${rowOk}`); }
  await open(page, '69m');
  { const r = await page.evaluate(() => ({ g0: Q1.live(Q1.$('vb-g0-hex')), g1: Q1.live(Q1.$('vb-g1-hex')), v1: Q1.$('vb-g1-hex')?.value }));
    const ch = await changes(page, "Q1.set('vb-g0-hex', '3ad57b')"); const svg = await page.evaluate(() => Q1.blk().innerHTML.toLowerCase());
    const v1b = await valOf(page, 'vb-g1-hex'); const only = svg.includes('3ad57b') && v1b === r.v1;
    // 한 색 벡터 = 부위 색 줄 없음
    await page.evaluate(async () => { window.__q1B = new Set(document.querySelectorAll('.vector-block')); window.deselectAll?.(); window.selectSection?.([...document.querySelectorAll('#canvas .section-block')].pop()); await window.addVectorBlock('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#ff0000"/></svg>'); });
    await page.waitForFunction(() => [...document.querySelectorAll('.vector-block')].some((e) => !window.__q1B.has(e)), null, { timeout: 15000 });
    await page.evaluate(() => { const b = [...document.querySelectorAll('.vector-block')].find((e) => !window.__q1B.has(e)); window.__q1Id = b.id || null; window.__q1El = b; }); await redraw(page);
    const one = await page.evaluate(() => ({ g0: Q1.live(Q1.$('vb-g0-hex')), g1: Q1.live(Q1.$('vb-g1-hex')) }));
    row('C5', r.g0 && r.g1 && ch && only && !one.g1, `69m 두 색 부위 칸 ${JSON.stringify(r)} · g0 바꿈 블럭 바뀜 ${ch} · 그 부위만(g1 ${r.v1}→${v1b}) ${only} · 한 색 벡터 부위 칸 ${JSON.stringify(one)}`); }
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('Q1 D 빈 절 · E 깃발 끔', async ({ page }) => {
  test.setTimeout(240000); const errs = await boot(page);
  await open(page, '37');
  { const a = await page.evaluate(() => !!Q1.sec('effects'));
    await page.evaluate(() => window.updateGridBlock?.(window.__q1Id, { blockBg: { on: true } })); await redraw(page);
    const b = await page.evaluate(() => { const s = Q1.sec('effects'); return { s: !!s, live: Q1.ctls(s).map((e) => e.id || e.className) }; });
    row('D1', !a && b.s && b.live.length > 0, `37 배경 끔 Effects ${a} → 켬 ${JSON.stringify(b)}`); }
  { const out = []; for (const n of ['38', '43']) { await open(page, n); for (const t of ['design', 'component']) { await tab(page, t);
      const empty = await page.evaluate(() => [...Q1.P().querySelectorAll('.prop-section[data-sec]')].filter(Q1.vis).filter((s) => !Q1.ctls(s).length && !s.querySelector('.ui-fold[aria-expanded="false"]')).map((s) => s.dataset.sec)); out.push([n, t, empty]); } }
    row('D2', out.every((x) => !x[2].length), `빈 절(산 칸 0·펼친 채) ${JSON.stringify(out)}`); }
  await open(page, '37');
  { const r = await page.evaluate(() => { const s = Q1.sec('gif'); const f = s?.querySelector('.ui-fold,[aria-expanded]'); return { s: !!s, exp: f?.getAttribute('aria-expanded') ?? null }; });
    row('D3', r.s && r.exp === 'false', `37 GIF 절 보임 ${r.s} · 접힘 aria-expanded=${r.exp}`); }
  // E1 모든 깃발 끔 = 옛 패널(표준 표지 0) · 칸 하나 바꿔 동작
  { const OFF = { text: false, asset: false, shape: false, frame: false, card: false, sticker: false, chart: false, misc: false, next: false }; const out = [];
    for (const n of ['59', '60', '75', '58']) { await open(page, n, OFF);
      const r = await page.evaluate(() => ({ std: Q1.P().querySelectorAll('.prop-std,[data-std-doc],[data-rid]').length, num: ([...Q1.P().querySelectorAll('input[type=number]')].find(Q1.live) || {}).id || '' }));
      const before = await page.evaluate((i) => [document.getElementById(i)?.value, Q1.snap(), document.querySelector('#canvas')?.outerHTML], r.num);
      if (r.num) { await page.evaluate((i) => Q1.set(i, Number(document.getElementById(i).value || 0) + 7), r.num); await settle(page); }
      const after = await page.evaluate((i) => [document.getElementById(i)?.value, Q1.snap(), document.querySelector('#canvas')?.outerHTML], r.num);
      out.push({ n, std: r.std, num: r.num, moved: before[1] !== after[1] || before[2] !== after[2] }); }
    row('E1', out.every((x) => x.std === 0 && x.num && x.moved), `깃발 다 끔 [블럭·표준 표지·바꾼 칸·바뀜] ${JSON.stringify(out)} · (옛 패널 바이트 같음 = b60pv «끔 같음» 판)`); }
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('Q1 탐침 앱 손 가로 줄(맑은 판)', async ({ page }) => {
  test.setTimeout(120000); const errs = await boot(page);
  const r = await page.evaluate(async () => { const out = {};
    document.querySelectorAll('#canvas .section-block').forEach((x) => x.remove()); const sec = await window.addSection(); window.deselectAll?.(); window.selectSection(sec);
    for (const t of ['img2', 'img3', 'text-img']) { const before = new Set(document.querySelectorAll('#canvas .row')); let err = ''; try { await window.addPresetRow(t); } catch (e) { err = String(e).slice(0, 80); }
      const nw = [...document.querySelectorAll('#canvas .row')].filter((x) => !before.has(x)); out[t] = { 새줄: nw.length, layout: nw.map((x) => x.dataset.layout), 방향: nw.map((x) => getComputedStyle(x).flexDirection), 아래: [...new Set(nw.flatMap((x) => [...x.children].map((c) => c.className.split(' ')[0])))], err }; }
    const B = [...document.querySelectorAll('#canvas [class*="-block"]')].filter((e) => !e.matches('.section-block'));
    out.블럭 = B.length; out.v = B.filter((e) => window.flowCrossAxis(e) === 'v').map((e) => e.className.split(' ')[0]); out.부모 = [...new Set(B.map((e) => `${e.className.split(' ')[0]}<${e.parentElement.className.split(' ')[0]}:${getComputedStyle(e.parentElement).display}/${getComputedStyle(e.parentElement).flexDirection}`))];
    return out; });
  console.log(`[Q1 탐침] 앱 손 가로 줄(맑은 판) ${JSON.stringify(r)}`);
  expect(errs, errs.join(' | ')).toEqual([]);
});
