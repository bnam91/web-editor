/* card3-patch-red-tph — 카드 패치 셋(50 이너카드 · 54 QA · 43 비교표) 켬 영어 빨 시험 · jihye-탑-h(시험 손 · 앱 손 탑-b · 기대 손 탑-ial · 판정 f8 · 261231)
 * 기대 = fixtures/card3/card3-patch-red-expect-ial.md(md5 3cc65174 · B diff 안 봄) · 잼 꼴 = 앞 card5054 T 06315981f(text=·id=·sec=·ko) 그대로
 * 깃발 = dstdApply.FAMILY.card 만 · 켬 = 패널 그리기 전 true · 끔 = false(나머지 깃발 부팅 그대로)
 * 난수 고정 = 카드 T 8eca9379c 꼴(mulberry32 · 씨 0x5eed0916 · addInitScript = 앱 첫 줄보다 먼저)
 * C3_MODE=D C3_OUT=<폴더> = 덤프만(켬 잼·한글 목록 · 끔 패널 바이트 · 단언 0) → 바탕 초 빨 줄 = 지킴으로 옮김(털어놓음) · 끔 고정본 = fixtures/card3/off-<A>.json
 * ★A 덤프(W card3-261231 · e8d5a89b6) 뒤 옮김 셋: 50-5·43-1 빨→지킴(바탕 초) · 54-6 Title 짐작 걷음 → special 절 글 차례 A 실측(기대 5df3eec9) · 빨 = 50-1~50-4·54-1·54-2 = 6 · 끔 고정본 off-A.json = 덤프 off.json 바이트 그대로(d895c870)
 * C3_MODE 없음 = 단언 판 · 켬 = 켬 → 끔 → 다시 켬(다시 엶 · 그리기 때 깃발 읽는지) 두 번 다 잼 */
const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { bootApp } = require('./_root-harness.js');

