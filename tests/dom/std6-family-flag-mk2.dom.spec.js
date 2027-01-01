/* std6-family-flag-mk2.dom.spec.js — 0.9.17 24행 STD6-KOFIX-FAMILY-FLAG 시험(지디 배정 · 시험 손 = 미카사2 · 고친 손 f3 · 판 f8 · 바탕 dev 96ad566be · 고침 글 안 봄)
 *   뜻: 영어 낱말(Templates·회전/점선 …)을 켜는 «켬» 판정은 블럭 제 묶음 깃발로 — 묶음 하나만 끈 판에서 그 묶음 블럭 패널 = 다 끈 판과 바이트 같음(끔 바이트 0).
 *   판: 묶음마다 대표 블럭 하나(카탈로그 design-tab.json fam · _c7-scene STATES 에 있는 첫 블럭) × 세 판
 *     all-off(다 false) · one-off(다 true · 그 묶음만 false) · all-on(다 true)
 *   단언(지디 좁힘): 이번 고침 두 자리만 — Templates 절(data-sec=template) · Position 회전 줄(aria 회전/rotat 칸의 줄 · aria 포함) outerHTML one-off == all-off ·
 *     회전 숫자 칸 aria 한글 · [전제] 두 자리 있음 · all-on ≠ all-off(둘 중 하나) · 나머지 절 = [measure] 다른 곳 이름만
 *   misc(72·75)는 STATES 에 없어 안 잼. 고정 대기 0 · 화면 px 0. */
const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');
const { STATES } = require('./_c7-scene.js');

const REP = [['text', '01'], ['asset', '14'], ['shape', '22'], ['frame', '28'], ['frame', '68'], ['chart', '29'], ['card', '31'], ['sticker', '59'], ['next', '56']];   // 68 줌 = frame 묶음 · 회전 줄 있음(지디 판 덧)
/* 다 끈 판에 Position 회전 줄이 없는 대표(탑 짝 S24B · 29·31 [전제] null) = 그 묶음은 Templates 만 맞댐 · 회전 [measure] «없음»(지디 판) */
const ROT_ABSENT_OK = ['chart', 'card'];
const famOverlay = (val) => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8')
  .replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/(\w+)\s*:\s*(true|false)/g, (_, k) => `${k}: ${val(k)}`))]]);
const ph = (page, k) => page.evaluate((n) => new Promise((res) => { const go = (i) => (i ? requestAnimationFrame(() => go(i - 1)) : res(document.getElementById('panel-right').innerHTML)); go(n); }), k);
const settle = (page, what) => expect.poll(async () => { const a = await ph(page, 1); return a.length > 0 && a === await ph(page, 2); }, { timeout: 30000, message: `[전제] ${what} 패널 멈춤·안 빔` }).toBe(true);

