/* overlay-drag-elastic-resist.dom.spec.js — 2026-09-16k 현빈 지시:
 * "커맨드를 누르고 드래그해야지만 나가게 할 필요가 있어? 나는 지금처럼 마그네틱이라 해야
 * 되나 방울에 넣고 나오고 그런거거든? ... 넣고 나갈때 둘다 저항이 있으면 돼 살짝 턱이 있는
 * 느낌도 괜찮고"
 *
 * ★변경 — 기존엔 ⌘(Cmd)를 눌러야만 섹션 경계 밖으로 나갈 수 있었다(하드 클램프가 기본).
 *   이제 기본 드래그 자체가 «탄성 클램프»(js/props/prop-text-wireup-overlay.js의
 *   _elasticAxis/_elasticClampToSection)를 쓴다 — 경계를 넘는 만큼(over)을 RESIST_ZONE(40
 *   로컬px) 안에서는 RESIST_FACTOR(0.35)로 눌러 «무겁게» 움직이다가, 그 구간을 다 채우면
 *   그 지점부터 1:1로 완전히 자유(방울이 막을 뚫고 나가는 느낌). 위치 기반 순수 함수라
 *   나갈 때·들어올 때 같은 곡선을 그대로 타 — 재진입도 자동으로 대칭 저항이 걸린다.
 *   ⌘는 이 저항을 완전히 끄는 파워유저 단축키로 남는다.
 *
 * ⛔앱을 «안» 띄운다 — 고디터 인스턴스·MCP 9345 대역 무접촉. prop-text-wireup-overlay.js
 *   원본을 실제 ES 모듈로 그대로 로드해서 진짜 mousedown/mousemove/mouseup(Playwright
 *   page.mouse, 합성 dispatchEvent 아님)으로 돌린다.
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js overlay-drag-elastic-resist
 */
const { test, expect } = require('@playwright/test'); const { waitStableRect } = require('./_root-harness.js');
const fs = require('fs');
const path = require('path');

const REPO = path.join(__dirname, '..', '..');
const ORIGIN = 'http://goditor.dom.test';
const OVERLAY_JS = fs.readFileSync(path.join(REPO, 'js/props/prop-text-wireup-overlay.js'), 'utf8');
const FRAME_GEOMETRY_JS = fs.readFileSync(path.join(REPO, 'js/frame-geometry.js'), 'utf8');
/* ★2026-09-20 — 오버레이 알맹이가 js/overlay-float.js 로 이관됐다(0920b-overlay-extend).
   prop-text-wireup-overlay.js 는 이제 그 모듈을 import 하는 얇은 배선이라 같이 서빙한다. */
const OVERLAY_FLOAT_JS = fs.readFileSync(path.join(REPO, 'js/overlay-float.js'), 'utf8');
const SHAPE_FRAME_JS = fs.readFileSync(path.join(REPO, 'js/shape-frame.js'), 'utf8');

const RESIST_ZONE_SCREEN_PX = 40;
const MAGNET_ZONE_SCREEN_PX = 10;
const MAGNET_FRACTION = MAGNET_ZONE_SCREEN_PX / RESIST_ZONE_SCREEN_PX;
const RESIST_FACTOR = 0.35;
/* 원본 _elasticAxis와 같은 식 — 테스트가 기대값을 독립적으로 계산한다(원본을 베껴 항상
   맞는 게 아니라, 같은 수학을 테스트 쪽에서도 재도출). zone은 «로컬 단위로 환산된» 저항폭
   (zoom 100%면 RESIST_ZONE_SCREEN_PX와 같다 — 기본 인자로 기존 테스트 호환). 경계 바로
   옆(zone*MAGNET_FRACTION)은 마그네틱 캐치 — 위치가 경계값에 딱 붙어 고정된다(2026-09-16m). */
function expectedElastic(raw, boundMax, zone = RESIST_ZONE_SCREEN_PX) {
  const magnet = zone * MAGNET_FRACTION;
  if (raw < 0) {
    const over = -raw;
    if (over <= magnet) return 0;
    return over <= zone ? -((over - magnet) * RESIST_FACTOR) : -((zone - magnet) * RESIST_FACTOR + (over - zone));
  }
  if (raw > boundMax) {
    const over = raw - boundMax;
    if (over <= magnet) return boundMax;
    return over <= zone ? boundMax + (over - magnet) * RESIST_FACTOR : boundMax + (zone - magnet) * RESIST_FACTOR + (over - zone);
  }
  return raw;
}

