/* _sec-std-paths.js — 409 ④ 섹션 표준 절 꼴(0b45e11bf) 뒤 «숨긴 옛 단추» 대신 사람이 누르는 새 길 한 벌(지디 판정 ① (가) · 뜻 그대로)
 *   secFx(page, btnId)        옛 «#btnId 누름»(메시 #sec-bg-mesh · 노트 #sec-bg-note · 파티클 켜기 #sec-fxpart-toggle) = Effects 드롭다운 #sec-fx-select(fill_v1.10 · 현빈 12381)
 *                              옛 단추 = 켬/끔 토글 ⇒ 지금 고른 것이 그것이면 «-»(끔) · 아니면 그것(켬) · 고름이 그 숨은 단추를 누른다(같은 배선)
 *   secFxPart(page)           옛 «#sec-fxpart-toggle 누름» — 꺼짐 = 드롭다운 «파티클»(숨은 켜기 단추를 누름) · 켜짐 = 카드 머리의 보이는 끄기 단추 그대로(옛 길 · 바뀜 0)
 *   secChecker(page, tone)     옛 «#sec-bg-chk-<tone> 누름»(PRS-04) = 칠 칩 → 고르개 이미지 탭 → 그 톤 칩(409① · 같은 _chk 규약·같은 저장 키)
 *                              체크 배경 없던 섹션은 이미지 탭이 라이트를 먼저 켠다(⑭⑮) ⇒ 라이트를 켜려던 것이면 칩 안 누름(누르면 켜진 쪽 다시 = 끔)
 */
async function secFx(page, btnId) {
  const sel = page.locator('#panel-right #sec-fx-select');
  const cur = await sel.inputValue();
  await sel.selectOption(cur === btnId ? '' : btnId);
}

async function secFxPart(page) {
  if (await page.locator('#panel-right #sec-fxpart-card').count()) await page.click('#panel-right #sec-fxpart-toggle');
  else await secFx(page, 'sec-fxpart-toggle');
}

async function secChecker(page, tone) {
  const before = await page.evaluate(() => document.getElementById('sec-bg-color')?.dataset.cpImageTone ?? '');
  await page.locator('#panel-right #sec-bg-color').locator('xpath=..').click();
  await page.locator('.goya-cp-popover .goya-cp-tab[data-tab="image"]').click();
  if (!(before === '' && tone === 'light')) await page.locator(`.goya-cp-popover .goya-cp-panel[data-panel="image"] .prop-type-btn[data-cp-tone="${tone}"]`).click();
  await page.keyboard.press('Escape');
}

module.exports = { secFx, secFxPart, secChecker };
