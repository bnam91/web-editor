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
const { exactPanelG1 } = require('./_align-row-diff.js');   // ★기대 바뀜(0.9.14.1 · 현빈 15545·15546 · 지디 판 · 탑 261214 ② 골든 갈음) — 핀 ↔ 지금 = 정렬 줄 자리만(_align-row-diff.js 허용 짝) · 그 밖 바뀜 0 그대로
/* ★기대 바뀜(366 C 차례 5 · Component 몸 ③~⑥ · 현빈 13086 짝 빨강 · 근거 _panel-frame.js:150 · 지디 12455 · 현빈 12829) — comp 절(content·kind·special) 칸은 Component 탭에서만 보임 ⇒ 누르기 전 탭을 연다 */
const compTab = async (page) => { await page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]').click(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); };
const PIN = '99ee2459f';   // ★다시 핀(train 빚 · 지디 판 · 탑 261215 · f4) — 226da7816(공용 P13 앱 c36ed65dc 들임 · 보이는 한글 → 영어: Click to copy · Change type · Slide mode …) 뒤 핀(cea6430bc)이 옛 한글 판이라 train 99ee2459f 자체가 빨 → 핀 = train 머리 99ee2459f(hf 들이기 앞 · 패널 줄마다 출처 = 99ee 덤프) · 앱 0
// const PIN = 'cea6430bc';   // ★다시 핀(V · S1-add 앱 머리 · 지디 REVIEW) — 43f25e044 와 차 = S1-add 낱말 거름(R9X 열 꼴: drag to change · Collapse/Expand · Custom · Checker · Primary/Secondary/Accent · Reflection · Horizontal/Vertical padding · pady 끌기 이름) 뒤 남는 줄 0 · 심은 한 바이트 = 1(인텔)
// const PIN_prev = '43f25e044';   // ★다시 핀(옛것43 f4 가름 ⓐ·V · 지디 리뷰 대기 · 통합 머리 43f25e044 = 출발 판 1차) — R9 39·48 = ef35df7d2(① _std28 = 탭 줄 범위 · 39 Buzz·48 Banner 깃발 f1 뒤 Fill 머리 토글·칩 이미지 탭·Background 절 같이) + 27fbc486b(f1 켬 · 지디 261209 «예») → 옛 핀 대비 ss-bg-img-btn/-input 사라짐·탭 줄 = 뜻한 바 · 옛 핀 883682df6(C7c 머리)
// const PIN = '883682df6';   // ★다시 핀(C7c 머리 · 지디 판정 · 탑 261208) — 옛 e50baa5b2(C3 − F 기준판) ·   // 탑 덧(C3 abab2480a 빨강 = 핀이 F 단독 판이라 A·L+P 차가 남음) → G2 와 같은 «C3 − F» 기준판 · ⛔merge 0 · sha 글자만 · 옛 5ae6b2a4a = 위 주석
const R9_CHEV_UP = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 7.5 6 4.5l3 3"></path></svg>';   // 8910 fill_v1.15 MKPART.fold 켬(innerHTML 꼴 = <path></path>)
const R9_OLD_MINUS = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M2 6h8"></path></svg>';   // 핀(C3−F) 옛 켬 그림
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

