/* dim-input-readonly.dom.spec.js — 흐린 칸(aria-disabled · disabled 아님) 안 글자 칸 = 쳐도 무변 (f3 공용 고침 tp/0914-int-dimro · 시험 손 s0pos)
 *   표 = ~/Downloads/goditor-13251/DIM-INPUT-GREP.md «aria 만 + 안에 글 칸» 전수:
 *     prop-infocard:76 강조 hex·알파 · prop-simple-card:583 상단 라벨 배경 · :597 설명 색 · prop-multisel:255 섞인 칠 hex·알파
 *     prop-asset:130 그림 칠 hex(이미 readonly) · _stroke-section:42 위치 select · :85 팝오버 수치(이미 keydown 가드)
 *   고침 5440d5651 = _helpers.js 문서 focusin 위임(#panel-right 글 칸이 aria-disabled 안 = readonly + data-dim-ro · 다시 살면 그 표식만 걷음)
 *     + color-picker.js openPicker 첫 줄(흐린 안 견본 = 고르개 안 엶)
 *   칸마다: 흐림 상태 만들기 → ① 글자 치기 ② Shift+Tab·Tab 로 다시 들어와 Space ③ ↑↓ ④ 휠 ⑤ 견본 누름(고르개 안 열림) ⑥ 떠남(blur = change)
 *     → 보이는 값 · 블럭 바이트(outerHTML = data-* · 캔버스) · 이력(pos·len) 무변.
 *   ★살아난 뒤: (가) 제자리 — 흐린 조상 표식을 걷고 다시 초점 = readonly 걷힘 · 치면 값 바뀜 (나) 진짜 길 — 조건 안으로(꼴 가격 · 라벨 위+아래) 같은 칸 치기 됨
 *     (다) 앱이 스스로 건 readonly(그림 에셋 hex)는 흐림을 걷어도 그대로(«우리가 건 것만»).
 *   전수 그물: 장면마다 패널(Design·Component 두 보기)의 «흐린 조상 아래 · disabled 아님 · 보이는» 글 칸·select 를 다 줍고
 *     ★기대 목록 ⊆ 주운 것(목록이 비어 헛초록 ✕) · 주운 것 전부를 같은 손으로 침(목록 밖 새 칸도 걸림).
 *   양성대조: 612edbddf(고침 전) = 조건부 셋(강조 · 상단 라벨 배경 · 설명 색) + 섞인 칠 = 보이는 값 바뀜 빨강 · 그림 에셋 장면 = 초록(이미 가드).
 *   ⛔고정 sleep 0 — rAF 두 번 · expect.poll · 앱 손 0.
 *   실행: npx playwright test --config=tests/dom/playwright.dom.config.js dim-input-readonly */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab, rpTabFor } = require('./_comp-tab.js');
const RPTF_TAB = { "#asset-img-hex": 'design', "#cvb-desc-color-hex": 'component', "#cvb-text-bg-top-raw": 'component', "#ifc-accent-alpha": 'component', "#ifc-accent-hex": 'component', "#msp-fill-hex": 'design' };   // ② 변수 셀렉터 기대 탭(규칙 = 절 이름 · 녹음 5251bb9d3 위) · 없는 셀렉터 = undefined → 빨강

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const SEC = `<div class="section-block" id="sDR" data-section="1" data-name="sDR"><div class="section-hitzone"></div><div class="section-inner" id="innerDR">
  <div id="slotDR"></div></div></div>`;
const raf2 = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const tip = (page) => page.evaluate(() => { const t = window.getHistoryTip(); return [t.pos, t.len]; });
const snap = (page, ids) => page.evaluate((ids) => ids.map((id) => document.getElementById(id)?.outerHTML ?? null), ids);

/* 흐린 칸 줍기 — 지금 보기에서 보이는 것만 · 열쇠 = id 또는 (data-field 조상 + 태그) */
const collect = (page) => page.evaluate(() => {
  const out = [];
  document.querySelectorAll('#panel-right input, #panel-right select, #panel-right textarea').forEach((el) => {
    if (el.disabled) return;
    if (el.tagName === 'INPUT' && !['text', 'number', 'search', ''].includes(el.type)) return;   // color·checkbox·range = 글자 칸 아님
    if (!el.closest('[aria-disabled="true"]')) return;
    if (!el.getClientRects().length) return;
    const f = el.closest('[data-field]');
    const key = el.id ? `#${el.id}` : f ? `#panel-right [data-field="${f.dataset.field}"] ${el.tagName.toLowerCase()}` : null;
    if (key && !out.includes(key)) out.push(key);
  });
  return out;
});
async function sweep(page) {   // 두 보기 다 — Design 먼저(탭 누름이 열린 Stroke 팝오버를 닫음 · 팝오버 칸은 Design 쪽)
  const all = [];
  for (const k of ['design', 'component']) { await rpTab(page, k); await raf2(page); for (const s of await collect(page)) if (!all.some((a) => a.sel === s)) all.push({ sel: s, view: k }); }
  return all;
}
const val = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? e.value : '∅'; }, sel);

