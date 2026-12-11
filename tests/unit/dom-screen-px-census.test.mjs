/* ★★★«화면 px 를 ★숫자와 ★견주는 자리»가 ★늘지 않는다 — ★DOM spec 의 ★★래칫 자
 *   (지디 판정 2026-10-11 · ★기준선 = ★★«참 위험 10」이 아니라 ★★«어림이 ★잡은 25」다 — ★까닭은 ⑶)
 *
 * ★★왜 ★생겼나 (★실측 · ★머지 r14 빨강 2칸):
 *   ★`error-context.md:112` 에 ★★«40%» — ★`js/editor.js:368` 이 ★`scale(currentZoom/100)` 을 ★건다
 *   ⇒ ★★`getBoundingClientRect()` 는 ★★화면 px ⇒ ★★배율을 ★먹는다
 *   ⇒ ★★내 전제가 ★`>300`(★화면 px)이었다 ⇒ ★★배율 40% 에서 ★★★영영 ★안 섰다(⛔부하가 ★아니다)
 *   ⇒ ★★참 처방 = ★`offsetWidth`(★레이아웃 px · ★transform ★무관)
 *   ★★★그리고 ★★나는 ★그 교훈을 ★★한 시간 전에 ★적재하고도 ★★같은 커밋에서 ★어겼다
 *     ⇒ ★★★그래서 ★★«적재»를 ★★«자»로 ★바꾼다 — ★★이 파일이 ★그것이다
 *
 * ★★★⑴ ★판정 = ★★«늘지 ★않는다»만 (⛔«줄여라»가 ★아니다)
 *   ★까닭: ★그 자리들은 ★★거의 ★전부 ★★남의 레인 spec 이다(★내 것 ★0곳)
 *   ⇒ ★★내가 ★남의 것을 ★안 고치고도 ★★다음 사람이 ★★안 늘린다
 *
 * ★★★⑵ ★명부는 ★★«이름»이다 — ⛔수만 두면 ★★★triage 가 ★사라진다
 *
 * ★★★⑶ ★★★기준선이 ★★«25」인 ★까닭 — ★★★이게 ★가장 ★중요하다
 *   ★이 자의 ★가름(★3줄 창에서 ★숫자 리터럴)은 ★★★어림이다
 *   ★실측 ★triage(★2026-10-11 · ★사람이 ★눈으로): ★★25 = ★★참 위험 ★10 ＋ ★루프 경계 ★3
 *     ＋ ★차이·좌표 ★11 ＋ ★★기준계 민감 ★오프셋 ★1
 *   ⇒ ★★★즉 ★★«25」를 ★«위험」이라 ★읽으면 ★★★4배 ★부풀린다
 *   ⇒ ★★★그런데 ★★자는 ★★그 ★triage 를 ★★재현할 수 ★없다(★사람이 ★한 것이다)
 *   ⇒ ★★★그래서 ★★★기준선은 ★★«어림이 ★잡는 ★25」로 ★두고, ★★★판정을 ★★이름별로 ★적어 ★둔다
 *     ⇒ ★★새 ★자리가 ★생기면 ★★★명부 ★밖이 ★되어 ★★빨개진다 ⇒ ★★사람이 ★★그때 ★triage 한다
 *     ⇒ ★★그게 ★★★«어림인 자»를 ★★정직하게 ★쓰는 ★꼴이다
 *
 * ★★★⑷ ★★«기준계 민감 ★오프셋»은 ★★★따로 ★센다(★지디 ⒧)
 *   ★`rect.top + 80` 을 ★마우스 ★목표로 ★쓰는 꼴 — ★★좌표는 ★화면 px 가 ★맞다
 *   ⇒ ★★그런데 ★★★«＋80» 의 ★뜻이 ★배율에 ★따라 ★바뀐다(★40% 면 ★레이아웃 ★200px)
 *   ⇒ ★★★즉 ★«문턱»이 ★아니라 ★★«거리의 ★뜻»이다 ⇒ ★★처방이 ★다르다 ⇒ ★★섞지 ★않는다
 *
 * ★★자 — ★`tests/dom/*.spec.js` · ★★주석 ★뗀 뒤 · ★3줄 ★창
 *   ★화면 px: `getBoundingClientRect` · `boundingBox(` · `elementFromPoint`
 *   ★문턱: ★두 자리 이상 ★숫자와의 ★비교(`> 300` · `toBe(155)` · `toBeGreaterThan(300)` …)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { stripComments } = createRequire(import.meta.url)('./_strip-comments.js');

const ROOT = path.join(import.meta.dirname, '..', '..');
const DOM = path.join(ROOT, 'tests', 'dom');
const SELF = fileURLToPath(import.meta.url);

const SCREEN = () => /getBoundingClientRect|boundingBox\s*\(|elementFromPoint/;
const THRESH = () => /(>|<|>=|<=|===|!==)\s*-?\d{2,}|toBe\s*\(\s*-?\d{2,}|toBeGreaterThan\s*\(\s*-?\d{2,}|toBeLessThan\s*\(\s*-?\d{2,}|toBeCloseTo\s*\(\s*-?\d{2,}/;

/** ★그 뿌리의 spec 을 ★한 벌씩 ★재서 ★«화면 px ＋ 문턱» 자리를 ★돌려준다. ★★`read` 를 ★같이. */
function census(dir) {
  const out = { read: 0, hits: [] };
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith('.spec.js')) continue;
    out.read += 1;
    const L = stripComments(fs.readFileSync(path.join(dir, f), 'utf8')).split('\n');
    L.forEach((line, i) => {
      if (!SCREEN().test(line)) return;
      if (THRESH().test(L.slice(i, i + 3).join(' '))) out.hits.push(`${f}:${i + 1}`);
    });
  }
  return out;
}

