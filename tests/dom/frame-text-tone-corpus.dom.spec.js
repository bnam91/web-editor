/* frame-text-tone-corpus.dom.spec.js — 0.9.13 FRAME-TEXT-AUTO-TONE-01 조건(현빈 «0.9.13 에 넣어라» · 대성 261128): «손 안 댄 옛 문서 = 무변»
 *   말뭉치 = 씨앗 고정 생성 문서 N(기본 300 · 프레임 칠 어두움/밝음/그라데이션/그림/반투명 · 중첩 · 사용자 색/없음 · 자유배치 · 그리드·표·섹션 배경 섞음)
 *          + 옛 꼴 7(면별 테두리·sub-section-inner·stack row 직속 글·자유 프레임·프레임 배경/섹션 배경/프레임 높이 되살림) + templates/ 전부(넣기 길)
 *   길 = 열기(innerHTML + rebindAll) · 페이지 전환 · undo · redo · 섹션 붙여넣기 · 템플릿 넣기 → 글자색 투영(인라인 color · data-tone-auto) 견줌 «바뀐 문서 0/N»
 *   양성대조 = ⓐ(updateFrameBlock 배경 #111111) 한 번 → 바뀐 문서 > 0 · 바닥(CTL)에선 이 줄만 빨강이 정상(기능 없음).
 *   TONE_CORPUS_OUT=<파일> 이면 (문서·길 → 직렬 지문 FNV) 을 적는다 — FIX·CTL 두 런을 견줘 «바이트도 바닥과 같다»를 따로 잰다(마이그레이션 바뀜은 바닥에도 있다). */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { bootApp } = require('./_root-harness.js');

const N = Number(process.env.TONE_CORPUS_N || 300), SEED = 913;
const TPL_DIR = path.join(__dirname, '..', '..', 'templates');
const TPLS = JSON.parse(fs.readFileSync(path.join(TPL_DIR, 'index.json'), 'utf8'))
  .map((e) => { try { return { id: e.id, type: e.type, name: e.name, html: fs.readFileSync(path.join(TPL_DIR, 'canvas', e.id + '.html'), 'utf8') }; } catch { return null; } })
  .filter(Boolean);
const OUT = process.env.TONE_CORPUS_OUT || '';
test.describe.configure({ mode: 'serial' });

/* 페이지 안 공용 부품 — boot 가 window.__corp 로 한 번 세운다 */
function installLib(raw) {
  const CS = '.tb-h1,.tb-h2,.tb-h3,.tb-body,.tb-caption,.tb-label,.tb-bullet';
  const c = document.getElementById('canvas');
  const proj = (root) => [...root.querySelectorAll('.text-block')].map((tb) => { const e = tb.querySelector(CS); return e ? (e.style.color || '') + '|' + (e.dataset.toneAuto ?? '-') : '?'; }).sort();
  const tick = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0))));
  window.__corp = {
    CS, c, proj, tick,
    same: (a, b) => a.length === b.length && a.every((x, i) => x === b[i]),
    ser: () => window.getSerializedCanvas(),
    /* 하네스 원점은 보안 맥락이 아니다(crypto.subtle 없음 · 바닥 4689b2140 실측) ⇒ FNV-1a 두 벌(64비트 꼴) — 견줌용 지문이지 보안 아님 */
    sha: async (s) => { if (raw) return s; let a = 0x811c9dc5, b = 0x01000193 ^ s.length; for (let i = 0; i < s.length; i++) { const k = s.charCodeAt(i); a = Math.imul(a ^ k, 0x01000193) >>> 0; b = Math.imul(b ^ k, 0x5bd1e995) >>> 0; } return a.toString(16).padStart(8, '0') + b.toString(16).padStart(8, '0'); },
    open: async (html) => { c.innerHTML = html; window.rebindAll?.(); await tick(); },
    parsed: (html) => { const t = document.createElement('div'); t.innerHTML = html; return proj(t); },
  };
}

