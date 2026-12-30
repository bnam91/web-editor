/* ⑩ 켬 라벨 «…» 넷 빨 시험(f3 · 짓는 손 = 대성 · 돌림 = f8 · 지디 261229) — Component 탭 · 첫 카드/인스턴스
 * 근거 = grade-in/g4-lg-padguide-b0bc.md(b0160f17 · 덧 «대성 four candidates») + b0bc1ebdd 끔 런타임 + 8896091fe 켬·끔 런타임(헤드리스 잼 261229 · 1280×720)
 * ⛔ 안 봄: 대성 G1·고침 커밋 · 앱 js/css grep 0 · 요소 = 글로 찾음 · 넘침 = 글 요소부터 위로 첫 overflow≠visible 상자(자르는 상자) scrollW ≤ clientW
 * 잰 값: 8896 켬 = 43 «Content text size» toplab 84/57 · 35 «Description size» toplab 78/57 · 09 «Preset name» toplab 62/57 · 28·39 «Freeform» Mode 단추 54/28 · 다 11px
 *        끔(b0bc1ebdd = 8896 깃발 아홉 false 같은 값) = 28·39 «Freeform» 104/104 · 43 «Content text size» 183/183 · 35 «설명» · 09 «프리셋» 안 잘림 · 표준 줄 0
 * 8896 켬에서 빨 = ①②③④(값 줄) · 초 = 양성(같은 패널 안 잘리는 라벨) · ⑤ 끔 · 고정 대기 0 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock, tab } = require('./_u403-S3.js');

const steady = (page) => page.waitForFunction(() => { const h = document.getElementById('panel-right').innerHTML; const same = window.__leLast === h; window.__leLast = h; return same; }, null, { polling: 'raf', timeout: 15000 });
const ownerOk = () => document.querySelector('#panel-right .prop-block-id[data-copy-id]')?.dataset.copyId === window.__u3T?.id;
/* 글 t 인 첫 보이는 요소의 자르는 상자 잼(브라우저) */
const M = (t) => { const P = document.getElementById('panel-right');
  const e = [...P.querySelectorAll('*')].find((x) => x.getClientRects().length && [...x.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim() === t);
  if (!e) return null; let c = e; for (let p = e; p; p = p.parentElement) { if (getComputedStyle(p).overflowX !== 'visible') { c = p; break; } if (p.matches('.prop-section')) break; }
  return { text: e.textContent.trim(), fs: getComputedStyle(e).fontSize, sw: c.scrollWidth, cw: c.clientWidth, box: c.tagName.toLowerCase() + '.' + String(c.className).split(' ')[0], std: !!e.closest('.prop-std'), std0: P.querySelectorAll('.prop-std').length }; };
const lab = (page, t) => page.evaluate(M, t);
const note = (n, v) => test.info().annotations.push({ type: n, description: JSON.stringify(v) });

/* 블럭 열기 — 패널 주인 = 그 블럭이 아니면 블럭 가운데 진짜 클릭(frame·buzz 장면 · 패널 주인 표지 .prop-block-id[data-copy-id]) */
async function open(page, n, off = false) {
  await openBlock(page, n);
  if (off) await page.evaluate(() => { Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = false; }); });
  if (off || !(await page.evaluate(ownerOk))) {
    const r = await page.evaluate(() => { const t = window.__u3T; window.deselectAll(); t.scrollIntoView({ block: 'center' }); const b = t.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
    await page.mouse.click(r[0], r[1]);
    await page.waitForFunction(ownerOk, null, { timeout: 10000 });
  }
  if (off) await page.waitForFunction(() => document.querySelectorAll('#panel-right .prop-std').length === 0, null, { timeout: 10000 });
  expect(await tab(page, 'component'), `[전제] ${n} Component 탭`).toBe(true);
  await steady(page);
}

/* [블럭, 잘리던 글, 양성 글(같은 패널 · 8896 켬 안 잘림)] */
const CASES = [
  ['①', '43', 'Comparison', 'Content text size', 'Header fill'],
  ['②', '35', 'Step', 'Description size', '스텝 1'],
  /* ③ 09 «Preset name» = ⑥ 켬(펼친 상태)으로 합침 — 닫힌 상태 «Preset name» 보임은 8896 켬 꼴 · 옛 패널(b0bc1ebdd 끔 런타임 261229)은 닫히면 이름 입력 줄째 숨음(이름표 글 0 · 입력칸·확인·취소 안 보임) */
  ['④a', '28', 'Frame', 'Freeform', 'Background'],
  ['④b', '39', 'Buzz', 'Freeform', '흩어짐'],
];
for (const [k, n, name, t, pos] of CASES) {
  test(`${k} 켬 ${name}(${n}) «${t}» 넘침 0 · 글·11px 무변 · 양성 «${pos}»`, async ({ page }) => {
    await boot(page); await open(page, n);
    const r = await lab(page, t), p = await lab(page, pos); note('잼', { r, p });
    expect(r, `[전제] ${name} «${t}» 보임`).not.toBeNull();
    expect(r.std, '[전제] 켬 = 표준 줄').toBe(true);
    /* 양성 먼저(같은 패널 · 지금도 안 잘림) */
    expect(p, `[양성] «${pos}» 보임`).not.toBeNull();
    expect(p.sw, `[양성] «${pos}» 넘침 0 — 값 ${p.sw}/${p.cw}`).toBeLessThanOrEqual(p.cw);
    expect.soft(r.text, '글 무변').toBe(t);
    expect.soft(r.fs, '글자 크기 무변(8896 켬 11px)').toBe('11px');
    expect.soft(r.sw, `«${t}» 자르는 상자 ${r.box} scrollWidth ≤ clientWidth — 값 ${r.sw}/${r.cw}`).toBeLessThanOrEqual(r.cw);
  });
}

test('⑤ 끔(깃발 아홉 false) = 바탕 끔(b0bc1ebdd) 같음', async ({ page }) => {
  await boot(page);
  const OFF = [['28', 'Freeform', [104, 104]], ['39', 'Freeform', [104, 104]], ['43', 'Content text size', [183, 183]], ['35', '설명', null], ['09', '프리셋', null]];
  for (const [n, t, v] of OFF) {
    await open(page, n, true);
    const r = await lab(page, t); note(n, r);
    expect.soft(r?.std0, `${n} 끔 = 표준 줄 0`).toBe(0);
    expect.soft(r && r.sw <= r.cw, `${n} 끔 «${t}» 안 잘림 — 값 ${r?.sw}/${r?.cw}`).toBe(true);
    if (v) expect.soft([r?.sw, r?.cw], `${n} 끔 «${t}» = 바탕 끔 ${v.join('/')}`).toEqual(v);
  }
});

/* ⑥ 09 LabelGroup «현재 꼴 저장» 펼침·닫힘(탑 261229 덧 · 지디 판 ② · 대성 G1·고침 안 봄) — 기대 = b0bc1ebdd 끔 런타임 사실
 *   b0bc 끔 잰 값(= 8896 끔 같음): 펼치면 이름 입력칸 #lg-preset-name-input 99px · 확인·취소 52px · 취소 = 패널 안 온전
 *   8896 켬 잰 값: 입력칸 18px(빨 값) · 취소 오른끝 1248 ≤ 패널 1280 → «잘림» 은 자르는 상자(overflow≠visible 조상) 로 잼 + 가운데 점 = 취소
 *   요소 = 글로 찾음(단추 «현재 꼴 저장» · «취소» · 칸 placeholder «프리셋 이름») · 누름 = 진짜 마우스 · 고정 대기 0 */
/* 글 = 켬 영어 글자째 · 끔 옛 한글 바이트(대성 WORDS-ctab-ANSWER-ds 367bc51b ㉯ 7·10 · s0pos 고침 261230 · 결과 본 뒤 · 지디 판 · 찾는 자리만 바뀜) */
const LG_T = { on: { save: 'Save current style', cancel: 'Cancel', ph: 'Preset name' }, off: { save: '현재 꼴 저장', cancel: '취소', ph: '프리셋 이름' } };
const LG = ({ q, t }) => { const P = document.getElementById('panel-right'); const vis = (e) => !!e && e.getClientRects().length > 0;
  const btn = (t) => [...P.querySelectorAll('button')].find((b) => vis(b) && b.textContent.trim() === t);
  const inp = [...P.querySelectorAll('input[type=text]')].find((i) => vis(i) && i.placeholder === t.ph) || null;
  const box = (e) => { if (!vis(e)) return null; const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: +r.width.toFixed(1) }; };
  const cancel = btn(t.cancel), cb = box(cancel);
  let cut = [];
  if (cancel) for (let p = cancel.parentElement; p && p !== document.body; p = p.parentElement) { if (getComputedStyle(p).overflowX === 'visible') continue; const r = p.getBoundingClientRect(); if (cb.r > r.right + 0.5 || cb.l < r.left - 0.5) cut.push({ el: p.tagName.toLowerCase() + '.' + String(p.className).split(' ')[0], r: +r.right.toFixed(1), l: +r.left.toFixed(1) }); }
  const hit = cb ? document.elementFromPoint((cb.l + cb.r) / 2, (cb.t + cb.b) / 2) : null;
  if (q === 'save') { const s = btn(t.save); if (!s) return null; s.scrollIntoView({ block: 'center' }); const r = s.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  if (q === 'cancelPt') return cb ? [(cb.l + cb.r) / 2, (cb.t + cb.b) / 2] : null;
  if (q === 'inputPt') { const r = inp.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  return { input: inp && { w: box(inp).w, sw: inp.scrollWidth, cw: inp.clientWidth, v: inp.value }, cancel: cb && { w: cb.w, r: +cb.r.toFixed(1) }, cut, hitCancel: !!hit && (hit === cancel || cancel.contains(hit)), std: !!cancel?.closest('.prop-std') }; };
const lg = (page, q, off) => page.evaluate(LG, { q, t: off ? LG_T.off : LG_T.on });
const OLD_INPUT_W = 99;   /* b0bc1ebdd 끔 잰 이름 입력칸 폭(= 8896 끔) */
for (const off of [false, true]) {
  test(`⑥${off ? ' 양성 · 끔' : ' 켬'} 09 «현재 꼴 저장» 펼침 = 취소 온전·입력칸 글 보임·«Preset name» 안 잘림(③ 합침) / 취소로 닫으면 그 줄 숨음`, async ({ page }) => {
    await boot(page); await open(page, '09', off);
    const T = off ? LG_T.off : LG_T.on;
    const s = await lg(page, 'save', off); expect(s, `[전제] «${T.save}» 단추`).not.toBeNull();
    await page.mouse.click(s[0], s[1]);
    await page.waitForFunction((ph) => [...document.querySelectorAll('#panel-right input[type=text]')].some((i) => i.getClientRects().length && i.placeholder === ph), T.ph, { timeout: 10000 });
    await steady(page);
    const open1 = await page.evaluate(() => { const r = document.querySelector('#panel-right #lg-preset-name-row'); const L = r && (r.closest('.prop-std [data-rid]') || r); return L ? { vis: !!L.getClientRects().length } : null; });
    const ip = await lg(page, 'inputPt', off); await page.mouse.click(ip[0], ip[1]); await page.keyboard.type('Preset 1');
    const a = await lg(page, undefined, off), pl = off ? null : await lab(page, 'Preset name'); note('펼침', { a, pl });
    expect.soft(a.input.w, `이름 입력칸 폭 ≥ 바탕 끔 ${OLD_INPUT_W} — 값 ${a.input.w}`).toBeGreaterThanOrEqual(OLD_INPUT_W);
    expect.soft(a.input.sw, `넣은 글 «${a.input.v}» 칸 안 보임 scrollW ≤ clientW — 값 ${a.input.sw}/${a.input.cw}`).toBeLessThanOrEqual(a.input.cw);
    expect.soft(a.cut, `취소 단추 자르는 상자 0 — 값 ${JSON.stringify(a.cut)}`).toEqual([]);
    expect.soft(a.hitCancel, '취소 가운데 점 = 취소(덮임 0)').toBe(true);
    if (!off) expect.soft(pl && pl.sw <= pl.cw, `«Preset name» 안 잘림 — 값 ${pl?.sw}/${pl?.cw}`).toBe(true);
    /* 취소 진짜 클릭 → 그 줄 숨음(입력칸·취소 안 보임 · b0bc 끔 꼴) */
    const cp = await lg(page, 'cancelPt', off);
    if (cp) await page.mouse.click(cp[0], cp[1]);
    await page.waitForFunction((ph) => ![...document.querySelectorAll('#panel-right input[type=text]')].some((i) => i.getClientRects().length && i.placeholder === ph), T.ph, { timeout: 5000 }).catch(() => {});
    const b = await lg(page, undefined, off); note('닫힘', b);
    expect.soft(b.input, '취소 뒤 이름 입력칸 숨음').toBeNull();
    expect.soft(b.cancel, '취소 뒤 취소 단추 숨음').toBeNull();
    /* 닫힘 = 옛 패널 꼴 — 이름 입력 줄 = #lg-preset-name-row(대성 길잡이 · b0bc 끔 런타임: 닫힘 안 보임 · 펼침 보임 확인) · 켬은 그 줄을 품은 표준 줄 [data-rid](8896 켬 = lg-preset-name-input · 닫혀도 «Preset name» 보임)
     *   «프리셋» 글로는 안 잡음(늘 보이는 프리셋 고르기 줄) */
    const line = (pg) => pg.evaluate(() => { const r = document.querySelector('#panel-right #lg-preset-name-row'); const L = r && (r.closest('.prop-std [data-rid]') || r); return L ? { vis: !!L.getClientRects().length, rid: L.dataset.rid || null, id: L.id || null } : null; });
    expect.soft(open1, '[전제] 펼침 = 이름 입력 줄 보임').toMatchObject({ vis: true });
    const l2 = await line(page); note('닫힘 줄', l2);
    expect.soft(l2?.vis, `취소 뒤 이름 입력 줄째 숨음(옛 꼴) — 줄 ${JSON.stringify(l2)}`).toBe(false);
  });
}
