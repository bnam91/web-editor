/* ═══════════════════════════════════════════════════════════════════════════
   selection-overlay.js — 선택 테두리를 «오버레이 층»에서 그린다 (울트라플랜 P0)
   ───────────────────────────────────────────────────────────────────────────
   설계 정본: _context/PLAN-selection-overlay.md (A1·A2·A3)

   ★왜 옮기나 — 현빈 2026-09-06 제보 세 건이 «한 뿌리»다.
     ⑴ 맞닿은 이웃이 아웃라인을 «덮는다»       ⑵ 아웃라인이 이웃 위에 «얹힌다»
     ⑶ 맞닿은 둘을 선택하면 경계가 «2px» 이 된다(착시가 아니라 실제 2배)
   셋 다 «선택 표시가 문서 레이아웃과 같은 좌표계·같은 페인트 순서에 있기» 때문이다.
   ⑴은 z-index 로 때웠고(6461a28), ⑵·⑶은 그 방식으로 못 고친다.

   ★⛔울트라플랜의 「옮기면 셋 다 해결」은 «틀렸다» — ⑶은 페인트 층이 아니라 «기하» 문제다.
     두 상자가 «각자» 선을 가지면 옮겨도 두 줄이 붙는다. ⇒ 유일한 해법 =
     안쪽 1px + «맞닿은 변 구간»의 중복제거(dedupe). 이 요구가 도구를 결정했다:
     div/border/box-shadow 는 변의 «일부»를 못 지운다 → SVG path.

   ★이 파일이 «하지 않는» 것 (구조적 결정 — 되돌리지 마라)
     · 블록 이름 목록을 두지 않는다. `#canvas .selected` 일반 질의뿐이다.
       (「목록으로 관리되는 규칙은 새 블록이 생길 때 조용히 빠진다」 — 이 저장소에서
        오늘 하루에만 세 번 났다: 텍스트프레임 래퍼 · .cvb-card-ph · z-index 17종.)
     · 좌표를 직접 계산하지 않는다. `_cornerScreen` 을 «호출»한다. 베끼면 핸들과 갈라진다.

   ⛔P0 의 «알려진 퇴행» — 회전한 «조상» 안의 자식
     `_cornerScreen` 은 el 자신의 dataset 회전만 본다. 45° 프레임 안의 자식은 AABB 가
     나와 오늘(CSS outline, 자식과 «함께» 회전)보다 «나쁘다». P1 에서 조상 누적행렬로 푼다.
     여기서는 최소한 «감지»해서 그 상자를 dedupe 에서 빼둔다(틀린 폴리곤으로 남의 변을
     지우면 두 배로 나쁘다).
═══════════════════════════════════════════════════════════════════════════ */
import { CORNER_DIRS, _cornerScreen, _canvasScaleNow, onUnionHandleDown } from './overlay-handles.js';
import { isShapeFrame } from './shape-frame.js';   // t13D 2차 — 흐름 «프레임» 판정에서 도형 래퍼 빼기

const SVG_NS = 'http://www.w3.org/2000/svg';

/* ★오버레이가 «그리지 않는» 것 — CSS 중화 규칙의 :not() 과 «같아야» 한다.
 *   (섹션은 ::after 로 z-index 90 에 이미 자기 층을 갖고 있고, .col 은 선택 표시가 없다.)
 *   ⇒ 이 동치는 tests/unit/selection-overlay-scope.test.mjs 가 «검사로» 고정한다. */
export const SKIP_SELECTOR = '.section-block, .col';
/* 텍스트 계열은 «자기»가 아니라 부모 상자가 표시 단위다(CSS 의 .row:has / text-frame:has 판과 동일).
 *   ⚠️파리티: col 개선은 이번 범위 밖 — CSS 가 row 를 쓰므로 여기서도 row 다. */
const TEXT_SELECTOR = '.text-block, .speech-bubble-block';
const TEXT_HOST_SELECTOR = '.frame-block[data-text-frame="true"], .row';

/* 맞닿음 판정 임계 — 단위는 «디바이스 픽셀» 1개.
 * ★2026-09-06 실측으로 정정. 처음엔 1 CSS px 였고, 「10% 축소에서 거짓 맞닿음이 나도
 *   사람 눈에 같다」고 «판단»했다. 그 판단이 틀렸다:
 *     10% · 문서 8px 간격(=화면 0.8px) 실측 — 진실은 «1px 선 두 줄 + 그 사이 2 디바이스행의 배경»
 *     인데 dedupe 가 아래 상자의 윗변을 «통째로» 지웠다(폭 70px 전부, 화면 926 픽셀 변화).
 *     즉 「지우나 남기나 같다」가 아니라 «한 줄이 없어진다» — 두 상자가 한 상자로 읽힌다.
 * ⇒ 임계를 «디바이스 픽셀 하나»로 좁혔다. 진짜 맞닿음(간격 0)은 어떤 배율에서도 잡힌다.
 * ⛔★불변식을 정확히 쓴다(2026-09-06 적대검수 지적으로 정정):
 *   이 코드가 비교하는 것은 «두 상자의 변»이지 «그려진 두 선»이 아니다.
 *   스냅이 각 선을 자기 상자 «안»으로 밀기 때문에 그려진 선 사이는 «항상 더 벌어져 있다».
 *   실측: 상자 간격 0.40px 인데 그려진 선은 4 디바이스행 떨어져 있었고, 그래도 지웠다.
 *   ⇒ 「구분 불가능할 때만 지운다」는 «참이 아니다». 「상자 변이 1 디바이스px 안일 때 지운다」가 참이다.
 *   ★★그리고 애초에 dedupe 가 필요한지 자체가 실측으로 흔들렸다 — 아래 «필요성» 주석 참조. */
const _dpr = () => (window.devicePixelRatio || 1);
const TOUCH_DEVICE_PX = 1;
const _touchEps = () => TOUCH_DEVICE_PX / _dpr();

let _layer = null;
let _mo = null;
let _raf = null;
let _dirty = true;
let _targets = [];
let _active = false;

/* ── 층 ──────────────────────────────────────────────────────────────────── */
function _ensureLayer() {
  if (_layer && _layer.isConnected) return _layer;
  const ov = document.getElementById('ss-handles-overlay');
  if (!ov) return null;
  _layer = document.createElementNS(SVG_NS, 'svg');
  _layer.setAttribute('class', 'ss-sel-layer');
  _layer.setAttribute('aria-hidden', 'true');
  // 핸들(.ss-resize-handle 등 z-index:1)보다 «아래»에 오도록 맨 앞에 넣는다.
  ov.insertBefore(_layer, ov.firstChild);
  return _layer;
}

function _clear() {
  if (_layer) _layer.replaceChildren();
}

/* ── 대상 집합 ───────────────────────────────────────────────────────────── */
function _hostOf(el) {
  if (el.matches(TEXT_SELECTOR)) return el.closest(TEXT_HOST_SELECTOR) || el;
  return el;
}

/* ★색은 «호스트 조상»으로 결정한다 — 블록 이름표로 분기하지 않는다.
 *   에셋 오버레이 안(어두운 이미지 위)은 파랑이 안 보여 흰 점선이 «의도»다(editor-layout.css M57-b).
 *   ⚠️보라(스티커/그라데이션)만은 조상이 없어 클래스로 본다 — 이건 «층»이 아니라 «블록의 정체성»이라
 *     조상으로 환원할 수 없다. 그래도 목록이 아니라 «두 클래스»이고, 빠져도 파랑으로 그려질 뿐 사라지지 않는다. */
