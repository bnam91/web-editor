import { canvasEl, state } from '../globals.js';
import { exportMimeOf, exportExtOf, isGifFormat, isAnimFormat } from './export-formats.js';   /* ★t6-01 — 꼴 명부 정본 한 자리 */
import { runExportGate, isGateSupported } from './export-gate.js';
import { noteExportOutcome, beginRun, endRun, isRunOpen } from './export-report.js';
import { neutralizeRedactForH2C, coverRedactImagesForCapture, neutralizeTextGradForH2C, neutralizeObjectFitForH2C, bakeFilterBlurForH2C, stripEditorOnlyForCapture, neutralizeEmptyImageCheckerForCapture, hidePlaceholderTextForCapture, warnIfCaptureTextVanished, warnIfCaptureAnnotVanished, withGuideOff } from './capture-safety.js';
import { NOT_HIDDEN_VARIATION } from '../variation-visibility.js';   /* 숨긴 A/B 시안 = 화면에 없음 = 내보내기 대상 아님(EXPORT-ALL-INCLUDES-HIDDEN-AB-VARIANT-01) */
import { liftSvgTransformsForH2C, prepFxShadowsForH2C, bakeAlphaShadowsForH2C } from './h2c-prep.js';
import { fitUnderBytes, YT_JPG_LIMIT } from './jpg-fit.js';   /* ★t13C-04 — 1280(유튜브) JPG 만 2MB 안으로 품질 내림 */   /* ★h2c 폴백 가지에서만 쓴다 — CDP 주 경로는 브라우저가 그려 준다 */

const CANVAS_W = 860;
/* ★0.9.12 ③ 현빈 결정(Q1 ㉮): 화면(860)보다 «넓은» 폭은 «다시 배치»가 아니라 «확대»다 —
   860 배치(글자·줄바꿈·여백) 그대로 찍고 캡처 배율만 w/860 으로 키운다(1000 = ×1.163).
   «좁은» 폭(780 쿠팡)은 지금처럼 그 폭으로 다시 흘린다(①-b syncImageBoxesToCaptureWidth).
   ★export·truth(export-gate.js) 둘 다 prepareCloneForCapture/captureCloneToCanvas 안에서 이 한 함수로
     정한다 ⇒ 두 그림의 크기·배치가 갈릴 수 없다(갈리면 «크기 불일치» 거짓 FAIL). */
export function captureLayoutWidth(w) { return w > CANVAS_W ? CANVAS_W : w; }
/* ★t13C-03 유튜브 썸네일(현빈 Q1·Q2 권장안 · 261119) — «썸네일 섹션(data-thumb="youtube")»을 폭 1280 으로 낼 때만 «1280×720 잠금».
   썸네일 = 높이 484 핀 섹션 · 484×1280/860 = 720.37 → 출력 캔버스 round = 720(CDP 원본 줄 수와 무관 · drawImage 가 맞춘다).
   핀 높이가 다르면(손으로 고친 경우) 위에서부터 720 줄만 — 넘친 아래는 자르고 모자란 아래는 섹션 바탕으로 채운다.
   ⛔보통 섹션은 무변(폭만 보고 자르지 않는다). 표시는 클론에도 실려 있어 export·truth·grid-step 모든 호출처가 같은 판정을 낸다. */
export const YT_THUMB_W = 1280, YT_THUMB_H = 720;
export const isYtThumbExport = (sec, w) => w === YT_THUMB_W && sec?.dataset?.thumb === 'youtube';
function _lockYtThumb(cv, w, bgColor, clone) {
  if (!isYtThumbExport(clone, w) || (cv.width === YT_THUMB_W && cv.height === YT_THUMB_H)) return cv;
  const o = document.createElement('canvas'); o.width = YT_THUMB_W; o.height = YT_THUMB_H;
  const c = o.getContext('2d');
  c.fillStyle = bgColor; c.fillRect(0, 0, YT_THUMB_W, YT_THUMB_H);
  c.drawImage(cv, 0, 0);
  return o;
}
const GIF_MAX_FRAMES = 60; // 메모리/시간 안전한도 (한 GIF당)

/* ─── GIF 유틸 ─────────────────────────────────────────────────────────
 * GIF (정적/애니메이션) 내보내기 헬퍼들.
 * - decodeGifFrames: ImageDecoder API로 GIF 모든 frame을 추출
 *   (Chromium 94+ / Electron 모두 지원). 각 frame을 data URL로 반환.
 * - findGifElements: 섹션 클론 안에서 GIF가 들어간 <img> 또는
 *   background-image 요소를 모두 수집.
 * - canvasToGifBlob: 단일/다중 frame canvas 배열을 gif.js로 GIF blob 생성.
 * ──────────────────────────────────────────────────────────────────── */

async function _fetchAsArrayBuffer(url) {
  // data: URL도 fetch가 처리해줌
  const res = await fetch(url);
  if (!res.ok) throw new Error('GIF fetch failed: ' + res.status);
  return await res.arrayBuffer();
}

export async function decodeGifFrames(url, opts = {}) {
  // ImageDecoder가 없으면 single-frame fallback
  if (typeof ImageDecoder !== 'function') {
    return [{ url, delay: 100, single: true }];
  }
  try {
    const buf = await _fetchAsArrayBuffer(url);
    const decoder = new ImageDecoder({ data: buf, type: 'image/gif' });
    await decoder.tracks.ready;
    const track = decoder.tracks.selectedTrack;
    const frameCount = track?.frameCount || 1;
    const maxFrames = Math.min(frameCount, opts.maxFrames || GIF_MAX_FRAMES);

    const frames = [];
    for (let i = 0; i < maxFrames; i++) {
      const { image } = await decoder.decode({ frameIndex: i });
      const w = image.displayWidth || image.codedWidth;
      const h = image.displayHeight || image.codedHeight;
      const cvs = document.createElement('canvas');
      cvs.width = w;
      cvs.height = h;
      cvs.getContext('2d').drawImage(image, 0, 0);
      // delay: microseconds → ms. 0 이면 보통 100ms 기본값
      const dur = image.duration ? Math.round(image.duration / 1000) : 100;
      frames.push({
        dataURL: cvs.toDataURL('image/png'),
        delay: Math.max(20, dur),
        width: w,
        height: h,
      });
      image.close?.();
    }
    decoder.close?.();
    return frames;
  } catch (err) {
    console.warn('[GIF] decodeGifFrames failed, fallback single frame:', err);
    return [{ url, delay: 100, single: true }];
  }
}

// 확장자/MIME으로 빠르게 판정 가능한 경우만 동기 필터링
function _isLikelyGifByName(url) {
  return /\.gif(\?|$|#|"|')|data:image\/gif/i.test(url || '');
}

// blob:/file:/http: 등 확장자 없는 URL은 fetch로 Content-Type 확인 (HEAD)
async function _isGifByFetch(url) {
  if (!url) return false;
  if (_isLikelyGifByName(url)) return true;
  try {
    // HEAD가 거부될 수 있으니 GET으로 blob을 받아 type 확인
    const res = await fetch(url);
    if (!res.ok) return false;
    const b = await res.blob();
    return b.type === 'image/gif';
  } catch {
    return false;
  }
}

async function findGifElements(root) {
  // <img>
  const imgCandidates = [...root.querySelectorAll('img')];
  const imgs = [];
  for (const im of imgCandidates) {
    const src = im.src || im.getAttribute('src') || '';
    if (!src) continue;
    if (await _isGifByFetch(src)) imgs.push(im);
  }
  // [style*="background-image"]
  const bgCandidates = [...root.querySelectorAll('[style*="background-image"]')];
  const bgs = [];
  for (const el of bgCandidates) {
    const u = _gifBgUrl(el.style.backgroundImage);
    if (!u) continue;
    if (await _isGifByFetch(u)) bgs.push(el);
  }
  return { imgs, bgs };
}

function _gifBgUrl(bgValue) {
  const m = (bgValue || '').match(/url\(["']?([^"')]+)["']?\)/);
  return m ? m[1] : null;
}

export async function canvasToGifBlob(canvases, delays, opts = {}) {
  // canvases: HTMLCanvasElement[] (다중) — 모두 같은 width/height
  // delays:   number[] (ms) — canvases.length 와 동일
  if (typeof GIF !== 'function') {
    throw new Error('GIF library not loaded');
  }
  const first = canvases[0];
  const gif = new GIF({
    workers:      2,
    quality:      10,
    width:        first.width,
    height:       first.height,
    workerScript: 'js/gif.worker.js',
    repeat:       opts.repeat ?? 0, // 0 = 무한루프, -1 = 1회
    background:   opts.background || '#ffffff',
  });
  for (let i = 0; i < canvases.length; i++) {
    gif.addFrame(canvases[i], { copy: true, delay: delays[i] || 100 });
  }
  if (opts.onProgress) gif.on('progress', opts.onProgress);
  return await new Promise((res, rej) => {
    gif.on('finished', blob => res(blob));
    gif.on('error',    err  => rej(err));
    gif.render();
  });
}


// cvb(canvas-block)의 CSS transform:scale()을 실제 px 값으로 평탄화
// html2canvas는 transform:scale() 안쪽 background-image를 잘못 렌더링함
function flattenCvbTransform(cvbEl) {
  const inner = cvbEl.querySelector('.cvb-inner');
  if (!inner) return;
  const match = (inner.style.transform || '').match(/scale\(([^)]+)\)/);
  if (!match) return;
  const s = parseFloat(match[1]);
  if (!s || s === 1) return;

  // 순수 px 단위 값만 스케일 (%, 단위없는 값 제외)
  // 예: "48px" → 스케일, "1.3"(line-height) → 건드리지 않음, "100%" → 건드리지 않음
  // ★ border-radius 다중값 shorthand("0 0 24px 24px" 등)는 단일-px 정규식에 안 걸려
  //   그대로 남던 버그 → 셀 radius(단일값)만 스케일되고 라벨 radius는 원본 유지되어
  //   코너에서 라벨 라운드(R) > 셀 라운드(R·s) 미스매치 → 흰 배경 arc 노출(현빈 카드4).
  //   borderRadius는 모든 px 토큰을 스케일해 셀·라벨 라운드를 일치시킨다.
  const scalePx = (style, props) => props.forEach(p => {
    const v = style[p] && style[p].trim();
    if (!v) return;
    if (/^[\d.]+px$/.test(v)) { style[p] = (parseFloat(v) * s) + 'px'; return; }
    if (p === 'borderRadius' && /[\d.]+px/.test(v)) {
      style[p] = v.replace(/([\d.]+)px/g, (_m, n) => (parseFloat(n) * s) + 'px');
    }
  });

  Array.from(inner.children).forEach(cell => {
    scalePx(cell.style, ['left', 'top', 'width', 'height', 'borderRadius']);
    Array.from(cell.children).forEach(child => {
      scalePx(child.style, ['left', 'top', 'width', 'height',
        'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
        'gap', 'borderRadius', 'fontSize']);
      child.querySelectorAll('[style]').forEach(el =>
        scalePx(el.style, ['fontSize', 'left', 'top', 'width', 'height', 'lineHeight', 'gap', 'borderRadius'])
      );
    });
  });

  inner.style.width     = (parseFloat(inner.style.width)  * s) + 'px';
  inner.style.height    = (parseFloat(inner.style.height) * s) + 'px';
  inner.style.transform = 'none';
  cvbEl.style.height    = inner.style.height;
}