async function panelBytes(page, val, fam, [nn, add, cls], board) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  await bootApp(page, { overlay: famOverlay(val) });
  const F = await page.evaluate(() => ({ ...(window.dstdApply?.FAMILY || {}) }));
  expect(Object.keys(F).length > 0 && Object.entries(F).every(([k, v]) => v === val(k)), `[전제] ${board} FAMILY ${JSON.stringify(F)}`).toBe(true);
  expect(fam in F, `[전제] FAMILY 에 ${fam}`).toBe(true);
  await page.evaluate(() => { document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.(); window.addSection(); window.__vz = new Set(document.querySelectorAll('*')); });
  await page.evaluate((a) => { (0, eval)(a); }, add);
  const newOf = `[...document.querySelectorAll('#canvas .${cls}, .${cls}')].filter(e=>!window.__vz.has(e))`;
  await page.waitForFunction((e) => (0, eval)(e).length > 0, newOf, { timeout: 30000 });
  await page.evaluate((e) => { const el = (0, eval)(e)[0]; window.deselectAll?.(); el.scrollIntoView({ block: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); }, newOf);
  await settle(page, `${board} ${nn} 고름`);
  const out = {};
  for (const tab of ['design', 'component']) {
    const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${tab}"]`);
    if (await t.count() && !(await t.isDisabled())) { if ((await t.getAttribute('aria-selected')) !== 'true') { await t.evaluate((e) => e.click()); await settle(page, `${board} ${nn} ${tab} 탭`); } }
    out[tab] = await ph(page, 2);
    /* 이번 고침 두 자리만(지디 판): Templates 절 · Position 회전 줄(숫자 칸 aria 포함) outerHTML + 나머지 절 = 이름·html([measure] 만) */
    Object.assign(out, await page.evaluate((tb) => { const pb = document.querySelector('#panel-right');
      const vis = (e) => !!e && e.getClientRects().length > 0;
      const tpl = [...pb.querySelectorAll('.prop-section[data-sec="template"]')].find(vis);
      const rc = [...pb.querySelectorAll('.prop-section[data-sec="position"] [aria-label]')].find((e) => vis(e) && /회전|rotat/i.test(e.getAttribute('aria-label')));
      const rr = rc && (rc.closest('.prop-row, [data-rid]') || rc.parentElement);
      const secs = [...pb.querySelectorAll('.prop-section[data-sec]')].filter(vis).map((e) => [e.dataset.secState || e.dataset.sec, e.outerHTML]);
      return { [`${tb}Tpl`]: tpl ? tpl.outerHTML : null, [`${tb}Rot`]: rr ? rr.outerHTML : null, [`${tb}RotAria`]: rc ? rc.getAttribute('aria-label') : null, [`${tb}Secs`]: secs }; }, tab));
  }
  return out;
}
const firstDiff = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i >= a.length && a.length === b.length ? null : { at: i, off: a.slice(Math.max(0, i - 40), i + 80), other: b.slice(Math.max(0, i - 40), i + 80) }; };

for (const [fam, nn] of REP) test(`STD6 ${fam}(${nn}) — 제 묶음만 끈 판 패널 = 다 끈 판 바이트 같음`, async ({ browser }) => {
  const st = STATES.find((s) => s[0] === nn);
  expect(st, `[전제] _c7-scene STATES 에 ${nn}`).toBeTruthy();
  const run = async (val, board) => { const p = await browser.newPage(); try { return await panelBytes(p, val, fam, st, board); } finally { await p.close(); } };
  const off = await run(() => false, 'all-off');
  const one = await run((k) => k !== fam, `one-off(${fam})`);
  const on = await run(() => true, 'all-on');
  const T = ['design', 'component'];
  const pick = (o, k) => T.map((t) => o[`${t}${k}`]).find((v) => v != null) ?? null;
  const part = { tpl: [pick(off, 'Tpl'), pick(one, 'Tpl'), pick(on, 'Tpl')], rot: [pick(off, 'Rot'), pick(one, 'Rot'), pick(on, 'Rot')] };
  const rotAria = [pick(off, 'RotAria'), pick(one, 'RotAria'), pick(on, 'RotAria')];
  /* 나머지 절 = 다른 곳 이름만(이번 고침 밖 «아무 깃발» 자리 · 시트 24행 근거 · 단언 0) */
  const other = T.flatMap((t) => { const O = new Map(off[`${t}Secs`]); return one[`${t}Secs`].filter(([k, h]) => O.get(k) !== h).map(([k]) => `${t}:${k}`); });
  console.log(`[measure] STD6 ${fam} ${nn} 회전 aria off/one/on ${JSON.stringify(rotAria)} · Templates 같음 one=off ${part.tpl[1] === part.tpl[0]} · 회전 줄 같음 ${part.rot[1] === part.rot[0]} · 첫 다름 tpl ${JSON.stringify(part.tpl[0] && part.tpl[1] ? firstDiff(part.tpl[0], part.tpl[1]) : null)} rot ${JSON.stringify(part.rot[0] && part.rot[1] ? firstDiff(part.rot[0], part.rot[1]) : null)} · 그 밖 다른 절 ${JSON.stringify(other)}`);
  expect(part.tpl[0], `[전제] ${fam} ${nn} 다 끈 판 Templates 절 있음`).not.toBeNull();
  const rotHere = part.rot[0] != null;
  if (!rotHere && ROT_ABSENT_OK.includes(fam)) console.log(`[measure] STD6 ${fam} ${nn} 회전 줄 없음(다 끈 판) — Templates 만 맞댐`);
  else expect(part.rot[0], `[전제] ${fam} ${nn} 다 끈 판 Position 회전 줄 있음`).not.toBeNull();
  expect(part.tpl[2] !== part.tpl[0] || (rotHere && part.rot[2] !== part.rot[0]), `[전제] ${fam} ${nn} 켬 ≠ 끔(맞대는 자리 중 하나 · 아니면 헛초)`).toBe(true);
  expect(part.tpl[1], `★${fam} ${nn} Templates 절 — 제 묶음만 끈 판 = 다 끈 판(끔 바이트 0)`).toBe(part.tpl[0]);
  if (rotHere) {
    expect(part.rot[1], `★${fam} ${nn} Position 회전 줄(aria 포함) — 제 묶음만 끈 판 = 다 끈 판`).toBe(part.rot[0]);
    expect(/[\uAC00-\uD7A3]/.test(rotAria[1] || ''), `★${fam} ${nn} 제 묶음만 끈 판 회전 숫자 칸 aria-label 한글 «${rotAria[1]}»`).toBe(true);
  }
});

