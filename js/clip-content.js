/* clip-content.js — ★★«내용 자르기»의 ★★★단 하나의 ★술어와 ★★계열 표. (2026-10-10 · 현빈 1010t1c2)
 *
 * ★현빈 원문 ★c2 — 「★에셋블럭이나, ★그리드 블럭에 ★이미지줄를 추가했을때에도
 *   ★이미지 삽입할 수 있는 상황에서 ★★‘내용자르기’ 기능이 ★있으면 좋겠다」
 *
 * ★★왜 ★한 자리인가 (지디 판정 ㉠ · 2026-10-10)
 *   ★그 토글을 ★★계열마다 ★제 벌로 ★판정하면 ★★명부가 ★★넷이 된다(프레임·에셋·그리드 평형·그리드 원형).
 *   ⇒ ★★표를 ★★이 파일 ★하나에 두고 ★★부르는 자를 ★늘린다. ★선례 = `js/frame-bg.js`(★값을 넣는 자리 ★하나).
 *
 * ★★★계열별 ★기본값은 ★★다르다 — ★★그것을 ★★행위로 ★쟀다(⛔CSS 독해로는 ★세 번 ★틀렸다):
 *   ★프레임        ★★자른다   — `css/editor-blocks.css` `.frame-block { overflow: hidden }` (★2026-10-10 ②)
 *   ★에셋          ★★자른다   — `.asset-img-clip { overflow: hidden }` (★실측: ov hidden · ovInline null ·
 *                               ★밖에 잉크 ★false · ★★양성대조(자름 떼면) ★true)
 *   ★그리드 ★원형   ★★자른다   — ★★렌더러가 ★인라인으로 박는다(`js/blocks/grid-block.js` 의 ★앵커 「`class="grd-img-frame grd-img-circle" style="${box}overflow:hidden;"`」)
 *                               ★까닭(그 파일 ㈏): ★CSS 에 두면 ★★내보낸 HTML·캡처 클론이 ★못 들고 간다
 *   ★★그리드 ★평형 ★★★안 자른다 — ★★★일부러 ★안 붙였다(그 파일 ㈐). ★★실측으로 ★두 번 ★고쳐 세운 자리다
 *                               ★까닭: ★붙이면 ★★flex 항목의 `min-height:auto` 가 ★★통째로 ★0 이 된다
 *                               (★★내 실측 2026-10-10: ★상자 ★[386, ★0])
 *                               ★★그리고 ★넘칠 것이 ★없다 — ★크롭 없는 줄은 ★그림 rect = 프레임 rect(★실측 2026-10-12 331×248)
 *   ★★그리드 ★크롭 줄 ★자른다   — ★렌더러가 ★인라인으로 박는다(grid-block.js `clipCss` · ★크롭일 때만)
 *                               ★★2026-10-12 (1012t1 B1) — ★★c2 ㈁ 가 ★★«크롭 줄 한정»으로 ★들어왔다:
 *                               ★그리드에서 ★넘침이 ★생기는 ★유일한 사각 장면이 ★크롭 줄이고 ★그 줄은 ★이미 hidden 이다
 *                               ⇒ ★토글은 ★hidden 을 ★«떼는» 방향이라 ㈐ 의 붕괴를 ★다시 열지 않는다
 *                               (★실측: hidden→visible 에 ★프레임 높이 ★무변 — 200→200 · 안쪽 img 가 absolute 라
 *                                ★내용 기반 최소 높이가 ★애초에 0 이고 ★프레임이 ★명시 height 를 갖는다)
 *
 * ★★★그래서 ★토글은 ★★«속성이 ★있을 때만» ★이긴다 — ⛔기본값을 ★★안 바꾼다:
 *   ★속성 ★없음  ⇒ ★★그 계열의 ★지금 기본값 (★★★옛 바이트 ★보존 · 지디 조건 ㉢)
 *   ★`'true'`   ⇒ ★자른다
 *   ★`'false'`  ⇒ ★안 자른다
 *   ★★까닭: ★★기본값을 ★뒤집으면 ★★★현빈의 ★기존 문서가 ★달라 보인다. ★★제 ② 가 ★프레임에서 ★그것을 했고
 *     ★★그 뒤 ★`1010t1c1`(「이동이 안 된다」)이 ★왔다 ⇒ ★★같은 꼴을 ★또 ★만들지 ★않는다.
 *
 * ⛔새 속성 이름을 ★만들지 ★마라 — ★★`data-clip-content` ★그대로다(★프레임이 ★쓰는 ★그 이름).
 *   ★선례: ★`.sec-bg-proxy` 를 ★안 바꾼 까닭 — ★★그 이름을 ★읽는 ★소비자가 ★따로 있다.
 *
 * ★★자름이 ★어느 «자리»에 사나 — ★★★정본은 ★여기가 ★아니다:
 *   ⇒ ★★`tests/unit/clip-content-roster.test.mjs` ★머리말 — 「★자름은 ★★세 자리에 산다:
 *      ⑴ CSS 규칙 ⑵ ★렌더러가 ★박는 ★인라인 ⑶ ★앱이 ★나중에 ★쓰는 ★인라인」
 *   ⛔★★그 문장을 ★여기서 ★다시 적지 ★마라 — ★★둘째 명부가 된다.
 *     ★★★2026-10-22 에 ★지디가 ★그것을 ★★«두 축»이라 ★좁혀 ★적었다가 ★그 자리에서 ★고쳤다
 *     (★⑶ 을 ★빠뜨렸다 — ★그런데 ⑶ 이 ★★이 파일 자신이다: `:134 removeProperty('overflow')` · `:135 overflow='visible'`,
 *      ★`js/image-handling.js:699·767` 이 ★먹인다 · ★`A4` 가 ★그 둘을 ★잰다)
 *
 * ★★그래서 ★여기 적을 것은 ★★«문장»이 ★아니라 ★★★«계열별 ★자리»다 (2026-10-22 지디 실측 · ★정본의 ⑴⑵⑶ 에 ★붙인다)
 *   ★계열        ★자리(⑴⑵⑶)   ★★어디
 *   frame        ⑴             `css/editor-blocks.css:5` 블록 → `:31 overflow: hidden`
 *   asset        ⑴ ＋ ★⑶       `:666 overflow: hidden`(`.asset-img-clip`) ＋ ★이 파일의 ★앵커 「`export function applyAssetClip(ab) {`」
 *   gridCircle   ⑵             `js/blocks/grid-block.js:2355` (`style="…overflow:hidden;"`)
 *   gridCrop     ⑵             `js/blocks/grid-block.js:2513` (`clipCss` · ★크롭일 때만)
 *   gridPlain    ★없음         ⛔일부러 (위 ㈐)
 *   ⇒ ★★한 계열이 ★★자리 ★둘에 걸친다(asset) ⇒ ⛔★«자리별 1건»으로 ★세지 마라. ★★계열 × 자리로 세라.
 *   ⇒ ★★그리고 ★★⑴만 grep 하면 ★2/4 · ★⑵만 grep 하면 ★2/4 를 본다 — ★★둘 다 «있다»로 보인다.
 *     ★그게 ⛔「CSS 독해로는 세 번 틀렸다」(:10)의 ★구조적 까닭이다.
 *
 * ⛔★★`CLIP-ROSTER-MISSING-ICB-01` — ★자르는 이미지 프레임이 ★★하나 더 있는데 ★위 표에 ★없다
 *   ★`.icb-circle` (서클 에셋블럭의 원) — ★★`css/editor-blocks.css:1166 overflow: hidden` ＋ `:1162 border-radius:50%`
 *   ★그 사실을 ★제품이 ★이미 적어 뒀다: `js/icb-children.js:3` 「원 .icb-circle(배경·테두리·★자르기)」 ·
 *     `js/icb-children.js:11` 「넘친 것은 ★원(.icb-circle overflow:hidden · radius 50%)이 «원 모양으로» 자른다」
 *   ★그리고 ★그림을 ★받는다 — `.icon-circle-block.has-image` (소비자 4 자리)
 *   ★★자(집행되는 것):
 *     grep -c 'icb' <이 파일 CLIP_DEFAULTS 블록>           ⇒ ★0  (★2026-10-22)
 *     sed -n '1158,1169p' css/editor-blocks.css | grep -c overflow ⇒ ★1  (★자른다)
 *     ⇒ ★★«자르는데 명부에 없다» ⇒ ★빨강
 *   ⛔★★그런데 ★«토글을 거기까지 열어라»는 ★★★내가 ★고르지 ★않았다 — ★★별건이다:
 *     ★현빈 원문 c2(:3~4)가 ★이름 댄 것은 ★★«에셋블럭» · ★«그리드 블럭에 이미지줄» ★둘뿐이다.
 *     ★★아이콘서클은 ★★안 댔다. ⇒ ★★범위 안인지는 ★★현빈의 칸이고 ★★내 칸이 ★아니다.
 *   ⇒ ★★그래서 ★이 표의 ★빈칸은 ★★«없는 경우»가 ★아니라 ★★★«안 잰 경우»다. ★그 둘을 ★가르는 것이 ★이 줄의 ★몫이다.
 *   ★★★그리고 ★★명부는 ★★이미 ★★재어지고 ★있다 — ⛔«아무도 안 잰다»가 ★아니다:
 *     ★`clip-content-roster.test.mjs:64` 가 ★`Object.keys(CLIP_DEFAULTS).sort()` 를 ★★다섯으로 ★못 박는다
 *     ⇒ ★★`icb` 행을 ★더하면 ★★그 줄이 ★★빨개진다. ★★그게 ★★이 명부가 ★★«산 자»라는 증거다.
 *     ⇒ ★★그러니 ★넣을 땐 ★★그 줄도 ★같이 — ⛔한쪽만 고치면 ★전수가 ★빨강이다.
 *   ★떼는 조건: ⑴ 현빈이 ★범위를 ★가르고 ⑵ 가름이 ★«넣는다»면 ★이 표에 ★`icb` 행이 ★서고
 *               ⑶ `clip-content-roster.test.mjs:64` 의 ★키 명부가 ★여섯이 되고
 *               ⑷ 그 행을 ★무력화하면 ★소비자가 ★빨개질 때.
 */

