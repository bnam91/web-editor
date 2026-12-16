/* handle-center-icon-circle.dom.spec.js — 「아이콘원형 편집 손잡이의 «중심»이 배율마다 어긋난다」 [T-110]
 *
 * ★왜 새로 쓰나 — 옆 파일(handle-size-parity.dom.spec.js)은 이 자리를 «한 번도 안 잰다».
 *   저쪽 하네스는 .img-corner-handle 을 #ss-handles-overlay 의 «직계 자식»으로만 만들고
 *   파일 전체에 icon-circle-block 이 0건이라, 캔버스 «안» 축 오버라이드
 *   (css/editor-blocks.css `.icon-circle-block .img-corner-handle`)가 한 번도 매칭되지 않는다.
 *   그리고 저쪽은 «크기·두께»만 재고 «중심»은 안 잰다.
 *   tests/unit/handle-token-parity.test.mjs H6 은 소스 «글자»만 본다 — 렌더가 없다.
 *
 * ★무엇을 재나 — 손잡이 rect 의 «중심»이 이미지 모서리(=손잡이가 가리키는 점)와 겹치는가.
 *   가리키는 점은 img.getBoundingClientRect() 로 «따로» 잰다(식을 베끼지 않는다).
 *   고치기 «전»(HS=5 고정) 실측 오프셋 — 줌40 (+1.5,+1.5) · 줌100 (−1.5,−1.5) · 줌150 (−4.0,−4.0).
 *   = (3.5 × invZoom − 5) × 줌/100. 크기 축은 CSS 가 --inv-zoom 을 먹는데 절반만 5 로 굳어 갈렸다.
 *
 * ★기준선 = 에셋 블럭 편집 손잡이(고정층 #ss-handles-overlay, enterImageEditMode).
 *   현빈이 고른 그 손잡이다. 같은 검사 안에서 같은 식으로 재서 «기준도 (0,0)»임을 같이 박는다.
 *
 * ★진입 경로를 «둘» 다 밟는다 — 하네스가 손잡이를 직접 만들어 놓고 재면, 실제 진입 경로에서만
 *   나는 결함을 영영 못 잡는다(B7 자리가 비어 있던 것도 기존 하네스가 icon-circle-block 을
 *   한 번도 «안 만들어서»였다).
 *   ㉡ 진짜 더블클릭 — page.dblclick() = 브라우저가 만드는 «신뢰된» 입력. js/block-drag.js `bindBlock`
 *      이 실제로 건 click·dblclick 리스너를 그대로 지난다. 첫 클릭의 부수효과로
 *      `showIconCircleResizeHandle`(js/overlay-handles.js:1166)가 오버레이에
 *      `.icb-overlay-handle` 을 «네 개»(CORNER_DIRS, 네 모서리) 붙인다 —
 *      B7 이 그 «형제»가 실제로 붙었는지까지 센다.
 *   ㉠ window.enterCircleImageEditMode 직접 호출 — 앞선 실측이 쓴 걸음.
 *   B9 가 둘의 «크기·중심»이 같은지 못박는다(등가 확인).
 *
 * ★기대 갈음(#257 · f3 7a2210738 · 뜻 바뀜 · f5 시험 손): 원 편집 = 에셋 편집기 «숙주»(enterImageEditMode(circle)) —
 *   손잡이는 이제 원 «안»이 아니라 에셋과 같은 고정층(#ss-handles-overlay)에 살고, 배율은 에셋 편집기 rAF 루프(_syncLoop)가 따라간다.
 *   그래서 원 손잡이를 고정층에서 #icb .icb-img 에 대어 잰다 · 편집기는 한 번에 하나라 기준선(에셋)은 따로 열어 재고 닫는다.
 *   재는 뜻(T-110: 줌 40/100/150 에서 중심 (0,0) · 크기 7px · ㉠㉡ 같은 값)은 그대로.
 * ⛔앱을 «안» 띄운다. 실제 렌더러 모듈(js/image-handling.js · js/block-drag.js)을 그대로 import 한다.
 * 실행: npx playwright test --config=tests/dom/playwright.dom.config.js handle-center-icon-circle
 */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const REPO = path.join(__dirname, '..', '..');
const ORIGIN = 'http://goditor.dom.test';
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json' };

/* 1×1 투명 PNG — 네트워크 없이 즉시 decode 된다(크기는 style 로 준다). */
const PX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

