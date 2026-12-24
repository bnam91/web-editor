/* component-tab-import — Component 탭 import 재조립 시험(T 손 · PLAN-ctab-import-261225 ③ «시험» 덧)
 * 블럭 목록 = 카탈로그 절 문서 js/dstd/sections.js 의 section-component-*@main 전부(손 목록 0 · 문서가 늘면 시험도 늚)
 * 깃발 다 켬(dstdApply.FAMILY 전부 true · component-tab-catalog 와 같은 꼴)에서 블럭마다 셋:
 *   ⓘ 문서 = 절: 머리 줄 state 마다 앱 절(data-sec-state 같음 · Design 탭 아님) data-std-doc = 문서 id · 문서 줄 rid 마다 .prop-std .lrow[data-rid]
 *      (mod 줄 = .cat-mod[data-rid] · keepOld 줄 = 그 절 안 어딘가 #id 또는 [data-rid]) · .prop-std-rest 칸 0
 *   ⓛ 잃는 칸 0: 문서 줄 note 첫 #id 중 깃발 끔 패널에 있던 것 = 깃발 켬 패널의 탭 절 안
 *   ⓥ 값 반영: 문서 절 .prop-std 안 첫 켜진 칸 바꿈 → 블럭 DOM·dataset 바뀜
 * 깃발 끔 = 바탕 6ecb8848a 패널(휘발 거름) — 묶음마다 블럭 하나 · 픽스처 = CTI_WRITE=1 GD1001_ROOT=<6ecb8848a 판> 로 한 번 찍음
 * 37 인포 = 바탕은 component-tab-catalog ⓕ 몫(여기 안 겹침 · 37 문서 없음)
 * 양성대조: 문서 줄 rid 를 바꾼 사본으로 그리면 ⓘ 빨(rest ≥1 · lrow 없음) · 그린 뒤 lrow 하나 지우면 ⓘ 빨
 * 머리 줄 state 없는 절(29·55 열 · 34 · 43 sec-line) = ⓘ 에서 셈 밖(머리 이름만 있음 · 앱 절 짝 못 정함) — ⓛ 은 셈 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SRC = fs.readFileSync(path.join(__dirname, '..', '..', 'js', 'dstd', 'sections.js'), 'utf8');
const SECTIONS = JSON.parse(SRC.slice(SRC.indexOf('{')).replace(/;\s*$/, ''));
const DOCS = Object.keys(SECTIONS).filter((k) => /^section-component-.+@main$/.test(k)).map((id) => {
  const d = SECTIONS[id], nn = /^section-component-(.+)@main$/.exec(id)[1], parts = [];
  /* 같은 state 머리 여럿 = 한 몫(applyComp 가 state 로 합침 · a3e1af9d8) · state 없는 머리 = 따로 */
  let cur = null;
  for (const r of d.rows) {
    if (r.kind === 'sec') { cur = (r.state && parts.find((p) => p.state === r.state)) || null; if (!cur) parts.push(cur = { state: r.state || null, heads: [], rows: [] }); cur.heads.push(r.rid); continue; }
    /* 첫 #id = 글자로 시작 · 앞이 줄 머리나 빈칸(«01#0» 꼴 거름) · «-{color}» 꼴 = 앞 몫으로 [id^=] */
    const m = /(?:^|\s)#([A-Za-z][\w-]*)/.exec(r.note || ''), x = m && m[1];
    cur?.rows.push({ rid: r.rid, id: x || null, q: x ? (x.endsWith('-') ? `[id^="${x}"]` : `[id="${x}"]`) : null, keep: /keepOld/.test(r.note || ''), mod: !!r.mod, hold: r.hold || null });
  }
  return { id, nn, fam: (/· (\w+) ·/.exec(d.ids.split('\n')[0]) || [])[1], parts };
});
const FIX = path.join(__dirname, 'fixtures', 'cti-off-base-6ecb8848a.json');
const FIX_MD5 = 'ae333118674a4e7c02033af1d2f31ff9';

