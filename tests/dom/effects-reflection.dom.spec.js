/* effects-reflection.dom.spec.js — E1 Effects 절 + 바닥 리플렉션(지디 판정 D1 ㉮ box-reflect · D2 ㉠ 다음 블럭을 민다).
 *
 * ★재는 것: 패널(진짜 마우스 ＋·눈·✕·접기·슬라이더) · 데이터 키 넷 · 블럭 인라인 -webkit-box-reflect · 아래 여백(섹션 높이 = 수) ·
 *   옛 문서 바이트 동일(같은 판에서 «핀 6119145c 파일»을 실어 같은 장면을 직렬화해 비교) · innerText «두 번 읽기» 0 ·
 *   PNG: 클론 스크린샷(=크로미움 합성기 — 주 경로와 같은 렌더러)에 반사 픽셀 · html2canvas 대체 경로엔 «안 나온다»(의도됨 · 고정) ·
 *   ⌘Z 한 걸음 · 저장 왕복 · E57 · E64(회전 여백 합 · 오버레이 · 말풍선/라벨/그리드 = 대상 밖).
 * ★주 경로 «진짜» CDP 네이티브 캡처는 실앱 격리 판(scratchpad e1real.js)이 잰다 — 이 하네스엔 electronAPI.captureSection 이 없다.
 * ★양성대조: GD1001_ROOT=<6119145c 체크아웃> 에서 R* 빨강 · P0 초록. ⛔HEAD 금지.
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js tests/dom/effects-reflection.dom.spec.js */
const { test, expect } = require('@playwright/test');

/* ★비교 «전»에 «편집이 아닌 것»(UI 장식)을 걷는다 — 2026-10-07 (gd/sec-height).
   왜 — R2·R9 는 「★효과(reflection)가 섹션 DOM 에 흔적을 남기나」를 재는 ★변경 감지기다. 그런데
   outerHTML 을 ★통째로 견주므로, 효과와 무관한 ★UI 장식이 섹션 머리에 하나 붙기만 해도 빨개진다
   (실측: 섹션 높이 배지 `.section-height-badge` 가 붙자 ⑴R2 가 핀 판과 한 줄 달라지고 ⑵R9 는
    그 배지의 파생값이 비동기로 갱신돼 «켜기 전»과 안 맞았다 — 효과 잔류가 아니라 ★내 장식이었다).
   ⇒ 「무엇이 콘텐츠가 아닌가」는 이 레포에 ★이미 이름이 있다: js/io/save-load.js 의
     NON_CONTENT_UI_SELECTOR(계약: 「저장에서 지워지는 것 = 편집이 아닌 것」). ★그 상수 하나를 그대로
     읽는다 — 여기에 손으로 목록을 적으면 ★둘째 명부가 된다.
   ★시험의 힘은 안 줄었다 — 저장되는 ★콘텐츠가 한 글자라도 바뀌면 여전히 빨강이다. 걷는 것은
     「저장에도 안 실리는 것」뿐이다.
   ⚰️(옛) «핀 판에 이 상수가 없으면 안 걷는다 · 그 판엔 걷을 장식 자체가 없다» — 이 전제는 깨졌다: 핀 6119145c 엔 상수가 없고(노출 719593cb 10-06)
     cf7235f0(10-25)이 이 명부에 .shape-handle 을 넣자 ★지금 쪽만 걷혀 R2 가 비대칭으로 빨개졌다(핀 쪽 HTML 에만 손잡이 넷 · 제품 회귀 아님 · J323).
   ⇒ R2 는 ★지금 판의 상수 하나를 두 쪽에 똑같이 넘긴다(sel 인자). */
async function installStripUi(pg) {
  await pg.addInitScript(() => {
    window.__fxStripUi = (el, given) => {
      if (!el) return '';
      const sel = given || window.NON_CONTENT_UI_SELECTOR;
      if (!sel) return el.outerHTML;
      const c = el.cloneNode(true);
      c.querySelectorAll(sel).forEach(n => n.remove());
      return c.outerHTML;
    };
  });
}
const fs = require('fs');
const path = require('path');
const { bootApp, pinnedBoot, ROOT, waitZoomSettled } = require('./_root-harness.js');
const { fxAddKeys } = require('./_fx-add.js');   // ★기대 바뀜(시안 v10): 텍스트 효과 추가 = ＋ 메뉴

const PIN = '6119145c';
/* ★길이·불투명도 = 시안(지디 goditor-effects-reflection.html) 슬라이더 값 «그대로». 흐림은 뺐다.
   ★★간격의 하한은 ★더는 ★시안 값(−20)이 ★아니다 — ★현빈 2026-10-07 「★−20밖에 안되는데 ★더 되게」
     ⇒ ★★−40 (지디 결정 · ★현빈 −20 의 ★두 배). ★그 수의 까닭은 js/effects-reflect.js 머리말에.
   ⛔「시안 그대로」를 ★간격의 까닭으로 ★되살리지 마라 — ★그 까닭은 ★현빈이 ★물렀다.
   ★★그리고 ⛔이 수를 ★손으로 ★고치지 마라 — 아래가 ★정본에서 ★읽는다(⛔두 벌 금지).
     ★정본 = js/effects-reflect.js 의 `FX_REFLECT_RANGES` · 지키는 자 = tests/unit/effects-reflect-gap.test.mjs ⒜ */