test('R6 에셋 14 — 칠 없음 머리 = 체커 단추(#59) + 접힌 토글 꼴 · 켬 = 칠 생김(#A0A0A0) · 끔 = 숨김 값 기억 · 다시 켬 = 같은 값', async ({ page }) => {
  const errs = await bootApp(page);
  await open(page, '14', "addAssetBlock('standard')", 'asset-block');
  const head = () => page.evaluate(() => { const fs = document.querySelector('#panel-right .prop-section[data-sec="fill"]'), h = fs && fs.querySelector(':scope > .prop-sec-head');
    const bs = h ? [...h.querySelectorAll('button')].map((b) => ({ id: b.id, cls: b.className, exp: b.getAttribute('aria-expanded'), lab: b.getAttribute('aria-label') })) : null;
    return { bs, key: window.__ccT.dataset.bgColor ?? null, hid: window.__ccT.getAttribute('data-fill-hidden') }; });
  const s0 = await head(); console.log('DBG R6 s0 ' + JSON.stringify(s0));
  expect(s0, '★칠 없음 머리 = «어두운 막» 엔드슬롯 + 접힌 토글 하나(＋ 꼴 아님 · id 남김)').toEqual({ bs: [{ id: 'asset-overlay-toggle', cls: 'prop-chain-btn', exp: null, lab: 'Dark overlay' }, { id: 'asset-checker-tone-on', cls: 'prop-chain-btn', exp: null, lab: 'Darken checker' }, { id: 'asset-fill-add', cls: 'prop-chain-btn', exp: 'false', lab: 'Expand fill' }], key: null, hid: null });   // ★기대 바뀜(C7 ④ · 현빈 13121·13123·13320 · comp2) — 어두운 막 = Fill 머리 접기 토글 옆(13123)   /* ★기대 바뀜(S1 덧 · 지디 X7): 칠 접힌 토글 aria «Fill 펼치기» → «Expand fill» */   /* ★기대 바뀜(S1 덧 · 지디): 어두운 막 엔드슬롯 aria «Dark overlay» */
/* ★기대 갈음(#59 · 8910 fill_v1.26 P4 · s0fill 판 · f5 261217): 에셋 계열 체커 = Fill «머리» 끝 단추(id asset-checker-tone-on 그대로 · aria «Darken checker» · aria-pressed · 접기 앞) · 몸 [Checker | Show checker] 줄 걷음(빈 에셋 = 늘 체크 배경) · 뜻(켬 dark · 끔 키 지움) 무변 */
  expect(await page.evaluate(() => !!document.getElementById('asset-checker-tone-on')?.closest('.prop-section[data-sec="fill"] > .prop-sec-head')), '★체커 = Fill 머리 단추(몸 줄 0 · #59)').toBe(true);
  await clickEl(page, "document.getElementById('asset-fill-add')"); await settle(page, '14');
  const s1 = await head(); console.log('DBG R6 s1 ' + JSON.stringify(s1));
  expect([s1.key, s1.hid, s1.bs && s1.bs.map((b) => [b.id, b.exp])], '★켬 = 칠 생김(#a0a0a0) · 토글 열림').toEqual(['#a0a0a0', null, [['asset-overlay-toggle', null], ['asset-checker-tone-on', null], ['asset-fill-toggle', 'true']]]);   // #59 체커 머리 · ★기대 바뀜(C7 ④ · 13123): 어두운 막 엔드슬롯이 머리에 함께
  /* ★기대 바뀜(지디 V 판정 261211 · 9528d8337 409④ 공용 Fill 부품 «머리 토글 = 접기만 · 숨김 = 눈» · 005f576ef 12777 · C8b 13540 ① 같은 뜻) — 끔·다시 켬 = 줄 눈 #asset-fill-eye(prop-asset.js:144 hiddenWhy '' · :646 hide) · 머리 토글 = 절 접기(키·숨김 무변) */
  await clickEl(page, "document.getElementById('asset-fill-toggle')"); await settle(page, '14');
  const sF = await head();
  expect([sF.key, sF.hid, sF.bs && sF.bs.map((b) => [b.id, b.exp])], '★머리 토글 = 접기만(값·숨김 키 무변)').toEqual(['#a0a0a0', null, [['asset-overlay-toggle', null], ['asset-checker-tone-on', null], ['asset-fill-toggle', 'false']]]);
  await clickEl(page, "document.getElementById('asset-fill-toggle')"); await settle(page, '14');
  expect((await head()).bs.map((b) => [b.id, b.exp]), '★다시 펼침').toEqual([['asset-overlay-toggle', null], ['asset-checker-tone-on', null], ['asset-fill-toggle', 'true']]);
  await clickEl(page, "document.getElementById('asset-fill-eye')"); await settle(page, '14');
  const s2 = await head(); console.log('DBG R6 s2 ' + JSON.stringify(s2));
  expect([s2.key, s2.hid], '★끔 = 숨김 키 · 색 값 기억').toEqual(['#a0a0a0', '1']);
  await clickEl(page, "document.getElementById('asset-fill-eye')"); await settle(page, '14');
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
    expect(s0, '★체커 줄(꼴 · 자리 · 높이 · 틈)').toEqual({ has: true, inFill: true, label: 'Checker', afterColor: true, beforeFx: s0.beforeFx === 'no-fx' ? 'no-fx' : true, h: 24,   /* ★기대 바뀜(S1-add ④·② · 지디): 체커 줄 «Checker» · «Show checker / Hide checker» · Effects 고르개 값 영어 */
      gapFx: s0.gapFx === 'no-fx' ? 'no-fx' : 6, text: 'Show checker', primary: false, key: null, tone: null });   /* ★기대 바뀜(S1-add ④·② · 지디): 체커 줄 «Checker» · «Show checker / Hide checker» · Effects 고르개 값 영어 */
    await clickEl(page, "document.getElementById('sec-bg-img-empty')"); await settle(page, nn);
    const s1 = await q();
    expect([s1.key, s1.tone, s1.text, s1.primary], '★누름 = 체크 배경 라이트 켬(옛 키 bgImgEmpty)').toEqual(['1', null, 'Hide checker', true]);   /* ★기대 바뀜(S1-add ④·② · 지디): 체커 줄 «Checker» · «Show checker / Hide checker» · Effects 고르개 값 영어 */
    await clickEl(page, "document.getElementById('sec-bg-img-empty')"); await settle(page, nn);
    const s2 = await q();
    expect([s2.key, s2.text], '★다시 누름 = 끔').toEqual([null, 'Show checker']);   /* ★기대 바뀜(S1-add ④·② · 지디): 체커 줄 «Checker» · «Show checker / Hide checker» · Effects 고르개 값 영어 */
    expect(errs).toEqual([]);
  });
}

