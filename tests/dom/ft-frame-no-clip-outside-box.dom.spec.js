/* ★기대 바뀜(76행 t13B-03 리뷰3 ④ · 508aca91c): 자르는 프레임의 computed overflow = hidden → clip(자르기 그대로 · 숨은 스크롤 상자 없음 · FigCraft crates/doc/src/node.rs:492-494 · crates/pdf/src/draw.rs:370-378). 뜻 그대로 · 값만. */
/* ft-frame-no-clip-outside-box.dom.spec.js — PNG72 자유변형 글자는 선택을 풀어도·HTML 내보내기에서도 글상자 프레임에 안 잘린다.
 * 자 ↔ 양: 글자 프레임 computed overflow ↔ 자르나 · 글자 범위가 프레임 왼·오른 변을 넘은 큰 쪽 ↔ 밖으로 나갔나(전제) · offsetHeight ↔ 레이아웃.
 * PNG·편집 화면의 픽셀은 앱 값으로 잰다(이 판 하네스는 네이티브 캡처가 없다).
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const OUT_LEFT = [[60, 0], [395, 0], [395, 124], [-200, 124]];
/* ★141 ㉮(wk1/ft-handles) 뒤 F1 전제를 바꿨다 — 왼쪽으로 나간 몫(mnx<0)은 이제 «글 프레임째» 민다(파란 선이 보라를 감싸게) ⇒ OUT_LEFT 의 글자는 프레임 안이다.
   글자가 여전히 프레임 밖으로 나가는 꼴 = 상자가 섹션 폭을 넘어 프레임이 max-width:100% 로 캡되는 꼴(effects-freetransform.js ⚠️ 주석 · final7·final8 공통) ⇒ 오른쪽 밖. */
const OUT_CAP = [[0, 0], [1400, 0], [1400, 124], [0, 124]];
const frames = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, C, frameData) {
  await page.evaluate(async ([C, frameData]) => {
    const ft = await import('/js/effects-freetransform.js');
    const canvas = document.getElementById('canvas');
    canvas.querySelectorAll('.section-block').forEach((s) => s.remove());
    await window.addSection();
    const sec = [...canvas.querySelectorAll('.section-block')].pop();
    window.getSelectedSection = () => sec; window._activeFrame = null;
    await window.addTextBlock('h1');
    const tb = [...sec.querySelectorAll('.text-block')].pop();
    tb.id = 'p1';
    tb.querySelector('[contenteditable]').textContent = '첫 줄 제목';
    if (C) { ft.resetFxFreeTransform(tb, { history: false }); ft.setFxFreeTransform(tb, C, { history: false, touched: true }); }
    Object.assign(tb.closest('.frame-block[data-text-frame]').dataset, frameData || {});
    window.deselectAll?.();
  }, [C, frameData]);
  await frames(page);
}
const read = (page) => page.evaluate(() => {
  const tb = document.getElementById('p1'), f = tb.closest('.frame-block[data-text-frame]');
  const g = document.createRange(); g.selectNodeContents(tb.querySelector('[contenteditable]').firstChild);
  const fr = f.getBoundingClientRect(), gr = g.getBoundingClientRect();
  return { ov: getComputedStyle(f).overflow, out: Math.max(fr.left - gr.left, gr.right - fr.right), fH: f.offsetHeight, secH: f.closest('.section-block').offsetHeight };
});

test('F1 밖으로 나간 자유변형 글자 — 선택을 풀어도 프레임이 안 자른다 · 레이아웃은 그대로', async ({ page }) => {
  await bootApp(page);
  await scene(page, OUT_CAP);
  const a = await read(page);
  expect(a.out, '전제: 글자가 프레임 밖(캡된 오른쪽)').toBeGreaterThan(20);
  expect(a.ov).toBe('visible');
  await page.evaluate(() => { document.getElementById('p1').closest('.frame-block[data-text-frame]').style.overflow = 'hidden'; });
  const forced = await read(page);
  expect(forced.ov, '양성: 자의 hidden 을 읽을 줄 안다').toBe('hidden');
  expect([forced.fH, forced.secH], '자르던 때와 높이가 같다').toEqual([a.fH, a.secH]);
});

test('F2 HTML 내보내기 — 자유변형 프레임은 visible, 안 건 글자 프레임도 visible(111 ⓑ 기본)', async ({ page }) => {
  await bootApp(page);
  await scene(page, OUT_LEFT);
  const r = await page.evaluate(async () => {
    const sec = document.querySelector('#canvas .section-block');
    window.getSelectedSection = () => sec;
    await window.addTextBlock('body');
    const orig = URL.createObjectURL; let got = null;
    URL.createObjectURL = (b) => { got = b; return orig.call(URL, b); };
    try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); } finally { URL.createObjectURL = orig; }
    const fr = document.createElement('iframe'); fr.style.cssText = 'position:absolute;left:0;top:0;width:860px;height:800px';
    document.body.appendChild(fr);
    const html = await got.text();
    await new Promise((res) => { fr.onload = res; fr.srcdoc = html; });
    const d = fr.contentDocument;
    const ov = (el) => el && getComputedStyle(el).overflow;
    const out = { ft: ov(d.querySelector('[data-tf-corners]')?.closest('[data-text-frame]')), plain: ov(d.querySelector('.text-block:not([data-tf-corners])')?.closest('[data-text-frame]')) };
    fr.remove();
    return out;
  });
  expect(r, '안 건 글자 프레임 — ★기대 바뀜 111 ⓑ(현빈 261129 16:59): 글 프레임 기본 안 자름(둥근·내용 자르기 켬·내부 외곽선만 자름)').toEqual({ ft: 'visible', plain: 'visible' });
});

test('F3 음성 — 둥근 프레임·「내용 자르기」 켬은 계속 자른다 · 자유변형 없는 글자는 기본 안 자름(111 ⓑ)', async ({ page }) => {
  await bootApp(page);
  for (const data of [{ radius: '8' }, { clipContent: 'true' }]) {
    await scene(page, OUT_LEFT, data);
    expect((await read(page)).ov, JSON.stringify(data)).toBe('clip');
  }
  await scene(page, null);
  const plain = await page.evaluate(() => { const b = document.createElement('div'); b.className = 'frame-block'; b.dataset.textFrame = 'true'; document.querySelector('#canvas .section-inner').appendChild(b); const v = getComputedStyle(b).overflow; b.remove(); return v; });
  expect(plain, '자유변형 없는 글자 프레임 — ★기대 바뀜 111 ⓑ(현빈 261129 16:59): 글 프레임 기본 안 자름(둥근·내용 자르기 켬·내부 외곽선만 자름)').toBe('visible');
});

test('F4 「내용 자르기」 끔 — 자유변형 프레임은 그대로 안 자른다', async ({ page }) => {
  await bootApp(page);
  await scene(page, OUT_LEFT);
  await page.evaluate(() => { document.getElementById('p1').closest('.frame-block[data-text-frame]').dataset.clipContent = 'false'; });
  expect((await read(page)).ov).toBe('visible');
});