const MODE = process.env.C3_MODE || 'T';
const OUT = process.env.C3_OUT || null;
const DIR = path.join(__dirname, 'fixtures', 'card3');
const EXP = path.join(DIR, 'card3-patch-red-expect-ial.md'), EXP_MD5 = '5df3eec9';   // 탑-ial 갈음(앞 3cc65174 · A 덤프 뒤 털어놓음 든 판)
const OFF = path.join(DIR, 'off-A.json');
const HAN = /[ᄀ-ᇿ㄰-㆏가-힯]/;
const RAND_SEED = 0x5eed0916;
const ITEMS = [{ text: 'Check one' }, { text: 'Check two', done: true }];
const FEED = 'Looks good';
const SC = {
  '50': ['return window.addInnerCardBlock()', 'innercard-block'],
  '50c': ["return window.addInnerCardBlock({ lines: [{ type: 'h2', text: 'Head' }, { type: 'caption', text: 'Small print' }] })", 'innercard-block'],
  '54': ['return window.addQABlock({})', 'qa-block'],
  '54i': ['return window.addQABlock({ items: ITEMS })', 'qa-block'],
  '43': ['return window.addComparisonBlock()', 'comparison-block'],
};
/* 기대 줄(ial md 표 글자째 · [장면, 탭, 잴 것, 켬 기대, 줄, 빨|지킴]) — D 덤프 뒤 바탕 초 빨 줄은 «지킴» 으로만 옮김(털어놓음 · 기대 값 손 0) */
const ROWS = [
  ['50c', 'component', 'text=Caption', '1', '50-1', '빨'],
  ['50c', 'component', 'text=Cap', '0', '50-2', '빨'],
  ['50', 'component', "text=Adding or removing lines isn't available here yet. Edit text above or on the canvas.", '1', '50-3', '빨'],
  ['50', 'component', 'id=icd-lines-hint', '1', '50-4', '빨'],
  ['50', 'component', 'ko', '0', '50-5', '지킴'],   // ★옮김(A 덤프 켬 한글 0 = 바탕 초 · f8 판 · 지디 OK · 기대 값 손 0)
  ['50c', 'component', 'ko', '0', '50-5', '지킴'],
  ['50', 'component', 'text=H2', '1', '50-6', '지킴'], ['50', 'component', 'text=Body', '1', '50-6', '지킴'],
  ['50', 'component', 'text=Line', '0', '50-7', '지킴'], ['50c', 'component', 'text=Line', '0', '50-7', '지킴'],
  ['50', 'design', 'ko', '0', '50-8', '지킴'],
  ['54i', 'component', 'id=qa-checklist', '1', '54-1', '빨'],
  ['54i', 'component', 'id=qa-feedback', '1', '54-2', '빨'],
  ['54', 'component', 'id=qa-checklist', '0', '54-3', '지킴'], ['54', 'component', 'id=qa-feedback', '0', '54-3', '지킴'],
  ['54i', 'component', 'sec=Checklist', '1', '54-4', '지킴'], ['54i', 'component', 'sec=Feedback', '1', '54-4', '지킴'],
  ['54', 'component', 'sec=Checklist', '0', '54-5', '지킴'], ['54', 'component', 'sec=Feedback', '0', '54-5', '지킴'],
  ['54', 'component', 'seq@special', 'Ticket|Ticket|—|Title|—|Verdict|Undecided', '54-6', '지킴'],   // ★갱신(지디 270101 · 54@main 문서 줄 이름표 차례 = Ticket 절 머리 + [Ticket·—] [Title·—] [Verdict·Undecided] · 카탈로그 4417ba7 section-component-54@main · labels lbl-ticket/title/verdict en · 옛 A 실측 Ticket|—|—|Undecided)
  ['54i', 'component', 'seq@special', 'Ticket|Ticket|—|Title|—|Verdict|Undecided|Checklist|☐|Check one|☐|Check two|Feedback|Looks good', '54-6', '지킴'],   // Ticket 덩이만 갱신 · Checklist·Feedback 꼬리 그대로
  ['54', 'component', 'ko', '0', '54-7', '지킴'], ['54i', 'component', 'ko', '0', '54-7', '지킴'],
  ['43', 'design', 'eye', '0', '43-1', '지킴'], ['43', 'component', 'eye', '0', '43-1', '지킴'],   // ★옮김(A 덤프 켬 눈 0 = 바탕 초 · :221 이미 · f8 판 · 지디 OK · 기대 5df3eec9 = design·component)
  ['43', 'design', 'id=cmp-rad-num', '1', '43-2', '지킴'],
];