async function boot(page, { rotationDeg = 0, zoom = 100, boxW = 300, boxH = 40, secW = 800, secH = 600, hardClampRegression = false, zoomObliviousZoneRegression = false, noMagnetRegression = false } = {}) {
  await page.route(`${ORIGIN}/**`, async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/__harness.html') {
      return route.fulfill({
        contentType: 'text/html',
        body: `<!doctype html><html><head><meta charset="utf-8">
          <style>
            * { box-sizing: border-box; }
            body { margin: 0; }
            .section-block { position: relative; width: ${secW}px; height: ${secH}px; background: #fff; }
            .frame-block[data-text-frame="true"] {
              position: absolute; width: ${boxW}px; height: ${boxH}px;
              transform-origin: center center;
              background: rgba(0,0,255,0.15);
            }
          </style>
          <script type="module" src="/props/overlay-wireup.js"></script>
          </head><body>
          <div class="section-block" id="sec1">
            <div class="frame-block" data-text-frame="true" data-overlay-block="true" id="tf1"
                 ${rotationDeg ? `data-rotation="${rotationDeg}"` : ''}
                 style="left:0px; top:100px; transform: rotate(${rotationDeg}deg);">
              <div class="tb-h2" contenteditable="false" id="txt1" style="width:100%;height:100%;">텍스트</div>
            </div>
          </div>
          <script>
            window.currentZoom = ${zoom};
            window.pushHistory = () => {};
            window.scheduleAutoSave = () => {};
            window.triggerAutoSave = () => {};
            window._findSectionAt = () => null;
            ${hardClampRegression ? `
            // ★양성대조용 — 옛 하드클램프를 흉내내 탄성 파일 안의 _elasticClampToSection을
            // 무력화할 순 없으니(모듈 내부 함수), 대신 window._clampToSection을 하드클램프로
            // 세팅해 "탄성 대신 하드클램프를 썼다면" 시나리오를 별도 핸들러로 재현한다.
            const posEl = document.getElementById('tf1');
            posEl.addEventListener('mousedown', e => {
              const startLeft = parseFloat(posEl.style.left) || 0;
              const startClientX = e.clientX;
              const onMove = ev => {
                const raw = startLeft + (ev.clientX - startClientX) / ${zoom / 100};
                const maxX = ${secW} - ${boxW};
                posEl.style.left = Math.max(0, Math.min(maxX, raw)) + 'px';
              };
              const onUp = () => { document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp); };
              document.addEventListener('mousemove', onMove);
              document.addEventListener('mouseup', onUp);
            }, true);
            ` : ''}
            ${zoomObliviousZoneRegression ? `
            // ★양성대조용 — 2026-09-16l 고치기 «전» 버그를 흉내낸다: RESIST_ZONE을 zoom으로
            // 안 나누고 로컬 40px 그대로 쓰면(옛 코드), 낮은 줌에서 저항 구간이 화면상 아주
            // 좁아진다(zoom 40%면 화면 16px밖에 안 됨).
            const posEl = document.getElementById('tf1');
            const zoomFrac = ${zoom / 100};
            posEl.addEventListener('mousedown', e => {
              const startLeft = parseFloat(posEl.style.left) || 0;
              const startClientX = e.clientX;
              const onMove = ev => {
                const raw = startLeft + (ev.clientX - startClientX) / zoomFrac;
                const boundMax = ${secW} - ${boxW};
                const zone = 40; // ⛔zoom으로 안 나눈 옛 고정 로컬 상수 — 이게 회귀 지점
                let out = raw;
                if (raw < 0) {
                  const over = -raw;
                  out = over <= zone ? -(over * 0.35) : -(zone * 0.35 + (over - zone));
                } else if (raw > boundMax) {
                  const over = raw - boundMax;
                  out = over <= zone ? boundMax + over * 0.35 : boundMax + zone * 0.35 + (over - zone);
                }
                posEl.style.left = out + 'px';
              };
              const onUp = () => { document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp); };
              document.addEventListener('mousemove', onMove);
              document.addEventListener('mouseup', onUp);
            }, true);
            ` : ''}
            ${noMagnetRegression ? `
            // ★양성대조용 — 2026-09-16m 고치기 «전» 버그를 흉내낸다: magnet 캐치 없이
            // 저항 커브만(0.35배 감쇠) 그대로 — 경계 바로 옆에서도 «조금씩» 움직인다.
            const posEl = document.getElementById('tf1');
            const zoomFrac = ${zoom / 100};
            posEl.addEventListener('mousedown', e => {
              const startLeft = parseFloat(posEl.style.left) || 0;
              const startClientX = e.clientX;
              const onMove = ev => {
                const raw = startLeft + (ev.clientX - startClientX) / zoomFrac;
                const boundMax = ${secW} - ${boxW};
                const zone = 40;   // magnet 없음 — over 전체를 0.35배로만 누른다
                let out = raw;
                if (raw < 0) {
                  const over = -raw;
                  out = over <= zone ? -(over * 0.35) : -(zone * 0.35 + (over - zone));
                } else if (raw > boundMax) {
                  const over = raw - boundMax;
                  out = over <= zone ? boundMax + over * 0.35 : boundMax + zone * 0.35 + (over - zone);
                }
                posEl.style.left = out + 'px';
              };
              const onUp = () => { document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp); };
              document.addEventListener('mousemove', onMove);
              document.addEventListener('mouseup', onUp);
            }, true);
            ` : ''}
          </script>
          </body></html>`,
      });
    }
    if (url.pathname === '/props/overlay-wireup.js') {
      return route.fulfill({ contentType: 'application/javascript', body: OVERLAY_JS });
    }
    if (url.pathname === '/frame-geometry.js') {
      return route.fulfill({ contentType: 'application/javascript', body: FRAME_GEOMETRY_JS });
    }
    if (url.pathname === '/overlay-float.js') {
      return route.fulfill({ contentType: 'application/javascript', body: OVERLAY_FLOAT_JS });
    }
    if (url.pathname === '/shape-frame.js') {
      return route.fulfill({ contentType: 'application/javascript', body: SHAPE_FRAME_JS });
    }
    return route.fulfill({ status: 404, body: '' });
  });
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(`${ORIGIN}/__harness.html`);
  if (!hardClampRegression && !zoomObliviousZoneRegression && !noMagnetRegression) {
    await page.waitForFunction(() => !!window._bindOverlayMoveDrag);
    await page.evaluate(() => window._bindOverlayMoveDrag(document.getElementById('tf1')));
  }
  return errs;
}

