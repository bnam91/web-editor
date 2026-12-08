/* _fx-add.js — 패널 «효과 추가»를 두 꼴 다 다룬다(기준판 통일 261122 · 탑).
 *   텍스트 패널(시안 v10 · 현빈 GO 261120) = 머리 ＋ 단추 #<P>-fx-add-btn → 종류 메뉴 #<P>-fx-menu [data-fx]
 *   ★332(탑 261201) — 도형·에셋 등 29 패널도 같은 ＋ 꼴 · 옛 고르개 <select id="<P>-fx-add"> = fxSectionHtml 기본(골든)만
 * ⛔spec 마다 따로 짓지 않는다 — dev 쪽 spec 들이 옛 고르개만 알아 텍스트에서 selectOption 시간초과로 무더기 빨강이 났다(tpf42 · 058e3e7d0). */
async function addFx(page, P, key) {
  if (await page.locator(`#${P}-fx-add-btn`).count()) {
    await page.locator(`#${P}-fx-add-btn`).scrollIntoViewIfNeeded();
    if (await page.locator(`#${P}-fx-menu`).isHidden()) await page.click(`#${P}-fx-add-btn`);   // 열린 메뉴에 ＋ 를 또 누르면 닫힌다
    await page.click(`#${P}-fx-menu [data-fx="${key}"]`);
    return;
  }
  /* ★기대 바뀜(C7 ④ · 현빈 13108 E1 · comp2): 머리 [+]·메뉴 걷음 → 고르개 #<P>-fx-add = 펼친 Effects 몸 맨 위 — 접혀 있으면 머리 접기 토글을 먼저 누른다(사람 길) */
  await openFxBody(page, P);
  await page.locator(`#${P}-fx-add`).scrollIntoViewIfNeeded();
  await page.selectOption(`#${P}-fx-add`, key);
}
/** Effects 절 몸 펼치기(접힌 경우만 · 머리 접기 토글) — 고르개가 몸 안이라 접힌 채면 안 보인다 */
async function openFxBody(page, P) {
  const t = page.locator(`#${P}-fx-section > .prop-sec-head [data-fold-for], #panel-right .prop-section[data-sec="effects"]:has(#${P}-fx-add) > .prop-sec-head [data-fold-for]`).first();
  if ((await t.count()) && (await t.getAttribute('aria-expanded')) !== 'true') await t.click();
}
/** 지금 «더할 수 있는» 종류 키 목록(메뉴 항목 또는 고르개 option) · 둘 다 없으면 null */
function fxAddKeys(page, P) {
  return page.evaluate((P) => {
    const m = document.getElementById(`${P}-fx-menu`);
    if (m) return [...m.querySelectorAll('[data-fx]')].map((b) => b.dataset.fx);
    const a = document.getElementById(`${P}-fx-add`);
    return a ? [...a.options].map((o) => o.value).filter(Boolean) : null;
  }, P);
}
/** 종류 키의 보이는 이름(메뉴 글 또는 option 글) */
function fxAddLabel(page, P, key) {
  return page.evaluate(([P, key]) => {
    const b = document.querySelector(`#${P}-fx-menu [data-fx="${key}"]`) || document.querySelector(`#${P}-fx-add option[value="${key}"]`);
    return b ? b.textContent.trim() : null;
  }, [P, key]);
}
/** 패널에 «효과 추가» 입구(단추 또는 고르개)가 있나 */
const FX_ADD_SEL = (P) => `#${P}-fx-add-btn, #${P}-fx-add`;
module.exports = { addFx, fxAddKeys, fxAddLabel, FX_ADD_SEL, openFxBody };