/* ══ 24행 둘째 판(지디 판 · 자리 이름만 받음 · 고침 글 안 봄) — 자리 넷 · 잣대 = 제 묶음만 끈 판 == 다 끈 판 · [전제] 다 끈 판 그 칸 보임
 *   ① 표 칸 편집 안내 title(line-host) — 표 30 칸 고름(_u403-S3 x:showTableCellProperties 꼴) · 카드 줄 = 장면 없음([measure])
 *   ② 흐름 안 블럭 막힌 세로 정렬 단추 title — 도형 22 를 부모 가로 줄 자식으로(flowalign6-3456 row 장면 꼴) · Position 흐름 줄([data-float-align-row^=flow]) outerHTML
 *   ③ Fill «지우기» 단추 까닭 — 인용구 12 · 심플카드 31(canvas) · 표 30 · Fill 절 안 title 단추 outerHTML
 *   ④ 글 블럭 편집 줄 안내 — 글 01 · 패널 .prop-hint 글 */
async function spot(page, val, [nn, add, cls], board, { post = null, row = false, read }) {
  await page.setViewportSize({ width: 1700, height: 1100 });
  await bootApp(page, { overlay: famOverlay(val) });
  await page.evaluate(async ({ add, cls, row }) => {
    window.confirm = () => true;
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove());
    const sec = await window.addSection(); window.deselectAll?.(); window.selectSection?.(sec);
    await (0, eval)(add.startsWith('(') ? add : 'window.' + add);
    const b = [...sec.querySelectorAll('.' + cls)].pop(); b.id = 'std6b';
    if (row) { let it = b; while (it.parentElement && !it.parentElement.matches('.row, .section-inner, .section-block')) it = it.parentElement;
      let p = it.parentElement; if (!p.classList.contains('row')) { const r = document.createElement('div'); r.className = 'row'; p.insertBefore(r, it); r.appendChild(it); p = r; } p.removeAttribute('data-layout'); }
    window.deselectAll?.(); window.selectBlock?.('std6b');
  }, { add, cls, row });
  if (post) await page.evaluate(post);
  await settle(page, `${board} ${nn} 장면`);
  if (read !== R_TITLES) return page.evaluate(read);
  const got = await page.evaluate(R_TITLES, STD_SEC);
  console.log(`[measure] STD6 둘째 ① ${board} ${nn} 절 안 title(안 맞댐) 절 이름 ${JSON.stringify(await page.evaluate(() => window.__std6Skipped))}`);
  return got;
}
/* ① 좁힘(지디 판): 표 칸 편집 안내 한 칸만 — 표준 디자인 절(이번에 못 고친 Appearance·Fill·Layout·Typography 까닭 title 등) 밖 title 만 맞댐 · 절 안 title = [measure] 이름만 */
const STD_SEC = ['position', 'layout', 'size', 'padding', 'typography', 'fill', 'stroke', 'appearance', 'effects', 'gif', 'template'];
const R_TITLES = (std) => { const out = [], skipped = [];
  for (const e of document.querySelectorAll('#panel-right [title]')) { if (!e.getClientRects().length) continue; const sec = e.closest('.prop-section[data-sec]')?.dataset.sec;
    if (sec && std.includes(sec)) skipped.push(sec); else out.push(e.getAttribute('title')); }
  window.__std6Skipped = [...new Set(skipped)]; return out; };