async function centerOf(page, id) {
  return waitStableRect(page, `#${id}`).then((r) => ({
    x: r.left + r.width / 2,
    y: r.top + r.height / 2,
  }));
}

/* ★여러 지점을 «거쳐» 끄는 판 — ⑴델타 0(나갔다 제자리로)을 재려면 중간 이동이 필요하고
   (dragBy(0,0)은 3px 임계에 걸려 onMove 가 아예 안 돈다) ⑵드래그 «도중»에 ⌘를 눌렀다 뗐다
   하는 경로를 재려면 스텝 사이에 키를 넣어야 한다.
   steps = [[dx,dy], ...] 는 «누른 자리 기준» 누적 오프셋(화면px). metaDownAt/metaUpAt 은
   그 스텝 «직전»에 ⌘를 누르거나 뗀다. */
/* 180(AUDIT1128-OVERLAY-DROP-LAG-01 · 지디 261202 = Figma) — 놓는 순간은 커서 자리로 간다. 이 파일이 재는 «손맛»(자석·저항 곡선)은 끄는 «중» 자리라
   두 끌기 도우미가 놓기 직전 자리를 window.__mid 에 남기고, 놓은 뒤 자리를 재던 칸(E1·E2·E3·M1·M2·E6·C8·C9·C12)은 그것을 읽는다(곡선 수는 무변). */
async function stashMid(page) { await page.evaluate(() => { const el = document.getElementById('tf1'); window.__mid = { left: parseFloat(el.style.left), top: parseFloat(el.style.top) }; }); }
const mid = (page) => page.evaluate(() => window.__mid.left);

async function dragPath(page, fromId, steps, { meta = false, metaDownAt = null, metaUpAt = null } = {}) {
  const c = await centerOf(page, fromId);
  let metaHeld = false;
  if (meta) { await page.keyboard.down('Meta'); metaHeld = true; }
  await page.mouse.move(c.x, c.y);
  await page.mouse.down();
  for (let i = 0; i < steps.length; i++) {
    if (metaDownAt === i) { await page.keyboard.down('Meta'); metaHeld = true; }
    if (metaUpAt === i) { await page.keyboard.up('Meta'); metaHeld = false; }
    await page.mouse.move(c.x + steps[i][0], c.y + steps[i][1]);
  }
  await stashMid(page);
  await page.mouse.up();
  if (metaHeld) await page.keyboard.up('Meta');
}

async function dragBy(page, fromId, dxPage, dyPage, { meta = false } = {}) {
  const c = await centerOf(page, fromId);
  if (meta) await page.keyboard.down('Meta');
  await page.mouse.move(c.x, c.y);
  await page.mouse.down();
  await page.mouse.move(c.x + dxPage / 2, c.y + dyPage / 2);
  await page.mouse.move(c.x + dxPage, c.y + dyPage);
  await stashMid(page);
  await page.mouse.up();
  if (meta) await page.keyboard.up('Meta');
}

/* _applyOverlayPos가 Math.round를 거치므로(SSOT — dataset.offsetX/Y는 정수) 기대값과 최대
   0.5px 반올림 오차가 날 수 있다. toBeCloseTo(x,0)의 임계(0.5)는 부동소수점 경계에서 그
   0.5 자체와 부딪혀 깨지므로, 1px 여유를 명시적으로 준다. */
function expectNear(left, expected, msg) {
  expect(Math.abs(left - expected), `${msg}: left=${left}, expected=${expected}`).toBeLessThanOrEqual(1);
}

test('전제 — window._bindOverlayMoveDrag가 실제로 로드된다', async ({ page }) => {
  const errs = await boot(page);
  expect(errs, `pageerror: ${errs.join(' | ')}`).toEqual([]);
});

test('E1 저항구간 안(magnet<over<=zone) — 화면 20px 왼쪽 드래그는 로컬 -3.5px 근처로 눌린다', async ({ page }) => {
  await boot(page, { zoom: 100, boxW: 300, boxH: 40, secW: 800, secH: 600 });
  await dragBy(page, 'tf1', -20, 0);
  const left = await mid(page);   // 180 — 손맛은 «끄는 중» 자리(놓으면 커서 자리 · overlay-drop-at-cursor)
  const expected = expectedElastic(-20, 500); // boundMax = secW-boxW = 500, magnet(10) 지나 저항구간
  expectNear(left, expected, `raw=-20일 때 기대 저항값(${expected})과 다르다: left=${left}`);
  expect(Math.abs(left), `저항 없이 그대로 -20 움직였다(고침 전 하드클램프/무저항과 구분 안 됨)`).toBeLessThan(15);
});