/** ★★어림이 ★잡은 ★자리 ⇒ ★★사람의 ★판정(2026-10-11 · t1bstar).
 *  ★`risky`  = ★★참 위험 — ★화면 px 를 ★숫자와 ★견준다(★배율이 ★바뀌면 ★거짓 빨강·초록)
 *  ★`loop`   = ★★루프 경계 — ★`for (k < 40)` 이 ★문턱으로 ★보였다(★★거짓양성)
 *  ★`safe`   = ★차이·마우스 좌표·히트 테스트 — ★배율이 ★상쇄된다
 *  ★`offset` = ★★기준계 민감 ★오프셋 — ★★따로 센다(★위 머리말 ⑷) */
/* ══ ★★★이 ★명부의 ★★«장부» — ★★지디 조건(2026-10-11) ════════════════════════════
 *   ★★「어느 판에서 ★어느 식으로 ★센 수인가」가 ★없으면, ★다음 사람이 ★★다른 자로 센
 *     ★26 을 ★「늘었다」로, ★24 를 ★「줄었다」로 ★읽는다.
 *   ★★`ROSTER_AT` 은 ★★`git log` 에서 ★뽑았다 — ⛔손으로 ★적지 ★않았다. */
const ROSTER_AT = '05a6099f';   // ★이 명부를 ★들인 커밋(dev 28782596 위)
/* ★★★«참 위험 10» 은 ★★따로 ★센다 — ★★지디 조건 ⒜(2026-10-11):
 *   ⛔★risky ★수에 ★FAIL 을 ★걸지 ★마라 — ★★그 10이 ★★줄어드는 것은 ★★좋은 일이다.
 *   ⇒ ★★찍기만 ★한다. ★★«늘지 않는다» FAIL 은 ★★`Z3`(명부 전체)가 ★쥔다.
 * ★★그 대신 ★이 칸이 ★잠그는 것은 ★★«태그 ★이름»이다 —
 *   ★★지디가 ★첫 판에서 ★예외 ★이름을 ★손으로 적어 ★★한 글자(★)가 ★달라 ★예외가 ★안 걸렸다.
 *   ⇒ ★★같은 병: ★`'risky'` 를 ★`'risk'` 로 ★한 글자 ★흘리면 ★★risky 수가 ★조용히 ★0이 ★된다
 *     ⇒ ★★그러면 ★★사람 판정이 ★★소리 없이 ★사라진다. ⇒ ★★★태그 집합은 ★등호로 ★잠근다(★흔들리지 ★않는 것이다). */