/* ★★계열 표 — ★★★이 객체가 ★★유일한 명부다. ⛔부르는 자가 ★제 기본값을 ★들지 ★마라. */
export const CLIP_DEFAULTS = Object.freeze({
  /* ★★★«왜 ★이 계열이 ★이 기본값인가»를 ★★한 줄씩 적는다 (지디 조건 2026-10-10).
     ⛔까닭을 ★안 적으면 ★★다음 사람이 ★★«하나로 ★통일하자»를 ★한다 — ★★그 셋은 ★★까닭이 ★다르다. */
  frame: true,       /* `.frame-block` — ★현빈 1009t3-② 로 ★기본이 ★자름이 됐다(★CSS 맨 위) */
  textFrame: false,  /* `.frame-block[data-text-frame]`(둥근 모서리 없음) — ★111 ⓑ(현빈 261129) 글 프레임은 기본 «안 자름»(css/editor-blocks.css 규칙 하나) · 켬('true')·둥근 모서리만 자름(둥근 것은 frame 계열로 간다) */
  asset: true,       /* `.asset-block` — ★`.asset-img-clip { overflow: hidden }` 래퍼가 ★자른다
                        ★＋ `io/save-load.js` 가 ★옛 데이터에 ★그 래퍼를 ★마이그레이션으로 ★붙인다 */
  gridCircle: true,  /* `.grd-img-frame.grd-img-circle` — ★렌더러가 ★인라인으로 ★박는다(grid-block.js · ★앵커 「`grd-img-circle" style="${box}overflow:hidden;`」)
                        ★까닭(그 파일 ㈏): ★CSS 에 두면 ★★내보낸 HTML·캡처 클론이 ★그 규칙을 ★못 들고 간다 */
  gridPlain: false,  /* `.grd-img-frame`(원형 아님) — ★★★일부러 ★false 다. ⛔«빠뜨린 것»이 ★아니다.
                        ★까닭(그 파일 ㈐ · ★실측으로 ★두 번 ★고쳐 세운 자리):
                          ★`overflow:hidden` 을 붙이면 ★★flex 항목의 `min-height:auto` 가 ★★통째로 ★0 이 된다
                          (★★내 실측 2026-10-10: ★상자 ★[386, ★0])
                        ⇒ ★★그래서 ★★c2 ㈁ 는 ★★«토글 하나 추가»가 ★아니라 ★★«flex 가 ★무엇을 ★누르나»가 ★먼저다
                          — ★그 물음은 ★★그 파일에 ★★«별건»으로 ★이미 ★기록돼 있다
                        ★★2026-10-12 — ★이 행은 ★이제 ★«크롭 없는 줄»만 뜻한다(★크롭 줄은 아래 gridCrop).
                          ★크롭 없는 줄은 ★그림 = 프레임 크기라 ★넘칠 것이 ★없다(★실측 331×248 = 331×248) */
  gridCrop: true,    /* `.grd-img-frame` ＋ 안쪽 `img.grd-img` 가 ★absolute(= 크롭 줄) — ★렌더러가 ★인라인
                        `position:relative;overflow:hidden` 을 ★박는다(grid-block.js `clipCss`).
                        ★까닭: ★크롭은 ★«프레임 안에서 원하는 부분만 보인다»(현빈 2026-09-25)가 ★뜻이라 ★자름이 ★그 뜻이다.
                        ⛔gridPlain 처럼 false 로 두면 ★크롭 프레임에서 ★표가 ★거짓말을 한다
                          (★실측 2026-10-12: clipsContent=false 인데 ★computed overflow=hidden) */
  /* Q11(현빈 261112) — 원 계열 둘을 더했다(CLIP-ROSTER-MISSING-ICB-01 해소 · 래디얼은 현빈이 범위에 넣음). 끔 = 원 테두리 밖으로 그림이 보인다(테두리·바탕 원은 남는다).
     기본값은 둘 다 «자름»(지금 동작) — 속성이 없으면 인라인을 안 쓴다(옛 바이트 동일). */
  icb: true,         /* `.icon-circle-block` — 원 `.icb-circle { overflow: hidden }`(CSS) · 끔이면 applyIcbClip 이 인라인 visible */
  radial: true,      /* `.radial-block` — 칸 `.rdl-cell { overflow: hidden }`(CSS) · 끔이면 렌더러(radial-block.js)가 칸에 인라인 visible */
});

