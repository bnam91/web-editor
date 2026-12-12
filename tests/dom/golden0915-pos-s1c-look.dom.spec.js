/* golden0915-pos-s1c-look.dom.spec.js — 0.9.15 정답지: S1c 이미지 고르기 꼴 둘(지디 261213 00:2x ③ · 만든 손 ≠ 시험 손 · 고침 = 네갭)
 *   근거 CMP-S1-S1c-미카사 ❌ S1c 꼴 둘 · 재료 = 샤샤 초안 srv goditor-0915-comp/s1c-img-pick-layout.dom.spec.js-샤샤초안(장면·잼 그대로 · 토큰 단언 덧)
 *   ① 빈 장면 «Choose image» = 한 줄(글 줄 1 · 단추 높이 ≤ 줄 높이) · 썸네일 상자와 교차 0
 *   ② 이름(.ui-img-name) 글자 크기 = 패널 본문 토큰 --ui-fs-base(css/editor-base.css:214 · .prop-label 과 같은 값) · 이름 넘침 = 말줄임(줄 가로 넘침 0)
 *   장면 = 앱 부팅 → js/props/_img-pick.js imgPickRowHTML 을 진짜 절 몸(.prop-section > .prop-sec-body) 안에 그림(부르는 블럭 0 이라 부품째 · s1c-img-pick.dom 와 같은 문) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

async function mount(page, o) {
  const errs = await bootApp(page);
  const ok = await page.evaluate(async (o) => {
    let m; try { m = await import('/js/props/_img-pick.js'); } catch (e) { return String(e); }
    const pr = document.getElementById('panel-right'); pr.querySelector('.panel-body')?.replaceChildren();
    const sec = document.createElement('div'); sec.className = 'prop-section'; sec.dataset.sec = 'content';
    const body = document.createElement('div'); body.className = 'prop-sec-body'; body.innerHTML = m.imgPickRowHTML({ prefix: 'gl', ...o });
    sec.appendChild(body); (pr.querySelector('.panel-body') || pr).appendChild(sec);
    return true;
  }, o);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  return { errs, ok };
}

test('SC1 S1c 빈 장면 «Choose image» = 한 줄 · 썸네일과 교차 0', async ({ page }) => {
  const { errs, ok } = await mount(page, {});
  expect(ok, '[전제] _img-pick.js import').toBe(true);
  const r = await page.evaluate(() => {
    const b = document.getElementById('gl-img-pick'), th = document.querySelector('#gl-img-row .ui-img-thumb');
    if (!b) return null;
    const rg = document.createRange(); rg.selectNodeContents(b);
    const lines = new Set([...rg.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top))).size;
    const bb = b.getBoundingClientRect(), tb = th?.getBoundingClientRect(), lh = parseFloat(getComputedStyle(b).lineHeight) || parseFloat(getComputedStyle(b).fontSize) * 1.4;
    const cross = tb ? !(bb.right <= tb.left || bb.left >= tb.right || bb.bottom <= tb.top || bb.top >= tb.bottom) : false;
    const pad = parseFloat(getComputedStyle(b).paddingTop) + parseFloat(getComputedStyle(b).paddingBottom) + parseFloat(getComputedStyle(b).borderTopWidth) + parseFloat(getComputedStyle(b).borderBottomWidth);
    return { text: b.textContent.trim(), lines, cross, contentH: Math.round(bb.height - pad), lh: Math.round(lh), thumb: !!th };
  });
  expect(r, '[전제] #gl-img-pick 있음').not.toBeNull();
  expect(r.text, '[전제] 단추 글 = Choose image').toBe('Choose image');
  expect.soft(r.lines, `★글 줄 수 = 1(글 높이 ${r.contentH} · 줄 높이 ${r.lh})`).toBe(1);
  expect.soft(r.contentH, '★단추 안 높이 ≤ 한 줄 높이 + 1').toBeLessThanOrEqual(r.lh + 1);
  expect.soft(r.cross, `★썸네일 상자와 교차 0(썸네일 ${r.thumb ? '있음' : '없음'})`).toBe(false);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('SC2 S1c 이름 글자 크기 = 패널 본문 토큰 --ui-fs-base · 넘침 = 말줄임', async ({ page }) => {
  const { errs, ok } = await mount(page, { src: 'data:image/png;base64,iVBORw0KGgo=', name: 'photo-0915-a-very-long-file-name-for-overflow.png' });
  expect(ok, '[전제] _img-pick.js import').toBe(true);
  const r = await page.evaluate(() => {
    const n = document.querySelector('#gl-img-row .ui-img-name'), l = document.querySelector('#gl-img-row .prop-label'), row = document.getElementById('gl-img-row');
    if (!n || !l) return null;
    const probe = document.createElement('span'); probe.style.fontSize = 'var(--ui-fs-base)'; row.appendChild(probe);
    const tok = getComputedStyle(probe).fontSize; probe.remove();
    const cs = getComputedStyle(n);
    return { nf: cs.fontSize, lf: getComputedStyle(l).fontSize, tok, rowOver: Math.round(row.scrollWidth - row.clientWidth), nameOver: n.scrollWidth > n.clientWidth + 1, ell: cs.textOverflow, ws: cs.whiteSpace };
  });
  expect(r, '[전제] 이름·라벨 그려짐').not.toBeNull();
  expect(r.tok, '[전제] --ui-fs-base 풀림').toMatch(/px$/);
  expect.soft(r.nf, `★이름 글자 = --ui-fs-base(${r.tok})`).toBe(r.tok);
  expect.soft(r.nf, `★이름 글자 = 같은 줄 라벨(${r.lf})`).toBe(r.lf);
  expect.soft(r.rowOver, '★줄 가로 넘침(px) 0').toBeLessThanOrEqual(0);
  if (r.nameOver) expect.soft([r.ell, r.ws], '★이름이 넘치면 말줄임 한 줄(ellipsis · nowrap)').toEqual(['ellipsis', 'nowrap']);
  expect(errs, errs.join(' | ')).toEqual([]);
});