const RISKY_BASE = 10;
const TAGS = Object.freeze(['risky', 'loop', 'safe', 'offset']);
const ROSTER_HOW = [
  '★뿌리 = tests/dom (★그때 ★397벌 — ★`Z2` 가 ★분모를 ★매회 ★찍는다)',
  '★어림 = ★`SCREEN()`(getBoundingClientRect·boundingBox·elementFromPoint) ＋ ★`THRESH()`(★두 자리 이상 ★상수 비교)가 ★★3줄 ★창 안에 ★같이 있는 자리',
  '★주석은 ★떼고 ★센다(stripComments)',
  '★★그래서 ★★거짓양성·거짓음성이 ★★둘 다 ★온다 ⇒ ★★수가 ★아니라 ★★«이름＋사람 판정»으로 ★둔다',
  '★그때 ★센 수 = ★어림 25곳(★risky 10 · loop 3 · safe 11 · offset 1) — ★★사람(t1bstar)이 ★손으로 ★가른 ★판정이다',
  '⛔★이 25는 ★★«자가 ★센 수»이고 ★그 ★가름은 ★★«사람이 ★센 것»이다 ⇒ ★★자는 ★가름을 ★재현하지 ★못한다',
].join(' · ');

const ROSTER = {
  /* ★표준 Stroke 4-2b S12(태양 triage 261124 · 지디 재판정 가능): ★safe — 화면 px 를 «숫자»와 견주지 않는다: PNG 의 칸 = (화면 좌표 − 섹션 왼위) × k(= PNG 폭 / 섹션 화면 폭 · 두 측정의 비) 이고,
     재는 자리 = 도형 상자의 «비율»(가운데 · 변에서 1.5/100) · 판정 = 그 PNG 픽셀의 어둡/밝음(색 < 80) — 배율이 바뀌어도 같은 자리를 잰다(S8c 와 같은 손). */
  'stroke-std.dom.spec.js:641': 'safe',   // ★줄만 옮김(A6 99b0c5919 — S10b 에 하위 머리 ＋ 한 줄 더해 아래가 한 줄 밀림 · ⑤ 빚 고침 b61c4fda8 이 위에 18 줄 덧 :621→:639 · ② 시험 merge require 한 줄 +2 :639→:641 · 같은 PNG 픽셀 표본 줄 · 판정 그대로)
  'divider-flow-align-keep.dom.spec.js:36': 'safe',   // ★새 자리 triage(탑 261210 · ④ 구분선 지킴 시험 962c4729d) — br·hr 둘 다 화면 px 이고 z = br.width / offsetWidth 로 나눠 배율을 걷은 뒤 견줌(두 측정 서로 견주기 = 처방 그대로)
  /* ★C4 422ebb2b1(표준 Layout 끝 단추 = 옵션 칼럼 · 탑 triage 261125 · 지디 재판정 가능): ★safe — «32» 는 scrollWidth − clientWidth(레이아웃 px)와의 비교 ·
     화면 px(getBoundingClientRect)는 끝 단추 right ↔ 패널 몸 right «두 측정끼리»만(+0.5) — 배율이 바뀌어도 둘이 같이 바뀐다(처방 «두 측정을 서로 견주어라» 그대로) */
  'redact-toggle-label-clip.dom.spec.js:99': 'safe',
  'redact-toggle-label-clip.dom.spec.js:100': 'safe',
  /* ★cand7 t11(태양 triage · 지디 재판정 가능): ★safe — 자가 잡은 «두 자리 상수» = 바로 아래 줄 `+g.w > 250` 은 dataset.w(모델 px)와의 비교다(화면 px 아님).
     이 줄의 화면 px 비교(se 꼭지 이동)는 `≤ 2` 한 자리라 어림 밖 · 그 값은 끌기 거리를 배율 z 로 곱해 준 같은 화면 좌표계 안의 차다. */
  'vector-resize-stretch.dom.spec.js:125': 'safe',
  'coupon-presets.dom.spec.js:160': 'risky',   // U6: U5 가 위에 주석 한 줄을 더해 :157 → :158 · ⑥ 탭 고침 rpTab require·호출 두 줄로 :158 → :160 (같은 자리 · 칩 높이 > 40)
  /* ★t2-07(태양 · 그리드 배경 코너 손잡이) — 자가 새로 잡았다 · 태양 triage(지디 t3-06 선례대로 · 지디 재판정 가능): ★risky.
     H4b 의 [전제] «배경 상자 높이(getBoundingClientRect · 화면 px) < 24» 를 절대 숫자 24 와 견준다 — 제품 규칙(24px 미만 상자는 점 넷 숨김)이 화면 px 라도
     «제품이 화면 px 로 정의했다 ≠ 자가 배율 무관»(t3-06 판정). 장면이 zoom 40 을 박아 둬 지금은 맞지만 배율이 바뀌면 전제가 흔들린다 = risky. */
  'grid-bg-radius-handle.dom.spec.js:149': 'risky',
  /* ★t3-06(S6 · 261026) — ★자가 ★새로 잡았고 ★지디가 ★triage 했다(사람 판정 · 261026 14:15): ★risky.
     C2 는 «섹션 위 − 캔버스 창 위»(두 rect 의 차 · 화면 px)를 ★절대 숫자 40 과 견준다 ⇒ 줌 40% 에서 같은 거리는 화면 16px — risky 정의 그대로.
     (S6 는 처음 'safe' 로 적었다: 제품 selectSection 이 CANVAS_TAIL_GAP 40 을 화면 px 로 빼고 실측 40%=40.12 · 100%=39.80 이라서.
      ⇒ 지디 판정으로 바꿨다 — «제품이 화면 px 로 정의했다»가 «자를 배율 무관하게 만든다»는 아니다.)
     ⚠️명부 열쇠가 «파일:줄» 이라 spec 이 위에서 밀리면 또 빨개진다(138 과 같은 병 · 다음 릴리스 몫 · 지금 안 고침). */
  'fix5-section-memo-t306.dom.spec.js:328': 'risky',
  'graph-gr1-gradient.dom.spec.js:96': 'risky',   // 줄 번호만(fixq s0fill 둘째 merge 로 :93→:96 · 같은 클론 막대 box 자리)
  'graph-u26-u27.dom.spec.js:82': 'risky',   // ⑥ 탭 고침 rpTab 두 줄로 :80 → :82 (같은 자리)
  'graph-u26-u27.dom.spec.js:87': 'risky',   // ⑥ 탭 고침 rpTab 두 줄로 :85 → :87 (같은 자리)
  /* ★261026 — ★줄이 ★움직였다(:301 → :304 · :300 → :303). ★미카사 0c929f2f(t5-15 가 ★남의 검사 기대값을 고침)이
     ★그 파일을 ★＋6 −3 했다 ⇒ ★순 ＋3. ★★두 줄의 ★글자는 ★★바이트까지 ★같다(내가 c278bc39 와 ★견줬다)
     ⇒ ★★태그는 ★그대로 ★옮긴다. ⛔판정을 ★다시 지어내지 ★않는다 — ★같은 자리다. */
  'grid-plus-g15.dom.spec.js:315': 'risky',
  'k2-grid-sel-box.dom.spec.js:49': 'risky',
  'k2-grid-sel-box.dom.spec.js:50': 'risky',
  'k5-grid-8x8.dom.spec.js:41': 'risky',
  /* ★261126 — ★줄이 ★움직였다(:360 → :421 · :394 → :455). rp119(RP-MODAL-HIGHLIGHT-SELECTION-01) 가 T7 을 고치고 T7h·T7w·T7m·T7x 를 ★그 앞에 더했다 ⇒ ★순 ＋61.
     ★★두 줄(E1 슬라이더 폭 · 대조 숫자칸 폭)의 ★글자는 ★바이트 그대로 ⇒ ★태그를 ★그대로 ★옮긴다(판정 다시 안 지음). */
  'text-selection-panel.dom.spec.js:431': 'risky',   // E1 — ② 시험 ecb63a882 2줄 밀림 429→431 · 4292f8006 가 위에 3줄(rotSlideMode) 넣어 421→424 · 3b2e3e89b 가 import·openPos 2줄 넣어 424→426 · fill 1e1f6f49d(C7 넓은 판 E1 range 전제 = 글로우 카드 · import 1 + 주석 2 + addFx·expect 2 − rotSlideMode·openPos 2) 3줄 밀림 426→429 · 판정 그대로(같은 «width > 40» 줄)
  'text-selection-panel.dom.spec.js:465': 'risky',   // E2 — ② 시험 ecb63a882 2줄 밀림 463→465 · 같은 3줄 밀림 455→458 · 3b2e3e89b 2줄 밀림 458→460 · fill 1e1f6f49d 3줄 밀림 460→463 · 판정 그대로
  'sec-layout-12781.dom.spec.js:116': 'risky',   // E8 12777 R4(탑 (가)) — 글 블럭 Layout 줄 높이 = 40(표준 · 옛 38) 화면 px 를 숫자와 견줌 · 단언 세기 지킴(탑 261207 «약해졌으면 되돌리고 명부 열쇠로»)
  'graph-colorfield.dom.spec.js:30': 'loop',
  'graph-e152-escape.dom.spec.js:48': 'loop',   // 줄 번호만(fixq s0fill rpTabFor require 한 줄 덧으로 :47→:48 · 같은 자리)
  'graph-panel-defaults.dom.spec.js:24': 'loop',
  /* ★0.9.10 B안(261107) — 지디 사람 triage: ★loop. drag() 의 `i <= 12` 는 마우스 이동 «걸음 수»(문턱 아님) · rect 는 «누를·놓을 좌표»만 · 단언은 부모 id·position 값이다 */
  'free-frame-child-frame-dragout-section.dom.spec.js:24': 'loop',
  /* 101 FREE-FRAME-TAKEOUT-TEXT-WIDTH-STUCK-01(태양 triage 261129): ★safe. ctr() 의 `Math.min(60, r.width / 2)` 는 «누를 자리»(글 위를 누르려는 오프셋 · 문턱 아님) · 단언은 부모 id·style.width·dataset·offsetWidth(레이아웃 px) · 가운데 차는 ±1 */
  'free-frame-takeout-text-width.dom.spec.js:60': 'safe',   // FLAKY-FREE-FRAME-TAKEOUT-TEXT-WIDTH-01 setup 에 waitZoomSettled 3줄 → 57 이 60 · 판정 그대로
  /* 66행 L3c(태양 · 0.9.14 가지에 합칠 때 triage 261128): ★loop. 캔버스 끌기의 `i <= 12` 는 마우스 이동 «걸음 수»(문턱 아님) · rect 는 «누를·놓을 좌표»만 · 단언은 부모 id(P) — 위 dragout :24 와 같은 꼴 */
  'layer-drop-into-frame.dom.spec.js:131': 'loop',   // L8A-BATCH-ORDER-FLAKY-01 setup 에 waitZoomSettled 3줄 → 128 이 131 로 밀림(같은 L3c to 자리 · 판정 그대로)
  /* t2-01(태양) — 태양 triage: ★loop. 마퀴 끌기의 `i <= 10` 은 마우스 이동 «걸음 수»(문턱 아님) · rect 는 «누를·놓을 좌표»만 · 단언은 고른 블럭 집합(불린·id) — 위 dragout :24 와 같은 꼴 */
  't201-multi-group-outline.dom.spec.js:161': 'loop',   // 줄 번호만(샤샤 t201 13aaf789d·920ece732 덧으로 :151→:161 · 같은 마키 끌기 고리)
  /* ★150(S3 · 261026) — ★지디 사람 triage(17:51): ★loop. tickPt 의 `n > 120` 은 rAF «횟수 상한»(문턱 아님) · rect 는 «누를 좌표»만 · 단언은
     p.stable(불린) 하나 ⇒ 배율 무관. :41 = rect 를 재는 줄 · :43 = 그 상한·되돌림 줄. */
  'graph-old-axis-tick-edit-150.dom.spec.js:41': 'loop',
  /* ★q331b 깜빡임 고침(fill triage 261202 · 지디 재판정 가능): ★loop — «30» = 같은 rect 가 이어진 rAF 프레임 수(멎음 세기) · 화면 px 를 숫자와 견주지 않는다(rect 는 앞 프레임 rect 와 등호로만) */
  'rpqa-q331b-annot-fill-empty.dom.spec.js:24': 'loop',
  'asset-to-scratch-move.dom.spec.js:50': 'safe',
  'asset-to-scratch-move.dom.spec.js:102': 'safe',
  /* ★1017t1c5(태양) — r0·r1 둘 다 같은 줌에서 getBoundingClientRect, 비교는 ★차(r1.left-r0.left) —
     overlay-drag-rotation.dom.spec.js:224 와 같은 꼴(마우스 드래그 거리 ＋ 결과 rect 차). 배율이 상쇄된다. */
  'cmp-overlay.dom.spec.js:142': 'safe',
  'icon-stroke-fill.dom.spec.js:141': 'safe',   // 태양 261122 I7 triage: 화면 rect 는 k = 캔버스 폭/섹션 화면 폭 으로만 캔버스 좌표에 옮긴다(배율 상쇄) · 자가 잡은 «두 자리 상수» 150/90 = 픽셀 색 문턱(px 아님)
  'h2c-png-shadow.dom.spec.js:107': 'safe',   // 네갭 261206 H2C-FALLBACK-TRANSPARENT-PNG-SHADOW-01 A3·A7 triage: 클론(body · 줌 밖) 안 rect 는 «차»(gr.left − cr.left)로만 h2c scale 1 캔버스 좌표에 옮긴다(배율 상쇄) · 자가 잡은 «두 자리 상수» 150/90 = 픽셀 색 문턱(px 아님) — 위 icon-stroke-fill:141 과 같은 꼴
  'drag-move-autosave.dom.spec.js:82': 'safe',
  'e130-float-cross-section-row.dom.spec.js:55': 'safe',
  /* ★0911-int-2(2514848e2 — 검사 전제에 _enteredFrame 세 줄을 더해 ＋3) — ★줄이 ★움직였다(:185 → :188) · 글자 바이트 같은 자리 ⇒ 태그 그대로 옮김(판정 안 지어냄) */
  'free-frame-fullwidth-drag.dom.spec.js:189': 'safe',   // 76행 508aca91c — 머리에 «기대 바뀜» 한 줄이 붙어 한 줄 밀림(같은 줄)
  'free-frame-grid-width-roundtrip.dom.spec.js:58': 'safe',
  'gradient-canvas-bar.dom.spec.js:535': 'safe',
  /* ★t5-08(S7 · 261026) — ★자가 ★새로 잡았고 ★지디가 ★triage 했다. B4 는 ★화면 폭(getBoundingClientRect)을
     ★모델 px 상수 717(=860−144+1)과 견준다 ⇒ ★배율이 1 이 아니면 거짓 판정이 난다. ⇒ ★그 spec 에
     ★«전제 단언»을 박았다: |rect.width − offsetWidth| < 1.5 (화면 px = 레이아웃 px).
     ★★양성대조(261026 실측): 그 spec 사본의 #sec1 에 scale(0.4) ⇒ 그 칸이 ★빨강(516 vs <1.5).
     ★★음성대조: 진짜 spec 15/15 초록. ⇒ ★배율이 흔들리면 ★이제 ★먼저 빨개진다 ⇒ 'safe'.
     ⛔「이 spec 은 배율을 안 건드린다」가 까닭이 ★아니다 — ★재는 자가 섰다는 것이 까닭이다. */
  'gradient-group-t507.dom.spec.js:195': 'safe',
  'grid-plus-g15.dom.spec.js:314': 'safe',
  'modal-resize.dom.spec.js:282': 'safe',
  'overlay-drag-rotation.dom.spec.js:224': 'safe',
  'scratch-drop-grid-image.dom.spec.js:57': 'safe',
  'e130-float-cross-section-row.dom.spec.js:82': 'offset',
};

