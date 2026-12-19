/* rp-421-group-dot-visible-f4.dom.spec.js — #421 ①(지디 OK · 탑 261220 · 고칠 손 f7 · 바탕 train 5a326bd4e · 앱 0)
 *   현빈 사본의 사본 꼴: 그룹(«Group 1») 안 글 블럭 · 점 효과(.tb-dot) · --tb-dot-y −4px → 점이 글자 상자 위(= 그룹 위변 밖)에 그려짐
 *   R1 [빨] 그룹 안 글의 점 = 고르지 않아도 3개 보임(그룹 자름이 점을 안 자름) — 글 프레임 단독 규칙(editor-blocks.css :has(.tb-dot))과 같은 뜻
 *   K1 [대조] 「Clip content」 켠 그룹(data-clip-content="true") = 자름 유지(점 0) · [전제] computed overflow clip·hidden
 *   K1off [대조] Clip content 끈 그룹(clipContent='false') = 점 3 · [전제] computed overflow visible(축 명부 frame-clip-axis-roster R2·R4)
 *   K2 [대조] 둥근 그룹(data-radius 12) = 자름 이김(점 0)
 *   K0 [전제] 그룹 밖 같은 글 = 점 3(장면·자가 점을 셀 수 있음)
 * 자 = text-dot-over paintedDots(그려서 셈 · 편집 표시 걷고 찍음) 꼴 + «온 점»만 셈(8px 점이 ≥7×7 로 그려짐) — 탐침(5a326bd4e): 그룹 안 점 = 6×3(그룹 위변 overflow:clip 에 잘림) · 그룹 밖 = 온 점.
 * 고정 대기 0(dom-fixed-wait-census). */
const whole = (d) => d.pts.filter((p) => p.w >= 7 && p.h >= 7).length;
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const SEC_PAD = 'background-color:#ffffff;padding:80px 0 0 80px';
const secHtml = (style) => `<div class="section-block" id="sA" data-section="1" data-name="sA" style="${style}"><div class="section-hitzone"></div><div class="section-inner" id="inA"></div></div>`;
const DOT_HEX = '22AA55';
const BOX = '#sA';

async function setup(page) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate((html) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', html); window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
    document.getElementById('sA').classList.add('selected');
  }, secHtml(SEC_PAD));
  await raf(page);
  return errs;
}
const insertText = (page) => page.evaluate(() => {
  const before = new Set([...document.querySelectorAll('#canvas [id]')].map((e) => e.id));
  document.getElementById('sA').classList.add('selected'); window.addTextBlock('body', { content: 'ABC' });
  const fresh = [...document.querySelectorAll('#canvas .text-block')].filter((e) => !before.has(e.id));
  return fresh.length ? fresh[fresh.length - 1].id : null;
});
async function setField(page, sel, v) { await page.fill(sel, String(v)); await page.press(sel, 'Enter'); await raf(page); }
async function clickBtn(page, sel) {
  await page.locator(sel).first().scrollIntoViewIfNeeded();
  const b = await page.locator(sel).first().boundingBox(); if (!b) throw new Error('no box: ' + sel);
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await raf(page);
}
async function dotsOn(page, id) {
  await page.evaluate((i) => window.showTextProperties(document.getElementById(i)), id);
  await page.waitForSelector('#txt-style-group', { state: 'attached' });
  await clickBtn(page, '#txt-dot-btn');
  await setField(page, '#txt-dot-color-hex', DOT_HEX);
  await setField(page, '#txt-dot-size-num', 8);
  await setField(page, '#txt-dot-y', -4);
}
/** 글을 그룹으로 묶음(앱 groupSelectedBlocks) → 그룹 프레임 */
const groupIt = (page, id) => page.evaluate((i) => {
  const t = document.getElementById(i);
  window.deselectAll(); window.toggleBlockSelect ? window.toggleBlockSelect(t) : t.classList.add('selected'); window.groupSelectedBlocks();   // 글 프레임 래퍼는 묶음 대상 밖 = 글 블럭을 고름(group-reopen-textframe-142 꼴)
  const g = document.getElementById(i).closest('.frame-block[data-group="true"]'); if (g) g.setAttribute('data-r421-g', ''); return !!g;
}, id);
async function settle(page) {
  await page.evaluate(() => window.deselectAll?.());
  await page.waitForFunction(() => document.querySelectorAll('#canvas .selected').length === 0 && document.querySelectorAll('span.tb-dot').length === 3, null, { timeout: 20000 });
}
async function paintedDots(page, boxSel) {
  /* ★★찍기 «전»에 ★편집 전용 표시를 걷는다 — 2026-10-08 실측: 고른 블럭의 ★파란 외곽선이
     점 ★가운데를 가로질러(섹션 좌표 y=80 의 한 줄이 rgb(45,111,232)) 한 점이 ★두 덩이로 세어졌다
     (14px 점 → [14×7]＋[12×6]). ⛔그걸 「점이 쪼개졌다」로 읽으면 제품을 엉뚱하게 고친다.
     ★배송본엔 .selected 가 없으니, 「그려진 점」을 재려면 이 표시를 빼고 재는 것이 맞다
     (레포의 stripEditorOnlyForCapture 가 같은 일을 한다). 재고 나서 ★되돌린다. */
  const restore = await page.evaluate(() => {
    const picked = [...document.querySelectorAll('#canvas .selected, #canvas .editing')];
    const ids = picked.map(e => { e.classList.remove('selected', 'editing'); return e.id || ''; });
    return ids;
  });
  const b64 = (await (await page.$(boxSel)).screenshot()).toString('base64');
  await page.evaluate((ids) => ids.forEach(i => { if (i) document.getElementById(i)?.classList.add('selected'); }), restore);
  return page.evaluate(async (s) => {
    const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode();
    const c = document.createElement('canvas'); c.width = i.width; c.height = i.height;
    const g = c.getContext('2d'); g.drawImage(i, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const hit = (k) => Math.abs(d[k] - 34) < 40 && Math.abs(d[k + 1] - 170) < 46 && Math.abs(d[k + 2] - 85) < 46;
    const seen = new Uint8Array(c.width * c.height); const pts = [];
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const k = (y * c.width + x) * 4;
      if (!hit(k) || seen[y * c.width + x]) continue;
      const st = [[x, y]]; let n = 0, minx = x, maxx = x, miny = y, maxy = y;
      while (st.length) {
        const [px, py] = st.pop();
        if (px < 0 || py < 0 || px >= c.width || py >= c.height) continue;
        if (seen[py * c.width + px]) continue;
        const kk = (py * c.width + px) * 4; if (!hit(kk)) continue;
        seen[py * c.width + px] = 1; n++;
        minx = Math.min(minx, px); maxx = Math.max(maxx, px);
        miny = Math.min(miny, py); maxy = Math.max(maxy, py);
        st.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]);
      }
      if (n > 3) pts.push({ cx: Math.round((minx + maxx) / 2), cy: Math.round((miny + maxy) / 2), w: maxx - minx + 1, h: maxy - miny + 1 });
    }
    pts.sort((a, b) => a.cx - b.cx);
    return { pts, canvas: [c.width, c.height] };
  }, b64);
}