test('E2 저항구간을 다 채우고 나가면(over>40) 그 지점부터 1:1로 완전히 자유롭다', async ({ page }) => {
  await boot(page, { zoom: 100, boxW: 300, boxH: 40, secW: 800, secH: 600 });
  await dragBy(page, 'tf1', -100, 0);
  const left = await mid(page);   // 180 — 손맛은 «끄는 중» 자리(놓으면 커서 자리 · overlay-drop-at-cursor)
  const expected = expectedElastic(-100, 500); // = -((40-10)*0.35 + 60) = -70.5
  expectNear(left, expected, `raw=-100일 때 기대값(${expected})과 다르다: left=${left}`);
  // ★옛 하드클램프였다면 0에서 뚝 멈췄을 것 — 실제로는 경계(0)를 넘어 음수로 나갔다.
  expect(left, `섹션 경계(0)를 못 넘었다 — 하드클램프로 되돌아간 회귀`).toBeLessThan(-1);
});

/* ★2026-09-20(int/0920b QA 반영) — 이 검사의 «기준선»이 바뀌었다.
   옛 판은 저장된 left(-74)를 «raw» 자리에 도로 넣어 탄성을 «두 번» 걸었다. 그 결과
   블록을 건드리기만 해도(델타 0) -74 → -44.5 로 경계 쪽으로 툭 되감겼다 —
   현빈 실사용 증상 「오른쪽으로 끌었는데 왼쪽으로 간다」의 뿌리다.
   지금은 드래그 시작에 «출력 → raw»(_elasticAxisInverse)로 한 번 되돌린 뒤 델타를 더한다.
   ⇒ -74 는 raw -103.5 에서 온 자리다(=elastic(-103.5) = -74). 이 검사의 «뜻»
     (재진입해도 같은 곡선으로 저항이 걸린다)은 그대로 두고 기대값만 그 규약으로 다시 잡는다. */
const RAW_OF_M74 = -((74 - (RESIST_ZONE_SCREEN_PX - MAGNET_ZONE_SCREEN_PX) * RESIST_FACTOR) + RESIST_ZONE_SCREEN_PX);  // = -103.5
test('E3-0 ★제자리 — 섹션 밖(-74)에서 끌었다 놓아도 «델타 0 이면» 자리가 안 변한다', async ({ page }) => {
  await boot(page, { zoom: 100, boxW: 300, boxH: 40, secW: 800, secH: 600 });
  await page.evaluate(() => { document.getElementById('tf1').style.left = '-74px'; });
  await dragBy(page, 'tf1', 0, 0);
  const left = await page.evaluate(() => parseFloat(document.getElementById('tf1').style.left));
  expectNear(left, -74, `건드리기만 했는데 자리가 움직였다(탄성 이중적용)`);
});

test('E3 재진입 — 이미 저항구간 밖(-74)에서 오른쪽으로 끌면 다시 같은 곡선으로 저항이 걸린다(대칭)', async ({ page }) => {
  await boot(page, { zoom: 100, boxW: 300, boxH: 40, secW: 800, secH: 600 });
  await page.evaluate(() => { document.getElementById('tf1').style.left = '-74px'; });
  await dragBy(page, 'tf1', 80, 0); // raw = -103.5 + 80 = -23.5 (magnet 지나 저항구간 «안»)
  const left = await mid(page);   // 180 — 손맛은 «끄는 중» 자리(놓으면 커서 자리 · overlay-drop-at-cursor)
  const raw = RAW_OF_M74 + 80;
  const expected = expectedElastic(raw, 500); // -((23.5-10)*0.35) = -4.725
  expectNear(left, expected, `재진입 시 기대 저항값(${expected})과 다르다: left=${left}`);
  // ★저항이 «실제로» 걸렸나 — 저항이 없었다면 raw(-23.5) 그대로였을 것이다.
  expect(Math.abs(left - raw), '저항이 안 걸렸다 — raw 그대로 움직였다(곡선이 사라진 회귀)').toBeGreaterThan(5);
});

test('E4 ⌘(Cmd) 드래그 — 저항을 완전히 끄고 1:1 자유이동(파워유저 단축키)', async ({ page }) => {
  await boot(page, { zoom: 100, boxW: 300, boxH: 40, secW: 800, secH: 600 });
  await dragBy(page, 'tf1', -100, 0, { meta: true });
  const left = await page.evaluate(() => parseFloat(document.getElementById('tf1').style.left));
  // ⌘는 trulyFree — 탄성 클램프 자체를 안 태운다. raw 그대로.
  expect(left, `⌘ 드래그인데 저항이 걸렸다(raw=-100 그대로여야 함): left=${left}`).toBeCloseTo(-100, 0);
});

test('E5 [양성대조] 탄성 대신 하드클램프였다면 E2 기대값(-70.5)이 안 나오고 0에서 멈춘다', async ({ page }) => {
  await boot(page, { zoom: 100, boxW: 300, boxH: 40, secW: 800, secH: 600, hardClampRegression: true });
  await dragBy(page, 'tf1', -100, 0);
  const left = await page.evaluate(() => parseFloat(document.getElementById('tf1').style.left));
  expect(left, `양성대조가 재현 안 됨 — 하드클램프도 -70.5 근처로 나갔다면 E2가 이 회귀를 못 잡는다는 뜻`).toBe(0);
});

/* ── M. 마그네틱 캐치(2026-09-16m 현빈 실측 — "지금도 없는거 같은데?" → "아니면 살짝
 * 마그네틱 기능이 있으면 나으려나?") ──
 * 부드러운 감쇠 커브만으로는 빠른 실제 드래그에서 저항이 잘 안 느껴진다는 실측 피드백에 따라,
 * 경계 바로 옆(화면 10px, magnet = zone*MAGNET_FRACTION)은 위치가 경계값에 «딱 붙어 고정»
 * 되는 캐치 구간을 추가했다 — 커서가 그만큼 지나가도 블록은 안 움직인다.
 */