function _variantOf(host) {
  if (host.closest('.asset-overlay')) return 'overlay';
  if (host.classList.contains('sticker-block') || host.classList.contains('gradient-block')) return 'sticker';
  /* ★선언형 — 위 두 클래스와 «같은 뜻»이지만 이름 목록을 안 늘린다(블록이 자기 갈래를 들고 온다).
     확대블럭(zoom)이 이 길로 보라를 받는다. */
  if (host.dataset?.selVariant) return host.dataset.selVariant;
  return '';
}

/* ★선을 상자 «바로 바깥»에 놓을 대상 — 선언형 탈출구 하나뿐이다.
 *   기본 규약은 「선을 제 상자 «안»으로 민다」(_snapLo/_snapHi, M63 재발방지)이고, 지금은
 *   «어떤 블럭 타입도» 그 규약에서 벗어나지 않는다.
 *
 * ★여기 있던 «원(ellipse) 옵트인»을 걷어냈다 (2026-09-21, 현빈 지시 8번).
 *   전 판(T-072 ㉮, 2026-09-20)은 원이 제 상자 네 변에 «접»한다는 이유로 원의 선만 상자 밖에 뒀다.
 *   그 답은 대가를 둘 남겼다 — ⑴상자 밖 선이 맞닿은 이웃의 1px 을 덮어서(§4-3) «맞닿은 변만 안으로
 *   되돌리는» 보정(_blockedEdges)이 필요했고, ⑵그 보정 때문에 세로로 쌓인 실제 화면에서는 위·아래가
 *   여전히 물렸다(실측 9506·줌40%·120px 원: 윗선 y158 vs 상자 윗변 157.119 ⇒ 0.88px).
 *   ⇒ 현빈: 「icb(아이콘 서클)는 문제없지 않니? 같은 원모양인데 아웃라인 이것처럼 하면 될 것 같은데」.
 *     아이콘 서클은 선을 «안»에 그대로 두고 원 둘레를 ::before 링으로 «따로» 두른다
 *     (css/editor-blocks.css `.icon-circle-block.selected::before`). 접점이 선에 덮여도 그 자리에
 *     원을 따르는 선이 있어 «잘린» 게 아니라 «둘린» 것으로 읽힌다 — 현빈이 문제없다고 한 그 모양이다.
 *   ⇒ 원 도형도 같은 길로 보냈다: css/editor-blocks.css
 *     `.shape-block.selected[data-shape-type="ellipse"]::before`. 이 파일은 «선의 자리»를 다시
 *     모든 블럭에서 똑같이(상자 안) 되돌리고, 그래서 이웃 불가침도 공짜로 돌아온다.
 *   ⛔되살리고 싶으면 dataset.selOutset='on' 으로 «그 블럭만» 켜라. 타입 목록을 여기 다시
 *     적지 마라 — 그게 앞 판이 밟은 자리다(맞닿음 보정이 딸려 오고, 그 보정이 증상을 되살린다). */
function _selOutsetOf(host) {
  return host.dataset?.selOutset === 'on';   // 선언형 탈출구(_variantOf 와 같은 꼴)
}

function _collect() {
  const canvas = document.getElementById('canvas');
  if (!canvas) return [];
  const out = [];
  const seen = new Set();
  // querySelectorAll 은 «문서 순서»를 돌려준다 — 아래 dedupe 의 「DOM 뒤」 판정이 이 순서에 기댄다.
  for (const el of canvas.querySelectorAll('.selected')) {
    if (el.matches(SKIP_SELECTOR)) continue;
    const host = _hostOf(el);
    if (!host || seen.has(host)) continue;
    if (!canvas.contains(host)) continue;   // closest 가 캔버스 밖으로 나갔으면 버린다
    seen.add(host);
      /* ★outset 판정은 여기서 «한 번»만 한다 — _build 는 매 rAF 라 dataset 읽기를 거기서
       부르지 않는다. (_collect 는 _dirty 일 때만 돈다.) */
    const variant = _variantOf(host);
    out.push({ el: host, variant, outset: _selOutsetOf(host) });
  }
  /* ★R2(t2-01) — 고른 것의 «조상»(프레임·그룹)은 그리지 않는다. 비교는 호스트끼리(_hostOf 뒤)라 글자 래퍼는 오탐이 없다.
     ⛔.selected 자체는 안 지운다 — editor.js _restoreFreeLayoutFrameSelected 의 클릭·더블클릭 보호다. 그리기만 거른다.
     ★«같은 상자»인 조상은 래퍼다(도형 = 래퍼 .frame-block + .shape-block 이 한 몸으로 켜진다 · selectShapeBlock) — 오늘처럼 둘 다 그리고
       «한 개»로 센다(inner). 안 그러면 도형 하나가 «여럿»으로 잡혀 전체 상자가 생기고 핸들이 숨는다.
     shortcut: O(N²) contains — 선택 수백 개에서 느려지면 조상 사슬 Set 으로 바꾼다. */
  const near = (p, q) => Math.abs(p.x - q.x) < 0.5 && Math.abs(p.y - q.y) < 0.5;
  const sameBox = (a, b) => near(_cornerScreen(a, 'nw', 0), _cornerScreen(b, 'nw', 0)) && near(_cornerScreen(a, 'se', 0), _cornerScreen(b, 'se', 0));
  const kept = out.filter(a => !out.some(b => b !== a && a.el.contains(b.el) && !sameBox(a.el, b.el)));
  for (const a of kept) a.inner = kept.some(b => b !== a && b.el.contains(a.el));   // 남은 포함 쌍 = 같은 상자 래퍼 쌍
  return kept;
}

/* ── 기하 ────────────────────────────────────────────────────────────────── */
/* 반픽셀 스냅 — 선의 «중심»을 픽셀 격자에 맞춘다. 회전 상자에는 쓰지 않는다.
 * ★두 갈래인 이유(2026-09-06 실측으로 정정) — 처음엔 round() 한 갈래였는데, 상자 변이
 *   정수 CSS px 이 «아닌» 자리(실측 429.375)에 있으면 반올림이 선을 «바깥으로» 최대 0.5px
 *   밀어낸다. dpr 2 에서 그게 디바이스 1행이고, 그 1행이 이웃 상자 안에 찍혔다
 *   (§4-3 「이웃 픽셀이 한 점도 안 바뀐다」가 860px 로 «깨졌다» — 픽셀이 잡아낸 결함이다).
 * ★격자는 «CSS px» 이 아니라 «디바이스 px» 이다 — CSS 정수로 반올림하면 핸들 꼭지점과
 *   1.54px 벌어졌다(실측). 디바이스 격자면 그 몫이 1/dpr 이하로 줄고 선은 여전히 상자 안이다.
 * ★★그리고 «반굵기»는 상수가 아니라 «그 선의 굵기»에서 나온다(2026-09-06 적대검수 조건③).
 *   흰 점선(--overlay)만 1.5px 인데 0.5 를 박아 두어 선이 상자 «밖»으로 0.25px 샜다(실측 190px).
 *   ⇒ 두 함수 모두 반굵기 h 를 «받는다». 굵기를 바꾸면 스냅이 «따라온다». */