const R_FLOW = () => { const r = document.querySelector('#panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"]'); return r && r.getClientRects().length ? [r.outerHTML] : []; };
const R_FILL = () => [...document.querySelectorAll('#panel-right .prop-section[data-sec="fill"] button[title], #panel-right .prop-section[data-sec="fill"] [role="button"][title]')].filter((e) => e.getClientRects().length).map((e) => e.outerHTML);
const R_HINT = () => [...document.querySelectorAll('#panel-right .prop-hint')].filter((e) => e.getClientRects().length).map((e) => e.textContent.trim());
const TABLE_CELL = () => { const b = document.getElementById('std6b'); const r = [...b.querySelectorAll('tbody tr')].findIndex((tr) => !tr.closest('thead')); window.tblSelectRect(b, Math.max(0, r), 0, Math.max(0, r), 0); window.openPanelForBlock(b); };
const SPOTS = [
  ['①', 'chart', ['30', 'addTableBlock()', 'table-block'], { post: TABLE_CELL, read: R_TITLES }, '표 칸 편집 안내 title'],
  ['②', 'shape', ['22', "addShapeBlock('rectangle')", 'shape-block'], { row: true, read: R_FLOW }, '부모 가로 줄 자식 흐름 정렬 줄'],
  ['③', 'text', ['12', 'addQuoteBlock()', 'quote-block'], { read: R_FILL }, '인용구 Fill 지우기 까닭'],
  ['③', 'card', ['31', 'addCanvasBlock()', 'canvas-block'], { read: R_FILL }, '심플카드 Fill 지우기 까닭'],
  ['③', 'chart', ['30', 'addTableBlock()', 'table-block'], { read: R_FILL }, '표 Fill 지우기 까닭'],
  ['④', 'text', ['01', "addTextBlock('h1')", 'text-block'], { read: R_HINT }, '글 블럭 편집 줄 안내'],
];
for (const [no, fam, st, opt, what] of SPOTS) test(`STD6 둘째 ${no} ${fam}(${st[0]}) ${what} — 제 묶음만 끈 판 = 다 끈 판`, async ({ browser }) => {
  const run = async (val, board) => { const p = await browser.newPage(); try { return await spot(p, val, st, board, opt); } finally { await p.close(); } };
  const off = await run(() => false, 'all-off');
  const one = await run((k) => k !== fam, `one-off(${fam})`);
  const on = await run(() => true, 'all-on');
  console.log(`[measure] STD6 둘째 ${no} ${fam} ${st[0]} off ${JSON.stringify(off).slice(0, 600)} · one ${JSON.stringify(one).slice(0, 600)} · on ${JSON.stringify(on).slice(0, 600)}`);
  expect(off.length, `[전제] ${no} ${st[0]} 다 끈 판 그 칸 보임`).toBeGreaterThan(0);
  expect(one, `★${no} ${fam} ${st[0]} ${what} — 제 묶음만 끈 판 = 다 끈 판`).toEqual(off);
});
test('STD6 둘째 ① 카드 줄 편집 안내 — 장면 없음', async () => { console.log('[measure] STD6 둘째 ① 카드 줄 편집 안내 = 장면 없음(카드 줄 고름 길 모름 · 털어놓음)'); });
