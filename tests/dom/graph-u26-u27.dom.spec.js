/* graph-u26-u27.dom.spec.js — E99 U26(손대기 전 그래프: 패널 두께 = 실제 막대 두께) · E103 U27(「카테고리 …」 라벨 안 잘림)
 *
 * 머리표(지디 규율 — «옛 판에서도 초록이면 무엇을 재나»):
 *   [새 것]   772ccadc 에서 빨강이어야 한다 — 고친 것을 잰다.
 *   [회귀 지킴] 772ccadc 에서도 초록 — 고치며 깨뜨리지 않았나를 잰다.
 *   [전제]    재기 위한 조건이 섰나(키 없음 · 패널 열림 · 선택됨).
 * 하네스 = bootApp(앱 통째 · 진짜 마우스 clickAt — 누르기 직전 맞힌 요소 단언). 값 = offsetWidth/Height · scrollWidth/clientWidth.
 * 원인(U26 «code-read»): 패널 prop-graph.js 는 키 없으면 24, 세로·비교 렌더(drag-utils.js _barVSettings)는 키 없으면 폭을 안 걸어 칸 전폭.
 *   고침 = 기본값 «한 자리» GRAPH_LIMITS.BAR_THICKNESS_DEFAULT 를 패널·렌더 셋이 읽는다.
 */
const { test, expect } = require('@playwright/test');
const { rpTab } = require('./_comp-tab.js');
const { bootApp } = require('./_root-harness.js');
const { clickAt } = require('./_click-at.js');

async function setup(page, chartType) {
  await page.setViewportSize({ width: 1600, height: 1200 });
  const errs = await bootApp(page);
  const id = await page.evaluate((ct) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" id="sG" data-section="1"><div class="section-hitzone"></div><div class="section-inner"><div class="gap-block" data-type="gap" style="height:40px"></div></div></div>');
    window.rebindAll?.(); window.deselectAll?.(); window.applyZoom?.(100);
    const sec = document.getElementById('sG'); sec.classList.add('selected');
    const before = new Set([...document.querySelectorAll('.graph-block')].map(b => b.id));
    window.addGraphBlock({ chartType: ct });
    const nb = [...document.querySelectorAll('.graph-block')].find(b => !before.has(b.id));
    window.deselectAll?.();
    if (nb) nb.scrollIntoView({ block: 'center' });
    return nb ? nb.id : null;
  }, chartType);
  expect(id, `[전제] ${chartType} 그래프가 생겼다`).toBeTruthy();
  await page.waitForTimeout(200);
  // 진짜 클릭으로 고른다(누르기 직전 맞힌 요소 = 그 그래프)
  const p = await page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left + 12, r.top + 12]; }, id);
  await clickAt(page, p[0], p[1], { sel: `.graph-block` }, { label: chartType });
  await expect.poll(() => page.evaluate((id) => document.getElementById(id).classList.contains('selected') && !!document.getElementById('grb-bar-thickness-number'), id),
    { timeout: 3000, message: `[전제] ${chartType} 선택 + 패널 두께 칸이 열렸다` }).toBe(true);
  return { errs, id };
}

const measure = (page, id) => page.evaluate((id) => {
  const b = document.getElementById(id);
  const ct = b.dataset.chartType;
  const keys = { barThickness: b.dataset.barThickness ?? null, vBarThickness: b.dataset.vBarThickness ?? null };
  const panel = Number(document.getElementById('grb-bar-thickness-number').value);
  let actual = null;
  if (ct === 'bar-h') { const t = b.querySelector('.grb-bar-h-track'); actual = t ? t.offsetHeight : null; }
  else { const fills = [...b.querySelectorAll('.grb-bar-fill')]; actual = fills.length ? Math.max(...fills.map(f => f.offsetWidth)) : null; }
  const labels = [...document.querySelectorAll('.prop-label, .ui-check-label, .prop-std .lb, .prop-std .toplab')].filter(l => /categor/i.test(l.textContent) && l.getBoundingClientRect().width > 0)   /* ★2026-11-24 기대 바뀜 — 「카테고리 표시」 = 체크 부품(.ui-check-label) · 열차 전수 빨강 · 잘림 단언 그대로 · 줄 수 무변(census 명부 줄 번호) */
    .map(l => ({ text: l.textContent.trim(), sw: l.scrollWidth, cw: l.clientWidth }));   /* ★기대 바뀜(0.9.17 쌓인 빨 ② · bp3-fail-f7 1b68f595) — 글 = 카탈로그 영어(labels.js lbl-category-color «Category color» · lbl-show-categories «Show categories» · 앱 323d31ae4) · 켬 줄 라벨 = 표준 틀 .lb/.toplab(editor-props.css:1610 말줄임 칸 · asm.js:375) */
  return { ct, keys, panel, actual, labels };
}, id);