/* ★연장 끝점 — «중심이 내 상자 안인 디바이스 행»까지만 (적대검수 조건④).
 * 앞판은 직선 구간을 «상자의 생 변»까지 늘렸다. 생 변이 디바이스 격자에 안 맞으면 그 좌표를 품은
 * 행이 경계를 «반씩» 걸치고, 그 행의 «중심»은 이웃 상자 안이다 — 그래서 A 만 선택했는데
 * 이웃 B 안이 4px 바뀌었다(실측: 공유 변 617.594, 행 y1235 중심 617.75 ∈ B, 18% 파랑 블렌드).
 *   ★내가 「y 범위가 상자와 같으니 §4-3 을 안 깬다」고 «논증»했던 자리다. 논증이 틀렸고 측정이 옳았다.
 * ⇒ 규칙을 «픽셀의 소유»로 다시 세운다: 행 i 는 [i/k,(i+1)/k) 이고 중심은 (i+0.5)/k.
 *   그 중심이 내 상자 «안»인 행까지만 칠한다.
 *   ⚠️그래도 «구멍 0» 이 유지된다 — 경계를 걸치는 그 행은 «중심이 있는 쪽» 상자가 가져가므로
 *     두 상자의 구간이 정확히 같은 좌표에서 만난다(맞물린다). 어느 쪽도 남의 픽셀을 안 건드린다.
 *   반경이 있는 모서리는 호가 대신하므로 이 연장을 쓰지 않는다(각진 모서리 전용). */
/* ★한 함수다 — 「위 상자가 끝나는 자리」와 「아래 상자가 시작하는 자리」가 «같은 좌표»여야
 *   구멍도 겹침도 안 생긴다. 경계 v 를 품은 행은 «중심이 있는 쪽» 하나만 가져간다.
 *   (처음엔 두 함수로 나눠 썼다가 v=100.25 처럼 «중심이 경계에 정확히 걸리는» 값에서
 *    두 상자가 같은 행을 «둘 다» 가져가는 것을 손계산으로 잡았다 — 그래서 하나로 합쳤다.) */
const _rowEdge = (v, k) => Math.ceil(v * k - 0.5) / k;
const _snapLo = (v, k, h) => Math.ceil(v * k) / k + h;    // 좌·상 — 상자 «안쪽»으로
const _snapHi = (v, k, h) => Math.floor(v * k) / k - h;   // 우·하 — 상자 «안쪽»으로
/* ★상자 «바깥» 스냅(_selOutsetOf 대상 전용) — 안쪽 스냅의 거울상이다.
 *   띠 = [중심−h, 중심+h] 이므로 _snapLoOut 의 띠 안쪽 끝 = floor(v·k)/k ≤ v ⇒ «상자를 한 점도 안 덮는다».
 *   밖으로 나가는 몫은 굵기 sw + 격자 몫(< 1/dpr) 로 «상수 상한»이다(줌과 무관 — M63 의 「배율에 비례해 번진다」와 다르다).
 *   격자쪽 끝(띠의 안쪽 끝)이 디바이스 정수라 «완전히 칠해진 행»도 그대로 하나 생긴다(M65 불변). */
const _snapLoOut = (v, k, h) => Math.floor(v * k) / k - h;   // 좌·상 — 상자 «바깥»으로
const _snapHiOut = (v, k, h) => Math.ceil(v * k) / k + h;    // 우·하 — 상자 «바깥»으로
/* ★코너 편차의 «상한 유도» — 핸들(_cornerScreen(el,dir,0))과 이 꼭지점의 축별 거리는
 *     h  (= 굵기의 절반 — «안쪽 선»이면 반드시 붙는다)
 *   + snapGap ∈ [0, 1/dpr)   (위 두 스냅이 디바이스 격자로 미는 몫)
 *   ⇒ 축별 ≤ h + 1/dpr      (대각은 그 √2 배)
 * ★관측되는 모습 = «상한 바로 아래에서 진동»한다. 줌·위치에 따라 커지지도 작아지지도 «않는다».
 *   적대검수 독립 1,920 표본(줌 8종) max: 0.9781/0.9531/0.9125/0.9578/0.9844/0.9766/0.9922/0.9375
 *   — 어느 줌에서도 상한(h + 1/dpr)을 안 넘고, 줌과 «단조 관계가 없다». 표류가 아니라 상수 상한.
 * ⛔이 줄을 「줌이 올라갈수록 감소한다」로 쓰지 마라 — 그건 표본이 적을 때 보이던 착시였고
 *   2026-09-06 에 두 번(1,344 · 1,920 표본) 거짓으로 확인됐다. 커밋 40c5213 «메시지»에 옛 문장이
 *   남아 있으니 그것도 근거로 쓰지 마라(히스토리는 고칠 수 없어 여기에 대비를 세운다).
 * ⚠️「≤1px 통과」라고 쓰지 마라 — 적대검수 측 독립 실측은 1.146px 이었다(둘 다 상한 «안»이다). */

/* 변종별 선 굵기(CSS px). ★css/editor-blocks.css 의 stroke-width 와 «같아야» 한다 —
 * 어긋나면 스냅이 굵기를 잘못 알아 선이 상자 밖으로 샌다(조건③이 정확히 그 사고였다).
 * ⇒ tests/unit/selection-overlay-scope.test.mjs 가 CSS 값과 이 표를 «대조»한다. */
export const STROKE_W = { '': 1, overlay: 1.5, sticker: 1 };
const _strokeOf = v => STROKE_W[v] || 1;

/* ★border-radius 를 «읽어» 온다(적대검수 조건①).
 *   CSS outline 은 곡률을 따라가는데 SVG 4직선은 둥근 모서리를 «가로지른다» — 각진 테두리가
 *   되어 오늘보다 나빠진다(실측: 반경 40px 카드 모서리 파랑 0 → 57·57·59·59).
 *   ⚠️네 모서리가 «각각 다를 수 있다»(M39 의 코너 반경 핸들이 모서리별로 조절한다).
 *   ⚠️각 모서리는 타원(rx, ry)일 수 있고, %는 상자 크기 기준이다.
 *   ⚠️합이 변 길이를 넘으면 CSS 규약대로 «전부 같은 비율로» 줄인다. */
/** 선택 테두리가 블럭 반경을 따라 둥글게 그려지는가 — 현빈 결정(2026-09-15)으로 false(네모). */
export const SEL_FOLLOW_RADIUS = false;
const _RAD_PROPS = { nw: 'borderTopLeftRadius', ne: 'borderTopRightRadius',
                     se: 'borderBottomRightRadius', sw: 'borderBottomLeftRadius' };
function _radiiOf(el, scale) {
  const cs = getComputedStyle(el);
  const ow = el.offsetWidth, oh = el.offsetHeight;
  const num = (tok, base) => {
    if (!tok) return 0;
    const f = parseFloat(tok);
    if (!Number.isFinite(f)) return 0;
    return tok.endsWith('%') ? f / 100 * base : f;
  };
  const r = {};
  let any = false;
  for (const d of CORNER_DIRS) {
    const parts = String(cs[_RAD_PROPS[d]] || '0px').trim().split(/\s+/);
    const rx = num(parts[0], ow) * scale;
    const ry = num(parts[1] || parts[0], oh) * scale;
    r[d] = [Math.max(0, rx), Math.max(0, ry)];
    if (rx > 0 || ry > 0) any = true;
  }
  return any ? r : null;
}
/** CSS 규약의 축소 계수 — 어느 변에서든 두 반경의 합이 변 길이를 넘으면 «전부» 같은 비율로 줄인다. */
function _clampRadii(r, w, h) {
  let f = 1;
  const lim = (sum, len) => { if (sum > 0 && len / sum < f) f = len / sum; };
  lim(r.nw[0] + r.ne[0], w); lim(r.sw[0] + r.se[0], w);
  lim(r.nw[1] + r.sw[1], h); lim(r.ne[1] + r.se[1], h);
  if (f >= 1) return r;
  const o = {};
  for (const d of CORNER_DIRS) o[d] = [r[d][0] * f, r[d][1] * f];
  return o;
}
/** 상자 «변»에서 선 «중심»까지의 거리만큼 반경을 줄인다(안쪽 선의 곡률은 그만큼 작다). */
function _insetRadii(r, dl, dt, dr, db) {
  const m = (v, d) => Math.max(0, v - d);
  return {
    nw: [m(r.nw[0], dl), m(r.nw[1], dt)], ne: [m(r.ne[0], dr), m(r.ne[1], dt)],
    se: [m(r.se[0], dr), m(r.se[1], db)], sw: [m(r.sw[0], dl), m(r.sw[1], db)],
  };
}
const _ZERO_R = { nw: [0, 0], ne: [0, 0], se: [0, 0], sw: [0, 0] };

