/* RATIO-RESET-ALWAYS-LIVE-01 빨 시험(지디 261228 · 다음 판 · 탑-b · imac-탑-b-빨 · 앱 0 · 바탕 b0bc1ebdd)
 *   받아들임 = ~/.gd-work/grade-in/ratio-reset-always-live.md(md5 2835afe4 · RR-1~5) — 셀렉터는 받아들임·기존 시험(u403-ratio-end · golden-0915-*)에서만
 *   블럭 넷 = 29·37·55 그리드(#grd-col-ratio · ↺ #grd-col-ratio-reset) · 30 표(#tbl-col-ratio · ↺ #tbl-col-ratio-reset) · 넣기·고르기 = _u403-S3 openBlock
 *   RR-1 새로 넣음(기본 1:1…) → ↺ 흐림(aria-disabled true · title «Already default») · 누름 = 비율·이력 무변
 *   RR-2 Ratio 칸 1:2 → ↺ 산 칸(aria-disabled 없음 · title 원래 뜻 = «Already default» 아님) · 누름 → 기본 비율 · 이력 한 칸 · ↺ 다시 흐림
 *   RR-3 ⌘Z 한 번(합성 keydown · 진짜 ⌘ 0) → 1:2 돌아옴 · ↺ 산 칸
 *   RR-4 깃발 켬(dstdApply.FAMILY 다 켬 = 표준 끝 칸 ↺) · 끔(다 끔 = 옛 단추) 둘 다 RR-1·2·3·5 같은 규칙 — 테스트 이름 «깃발 켬/끔»
 *   RR-5 저장(serializeProject) → 다시 열기(applyProjectData) → 기본이면 흐림 · 1:2 면 산 칸 그대로
 *   음성 = b0bc1ebdd 에서 RR-1 빨(기본인데 산 칸) · 양성 = a3e5943b6 — 이 손은 쓰기만(돌림 = 다른 손)
 *   고정 대기 0(raf·waitForFunction) · skip/fixme 0 · 전제 = «[전제]» 꼴 */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');

const BLOCKS = [['29', 'grd'], ['37', 'grd'], ['55', 'grd'], ['30', 'tbl']];
const ids = (k) => ({ inp: `${k}-col-ratio`, btn: `${k}-col-ratio-reset` });

/* 멈춤 = raf 두 번 사이 패널 글 같음(고정 대기 0) */
const settle = (page) => page.waitForFunction(() => new Promise((res) => { const P = document.getElementById('panel-right'); let a = P ? P.innerHTML : '';
  /* 참일 때만 풀림(단위 waitfn-promise-predicate P2) — raf 두 번 사이 패널 글 같으면 res(true) · 다르면 새로 떠서 계속 */
  const tick = () => { const now = P ? P.innerHTML : ''; if (now === a) res(true); else { a = now; requestAnimationFrame(() => requestAnimationFrame(tick)); } };
  requestAnimationFrame(() => requestAnimationFrame(tick)); }), null, { polling: 'raf', timeout: 30000 });
const compTab = async (page) => { await page.evaluate(() => { const b = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]'); if (b && b.getAttribute('aria-selected') !== 'true') b.click(); }); await settle(page); };
const setFlags = (page, on) => page.evaluate((v) => { Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = v; }); }, on);

/* 다시 고름 — 이력 되돌림·다시 열기 뒤 블럭 요소가 갈릴 수 있어 id 로 새로 찾음 */
const reselect = async (page, bid, k) => {
  const ok = await page.evaluate(([id, btn]) => { const el = document.getElementById(id); if (!el) return false; window.__rrT = el; window.deselectAll?.(); window.selectBlock?.(id);
    if (!document.getElementById(btn)) window.openPanelForBlock?.(el); return true; }, [bid, ids(k).btn]);
  expect(ok, `[전제] 블럭 ${bid} 문서에 있음`).toBe(true);
  await settle(page); await compTab(page);
};

/* ↺ 상태 · 비율 칸 값 · 블럭 비율(그리드 = data-cols · 표 = 첫 줄 칸 폭) · 이력 */
const look = (page, k) => page.evaluate(([inp, btn, kind]) => {
  const b = document.getElementById(btn), i = document.getElementById(inp), t = window.__rrT;
  const box = b?.getBoundingClientRect();
  const blk = !t ? null : kind === 'grd' ? (t.dataset.cols || '') : JSON.stringify([...(t.querySelector('tr')?.querySelectorAll('th,td') || [])].map((c) => Math.round(c.getBoundingClientRect().width)));
  return { btn: !!b, vis: !!box && box.width > 0 && box.height > 0, aria: b ? b.getAttribute('aria-disabled') : null, title: b ? (b.getAttribute('title') || '') : null,
    val: i ? i.value : null, blk, len: (window.historyStack || []).length, pos: window.historyPos };
}, [ids(k).inp, ids(k).btn, k]);

