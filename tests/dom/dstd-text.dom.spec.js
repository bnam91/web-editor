/* dstd-text — text 묶음 다리(js/dstd/bridge/text.js byBlock) · 블럭당 시험 하나(D1~D4)
 * D1 끔 = 옛 바이트(패널 html · serializeProject) · 켬 = [data-std-doc] ≥ 1(양성대조)
 * D2 살아 있음: 절마다 판정 a 칸 하나에 값 → 블럭 반영(기대값 = 손으로 적은 값) → window.undo()(undo-window-overlap 꼴 · 입력칸 초점 ⌘Z = 글 되돌리기라) 로 옛 값
 * D3 흐림: 그려진 절의 dim 열쇠마다 slot[data-std-dim] = 까닭 · 칸 꺼짐(disabled 또는 readOnly/aria-disabled · 앱 #176) · title = 까닭 · 눌러도 serializeProject 무변
 * D4(통과조건 = 원문·카탈로그 main 만): 다리에 놓은 판정 a 칸(패널에 있는 것) = 모두 .prop-std 안 · .prop-std-rest 안엔 하나도 없음 · c 칸 자리는 안 봄
 * export 절 = 첫 판 옛 몸(다리·기대 0) · template = 표준 틀(판정 5 (가) 반영 중 · 시험 전) · 값 배열(text-style 밑줄 덩이) = 덩이마다 셈
 * D5(tfix 261223 · 결과 표 appear R2·c78 D5·D7): 고칠 칸이 원문 자리 표준 줄 안(.prop-std · rest 0) — 다리 값과 따로 적은 선택자라 다리가 놓쳐도 빨강
 * 블럭 = 넣기 메뉴가 부르는 add 함수(addTextBlock·addBlankTextBlock·addLabelGroupBlock·addIconTextBlock·addSpeechBubbleBlock·addQuoteBlock·addLinerBlock) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const PANEL = '#panel-right .panel-body';
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/* D2 칸: [절, 칸 id, 넣을 값, 기대 꼴(size = 글자 크기 px · color = 글자색 · bg = 배경색 · rot = 회전 각)] */
const SIZE = (p) => ['typography', `${p}-size-number`, '37', 'size'];
const HEX = (id, k = 'color') => ['fill', id, '#FF0000', k];
const ROT = ['position', 'txt-rot-number', '15', 'rot'];
const TXT = [ROT, SIZE('txt'), HEX('txt-color-hex')];
const BLOCKS = [
  { id: '01', add: "addTextBlock('h1')", sel: '.text-block', c: 3, d2: TXT },
  { id: '02', add: "addTextBlock('h2')", sel: '.text-block', c: 3, d2: TXT },
  { id: '03', add: "addTextBlock('h3')", sel: '.text-block', c: 2, d2: TXT },
  { id: '04', add: "addTextBlock('body')", sel: '.text-block', c: 3, d2: TXT },
  { id: '05', add: "addTextBlock('caption')", sel: '.text-block', c: 5, d2: TXT },
  { id: '06', add: "addTextBlock('label')", sel: '.text-block', c: 3, d2: TXT },
  { id: '07', add: "addTextBlock('bullet')", sel: '.text-block', c: 1, d2: TXT },
  { id: '08', add: "addBlankTextBlock('body')", sel: '.text-block', c: 8, d2: TXT },
  { id: '09', add: 'addLabelGroupBlock()', sel: '.label-group-block', c: 3, d2: [SIZE('lg'), HEX('lg-fill-hex', 'bg')] },
  { id: '10', add: 'addIconTextBlock()', sel: '.icon-text-block', c: 4, d2: TXT },
  { id: '11', add: 'addSpeechBubbleBlock()', sel: '.speech-bubble-block', c: 2, d2: TXT },
  { id: '12', add: 'addQuoteBlock()', sel: '.quote-block', c: 0, d2: [SIZE('qt-typo'), HEX('qt-textcol-hex')] },
  { id: '13', add: 'addLinerBlock()', sel: '.liner-block', c: 1, d2: [ROT, HEX('txt-color-hex')] },
];

/* D5 — 블럭마다 [선택자, 까닭] · Appearance 덩어리 = 줄 통째(Opacity 칸째) · 12 인용구 = Appearance 절 없음 */
const APP = ['.prop-section[data-sec="appearance"] .ui-appearance', 'Appearance 덩어리째 corners 줄'];
const D5 = { '09': [APP, ['#lg-pady-number', '태그 묶음 패딩 상하 = Layout indiv-pad 줄']], '12': [], '13': [APP, ['#lnr-fontsize', '라이너 크기 = Typography 크기 칸']] };