const MOCK = { gap: { min: -40, max: 40, def: 4 }, len: { min: 10, max: 100, def: 55 }, op: { min: 0, max: 100, def: 35 } };

async function px(page, pts) {
  const buf = await page.screenshot();
  return page.evaluate(async ({ b64, pts }) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    return pts.map(([X, Y]) => { const d = x.getImageData(Math.round(X), Math.round(Y), 1, 1).data; return [d[0], d[1], d[2]]; });
  }, { b64: buf.toString('base64'), pts });
}

/* 장면: 섹션 하나 — [텍스트 '███'(파랑 80px)] [gap 40] [에셋(주황 그림)] [gap 40] [도형 래퍼(100×100 사각 · 초록)] [gap 40] [아래 텍스트 'BELOW'] — 고정 id */
async function setup(page, boot = bootApp) {
  await page.setViewportSize({ width: 1500, height: 1400 });
  await installStripUi(page);          // ★goto «전»이라야 addInitScript 가 걸린다(위 머리말)
  const errs = await boot(page);
  await page.waitForFunction(() => typeof window.rebindAll === 'function', null, { timeout: 20000 });   // ★전제: 앱이 섰다(옛 R2 덮개가 들던 조건 대기 · pinnedBoot 로 옮기며 여기로)
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="eS" data-section="1"><div class="section-hitzone"></div><div class="section-inner" id="eI">
      <div class="gap-block" data-type="gap" style="height:40px"></div><div class="row" id="eR1" data-layout="stack"></div>
      <div class="gap-block" data-type="gap" style="height:40px"></div><div class="row" id="eR2" data-layout="stack"></div>
      <div class="gap-block" data-type="gap" style="height:40px"></div><div class="row" id="eR3" data-layout="stack"></div>
      <div class="gap-block" data-type="gap" style="height:40px"></div><div class="row" id="eR4" data-layout="stack"></div>
      <div class="gap-block" data-type="gap" style="height:200px"></div></div></div>`);
    const text = (id, row, s, color) => { const { block: tb } = window.makeTextBlock('h1'); const tf = window._makeTextFrame(); window.applyTextOpts(tb, tf, {}, 'h1'); tf.appendChild(tb); tb.id = id; tf.id = id + 'F';
      const h = tb.querySelector('[class^="tb-"]'); h.textContent = s; h.style.color = color; h.style.fontSize = '80px'; h.style.lineHeight = '1'; document.getElementById(row).appendChild(tf); return tb; };
    text('eT', 'eR1', '███', '#2d6fe8');
    const cv = document.createElement('canvas'); cv.width = 300; cv.height = 120; const x = cv.getContext('2d'); x.fillStyle = '#ff6600'; x.fillRect(0, 0, 300, 120);
    const r = window.makeAssetBlock(); const ab = r.block || r; ab.id = 'eA'; document.getElementById('eR2').appendChild(ab);
    window.rebindAll?.(); window.updateAssetBlock('eA', { imgSrc: cv.toDataURL('image/png') });
    const { block: sb } = window.makeShapeBlock('rectangle'); sb.id = 'eSh';
    const ss = document.createElement('div'); ss.className = 'frame-block'; ss.id = 'eShF'; ss.dataset.width = '100'; ss.dataset.height = '100'; ss.style.width = '100px'; ss.style.height = '100px';
    ss.appendChild(sb); document.getElementById('eR3').appendChild(ss);
    sb.querySelectorAll('[fill]').forEach(n => { if (n.getAttribute('fill') !== 'none') n.setAttribute('fill', '#00aa44'); });
    text('eB', 'eR4', 'BELOW', '#111111');
    window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
  });
  await page.waitForTimeout(300);
  /* ★배율 전이가 멎은 뒤에 돌려준다 — 맨 applyZoom(100) 은 scaler 를 0.15s 보간한다. 그 사이 잰 섹션 높이는 낡은 배율이다
     (J323 실측 R3 : h0 623.096 ↔ 평소 1400 · 1399.9998 · 고정 300ms 로는 가끔 못 넘었다). */
  await waitZoomSettled(page, 100);
  return errs;
}
const rect = (page, id) => page.evaluate((id) => { const e = document.getElementById(id); const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom, h: q.height, oh: e.offsetHeight }; }, id);
const fx = (page, id, patch, opts) => page.evaluate(([id, p, o]) => window.setFxReflect(document.getElementById(id), p, o), [id, patch, opts]);
const ds = (page, id) => page.evaluate((id) => Object.fromEntries(Object.entries(document.getElementById(id).dataset).filter(([k]) => k.startsWith('fx'))), id);

/* ══ P0 전제 — 핀에서도 초록 ══ */
test('P0 전제 — 패널 부품(.prop-cell-card·.prop-section-title-row·.prop-icon-btn·.prop-icon-input·.prop-select) · ★따른 선례가 아직 있다', async ({ page }) => {
  const errs = await setup(page);
  const css = fs.readFileSync(path.join(ROOT, 'css/editor-props.css'), 'utf8');
  expect(/^\.prop-cell-card(\s*,[^{]*)?\s*\{/m.test(css), '.prop-cell-card 규칙(셀렉터 목록 맨 앞)').toBe(true);   /* 낡음 갈음(f3 261220 · #418 · 뜻 유지): f85d328c0·C1b 가 같은 규칙에 셀렉터 덧(.prop-cell-card { → .prop-cell-card, .ui-item-group > .ui-item, … {) · 규칙 있음 그대로 잼 */
  for (const sel of ['.prop-cell-card-header {', '.prop-icon-btn {', '.prop-icon-input {', '.prop-select {']) expect(css.includes(sel), sel).toBe(true);
  /* ★U2 — 텍스트 패널의 절 머리줄은 틀(_panel-frame.js)이 그린다(prop-text-template.js 엔 0곳) */
  expect(fs.readFileSync(path.join(ROOT, 'js/props/_panel-frame.js'), 'utf8').includes('prop-section-title-row'), 'Shadow 절 머리 꼴이 있다(틀)').toBe(true);
  /* ★2026-10-06 — 추가 손잡이가 ＋단추(PLUS_ICON_SVG)에서 «고르는 목록»(.prop-select)으로 바뀌었다(현빈 「바로 적용되는 것이 아니라」).
     ⇒ 전제도 «따라간 선례»로 바꾼다: 「＋ 줄 추가」 꼴이 prop-grid 에 ★아직 있다(없어지면 내 「선례를 따랐다」가 거짓이 된다). */
  expect(fs.readFileSync(path.join(ROOT, 'js/props/prop-grid.js'), 'utf8').includes('_grdAddKindSelectHtml'), '따른 선례(＋ 줄 추가 select)가 아직 있다').toBe(true);
  expect(errs).toEqual([]);
});

/* ══ R — 기능(핀에서 빨강) ══ */
test('R1 ★패널(진짜 마우스) — 텍스트·도형·에셋 셋 다 「Effects」 절 · ★추가는 «고르는 목록»(열어도 안 붙고 고른 것만 붙는다) → 카드(간격·길이·불투명도 = 시안 값) · 눈 끔/켬 · ✕ · 접기 · 흐림 없음', async ({ page }) => {
  const errs = await setup(page);
  const select = async (id) => { const p = await page.evaluate((id) => { const e = document.getElementById(id); e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return [q.left + 6, q.top + q.height / 2]; }, id);
    await page.evaluate(() => window.deselectAll?.()); await page.mouse.click(p[0], p[1]); await page.waitForTimeout(300); };
  const click = async (sel) => { const p = await page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }, sel);
    expect(p, `패널에 ${sel}`).not.toBeNull(); await page.mouse.click(p[0], p[1]); await page.waitForTimeout(250); };
  for (const [id, P, after] of [['eT', 'txt', 'txt-stroke-section'], ['eSh', 'shape', null], ['eA', 'asset', null]]) {
    await select(id);
    const sec = await page.evaluate(([P, after]) => { const s = document.getElementById(`${P}-fx-section`); if (!s) return null;
      const a = document.getElementById(`${P}-fx-add`);
      return { title: s.querySelector('.prop-section-title').textContent.trim(), prevOk: after ? !!(document.getElementById(after)?.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING) && !document.getElementById(`${P}-shadow-section`) : true,   /* ★기대 바뀜(P-2 SECTION_ORDER v1 — Stroke 와 Effects 사이에 Appearance·Typography·Selection 이 선다): «Stroke 뒤 · 옛 Shadow 절 없음» */
        addTag: a?.tagName || null, addCls: a?.className || null, headVal: a ? a.options[0].value : null, headSel: a ? a.selectedIndex : null,
        opts: a ? [...a.options].slice(1).map(o => o.value) : null, addText: (a?.textContent || '').trim() }; }, [P, after]);
    expect(sec, `${id}: Effects 절`).not.toBeNull();
    expect(sec.title).toBe('Effects');
    expect(sec.prevOk, '텍스트 = Stroke 절 뒤 · Shadow 절 없음(t4-01 — Shadow 절은 Effects 카드로 · v1 순서)').toBe(true);
    /* ★기대 바뀜(시안 v10 · 현빈 GO 261120 · ★332 탑 261201 = 도형·에셋도): 머리 ＋ 단추 → 종류 메뉴 — «고르는 목록»의 뜻(열어도 안 붙고 고른 것만)은 그대로 잰다 */
    expect(await fxAddKeys(page, P), '목록 = 아직 안 걸린 효과 — 반사가 들어 있다').toContain('reflect');
    await require('./_fx-add.js').openFxBody(page, P);   // ★기대 바뀜(C7 ④ · 현빈 13108 E1 · comp2): 머리 [+]·메뉴 → 펼친 몸 맨 위 고르개 #P-fx-add · 펼치기만 = 키 0
    expect(await ds(page, id), '★열기만 = 아무 키도 안 붙는다').toEqual({});
    await page.selectOption(`#${P}-fx-add`, 'reflect');
    await page.waitForTimeout(250);
    expect(await ds(page, id), '★고른 것만 붙는다').toEqual({ fxReflect: 'on' });
    const card = await page.evaluate((P) => ({ rows: [...document.querySelectorAll(`#${P}-fx-body .prop-label`)].map(e => e.textContent.trim()),
      /* ★2026-10-07 — ★간격이 ★slider+number 쌍이 됐다(현빈 「슬라이드로 조절가능하게도」).
         ⛔옛 id `${P}-fx-gap`(number 하나)은 ★사라졌다 ⇒ ★길이·불투명도와 ★같은 꼴로 읽는다.
         ★★이 줄이 ★내 변경을 ★«요란하게» 잡았다 — `Cannot read properties of null` 로 ★즉시 빨강이었다
           (⇒ ★조용히 눈먼 꼴보다 ★낫다. ★그 대조를 ★여기 남긴다). */
      gap: document.getElementById(`${P}-fx-gap-num`).value, gmin: document.getElementById(`${P}-fx-gap-slider`).min, gmax: document.getElementById(`${P}-fx-gap-slider`).max,
      len: document.getElementById(`${P}-fx-len-num`).value, lmin: document.getElementById(`${P}-fx-len-slider`).min, lmax: document.getElementById(`${P}-fx-len-slider`).max,
      op: document.getElementById(`${P}-fx-op-num`).value, omin: document.getElementById(`${P}-fx-op-slider`).min, omax: document.getElementById(`${P}-fx-op-slider`).max,
      cls: document.getElementById(`${P}-fx-card`).className }), P);
    expect(card.rows, '★흐림 없음 — 셋').toEqual(['간격', '길이', '불투명도']);
    expect([+card.gap, +card.gmin, +card.gmax]).toEqual([MOCK.gap.def, MOCK.gap.min, MOCK.gap.max]);
    expect([+card.len, +card.lmin, +card.lmax]).toEqual([MOCK.len.def, MOCK.len.min, MOCK.len.max]);
    expect([+card.op, +card.omin, +card.omax]).toEqual([MOCK.op.def, MOCK.op.min, MOCK.op.max]);
    expect(card.cls).toContain('prop-cell-card');
    expect(await page.evaluate((id) => document.getElementById(id).style.webkitBoxReflect, id)).toContain('below 4px');
    await click(`#${P}-fx-eye`);
    expect(await ds(page, id), '눈 끔 = 값 보존').toEqual({ fxReflect: 'off' });
    expect(await page.evaluate((id) => document.getElementById(id).style.webkitBoxReflect, id), '끄면 안 그린다').toBe('');
    await click(`#${P}-fx-eye`);
    expect((await ds(page, id)).fxReflect).toBe('on');
    await click(`#${P}-fx-head`);
    expect(await page.evaluate((P) => document.getElementById(`${P}-fx-body`).hidden, P), '머리 누르면 접힘').toBe(true);
    await click(`#${P}-fx-del`);
    expect(await ds(page, id), '✕ = 키 전부 지움').toEqual({});
    expect(await page.evaluate((P) => !!document.getElementById(`${P}-fx-card`), P), '카드 사라짐').toBe(false);
  }
  expect(errs).toEqual([]);
});

