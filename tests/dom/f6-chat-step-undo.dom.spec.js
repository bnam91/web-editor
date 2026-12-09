/* f6-chat-step-undo.dom.spec.js — ⑥ F6-2 chat «프로필 이미지» · F6-1 step 방향·시작번호: 바꿈 → ⌘Z 한 번 = 앞 값.
 * F6-2 고침 = f27b59082(push-after · 다시 그린 뒤 pushHistory). 양성대조: GD1001_ROOT=<c02e41846 나무> 로 돌리면 빨강.
 * F6-1 은 «가끔» → 같은 조작 ×10.
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { expectOneUndoStep } = require('./_history-step.js');

const PX = (b64) => `data:image/png;base64,${b64}`;
const IMG_A = PX('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==');
const B64_B = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M/wHwAEBgIApD5fRAAAAABJRU5ErkJggg==';
const IMG_B = PX(B64_B);

async function scene(page) {   // 빈 섹션 하나 골라 둔 판
  await page.setViewportSize({ width: 1700, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(() => {
    const c = document.getElementById('canvas');
    c.querySelectorAll('.section-block').forEach((x) => x.remove());
    c.insertAdjacentHTML('beforeend', '<div class="section-block" data-section="1" id="s1"><div class="section-hitzone"></div><div class="section-inner"></div></div>');
    window.rebindAll?.();
    window.applyPagePadX(window.state.pageSettings.padX);   // 손으로 넣은 섹션엔 페이지 여백이 없다 — ⌘Z 복원(save-load applyPagePadX)이 붙이면 첫 회차 거짓 빨강
    window.selectSection(document.getElementById('s1'));
  });
  return errs;
}
const baseline = (page) => page.evaluate(() => { window.clearHistory(); window.pushHistory('f6 바탕'); });

test('F6-2 chat 프로필 이미지 바꿈 → ⌘Z 한 번 = 앞 이미지', async ({ page }) => {
  const errs = await scene(page);
  await page.evaluate((a) => {
    window.addChatBlock({ messages: [{ text: '첫째', align: 'left', profileImg: a }, { text: '둘째', align: 'right' }] });
    const b = document.querySelector('.chat-block');
    b.dataset.showProfile = '1';
    window.renderChatBlock(b);
    b.classList.add('selected');
    window.showChatProperties(b);
    window.grdAssetSrcFor = async (_b, src) => src;   // 자산 저장 없이 data URL 그대로
  }, IMG_A);
  await baseline(page);
  const read = () => page.evaluate(() => {
    const b = document.querySelector('.chat-block');
    return { key: JSON.parse(b.dataset.messages)[0].profileImg, img: b.querySelector('.chb-profile-img')?.getAttribute('src') };
  });
  expect(await read()).toEqual({ key: IMG_A, img: IMG_A });

  await expectOneUndoStep(page, async () => {
    await page.locator('.chb-profile-file[data-idx="0"]').setInputFiles({ name: 'b.png', mimeType: 'image/png', buffer: Buffer.from(B64_B, 'base64') });
    await page.waitForFunction((b) => JSON.parse(document.querySelector('.chat-block').dataset.messages)[0].profileImg === b, IMG_B);
  }, '프로필 이미지');
  expect(await read(), '⌘Z 한 번 = 앞 이미지(키·그림 둘 다)').toEqual({ key: IMG_A, img: IMG_A });
  expect(errs).toEqual([]);
});

/* 칸이 접힌 절 안이라 «안 보임» — 사람 손이 내는 이벤트를 그 칸에 그대로 쏜다(배선은 같은 리스너) */
const set = (p, sel, v, evs) => p.evaluate(({ sel, v, evs }) => { const el = document.querySelector(sel); el.value = v; evs.forEach((t) => el.dispatchEvent(new Event(t, { bubbles: true }))); }, { sel, v, evs });
/* F6-1 — 매번 새로 잡은 블럭·패널에서 조작 하나 → ⌘Z 한 번. 빠진 회차를 다 모아 한 번에 보인다(«가끔»). */
for (const [name, sel, val, evs, key, from] of [
  ['방향', '#stb-orient', () => 'horizontal', ['change'], 'stepOrient', 'vertical'],
  ['시작 번호', '#stb-start-number', (i) => String(i + 2), ['input', 'change'], 'startNumber', '1'],
]) {
  test(`F6-1 step ${name} 바꿈 → ⌘Z 한 번 = 앞 값 ×10`, async ({ page }) => {
    const errs = await scene(page);
    await page.evaluate(({ key, from }) => { window.addStepBlock(); const b = document.querySelector('.step-block'); b.dataset[key] = from; window.renderStepBlock(b); }, { key, from });
    await baseline(page);
    const bad = [];
    for (let i = 0; i < 10; i++) {
      await page.evaluate(() => { const b = document.querySelector('.step-block'); window.deselectAll?.(); b.classList.add('selected'); window.showStepProperties(b); });
      const r = await expectOneUndoStep(page, () => set(page, sel, val(i), evs), `${name} #${i}`, { soft: true });
      const { now, tip } = await page.evaluate((k) => ({ now: document.querySelector('.step-block').dataset[k], tip: window.getHistoryTip() }), key);
      const ok = r.changed && r.dPos >= 1 && r.seqNew && r.undoDLen === 0 && r.undoDPos === -1 && r.restored && now === from;
      // 실패 순간 = 바꾼 값 · ⌘Z 뒤 값 · 이력 길이(⌘Z 뒤 pos/len)
      if (!ok) bad.push({ i, set: val(i), afterUndo: now, histPos: tip.pos, histLen: tip.len, dPos: r.dPos, undoDLen: r.undoDLen, undoDPos: r.undoDPos, restored: r.restored, changed: r.changed });
    }
    expect(bad, `${name}: ⌘Z 한 번이 앞 값(${from})으로 안 간 회차`).toEqual([]);
    expect(errs).toEqual([]);
  });
}
