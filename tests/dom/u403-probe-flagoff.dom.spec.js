/* U403 탐침 — 깃발 끔 바이트(탑 · 대성 5eb73c98f 확인) · 블럭마다 FAMILY 다 끔 → 패널 다시 열기 → 패널 html·serializeProject 해시를 U403_PROBE_OUT 파일에 적음
 * 판정은 이 파일이 아니라 두 판(바탕·새 판) 출력 비교로 한다 · 블럭 = U403_PROBE_BLOCKS(쉼표) */
const { test } = require('@playwright/test');
const fs = require('fs'), crypto = require('crypto');
const { boot, openBlock } = require('./_u403-S3.js');
const H = (s) => crypto.createHash('md5').update(s).digest('hex');
const BL = (process.env.U403_PROBE_BLOCKS || '29,37,55,30,43,38,39,31,35').split(',');
test('U403 깃발 끔 바이트 탐침', async ({ page }) => {
  test.setTimeout(BL.length * 60000 + 60000);
  await boot(page);
  const out = {};
  for (const n of BL) {
    try {
      await openBlock(page, n);
      const r = await page.evaluate(async () => {
        Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = false; });
        const t = window.__u3T || document.querySelector('#canvas .selected');
        window.openPanelForBlock(t);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 300))));
        const p = document.querySelector('#panel-right .panel-body');
        return { html: p.innerHTML, std: p.querySelectorAll('[data-std-doc]').length, proj: JSON.stringify(window.serializeProject()) };
      });
      const norm = r.html.replace(/\b[a-z]{2,5}_[a-z0-9]{5}_[a-z0-9]{5,9}\b/g, 'ID');   // 블럭 id 는 판마다 새로 뽑힘 → 걷고 비교
      if (process.env.U403_PROBE_DIR) fs.writeFileSync(`${process.env.U403_PROBE_DIR}/${n}.html`, norm.replace(/></g, '>\n<'));
      out[n] = { html: H(r.html), norm: H(norm), len: r.html.length, std: r.std, proj: H(r.proj) };
    } catch (e) { out[n] = { err: String(e.message).slice(0, 200) }; }
  }
  fs.writeFileSync(process.env.U403_PROBE_OUT || 'u403-probe.json', JSON.stringify(out, null, 1));
  console.log('[u403-probe]', JSON.stringify(out));
});