/* 넣는 식 · 블럭 class — check-census STATES 꼴(같은 번호) · ng/ngc/annotation 만 따로 */
const ADD = {
  '01': ["addTextBlock('h1')", 'text-block'], '02': ["addTextBlock('h2')", 'text-block'], '03': ["addTextBlock('h3')", 'text-block'],
  '04': ["addTextBlock('body')", 'text-block'], '05': ["addTextBlock('caption')", 'text-block'], '06': ["addTextBlock('label')", 'text-block'],
  '07': ["addTextBlock('bullet')", 'text-block'], '08': ['addBlankTextBlock()', 'text-block'], '09': ['addLabelGroupBlock()', 'label-group-block'],
  '10': ['addIconTextBlock()', 'icon-text-block'], '11': ["addSpeechBubbleBlock('left')", 'text-block'], '12': ['addQuoteBlock()', 'quote-block'],
  '13': ["addLinerBlock('arc-up')", 'text-block'], '19': ["addAssetBlock('logo')", 'asset-block'], '20': ['addIconCircleBlock()', 'icon-circle-block'],
  '21': ["addIconifyBlock('material-symbols:home', '', 64)", 'icon-block'], '22': ["addShapeBlock('rectangle')", 'shape-block'],
  '25': ["addShapeBlock('ellipse')", 'shape-block'], '27': ["addShapeBlock('star')", 'shape-block'], '28': ['addFrameBlock()', 'frame-block'],
  '29': ['addGridBlock()', 'grid-block'], '30': ['addTableBlock()', 'table-block'], '31': ['addCanvasBlock()', 'canvas-block'],
  '32': ['addGraphBlock()', 'graph-block'], '33': ['addDividerBlock()', 'divider-block'], '34': ['addGapBlock(undefined,{asSibling:true})', 'gap-block'],
  '35': ['addStepBlock()', 'step-block'], '36': ['addChatBlock()', 'chat-block'], '38': ['addModalBlock()', 'modal-block'],
  '39': ['addBuzzBlock()', 'frame-block'], '41': ['addCertBlock()', 'cert-block'], '42': ['addSlideBlock()', 'slide-block'],
  '43': ['addComparisonBlock()', 'comparison-block'], '44': ['addLaurelBlock()', 'laurel-block'], '45': ['addBridgeBlock()', 'bridge-block'],
  '46': ['addRadialBlock()', 'radial-block'], '47': ['addBanner02Block()', 'banner02-block'], '48': ['addBannerBlock()', 'frame-block'],
  '50': ['addInnerCardBlock()', 'innercard-block'], '55': ['addDuoBlock()', 'grid-block'], '57': ['addMockupBlock()', 'mockup-block'],
  '67': ['addGradientBlock()', 'gradient-block'], '68': ['addZoomBlock()', 'zoom-block'],
  annotation: ['ANNOT', 'annotation-block'], ng: ['NG', 'frame-block'], ngc: ['NGC', 'frame-block'],
};

async function boot(page, on) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await bootApp(page);
  await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
  await setFlags(page, on);
}
const setFlags = (page, on) => page.evaluate((on) => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = on; }); }, on);

