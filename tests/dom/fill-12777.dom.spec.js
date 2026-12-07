/* fill-12777.dom.spec.js — 12777 진짜 차(real-diff 261207 · 탑 배정 · 대성) Fill 넷 · 표준 = 8910 fill_v1.13(bb01446 = 09:28 사본)
 *  R6 에셋 14(현빈 12821): 칠 없음 머리 = ＋ 대신 접힌 토글 꼴(id asset-fill-add 남김 · aria-expanded=false · «Fill 펼치기») · 누름 = 칠 켬(prop-asset.js:615 adapter.add = 지난 색 또는 #A0A0A0)
 *      · 켬 뒤 = 토글(끔 = data-fill-hidden="1" · 값 기억 · 다시 켬 = 같은 값) · 체커 줄 높이 30 → 24
 *  R8 섹션 70 · 74(12313-chk · 12359): Fill 에 [체커 | 체크 배경으로 두기] 줄(id sec-bg-img-empty) · 자리 = 색 줄 뒤 · Effects 앞 · 줄 24 · Effects 와 틈 6 · 누름 = 옛 [라이트] 길(키 bgImgEmpty · 다시 = 끔)
 *  R9 프레임 28(현빈 12311 · 12829 · 대성 ⓑ): Fill = 색 + 체커 줄(24) · 투명도·사이즈·위치 = special «Background» 절(Component 열쇠 · id 그대로) · 이미지 = 칩 고르개 이미지 탭(goya-cp:image)
 *      · 값 바꾸면 그림 바뀜 · 옛 프로젝트 값(data-bg-opacity · bgImg · bgSize) 그대로 읽힘 · 저장 바이트 0 · 39 buzz · 48 banner 패널 = 핀 바이트 그대로
 *  R11 아이콘텍스트 10(12829): «아이콘» 색 슬롯 = Content 절(Component 열쇠) · Fill 엔 없음 · id 그대로
 *  핀 = 5ae6b2a4a(이 가지 고치기 전 머리) · 고정 대기 0 — 패널 멈춤 = rAF 두 번 HTML 같음(expect.poll) */
const { test, expect } = require('@playwright/test');
const { bootApp, pinnedBoot } = require('./_root-harness.js');
const PIN = '5ae6b2a4a';
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

async function clickEl(page, expr) {   // fill-std-366 그대로 — 그 요소에 직접 누름 사건
  const ok = await page.evaluate((e) => { const el = (0, eval)(e); if (!el) return false; el.scrollIntoView({ block: 'center', inline: 'center' }); const b = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, view: window, button: 0, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 };
    el.dispatchEvent(new MouseEvent('mousedown', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.dispatchEvent(new MouseEvent('click', o)); return true; }, expr);
  if (!ok) throw new Error('no target ' + expr);
}
const newOf = (cls) => `[...document.querySelectorAll('#canvas .${cls}, .${cls}')].filter(e=>!window.__ccBefore.has(e))`;
const settle = (page, nn) => expect.poll(async () => { const a = await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => res(document.getElementById('panel-right').innerHTML))));
  const b = await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res(document.getElementById('panel-right').innerHTML)))));
  return a === b && a.length > 0; }, { timeout: 60000, message: nn + ' 패널이 안 멈춘다' }).toBe(true);
async function open(page, nn, add, cls) {   // 블럭 = 새 섹션에 넣고 고름 · 섹션 = 이름표 누름
  await page.evaluate(() => { window.deselectAll?.(); });
  if (cls === 'section-block') {
    await page.evaluate(() => { window.__ccBefore = new Set(document.querySelectorAll('*')); });
    await page.evaluate((a) => (0, eval)(a), add);
    await page.waitForFunction((e) => (0, eval)(e).length > 0, newOf('section-block'), { timeout: 30000 });
    await page.evaluate((e) => { window.__ccT = (0, eval)(e).pop(); window.deselectAll?.(); }, newOf('section-block'));
    await clickEl(page, "window.__ccT.querySelector('.section-label')");
  } else {
    await page.evaluate(() => { window.addSection(); });
    await page.evaluate(() => { window.__ccBefore = new Set(document.querySelectorAll('*')); });
    await page.evaluate((a) => { (0, eval)(a); }, add);
    await page.waitForFunction((e) => (0, eval)(e).length > 0, newOf(cls), { timeout: 60000 });
    await page.evaluate((e) => { window.__ccT = (0, eval)(e)[0]; window.deselectAll?.(); }, newOf(cls));
    await clickEl(page, 'window.__ccT');
  }
  await settle(page, nn);
}
const rowH = (page, id) => page.evaluate((i) => { const e = document.getElementById(i); const r = e && e.closest('.prop-row'); return r ? Math.round(r.getBoundingClientRect().height * 10) / 10 : null; }, id);