test('M1 ★핵심 — magnet구간 안(over<=10)에서는 경계값에 «딱 붙어» 전혀 안 움직인다', async ({ page }) => {
  await boot(page, { zoom: 100, boxW: 300, boxH: 40, secW: 800, secH: 600 });
  await dragBy(page, 'tf1', -7, 0); // over=7 <= magnet(10)
  const left = await mid(page);   // 180 — 손맛은 «끄는 중» 자리(놓으면 커서 자리 · overlay-drop-at-cursor)
  expect(left, `magnet구간 안인데도 경계(0)에 안 붙고 움직였다: left=${left}`).toBe(0);
});

test('M2 magnet구간을 넘으면(over>10) 그때부터 저항 커브를 따라 움직이기 시작한다', async ({ page }) => {
  await boot(page, { zoom: 100, boxW: 300, boxH: 40, secW: 800, secH: 600 });
  await dragBy(page, 'tf1', -15, 0); // over=15 > magnet(10)
  const left = await mid(page);   // 180 — 손맛은 «끄는 중» 자리(놓으면 커서 자리 · overlay-drop-at-cursor)
  const expected = expectedElastic(-15, 500); // -((15-10)*0.35) = -1.75
  expectNear(left, expected, `magnet 넘은 뒤 기대값(${expected})과 다르다: left=${left}`);
  expect(left, `magnet구간을 넘었는데도 여전히 0에 붙어 있다 — 캐치가 안 풀리는 회귀`).toBeLessThan(0);
});

test('M3 [양성대조] magnet 캐치가 없으면 M1의 -7 드래그도 이미 움직인다(0이 안 나옴)', async ({ page }) => {
  await boot(page, { zoom: 100, boxW: 300, boxH: 40, secW: 800, secH: 600, noMagnetRegression: true });
  await dragBy(page, 'tf1', -7, 0);
  const left = await page.evaluate(() => parseFloat(document.getElementById('tf1').style.left));
  expect(left, `양성대조가 재현 안 됨 — magnet 없이도 -7 드래그가 0으로 나오면 M1이 이 회귀를 못 잡는다는 뜻`).not.toBe(0);
});

/* ── F. 줌 무관 저항폭(2026-09-16l 현빈 실측 — "섹션 밖으로 옮길 때 약간의 저항도 없니
 * 지금은? 마그네틱같은") ──
 * 저항 존(RESIST_ZONE)이 «로컬 단위» 상수로 고정돼 있으면, 화면 픽셀로는 zoom을 곱한 값이라
 * 낮은 줌(예: 40%)에서는 저항구간이 화면상 아주 좁아져(40px → 16px) 실제 마우스 드래그로는
 * 거의 못 느낀다. 저항은 매 드래그 시점의 zoom으로 나눠 «화면 픽셀 기준»으로 일정해야 한다.
 */
test('E6 ★핵심 — 줌 40%에서도 저항폭은 «화면 30px» 기준으로 일정하다(로컬 40px 아님)', async ({ page }) => {
  await boot(page, { zoom: 40, boxW: 300, boxH: 40, secW: 800, secH: 600 });
  await page.evaluate(() => { document.getElementById('tf1').style.left = '500px'; }); // 경계(boundMax=500)에 둔다
  await dragBy(page, 'tf1', 30, 0); // 화면 30px만 오른쪽으로 — 옛(줌 무관) 버그라면 이미 저항구간(화면 16px) 밖
  const left = await mid(page);   // 180 — 손맛은 «끄는 중» 자리(놓으면 커서 자리 · overlay-drop-at-cursor)
  // 로컬 delta = 30 / 0.4 = 75. zone(로컬) = 40(화면px) / 0.4 = 100 → over=75<=100, 저항구간 안.
  const expected = expectedElastic(500 + 30 / 0.4, 500, 40 / 0.4); // ≈ 526.25
  expectNear(left, expected, `줌 40%에서 화면 30px 드래그의 기대 저항값(${expected})과 다르다: left=${left}`);
  // ★옛(줌 무관 로컬 40px 고정) 버그였다면 이미 저항구간을 벗어나 1:1 자유였을 것(≈549, 훨씬 큼).
  expect(left, `줌 낮을 때 저항이 화면상 너무 일찍 끝났다 — 로컬 고정폭 회귀`).toBeLessThan(540);
});

test('E7 [양성대조] 저항폭을 zoom으로 안 나눈 옛 산식이면 E6가 실패한다(화면 30px에 이미 자유)', async ({ page }) => {
  await boot(page, { zoom: 40, boxW: 300, boxH: 40, secW: 800, secH: 600, zoomObliviousZoneRegression: true });
  await page.evaluate(() => { document.getElementById('tf1').style.left = '500px'; });
  await dragBy(page, 'tf1', 30, 0);
  const left = await page.evaluate(() => parseFloat(document.getElementById('tf1').style.left));
  // 옛 산식: zone=40(로컬 고정), over=75>40 → 자유구간: 500+40*0.35+(75-40)=549.
  expect(left, `양성대조가 재현 안 됨 — 옛(줌 무관) 산식도 E6와 같은 값이 나오면 E6가 이 회귀를 못 잡는다는 뜻`).toBeCloseTo(549, 0);
});