test('Z1 ★★자가 ★살아있다 — ★합성 표본으로 ★양성·음성 ★셋 (⛔이게 없으면 아래 수는 «안 쟀다»다)', () => {
  /* ⛔★표본 글자는 ★★조립한다 — ★★이 파일이 ★★제 자의 ★입력이 ★되면 ★★수가 ★거짓이 된다 */
  const GBCR = 'getBounding' + 'ClientRect';
  const POS = `const w = el.${GBCR}().width; if (w > 300) {}`;
  const NEG = `const a = el.${GBCR}(); const b = el2.${GBCR}(); if (a.left === b.left) {}`;
  const LAY = 'if (el.offsetWidth > 300) {}';
  const cls = (s) => (!SCREEN().test(s) ? 'none' : (THRESH().test(s) ? 'hit' : 'safe'));
  assert.equal(cls(POS), 'hit', '★양성대조 실패 — ★문턱 비교를 ★못 잡는다 ⇒ ★★아래 수는 ★«안 쟀다»다');
  assert.equal(cls(NEG), 'safe', '★음성대조 실패 — ★두 측정 비교를 ★위반으로 센다');
  assert.equal(cls(LAY), 'none', '★음성대조 실패 — ★★레이아웃 px(`offsetWidth`)를 ★화면 px 로 센다');
});