async function boot(page) {
  await page.setViewportSize({ width: 1600, height: 1200 });
  await page.addInitScript((seed) => { let a = seed >>> 0;
    Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, RAND_SEED);
  const errs = await bootApp(page);
  await page.waitForFunction(() => typeof window.dstdApply === 'function' && window.dstdApply.FAMILY, null, { timeout: 20000 });
  return errs;
}
const card = (page, v) => page.evaluate((v) => { window.dstdApply.FAMILY.card = v; }, v);
async function make(page, k) {
  const [add, cls] = SC[k];
  const id = await page.evaluate(async ({ add, cls, ITEMS }) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); window.deselectAll?.();
    await window.addSection(); window.selectSection([...c.querySelectorAll('.section-block')].pop());
    const before = new Set(document.querySelectorAll('#canvas .' + cls));
    await new Function('ITEMS', add)(ITEMS);
    const b = [...document.querySelectorAll('#canvas .' + cls)].find((e) => !before.has(e)); return b ? b.id : null;
  }, { add, cls, ITEMS });
  expect(id, `[전제] ${k} 블럭 지음`).toBeTruthy();
  if (k === '50c') await expect.poll(() => page.evaluate((i) => document.getElementById(i).textContent.includes('Small print'), id), { message: '[전제] 50c 캡션 줄 섬' }).toBe(true);
  if (k === '54i') {
    await page.evaluate(({ id, FEED }) => window.updateQABlock(id, { feedback: FEED }), { id, FEED });
    await expect.poll(() => page.evaluate((i) => { const b = document.getElementById(i); let n = -1; try { n = JSON.parse(b.dataset.items || '[]').length; } catch { } return `${n}|${b.dataset.feedback || ''}`; }, id), { message: '[전제] 54i 항목 2 · 피드백' }).toBe(`2|${FEED}`);
  }
  await page.evaluate(() => window.deselectAll?.());
  return id;
}
const grab = (page, id) => page.evaluate((i) => document.getElementById('panel-right').innerHTML.split(i).join('«ID»'), id);
async function settled(page, id) {
  let a = await grab(page, id);
  await expect.poll(async () => { const b = await grab(page, id); const same = b === a; a = b; return same; }, { message: '[전제] 패널 멎음', intervals: [150, 300, 600, 1000] }).toBe(true);
  return a;
}
async function open(page, id) {
  await page.evaluate(() => { document.querySelector('#panel-right .panel-body')?.insertAdjacentHTML('beforeend', '<i id="tph-stale" hidden></i>'); });
  await page.evaluate((i) => window.openPanelForBlock(document.getElementById(i)), id);
  await expect.poll(() => page.evaluate((i) => document.getElementById('panel-right').innerHTML.includes(i) && !document.getElementById('tph-stale'), id), { message: '[전제] 패널 = 그 블럭 · 다시 그려짐' }).toBe(true);
}
async function tab(page, t) {
  const x = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${t}"]`);
  if (!(await x.count())) return false;
  if ((await x.getAttribute('aria-selected')) !== 'true') await x.click();
  await expect(x).toHaveAttribute('aria-selected', 'true');
  return true;
}
/* 잼 = card5054 facts 꼴 + 43 Appearance 머리 눈 */
const facts = (page) => page.evaluate(() => {
  const P = document.getElementById('panel-right');
  const vis = (e) => e.getClientRects().length > 0 && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden';
  const texts = [], attrs = [];
  P.querySelectorAll('*').forEach((e) => { if (!vis(e)) return;
    const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    if (own) texts.push({ t: own, tag: e.tagName.toLowerCase(), sec: e.closest('[data-sec]')?.dataset.sec || '' });
    if (e.title) attrs.push({ k: 'title', t: e.title });
    const a = e.getAttribute('aria-label'); if (a) attrs.push({ k: 'aria', t: a }); });
  const secs = [...P.querySelectorAll('.prop-section')].filter(vis).map((s) => ({ sec: s.dataset.sec || '', title: s.querySelector('.prop-sec-title-text')?.textContent.trim() || '' }));
  const ids = ['qa-checklist', 'qa-feedback', 'icd-lines-hint', 'cmp-rad-num'].map((i) => { const e = document.getElementById(i); return { id: i, on: !!e, vis: !!e && vis(e) }; });
  const ap = P.querySelector('.prop-section[data-sec="appearance"]');
  const head = ap?.querySelector('.prop-sec-head');
  const eye = { ap: !!ap, head: !!head, n: head ? head.querySelectorAll('#cmp-app-eye, .ui-app-eye').length : -1, dis: P.querySelectorAll('#cmp-app-eye[aria-disabled="true"]').length };
  return { texts, attrs, secs, ids, eye };
});
const ko = (f) => [...new Set([...f.texts.map((x) => `text|${x.t}`), ...f.attrs.map((x) => `${x.k}|${x.t}`)].filter((s) => HAN.test(s)))];
const measure = (f, what) => {
  if (what === 'ko') return ko(f).length;
  if (what === 'eye') return f.eye.head ? f.eye.n : 0;
  if (what.startsWith('seq@')) return f.texts.filter((x) => x.sec === what.slice(4)).map((x) => x.t).join('|');
  const [k, ...v] = what.split('='); const s = v.join('=');
  if (k === 'text') return f.texts.filter((x) => x.t === s).length;
  if (k === 'sec') return f.secs.filter((x) => x.title === s).length;
  if (k === 'id') return f.ids.filter((x) => x.id === s && x.vis).length;
  throw new Error(`잴 것 모름 ${what}`);
};
const dump = (n, o) => { if (!OUT) return; fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, n + '.json'), JSON.stringify(o, null, 1)); };
async function readTabs(page, id) {
  const r = {};
  for (const t of ['design', 'component']) { if (!(await tab(page, t))) { r[t] = null; continue; } await settled(page, id); r[t] = await facts(page); }
  return r;
}