/* 사람 누름과 같은 사건(mousedown·mouseup·click) — u403-ratio-end press 꼴 */
const press = (page, id) => page.evaluate((i) => { const e = document.getElementById(i); if (!e) return false; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect();
  const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
  e.dispatchEvent(new MouseEvent('mousedown', o)); e.dispatchEvent(new MouseEvent('mouseup', o)); e.dispatchEvent(new MouseEvent('click', o)); return true; }, id);

/* Ratio 칸 = 사람 손(칸에 글 · input·change · Enter) — u403-ratio-end 꼴 · 1:2 = 열 수에 맞춰 앞 둘 1·2 · 나머지 1 */
const ratio12 = (v0) => { const n = String(v0 || '').split(':').length; return ['1', '2', ...Array(Math.max(0, n - 2)).fill('1')].join(':'); };
const typeRatio = (page, k, v) => page.evaluate(([id, v]) => { const inp = document.getElementById(id); if (!inp) return false;
  inp.focus(); inp.value = v; for (const t of ['input', 'change']) inp.dispatchEvent(new Event(t, { bubbles: true })); inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); inp.blur(); return true; }, [ids(k).inp, v]);

const undoKey = (page) => page.evaluate(() => { const ev = new KeyboardEvent('keydown', { key: 'z', code: 'KeyZ', metaKey: true, bubbles: true, cancelable: true });
  (document.activeElement && document.activeElement !== document.body ? document.activeElement : document.body).dispatchEvent(ev); return ev.defaultPrevented; });   // 합성 ⌘Z(진짜 키 0)
const reopen = (page) => page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); });

const DIM = 'Already default';
const isDim = (s) => s.aria === 'true' && s.title === DIM;
const isLive = (s) => s.aria !== 'true' && !!s.title && s.title !== DIM;

/* 새 블럭 넣고 고름 · 깃발 · 기본 상태 전제 */
async function fresh(page, n, k, on) {
  const errs = await boot(page);
  const bid = await openBlock(page, n);   // openBlock = 깃발 다 켬 · 캔버스 비움
  await setFlags(page, on);
  await reselect(page, bid, k);
  const s0 = await look(page, k);
  expect(s0.btn && s0.vis, `[전제] ${n} ↺ #${ids(k).btn} 보임 ${JSON.stringify(s0)}`).toBe(true);
  const parts = String(s0.val || '').split(':');
  expect(parts.length >= 2 && new Set(parts.map((x) => x.trim())).size === 1, `[전제] ${n} 새 블럭 비율 = 기본(1:1…) «${s0.val}»`).toBe(true);
  return { errs, bid, s0 };
}

/* 1:2 넣고 산 칸 전제 */
async function make12(page, k, bid, s0) {
  const v = ratio12(s0.val);
  expect(await typeRatio(page, k, v), `[전제] #${ids(k).inp} 있음`).toBe(true);
  await settle(page); await reselect(page, bid, k);
  const s1 = await look(page, k);
  expect(s1.blk !== s0.blk, `[전제] ${v} 넣으면 블럭 비율 바뀜 ${JSON.stringify([s0.blk, s1.blk])}`).toBe(true);
  return s1;
}