test('R2 ★옛 문서 바이트 동일 — 같은 장면을 «핀 6119145c 파일»과 지금 파일로 각각 띄워 패널 셋을 열고 직렬화 → 같다', async ({ page }) => {
  /* ★시간 예산(S0 얼림 105cc2f18 · Intel): 이 시험은 앱을 «두 번» 띄움(지금 판 + 핀 판) — workers 1 = 21~22s(30s 예산의 70%) · workers 4 = 20/20 30s 시간 넘김
     (15× 둘째 앱 page.goto load · 4× waitZoomSettled · 1× setup evaluate · 단언 빨강 0) → 앱 둘 몫으로 90s(30s × 3 · 기다림 더함 0 · 단언 그대로) */
  test.setTimeout(90000);
  const pinned = pinnedBoot(PIN);   // 핀 «내용»을 원 레포 git 에서 꺼내 «내용이 다른» 파일만 덮는다(_root-harness.js)
  const shot = async (pg, sel) => pg.evaluate((sel) => {
    for (const [id, fn] of [['eT', 'showTextProperties'], ['eSh', 'showShapeProperties'], ['eA', 'showAssetProperties']]) { try { window[fn]?.(document.getElementById(id)); } catch (_) {} }
    const s = document.getElementById('eS'); s.querySelectorAll('.section-toolbar').forEach((e) => e.remove());   /* 낡음 갈음(f3 261220 · #418): #324 b101cc95f·928cb6e55 빈 툴바 세우기 = 화면 UI(저장본엔 0) · 두 쪽 다 걷음 */
    s.querySelectorAll('[id]').forEach(e => { if (!/^e/.test(e.id)) e.removeAttribute('id'); });
    return window.__fxStripUi(s, sel); }, sel);
  await setup(page);
  const sel = await page.evaluate(() => window.NON_CONTENT_UI_SELECTOR);
  expect(sel, '전제 — 지금 판의 걷기 명부를 읽었다(두 쪽에 같이 쓴다)').toBeTruthy();
  const p2 = await page.context().newPage();
  await setup(p2, pinned);
  const pinHtml = await shot(p2, sel); await p2.close();
  const nowHtml = await shot(page, sel);
  expect(pinned.overlaySize, '전제 — 바꾼 파일이 있다(같은 판끼리 비교가 아니다)').toBeGreaterThan(0);
  /* 핀과 갈린 곳은 그림 템플릿의 인라인 onerror 하나다(fcaf68e1 — 실패 표시를 캡처 리스너로). 새로 넣는 그림만 달라지고 옛 문서는 열 때 sanitizeCanvasHtml 이 어차피 지운다:
     핀 판 앱으로 만든 옛 문서(뜬 그림·깨진 그림)를 핀 판·지금 판으로 열면 보이는 값·직렬화·저장 값이 같다(앱 ×3 · 회신 taeyang-R2). 그 글자 «하나»만 뺀다 — 다른 바이트는 그대로 잰다. */
  const ONERROR = ` onerror="this.style.opacity='0.3';this.alt='이미지 로드 실패'"`;
  expect(pinHtml.split(ONERROR).length - 1, '전제 — 핀 판의 그림 칸 하나에 그 속성이 있다').toBe(1);
  expect(nowHtml, '지금 판 그림 칸엔 인라인 onerror 가 없다').not.toContain('onerror=');
  /* 낡음 갈음(f3 261220 · #418): 핀 «이미지 제거» = 지금 «Remove image»(c36ed65dc 공용 P13 낱말 · 뜻 같음) — 그 title 하나만 옮겨 견줌 */
  const WORD = ['title="이미지 제거"', 'title="Remove image"'];
  expect(pinHtml.split(WORD[0]).length - 1, '전제 — 핀 판 그림 지우개 title 이 옛 낱말').toBe(1);
  expect(nowHtml, '★효과 없는 장면 + 패널 셋을 연 뒤 — 지금 판 바이트 = 핀 바이트(위 속성 하나만 뺌 · 낱말 하나 옮김)').toBe(pinHtml.replace(ONERROR, '').replace(WORD[0], WORD[1]));
});