if (MODE !== 'D') test('E0 기대 고정 — ial md5', () => {
  expect(crypto.createHash('md5').update(fs.readFileSync(EXP)).digest('hex').slice(0, 8)).toBe(EXP_MD5);
});

for (const k of Object.keys(SC)) {
  test(`ON ${k} 켬(card) → 끔 → 다시 켬 — 기대 줄`, async ({ page }) => {
    test.setTimeout(90000);
    const errs = await boot(page);
    await card(page, true);
    const id = await make(page, k);
    await open(page, id); const on1 = await readTabs(page, id);
    await card(page, false); await open(page, id); await readTabs(page, id);
    await card(page, true); await open(page, id); const on2 = await readTabs(page, id);
    dump(`on-${k}`, { id, errs, family: await page.evaluate(() => ({ ...window.dstdApply.FAMILY })), on1, on2, ko: { design: on1.design && ko(on1.design), component: on1.component && ko(on1.component) } });
    if (MODE === 'D') return;
    const mine = ROWS.filter((w) => w[0] === k);
    for (const [, t, what, want, row, kind] of mine) for (const [lab, r] of [['켬', on1], ['끔→켬', on2]]) {
      expect(r[t], `[전제] ${k} ${t} 탭 있음`).toBeTruthy();
      if (what === 'eye' && t === 'design') expect.soft(r[t].eye.ap && r[t].eye.head, `[전제] ${row} ${lab} Appearance 절·머리 있음`).toBe(true);
      expect.soft(measure(r[t], what), `${kind === '빨' ? '★' : ''}${row} ${k} ${lab} ${t} ${what} = ${want}(${kind})`).toBe(/^\d+$/.test(want) ? Number(want) : want);
    }
    expect(errs.filter((e) => !/ResizeObserver/.test(e)), 'pageerror 0').toEqual([]);
  });
}

test('OFF card 끔 — 50·50c·54·54i·43 패널 HTML 바이트 = A 덤프 고정본 · 43 눈 aria-disabled(43-3)', async ({ page }) => {
  test.setTimeout(300000);
  const got = {};
  for (const k of Object.keys(SC)) {
    const errs = await boot(page); await card(page, false);
    const id = await make(page, k); await open(page, id);
    const h = {}; let any = false;
    for (const t of ['design', 'component']) if (await tab(page, t)) { any = true; h[t] = await settled(page, id); if (k === '43' && t === 'design') h.eyeDis = (await facts(page)).eye.dis; }
    if (!any) h.panel = await settled(page, id);
    got[k] = h; expect(errs.filter((e) => !/ResizeObserver/.test(e)), `pageerror 0 ${k}`).toEqual([]);
  }
  dump('off', got);
  if (MODE === 'D') return;
  expect.soft(got['43'].eyeDis, '43-3 끔 #cmp-app-eye aria-disabled="true" = 1(지킴)').toBe(1);
  const want = JSON.parse(fs.readFileSync(OFF, 'utf8'));
  const diff = [];
  for (const k of Object.keys(want)) for (const t of Object.keys(want[k])) {
    const g = got[k]?.[t] ?? '', w = want[k][t]; if (g === w) continue;
    let i = 0; const gs = String(g), ws = String(w); while (i < gs.length && i < ws.length && gs[i] === ws[i]) i++;
    const lineAt = (s) => { let n = 0; for (const ln of s.split('\n')) { if (i <= n + ln.length) return ln; n += ln.length + 1; } return ''; };   // 첫 다른 자리 i 가 든 줄(고정 창 0 · 지디 W1)
    console.log(`[끔 다름] ${k}/${t} 첫 다른 자리 ${i}\n  got : ${JSON.stringify(lineAt(gs))}\n  want: ${JSON.stringify(lineAt(ws))}`);
    diff.push(`${k}/${t} 길이 ${gs.length} ≠ ${ws.length}`);
  }
  expect(diff, '끔 패널 바이트 다름(끔 바이트 0 어김)').toEqual([]);
});
