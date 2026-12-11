/* _golden0915-f4 — 0.9.15 Component 목표 패널 «정답지» 공용(f4 · 지디 B · 261212) — ★지금 앱엔 빨이 맞음(시험 먼저 · 앱 손 0)
 *   정본 = ctgt/<n>.tsv(Component 줄) · 절 차례 = COMP-0915-STD §2(kind → content → «블럭 이름» special → 부품 special) · 절 안 줄 차례 = 8 열(STD §2 끝 줄)
 *   줄마다: 절(key·제목) · Component 탭에서 보임 · 영어 라벨(.prop-label 글 · N/n = 숫자) · 칸 id · 끝 슬롯(.prop-row 안 [data-part="end-slot"]) · 흐림 = aria-disabled + title(까닭) · native disabled 0 */
const { test, expect } = require('@playwright/test');
const { openBlock } = require('./_c7-scene.js');
const { rpTab } = require('./_comp-tab.js');
const HANGUL = /[가-힣]/;
const secSel = (s) => s.key === 'special' ? `#panel-right .prop-section[data-sec="special"]` : `#panel-right .prop-section[data-sec="${s.key}"]`;
/* 절 요소 찾기(special = 머리 제목 글로) → 그 절에 data-gold 표 */
const markSec = (page, s) => page.evaluate((s) => {
  document.querySelectorAll('[data-gold]').forEach((e) => e.removeAttribute('data-gold'));
  const all = [...document.querySelectorAll(`#panel-right .prop-section[data-sec="${s.key}"]`)];
  const e = s.key !== 'special' ? all[0] : all.find((x) => x.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim() === s.title);
  if (e) e.setAttribute('data-gold', '1'); return !!e;
}, s);
const compSecs = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec]')].map((c) => ({ key: c.dataset.sec, title: c.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim() || '' }))
  .filter((s) => s.key === 'kind' || s.key === 'content' || (s.key === 'special' && s.title !== 'GIF' && s.title !== 'Layout Guide')));
const labRe = (l) => new RegExp('^' + l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\b[Nn]\b/g, '\\d+') + '$');
const secName = (s) => s.key === 'special' ? s.title : s.key;