test('R3 ★자리(D2 ㉠) — 끄면 섹션 높이 변화 0 · 켜면 «간격 + 높이×길이%» 만큼 늘고 아래 블럭이 그만큼 밀린다(텍스트·에셋·도형 래퍼)', async ({ page }) => {
  await setup(page);
  const H = async () => page.evaluate(() => document.getElementById('eS').getBoundingClientRect().height);
  const below = async () => (await rect(page, 'eB')).t;
  const h0 = await H(), b0 = await below();
  for (const [id, host] of [['eT', 'eT'], ['eA', 'eA'], ['eSh', 'eShF']]) {
    const oh = (await rect(page, id)).oh;
    await fx(page, id, { state: 'on', gap: 6, len: 50, op: 40 });
    const want = Math.max(0, Math.round(6 + oh * 50 / 100));
    const mb = await page.evaluate((h) => document.getElementById(h).style.marginBottom, host);
    expect(mb, `${id} host=${host} margin-bottom = 6 + ${oh}×50%`).toBe(want + 'px');
    expect(Math.round((await H()) - h0), `${id}: 섹션이 ${want}px 늘었다`).toBe(want);
    expect(Math.round((await below()) - b0), `${id}: 아래 블럭이 ${want}px 밀렸다`).toBe(want);
    await fx(page, id, { state: 'off' });
    expect(Math.round((await H()) - h0), `${id}: 끄면 0`).toBe(0);
    await fx(page, id, { state: 'none' });
    const st = await page.evaluate((h) => document.getElementById(h).getAttribute('style'), host);
    expect(st || '', `${id}: ✕ 뒤 host style 에 margin-bottom 흔적 없음`).not.toMatch(/margin-bottom/);
  }
  // 높이가 바뀌면 여백도 따라간다(ResizeObserver) — 텍스트 크기 키우기
  await fx(page, 'eT', { state: 'on', gap: 0, len: 100 });
  await page.evaluate(() => { document.querySelector('#eT [class^="tb-"]').style.fontSize = '120px'; });
  await page.waitForTimeout(300);
  const oh2 = (await rect(page, 'eT')).oh;
  expect(await page.evaluate(() => document.getElementById('eT').style.marginBottom), '높이가 커지면 여백도').toBe(oh2 + 'px');
});

