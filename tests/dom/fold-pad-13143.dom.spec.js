/* fold-pad-13143.dom.spec.js — 접힌 절 높이 한 꼴(현빈 13143 · 탑 짝 빨강 · 고칠 손 = pos 차례 6)
 *   지금(9392 C4): 접힌 절 두 꼴 = Position·GIF h54(pb16) / Stroke·Effects·Templates h38(pb0) — pos 원인 = wireFolds(_helpers.js:552) body hidden × ⑰(editor-props.css:75) 자식 기준
 *   기대(claude-tg 8910 실측 · 지디 12821 8910 기준):
 *     F1 몸 있는 절이 접힘 = padding-bottom 8(Position · GIF · Template · Export · Layout 묶음 겉 다 같게) — 잼 기준 = .prop-sec-head rect + padding-bottom(절 상자 높이·구분선 border-top 셈 밖 · 탑 13143)
 *     F2 몸 비어 머리만인 절(Stroke 끔 · Effects 0) = padding-bottom 0
 *     F3 [지킴] 펼친 절(몸 있음) = padding-bottom 16 그대로
 *     F4 절 머리(.prop-sec-head rect) = 37(8910 표준 · 지디 12821)
 *   표본 = 01 글(H1) · 28 프레임 · 14 에셋 · 75 페이지(Export) — 처음 상태 + Layout 묶음 겉·GIF 접어 본 상태 · «몸 있음» = 토글이 펴면 보일 자식이 있다(Template·Export = 제 토글이 여닫는 폼 · 탑 13143 덧)
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const PB_FOLD = 8, PB_EMPTY = 0, PB_OPEN = 16, HEAD = 37;   // claude-tg 8910 실측(탑 13143 확정) — 계측 대상과 다른 경로로 손으로 박음
const SAMPLES = [['01', "addTextBlock('h1')", 'text-block', 'showTextProperties'], ['28', 'addFrameBlock()', 'frame-block', 'showFrameProperties'], ['14', "addAssetBlock('standard')", 'asset-block', 'showAssetProperties'], ['75', 'PAGE', '', 'showPageProperties'], ['70', 'SECTION', '', 'showSectionProperties']];   // ★덧 70 섹션(탑 · 미카사 124 ⓐ · 13143) — Export 접힘(#sec-export-toggle)

/** Design 에 보이는 틀 절 + Layout 묶음 겉 — 접힘·몸 있음·padding-bottom·머리·높이 */
const read = (page) => page.evaluate(() => {
  const P = document.querySelector('#panel-right .panel-body');
  const vis = (e) => e.checkVisibility();
  const shown = (e) => !e.hidden && getComputedStyle(e).display !== 'none';
  return [...P.querySelectorAll(':scope > .prop-section[data-sec], :scope > .prop-sec-group')].filter(vis).map((s) => {
    const head = s.querySelector(':scope > .prop-sec-head'), body = s.querySelector(':scope > .prop-sec-body'), cs = getComputedStyle(s);
    const tg = head?.querySelector(`[data-fold-for="${s.id}"], #blk-tpl-toggle, #ss-tpl-toggle, #sec-tpl-toggle, #page-export-toggle, #sec-export-toggle`);   // 제 토글 명부 = editor-props.css:80 13143 규칙과 같은 다섯   // 그 절 제 여닫이만(머리 끝 다른 메뉴 aria-expanded 는 셈 밖)
    const key = s.dataset.sec || 'layout-group';
    const own = tg && (tg.id === 'blk-tpl-toggle' || tg.id === 'page-export-toggle' || tg.id === 'sec-export-toggle' || tg.id === 'sec-tpl-toggle' || tg.id === 'ss-tpl-toggle' || tg.hasAttribute('aria-controls'));   // 제 토글이 폼을 여닫는 절(Template · Export)
    const hasBody = own ? true : key === 'layout-group' ? !!s.querySelector(':scope .prop-section[data-sec]') : !!body && [...body.children].some(shown);   // 몸 hidden 은 접힘 표 — 자식 기준으로 «펴면 보일 것» · Layout 묶음 = 속 절
    return { id: s.id, key, folded: tg ? tg.getAttribute('aria-expanded') === 'false' : false, hasBody,
      pb: parseFloat(cs.paddingBottom), head: head ? Math.round(head.getBoundingClientRect().height * 10) / 10 : null,   // 머리 = .prop-sec-head rect(탑 13143 잼 기준 · 절 사이 구분선 border-top = 셈 밖)
      h: Math.round(s.getBoundingClientRect().height * 10) / 10, bd: parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth) };
  });
});