/* ── export 직전 «이미지 준비» 대기 ──
 * goya-asset:// 외부화 이후 이미지는 디스크에서 비동기로 온다. 프로젝트를 연 «직후»(콜드 캐시)에 export하면
 * 아직 디코드 안 된 <img>·background-image가 빈 채로 캡처된다(리허설 실측: 같은 섹션이 첫 export 78KB →
 * 재export 3.16MB). 기존 base64는 동기라 이 구멍이 없었고, 일괄 외부화가 이를 보편화한다.
 * clone 안의 <img>는 decode()/onload, 인라인 style background-image url()은 Image() 프리로드로 기다린다.
 * 타임아웃(기본 8s) 안에 못 오면 그냥 진행한다 — export를 영원히 막지 않는다(실패한 이미지는 어차피 빈 칸). */
async function _waitImagesReady(root, timeoutMs = 8000) {
  const waits = [];
  const imgs = root.querySelectorAll('img');
  imgs.forEach(im => {
    if (!im.getAttribute('src')) return;
    if (im.complete && im.naturalWidth > 0) return;
    waits.push(new Promise(res => {
      const done = () => res();
      if (typeof im.decode === 'function') im.decode().then(done, done);
      else { im.addEventListener('load', done, { once: true }); im.addEventListener('error', done, { once: true }); }
    }));
  });
  const urlRe = /url\(["']?([^"')]+)["']?\)/g;
  const seen = new Set();
  const els = [root, ...root.querySelectorAll('[style*="background"]')];
  els.forEach(el => {
    const bg = el.style && el.style.backgroundImage;
    if (!bg || bg === 'none') return;
    let m; urlRe.lastIndex = 0;
    while ((m = urlRe.exec(bg)) !== null) {
      const u = m[1];
      if (!u || u.startsWith('data:') || seen.has(u)) continue; // data:는 동기, 중복은 1회
      seen.add(u);
      waits.push(new Promise(res => { const pi = new Image(); pi.onload = pi.onerror = () => res(); pi.src = u; }));
    }
  });
  // ★타임아웃을 «상태»로 돌려준다 — 타임아웃이 나면 export 도 truth 도 «빈 그림»일 수 있고,
  //   그러면 둘이 «같아서» PASS 가 된다. 「검출 0」을 「문제 없음」으로 읽는 그 병이다.
  //   ⇒ 부른 쪽이 그 실행을 «못 쟀다»로 돌릴 수 있게 true/false 를 준다.
  if (!waits.length) return false;
  let _timedOut = false;
  let _timer = null;
  await Promise.race([
    Promise.all(waits),
    new Promise(res => { _timer = setTimeout(() => { _timedOut = true; res(); }, timeoutMs); }),
  ]);
  clearTimeout(_timer);
  return _timedOut;
}

/* HTML-EXPORT-MISSING-IMAGE-NOTICE-DECISION-01(현빈 결정 #11) — 대기(_waitImagesReady) «뒤»에도 못 그린 그림 수.
   <img src> 가 비었거나 깨졌으면 1 · 인라인 background url(data: 밖)은 다시 읽어 못 읽으면 1(대기에서 이미 캐시라 빠르다 · 한 개 3초 상한).
   ⛔_waitImagesReady 반환(타임아웃 true/false)은 검사(게이트)가 쓴다 — 바꾸지 않고 따로 센다. */
async function _countMissingImages(root) {
  let n = 0;
  root.querySelectorAll('img').forEach(im => { if (im.getAttribute('src') && !(im.complete && im.naturalWidth > 0)) n++; });
  const urlRe = /url\(["']?([^"')]+)["']?\)/g, urls = new Set();
  [root, ...root.querySelectorAll('[style*="background"]')].forEach(el => {
    const bg = el.style && el.style.backgroundImage;
    if (!bg || bg === 'none') return;
    let m; urlRe.lastIndex = 0;
    while ((m = urlRe.exec(bg)) !== null) if (m[1] && !m[1].startsWith('data:')) urls.add(m[1]);
  });
  const bad = await Promise.all([...urls].map(u => new Promise(res => {
    const pi = new Image(), t = setTimeout(() => res(1), 3000);
    pi.onload = () => { clearTimeout(t); res(pi.naturalWidth > 0 ? 0 : 1); };
    pi.onerror = () => { clearTimeout(t); res(1); };
    pi.src = u;
  })));
  return bad.reduce((a, b) => a + b, n);
}

/* ══════════════════════════════════════════════════════════════════════════
   ① 캡처용 클론 준비 — export 와 truth 가 «같이» 쓴다.
   ★스트립 목록은 «이 함수에만» 존재한다. 사본을 두면 어긋남이 «검출»로 둔갑한다
     (실제로 그랬다: 하네스 truth-capture.js 는 .sec-bg-proxy/.img-edit-hint/.img-boundary
      와 sec-bg-editing 을 «안» 벗겨서 export 와 목록이 갈려 있었다).
   ⛔여기에 «export 전용 변환»(flatten / bg→canvas / box-shadow→border / 필터 bake)을
     넣지 마라 — 넣는 순간 그 변환의 버그를 이 검사가 영원히 못 잡는다.
   ══════════════════════════════════════════════════════════════════════════ */
export async function prepareCloneForCapture(sec, w, useNative) {
  /* ★E157 공용 대기(whenGridRatiosSettled · grid-block.js) — 칸 배경 비율이 서고 그 그리드가 다시 그려진 «뒤»에 찍는다(틀린 행 높이가 산출물로 굳지 않게).
     반환 none(기다릴 것 없음) / settled / cap(상한 — 함수가 수·주소를 찍음). ⛔그 결과로 막지 않는다 — 찍기는 그대로 간다. */
  await window.whenGridRatiosSettled?.();
  /* ★★⛔여기엔 ★`restRuntimeForArtifact`(capture-safety.js)를 ★★«일부러» ★안 부른다 (2026-10-09 · 지디 판정).
     ★까닭 — ★★계약이 ★다르다: ★PNG 는 ★★«스냅샷»이다. ★사람이 ★«누른 그 순간 화면»이 ★맞는 그림이다.
       (★HTML 은 ★★«문서»라 ★같은 입력에 ★같은 출력이어야 한다 ⇒ ★그쪽은 ★부른다.
        ★썸네일도 ★부른다 — ★사람이 ★「지금 이 모습」을 ★고른 적이 ★없고 ★저절로 찍히기 때문이다.)
     ★실측(2026-10-09 · 실앱 9406 · 네이티브 CDP 캡처 · `window.__exportGate.captureTruth` ×2):
       ★★멈춘 판 ×2 : 픽셀차 ★0 · ★0%          ← ★★음성대조(★자의 바닥)
       ★도는 판 ×2 : ★15,463(5.99%) · ★13,938(5.40%)
       ⇒ ★그 ★0 이 ★5.4~6.0% 가 ★잡음이 ★아님을 ★증명한다. ★PNG 는 ★화면을 ★따라간다 = ★계약대로다.
     ⛔★«빠뜨렸다»로 읽고 ★넣지 ★마라. ★넣으면 ★사용자가 ★본 화면과 ★다른 PNG 가 나간다.
     ★이 판정을 ★잠그는 자 = tests/unit/artifact-clone-roster (★이 파일은 ★rest:false 로 ★명부에 있다). */
  const clone = sec.cloneNode(true);
  /* P1.5 ❶(지디 261125) — 런타임 표식(지나감 gd-hov-* · gd-has-sel 등)은 PNG 클론에 안 싣는다 · 앱 명부 그대로(window.runtimeMarkers = section-serialize RUNTIME_MARKER_CLS).
     ★gd-tg-host 만 남긴다 — «그림에 쓰는 표식»이다: .gd-tg-host span[style*=background-color]{-webkit-text-fill-color:currentColor}(editor-blocks.css)가
       그라데이션 글자 안 형광펜 구간 글자를 채운다. 벗기면 클론(body 에 붙음)엔 다시 다는 감시(text-block-color.js · #canvas-scaler 만 봄)가 없어
       형광펜 구간 글자가 PNG 에서 사라졌다(32c8ba37b 회귀 · 실앱 CDP 화소: 옛 판 글자 6112 → 0). 명부의 나머지는 css 전수상 그림 규칙이 없거나 편집 표시다. */
  window.runtimeMarkers?.stripTree?.(clone, new Set(['gd-tg-host']));
  /* ★편집 전용 DOM·상태 걷기는 «한 벌»이다 — js/io/capture-safety.js stripEditorOnlyForCapture.
     썸네일 경로(js/io/save-load.js captureThumbnail)와 같은 명부를 쓴다. 두 벌로 두었더니
     썸네일 쪽이 셋(.section-label/.section-toolbar/루트 .selected)에서 멈춘 채 늙어 있었다
     (2026-09-21 최종통합 QA medium). ⛔경로마다 다른 것(아래 클론 위치·isolation·inset 변환·
     컴포넌트 재렌더)은 여기 남는다. */
  stripEditorOnlyForCapture(clone);

  // CDP captureBeyondViewport로 off-screen 좌표도 캡쳐 가능 — clone을 화면 밖에 두어
  // export 중 사용자 화면에 큰 박스가 튀어나오는 "ghosting" 현상 제거
  clone.style.cssText += ';position:fixed;top:-99999px;left:0;width:' + captureLayoutWidth(w) + 'px;margin:0;outline:none;';

  // P1 우회 부수 안정성: clone 자체를 stacking context로 격리
  // (sec_fdm1dzu처럼 자체 stacking context인 섹션 외에도 일관성 보장)
  // ★`transform: 'none'` 은 «지웠다»(2026-08-28) — 의도는 「부모 transform 영향 차단」이었는데
  //   clone 은 position:fixed 로 body 에 붙는다. 즉 `#canvas-scaler` 의 matrix(0.4,…) 조상
  //   «밖»에 이미 있어서 차단할 부모 transform 이 없다. 효과가 없는 채로 남아 있으면 다음 사람이
  //   「여기서 transform 을 다루고 있구나」로 읽고 헛짚는다.
  //   실증: 이 줄이 있을 때와 없을 때 export PNG 가 «바이트 동일»(15섹션 실측).
  if (useNative) {
    clone.style.isolation = clone.style.isolation || 'isolate';
  }

  document.body.appendChild(clone);

  // html2canvas는 CSS `inset` shorthand를 지원하지 않음
  // clone 전체에서 inset → top/right/bottom/left 명시적 변환
  clone.querySelectorAll('[style]').forEach(el => {
    if (!el.style.inset) return;
    const parts = el.style.inset.trim().split(/\s+/);
    const [t, r, b, l] = parts.length === 1 ? [parts[0], parts[0], parts[0], parts[0]]
                       : parts.length === 2 ? [parts[0], parts[1], parts[0], parts[1]]
                       : parts.length === 3 ? [parts[0], parts[1], parts[2], parts[1]]
                       : parts;
    el.style.inset = '';
    if (t !== 'auto') el.style.top    = t;
    if (r !== 'auto') el.style.right  = r;
    if (b !== 'auto') el.style.bottom = b;
    if (l !== 'auto') el.style.left   = l;
  });

  // 버그 2 fix: 폰트 완전 로드 대기
  // html2canvas가 폰트 로드 전에 렌더링하면 fallback 폰트 메트릭스로
  // 줄바꿈 위치가 달라짐 → document.fonts.ready로 모든 폰트 로드 완료 보장
  await document.fonts.ready;

  // 레이아웃 강제 확정 (offsetWidth/Height 정확도)
  clone.getBoundingClientRect();
  // ★내보내기 폭이 화면 폭과 다르면 그림은 «자르지 말고 줄인다» — 바로 아래 함수 머리말 참조
  syncImageBoxesToCaptureWidth(sec, clone);
  clone.getBoundingClientRect();
  return clone;
}