/** 상자 하나의 기하. 좌표는 «핸들과 같은 함수»(_cornerScreen)에서만 나온다. */
function _geomOf(el, variant, scale, outset = false) {
  /* ★outset 은 «참/거짓» 또는 «변마다 따로»({l,t,r,b}) 둘 다 받는다.
       참/거짓 판은 한 글자도 안 바뀐다 — 옛 호출부·단위검사가 그대로 돈다.
       ⚠️2026-09-21 현재 «변마다 따로»를 만들어 넣는 호출부는 없다(원 옵트인을 걷으면서 같이
         걷혔다 — _selOutsetOf 머리말). 산술은 남긴다: dataset.selOutset 으로 켜는 블럭이
         생기면 「맞닿은 변만 안쪽」이 다시 필요해지고, 그때 여기가 아니라 «호출부»만 만들면 된다. */
  const osOf = (side) => (outset && typeof outset === 'object') ? !!outset[side] : !!outset;
  /* ⚠️이름에 밑줄을 «안» 붙인다 — 이 레포에서 `_이름` 은 «모듈 최상위 사유물»이라는 표식이고,
     단위검사 하네스(U-M63-0·U-CIRCLE-0)가 그 표식을 보고 「잘라 넣어야 할 선언」을 센다.
     함수 «안»의 지역 이름에 붙이면 하네스가 없는 최상위 선언을 찾다가 거짓 빨강이 난다. */
  const sw = _strokeOf(variant), h = sw / 2;
  // inset 0 = «상자 자신»의 네 꼭지점. 맞닿음 판정도 이 생값으로 한다.
  /* ★K2(10-05) — «기하»에 쓰는 상자만 «보이는 상자»로(그리드 + 배경 켬 = 배경 층 · 그 밖은 el 그대로 — 판정은 grid-block.js gridVisualBox 한 자리).
     ⛔호스트(el)는 안 바꾼다 — 색(_variantOf 의 dataset.selVariant)·중복 걸러내기(seen)·회전 판정은 블럭 자신을 본다. */
  const box = (typeof window !== 'undefined' && typeof window.gridVisualBox === 'function') ? window.gridVisualBox(el) : el;
  const [nw, ne, sw_, se] = CORNER_DIRS.map(d => _cornerScreen(box, d, 0));
  const axis = Math.abs(nw.y - ne.y) < 0.02 && Math.abs(sw_.y - se.y) < 0.02
            && Math.abs(nw.x - sw_.x) < 0.02 && Math.abs(ne.x - se.x) < 0.02;
  /* ★2026-09-15 현빈: 선택 테두리는 «모든 블럭에서 네모»다 — 반경을 따라 둥글게 그리지 않는다.
   *   원문 「icd…, bn2… 이배너 아웃라인이 다른건 일반 사각형인데 라디우스가 들어가있어」.
   *   ⇒ 조건①(반경 따라가기)을 «뒤집었다». 반경 0 인 블럭이 대부분이라 둥근 블럭만 튀었다.
   *   _radiiOf 이하 산술은 남긴다(SEL_FOLLOW_RADIUS 를 켜면 옛 동작 — 단위검사가 그 산술을 계속 지킨다). */
  const rawR = SEL_FOLLOW_RADIUS ? _radiiOf(el, scale) : null;

  if (!axis) {
    // 회전 — 로컬 축(u,v)으로 반굵기만큼 «안쪽»으로 민다. 스냅은 하지 않는다(격자가 기울어 있다).
    const len = (a, b) => Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const lu = len(nw, ne), lv = len(nw, sw_);
    const u = { x: (ne.x - nw.x) / lu, y: (ne.y - nw.y) / lu };
    const v = { x: (sw_.x - nw.x) / lv, y: (sw_.y - nw.y) / lv };
    const P = (p, a, b) => ({ x: p.x + u.x * a + v.x * b, y: p.y + u.y * a + v.y * b });
    let r = rawR ? _clampRadii(rawR, lu, lv) : _ZERO_R;
    /* ★outset(원) — 회전판에도 «같은 방향»으로 적용한다. 안 하면 회전한 원만 종전대로 물린다
       (스냅이 없는 판이라 어긋남은 정확히 반굵기 h = 0.5px, 그래도 R=20 에서 현 8.9px 이 덮인다). */
    /* ⚠️회전판은 «전부 아니면 전무»다 — 기울어진 축에서 변마다 다른 방향으로 밀면 네 귀가 안 맞물려
       구멍이 생긴다(축정렬판은 스냅으로 맞물린다). 한 변이라도 막히면 통째로 안쪽으로 둔다. */
    const q = (osOf('l') && osOf('t') && osOf('r') && osOf('b')) ? -h : h;
    if (rawR) r = _insetRadii(r, q, q, q, q);   // ⛔반경이 없으면 태우지 않는다(음수 인셋이 0 을 0.5 로 «키운다»)
    return { rot: true, sw, h, r, u, v, W: lu - sw, H: lv - sw, outset: q < 0,
             deg: Math.atan2(u.y, u.x) * 180 / Math.PI,
             o: { nw: P(nw, q, q), ne: P(ne, -q, q), se: P(se, -q, -q), sw: P(sw_, q, -q) },
             pts: [P(nw, q, q), P(ne, -q, q), P(se, -q, -q), P(sw_, q, -q)] };
  }

  /* ★146(t8-01) — 자유변형 글상자는 보라(글꼴 상자 · OY 부터)가 줄 상자 위로 넘칠 수 있다: h1 줄간격 1.1 이면 글꼴 상자 124 > 줄 상자 114.4 ⇒ OY −5.
     아래·오른쪽은 박스 하한(boxFromCorners)이 이미 감싼다 — 윗변만 안 감싸 파란 선 밖에 보였다(판 0541078b 화면 1.9·3.3·5.2px @ 줌 40·60·100).
     ⇒ 파란 선 윗변만 그만큼 올린다 — ⛔글상자·저장본·배치는 그대로(선만 그린다). 재는 자 tests/dom/u3-purple-outline-geometry U2h·U2n. */
  const ftTb = el.closest?.('.text-block[data-tf-corners]') || el.querySelector?.(':scope > .text-block[data-tf-corners]');
  const ftUp = ftTb ? Math.min((window.ftStateOf?.(ftTb)?.OY || 0) + (ftTb.querySelector('[contenteditable]')?.offsetTop || 0), 0) * scale : 0;   /* 패딩이 넘친 몫을 받으면 안 올린다 */
  const raw = { l: nw.x, t: nw.y + ftUp, r: se.x, b: se.y };
  const k = _dpr();
  let L = (osOf('l') ? _snapLoOut : _snapLo)(raw.l, k, h),
      T = (osOf('t') ? _snapLoOut : _snapLo)(raw.t, k, h),
      R = (osOf('r') ? _snapHiOut : _snapHi)(raw.r, k, h),
      B = (osOf('b') ? _snapHiOut : _snapHi)(raw.b, k, h);
  // ⚠️굵기의 2배보다 «납작한» 상자에서는 위 스냅이 뒤집힌다 → 그때만 상자 «중심»에 한 줄.
  //   (바깥 스냅에서는 상자가 커지는 쪽이라 뒤집히지 않는다 — 그래도 판은 그대로 둔다.)
  if (R < L) L = R = (raw.l + raw.r) / 2;
  if (B < T) T = B = (raw.t + raw.b) / 2;
  let r = rawR ? _clampRadii(rawR, raw.r - raw.l, raw.b - raw.t) : _ZERO_R;
  /* ⛔반경이 «없을» 때는 inset 을 아예 안 태운다 — 바깥 스냅은 인셋이 «음수»라
     _insetRadii 가 0 을 0.5 로 «키워» 없던 호가 생긴다(선이 둥글어져 결정 ㉮ 위반). */
  if (rawR) r = _insetRadii(r, L - raw.l, T - raw.t, raw.r - R, raw.b - B);
  /* 연장 끝점 = «중심이 이 상자 안인 디바이스 행»의 경계(_rowLo/_rowHi). 생 변이 아니다 — 조건④ 참조.
     ★바깥 스냅에서는 이미 상자 밖이라 그 규칙이 뜻을 잃는다 ⇒ 네 모퉁이를 «맞물리게» 바깥 꼭지까지 늘린다
       (그러지 않으면 xlo 가 선의 모퉁이보다 안쪽이라 네 귀에 1~1.5px 구멍이 난다). */
  return { rot: false, raw, L, T, R, B, sw, h, r, round: !!rawR,
           /* ★dedupe 제외 판정용 — «한 변이라도» 밖으로 나갔으면 옛 판과 같은 이유로 뺀다
              (바깥 선은 이웃의 안쪽 선과 떨어져 있는데 dedupe 는 «상자 변»으로 맞닿음을 본다). */
           outset: osOf('l') || osOf('t') || osOf('r') || osOf('b'),
           xlo: osOf('l') ? L - h : _rowEdge(raw.l, k), xhi: osOf('r') ? R + h : _rowEdge(raw.r, k),
           ylo: osOf('t') ? T - h : _rowEdge(raw.t, k), yhi: osOf('b') ? B + h : _rowEdge(raw.b, k) };
}

