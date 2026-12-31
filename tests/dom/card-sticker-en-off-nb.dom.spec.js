/* card-sticker-en-off-nb — 카드 merge 문 이웃 셋의 «깃발 끔 = 옛 한글 글자째» 판 모음(f8 가름 ② 261231 · 지디 ⓒ OK · s0pos · 앱 0)
 * ★결과 본 뒤 고침(f8 판 · 짐 71599e07 · f8 흠 털어놓음): 주석 단추 title 깃발 = FAMILY.sticker(card 아님) → AN5-off·AN12-off = sticker 만 끔 · ⑨-off = card 만 끔(그대로) · 파일 이름 card-en-off-nb → 이것
 * 까닭: 원래 spec(annotation-1013 AN5·AN12 · rp-176 ⑨)은 켬(머리 기본) 영어 글자째로 바꿈 · 끔 판을 원래 spec 에 두면 bootApp 부름이 늘어 203 래칫 걱정 → 여기 모음(에셋 asset-en-off-nb 꼴)
 * 끔 = apply.js FAMILY 의 그 이름 하나만 false(overlay · 앱 파일 손 0) + [전제] 그 이름 === false · 장면·도움 함수 = 원래 spec 원문 옮김
 * 한글 글자째 = 앱 81c074b47 prop-annotation.js:392 · prop-simple-card.js:25 끔 갈래(f8 맞댐) = 낱말 WORDS-ctab-sticker 96ba6658 · WORDS-ctab-ANSWER-ds :289 */
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { bootApp, ROOT, waitStableRect } = require('./_root-harness.js');
const { clickAt } = require('./_click-at.js');
const { rpTab } = require('./_comp-tab.js');

const famOff = (fam) => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(new RegExp(`\\b${fam}(\\s*:\\s*)true\\b`), `${fam}$1false`))]]);
const bootOff = async (page, fam) => { const errs = await bootApp(page, { overlay: famOff(fam) }); expect(await page.evaluate((f) => window.dstdApply?.FAMILY?.[f], fam), `[전제] FAMILY.${fam} === false`).toBe(false); return errs; };
const KO_TEXT = '텍스트 — 캔버스에서 라벨을 더블클릭해 글을 고칩니다 · Enter 줄바꿈 · ⌘Enter/Esc 마침';
const KO_WHY = '투명이 켜져 있어요 — 끄면 색을 고를 수 있어요';

/* ── annotation-1013 ── */
const SEC = '[id="secA"]';
async function setup(page) {
  await page.evaluate(() => {
    const canvas = document.getElementById('canvas');
    canvas.innerHTML = '<div class="section-block" id="secA" style="position:relative;height:420px;background:#f4f4f6"><div class="section-inner"></div></div>';
    window.rebindAll?.();
    window.applyPagePadX?.(window.state?.pageSettings?.padX);   // 복원(applyPageSettings)이 하는 것과 같게 — ⌘Z 비교가 «셋업 차이»로 갈리지 않게
    window.buildLayerPanel?.();
  });
}
const annotCount = (page) => page.evaluate(() => document.querySelectorAll('#secA .annotation-block').length);
async function makeAnnotation(page, { p1 = [0.2, 0.3], p2 = [0.45, 0.6] } = {}) {
  const before = await annotCount(page);
  await page.click('#fp-pen-btn');
  await page.click('#fp-pen-menu .fp-menu-item:text-is("Annotation")');
  await expect.poll(() => page.evaluate(() => document.body.classList.contains('pen-mode')), '★전제: 펜 모드가 켜졌다').toBe(true);
  const r = await waitStableRect(page, SEC);
  await clickAt(page, r.left + r.width * p1[0], r.top + r.height * p1[1], { sel: SEC }, { label: '첫 점' });
  await clickAt(page, r.left + r.width * p2[0], r.top + r.height * p2[1], { sel: SEC }, { label: '둘째 점' });
  await page.keyboard.press('Enter');
  await expect.poll(() => annotCount(page), 'Enter 로 어노테이션 하나가 생겼다').toBe(before + 1);
  await expect.poll(() => page.evaluate(() => document.activeElement?.classList?.contains('annot-label')), '생성 직후 라벨 편집에 들어갔다').toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(() => page.evaluate(() => document.body.classList.contains('pen-mode')), 'Esc 로 펜 모드 종료').toBe(false);
  return page.evaluate(() => { const all = document.querySelectorAll('#secA .annotation-block'); return all[all.length - 1].id; });
}
async function selectByLabel(page, id) {
  const sel = `[id="${id}"] .annot-label`;
  const lr = await waitStableRect(page, sel);
  await clickAt(page, lr.cx, lr.cy, { sel }, { label: '라벨' });
  await expect.poll(() => page.evaluate((id) => document.getElementById(id).classList.contains('selected')
    && !!document.querySelector('#panel-right [data-prop-panel="annotation"]'), id), '★전제: 골랐고 어노테이션 패널이 떴다').toBe(true);
  return lr;
}