test('R6 에셋 14 — 칠 없음 머리 = 접힌 토글 꼴 · 켬 = 칠 생김(#A0A0A0) · 끔 = 숨김 값 기억 · 다시 켬 = 같은 값 · 체커 줄 24', async ({ page }) => {
  const errs = await bootApp(page);
  await open(page, '14', "addAssetBlock('standard')", 'asset-block');
  const head = () => page.evaluate(() => { const fs = document.querySelector('#panel-right .prop-section[data-sec="fill"]'), h = fs && fs.querySelector(':scope > .prop-sec-head');
    const bs = h ? [...h.querySelectorAll('button')].map((b) => ({ id: b.id, cls: b.className, exp: b.getAttribute('aria-expanded'), lab: b.getAttribute('aria-label') })) : null;
    return { bs, key: window.__ccT.dataset.bgColor ?? null, hid: window.__ccT.getAttribute('data-fill-hidden') }; });
  const s0 = await head(); console.log('DBG R6 s0 ' + JSON.stringify(s0));
  expect(s0, '★칠 없음 머리 = 접힌 토글 하나(＋ 꼴 아님 · id 남김)').toEqual({ bs: [{ id: 'asset-fill-add', cls: 'prop-chain-btn', exp: 'false', lab: 'Fill 펼치기' }], key: null, hid: null });
  expect(await rowH(page, 'asset-checker-tone-on'), '★체커 줄 높이(표준 24)').toBe(24);
  await clickEl(page, "document.getElementById('asset-fill-add')"); await settle(page, '14');
  const s1 = await head(); console.log('DBG R6 s1 ' + JSON.stringify(s1));
  expect([s1.key, s1.hid, s1.bs && s1.bs.map((b) => [b.id, b.exp])], '★켬 = 칠 생김(#a0a0a0) · 토글 열림').toEqual(['#a0a0a0', null, [['asset-fill-toggle', 'true']]]);
  await clickEl(page, "document.getElementById('asset-fill-toggle')"); await settle(page, '14');
  const s2 = await head(); console.log('DBG R6 s2 ' + JSON.stringify(s2));
  expect([s2.key, s2.hid], '★끔 = 숨김 키 · 색 값 기억').toEqual(['#a0a0a0', '1']);
  await clickEl(page, "document.getElementById('asset-fill-toggle')"); await settle(page, '14');
  const s3 = await head();
  expect([s3.key, s3.hid], '★다시 켬 = 같은 값 · 숨김 키 걷힘').toEqual(['#a0a0a0', null]);
  expect(errs).toEqual([]);
});

for (const [nn, add] of [['70', 'window.addSection()'], ['74', 'window.addYoutubeThumbSection()']]) {
  test(`R8 섹션 ${nn} — Fill [체커 | 단추] 줄 · 색 줄 뒤 Effects 앞 · 줄 24 · 틈 6 · 누름 = 체크 배경 켬/끔(옛 키)`, async ({ page }) => {
    const errs = await bootApp(page);
    await open(page, nn, add, 'section-block');
    const q = () => page.evaluate(() => { const b = document.getElementById('sec-bg-img-empty'); if (!b) return { has: false };
      const fs = b.closest('.prop-section[data-sec="fill"]'), row = b.closest('.prop-row'), fill = fs && fs.querySelector('.ui-fill'), fx = document.getElementById('sec-fx-row');
      const after = (x, y) => !!(x && y && (x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_FOLLOWING));
      const rb = row.getBoundingClientRect();
      return { has: true, inFill: !!fs, label: row.querySelector('.prop-label')?.textContent.trim(), afterColor: after(fill, row), beforeFx: fx ? after(row, fx) : 'no-fx',
        h: Math.round(rb.height * 10) / 10, gapFx: fx ? Math.round((fx.getBoundingClientRect().top - rb.bottom) * 10) / 10 : 'no-fx', text: b.textContent.trim(), primary: b.classList.contains('primary'),
        key: window.__ccT.dataset.bgImgEmpty ?? null, tone: window.__ccT.dataset.checkerTone ?? null }; });
    const s0 = await q(); console.log(`DBG R8 ${nn} s0 ${JSON.stringify(s0)}`);
    expect(s0, '★체커 줄(꼴 · 자리 · 높이 · 틈)').toEqual({ has: true, inFill: true, label: '체커', afterColor: true, beforeFx: s0.beforeFx === 'no-fx' ? 'no-fx' : true, h: 24,
      gapFx: s0.gapFx === 'no-fx' ? 'no-fx' : 6, text: '체크 배경으로 두기', primary: false, key: null, tone: null });
    await clickEl(page, "document.getElementById('sec-bg-img-empty')"); await settle(page, nn);
    const s1 = await q();
    expect([s1.key, s1.tone, s1.text, s1.primary], '★누름 = 체크 배경 라이트 켬(옛 키 bgImgEmpty)').toEqual(['1', null, '체크 배경 끄기', true]);
    await clickEl(page, "document.getElementById('sec-bg-img-empty')"); await settle(page, nn);
    const s2 = await q();
    expect([s2.key, s2.text], '★다시 누름 = 끔').toEqual([null, '체크 배경으로 두기']);
    expect(errs).toEqual([]);
  });
}