/** ★그 요소가 ★★어느 계열인가. ⛔부르는 자가 ★손으로 ★가르지 ★마라. */
export function clipFamily(el) {
  if (!el || !el.classList) return null;
  const c = el.classList;
  if (c.contains('frame-block')) {
    const ds = el.dataset || {};
    if (ds.textFrame !== 'true' && ds.group !== 'true') return 'frame';   // 421 ◑ — ⌘G 그룹도 글 프레임처럼 «그려진 값»(키 없음 = 안 자름 · css/editor-blocks.css)
    /* 111 ⓑ — 글 프레임이 «지금 자르나»는 CSS 규칙 여럿(둥근 · 내부 외곽선 · 효과 = 보임 · 켬/끔)이 명시도로 정한다 ⇒ 붙은 요소는 그려진 값(computed)을 읽어 표 = CSS 를 한 자리로 둔다
       (리뷰4 ❶ — JS 로 규칙을 베끼면 명시도가 어긋날 때 술어만 틀린다 · ⑤ data-radius="" 도 CSS 와 같이 읽힌다). 안 붙은 요소(시험·클론 전)는 옛 표식 판정. */
    const cs = (el.isConnected && typeof getComputedStyle === 'function') ? getComputedStyle(el) : null;
    if (cs) return cs.overflowY === 'visible' ? 'textFrame' : 'frame';
    const clipsAnyway = (ds.radius != null && ds.radius !== '0') || !!el.querySelector?.('[data-stroke-on="true"][data-stroke-align="inside"]');   // 둥근 모서리 · 내부 외곽선 = CSS 가 계속 자른다
    return clipsAnyway ? 'frame' : 'textFrame';
  }
  if (c.contains('asset-block')) return 'asset';
  if (c.contains('icon-circle-block')) return 'icb';
  if (c.contains('radial-block')) return 'radial';
  if (c.contains('grd-img-frame')) {
    if (c.contains('grd-img-circle')) return 'gridCircle';
    /* ★크롭 판정 = ★렌더러가 ★크롭일 때만 쓰는 꼴(★안쪽 그림 `position:absolute` · grid-block.js `innerCss`).
       ⛔모델 값(imgSizePct…)을 ★여기서 ★다시 읽지 않는다 — ★렌더러의 `cropped` 판정을 ★두 벌로 만든다. */
    const img = typeof el.querySelector === 'function' ? el.querySelector(':scope > img.grd-img') : null;
    return img && img.style && img.style.position === 'absolute' ? 'gridCrop' : 'gridPlain';
  }
  return null;
}