/* 한 칸 — 치기·Tab+Space·↑↓·떠남 → 값·바이트·이력 무변 */
async function hammer(page, { sel, view }, ids) {
  await rpTab(page, view); await raf2(page);
  const more = await page.evaluate((s) => { const p = document.querySelector(s)?.closest('.ui-stroke-pop'); return p && p.hidden ? `#${p.id.replace(/-pop$/, '-more')}` : null; }, sel);
  if (more) { await page.locator(more).click(); await expect(page.locator(sel).first(), `[전제] ${sel} 팝오버 다시 엶`).toBeVisible(); }   // 탭을 오가면 팝오버가 닫힘
  const loc = page.locator(sel).first();
  await loc.scrollIntoViewIfNeeded();
  const v0 = await val(page, sel), b0 = await snap(page, ids), h0 = await tip(page);
  const same = async (step) => {
    await raf2(page);
    expect.soft(await val(page, sel), `★${sel} ${step} — 보이는 값 무변`).toBe(v0);
    expect.soft(await snap(page, ids), `★${sel} ${step} — 블럭 바이트(data-*·캔버스) 무변`).toEqual(b0);
    expect.soft(await tip(page), `★${sel} ${step} — 이력 무변`).toEqual(h0);
  };
  await loc.click({ force: true });
  await page.keyboard.type('7a');
  await same('글자 치기');
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab');
  const back = await page.evaluate((s) => document.activeElement === document.querySelector(s), sel);
  if (!back) await loc.focus();   // 앞 칸이 없거나 Tab 순서 밖 = 바로 초점(focusin 은 같은 길)
  await page.keyboard.press('Space');
  await same('Tab+Space');
  await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
  await same('↑↓');
  const box = await loc.boundingBox();
  if (box) { await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.wheel(0, -120); await page.mouse.wheel(0, 240); }
  await same('휠');
  const sw = await page.evaluate((s) => { const f = document.querySelector(s)?.closest('.prop-color-field'); const w = f?.querySelector('.prop-color-swatch'); if (!w) return null; w.id ||= 'dr-sw-probe'; return '#' + w.id; }, sel);
  if (sw) {
    await page.locator(sw).click({ force: true });
    await raf2(page);
    expect.soft(await page.evaluate(() => { const p = document.querySelector('.goya-cp-popover'); return !!p && !p.hidden; }), `★${sel} 견본 누름 — 고르개 안 열림`).toBe(false);
    if (await page.evaluate(() => { const p = document.querySelector('.goya-cp-popover'); return !!p && !p.hidden; })) await page.keyboard.press('Escape');   // 열렸을 때만(바탕 판) — 초점 없는 Escape = 고름 풀림
    await page.evaluate((w) => { const e = document.querySelector(w); if (e?.id === 'dr-sw-probe') e.removeAttribute('id'); }, sw);
    await same('견본 누름');
  }
  await page.evaluate((s) => document.querySelector(s)?.blur(), sel);
  await same('떠남(blur·change)');
}

/* 살아난 뒤 — 이 칸에 치면 값이 바뀐다(readonly 걷힘) */
async function typable(page, sel, what) {
  await rpTabFor(page, sel, RPTF_TAB[sel]); await raf2(page);
  const v0 = await val(page, sel);
  await page.locator(sel).first().click({ force: true });
  await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type('12');
  const r = await page.evaluate((s) => { const e = document.querySelector(s); return { ro: e.readOnly, dimRo: e.dataset.dimRo ?? null, v: e.value }; }, sel);
  expect(r.ro, `★${what} ${sel} — 살아난 칸 readonly 아님`).toBe(false);
  expect(r.dimRo, `★${what} ${sel} — 우리 표식(data-dim-ro) 걷힘`).toBe(null);
  expect(r.v, `★${what} ${sel} — 치면 값 바뀜`).not.toBe(v0);
  await page.evaluate((s) => document.querySelector(s)?.blur(), sel);
}
/* (가) 제자리 살리기 — 칸·조상 aria-disabled 를 걷고(조건이 같은 자리에서 풀린 꼴) 다시 초점 */
const undimInPlace = (page, sel) => page.evaluate((s) => {
  const e = document.querySelector(s); document.activeElement?.blur?.();
  for (let n = e; n; n = n.parentElement) if (n.getAttribute?.('aria-disabled') === 'true') n.removeAttribute('aria-disabled');
  return { ro: e.readOnly, dimRo: e.dataset.dimRo ?? null };
}, sel);

