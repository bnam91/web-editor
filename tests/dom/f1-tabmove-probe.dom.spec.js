/* f1-tabmove-probe — ① f1 켬(통합 줄 27fbc486b) 버즈·배너 칸이 «Component 탭에 정말 있다»는 DOM 근거(지디 규칙 A · 탑 261210 · f5-tabmove-probe 꼴) · 시험 = 샤샤
 *   ① 44 고침(0cc506848 · buzz-frame · frame-std-f1 T-03·T-04)이 탭을 바꿔 누르는 Component 칸마다 (블럭 꼴, 칸) 한 쌍 = 시험 하나:
 *   블럭 넣기 → 고르기 → rpTab component → 그 칸이 DOM 에 붙었고(attached) 보인다(visible).
 *   ★칸이 아예 안 그려지면(진짜 빠짐) 빨강 — 탭만 고쳐 초록이 되는 길을 막는다. 앱 손 0 · 새 칸 0 — 보기만.
 *   깃발 f1 이 꺼진 판이면 Component 탭 자체가 없어 skip(까닭 글).
 *   ⚠ #bzf-release = 앱에 없음(buzz-frame 이 «없음»을 잼) → 쌍에서 뺌 */
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { bootApp, ROOT } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

const F1ON = /COMP_TAB_FAMILY = \{[^}]*\bf1: true/.test(fs.readFileSync(path.join(ROOT, 'js/props/_panel-frame.js'), 'utf8'));
const raf = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const BUZZ_SCATTER = ['#bzf-section', '#bzf-n-row', '#bzf-n-minus', '#bzf-n-count', '#bzf-n-plus', '#bzf-layout', '#bzf-reroll', '#bzf-seed', '#bzf-redraw',
  '#bzf-spread-number', '#bzf-angle-number', '#bzf-pf-on', '#bzf-pf-emoji', 'label:has(#bzf-overlap)', '#bzf-width-number', '#bzf-dir', '#bzf-depth'];
const BUZZ_STACK = ['#bzf-offset-number', '#bzf-gap-number'];
const BG = ['#ss-bg-size', '#ss-bg-pos-btn', '#ss-bgopa-num'];   // special «Background»(frame-std-f1 T-03·T-04·T-05)
/* [꼴, 만들기(add 함수 이름), 고르기 전 준비(f = 그 프레임), [칸…]] */
const PAIRS = [
  ['buzz 흩어짐', 'addBuzzBlock', '', [...BUZZ_SCATTER, ...BG]],
  ['buzz kind 절', 'addBuzzBlock', '', ['#bzf-style']],   // #372(탑 261219 · f7) — Style 고르개 = Buzz 절 묶음 → Component kind 절(Type 띠) · 같은 Component 탭 = 단언 그대로
  ['buzz 스택', 'addBuzzBlock', "f.dataset.buzzLayout = 'stack';", BUZZ_STACK],
  ['buzz 프로필 켬', 'addBuzzBlock', "f.querySelectorAll('.modal-block').forEach((m) => { m.dataset.profileOn = '1'; });", ['#bzf-pfgap-number']],   // ★통합 줄 ea9 새 빨강: t5-03 이 rpTabFor 로 누르는 칸 — 간격 칸 = 프로필 켠 때만 그려짐(prop-frame-buzz kind) · 켬 표식 = 카드 모달 dataset.profileOn(setBuzzProfile)
  ['buzz 알약', 'addBuzzBlock', "f.dataset.buzzStyle = 'pill';", ['#bzf-bg']],   // 「배경」 묶음 = frameBgPresets 있는 스타일(알약)만(prop-frame-buzz.js _bgGroup · BZ-25 카드 = 없음)
  ['banner', 'addBannerBlock', '', BG],
];

for (const [kind, add, prep, sels] of PAIRS) {
  for (const sel of sels) {
    test(`P ${kind} — ${sel} 이 Component 탭에 붙고 보인다`, async ({ page }) => {
      test.skip(!F1ON, 'f1 끔 판 = 버즈·배너 Component 탭 없음(깃발 켠 판에서만)');
      await page.setViewportSize({ width: 1500, height: 1100 });
      const errs = await bootApp(page);
      const id = await page.evaluate(async ({ add, prep }) => {
        window.applyZoom?.(100);
        const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove());
        await window.addSection(); const sec = c.querySelector('.section-block'); window.deselectAll(); window.selectSection(sec); window._activeFrame = null;
        const b = new Set(c.querySelectorAll('.frame-block')); await window[add]();
        const f = [...c.querySelectorAll('.frame-block')].find((e) => !b.has(e) && !e.parentElement.closest('.frame-block')); if (!f) return null;
        if (prep) new Function('f', prep)(f);
        window.deselectAll(); f.classList.add('selected'); window._activeFrame = f; window.showFrameProperties(f);
        return f.id;
      }, { add, prep });
      expect(id, `[전제] ${kind} 프레임 만듦`).toBeTruthy();
      await raf(page);
      await rpTab(page, 'component');
      const tab = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]');
      await expect(tab, `[전제] ${kind} — Component 탭이 살아 있다`).toBeEnabled();
      await expect(tab, `[전제] ${kind} — Component 탭이 눌려 있다`).toHaveAttribute('aria-selected', 'true');
      const f = page.locator(`#panel-right ${sel}`).first();
      await expect(f, `★${kind} ${sel} — 패널에 그려졌다(attached)`).toBeAttached();
      await expect(f, `★${kind} ${sel} — Component 탭에서 보인다(visible)`).toBeVisible();
      expect(errs, errs.join(' | ')).toEqual([]);
    });
  }
}
