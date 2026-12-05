/* open-nosave-mockup-r221 — 목업 블럭 든 판을 열기만/탭에 들어가기만 했는데 저장 1번(태양 r221 F2 · ⑶ · 지디 261205)
 * 뿌리(태양 c66d 실 사본 · ty/0914-close-nosave 6aa144f64): 로드 뒤 목업 rAF(js/blocks/mockup-block.js:164 initMockupCrop →
 *   _updateMockupSecClip :150)가 style 의 CSS 변수 --sec-clip 을 세움 → 자동저장 meaningful(js/io/save-load.js _autoSaveObserverHandle)이
 *   편집으로 셈 → 예약 → 바이트 같은 저장(updatedAt 만). 세대 규칙 _isGenNeutral 은 이미 _styleDiffIsNonEditOnly(NON_EDIT_CSSVARS ·
 *   js/non-edit-roster.js:28)로 «편집 아님» — 384(92832cd13 · gf 줄)와 같은 자리 · 열차엔 없음.
 * 칸: R1 열기(applyProjectData) 뒤 목업 늦은 --sec-clip = 미저장 0 · 세대 그대로 · 저장본 그대로
 *     R2 탭 들어감(같은 판 다시 적용 — switchTab 도 applyProjectData 로 끝난다 · js/tab-system.js:286) 뒤 같은 늦은 쓰기 = 0
 *     A3 [384 지킴 이식] draggable 같은 값·뒤집힘·지웠다 다시 = 미저장 0 · [양성] data- 속성 = 미저장
 *     P1 [양성] 글 한 글자 = 저장된다
 * ★실 사본 꼴(ds 인텔 DBG mut · c66 사본 · b5533b409): 저장을 거는 것은 로드 창(억제) «뒤» 목업 style 변이 «하나»(n=1) —
 *   oldValue = …left: 71px; top: 0px; --sec-clip: inset(0px 0px 581px 0px); → 지금 값 = 같은 선언에서 --sec-clip 만 빠짐.
 *   (measureLocalBasis 의 left/top 잠깐 쓰기 n=5 묶음은 로드 창 안 · sup=true 라 예약 0.) 세대 규칙은 이미 중립(true) · meaningful 만 셈.
 *   ⇒ 이 spec 은 --sec-clip 든 판을 열고 창 뒤 그 변수 «하나»를 걷는다(그 기록과 같은 꼴 · 누름 0 · 고정 대기 0).
 */
const { test, expect } = require('@playwright/test');
const { bootApp, ORIGIN } = require('./_root-harness.js');

const PID = 'proj_1700000000221';
const LSK = `web-editor-autosave__${PID}`;
const released = (page) => page.waitForFunction(() => window.state._suppressAutoSave === false);
const frames = (page) => page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(res, 0)))));