/** ★위험1 감지 — 회전한 «조상» 안의 자식은 _cornerScreen 이 AABB 를 준다.
 *  미회전 상자의 화면 크기는 offsetW/H × 캔버스배율과 «정확히» 같아야 한다. 어긋나면 조상 회전이다.
 *  P0 에서는 그 상자를 dedupe 에서 «뺀다» — 틀린 폴리곤으로 이웃의 변을 지우면 두 배로 나쁘다. */
function _isNestedRotated(el, g, scale) {
  if (g.rot) return false;
  const ow = el.offsetWidth * scale, oh = el.offsetHeight * scale;
  if (!ow || !oh) return false;
  return Math.abs((g.raw.r - g.raw.l) - ow) > 1 || Math.abs((g.raw.b - g.raw.t) - oh) > 1;
}

/* ── 변 구간 산술 ────────────────────────────────────────────────────────── */
/* 직선 구간 — 모서리 반경만큼 «짧게» 시작하고, 반경 0 인 모서리에서는 반굵기 h 만큼 «늘린다».
 * ★늘리는 이유(적대검수 조건②): 맞닿은 두 상자를 동시 선택하면 위 상자 아랫변은 floor,
 *   아래 상자 윗변은 ceil 로 스냅돼 세로변 사이에 «1 CSS px 구멍»이 생겼다(실측 y500.5~501.5).
 *   각 세로변을 자기 모퉁이 쪽으로 h 만큼 늘리면 두 구간이 «맞닿아» 구멍이 없어진다.
 * ⚠️h 만큼만 늘린다 — 그 이상은 상자 «밖»이라 §4-3(이웃 불가침)이 깨진다.
 *   L,T 는 raw 보다 최소 h 안쪽이므로 h 만큼 늘려도 여전히 상자 안이다. */
function _edgesOf(g) {
  const r = g.r || _ZERO_R;
  /* 반경 0 인 모퉁이에서는 직선 구간을 «중심이 내 상자 안인 마지막 디바이스 행»까지 늘린다(g.xlo…g.yhi).
   * ★반굵기 h 만 늘리면 구멍이 «절반만» 닫히고(실측 1 디바이스행 잔존),
   *   «생 변»까지 늘리면 구멍은 0 이지만 경계를 «걸친 행»을 칠해 이웃 안이 4px 바뀐다(조건④).
   *   ⇒ 「그 행을 «중심이 있는 쪽»이 가져간다」로 두면 «구멍 0 + 이웃 침범 0» 이 둘 다 선다. */
  const iv = (a, b) => (b > a ? [[a, b]] : []);
  const xLo = r0 => (r0 > 0 ? g.L + r0 : g.xlo), xHi = r0 => (r0 > 0 ? g.R - r0 : g.xhi);
  const yLo = r1 => (r1 > 0 ? g.T + r1 : g.ylo), yHi = r1 => (r1 > 0 ? g.B - r1 : g.yhi);
  return {
    top:    iv(xLo(r.nw[0]), xHi(r.ne[0])),
    bottom: iv(xLo(r.sw[0]), xHi(r.se[0])),
    left:   iv(yLo(r.nw[1]), yHi(r.sw[1])),
    right:  iv(yLo(r.ne[1]), yHi(r.se[1])),
  };
}
/** 구간 목록에서 [c,d] 를 뺀다. 부분 겹침이면 «남는 구간만» 남는다. */
export function subtractInterval(ivs, c, d) {
  const out = [];
  for (const [a, b] of ivs) {
    if (d <= a || c >= b) { out.push([a, b]); continue; }
    if (c > a) out.push([a, c]);
    if (d < b) out.push([d, b]);
  }
  return out;
}

/* ★★dedupe 의 «필요성» — 2026-09-06 적대검수 + 내 대조 실측으로 «전제가 흔들렸다».
 *   설계안은 「§4-2 와 §4-3 을 동시에 만족하려면 dedupe 가 유일한 해법」이라고 적었다. 아니었다.
 *   증상 ⑶(2px 띠)을 없앤 것은 dedupe 가 아니라 «디바이스 격자 안쪽 스냅»(00f013b)이다.
 *   ⇒ dedupe 를 꺼도 경계의 각 선은 여전히 «1 CSS px»이고 §4-2 의 문언(경계 두께 == 단일 변)은 참이다.
 *   실측(100% · 간격 0 · 같은 픽스처, 사본 두 벌):
 *     ON  y1025·1026 파랑 / 1027~ 흰            → 선 «한 줄»
 *     OFF y1025·1026 파랑 / 1027 «흰» / 1028·1029 파랑 → 선 «두 줄 + 사이 흰 1행»
 *   즉 남는 것은 «두께» 문제가 아니라 «경계에 선이 두 줄로 보이는 게 옳은가»라는 «디자인» 문제다.
 *   ⛔그 판단은 지디·현빈이 한다. 여기서는 코드를 «그대로 두고» 근거만 남긴다.
 *   ★dedupe 를 빼면 같이 사라지는 것: 위험3(대량 O(N²) 파생)·위험4(거짓 맞닿음)·_span·위 불변식 문장.
 *     성능 실측(70개 동시선택 build 중앙값): ON 1.1ms → OFF 0.4ms.
 *   ★dedupe 와 «무관»한 것: 조건②(세로변 구멍)는 ON/OFF 둘 다 0 이다 — 그건 «생 변까지 늘리기»가 고쳤다.
 *
 * 맞닿은 «변 구간»의 중복 한 줄을 지운다.
 *   ⛔O(N²) 를 피한다: 맞닿으려면 두 변의 좌표가 1px 안이어야 하므로 round(좌표)로 버킷팅해
 *   후보를 ±1 세 칸에서만 꺼낸다(N≈200 select-all 이 사실상 O(N)).
 *   회전 상자·조상회전 상자는 참여하지 않는다. */