/* ══ C. ⌘(Cmd) 경로의 «항등성» — T-037 ⑨ (2026-09-22) ═══════════════════════════════════
 * 증상(실측 줌 40%, 오버레이 글자를 섹션 «밖»에 둔 채 ⌘를 누르고 끌기 시작):
 *   커서 +4 화면px → ⌘ 없음 +4px(맞음) / ⌘ 있음 +34px(튐). 세로로만 끌어도 가로가 +74 튀었다.
 * 뿌리: mousedown 이 _elasticAxisInverse 를 «조건 없이» 태우는데 정방향
 *   (_elasticClampToSection)은 ⌘가 아닐 때만 탄다 ⇒ ⌘면 역함수 «출력»이 그대로 좌표가 된다.
 * 그래서 이 묶음이 재는 건 «⌘ 경로의 항등성» 하나다 — 델타 0 이면 제자리, 델타 N 이면 정확히 N.
 * ⛔E4(⌘ 1:1)는 이걸 못 잡는다 — 거기는 섹션 «안»(left:0, 경계 위)에서 시작해
 *   inverse 가 항등이라 결함이 안 드러난다. 시작 자리가 섹션 «밖»이어야 난다.
 * ⚠️기대값은 «저장된 자리(-74) + 화면델타/zoom» 이다 — raw(-103.5)가 아니다.
 */
const OUT_LEFT = -74;   // 섹션 밖 — elastic 출력값(= raw -103.5 의 상)

test('C1 ★⌘ 제자리 — 섹션 밖(-74)에서 ⌘로 끌었다 제자리로 돌아오면 자리가 그대로다(항등)', async ({ page }) => {
  await boot(page, { zoom: 100, boxW: 300, boxH: 40, secW: 800, secH: 600 });
  await page.evaluate((L) => { document.getElementById('tf1').style.left = L + 'px'; }, OUT_LEFT);
  await dragPath(page, 'tf1', [[40, 0], [20, 0], [0, 0]], { meta: true });
  const left = await page.evaluate(() => parseFloat(document.getElementById('tf1').style.left));
  expectNear(left, OUT_LEFT, `⌘ 드래그가 제자리로 돌아왔는데 자리가 바뀌었다(역함수만 걸린 순간이동)`);
});

test('C2 ★⌘ 1:1(가로) — 섹션 밖(-74)에서 ⌘로 화면 +40 끌면 정확히 +40 만 움직인다', async ({ page }) => {
  await boot(page, { zoom: 100, boxW: 300, boxH: 40, secW: 800, secH: 600 });
  await page.evaluate((L) => { document.getElementById('tf1').style.left = L + 'px'; }, OUT_LEFT);
  await dragPath(page, 'tf1', [[20, 0], [40, 0]], { meta: true });
  const left = await page.evaluate(() => parseFloat(document.getElementById('tf1').style.left));
  expectNear(left, OUT_LEFT + 40, `⌘ 가로 드래그가 1:1이 아니다(커서 +40, 블록 ${left - OUT_LEFT})`);
});

test('C3 ★⌘ 세로만 끌었는데 가로가 튀지 않는다 — 두 축 모두 1:1', async ({ page }) => {
  await boot(page, { zoom: 100, boxW: 300, boxH: 40, secW: 800, secH: 600 });
  // top 640 = 경계(boundMax=560) 밖 80 → raw 669.5. 가로도 섹션 밖(-74)에 둔다.
  await page.evaluate((L) => {
    const el = document.getElementById('tf1');
    el.style.left = L + 'px'; el.style.top = '640px';
  }, OUT_LEFT);
  await dragPath(page, 'tf1', [[0, 20], [0, 40]], { meta: true });
  const pos = await page.evaluate(() => {
    const el = document.getElementById('tf1');
    return { left: parseFloat(el.style.left), top: parseFloat(el.style.top) };
  });
  expectNear(pos.left, OUT_LEFT, `세로로만 끌었는데 가로가 움직였다(가로축 역함수 단독적용)`);
  expectNear(pos.top, 640 + 40, `⌘ 세로 드래그가 1:1이 아니다(커서 +40, 블록 ${pos.top - 640})`);
});

test('C4 ★⌘ 대각선 — 두 축이 같이 1:1', async ({ page }) => {
  await boot(page, { zoom: 100, boxW: 300, boxH: 40, secW: 800, secH: 600 });
  await page.evaluate((L) => {
    const el = document.getElementById('tf1');
    el.style.left = L + 'px'; el.style.top = '640px';
  }, OUT_LEFT);
  await dragPath(page, 'tf1', [[20, 20], [40, 40]], { meta: true });
  const pos = await page.evaluate(() => {
    const el = document.getElementById('tf1');
    return { left: parseFloat(el.style.left), top: parseFloat(el.style.top) };
  });
  expectNear(pos.left, OUT_LEFT + 40, `⌘ 대각선의 가로가 1:1이 아니다`);
  expectNear(pos.top, 640 + 40, `⌘ 대각선의 세로가 1:1이 아니다`);
});

