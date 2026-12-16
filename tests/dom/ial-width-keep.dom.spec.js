/* ial-width-keep.dom.spec.js — IAL-WIDTH-CHANGES-ON-TOGGLE-01(지디 · 현빈 12524)
 *
 * 증상: 글 블럭에서 IAL(Ignore Auto Layout) 누르면 블럭 너비가 바뀐다 → «보이는 그대로»(켜고 끈 전후 화면 자리·크기 같음 · Figma IAL 도 크기 안 바꿈)
 * ⛔현빈 실제 프로젝트(proj_1796105305117) 손·읽기 0 — 같은 꼴 글을 시험 안에서 새로 짓는다(tb_hutg1_7gn16xg 꼴 = Auto Layout 부모 안 글)
 *   V1 섹션 흐름 새 글(폭 100%)          V2 섹션 흐름 · 패널 W 860(안쪽 폭보다 넓음 → 보이는 폭은 깎임)
 *   V3 흐름(오토 레이아웃) 프레임(addFrameBlock({ fullWidth:true })) 안 흐름 글(폭 100%)   V4 그 프레임 안 · 글 폭 600 · 프레임 420(넓음 → 깎임)
 *     ★기대 바뀜 없음 · 장면 고침(e0f5a9fe4 진단): 옛 V3·V4 = addFrameBlock() 기본 = 자유배치 프레임에 흐름 글을 손으로 넣은 꼴(앱에 없는 꼴) → 흐름 프레임으로
 *   V5 사본 꼴(탑 수지맥 사본 tb_hutg1_7gn16xg 실측) — 섹션 본문 좌우 패딩 80(안쪽 700) · 글 style.width 822px + max-width 100% + dataset.width 822(보이는 폭 700) · 위·아래 형제 글
 *   V6 켠 동안 글·색·W 바꾼 뒤 끔 = 그 바뀜 남음(IAL 은 «제가 단» 자리 칸만 되돌림 · 지디 조건) · 끈 뒤 ⌘Z 한 칸 = 켠 상태(바뀜 그대로)
 *      사본 빨강: 켬 = 폭 700 → 822(저장 폭으로 뜸) · 끔 = 폭 700 이나 y +60 — V5 가 같은 꼴로 재현하는지 + [V5 실측] 에 섹션 높이·형제 자리
 * 칸마다: 켜기 전 = 켠 뒤 = 끈 뒤 화면 상자(getBoundingClientRect · ±1px) · 끈 뒤 ⌘Z 한 칸 = 켠 상태(표식 · 상자)
 * 길 = 패널 IAL 단추 #txt-overlay-toggle(wireFloatToggle) · 편집과 ⌘Z 사이 page.screenshot 0
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js --retries=0 tests/dom/ial-width-keep.dom.spec.js
 */
const { test, expect } = require('@playwright/test');
const { bootApp, waitZoomSettled, waitStableRect } = require('./_root-harness.js');

/* 지디 (가) — 켬 → 끔 왕복에서 허용하는 차 = IAL 이 «돌아갈 자리» 기억용으로 부모 section-inner 에 새로 단 id="anchor_*" 하나뿐(옛 동작 · 그 밖 바이트 같음) */
const newAnchors = (a, b) => [...b.matchAll(/ id="(anchor_[^"]*)"/g)].map((m) => m[1]).filter((id) => !a.includes(`id="${id}"`));
const stripIds = (b, ids) => ids.reduce((s, id) => s.split(` id="${id}"`).join(''), b);
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