const GONE = ['ss-bgopa-num', 'ss-bg-img-btn', 'ss-bg-img-input', 'ss-bg-size', 'ss-bg-pos-btn'];
const frameQ = (page) => page.evaluate((gone) => {
  const fs = document.querySelector('#panel-right .prop-section[data-sec="fill"]');
  const bg = [...document.querySelectorAll('#panel-right .prop-section[data-sec="special"]')].find((s) => s.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim() === 'Background');
  const tab = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]');
  return { inFill: gone.filter((id) => fs && fs.querySelector('#' + id)), inBg: bg ? gone.filter((id) => bg.querySelector('#' + id)) : null, compTab: tab ? !tab.disabled : 'no-tab',
    cp: document.getElementById('ss-bg-color')?.dataset.cpModes ?? null, opa: document.getElementById('ss-bgopa-num')?.value ?? null, size: document.getElementById('ss-bg-size')?.value ?? null };
}, GONE);
const drawSig = (page) => page.evaluate(() => { const f = window.__ccT; return [f.getAttribute('style'), f.className, [...f.children].filter((c) => /bg-layer/.test(c.className)).map((c) => c.getAttribute('style')).join('|')].join(' ¦ '); });

test('R9 프레임 28 — Fill = 색 + 체커 줄(24) · 투명도·사이즈·위치 = Background 절(Component 열쇠) · 칩 이미지 탭 · 값 바꾸면 그림 바뀜', async ({ page }) => {
  const errs = await bootApp(page);
  await open(page, '28', 'addFrameBlock()', 'frame-block');
  const s0 = await frameQ(page); console.log('DBG R9 s0 ' + JSON.stringify(s0));
  expect([s0.inFill, s0.inBg, s0.compTab, s0.cp], '★Fill 에서 걷힘 · 투명도 = Background 절 · Component 탭 켜짐 · 칩 이미지 탭').toEqual([[], ['ss-bgopa-num'], true, 'solid,gradient,image']);
  expect(await rowH(page, 'ss-bg-img-empty'), '★체커 줄 높이(표준 24)').toBe(24);
  const d0 = await drawSig(page);
  await page.evaluate(() => { const n = document.getElementById('ss-bgopa-num'); n.value = '40'; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); });
  const o1 = await page.evaluate(() => [window.__ccT.dataset.bgOpacity ?? null, window.__ccT.style.getPropertyValue('--frame-bg-opacity')]);
  expect(o1, '★투명도 40 = 키·그림 변수').toEqual(['0.4', '0.4']);
  expect(await drawSig(page), '★투명도 바꾸면 그림 바뀜').not.toBe(d0);
  await page.evaluate((src) => document.getElementById('ss-bg-color').dispatchEvent(new CustomEvent('goya-cp:image', { bubbles: true, detail: { src, fit: 'fill', commit: true } })), PNG);
  await settle(page, '28');
  const s1 = await frameQ(page); console.log('DBG R9 s1 ' + JSON.stringify(s1));
  expect([await page.evaluate(() => window.__ccT.dataset.bgImg ?? null), s1.inFill, s1.inBg], '★칩 이미지 = bgImg 키(이미지 선택과 같은 키) · 사이즈·위치 = Background 절').toEqual([PNG, [], ['ss-bgopa-num', 'ss-bg-size', 'ss-bg-pos-btn']]);
  const d1 = await drawSig(page);
  await page.selectOption('#ss-bg-size', 'contain');
  expect(await page.evaluate(() => window.__ccT.dataset.bgSize ?? null), '★사이즈 = bgSize 키').toBe('contain');
  expect(await drawSig(page), '★사이즈 바꾸면 그림 바뀜').not.toBe(d1);
  expect(errs).toEqual([]);
});

