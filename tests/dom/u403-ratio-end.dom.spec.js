/* U403 Ratio 끝 칸 넘침 고침 시험(지디 261227 · 탑 = 시험 손 · 고친 손 = 탑-b 9ea2e1a32 apply.js:166)
 *   음성 = blk60 bdd5a5d01(끝 칸 22 안에 글 단추 인라인 height 24 남음 → R1 빨) · 양성 = blk60 + 9ea2e1a32(→ R1·R2 통)
 *   R1 = 다섯 끝 칸 단추(29·37·55 #grd-col-ratio-reset · 30 #tbl-col-ratio-reset · 21 #icn-preset-new-cat-btn)가 제 칸(.slot) 안 · 높이 ≤ 22
 *   R2 = 누름 동작 무변(그리드·표 = 열 비율 같게 · 아이콘 = 새 분류 줄 열림)
 *   RD = 같은 apply 길(끝 칸 글 단추 → 아이콘)을 타는 다른 단추 덤프 — 줄 [RDUMP] nn json · 두 판 로그 diff 로 «다섯 말고 무변» 을 잰다(이 spec 은 단언 안 함) */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150)))));
const compTab = (page, tab = 'component') => page.evaluate((tab) => { const b = document.querySelector(`#panel-right .prop-panel-tabs [data-rp-tab="${tab}"]`); if (b && b.getAttribute('aria-selected') !== 'true') b.click(); }, tab);   // ★승격 기대 갈음 — 탭 고름(비율 사슬이 Design 으로 간 블럭)
const press = (page, id) => page.evaluate((i) => { const e = document.getElementById(i); if (!e) return false; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect();
  const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
  e.dispatchEvent(new MouseEvent('mousedown', o)); e.dispatchEvent(new MouseEvent('mouseup', o)); e.dispatchEvent(new MouseEvent('click', o)); return true; }, id);

/* 끝 칸 잼 — 단추 상자가 제 칸(.slot · 없으면 부모) 안(0.5px 너그러움) · 높이 ≤ 22.5 */
const fit = (page, id) => page.evaluate((i) => {
  const e = document.getElementById(i); if (!e || !e.getClientRects().length) return { id: i, err: '단추 없음/안 보임' };
  e.scrollIntoView({ block: 'center' });
  const tok = (v) => { const d = document.createElement('div'); d.style.cssText = `position:absolute;visibility:hidden;width:${v}`; document.body.appendChild(d); const w = d.offsetWidth; d.remove(); return w; };   /* 토큰 → 레이아웃 px(offsetWidth · 배율 무관 · Z3) */ const endH = tok('calc(var(--ui-opt-col-w) - var(--ui-space-1_5))') + 0.5;   /* 22.5 = 끝 단추 22 + 0.5 */ const s = e.closest('.slot') || e.parentElement, b = e.getBoundingClientRect(), c = s.getBoundingClientRect();
  const inSlot = b.left >= c.left - 0.5 && b.right <= c.right + 0.5 && b.top >= c.top - 0.5 && b.bottom <= c.bottom + 0.5;
  const k = s.dataset?.k ?? null, rid = s.closest('[data-rid]')?.dataset.rid ?? null, MID = { 'icn-preset-new-cat-btn': 'icn-preset-cat' }, mid = MID[i];   /* ★자 흠 고침(지디 판 = f8 꼴 261231 · 탑 인텔 마른 판 c16749766 · 결과 본 뒤 고침): 앱 data-k = «s<줄>:<칸>»(js/dstd/asm.js:384-392 · 21 잰 값 's0:0-1') → 셋 다 맞아야 초 = 단추 id(위 getElementById) + 그 칸 줄 rid 'icn-preset-cat' 글자째 + data-k /:0-1$/ (다리 열쇠 bridge/asset.js:182 'icn-preset-cat:0-1' · 줄 번호 박지 않음) */   // ★21 = 0-1 칸 글 단추(bridge/asset.js:182 'icn-preset-cat:0-1' · f8 덧) = 제 칸 안 · 그 외 = 끝 칸 자(제 칸 안 · 높이 ≤22.5) — ★(나) GO(지디 261231 · 대성 시안 29·37·30 = 글 칸 + ↺ 끝 칸 · f3 chart.js:82·:185 → :end): 29·37·55 grd · 30 tbl 되돌림 = 끝 칸 기대로 되돌림(18a29203c·39fe829c3 의 0-1 갈음 거둠 · git revert 아님)
  return { id: i, k, rid, h: Math.round(b.height * 10) / 10, w: Math.round(b.width * 10) / 10, slotW: Math.round(c.width * 10) / 10, slotH: Math.round(c.height * 10) / 10, inSlot, styleH: e.style.height || '', ok: mid ? inSlot && rid === mid && /:0-1$/.test(k ?? '') : inSlot && b.height <= endH };
}, id);

const R = [['29', 'grd-col-ratio-reset'], ['37', 'grd-col-ratio-reset'], ['55', 'grd-col-ratio-reset'], ['30', 'tbl-col-ratio-reset'], ['21', 'icn-preset-new-cat-btn'], ['14', 'asset-ratio'], ['31', 'cvb-ratio', 'design']];   /* 뒤 둘 = 비율 자물쇠(끝 슬롯 껍데기 · 같은 2px · 지디 261227 «R1 에 ratio 자물쇠 둘») · R2 없음 */