for (const ct of ['bar-v', 'bar-pair', 'bar-h']) {
  const tag = ct === 'bar-h' ? '회귀 지킴' : '새 것';
  test(`U26 [${tag}] ${ct} 손대기 전 — 패널 두께 = 실제 막대 두께`, async ({ page }) => {
    const { errs, id } = await setup(page, ct);
    const m = await measure(page, id);
    expect(m.keys, `[전제] 두께 키 없음(손대기 전) ${JSON.stringify(m)}`).toEqual({ barThickness: null, vBarThickness: null });
    expect(m.actual, `[전제] 막대를 찾았다 ${JSON.stringify(m)}`).not.toBeNull();
    // ⒜ 값(지디 2026-10-05 «전부 24») — 24 를 «글자로» 박는다: 상수 GRAPH_LIMITS.BAR_THICKNESS_DEFAULT 를 바꾸면(양성대조) 상수를 읽는 소비처가 여기서 빨강.
    //   soft = 패널·실제 «둘 다» 이름으로 찍히게(첫 실패에서 멈추지 않게) — 소비처별 빨강 명부용.
    expect.soft(m.panel, `[⒜ 값 · 소비처=패널] 패널 = 24 (${ct})`).toBe(24);
    expect.soft(m.actual, `[⒜ 값 · 소비처=렌더 ${ct}] 실제 = 24 (${ct})`).toBe(24);
    expect(Math.abs(m.actual - m.panel), `★패널 ${m.panel} vs 실제 ${m.actual}px (${ct})`).toBeLessThanOrEqual(1);
    expect(errs).toEqual([]);
  });

  test(`U27 [새 것] ${ct} — 「카테고리 색상」·「카테고리 표시」 라벨이 안 잘린다`, async ({ page }) => {
    const { errs, id } = await setup(page, ct);
    /* ★기대 바뀜(0.9.17 쌓인 빨 ②) — 두 줄이 탭을 나눠 섬(카탈로그 section-component-32 grb-show-xlabel = Component · section-selection text-color by[32] «@lbl-category-color» = Design Selection Colors) → 두 탭에서 재 합침 · 잘림 단언 그대로 */
    const seen = new Map();
    for (const k of ['component', 'design']) { await rpTab(page, k); for (const l of (await measure(page, id)).labels) if (!seen.has(l.text)) seen.set(l.text, l); }
    const labels = [...seen.values()];
    expect(labels.map(l => l.text).sort(), `[전제] 두 라벨이 보인다 ${JSON.stringify(labels)}`).toEqual(['Category color', 'Show categories']);
    for (const l of labels) expect(l.sw, `★「${l.text}」 scrollWidth ${l.sw} ≤ clientWidth ${l.cw} (${ct})`).toBeLessThanOrEqual(l.cw);
    expect(errs).toEqual([]);
  });
}

/* ★켬 갈래 갈음 단언 한 벌(0.9.17 쌓인 빨 ② · 지디 판) — 표준 틀 패널: 줄 라벨 = .lb/.toplab 안 span.labtxt(asm.js:375 · .prop-label 아님) → 56px .prop-label 잣대 대신:
     [전제] 표준 라벨 칸 > 0 · ① 뜻: .prop-std 안 .prop-label--auto 0(그 두 라벨만 특별 넓힘 = 옛 56px 잣대의 뜻) · ② 같은 절 줄 위 전폭(.toplab 1/7 · editor-props.css:1627) 묶음 ≥ 1 이면 폭 차 ≤ 1(offsetWidth) / 0 이면 ② 만 [measure](지디 허락)
     ③ 모든 라벨 칸 글 안 잘림 · 보이는 탭마다 잼(탭 없거나 흐리면 그 보기 하나)
     ★털어놓음(결과 본 뒤 잣대 바꿈) — 짝 빨(design|fill 짧은 꼴 Bar color 57 ↔ Grid line color 68) 보고 짧은 꼴(.lb · .toplab span 2 = 줄마다 제 그리드 minmax(min-content, 1fr) :1629 설계)을 ② 에서 뺌 ·
       짝 빨(섹션 «[전제] 섹션 패널에 라벨이 있다 0» · 1c8dfa362) 보고 섹션 쪽도 같은 한 벌로 */
