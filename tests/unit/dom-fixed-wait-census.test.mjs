/* ★★★«고정 대기»가 ★늘지 않는다 — ★DOM spec 의 ★★래칫 자 (지디 ⒝ GO · 2026-10-10)
 *
 * ★★왜 이 자가 생겼나 — ★★머지 18 의 ★사고:
 *   ★load ★106(★선 15의 ★7배)에서 ★`shape-star-b1b3` E3 와 ★`text-style-recent` M·D1 이 ★빨개졌다.
 *   ★같은 판 · ★코드 ★무변 · ★load ★5.35 ⇒ ★★80 passed ⇒ ★★★제품이 아니라 ★★«고정 대기»가 원인.
 *   ⇒ ★★그리고 ★그건 ★한 파일의 흠이 ★아니었다: ★★조건 대기가 ★0 인데 ★고정 대기가 ★있는 spec 이 ★★102벌.
 *   ⇒ ★★★한 파일만 고치면 ★다음 부하에서 ★다른 파일이 ★같이 터진다(지디 ⒟).
 *
 * ★★★이 자가 ★하는 일 = ★★«전수 고치기»가 ★아니라 ★★«늘지 않기».
 *   ⛔남의 레인 ★102벌을 ★내가 ★고치지 ★않는다 — ★★그러면 ★한 사람이 ★모두의 검사를 ★만진다.
 *   ✅대신 ★★새로 ★더하면 ★★그 자리에서 ★빨개진다.
 *
 * ★★자(ruler) — ⛔«수»가 아니라 ★«자»를 ★먼저 적는다(★오늘 ★네 번 ★수가 ★자 때문에 갈렸다):
 *   ★대상 = `tests/dom/*.spec.js` (★★`_root-harness.js` 처럼 ★spec 이 아닌 것은 ★★안 센다)
 *   ★★주석은 ★뗀다 — ★`stripComments` 는 ★«선택»이 아니라 ★★전제다(★양방향으로 틀린다:
 *     ★주석이 ★«있다»를 지어내고(거짓양성) ★«없다»를 가린다(거짓음성))
 *     ★실제로 ★이 레포에서 ★그 둘이 ★다 났다 — ★`history-ipc` / ★`project-trash`
 *     ＋ ★★내 `shape-star-b1b3` 머리말이 ★이제 ★`waitForTimeout` 을 ★★글자로 ★품는다 ⇒ ★안 떼면 ★1 더 센다
 *   ★고정 = /waitForTimeout\(\s*(\d+)\s*\)/ · ★조건 = toPass·waitForFunction·expect.poll·
 *     waitForSelector·toBeVisible·toHaveCount·toHaveText·toHaveAttribute
 *
 * ★★★세 수를 ★★다 잠근다(지디 ⒝) — ⛔«파일 수»만 보면 ★★한 파일에 ★30곳 ★더해도 ★안 걸린다.
 * ★★그리고 ★명부는 ★★«이름»으로 둔다 — ★수만 두면 ★★«어느 파일이 ★늘었나»를 ★못 말한다. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { stripComments } = createRequire(import.meta.url)('./_strip-comments.js');
import { margin, WHAT_NOW } from './_margin.js';
/* ★★임시 루트의 ★임자 = ★`tests/unit/_tmproot.js` · ★잠그는 자 = ★`tmproot-sole-owner.test.mjs`.
 * ⛔★처음 나는 ★여기서 ★`mkdtempSync`＋`rmSync` 를 ★손으로 썼다 ⇒ ★★그 자의 ★T2·T4·T5 가 ★★즉시 ★빨개졌다
 *   ⇒ ★★★내가 ★세운 ★명부가 ★★내 새 파일을 ★★몇 분 만에 ★잡았다. ★★그게 ★자가 ★사는 ★꼴이다 */
const { mkTmpRoot } = createRequire(import.meta.url)('./_tmproot.js');

const ROOT = path.join(import.meta.dirname, '..', '..');
const DOM = path.join(ROOT, 'tests', 'dom');
const SELF = fileURLToPath(import.meta.url);

/* ★★★자를 ★넓혔다(2026-10-11 · 지디 ⑵ ⒜) — ★★«두 꼴»을 ★★따로 ★센다.
 *   ★`ANY_RE` 로 ★★전부 ★집고 ★`IS_LIT` 로 ★가른다:
 *     ★★N_lit = ★`waitForTimeout(300)`      ⇐ ★숫자꼴. ★합ms 를 ★낼 수 ★있다
 *     ★★N_var = ★`waitForTimeout(WAIT)`     ⇐ ★변수·식꼴. ★★ms 를 ★알 수 ★없다(★값이 ★딴 데 산다)
 *   ⛔★한 수로 ★합치지 ★않는다 — ★★합치면 ★`BASE_MS` 가 ★뜻을 ★잃는다(★ms 를 ★모르는 것이 ★섞인다). */