/* ══════════════════════════════════════════════════════════════════════════
   ①-b 내보내기 폭 ≠ 화면 폭일 때 «그림 상자»의 세로 — export 와 truth 가 «같이» 쓴다.

   ★현빈 결정 2026-09-21: 「780되게끔 줄이는 걸로」 = 큰 그림을 «잘라내지 말고» 폭에 맞춰
     축소해 전부 보이게. 세로도 비율대로 따라간다.

   ★고치기 전 기전 (실측 근거: tests/dom/export-width-scale-down.dom.spec.js 음성대조)
     내보내기는 섹션을 복제하고 «클론의 폭만» 바꾼다(위 prepareCloneForCapture). 그래서
     폭이 상대값인 블록은 780 으로 따라 줄지만 «높이»는 절대 px 로 잠겨 있다
     (스크래치 = canvas-scratch-drop.js applyAspectSync · 패널 = props/prop-asset.js).
     상자가 «폭만» 좁아지면 비율이 그림보다 좁아져 `.asset-img{object-fit:cover}` 가
     좌우를 깎는다 — 860→780 이면 (860−780)/2 = 40px 씩. 신고문의 그 40px 이다.
   ⇒ 클론에서 그림 상자의 «비율»을 화면과 같게 다시 잠근다. 비율이 같으면 cover 가 깎는
     비율도 같으니 결과는 「화면과 같은 그림, 크기만 작게」가 된다.
     · 폭이 상대값인 블록(풀블리드 등) = 폭이 줄어든 만큼 세로도 줄어든다.
     · 폭이 절대 px 인 블록(220px 그림 등) = 폭이 안 변하니 세로도 «안» 변한다(음성대조 E4).
     · 등폭(860) 내보내기 = 계산값이 원래 값과 같아 한 톨도 안 바뀐다(E1).

   ★왜 여기(공용 ①)인가 — 이건 «export 전용 변환»이 아니다. 게이트의 truth 도
     prepareCloneForCapture 로 같은 클론을 만든다(js/io/export-gate.js). 한쪽에만 넣으면
     export 와 truth 의 세로가 갈려 «멀쩡한 산출물»이 차이로 잡힌다.
   ⛔라이브 DOM 은 건드리지 않는다 — 화면에서 보이던 크기는 그대로다.
   ★줌(캔버스 scale(0.4))에 안 속는다 — 라이브 쪽에서 쓰는 건 rect 의 «비율»뿐이라 배율이
     약분된다. (offsetWidth 는 정수로 반올림돼 큰 상자에서 오차가 생기므로 쓰지 않는다.)
   반환 = 손댄 블록 수(검사·디버깅용).
   ══════════════════════════════════════════════════════════════════════════ */
/* ★대상 명부 — «상대폭 + 절대높이 + object-fit:cover» 라는 «한 기전»을 쓰는 자리 전부.
     ⑴ `.asset-block`  — 상자에 높이가 잠긴다(스크래치 드롭·패널 풀블리드). id 가 있다.
     ⑵ `.grd-img-frame` — 그리드 블럭의 이미지 줄(js/blocks/grid-block.js _gridLineHtml)의
        «프레임». `width:N%` + `height:Npx` 가 여기 실리고 안쪽 <img class="grd-img"> 가
        그 상자를 100%×100% 로 채우며 cover 로 잘린다. id 가 «없다»(짝짓기는 자리번호).
        (빈 슬롯 `.grd-img-empty` 도 같은 프레임 클래스를 달아 함께 걸린다.)
        ⚠️2026-09-25 이전엔 img 자신이 그 꼴이었고 클래스가 `.grd-img` 였다. 그때 이 줄을
          `.grd-img` 로 두면 «안쪽 그림»(폭·높이가 100%)을 집어 아무 일도 안 하게 된다 —
          상자가 아니라 내용물을 재는 셈이라 780 내보내기에서 다시 잘린다.
   ★여기에 줄을 더할 때의 기준 한 줄 = 「폭은 내보내기 폭을 따라 줄어드는데 높이는 px 로 잠겼나」.
     아니면(= 폭도 절대 px) 이 함수는 어차피 아무 일도 안 한다(등폭과 같은 계산 → 무변화).
   ⛔«아무 요소나 높이가 px 면 줄인다» 로 넓히지 마라 — 도형 래퍼·프레임처럼 높이가 «뜻»인
     상자까지 줄어들어 레이아웃이 무너진다(그 축은 현빈 결정 밖이다). */
const _CAPTURE_IMG_BOX_SELECTORS = ['.asset-block', '.grd-img-frame'];

export function syncImageBoxesToCaptureWidth(liveSec, clone) {
  if (!liveSec || !clone) return 0;
  let n = 0;
  for (const sel of _CAPTURE_IMG_BOX_SELECTORS) n += _syncOneGroup(liveSec, clone, sel);
  return n;
}

/* 한 명부(selector)만 맞춘다 — 명부끼리 «수»가 갈려도 서로를 죽이지 않게 갈라 둔다
   (한 벌로 묶어 세면 그리드 한 줄이 스트립에 빠질 때 에셋까지 통째로 손을 놓는다). */
/* #405 — 돌린 상자는 getBoundingClientRect 가 «돌린 몸의 bbox»를 준다(30° 에셋 700×420 → 816×714 → 높이 +294 부풂) ⇒ 그때만 계산값 폭·높이(소수 · 돌림 무관).
   안 돌린 상자 = rect 그대로(옛 바이트 · 줌 배율은 비율에서 약분) · offset* 은 정수 반올림이라 안 쓴다(S-5). */
function _syncOneGroup(liveSec, clone, selector) {
  const _boxOf = (el) => { const cs = getComputedStyle(el);
    return !cs.transform || cs.transform === 'none' ? el.getBoundingClientRect() : { width: parseFloat(cs.width) || 0, height: parseFloat(cs.height) || 0 }; };
  const lives  = Array.from(liveSec.querySelectorAll(selector));
  const clones = Array.from(clone.querySelectorAll(selector));
  // 짝짓기: id 우선, 없으면 «수가 같을 때만» 자리번호로(스트립이 블록을 지운 경우 손대지 않는다)
  const sameCount = lives.length === clones.length;
  let n = 0;
  clones.forEach((cb, i) => {
    const h = (cb.style.height || '').trim();
    if (!/^[0-9.]+px$/.test(h)) return;          // 절대 px 로 «잠긴» 상자만 — auto 는 이미 따라 흐른다
    let live = null;
    if (cb.id) { try { live = liveSec.querySelector('#' + CSS.escape(cb.id)); } catch (_) { live = null; } }
    if (!live && sameCount) live = lives[i];
    if (!live) return;
    const lr = _boxOf(live);
    if (!(lr.width > 0) || !(lr.height > 0)) return;
    const cw = _boxOf(cb).width;
    if (!(cw > 0)) return;
    const want = cw * (lr.height / lr.width);
    if (!(want > 0) || Math.abs(want - parseFloat(h)) < 0.5) return;  // 등폭 내보내기는 무변화
    cb.style.height = want + 'px';
    n++;
  });
  return n;
}

/* ══════════════════════════════════════════════════════════════════════════
   ② 컴포넌트 «자기 렌더» — export 와 truth 가 «같이» 쓴다.
   가르는 기준 한 줄: 「캔버스도 이걸 하나?」
     · renderCanvas / renderBanner02 / renderComparison = 캔버스도 부른다 ⇒ 공용.
       안 넣으면 truth 가 «저장본 스냅샷 높이»로 굳어 폭이 바뀌어도 다시 안 흘러
       «크기 불일치» 거짓 FAIL 이 난다(2026-08-28 780px 실측).
     · 평탄화·bg→canvas·shadow→border = html2canvas 한계 우회 ⇒ export 만(③).
   ★재렌더가 편집용 마커를 «되붙인다» — ①의 일괄 스트립보다 뒤이므로 여기서 한 번 더 벗긴다
     (PNG 엔 점선이 찍히고 export-html 엔 안 찍히던 QA BUG-2 의 자리).
   ══════════════════════════════════════════════════════════════════════════ */
export function renderComponentsInClone(clone) {
  for (const _cb of clone.querySelectorAll('.canvas-block[data-card-mode]')) {
    if (window.renderCanvas) {
      window.renderCanvas(_cb);
      if (_cb._cvbRO) { _cb._cvbRO.disconnect(); _cb._cvbRO = null; }
    }
  }
  for (const _bn of clone.querySelectorAll('.banner02-block')) {
    if (window.renderBanner02) {
      window.renderBanner02(_bn);
      if (_bn._bn2RO) { _bn._bn2RO.disconnect(); _bn._bn2RO = null; }
    }
  }
  for (const _cmp of clone.querySelectorAll('.comparison-block')) {
    if (window.renderComparison) {
      window.renderComparison(_cmp);
      if (_cmp._cmpRO) { _cmp._cmpRO.disconnect(); _cmp._cmpRO = null; }
    }
  }
  clone.querySelectorAll('.bn2-line-selected, .bn2-line-empty, .grd-line-selected, .stb-line-selected, .stb-step-selected').forEach(_el =>
    _el.classList.remove('bn2-line-selected', 'bn2-line-empty', 'grd-line-selected', 'stb-line-selected', 'stb-step-selected'));
  /* ★빈 이미지 칸 «체커보드» 걷기도 «여기»다 — 위 마커 걷기와 같은 이유(재렌더가 되붙인다)에
     더해 «붙은 뒤라야 computed 를 읽는다»는 조건까지 여기서만 둘 다 참이다.
     ①prepareCloneForCapture 에 넣으면 append «전»이라 클래스 기반 체커를 못 보고 조용히 no-op 된다.
     ★export 와 truth 가 «이 한 함수»를 같이 부르므로 두 그림이 갈릴 수 없다 — 사본을 두면
       그 어긋남이 게이트에서 «검출»로 둔갑한다(이 파일 머리말의 원칙 그대로). */
  neutralizeEmptyImageCheckerForCapture(clone);
  /* ★미입력 안내문구 숨기기도 «여기서 한 번 더» — ①에서 건 visibility 를 위 재렌더가 지웠다.
     (실측 2026-09-21: 배너에 data-is-placeholder 를 붙인 뒤에도 PNG 에 안내문구가 그대로
      나왔다. 표시는 맞았고 타이밍이 틀렸던 자리다.) 멱등이라 두 번 돌아도 결과가 같다. */
  hidePlaceholderTextForCapture(clone);
  clone.getBoundingClientRect();
}

