/* text-bullet-per-line.dom.spec.js — 374 TEXT-BULLET-PER-LINE-01 (현빈 12173 · 261203)
 *   원문 ⑤: «일반텍스트 블럭에서 불렛을 적용하면 불릿이 하나만 들어가는데 같은 내용을 애플 노트앱에서 넣고 불릿효과를 주면
 *            적절하게 잘 분배되는데 우리도 불릿이 여러개로 노트앱처럼 되게 해줘.»
 *   재현(격리 실앱 · 복사본 proj_1796105305117 · 판 331d195dc): 세 줄 글(<br> · Enter=<div>) → Bullet = li 1개 «사과 한 개바나나 두 개체리 세 개»
 *     (줄이 붙어 한 항목) · 다시 Body = 붙은 글 그대로(원래 줄 잃음).
 *   두 뜻 판정: ⑴ 줄(Enter·줄바꿈) = 애플 노트의 문단 → 줄마다 불릿 ← 고침
 *              ⑵ 자동 줄바꿈(한 문단이 상자 폭에서 접힘) = 노트도 불릿 하나 → 그대로(P4 지킴)
 *   양성대조: 옛 판(GD1001_ROOT=331d195dc 사본)에서 P1·P2·P3·P5 빨강 · P4 초록이어야 한다. */
const { test, expect } = require('@playwright/test');
const { bootApp, settledRect } = require('./_root-harness.js');
const { rpTabFor } = require('./_comp-tab.js');
/* ★기대 바뀜(f6 켬 · MISSING-⑥:138 «notab → component» · 13590): 타입 띠 #type-section = sec('kind') = Component 탭 — 누르기 전 그 탭으로(rpTabFor) */

const LINES = ['사과 한 개', '바나나 두 개', '체리 세 개'];
const FORMS = {
  br: LINES.join('<br>'),                                              // ⇧Enter·붙여넣기 꼴
  div: LINES[0] + LINES.slice(1).map(s => `<div>${s}</div>`).join(''),  // 크롬 contenteditable Enter 꼴
};

async function scene(page) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach(s => s.remove());
    c.insertAdjacentHTML('beforeend', `<div class="section-block" id="bS" data-section="1"><div class="section-hitzone"></div><div class="section-inner">
      <div class="gap-block" data-type="gap" style="height:40px"></div><div class="row" id="bR" data-layout="stack"></div><div class="gap-block" data-type="gap" style="height:200px"></div></div></div>`);
    document.getElementById('bS').classList.add('selected');
    window.addTextBlock('body');
  });
  await page.waitForFunction(() => !!document.querySelector('#bS .text-block .tb-body'));
  return errs;
}
/** 본문 글을 넣고(html 또는 pre-wrap 글) 블럭을 골라 패널을 띄운다. */
async function fillAndOpen(page, { html, text }) {
  await page.evaluate(({ html, text }) => {
    const el = document.querySelector('#bS .text-block .tb-body');
    if (text != null) { el.style.whiteSpace = 'pre-wrap'; el.textContent = text; } else el.innerHTML = html;
    delete el.dataset.isPlaceholder; delete el.dataset.blank;
  }, { html, text });
  /* 같은 자리(왼쪽 위 +10,+8) · 배율 맞추기가 멈춘 뒤에 잰다 — 먼저 재면 srv 부하에서 빗나가 패널이 안 떴다(P2·P3·P5 30s · ×4 2/20) */
  const r = await settledRect(page, '#bS .text-block .tb-body');
  await page.mouse.click(r.left + 10, r.top + 8);
  await rpTabFor(page, '#type-section [data-cls="tb-bullet"]', 'component');
  await page.waitForSelector('#type-section [data-cls="tb-bullet"]');
}
async function toType(page, cls) {
  await rpTabFor(page, `#type-section [data-cls="${cls}"]`, 'component');
  await page.click(`#type-section [data-cls="${cls}"]`);
  await page.waitForFunction((cls) => !!document.querySelector(`#bS .text-block .${cls}`), cls);
}
const items = (page) => page.evaluate(() => [...document.querySelectorAll('#bS ul.tb-bullet > li')].map(li => li.textContent));
const bodyLines = (page) => page.evaluate(() => document.querySelector('#bS .text-block .tb-body').innerText.split('\n'));

