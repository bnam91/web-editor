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
 *   ① 편집 안내 title(line-host) — 챗 36 고르기만(메시지 안 고름 · 기본 메시지 셋) · 패널 이름줄 .prop-block-label title
 *   ② 흐름 안 블럭 막힌 세로 정렬 단추 title — 도형 22 고르기만(섹션 세로 쌓기) · Position 흐름 줄 안 title 만(대성 r781)
 *   ③ Fill «지우기» 단추 까닭 — 인용구 #qt-fill-remove · 심플카드(카드 하나 고름) #cvbsel-fill-remove · 표 #tbl-fill-remove title
 *   ④ 글 블럭 편집 줄 — 글 01 #txt-highlight-btn · #txt-glow-btn title
 *   자리마다 [전제] 다 끈 판 그 칸 보임 · 다 켠 판 글 ≠ 다 끈 판 글 */
async function spot(page, val, [nn, add, cls], board, { post = null, row = false, read = null, sels = null, tab = null, dom = false }) {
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
  /* Fill 등 Design 절 자리 = Design 탭에서 읽음(탑 S24EB: ③ 셋 다 끈 판 [null] · 탭 안 옮김 공산) — 탭 있으면 옮김 */
  if (tab) { const t = page.locator(`#panel-right .prop-panel-tabs [data-rp-tab="${tab}"]`);
    if (await t.count() && !(await t.isDisabled()) && (await t.getAttribute('aria-selected')) !== 'true') { await t.evaluate((e) => e.click()); await settle(page, `${board} ${nn} ${tab} 탭`); } }
  if (sels) console.log(`[measure] STD6 둘째 ${board} ${nn} 칸 있음/보임 ${JSON.stringify(await page.evaluate((q) => q.map((x) => { const e = document.querySelector(x); return [x, document.querySelectorAll(`#panel-right ${x}`).length, !!e && e.getClientRects().length > 0]; }), sels))}`);
  return sels ? page.evaluate(dom ? R_TITLE_DOM : R_TITLE_OF, sels) : page.evaluate(read);
}
/* 자리 읽개(지디 판 · 대성 r779 장면): id/선택자 마다 보이는 그 칸의 title(없으면 null) */
const R_TITLE_OF = (sels) => sels.map((q) => { const e = document.querySelector(q); return e && e.getClientRects().length ? e.getAttribute('title') : null; });
/* ③ «−» 단추 = 표준 꼴에서 늘 display:none(대성 r783 · css 1586) → 보임 조건 없이 DOM title · 패널에 딱 1 일 때만(txtcolor-rm-why-red-mk2 꼴) */
const R_TITLE_DOM = (sels) => sels.map((q) => { const L = document.querySelectorAll(`#panel-right ${q}`); return L.length === 1 ? L[0].getAttribute('title') : null; });
const R_FLOW = () => { const r = document.querySelector('#panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"]'); return r && r.getClientRects().length ? [r.outerHTML] : [null]; };
/* ② 막힌 단추 까닭만(지디 판): 흐름 줄 안 disabled/aria-disabled 단추의 title */
const R_FLOW_WHY = () => [...document.querySelectorAll('#panel-right .prop-section[data-sec="position"] [data-float-align-row^="flow"] :is(button[disabled], [aria-disabled="true"])[title]')].map((e) => e.getAttribute('title'));
const CVB_CARD = () => { const b = document.getElementById('std6b'); window.cvbCardSelect(b, [0]); window.showSimpleCardProperties(b); };
const SPOTS = [
  ['①', 'card', ['36', 'addChatBlock()', 'chat-block'], { sels: ['#panel-right .prop-block-label'] }, '챗 이름줄 편집 안내 title(메시지 안 고름 · 기본 셋)'],   // 대성 r780 · 같은 글 재는 시험 = rpqa-shared-s7:20
  ['②', 'shape', ['22', "addShapeBlock('rectangle')", 'shape-block'], { read: R_FLOW_WHY }, '섹션 세로 쌓기 흐름 줄 막힌 정렬 까닭 title'],   // 대성 r781: 부모 가로 줄이면 바뀐 글(세로 까닭)이 안 섬 → 세로 쌓기 그대로 · 줄 통째 말고 까닭 title 만
  ['③', 'text', ['12', 'addQuoteBlock()', 'quote-block'], { sels: ['#qt-fill-remove'], tab: 'design', dom: true }, '인용구 Fill 지우기 까닭'],
  ['③', 'card', ['31', 'addCanvasBlock()', 'canvas-block'], { post: CVB_CARD, sels: ['#cvbsel-fill-remove'], tab: 'design', dom: true }, '심플카드(카드 하나 고름) Fill 지우기 까닭'],
  ['③', 'chart', ['30', 'addTableBlock()', 'table-block'], { sels: ['#tbl-fill-remove'], tab: 'design', dom: true }, '표 Fill 지우기 까닭'],
  ['④', 'text', ['01', "addTextBlock('h1')", 'text-block'], { sels: ['#txt-highlight-btn', '#txt-glow-btn'] }, '글 블럭 편집 줄 단추 둘 title'],
];
for (const [no, fam, st, opt, what] of SPOTS) test(`STD6 둘째 ${no} ${fam}(${st[0]}) ${what} — 제 묶음만 끈 판 = 다 끈 판`, async ({ browser }) => {
  const run = async (val, board) => { const p = await browser.newPage(); try { return await spot(p, val, st, board, opt); } finally { await p.close(); } };
  const off = await run(() => false, 'all-off');
  const one = await run((k) => k !== fam, `one-off(${fam})`);
  const on = await run(() => true, 'all-on');
  console.log(`[measure] STD6 둘째 ${no} ${fam} ${st[0]} off ${JSON.stringify(off).slice(0, 600)} · one ${JSON.stringify(one).slice(0, 600)} · on ${JSON.stringify(on).slice(0, 600)}`);
  expect(off.length > 0 && off.every((v) => v != null), `[전제] ${no} ${st[0]} 다 끈 판 그 칸 ${opt.dom ? '패널에 딱 1' : '보임'} · ${JSON.stringify(off)}`).toBe(true);
  expect(JSON.stringify(on) !== JSON.stringify(off), `[전제] ${no} ${st[0]} 다 켠 판 글 ≠ 다 끈 판 글(장면이 고침 자리를 지남)`).toBe(true);
  expect(one, `★${no} ${fam} ${st[0]} ${what} — 제 묶음만 끈 판 = 다 끈 판`).toEqual(off);
});