test('R9 옛 프로젝트 — 투명도·이미지·사이즈 키 있는 프레임 = 그 값 그대로 읽힘 · 패널 열기 = 저장 바이트 0', async ({ page }) => {
  const errs = await bootApp(page);
  const r = await page.evaluate(async (png) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec0 = await window.addSection(); window.deselectAll(); window.selectSection(sec0); window.addFrameBlock();
    const f0 = sec0.querySelector('.frame-block'); f0.dataset.bgOpacity = '0.4'; f0.dataset.bgImg = png; f0.dataset.bgSize = 'contain';
    f0.style.backgroundImage = `url('${png}')`; f0.style.setProperty('--frame-bg-opacity', '0.4'); f0.classList.add('has-bg-opacity');
    const saved = window.serializeSectionClone(sec0);                        // 옛 문서에 든 섹션 HTML(옛 패널이 쓴 키)
    sec0.remove(); c.insertAdjacentHTML('beforeend', saved); window.rebindAll?.();
    const sec = [...c.querySelectorAll('.section-block')].pop(), f = sec.querySelector('.frame-block'); window.__ccT = f;
    const before = window.serializeSectionClone(sec);
    window.deselectAll(); window.selectBlock?.(f.id); window.showFrameProperties(f);
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    return { reload: before === saved, same: window.serializeSectionClone(sec) === before };
  }, PNG);
  const s = await frameQ(page); console.log('DBG R9 old ' + JSON.stringify([r, s]));
  expect(r.reload, '[전제] 다시 넣은 옛 문서 = 저장 HTML 그대로').toBe(true);
  expect([s.opa, s.size, s.inBg], '★옛 값 그대로 읽힘(Background 절)').toEqual(['40', 'contain', ['ss-bgopa-num', 'ss-bg-size', 'ss-bg-pos-btn']]);
  expect(r.same, '★패널 열기 = 저장 바이트 0').toBe(true);
  expect(errs).toEqual([]);
});

test('R9 지킴 — 39 buzz · 48 banner 패널 = 핀(' + PIN + ') 바이트 그대로', async ({ browser }) => {
  test.setTimeout(300000);
  const page = await browser.newPage(), old = await browser.newPage();
  for (const p of [page, old]) await p.setViewportSize({ width: 1500, height: 1100 });
  const errsA = await bootApp(page); const errsO = await pinnedBoot(PIN)(old);
  const snap = (p) => p.evaluate(() => { const ids = [...new Set([...document.querySelectorAll('#canvas [id], .section-block[id]')].map((e) => e.id).filter((x) => x && x.length > 3))].sort((a, b) => b.length - a.length);
    let h = (document.querySelector('#panel-right .panel-body') || document.getElementById('panel-right')).innerHTML; ids.forEach((id, i) => { h = h.split(id).join('⟦ID' + i + '⟧'); }); return h; });
  const bad = [];
  for (const [nn, add] of [['39', 'addBuzzBlock()'], ['48', 'addBannerBlock()']]) {
    await open(old, nn, add, 'frame-block'); await open(page, nn, add, 'frame-block');
    const a = await snap(page), o = await snap(old);
    if (a !== o) { const A = a.split('\n'), O = o.split('\n'); let k = 0; while (A[k] === O[k]) k++; bad.push(`${nn} 줄 ${k + 1} 지금 «${A[k]}» · 핀 «${O[k]}»`); }
  }
  await page.close(); await old.close();
  expect(bad, '[지킴] buzz · banner 패널 바이트').toEqual([]);
  expect([errsA, errsO]).toEqual([[], []]);
});

test('R11 아이콘텍스트 10 — «아이콘» 색 슬롯 = Content 절 · Fill 엔 없음 · id 그대로', async ({ page }) => {
  const errs = await bootApp(page);
  await open(page, '10', 'addIconTextBlock()', 'icon-text-block');
  const r = await page.evaluate(() => { const s = document.querySelector('#panel-right [data-slot-kind="icon-color"]');
    return { sec: s ? s.closest('.prop-section[data-sec]')?.dataset.sec : null, hex: !!(s && s.querySelector('#itb-icon-color-hex')) }; });
  expect(r, '★아이콘 색 = Content 절(Component 열쇠)').toEqual({ sec: 'content', hex: true });
  expect(errs).toEqual([]);
});