/* 겹침 구간의 «끝» 처리 — 직선 구간은 반경 0 인 모퉁이에서 반굵기 h 만큼 늘어나 있다(_edgesOf).
 * 두 상자의 변이 «같은 자리»에서 끝나면 그 늘림까지 함께 지워야 h 길이의 «토막»이 안 남는다.
 * ⛔반대로 끝이 어긋나 있으면(부분 겹침) 늘리지 않는다 — 남아야 할 선을 h 만큼 갉아먹는다. */
function _span(pa, pb, qa, qb, qlo, qhi) {
  let c = Math.max(pa, qa), d = Math.min(pb, qb);
  if (Math.abs(pa - qa) < 1e-6) c = qlo;   // 끝이 «같은 자리»면 늘어난 몫까지 지운다
  if (Math.abs(pb - qb) < 1e-6) d = qhi;
  return [c, d];
}
/** q 의 변에서 «p 가 실제로 그리는 구간»(pIvs)에 해당하는 몫만 뺀다.
 *  ★불변식: 「선이 «이미 있는» 자리만 지운다」.
 *  ⛔예전엔 p 의 «생 상자» 폭(pg.L…pg.R)을 통째로 뺐다 — p 에 border-radius 가 있으면
 *    모퉁이는 «호»가 대신하고 직선은 반경만큼 물러나 있는데, 그 물러난 자리에도 선이
 *    있는 것으로 치고 q 의 변을 지웠다. 좌우 변까지 같으면 _span 이 qlo..qhi 로 넓혀
 *    q 의 «윗변을 통째로» 지웠다(현빈 제보: mdl(반경 18) + sb 동시선택 → sb 윗선 소실).
 *  ⇒ [c,d](생 상자 겹침 + 조건② 연장)를 p 의 «그리는 구간»과 «교집합»한 만큼만 뺀다.
 *    교집합이므로 지우는 양은 «줄기만» 한다 — 없던 선을 지우는 일이 사라진다.
 *  ★p 의 edges 는 이 시점에 확정이다: q 는 pi < qi 인 p 하고만 비교하고,
 *    p 의 변은 «자기보다 앞선» 상자에 의해서만 깎이므로 그 계산은 이미 끝났다.
 *
 *  ★★왜 «교집합»이고 «순수형»이 아닌가 — 다음 사람에게 남긴다.
 *    ⑴ 원칙적으로는 «순수형»(지운 것 = p 가 그리는 구간, [c,d] 를 아예 안 씀)이 더 옳다.
 *       교집합은 부분 겹침에서 q 의 변 «양끝 0.5px 두 토막»을 남기는데, 그 자리엔 p 의 선도 있다.
 *    ⑵ 그런데도 안 갔다: 순수형으로 바꾸면 tests/unit/selection-overlay-geometry.test.mjs 의
 *       「부분 겹침」이 재는 «지운 길이»가 49 → 50 으로 바뀌어 «기존 기댓값을 내가 고쳐야» 한다.
 *       내 코드를 통과시키려고 남의 기댓값을 고치는 것은 test-fitting 이다. 그래서 안 했다.
 *    ⑶ ⛔바꾸고 싶으면 «기댓값부터 고치지 마라». 그 0.5px 두 토막이 화면에서 «실제로 무엇인지»를
 *       먼저 재라(어느 배율에서 몇 디바이스 픽셀인지, 두 줄로 보이는지). 재고 나서 판단해라.
 *    ★교집합은 «덜» 뺀다 — 없는 선을 지우는 쪽으로는 틀리지 않는다. 우리가 고친 병의 반대쪽이다. */
function _subEdge(qIvs, c, d, pIvs) {
  let out = qIvs;
  for (const [pa, pb] of pIvs) {
    const lo = Math.max(c, pa), hi = Math.min(d, pb);
    if (hi > lo) out = subtractInterval(out, lo, hi);
  }
  return out;
}
function _dedupe(items, eps = _touchEps()) {
  const byB = new Map(), byT = new Map(), byR = new Map(), byL = new Map();
  const put = (m, k, i) => { const a = m.get(k); a ? a.push(i) : m.set(k, [i]); };
  items.forEach((it, i) => {
    if (!it.dedupable) return;
    put(byB, Math.round(it.g.raw.b), i);
    put(byT, Math.round(it.g.raw.t), i);
    put(byR, Math.round(it.g.raw.r), i);
    put(byL, Math.round(it.g.raw.l), i);
  });
  const near = (m, v) => {
    const k = Math.round(v);
    return [...(m.get(k - 1) || []), ...(m.get(k) || []), ...(m.get(k + 1) || [])];
  };
  // 「DOM 뒤 상자에서 뺀다」 — q 를 돌면서 «자기보다 앞선» p 하고만 비교하면 그 규약이 그대로 성립한다.
  items.forEach((q, qi) => {
    if (!q.dedupable) return;
    const qg = q.g;
    for (const pi of near(byB, qg.raw.t)) {          // p 가 «위», q 의 윗변이 중복
      if (pi >= qi) continue;
      const pg = items[pi].g;
      if (Math.abs(pg.raw.b - qg.raw.t) >= eps) continue;
      const [c, d] = _span(pg.L, pg.R, qg.L, qg.R, qg.xlo, qg.xhi);
      if (d > c) q.edges.top = _subEdge(q.edges.top, c, d, items[pi].edges.bottom);
    }
    for (const pi of near(byT, qg.raw.b)) {          // p 가 «아래», q 의 아랫변이 중복
      if (pi >= qi) continue;
      const pg = items[pi].g;
      if (Math.abs(pg.raw.t - qg.raw.b) >= eps) continue;
      const [c, d] = _span(pg.L, pg.R, qg.L, qg.R, qg.xlo, qg.xhi);
      if (d > c) q.edges.bottom = _subEdge(q.edges.bottom, c, d, items[pi].edges.top);
    }
    for (const pi of near(byR, qg.raw.l)) {          // p 가 «왼쪽», q 의 왼변이 중복
      if (pi >= qi) continue;
      const pg = items[pi].g;
      if (Math.abs(pg.raw.r - qg.raw.l) >= eps) continue;
      const [c, d] = _span(pg.T, pg.B, qg.T, qg.B, qg.ylo, qg.yhi);
      if (d > c) q.edges.left = _subEdge(q.edges.left, c, d, items[pi].edges.right);
    }
    for (const pi of near(byL, qg.raw.r)) {          // p 가 «오른쪽», q 의 오른변이 중복
      if (pi >= qi) continue;
      const pg = items[pi].g;
      if (Math.abs(pg.raw.l - qg.raw.r) >= eps) continue;
      const [c, d] = _span(pg.T, pg.B, qg.T, qg.B, qg.ylo, qg.yhi);
      if (d > c) q.edges.right = _subEdge(q.edges.right, c, d, items[pi].edges.left);
    }
  });
}

const _n = v => (Math.round(v * 100) / 100);
/* 모서리 호 하나. sweep=1 = 화면상 시계방향(SVG 는 y 가 아래로 간다) — 네 모서리 모두 바깥으로 볼록.
 * ⛔호는 dedupe 대상이 «아니다». 곡선 구간을 지우면 모양이 깨진다(적대검수 경고). */
const _arc = (rx, ry, deg, x, y) => `A${_n(rx)} ${_n(ry)} ${_n(deg)} 0 1 ${_n(x)} ${_n(y)}`;

