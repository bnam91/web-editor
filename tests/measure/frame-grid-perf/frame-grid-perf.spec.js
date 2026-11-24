/* frame-grid-perf.spec.js — 1단계 성능 게이트: «블럭 수 폭증»을 같은 장면 옛/새로 잰다(헤드리스 하네스 · 앱 0 · 9510 무접촉).
 *
 * 장면(PLAN ④-3): S3 = 3×3·칸당 글자 3 · S8 = 8×8·칸당 글자 10(D6 한도 후보 끝) · P10 = 4×4·칸당 3 그리드 10개(한 페이지)
 * 지표(장면마다 old/new):
 *   blocks(.frame-block+.text-block 수 — 새 모델만 의미) · nodes(캔버스 요소 수) · bytes(getSerializedCanvas 길이)
 *   layerMs(buildLayerPanel 중앙값×7) · histMs(pushHistory 중앙값×7 — 매번 한 글자 바꿔 중복 차단 피함)
 *   renderMs(old = renderGridBlock 한 번 = 옛 모델의 «편집 한 번» 값 · new = applyFrameGrid)
 *   drag(글자 하나를 칸→칸 끌기 · rAF 간격 p50/p95/max ms · 한 제스처 벽시계 ms) · entryMs(마우스 첫 진입 둘레 최대 틈 — 표본 밖) · dropMax(드롭 -20~+250ms 최대 틈)
 * 시간 단언 없음 — 숫자를 FG_PERF_OUT 에 쓰고 콘솔에 표로 찍는다. 장비·충전 상태는 부르는 쪽이 적는다.
 * ⚠️헤드리스 rAF 는 디스플레이 동기 없이 돈다 — drag p95 는 «상대 비교»(old vs new · 장면 간)로만 읽는다.
 */
const { test } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const OUT = process.env.FG_PERF_OUT || path.join(__dirname, '..', '..', '..', 'test-results', 'frame-grid-perf.json');
const { SCENES, boot, build, measure, dragProbe } = require('./_scene.js');
test('frame-grid 성능 게이트 — S3 · S8 · P10 × old/new', async ({ browser }) => {
  const rows = [];
  for (const s of SCENES) for (const model of ['old', 'new']) {
    const page = await browser.newPage();
    try {   // 한 장면이 죽어도 나머지는 잰다(한 판 규칙 — 다시 돌릴 기회가 없다)
      const errs = await boot(page);
      const tb0 = Date.now(); await build(page, s, model); const buildMs = Date.now() - tb0;
      const m = await measure(page, model);
      const d = await dragProbe(page, model);
        const built = await page.evaluate(() => ({ hosts: document.querySelectorAll('#canvas [data-layout="grid"]').length, olds: document.querySelectorAll('#canvas .grid-block').length }));
      rows.push({ scene: s.key, model, ...m, built, drag: d, buildMs, errs: errs.length, errList: errs.slice(0, 3) });
    } catch (e) {
      rows.push({ scene: s.key, model, fail: String(e).slice(0, 300), drag: {} });
    }
    await page.close();
  }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify({ at: new Date().toISOString(), host: require('os').hostname(), rows }, null, 1));
  console.log('scene model  blocks  nodes   bytes    layerMs histMs renderMs drag(p50/p95/max·wall)  errs');
  for (const r of rows) if (r.fail) console.log(`${r.scene} ${r.model} FAIL ${r.fail}`); else console.log(`${r.scene.padEnd(5)} ${r.model.padEnd(5)} ${String(r.blocks).padStart(6)} ${String(r.nodes).padStart(6)} ${String(r.bytes).padStart(8)} ${String(r.layerMs).padStart(8)} ${String(r.histMs).padStart(6)} ${String(r.renderMs).padStart(8)}  ${r.drag.p50}/${r.drag.p95}/${r.drag.max}·${r.drag.wallMs} 진입 ${r.drag.entryMs} 드롭 ${r.drag.dropMax}${r.drag.moved ? '' : ' (안 옮겨짐!)'}  ${r.errs}`);
});