test('C5 ⌘ 줌 40% — 화면 델타를 zoom으로 나눈 만큼만 정확히 움직인다(섹션 밖 시작)', async ({ page }) => {
  await boot(page, { zoom: 40, boxW: 300, boxH: 40, secW: 800, secH: 600 });
  await page.evaluate(() => { document.getElementById('tf1').style.left = '600px'; });  // boundMax 500 밖
  await dragPath(page, 'tf1', [[8, 0], [16, 0]], { meta: true });
  const left = await page.evaluate(() => parseFloat(document.getElementById('tf1').style.left));
  expectNear(left, 600 + 16 / 0.4, `줌 40% ⌘ 드래그가 1:1이 아니다: left=${left}`);
});

test('C6 ★섹션 «안»에서 시작하면 ⌘ 유무가 같은 결과다(정방향도 항등이라 짝이 맞는다)', async ({ page }) => {
  for (const meta of [false, true]) {
    await boot(page, { zoom: 100, boxW: 300, boxH: 40, secW: 800, secH: 600 });
    await page.evaluate(() => { document.getElementById('tf1').style.left = '100px'; });
    await dragPath(page, 'tf1', [[20, 0], [40, 0]], { meta });
    const left = await page.evaluate(() => parseFloat(document.getElementById('tf1').style.left));
    expectNear(left, 140, `섹션 안 시작 + ⌘=${meta} 에서 1:1이 아니다: left=${left}`);
  }
});

test('C7 드래그 «도중»에 ⌘를 누르면 그 순간 안 튀고 거기서부터 1:1이다', async ({ page }) => {
  await boot(page, { zoom: 100, boxW: 300, boxH: 40, secW: 800, secH: 600 });
  await page.evaluate((L) => { document.getElementById('tf1').style.left = L + 'px'; }, OUT_LEFT);
  // ⌘ 없이 +20 까지: raw(-103.5)+20 = -83.5 → elastic 출력 -54. 거기서 ⌘를 누르고 +60 까지.
  await dragPath(page, 'tf1', [[10, 0], [20, 0], [40, 0], [60, 0]], { metaDownAt: 2 });
  const left = await page.evaluate(() => parseFloat(document.getElementById('tf1').style.left));
  expectNear(left, -54 + 40, `⌘를 도중에 누른 순간 자리가 튀었다: left=${left}`);
});

test('C8 드래그 «도중»에 ⌘를 떼면 그 순간 안 튀고 «저항이 다시» 걸린다(탄성 보존)', async ({ page }) => {
  await boot(page, { zoom: 100, boxW: 300, boxH: 40, secW: 800, secH: 600 });
  await page.evaluate(() => { document.getElementById('tf1').style.left = '500px'; });  // 경계(boundMax=500) 위
  /* ⌘로 화면 +5 → 저항 없이 505(⌘ 아니었다면 magnet 캐치로 500에 붙어 있었을 자리).
     거기서 ⌘를 떼고 +15 까지 마저 끈다. 떼는 순간 505 를 raw(524.29)로 되돌려 이어가므로
     자리는 안 튀고, 그 뒤 10px 는 저항 커브를 탄다 → 505 → 508.5 (1:1이면 515였을 것). */
  await dragPath(page, 'tf1', [[5, 0], [10, 0], [15, 0]], { meta: true, metaUpAt: 1 });
  const left = await mid(page);   // 180 — 손맛은 «끄는 중» 자리(놓으면 커서 자리 · overlay-drop-at-cursor)
  const rawAt505 = (505 - 500) / RESIST_FACTOR + MAGNET_ZONE_SCREEN_PX + 500;   // = 524.286
  const expected = expectedElastic(rawAt505 + 10, 500);                          // = 508.5
  expectNear(left, expected, `⌘를 도중에 뗀 뒤 기대값(${expected})과 다르다`);
  expect(Math.abs(left - 515), `⌘를 뗐는데 저항이 안 돌아왔다 — 1:1(515) 그대로다: left=${left}`).toBeGreaterThan(3);
});

/* ⛔C8 을 «섹션 왼쪽 밖»(left:-200)으로 짰다가 한 번 헛돌았다 — 폭 300 블록의 중심이
   화면 x=-50 이라 page.mouse 가 닿질 못해 mousedown 자체가 안 걸렸고, 고치기 전·후가
   똑같이 «안 움직임»(-200)으로 나왔다. 재는 자리는 뷰포트 «안»에 둬야 한다. */

/* ══ ⑯⑰⑱ — 카드가 «사양»으로 정한 감촉을 숫자로 잠근다 (2026-09-22 인계값) ═════════════
 * ⑮ 오버레이 글자를 섹션 가장자리로 끌어 본다: 가장자리에서 잠깐 뻑뻑해졌다가 계속 끌면 나가는지
 * ⑯ 밖에 있는 글자를 다시 섹션 안으로 끌어 본다: 들어올 때도 «같은» 저항이 있는지
 * ⑰ ⌘를 누른 채 끌면 저항 없이 매끈하게 움직이는지
 * ⑱ 가장자리 «한참 안쪽»에서는 저항이 전혀 없는지
 * ★현빈이 2026-09-16 밤에 정한 «의도된 감촉»이다 — 버그가 아니라 지켜야 할 사양.
 * ⛔⑨(⌘ 경로)를 고치느라 _elasticAxisInverse 에 조건을 잘못 걸면 ⑯이 «조용히» 깨진다
 *   (밖→안 곡선이 그 역함수 위에 서 있다). 화면으로는 티가 안 나고 숫자로만 보이므로
 *   인계받은 통과표를 그대로 기대값에 박는다.
 * 실앱과 같은 치수로 띄운다 — 섹션 860 · 블록 716 ⇒ maxX = 144. */