for (const [k, n] of [['br', 'P1'], ['div', 'P2']]) {
  test(`${n} 줄(${k} 꼴) 세 개 → Bullet = 줄마다 불릿 셋 · 끄면 원래 세 줄`, async ({ page }) => {
    expect(await scene(page)).toEqual([]);
    await fillAndOpen(page, { html: FORMS[k] });
    expect(await bodyLines(page), '[전제] 본문이 세 줄로 보인다').toEqual(LINES);
    await toType(page, 'tb-bullet');
    expect(await items(page), '★불릿이 줄마다 하나가 아니다').toEqual(LINES);
    await toType(page, 'tb-body');
    expect(await bodyLines(page), '★불릿을 끄니 원래 줄이 아니다').toEqual(LINES);
  });
}

test('P3 pre-wrap 글 속 줄바꿈(\\n · 가운데 빈 줄 포함) → 줄마다 불릿 · 끄면 그대로', async ({ page }) => {
  expect(await scene(page)).toEqual([]);
  const text = ['하나', '', '셋'].join('\n');
  await fillAndOpen(page, { text });
  await toType(page, 'tb-bullet');
  expect(await items(page), '★\\n 줄이 불릿으로 안 나뉜다(가운데 빈 줄도 한 줄)').toEqual(['하나', '', '셋']);
  /* 빈 줄 항목 높이 = 옆 항목(글 있는 줄)과 견줌 · 레이아웃 px(offsetHeight) — 화면 px 를 상수와 견주면 배율에 흔들린다(dom-screen-px-census Z3) */
  expect(await page.evaluate(() => { const li = document.querySelectorAll('#bS ul.tb-bullet > li'); return li[1].offsetHeight / li[0].offsetHeight; }),
    '★빈 줄 항목이 높이 0 으로 접혔다(옆 줄 대비)').toBeGreaterThan(0.5);
  await toType(page, 'tb-body');
  expect(await page.evaluate(() => document.querySelector('#bS .text-block .tb-body').textContent), '★끄니 원래 글이 아니다').toBe(text);
});

test('P4 [지킴 · 두 뜻 ⑵] 줄바꿈 없는 긴 한 문단(상자에서 여러 줄로 접힘) = 불릿 하나(애플 노트와 같음)', async ({ page }) => {
  expect(await scene(page)).toEqual([]);
  const para = 'Lorem ipsum pariatur nostrud eiusmod reprehenderit. Consequat ipsum aliquip do aliqua laboris velit duis veniam ad. Officia sit veniam exercitation aliquip ullamco, minim ad cupidatat et dolore.';
  await fillAndOpen(page, { html: para });
  const vis = await page.evaluate(() => { const el = document.querySelector('#bS .text-block .tb-body'); return el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight); });
  expect(vis, '[전제] 한 문단이 화면에서 두 줄 이상으로 접혔다').toBeGreaterThan(1.5);
  await toType(page, 'tb-bullet');
  expect(await items(page), '★자동 줄바꿈까지 불릿으로 쪼갰다').toEqual([para]);
  await toType(page, 'tb-body');
  expect(await bodyLines(page)).toEqual([para]);
});

test('P5 줄마다 불릿 → 저장·다시 열기 뒤 그대로 · Figma JSON 글도 줄마다', async ({ page }) => {
  expect(await scene(page)).toEqual([]);
  await fillAndOpen(page, { html: FORMS.br });
  await toType(page, 'tb-bullet');
  const figma = () => page.evaluate(() => {
    window.flushCurrentPage?.();
    const id = document.querySelector('#bS ul.tb-bullet').closest('.text-block').id;
    let hit = null;
    JSON.stringify(window.buildFigmaExportJSON(null), (k, v) => { if (v && v.id === id) hit = v; return v; });
    return hit ? (hit.texts || []).map(t => t.t) : null;
  });
  expect(await figma(), '★Figma JSON 글이 줄마다가 아니다').toEqual([LINES.join('\n')]);
  const snap = await page.evaluate(() => window.serializeProject());
  await bootApp(page);
  await page.evaluate((d) => window.applyProjectData(d), JSON.parse(snap));
  await page.waitForFunction(() => !!document.querySelector('ul.tb-bullet > li'));
  expect(await page.evaluate(() => [...document.querySelectorAll('ul.tb-bullet > li')].map(li => li.textContent)),
    '★저장·다시 열기 뒤 불릿 줄이 달라졌다').toEqual(LINES);
});