function _pathData(it) {
  const g = it.g, r = g.r;
  if (g.rot) {
    // 로컬 축(u,v) 위에서 둥근 사각형을 만든다 — 회전해도 «상자와 같이» 둥글다.
    const { o, u, v, deg } = g;
    const P = (p, a, b) => `${_n(p.x + u.x * a + v.x * b)} ${_n(p.y + u.y * a + v.y * b)}`;
    const pt = (p, a, b) => ({ x: p.x + u.x * a + v.x * b, y: p.y + u.y * a + v.y * b });
    let d = `M${P(o.nw, r.nw[0], 0)}`;
    d += `L${P(o.ne, -r.ne[0], 0)}`;
    if (r.ne[0] || r.ne[1]) { const q = pt(o.ne, 0, r.ne[1]); d += _arc(r.ne[0], r.ne[1], deg, q.x, q.y); }
    d += `L${P(o.se, 0, -r.se[1])}`;
    if (r.se[0] || r.se[1]) { const q = pt(o.se, -r.se[0], 0); d += _arc(r.se[0], r.se[1], deg, q.x, q.y); }
    d += `L${P(o.sw, r.sw[0], 0)}`;
    if (r.sw[0] || r.sw[1]) { const q = pt(o.sw, 0, -r.sw[1]); d += _arc(r.sw[0], r.sw[1], deg, q.x, q.y); }
    d += `L${P(o.nw, 0, r.nw[1])}`;
    if (r.nw[0] || r.nw[1]) { const q = pt(o.nw, r.nw[0], 0); d += _arc(r.nw[0], r.nw[1], deg, q.x, q.y); }
    return d + 'Z';
  }
  const e = it.edges;
  let d = '';
  for (const [a, b] of e.top)    d += `M${_n(a)} ${_n(g.T)}L${_n(b)} ${_n(g.T)}`;
  for (const [a, b] of e.bottom) d += `M${_n(a)} ${_n(g.B)}L${_n(b)} ${_n(g.B)}`;
  for (const [a, b] of e.left)   d += `M${_n(g.L)} ${_n(a)}L${_n(g.L)} ${_n(b)}`;
  for (const [a, b] of e.right)  d += `M${_n(g.R)} ${_n(a)}L${_n(g.R)} ${_n(b)}`;
  // 네 모서리 호 — 직선 구간과 «따로» 그린다(dedupe 가 직선만 건드리게 하기 위해서다).
  if (r.nw[0] || r.nw[1]) d += `M${_n(g.L)} ${_n(g.T + r.nw[1])}` + _arc(r.nw[0], r.nw[1], 0, g.L + r.nw[0], g.T);
  if (r.ne[0] || r.ne[1]) d += `M${_n(g.R - r.ne[0])} ${_n(g.T)}` + _arc(r.ne[0], r.ne[1], 0, g.R, g.T + r.ne[1]);
  if (r.se[0] || r.se[1]) d += `M${_n(g.R)} ${_n(g.B - r.se[1])}` + _arc(r.se[0], r.se[1], 0, g.R - r.se[0], g.B);
  if (r.sw[0] || r.sw[1]) d += `M${_n(g.L + r.sw[0])} ${_n(g.B)}` + _arc(r.sw[0], r.sw[1], 0, g.L, g.B - r.sw[1]);
  return d;
}

/* ── 프레임 ──────────────────────────────────────────────────────────────── */
function _build() {
  const scale = _canvasScaleNow();
  const items = [];
  for (const t of _targets) {
    // ★매 프레임 isConnected — undo/redo·협업 sync 가 outerHTML 을 통째로 갈아끼운다.
    //   죽은 노드를 들고 있으면 «유령 상자»가 화면에 남는다(핸들 루프와 같은 방어).
    if (!t.el.isConnected) return null;
    const g = _geomOf(t.el, t.variant, scale, t.outset);
    if (!g.rot && (g.raw.r - g.raw.l < 0.5 || g.raw.b - g.raw.t < 0.5)) continue; // 접힌/숨은 상자
    const it = { el: t.el, variant: t.variant, inner: t.inner, g, edges: g.rot ? null : _edgesOf(g) };
    /* ⛔바깥 선은 dedupe 에 참여시키지 않는다(회전 상자와 같은 이유 — 틀린 폴리곤으로 남의 변을 지우면 두 배로 나쁘다).
       바깥 선은 이웃의 «상자 안» 선과 1~2px 떨어져 있는데 dedupe 는 «상자 변»이 맞닿았다고 보고 이웃 변을
       통째로 지운다 → 이웃 선이 사라지고 그 자리는 비어 보인다. 안 지우면 최악이 「선이 두 줄」이다. */
    it.dedupable = !g.rot && !g.outset && !_isNestedRotated(t.el, g, scale);
    items.push(it);
  }
  if (items.length > 1) _dedupe(items);
  if (items.filter(it => !it.inner).length > 1) items.push(_unionItem(items));   // ★전체 상자는 dedupe «뒤» — 이웃 선을 안 지운다
  return items;
}

/* ★전체 상자(t2-01 R1) — 2개 이상 고르면 고른 것 전체를 감싸는 상자 «하나». 주인은 이 함수 «한 자리»다.
   ★t2-02b 훅: «비율대로 함께» 크기 핸들은 이 상자(selectionUnion() 의 화면 좌표 · .ss-sel-union path)에 단다.
     ⛔두 번째 오버레이를 만들지 마라. 2개 이상이면 body.sel-multi 가 붙고 낱개 핸들은 CSS 가 숨긴다(editor-blocks.css). */
let _union = null;
function _unionItem(items) {
  let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
  for (const { g } of items) {
    for (const p of g.rot ? g.pts : [{ x: g.raw.l, y: g.raw.t }, { x: g.raw.r, y: g.raw.b }]) {
      l = Math.min(l, p.x); t = Math.min(t, p.y); r = Math.max(r, p.x); b = Math.max(b, p.y);
    }
  }
  const raw = { l, t, r, b }, k = _dpr(), h = _strokeOf('') / 2;
  const g = { rot: false, raw, sw: 2 * h, h, r: _ZERO_R,
              L: _snapLo(l, k, h), T: _snapLo(t, k, h), R: _snapHi(r, k, h), B: _snapHi(b, k, h),
              xlo: _rowEdge(l, k), xhi: _rowEdge(r, k), ylo: _rowEdge(t, k), yhi: _rowEdge(b, k) };
  return { el: null, variant: '', union: true, g, edges: _edgesOf(g) };
}
/** 전체 상자의 화면 좌표 {l,t,r,b} — 2개 미만이면 null. */
export function selectionUnion() { return _union && { ..._union }; }

/* ★t2-02b — 전체 상자 손잡이 8개(모서리 4 + 변 4) = 고른 것을 «맞은편 꼭지/변 기준»으로 같은 비율로 늘린다.
   손잡이는 #ss-handles-overlay 에 산다(낱개 핸들과 같은 층). 끌기 셈은 overlay-handles.js onUnionHandleDown(⌘G 묶음 옆 · 같은 규약). ⛔.ss-resize-handle 클래스를 안 단다 — 그 이름은
   overlay-handles.js 가 «지금 프레임»의 꼭지에 옮기고(_updateHandlePositions) 지우며(hideFrameHandles) sel-multi 가 숨긴다.
   모양은 css/editor-blocks.css 의 .ss-resize-handle 규칙을 같이 쓴다(.ss-union-handle).
   ★흐름 배치(absolute 아님) 대상이 하나라도 있으면 손잡이를 «안 단다» — 좌표가 없어 비율이 안 서고, ⌘G 묶음은 그 자식에 width:100%→×8 로 부푼다(t2-02 평가 · 알려진 흠). */