/** ★★«이 계열에 ★이 값이면 ★자르나» — ★요소 없이 ★묻는 ★순수 판정(★렌더러가 ★문자열을 지을 때 부른다).
 *  ★`clipsContent(el)` 도 ★이것에 ★위임한다 ⇒ ★판정은 ★여전히 ★한 자리다.
 *  ★값: `'true'`·`true` ⇒ 자름 · `'false'`·`false` ⇒ 안 자름 · ★그 밖(없음·빈칸·대문자…) ⇒ ★계열 기본값.
 *    (★불 값을 받는 까닭: ★그리드는 ★모델(JSON)에 ★`clipContent:false` 로 싣는다 — dataset 은 ★문자열만 된다)
 *  @returns {boolean|null} ★계열을 ★모르면 ★`null` */
export function clipsContentFor(fam, v) {
  if (!fam || !Object.prototype.hasOwnProperty.call(CLIP_DEFAULTS, fam)) return null;
  if (v === 'true' || v === true) return true;
  if (v === 'false' || v === false) return false;
  return CLIP_DEFAULTS[fam];
}

/** 110(지디) — 새 그리드 칸 패널 체크 = «사람이 켰나»만(키 'true') · 키 없으면 끔(칸 기본 = 안 자름+줄임 · 계열 표·다른 프레임 무변) */
export const clipKeyOn = (el) => clipsContentFor('textFrame', el?.dataset?.clipContent) === true;   /* textFrame 기본 false = «키 있을 때만 켬» 꼴을 표에서 빌림(새 계열 0) */