for (const on of [true, false]) {
  const F = on ? '깃발 켬' : 'RR-4 깃발 끔';

  /* RR-6(받아들임 덧 md5 94a1cf55 · 지디 가 261228 · TABLE-COL-RATIO-EMPTY-01) — 새 표 30 비율 칸 #tbl-col-ratio 값 = 실제 열 비율(1 을 열 수만큼) · placeholder 도 같은 열 수
   *   열 수 = 런타임 잼(첫 줄 칸 수) · 음성 = b0bc1ebdd value «» · placeholder «1:1:1»(f4 실측 grade-in/rr30-ratio-field.md e3ffbedc · 열 2) · 30 의 RR-1·2·3·5 [전제] «기본 1:1…» 는 이 줄이 서면 섬 */
  test(`RR-6 30 새 표 비율 칸 값 = 실제 열 비율(1 × 열 수) · placeholder 열 수 맞춤 · ${F}`, async ({ page }) => {
    test.setTimeout(120000);
    const errs = await boot(page);
    const bid = await openBlock(page, '30');
    await setFlags(page, on);
    await reselect(page, bid, 'tbl');
    const r = await page.evaluate((id) => { const i = document.getElementById(id), t = window.__rrT;
      return { found: !!i, val: i ? i.value : null, ph: i ? i.getAttribute('placeholder') : null, cols: t ? (t.querySelector('tr')?.querySelectorAll('th,td').length || 0) : 0 }; }, ids('tbl').inp);
    console.log(`[RR-6 30 ${F}] ${JSON.stringify(r)}`);
    expect(r.found, '[전제] #tbl-col-ratio 있음').toBe(true);
    expect(r.cols, '[전제] 새 표 열 ≥ 2(런타임 잼)').toBeGreaterThanOrEqual(2);
    const want = Array(r.cols).fill('1').join(':');
    expect.soft({ val: r.val, ph: r.ph }, `★RR-6 30 비율 칸 값·placeholder = «${want}»(열 ${r.cols})`).toEqual({ val: want, ph: want });
    expect(errs).toEqual([]);
  });

  for (const [n, k] of BLOCKS) {
    test(`RR-1 ${n} 새로 넣음 = ↺ 흐림 «${DIM}» · 누름 무반응 · 이력 0 · ${F}`, async ({ page }) => {
      test.setTimeout(120000);
      const { errs, bid, s0 } = await fresh(page, n, k, on);
      console.log(`[RR-1 ${n} ${F}] ${JSON.stringify(s0)}`);
      expect.soft({ aria: s0.aria, title: s0.title }, `★RR-1 ${n} 기본 = ↺ 흐림`).toEqual({ aria: 'true', title: DIM });
      await press(page, ids(k).btn); await settle(page); await reselect(page, bid, k);
      const s1 = await look(page, k);
      expect.soft({ val: s1.val, blk: s1.blk, len: s1.len, pos: s1.pos }, `★RR-1 ${n} 누름 = 비율·이력 무변`).toEqual({ val: s0.val, blk: s0.blk, len: s0.len, pos: s0.pos });
      expect(errs).toEqual([]);
    });

    test(`RR-2 ${n} 1:2 → ↺ 산 칸 · 누름 = 기본 · 이력 한 칸 · 다시 흐림 · ${F}`, async ({ page }) => {
      test.setTimeout(120000);
      const { errs, bid, s0 } = await fresh(page, n, k, on);
      const s1 = await make12(page, k, bid, s0);
      console.log(`[RR-2 ${n} ${F}] 1:2 ${JSON.stringify(s1)}`);
      expect.soft(isLive(s1), `★RR-2 ${n} 1:2 = ↺ 산 칸(aria-disabled 없음 · title 원래 뜻) ${JSON.stringify(s1)}`).toBe(true);
      await press(page, ids(k).btn); await settle(page); await reselect(page, bid, k);
      const s2 = await look(page, k);
      console.log(`[RR-2 ${n} ${F}] 누름 ${JSON.stringify(s2)}`);
      expect.soft({ val: s2.val, blk: s2.blk }, `★RR-2 ${n} 누름 = 기본 비율`).toEqual({ val: s0.val, blk: s0.blk });
      expect.soft(s2.pos - s1.pos, `★RR-2 ${n} 이력 한 칸`).toBe(1);
      expect.soft(isDim(s2), `★RR-2 ${n} 누른 뒤 ↺ 다시 흐림 ${JSON.stringify(s2)}`).toBe(true);
      expect(errs).toEqual([]);
    });

    test(`RR-3 ${n} 되돌린 뒤 ⌘Z 한 번 = 1:2 · ↺ 산 칸 · ${F}`, async ({ page }) => {
      test.setTimeout(120000);
      const { errs, bid, s0 } = await fresh(page, n, k, on);
      const s1 = await make12(page, k, bid, s0);
      await press(page, ids(k).btn); await settle(page); await reselect(page, bid, k);
      const s2 = await look(page, k);
      expect(s2.blk, `[전제] ${n} ↺ 누름 = 기본 비율로`).toBe(s0.blk);
      await undoKey(page); await settle(page); await reselect(page, bid, k);
      const s3 = await look(page, k);
      console.log(`[RR-3 ${n} ${F}] ⌘Z ${JSON.stringify(s3)}`);
      expect.soft({ val: s3.val, blk: s3.blk }, `★RR-3 ${n} ⌘Z = 1:2 돌아옴`).toEqual({ val: s1.val, blk: s1.blk });
      expect.soft(isLive(s3), `★RR-3 ${n} ⌘Z 뒤 ↺ 산 칸 ${JSON.stringify(s3)}`).toBe(true);
      expect(errs).toEqual([]);
    });

    test(`RR-5 ${n} 저장 → 다시 열기 = 기본 흐림 · 1:2 산 칸 그대로 · ${F}`, async ({ page }) => {
      test.setTimeout(120000);
      const { errs, bid, s0 } = await fresh(page, n, k, on);
      await reopen(page); await settle(page); await setFlags(page, on); await reselect(page, bid, k);
      const r0 = await look(page, k);
      console.log(`[RR-5 ${n} ${F}] 기본 다시 열기 ${JSON.stringify(r0)}`);
      expect(r0.val, `[전제] ${n} 다시 연 뒤 기본 비율 그대로`).toBe(s0.val);
      expect.soft(isDim(r0), `★RR-5 ${n} 기본 → 다시 열기 = ↺ 흐림 ${JSON.stringify(r0)}`).toBe(true);
      const s1 = await make12(page, k, bid, r0);
      await reopen(page); await settle(page); await setFlags(page, on); await reselect(page, bid, k);
      const r1 = await look(page, k);
      console.log(`[RR-5 ${n} ${F}] 1:2 다시 열기 ${JSON.stringify(r1)}`);
      expect(r1.val, `[전제] ${n} 다시 연 뒤 1:2 그대로`).toBe(s1.val);
      expect.soft(isLive(r1), `★RR-5 ${n} 1:2 → 다시 열기 = ↺ 산 칸 ${JSON.stringify(r1)}`).toBe(true);
      expect(errs).toEqual([]);
    });
  }
}
