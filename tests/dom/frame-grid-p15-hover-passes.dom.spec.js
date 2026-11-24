/* frame-grid-p15-hover-passes.dom.spec.js — P1.5 ㉮ 드롭 뒤 «큰 스타일 패스»(UpdateLayoutTree 요소 >1000) 수.
 * 관찰(인텔 76afa2501 · S8 새): 3번 = ①drop 작업 안 레이어 패널 다시 짓기(4209) ②③ hover 옮김 → :has(…:hover) → 그리드 호스트 서브트리 통째(3274 ×2).
 * 자: S8 새 장면 끌기 한 번 뒤 큰 패스 ≤ 2 (①은 ㉯ 몫으로 남는다). 판정 = 트레이스 elementCount(시간 아님 — 기계 무관).
 * CTL = 76afa2501(:has(…:hover) 그대로) → 3 빨강. */
const { test, expect } = require('@playwright/test');
const { SCENES, boot, build, dragProbe } = require('../measure/frame-grid-perf/_scene.js');
test.describe.configure({ timeout: 120000 });

async function readStream(cdp, handle) { let s = ''; for (;;) { const r = await cdp.send('IO.read', { handle }); s += r.base64Encoded ? Buffer.from(r.data, 'base64').toString() : r.data; if (r.eof) break; } await cdp.send('IO.close', { handle }); return s; }

test('P1 S8 드롭 뒤 큰 패스 ≤ 2', async ({ page }) => {
  const errs = await boot(page);
  await build(page, SCENES.find((x) => x.key === 'S8'), 'new');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Tracing.start', { transferMode: 'ReturnAsStream', traceConfig: { includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] } });
  const d = await dragProbe(page, 'new');
  const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); const { stream } = await done;
  const raw = JSON.parse(await readStream(cdp, stream)); const ev = raw.traceEvents || raw;
  const drop = ev.find((e) => e.ph === 'X' && e.name === 'EventDispatch' && e.args?.data?.type === 'drop');
  expect(drop, '[전제] 드롭을 찍었다').toBeTruthy();
  expect(d.moved, '[전제] 끌기로 옮겨졌다').toBe(true);
  const big = ev.filter((e) => e.ph === 'X' && e.name === 'UpdateLayoutTree' && e.ts >= drop.ts && (e.args?.elementCount || 0) > 1000).map((e) => e.args.elementCount);
  console.log('[P15-hover] big passes after drop = ' + JSON.stringify(big));
  expect(big.length, `큰 패스 ${JSON.stringify(big)}`).toBeLessThanOrEqual(2);
  expect(errs).toEqual([]);
});