/* 블럭 넣고 패널 엶 · 다시 엶 = reopen(page) */
async function openBlock(page, nn) {
  const [add, cls] = ADD[nn] || [];
  if (!add) return { err: `넣는 식 없음(${nn}) — ADD 표에 덧` };
  return page.evaluate(async ({ add, cls }) => {
    const raf = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    window.deselectAll?.();
    const before = new Set(document.querySelectorAll('.' + cls));
    let b = null;
    try {
      window.addSection();
      const sec = [...document.querySelectorAll('.section-block')].pop();
      if (add === 'NG' || add === 'NGC') {
        window.selectSection(sec); sec.classList.add('selected');
        const r = window.addFrameGrid({ cols: 2, rows: 2 });
        const host = r instanceof Element ? r : document.getElementById(r) || [...document.querySelectorAll('.frame-block[data-layout="grid"]')].find((e) => !before.has(e));
        b = add === 'NG' ? host : host && [...host.children].find((k) => window.isFrameGridCell(k));
      } else if (add === 'ANNOT') {
        b = window.makeAnnotationBlock({ points: [[20, 20], [160, 90]], text: 'CTI' }); sec.appendChild(b);
      } else (0, eval)(add);
    } catch (e) { return { err: '넣기 던짐: ' + String(e.stack).split('\n').slice(0, 3).join(' | ') }; }
    for (let k = 0; k < 200 && !b; k++) { b = [...document.querySelectorAll('.' + cls)].filter((e) => !before.has(e)).pop(); if (!b) await new Promise((r) => setTimeout(r, 50)); }
    if (!b) return { err: '블럭 없음 ' + cls };
    if (!b.id) b.id = 'cti_' + Math.random().toString(36).slice(2, 9);
    window.__ctB = b.id;
    window.__ctOpen = async () => {
      const x = document.getElementById(window.__ctB);
      window.deselectAll?.();
      if (x.matches('.frame-block[data-layout="grid"]') || window.isFrameGridCell?.(x)) { x.classList.add('selected'); window._activeFrame = x; window.showFrameProperties(x); } else window.openPanelForBlock(x);
      await raf(); await raf();
    };
    await raf(); await window.__ctOpen();
    const n = document.querySelectorAll('#panel-right .prop-section[data-sec]').length;
    return n ? { id: b.id } : { err: '패널 절 0' };
  }, { add, cls });
}
const reopen = (page) => page.evaluate(() => window.__ctOpen());

/* ⓘ 판 — 블럭 문서의 state 절마다 표(양성대조도 같은 함수) */
const docCheck = (page, doc) => page.evaluate((doc) => {
  const secs = [...document.querySelectorAll('#panel-right .prop-section[data-sec-state]')].filter((s) => s.dataset.secTab !== 'design');
  return doc.parts.filter((p) => p.state).map((p) => {
    const hit = secs.filter((s) => s.dataset.secState === p.state), s = hit[0];
    if (!s) return { state: p.state, fail: ['절 없음'] };
    const fail = [];
    if (hit.length > 1) fail.push(`같은 state 절 ${hit.length}`);
    if (s.dataset.stdDoc !== doc.id) fail.push(`data-std-doc=${s.dataset.stdDoc ?? '없음'}`);
    const q = (v) => `[data-rid="${CSS.escape(v)}"]`;
    for (const r of p.rows) {
      /* hold = 판으로 Design 에 둔 줄 — 이 Component 절 안엔 줄도 칸도 0 */
      if (r.hold) { if (s.querySelector(q(r.rid)) || (r.q && s.querySelector(r.q))) fail.push(`hold:${r.hold} ${r.rid} 가 Component 절 안`); continue; }
      if (r.keep) { if (!(r.q && s.querySelector(r.q)) && !s.querySelector(q(r.rid))) fail.push(`keepOld ${r.rid} 절 안 없음`); continue; }
      if (!s.querySelector(`.prop-std .lrow${q(r.rid)}` + (r.mod ? `, .prop-std .cat-mod${q(r.rid)}` : ''))) fail.push(`lrow ${r.rid} 없음`);
    }
    const restN = [...s.querySelectorAll('.prop-std-rest')].reduce((n, e) => n + e.children.length, 0);
    if (restN) fail.push(`rest ${restN}: ` + [...s.querySelectorAll('.prop-std-rest > *')].map((e) => e.id || e.querySelector('[id]')?.id || e.className).slice(0, 4).join(','));
    return { state: p.state, fail };
  });
}, doc);
const fails = (res) => res.flatMap((r) => r.fail.map((f) => `«${r.state}» ${f}`));

/* 첫 #id 들(선택자 q) — 패널 어디(any) · 탭 절 안(sec) · Design 탭 절 안(design = Component 절 아님 · tabOf 꼴) */
const idsWhere = (page, qs) => page.evaluate((qs) => qs.map((q) => {
  const all = [...document.querySelectorAll('#panel-right ' + q)];
  const comp = (c) => c.dataset.secTab !== 'design' && (['content', 'kind', 'special'].includes(c.dataset.sec) || /^(content|kind|special:)/.test(c.dataset.secState || ''));
  return { q, any: all.length > 0, sec: all.some((e) => e.closest('.prop-section[data-sec]')), design: all.some((e) => { const c = e.closest('.prop-section[data-sec]'); return c && !comp(c); }) };
}), qs);