/* 목업을 섹션 밖으로 민 판(실 사본 꼴 — c66d [LDP] attributes style DIV mockup-block)을 만들어 저장 끝까지 기다린 뒤 그 판을 «연다» */
async function openMockup(page) {
  const errs = await bootApp(page);
  await page.goto(`${ORIGIN}/index.html?project=${PID}`);
  await page.waitForFunction(() => typeof window.applyProjectData === 'function' && typeof window.addMockupBlock === 'function' && document.readyState === 'complete', null, { timeout: 20000 });
  const built = await page.evaluate(() => {
    document.querySelectorAll('#canvas .section-block').forEach((s) => s.remove());
    window.addSection(); const sec = document.querySelector('#canvas .section-block'); window.selectSection?.(sec);
    const r = window.addMockupBlock({ deviceKey: 'iphone' });
    const mk = document.querySelector('#canvas .mockup-block'); if (!mk) return { ok: false, r: JSON.stringify(r) };
    sec.querySelector('.section-inner').insertAdjacentHTML('afterbegin', '<div class="text-block" id="tb_r221"><div class="tb-body">글</div></div>');
    window.rebindAll?.({ preserveHistory: true });
    return { ok: true };
  });
  expect(built.ok, `[전제] 목업 블럭 생김 ${built.r || ''}`).toBe(true);
  await page.waitForFunction(() => !window.hasUnsavedChanges(), null, { timeout: 15000 });
  // 열기 = 진짜 적용 길 · 목업 style 에 --sec-clip 이 든 판(실 사본 oldValue 꼴 — 로드 rAF 가 창 안에서 세운 것)
  const opened = await page.evaluate(() => {
    const s = JSON.parse(window.serializeProject());
    s.pages.forEach((p) => { p.canvas = p.canvas.replace(/(<div[^>]*class="mockup-block"[^>]*style="[^"]*?);?"/, '$1; --sec-clip: inset(0px 0px 581px 0px);"'); });
    window.applyProjectData(s);
    return { clip: !!document.querySelector('#canvas .mockup-block')?.style.getPropertyValue('--sec-clip'), text: !!document.querySelector('#tb_r221 .tb-body') };
  });
  await released(page); await frames(page);
  return { errs, text: opened.text, clip0: opened.clip };
}
/* 창 닫힌 뒤 목업 늦은 쓰기 — 실 사본 기록 그대로: style 에서 --sec-clip «하나»만 빠짐(n=1) · 전후 상태 */
const lateClip = (page) => page.evaluate((k) => {
  const mk = document.querySelector('#canvas .mockup-block');
  /* 로드 rAF 가 창 «안»에서 세운 --sec-clip(실 사본 n=5 묶음 · sup=true) — 하네스에선 그 rAF 가 이미 걷었을 수 있어 «억제 창 안»에서 다시 세운다.
     AutoSaveSuppress.wrap(제 이유) — 창 안 변이는 _noteEditDuringDrag 가 버린다(load·drag 이유가 아니므로) · 기록은 창 안에서 흘림(__canvasGen). */
  window.AutoSaveSuppress.wrap('r221-load-raf', () => { mk.style.setProperty('--sec-clip', 'inset(0px 0px 581px 0px)'); window.__canvasGen(); });
  const pre = { unsaved: window.hasUnsavedChanges(), gen: window.__canvasGen(), ts: localStorage.getItem(k + '_ts'), style: mk.getAttribute('style'), sup: window.state._suppressAutoSave };
  mk.style.removeProperty('--sec-clip');   // ★창 뒤 n=1 — 실 사본 기록 그대로(oldValue 에 --sec-clip · 지금 값에 없음)
  const gen = window.__canvasGen();
  return { pre, clip: mk.style.getPropertyValue('--sec-clip'), unsaved: window.hasUnsavedChanges(), gen, ts: localStorage.getItem(k + '_ts') };
}, LSK);

test('R1 목업 든 판 열기만 — 창 뒤 --sec-clip 걷힘(실 사본 n=1) = 미저장 0 · 세대 그대로 · 저장본 그대로', async ({ page }) => {
  const { errs, clip0 } = await openMockup(page);
  expect(clip0, '[전제] 연 판 목업 style 에 --sec-clip 있음(실 사본 oldValue 꼴)').toBe(true);
  const r = await lateClip(page);
  console.log(`DBG R1 ${JSON.stringify(r)}`);
  expect({ clipBefore: /--sec-clip/.test(r.pre.style), sup: r.pre.sup }, '[전제] 걷기 직전 = --sec-clip 있음 · 로드 창 밖').toEqual({ clipBefore: true, sup: false });
  expect(r.clip, '[전제] --sec-clip 하나만 걷혔다').toBe('');
  expect({ loadRaf: r.pre.unsaved, unsaved: r.unsaved, gen: r.gen, ts: r.ts }, '★목업 --sec-clip 이 편집으로 잡혔다(loadRaf = 로드 rAF 몫이 이미 미저장을 세움)').toEqual({ loadRaf: false, unsaved: false, gen: r.pre.gen, ts: r.pre.ts });
  expect(errs).toEqual([]);
});

test('R2 탭 들어감(같은 판 다시 적용) — 창 뒤 --sec-clip 걷힘 = 미저장 0', async ({ page }) => {
  const { errs } = await openMockup(page);
  const re2 = await page.evaluate(() => {   // 탭 들어감 = 같은 판 다시 적용(switchTab 끝 = applyProjectData) · --sec-clip 든 꼴 그대로
    const s = JSON.parse(window.serializeProject());
    s.pages.forEach((p) => { p.canvas = p.canvas.replace(/(<div[^>]*class="mockup-block"[^>]*style="[^"]*?);?"/, '$1; --sec-clip: inset(0px 0px 581px 0px);"'); });
    window.applyProjectData(s);
    return !!document.querySelector('#canvas .mockup-block')?.style.getPropertyValue('--sec-clip');
  });
  expect(re2, '[전제] 다시 적용한 판 목업에 --sec-clip 있음').toBe(true);
  await released(page); await frames(page);
  const r = await lateClip(page);
  console.log(`DBG R2 ${JSON.stringify(r)}`);
  expect({ clipBefore: /--sec-clip/.test(r.pre.style), sup: r.pre.sup }, '[전제] 걷기 직전 = --sec-clip 있음 · 로드 창 밖').toEqual({ clipBefore: true, sup: false });
  expect(r.clip, '[전제] --sec-clip 하나만 걷혔다').toBe('');
  expect({ loadRaf: r.pre.unsaved, unsaved: r.unsaved, gen: r.gen, ts: r.ts }, '★탭 들어감 뒤 목업 --sec-clip 이 편집으로 잡혔다(loadRaf = 로드 rAF 몫이 이미 미저장을 세움)').toEqual({ loadRaf: false, unsaved: false, gen: r.pre.gen, ts: r.pre.ts });
  expect(errs).toEqual([]);
});

test('A3 [384 지킴 이식] draggable 같은 값·뒤집힘·지웠다 다시 = 미저장 0 · [양성] data- 속성 = 미저장', async ({ page }) => {
  const { errs } = await openMockup(page);
  const row = await page.evaluate(() => { const r = document.querySelector('#canvas .mockup-block')?.closest('.row[draggable]'); if (r) r.id = r.id || 'a3row'; return r ? { id: r.id, dr: r.getAttribute('draggable') } : null; });
  expect(row, '[전제] 목업을 싼 draggable .row(1판 A3 빨강 때와 같은 줄)').not.toBe(null);
  const step = (fn) => page.evaluate(({ fn, id }) => { window.__canvasGen(); (0, eval)(`(el) => { ${fn} }`)(document.getElementById(id)); window.__canvasGen(); return window.hasUnsavedChanges(); }, { fn, id: row.id });
  const got = {
    same: await step(`el.setAttribute('draggable', el.getAttribute('draggable'));`),
    flip: await step(`const v = el.getAttribute('draggable'); el.setAttribute('draggable', v === 'true' ? 'false' : 'true'); el.setAttribute('draggable', v);`),
    drop: await step(`const v = el.getAttribute('draggable'); el.removeAttribute('draggable'); el.setAttribute('draggable', v);`),
  };
  expect(got, JSON.stringify({ row, got })).toEqual({ same: false, flip: false, drop: false });
  expect(await step(`el.setAttribute('data-a3', '1');`), '[양성] data- 속성 = 편집').toBe(true);
  expect(errs).toEqual([]);
});

test('P1 [양성] 목업 든 판에서 글 한 글자 — 저장된다', async ({ page }) => {
  const { text } = await openMockup(page);
  expect(text, '[전제] 글 블럭 있음').toBe(true);
  await page.evaluate(() => { const el = document.querySelector('#canvas .text-block .tb-body'); el.textContent = '글P1'; el.dispatchEvent(new InputEvent('input', { bubbles: true })); });
  await expect.poll(() => page.evaluate((k) => (localStorage.getItem(k) || '').includes('글P1'), LSK), { message: '★고친 글이 저장되지 않았다', timeout: 15000 }).toBe(true);
});