const APP = { zoom: 100, boxW: 716, boxH: 83, secW: 860, secH: 600 };
const APP_MAX_X = APP.secW - APP.boxW;   // 144

async function placeAndDrag(page, left, dx, opts) {
  await page.evaluate((L) => { document.getElementById('tf1').style.left = L + 'px'; }, left);
  await dragPath(page, 'tf1', [[dx / 2, 0], [dx, 0]], opts);
  return mid(page);   // 180 — 끄는 중 자리(C10 ⌘·C11 안쪽은 놓은 뒤와 같다)
}

test('C9 ★⑯ 밖 → 안: 들어올 때도 같은 곡선으로 저항이 걸린다(인계 통과표 그대로)', async ({ page }) => {
  await boot(page, APP);
  /* 시작 195 — 저장된 자리(=elastic 출력). raw 로는 224.5 다.
     커서를 왼쪽으로 N 만큼 옮기면 저항 커브를 거꾸로 타고 들어와 경계(144)에 흡수된다. */
  const 표 = [[-10, 185], [-20, 175], [-40, 155], [-60, 148], [-80, 144]];
  const 실측 = [];
  for (const [dx, want] of 표) {
    const left = await placeAndDrag(page, 195, dx);
    실측.push(`${dx}→${left}`);
    expectNear(left, want, `⑯ 커서 ${dx} 의 통과값(${want})과 다르다 [실측 ${실측.join(' · ')}]`);
    // 같은 자리에서 expectedElastic 로도 다시 도출해 둘이 맞는지 본다(기대값을 손으로만 적지 않는다)
    const raw = ((195 - APP_MAX_X) - (RESIST_ZONE_SCREEN_PX - MAGNET_ZONE_SCREEN_PX) * RESIST_FACTOR) + RESIST_ZONE_SCREEN_PX + APP_MAX_X;
    expectNear(want, expectedElastic(raw + dx, APP_MAX_X), `⑯ 인계값 ${want} 가 탄성 산식과 안 맞는다`);
  }
  console.log('⑯ 실측:', 실측.join(' · '));
});

test('C10 ★⑰ ⌘를 누르면 저항 0 — 경계(144)에서 커서 이동량과 정확히 1:1', async ({ page }) => {
  await boot(page, APP);
  const 표 = [[10, 154], [20, 164], [40, 184], [80, 224]];
  const 실측 = [];
  for (const [dx, want] of 표) {
    const left = await placeAndDrag(page, APP_MAX_X, dx, { meta: true });
    실측.push(`${dx}→${left}`);
    expectNear(left, want, `⑰ ⌘ 커서 +${dx} 의 통과값(${want})과 다르다 [실측 ${실측.join(' · ')}]`);
    expect(want - APP_MAX_X, `⑰ 인계값이 1:1이 아니다`).toBe(dx);
  }
  console.log('⑰ 실측:', 실측.join(' · '));
});

test('C11 ⑱ 가장자리 «한참 안쪽»에서는 ⌘ 유무와 무관하게 저항이 전혀 없다', async ({ page }) => {
  await boot(page, APP);
  for (const meta of [false, true]) {
    const 실측 = [];
    for (const dx of [10, 20, 40]) {   // 0+40 = 40 < maxX(144) — 경계 근처에도 안 간다
      const left = await placeAndDrag(page, 0, dx, { meta });
      실측.push(`${dx}→${left}`);
      expectNear(left, dx, `⑱ ⌘=${meta} 에서 안쪽인데 저항이 걸렸다 [실측 ${실측.join(' · ')}]`);
    }
    console.log(`⑱ ⌘=${meta} 실측:`, 실측.join(' · '));
  }
});

test('C12 ⑮ 가장자리에서 «잠깐 뻑뻑»하다가 계속 끌면 나간다 — ㉑캐치 → 저항 → ㉒돌파', async ({ page }) => {
  await boot(page, APP);
  const 캐치 = await placeAndDrag(page, APP_MAX_X, 7);    // ㉑ over<=magnet(10) — 딱 붙어 고정
  expect(캐치, `㉑ 가장자리 캐치가 사라졌다: left=${캐치}`).toBe(APP_MAX_X);
  const 뻑뻑 = await placeAndDrag(page, APP_MAX_X, 20);   // ⑮앞 — 눌린다
  expectNear(뻑뻑, 148, `⑮ 저항구간 값이 다르다`);
  expect(뻑뻑 - APP_MAX_X, `⑮ 저항 없이 그대로 20 움직였다`).toBeLessThan(10);
  const 돌파80 = await placeAndDrag(page, APP_MAX_X, 80);   // ⑮뒤/㉒ — 나간다
  const 돌파120 = await placeAndDrag(page, APP_MAX_X, 120);
  expect(돌파80, `⑮ 계속 끌어도 못 나갔다(하드클램프 회귀)`).toBeGreaterThan(APP_MAX_X + 40);
  expectNear(돌파120 - 돌파80, 40, `㉒ 돌파 뒤가 1:1이 아니다(+40 커서에 ${돌파120 - 돌파80})`);
  console.log(`⑮/㉑/㉒ 실측: 캐치7→${캐치} · 저항20→${뻑뻑} · 돌파80→${돌파80} · 돌파120→${돌파120}`);
});