async function scene(page, kind) {
  await page.setViewportSize({ width: 1700, height: 1200 });
  const errs = await bootApp(page);
  await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); c.querySelector('.section-block').id = 'sW'; window.applyZoom?.(100); });
  await waitZoomSettled(page, 100);
  await page.evaluate((kind) => {
    const sec = document.getElementById('sW'), inner = sec.querySelector('.section-inner'); sec.scrollIntoView({ block: 'start' });
    [...inner.children].forEach((x) => { if (!x.classList.contains('drop-indicator')) x.remove(); });
    const fresh = (sel, fn) => { const before = new Set(sec.querySelectorAll(sel)); window.deselectAll(); window.selectSection(sec); fn(); return [...sec.querySelectorAll(sel)].find((x) => !before.has(x)); };
    const tf = fresh('.frame-block[data-text-frame]', () => window.addTextBlock('body')); tf.id = 'tfW';
    const ed = tf.querySelector('[class^="tb-"]'); ed.textContent = '오토 레이아웃 안 글 — 너비가 그대로여야 한다'; delete ed.dataset.isPlaceholder;
    if (kind === 'V3' || kind === 'V4') {
      const fr = fresh('.frame-block:not([data-text-frame])', () => window.addFrameBlock({ fullWidth: true })); fr.id = 'frW';
      window.updateFrameBlock?.('frW', { width: 420, height: 220 });
      fr.appendChild(tf);   // 프레임(오토 레이아웃) 흐름 자식
    }
    if (kind === 'V4') { tf.style.width = '600px'; tf.dataset.width = '600'; }
    if (kind === 'V5') {
      inner.style.paddingLeft = '80px'; inner.style.paddingRight = '80px';
      tf.style.width = '822px'; tf.style.maxWidth = '100%'; tf.dataset.width = '822';
      ed.textContent = '사본 꼴 — 저장 폭 822 · 보이는 폭 700 · '.repeat(12);
      const mk = (id, t) => { const x = fresh('.frame-block[data-text-frame]', () => window.addTextBlock('body')); x.id = id; const e = x.querySelector('[class^="tb-"]'); e.textContent = t; delete e.dataset.isPlaceholder; return x; };
      const up = mk('tfUp', '위 형제 글'); inner.insertBefore(up, tf);
      mk('tfDn', '아래 형제 글');
    }
    window.rebindAll?.(); window.deselectAll(); document.activeElement?.blur?.();
  }, kind);
  await raf(page);
  await page.evaluate(() => { const tb = document.querySelector('#tfW .text-block'); window.selectBlock?.(tb.id || 'tfW'); window.showTextProperties(tb); });
  await page.waitForSelector('#txt-overlay-toggle');
  if (kind === 'V2') { await page.fill('#txt-width-number', '860'); await page.press('#txt-width-number', 'Enter'); await raf(page); }
  await page.evaluate(() => { document.activeElement?.blur?.(); window.clearHistory?.(); });
  return errs;
}
const box = (page) => page.evaluate(() => { const e = document.getElementById('tfW'), r = e.getBoundingClientRect(), sec = document.getElementById('sW');
  const top = (id) => { const x = document.getElementById(id); return x ? Math.round(x.getBoundingClientRect().top) : null; };
  return { r: [r.left, r.top, r.width, r.height].map((v) => Math.round(v)), ov: e.dataset.overlayBlock || null, sw: e.style.width, mw: e.style.maxWidth, dw: e.dataset.width ?? null, par: e.parentElement?.id || e.parentElement?.className || null,
    prev: e.previousElementSibling?.id || null, ml: e.style.marginLeft, mt: getComputedStyle(e).marginTop, secH: Math.round(sec.getBoundingClientRect().height), up: top('tfUp'), dn: top('tfDn') }; });
const bdiff = (a, b) => { if (a === b) return null; let i = 0; while (i < a.length && a[i] === b[i]) i++; let j = 0; while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  return { at: i, pre: a.slice(Math.max(0, i - 120), i), a: a.slice(i, a.length - j), b: b.slice(i, b.length - j), post: a.slice(a.length - j).slice(0, 120) }; };   // 다른 토막 그대로 + 앞뒤 맥락(고정 창 0)
const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 1);
const toggle = async (page) => {
  await page.evaluate(() => { const tb = document.querySelector('#tfW .text-block'); window.selectBlock?.(tb.id || 'tfW'); window.showTextProperties(tb); });
  await page.locator('#txt-overlay-toggle').click(); await raf(page); await raf(page);
};

