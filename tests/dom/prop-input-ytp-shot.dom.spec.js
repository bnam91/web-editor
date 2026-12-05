/* prop-input-ytp-shot.dom.spec.js — PROP-INPUT-HEIGHT-TOKEN-01 지디 조건 ①: 유튜브 썸네일 미리보기 제목칸(#ytp-title-in · .prop-input · 패널 밖 창)도 24 — 전/후 스샷 한 쌍 + 잘림 0 · 세로 가운데
 *   전 = 바탕 9d32c2226 의 css/editor-props.css «.prop-input» 규칙 선언을 git 에서 읽어 시험 안에서 그 규칙에 다시 씀(하드코딩 0) · 후 = 지금 규칙 그대로
 *   S1 두 판 다: 글 잘림 0(scrollHeight ≤ clientHeight) · 세로 가운데(글 줄 위·아래 남는 칸 차 ≤ 1) · 후 판 높이 = --ui-input-h
 *   창 = 실앱 1440×900(미카사 102 회송: 미리보기 창 몸 세로 flex 가 7 넘쳐 padding 0 인 제목칸이 h 15 로 줄어듦 · 옛 시험 창 1400×1000 은 놓침)
 *   S2 양성대조: 전 높이 > 후 높이(규칙을 정말 되돌렸나 · 숫자 박지 않음) · 찍기 전 그 칸 제자리(보임 · 상자 멈춤 · 가운데 elementFromPoint = 그 칸) · 그 요소만 찍음
 *   PNG = SHOT_DIR(없으면 test-results) ytp-title-before.png · ytp-title-after.png
 * 장면 = youtube-thumb-preview.dom.spec.js scene 그대로(관리자 · 썸네일 섹션 · Export #sec-yt-preview-btn)
 */
const { test, expect } = require('@playwright/test');
const path = require('path'); const fs = require('fs'); const { execFileSync } = require('child_process');
const { bootApp } = require('./_root-harness.js');
const ROOT = path.join(__dirname, '..', '..');
const BASE_RULE = (() => { try { const css = execFileSync('git', ['show', '9d32c2226:css/editor-props.css'], { cwd: ROOT, encoding: 'utf8' }); const m = /\n\.prop-input\s*\{([^}]*)\}/.exec(css); return m ? m[1] : null; } catch (e) { return null; } })();

/* 실앱 PNG = main.js 'capture-section-cdp' 흉내(youtube-thumb-export-size 와 같은 손) */
async function installCdpCapture(page) {
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height, scale = 1 }) => {
    const s = Number(scale); const clipScale = (s > 0 && s <= 4) ? s : 1;
    const r = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: clipScale }, captureBeyondViewport: true, fromSurface: true });
    return r.data;
  });
  await page.evaluate(() => {
    const old = window.electronAPI;
    window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? async (o) => window.__cdpShot(o) : old[k]) });
  });
}

async function scene(page, { admin = true } = {}) {
  await page.setViewportSize({ width: 1440, height: 900 });   // 실앱 창(미카사 102 · 1440×900) — 옛 1400×1000 은 미리보기 창 몸이 안 넘쳐 h 15 줄어듦을 놓쳤다
  const errs = await bootApp(page);
  await installCdpCapture(page);
  await page.evaluate((admin) => {
    window.__admin = { ...(window.__admin || {}), state: () => ({ isAdmin: admin }) };
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
    const sec = window.addYoutubeThumbSection();
    sec.id = 'ytS'; sec.style.backgroundColor = '#204080';
    sec.querySelector('.section-inner').insertAdjacentHTML('beforeend', '<div class="row"><div style="width:300px;height:120px;background:#ffcc00"></div></div>');
    window.showSectionProperties(sec);
    window.clearHistory?.();
    window.markSaved?.();
  }, admin);
  /* 섹션 바닥 손잡이·높이 그리기가 rAF 로 늦게 붙는다 — outerHTML 이 100ms 간격 두 번 연속 같을 때까지(안 기다리면 «무변» 비교가 장면 탓에 흔들린다 · 첫 판 실측) */
  await page.waitForFunction(() => { const h = document.getElementById('ytS').outerHTML, same = h === window.__ytH0; window.__ytH0 = h; return same && !!document.querySelector('#ytS .section-bottom-handle'); }, null, { polling: 100, timeout: 5000 });
  return errs;
}