test('R4 ★PNG — 클론 스크린샷(크로미움 합성기 = 주 경로 렌더러)에 반사 픽셀이 있다 · html2canvas 대체 경로엔 «없다»(의도됨 — 현재 동작 고정)', async ({ page }) => {
  await setup(page);
  await fx(page, 'eA', { state: 'on', gap: 4, len: 55, op: 35 });
  await page.evaluate(() => window.deselectAll?.());
  const geo = await page.evaluate(async () => {
    const ex = await import('/js/io/export-image.js');
    const clone = await ex.prepareCloneForCapture(document.getElementById('eS'), 860, true); ex.renderComponentsInClone(clone);
    clone.id = '__clone'; clone.style.position = 'fixed'; clone.style.top = '0px'; clone.style.left = '0px'; clone.style.zIndex = '2147483647'; clone.style.background = '#ffffff';
    const a = clone.querySelector('.asset-block'); const q = a.getBoundingClientRect(); const cr = clone.getBoundingClientRect();
    return { x: q.left - cr.left + q.width / 2, y: q.bottom - cr.top + 10, cw: cr.width };
  });
  await page.evaluate(() => document.getElementById('proj-loading-overlay')?.remove());
  const shot = await page.locator('#__clone').screenshot({ type: 'png' });
  const a = await page.evaluate(async ([b64, g]) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height;
    const x = cv.getContext('2d'); x.drawImage(im, 0, 0); const s = im.width / g.cw; const d = x.getImageData(Math.round(g.x * s), Math.round(g.y * s), 1, 1).data; return [d[0], d[1], d[2]]; }, [shot.toString('base64'), geo]);
  const b = await page.evaluate(async (g) => { const ex = await import('/js/io/export-image.js'); document.getElementById('__clone')?.remove();
    const clone = await ex.prepareCloneForCapture(document.getElementById('eS'), 860, false); ex.renderComponentsInClone(clone);
    const { canvas } = await ex.captureCloneToCanvas(clone, 860, '#ffffff', false, document.getElementById('eS')); clone.remove();
    const s = canvas.width / g.cw; const d = canvas.getContext('2d').getImageData(Math.round(g.x * s), Math.round(g.y * s), 1, 1).data; return [d[0], d[1], d[2]]; }, geo);
  await page.evaluate(() => document.getElementById('__clone')?.remove());
  console.log(`[R4] 에셋 바닥+10 — 클론 스크린샷 rgb=${a} · html2canvas rgb=${b}`);
  const tint = (p) => p[0] > 230 && p[1] > 150 && p[1] < 235 && p[2] < 215;   // 주황 35% ≈ (255,204,179)
  expect(tint(a), `★주 경로 렌더러에 반사(주황 틴트) rgb=${a}`).toBe(true);
  /* ⚠️의도됨 — html2canvas 는 -webkit-box-reflect 를 못 그린다(지디 판정 ㉮의 알려진 대가 · 웹 빌드 대체 경로만).
     이 단언이 빨개지면(=나오기 시작하면) 좋은 일이다 — 이 줄과 설계서 명부를 같이 고쳐라. */
  expect(b, `html2canvas 대체 경로 = 흰색(반사 없음) rgb=${b}`).toEqual([255, 255, 255]);
});