for (const kind of ['V1', 'V2', 'V3', 'V4', 'V5']) {
  test(`${kind} IAL 켬·끔 = 화면 상자 그대로 · 끈 뒤 ⌘Z 한 칸 = 켠 상태`, async ({ page }) => {
    const errs = await scene(page, kind);
    const b0 = await box(page), s0 = await page.evaluate(() => window.getSerializedCanvas());
    expect(b0.ov, '[전제] 흐름').toBe(null);
    await toggle(page);
    const b1 = await box(page);
    await toggle(page);
    const b2 = await box(page), s2 = await page.evaluate(() => window.getSerializedCanvas());
    console.log(`[${kind} 왕복 바이트 차]`, JSON.stringify(bdiff(s0, s2)));
    const ids = newAnchors(s0, s2), inner = await page.evaluate((ids) => ids.map((id) => document.getElementById(id)?.classList.contains('section-inner') ?? null), ids);
    expect([ids.length <= 1, inner.every(Boolean)], `[허용] 새 id = section-inner 의 anchor_* 하나까지 ${JSON.stringify({ ids, inner })}`).toEqual([true, true]);
    console.log(`[${kind} 허용 id 걷은 뒤 차]`, JSON.stringify({ ids, d: bdiff(s0, stripIds(s2, ids)) }));   // :79 빨강 까닭 읽기(탑 부탁)
    expect(stripIds(s2, ids) === s0, '★켬 → 끔 왕복 뒤 저장 바이트(캔버스 직렬화) = 켜기 전 · 허용 차 = section-inner anchor id 하나(지디 덧 ② · (가))').toBe(true);
    console.log(`[${kind} 실측]`, JSON.stringify({ b0, b1, b2 }));
    expect(b1.ov, '[전제] 켬 = 표식').toBe('true');
    expect(near(b1.r, b0.r), `★켬 = 화면 상자 그대로 ${JSON.stringify([b0.r, b1.r])}`).toBe(true);
    expect(b2.ov, '[전제] 끔 = 흐름').toBe(null);
    expect(near(b2.r, b0.r), `★끔 = 처음 상자 그대로 ${JSON.stringify([b0.r, b2.r])}`).toBe(true);
    await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await raf(page); await raf(page);
    const b3 = await box(page);
    console.log(`[${kind} ⌘Z]`, JSON.stringify(b3));
    expect([b3.ov, near(b3.r, b1.r)], `★⌘Z 한 칸 = 켠 상태(표식 · 상자) ${JSON.stringify([b1.r, b3.r])}`).toEqual(['true', true]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('V6 켠 동안 글·색·W 바꾼 뒤 끔 = 그 바뀜 남음 · ⌘Z 한 칸 = 켠 상태', async ({ page }) => {
  const errs = await scene(page, 'V1');
  await toggle(page);
  expect((await box(page)).ov, '[전제] 켬').toBe('true');
  await page.evaluate(() => { const e = document.querySelector('#tfW [class^="tb-"]'); e.textContent = '켠 동안 바꾼 글'; e.dispatchEvent(new InputEvent('input', { bubbles: true })); document.activeElement?.blur?.(); window.pushHistory?.('글'); });
  await page.evaluate(() => { const tb = document.querySelector('#tfW .text-block'); window.selectBlock?.(tb.id || 'tfW'); window.showTextProperties(tb); });
  await page.fill('#txt-color-hex', '#12ab34'); await page.press('#txt-color-hex', 'Enter'); await raf(page);
  await page.fill('#txt-width-number', '500'); await page.press('#txt-width-number', 'Enter'); await raf(page);
  const v = () => page.evaluate(() => { const f = document.getElementById('tfW'), e = f.querySelector('[class^="tb-"]');
    return { ov: f.dataset.overlayBlock || null, txt: e.textContent, col: getComputedStyle(e).color, w: Math.round(f.getBoundingClientRect().width), sw: f.style.width, dw: f.dataset.width ?? null, pos: f.style.position || '' }; });
  const on = await v();
  console.log('[V6 켠 동안 바꿈]', JSON.stringify(on));
  expect([on.txt, on.col, on.w], '[전제] 켠 동안 글·색·W 바뀜').toEqual(['켠 동안 바꾼 글', 'rgb(18, 171, 52)', 500]);
  await toggle(page);
  const off = await v();
  console.log('[V6 끔]', JSON.stringify(off));
  expect([off.ov, off.pos], '[전제] 끔 = 흐름').toEqual([null, '']);
  expect([off.txt, off.col, off.w, off.dw], '★끔 = 켠 동안 바꾼 글·색·W 남음(사람이 바꾼 W 그대로)').toEqual(['켠 동안 바꾼 글', 'rgb(18, 171, 52)', 500, '500']);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await raf(page); await raf(page);
  const z = await v();
  console.log('[V6 ⌘Z]', JSON.stringify(z));
  expect([z.ov, z.txt, z.col, z.w], '★⌘Z 한 칸 = 켠 상태(바뀜 그대로)').toEqual(['true', '켠 동안 바꾼 글', 'rgb(18, 171, 52)', 500]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ★지디 독립 리뷰 r1(SHIP · 고칠 것 둘) — 폭 노트(data-overlay-cap-width · data-overlay-prev-max-width)가 남아 저장되는 두 길
 *   V7 저장 폭 없는 글 → IAL 켬 → 옆 손잡이로 폭 끌기(overlay-handles _onTextOverlayResizeMouseDown) → 끔 = 폭 노트 0
 *   V8 사본 꼴(V5 · 상한 700px) → IAL 켬 → 묶기(groupSelectedBlocks) «바로 뒤» = 폭 노트 0 · max-width 켜기 전 값(100%) → 풀기 → 끔 = 같음 */
const notes = (page) => page.evaluate(() => { const s = window.getSerializedCanvas(), f = document.getElementById('tfW');
  return { cap: /data-overlay-cap-width/.test(s), prevMax: /data-overlay-prev-max-width/.test(s), mw: f?.style.maxWidth ?? null, ov: f?.dataset.overlayBlock || null }; });

test('V7 손잡이로 폭 끌고 끔 = 폭 노트 남음 0', async ({ page }) => {
  const errs = await scene(page, 'V1');
  await toggle(page);
  expect((await box(page)).ov, '[전제] 켬').toBe('true');
  await page.evaluate(() => { const tb = document.querySelector('#tfW .text-block'); window.selectBlock?.(tb.id || 'tfW'); window.showTextProperties(tb); });
  const h = page.locator('[data-tf-resize-dir="se"]');
  await expect(h, '[전제] 떠 있는 글 모서리 손잡이').toHaveCount(1, { timeout: 5000 });
  const hb = await waitStableRect(page, '[data-tf-resize-dir="se"]').then((b) => ({ x: b.left, y: b.top, width: b.width, height: b.height }));   // #39 누름 = 멈춘 뒤
  await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2); await page.mouse.down();
  await page.mouse.move(hb.x + hb.width / 2 + 60, hb.y + hb.height / 2, { steps: 6 }); await page.mouse.up(); await raf(page);
  await toggle(page);
  const n = await notes(page);
  console.log('[V7 실측]', JSON.stringify(n));
  expect(n.ov, '[전제] 끔').toBe(null);
  expect([n.cap, n.prevMax], '★손잡이 갈래로 끈 뒤 저장본에 폭 노트 0(리뷰 r1 ①)').toEqual([false, false]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

test('V8 켠 채 묶기 = IAL 표식과 함께 폭 노트도 걷힘(상한 max-width 되돌림) · 풀기 → 끔 = 노트 0 · max-width 켜기 전 값', async ({ page }) => {
  /* 장면 고침(10073a884 수지맥 V8 고침 전 초록 = 근거 아님 · /tmp/v8lines.txt): 풀기(ungroupBlock)가 섹션 직속 자식에 IAL 표식을 다시 달아 첫 토글이 «끔» → 옛 _unfreezeWidth 가 상한을 걷어 초록이었다
     ⇒ 지디가 짚은 자리 = 묶기(wrapSelectedBlocksInFrame) «바로 뒤»: IAL 표식·자리 노트는 지우는데 폭 노트·상한 700px 은 남김 — 거기서 바로 단언(전제 = 묶임 · 표식 걷힘) */
  const errs = await scene(page, 'V5');
  const mw0 = await page.evaluate(() => document.getElementById('tfW').style.maxWidth);
  await toggle(page);
  expect((await notes(page)).cap, '[전제] 켬 = 상한 노트(사본 꼴)').toBe(true);
  await page.evaluate(() => { window.deselectAll(); document.querySelector('#tfW .text-block').classList.add('selected'); window.groupSelectedBlocks(); });
  await raf(page);
  const g = await page.evaluate(() => ({ grouped: !!document.getElementById('tfW').closest('[data-group="true"]') }));
  const n1 = await notes(page);
  console.log('[V8 묶기 뒤]', JSON.stringify({ g, n1, mw0 }));
  expect([g.grouped, n1.ov], '[전제] 묶임 · IAL 표식 걷힘(묶기 갈래 :2510)').toEqual([true, null]);
  expect([n1.cap, n1.prevMax, n1.mw], '★묶기 뒤 폭 노트 0 · max-width = 켜기 전 값(리뷰 r1 ②)').toEqual([false, false, mw0]);
  await page.evaluate(() => { window.ungroupBlock(document.getElementById('tfW').closest('[data-group="true"]')); });
  await raf(page);
  if ((await notes(page)).ov) await toggle(page);
  const n2 = await notes(page);
  console.log('[V8 풀기·끔 뒤]', JSON.stringify(n2));
  expect([n2.cap, n2.prevMax, n2.mw], '★풀기 → 끔 = 폭 노트 0 · max-width 켜기 전 값').toEqual([false, false, mw0]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* 덤(리뷰 r1): V9 켠 동안 W 고침 → 저장 → 다시 열기 → 끔 = 사람이 고친 W 남음 · 폭 노트 0 */
test('V9 켠 동안 W 고침 → 저장·다시 열기 → 끔 = W 남음 · 폭 노트 0', async ({ page }) => {
  const errs = await scene(page, 'V1');
  await toggle(page);
  await page.evaluate(() => { const tb = document.querySelector('#tfW .text-block'); window.selectBlock?.(tb.id || 'tfW'); window.showTextProperties(tb); });
  await page.fill('#txt-width-number', '500'); await page.press('#txt-width-number', 'Enter'); await raf(page);
  await page.evaluate(() => { const d = JSON.parse(window.serializeProject()); document.getElementById('canvas').innerHTML = ''; window.applyProjectData(d); window.clearHistory?.(); });
  await raf(page);
  expect((await notes(page)).ov, '[전제] 다시 연 뒤에도 켬').toBe('true');
  await toggle(page);
  const n = await notes(page), w = await page.evaluate(() => { const f = document.getElementById('tfW'); return [Math.round(f.getBoundingClientRect().width), f.dataset.width ?? null]; });
  console.log('[V9 실측]', JSON.stringify({ n, w }));
  expect(n.ov, '[전제] 끔').toBe(null);
  expect(w, '★사람이 켠 동안 고친 W 남음').toEqual([500, '500']);
  expect([n.cap, n.prevMax], '★폭 노트 0').toEqual([false, false]);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* IAL-UNGROUP-WIDTH-01(지디 · 미카사 102 곁) — 사본 꼴(V5 · 저장 822 · 보이는 700) IAL 켬 → 묶기 → 풀기(섹션 직속 = 다시 떠 있음) 직후 화면 폭 = 묶기 전 폭(700)
 *   옛: 풀기 직후 822 로 커짐(묶기가 상한을 걷고 · 풀기가 다시 띄울 때 보이던 폭으로 굳히지 않음) · 끄면 켜기 전 폭·노트 0 */
test('V10 켬 → 묶기 → 풀기 직후 폭 = 묶기 전 폭 · 끔 = 켜기 전 폭 · 노트 0', async ({ page }) => {
  const errs = await scene(page, 'V5');
  const w = () => page.evaluate(() => Math.round(document.getElementById('tfW').getBoundingClientRect().width));
  const w0 = await w(), mw0 = await page.evaluate(() => document.getElementById('tfW').style.maxWidth);
  await toggle(page);
  const w1 = await w();
  expect([w1, (await notes(page)).ov], '[전제] 켬 = 폭 그대로(V5 고침)').toEqual([w0, 'true']);
  await page.evaluate(() => { window.deselectAll(); document.querySelector('#tfW .text-block').classList.add('selected'); window.groupSelectedBlocks(); });
  await raf(page);
  const wg = await w(), grouped = await page.evaluate(() => !!document.getElementById('tfW').closest('[data-group="true"]'));
  await page.evaluate(() => window.ungroupBlock(document.getElementById('tfW').closest('[data-group="true"]')));
  await raf(page);
  const w2 = await w(), n2 = await notes(page);
  console.log('[V10 실측]', JSON.stringify({ w0, w1, wg, grouped, w2, n2 }));
  expect([grouped, n2.ov], '[전제] 묶였다 풀림 · 풀기 뒤 다시 떠 있음(섹션 직속)').toEqual([true, 'true']);
  expect(Math.abs(w2 - w1) <= 1, `★풀기 직후 화면 폭 = 묶기 전 폭 ${JSON.stringify([w1, w2])}`).toBe(true);
  await toggle(page);
  const w3 = await w(), n3 = await notes(page);
  console.log('[V10 끔 뒤]', JSON.stringify({ w3, n3, mw0 }));
  expect([n3.ov, Math.abs(w3 - w0) <= 1, n3.cap, n3.prevMax, n3.mw], '★끔 = 켜기 전 폭 · 폭 노트 0 · max-width 켜기 전 값').toEqual([null, true, false, false, mw0]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