async function boot(page, h = 1200) { await page.setViewportSize({ width: 1500, height: h }); return bootApp(page); }
const fresh = (page) => page.evaluate(async () => {
  window.confirm = () => true;
  const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
  const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); return sec.id;
});

const SCENES = [   // revive = (나) 진짜 길 · inPlace = (가) 제자리 살릴 칸(글 칸만) · keepRo = (다) 앱 readonly 그대로일 칸
  { name: 'S1 인포카드 스탯 꼴 — 강조 hex·알파', ids: ['drB'], want: ['#ifc-accent-hex', '#ifc-accent-alpha'], inPlace: ['#ifc-accent-hex'],
    async make(page) {
      await fresh(page);
      await page.evaluate(() => {
        window.addInfoCardBlock(); const b = [...document.querySelectorAll('#canvas .infocard-block')].pop(); b.id = 'drB';
        window.deselectAll(); window.selectBlock('drB'); window.showInfoCardProperties(b); window.clearHistory?.();
      });
      expect(await page.evaluate(() => document.getElementById('drB').dataset.variant || 'countup'), '[전제] 스탯 꼴').toBe('countup');
    },
    async revive(page) {   // (나) 꼴 = 가격 → 패널 다시 그림 → 강조 칸 산다
      await rpTabFor(page, '#ifc-variant', 'component'); await page.selectOption('#ifc-variant', 'price');
      await page.waitForFunction(() => document.getElementById('ifc-variant')?.value === 'price' && !document.getElementById('ifc-accent-hex')?.closest('[aria-disabled="true"]'));
      return ['#ifc-accent-hex', '#ifc-accent-alpha'];
    } },
  { name: 'S2 카드 라벨 아래 — 상단 라벨 배경', ids: ['drB'], want: ['#cvb-text-bg-top-raw'], inPlace: ['#cvb-text-bg-top-raw'],
    async make(page) { await cardScene(page, {}); expect(await page.evaluate(() => document.getElementById('drB').dataset.labelPos), '[전제] 위+아래 아님').not.toBe('both'); },
    async revive(page) {   // (나) 라벨 위+아래 → 상단 라벨 배경 산다
      await rpTabFor(page, '#cvb-label-pos-group [data-pos="both"]', 'design'); await page.locator('#cvb-label-pos-group [data-pos="both"]').click();
      await page.waitForFunction(() => document.getElementById('drB').dataset.labelPos === 'both' && !document.getElementById('cvb-text-bg-top-raw')?.closest('[aria-disabled="true"]'));
      return ['#cvb-text-bg-top-raw'];
    } },
  { name: 'S3 카드 설명 없음 — 설명 색', ids: ['drB'], want: ['#cvb-desc-color-hex'], inPlace: ['#cvb-desc-color-hex'],
    async make(page) { await cardScene(page, { cards: [{ title: '제목', desc: '' }] }); expect(await page.evaluate(() => !document.querySelector('#drB .cvb-card-desc')), '[전제] 설명 요소 없음').toBe(true); } },
  { name: 'S4 여러 고름 그라데이션 섞임 — 섞인 칠 hex·알파', ids: null, want: ['#msp-fill-hex', '#msp-fill-alpha'], inPlace: ['#msp-fill-hex'],
    async make(page, sc) {
      await fresh(page);
      sc.ids = await page.evaluate(async () => {
        const sec = [...document.querySelectorAll('#canvas .section-block')].pop(), out = [];
        for (const mk of ['addFrameBlock', 'addFrameBlock', 'addAssetBlock']) { window.deselectAll(); window.selectSection(sec); const before = new Set(sec.querySelectorAll('.frame-block:not([data-text-frame]), .asset-block')); await window[mk]();
          out.push([...sec.querySelectorAll('.frame-block:not([data-text-frame]), .asset-block')].find((x) => !before.has(x)).id); }
        document.getElementById(out[0]).dataset.bg = 'linear-gradient(90deg, #ff0000, #0000ff)';
        window.deselectAll(); out.forEach((id) => document.getElementById(id).classList.add('selected')); window.showFlowMultiSelPanel(); window.clearHistory?.();
        return out;
      });
      expect(await page.evaluate(() => document.querySelector('#panel-right .prop-section[data-sec="fill"] .prop-color-field')?.getAttribute('aria-disabled')), '[전제] 그라데이션 섞임 = 색 칸 흐림').toBe('true');
    } },
  { name: 'S5 그림 든 에셋 + 테두리 — 그림 칠 hex · 위치 · 팝오버 수치(이미 가드 = 짝 초록)', ids: ['drB'], want: ['#asset-img-hex', '#asset-stroke-align', '#panel-right [data-field="stroke-miter"] input'], keepRo: ['#asset-img-hex'],
    async make(page) {
      await fresh(page);
      await page.evaluate(async (png) => {
        const sec = [...document.querySelectorAll('#canvas .section-block')].pop();
        await window.addAssetBlock('standard'); const b = [...sec.querySelectorAll('.asset-block')].pop(); b.id = 'drB';
        window.setAssetImageFromSrc(b, png);
        window.deselectAll(); window.selectBlock('drB'); window.showAssetProperties(b);
      }, PNG);
      await page.waitForFunction(() => !!document.getElementById('asset-img-hex'));
      await rpTab(page, 'design');
      await page.evaluate(() => { const on = document.getElementById('asset-stroke-on'); if (on && !on.checked) { on.checked = true; on.dispatchEvent(new Event('change', { bubbles: true })); } });   // ＋ 가 접힘(fold)으로 숨을 수 있음 = 사건 직접
      await expect(page.locator('#asset-stroke-align'), '[전제] 테두리 몸 보임').toBeVisible();
      await page.locator('#asset-stroke-more').click(); await expect(page.locator('#asset-stroke-pop')).toBeVisible();
      await page.evaluate(() => window.clearHistory?.());
    } },
];

