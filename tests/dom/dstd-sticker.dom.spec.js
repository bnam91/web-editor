/* dstd-sticker — 묶음 sticker 다리(js/dstd/bridge/sticker.js byBlock · 계약 v2) 블럭당 시험 하나
 * D1 끔 = 옛 바이트(패널 html · serializeProject) · 켬 = [data-std-doc] ≥ 1(양성대조)
 * D2 판정 a 칸 절마다 하나 → 블럭 반영(기대값 = 조사 g*.json 의 저장 키 · 넣은 값 그대로) → ⌘Z 로 되돌아옴
 * D3 흐림 칸 = 안 컨트롤 disabled · title = 까닭 · 눌러도 블럭 무변
 * D4 다리에 놓은 a 칸 id = 모두 .prop-std 안 · .prop-std-rest 안 0(c 칸은 rest 에 있어도 됨 · 지디 «통과조건은 원문·카탈로그 main 에서만»)
 * D2 되돌림 = blur 뒤 window.undo()(다른 DOM 시험 꼴) · template·export 절 = 첫 판 옛 몸이라 기대 0 · Selection 색 = 판정 ① 대기(기대 0)
 * 블럭 넣기 = 펜 메뉴(index.html fp-pen-dropdown)가 부르는 addStickerBlock(opts) 그대로 · 마킹 = 같은 함수 count 옵션 · 주석 = 도구가 쓰는 makeAnnotationBlock(끌기 도구라 메뉴 단추 없음) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const PANEL = '#panel-right .panel-body';
const RED = (v) => /^#ff0000/i.test(v || '') || /255,\s*0,\s*0/.test(v || '');
const op = (id) => ({ id, val: '40', read: 'window.readBlockOpacity(b)', want: 40 });
const rot = (id) => ({ id, val: '30', read: 'b.dataset.rotation', want: '30' });
const hex = (id, key) => ({ id, val: 'FF0000', read: `b.dataset.${key}`, red: true });
const BLOCKS = [
  { n: '63 형광 B', add: { shape: 'highlightB' }, c: 0, d2: [hex('stk-hlb-color-hex', 'hlColor'), op('stk-opacity')] },
  { n: '64 형광', add: { shape: 'highlight' }, c: 0, d2: [hex('stk-hl-color-hex', 'hlColor'), op('stk-opacity')] },
  { n: '59 기본', add: { shape: 'circle' }, c: 0, d2: [rot('stk-rot-num'), { id: 'stk-typo-size-number', val: '40', read: 'b.dataset.fontSize', want: '40' }, hex('stk-bg-hex', 'bgColor'), { id: 'stk-ring-bw-num', val: '3', read: 'b.dataset.ringBorderW', want: '3' }, op('stk-opacity')] },
  { n: '65 화살표', add: { shape: 'arrow' }, c: 0, d2: [hex('stk-arrow-color-hex', 'arrowColor'), { id: 'stk-arrow-thick-num', val: '6', read: 'b.dataset.thickness', want: '6' }, op('stk-opacity')] },
  { n: '73 마킹', add: { shape: 'circle', count: '1' }, c: 3, d2: [rot('stk-rot-num'), { id: 'stk-typo-size-number', val: '40', read: 'b.dataset.fontSize', want: '40' }, hex('stk-bg-hex', 'bgColor'), op('stk-opacity')] },
  { n: '60 글', add: { shape: 'text' }, c: 0, d2: [rot('stk-t-rot-num'), { id: 'stk-typo-size-number', val: '40', read: 'b.dataset.fontSize', want: '40' }, { ...hex('stk-t-bg-hex', 'bgColor'), pre: 'stk-t-fill-add' }, { id: 'stk-t-stk-w-num', val: '2', read: 'b.dataset.strokeWidth', want: '2' }, { id: 'stk-t-radius-num', val: '20', read: 'b.dataset.cornerRadius', want: '20' }, op('stk-t-opacity')] },
  { n: '주석', annot: true, c: 0, d2: [{ id: 'annot-typo-size-number', val: '20', read: 'window.annotPropsFromDataset(b).labelFontSize', want: 20 }, { id: 'annot-stroke-w-num', val: '2', read: 'window.annotPropsFromDataset(b).strokeWidth', want: 2 }, op('annot-label-opacity')], away: ['annot-label-img-upload', '[data-sec-state="content"] .prop-row:has(> img)', 'annot-label-img-remove', 'annot-img-size-num', 'annot-anchor-rot-num', 'annot-anchor-rot-reset'] },
  /* 주석 상태 칸(탑-b 가름 · 지디 ⓑ 261228): 앱이 상태 따라 아예 안 그림(prop-annotation.js:394·400·446 image · :490 회전 끝 · 이미지면 Endpoints 통째 안 그림) → 장면 둘 더로 실제로 잼 · away = 이 장면엔 안 그려져 다른 장면이 재는 칸(아래 AWAY 검사가 «어디선가 잰다»를 지킴) */
  { n: '주석 이미지', annot: { labelMode: 'image', labelImageSrc: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==' }, c: 0, d2: [], away: ['annot-anchor-rot-num', 'annot-anchor-rot-reset', 'annot-typo-size-number', 'annot-label-w', 'annot-label-w-mode'] },   /* 그림 판 = 글 크기·글 너비 칸 안 그림(:447-451 · 기본 주석 장면이 잼) */
  { n: '주석 회전끝', annot: { anchorShape: 'triangle' }, c: 0, d2: [], away: ['annot-label-img-upload', '[data-sec-state="content"] .prop-row:has(> img)', 'annot-label-img-remove', 'annot-img-size-num'] },
  { n: '61 아이콘', add: { shape: 'icon', iconName: 'mdi:star', svg: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M2 2h20v20H2z"/></svg>', size: 48 }, c: 1, d2: [rot('stk-icon-rot-num'), hex('stk-icon-color-hex', 'iconColor'), op('stk-opacity')] },
  { n: '62 코인', add: { shape: 'coin' }, c: 0, d2: [rot('stk-rot-num'), op('stk-opacity')] },
  { n: '66 글로우', add: { shape: 'glow' }, c: 0, d2: [rot('stk-rot-num'), { id: 'stk-glow-int-num', val: '50', read: 'b.dataset.intensity', want: '50' }, op('stk-opacity')] },
];

/* away 칸은 꼭 다른 장면 하나에선 away 가 아님(= 그 장면 D4 가 잼) — 못 잰 칸을 통으로 셈 막음 */
for (const B of BLOCKS) for (const v of B.away || []) if (!BLOCKS.some((o) => o.annot && o !== B && !(o.away || []).includes(v))) throw new Error(`away ${v}(${B.n}) 를 재는 장면 없음`);

const snap = (page, id) => page.evaluate(({ id, PANEL }) => {
  const b = document.getElementById(id); window.openPanelForBlock(b);
  const p = document.querySelector(PANEL);
  return { html: p.innerHTML, std: p.querySelectorAll('[data-std-doc]').length, proj: JSON.stringify(window.serializeProject()) };
}, { id, PANEL });

test.describe('dstd sticker 다리', () => {
  for (const B of BLOCKS) {
    test(`${B.n} — D1 옛 바이트 · D2 산 칸 · D3 흐림 · D4 rest`, async ({ page }) => {
      const errs = await bootApp(page);
      await page.waitForFunction(() => typeof window.dstdApply === 'function', null, { timeout: 20000 });
      await page.evaluate(() => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = false; }); });   /* 켬 판(합본 2 · 기본 켬)에서도 시작 = 깃발 모두 끔 · 켬 대조는 시험 안에서 켬(대성 261223) */
      const id = await page.evaluate(async (B) => {
        await window.addSection(); const s = [...document.querySelectorAll('#canvas .section-block')].pop(); window.selectSection(s);
        const sel = B.annot ? '.annotation-block' : '.sticker-block';
        const ids0 = [...document.querySelectorAll('#canvas ' + sel)].map((e) => e.id);
        if (B.annot) { const a = window.makeAnnotationBlock({ points: [[20, 20], [160, 90]], text: 'M', ...(B.annot === true ? {} : B.annot) }); a.id = a.id || 'dstdAnnot'; s.appendChild(a); window.bindAnnotationSelect?.(a); }
        else window.addStickerBlock(B.add);
        return [...document.querySelectorAll('#canvas ' + sel)].map((e) => e.id).find((x) => !ids0.includes(x)) || null;
      }, B);
      expect(id, '새 블럭').toBeTruthy();

      /* D1 */
      const off1 = await snap(page, id);
      expect(off1.std, '끔 = [data-std-doc] 0').toBe(0);
      await page.evaluate(() => { window.__dstdF = window.dstdApply; window.dstdApply = undefined; });
      const bare = await snap(page, id);
      await page.evaluate(() => { window.dstdApply = window.__dstdF; });
      expect(off1.html, '끔 = dstdApply 지운 판과 html 같음').toBe(bare.html);
      expect(off1.proj, '저장 바이트 같음').toBe(bare.proj);
      await page.evaluate(() => { window.dstdApply.FAMILY.sticker = true; });
      try {
        const on = await snap(page, id);
        expect(on.std, '켬 = [data-std-doc] ≥ 1').toBeGreaterThanOrEqual(1);
        expect(on.html, '켬 = html 달라짐').not.toBe(off1.html);

        /* D2 */
        for (const c of B.d2) {
          const r = await page.evaluate(({ id, c, PANEL }) => {
            const b = document.getElementById(id); window.openPanelForBlock(b);
            if (c.pre) { document.getElementById(c.pre)?.click(); window.openPanelForBlock(document.getElementById(id)); }
            const el = document.querySelector(PANEL).querySelector('#' + c.id);
            if (!el) return { miss: true };
            const inStd = !!el.closest('.prop-std') && !el.closest('.prop-std-rest');
            const get = () => { const b = document.getElementById(id); return Function('b', 'return ' + c.read)(b); };
            const before = get();
            el.focus(); el.value = c.val;
            el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
            el.blur();
            return { inStd, before, after: get() };
          }, { id, c, PANEL });
          expect(r.miss, `D2 ${c.id} 패널에 있음`).toBeFalsy();
          expect(r.inStd, `D2 ${c.id} 표준 틀 안(rest 아님)`).toBe(true);
          if (c.red) expect(RED(String(r.after)), `D2 ${c.id} → ${c.read} 빨강 (${r.after})`).toBe(true);
          else expect(r.after, `D2 ${c.id} → ${c.read}`).toBe(c.want);
          await page.evaluate(() => { document.activeElement?.blur?.(); window.undo(); });
          await expect.poll(() => page.evaluate(({ id, c }) => String(Function('b', 'return ' + c.read)(document.getElementById(id))), { id, c }), `D2 ${c.id} ⌘Z 되돌림`).toBe(String(r.before));
        }

        /* D3 */
        const d3 = await page.evaluate(({ id, PANEL }) => {
          const b = document.getElementById(id); window.openPanelForBlock(b);
          const p = document.querySelector(PANEL), out = [];
          for (const s of p.querySelectorAll('[data-std-dim]')) {
            const why = s.dataset.stdDim, bad = [];
            for (const x of s.querySelectorAll('input,select,button,textarea,[contenteditable]')) {
              if (!x.disabled || x.title !== why) bad.push(x.id || x.tagName);
              const h0 = document.getElementById(id).outerHTML; x.click();
              if (document.getElementById(id).outerHTML !== h0) bad.push('바뀜:' + (x.id || x.tagName));
            }
            out.push({ k: s.dataset.k, why, bad });
          }
          return out;
        }, { id, PANEL });
        for (const s of d3) { expect(s.why, `D3 ${s.k} 까닭`).toBeTruthy(); expect(s.bad, `D3 ${s.k}`).toEqual([]); }

        /* D4 — 다리에 놓은 a 칸 id(bridge/sticker.js 이 블럭 byBlock + 공통 sec 값) = 모두 .prop-std 안 · rest 안 0 · c 칸은 rest 에 있어도 됨 */
        const BR = (await import('data:text/javascript,' + encodeURIComponent(require('fs').readFileSync(require('path').join(__dirname, '../../js/dstd/bridge/sticker.js'), 'utf8')))).default;
        const CE = process.env.DSTD_STK_CTL || '', ci = CE.indexOf('='), cn = CE.slice(0, ci), cs = CE.slice(ci + 1), CTL = ci > 0 && cn === B.n ? cs : '';   /* 첫 '=' 에서만 자름(선택자 안 [id="…"] 의 '=' 지킴) */
        if (process.env.DSTD_STK_CTL && !CTL) test.skip(true, '양성대조 판 = 그 블럭만');
        const d4 = await page.evaluate(({ id, PANEL, BR, CTL, AWAY }) => {
          const b = document.getElementById(id); window.openPanelForBlock(b);
          const p = document.querySelector(PANEL);
          if (CTL) { const hit = p.querySelectorAll(CTL); if (hit.length !== 1) throw new Error(`양성대조 선택자 ${CTL} = ${hit.length} 개(하나여야)`); hit[0].remove(); }   /* 양성대조(DSTD_STK_CTL=«블럭이름=선택자») = 산 칸을 지운 뒤 D4 가 빨이어야 함 */
          const ent = BR.byBlock.find((e) => b.matches(e.sel)) || {}, P = ent.p ?? BR.p;
          /* 다리에 «놓은» 칸만(탑-b 261228 ⓑⓒ): exc[절].skip 칸(* · 키 · 키 머리 rid) = 앱이 안 놓음 → 셈 밖 · 값 배열(여러 노드 한 칸 · 60 dimensions [boxw-num, boxw-mode] 등) = 낱낱이 */
          const vals = [];
          for (const S of [BR.sec, ent.sec]) for (const [sec, m] of Object.entries(S || {})) {
            if (sec === 'template' || sec === 'export') continue;
            const sk = ent.exc?.[sec]?.skip || [];
            const sw = ent.exc?.[sec]?.stateWhy || {};   /* stateWhy = 그 꼴일 때만 서는 칸(예 59 원형의 special:Burst = 도형 burst 일 때만) → 이 장면엔 안 섬 = 셈 밖 */
            for (const [k, v] of Object.entries(m)) if (!(sk.includes('*') || sk.includes(k) || sk.includes(k.split(':')[0]) || [].concat(v).some((x) => x in sw))) vals.push(...[].concat(v));
          }
          const out = { miss: [], inRest: [], outStd: [] };
          for (const v of new Set(vals)) {
            /* 앱 apply.js find() 와 같은 규칙 — 다리 값의 {p} 전부 갈음(replaceAll · 한 값에 {p} 둘 = text 흐름 정렬 줄째 다리) */
            const q = v.replaceAll('{p}', P);
            if (AWAY.includes(q)) continue;   /* away = {p} 갈음 뒤 이름으로 맞춤 */
            let dep = 0, cut = -1; for (let i = 0; i < q.length; i++) { const ch = q[i]; if (ch === '(' || ch === '[') dep++; else if (ch === ')' || ch === ']') dep--; else if (ch === ' ' && dep === 0) cut = i; }   /* 꼬리 = 맨 바깥 띄어쓰기 뒤(:has( … ) 안 띄어쓰기는 안 자름 · 주석 «.prop-std img)» 꼴 막음) */
            const tail = cut >= 0 ? q.slice(cut + 1) : null;
            /* 칸마다 단추 다리(BTNS · e5197cb44 · 지디 261227 ⓒ) = '[id=무리] [data-x=값]' — 앱이 단추를 무리에서 꺼내 제 칸(.prop-std)으로 옮겨 «무리 후손» 으로는 0 → 꼬리(단추 하나)를 .prop-std 안에서 하나뿐일 때만 셈(둘 이상 = 못 가름 = miss) */
            const tq = tail ? [...p.querySelectorAll('.prop-std ' + tail)] : [], tp = tail ? [...p.querySelectorAll(tail)] : [];   /* .prop-std 안 하나뿐 → 없으면 패널 전체 하나뿐(탑-b ⓐ 63·65·73 · 옮긴 단추가 무리 밖) · 둘 이상 = 못 가름 = miss */
            const n = /^[.\[]/.test(q) ? (p.querySelector(q) || (tq.length === 1 ? tq[0] : tp.length === 1 ? tp[0] : null)) : p.querySelector('#' + CSS.escape(q));
            if (!n && tail) console.log(`[d4 ${q}] std ${tq.length} · 패널 ${tp.length}`);
            if (!n) out.miss.push(q); else if (n.closest('.prop-std-rest')) out.inRest.push(q); else if (!n.closest('.prop-std')) out.outStd.push(q);
          }
          return out;
        }, { id, PANEL, BR, CTL, AWAY: B.away || [] });
        expect(d4, 'D4 a 칸 = .prop-std 안 · rest 0').toEqual({ miss: [], inRest: [], outStd: [] });
      } finally {
        await page.evaluate(() => { window.dstdApply.FAMILY.sticker = false; });
      }
      expect(errs, 'pageerror 0').toEqual([]);
    });
  }
});