test('S1 #ytp-title-in 전/후 — 잘림 0 · 세로 가운데 · 후 = --ui-input-h · PNG 한 쌍', async ({ page }) => {
  expect(BASE_RULE, '바탕 9d32c2226 .prop-input 규칙을 git 에서 못 읽음(자 고장)').not.toBe(null);
  const errs = await scene(page);
  /* 섹션 Export 절 = 처음엔 머리만(0913-d Q33) → 접혀 있으면 머리 ＋(#sec-export-toggle)를 사람 길로 누른 뒤 미리보기 단추(youtube-thumb-preview openPreview 와 같은 길 · force 0) */
  if (await page.evaluate(() => { const f = document.getElementById('sec-export-form'); return !!(f && f.hidden); })) await page.locator('#sec-export-toggle').click();
  await expect(page.locator('#sec-yt-preview-btn')).toBeVisible();
  await page.locator('#sec-yt-preview-btn').click();
  await page.waitForFunction(() => { const i = document.getElementById('ytp-title-in'); return i && i.getClientRects().length > 0; }, null, { timeout: 30000 });
  await page.locator('#ytp-title-in').fill('새 영상 제목 — 두 줄까지 보이는 긴 제목 글 Agj');
  const dir = process.env.SHOT_DIR || path.join(ROOT, 'test-results'); fs.mkdirSync(dir, { recursive: true });
  const read = () => page.evaluate(() => { const i = document.getElementById('ytp-title-in'), cs = getComputedStyle(i), r = i.getBoundingClientRect();
    const fs = parseFloat(cs.fontSize), inner = i.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    return { h: Math.round(r.height * 100) / 100, sh: i.scrollHeight, ch: i.clientHeight, padT: cs.paddingTop, padB: cs.paddingBottom, inner, fs,
      tok: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui-input-h')) }; });
  /* 찍기 전 = 그 칸이 «제자리»: 보임 · 상자 > 0 · rAF 두 번 연속 같은 상자(창 열림 움직임 끝) · 상자 가운데 elementFromPoint = 그 칸 자신 → 그 요소만 찍음(locator.screenshot)
     (수지 2833267cb: 전 PNG 가 앱 위쪽 띠 = 창이 움직이는 중에 page 좌표로 자름 · 단언은 그 칸을 안 봐 초록이었음) */
  const settle = () => expect.poll(() => page.evaluate(() => new Promise((res) => { const i = document.getElementById('ytp-title-in'); if (!i || !i.getClientRects().length) return res(false);
    const a = JSON.stringify(i.getBoundingClientRect()); requestAnimationFrame(() => requestAnimationFrame(() => { const r = i.getBoundingClientRect();
      res(a === JSON.stringify(r) && r.width > 0 && r.height > 0 && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === i); })); })), { timeout: 30000, message: '#ytp-title-in 제자리 아님' }).toBe(true);   // check-census «패널 멈춤» 과 같은 꼴(waitForFunction Promise 술어 = 참으로만 · unit waitfn-promise-predicate)
  const shot = async (name) => { await settle(); await page.locator('#ytp-title-in').screenshot({ path: path.join(dir, name) }); };
  /* 전 = 바탕 규칙 선언을 그 규칙에 다시 씀(같은 프레임에서 잼·찍고 되돌림) */
  await page.evaluate((decl) => { for (const ss of document.styleSheets) { let rs; try { rs = ss.cssRules; } catch (e) { continue; } for (const r of rs) if (r.selectorText === '.prop-input') { r.__now = r.style.cssText; r.style.cssText = decl; } } }, BASE_RULE);
  await settle(); const before = await read(); await shot('ytp-title-before.png');
  await page.evaluate(() => { for (const ss of document.styleSheets) { let rs; try { rs = ss.cssRules; } catch (e) { continue; } for (const r of rs) if (r.selectorText === '.prop-input' && r.__now != null) r.style.cssText = r.__now; } });
  await settle(); const after = await read(); await shot('ytp-title-after.png');
  console.log('[YTP] before', JSON.stringify(before), 'after', JSON.stringify(after));
  for (const [k, x] of [['전', before], ['후', after]]) {
    expect.soft(x.sh, `${k} 글 잘림(scrollHeight ${x.sh} > clientHeight ${x.ch})`).toBeLessThanOrEqual(x.ch);
    expect.soft(Math.abs(parseFloat(x.padT) - parseFloat(x.padB)), `${k} 세로 가운데(위 ${x.padT} · 아래 ${x.padB})`).toBeLessThanOrEqual(1);
    expect.soft(x.inner, `${k} 글 줄이 칸 안쪽에 듦(안쪽 ${x.inner} ≥ 글 ${x.fs})`).toBeGreaterThanOrEqual(x.fs);
  }
  expect.soft(after.h, `후 높이 ${after.h} ≠ --ui-input-h ${after.tok}`).toBe(after.tok);
  expect.soft(before.h, `양성대조 — 전(바탕 규칙) 높이 ${before.h} 가 후 ${after.h} 보다 커야(규칙이 정말 되돌려졌나 · 옛 세로 패딩만큼)`).toBeGreaterThan(after.h);
  expect(errs).toEqual([]);
});