test('R5 ★innerText/textContent 를 «두 번» 안 읽는다 — 반사 켠 블럭·섹션의 innerText == 끈 것 (⛔DOM 거울로 바꾸면 여기서 막힌다)', async ({ page }) => {
  await setup(page);
  const read = () => page.evaluate(() => ({ t: document.getElementById('eT').innerText, tf: document.getElementById('eTF').innerText, tc: document.getElementById('eT').textContent,
    s: document.getElementById('eS').innerText, a: document.getElementById('eA').innerText, n: document.querySelectorAll('#eS [aria-hidden="true"][data-fx-mirror]').length }));
  const off = await read();
  for (const id of ['eT', 'eA', 'eSh']) await fx(page, id, { state: 'on' });
  const on = await read();
  expect(on, '★켬/끔 innerText·textContent 같다 — 반사 글자가 읽기에 안 섞인다').toEqual(off);
  expect(on.n).toBe(0);
});

test('R6 ⌘Z 한 걸음(더하기·바꾸기·지우기) · 저장 왕복(키·인라인·여백 유지)', async ({ page }) => {
  await setup(page);
  const blur = () => page.evaluate(() => document.activeElement?.blur?.());
  await fx(page, 'eT', { state: 'on' });
  await fx(page, 'eT', { len: 80 });
  await fx(page, 'eT', { state: 'none' });
  await blur();
  await page.keyboard.press('Meta+z'); await page.waitForTimeout(300);
  expect(await ds(page, 'eT'), '⌘Z 1 = 지우기 전').toEqual({ fxReflect: 'on', fxReflectLen: '80' });
  await page.keyboard.press('Meta+z'); await page.waitForTimeout(300);
  expect(await ds(page, 'eT'), '⌘Z 2 = 바꾸기 전').toEqual({ fxReflect: 'on' });
  await page.keyboard.press('Meta+z'); await page.waitForTimeout(300);
  expect(await ds(page, 'eT'), '⌘Z 3 = 더하기 전').toEqual({});
  expect(await page.evaluate(() => document.getElementById('eT').style.webkitBoxReflect)).toBe('');
  await fx(page, 'eSh', { state: 'on', gap: 10, len: 40 });
  const st0 = await page.evaluate(() => ({ r: document.getElementById('eSh').style.webkitBoxReflect, m: document.getElementById('eShF').style.marginBottom }));
  const snap = await page.evaluate(() => window.serializeProject());
  await bootApp(page);
  await page.evaluate((d) => window.applyProjectData(d), JSON.parse(snap));
  await page.evaluate(() => window.applyZoom?.(100)); await page.waitForTimeout(400);
  expect(await ds(page, 'eSh')).toEqual({ fxReflect: 'on', fxReflectGap: '10', fxReflectLen: '40' });
  expect(await page.evaluate(() => ({ r: document.getElementById('eSh').style.webkitBoxReflect, m: document.getElementById('eShF').style.marginBottom }))).toEqual(st0);
});