test('R1·R2 Ratio·표칸·아이콘 새 분류 끝 칸 = 22 안 + 누름 동작', async ({ page }) => {
  test.setTimeout(240000);
  await boot(page);
  const bad = [];
  for (const [n, id, tab = 'component'] of R) {   // ★승격 기대 갈음(지디 261231 · f7 b39e9e8d6 · bridge/card.js:168 31 layout 'dimensions:end': 'cvb-ratio' · 새 시안 kind 절 없음): 31 비율 사슬 = Design layout dimensions:end → 그 탭에서 잼 · 다른 여섯 = Component 그대로
    await openBlock(page, n); await compTab(page, tab); await settle(page);
    const f = await fit(page, id);
    console.log(`[R1] ${n} ${JSON.stringify(f)}`);
    if (!f.ok) bad.push(`R1 ${n} ${id} ${JSON.stringify(f)}`);
    let act;
    if (id === 'grd-col-ratio-reset' || id === 'tbl-col-ratio-reset') {
      /* 고르지 않은 비율을 패널 비율 칸으로 세운 뒤(사람 손 = 칸에 2:1 · Enter) 누름 → 같은 비율 */
      const set = await page.evaluate((i) => { const b = document.getElementById(i); const row = b.closest('[data-rid]') || b.closest('.prop-row') || b.parentElement;
        const inp = [...(row?.querySelectorAll('input[type="text"], input:not([type])') || [])][0]; if (!inp) return null;
        const n = Math.max(2, JSON.parse(window.__u3T?.dataset.cols || '[]').length); inp.focus(); inp.value = '2' + ':1'.repeat(n - 1);   /* ★결과 본 뒤 고침(promoexp10 R2 37 = 칸 셋에 2:1 → before 셋 다 1 = 잼 못 함): 열 수만큼 고르지 않은 비율 · 둘 = 옛 2:1 그대로 */ for (const t of ['input', 'change']) inp.dispatchEvent(new Event(t, { bubbles: true })); inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); inp.blur(); return inp.id || '(id 없음)'; }, id);
      await settle(page);
      const w = () => page.evaluate((t) => { const b = window.__u3T; if (!b) return null;
        if (t === 'grd') return JSON.parse(b.dataset.cols || '[]').map((c) => JSON.stringify(c));
        return [...(b.querySelector('tr')?.querySelectorAll('th,td') || [])].map((c) => Math.round(c.getBoundingClientRect().width)); }, id.startsWith('grd') ? 'grd' : 'tbl');
      const before = await w(); await press(page, id); await settle(page); const after = await w();
      const uneq = (a) => !!a && a.length > 1 && (id.startsWith('grd') ? new Set(a).size > 1 : Math.max(...a) - Math.min(...a) > 2);
      act = { set, before, after, ok: uneq(before) && !uneq(after) };
    } else if (id === 'icn-preset-new-cat-btn') {
      const vis = () => page.evaluate(() => { const r = document.getElementById('icn-preset-newcat-row'); return !!r && r.getClientRects().length > 0 && getComputedStyle(r).display !== 'none'; });
      const before = await vis(); await press(page, id); await settle(page); const after = await vis();
      act = { before, after, ok: !before && after };
      await press(page, 'icn-preset-newcat-cancel'); await settle(page);
    } else continue;
    console.log(`[R2] ${n} ${id} ${JSON.stringify(act)}`);
    if (!act.ok) bad.push(`R2 ${n} ${id} ${JSON.stringify(act)}`);
  }
  expect(bad, '★끝 칸 22 안 · 누름 동작').toEqual([]);
});

/* RD 덤프 — 블럭마다 두 탭의 표준 줄 칸(.prop-std .look .slot) 안 보이는 단추 전부 · 칸 열쇠(data-k · :end = 끝 슬롯) · id · class · style · 폭×높이 · 칸 안 자리 dx·dr — 두 판 diff 기대(지디·탑-b 261227) = :end 껍데기 단추 56 dx −2 · 그 밖(0-0 flex 줄 끝 단추 48 등) 0 */
const ALLN = Array.from({ length: 75 }, (_, i) => String(i + 1).padStart(2, '0'));
for (let k = 0; k < 5; k++) {
  const part = ALLN.slice(k * 15, (k + 1) * 15);   // 다섯 묶음(01~15…61~75) · 고정 창 꼴 아님(센서스 W1 · 대성 261228)
  test(`RD 덤프 ${part[0]}~${part[part.length - 1]}`, async ({ page }) => {
    test.setTimeout(300000);
    await boot(page);
    for (const n of part) {
      let out;
      try {
        await openBlock(page, n);
        out = [];
        for (const t of ['design', 'component']) {
          await page.evaluate((x) => { const b = document.querySelector(`#panel-right .prop-panel-tabs [data-rp-tab="${x}"]`); if (b && b.getAttribute('aria-selected') !== 'true') b.click(); }, t);
          await settle(page);
          out.push(...await page.evaluate((x) => [...document.querySelectorAll('#panel-right .prop-std .look .slot button')].filter((b) => b.getClientRects().length)
            .map((b) => { const r = b.getBoundingClientRect(), c = (b.closest('.slot') || b.parentElement).getBoundingClientRect(); return `${x}:${b.closest('.slot')?.dataset.k || '-'}:${b.id || '-'}|${b.className}|${b.getAttribute('style') || ''}|${Math.round(r.width)}x${Math.round(r.height)}|dx${Math.round(r.left - c.left)} dr${Math.round(c.right - r.right)}`; }), t));   /* dx·dr = 칸 안 자리(margin 규칙 바꿈이 다른 끝 단추를 미는지 · 대성 261227 margin-left 2) */
        }
        out = [...new Set(out)].sort();
      } catch (e) { out = [`err ${String(e.message).slice(0, 80)}`]; }
      console.log(`[RDUMP] ${n} ${JSON.stringify(out)}`);
    }
  });
}