async function open(page, [nn, add, cls, show]) {
  if (add === 'PAGE') { await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection(); window.deselectAll(); window.showPageProperties(); });
    await page.waitForFunction(() => !!document.getElementById('page-export-toggle')); await raf(page); return; }
  if (add === 'SECTION') { await page.evaluate(async () => { const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection(); window.deselectAll(); window.selectSection(sec); });
    await page.waitForFunction(() => !!document.getElementById('sec-export-toggle')); await raf(page); return; }
  await page.evaluate(async ([add, cls, show]) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); await window.addSection();
    const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); (0, eval)(add);
    const b = [...sec.querySelectorAll('.' + cls)].pop(); window.deselectAll(); window.selectBlock(b.id);
    if (!document.querySelector('#panel-right .prop-panel-tabs')) window[show]?.(b);
  }, [add, cls, show]);
  await page.waitForFunction(() => !!document.querySelector('#panel-right .prop-panel-tabs')); await raf(page);
}
/** Layout 묶음 겉 · GIF 를 접는다(공용 접기 토글 · 펼쳐 있으면) */
const foldMore = (page) => page.evaluate(() => {
  for (const s of document.querySelectorAll('#panel-right .panel-body > .prop-sec-group, #panel-right .panel-body > .prop-section[data-sec="gif"]')) {
    const t = s.querySelector(`:scope > .prop-sec-head [data-fold-for="${s.id}"]`); if (t && t.getAttribute('aria-expanded') === 'true') t.click();
  }
});

for (const smp of SAMPLES) {
  test(`F1~F4 ${smp[0]} 접힌 절 한 꼴(pb ${PB_FOLD} · 빈 절 ${PB_EMPTY} · 펼침 ${PB_OPEN} · 머리 ${HEAD})`, async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 1100 });
    const errs = await bootApp(page);
    await open(page, smp);
    const a = await read(page);
    await foldMore(page); await raf(page);
    const b = await read(page);
    console.log(`[F ${smp[0]}] 처음 ` + JSON.stringify(a) + '\n  접어 봄 ' + JSON.stringify(b));
    const rows = [...a, ...b];
    const fold = rows.filter((r) => r.folded && r.hasBody), empty = rows.filter((r) => !r.hasBody), openR = rows.filter((r) => !r.folded && r.hasBody);
    expect(fold.length, '★전제: 몸 있는 접힌 절 표본이 있다').toBeGreaterThan(0);
    expect(fold.filter((r) => r.pb !== PB_FOLD).map((r) => `${r.key} pb${r.pb}`), `★F1 몸 있는 접힌 절 = pb ${PB_FOLD}(머리 rect + pb · 절 상자 높이는 안 잼 — 탑 13143)`).toEqual([]);
    expect(empty.filter((r) => r.pb !== PB_EMPTY).map((r) => `${r.key} pb${r.pb}`), `★F2 빈 절(머리만) = pb ${PB_EMPTY}`).toEqual([]);
    expect(openR.filter((r) => r.pb !== PB_OPEN).map((r) => `${r.key} pb${r.pb}`), `★F3 [지킴] 펼친 절 = pb ${PB_OPEN}`).toEqual([]);
    expect([...new Set(rows.filter((r) => r.head != null).map((r) => r.head))], `★F4 절 머리 높이 = ${HEAD}(8910 표준)`).toEqual([HEAD]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}

/* ★덧(탑 · 미카사 124 ⓐ · 현빈 13143): 섹션 70 Export — 처음 접힘(#sec-export-toggle aria-expanded=false) = 머리 rect 37 + pb 8 · 펼침 = pb 16 */
test('F5 70 섹션 Export — 접힘 = 머리 37 + pb 8 · 펼침 pb 16', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  const errs = await bootApp(page);
  await open(page, SAMPLES.find((x) => x[0] === '70'));
  const exId = await page.evaluate(() => document.getElementById('sec-export-toggle')?.closest('.prop-section[data-sec]')?.id || null);
  expect(exId, '[전제] Export 절 id').toBeTruthy();
  const ex = async () => (await read(page)).find((r) => r.id === exId);
  const t = page.locator('#sec-export-toggle');
  await expect(t, '[전제] 섹션 Export 접힘').toHaveAttribute('aria-expanded', 'false');
  const a = await ex();
  expect(a && [a.folded, a.hasBody, a.head, a.pb], `★접힘 = 몸 있음 · 머리 ${HEAD} + pb ${PB_FOLD} · 받음 ${JSON.stringify(a)}`).toEqual([true, true, HEAD, PB_FOLD]);
  await t.click(); await raf(page);
  await expect(t, '[전제] 펼침').toHaveAttribute('aria-expanded', 'true');
  const b = await ex();
  /* ★시험 탓 고침(pos 가름): 펼친 절 pb = 16 · 단 패널 끝 절이면 옛 «:last-child = space-2» 규칙(13143 줄 아님) → 8 */
  const last = await page.evaluate((id) => { const s = document.getElementById(id); const vis = [...s.parentElement.children].filter((e) => e.getClientRects().length); return vis[vis.length - 1] === s; }, exId);
  expect(b && [b.folded, b.pb], `★펼침 = pb ${last ? 8 : PB_OPEN}(끝 절 ${last}) · 받음 ${JSON.stringify(b)}`).toEqual([false, last ? 8 : PB_OPEN]);
  expect(errs, errs.join(' | ')).toEqual([]);
});
