/* U403 Q1 눈 가림 진단(탑 261227) — b3a6b5891 Q1 판에서 눈 단추 click 이 «<label class=prop-color-alpha> subtree intercepts pointer events» 로 120초 못 누름(22·25·26·27·45)
 * 잼: 실앱 창 1440×900 과 1600×1400 에서 눈 단추 가운데 elementFromPoint = 눈(또는 그 안)인가 · 눈·알파 사각 · 겹침 넓이 · 판정 없음(진단 · 실패 = 가려짐 근거) */
const { test, expect } = require('@playwright/test');
const { boot, openBlock } = require('./_u403-S3.js');
const CASES = [['22', '#shape-fill-eye'], ['45', '#brg-fill-eye'], ['32', '#grb-fillsec-eye'], ['28', '#ss-fill-eye']];   /* 28 = frame 표본(대성·지디 261227 · openBlock 이 깃발 다 켬 = frame 켬) */
for (const [w, h] of [[1440, 900], [1600, 1400]]) for (const [n, eye] of CASES) {
  test(`눈 가림 ${n} @${w}×${h}`, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width: w, height: h });
    await boot(page); await openBlock(page, n);
    const r = await page.evaluate((sel) => {
      const e = document.querySelector('#panel-right ' + sel); if (!e) return { err: '눈 없음' };
      e.scrollIntoView({ block: 'center' });
      const b = e.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2, hit = document.elementFromPoint(cx, cy);
      const row = e.closest('.prop-color-row, .ui-fill, .prop-row') || e.parentElement, a = row && row.querySelector('.prop-color-alpha'), ab = a && a.getBoundingClientRect();
      const ov = ab ? Math.max(0, Math.min(b.right, ab.right) - Math.max(b.left, ab.left)) * Math.max(0, Math.min(b.bottom, ab.bottom) - Math.max(b.top, ab.top)) : 0;
      const R = (x) => x && [x.left, x.top, x.width, x.height].map(Math.round);
      /* 탑-b 5ae3ab55b DOM 몫: 알파 = 눈 줄의 label.prop-color-alpha(껍데기 contents 라 closest row 로 못 잡음 → 같은 0-0 칸 안에서) · 알파 오른쪽 ≤ 그 칸 오른쪽 · hex 6자리 안 잘림 */
      /* 같은 줄 알파 = 눈과 세로 가운데 ±12 인 label.prop-color-alpha(꼴에 기대지 않음 · ef2 slot null 8) · 칸 = 알파의 가장 가까운 [data-k] 조상 · hex = 그 색 칸 input */
      const cyE = b.top + b.height / 2;
      const al = [...document.querySelectorAll('#panel-right label.prop-color-alpha')].find((x) => { const r = x.getBoundingClientRect(); return r.width && Math.abs(r.top + r.height / 2 - cyE) <= 12; });
      const slot = al && (al.closest('[data-k]') || al.closest('.slot'));
      const alb = al && al.getBoundingClientRect(), sb = slot && slot.getBoundingClientRect();
      const hx = al && al.closest('.prop-color-field')?.querySelector('input[type="text"], input:not([type])');
      const chain = []; for (let a = e; a && a.id !== 'panel-right' && chain.length < 7; a = a.parentElement) chain.push(a.tagName.toLowerCase() + (a.dataset.k ? `[k=${a.dataset.k}]` : '') + (a.classList.length ? '.' + [...a.classList].slice(0, 2).join('.') : ''));
      return { ok: !!hit && (hit === e || e.contains(hit)), hit: hit && (hit.id || String(hit.className?.baseVal ?? hit.className) || hit.tagName), eye: R(b), alpha: R(alb), slot: R(sb), alphaIn: !!(alb && sb && alb.right <= sb.right + 0.5), slotK: slot && slot.dataset.k, chain: chain.join(' < '), hexId: hx && hx.id, hexVal: hx && hx.value, hexClip: hx ? hx.scrollWidth > hx.clientWidth + 1 : null, hexW: hx && Math.round(hx.getBoundingClientRect().width) };
    }, eye);
    console.log(`[eyehit ${n} ${w}x${h}] ${JSON.stringify(r)}`);
    if (!r.err) await page.screenshot({ path: test.info().outputPath(`eyehit-${n}-${w}.png`), clip: { x: Math.max(0, r.eye[0] - 260), y: Math.max(0, r.eye[1] - 40), width: 320, height: 100 } });
    expect.soft(r.alphaIn, `알파 오른쪽 ≤ 0-0 칸 오른쪽 ${JSON.stringify([r.alpha, r.slot])}`).toBe(true);
    expect.soft(r.hexClip, `hex «${r.hexVal}» 안 잘림(폭 ${r.hexW})`).toBe(false);
    expect(r.ok, `눈 가운데를 누르면 ${r.hit} 가 받음`).toBe(true);
  });
}

/* 끔 바이트(탑-b ④): 깃발 다 끔이면 새 규칙 «.prop-std .look .slot .prop-color-field» 에 맞는 요소 0 · 22 색 칸 min-width = 옛 값(121 또는 128px) */
test('눈 고침 끔 = 규칙 닿는 요소 0', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await boot(page); await openBlock(page, '22');
  const r = await page.evaluate(() => { Object.keys(window.dstdApply.FAMILY).forEach((k) => { window.dstdApply.FAMILY[k] = false; }); window.deselectAll(); window.openPanelForBlock(window.__u3T);
    const f = document.querySelector('#panel-right .prop-color-field'); return { hit: document.querySelectorAll('#panel-right .prop-std .look .slot .prop-color-field').length, std: document.querySelectorAll('#panel-right .prop-std').length, minW: f && getComputedStyle(f).minWidth }; });
  console.log(`[eyehit off] ${JSON.stringify(r)}`);
  expect(r.hit, '끔 = 새 규칙 닿는 색 칸 0').toBe(0);
  expect(['121px', '128px'], `끔 = 색 칸 min-width 옛 값(${r.minW})`).toContain(r.minW);
});
