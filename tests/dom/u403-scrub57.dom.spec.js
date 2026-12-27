/* U403 blk62 57 칸 손잡이(지디 261227 t4050 · 대성 67bdd79d9 place() «숫자 칸 = 상자째») — 깃발 켬 판에서
 * 다리가 칸 id 로 옮긴 슬롯 숫자 칸 57(대성 u403-57cells-scrub-261227.tsv 7d17a4ed · 손잡이 = <id>-scrub)마다:
 *   K1 손잡이 보임 · K2 칸과 같은 .slot 안 · K3 넘침 0(손잡이·칸 사각이 그 .slot 사각 안 · 0.5px) · K4 진짜 끌기(+40px) = 칸 값 바뀜
 *   K0 목록 57 칸을 블럭 전부(design-tab 블럭 + x: 장면 셋) × 탭 둘에서 다 만남(못 만난 칸 = 시험 틈 = 빨)
 * 음성 = blk61 142d47bd8(손잡이가 옛 상자에 남음 → K2 빨) · 양성 = blk62 b25147a23 · 한 test 안 expect.soft(빨 하나가 뒤 칸을 안 가림) */
const fs = require('fs');
const { test, expect } = require('@playwright/test');
const S3 = require('./_u403-S3.js');

const IDS = ['annot-anchor-rot-num','annot-anchor-size-num','annot-label-dx','annot-label-dy','asset-collab-count-num','asset-collab-gap-num','asset-collab-xsize-num','brg-a-number','brg-d-number','brg-w-number','brg-wa-number','brg-wn-number','bubble-tail-arc-number','bubble-tail-w-number','chb-bubble-maxw-val','chb-bubble-padding-val','chb-profile-gap-num','chb-profile-size-num','chb-profile-y-num','chb-tail-val','cmp-img-scale-num','cmp-ovl-num','cmp-rowh-num','cmp-scale-num','crt-count-number','crt-descsize-number','crt-fx-rot-number','crt-fx-tilt-number','crt-sheeth-number','crt-titlesize-number','cvb-desc-number','cvb-tvoffset-number','gap-number','itb-dy-number','lnr-curvature','lnr-fontsize','lnr-startangle','lrl-all-gap-num','lrl-all-height-num','mdl-isize-number','mdl-pf-size-number','qt-markdy-number','qt-marksize-number','shape-ellipse-count-num','shape-star-count-num','shape-star-inner-num','shape-star-num','shape-star-round-num','ss-bgopa-num','stk-burst-depth-num','stk-burst-round-num','stk-burst-teeth-num','stk-count-label-size-num','stk-hlb-amp-num','stk-hlb-period-num','stk-hlb-thick-num','stk-ring-size-num'];
const DT_PATH = process.env.U403_DESIGN_TAB || '/Users/a1/rp-serve/catalog/design-tab.json';
const BLOCKS = [...JSON.parse(fs.readFileSync(DT_PATH, 'utf8')).blocks.map((b) => String(b.n)), 'x:showAnnotationProperties', 'x:showRowProperties', 'x:showTableCellProperties'];

test('[전제] 목록 57 칸', () => { expect(IDS.length).toBe(57); });

test('K0~K4 57 칸 손잡이 = 같은 슬롯 · 넘침 0 · 끌기 = 값 바뀜', async ({ page }) => {
  test.setTimeout(30 * 60 * 1000);
  await page.setViewportSize({ width: 1600, height: 1400 });
  const errs = await S3.boot(page);
  const met = new Set(); const log = [];
  for (const n of BLOCKS) {
    try { await S3.openBlock(page, n); } catch (e) { log.push(`${n} 장면 실패 ${String(e.message).split('\n')[0].slice(0, 80)}`); continue; }
    for (const t of ['design', 'component']) {
      const tb = await S3.tab(page, t); if (!tb) continue;
      const cells = await page.evaluate((IDS) => IDS.filter((id) => document.getElementById(id)?.getClientRects().length).map((id) => {
        const i = document.getElementById(id), s = document.getElementById(id + '-scrub'), sl = i.closest('.slot');
        const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; };
        const inside = (a, b) => a.l >= b.l - 0.5 && a.r <= b.r + 0.5 && a.t >= b.t - 0.5 && a.b <= b.b + 0.5;
        const vis = !!s && s.getClientRects().length > 0 && getComputedStyle(s).visibility !== 'hidden';
        return { id, vis, same: !!sl && !!s && s.closest('.slot') === sl, fit: !!sl && vis && inside(R(s), R(sl)) && inside(R(i), R(sl)), dis: i.disabled, num: i.scrollWidth <= i.clientWidth + 1, cw: Math.round(i.clientWidth), sw: i.scrollWidth };
      }), IDS);
      for (const c of cells) {
        met.add(c.id);
        expect.soft(c.vis, `K1 ${n}/${t} #${c.id}-scrub 보임`).toBe(true);
        expect.soft(c.same, `K2 ${n}/${t} #${c.id} 손잡이 = 칸과 같은 .slot`).toBe(true);
        expect.soft(c.fit, `K3 ${n}/${t} #${c.id} 손잡이·칸 = .slot 안(넘침 0)`).toBe(true);
        expect.soft(c.num, `K3b ${n}/${t} #${c.id} 숫자 안 잘림(scrollWidth ${c.sw} ≤ clientWidth ${c.cw} · 지디 261228 ② 숫자 보임)`).toBe(true);
        if (!c.vis || c.dis) continue;
        const sc = page.locator(`#${c.id}-scrub`); await sc.scrollIntoViewIfNeeded();
        const v0 = await page.locator(`#${c.id}`).inputValue(); const b = await sc.boundingBox();
        const mx = await page.locator(`#${c.id}`).getAttribute('max'), dx = mx !== null && mx !== '' && Number(v0) >= Number(mx) ? -40 : 40;   /* 상한에 선 칸(불투명도 100 등)은 왼쪽으로 끎 — +40 은 못 바뀜(s57 1차 ss-bgopa 9 빨 = 자 탓) */
        await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
        await page.mouse.move(b.x + b.width / 2 + dx, b.y + b.height / 2, { steps: 8 }); await page.mouse.up();
        const v1 = await page.locator(`#${c.id}`).inputValue().catch(() => '(칸 사라짐)');
        expect.soft(v1, `K4 ${n}/${t} #${c.id} 손잡이 끌기 = 값 바뀜(전 ${v0} · ${dx > 0 ? '+' : ''}${dx}px)`).not.toBe(v0);
        log.push(`${n}/${t} ${c.id} ${v0}→${v1}`);
      }
    }
  }
  console.log('[u403-scrub57] ' + log.join(' || '));
  expect.soft(IDS.filter((id) => !met.has(id)), 'K0 목록 칸 다 만남(못 만난 칸 = 시험 틈)').toEqual([]);
  expect.soft(errs.filter((e) => !/ResizeObserver/.test(e)), 'pageerror 0').toEqual([]);
});