/** ★★«이 블럭은 ★내용을 ★자르나» — ★★속성이 ★있으면 ★그것이, ★없으면 ★계열 기본값이 ★이긴다.
 *  @returns {boolean|null} ★계열을 ★모르면 ★`null`(⛔`false` 가 ★아니다 — ★「영은 답이 아니다」) */
export function clipsContent(el) {
  const fam = clipFamily(el);
  if (!fam) return null;
  return clipsContentFor(fam, el.dataset ? el.dataset.clipContent : undefined);
}

/** ★★에셋의 ★자름을 ★★«렌더러가» ★먹인다 — ★지디 판정: ⛔`!important` 로 ★CSS 가 ★이기게 ★하지 ★않는다.
 *  ★★★옛 바이트 보존(조건 ㉢): ★속성이 ★★없으면 ★★인라인을 ★★★안 쓴다 ⇒ ★CSS 가 ★그대로 ★자른다.
 *    ⇒ ★★그래서 ★기존 문서의 ★저장 바이트가 ★★한 글자도 ★안 달라진다.
 *  ★끔일 때만 ★`overflow: visible` 을 ★인라인으로 쓴다(★CSS 와 ★같은 무게 · ★인라인이 ★이긴다).
 *  @returns {boolean} ★★«썼다/지웠다»가 ★아니라 ★★«자르나»를 ★돌려준다 — ★부르는 자가 ★또 안 세게. */
export function applyAssetClip(ab) {
  if (!ab || clipFamily(ab) !== 'asset') return false;
  const clip = ab.querySelector(':scope > .asset-img-clip');
  const on = clipsContent(ab);
  if (clip) {
    if (on) clip.style.removeProperty('overflow');   /* ★★미설정 꼴로 ★되돌린다 — ★CSS 가 ★자른다 */
    else clip.style.overflow = 'visible';
  }
  return !!on;
}

/** 서클 에셋블럭의 원 자름 — applyAssetClip 과 같은 꼴(속성 없으면 인라인 지움 = CSS 가 자른다 · 끔이면 visible).
 *  부르는 자: 패널 토글(prop-icon-circle.js) · 이미지 편집 끝(image-handling.js — 편집 중엔 전체를 보이느라 visible 로 둔다). */
export function applyIcbClip(icb) {
  if (!icb || clipFamily(icb) !== 'icb') return false;
  const circle = icb.querySelector(':scope > .icb-circle');
  const on = clipsContent(icb);
  if (circle) {
    if (on) circle.style.removeProperty('overflow');
    else circle.style.overflow = 'visible';
  }
  return !!on;
}

if (typeof window !== 'undefined') {
  window.applyIcbClip = applyIcbClip;
  window.clipsContent = clipsContent;
  window.clipFamily = clipFamily;
  window.clipsContentFor = clipsContentFor;
  window.clipKeyOn = clipKeyOn;   /* 110 — Figma 내보내기(export-figma-json.js)가 켬 칸을 묻는다 */   /* ★그리드 렌더러가 ★import 없이 부른다(유닛 하네스 19벌이 grid-block 사본을 tmpdir 로 옮긴다) */
  window.applyAssetClip = applyAssetClip;
  window.CLIP_DEFAULTS = CLIP_DEFAULTS;
}
