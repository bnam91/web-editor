/* L2c 기능 대장(플랜 §6) — 깃발 다 끈 옛 패널의 «산 칸» 전부를 블럭 × 탭 × 절로 뜸
 * 돌림: L2C_OUT=<json> [L2C_BLOCKS=01,02] npx playwright test -c tools/l2c/playwright.config.js
 * 칸 = 패널 안 input·select·textarea·button·[role=button|switch|checkbox|slider]·[contenteditable] (_u403-S3 IGN 류 숨은 배선 칸 포함 · 보임 칸으로 가름)
 * 줄 = { tab, sec, title, id, kind, label, vis, on, fold, drop } · 열쇠 = 블럭|id (id 없으면 블럭|sec|kind|label|n)
 * 블럭 넣기 = tests/dom/_u403-S3.js openBlock(장면·STATES 그대로) · 그 함수는 깃발을 켜므로 FAMILY 를 다 끔으로 얼려(freeze) 덮음 = 옛 패널 */
const fs = require('fs');
const { test } = require('@playwright/test');
const { boot, openBlock } = require('../../tests/dom/_u403-S3.js');
const D = JSON.parse(fs.readFileSync(require('path').join(process.env.HOME, 'rp-serve/catalog/design-tab.json'), 'utf8'));
const BLOCKS = process.env.L2C_BLOCKS ? process.env.L2C_BLOCKS.split(',') : D.blocks.map((b) => b.n);
const OUT = process.env.L2C_OUT || 'l2c-ledger.json';
const rows = {};

const grab = () => {
  const P = document.querySelector('#panel-right'); const out = []; const seen = new Map();
  const tabBtn = P.querySelector('.prop-panel-tabs [aria-selected="true"]'); const tab = tabBtn ? tabBtn.dataset.rpTab : 'one';
  const Q = 'input, select, textarea, button, [role="button"], [role="switch"], [role="checkbox"], [role="slider"], [contenteditable="true"]';
  for (const e of P.querySelectorAll(Q)) {
    if (e.closest('.prop-panel-tabs, .prop-block-label') || !e.closest('.prop-section')) continue;   /* 탭 단추·머리 이름·절 밖 패널 틀(줌·미리보기·변수) = 블럭 칸 아님 */
    const sec = e.closest('.prop-section'); const id = e.id || '';
    let top = sec; for (let x = sec.parentElement; x && x.id !== 'panel-right'; x = x.parentElement) if (x.matches('.prop-section, .prop-sec-group')) top = x;
    if (!top.getClientRects().length) continue;   /* 다른 탭 절(DOM 에 남아 안 보임) = 이 탭 칸 아님 · 두 번 세지 않게 */
    const kind = e.tagName.toLowerCase() + (e.type && e.tagName !== 'BUTTON' ? ':' + e.type : '') + (e.getAttribute('role') ? '@' + e.getAttribute('role') : '');
    const row = e.closest('.prop-row, .lrow, .ui-layout, .prop-field'); const lab = (e.getAttribute('aria-label') || row?.querySelector('.prop-label, .labtxt, .prop-field-label, label')?.textContent || e.title || (e.tagName === 'BUTTON' ? e.textContent : '') || '').trim().replace(/\s+/g, ' ').slice(0, 60);
    const vis = e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
    const on = !(e.disabled || e.getAttribute('aria-disabled') === 'true' || e.closest('[aria-disabled="true"], [data-std-dim]'));
    const fold = !!e.closest('.prop-section')?.querySelector(':scope > * [data-fold-for][aria-expanded="false"], :scope [data-fold-for][aria-expanded="false"]') && !vis;
    const s = sec?.dataset.sec || sec?.id || '';
    const base = id ? id : `${s}|${kind}|${lab}`; const n = (seen.get(base) || 0) + 1; seen.set(base, n);
    out.push({ key: id ? (n > 1 ? `${id}|${n}` : id) : `${base}|${n}`, tab, sec: s, title: sec?.querySelector('.prop-sec-title-text, .prop-section-title')?.textContent.trim().slice(0, 40) || '', id, kind, label: lab, vis, on, fold, drop: !!e.closest('.prop-std-drop, [data-std-drop]') });
  }
  return out;
};

for (const n of BLOCKS) test(`l2c ${n}`, async ({ page }) => {
  test.setTimeout(60000);
  await boot(page);
  if (!process.env.L2C_ON) await page.evaluate(() => { const F = window.dstdApply.FAMILY; Object.keys(F).forEach((k) => { F[k] = false; }); Object.freeze(F); });   /* L2C_ON=1 = openBlock 그대로 깃발 다 켬(켬 판 대장) */
  let err = '';
  try { await openBlock(page, n); } catch (e) { err = String(e.message || e).slice(0, 120); }
  const fam = await page.evaluate(() => Object.values(window.dstdApply.FAMILY).some(Boolean));
  if (fam !== !!process.env.L2C_ON) throw new Error(process.env.L2C_ON ? '깃발 꺼짐 — 켬 판 아님' : '깃발 켜짐 — 끔 판 아님');
  const tabs = await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-panel-tabs [data-rp-tab]')].filter((b) => !b.disabled && b.getClientRects().length).map((b) => b.dataset.rpTab));
  let list = [];
  if (!tabs.length) list = await page.evaluate(grab);
  else for (const t of tabs) { await page.evaluate((x) => document.querySelector(`#panel-right .prop-panel-tabs [data-rp-tab="${x}"]`).click(), t); await page.waitForTimeout(250); list.push(...(await page.evaluate(grab))); }
  /* 두 탭 다 보이는 칸(절 밖 머리줄 · 예 29 #grd-target-row)은 탭 하나로 매기지 않음 → 한 줄 tab «both»(회차 차례·탭 기억 탓 헛 «옮김» 막음 · 탑-b·지디 261227) */
  const byKey = new Map();
  for (const r of list) { const o = byKey.get(r.key); if (!o) { byKey.set(r.key, r); continue; } if (o.tab !== r.tab) { o.tab = 'both'; o.vis = o.vis || r.vis; o.on = o.on || r.on; } }
  list = [...byKey.values()];
  rows[n] = { err, tabs, n: list.length, rows: list };
});

test.afterAll(() => {
  const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { blocks: {} };
  Object.assign(prev.blocks, rows);
  prev.note = 'L2c 기능 대장 · 깃발 다 끈 옛 패널 산 칸 · tools/l2c/ledger.dom.spec.js'; prev.app = process.env.L2C_APP || ''; prev.at = new Date().toISOString();
  fs.writeFileSync(OUT, JSON.stringify(prev, null, 1) + '\n');
});