const HARNESS = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="/css/editor-base.css">
<link rel="stylesheet" href="/css/editor-canvas.css">
<link rel="stylesheet" href="/css/editor-layout.css">
<link rel="stylesheet" href="/css/editor-blocks.css">
<style>
  html, body { margin:0; height:100%; }
  #canvas-area { position:relative; height:100%; overflow:visible; }
  /* ⛔transition 을 끈다 — 실 CSS 의 #canvas-scaler 에 transition:transform .15s 가 있어
     배율을 바꾸고 바로 재면 «움직이는 중»을 잰다. 끄는 건 애니메이션뿐, 최종 기하는 같다. */
  #canvas-scaler { transform-origin: 0 0; transition: none !important; }
  #canvas { width:860px; }
  .section-block { position:relative; }
  .section-inner { position:relative; width:860px; padding:80px 0 0 80px; }
  /* 아이콘원형 블럭 — 실앱 구조(.icon-circle-block > .icb-circle > img.icb-img) */
  .icon-circle-block { position:relative; width:200px; height:200px; }
  .icb-circle { position:relative; width:200px; height:200px; border-radius:50%; overflow:hidden; background:#eee; }
  .icb-img { display:block; }
  /* 에셋 블럭(기준선) — .asset-block > img.asset-img */
  .asset-block { position:relative; width:240px; height:160px; margin-top:120px; background:#ddd; }
  .asset-img { display:block; }
  #panel-right { position:fixed; right:0; top:0; width:1px; height:1px; overflow:hidden; }
</style></head><body>
<div id="canvas-area">
  <div id="canvas-wrap"><div id="canvas-scaler"><div id="canvas">
    <div class="section-block"><div class="section-inner">
      <div class="icon-circle-block has-image" id="icb">
        <div class="icb-circle"><img class="icb-img" src="${PX}" style="width:160px;height:120px"></div>
      </div>
      <div class="asset-block" id="ab">
        <img class="asset-img" src="${PX}" style="width:180px;height:100px">
      </div>
    </div></div>
  </div></div></div>
  <div id="ss-handles-overlay"></div>
</div>
<div id="panel-right"><div class="panel-body"></div></div>
<script src="/js/feature-flags.js"></script>
<script type="module">
  import '/js/image-handling.js';
  /* ★bindBlock 이 진짜 click·dblclick 리스너를 건다 — ㉡ 경로의 본체다. */
  import '/js/block-drag.js';
  /* ⚠️여기부터 네 줄은 «대역»이다 — 에디터 화면(index.html) 전체를 띄워야 오는 전역이라
     이 하네스에는 없다(js/editor.js deselectAll/setBlockAnchor · props/prop-section.js syncSection ·
     panels/layer-panel.js highlightBlock · props/prop-icon-circle.js showIconCircleProperties).
     ⛔대역은 «부르면 조용히 넘어가는» 것뿐이다 — 손잡이를 만들거나 기하를 만지지 않는다.
     이 검사가 재는 양(손잡이 rect·중심)에 닿는 코드는 전부 진짜다:
       · click  → showIconCircleResizeHandle (js/overlay-handles.js, 모듈 안에서 직접 호출 = 진짜)
       · dblclick → window.enterCircleImageEditMode (js/image-handling.js = 진짜) */
  const __stubbed = [];
  for (const k of ['deselectAll','syncSection','highlightBlock','showIconCircleProperties','setBlockAnchor']) {
    if (typeof window[k] !== 'function') { window[k] = () => {}; __stubbed.push(k); }
  }
  window.__stubbed = __stubbed;
  window.bindBlock(document.getElementById('icb'));
  /* 배율은 실앱 applyZoom(js/editor.js)과 «같은 세 가지»를 한다:
     scaler transform · :root --inv-zoom · window.currentZoom.
     (옛 네 번째 = _syncCircleImgHandles 갈고리 — 옛 원 편집 길 · f3 cf0114e44 에서 applyZoom 에서 걷힘(죽은 갈고리) → 여기서도 걷음 · 샤샤 덧.
      지금 원 편집 = 에셋 편집기 숙주 · 배율은 에셋 편집기 rAF 루프가 따라간다 = B8 이 잰다.) */
  window.__setZoom = (z) => {
    document.getElementById('canvas-scaler').style.transform = 'translate(0px, 0px) scale(' + (z / 100) + ')';
    document.documentElement.style.setProperty('--inv-zoom', (100 / z).toFixed(4));
    window.currentZoom = z;
  };
  /* 옛 «갈고리 빼고» 배율 변경 — 갈고리가 걷혀 위 __setZoom 과 같은 몸 · B8 부름 자리 그대로 둠(단언 손 0). */
  window.__setZoomNoHook = (z) => {
    document.getElementById('canvas-scaler').style.transform = 'translate(0px, 0px) scale(' + (z / 100) + ')';
    document.documentElement.style.setProperty('--inv-zoom', (100 / z).toFixed(4));
    window.currentZoom = z;
  };
  window.__setZoom(100);
  window.__ready = true;
</script></body></html>`;

/* 실앱 생성 순서(ICB_HANDLES / HANDLES) — DOM 자식 순서가 곧 이 순서다. */
const ORDER = ['tl', 'tc', 'tr', 'rc', 'br', 'bc', 'bl', 'lc'];

async function boot(page) {
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.route(`${ORIGIN}/**`, async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/__harness.html') return route.fulfill({ contentType: 'text/html', body: HARNESS });
    const file = path.join(REPO, url.pathname);
    if (!file.startsWith(REPO) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ contentType: MIME[path.extname(file)] || 'text/plain', body: fs.readFileSync(file) });
  });
  await page.goto(`${ORIGIN}/__harness.html`);
  await page.waitForFunction(() => window.__ready === true);
  await page.waitForFunction(() => typeof window.enterCircleImageEditMode === 'function'
                               && typeof window.enterImageEditMode === 'function');
  return errs;
}

/** 기준선(에셋 편집 모드)은 늘 같은 입구로 연다 — 이 검사의 «자»다. */
async function enterBaseline(page) {
  return page.evaluate(() => {
    const ab = document.getElementById('ab');
    window.enterImageEditMode(ab, { noRotate: true, noColorAdjust: true });
    return document.getElementById('ss-handles-overlay')
      .querySelectorAll('.img-corner-handle, .img-edge-handle').length;
  });
}

/* 편집기는 한 번에 하나(#257 뒤 원도 같은 편집기) — 기준선을 재고 닫는다. */
async function exitBaseline(page) {
  await page.evaluate(() => window.exitImageEditMode(document.getElementById('ab')));
  await page.waitForFunction(() => !document.querySelector('#ss-handles-overlay .img-corner-handle, #ss-handles-overlay .img-edge-handle'));
}

async function seedIcb(page) {
  await page.evaluate(() => {
    const icb = document.getElementById('icb');
    icb.dataset.imgW = 160; icb.dataset.imgX = 0; icb.dataset.imgY = 40;
  });
}

/**
 * ㉡ 진짜 더블클릭으로 편집 모드에 들어간다.
 * page.dblclick() 은 브라우저가 «신뢰된» 입력을 만들어 내려보낸다 — dispatchEvent 로 지어낸
 * 합성 이벤트가 아니다. js/block-drag.js bindBlock 이 건 click·dblclick 리스너를 그대로 지난다.
 */
async function enterByDblclick(page) {
  await seedIcb(page);
  await page.locator('#icb').dblclick({ position: { x: 20, y: 20 } });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  return page.evaluate(() => {
    const icb = document.getElementById('icb');
    return {
      editing: icb._imgEditing === true,
      icbHandles: document.getElementById('ss-handles-overlay').querySelectorAll('.img-corner-handle, .img-edge-handle').length,   // 기대 갈음(#257): 원 손잡이 = 고정층
      icbInside: icb.querySelectorAll('.img-corner-handle, .img-edge-handle').length,
      /* ★첫 클릭의 부수효과 — showIconCircleResizeHandle 이 오버레이에 붙이는 «형제» 손잡이.
         0 이면 우리가 click 가지를 안 지났다는 뜻이고, 그러면 ㉡ 이라 부를 수 없다. */
      icbOverlayHandles: document.getElementById('ss-handles-overlay')
        .querySelectorAll('.icb-overlay-handle').length,
      stubbed: window.__stubbed,
    };
  });
}

/** ㉠ 직접 호출 — 앞선 실측이 쓴 걸음. B9 가 ㉡ 과 같은 값인지 본다. */
async function enterByDirectCall(page) {
  await seedIcb(page);
  return page.evaluate(() => {
    const icb = document.getElementById('icb');
    window.enterCircleImageEditMode(icb);
    return {
      editing: icb._imgEditing === true,
      icbHandles: document.getElementById('ss-handles-overlay').querySelectorAll('.img-corner-handle, .img-edge-handle').length,   // 기대 갈음(#257)
      icbOverlayHandles: document.getElementById('ss-handles-overlay')
        .querySelectorAll('.icb-overlay-handle').length,
    };
  });
}

/**
 * 배율을 세우고 «중심 오프셋»을 잰다.
 * ★스케일 게이트 — 재기 전에 #canvas-scaler 의 실제 transform 이 z/100 인지 확인한다.
 *   안 걸면 배율이 안 먹은 화면에서 7px 을 2.8px 로(또는 그 반대로) 오독한다.
 */
async function measure(page, zoom, opts = {}) {
  await page.evaluate(([z, noHook]) => (noHook ? window.__setZoomNoHook(z) : window.__setZoom(z)), [zoom, !!opts.noHook]);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const out = await page.evaluate(([order, who]) => {
    const scaler = document.getElementById('canvas-scaler');
    const m = new DOMMatrixReadOnly(getComputedStyle(scaler).transform);
    const scale = m.a;
    const inv = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--inv-zoom'));
    /* 손잡이가 «가리켜야 하는 점» — 식을 베끼지 않고 이미지 rect 에서 직접 뽑는다. */
    const anchorsOf = (img) => {
      const r = img.getBoundingClientRect();
      return {
        tl: [r.left, r.top],            tc: [r.left + r.width / 2, r.top],
        tr: [r.right, r.top],           rc: [r.right, r.top + r.height / 2],
        br: [r.right, r.bottom],        bc: [r.left + r.width / 2, r.bottom],
        bl: [r.left, r.bottom],         lc: [r.left, r.top + r.height / 2],
      };
    };
    const read = (rootSel, imgSel) => {
      const root = document.querySelector(rootSel);
      const hs = [...root.querySelectorAll('.img-corner-handle, .img-edge-handle')];
      if (hs.length !== 8) return { count: hs.length };   // 8 아님 = 아래 단언이 빨(셈 틀린 채 order[i] 로 넘어가지 않게)
      const a = anchorsOf(document.querySelector(imgSel));
      return hs.map((el, i) => {
        const id = order[i];
        const r = el.getBoundingClientRect();
        return {
          id,
          cls: el.classList.contains('img-corner-handle') ? 'corner' : 'edge',
          w: +r.width.toFixed(3), h: +r.height.toFixed(3),
          dx: +(r.left + r.width / 2 - a[id][0]).toFixed(3),
          dy: +(r.top + r.height / 2 - a[id][1]).toFixed(3),
        };
      });
    };
    return {
      scale, inv, dpr: window.devicePixelRatio,
      /* 기대 갈음(#257): 원 손잡이도 고정층 · 편집기는 하나 → 지금 열린 쪽만 그 그림에 대어 잰다 */
      [who]: read('#ss-handles-overlay', who === 'icb' ? '#icb .icb-img' : '#ab .asset-img'),
    };
  }, [ORDER, opts.who || 'icb']);
  const got = out[opts.who || 'icb'];
  expect(Array.isArray(got), `고정층 손잡이가 8개가 아니다(${JSON.stringify(got)}) — 편집기 둘이 겹쳤거나 안 열림`).toBe(true);
  expect(Math.abs(out.scale - zoom / 100),
    `스케일 게이트: #canvas-scaler 가 ${out.scale} — 줌 ${zoom} 이 안 먹었다(이 상태로 재면 크기를 오독한다)`)
    .toBeLessThanOrEqual(0.0001);
  expect(Math.abs(out.inv - 100 / zoom),
    `스케일 게이트: --inv-zoom ${out.inv} ≠ ${100 / zoom}`).toBeLessThanOrEqual(0.0005);
  return out;
}

test.use({ deviceScaleFactor: 2, viewport: { width: 1400, height: 1000 },
           launchOptions: { args: ['--force-device-scale-factor=2'] } });

const ZOOMS = [40, 100, 150];
/* 중심 오프셋 허용치 — 디바이스 픽셀 스냅(dpr 2 → 0.5 CSS px)의 «절반»이 중심에 실린다.
   고치기 전 최소 어긋남이 1.5px 이라 0.3 은 넉넉히 판별력이 있다(양성대조가 이를 증명한다). */
const OFF_TOL = 0.3;
const SIZE_TOL = 1 / 2;   // dpr 2 — 캔버스 «안» 손잡이는 디바이스 픽셀 1개까지 스냅된다

test.describe('T-110 — 아이콘원형 편집 손잡이의 «중심»(dpr 2)', () => {
  test('B7 ★«진짜 더블클릭»으로 연 아이콘원형 편집 손잡이는 줌 40/100/150 에서 중심 (0,0) · 크기 7px', async ({ page }) => {
    const errs = await boot(page);
    const base = await enterBaseline(page);
    expect(base, '기준(에셋) 손잡이가 고정층에 8개가 아니다').toBe(8);
    /* 기대 갈음(#257): 편집기 하나 — 기준선을 먼저 같은 식으로 재고 닫는다(«식이 틀려서 둘 다 0 이 아닌» 경우 배제 = 옛 뜻 그대로) */
    const badBase = [];
    for (const z of ZOOMS) {
      for (const r of (await measure(page, z, { who: 'base' })).base) {
        if (Math.abs(r.dx) > 0.05 || Math.abs(r.dy) > 0.05) badBase.push(`줌${z} 기준(asset) ${r.id}: 중심 (${r.dx}, ${r.dy}) ≠ (0,0) — 기준선이 깨졌다`);
        if (Math.abs(r.w - 7) > 0.05) badBase.push(`줌${z} 기준(asset) ${r.id}: 크기 ${r.w} ≠ 7`);
      }
    }
    expect(badBase, '기준선:\n  ' + badBase.join('\n  ')).toEqual([]);
    await page.evaluate(() => window.__setZoom(100));
    await exitBaseline(page);
    const n = await enterByDblclick(page);
    expect(n.editing, '더블클릭으로 편집 모드에 «안» 들어갔다 — ㉡ 경로가 끊겼다').toBe(true);
    expect(n.icbHandles, '아이콘원형 편집 손잡이(고정층 · 에셋 편집기)가 8개가 아니다 — 하네스가 늙었나?').toBe(8);
    expect(n.icbInside, '기대 갈음(#257): 옛 원 «안» 손잡이 0(에셋 편집기 하나만)').toBe(0);
    /* ★㉡ 을 «실제로» 지났다는 증거 — 첫 클릭이 붙이는 형제 손잡이.
       ⛔이게 0 이면 dblclick 만 먹고 click 가지를 건너뛴 것이고, 그건 ㉠ 과 다를 바 없다.
       ★실측 = 4 개다(1 개가 아니다) — showIconCircleResizeHandle 이 CORNER_DIRS 를 돌아
       네 «모서리»에 다 단다(js/overlay-handles.js:1178, 「에셋 블록과 개수를 맞춘다」).
       단정은 ≥1 로 둔다 — 여기서 묻는 건 «click 가지를 지났나»지 개수 자체가 아니다. */
    expect(n.icbOverlayHandles,
      '첫 클릭 부수효과(.icb-overlay-handle)가 안 붙었다 — click 가지를 안 지났다').toBeGreaterThanOrEqual(1);

    const bad = [];
    for (const z of ZOOMS) {
      const m = await measure(page, z);
      for (const r of m.icb) {
        if (Math.abs(r.dx) > OFF_TOL || Math.abs(r.dy) > OFF_TOL) {
          bad.push(`줌${z} icon-circle ${r.id}(${r.cls}): 중심 (${r.dx}, ${r.dy}) ≠ (0,0)`);
        }
        if (Math.abs(r.w - 7) > SIZE_TOL || Math.abs(r.h - 7) > SIZE_TOL) {
          bad.push(`줌${z} icon-circle ${r.id}: 크기 ${r.w}×${r.h} ≠ 7`);
        }
      }
      /* 기준선 = 위에서 먼저 같은 식으로 잼(편집기 하나 · 기대 갈음 #257) */
    }
    expect(bad, '손잡이 중심이 가리키는 점에서 벗어났다:\n  ' + bad.join('\n  ')).toEqual([]);
    expect(errs, JSON.stringify(errs)).toEqual([]);
  });

  test('B8 ★«배율이 바뀌는 자리»에 묶여 있다 — 원 편집 = 에셋 편집기 rAF 루프가 배율을 따라간다(기대 갈음 #257)', async ({ page }) => {
    await boot(page);
    await enterBaseline(page); await exitBaseline(page);   // 편집기 하나(#257)
    const n = await enterByDblclick(page);
    expect(n.editing, '더블클릭 진입 실패').toBe(true);
    await measure(page, 100);

    /* ⑴ 기대 갈음(#257 · 뜻 바뀜): 옛 원 편집기는 손잡이가 캔버스 «안»이라 applyZoom 갈고리(_syncCircleImgHandles)가 있어야 했다(그때 음성대조 = 갈고리 빼면 어긋남).
       이제 원 = 에셋 편집기 숙주 · 손잡이는 고정층 · 에셋 편집기 rAF 루프(_syncLoop)가 매 프레임 다시 잡는다 → 갈고리 «없이» 배율만 바꿔도 따라와야 한다. */
    const stale = await measure(page, 150, { noHook: true });
    const worst = Math.max(...stale.icb.map((r) => Math.max(Math.abs(r.dx), Math.abs(r.dy))));
    expect(worst, '갈고리 없이 배율을 바꿨더니 중심이 어긋난다 — 에셋 편집기 rAF 루프가 원 손잡이를 안 따라간다')
      .toBeLessThanOrEqual(OFF_TOL);

    /* ⑵ 갈고리를 부르면 같은 배율에서 되돌아온다. */
    const fixed = await measure(page, 150);
    const bad = fixed.icb.filter((r) => Math.abs(r.dx) > OFF_TOL || Math.abs(r.dy) > OFF_TOL);
    expect(bad, '갈고리를 불렀는데도 어긋난다: ' + JSON.stringify(bad)).toEqual([]);

    /* ⑶ 기대 갈음(#257 · 뜻 바뀜): 배율을 따라가는 자리 = 갈고리(applyZoom → _syncCircleImgHandles)가 아니라 에셋 편집기 rAF 루프.
       하네스의 __setZoom 흉내가 «참»인지 대신 — 원 편집이 실제로 그 루프 있는 길(enterImageEditMode)을 타는지 소스로 확인한다. */
    const imgSrc = fs.readFileSync(path.join(REPO, 'js', 'image-handling.js'), 'utf8');
    const circleBody = imgSrc.slice(imgSrc.indexOf('function enterCircleImageEditMode('), imgSrc.indexOf('function exitCircleImageEditMode('));
    expect(circleBody, 'enterCircleImageEditMode 가 에셋 편집기(enterImageEditMode)를 숙주로 안 연다').toContain('enterImageEditMode(circle,');
    const editBody = imgSrc.slice(imgSrc.indexOf('function enterImageEditMode('), imgSrc.indexOf('function exitImageEditMode('));
    expect(editBody, 'enterImageEditMode 에 rAF 손잡이 루프(_syncLoop)가 없다 — 배율을 바꿔도 안 따라온다').toContain('requestAnimationFrame(_syncLoop)');
  });

  test('B9 ★㉠ 직접호출 과 ㉡ 진짜 더블클릭이 «같은 값»을 준다 (등가)', async ({ page }) => {
    const errs = await boot(page);
    await enterBaseline(page); await exitBaseline(page);   // 편집기 하나(#257)

    // ㉠ 직접 호출
    const a = await enterByDirectCall(page);
    expect(a.editing, '㉠ 진입 실패').toBe(true);
    expect(a.icbOverlayHandles, '㉠ 은 click 가지를 안 지나므로 형제 손잡이가 없어야 한다').toBe(0);
    const direct = {};
    for (const z of ZOOMS) direct[z] = (await measure(page, z)).icb;

    // 편집 모드를 닫고, 같은 장면을 ㉡ 로 다시 연다
    await page.evaluate(() => { window.exitCircleImageEditMode(document.getElementById('icb')); });
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const b = await enterByDblclick(page);
    expect(b.editing, '㉡ 진입 실패').toBe(true);
    expect(b.icbOverlayHandles, '㉡ 인데 첫 클릭 부수효과가 없다').toBeGreaterThanOrEqual(1);
    const dbl = {};
    for (const z of ZOOMS) dbl[z] = (await measure(page, z)).icb;

    /* ★두 표가 «같은가» — 다르면 그게 새 발견이다(형제 손잡이가 기하에 닿는다는 뜻). */
    const bad = [];
    for (const z of ZOOMS) {
      for (let i = 0; i < 8; i++) {
        const A = direct[z][i], B = dbl[z][i];
        expect(A.id).toBe(B.id);
        if (Math.abs(A.w - B.w) > 0.01)   bad.push(`줌${z} ${A.id}: 크기 ㉠${A.w} ≠ ㉡${B.w}`);
        if (Math.abs(A.dx - B.dx) > 0.01) bad.push(`줌${z} ${A.id}: dx ㉠${A.dx} ≠ ㉡${B.dx}`);
        if (Math.abs(A.dy - B.dy) > 0.01) bad.push(`줌${z} ${A.id}: dy ㉠${A.dy} ≠ ㉡${B.dy}`);
      }
    }
    expect(bad, '두 진입 경로가 «다른 값»을 준다:\n  ' + bad.join('\n  ')).toEqual([]);
    expect(errs, JSON.stringify(errs)).toEqual([]);
  });
});