test('K0 [전제] 그룹 밖 글 = 점 3', async ({ page }) => {
  const errs = await setup(page); const id = await insertText(page); await dotsOn(page, id); await settle(page);
  expect(whole(await paintedDots(page, BOX)), 'K0 그룹 밖 온 점 3').toBe(3);
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('R1 #421 그룹 안 글의 점(−4px) = 고르지 않아도 3개 보임', async ({ page }) => {
  const errs = await setup(page); const id = await insertText(page); await dotsOn(page, id);
  expect(await groupIt(page, id), '[전제] 글이 그룹(data-group) 안').toBe(true);
  await settle(page);
  const g = await page.evaluate(() => { const g = document.querySelector('[data-r421-g]'); const cs = getComputedStyle(g); return { ov: cs.overflow, clip: g.dataset.clipContent ?? null, r: g.dataset.radius ?? null }; });
  expect(g.clip, '[전제] 그룹 Clip content 안 켬').not.toBe('true');
  const d = await paintedDots(page, BOX);
  expect(whole(d), `R1 ★그룹 안 점 3개 온전히 보임(그룹 overflow ${g.ov} · 그려진 점 ${JSON.stringify(d.pts)})`).toBe(3);
  expect(errs, errs.join(' | ')).toEqual([]);
});
for (const [k, attr, val, what] of [['K1', 'data-clip-content', 'true', 'Clip content 켠 그룹 = 자름 유지'], ['K2', 'data-radius', '12', '둥근 그룹 = 자름 이김']]) {
  test(`${k} [대조] ${what}(점 0)`, async ({ page }) => {
    const errs = await setup(page); const id = await insertText(page); await dotsOn(page, id);
    expect(await groupIt(page, id), '[전제] 그룹 안').toBe(true);
    await page.evaluate(([a, v]) => document.querySelector('[data-r421-g]').setAttribute(a, v), [attr, val]);
    await settle(page);
    if (k === 'K1') expect(['clip', 'hidden'], '[전제] Clip content 켬 = 그룹 computed overflow 자름(clip·hidden)').toContain(await page.evaluate(() => getComputedStyle(document.querySelector('[data-r421-g]')).overflow));   // 축 명부 R4(frame-clip-axis-roster)
    expect(whole(await paintedDots(page, BOX)), `${k} ★${what}(온 점 0)`).toBe(0);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

test('K1off [대조] Clip content 끈 그룹(clipContent=false) = 점 3 · computed overflow visible(축 명부 R2·R4 · 끔 쪽 칸)', async ({ page }) => {
  const errs = await setup(page); const id = await insertText(page); await dotsOn(page, id);
  expect(await groupIt(page, id), '[전제] 그룹 안').toBe(true);
  await page.evaluate(() => { document.querySelector('[data-r421-g]').dataset.clipContent = 'false'; });
  await settle(page);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('[data-r421-g]')).overflow), '[전제] Clip content 끔 = 그룹 computed overflow').toBe('visible');
  expect(whole(await paintedDots(page, BOX)), 'K1off ★끈 그룹 = 온 점 3').toBe(3);
  expect(errs, errs.join(' | ')).toEqual([]);
});

/* ── ② Selection Colors(지디 덧 · 공수 작음 = 0.9.15) — 그룹 고름 = 자식 글 색 줄 · 고치면 그룹 안 글 색 · ⌘Z 한 칸 · 대조 = 섹션 고름 그대로 */
const K3_SHA = '2d5cb7d0d204f6d3';   // 첫 판(train 5a326bd4e)에서 뜬 값(공백 접은 outerHTML sha256 앞 16)
const YEL = 'rgb(255, 204, 0)', BLU = 'rgb(51, 102, 255)';
async function colorScene(page, grouped) {
  const errs = await setup(page); const id = await insertText(page);
  await page.evaluate((i) => { const t = document.getElementById(i); (t.querySelector('[contenteditable]') || t.querySelector('div')).style.color = '#FFCC00'; }, id);
  if (grouped) expect(await groupIt(page, id), '[전제] 그룹 안').toBe(true);
  await page.evaluate(() => window.clearHistory?.());
  return { errs, id };
}
const txtColor = (page, id) => page.evaluate((i) => { const t = document.getElementById(i); return getComputedStyle(t.querySelector('[contenteditable]') || t.querySelector('div')).color; }, id);
const selRows = (page) => page.evaluate(() => { const s = document.querySelector('#panel-right .prop-section[data-sec="selection"]');
  if (!s || !s.getClientRects().length) return null;
  return [...s.querySelectorAll('.prop-color-row')].map((r) => ({ label: r.querySelector('.prop-label')?.textContent.trim(), hex: (r.querySelector('input[id$="-hex"]')?.value || '').toUpperCase(), hexId: r.querySelector('input[id$="-hex"]')?.id || null })); });
async function editUndo(page, id, hexId, tag) {
  await setField(page, `#${hexId}`, '3366FF');
  expect(await txtColor(page, id), `${tag} ★고치면 글 색 바뀜`).toBe(BLU);
  await page.evaluate(() => document.activeElement?.blur()); await page.keyboard.press('Meta+z'); await raf(page);
  expect(await txtColor(page, id), `${tag} ★⌘Z 한 칸 = 옛 색`).toBe(YEL);
}
test('R2 #421 ② 그룹 고름 → Selection Colors 절 · 자식 글 색 FFCC00 · 고침 · ⌘Z 한 칸', async ({ page }) => {
  const { errs, id } = await colorScene(page, true);
  expect(await txtColor(page, id), '[전제] 글 색 FFCC00').toBe(YEL);
  await page.evaluate(() => { const g = document.querySelector('[data-r421-g]'); window.deselectAll(); g.classList.add('selected'); window.showFrameProperties(g); });   // 그룹 고름 = 프레임 패널(selectBlock 은 그룹을 안 고름 · 탐침)
  await page.waitForFunction(() => document.querySelector('[data-r421-g]')?.classList.contains('selected'), null, { timeout: 5000 });
  await raf(page);
  const rows = await selRows(page);
  expect(rows, 'R2 ★그룹 패널에 Selection Colors 절 보임').not.toBe(null);
  const r = rows.find((x) => x.hex === 'FFCC00');
  expect(r, `R2 ★자식 글 색 FFCC00 줄(${JSON.stringify(rows)})`).toBeTruthy();
  await editUndo(page, id, r.hexId, 'R2');
  expect(errs, errs.join(' | ')).toEqual([]);
});
test('K3 [대조] 섹션 고름 Selection Colors = Body FFCC00 · 고침 · ⌘Z 한 칸(지금 동작 그대로)', async ({ page }) => {
  const { errs, id } = await colorScene(page, false);
  await page.evaluate(() => { window.deselectAll(); window.selectSection(document.getElementById('sA')); });
  await page.waitForSelector('#sec-txt-body-hex', { state: 'attached', timeout: 5000 }); await raf(page);
  const rows = await selRows(page);
  expect(rows, 'K3 섹션 Selection Colors 줄').toEqual([{ label: 'Body', hex: 'FFCC00', hexId: 'sec-txt-body-hex' }]);
  const html = await page.evaluate(() => document.querySelector('#panel-right .prop-section[data-sec="selection"]').outerHTML.replace(/\s+/g, ' '));
  const sha = require('crypto').createHash('sha256').update(html).digest('hex').slice(0, 16);
  console.log(`[K3 섹션 Selection Colors 바이트] sha ${sha} · len ${html.length}`);
  if (K3_SHA) expect(sha, 'K3 ★섹션 Selection Colors 바이트 = 고치기 전(train 5a326bd4e) 그대로').toBe(K3_SHA);
  await editUndo(page, id, 'sec-txt-body-hex', 'K3');
  expect(errs, errs.join(' | ')).toEqual([]);
});