/* 331 R2 — html2canvas 갈래 사변형 굽기: full = 몸 그대로 찍은 판 · render = 같은 옵션으로 다시 찍기.
   몸(사변형)만 opacity 0 으로 찍은 밑판 위에 full 을 몸 상자 × polygon % 로 잘라 얹는다(몸 위에 겹친 것도 full 에 이미 있음). */
async function _bakeQuadClipsH2C(clone, quads, full, k, render) {
  const C = clone.getBoundingClientRect();
  /* #340 — 네 점 = 손잡이와 같은 셈(shape-quad.js frameOf · 돌린 몸이면 돌린 점) */
  const boxes = quads.map((e) => (window.shapeQuadScreenPts?.(e) || []).map(([x, y]) => [(x - C.left) * k, (y - C.top) * k]));
  const prev = quads.map((e) => [e.style.getPropertyValue('opacity'), e.style.getPropertyPriority('opacity')]);
  quads.forEach((e) => e.style.setProperty('opacity', '0', 'important'));
  let base;
  try { base = await render(); } finally { quads.forEach((e, i) => { if (prev[i][0]) e.style.setProperty('opacity', prev[i][0], prev[i][1]); else e.style.removeProperty('opacity'); }); }
  const g = base.getContext('2d');
  for (const b of boxes) {
    if (b.length < 3) continue;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath();   // html2canvas 가 남긴 변환(클론 top:-99999 옮김·배율)을 걷고 캔버스 px 로
    b.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y));
    g.closePath(); g.clip(); g.drawImage(full, 0, 0); g.restore();
  }
  return base;
}

/** export/truth 공용 — 이 클론이 native(CDP) 캡처 대상인가. */
export function isNativeCapture(opts) {
  return !(opts && opts.forceH2C) && !!window.electronAPI?.captureSection;
}

/* ══════════════════════════════════════════════════════════════════════════
   ④ 클론 → 캔버스 캡처 — export 와 truth 가 «같이» 쓴다.
   ★truth 도 «이 헬퍼»로 캡처해야 다운스케일 리샘플이 같다. 사본을 두면 리샘플 차이가
     «검출»로 둔갑한다.
   반환 { canvas, imgTimedOut, native } — imgTimedOut 이 true 면 export 도 truth 도
   «빈 그림»일 수 있어 둘이 같아도 PASS 라고 말하면 안 된다(판정에서 unmeasured 로 간다).
   ══════════════════════════════════════════════════════════════════════════ */
export async function captureCloneToCanvas(clone, w, bgColor, useNative, liveSec, opts) {   // opts.skipOutside = html2canvas 가 «클론 밖» body 자식을 복제 안 함(슬라이드 미리보기 · 227) — 내보내기는 안 줌(무변)
    // ★w = «출력» 폭. 클론은 lw 로 배치돼 있다 — w>860 이면 k>1 로 «캡처 자체를» 키운다(업스케일 아님).
    const lw = captureLayoutWidth(w), k = w / lw;
    // 모자이크 redact(js/effects/redact-mosaic.js)는 cloneNode에 캔버스 비트맵이 안 딸려온다.
    // native(CDP)든 html2canvas든 «둘 다» clone을 찍으므로, 어느 경로든 타기 전에 라이브
    // 캔버스를 clone에 구워 넣는다 — 실패 시 함수 내부에서 불투명 회색 안전실패(원본 미노출).
    if (window.finalizeMosaicForClone) {
      try { await window.finalizeMosaicForClone(liveSec || null, clone); } catch (_) {}
    }
    if (useNative) {
      // ⚠️ 'background' 단축속성으로 폴백색을 넣으면 안 됨: data-URL 이미지배경은
      // background shorthand getter가 ''를 반환해서 `clone.style.background || bgColor`가
      // 색을 단축속성으로 세팅 → backgroundImage(섹션 텍스처)가 initial로 리셋되어 증발함.
      // (다크 텍스처 섹션이 흰색으로 export되던 결함.) → 인라인 배경(이미지/색)이 전혀 없을
      // 때만 longhand backgroundColor로 폴백해서 텍스처/색을 보존한다.
      if (!clone.style.backgroundImage && !clone.style.backgroundColor) {
        clone.style.backgroundColor = bgColor;
      }
      /* 217 16판 ①(미카사 A-217-png-sec03) — Fill 숨긴 섹션은 숨김 규칙(!important)이 클론 바탕을 투명으로 만들어 native 캡처가 «클론 뒤»(앱 밑바탕 #1A1A1A)를 찍었다
         ⇒ 바탕 = bgColor(sectionBgColor: 투명이면 페이지 바탕 = 앱 화면에서 섹션 뒤에 보이는 것) · 그림·무늬 층은 손 0(색 층만) · h2c 길은 backgroundColor 옵션이 이미 같은 값 */
      if (clone.dataset?.fillHidden === '1') clone.style.setProperty('background-color', bgColor, 'important');
      coverRedactImagesForCapture(clone);   // 172 지디 ② — 옛 가림(data-redact 켬) 그림은 네이티브 PNG 에도 덮개(원본 픽셀 0 · 화면 흐림이 아니라)
      await document.fonts.ready;
      const _to = await _waitImagesReady(clone); // goya-asset 이미지 디코드 대기(콜드 캐시 빈 캡처 방지)
      const _miss = await _countMissingImages(clone);
      clone.getBoundingClientRect();
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      /* ★EXPORT-HEIGHT 회색 줄 — offsetHeight 는 소수 높이를 «반올림»한다(627.9375→628). 클립은 정수인데 클론은
         0.0625px 모자라 마지막 줄에 캔버스 바탕(회색)이 비친다 ⇒ 클론을 «올림» 정수로 키워 클립 끝까지 섹션 바탕이 덮게. */
      const secH = Math.ceil(clone.getBoundingClientRect().height);
      clone.style.minHeight = secH + 'px';
      let pngBase64;
      if (window.electronAPI.captureSectionCdp) {
        // clone은 top:-99999px(off-screen)에 위치 — clip.y를 그 좌표로 전달해 캡쳐
        const cloneRect = clone.getBoundingClientRect();
        pngBase64 = await window.electronAPI.captureSectionCdp({
          x: Math.round(cloneRect.left),
          y: Math.round(cloneRect.top),
          width: lw,
          height: secH,
          scale: k,   // ★1 이 아니면 브라우저가 그 배율로 «다시 그린다» — dpr=1 PC 에서도 1000 이 선명(860 을 늘리지 않는다)
        });
      } else {
        // 구버전 Electron(메인 프로세스 미업데이트) 호환을 위한 명시적 실패
        throw new Error('captureSectionCdp 미지원 — Electron 재빌드 필요');
      }
      // 게이트④/A6(현빈 확정 spec): PNG/JPG export = CSS픽셀 ★1배 고정.
      // CDP 캡처(captureSectionCdp)는 surface device-pixel-ratio배(레티나=2x) 물리픽셀로
      // 돌아온다(섹션 CSS 860px → 캡처 1720px). 기존엔 outCanvas도 w*dpr로 둬서 2배 PNG가
      // 나왔고, dpr=1 머신에선 1배라 머신 간 산출물이 비결정적이었음.
      // → 출력 캔버스를 CSS px(w×secH)로 고정하고 drawImage 시 다운스케일 → dpr 무관 결정적 1배.
      const outCanvas = document.createElement('canvas');
      outCanvas.width  = Math.round(w);
      outCanvas.height = Math.round(secH * k);
      const ctx = outCanvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      await new Promise((res, rej) => {
        const ci = new Image();
        ci.onload  = () => { ctx.drawImage(ci, 0, 0, outCanvas.width, outCanvas.height); res(); };
        ci.onerror = rej;
        ci.src = 'data:image/png;base64,' + pngBase64;
      });
      return { canvas: _lockYtThumb(outCanvas, w, bgColor, clone), imgTimedOut: _to, native: true, imgMissing: _miss };
    }
    // html2canvas 폴백 — CDP 가 없는 빌드(웹). 검사는 여기서 «안» 돈다(isGateSupported=false).
    // ⚠️ 이 분기에서만 neutralize한다 — 위 native 분기는 clone을 그대로 CDP로 스크린샷하므로
    //   backdrop-filter가 정상 렌더링된다(건드리면 정상 블러가 망가진다).
    neutralizeRedactForH2C(clone); // html2canvas는 backdrop-filter 미지원 → 가림막 원본노출 방지(안전실패)
    neutralizeTextGradForH2C(clone); // html2canvas는 background-clip:text 미지원 → 글자 그라데이션은 첫 스탑 단색으로(0918r2 textgrad)
    /* 217 — 숨긴 글자 칠(css 는 -webkit-text-fill-color)을 html2canvas 는 안 읽는다 ⇒ 이 갈래 클론만 color 투명(위 단색화 «뒤») */
    const _tfh = '.text-block[data-fill-hidden="1"] :is([contenteditable],.tb-h1,.tb-h2,.tb-h3,.tb-body,.tb-caption,.tb-label,.tb-bullet,.tb-liner)';
    clone.querySelectorAll(`${_tfh}, ${_tfh} *`).forEach((e) => e.style.setProperty('color', 'transparent', 'important'));
    await neutralizeObjectFitForH2C(clone); // html2canvas는 object-fit 미지원 → 상자에 «늘려» 그린다. 상자 크기대로 미리 잘라 끼운다(썸네일이 화면과 다른 그림이 되던 자리)
    await bakeFilterBlurForH2C(clone); // html2canvas는 CSS filter 미지원 → 꾸밈 흐림(blur)을 클론에서 미리 구워 끼운다(0.9.13 230 · 선명 원본이 찍히던 자리)
    /* SLIDE-CELL-SHADOW-CLIP-01(134) — 슬라이드 블럭은 overflow visible + clip-path(가로 자름)인데 html2canvas 는 clip-path 를 «무시» → 트랙 밖 칸까지 찍힌다 ⇒ 이 갈래 클론에서만 옛 자름(overflow hidden)으로(위아래 그림자는 이 길에선 옛처럼 잘림) */
    clone.querySelectorAll('.slide-block').forEach((b) => { b.style.overflow = 'hidden'; b.style.clipPath = 'none'; });
    /* ★svg 에 닿는 CSS transform 을 «감싸는 span»으로 올린다 — html2canvas 는 svg 쪽 것을 ★안 그린다
       (월계수 오른 잎 거울이 ★썸네일에서 사라지던 자리 · 현빈 2026-10-09). ★까닭·실측은 h2c-prep.js 머리말.
       ⛔클론이 ★document 에 ★붙은 «뒤»라야 한다 — detached 면 computed transform 이 ★빈 문자열이다. */
    try { liftSvgTransformsForH2C(clone); } catch (e) { console.warn('[export] svg transform 올리기 실패:', e); }
    try { await bakeAlphaShadowsForH2C(clone); } catch (e) { console.warn('[export] 알파 그림자 굽기 실패:', e); }   /* H2C-FALLBACK-TRANSPARENT-PNG-SHADOW-01 — 투명 PNG 에셋 그림자 = 알파 윤곽(prepFxShadowsForH2C 앞) */
    try { prepFxShadowsForH2C(clone); } catch (e) { console.warn('[export] 배열 그림자 손질 실패:', e); }   /* t13B-05 — Inner inset·도형 Drop 밖 */
    const _to2 = await _waitImagesReady(clone);
    const _miss2 = await _countMissingImages(clone);
    const _h2cOpts = {
      scale: k,
      useCORS: true,
      backgroundColor: bgColor,
      logging: false,
      /* 227 — html2canvas 는 문서 «전체»를 iframe 에 복제한다(아이맥 섹션 9 장면: 복제 1.86~1.89초 = 찍기의 98%). 썸네일 _skipOutsideClone(save-load · J159C)과 같은 규칙:
         body 바로 밑은 찍을 클론(이 든 갈래)만 · ⛔STYLE·LINK 는 남긴다 ⇒ 복제 ≈0.22초. */
      ...(opts?.skipOutside ? { ignoreElements: (el) => el.parentElement === document.body && el !== clone && !el.contains(clone) && el.tagName !== 'STYLE' && el.tagName !== 'LINK' } : {}),
    };
    let _h2c = await html2canvas(clone, _h2cOpts);
    /* 331 R2 — 모양 바꾼(사변형) 몸 = 인라인 clip-path polygon 인데 html2canvas 는 clip-path 를 «무시»(위 슬라이드 134 와 같은 병) → 네모로 찍힌다.
       ⇒ 사변형이 있을 때만: 그 몸들을 opacity 0 으로 한 판 더 찍고(밑바탕), 그 위에 첫 판을 사변형 꼴로 잘라 얹는다 = 화면과 같음. 없으면 옛 길 그대로(판 하나). */
    const _quads = [...clone.querySelectorAll('.asset-block, .shape-block')].filter((e) => /^polygon\(/.test(e.style.clipPath || ''));
    if (_quads.length) _h2c = await _bakeQuadClipsH2C(clone, _quads, _h2c, k, () => html2canvas(clone, _h2cOpts));
    return { canvas: _lockYtThumb(_h2c, w, bgColor, clone), imgTimedOut: _to2, native: false, imgMissing: _miss2 };
}

/** 섹션 배경색 — export 와 truth 가 «같은 값»을 써야 한다(하나만 회색으로 찍히면 그게 차이로 잡힌다).
 *  라이브 computed bg 가 불투명이면 그 색, 진짜 투명(alpha=0)일 때만 pageSettings.bg 폴백.
 *  (흰 섹션이 `.section-block{background:#fff}` 클래스에서 색을 받는데 inline 이 없다고
 *   pageSettings.bg 회색으로 폴백해 회색으로 export 되던 결함의 자리 — Figma builder 65faf33 과 동일 원리.) */
export function sectionBgColor(sec) {
  const live  = getComputedStyle(sec).backgroundColor || '';
  const m     = live.match(/^rgba?\(([^)]+)\)/);
  const alpha = m ? (m[1].split(',').map(v => parseFloat(v))[3] ?? 1) : 1;
  return (m && alpha !== 0) ? live : (state.pageSettings.bg || '#ffffff');
}