/* goldenBlock(name, { add, cls, blockTitle, rows, pre }) — pre(page) = 블럭 고른 뒤 더 할 손(표 칸 고름 등) */
function goldenBlock(name, { add, cls, blockTitle, rows, pre }) {
  /* pre 가 누르는 Type 띠·Content 칸 = Component 탭(Design 보기에선 숨음) → pre 앞에도 rpTab(마른 판 e00407de 전제 빨 12) */
  const open = async (page) => { const errs = await openBlock(page, add, cls); await rpTab(page, 'component'); if (pre) await pre(page); await rpTab(page, 'component'); return errs; };
  test(`G0 ${name} — Component 절 차례 = STD §2(kind → content → ${blockTitle || '블럭 절'} → 부품) · 절 제목 한글 0`, async ({ page }) => {
    const errs = await open(page);
    const want = []; const key = (s) => s.key + ':' + (s.title || '');
    const add1 = (s) => { if (!want.some((w) => key(w) === key(s))) want.push(s); };
    const order = (s) => s.key === 'kind' ? 0 : s.key === 'content' ? 1 : s.title === blockTitle ? 2 : 3;
    // PARITY fixme 줄의 절은 기대에서 뺌(그 줄 test 는 fixme 그대로) — PARITY 32:14 풀리면 G0 에 Slice 덧(줄 parity 끄면 저절로 들어옴)
    rows.filter((r) => !r.parity).forEach((r) => add1(r.sec)); want.sort((a, b) => order(a) - order(b));
    const got = (await compSecs(page)).filter((s) => want.some((w) => key(w) === key(s)));
    expect(got.map(secName), `★${name} 절 차례`).toEqual(want.map(secName));
    expect((await compSecs(page)).filter((s) => HANGUL.test(s.title)).map((s) => s.title), `★${name} 절 제목 한글 0(STD §2 제목 규칙)`).toEqual([]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
  test(`G1 ${name} — Component 보기 줄 라벨 한글 0(현빈 14866 ⓐ · P13)`, async ({ page }) => {
    await open(page);
    const ko = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-section[data-sec] .prop-label')].filter((e) => e.getClientRects().length && /[가-힣]/.test(e.textContent)).map((e) => e.textContent.trim()));
    expect(ko, `★${name} 보이는 줄 라벨에 한글`).toEqual([]);
  });
  for (const r of rows) {
    const t = r.parity ? test.fixme : test;   // PARITY 대기(ctgt «손 0») = 목표 꼴 정해지면 켬
    t(`G2 ${name} ctgt:${r.line} ${r.f} — 절 ${secName(r.sec)}${r.labels.length ? ' · 라벨 ' + r.labels.join('·') : ''}${r.endSlot ? ' · 끝 슬롯' : ''}${r.dim ? ' · 흐림+까닭' : ''}${r.why ? ` · fixme 까닭 «${r.why}»` : ''}`, async ({ page }) => {
      await open(page);
      expect(await markSec(page, r.sec), `★ctgt:${r.line} 절 ${secName(r.sec)} 있음`).toBe(true);
      const sec = page.locator('[data-gold="1"]');
      for (const id of r.ids) {
        const e = page.locator(`[id="${id}"]`);
        await expect(e, `★ctgt:${r.line} #${id} 있음`).toHaveCount(1);
        expect(await e.evaluate((x) => !!x.closest('[data-gold="1"]')), `★ctgt:${r.line} #${id} 가 절 ${secName(r.sec)} 안`).toBe(true);
        expect(await e.evaluate((x) => x.disabled === true), `★ctgt:${r.line} #${id} native disabled 0(막힘 = aria-disabled)`).toBe(false);
      }
      /* hidden = 조건부 칸(조건 끔 장면): «안 보임» 단언(없음 ∨ 그림 0) — 켬 장면은 따로 블럭 이름으로 */
      for (const id of r.hidden || []) expect(await page.evaluate((i) => { const e = document.getElementById(i); return !!e && e.getClientRects().length > 0; }, id), `★ctgt:${r.line} #${id} 안 보임(조건 끔)`).toBe(false);
      if (r.ids.length) expect(await page.locator(`[id="${r.ids[0]}"]`).evaluate((x) => !!(x.getClientRects().length || x.closest('.prop-row')?.getClientRects().length)), `★ctgt:${r.line} Component 보기에서 보임`).toBe(true);
      if (r.labels.length) {
        const labs = await sec.locator('.prop-label').evaluateAll((ls) => ls.map((l) => l.textContent.trim()));
        for (const l of r.labels) expect(labs.some((x) => labRe(l).test(x)), `★ctgt:${r.line} 라벨 «${l}» (절 라벨들: ${labs.join(' / ')})`).toBe(true);
      }
      /* values = ctgt 11 열 «값 «A · B»»(census-gate val_swap 과 같은 읽기) — 첫 칸이 select 면 option 글 · 아니면 안 단추 글(없으면 aria/title) 차례 그대로 */
      if (r.values) expect(await page.locator(`[id="${r.ids[0]}"]`).evaluate((e) => e.tagName === 'SELECT' ? [...e.options].map((o) => o.textContent.trim())
        : [...e.querySelectorAll('button')].map((b) => b.textContent.trim() || b.getAttribute('aria-label') || b.getAttribute('title') || '')), `★ctgt:${r.line} 값 낱말 «${r.values.join(' · ')}»`).toEqual(r.values);
      if (r.title) expect(await sec.locator(`[title="${r.title}"]`).count(), `★ctgt:${r.line} title «${r.title}»(아이콘 단추)`).toBeGreaterThan(0);
      if (r.endSlot && !r.vis) {
        const host = r.ids.length ? page.locator(`[id="${r.ids[0]}"]`).first() : null;
        const n = host ? await host.evaluate((x) => (x.closest('.prop-row') || x.closest('.prop-sec-head') || x.parentElement)?.querySelectorAll('[data-part="end-slot"]').length || 0) : await sec.locator('[data-part="end-slot"]').count();
        expect(n, `★ctgt:${r.line} 끝 슬롯(.prop-chain-btn[data-part="end-slot"])`).toBeGreaterThan(0);
      }
      /* vis = id 없는 «항목마다» 칸(v2.6 ⊇ 문 · 기능 누락 0): 보이는 수 ≥ min · per 가 있으면 = per 수 · not 안 것 뺌 · 끝 슬롯 줄이면 다 data-part=end-slot */
      for (const v of r.vis || []) {
        const got = await page.evaluate((v) => { const sec = document.querySelector('[data-gold="1"]'); const all = [...document.querySelectorAll('#panel-right ' + v.sel)].filter((e) => !(v.not && e.closest(v.not)));
          return { n: all.filter((e) => e.getClientRects().length).length, out: all.filter((e) => !sec || !sec.contains(e)).length, per: v.per ? document.querySelectorAll('#panel-right ' + v.per).length : null, slot: all.filter((e) => e.dataset.part === 'end-slot').length }; }, v);
        expect(got.n, `★ctgt:${r.line} ${v.sel} 보이는 수 ≥ ${v.min}(v2.6 ⊇ · 없애기 0)`).toBeGreaterThanOrEqual(v.min);
        expect(got.out, `★ctgt:${r.line} ${v.sel} 다 절 ${secName(r.sec)} 안`).toBe(0);
        if (v.per) expect(got.n, `★ctgt:${r.line} ${v.sel} 수 = ${v.per} 수(항목마다)`).toBe(got.per);
        if (r.endSlot) expect(got.slot, `★ctgt:${r.line} ${v.sel} 다 끝 슬롯(data-part=end-slot)`).toBe(got.n);
      }
      if (r.dim) expect(await sec.locator('[aria-disabled="true"][title]:not([title=""])').count(), `★ctgt:${r.line} 흐림 = aria-disabled + title 까닭`).toBeGreaterThan(0);
    });
  }
  /* G3 — 절 안 줄 차례(8 열 · STD §2 끝 줄): 같은 절에서 id 있는 줄끼리 DOM 차례가 8 열 오름 */
  const bySec = {}; rows.filter((r) => !r.parity && r.ord != null && r.ids.length).forEach((r) => { (bySec[r.sec.key + ':' + (r.sec.title || '')] ||= []).push(r); });
  for (const [k, rs] of Object.entries(bySec)) {
    if (rs.length < 2) continue;
    test(`G3 ${name} — 절 ${k} 안 줄 차례 = 8 열(${rs.map((r) => r.ord).join(',')})`, async ({ page }) => {
      await open(page);
      const pos = await page.evaluate((ids) => { const all = [...document.querySelectorAll('#panel-right *')]; return ids.map((i) => all.indexOf(document.getElementById(i))); }, rs.map((r) => r.ids[0]));
      const got = rs.map((r, i) => [pos[i], r.ord]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
      expect(pos.every((p) => p >= 0), `★절 ${k} 칸 다 있음`).toBe(true);
      expect(got, `★절 ${k} 줄 차례(DOM 차례로 읽은 8 열 값 = 오름)`).toEqual([...got].sort((a, b) => a - b));
    });
  }
}
module.exports = { goldenBlock };