test('Z2 ★전제 — ★진짜 뿌리를 ★참으로 ★걸었나 ＋ ★세 수를 ★찍는다', () => {
  const c = census(DOM);
  assert.ok(c.read > 0, '★★`tests/dom` 에서 ★읽은 spec 이 ★0벌이다 ⇒ ★★아래 수는 ★★«안 쟀다»다');
  const seen = c.hits.length;
  const byVerdict = {};
  for (const k of Object.keys(ROSTER)) byVerdict[ROSTER[k]] = (byVerdict[ROSTER[k]] || 0) + 1;
  console.log(`    ★읽은 spec ${c.read}벌 · ★★어림이 ★잡은 자리 ${seen} (★명부 ${Object.keys(ROSTER).length})`);
  console.log(`      ★★사람 판정: ★참 위험 ${byVerdict.risky || 0} · ★루프 ${byVerdict.loop || 0}`
    + ` · ★안전 ${byVerdict.safe || 0} · ★★기준계 오프셋 ${byVerdict.offset || 0}`);
  console.log('      ⚠️★이 가름은 ★★어림이다 — ★3줄 창 ⇒ ★★거짓양성·거짓음성이 ★★둘 다 ★온다');
  /* ★★★장부를 ★★매회 ★찍는다 — ★★«파일 안에 ★적어라»의 ★절반은 ★★«읽히게 ★두어라»다.
     ★★내 교훈: ★★«세워둔 것»이 ★아니라 ★★«발동한 것»으로 ★재라 ⇒ ★★안 찍히는 ★장부는 ★장식이다. */
  console.log(`      ★★장부: ★판 ${ROSTER_AT} · ${ROSTER_HOW}`);
});