const GONE = ['ss-bgopa-num', 'ss-bg-img-btn', 'ss-bg-img-input', 'ss-bg-size', 'ss-bg-pos-btn'];
const frameQ = (page) => page.evaluate((gone) => {
  const fs = document.querySelector('#panel-right .prop-section[data-sec="fill"]');
  const bg = [...document.querySelectorAll('#panel-right .prop-section[data-sec="special"]')].find((s) => s.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim() === 'Background');
  const tab = document.querySelector('#panel-right .prop-panel-tabs [data-rp-tab="component"]');
  const P = document.getElementById('panel-right');
  return { inFill: gone.filter((id) => fs && fs.querySelector('#' + id)), inBg: bg ? gone.filter((id) => bg.querySelector('#' + id)) : null, compTab: tab ? !tab.disabled : 'no-tab',
    outBg: gone.filter((id) => { const e = P.querySelector('#' + id); return e && !(bg && bg.contains(e)); }),
    cp: document.getElementById('ss-bg-color')?.dataset.cpModes ?? null, opa: document.getElementById('ss-bgopa-num')?.value ?? null, size: document.getElementById('ss-bg-size')?.value ?? null };
}, GONE);
const drawSig = (page) => page.evaluate(() => { const f = window.__ccT; return [f.getAttribute('style'), f.className, [...f.children].filter((c) => /bg-layer/.test(c.className)).map((c) => c.getAttribute('style')).join('|')].join(' ¦ '); });

test('R9 프레임 28 — Fill = 색 + 체커 줄(24) · 투명도·사이즈·위치 = Background 절(Component 열쇠) · 칩 이미지 탭 · 값 바꾸면 그림 바뀜', async ({ page }) => {
  const errs = await bootApp(page);
  await open(page, '28', 'addFrameBlock()', 'frame-block');
  const s0 = await frameQ(page); console.log('DBG R9 s0 ' + JSON.stringify(s0));
  /* 사이즈·위치 줄은 옛 조건(hasBgImg = 인라인 background-image · 빈 체커 프레임도 참)을 그대로 따름 — 서면 Background 절에만(어디에 서든 Fill·딴 절 0) */
  expect([s0.inFill, s0.outBg, s0.inBg && s0.inBg.includes('ss-bgopa-num'), s0.compTab, s0.cp], '★Fill 에서 걷힘 · 잃는 칸 = Background 절에만 · 이미지 선택 단추·파일 칸 0 · Component 탭 켜짐 · 칩 이미지 탭').toEqual([[], [], true, true, 'solid,gradient,image']);
  expect(await rowH(page, 'ss-bg-img-empty'), '★체커 줄 높이(표준 24)').toBe(24);
  /* 차례 = 그림 → 사이즈 → 투명도 — 투명도 < 1 이면 그림은 층이 그려 인라인 background-image 0 → 사이즈 줄 안 섬(옛 규칙 prop-frame.js hasBgImg · 비-28 옛 패널도 같음 · v2 판2 DBG s1 실측) */
  await page.evaluate((src) => document.getElementById('ss-bg-color').dispatchEvent(new CustomEvent('goya-cp:image', { bubbles: true, detail: { src, fit: 'fill', commit: true } })), PNG);
  await settle(page, '28');
  const s1 = await frameQ(page); console.log('DBG R9 s1 ' + JSON.stringify(s1));
  expect([await page.evaluate(() => window.__ccT.dataset.bgImg ?? null), s1.inFill, s1.outBg, s1.inBg], '★칩 이미지 = bgImg 키(이미지 선택과 같은 키) · 사이즈·위치 = Background 절').toEqual([PNG, [], [], ['ss-bgopa-num', 'ss-bg-size', 'ss-bg-pos-btn']]);
  const d1 = await drawSig(page);
  await compTab(page);   // ★기대 바뀜(366 C 차례 5) — 사이즈 = Background 절(Component 열쇠 · 12829) = Component 탭
  await page.selectOption('#ss-bg-size', 'contain');
  expect(await page.evaluate(() => window.__ccT.dataset.bgSize ?? null), '★사이즈 = bgSize 키').toBe('contain');
  expect(await drawSig(page), '★사이즈 바꾸면 그림 바뀜').not.toBe(d1);
  const d0 = await drawSig(page);
  await page.evaluate(() => { const n = document.getElementById('ss-bgopa-num'); n.value = '40'; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); });
  const o1 = await page.evaluate(() => [window.__ccT.dataset.bgOpacity ?? null, window.__ccT.style.getPropertyValue('--frame-bg-opacity')]);
  expect(o1, '★투명도 40 = 키·그림 변수').toEqual(['0.4', '0.4']);
  expect(await drawSig(page), '★투명도 바꾸면 그림 바뀜').not.toBe(d0);
  expect(errs).toEqual([]);
});

