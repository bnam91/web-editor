/* modal-icon-panel-keyless-section.dom.spec.js — 0.9.13 NEW-현빈QA-MATRIX-EMPTY-SECTION (매트릭스 검사 ⑤ · ModalIcon 행)
 *   모달 아이콘 슬롯 패널(showModalIconProperties)이 그린 뒤 «← 모달 속성으로» 단추를 data-sec 없는 손짠 .prop-section 으로
 *   패널 맨 앞에 꽂는다(prop-modal.js insertBefore) — 머리·키 없는 절 하나. ⑰ 고침(027dfcdb7 buildPanelHTML 빈 칸 거름)은 틀 «안»이라 못 덮는다.
 *   잰다: 패널 몸의 직계 .prop-section 이 모두 «키 있음(data-sec · data-sec-group)» 또는 «이름표 상자(.prop-block-label)» · 돌아가는 단추는 그대로 1개.
 *   대조 = 모달 자기 패널(showModalProperties)도 같은 자로 0. 빨강 기대: b3d2c38d9 = K1 빨강 · K2 초록.
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js modal-icon-panel-keyless --workers=1 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const REPO = path.join(__dirname, '..', '..');
const ORIGIN = 'http://goditor.dom.test';
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };

const HARNESS = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="/css/editor-blocks.css"></head><body>
<div id="canvas"><div class="section-block"><div class="section-inner" id="host" style="width:600px;"></div></div></div>
<div id="panel-right"><div class="panel-body"></div></div>
<script type="module">
  import { makeModalBlock, renderModalBlock } from '/js/blocks/modal-block.js';
  import { showModalProperties, showModalIconProperties } from '/js/props/prop-modal.js';
  import { showIconifyProperties } from '/js/props/prop-iconify.js';
  window.showIconifyProperties = showIconifyProperties;   // 모달 아이콘 세션이 «아이콘블럭 패널»을 그대로 연다
  window.__mk = makeModalBlock;
  window.__render = renderModalBlock;
  window.__open = showModalProperties;
  window.__openIcon = showModalIconProperties;
  window.__ready = true;
</script></body></html>`;

async function boot(page) {
  await page.route(`${ORIGIN}/**`, async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/__harness.html') return route.fulfill({ contentType: 'text/html', body: HARNESS });
    const file = path.join(REPO, url.pathname);
    if (!file.startsWith(REPO) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ contentType: MIME[path.extname(file)] || 'text/plain', body: fs.readFileSync(file) });
  });
  await page.goto(`${ORIGIN}/__harness.html`);
  await page.waitForFunction(() => window.__ready === true);
}


const keyless = (page) => page.evaluate(() => [...document.querySelectorAll('#panel-right .panel-body > .prop-section')]
  .filter((s) => !s.dataset.sec && s.dataset.secGroup == null && !s.querySelector('.prop-block-label'))
  .map((s) => s.textContent.trim().slice(0, 40)));

test.describe('ModalIcon 패널 — 키 없는 절 0', () => {
  test.beforeEach(async ({ page }) => {
    await boot(page);
    await page.evaluate(() => {
      const { row, block } = window.__mk({ variant: 'icon' });
      document.getElementById('host').appendChild(row);
      window.__render(block);
      window.__block = block;
    });
  });

  test('K1 아이콘 슬롯 패널 — 키 없는 절 0 · 돌아가는 단추 1', async ({ page }) => {
    const ok = await page.evaluate(() => window.__openIcon(window.__block));
    expect(ok, '[전제] 아이콘 세션 열림').toBe(true);
    expect(await keyless(page), '★data-sec 없는 손짠 절').toEqual([]);
    expect(await page.locator('#panel-right #mdl-icn-back').count(), '돌아가는 단추').toBe(1);
    await page.locator('#mdl-icn-back').click();
    await expect.poll(() => page.evaluate(() => !!document.querySelector('#panel-right [data-sec]') && !document.getElementById('mdl-icn-back')), { message: '단추 → 모달 속성으로' }).toBe(true);
  });

  /* K3 RP-STD2-MATRIX-B15(시트 0.9.14 137행) — 틀 밖 DOM 0: 그린 «뒤» 깎기·꽂기 없이 틀(renderPanel)이 한 번에 그린다.
   *   잰다(패널 몸 MutationObserver): 아이콘 정렬 줄(#icn-align-group)이 «그렸다가 지워짐» 0 · 돌아가는 단추가 «따로 꽂힘»(addedNodes 에 바로 #mdl-icn-back) 0.
   *   꼴·id 그대로: 단추 = 이름표 상자 맨 앞 · #mdl-icn-back · 글자 «← 모달 속성으로» · 정렬 줄 0 · 빈 Layout 머리 0. */
  test('K3 B15 아이콘 슬롯 패널 — 그린 뒤 깎기·꽂기 0 · 단추 꼴·자리 그대로', async ({ page }) => {
    const rec = await page.evaluate(() => {
      const body = document.querySelector('#panel-right .panel-body'), log = { trimmed: 0, injected: 0 };
      const has = (n, sel) => n.nodeType === 1 && (n.matches(sel) || !!n.querySelector(sel));
      const mo = new MutationObserver((rs) => { for (const r of rs) {
        for (const n of r.removedNodes) if (has(n, '#icn-align-group') && !document.contains(n)) log.trimmed++;
        for (const n of r.addedNodes) if (n.nodeType === 1 && n.id === 'mdl-icn-back') log.injected++;
      } });
      mo.observe(body, { childList: true, subtree: true });
      window.__openIcon(window.__block);
      return new Promise((res) => setTimeout(() => { mo.disconnect(); res(log); }, 0));
    });
    expect(rec, '★그린 뒤 깎기·꽂기').toEqual({ trimmed: 0, injected: 0 });
    const look = await page.evaluate(() => {
      const b = document.getElementById('mdl-icn-back'), head = b?.parentElement;
      return { first: head?.firstElementChild === b, inLabelBox: !!head?.querySelector(':scope > .prop-block-label'), text: b?.textContent, cls: b?.className,
        align: document.querySelectorAll('#panel-right #icn-align-group').length, layoutHeads: [...document.querySelectorAll('#panel-right [data-sec="layout"]')].filter((s) => !s.querySelector('.prop-sec-body > *')).length };
    });
    expect(look, '꼴·자리 그대로').toEqual({ first: true, inLabelBox: true, text: '← 모달 속성으로', cls: 'prop-btn-full', align: 0, layoutHeads: 0 });
  });

  test('K2 대조 — 모달 자기 패널도 키 없는 절 0', async ({ page }) => {
    await page.evaluate(() => window.__open(window.__block));
    expect(await keyless(page)).toEqual([]);
  });
});
