/* dstd-text — text 묶음 다리(js/dstd/bridge/text.js byBlock) · 블럭당 시험 하나(D1~D4)
 * D1 끔 = 옛 바이트(패널 html · serializeProject) · 켬 = [data-std-doc] ≥ 1(양성대조)
 * D2 살아 있음: 절마다 판정 a 칸 하나에 값 → 블럭 반영(기대값 = 손으로 적은 값) → ⌘Z 로 옛 값
 * D3 흐림: 그려진 절의 dim 열쇠마다 slot[data-std-dim] = 까닭 · 칸 disabled · title = 까닭 · 눌러도 serializeProject 무변
 * D4 rest 수 = 조사 json(rp-serve/catalog/docs/dstd g1~g8) 판정 c 개수(C 열) — 다르면 빨강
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
              const slot = [...sec.querySelectorAll('.slot[data-std-dim]')].find((s) => s.closest('[data-rid]')?.dataset.rid === key.split(':')[0] && s.dataset.stdDim === why);
              if (!slot) { bad.push(`${K} ${key} 없음`); continue; }
              n++;
              for (const c of slot.querySelectorAll('input,select,button,textarea')) if (!c.disabled || c.title !== why) bad.push(`${K} ${key} ${c.id || c.tagName}`);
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
        const rest = await page.evaluate((PANEL) => [...document.querySelectorAll(`${PANEL} .prop-std-rest`)].reduce((a, r) => a + r.children.length, 0), PANEL);
        expect(rest, `D4 rest = 조사 c 개수(${B.c})`).toBe(B.c);

        /* D2 */
        for (const [K, cid, v, kind] of B.d2) {
          await open(page, id);
          const inStd = await page.evaluate(({ cid, K }) => !!document.getElementById(cid)?.closest(`.prop-section[data-sec="${K}"] .prop-std .slot`), { cid, K });
          expect(inStd, `D2 ${cid} 가 ${K} 표준 칸에 있음`).toBe(true);
          expect(await look(page, id, kind), `D2 ${cid} 넣기 전`).toBe(false);
          const inp = page.locator(`#${cid}`);
          await inp.fill(v);
          await inp.press('Enter');
          await page.evaluate(() => document.activeElement?.blur?.());
          await settle(page);
          expect(await look(page, id, kind), `D2 ${cid} = ${v} 블럭 반영`).toBe(true);
          await page.keyboard.press('Meta+z');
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