test('Z5 ★★«참 위험» 수는 ★★찍기만 — ⛔FAIL 을 ★걸지 ★않는다 · ★★대신 ★★태그 ★이름을 ★잠근다 (지디 ⒜)', () => {
  const tally = {};
  for (const k of Object.keys(ROSTER)) tally[ROSTER[k]] = (tally[ROSTER[k]] || 0) + 1;
  /* ⒜ ★★★태그 ★이름 — ★★여기엔 ★등호를 ★쓴다(★흔들리는 것이 ★아니라 ★★내가 ★정한 ★네 이름이다).
     ⛔한 글자라도 ★흘리면 ★그 판정이 ★★조용히 ★사라지므로 ★★여기서 ★멈춘다. */
  const unknown = [...new Set(Object.values(ROSTER))].filter((t) => !TAGS.includes(t)).sort();
  assert.deepEqual(unknown, [],
    `★★명부에 ★★모르는 ★태그가 ★있다: ${unknown.join(' ')}\n`
    + `  ★아는 태그 = ${TAGS.join(' · ')}\n`
    + '  ⇒ ★★한 글자 ★흘리면 ★그 판정이 ★조용히 ★사라진다(★지디가 ★첫 판에서 ★밟은 ★그 병)');
  /* ⒝ ★★★수는 ★찍기만 — ★줄면 ★좋은 일이고, ★늘면 ★`Z3` 가 ★이름으로 ★잡는다 */
  const risky = tally.risky || 0;
  const d = risky - RISKY_BASE;
  console.log(`    ★★«참 위험» ${risky} (★장부 ${RISKY_BASE} · ★차 ${d > 0 ? '＋' : ''}${d})`
    + ` · ★루프 ${tally.loop || 0} · ★안전 ${tally.safe || 0} · ★오프셋 ${tally.offset || 0}`);
  if (d < 0) console.log('      ⇒ ★★줄었다(★좋다) — ★★고친 것이면 ★장부의 수도 ★내려라(⛔FAIL 은 ★아니다)');
  if (d > 0) console.log('      ⇒ ★★늘었다 — ★★FAIL 은 ★`Z3` 가 ★이름으로 ★낸다(★여기선 ★안 낸다)');
  /* ⒞ ★★전제 — ★★이 칸이 ★★«셀 것이 ★있는가». ⛔명부가 비면 ★위 ★0 은 ★«없다»가 ★아니라 ★«안 쟀다»다 */
  assert.ok(Object.keys(ROSTER).length >= 1, '★전제 깨짐 — ★명부가 ★비었다');
});

