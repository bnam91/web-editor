/* txtcolor-rm-why-red-mk2 — 글자색 «못 지움» 까닭 글(빨 시험 · 미카사2 261231 · 탑 청 · f8 판)
 * 자리 일곱 = 고친 공용 까닭 글을 그리는 막힌 − 단추(앱 실측 프로브 1~4 · A 9901a529a 덤프 고정):
 *   04 #txt-fill-remove · 12 #qt-fill-remove · 30 #tbl-fill-remove · 카드 목록 #cdl-title/body/label-fill-remove · 31 고른 카드 #cvbsel-fill-remove
 *   (31 = 블럭 패널 #cvb-textbg-fill-remove 는 막힘 아님 · 대상 밖 · 고른 카드 = c7-fill-fx cardScene + clickCard 그대로)
 * 판 열하나 = all-on + only-<묶음> 아홉 + all-off · 영어 = 12·30·31 은 제 묶음 켬 · 04·카드 목록 은 아무 깃발 켬(24행 기대 바뀜 · 아래 SPOTS)
 * 판마다 자리 일곱 × 두 탭(design·component) = 14 단언:
 *   켬 = title 글자째 «Can't remove — the text would become invisible»(대성 R18) · A = 빨 기대 · B = 초록
 *   끔 = 옛 한글 바이트 그대로(A·B 둘 다 초록) · 둘 다 aria-disabled="true"
 * 덧1(A 에서 이미 영어면 지킴) = A 덤프에 그런 칸 0(프로브3 6c315d01 · 프로브4) → 따로 갈래 없음
 * FAMILY 바꿈 = js/dstd/apply.js 를 시험 때만 덮어씀(overlay · 앱 파일 손 0) */
const { test, expect } = require('@playwright/test');
const fs = require('fs'); const path = require('path');
const { bootApp, ROOT } = require('./_root-harness.js');
const U = require('./_u403-S1.js');
const { clickCard } = require('./_card-click.js');
const { rpTab } = require('./_comp-tab.js');

const EN = "Can't remove — the text would become invisible";
const KO = '글자가 안 보이게 되는 길이라 지금은 못 지워요';
const FAMS = ['text', 'asset', 'shape', 'frame', 'card', 'sticker', 'chart', 'misc', 'next'];
const MODES = [['all-on', FAMS], ...FAMS.map((f) => ['only-' + f, [f]]), ['all-off', []]];
const famOverlay = (on) => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^export const FAMILY = \{[^}]*\}/m, () => `export const FAMILY = { ${FAMS.map((f) => `${f}: ${on.includes(f)}`).join(', ')} }`)]]);

async function cardListScene(page) {
  await page.evaluate(async () => { document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove()); window.deselectAll?.(); await window.addSection(); window.selectSection([...document.querySelectorAll('#canvas .section-block')].pop()); window.__b4 = new Set(document.querySelectorAll('*')); window.addCardListBlock(); });
  await page.waitForFunction(() => [...document.querySelectorAll('#canvas .cardlist-block')].some((e) => !window.__b4.has(e)));
  await page.evaluate(() => window.openPanelForBlock([...document.querySelectorAll('#canvas .cardlist-block')].find((e) => !window.__b4.has(e))));
}
async function cardScene(page) {
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="c7s" data-section="1"><div class="section-hitzone"></div><div class="section-inner"><div id="slotP"></div></div></div>');
    const cards = Array.from({ length: 4 }, (_, i) => ({ title: `제목${i + 1}`, desc: `설명${i + 1}`, imgSrc: '', cellBg: '' }));
    const made = window.makeCanvasBlock({ cardMode: 'simple', width: 240, height: 300, gridCols: 2, gridRows: 2, cards });
    made.block.id = 'cvb_c7b'; made.block.dataset.labelPos = 'both';
    document.getElementById('slotP').replaceWith(made.row); window.applyZoom?.(100); window.rebindAll?.(); window.deselectAll?.(); window.renderCanvas(made.block); made.block.scrollIntoView({ block: 'center' });
  });
  await page.waitForFunction(() => document.querySelectorAll('#cvb_c7b [data-cvb-card-idx]').length === 4);
  await clickCard(page, 'cvb_c7b', 1); await clickCard(page, 'cvb_c7b', 0);
}
/* [이름, 장면, 단추 id 들, 제 묶음]
 *   ★기대 바뀜(24행 STD6 · 지디 판 «켬 = 블럭 제 묶음 깃발» · 결과 본 뒤: 탑 S24NA 765cec34 / S24NB 31ca4eab · 대성 r784 예상 글자째):
 *   12 인용구(text) · 30 표(chart) · 31 고른 카드(card) = 제 묶음 켤 때만 영어 · 04 · 카드 목록 = 옛 길(아무 깃발 켬이면 영어) 그대로(null) */
const SPOTS = [
  ['04', (p) => U.openBlock(p, '04'), ['txt-fill-remove'], null],
  ['12', (p) => U.openBlock(p, '12'), ['qt-fill-remove'], 'text'],
  ['30', (p) => U.openBlock(p, '30'), ['tbl-fill-remove'], 'chart'],
  ['cardList', cardListScene, ['cdl-title-fill-remove', 'cdl-body-fill-remove', 'cdl-label-fill-remove'], null],
  ['31 card', cardScene, ['cvbsel-fill-remove'], 'card'],
];

for (const [mode, on] of MODES) test(`글자색 까닭 ${mode} — 자리 일곱 × 두 탭 = 제 묶음 켬(04·카드 목록 = 아무 깃발) 영어 · 아니면 옛 한글`, async ({ page }) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 1500, height: 1200 });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await bootApp(page, { overlay: famOverlay(on) });
  await page.waitForFunction(() => typeof window.dstdApply === 'function');
  expect(await page.evaluate(() => ({ ...window.dstdApply.FAMILY })), '[전제] 깃발 덮어씀').toEqual(Object.fromEntries(FAMS.map((f) => [f, on.includes(f)])));
  for (const [name, scene, ids, fam] of SPOTS) {
    const want = (fam ? on.includes(fam) : on.length > 0) ? EN : KO;
    await scene(page);
    await U.settle(page);
    for (const tab of ['design', 'component']) {
      await rpTab(page, tab); await U.settle(page);
      for (const id of ids) {
        const b = page.locator(`#panel-right #${id}`);
        await expect(b, `[전제] ${name} ${tab} #${id} 있음`).toHaveCount(1);
        await expect.soft(b, `${name} ${tab} #${id} 막힘`).toHaveAttribute('aria-disabled', 'true');
        expect.soft(await b.getAttribute('title'), `★${name} ${tab} #${id} 까닭 글(${mode})`).toBe(want);
      }
    }
  }
  expect(errs, 'pageerror 0').toEqual([]);
});