test('AN5-off sticker 끔 — 패널 글 입력칸 0 · 안내 = 텍스트 단추 title 옛 한글 글자째', async ({ page }) => {
  await bootOff(page, 'sticker');
  await setup(page);
  const id = await makeAnnotation(page);
  await selectByLabel(page, id);
  expect(await page.evaluate(() => ({ ta: document.querySelectorAll('#panel-right #annot-text, #panel-right .prop-section[data-sec] textarea').length,
    hint: document.querySelector('#panel-right [data-mode="text"]')?.title || '' })), '입력칸 0 · 안내 = 텍스트 단추 툴팁(끔 한글)').toEqual({ ta: 0, hint: KO_TEXT });
});
test('AN12-off sticker 끔 — 「한 번 더 누르면」 힌트 0 (전제 = 텍스트 단추 title 옛 한글 글자째)', async ({ page }) => {
  await bootOff(page, 'sticker');
  await setup(page);
  const id = await makeAnnotation(page);
  await selectByLabel(page, id);
  const r = await page.evaluate(() => {
    const hints = [...document.querySelectorAll('#panel-right .prop-hint')], t = document.querySelector('#panel-right [data-mode="text"]')?.title || '';
    return { t, hasOld: hints.some(h => h.textContent.includes('한 번 더 누르면')) || t.includes('한 번 더 누르면') };
  });
  expect(r.t, '★전제: 패널이 떴다(텍스트 단추 툴팁 = 끔 한글 글자째)').toBe(KO_TEXT);
  expect(r.hasOld, '지운 문구는 없다').toBe(false);
});

/* ── rp-176 ⑨ ── */
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
async function fresh(page) {
  return page.evaluate(async () => { document.getElementById('canvas').querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); return sec.id; });
}
async function add(page, fn, cls, prep) {
  return page.evaluate(async ([fn, cls, prep]) => {
    const sec = [...document.querySelectorAll('#canvas .section-block')].pop(); window.deselectAll(); window.selectSection(sec);
    const before = new Set(document.querySelectorAll(`#canvas ${cls}`)); await (new Function(`return (${fn})`))();
    const b = [...document.querySelectorAll(`#canvas ${cls}`)].find((x) => !before.has(x));
    if (prep) await (new Function('b', `return (async () => { ${prep} })()`))(b);
    window.deselectAll(); window.selectBlock?.(b.id); return b.id;
  }, [fn, cls, prep || '']);
}
async function toTabOf(page, sel) {
  const k = await page.evaluate((s) => { const e = document.querySelector(s), c = e && e.closest('#panel-right .prop-section[data-sec]'); if (!c) return null;
    const key = c.dataset.sec, t = c.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim();
    return key === 'content' || key === 'kind' || (key === 'special' && t !== 'GIF' && t !== 'Layout Guide') ? 'component' : 'design'; }, sel);
  if (k) await rpTab(page, k);
  await page.evaluate((s) => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel); await raf(page);
  return k;
}
async function card(page, prep) { return add(page, 'window.addCanvasBlock()', '.canvas-block', prep); }
const why = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return e?.closest('[title]')?.getAttribute('title') || ''; }, sel);
const expectKo = (w, tag) => expect.soft(/[가-힣]/.test(w) && !/[A-Za-z]/.test(w), `★${tag} 까닭 title = 한글(한/영 섞임 0) · 지금 «${w}»`).toBe(true);

test('#176 ⑨-off card 끔 — 글 바탕 transparent 흐린 견본 까닭 title = 옛 한글 글자째 · 영어 0', async ({ page }) => {
  const errs = await bootOff(page, 'card'); await fresh(page);
  const id = await card(page);
  await toTabOf(page, '#cvb-textbg-hex'); await page.locator('#cvb-textbg-hex').click(); await page.keyboard.press('Meta+a'); await page.keyboard.type('transparent'); await page.keyboard.press('Enter'); await raf(page);
  expect(await page.evaluate((i) => ({ bg: document.getElementById(i).dataset.textBg, dim: (() => { const e = document.getElementById('cvb-textbg-pick'); return !!e && (e.disabled || e.getAttribute('aria-disabled') === 'true'); })() }), id), '[전제] ⑨ 글 바탕 transparent = 견본 흐림').toEqual({ bg: 'transparent', dim: true });
  const w = await why(page, '#cvb-textbg-pick');
  expectKo(w, '⑨-off');
  expect.soft(w, '★⑨-off 끔 까닭 = 옛 한글 글자째').toBe(KO_WHY);
  expect.soft(errs, errs.join(' | ')).toEqual([]);
});