/* 374 2차(미카사 75판 C4 · 지디 판정 «고침 GO»): 빈 줄도 <li><br></li> 라 점이 찍혔다.
 *   애플 메모(srv 실측 · ~/.gd-work/evidence/notes-374-empty-line-no-bullet.png) = 빈 줄은 «목록 밖 빈 줄» = 점 없음 · 높이 그대로.
 *   겉 = 빈 줄 점 0 · 높이 같음 · 다시 끄면 원래 글 · 저장·다시 열기·Figma JSON 같은 결 · 숫자 목록도 빈 줄은 번호를 안 먹는다. */
test('P6 가운데 빈 줄 = 점 없음(애플 메모) · 높이 같음 · 끄면 원래 글 · 저장·다시 열기·Figma 같은 결', async ({ page }) => {
  expect(await scene(page)).toEqual([]);
  const text = ['사과', '배', '', '포도'].join('\n');
  await fillAndOpen(page, { text });
  await toType(page, 'tb-bullet');
  const marks = () => page.evaluate(() => [...document.querySelectorAll('#bS ul.tb-bullet > li')].map(li => {
    const ms = getComputedStyle(li, '::marker'); return [li.textContent, getComputedStyle(li).listStyleType !== 'none' && ms.content !== 'none' && ms.content !== '""'];
  }));
  expect(await marks(), '★빈 줄에 점이 찍힌다').toEqual([['사과', true], ['배', true], ['', false], ['포도', true]]);
  expect(await page.evaluate(() => { const li = document.querySelectorAll('#bS ul.tb-bullet > li'); return li[2].offsetHeight / li[1].offsetHeight; }),
    '★빈 줄 높이가 옆 줄과 다르다').toBeCloseTo(1, 1);
  /* 숫자 목록: 빈 줄 뒤 «포도» = 3.(빈 줄이 번호를 먹으면 4.) — ::marker 글자는 못 읽어 빈 줄 li 의 카운터 증가분으로 잰다 */
  expect(await page.evaluate(() => getComputedStyle(document.querySelectorAll('#bS ul.tb-bullet > li')[2]).counterIncrement),
    '★빈 줄이 숫자 목록 번호를 먹는다').toMatch(/list-item 0/);
  const figma = await page.evaluate(() => {
    window.flushCurrentPage?.();
    const id = document.querySelector('#bS ul.tb-bullet').closest('.text-block').id;
    let hit = null;
    JSON.stringify(window.buildFigmaExportJSON(null), (k, v) => { if (v && v.id === id) hit = v; return v; });
    return hit ? (hit.texts || []).map(t => t.t) : null;
  });
  expect(figma, '★Figma JSON 글이 줄마다(빈 줄 포함)가 아니다').toEqual([text]);
  const snap = await page.evaluate(() => window.serializeProject());
  await bootApp(page);
  await page.evaluate((d) => window.applyProjectData(d), JSON.parse(snap));
  await page.waitForFunction(() => !!document.querySelector('ul.tb-bullet > li'));
  expect(await page.evaluate(() => [...document.querySelectorAll('ul.tb-bullet > li')].map(li => [li.textContent, getComputedStyle(li).listStyleType !== 'none'])),
    '★저장·다시 열기 뒤 빈 줄 점이 달라졌다').toEqual([['사과', true], ['배', true], ['', false], ['포도', true]]);
  const u = await settledRect(page, 'ul.tb-bullet');
  await page.mouse.click(u.left + 30, u.top + 8);
  await rpTabFor(page, '#type-section [data-cls="tb-body"]', 'component');
  await page.waitForSelector('#type-section [data-cls="tb-body"]');
  await page.click('#type-section [data-cls="tb-body"]');
  await page.waitForFunction(() => !document.querySelector('ul.tb-bullet'));
  expect(await page.evaluate(() => document.querySelector('.text-block .tb-body').textContent), '★끄니 원래 글이 아니다').toBe(text);
});