/* 옛 프로젝트 = 옛 패널이 쓴 키로 만든 프레임 섹션을 저장(serializeSectionClone)해 지우고 다시 넣어 엶(fill-std-366 G5 꼴)
 *  두 장면: ⓐ 배경 투명도만(0.4) ⓑ 그림 + 사이즈 contain(투명도 1 — 투명도 < 1 이면 그림은 층이 그려 인라인 background-image 가 없어 옛 패널도 사이즈 줄을 안 세움 · 손 0)
 *  다시 넣기는 rebindAll 이 프레임을 다시 매므로 저장 HTML 이 «같음»은 전제 아님 — 전제 = 키가 살아 있음 · 판정 = 패널 열기 전후 저장 바이트 같음 */
for (const [nm, keys] of [['ⓐ 투명도', { bgOpacity: '0.4' }], ['ⓑ 그림·사이즈', { bgImg: PNG, bgSize: 'contain' }]]) {
  test(`R9 옛 프로젝트 ${nm} — 그 값 그대로 읽힘(Background 절) · 패널 열기 = 저장 바이트 0`, async ({ page }) => {
    const errs = await bootApp(page);
    const r = await page.evaluate(async (keys) => {
      const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
      const sec0 = await window.addSection(); window.deselectAll(); window.selectSection(sec0); window.addFrameBlock();
      const f0 = sec0.querySelector('.frame-block'); Object.assign(f0.dataset, keys);
      if (keys.bgImg) { f0.style.backgroundImage = `url('${keys.bgImg}')`; f0.style.backgroundSize = keys.bgSize; }
      if (keys.bgOpacity) { f0.style.setProperty('--frame-bg-opacity', keys.bgOpacity); f0.classList.add('has-bg-opacity'); }
      const saved = window.serializeSectionClone(sec0);
      sec0.remove(); c.insertAdjacentHTML('beforeend', saved); window.rebindAll?.();
      const sec = [...c.querySelectorAll('.section-block')].pop(), f = sec.querySelector('.frame-block'); window.__ccT = f;
      const kept = Object.keys(keys).every((k) => f.dataset[k] === keys[k]);
      const before = window.serializeSectionClone(sec);
      window.deselectAll(); window.selectBlock?.(f.id); window.showFrameProperties(f);
      await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
      return { kept, same: window.serializeSectionClone(sec) === before, reloadSame: before === saved };
    }, keys);
    const s = await frameQ(page); console.log(`DBG R9 old ${nm} ${JSON.stringify([r, s])}`);
    expect(r.kept, '[전제] 다시 넣은 옛 문서에 키가 살아 있음').toBe(true);
    if (keys.bgOpacity) expect([s.opa, s.outBg], '★옛 투명도 0.4 = 40 · Background 절').toEqual(['40', []]);
    if (keys.bgSize) expect([s.size, s.outBg], '★옛 사이즈 contain 그대로 · Background 절').toEqual(['contain', []]);
    expect(r.same, '★패널 열기 = 저장 바이트 0').toBe(true);
    expect(errs).toEqual([]);
  });
}