test('R7 ★E57 지우기 꼴 + 선택 목록 — ✕ = 효과만 · 블럭 Delete = 블럭(효과·여백 함께) · ⌘Z 로 효과까지 · 편집 중 ⌫ = 글자만', async ({ page }) => {
  await setup(page);
  await fx(page, 'eA', { state: 'on' });
  const st = () => page.evaluate(() => { const a = document.getElementById('eA'); return { block: !!a, fx: a ? a.dataset.fxReflect || null : null, mb: a ? a.style.marginBottom : null, sel: [...document.querySelectorAll('#canvas .selected')].map(e => e.id || e.className.split(' ')[0]) }; });
  const rows = { start: await st() };
  await fx(page, 'eA', { state: 'none' }); rows.a_x = await st();
  expect(rows.a_x).toMatchObject({ block: true, fx: null, mb: '' });
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await page.waitForTimeout(300); rows.a_undo = await st();
  expect(rows.a_undo.fx).toBe('on');
  const p = await page.evaluate(() => { const e = document.getElementById('eA'); e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return [q.left + 10, q.top + 10]; });
  await page.evaluate(() => window.deselectAll?.()); await page.mouse.click(p[0], p[1]); await page.waitForTimeout(300); rows.b_selected = await st();
  await page.keyboard.press('Delete'); await page.waitForTimeout(300); rows.b_delete = await st();
  expect(rows.b_delete.block, '블럭 Delete = 블럭이 지워진다').toBe(false);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.keyboard.press('Meta+z'); await page.waitForTimeout(400); rows.b_undo = await st();
  expect(rows.b_undo).toMatchObject({ block: true, fx: 'on' });
  // 편집 중 ⌫ = 글자만(텍스트 반사 켬)
  await fx(page, 'eT', { state: 'on' });
  const tp = await page.evaluate(() => { const e = document.querySelector('#eT [class^="tb-"]'); e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return [q.right - 4, q.top + q.height / 2]; });
  await page.mouse.dblclick(tp[0], tp[1]); await page.waitForTimeout(250);
  await page.keyboard.press('End'); await page.keyboard.press('Backspace'); await page.waitForTimeout(100);
  await page.evaluate(() => document.activeElement?.blur?.()); await page.waitForTimeout(250);
  rows.c_bs = await page.evaluate(() => ({ text: document.querySelector('#eT [class^="tb-"]').textContent, fx: document.getElementById('eT').dataset.fxReflect }));
  expect(rows.c_bs.fx, '편집 ⌫ 뒤에도 효과 유지').toBe('on');
  for (const [k, v] of Object.entries(rows)) console.log(`[R7] ${k.padEnd(10)} ${JSON.stringify(v)}`);
});

test('R8 ★E64 — 도형 회전 여백과 «합» · 말풍선 Effects 절 없음 · 그리드 Effects 절에 반사 없음', async ({ page }) => {
  await setup(page);
  // 회전 여백(frame-geometry.js applyFrameRotationMargin) + 반사 여백 = 합 · 회전만 걷으면 반사 여백이 남는다
  await fx(page, 'eSh', { state: 'on', gap: 0, len: 50 });
  const r = await page.evaluate(async () => {
    const fg = await import('/js/frame-geometry.js'); const F = document.getElementById('eShF');
    const fxM = Number(F.dataset.rfMarginY);
    F.dataset.rotateDeg = '30'; const rot = fg.applyFrameRotationMargin(F); const both = F.style.marginBottom;
    F.dataset.rotateDeg = '0'; fg.applyFrameRotationMargin(F); const after = F.style.marginBottom;
    return { fxM, rot, both, after, top: F.style.marginTop };
  });
  expect(r.both, `회전 ${r.rot} + 반사 ${r.fxM}`).toBe((r.rot + r.fxM) + 'px');
  expect(r.after, '회전만 걷으면 반사 여백이 남는다').toBe(r.fxM + 'px');
  expect(r.top).toBe('');
  // 말풍선·라벨·그리드 — 대상 밖(절이 안 뜬다)
  const none = await page.evaluate(() => {
    const out = {};
    const { block: bb } = window.makeTextBlock('body'); bb.classList.add('speech-bubble-block'); document.getElementById('eR4').appendChild(bb);
    try { window.showTextProperties(bb); out.bubble = !!document.getElementById('txt-fx-section'); } catch (e) { out.bubble = 'err:' + e.message; }
    const { block: g } = window.makeGridBlock({}); document.getElementById('eR4').appendChild(g); window.renderGridBlock(g);
    try { window.showGridProperties(g); const fs = document.querySelector('#panel-right [id$="-fx-section"]');
      out.grid = { sec: !!fs, reflect: !!document.querySelector('#panel-right [id$="-fx-add"] option[value="reflect"]'), addOff: (() => { const a = document.getElementById('grd-fx-add'); return !a || a.disabled; })() /* ★기대 바뀜(C7 ④ · 13108 E1 · comp2 63889aeca effects-registry fxSectionParts): 붙일 효과 없음 = 고르개 «안 그림»(옛 = 비활성 단추) — 뜻(추가 못 함) 그대로 */ /* ★기대 바뀜(332 · 탑 261201): select → ＋ 단추·메뉴 */ }; } catch (e) { out.grid = 'err:' + e.message; }
    return out;
  });
  /* ★기대 바뀜(224 · 미카사 18판 A · 지디 판정 «그래프·그리드 Effects 절 있어야» · 탑 261127) — E64 뜻 = «반사는 그리드 대상 밖»(effects-reflect.js supports) 은 그대로.
     옛 자 «그리드 패널엔 Effects 절이 없다» → 절은 서고(붙일 효과 없음 = «효과 추가…» 비활성) 반사 선택지는 없다 */
  expect(none.grid, '그리드 Effects 절 있음 · 반사 선택지 없음 · 효과 추가 비활성').toEqual({ sec: true, reflect: false, addOff: true });
  console.log(`[R8] 말풍선 패널 Effects 절 = ${none.bubble} (기대 false — 말풍선 판정은 prop-text.js isSpeechBubble)`);
});