test('Z3 ★★★«늘지 않는다» — ★명부 ⊇ 실측 ＋ ★★명부 밖 ★0건 (⛔등호로 닫지 않는다)', () => {
  const c = census(DOM);
  assert.ok(c.read > 0, '★전제 미달 — ★읽은 spec 0벌');
  const outside = c.hits.filter((h) => !(h in ROSTER)).sort();
  assert.deepEqual(outside, [],
    `★★★«화면 px 를 ★숫자와 ★견주는» 자리가 ★★명부 ★밖에 ★${outside.length}곳 ★생겼다:\n  `
    + outside.map((h) => `· ${h}`).join('\n  ')
    + '\n  ⇒ ★★★배율이 ★바뀌면 ★★거짓 빨강·초록이 ★난다(★실측: ★머지 r14 에서 ★★배율 ★40%)'
    + '\n  ⇒ ★★처방: ★★`offsetWidth`·`clientWidth`(★레이아웃 px) 로 ★재거나, ★★두 측정을 ★서로 ★견주어라'
    + '\n  ⇒ ⛔★그리고 ★★이 자는 ★★어림이다 — ★★새 자리를 ★★사람이 ★triage 해서 ★★이 명부에 ★판정과 함께 ★올려라'
    + `\n  ★이 명부의 ★장부: ★판 ${ROSTER_AT} · ★식 ${ROSTER_HOW}`);
  /* ★★★명부가 ★낡았나 — ⛔★이것을 ★★FAIL 로 ★두지 ★않는다(★지디 조건 2026-10-11).
   *   ★까닭: ★★여기 걸리는 사람은 ★★«그 자리를 ★고친 사람»이다 ⇒ ★★고침에 ★벌을 ★매기게 된다.
   *     (★이 파일의 ★첫 판은 ★`assert.deepEqual(stale, [])` 였다 — ★내 흠이다)
   *   ⇒ ★★찍기만 ★한다. ★★«줄었다»가 ★★«자가 ★죽었다»인 ★갈림은 ★★`Z1`(합성 표본)·★`Z2`(전제)가 ★잡는다. */
  const stale = Object.keys(ROSTER).filter((k) => !c.hits.includes(k)).sort();
  if (stale.length) {
    console.log(`    ★★명부에 ★«이제 ★없는» 자리 ★${stale.length}곳 — ${stale.join(' ')}`);
    console.log('      ⇒ ★고친 것이면 ★명부에서 ★빼라 · ★줄이 ★움직인 것이면 ★줄 번호를 ★고쳐라 (⛔FAIL 은 ★아니다)');
  }
});