test('R9 지킴 — 39 buzz · 48 banner 패널 = 핀(' + PIN + ') 바이트 그대로', async ({ browser }) => {
  test.setTimeout(300000);
  const page = await browser.newPage(), old = await browser.newPage();
  /* 두 판 같은 씨앗(fill-std-366 · comp-tab-scope 꼴) — 씨앗 없으면 buzz 글·크기가 판마다 갈려 Dimensions 칸이 다름(지혜맥 판1 · 고치기 전 판인데 빨강) */
  const seeded = () => { let s = 1; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; window.__ctsSeed = (k) => { s = k | 0; }; };
  for (const p of [page, old]) { await p.setViewportSize({ width: 1500, height: 1100 }); await p.addInitScript(seeded); }
  const errsA = await bootApp(page); const errsO = await pinnedBoot(PIN)(old);
  const fontsIn = (pg) => pg.evaluate(async () => { await Promise.all([...document.fonts].map((f) => f.load().catch(() => null))); await document.fonts.ready; return [...document.fonts].filter((f) => f.status === 'loaded').length + '/' + document.fonts.size; });
  expect(await fontsIn(page), '[전제] 두 판 실린 글꼴 수 같음').toBe(await fontsIn(old));
  const snap = (p) => p.evaluate(() => { const ids = [...new Set([...document.querySelectorAll('#canvas [id], .section-block[id]')].map((e) => e.id).filter((x) => x && x.length > 3))].sort((a, b) => b.length - a.length);
    let h = (document.querySelector('#panel-right .panel-body') || document.getElementById('panel-right')).innerHTML; ids.forEach((id, i) => { h = h.split(id).join('⟦ID' + i + '⟧'); }); return h; });
  const bad = [];
  for (const [nn, add] of [['39', 'addBuzzBlock()'], ['48', 'addBannerBlock()']]) {
    for (const p of [old, page]) { await p.evaluate((k) => window.__ctsSeed?.(k), Number(nn)); await open(p, nn, add, 'frame-block'); }
    let a = await snap(page), o = await snap(old);
    if (nn === '48') {   /* 지디 ⓐ(261208) — 48 칠 있음 = prop-frame.js:619 std:true 늘 → 공용 표준 켬/끔 토글 ss-fill-toggle · 그 그림 한 줄만 −(핀) → 위 셰브런(8910 fill_v1.15 MKPART.fold) 허용 · 그 밖 바뀜 0 그대로 */
      const tg = /(id="ss-fill-toggle"[^>]*>)(<svg[^]*?<\/svg>)(<\/button>)/g, pick = (h) => [...h.matchAll(tg)].map((m) => m[2]);
      expect([pick(a), pick(o)], '★48 Fill 머리 토글 그림 = 지금·핀 둘 다 위 셰브런(각 하나)').toEqual([[R9_CHEV_UP], [R9_CHEV_UP]]);   // ★다시 핀(883682df6) — 핀도 셰브런 판 · 옛 핀 e50baa5b2 = − (R9_OLD_MINUS)
      a = a.replace(tg, '$1⟦TOG⟧$3'); o = o.replace(tg, '$1⟦TOG⟧$3');
    }
    /* ★기대 바뀜(0.9.14.1 · 현빈 15545·15546 · 지디 판 · 탑 261214 ② 골든 갈음) — 핀 ↔ 지금 = 정렬 줄 자리만(_align-row-diff.js 허용 짝) · 그 밖 바뀜 0 그대로 · 옛: a !== o 면 다른 첫 줄 */
    /* ★기대 바뀜(0.9.14.1 G1 고침 cf09badea · s0pos · 지디·탑 판) — 프레임 Layout 조각 안 냄 · 숨은 정렬 단추 = Padding 조각 끝 — 핀 판과 줄 수가 달라짐 → 새 골든 바이트 통째 정확 비교 + 정렬 줄 sha 핀(느슨한 짝 0) */
    exactPanelG1(a, `r9-${nn}`).forEach((x) => bad.push(`${nn} ${x}`));   /* 다른 첫 줄(구조 단위 — 고정 창 아님 · tests/unit/fixed-window-census W1) */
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