const open = (page, id) => page.evaluate(({ id, PANEL }) => {
  window.openPanelForBlock(document.getElementById(id));
  const p = document.querySelector(PANEL);
  return { html: p.innerHTML, std: p.querySelectorAll('[data-std-doc]').length, proj: JSON.stringify(window.serializeProject()) };
}, { id, PANEL });

const look = (page, id, kind) => page.evaluate(({ id, kind }) => {
  const b = document.getElementById(id);
  if (!b) return 'none';
  const all = [b, ...b.querySelectorAll('*')];
  if (kind === 'size') return all.some((e) => getComputedStyle(e).fontSize === '37px');
  if (kind === 'color') return all.some((e) => getComputedStyle(e).color === 'rgb(255, 0, 0)');
  if (kind === 'bg') return all.some((e) => getComputedStyle(e).backgroundColor === 'rgb(255, 0, 0)');
  const h = b.closest('.frame-block[data-text-frame="true"]') || b;
  return h.dataset.rotation === '15' || /rotate\(15deg\)/.test(h.style.transform);
}, { id, kind });

test.describe('dstd text 묶음', () => {
  for (const B of BLOCKS) {
    test(`${B.id} — D1 끔 바이트 · D2 산 칸 · D3 흐림 · D4 rest`, async ({ page }) => {
      const errs = await bootApp(page);
      await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
      await page.evaluate(() => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = false; }); });   /* 켬 판(합본 2 · 기본 켬)에서도 시작 = 깃발 모두 끔 · 켬 대조는 시험 안에서 켬(대성 261223) */
      const ids0 = await page.evaluate(async (sel) => { await window.addSection(); const s = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection(s); return [...document.querySelectorAll(`#canvas ${sel}`)].map((e) => e.id); }, B.sel);
      await page.evaluate((add) => new Function(`return window.${add}`)(), B.add);
      await settle(page);
      const id = await page.evaluate(({ sel, ids0 }) => [...document.querySelectorAll(`#canvas ${sel}`)].map((e) => e.id).find((x) => x && !ids0.includes(x)), { sel: B.sel, ids0 });
      expect(id, '새 블럭').toBeTruthy();

      /* D1 */
      const off = await open(page, id);
      expect(off.std, '끔 = [data-std-doc] 0').toBe(0);
      await page.evaluate(() => { window.__dstdF = window.dstdApply; window.dstdApply = undefined; });
      const bare = await open(page, id);
      await page.evaluate(() => { window.dstdApply = window.__dstdF; });
      expect(off.html, '끔 = dstdApply 지운 판과 html 같음').toBe(bare.html);
      expect(off.proj, '끔 = 저장 바이트 같음').toBe(bare.proj);
      await page.evaluate(() => { window.dstdApply.FAMILY.text = true; });
      try {
        const on = await open(page, id);
        expect(on.std, '켬 = [data-std-doc] ≥ 1').toBeGreaterThanOrEqual(1);

        /* D3 — 그려진 절의 dim 열쇠 = 다리 표에서(까닭 글이 그대로 붙었나를 잼) */
        const d3 = await page.evaluate(async ({ id, PANEL }) => {
          const BR = (await import(new URL('js/dstd/bridge/text.js', location.href).href)).default;
          const b = document.getElementById(id), ent = BR.byBlock.find((e) => b.matches(e.sel));
          const p = document.querySelector(PANEL), bad = [];
          let n = 0;
          for (const [K, x] of Object.entries(ent?.exc || {})) {
            const sec = p.querySelector(`.prop-section[data-sec="${K}"][data-std-doc]`);
            if (!sec) continue;
            for (const [key, why] of Object.entries(x.dim || {})) {
              const [rid, k] = key.split(':');
              const slot = [...sec.querySelectorAll('[data-std-dim]')].find((s) => s.closest('[data-rid]')?.dataset.rid === rid && (k === undefined ? s.matches('[data-rid]') : s.dataset.k?.split(':').pop() === k) && s.dataset.stdDim === why);
              if (!slot) { bad.push(`${K} ${key} 없음`); continue; }
              n++;
              for (const c of slot.querySelectorAll('input,select,button,textarea')) if (!(c.disabled || c.readOnly || c.getAttribute('aria-disabled') === 'true') || c.title !== why) bad.push(`${K} ${key} ${c.id || c.tagName}`);
            }
          }
          return { bad, n };
        }, { id, PANEL });
        expect(d3.bad, 'D3 흐림 칸 = disabled + title 까닭').toEqual([]);
        const before = await page.evaluate(() => JSON.stringify(window.serializeProject()));
        await page.evaluate((PANEL) => document.querySelectorAll(`${PANEL} .slot[data-std-dim] button, ${PANEL} .slot[data-std-dim] input`).forEach((c) => c.click()), PANEL);
        await settle(page);
        expect(await page.evaluate(() => JSON.stringify(window.serializeProject())), 'D3 흐림 칸 눌러도 블럭 무변').toBe(before);

        /* D4 */
        const d4 = await page.evaluate(async ({ id, PANEL }) => {
          const BR = (await import(new URL('js/dstd/bridge/text.js', location.href).href)).default;
          const b = document.getElementById(id), ent = BR.byBlock.find((e) => b.matches(e.sel)) || {};
          const p = document.querySelector(PANEL), P = ent.p ?? BR.p ?? '', bad = [];
          let n = 0;
          const secs = { ...(BR.sec || {}) };
          for (const [K, m] of Object.entries(ent.sec || {})) secs[K] = { ...(secs[K] || {}), ...m };
          for (const [K, m] of Object.entries(secs)) {
            if (K === 'export' || (ent.exc?.[K]?.skip || []).includes('*')) continue;
            for (const v of Object.values(m).flat()) {
              /* 앱 apply.js find() 와 같은 규칙 — 다리 값의 {p} 전부 갈음(replaceAll · 한 값에 {p} 둘 = text 흐름 정렬 줄째 다리) */
              const q = v.replaceAll('{p}', P), el = /^[.\[]/.test(q) ? p.querySelector(q) : p.querySelector('#' + CSS.escape(q));
              if (!el) continue;
              n++;
              if (el.closest('.prop-std-rest') || !el.closest('.prop-std')) bad.push(`${K} ${q}`);
            }
          }
          return { bad, n };
        }, { id, PANEL });
        expect(d4.bad, 'D4 다리 a 칸 = .prop-std 안 · rest 0').toEqual([]);
        expect(d4.n, 'D4 잰 a 칸 ≥ 1(양성대조)').toBeGreaterThan(0);

        /* D5 */
        for (const [q, why] of D5[B.id] ?? [APP]) {
          const w = await page.evaluate(({ q, PANEL }) => { const e = document.querySelector(PANEL)?.querySelector(q); return e ? !!e.closest('.prop-std') && !e.closest('.prop-std-rest') : 'none'; }, { q, PANEL });
          expect(w, `D5 ${why} (${q}) = .prop-std 안 · rest 0`).toBe(true);
        }

        /* D2 */
        for (const [K, cid, v, kind] of B.d2) {
          await open(page, id);
          const inStd = await page.evaluate(({ cid, K }) => !!document.getElementById(cid)?.closest(`.prop-section[data-sec="${K}"] .prop-std .slot`), { cid, K });
          expect(inStd, `D2 ${cid} 가 ${K} 표준 칸에 있음`).toBe(true);
          expect(await look(page, id, kind), `D2 ${cid} 넣기 전`).toBe(false);
          const inp = page.locator(`#${cid}`);
          await inp.fill(v);
          await inp.press('Enter');
          await inp.dispatchEvent('change');
          await page.evaluate(() => document.activeElement?.blur?.());
          await settle(page);
          let ok = await look(page, id, kind);
          if (!ok) {   /* 대조(대성 261223): 깃발 끈 옛 판에서도 같은 손으로 반영이 안 되면 = 표준화 탓 아님(앱 원래 동작) → 기록만 · 끈 판에서만 되면 = 진짜 빨강 */
            await page.evaluate(() => window.undo?.()); await settle(page);
            await page.evaluate((f) => { window.dstdApply.FAMILY[f] = false; }, 'text');
            await open(page, id); const inp0 = page.locator(`#${cid}`); await inp0.fill(v); await inp0.press('Enter'); await inp0.dispatchEvent('change');
            await page.evaluate(() => document.activeElement?.blur?.()); await settle(page);
            const offOk = await look(page, id, kind);
            await page.evaluate((f) => { window.dstdApply.FAMILY[f] = true; }, 'text');
            if (!offOk) { test.info().annotations.push({ type: 'D2 대조', description: `${id} ${cid}: 깃발 끈 옛 판도 반영 안 됨 = 앱 원래 동작(표준화 탓 아님)` }); await page.evaluate(() => window.undo?.()); await settle(page); continue; }
            ok = false;
          }
          expect(ok, `D2 ${cid} = ${v} 블럭 반영(끈 판은 반영됨 = 표준화 탓)`).toBe(true);
          await page.evaluate(() => window.undo());
          await settle(page);
          expect(await look(page, id, kind), `D2 ${cid} ⌘Z 되돌림`).toBe(false);
        }
      } finally {
        await page.evaluate(() => { window.dstdApply.FAMILY.text = false; });
      }
      expect(errs, 'pageerror 0').toEqual([]);
    });
  }
});