async function cardScene(page, o) {
  await page.evaluate(([sec, o]) => {
    window.confirm = () => true;
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    c.insertAdjacentHTML('beforeend', sec);
    const made = window.makeCanvasBlock({ cardMode: 'simple', ...o }); made.block.id = 'drB';
    document.getElementById('slotDR').replaceWith(made.row);
    window.rebindAll?.(); window.deselectAll?.(); window.renderCanvas(made.block);
    window.showSimpleCardProperties(made.block); window.clearHistory?.();
  }, [SEC, o]);
  await page.waitForFunction(() => !!document.getElementById('cvb-desc-color-hex'));
}

for (const sc of SCENES) {
  test(sc.name, async ({ page }) => {
    const errs = await boot(page);
    await sc.make(page, sc);
    const found = await sweep(page);
    const sels = found.map((f) => f.sel);
    expect(sels, `★기대 칸 ⊆ 주운 흐린 칸 (주움: ${sels.join(' , ')})`).toEqual(expect.arrayContaining(sc.want));
    for (const f of found) await hammer(page, f, sc.ids);
    for (const s of sc.keepRo || []) {   // (다) 앱이 건 readonly 는 흐림을 걷어도 그대로
      await rpTabFor(page, s, RPTF_TAB[s]); await undimInPlace(page, s);
      await page.locator(s).first().click({ force: true });
      expect(await page.evaluate((s) => document.querySelector(s).readOnly, s), `★${s} 앱 readonly 그대로(우리가 건 것만 걷음)`).toBe(true);
    }
    for (const s of sc.inPlace || []) {   // (가) 제자리 — 치기 전 초점으로 우리 표식이 걸렸던 칸
      await rpTabFor(page, s, RPTF_TAB[s]);
      const r = await undimInPlace(page, s);
      expect.soft(r, `[전제] ${s} 흐릴 때 우리 표식(readonly + data-dim-ro) 걸렸음`).toEqual({ ro: true, dimRo: '1' });
      await typable(page, s, '(가) 제자리 살림');
    }
    if (sc.revive) {   // (나) 진짜 길 — 장면 다시 만들고(흐린 칸에 초점 한 번) 조건 안으로
      await sc.make(page, sc);
      for (const s of sc.want) { await rpTabFor(page, s, RPTF_TAB[s]); await page.locator(s).first().click({ force: true }); }
      for (const s of await sc.revive(page)) await typable(page, s, '(나) 조건 안');
    }
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