async function stdLabelCheck(page, where) {
  const cells = [], auto = [], views = new Set();
  for (const k of ['design', 'component']) {
    await rpTab(page, k);
    const v = await page.evaluate(() => document.querySelector('#panel-right .panel-body')?.getAttribute('data-rp-view') || 'one');
    if (views.has(v)) continue; views.add(v);
    auto.push(...await page.evaluate(() => [...document.querySelectorAll('#panel-right .prop-std .prop-label--auto')].map((e) => e.textContent.trim())));
    cells.push(...await page.evaluate((v) => [...document.querySelectorAll('#panel-right .prop-std .lb, #panel-right .prop-std .toplab')].filter((e) => e.offsetWidth > 0).map((e) => {
      const s = e.closest('.prop-section[data-sec]');
      return { tab: v, sec: s ? (s.dataset.secState || s.dataset.sec) : '?', form: e.matches('.toplab.labonly') ? 'labonly' : e.matches('.toplab[style*="1 / 7"]') ? 'top' : 'short',   /* 지디 판(f8 가름 · 짝 보고 고침 U26T3 Padding 40 ↔ 183): 전폭 = .toplab[style*="1 / 7"] 만 · labonly(칸 없는 줄묶음 머리 asm.js:379) = 묶음 밖 · 안 잘림만 · span 1·2 = 짧은 꼴 */ t: e.textContent.trim(), w: e.offsetWidth, sw: e.scrollWidth, cw: e.clientWidth };
    }), v));
  }
  expect(cells.length, `[전제] 켬 ${where} 패널에 표준 라벨 칸이 있다`).toBeGreaterThan(0);
  expect([...new Set(auto)], `★① 켬 ${where} .prop-std 안 .prop-label--auto 0`).toEqual([]);
  const groups = Object.values(cells.filter((c) => c.form === 'top').reduce((a, c) => ((a[`${c.tab}|${c.sec}`] ||= []).push(c), a), {})).filter((x) => x.length > 1);
  if (!groups.length) test.info().annotations.push({ type: 'measure', description: `${where} ② 전폭 묶음 0(이 장면) — 전폭 라벨 칸 ${JSON.stringify(cells.filter((c) => c.form === 'top').map((c) => [c.tab, c.sec, c.t, c.w]))} · 지디 허락 [measure] 내림 · ①·③ 단언 그대로` });
  for (const gr of groups) expect(Math.max(...gr.map((c) => c.w)) - Math.min(...gr.map((c) => c.w)), `★② ${where} 같은 절 전폭 라벨 칸 폭 같음 ${gr[0].tab}|${gr[0].sec} (전폭 묶음 ${groups.length}) ${JSON.stringify(gr.map((c) => [c.t, c.w]))}`).toBeLessThanOrEqual(1);
  for (const c of cells) expect(c.sw, `★③ ${where}「${c.t}」(${c.sec}) 라벨 칸 scrollWidth ${c.sw} ≤ clientWidth ${c.cw}`).toBeLessThanOrEqual(c.cw);
  await rpTab(page, 'design');
}
/* 옛 판(끔 · .prop-label 남은 판) 잴 것 — 56px 그대로 */
const plainLabels = (page, skipCat) => page.evaluate((skipCat) => [...document.querySelectorAll('.prop-label')].filter(l => l.offsetWidth > 0 && !(skipCat && /categor|카테고리/i.test(l.textContent)) && !l.classList.contains('prop-label--auto') && !l.classList.contains('prop-label--narrow') && !l.style.width).map(l => ({ t: l.textContent.trim(), w: l.offsetWidth })), skipCat);
const isStd = (page) => page.evaluate(() => !!document.querySelector('#panel-right .prop-std'));

/* [회귀 지킴] 넓힌 것은 «그 두 라벨»뿐 — 같은 패널의 다른 라벨과 다른 패널(섹션)의 .prop-label 은 여전히 56px(켬 표준 틀 = 위 한 벌) */
test('U27 [회귀 지킴] 다른 라벨 · 다른 패널의 .prop-label 폭은 56px 그대로', async ({ page }) => {
  const { errs } = await setup(page, 'bar-v');
  const g = await plainLabels(page, true);
  if (await isStd(page) && !g.length) await stdLabelCheck(page, '그래프');
  else {
    expect(g.length, '[전제] 그래프 패널에 다른 라벨이 있다').toBeGreaterThan(0);
    expect(g.filter(x => x.w !== 56), `그래프 패널 다른 라벨 폭 ${JSON.stringify(g.filter(x => x.w !== 56))}`).toEqual([]);
  }
  await page.evaluate(async () => { window.deselectAll?.(); const s = document.getElementById('sG'); s.classList.add('selected'); await window.showSectionProperties(s); });
  await page.waitForTimeout(300);
  const sec = await plainLabels(page, false);
  if (await isStd(page) && !sec.length) await stdLabelCheck(page, '섹션');
  else {
    expect(sec.length, '[전제] 섹션 패널에 라벨이 있다').toBeGreaterThan(0);
    expect(sec.filter(x => x.w !== 56), `섹션 패널 라벨 폭 ${JSON.stringify(sec.filter(x => x.w !== 56))}`).toEqual([]);
  }
  expect(errs).toEqual([]);
});