const _UDIRS = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
let _unionScalable = false;
const _isFree = (el) => el.classList.contains('sticker-block') || getComputedStyle(el).position === 'absolute';
/* t13D-07(현빈 0.9.13) — 흐름 프레임은 섞여도 손잡이를 단다: 좌표 없이 «크기만»(onUnionHandleDown s.flow) · 자식은 ⌘G 묶음처럼 비례. 흐름 글자 등 다른 흐름 블럭은 종전대로 손잡이 없음. */
/* t13D 2차(인텔 261120 t202b S2 회귀): 도형 감싼 프레임(shape-frame.js isShapeFrame — 래퍼 안 .shape-block)은 «프레임 블럭»이 아니라 도형 한 몸 ⇒ 흐름이 되면 종전대로 손잡이 0 */
const _isFlowFrame = (el) => el.classList.contains('frame-block') && el.dataset.textFrame !== 'true' && !isShapeFrame(el);
function _placeUnionHandles(r) {
  const ov = document.getElementById('ss-handles-overlay');
  if (!ov) return;
  let hs = ov.querySelectorAll(':scope > .ss-union-handle');
  if (!r) { hs.forEach(h => h.remove()); return; }
  if (hs.length !== _UDIRS.length) {
    hs.forEach(h => h.remove());
    for (const d of _UDIRS) {
      const h = document.createElement('div');
      h.className = `ss-union-handle ${d}`;
      h.dataset.dir = d;
      h.addEventListener('mousedown', e => onUnionHandleDown(e, d, _union, _targets.filter(t => !t.inner).map(t => t.el)));
      ov.appendChild(h);
    }
    hs = ov.querySelectorAll(':scope > .ss-union-handle');
  }
  for (const h of hs) {
    const d = h.dataset.dir;
    const x = d.includes('w') ? r.l : d.includes('e') ? r.r : (r.l + r.r) / 2;
    const y = d.includes('n') ? r.t : d.includes('s') ? r.b : (r.t + r.b) / 2;
    h.style.left = (x - 3.5) + 'px'; h.style.top = (y - 3.5) + 'px';
  }
}

function _render(items) {
  const layer = _ensureLayer();
  if (!layer) return;
  const kids = layer.childNodes;
  for (let i = 0; i < items.length; i++) {
    let p = kids[i];
    if (!p) { p = document.createElementNS(SVG_NS, 'path'); layer.appendChild(p); }
    const g = items[i].g;
    const hasR = !!(g.r && CORNER_DIRS.some(d => g.r[d][0] > 0.05 || g.r[d][1] > 0.05));
    const cls = 'ss-sel-path'
      + (items[i].variant ? ` ss-sel-path--${items[i].variant}` : '')
      + (g.rot || hasR ? ' is-rot' : '')   // is-rot = geometricPrecision(호·기울기엔 crispEdges 가 해롭다)
      + (items[i].union ? ' ss-sel-union' : '');   // 전체 상자 표식(모양은 .ss-sel-path 그대로 · t2-02b 훅)
    if (p.getAttribute('class') !== cls) p.setAttribute('class', cls);
    const d = _pathData(items[i]);
    if (p.getAttribute('d') !== d) p.setAttribute('d', d);
  }
  while (kids.length > items.length) layer.removeChild(layer.lastChild);
  const u = items.find(it => it.union);
  _union = u ? u.g.raw : null;
  _placeUnionHandles(u && _unionScalable ? _union : null);   // t2-02b
  document.body.classList.toggle('sel-multi', !!u);   // 낱개 핸들 숨김(Q2·Q5) — editor-blocks.css
}

function _frame() {
  _raf = null;
  if (!_active) return;
  if (_dirty) { _dirty = false; _targets = _collect(); }
  let items = _build();
  if (items === null) {           // 죽은 노드를 만났다 → 집합을 다시 잡고 이 프레임에서 바로 복구
    _targets = _collect();
    items = _build() || [];
  }
  // 매 프레임 — 자리 방식(absolute↔흐름)은 style 만 바뀌어 MO(class·childList)가 못 본다. 고른 것 몇 개의 computed style 읽기라 싸다(_build 가 이미 배치를 읽었다).
  _unionScalable = _targets.every(t => t.inner || _isFree(t.el) || _isFlowFrame(t.el));
  _render(items);
  if (items.length) _raf = requestAnimationFrame(_frame);   // 집합이 비면 루프 정지(MO 가 다시 깨운다)
}

function _kick() {
  if (!_active) return;
  if (_raf == null) _raf = requestAnimationFrame(_frame);
}

/** 12524 ②(지혜맥 arm64 실측) — 지금 이 틱에 다시 놓는다. 스크롤 «직후» 다음 rAF 를 기다리면, 누름이 그 프레임 rAF 뒤에 처리되는 기계에선
 *  블럭은 새 자리로 칠해지고 선만 한 프레임 옛 자리에 남는다. 집합도 다시 잡는다(MO 마이크로태스크 전에 불려도 맞게). */
export function flushSelectionOverlay() {
  if (!_active) return;
  if (_raf != null) { cancelAnimationFrame(_raf); _raf = null; }
  _dirty = true;
  _frame();
}

/* ── 수명 ────────────────────────────────────────────────────────────────── */
export function initSelectionOverlay() {
  if (_active) return true;
  if (!window.SEL_OVERLAY_ENABLED) return false;
  const canvas = document.getElementById('canvas');
  if (!canvas || !document.getElementById('ss-handles-overlay')) return false;
  if (!_ensureLayer()) return false;
  // ⛔선택 변경 «이벤트가 없다»(.selected 를 바꾸는 자리 116곳). ResizeObserver·IntersectionObserver
  //   는 스크롤·transform 을 못 본다. ⇒ MO 로 «집합이 바뀌었다»만 받고, 위치는 rAF 가 좇는다.
  _mo = new MutationObserver(() => { _dirty = true; _kick(); });
  _mo.observe(canvas, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });
  _active = true;
  // ★body 클래스는 «여기»에서 붙는다 — 초기화가 성공한 «뒤». 위에서 하나라도 실패해 돌아가면
  //   클래스가 안 붙고 CSS 중화가 안 걸려 문서 outline 이 그대로 산다(제품이 성립한다).
  document.body.classList.add('sel-ov');
  _kick();
  return true;
}

export function stopSelectionOverlay() {
  _active = false;
  if (_mo) { _mo.disconnect(); _mo = null; }
  if (_raf != null) { cancelAnimationFrame(_raf); _raf = null; }
  _targets = [];
  _clear();
  _union = null;
  _placeUnionHandles(null);
  document.body.classList.remove('sel-ov', 'sel-multi');
}

try {
  const ok = initSelectionOverlay();
  // 계측·QA 진입점(창 밖 인스턴스에서 CDP 로 상태를 «재는» 자리). 제품 코드는 이걸 안 쓴다.
  window.__selOverlay = {
    init: initSelectionOverlay,
    stop: stopSelectionOverlay,
    get active() { return _active; },
    get layer() { return _layer; },
    targets: () => _targets.map(t => t.el),
    build: () => { _targets = _collect(); return _build(); },
    union: selectionUnion,
  };
  window.flushSelectionOverlay = flushSelectionOverlay;   // 12524 — 제품 쪽 입구(레이어 고름 즉시 이동 뒤 같은 틱)
  if (!ok) console.warn('[sel-overlay] 초기화 안 함 — 문서 outline 이 그대로 쓰인다(플래그 OFF 또는 DOM 미존재)');
} catch (e) {
  // ★실패하면 «반드시» 원상복구한다. 중화 CSS 가 걸린 채 오버레이가 안 그려지면 선택 표시가 «사라진다».
  document.body.classList.remove('sel-ov');
  console.error('[sel-overlay] 초기화 실패 — 문서 outline 으로 되돌린다', e);
}