/* 깃발 끔 패널 — ⓕ37 과 같은 거름 */
/* 블럭 id = <꼴>_<5>_<7> (tb_8zlrs_8o6dyfn · 만들 때마다 다름) */
const offSnap = (page) => page.evaluate(() => document.querySelector('#panel-right .panel-body').outerHTML.replace(/\b[a-z]+_[a-z0-9]{5}_[a-z0-9]{5,}\b/g, 'id#').replace(/asm-p\d+/g, 'asm-p#').replace(/\b(grd|sec|row|blk|cti)_[A-Za-z0-9_-]+/g, '$1_#').replace(/ data-copy-id="[^"]*"/g, '').replace(/\d{5,}/g, '#').replace(/ data-[a-z-]*(seed|time|ts|nonce|uid|rand)[a-z-]*="[^"]*"/g, ''));

test.describe('Component 탭 import — 문서 = 절 (기대 빨: B 묶음 들어오기 전)', () => {
  for (const doc of DOCS) {
    const ids = [...new Set(doc.parts.flatMap((p) => p.rows.map((r) => r.q)).filter(Boolean))];
    const holds = doc.parts.flatMap((p) => p.rows.filter((r) => r.hold === 'design'));
    test(`ⓘ ${doc.nn} — state 절마다 data-std-doc · lrow 다 · rest 0`, async ({ page }) => {
      await boot(page, true);
      const o = await openBlock(page, doc.nn);
      expect(o.err, `[상태] ${doc.nn} 패널 엶`).toBeUndefined();
      const st = doc.parts.filter((p) => p.state);
      expect(st.length, `[문서] ${doc.id} 머리 줄 state 있음(없으면 셈 밖 · 문서 고칠 몫)`).toBeGreaterThan(0);
      const res = await docCheck(page, doc);
      expect(fails(res), `★${doc.nn} ${doc.id}`).toEqual([]);
    });
    test(`ⓛ ${doc.nn} — 잃는 칸 0(끔 패널에 있던 첫 id = 켬 탭 절 안)`, async ({ page }) => {
      await boot(page, false);
      const o = await openBlock(page, doc.nn);
      expect(o.err, `[상태] ${doc.nn} 패널 엶`).toBeUndefined();
      const off = await idsWhere(page, ids);
      await setFlags(page, true); await reopen(page);
      const on = await idsWhere(page, ids);
      const lost = off.filter((x, i) => x.any && !on[i].sec).map((x) => x.q);
      const none = off.filter((x, i) => !x.any && !on[i].any).map((x) => x.q);
      if (holds.length) {
        const h = await idsWhere(page, holds.map((r) => r.q || `[data-rid="${r.rid}"]`));
        expect.soft(h.filter((x) => !x.design).map((x) => x.q), `★${doc.nn} hold:'design' 줄 = 켬 패널 Design 절 안`).toEqual([]);
      }
      if (none.length) console.log(`[ⓛ ${doc.nn} 기본 상태에 없는 id ${none.length}] ${none.join(' ')}`);
      expect(off.some((x) => x.any), `[양성] ${doc.nn} 끔 패널에 문서 id 하나 이상`).toBe(true);
      expect(lost, `★${doc.nn} 잃은 칸(끔엔 있고 켬 탭 절엔 없음)`).toEqual([]);
    });
    test(`ⓥ ${doc.nn} — 문서 절 첫 켜진 칸 바꿈 = 블럭 반영`, async ({ page }) => {
      await boot(page, true);
      const o = await openBlock(page, doc.nn);
      expect(o.err, `[상태] ${doc.nn} 패널 엶`).toBeUndefined();
      const k = await page.evaluate((doc) => {
        document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]')?.click();
        document.querySelectorAll('[data-cti-poke]').forEach((x) => x.removeAttribute('data-cti-poke'));
        const live = (x) => x.getClientRects().length > 0 && !x.matches(':disabled, [readonly]') && !x.closest('[aria-disabled="true"], [data-disabled], [data-std-dim]');
        const secs = [...document.querySelectorAll('#panel-right .prop-section[data-std-doc]')].filter((s) => s.dataset.stdDoc === doc.id);
        if (!secs.length) return { err: `data-std-doc=${doc.id} 절 0(안 이음)` };
        for (const s of secs) for (const row of s.querySelectorAll('.prop-std [data-rid]')) {
          if (row.querySelector('[data-rid]') || row.hasAttribute('data-std-keep-old')) continue;
          const c = [...row.querySelectorAll('select, input:not([type=hidden]):not([type=color]), button')].filter(live);
          const x = c.find((y) => y.matches('select')) || c.find((y) => y.matches('input[type=checkbox], input[type=radio]')) || c.find((y) => y.matches('input')) || c.find((y) => y.matches('button:not([aria-pressed="true"]):not(.active)')) || c[0];
          if (!x) continue;
          x.setAttribute('data-cti-poke', '1');
          const how = x.matches('select') ? 'select' : x.matches('input[type=checkbox], input[type=radio]') ? 'click' : x.matches('input') ? (/hex/.test(x.id) || /^#?[0-9a-f]{6}$/i.test(x.value) ? 'hex' : x.type === 'number' || /^-?[\d.]+$/.test(x.value) ? 'num' : 'text') : 'click';
          return { rid: row.dataset.rid, how, id: x.id || x.className, val: x.value ?? '', idx: x.selectedIndex ?? -1, n: x.options ? x.options.length : 0, max: x.max ?? '' };
        }
        return { err: '문서 절 안 켜진 칸 0' };
      }, doc);
      expect(k.err, `★${doc.nn} 바꿀 칸`).toBeUndefined();
      const snap = () => page.evaluate(() => { const b = document.getElementById(window.__ctB); if (!b) return ''; const r = b.getBoundingClientRect(); return b.outerHTML + '|' + JSON.stringify({ ...b.dataset }) + '|' + Math.round(r.width) + 'x' + Math.round(r.height); });
      const s0 = await snap();
      const c = page.locator('[data-cti-poke]').first();
      await c.scrollIntoViewIfNeeded();
      if (k.how === 'select') await c.selectOption({ index: (k.idx + 1) % k.n });
      else if (k.how === 'hex') { await c.fill(/^#?12AB34$/i.test(k.val) ? '34AB12' : '12AB34'); await c.press('Tab'); }
      else if (k.how === 'num') { const v = parseFloat(k.val) || 0; await c.fill(String(k.max !== '' && v + 7 > parseFloat(k.max) ? v - 7 : v + 7)); await c.press('Tab'); }
      else if (k.how === 'text') { await c.fill(k.val === 'CTI' ? 'CTJ' : 'CTI'); await c.press('Tab'); }
      else { const fc = page.waitForEvent('filechooser', { timeout: 1500 }).catch(() => null); await c.click(); const ch = await fc; if (ch) await ch.setFiles({ name: 'cti.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAADklEQVR4nGP4z8DwH4QBEfcD/ePF9e8AAAAASUVORK5CYII=', 'base64') }); }
      await expect.poll(snap, { timeout: 2500 }).not.toBe(s0).catch(() => {});
      expect((await snap()) !== s0, `★${doc.nn} 값 바꿈 → 블럭 반영 ${JSON.stringify(k)}`).toBe(true);
    });
  }
});

/* 깃발 끔 = 바탕 6ecb8848a — 묶음마다 문서 차례 첫 블럭(37 = component-tab-catalog ⓕ 몫) */
const SAMPLE = Object.values(DOCS.reduce((m, d) => (m[d.fam] ||= d, m), {})).filter((d) => d.nn !== '37');
test.describe('Component 탭 import — 깃발 끔 = 바탕', () => {
  test(`ⓔ 끔 패널 = 바탕 6ecb8848a(묶음마다 하나: ${SAMPLE.map((d) => d.fam + ' ' + d.nn).join(' · ')})`, async ({ page }) => {
    test.setTimeout(120000);
    await boot(page, false);
    const got = {};
    for (const d of SAMPLE) { const o = await openBlock(page, d.nn); expect(o.err, `[상태] ${d.nn}`).toBeUndefined(); got[d.nn] = await offSnap(page); }
    if (process.env.CTI_WRITE) { const s = JSON.stringify(got, null, 1); fs.writeFileSync(FIX, s); console.log('[ⓔ 픽스처 씀] md5 ' + crypto.createHash('md5').update(s).digest('hex') + ' · ROOT ' + (process.env.GD1001_ROOT || '머리')); return; }
    const raw = fs.readFileSync(FIX, 'utf8');
    expect(crypto.createHash('md5').update(raw).digest('hex'), '[픽스처] md5 박은 값과 같음').toBe(FIX_MD5);
    const base = JSON.parse(raw);
    const diff = SAMPLE.filter((d) => got[d.nn] !== base[d.nn]).map((d) => { const a = got[d.nn], b = base[d.nn] || ''; let k = 0; while (k < a.length && a[k] === b[k]) k++; return `${d.nn} @${k} «${a.slice(Math.max(0, k - 60), k + 80)}» ↔ «${b.slice(Math.max(0, k - 60), k + 80)}»`; });
    expect(diff, '★깃발 끔 패널(거른 뒤) = 바탕').toEqual([]);
  });
});

/* 양성대조 — ⓘ 판이 빨이 되는지(01 = A0 증명 블럭 · 이은 블럭 하나 있어야 뜻 있음) */
test.describe('Component 탭 import — 양성대조', () => {
  const doc = DOCS.find((d) => d.nn === '01');
  test('ⓟ1 문서 줄 rid 바꾼 사본으로 그림 → ⓘ 빨(lrow 없음 · rest ≥1) · 되돌리면 초', async ({ page }) => {
    await boot(page, true);
    const o = await openBlock(page, '01');
    expect(o.err, '[상태] 01').toBeUndefined();
    expect(fails(await docCheck(page, doc)), '[전제] 01 ⓘ 초(이은 블럭)').toEqual([]);
    const row = doc.parts.find((p) => p.state).rows[0];
    await page.evaluate(async ({ id, rid }) => {
      const S = (await import('/js/dstd/sections.js')).default;
      window.__ctiDoc = S[id];
      S[id] = { ...S[id], rows: S[id].rows.map((r) => (r.rid === rid ? { ...r, rid: 'cti-pc-gone' } : r)) };
    }, { id: doc.id, rid: row.rid });
    await reopen(page);
    const f = fails(await docCheck(page, doc));
    await page.evaluate(async (id) => { (await import('/js/dstd/sections.js')).default[id] = window.__ctiDoc; }, doc.id);
    expect(f.some((x) => x.includes(`lrow ${row.rid} 없음`)), `★심음 — lrow 빨 ${JSON.stringify(f)}`).toBe(true);
    expect(f.some((x) => /rest [1-9]/.test(x)), `★심음 — rest 빨 ${JSON.stringify(f)}`).toBe(true);
    await reopen(page);
    expect(fails(await docCheck(page, doc)), '되돌림 뒤 초').toEqual([]);
  });
  test('ⓟ2 그린 뒤 lrow 하나 지움 → ⓘ 빨', async ({ page }) => {
    await boot(page, true);
    const o = await openBlock(page, '01');
    expect(o.err, '[상태] 01').toBeUndefined();
    const rid = doc.parts.find((p) => p.state).rows[0].rid;
    const n = await page.evaluate((rid) => { const e = document.querySelector(`#panel-right .prop-std .lrow[data-rid="${rid}"]`); e?.remove(); return !!e; }, rid);
    expect(n, `[전제] lrow ${rid} 있었음`).toBe(true);
    expect(fails(await docCheck(page, doc)).some((x) => x.includes(`lrow ${rid} 없음`)), '★지움 — ⓘ 빨').toBe(true);
  });
});