async function boot(page) {
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(installLib, !!process.env.TONE_CORPUS_RAW);   // TONE_CORPUS_RAW=1 = 지문 대신 직렬 원문(두 런 견줄 때 id 정규화해서 바이트 비교)
  /* 그리드·표 조각 = 앱 공장에서 한 번 떠 둔다(손 HTML 사본 0) · 옛 꼴 7 = 프레임 문서 하나에 옛 레시피(frame-text-tone W1~W7 openOld 와 같은 꼴) */
  const kit = await page.evaluate(async () => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((x) => x.remove());
    await window.addSection(); const sec = c.querySelector('.section-block');
    const grab = (fn) => { const seen = new Set(sec.querySelectorAll('.section-inner > *')); window.deselectAll(); window.selectSection(sec); window._activeFrame = null; try { fn(); } catch (e) { return ''; } const n = [...sec.querySelectorAll('.section-inner > *')].find((x) => !seen.has(x)); return n ? n.outerHTML : ''; };
    const grid = grab(() => window.addGridBlock?.()), table = grab(() => window.addTableBlock?.());
    sec.querySelector('.section-inner').innerHTML = '';
    const ids = []; let f = null;
    for (const k of ['h3', 'body']) {
      window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
      const seen = new Set(c.querySelectorAll('.text-block')); window.addTextBlock(k, { content: '글 ' + k });
      const tb = [...c.querySelectorAll('.text-block')].find((x) => !seen.has(x));
      if (!f) f = tb.closest('.frame-block'); else if (!f.contains(tb)) { const w = tb.closest('.frame-block'); f.appendChild(tb); if (w && w !== f && !w.querySelector('.text-block')) w.remove(); }
      ids.push(tb.id);
    }
    const old = {};
    for (const recipe of ['side-border', 'sub-inner', 'stack-row', 'free', 'frame-bg', 'sec-bg', 'frame-h']) {
      const t = document.createElement('div'); t.innerHTML = c.innerHTML;
      const F = t.querySelector('#' + f.id); F.style.backgroundColor = '#111111';
      if (recipe === 'side-border') { Object.assign(F.dataset, { borderWidth: '2', borderStyle: 'solid', borderColor: '#888888', strokeWidthTop: '6' }); F.style.border = '2px solid #888888'; F.style.borderWidth = '6px 2px 2px 2px'; }
      if (recipe === 'sub-inner') { F.classList.replace('frame-block', 'sub-section-block'); const inn = document.createElement('div'); inn.className = 'sub-section-inner'; [...F.childNodes].forEach((n) => inn.appendChild(n)); F.appendChild(inn); }
      if (recipe === 'stack-row') { const row = document.createElement('div'); row.className = 'row'; row.dataset.layout = 'stack'; F.appendChild(row); row.appendChild(t.querySelector('#' + ids[1])); }
      if (recipe === 'free') F.dataset.freeLayout = 'true';
      if (recipe === 'frame-bg') { F.style.backgroundColor = ''; F.dataset.bg = '#111111'; }
      if (recipe === 'sec-bg') { const s = t.querySelector('.section-block'); s.dataset.bg = '#222222'; s.style.backgroundColor = ''; }
      if (recipe === 'frame-h') { F.dataset.height = '300'; F.style.height = ''; F.style.minHeight = ''; }
      old['old:' + recipe] = t.innerHTML;
    }
    return { grid, table, old };
  });
  return { errs, kit };
}

