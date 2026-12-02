/* file-outside-focus — FILE-OUTSIDE-NOTIFY-TIMING-01(현빈 11556 «(나)» · 지디 261201) 렌더러 쪽: 앱으로 돌아올 때(창 focus) 열린 탭 파일이 밖에서 바뀌었으면 «지금» 알린다.
 * 옛: 감시 없이 저장 직전 도장 비교만 → 편집·저장 전엔 상자가 안 뜸. 저장 직전 비교는 그대로(main · tests/unit/file-changed-outside).
 * 장면·가짜 API = file-changed-outside.dom.spec.js 와 같은 꼴(⛔실 저장본 0) + projectOutsideCheck(main = tests/unit/file-outside-focus).
 * G1 밖에서 바뀜 · 편집 없음 → focus → 상자(평소 저장 한 번이 거절되어 뜸 · 내 본 = 핀) · 디스크 = 밖의 판 그대로
 * G2 안 바뀜 → focus → 물음 1 · 저장 0 · 상자 0(돌아올 때마다 쓰지 않는다)
 * G3 상자가 떠 있는 채 다시 focus → 저장 더 0(상자 하나)
 * 양성대조: focus 줄이 없는 판(train 바닥) → G1·G2 빨강(상자 0 · 물음 0) · G3 = 지킴.
 */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');

const sec = (k, t) => `<div class="section-block" id="s_${k}" data-section="1"><div class="section-hitzone"></div><div class="section-inner"><div class="text-block" id="tb_${k}"><p>${t}</p></div></div></div>`;
const doc = (id, tag) => ({ id, name: id + '이름', version: 2, currentPageId: 'page_1', updatedAt: '2026-11-01T00:00:00.000Z', pages: [{ id: 'page_1', name: 'P', canvas: sec(tag + '1', tag + ' 머리') + sec(tag + '2', tag + ' 끝') }] });

async function setup(page) {
  await page.setViewportSize({ width: 1400, height: 900 });
  const errs = await bootApp(page);
  await page.evaluate(({ A, B }) => {
    window.__disk = B; window.__outside = false; window.__sent = []; window.__checks = 0;
    const real = window.electronAPI;
    window.electronAPI = new Proxy(real || {}, { get: (t, k) => k === 'saveProject' ? async (x) => {
        window.__sent.push({ id: x.id, over: !!x._overOutside });
        if (x.id !== 'proj_b') return { ok: true };
        if (window.__outside && !x._overOutside) return { ok: false, reason: 'changed_outside', kept: 'history', ts: 4242 };
        const { _overOutside, ...rest } = x; window.__disk = rest; window.__outside = false; return { ok: true };
      }
      : k === 'projectOutsideCheck' ? async ({ projectId } = {}) => { window.__checks++; return { ok: true, changed: !!window.__outside && projectId === 'proj_b' }; }
      : k === 'saveProjectMeta' ? async () => ({ ok: true })
      : k === 'loadProject' ? async (id) => (id === 'proj_b' ? JSON.parse(JSON.stringify(window.__disk)) : A)
      : k === 'historyList' ? async () => ({ ok: true, entries: [{ ts: 4242, reason: 'outside-mine', pinned: true }] })
      : k === 'projectFolderState' ? async () => 'ok'
      : k === 'projectsRootKey' ? async () => 'acct_me' : t[k] });
    window.openTabs = [{ id: 'proj_a', name: 'proj_a이름', _cache: JSON.stringify(A) }, { id: 'proj_b', name: 'proj_b이름' }];
    window.activeProjectId = 'proj_a';
    window.renderTabBar();
  }, { A: doc('proj_a', 'A'), B: doc('proj_b', '처음') });
  await page.evaluate(() => window.switchTab('proj_b'));
  await page.waitForFunction(() => !!document.getElementById('s_처음1') && window.gdtProjectReady?.get?.()?.phase !== 'loading');
  await page.evaluate(async () => { await window.waitSavesFor?.('proj_b', 15000); window.__sent = []; });
  return errs;
}
const focusBack = (page) => page.evaluate(() => window.dispatchEvent(new Event('focus')));
const sentB = (page) => page.evaluate(() => window.__sent.filter((s) => s.id === 'proj_b').length);

test('G1 밖에서 바뀜 · 편집 없음 → 돌아오면 상자 · 디스크 = 밖의 판', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate((O) => { window.__disk = O; window.__outside = true; }, doc('proj_b', '밖'));
  await focusBack(page);
  await page.waitForSelector('#outside-change-overlay', { timeout: 10000 });
  expect(await page.evaluate(() => JSON.stringify(window.__disk.pages).includes('밖 머리')), '★디스크 = 밖의 판 그대로').toBe(true);
  expect(await page.evaluate(() => document.querySelector('.outside-change-reload').hidden), '내 본 = 핀 → 다시 불러오기 보임').toBe(false);
  expect(errs).toEqual([]);
});
test('G2 안 바뀜 → 돌아와도 저장 0 · 상자 0', async ({ page }) => {
  const errs = await setup(page);
  await focusBack(page);
  await expect.poll(() => page.evaluate(() => window.__checks), { message: '★돌아왔는데 안 물었다(focus 줄 없음)', timeout: 5000 }).toBeGreaterThanOrEqual(1);
  await page.evaluate(async () => { await window.__focusCheckDone?.(); await window.waitSavesFor?.('proj_b', 15000); });
  expect(await sentB(page), '★저장했다').toBe(0);
  expect(await page.$('#outside-change-overlay')).toBeNull();
  expect(errs).toEqual([]);
});
test('G3 상자 뜬 채 다시 돌아옴 → 저장 더 0', async ({ page }) => {
  const errs = await setup(page);
  await page.evaluate((O) => { window.__disk = O; window.__outside = true; }, doc('proj_b', '밖'));
  await focusBack(page);
  await page.waitForSelector('#outside-change-overlay', { timeout: 10000 }).catch(() => {});
  const n0 = await sentB(page);
  await focusBack(page); await focusBack(page);
  await page.evaluate(async () => { await window.__focusCheckDone?.(); await window.waitSavesFor?.('proj_b', 15000); });
  expect(await sentB(page), '★상자 뜬 채 또 저장').toBe(n0);
  expect(await page.$$('#outside-change-overlay').then((a) => a.length)).toBeLessThanOrEqual(1);
  expect(errs).toEqual([]);
});