test('R9 ★U8 조건⑴ — 켰다가 ✕ 로 지우면 블럭·래퍼·섹션 outerHTML 이 켜기 «전»과 바이트 동일(텍스트·에셋·도형)', async ({ page }) => {
  await setup(page);
  const snap = () => page.evaluate(() => ({ t: window.__fxStripUi(document.getElementById('eTF')), a: window.__fxStripUi(document.getElementById('eA')),
    s: window.__fxStripUi(document.getElementById('eShF')), sec: window.__fxStripUi(document.getElementById('eS')) }));
  const before = await snap();
  for (const id of ['eT', 'eA', 'eSh']) { await fx(page, id, { state: 'on', gap: 12, len: 70, op: 60 }); await fx(page, id, { state: 'off' }); await fx(page, id, { state: 'on' }); }
  expect((await snap()).sec, '전제 — 켠 동안은 다르다').not.toBe(before.sec);
  for (const id of ['eT', 'eA', 'eSh']) await fx(page, id, { state: 'none' });
  expect(await snap(), '★✕ 뒤 = 켜기 전 바이트').toEqual(before);
});

test('R10 ★U8 조건⑵ — 눈 끔(\'off\')을 읽는 쪽 전부 «효과 없음»: ⒜ PNG(클론) ⒝ HTML 내보내기 ⒞ 피그마 JSON(안 읽음) ⒟ MCP 읽기 getCanvasState(안 읽음)', async ({ page }) => {
  await setup(page);
  const read = async () => {
    const figma = await page.evaluate(() => { window.flushCurrentPage?.(); const j = window.buildFigmaExportJSON(null); let hit = null; JSON.stringify(j, (k, v) => { if (v && v.id === 'eA') hit = v; return v; }); return JSON.stringify(hit); });
    const mcp = await page.evaluate(() => JSON.stringify(window.getCanvasState?.('eS') ?? window.getCanvasState?.()));
    const html = await page.evaluate(async () => { let out = null; const oc = URL.createObjectURL; URL.createObjectURL = (b) => { out = b; return 'blob:none'; };
      const ck = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () {}; try { await (window.__admin._forceState({ ok: true, isAdmin: true }), window.exportHTMLFile()); } finally { URL.createObjectURL = oc; HTMLAnchorElement.prototype.click = ck; } return out ? await out.text() : ''; });
    const p2 = await page.context().newPage(); await p2.setContent(html);
    const h = await p2.evaluate(() => { const a = document.getElementById('eA'); return a ? { reflect: getComputedStyle(a).webkitBoxReflect, mb: getComputedStyle(a).marginBottom } : null; }); await p2.close();
    const png = await page.evaluate(async () => { const ex = await import('/js/io/export-image.js'); const clone = await ex.prepareCloneForCapture(document.getElementById('eS'), 860, true); ex.renderComponentsInClone(clone);
      const a = clone.querySelector('.asset-block'); const r = { reflect: getComputedStyle(a).webkitBoxReflect, mb: a.style.marginBottom }; clone.remove(); return r; });
    return { figma, mcp: mcp.replace(/"(updatedAt|ts|at)":[^,}]*/g, ''), html: h, png };
  };
  const none = await read();
  await fx(page, 'eA', { state: 'on' }); await fx(page, 'eA', { state: 'off' });
  expect((await ds(page, 'eA')).fxReflect, '전제 — 값은 남아 있다(off)').toBe('off');
  const off = await read();
  console.log(`[R10] off: png=${JSON.stringify(off.png)} html=${JSON.stringify(off.html)} figma.same=${off.figma === none.figma} mcp.same=${off.mcp === none.mcp}`);
  expect(off.png, '⒜ PNG 클론 — 반사·여백 없음').toEqual({ reflect: 'none', mb: '' });
  expect(off.html, '⒝ 단독 HTML — 반사·여백 없음').toEqual(none.html);
  expect(off.html.reflect).toBe('none');
  expect(off.figma, '⒞ 피그마 JSON — 효과를 «안 읽는다»(없음과 같은 바이트)').toBe(none.figma);
  expect(off.mcp, '⒟ MCP 읽기 — 효과를 «안 읽는다»(없음과 같은 바이트)').toBe(none.mcp);
});