/* ══ 내보내기 «실패» 기록 — 배선은 «이 한 자리»뿐이다 ══════════════════════
   ⛔다운로드 코드는 손대지 않는다(B안). 이 래퍼는 결과를 «읽고 지나갈» 뿐이라
     기록이 죽어도 내보내기는 그대로 돈다(noteExportOutcome 은 스스로 try 로 감싼다).
   ★왜 exportSection «안»이 아니라 «밖»인가 — 실패가 세 층에서 난다:
     ⑴ prepareCloneForCapture/renderComponentsInClone/③변환 (아래 함수의 try «밖»)
     ⑵ 캡처·인코딩 (try 안 → _err)
     ⑶ 게이트 판정 (파일이 나간 뒤)
     안쪽에 배선하면 ⑴을 통째로 놓친다. 밖에서 감싸면 «세 층 전부»가 한 술어를 지난다.
   ★returnDataUrl 경로는 «건드리지 않는다» — QA·외부검산이 쓰는 길이고 게이트도 안 돈다. */
/* ★그리드 가이드는 «편집 보조»다 — 내보낸 이미지에 찍히면 안 된다.
     html2canvas 는 문서를 복제해 캡처하므로 body 클래스도 따라간다. ⇒ 캡처 «동안»만 끈다.
   ⛔가장 안쪽인 이 함수에 둔다. 전체 내보내기(exportAllSections)도 여길 지나므로
     경로가 늘어도 새지 않는다 — 바깥에 두면 새 경로가 생길 때마다 빠뜨린다. */
/* #338 — 캔버스 PNG 엔 색 꼬리표가 없다(JPG 는 Chromium 이 sRGB ICC 를 담는다 · 색값은 둘 다 sRGB).
   sRGB ICC 바이트(상수)를 iCCP 로 IHDR 뒤에 넣는다 — 픽셀 바이트 손 0 · 이미 꼬리표가 있거나 못 하면 원본 그대로(콘솔 경고 한 줄).
   ★옛 «1×1 JPG APP2 에서 캐기» 걷음(지디 261217): 실앱 일렉트론 43 의 jpeg 인코더는 APP2 를 안 담아 조용히 빈손이었다(미카사 실앱 ✘ 2/2).
   출처: https://github.com/saucecontrol/Compact-ICC-Profiles — profiles/sRGB-v4.icc(480 B · sha256 c56e1685d888f5ed…) · 라이선스 CC0 1.0 Universal(퍼블릭 도메인). */
