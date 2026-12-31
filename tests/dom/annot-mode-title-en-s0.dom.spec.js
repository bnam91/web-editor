/* annot-mode-title-en-s0 — 카드 merge 문 · 주석 라벨 모드 단추 title 켬 영어 글자째 두 줄(f8 판 ① · 대성 판 «그대로» · 탑 261231 · s0pos · 앱 0)
 * 낱말 근거 = srv ds-msg/ctab-ty/WORDS-ctab-sticker.md 96ba6658 끝 «덧» 두 줄(annot-label-mode-text title · annot-label-mode-image title)
 * 켬 = 머리 기본 FAMILY · 끔 = apply.js FAMILY 다 false(overlay · 앱 파일 손 0) → 옛 한글 글자째
 * 장면 = annotation-1013 꼴(setup · 펜 메뉴 Annotation → 두 점 → Enter → Esc → selectByLabel = 어노테이션 패널 섬 전제 · card-sticker-en-off-nb 에 옮긴 원문 그대로) · 단추 = 같은 묶음 안 data-mode="text"·"image"
 *   ★결과 본 뒤 장면 바꿈(f8 판 261231 · 짐 f42a2a43): 옛 장면 makeAnnotationBlock + showAnnotationProperties 직접 부름 = 켬에서 단추 안 섬(전제 null) → 단언 무변 */
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { bootApp, ROOT, waitStableRect } = require('./_root-harness.js');
const { clickAt } = require('./_click-at.js');

const offOverlay = () => new Map([['/js/dstd/apply.js', fs.readFileSync(path.join(ROOT, 'js/dstd/apply.js'), 'utf8').replace(/^(export const FAMILY = \{[^}]*\})/m, (m) => m.replace(/: true/g, ': false'))]]);
const WANT = {
  on: { text: 'Text: double-click the label on the canvas to edit. Enter = new line · ⌘Enter or Esc = done', image: 'Image' },
  off: { text: '텍스트 — 캔버스에서 라벨을 더블클릭해 글을 고칩니다 · Enter 줄바꿈 · ⌘Enter/Esc 마침', image: '이미지' },
};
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
const titles = (page) => page.evaluate(() => {
  const tabs = [...document.querySelectorAll('#panel-right .prop-panel-tabs [data-rp-tab]')];
  for (const t of [null, ...tabs]) {
    if (t && !t.disabled && t.getAttribute('aria-selected') !== 'true') t.click();
    /* 단추 따로 찾음 · 패널 안 하나씩(f8 가름 · 진단 d05e325c: 켬은 두 단추가 다른 .prop-align-group 에 흩어 섬 · #annot-label-mode-group 은 비어 있음 = 탑-b U403 BTNS 흩음 · «같은 부모» 조건 걷음 · 결과 본 뒤 고침) */
    const ims = document.querySelectorAll('#panel-right button[data-mode="image"]'), txs = document.querySelectorAll('#panel-right button[data-mode="text"]');
    if (ims.length === 1 && txs.length === 1) return { text: txs[0].getAttribute('title'), image: ims[0].getAttribute('title') };
  }
  return null;
});
/* 진단(지디 ㉮ · f8 261231): titles() 가 null 일 때만 그 자리 패널을 실패 글에 찍음 · 단언 무변 */
const diag = (page) => page.evaluate(() => {
  const P = document.getElementById('panel-right'), all = [...document.querySelectorAll('#panel-right')];
  const ims = P ? [...P.querySelectorAll('button[data-mode="image"]')] : [];
  return { panels: all.length, kind: P?.querySelector('[data-prop-panel]')?.getAttribute('data-prop-panel') ?? null,
    tabs: P ? [...P.querySelectorAll('.prop-panel-tabs [data-rp-tab]')].map((b) => [b.dataset.rpTab, b.getAttribute('aria-selected'), !!b.disabled]) : null,
    imgBtns: ims.length, firstImgParent: ims[0] ? [ims[0].parentElement?.id || '', ims[0].parentElement?.className || ''] : null,
    textInFirstParent: ims[0] ? ims[0].parentElement.querySelectorAll('button[data-mode="text"]').length : null,
    modes: P ? [...P.querySelectorAll('[data-mode]')].map((e) => [e.tagName, e.id, e.dataset.mode, e.parentElement?.id || e.parentElement?.className?.split(' ')[0] || '', e.getClientRects().length > 0]) : null,
    group: !!document.getElementById('annot-label-mode-group'), groupInPanel: !!P?.querySelector('#annot-label-mode-group'),
    globalImg: document.querySelectorAll('button[data-mode="image"]').length };
});

for (const mode of ['on', 'off']) {
  test(`주석 라벨 모드 단추 title — ${mode === 'on' ? '켬 = 대성 낱말 영어' : '끔 = 옛 한글'} 글자째`, async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1100 });
    const errs = await bootApp(page, mode === 'off' ? { overlay: offOverlay() } : undefined);
    const fam = await page.evaluate(() => Object.values(window.dstdApply?.FAMILY || {}));
    expect(fam.length > 0 && fam.every((v) => v === (mode === 'on')), `[전제] FAMILY 다 ${mode === 'on'}`).toBe(true);
    await setup(page);
    const id = await makeAnnotation(page);
    await selectByLabel(page, id);   // 전제 = 골랐고 [data-prop-panel="annotation"] 패널 섬
    /* ANN_MODE=D CT_OUT=<폴더> = 덤프만(f8 판 261231 ③ · 켬 전제 null 까닭 보기 · 단언 0): 탭마다 #annot-label-mode-group outerHTML · [data-mode] 요소 꼴·부모 */
    if (process.env.ANN_MODE === 'D') {
      const look = () => page.evaluate(() => {
        const P = document.getElementById('panel-right');
        return { tab: P.querySelector('.prop-panel-tabs [aria-selected="true"]')?.dataset.rpTab ?? null, group: document.getElementById('annot-label-mode-group')?.outerHTML ?? null,
          modes: [...P.querySelectorAll('[data-mode]')].map((e) => ({ tag: e.tagName, id: e.id, mode: e.dataset.mode, title: e.getAttribute('title'), cls: e.className, pid: e.parentElement?.id || '', pcls: e.parentElement?.className || '', shown: e.getClientRects().length > 0 })) };
      });
      const out = [await look()];
      for (const t of await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-panel-tabs [data-rp-tab]')].map((b) => b.dataset.rpTab))) {
        await page.click(`#panel-right .prop-panel-tabs [data-rp-tab="${t}"]`);
        await expect.poll(() => page.evaluate((x) => document.querySelector(`#panel-right .prop-panel-tabs [data-rp-tab="${x}"]`)?.getAttribute('aria-selected'), t)).toBe('true');
        out.push(await look());
      }
      fs.mkdirSync(process.env.CT_OUT, { recursive: true });
      fs.writeFileSync(path.join(process.env.CT_OUT, `annot-${mode}.json`), JSON.stringify({ mode, fam, errs, out }, null, 1));
      return;
    }
    await expect.poll(() => titles(page), { message: '[전제] 패널 안 라벨 모드 단추 text·image 하나씩(0·2 = 빨)' }).not.toBeNull()
      .catch(async (e) => { throw new Error(`${e.message}\n[진단] ${JSON.stringify(await diag(page))}`); });
    expect(await titles(page), `★${mode} 단추 title`).toEqual(WANT[mode]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
