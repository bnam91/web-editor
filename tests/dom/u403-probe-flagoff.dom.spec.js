/* U403 탐침 — 깃발 끔 바이트(탑 · 대성 5eb73c98f 확인) · 블럭마다 FAMILY 다 끔 → 패널 다시 열기 → 패널 html·serializeProject 해시를 U403_PROBE_OUT 파일에 적음
 * 판정은 이 파일이 아니라 두 판(바탕·새 판) 출력 비교로 한다 · 블럭 = U403_PROBE_BLOCKS(쉼표) */
const { test } = require('@playwright/test');
const fs = require('fs'), crypto = require('crypto');
const { boot, openBlock } = require('./_u403-S3.js');
const H = (s) => crypto.createHash('md5').update(s).digest('hex');
const BL = (process.env.U403_PROBE_BLOCKS || '29,37,55,30,43,38,39,31,35').split(',');
test('U403 깃발 끔 바이트 탐침', async ({ page }) => {
  test.setTimeout(BL.length * 60000 + 60000);
  // v3 · 바탕 두 판도 갈리던 흔들림 걷기(39 무늬번호·47 id·62 좌표 한계) — Math.random 고정 씨앗 + 패널 멈춤 기다림
  await page.addInitScript(() => { let a = 0x9e3779b9; Math.random = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; });
  await boot(page);
  const scene72 = async () => {   // 72 다중 선택 = check-census 장면 그대로(글 둘 · 첫째 누름 · 둘째 Shift 실마우스)
    await page.evaluate(() => { document.querySelectorAll('#canvas .section-block').forEach((x) => x.remove()); window.deselectAll?.(); window.addSection(); window.__pvB = new Set(document.querySelectorAll('*')); window.addTextBlock('h2'); window.addTextBlock('body'); });
    const pts = await page.evaluate(() => { const t = [...document.querySelectorAll('#canvas .text-block')].filter((e) => !window.__pvB.has(e)); return t.map((e) => { e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }); });
    if (pts.length < 2) throw new Error('72: 새 글 둘 없음');
    await page.mouse.click(pts[0][0], pts[0][1]); await page.keyboard.down('Shift'); await page.mouse.click(pts[pts.length - 1][0], pts[pts.length - 1][1]); await page.keyboard.up('Shift');
    await page.evaluate(() => { window.__u3T = undefined; });
  };
  const out = {};
  for (const n of BL) {
    try {
      // v3b(대성 ⓒ): 켜고 연 패널을 끄고 openPanelForBlock 으로 다시 열면 section·frame 은 표에 없어 안 다시 그림 → 켬 판을 «끔» 으로 잼 · 그래서 처음부터 끈 채 앱 제 길로 엶(FAMILY 열쇠마다 늘 false · openBlock 의 «다 켬» 쓰기 무시)
      if (!process.env.U403_PROBE_KEEPON) await page.evaluate(() => { const F = window.dstdApply.FAMILY; for (const k of Object.keys(F)) Object.defineProperty(F, k, { get: () => false, set: () => {}, configurable: true, enumerable: true }); });
      if (n === '72') await scene72();
      else { try { await openBlock(page, n); } catch (e1) { if (n !== '73') throw e1; await openBlock(page, n); } }   // 73 = 부팅 뒤 섹션 흔들림에 빗나감 → 한 번 다시
      const r = await page.evaluate(async () => {
        const famOn = Object.keys(window.dstdApply.FAMILY).filter((k) => window.dstdApply.FAMILY[k]);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 300))));
        for (let i = 0, prev = ''; i < 20; i++) { const h = document.querySelector('#panel-right .panel-body').innerHTML; if (h === prev) break; prev = h; await new Promise((r) => setTimeout(r, 150)); }
        const p = document.querySelector('#panel-right .panel-body');
        const html = p.innerHTML;
        /* v4 탭 자리(지디 261227 · L2c grd-target 옮김 3 을 못 본 까닭 = 첫 화면 innerHTML 만 · 탭을 안 누름) — 탭마다 사람 누름 → 보이는 칸 id 목록 · 탭 줄 없으면 'one' */
        const tabs = [...document.querySelectorAll('#panel-right .prop-panel-tabs [data-rp-tab]')], seen = {};
        const visIds = () => [...document.querySelectorAll('#panel-right .panel-body [id]')].filter((e) => e.matches('input,select,button,textarea') && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map((e) => e.id).sort();
        if (!tabs.length) seen.one = visIds();
        for (const t of tabs) { if (t.disabled || !t.getClientRects().length) { seen[t.dataset.rpTab] = 'off'; continue; } t.click(); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); seen[t.dataset.rpTab] = visIds(); }
        tabs[0]?.click();
        /* 두 탭 다 보임(절 밖 머리줄 · grd-target-row 등)은 따로 셈 — «처음 본 탭» 매김 함정 피함(지디·탑-b 261227) · 탭별 목록 = 그 탭에만 */
        const L = Object.values(seen).filter(Array.isArray);
        if (L.length > 1) { const both = L[0].filter((i) => L.every((l) => l.includes(i))); for (const k of Object.keys(seen)) if (Array.isArray(seen[k])) seen[k] = seen[k].filter((i) => !both.includes(i)); seen.both = both; }
        return { html, std: p.querySelectorAll('[data-std-doc]').length, famOn, proj: JSON.stringify(window.serializeProject()), tabs: seen };
      });
      const norm = r.html.replace(/\b[a-z][a-z0-9]{1,5}_[a-z0-9]{5,9}(?:_[a-z0-9]{5,9})?\b/g, 'ID');   // 블럭 id 는 판마다 새로 뽑힘 → 걷고 비교
      if (process.env.U403_PROBE_DIR) fs.writeFileSync(`${process.env.U403_PROBE_DIR}/${n}.html`, norm.replace(/></g, '>\n<'));
      out[n] = { html: H(r.html), norm: H(norm), len: r.html.length, std: r.std, proj: H(r.proj), tab: H(JSON.stringify(r.tabs)), tabs: r.tabs };   // tabs = 탭별 보이는 칸 id(두 판 diff 로 «칸이 어느 탭» 옮김을 잰다)
      if (r.std > 0 || r.famOn.length) out[n].err = `못 잼: 다 끔인데 data-std-doc ${r.std} · 켠 열쇠 ${r.famOn.join(',') || 0}`;   // 자가 단언 — 끔 판이 아니면 같음/다름 셈 밖
    } catch (e) { out[n] = { err: String(e.message).slice(0, 200) }; }
  }
  fs.writeFileSync(process.env.U403_PROBE_OUT || require('path').join(require('os').tmpdir(), `u403-probe-${process.pid}.json`), JSON.stringify(out, null, 1));
  console.log('[u403-probe]', JSON.stringify(out));
});