const _SRGB_ICC_B64 = 'AAAB4GxjbXMEIAAAbW50clJHQiBYWVogB+IAAwAUAAkADgAdYWNzcE1TRlQAAAAAc2F3c2N0cmwAAAAAAAAAAAAAAAAAAPbWAAEAAAAA0y1oYW5keem/Vlo+AbaDI4VVRvdPqgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKZGVzYwAAAPwAAAAkY3BydAAAASAAAAAid3RwdAAAAUQAAAAUY2hhZAAAAVgAAAAsclhZWgAAAYQAAAAUZ1hZWgAAAZgAAAAUYlhZWgAAAawAAAAUclRSQwAAAcAAAAAgZ1RSQwAAAcAAAAAgYlRSQwAAAcAAAAAgbWx1YwAAAAAAAAABAAAADGVuVVMAAAAIAAAAHABzAFIARwBCbWx1YwAAAAAAAAABAAAADGVuVVMAAAAGAAAAHABDAEMAMAAAWFlaIAAAAAAAAPbWAAEAAAAA0y1zZjMyAAAAAAABDD8AAAXd///zJgAAB5AAAP2S///7of///aIAAAPcAADAcVhZWiAAAAAAAABvoAAAOPIAAAOPWFlaIAAAAAAAAGKWAAC3iQAAGNpYWVogAAAAAAAAJKAAAA+FAAC2xHBhcmEAAAAAAAMAAAACZmkAAPKnAAANWQAAE9AAAApb';
let _srgbIccU = null;
function _srgbIcc() {
  return (_srgbIccU ||= Uint8Array.from(atob(_SRGB_ICC_B64), (ch) => ch.charCodeAt(0)));
}
function _crc32(bytes) {
  let c = ~0;
  for (const b of bytes) { c ^= b; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); }
  return ~c >>> 0;
}
async function withSrgbIccp(blob) {
  try {
    const u = new Uint8Array(await blob.arrayBuffer());
    for (let o = 8; o + 8 <= u.length;) {   // 이미 iCCP·sRGB 있으면 그대로(화면 P3 꼬리표 = main capture 가 옮겨 단 것)
      const n = new DataView(u.buffer, o, 4).getUint32(0), t = String.fromCharCode(...u.subarray(o + 4, o + 8));
      if (t === 'iCCP' || t === 'sRGB') return blob;
      if (t === 'IDAT') break;
      o += 12 + n;
    }
    const icc = _srgbIcc();
    if (!icc?.length) { console.warn('[export] PNG sRGB 꼬리표 못 넣음 — ICC 바이트 없음 · 원본 그대로'); return blob; }   // 조용히 빈손 0(지디 261217)
    const z = new Uint8Array(await new Response(new Blob([icc]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());   // deflate = zlib 꼴(PNG 압축법 0)
    const body = new Uint8Array(4 + 4 + 2 + z.length);   // 'iCCP' + 'sRGB' + \0 + 압축법 0 + zlib
    body.set([0x69, 0x43, 0x43, 0x50, 0x73, 0x52, 0x47, 0x42, 0, 0]); body.set(z, 10);
    const chunk = new Uint8Array(12 + body.length - 4), dv = new DataView(chunk.buffer);
    dv.setUint32(0, body.length - 4); chunk.set(body, 4); dv.setUint32(chunk.length - 4, _crc32(body));
    return new Blob([u.subarray(0, 33), chunk, u.subarray(33)], { type: blob.type });   // 33 = 서명 8 + IHDR 25
  } catch (e) { console.warn('[export] PNG sRGB 꼬리표 못 넣음 — 원본 그대로:', e?.message); return blob; }
}

async function exportSection(sec, format, width, opts) {
  window.certOutputNotice?.(sec);   // Documents 빈 용지 — 내보내기 직전 비차단 알림(현빈 R1 · 전체 내보내기는 3초 안 중복 생략)
  /* ★가드 몸은 «한 벌» — capture-safety.js withGuideOff(썸네일도 같은 함수를 부른다, L1). */
  return withGuideOff(() => _exportSectionNoGuide(sec, format, width, opts));
}

async function _exportSectionNoGuide(sec, format, width, opts) {
  if (opts && opts.returnDataUrl) return _exportSectionInner(sec, format, width, opts);
  const _t0 = performance.now();
  const _own = !isRunOpen();                       // 단일 섹션이면 스스로 «1칸짜리 판»을 연다
  if (_own) beginRun(1, format || 'png', width || CANVAS_W);
  try {
    const r = await _exportSectionInner(sec, format, width, opts);
    noteExportOutcome(sec, { format: format || 'png', width: width || CANVAS_W,
      idx: (r && r.idx) || 0, total: _runTotal(), ms: performance.now() - _t0, gate: r && r.gate });
    return r;
  } catch (err) {
    noteExportOutcome(sec, { format: format || 'png', width: width || CANVAS_W,
      idx: _liveIdx(sec), total: _runTotal(), ms: performance.now() - _t0, error: err });
    throw err;
  } finally {
    if (_own) endRun();
  }
}

/** 내보낼 섹션 = 화면에 보이는 것 — ghost·숨긴 A/B 시안 제외. 전체·한 섹션·Export 메뉴가 이 한 셈을 쓴다
 *  (숨긴 시안은 display:none 이라 넣으면 «0 height» 실패 + 진행 n 이 부푼다). */
function exportableSections() {
  return [...canvasEl.querySelectorAll('.section-block:not([data-ghost])' + NOT_HIDDEN_VARIATION)];
}
/* ★t13C-03 Q4(현빈 권장안) — «전체 내보내기»(페이지 패널 860·780 쿠팡·1000 · Export 메뉴 PNG)는 유튜브 썸네일 섹션을 뺀다
   (썸네일은 그 섹션 칸에서 1280 으로 따로 낸다). ⛔exportableSections 는 그대로 — 섹션 순번·파일 이름(section-NN)이 안 바뀌게.
   짝: js/props/prop-page.js _secCount 가 같은 표시를 뺀다. */
function exportAllTargets() {
  return exportableSections().filter(s => s.dataset.thumb !== 'youtube');
}
/** 라이브 캔버스에서의 섹션 «순번». 예외 경로는 exportSection 이 idx 를 못 돌려준다. */
function _liveIdx(sec) {
  try { return exportableSections().indexOf(sec) + 1; }
  catch (_) { return 0; }
}
function _runTotal() {
  try { return exportableSections().length; }
  catch (_) { return 0; }
}

async function _exportSectionInner(sec, format, width, opts) {
  // 이미지 외부화(goya-asset://) 이후: lazy 언로드된 섹션이 빈(blank) 상태로 캡처되지
  // 않도록 export 렌더 전에 모든 섹션 이미지를 라이브 DOM에 복원한다.
  // (lazy-sections.js가 아직 없을 수도 있으므로 방어적으로 호출)
  if (window.materializeAllSections) window.materializeAllSections();

  const fmt = format || 'png';
  const w   = width  || CANVAS_W;
  /* ★t6-01 — ★꼴 명부 정본에서 ★파생. ⛔'gif' 문자열을 ★여기에 다시 적지 마라. */
  const isGif     = isGifFormat(fmt);
  const isGifAnim = isAnimFormat(fmt);

  // 클론을 transform 밖(body)에 배치해서 html2canvas가 부모 scale 영향 안 받게 함
  const useNative = isNativeCapture(opts);
  const clone = await prepareCloneForCapture(sec, w, useNative);
  // ②컴포넌트 자기 렌더를 «먼저 전부» 돌린다(truth 와 같은 순서). 그 뒤가 ③export 전용 변환.
  renderComponentsInClone(clone);
  /* ★진단 한 줄 — 「내보냈더니 흰 페이지」를 그 자리에서 가른다(T-039). 말만 하고 지나간다.
     ⑵재렌더·안내문구 숨김이 «끝난 뒤»라야 실제로 그려질 글자를 잰다 — ①에 두면 아직 이르다.
     ⛔truth 클론(js/io/export-gate.js)에는 안 건다 — 같은 섹션에 두 줄이 찍힌다. */
  warnIfCaptureTextVanished(clone, { sectionId: sec.id });
  /* ★125 ㉯ — 같은 자리 · 같은 규약(말만 · truth 클론엔 안 건다). 글자 진단이 못 보는 어노 선·라벨을 본다. */
  warnIfCaptureAnnotVanished(clone, sec, { sectionId: sec.id });

  // cvb(canvas-block): renderCanvas로 scale 재계산 후 transform 평탄화
  // html2canvas가 transform:scale() 내부 background-image를 잘못 렌더링하므로
  // 실제 px 값으로 변환하여 transform 제거
  // forEach 대신 for...of 사용 (내부에서 await 필요)
  for (const cb of clone.querySelectorAll('.canvas-block[data-card-mode]')) {
    // ★렌더는 ②renderComponentsInClone 에서 «이미» 돌았다 — 여기서 또 부르면 렌더 목록이
    //   두 곳으로 갈린다. 아래는 ③export 전용 변환뿐이다.

    // renderCanvas가 cssText에 right:auto;bottom:auto를 포함시켜 브라우저가
    // inset 단축 속성으로 재직렬화함 → html2canvas 파싱 오류 방지를 위해 재변환
    cb.querySelectorAll('[style]').forEach(el => {
      if (!el.style.inset) return;
      const parts = el.style.inset.trim().split(/\s+/);
      const [t, r, b, l] = parts.length === 1 ? [parts[0], parts[0], parts[0], parts[0]]
                         : parts.length === 2 ? [parts[0], parts[1], parts[0], parts[1]]
                         : parts.length === 3 ? [parts[0], parts[1], parts[2], parts[1]]
                         : parts;
      el.style.inset = '';
      if (t !== 'auto') el.style.top    = t;
      if (r !== 'auto') el.style.right  = r;
      if (b !== 'auto') el.style.bottom = b;
      if (l !== 'auto') el.style.left   = l;
    });

    // flattenCvbTransform 전에 scale 값 캡처 (transform 제거 전)
    const cvbInnerEl = cb.querySelector('.cvb-inner');
    const cvbScaleMatch = (cvbInnerEl?.style.transform || '').match(/scale\(([^)]+)\)/);
    const cvbScale = cvbScaleMatch ? parseFloat(cvbScaleMatch[1]) : 1;

    flattenCvbTransform(cb);
    cb.getBoundingClientRect(); // flattenCvbTransform 후 레이아웃 재확정

    // html2canvas는 transform:scale() 내부의 background-image를 렌더링 못 함
    // background-image div → <canvas>로 직접 drawImage (html2canvas가 canvas 태그는 완벽 지원)
    const inner = cb.querySelector('.cvb-inner');
    if (inner) {
      // html2canvas가 box-shadow:inset을 solid fill로 잘못 렌더링
      // → border로 교체. spread는 디자인 좌표계 값이므로 cvbScale 곱해서 실제 px 맞춤
      inner.querySelectorAll('[style*="box-shadow"]').forEach(el => {
        const bs = el.style.boxShadow;
        // "rgb(240,70,70) 0px 0px 0px 16px inset" 패턴 파싱
        const m = bs.match(/^(rgba?\([^)]+\)|#\w+|\w+)\s+0px\s+0px\s+0px\s+([\d.]+)px\s+inset/);
        if (!m) return;
        const color = m[1], spread = parseFloat(m[2]) * cvbScale;
        el.style.boxShadow = '';
        el.style.border = `${spread}px solid ${color}`;
        el.style.boxSizing = 'border-box';
        el.style.background = el.style.background || 'transparent';
      });

      const bgDivs = [...inner.querySelectorAll('[style*="background-image"]')];
      for (const div of bgDivs) {
        const bg = div.style.backgroundImage;
        const match = bg.match(/url\(["']?([^"')]+)["']?\)/);
        if (!match) continue;

        const divW = div.offsetWidth  || 400;
        const divH = div.offsetHeight || 300;

        // <canvas>로 직접 drawImage → html2canvas가 canvas 태그는 완벽 지원
        const cvs = document.createElement('canvas');
        cvs.width  = divW;
        cvs.height = divH;
        const ctx2 = cvs.getContext('2d');

        const imgObj = new Image();
        imgObj.src = match[1];
        await new Promise(res => { imgObj.onload = imgObj.onerror = res; });

        // background-size를 실제 div 스타일에서 읽어 재현 — 기존엔 항상 cover로 계산해
        // 카드 이미지 확대(imgScale, background-size:NNN%)를 무시 → export 크롭이 캔버스와 어긋났음.
        //   'NNN%'  → 가로 = divW×NNN%, 세로 auto(이미지 비율) : _cvbBackgroundSize(imgScale>100) 재현
        //   'contain' → min-fit, 'cover'(기본) → max-fit
        const _bgSize = (div.style.backgroundSize || 'cover').trim();
        const _pctM = _bgSize.match(/^([\d.]+)%$/);
        let sw, sh;
        if (_pctM) {
          sw = divW * (parseFloat(_pctM[1]) / 100);
          sh = sw * (imgObj.naturalHeight / imgObj.naturalWidth);
        } else if (_bgSize === 'contain') {
          const s = Math.min(divW / imgObj.naturalWidth, divH / imgObj.naturalHeight);
          sw = imgObj.naturalWidth * s; sh = imgObj.naturalHeight * s;
        } else {
          const s = Math.max(divW / imgObj.naturalWidth, divH / imgObj.naturalHeight);
          sw = imgObj.naturalWidth * s; sh = imgObj.naturalHeight * s;
        }
        // background-position을 % → px offset으로 변환 (음수 오버플로우: 위치%가 오버영역 분배)
        const px = parseFloat(div.style.backgroundPositionX) || 50;
        const py = parseFloat(div.style.backgroundPositionY) || 50;
        const ox = -((sw - divW) * px / 100);
        const oy = -((sh - divH) * py / 100);
        ctx2.drawImage(imgObj, ox, oy, sw, sh);

        cvs.style.cssText = 'display:block;';
        // GIF 애니메이션 export 시 frame별 재렌더링용 메타데이터
        if (/\.gif(\?|$|#|"|')|data:image\/gif/i.test(match[1])) {
          cvs.dataset.gifSrc = match[1];
          cvs.dataset.bgCoverW = String(divW);
          cvs.dataset.bgCoverH = String(divH);
          cvs.dataset.bgPx = String(px);
          cvs.dataset.bgPy = String(py);
        }
        div.style.backgroundImage = '';
        // div 내용을 canvas로 교체
        div.innerHTML = '';
        div.appendChild(cvs);
      }
    }
  }

  // banner02-block: canvas-block과 동일한 transform:scale() 트릭 → export 시 px 평탄화 + bg-image→canvas
  for (const bn of clone.querySelectorAll('.banner02-block')) {
    // ★렌더는 ②renderComponentsInClone 에서 «이미» 돌았다 — 여기서 또 부르면 렌더 목록이
    //   두 곳으로 갈린다. 아래는 ③export 전용 변환뿐이다.
    const inner = bn.querySelector('.bn2-inner');
    if (!inner) continue;
    const m = (inner.style.transform || '').match(/scale\(([^)]+)\)/);
    const s = m ? parseFloat(m[1]) : 1;
    bn.getBoundingClientRect();
    if (s && s !== 1) {
      const scalePx = (st, props) => props.forEach(p => {
        if (st[p] && /^[\d.]+px$/.test(st[p].trim())) st[p] = (parseFloat(st[p]) * s) + 'px';
      });
      /* ★letterSpacing 이 «빠져 있었다» — fontSize 는 s 배로 줄이는데 자간은 원본 px 로 남는다.
       *   그러면 글자만 작아지고 간격은 그대로라 «자간이 어긋난 채» 내보내진다.
       *   실측(2026-08-28, sec_84a7j_rto5c9n · 860px):
       *     같은 실행 안에서 export↔truth  22972 → 19972
       *     ★대조군 — 두 실행의 truth 는 «완전 동일»(0). 바뀐 건 export 뿐(3415px).
       *   ⚠️처음엔 「이 분기가 안 탄다」고 스스로 «잘못 정정»했다. 맨 배너를 따로 클론해 재보니
       *     renderBanner02 가 s=1 로 만들어서였는데, 진짜 export 는 «섹션 통째» 클론이라
       *     scale(0.97948) 이 살아 있고 분기가 «탄다»(계측으로 확인: 평탄화 후 transform=none,
       *     fontSize 26px→25.4665px = ×0.97948). ⇒ 대표성 없는 축소재현이 반증을 만들어냈다.
       *   ⚠️음수 자간(-0.5px 실재)도 있어 정규식이 부호를 받아야 한다 — 기존 /^[\d.]+px$/ 는 못 받는다. */
      const scaleSigned = (st, props) => props.forEach(p => {
        const v = st[p] && st[p].trim();
        if (v && /^-?[\d.]+px$/.test(v)) st[p] = (parseFloat(v) * s) + 'px';
      });
      inner.querySelectorAll('[style]').forEach(el => {
        scalePx(el.style, ['left', 'top', 'width', 'height', 'fontSize', 'marginTop', 'borderRadius']);
        scaleSigned(el.style, ['letterSpacing']);
      });
      inner.style.width  = (parseFloat(inner.style.width)  * s) + 'px';
      inner.style.height = (parseFloat(inner.style.height) * s) + 'px';
      inner.style.transform = 'none';
      bn.style.height = inner.style.height;
    }
    // bg-image div(.bn2-img) → canvas (html2canvas가 scale 내부 bg-image 못 그림)
    for (const div of inner.querySelectorAll('[style*="background-image"]')) {
      const mm = (div.style.backgroundImage || '').match(/url\(["']?([^"')]+)["']?\)/);
      if (!mm) continue;
      const dw = div.offsetWidth || 200, dh = div.offsetHeight || 200;
      const cvs = document.createElement('canvas'); cvs.width = dw; cvs.height = dh;
      const ctx2 = cvs.getContext('2d');
      const img = new Image(); img.src = mm[1];
      await new Promise(r => { img.onload = img.onerror = r; });
      const cover = (div.style.backgroundSize || 'cover').includes('contain')
        ? Math.min(dw / img.naturalWidth, dh / img.naturalHeight)
        : Math.max(dw / img.naturalWidth, dh / img.naturalHeight);
      const sw = img.naturalWidth * cover, sh = img.naturalHeight * cover;
      ctx2.drawImage(img, (dw - sw) / 2, (dh - sh) / 2, sw, sh);
      cvs.style.cssText = 'display:block;width:100%;height:100%;';
      div.style.backgroundImage = ''; div.innerHTML = ''; div.appendChild(cvs);
    }
  }

  // comparison-block: scale 평탄화 (텍스트 기반이라 bg-image 변환 불필요, overflow visible로 shadow 보존)
  for (const cmp of clone.querySelectorAll('.comparison-block')) {
    // ★렌더는 ②renderComponentsInClone 에서 «이미» 돌았다 — 여기서 또 부르면 렌더 목록이
    //   두 곳으로 갈린다. 아래는 ③export 전용 변환뿐이다.
    const inner = cmp.querySelector('.cmp-inner');
    if (!inner) continue;
    const m = (inner.style.transform || '').match(/scale\(([^)]+)\)/);
    const s = m ? parseFloat(m[1]) : 1;
    cmp.getBoundingClientRect();
    if (s && s !== 1) {
      const scalePx = (st, props) => props.forEach(p => {
        if (st[p] && /^[\d.]+px$/.test(st[p].trim())) st[p] = (parseFloat(st[p]) * s) + 'px';
      });
      /* ★[잠복] letterSpacing 이 «빠져 있다» — fontSize 는 s 배로 줄이는데 자간은 원본 px 로 남는다.
       *   그러면 글자만 작아지고 간격은 그대로라 «자간이 어긋난 채» 내보내진다.
       *   ⚠️2026-08-28 실측: 지금 표본에선 이 분기가 «안 탄다»(renderBanner02 뒤 s=1 이라 건너뛴다).
       *     즉 재현된 결함이 아니라 «논리 불일치»다 — 고쳐두되 「이걸 고쳐서 무엇이 나아졌다」고 말하지 않는다.
       *     s≠1 이 남는 배너(더 좁은 폭·더 긴 글)에서 발화할 수 있다.
       *   ⚠️음수 자간(-0.5px 실재)도 있어 정규식이 부호를 받아야 한다 — 기존 /^[\d.]+px$/ 는 못 받는다. */
      const scaleSigned = (st, props) => props.forEach(p => {
        const v = st[p] && st[p].trim();
        if (v && /^-?[\d.]+px$/.test(v)) st[p] = (parseFloat(v) * s) + 'px';
      });
      inner.querySelectorAll('[style]').forEach(el => {
        scalePx(el.style, ['left', 'top', 'width', 'height', 'fontSize', 'marginTop', 'borderRadius']);
        scaleSigned(el.style, ['letterSpacing']);
      });
      inner.style.width  = (parseFloat(inner.style.width)  * s) + 'px';
      inner.style.height = (parseFloat(inner.style.height) * s) + 'px';
      inner.style.transform = 'none';
      cmp.style.height = inner.style.height;
    }
  }

  // 색상 조정 필터가 적용된 img → Canvas로 bake
  // html2canvas는 SVG filter url()을 지원하지 않으므로 사전 변환 필요
  if (window.bakeImgFilterToCanvas && window.ADJ_DIRTY_SEL) {
    for (const img of clone.querySelectorAll(window.ADJ_DIRTY_SEL)) {
      await window.bakeImgFilterToCanvas(img);
    }
  }

  // 섹션 배경: 라이브 getComputedStyle 우선. 흰색이 inline style이 아니라
  // `.section-block { background:#fff }` 클래스에서 오는 섹션은, inline bg가 없다고
  // pageSettings.bg(#acacac 회색)로 폴백하면 흰 섹션이 회색으로 export되는 버그가 있었음.
  // (Figma builder 65faf33과 동일 원리.) → 라이브 computed bg가 불투명이면 그 색을 쓰고,
  // 진짜 투명(alpha=0)일 때만 pageSettings.bg 폴백.
  const bgColor = sectionBgColor(sec);

  const secList = exportableSections();
  const idx     = secList.indexOf(sec) + 1;
  const name    = (sec._name || `section-${String(idx).padStart(2,'0')}`).replace(/\s+/g, '-');

  // 클론을 한 번 fully-render 한 뒤 캔버스로 캡처해 돌려주는 헬퍼.
  // (animated GIF는 frame별로 여러 번 호출)
  //
  // P1 fix (2026-05-21): 기존 청크 캡쳐 루프(clone.style.top = -y → capturePage 반복) 폐기.
  // 청크 사이 compositor commit 미보장으로 직전 frame이 재사용되어 동일 내용이
  // 두 번 캡쳐되는 동기화 버그가 있었음.
  // → CDP Page.captureScreenshot + captureBeyondViewport:true 한 번 호출로 교체.
  // ★캡처 결과는 «캔버스 하나»가 아니라 {canvas, imgTimedOut, native} 다.
  //   마지막 캡처의 상태를 들고 있다가 검사(⑥)에 넘긴다 — 애니메이션 GIF 는 frame 마다 부른다.
  let _lastCap = null;
  const capture = async () => {
    _lastCap = await captureCloneToCanvas(clone, w, bgColor, useNative, sec);
    return _lastCap.canvas;
  };

  const triggerDownload = (blob, ext) => {
    const url = URL.createObjectURL(blob);
    const a   = document.createElement('a');
    a.href = url;
    a.download = `${name}.${ext}`;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    // Electron 다운로드는 비동기 — 즉시 revoke 시 핸들러가 URL 못 읽는 케이스 방지
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  /* 게이트 상태 — try 밖에서 읽는다. `return` 을 try 안에 두면 finally 가 먼저 돌아
     truth 클론이 export 클론과 «같은 자리»에서 겹친다. */
  let _gateCanvas = null, _gateSkip = null, _done = false, _err = null;
  const gateOn = !(opts && opts.returnDataUrl) && !(opts && opts.gate === false) && isGateSupported();

  try {
    if (!isGif) {
      // ── 기존 PNG/JPG 경로 ────────────────────────────────────────
      const outCanvas = await capture();
      // 채점용: 다운로드 대신 dataURL 반환 (goditor ground-truth 캡처)
      if (opts && opts.returnDataUrl) {
        // ⛔이 경로에서는 게이트를 «절대» 켜지 않는다 — tools/export-gate.sh 와 QA 스킬이
        //   쓰는 길이라, 켜면 «외부 검산이 자기 자신을 재게» 된다(검산이 검산이 아니게 된다).
        if (window.__EXPORT_GATE_TRACE) console.log('[export-gate] skipped: returnDataUrl');
        return outCanvas.toDataURL('image/png'); // clone 정리는 함수 끝 finally가 수행
      }
      /* ★t6-01 — ★꼴 명부 정본에서 ★파생한다. ⛔여기에 ★삼항을 ★다시 짓지 마라(명부가 둘이 된다). */
      const mime = exportMimeOf(fmt);
      const ext  = exportExtOf(fmt);
      const encode = (q) => new Promise(res => outCanvas.toBlob(res, mime, q));
      let blob;
      const ytThumb = isYtThumbExport(sec, w);
      if (ytThumb && mime === exportMimeOf('jpg')) {   // 꼴 이름은 명부(export-formats.js)에서 — export-formats-single-roster F4
        /* ★t13C-04 — 유튜브 썸네일 한도 2MB: 0.95 부터 품질을 내려 다시 굽는다(이 내보내기만 · 다른 폭·꼴은 0.95 고정 그대로) */
        const fit = await fitUnderBytes(encode, YT_JPG_LIMIT);
        blob = fit.blob;
        if (blob && fit.over) window.showToast?.('⚠️ 품질을 낮춰도 2MB 를 넘습니다 — 유튜브가 거절할 수 있습니다');
      } else {
        blob = await encode(0.95);
        if (blob && ytThumb && blob.size > YT_JPG_LIMIT) window.showToast?.('⚠️ 2MB 를 넘습니다 — 유튜브 썸네일은 JPG 를 권장합니다');
      }
      if (!blob) throw new Error('toBlob failed');
      if (mime === exportMimeOf('png')) blob = await withSrgbIccp(blob);   // #338
      triggerDownload(blob, ext);
      // ★파일은 «이미» 나갔다(B안 «주고 알린다»). 검사는 여기서부터고, 결과는 모달로만 간다.
      //   ⚠️A안(막기)으로 바꿀 자리는 «한 곳» — 위 triggerDownload 호출을 검사 «뒤»로 옮기면 된다.
      _gateCanvas = outCanvas;
      _done = true;
    }
    if (!_done) {

    // ── GIF 경로 (정적 / 애니메이션) ──────────────────────────────
    // 클론 내 GIF 원본 수집 (cvb 변환으로 canvas가 된 곳 + 일반 img + 일반 bg)
    // findGifElements는 blob:/file: 등 확장자 없는 URL을 위해 비동기로 type 검사
    const { imgs: gifImgs, bgs: gifBgs } = isGifAnim
      ? await findGifElements(clone)
      : { imgs: [], bgs: [] };
    const gifCanvases = [...clone.querySelectorAll('canvas[data-gif-src]')];

    // GIF 소스 URL 후보 (중복 제거)
    const sourceUrls = new Set();
    gifImgs.forEach(im => sourceUrls.add(im.src));
    gifBgs.forEach(el => {
      const u = _gifBgUrl(el.style.backgroundImage);
      if (u) sourceUrls.add(u);
    });
    gifCanvases.forEach(cv => sourceUrls.add(cv.dataset.gifSrc));

    // 애니메이션 모드인데 GIF 원본이 하나도 없으면 정적 GIF로 자동 폴백
    const effectiveAnim = isGifAnim && sourceUrls.size > 0;

    if (!effectiveAnim) {
      // ── 정적 GIF (단일 frame) ───────────────────────────────
      const outCanvas = await capture();
      const blob = await canvasToGifBlob([outCanvas], [100], {
        repeat:     -1, // 1회 재생 (단일 frame)
        background: bgColor,
      });
      triggerDownload(blob, 'gif');
      // ⛔GIF 는 팔레트 256색으로 «양자화»된다 — 캔버스와 다른 게 «정상»이라 이 판정기의 축이 아니다.
      //   P0 는 못 쟀다고 말한다(정상이라고도, 문제라고도 말하지 않는다).
      _gateSkip = 'gif';
      _done = true;
    }
    if (!_done) {

    // ── 애니메이션 GIF ─────────────────────────────────────────
    // 1) 첫 번째(주요) GIF의 frame 정보를 결정적으로 사용 (timeline 동기화 단순화)
    const primaryUrl = [...sourceUrls][0];
    const primaryFrames = await decodeGifFrames(primaryUrl, { maxFrames: GIF_MAX_FRAMES });

    // 2) 추가 GIF가 있으면 동일 frame 인덱스로 decode (frame수 다르면 modulo)
    const otherFrameMap = new Map(); // url → frames[]
    for (const u of sourceUrls) {
      if (u === primaryUrl) continue;
      otherFrameMap.set(u, await decodeGifFrames(u, { maxFrames: GIF_MAX_FRAMES }));
    }

    const frameCanvases = [];
    const frameDelays   = [];

    for (let fi = 0; fi < primaryFrames.length; fi++) {
      const pf = primaryFrames[fi];

      // (a) 일반 <img> GIF 교체
      for (const im of gifImgs) {
        const fr = (im.src === primaryUrl)
          ? pf
          : (otherFrameMap.get(im.src) || [pf])[fi % (otherFrameMap.get(im.src)?.length || 1)];
        if (fr?.dataURL) im.src = fr.dataURL;
      }

      // (b) 일반 bg-image GIF 교체
      for (const el of gifBgs) {
        const u  = _gifBgUrl(el.style.backgroundImage);
        const fr = (u === primaryUrl)
          ? pf
          : (otherFrameMap.get(u) || [pf])[fi % (otherFrameMap.get(u)?.length || 1)];
        if (fr?.dataURL) el.style.backgroundImage = `url("${fr.dataURL}")`;
      }

      // (c) cvb 내부 GIF (이미 canvas로 변환됨) — 재draw
      for (const cv of gifCanvases) {
        const u  = cv.dataset.gifSrc;
        const fr = (u === primaryUrl)
          ? pf
          : (otherFrameMap.get(u) || [pf])[fi % (otherFrameMap.get(u)?.length || 1)];
        if (!fr?.dataURL) continue;
        const divW = parseFloat(cv.dataset.bgCoverW) || cv.width;
        const divH = parseFloat(cv.dataset.bgCoverH) || cv.height;
        const px   = parseFloat(cv.dataset.bgPx) || 50;
        const py   = parseFloat(cv.dataset.bgPy) || 50;
        const im   = new Image();
        im.src = fr.dataURL;
        await new Promise(r => { im.onload = im.onerror = r; });
        const sc = Math.max(divW / im.naturalWidth, divH / im.naturalHeight);
        const sw = im.naturalWidth  * sc;
        const sh = im.naturalHeight * sc;
        const ox = -((sw - divW) * px / 100);
        const oy = -((sh - divH) * py / 100);
        const c2 = cv.getContext('2d');
        c2.clearRect(0, 0, cv.width, cv.height);
        c2.drawImage(im, ox, oy, sw, sh);
      }

      // (d) 한 frame 캡처
      const outCanvas = await capture();
      frameCanvases.push(outCanvas);
      frameDelays.push(pf.delay || 100);
    }

    const blob = await canvasToGifBlob(frameCanvases, frameDelays, {
      repeat:     0, // 무한 루프
      background: bgColor,
    });
    triggerDownload(blob, 'gif');
    _gateSkip = 'gif';
    }
    }

  } catch (err) {
    _err = err;
  } finally {
    // ★truth 클론은 export 클론이 «지워진 뒤»에 붙는다 — 둘 다 top:-99999px;left:0 이라 겹친다.
    document.body.removeChild(clone);
  }
  if (_err) throw _err;

  /* ── ⑥ 검사 — 파일이 나간 «뒤» ─────────────────────────────────────────
     여기서 무엇을 하든 다운로드에는 영향이 없다(B안). 예외가 나도 삼키지 않고
     «못 쟀다»로 돌린다 — 검사가 내보내기를 깨뜨리면 안 된다. */
  let gate = null;
  if (gateOn) {
    gate = await runExportGate(sec, w, {
      exportCanvas: _gateCanvas,
      imgTimedOut:  _lastCap ? _lastCap.imgTimedOut : false,
      native:       _lastCap ? _lastCap.native : useNative,
      format:       fmt,
      bgColor,
      sectionId:    sec.id,
    });
  }
  const imgMissing = _lastCap ? _lastCap.imgMissing : 0;   // #11 — 0 이면 키 없음(옛 결과 꼴 그대로)
  return { name, idx, sectionId: sec.id, format: fmt, width: w, gate, ...(imgMissing > 0 ? { imgMissing } : {}) };
}

async function exportAllSections(format, width, onProgress, opts) {
  window.certOutputNotice?.(document.getElementById('canvas'));   // Documents 빈 용지 — 내보내기 직전 비차단 알림(현빈 R1 · 전체 내보내기는 3초 안 중복 생략)
  // 전체 export 시작 전 lazy 언로드 섹션 전부 복원 (개별 exportSection도 호출하지만,
  // 섹션 목록 산정/순회 전에 한 번 더 보장)
  if (window.materializeAllSections) window.materializeAllSections();

  const sections = exportAllTargets();
  const failed = [];
  const results = [];
  /* ★한 «판»을 연다 — 22섹션이 다 실패해도 링버퍼(20칸)를 다 먹지 않게 상한을 걸고,
     끝에서 요약 한 줄(생략 건수 포함)을 남긴다. 실패 0이면 아무것도 안 남는다. */
  beginRun(sections.length, format || 'png', width || CANVAS_W);
  try {
  for (let i = 0; i < sections.length; i++) {
    onProgress?.(i + 1, sections.length, sections[i]);   // 셋째 = 그 섹션(부르는 쪽이 다시 세어 어긋나지 않게)
    try {
      const r = await exportSection(sections[i], format, width, opts);
      results.push(r && typeof r === 'object'
        ? r
        : { name: sections[i]._name || sections[i].id, idx: i + 1, sectionId: sections[i].id, gate: null });
    } catch (err) {
      /* ★console.error 가 «아니다»(2026-09-05 지디 실측). report-buffer.js 가 console.error 를
         후킹해 링버퍼(20칸)에 담는데, 이 줄이 담기면 실패 한 건당 «두 칸»을 먹는다 —
         3섹션 실패에 7칸(구조화 3 + 원문 3 + 요약 1)이 들어갔다. 22섹션이면 상한이 무의미해진다.
         게다가 이 줄은 sections[i].id(`sec_<actorId>_…`)와 스택 전문을 «씻지 않고» 싣는다.
         ⇒ 신고로 갈 기록은 위 래퍼의 [export-fail] 한 줄로 «단일화»한다(스택 4프레임 포함).
         ⛔삼키는 게 아니다 — 콘솔에는 그대로 찍히고, 예외도 그대로 results 에 실린다. */
      console.warn('[export] 섹션 내보내기 실패:', sections[i].id, err);
      const nm = sections[i]._name || sections[i].id;
      failed.push(nm);
      // ★「내보내지 못했다」는 «픽셀 판정»과 다른 층이다 — 파일이 아예 없다.
      //   결과 모달이 둘을 섞어 말하면 사용자가 파일을 찾으러 간다.
      results.push({ name: nm, idx: i + 1, sectionId: sections[i].id, failed: true,
                     error: (err && err.message) || String(err), gate: null });
    }
    await new Promise(r => setTimeout(r, 300));
  }
  } finally { endRun(); }
  return { total: sections.length, failed, results };
}

// A30: 'Export' 버튼 드롭다운에서 곧바로 이미지(PNG)로 내보내기 — 핵심 산출물 동선을
//      Page 속성패널 깊숙이에만 두지 않고 Export 메뉴 1급 항목으로 노출.
//      (실제 렌더는 Page 속성패널과 동일하게 exportAllSections 재사용)
async function exportAllImagesPNG() {
  const n = exportAllTargets().length;
  if (!n) { window.showToast?.('내보낼 섹션이 없습니다.'); return; }
  /* ⛔네이티브 confirm() 금지 — 렌더러가 멈춘다(EXPORT-ALL-SECTIONS-NATIVE-CONFIRM-FREEZE-01). 진행은 아래 스피너 모달이 말한다. */
  /* ★진행은 «토스트»가 아니라 스피너 패널로 보인다 — 현빈: 「스피너가 돌면서 처리 중이다
   * 이런 로그가 뜨다가, 다 끝나면 성공 몇 개 실패 몇 개」. 2초 토스트로는 어디까지 왔는지 모른다.
   * 그 패널은 결과 모달이 열릴 때 «스스로» 닫힌다(창이 둘 뜨지 않게). */
  window.showExportProgress?.(n, { format: 'png', width: 860 });
  try {
    const res = await window.exportAllSections('png', 860, (i, t, sec) => {
      window.stepExportProgress?.(i, t, sec?._name || sec?.dataset?.name || '');
    });
    // ★결과는 «모달 하나»로만 말한다 — 2초 토스트에 담을 정보가 아니다(현빈 「결과 모달도 떠야」).
    window.showExportResultModal?.(res, { format: 'png', width: 860 });
  } catch (err) {
    console.error('[export] PNG 전체 내보내기 실패:', err);
    window.closeExportProgress?.();   // ★예외로 빠져도 스피너를 남기지 않는다
    window.showToast?.('⚠️ 내보내기 실패: ' + (err?.message || err));
  }
}

window.exportSection     = exportSection;
window.exportAllSections = exportAllSections;
window.exportAllImagesPNG = exportAllImagesPNG;