test('Z4 ★★이 파일이 ★제 자의 ★입력이 ★아니다 — ★★«뿌리 밖»에 산다 (★T7 과 ★같은 병)', () => {
  /* ⛔★★«본문에 ★그 낱말이 ★0건»으로는 ★걸 수 ★없다 —
   *   ★★★이 파일의 ★★정규식 ★정의가 ★그 낱말을 ★★품는다(★`SCREEN()` 의 ★리터럴)
   *   ⇒ ★★그걸 ★단언했더니 ★★★곧바로 ★빨개졌다(★2026-10-11 · ★내가 ★한 번 ★틀렸다)
   * ★★★참 ★보호 = ★★«이 파일이 ★`tests/dom` ★밖에 ★산다» ⇒ ★★census 가 ★★애초에 ★못 읽는다 */
  const rel = path.relative(DOM, SELF);
  assert.ok(rel.startsWith('..'),
    `★★이 파일이 ★뿌리 안에 있다(${rel}) — ★★그러면 ★제 자가 ★자기를 ★센다`);
  const c = census(DOM);
  const self = path.basename(SELF);
  const mine = c.hits.filter((h) => h.startsWith(self));
  assert.deepEqual(mine, [],
    `★★census 결과에 ★이 파일이 ★들었다: ${JSON.stringify(mine)} — ★★자가 ★자기를 ★센다`);
  /* ★★그리고 ★★명부의 ★이름이 ★★전부 ★`.dom.spec.js` 인가 — ⛔유닛이 ★섞이면 ★뿌리가 ★틀렸다 */
  const bad = Object.keys(ROSTER).filter((k) => !/\.dom\.spec\.js:\d+$/.test(k));
  assert.deepEqual(bad, [], `★명부에 ★spec 이 ★아닌 이름이 ★있다: ${bad.join(' ')}`);
});