/* 씨앗 고정 생성(mulberry32) — 같은 N·씨앗이면 FIX·CTL 이 같은 문서를 본다 */
function genDocs(n, seed, kit) {
  let a = seed >>> 0;
  const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = (xs) => xs[Math.floor(rnd() * xs.length)];
  const FILL = ['', '', 'background-color:#111111;', 'background-color:#1e2a44;', 'background-color:#ffffff;', 'background-color:#f2e8d5;',
    'background:linear-gradient(#000000, #333333);', 'background-color:#222222;background-image:url(a.png);', 'background-color:rgba(0, 0, 0, 0.6);', 'background-color:transparent;'];
  const SEC = ['', '', 'background-color:#101010;', 'background-color:#fafafa;', 'background-color:#2b2b2b;'];
  const KIND = ['h1', 'h2', 'h3', 'body', 'body', 'caption', 'label'];
  const TYPE = { h1: 'heading', h2: 'heading', h3: 'heading', body: 'body', caption: 'caption', label: 'label' };
  const USER = ['', '', '', 'color:#333333;', 'color:#ff0000;', 'color:#ffffff;', 'color:#f2f2f2;'];
  const docs = [];
  for (let i = 0; i < n; i++) {
    let u = 0; const id = (p) => `${p}_k${i}_${u++}`;
    const text = () => { const k = pick(KIND), s = pick(USER); return `<div class="text-block" data-type="${TYPE[k]}" id="${id('tb')}"><div class="tb-${k}"${s ? ` style="${s}"` : ''} contenteditable="false">글 ${k} ${i}</div></div>`; };
    const frame = (d) => {
      const kids = []; const m = 1 + Math.floor(rnd() * 3);
      for (let j = 0; j < m; j++) kids.push(d < 2 && rnd() < 0.3 ? frame(d + 1) : text());
      const f = pick(FILL), bg = /background-color:(#[0-9a-f]{6})/i.exec(f), free = rnd() < 0.25;
      return `<div class="frame-block" id="${id('fr')}" data-type="frame"${bg ? ` data-bg="${bg[1]}"` : ''}${free ? ' data-free-layout="true"' : ''} style="${f}${free ? 'position:relative;min-height:200px;' : ''}">${kids.join('')}</div>`;
    };
    const secs = [];
    const ns = 1 + Math.floor(rnd() * 2);
    for (let si = 0; si < ns; si++) {
      const parts = []; const m = 1 + Math.floor(rnd() * 3);
      for (let j = 0; j < m; j++) { const r = rnd(); parts.push(r < 0.12 && kit.grid ? kit.grid.replace(/id="([^"]+)"/g, (_, x) => `id="${x}_k${i}_${si}${j}"`) : r < 0.2 && kit.table ? kit.table.replace(/id="([^"]+)"/g, (_, x) => `id="${x}_k${i}_${si}${j}"`) : r < 0.35 ? text() : frame(0)); }
      const sb = pick(SEC), sbg = /background-color:(#[0-9a-f]{6})/i.exec(sb);
      secs.push(`<div class="section-block" id="${id('sec')}" data-section="${si + 1}"${sbg ? ` data-bg="${sbg[1]}"` : ''} style="${sb}"><div class="section-hitzone"></div><div class="section-inner">${parts.join('')}</div></div>`);
    }
    docs.push(['gen:' + i, secs.join('')]);
  }
  return docs.concat(Object.entries(kit.old));
}

const report = (op, r) => { console.log(`[corpus] ${op} 바뀐 문서 ${r.changed.length}/${r.n}` + (r.changed.length ? ' · 앞 다섯 ' + r.changed.slice(0, 5).join(' ') : '')); };
const shas = {};
test.afterAll(() => { if (OUT) fs.writeFileSync(OUT, JSON.stringify(shas, null, 0)); });

test('M0 [전제] 말뭉치 세움 — 생성 N · 옛 꼴 7 · 템플릿 · 그리드·표 조각', async ({ page }) => {
  const { errs, kit } = await boot(page);
  const docs = genDocs(N, SEED, kit);
  console.log(`[corpus] 문서 ${docs.length}(생성 ${N} + 옛 꼴 ${Object.keys(kit.old).length}) · 템플릿 ${TPLS.length} · 그리드 조각 ${kit.grid ? 'O' : 'X'} · 표 조각 ${kit.table ? 'O' : 'X'}`);
  expect(Object.keys(kit.old).length).toBe(7);
  expect(TPLS.length).toBeGreaterThan(0);
  expect(errs, errs.join('\n')).toEqual([]);
});

for (const op of ['open', 'page', 'undo', 'redo', 'paste']) {
  test(`M ${op} — 손 안 댄 문서 글자색 투영 무변(바뀐 문서 0/N)`, async ({ page }) => {
    test.setTimeout(15 * 60 * 1000);
    const { errs, kit } = await boot(page);
    const docs = genDocs(N, SEED, kit);
    const r = await page.evaluate(async ([op, docs]) => {
      const { CS, c, proj, tick, same, ser, sha, open, parsed } = window.__corp;
      const changed = [], out = {};
      const st = window.state, A = st.currentPageId;
      if (op === 'page') { const cur = st.pages.find((p) => p.id === A) || st.pages[0]; st.pages.push({ ...cur, id: 'pg_corpus', name: '말뭉치', canvas: '' }); }
      for (const [k, html] of docs) {
        const p0 = parsed(html);
        let p1, raw = /data-tone-auto/.test(html);
        if (op === 'open') { await open(html); p1 = proj(c); }
        else if (op === 'page') {
          if (window.state.currentPageId !== A) { window.switchPage(A); await tick(); }
          st.pages.find((p) => p.id === 'pg_corpus').canvas = html; window.switchPage('pg_corpus'); await tick(); p1 = proj(c);
        } else if (op === 'undo' || op === 'redo') {
          await open(html); const pOpen = proj(c);
          window.clearHistory?.(); window.pushHistory?.();
          const e = c.querySelector(CS); if (e) e.textContent = e.textContent + '·';
          window.pushHistory?.(); await window.undo?.(); await tick();
          if (op === 'redo') { await window.redo?.(); await tick(); }
          p1 = proj(c); if (!same(pOpen, p0)) { changed.push(k + '(열기)'); continue; }
        } else if (op === 'paste') {
          await open(html); const sec = c.querySelector('.section-block'), pSec = proj(sec), had = new Set(c.querySelectorAll('.section-block'));
          window.deselectAll(); window.selectSection(sec); window.copySelected(); await window.pasteClipboard(); await tick();
          const nu = [...c.querySelectorAll('.section-block')].filter((x) => !had.has(x));
          if (!nu.length) { changed.push(k + '(붙여넣기 안 됨)'); continue; }
          if (!same(pSec, nu.flatMap((x) => proj(x)).sort())) changed.push(k);
          out[k] = await sha(ser()); continue;
        }
        if (!same(p0, p1) || (!raw && /data-tone-auto/.test(ser()))) changed.push(k);
        out[k] = await sha(ser());
      }
      return { n: docs.length, changed, out };
    }, [op, docs]);
    report(op, r);
    for (const [k, v] of Object.entries(r.out)) shas[op + '/' + k] = v;
    expect(r.changed, `${op} 바뀐 문서`).toEqual([]);
    expect(errs, errs.join('\n')).toEqual([]);
  });
}

test('M tpl — templates/ 넣기(빈 문서 · 옛 꼴 면별 테두리 문서 위) 글자색 투영 무변', async ({ page }) => {
  test.setTimeout(10 * 60 * 1000);
  const { errs, kit } = await boot(page);
  const r = await page.evaluate(async ([tpls, base]) => {
    const { c, proj, tick, same, ser, sha, open, parsed } = window.__corp;
    const changed = [], out = {}, notIn = [];
    for (const [bk, bhtml] of Object.entries(base)) {
      for (const t of tpls) {
        await open(bhtml); const pBase = proj(c), nBlocks = c.querySelectorAll('*').length;
        const real = { loadTemplateCanvas: async () => t.html };   // 하네스 electronAPI = Proxy(넣은 키 무시) → coin-sticker :585 꼴
        window.electronAPI = new Proxy(real, { get: (o, key) => (key in o ? o[key] : () => Promise.resolve(null)) });
        window.deselectAll(); window.selectSection(c.querySelector('.section-block'));
        try { await window.insertTemplate({ id: t.id, type: t.type, name: t.name }); } catch (e) { notIn.push(t.id + ':' + e.message); continue; }
        await tick();
        if (c.querySelectorAll('*').length === nBlocks) { notIn.push(t.id); continue; }
        const want = pBase.concat(parsed(t.html)).sort();
        const k = bk + '+' + t.id;
        if (!same(want, proj(c)) || /data-tone-auto/.test(ser())) changed.push(k);
        out[k] = await sha(ser());
      }
    }
    return { n: Object.keys(base).length * tpls.length, changed, out, notIn };
  }, [TPLS, { empty: '<div class="section-block" id="secE" data-section="1"><div class="section-hitzone"></div><div class="section-inner"></div></div>', 'old:side-border': kit.old['old:side-border'] }]);
  report('tpl', r);
  console.log(`[corpus] tpl 안 들어온 것 ${r.notIn.length}${r.notIn.length ? ' · ' + r.notIn.slice(0, 5).join(' ') : ''}`);
  for (const [k, v] of Object.entries(r.out)) shas['tpl/' + k] = v;
  expect(r.n - r.notIn.length, '[전제] 들어온 템플릿 있음').toBeGreaterThan(0);
  expect(r.changed, 'tpl 바뀐 문서').toEqual([]);
  expect(errs, errs.join('\n')).toEqual([]);
});

test('M pos [양성대조] ⓐ 프레임 배경 #111111 한 번 → 바뀐 문서 > 0', async ({ page }) => {
  test.setTimeout(10 * 60 * 1000);
  const { errs, kit } = await boot(page);
  const docs = genDocs(N, SEED, kit);
  const r = await page.evaluate(async ([docs]) => {
    const { c, proj, tick, same, ser, sha, open, parsed } = window.__corp;
    const changed = [];
    for (const [k, html] of docs) {
      await open(html); const p0 = proj(c);
      const f = [...c.querySelectorAll('.frame-block')].find((x) => x.querySelector('.text-block') && !x.closest('.grid-block, .table-block'));
      if (!f || !f.id) continue;
      window.updateFrameBlock(f.id, { bg: '#111111' }); await tick();
      if (!same(p0, proj(c))) changed.push(k);
    }
    return { n: docs.length, changed };
  }, [docs]);
  console.log(`[corpus] pos(ⓐ 한 번) 바뀐 문서 ${r.changed.length}/${r.n}`);
  expect(r.changed.length).toBeGreaterThan(0);
  expect(errs, errs.join('\n')).toEqual([]);
});