const ANY_RE = () => /waitForTimeout\(([^)]*)\)/g;
const IS_LIT = (a) => /^\s*\d+\s*$/.test(a);
const COND_RE = () => /\.toPass\(|waitForFunction\(|expect\.poll\(|waitForSelector\(|toBeVisible\(|toHaveCount\(|toHaveText\(|toHaveAttribute\(/g;

/** ★그 뿌리의 ★spec 을 ★한 벌씩 ★재서 ★돌려준다. ★★`read` 를 ★같이 — ⛔«0 벌»이 ★«안 쟀다»인지 ★가른다. */
function census(dir) {
  /* ★`litBy` — ★★파일별 ★숫자꼴 수를 ★★«조건 대기가 ★있든 ★없든» ★그대로 ★담는다(2026-10-13 · 지디).
   *  ★★왜: ★`bare` 는 ★★«조건 0» 인 ★파일만 ★담는다(아래 68행) ⇒ ★★그 파일이 ★조건 대기를 ★하나라도
   *    ★얻으면 ★★바구니에서 ★빠져 ★`bare[f]` 가 ★undefined 가 ★된다. ⇒ ★★그걸 ★«전제»로 ★쓰면
   *    ★★★고친 사람이 ★빨강을 ★본다 — ★이 파일 ★314~318행이 ★W4 에서 ★이미 ★적어 둔 ★그 구멍이고,
   *    ★★W6 에 ★★같은 구멍이 ★남아 ★있었다(★실측 2026-10-13: B7 에 ★`waitForFunction` 을 ★넣자 ★W6 이 ★빨개졌다).
   *  ⇒ ★★전제는 ★★«조건 무관»인 ★자로 ★재야 한다. ⛔`bare` 를 ★느슨하게 ★바꾸지 ★않았다(★그 뜻은 ★그대로). */
  const out = { read: 0, bare: {}, litBy: {}, sites: 0, ms: 0, filesWithFix: 0, varSites: 0, varBy: {} };
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith('.spec.js')) continue;
    out.read += 1;
    const body = stripComments(fs.readFileSync(path.join(dir, f), 'utf8'));
    const all = [...body.matchAll(ANY_RE())].map((m) => m[1]);
    const fx = all.filter(IS_LIT);
    const vr = all.filter((a) => !IS_LIT(a));
    if (vr.length) { out.varSites += vr.length; out.varBy[f] = vr.length; }
    if (!fx.length && !vr.length) continue;
    if (fx.length) {
      out.filesWithFix += 1;
      out.sites += fx.length;
      out.litBy[f] = fx.length;        /* ★조건 무관 — ★위 주석 */
      out.ms += fx.reduce((a, v) => a + Number(v.trim()), 0);
    }
    /* ★«조건 0» 명부는 ★★숫자꼴 기준 ★그대로 — ⛔여기서 ★뜻을 ★바꾸면 ★이 회차 판정과 ★섞인다 */
    if (fx.length && (body.match(COND_RE()) || []).length === 0) out.bare[f] = fx.length;
  }
  return out;
}

/* ★★★기준선 — ★★버전관리 ★안에 둔다.
 *   ⛔상태 파일(세션 밖)에 두면 ★★«한 세션용 게이트»가 된다 — ★그건 ★다음 사람에게 ★안 선다.
 * ★★이 수를 ★★«내리는» 것은 ★좋다(★고쳤다는 뜻) — ★★그런데 ★★★말없이 ★내려가면 ★안 된다:
 *   ⇒ ★★★판정은 ★★«늘지 ★않는다»만이다(★지디 조건 2026-10-11 · ★이 파일의 ★첫 판은 ★양방향이었다).
 *   ★★왜 ★고쳤나: ★★«줄었다»를 ★FAIL 로 ★두면 ★★★고친 사람이 ★빨강을 ★본다 ⇒ ★고침에 ★벌을 ★매긴다.
 *   ⇒ ★★줄어듦은 ★★«틈(slack)»으로 ★★수를 ★찍는다 — ⛔조용히 ★넘기지도 ★않는다.
 *     ★치르는 값: ★기준선을 ★안 내리면 ★★그 틈만큼 ★다시 ★자라도 ★초록이다(★그래서 ★매회 ★찍는다). */
/* ★★★기준선을 ★올렸다 — ★★«내가 ★늘린 것이 ★아니다». ★★올린 ★까닭을 ★수로 ★적는다(2026-10-11).
 *   ★옛 수: ★곳 ★1315 · ★합ms ★375120  (★판 ★e6d7c337 · ★`tests/dom` ★397벌)
 *   ★새 수: ★곳 ★1318 · ★합ms ★376820  (★`origin/dev` 머지 뒤 · ★`tests/dom` ★★399벌)
 *   ★★델타 = ★곳 ★＋3 · ★ms ★＋1700 · ★«조건 0» 파일 ★＋1
 *   ★★★그 델타를 ★★한 파일이 ★★전부 ★설명한다(★내가 ★쟀다):
 *     ★`tests/dom/tpl-browser-close.dom.spec.js` — ★들인 커밋 ★`265a4e5d`
 *     ★숫자로 준 ★고정대기 ★3곳 = ★[300, 1200, 200] ⇒ ★합 ★1700ms · ★★조건대기 ★0곳
 *     ⇒ ★★델타(＋3 / ＋1700)와 ★★정확히 ★같다 ⇒ ★★다른 자리는 ★안 움직였다
 *   ⛔★그래서 ★★«수를 고쳐 ★맞춘 것»이 ★아니다 — ★★출처를 ★달고 ★올린 것이다(지디 조건).
 *
 * ⚠️★★★그리고 ★★이 자의 ★★사각을 ★★여기 ★적어 둔다(★같은 회차에 ★찾았다):
 *   ★이 자는 ★★`waitForTimeout(<숫자>)` ★만 ★센다 ⇒ ★★`waitForTimeout(WAIT)` 처럼
 *     ★★변수·식으로 ★주는 것은 ★★못 본다.
 *   ★실측: ★숫자 ★1318곳 · ★★변수·식 ★★9곳(★파일 ★4벌 —
 *     graph-label-edit · marquee-edge-autoscroll · tpl-browser-close · undo-depth-r1)
 *   ★★그 한 파일만 봐도 ★`const WAIT = 500` × ★5곳 = ★★2,500ms 가 ★이 수 ★밖에 있다.
 *   ⇒ ★★★즉 ★이 기준선은 ★★«하한»이다 — ⛔«고정 대기의 ★전부»가 ★아니다.
 *   ⛔자를 ★지금 ★넓히지 ★않는다 — ★넓히면 ★1318 이 ★통째로 ★움직여 ★★이 회차의 ★판정과 ★섞인다.
 *     ⇒ ★★따로 ★올린다(★지디 칸). */
/* ★★★N_var — ★★변수·식꼴 ★고정 대기(2026-10-11 · 지디 ⑵ ⒞⒟).
 *   ★★왜 ★기준선을 ★★따로 ★두나: ★★ms 를 ★알 수 ★없다(★값이 ★`const WAIT = 500` 처럼 ★딴 데 산다)
 *     ⇒ ★★`BASE_MS` 에 ★섞으면 ★그 수가 ★뜻을 ★잃는다. ⇒ ★★수만 ★센다.
 *   ★★그리고 ★★«늘지 않는다» ★래칫을 ★★여기에도 ★건다 — ★★그게 ★★이 사각을
 *     ★★«적어 둔 것»에서 ★★«재는 것»으로 ★바꾼다(★지디: ★적어 둔 하한은 ★썩는다).
 *   ★실측 2026-10-11(★판 ★`de71c0a4` · tests/dom ★400벌): ★★9곳 · ★파일 ★4벌 */
const BASE_VAR = 9;
/* ⚠️★★이 수들은 ★★«세어서» 적었다 — ★★처음엔 ★★내가 ★★어림으로 ★적어 ★★둘이 ★뒤집혀 있었다
 *   (marquee 1↔2 · undo-depth-r1 2↔1). ★★그 빨강이 ★이 명부를 ★고쳤다.
 *   ⇒ ★★내 교훈 정면: ★★«내가 ★적은 ★수·이름은 ★미확인이다» — ★★앞 회차에서 ★나는 ★★파일 ★이름만 ★찍고
 *     ★★«파일 4벌»까지만 ★쟀는데 ★★칸마다의 ★수는 ★★안 쟀다. ⇒ ★★그런데 ★적었다. */
const VAR_BARE = {
  'graph-label-edit.dom.spec.js': 1,        /* 인자: interval */
  'marquee-edge-autoscroll.dom.spec.js': 2, /* 인자: ms */
  'tpl-browser-close.dom.spec.js': 5,       /* 인자: WAIT (= 500) — ★★이 사각의 ★양성대조 */
  'undo-depth-r1.dom.spec.js': 1,           /* 인자: `hold + 400` — ★★«식»이다(★변수만이 ★아니다) */
};
/* ★★2026-10-26 장부 — ★1318 → ★1320 곳 · ★376820 → ★383720ms(＋2곳 · ＋6900ms)
 *   ⑴ 판 33cf6ff59e08(dev · 이 수를 센 판)
 *   ⑵ 늘린 것 = tests/dom/overlay-drag-autosave-defer-156.dom.spec.js 고정 대기 4곳(2500 · 800 · 2200 · 2000 = 7500ms · 다른 곳 −2곳 −600ms 와 합쳐 순 ＋2/＋6900)
 *   ⑶ 왜 안 바꿨나 = 넷 다 «부재를 재는 창»(열기 뒤 «더 이상 저장 안 온다» · 디바운스를 넘겨 «저장이 안 터졌다» · 놓은 뒤 «둘째 저장이 안 온다»)이거나
 *       이웃 spec 실측 선례(클릭 바로 뒤 mouse.down = 더블클릭 · drag-move-autosave nativeDrag) — 조건 대기로 바꾸면 잴 것이 사라진다
 *       (그 spec 네 줄에 «⛔조건 대기로 바꾸지 마라» 주석) · ⛔수 키우기 아님 · W3 설계 = «늘면 사람이 판정해 기준선을 옮긴다»(태양·지디 판정 261026)
 *   ⚠️같은 판 실측은 1321 · 384020 — ＋1곳 300ms 는 83adda58(scratch-group-mode.dom.spec.js «Backspace» 줄) 몫 · 이 장부 밖(그 레인·지디 판정) */
/* ★★2026-10-26 장부(162 SCRATCH-GROUP-SPEC-FIXED-WAIT-16-01 · 미카사) — ★1320 → ★1305 곳 · ★383720 → ★379950ms(−15곳 · −3770ms)
 *   ⑴ 판 fa57bed66163(dev · 이 수를 센 판) ＋ 이 가지 한 커밋
 *   ⑵ 줄인 것 = tests/dom/scratch-group-mode.dom.spec.js 고정 대기 16곳 중 15곳 → 조건 대기(장 수 · 그룹 든 장 수 · 모드 · 선택 · ✂ 모드 · 마퀴 걷힘)
 *   ⑶ 남긴 1곳(250ms · G7b) = «부재를 재는 창»(✂ 가 선 채 더블클릭이 슬라이스를 늦게 확정해 장을 늘리지 «않았나») · 그 줄에 «⛔조건 대기로 바꾸지 마라» 주석
 *   ⑷ 바꾼 만큼만 내렸다(16 전부 아님) — 줄면 기준선을 내려 그 틈만큼 다시 자라는 것을 막는다(W3 설계) */
/* ★★2026-12-08 장부(C7c 합친 머리 · 대성 승인 · 네갭 가름 /tmp/nk-c7c-unit5.md W3) — ★1305 → ★1307 곳 · 합ms ★379950 그대로(실측 378995 = 아래)
 *   ⑴ 판 bcc8e150a(합친 머리 32c713b14 = 9470 7825f16f6 ＋ C7c ce86d12d8 위) · 자 = 이 파일 census 그대로(샤샤 인텔 실측)
 *   ⑵ 실측: 머리 1307/378995 · 9470 부모 1303/378695 · C7c 부모 1305/378820
 *   ⑶ 파일마다 한 부모 값과 같음 확인 = 어느 부모와도 다른 파일 0 · 9470 부모와 다른 것 = C7c 몫(fx-particles-panel 40/6310 · ial-0913b 1/50 · t13g-01-grid-img-paste2 2/100)
 *       · C7c 부모와 다른 것 = 9470 몫(frame-grid-cell-table-width 2/175) ⇒ 합침만으로 ＋2곳(각 부모 안에선 그 부모 기준선 안) · ⛔새 고정 대기 0
 *   ⑷ ms 는 기준선 아래라 안 올림(늘지 않음만 판정 · W3 설계) */
const BASE_SITES = 1307;
const BASE_MS = 379950;
/* ══ ★★★이 ★수의 ★★«장부» — ★★지디 조건(2026-10-11): ⛔«수»만 두지 ★마라 ════════════════
 *   ★★「그 수가 ★어느 판에서 ★어느 식으로 ★센 수인가」를 ★★이 파일 ★안에 ★적는다.
 *   ★까닭(지디 원문): ⛔이게 없으면 ★다음 사람이 ★★다른 자로 센 ★11 을 ★「늘었다」로 ★읽거나
 *                      ★9 를 ★「줄었다」로 ★읽는다.
 *   ★★`BASE_AT` 은 ★★`git blame` 에서 ★뽑았다 — ⛔손으로 ★적지 ★않았다
 *     (★지디가 ★첫 판에서 ★예외 ★이름을 ★손으로 적어 ★한 글자가 ★달라 ★★예외가 ★안 걸렸다) */
const BASE_AT = 'e6d7c337＋265a4e5d';   /* ★첫 판 ★e6d7c337(1315/375120) ＋ ★올린 까닭 ★265a4e5d(＋3/＋1700) */
const BASE_HOW = [
  '★뿌리 = tests/dom (★`countScannable()` 이 ★분모를 ★찍는다)',
  /* ⛔★이 글자를 ★★조립한다 — ★★자를 ★넓히자(ANY_RE) ★★이 줄이 ★★제 자에 ★걸렸다(★실측).
     ★옛 자는 ★★숫자만 ★봤으므로 ★`(<수>)` 가 ★★안 걸렸다 ⇒ ★★넓히기가 ★★이 사각을 ★★하나 ★더 ★열었다. */
  '★곳 = `' + 'waitFor' + 'Timeout(<수>)` 의 ★출현 수 · ★합ms = ★그 <수> 들의 ★합',
  '★주석은 ★떼고 ★센다(stripComments) — ⛔주석의 ★예시가 ★측정값이 ★되지 ★않게',
].join(' · ');

/** ★★조건 대기가 ★0 인데 ★고정 대기가 ★있는 spec — ★★이름 ⇒ ★곳 수. ★★2026-10-10 실측. */
/* ★★★2026-10-13 (지디) — ★명부에서 ★★두 벌 ★뺐다. ★★«고쳐져서» 뺀 것이다(★이 파일 ★322행의 처방).
 *   ★`tpl-browser-close.dom.spec.js` (★3곳) — ★B7 에 ★`waitForFunction` 전제를 ★넣어 ★조건 대기가 ★생겼다
 *   ★`grid-nested-ratio.dom.spec.js` (★4곳) — ★S2 의 ★배율 지렛대를 ★조건 대기로 ★바꿨다(★고정 대기 ★4 → ★3)
 *   ⇒ ★★이제 ★둘 중 ★하나라도 ★되돌리면 ★★W4 의 ★«명부 밖 0» 이 ★★그 이름으로 ★빨개진다(★래칫이 ★조인다).
 *   ★그 회차 수: ★곳 ★1318 → ★1317 · ★합ms ★376820 → ★376570 · ★조건 0 파일 ★103 → ★101벌 */
/* ★★2026-10-29 (194 · 아이맥 L2 · 지디 발주) — ★`small-fixes-e148-e38-e28.dom.spec.js` (★6곳) ★한 벌만 ★뺐다.
 *   ★0f416fda 가 ★E148-C3 의 ★고정 300ms 를 ★조건 대기로 ★바꿔(★조건 0 → 1) ★W4 가 ★«고쳐졌다»로 ★찍던 파일이다.
 *   ⚠️★숫자 고정대기 ★6곳은 ★그대로 ★남았다 — ★«조건 0» 에서 ★나간 것이지 ★고정대기가 ★없어진 게 ★아니다(★W3 곳 수엔 ★그대로 ★든다).
 *   ⛔같이 찍힌 ★`e80-fix` · `grid-circle-text` 는 ★손대지 ★않았다(★이전부터의 빚 — ★지디가 ★따로 줄로 세운다).
 *   ★그 회차 수: ★곳 ★1305 (★기준 그대로) · ★조건 0 파일 ★98벌 · ★명부 ★101 → ★100벌 */
const BARE = {
  'text-selection-panel.dom.spec.js': 53,
  'grid-children.dom.spec.js': 33,
  'grid-children-delete.dom.spec.js': 26,
  'grid-cell-bg-image.dom.spec.js': 24,
  'e80-fix.dom.spec.js': 22,
  'grid-width-ui.dom.spec.js': 19,
  'grid-block-bg.dom.spec.js': 17,
  'asset-x-select-r2.dom.spec.js': 15,
  'effects-registry.dom.spec.js': 15,
  'grid-gap-line-height.dom.spec.js': 15,
  'ln-line-move.dom.spec.js': 14,
  'rich-text-consumer-modal.dom.spec.js': 14,
  'rich-text-consumer-sticker.dom.spec.js': 14,
  'frame-keep-empty.dom.spec.js': 13,
  'sz7-grid-rich-text.dom.spec.js': 13,
  'bubble-shortcut-not-in-text.dom.spec.js': 11,
  'c4-settle-restamp.dom.spec.js': 11,
  'text-tone-dark-bg.dom.spec.js': 11,
  'free-frame-fullwidth-drag.dom.spec.js': 10,
  'l1-guide-align.dom.spec.js': 10,
  'sz7-probe-panel-vs-drag.dom.spec.js': 10,
  'def01-pair-blocks.dom.spec.js': 9,
  'ds-colorvar-add.dom.spec.js': 9,
  'frame-padding.dom.spec.js': 9,
  'free-frame-grid-width-roundtrip.dom.spec.js': 9,
  'grid-circle-text.dom.spec.js': 9,
  'grid-img-circle.dom.spec.js': 9,
  'grid-line-paste-single.dom.spec.js': 9,
  'modal-frameify-delete.dom.spec.js': 9,
  'page-name-edit-exit.dom.spec.js': 9,
  'rich-text-loss-axes.dom.spec.js': 9,
  'section-split.dom.spec.js': 9,
  'asset-to-scratch-move.dom.spec.js': 8,
  'frame-clip-toggle.dom.spec.js': 8,
  'frame-dblclick-overlay.dom.spec.js': 8,
  'grid-drop-cell-rect.dom.spec.js': 8,
  'grid-drop-textblock-cell.dom.spec.js': 8,
  'icon-overlay.dom.spec.js': 8,
  'multisel-save-and-copy.dom.spec.js': 8,
  'sz27-partial-format-wall.dom.spec.js': 8,
  'asset-rename-reentry.dom.spec.js': 7,
  'bullet-list-style.dom.spec.js': 7,
  'grid-overlay.dom.spec.js': 7,
  'modal-overlay-float.dom.spec.js': 7,
  'sz7-modal-not-widened.dom.spec.js': 7,
  'tab-name-edit-exit.dom.spec.js': 7,
  'frame-clip-drag.dom.spec.js': 6,
  'grid-cell-selected-leak.dom.spec.js': 6,
  'grid-img-circle-outline.dom.spec.js': 6,
  'marquee-sections-blocks.dom.spec.js': 6,
  'multisel-fontsize-mix.dom.spec.js': 6,
  'save-load-roundtrip-1001.dom.spec.js': 6,
  'tpl-pagepad-e81.dom.spec.js': 6,
  'asset-drop-position.dom.spec.js': 5,
  'asset-preview.dom.spec.js': 5,
  'asset-secbg.dom.spec.js': 5,
  'divider-width.dom.spec.js': 5,
  'frame-stack-align.dom.spec.js': 5,
  'graph-bar-settings-vpair.dom.spec.js': 5,
  'grid-line-bold-role.dom.spec.js': 5,
  'overlay-align-shape-frame.dom.spec.js': 5,
  'shape-star-count.dom.spec.js': 5,
  'stack-frame-cmd-arrow.dom.spec.js': 5,
  'asset-clip-toggle.dom.spec.js': 4,
  'checker-dark-text-tone.dom.spec.js': 4,
  'free-frame-drop-keeps-siblings.dom.spec.js': 4,
  'grid-cross-cell-undo.dom.spec.js': 4,
  'grid-row-gap-negative.dom.spec.js': 4,
  'marquee-edge-autoscroll.dom.spec.js': 4,
  'modal-enter-newline.dom.spec.js': 4,
  'paste-external-image.dom.spec.js': 4,
  'sz7-probe-linelevel.dom.spec.js': 4,
  'sz7-rich-text-other-consumers.dom.spec.js': 4,
  'asset-align-stale-margin.dom.spec.js': 3,
  'asset-open-heal-beyond-edge.dom.spec.js': 3,
  'chat-slider-number-bound.dom.spec.js': 3,
  'grid-badge-radius.dom.spec.js': 3,
  'ln-default-addr.dom.spec.js': 3,
  'overlay-align.dom.spec.js': 3,
  'scratch-cut.dom.spec.js': 3,
  'tab-name-injection.dom.spec.js': 3,
  /* ★★★2026-10-11 ★추가 — ★`origin/dev` 가 ★들여온 파일이다(커밋 ★265a4e5d). ⛔내 것이 ★아니다.
     ★숫자 고정대기 ★3곳 · ★★조건대기 ★0곳 ⇒ ★★이 명부의 ★뜻 ★그대로 ★«조건 0» 파일이다.
     ⚠️★이 파일엔 ★`waitForTimeout(WAIT)` 가 ★★5곳 ★더 있다(WAIT=500) — ★★이 자가 ★못 보는 ★꼴이다. */
  'dblclick-outside-frame-unchanged.dom.spec.js': 2,
  'def01-history-step.dom.spec.js': 2,
  'def01-pair-grid.dom.spec.js': 2,
  'frame-grid-dblclick-parity.dom.spec.js': 2,
  'free-frame-grid-width-exits.dom.spec.js': 2,
  'graph-gr-overlay.dom.spec.js': 2,
  'modal-frameify-pixel.dom.spec.js': 2,
  'panel-field-autoselect.dom.spec.js': 2,
  'checker-pixel-identity.dom.spec.js': 1,
  'frame-empty-no-dashed.dom.spec.js': 1,
  'frame-zoom-group-select.dom.spec.js': 1,
  'fx-glow-sticker.dom.spec.js': 1,
  'grid-flatten-columns.dom.spec.js': 1,
  'grid-newline-font.dom.spec.js': 1,
  'grid-role-color-preset.dom.spec.js': 1,
  'ln-nohistory.dom.spec.js': 1,
  'modal-font.dom.spec.js': 1,
  'modal-rotate.dom.spec.js': 1,
  'T12-gridcol-probe.dom.spec.js': 1,};

test('W1 ★★자가 ★살아있다 — ★합성 표본으로 ★양성·음성 ★둘 다 (⛔이게 없으면 아래 수는 «안 쟀다»와 같다)', () => {
  /* ★★★0 이 될 수 있는 축이 ★아니지만 ★★자가 ★죽으면 ★수가 ★0 이 되고
   *   ⇒ ★★그 ★0 은 ★★«늘지 않았다»로 ★★초록으로 ★보인다 ⇒ ★★그래서 ★양성대조가 ★필요하다(지디 ⒝).
   * ⛔★표본 글자는 ★★조립한다 — ★안 그러면 ★★이 파일이 ★★제 자의 ★입력이 된다(★T7 과 ★같은 병). */
  const FIX = 'waitFor' + 'Timeout';
  const dir = mkTmpRoot('census-fixture-');
  {
    fs.writeFileSync(path.join(dir, 'bare.dom.spec.js'), `await page.${FIX}(250);\n`);
    fs.writeFileSync(path.join(dir, 'mixed.dom.spec.js'), `await page.${FIX}(250);\nawait page.waitForFunction(() => true);\n`);
    fs.writeFileSync(path.join(dir, 'clean.dom.spec.js'), 'await page.waitForFunction(() => true);\n');
    fs.writeFileSync(path.join(dir, 'commented.dom.spec.js'), `/* await page.${FIX}(999); */\nconst a = 1;\n`);
    fs.writeFileSync(path.join(dir, 'notaspec.js'), `await page.${FIX}(250);\n`);
    const c = census(dir);
    assert.equal(c.read, 4, `★spec 만 ★읽어야 한다(★`.concat(`notaspec.js 는 ★제외) — ★읽은 수: ${c.read}`));
    assert.deepEqual(Object.keys(c.bare).sort(), ['bare.dom.spec.js'],
      '★★양성·음성 ★동시 실패 — ★★`bare` 하나만 ★걸려야 한다(★mixed=조건 있음 · ★clean=고정 없음 · '
      + '★commented=주석 속). ★잡은 것: ' + JSON.stringify(Object.keys(c.bare).sort()));
    assert.equal(c.sites, 2, `★곳 수 — ★bare 1 ＋ ★mixed 1 = 2 (★잰 값: ${c.sites})`);
    assert.equal(c.ms, 500, `★합 ms — 250＋250 (★잰 값: ${c.ms})`);
  }
});

test('W2 ★★★전제 — ★진짜 뿌리를 ★참으로 ★걸었나 (⛔«0 벌»이 «깨끗하다»인지 «안 쟀다»인지 가른다)', () => {
  const c = census(DOM);
  assert.ok(c.read > 0, '★★`tests/dom` 에서 ★읽은 spec 이 ★0벌이다 ⇒ ★★아래 수는 ★★«안 쟀다»다');
  console.log(`    ★★읽은 spec ${c.read}벌 · ★고정 대기를 쓰는 파일 ${c.filesWithFix}벌`
    + ` · ★★곳 ${c.sites} (기준 ${BASE_SITES}) · ★★합 ${c.ms}ms (기준 ${BASE_MS})`
    + ` · ★★★변수꼴 ${c.varSites} (기준 ${BASE_VAR}) ⇒ ★★참값 ${c.sites + c.varSites}`
    + ` · ★★★조건 0 인 파일 ${Object.keys(c.bare).length}벌 (명부 ${Object.keys(BARE).length}벌)`);
});

test('W3 ★★★«늘지 않는다» — ★곳 수·합 ms 가 ★늘면 ★빨강 · ★★줄면 ★찍기만 (⛔고친 사람이 ★빨강을 보지 않게)', () => {
  const c = census(DOM);
  assert.ok(c.read > 0, '★전제 미달 — ★읽은 spec 0벌');
  /* ★★★지디 조건(2026-10-11): ★★«늘지 않는다»만 ★걸어라 — ⛔«줄었다»를 ★FAIL 로 ★두면
   *   ★★★고친 사람이 ★빨강을 ★본다. ★그건 ★★고치는 일에 ★★벌을 ★매기는 ★자다.
   *   ⇒ ★★그래서 ★줄어듦은 ★★찍기만 ★한다(★아래 `console.log`).
   *
   * ★★★이 느슨함의 ★★값은 ★치른다 — ★적어 둔다:
   *   ★기준선을 ★★안 내리면 ★★그 틈(slack)만큼 ★★다시 ★자라도 ★★초록이다.
   *   ⇒ ★★그래서 ★★틈을 ★★매 회차 ★★수로 ★찍는다(⛔«줄었다»를 ★조용히 ★넘기지 ★않는다).
   * ★★★그리고 ★«줄었다»가 ★★«자가 ★죽었다»일 ★수도 ★있다 —
   *   ⇒ ★그 갈림은 ★★`W1`(합성 표본 ★양성·음성)과 ★★`W2`(뿌리 전제)가 ★잡는다.
   *     ⛔둘 중 ★하나라도 ★빠지면 ★★이 느슨함을 ★★두지 ★마라. */
  const slackSites = BASE_SITES - c.sites;
  const slackMs = BASE_MS - c.ms;
  if (slackSites > 0 || slackMs > 0) {
    console.log(`    ★★★«줄었다»(★좋다) — ★곳 ${BASE_SITES} → ${c.sites} (★틈 ${slackSites})`
      + ` · ★합ms ${BASE_MS} → ${c.ms} (★틈 ${slackMs})`);
    console.log('      ⇒ ★★기준선을 ★내리면 ★그 틈만큼 ★★다시 ★자라는 것을 ★막는다(⛔FAIL 은 ★아니다)');
  }
  margin('dom-fixed-wait W3 곳', c.sites, BASE_SITES);
  margin('dom-fixed-wait W3 합ms', c.ms, BASE_MS);
  assert.ok(c.sites <= BASE_SITES,
    `★★고정 대기가 ★늘었다: ★${BASE_SITES} → ★★${c.sites} (★＋${c.sites - BASE_SITES}곳)\n`
    + `  ★이 기준선의 ★장부: ★판 ${BASE_AT} · ★식 ${BASE_HOW}\n`
    + '  ⇒ ★★`waitForFunction`/`expect.poll`/`waitStableRect` 로 ★써라(★레포 관용구)\n'
    + '  ⇒ ⛔수를 ★키우는 것(250 → 1000)은 ★답이 ★아니다 — ★더 느린 판에서 ★또 ★깨진다' + WHAT_NOW);
  assert.ok(c.ms <= BASE_MS,
    `★★합 ms 가 ★늘었다: ★${BASE_MS} → ★${c.ms} (★＋${c.ms - BASE_MS}ms)\n`
    + `  ★이 기준선의 ★장부: ★판 ${BASE_AT} · ★식 ${BASE_HOW}\n`
    + '  ⇒ ★★«곳 수»가 같아도 ★★한 곳의 ★수를 ★키우면 ★여기서 ★걸린다(★그게 ★이 칸이 ★따로 있는 ★까닭)' + WHAT_NOW);
});

test('W4 ★★★명부는 ★«이름»이다 — ★명부 ⊇ 실측 ＋ ★명부 밖 0 (⛔등호로 닫지 않는다 · 지디 ⒦)', () => {
  const c = census(DOM);
  assert.ok(c.read > 0, '★전제 미달 — ★읽은 spec 0벌');
  const seen = Object.keys(c.bare).sort();
  /* ⒜ ★★명부 ★밖이 ★0 — ★본 단언. ★★새 파일이 ★«조건 0» 으로 ★들어오면 ★★이름으로 ★빨개진다 */
  const outside = seen.filter((f) => !(f in BARE));
  assert.deepEqual(outside, [],
    `★★조건 대기 ★없이 ★고정 대기만 ★쓰는 spec 이 ★★명부 ★밖에 ★${outside.length}벌 생겼다:\n  `
    + outside.map((f) => `· ${f} (${c.bare[f]}곳)`).join('\n  ')
    + '\n  ⇒ ★★부하가 ★오면 ★★이 파일들이 ★★같이 ★터진다(★머지 18 에서 ★그랬다)');
  /* ⒝ ★★★명부가 ★낡았나 — ⛔★이것도 ★★FAIL 로 ★두지 ★않는다(★지디 조건 2026-10-11).
   *   ★★★이 구멍은 ★★변이가 ★찾았다: ★`waitForTimeout` 을 ★`waitForFunction` 으로 ★★고치면
   *     ★그 파일이 ★«조건 0» 명부에서 ★★빠진다 ⇒ ★★★즉 ★★고친 사람이 ★★여기서 ★빨강을 ★본다.
   *     ★★W3 만 ★고치고 ★이 칸을 ★두었더니 ★★변이 B 가 ★★W4 로 ★빨개졌다 — ★내 고침이 ★반쪽이었다.
   *   ⇒ ★★찍기만 ★한다. ★★«자가 ★죽어서» 줄어든 ★갈림은 ★★`W1`·`W2` 가 ★잡는다. */
  const stale = Object.keys(BARE).filter((f) => !(f in c.bare)).sort();
  if (stale.length) {
    console.log(`    ★★★«고쳐졌다»(★좋다) — ★명부에 ★«이제 ★안 그런» 파일 ★${stale.length}벌: ${stale.join(' ')}`);
    console.log('      ⇒ ★명부에서 ★빼면 ★그 자리가 ★다시 ★«조건 0» 으로 ★돌아가는 것을 ★막는다(⛔FAIL 은 ★아니다)');
  }
  /* ⒞ ★★곳 수까지 ★이름별로 — ⛔«한 파일에 ★30곳 ★더하기»를 ★막는다 */
  const grew = seen.filter((f) => (BARE[f] ?? 0) < c.bare[f])
    .map((f) => `${f}: ${BARE[f]} → ${c.bare[f]}`);
  assert.deepEqual(grew, [],
    `★★명부 ★안에서 ★곳 수가 ★늘었다:\n  · ${grew.join('\n  · ')}`);
});

test('W6 ★★★«변수·식꼴» 고정 대기 — ★늘면 ★빨강 · ★★명부는 ★이름으로 (지디 ⑵ ⒟)', () => {
  const c = census(DOM);
  assert.ok(c.read > 0, '★전제 미달 — ★읽은 spec 0벌');
  /* ★★★양성대조 — ★★이 사각을 ★★처음 ★보여준 ★그 파일이 ★★자가 ★넓어졌음을 ★증명한다.
     ★넓히기 ★전 이 자는 ★그 파일을 ★★3곳으로 ★봤다(★숫자꼴만) ⇒ ★★참값은 ★★8곳(★3 ＋ ★5)이다.
     ⇒ ★★그래서 ★★여기서 ★★5 를 ★★이름으로 ★단언한다 — ⛔0 이면 ★자가 ★★안 넓어진 것이다. */
  const PIN = 'tpl-browser-close.dom.spec.js';
  assert.strictEqual(c.varBy[PIN], 5,
    `★★자가 ★안 넓어졌다 — ★${PIN} 의 ★변수꼴이 ★${c.varBy[PIN] ?? 0}곳이다(★5 여야 한다)\n`
    + '  ★그 파일은 ★`const WAIT = 500` 을 ★5곳에서 ★쓴다 ⇒ ★★숫자꼴 3 ＋ ★변수꼴 5 = ★★참 8곳');
  assert.ok(c.sites > 0, `★전제 — ★숫자꼴을 ★한 곳도 ★못 봤다(잰 값: ${c.sites}) ⇒ ★자가 ★죽었다`);
  /* ★★★`litBy`(조건 무관)로 ★잰다 — ⛔`bare` 로 ★재면 ★그 파일이 ★조건 대기를 ★얻는 ★순간 ★이 전제가 ★거짓이 된다.
   *  ★2026-10-13 실측: ★B7 에 ★`waitForFunction` 을 ★넣자 ★`bare[PIN]` 이 ★★undefined 가 ★되어 ★이 칸이 ★빨개졌다.
   *  ★그건 ★★«고쳐졌다»는 ★뜻이지 ★★«자가 ★안 넓어졌다»가 ★아니다 — ★W4 는 ★이미 ★찍기만 ★하도록 ★고쳐져 ★있었다(314~318행). */
  assert.strictEqual(c.litBy[PIN] ?? 0, 3,
    `★전제 — ★그 파일의 ★숫자꼴은 ★3 그대로여야 한다(잰 값: ${c.litBy[PIN] ?? 0} · ⛔조건 무관으로 쟀다)`);
  /* ⒟ ★★«늘지 않는다» — ★★N_var 에도 ★래칫. ⛔줄어듦은 ★찍기만(★고친 사람이 ★빨강을 ★보지 ★않게) */
  const slack = BASE_VAR - c.varSites;
  if (slack > 0) {
    console.log(`    ★★★«변수꼴이 ★줄었다»(★좋다) — ${BASE_VAR} → ${c.varSites} (★틈 ${slack})`);
    console.log('      ⇒ ★★기준선을 ★내리면 ★그 틈만큼 ★다시 ★자라는 것을 ★막는다(⛔FAIL 은 ★아니다)');
  }
  margin('dom-fixed-wait W6 변수곳', c.varSites, BASE_VAR);
  assert.ok(c.varSites <= BASE_VAR,
    `★★변수·식꼴 ★고정 대기가 ★늘었다: ★${BASE_VAR} → ★★${c.varSites} (★＋${c.varSites - BASE_VAR}곳)\n`
    + `  ★잰 자리: ${JSON.stringify(c.varBy)}\n`
    + '  ⇒ ★★`' + 'waitFor' + 'Timeout(<변수>)` 는 ★★ms 가 ★딴 데 살아 ★★이 자가 ★합을 ★못 낸다\n'
    + '  ⇒ ★★조건 대기(`waitForFunction`·`expect.poll`·`waitStableRect`)로 ★써라' + WHAT_NOW);
  /* ⒞ ★★명부는 ★이름으로 — ★명부 ⊇ 실측 ＋ ★명부 밖 ★0 (⛔등호로 ★닫지 ★않는다) */
  const outside = Object.keys(c.varBy).filter((f) => !(f in VAR_BARE)).sort();
  assert.deepEqual(outside, [],
    `★★변수꼴을 ★쓰는 spec 이 ★★명부 ★밖에 ★${outside.length}벌 ★생겼다:\n  `
    + outside.map((f) => `· ${f} (${c.varBy[f]}곳)`).join('\n  '));
  const grew = Object.keys(c.varBy).filter((f) => (VAR_BARE[f] ?? 0) < c.varBy[f])
    .map((f) => `${f}: ${VAR_BARE[f] ?? 0} → ${c.varBy[f]}`);
  assert.deepEqual(grew, [],
    `★★명부 ★안에서 ★변수꼴 수가 ★늘었다:\n  · ${grew.join('\n  · ')}`);
  console.log(`    ★★변수꼴 ${c.varSites}곳 · ★파일 ${Object.keys(c.varBy).length}벌 (★명부 ${Object.keys(VAR_BARE).length}벌)`);
});

test('W5 ★★이 파일 ★자신이 ★제 자의 ★입력이 ★아닌가 (★T7 과 ★같은 병)', () => {
  /* ★★이 파일은 ★`tests/unit` 에 산다 ⇒ ★★`tests/dom` 을 걷는 ★자에 ★안 걸린다 — ★그걸 ★단언한다.
   * ★★그리고 ★표본 글자를 ★조립해 ★썼으니 ★★본문에 ★«고정 대기» 꼴이 ★★0 이어야 한다. */
  const raw = fs.readFileSync(SELF, 'utf8');
  const body = stripComments(raw);
  /* ★★자를 ★넓혔으니 ★여기도 ★★두 꼴 ★다 센다 — ⛔숫자꼴만 ★세면 ★`(WAIT)` 를 ★써도 ★초록이다 */
  const n = (body.match(ANY_RE()) || []).length;
  assert.equal(n, 0,
    `★이 파일 ★본문에 ★«고정 대기» 꼴이 ★${n}건 생겼다 — ★★표본은 ★★조립해서 써라(’waitFor’＋’Timeout’)`);
  assert.ok(!path.relative(DOM, SELF).startsWith('..') === false,
    '★이 파일이 ★`tests/dom` 안에 있다 — ★★그러면 ★제 자가 ★자기를 ★센다');
});

/* ═══ ★231 FIXED-WAIT-CENSUS-BLIND-TO-SHARED-HARNESS-01 (S3 · 261028 · 지디 새 줄 · 판정 두 번) ═══════════════════════
 *   ★구멍: 위 census 는 `*.spec.js` 만 센다 — spec 이 부르는 «공용 하네스»에 고정 대기 한 줄을 넣으면 수백 벌이 다 그 대기를 쓰는데 위 수는 그대로
 *     (실측: _root-harness.js(★수백 벌이 씀 — 수는 자마다 다르다: `git grep -lE "require\(['\"]\./_root-harness(\.js)?['\"]\)" -- 'tests/dom/*.spec.js'` = 423 ·
 *      지디 require 426 · bootApp 꺼냄 407 · 글자 431 · 판 df2ebf2a) bootApp 머리에 한 줄 넣은 사본 → W1~W6 6/6 초록).
 *   ★덮는 축(지디 ⑵ «대상 넓히기가 아니라 어느 축을 전부 덮나»): «DOM spec 이 require/import 하는 테스트 쪽 파일 전부» — ★이름(`_*.js`)이 아니라 «부르는 자리»로 뽑는다.
 *     잰 값(판 df2ebf2a · 주석 뗌): 대상 25 중 테스트 쪽 = tests/dom/_*.js 14(전부 spec 이 부름) + tests/unit/_ 넷(_slice-block ×11 · _strip-comments ×4 · _srcread ×2 · _tmproot ×2)
 *     · `_` 없는 대상 6 은 제품 파일(js/io/…) 또는 페이지 안 경로 ⇒ 테스트 쪽 «_ 없는 공용» 0.
 *   ⛔이 자가 안 덮는 축(이름으로): tests/unit 시험 자체의 고정 잠(setTimeout(r,N) 약속·sleep(N)) — 실측 21 곳 / 10 파일 · 재는 자 0(196 시간 명부는 «느려짐»만) ⇒ «청».
 *   ⛔옛 BASE_SITES·BASE_MS·BASE_VAR 에 섞지 않는다(장부 BASE_AT 뜻 지킴) — 따로 명부(파일 → 숫자·변수꼴) · 넘을 때 «파일:줄».
 *   ★켜기 전 결정(지디 ⑴): _graph-gr-harness 숫자꼴 둘 — :93 waitForTimeout(200)(렌더 뒤 맨 대기 · 까닭 없음) ⇒ ★고침(조건 대기 · 같은 커밋) /
 *     :136 waitForTimeout(50)(«두 번 읽어 같을 때까지» 고리의 폴링 간격 · 최대 ~1s · 끝에 전제 단언) ⇒ ★면제 + 그 조건이 아직 참인지 재는 H3(고리 안 · break 있음).
 *     합친 뒤 수(참고 · 섞지 않음): spec 1305 곳·379950ms·변수 9 + 하네스 숫자 1(50ms) · 변수 3 = 1306 · 380000 · 12. */
const HARNESS_BASE = {
  'tests/dom/_graph-gr-harness.js': { lit: 1, var: 0 },
  'tests/dom/_history-step.js': { lit: 0, var: 2 },
  'tests/dom/_root-harness.js': { lit: 0, var: 1 },
};
const HARNESS_BASE_MS = 50;
const HARNESS_EXEMPT = { 'tests/dom/_graph-gr-harness.js': '폴링 간격 — «두 번 읽어 같을 때까지» 고리 안(break) · 최대 ~1s · 끝에 전제 단언' };
/** DOM spec 이 require/import 하는 «테스트 쪽» 파일(저장소 기준 posix) — 이름이 아니라 부르는 자리로 */
function sharedOf(domDir, root) {
  const out = new Set();
  for (const f of fs.readdirSync(domDir).filter((n) => n.endsWith('.spec.js'))) {
    const s = stripComments(fs.readFileSync(path.join(domDir, f), 'utf8'));
    for (const m of s.matchAll(/(?:require\(\s*|from\s+|import\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g)) {
      let t = path.join(domDir, m[1]); if (!/\.(m?js|cjs)$/.test(t)) t += '.js';
      const rel = path.relative(root, t).split(path.sep).join('/');
      if (rel.startsWith('tests/') && fs.existsSync(t) && !rel.endsWith('.spec.js')) out.add(rel);
    }
  }
  return [...out].sort();
}
function harnessCensus(domDir, root) {
  const out = { read: 0, files: [], by: {}, ms: 0, at: [], lits: {} };
  for (const rel of sharedOf(domDir, root)) {
    out.read += 1; out.files.push(rel);
    const body = stripComments(fs.readFileSync(path.join(root, rel), 'utf8'));
    const hits = [...body.matchAll(ANY_RE())];
    if (!hits.length) continue;
    const lit = hits.filter((m) => IS_LIT(m[1])), vr = hits.filter((m) => !IS_LIT(m[1]));
    out.by[rel] = { lit: lit.length, var: vr.length };
    out.lits[rel] = lit.map((m) => m.index);
    out.ms += lit.reduce((a, m) => a + Number(m[1].trim()), 0);
    for (const m of hits) out.at.push(`${rel}:${body.slice(0, m.index).split('\n').length} (${m[1].trim()})`);
  }
  return out;
}
const { findBlockEnd } = createRequire(import.meta.url)('./_slice-block.js');
/** 면제 조건: 그 숫자꼴 대기가 for/while 고리 «안» 이고 그 고리 몸에 break 가 있다(폴링) */
function insidePollLoop(body, idx) {
  for (const m of [...body.slice(0, idx).matchAll(/\b(?:for|while)\s*\(/g)].reverse()) {
    const open = body.indexOf('{', m.index);
    if (open < 0 || open > idx) continue;
    const end = findBlockEnd(body, open, 'poll');
    if (end > idx) return /\bbreak\b/.test(body.slice(open, end));
  }
  return false;
}
test('H1 ★231 자가 산다 — spec 이 부르는 테스트 쪽 파일만 센다(이름 아님) · 주석은 안 센다 · «파일:줄»', () => {
  const FIX = 'waitFor' + 'Timeout';
  const root = mkTmpRoot('census-harness-');
  const dom = path.join(root, 'tests', 'dom'); fs.mkdirSync(dom, { recursive: true }); fs.mkdirSync(path.join(root, 'tests', 'unit'), { recursive: true });
  fs.writeFileSync(path.join(dom, 'a.dom.spec.js'), "const h = require('./_root-like.js'); const k = require('./shared-no-underscore.js'); const u = require('../unit/_u.js');\n");
  fs.writeFileSync(path.join(dom, '_root-like.js'), `async function bootApp(page) {\n  await page.${FIX}(1);\n  await page.${FIX}(ms);\n}\n`);
  fs.writeFileSync(path.join(dom, 'shared-no-underscore.js'), `await page.${FIX}(7);\n`);
  fs.writeFileSync(path.join(dom, '_not-imported.js'), `await page.${FIX}(9);\n`);
  fs.writeFileSync(path.join(root, 'tests', 'unit', '_u.js'), `/* await page.${FIX}(999); */\n`);
  const h = harnessCensus(dom, root);
  assert.deepEqual(h.files, ['tests/dom/_root-like.js', 'tests/dom/shared-no-underscore.js', 'tests/unit/_u.js'], '부르는 자리로 뽑아야(_ 없는 공용 포함 · 안 부르는 _ 제외 · unit 쪽 포함)');
  assert.deepEqual(h.by, { 'tests/dom/_root-like.js': { lit: 1, var: 1 }, 'tests/dom/shared-no-underscore.js': { lit: 1, var: 0 } });
  assert.deepEqual(h.at, ['tests/dom/_root-like.js:2 (1)', 'tests/dom/_root-like.js:3 (ms)', 'tests/dom/shared-no-underscore.js:1 (7)']);
});
test('H2 ★231 공용 하네스의 고정 대기가 «늘지 않는다» · 줄었으면 명부를 줄여라(썩은 면제 0)', () => {
  const h = harnessCensus(DOM, ROOT);
  console.log(`    [H2] spec 이 부르는 테스트 쪽 파일 ${h.read} · 고정 대기 든 파일 ${Object.keys(h.by).length} · 곳 ${h.at.length} · 숫자꼴 합 ${h.ms}ms (기준 ${HARNESS_BASE_MS})`);
  assert.ok(h.read > 0, '전제: spec 이 부르는 테스트 쪽 파일을 하나도 못 찾았다(안 쟀다)');
  const grew = [], shrank = [];
  for (const f of new Set([...Object.keys(HARNESS_BASE), ...Object.keys(h.by)])) {
    const b = HARNESS_BASE[f] || { lit: 0, var: 0 }, n = h.by[f] || { lit: 0, var: 0 };
    if (n.lit > b.lit || n.var > b.var) grew.push(`${f} 숫자 ${b.lit}→${n.lit} · 변수 ${b.var}→${n.var} — ${h.at.filter((a) => a.startsWith(f + ':')).join(' · ')}`);
    else if (n.lit < b.lit || n.var < b.var) shrank.push(`${f} 숫자 ${b.lit}→${n.lit} · 변수 ${b.var}→${n.var}`);
  }
  assert.deepEqual(grew, [], '★공용 하네스에 고정 대기가 늘었다 — 그 하네스를 쓰는 spec 전부가 그 대기를 쓴다(조건 대기로)');
  margin('dom-fixed-wait H2 하네스ms', h.ms, HARNESS_BASE_MS);
  assert.ok(h.ms <= HARNESS_BASE_MS, `★공용 하네스 숫자꼴 합 ms 가 늘었다: ${HARNESS_BASE_MS} → ${h.ms}${WHAT_NOW}`);
  assert.deepEqual(shrank, [], '줄었다 — 고맙다 · HARNESS_BASE 를 그 수로 줄여라(⛔썩은 면제)');
});
test('H3 ★231 면제의 조건이 아직 참인가 — 면제 파일의 숫자꼴 대기는 전부 «폴링 고리(break) 안» · 한 쌍', () => {
  const FIX = 'waitFor' + 'Timeout';
  assert.equal(insidePollLoop(`for (let i = 0; i < 20; i++) {\n  b = read();\n  if (b === a) break;\n  await page.${FIX}(50);\n}`, 60), true, '양성: 폴링 고리 안을 못 본다');
  const bare = `await page.${FIX}(50);\n`;
  assert.equal(insidePollLoop(bare, bare.indexOf(FIX)), false, '음성: 맨 대기를 면제로 읽는다');
  const h = harnessCensus(DOM, ROOT);
  const bad = [];
  for (const [f, why] of Object.entries(HARNESS_EXEMPT)) {
    const body = stripComments(fs.readFileSync(path.join(ROOT, f), 'utf8'));
    for (const idx of h.lits[f] || []) if (!insidePollLoop(body, idx)) bad.push(`${f}:${body.slice(0, idx).split('\n').length} — 면제 까닭(${why})이 더는 참이 아니다`);
  }
  assert.deepEqual(bad, [], '면제 파일에 폴링 고리 밖 숫자꼴 대기 — 면제를 걷고 고쳐라');
});
