/* ═══════════════════════════════════
   INSPECTOR PANEL
═══════════════════════════════════ */
import { isJumpTarget } from './variation-visibility.js';
import { escHtml } from './props/_helpers.js';
import { IMAGE_MEMO_HOST_SEL, GRID_EMPTY_SLOT_SEL, isImageMemoHost, getImageMemo } from './image-memo.js';

// FIX: buildLayerPanel() 마지막에 Inspector 탭 활성 시 자동 갱신 추가 (layer-panel.js)
// FIX: step-block, canvas-block, shape-block 카운트 추가

/* ── Logo 개수 판정 ── ★이건 «근사»다. 근사인 이유와 걷어낼 조건을 여기 적어 둔다.
 *
 * 정본은 data-preset="logo" 표식이다. 그런데 옛 블록들은 그 표식을 «이미 잃었다» —
 * 패딩제외 토글이 preset 을 조건 없이 지웠기 때문이다(prop-asset.js, 2026-08-28 수정).
 *   실측(프로젝트 70개 «전수», 에셋 블록 934개):
 *     표식有 1 · 200x64 규격 7 · 둘 다 1 ⇒ ★표식有인데 200x64 아님 = 0 / 200x64인데 표식 없음 = 6
 *   ⇒ 표식만 세면 «6개를 놓친다». 그래서 「표식 ∪ 200x64」로 센다.
 *
 * ⚠️오탐: 우연히 200x64 인 일반 이미지가 로고로 잡힌다. 원리적으로 크기만으론 못 가른다.
 *   근거는 «위험이 낮다»지 «없다»가 아니다 — 에셋 934개 중 200x64 는 7개(0.7%)이고
 *   크기 상위 12위 안에 없다. 대부분 에셋은 height 만 잡혀 있는데 200x64 는 둘 다 명시라 드물다.
 *
 * ★★파일에는 «아무것도 안 쓴다» — 표시 전용이다.
 *   같은 오탐률이면 사용자 프로젝트 파일에 박는 쪽이 아니라 화면에만 있는 쪽을 고른다.
 *   화면은 틀려도 코드 한 줄로 걷어내지만, 파일에 박힌 오탐은 사용자가 발견할 방법이 없다.
 *
 * ⇒ 걷어낼 조건: 「표식만으로 세도 같은 수가 나오는 날」. 그때 || _isLogoSized 절을 지운다.
 * ★export 인 이유: 프로브가 이 술어를 «재구현»하면 여기를 고쳐도 프로브가 안 죽는다. */
export const LOGO_W = 200, LOGO_H = 64;
export const _isLogoSized = (ab) =>
  parseInt(ab.style.width) === LOGO_W && parseInt(ab.style.height) === LOGO_H;
/** 에셋 블록 목록에서 «로고로 셀 것»을 고른다(표식 ∪ 규격). 파일은 안 건드린다. */
/* 점프 상태 — 키별 대상 배열과 «지금 몇 번째». 패널을 다시 그리면 대상은 갱신되고 커서는 유지한다. */
let _jumpTargets = {};
const _jumpIdx = {};

/** 요소를 화면 가운데로 데려오고 잠깐 표시한다. selectSection 과 같은 «실제 좌표» 방식. */
function jumpToElement(el) {
  const wrap = document.getElementById('canvas-wrap');
  if (!wrap || !el) return;
  const delta = el.getBoundingClientRect().top - wrap.getBoundingClientRect().top;
  // 블록은 섹션보다 작으니 «가운데»에 놓는다 — 위에 40px 만 두면 뭘 가리키는지 알기 어렵다.
  const center = Math.max(0, wrap.clientHeight / 2 - el.getBoundingClientRect().height / 2);
  /* 스크롤이 «실제로 일어나는지»를 먼저 안다 — 이미 화면 안이면 scrollend 가 «영영 안 온다».
     scrollTo 는 범위를 클램프하므로 우리도 같은 클램프로 재야 예측이 맞는다. */
  const maxTop  = Math.max(0, wrap.scrollHeight - wrap.clientHeight);
  const wantTop = Math.min(maxTop, Math.max(0, wrap.scrollTop + delta - center));
  const willScroll = Math.abs(wantTop - wrap.scrollTop) > 1;
  wrap.scrollTo({ top: wantTop, behavior: 'smooth' });

  /* ★그 블록을 «고른다» — 깜빡임만으로는 1.2초 뒤 아무 표시도 안 남아
     「어디로 간 건지」를 알 수 없었다(현빈 2026-09-04). 선택하면 아웃라인이 남고
     우측 패널도 그 블록으로 바뀐다. 섹션이면 selectSection, 블록이면 selectBlock.
   ★★두 갈래는 «인자가 다르다»(2026-09-09):
       selectSection(sec)  — editor.js:2686, «요소»를 받는다
       selectBlock(id)     — block-edit.js:18, «id 문자열»을 받아 getElementById 한다
     여기서 요소를 넘기고 있었다 ⇒ String(el) = "[object HTMLDivElement]" ⇒ 항상 null ⇒ false.
     즉 「선택해서 아웃라인을 남긴다」가 블록 대상에선 «처음부터 한 번도» 안 됐다
     (실측 12/12 클릭에서 .selected 부착 0건). 레포의 다른 호출부는 전부 block.id 를 넘긴다. */
  try {
    if (el.classList.contains('section-block')) window.selectSection?.(el);
    else if (el.id) window.selectBlock?.(el.id);   // id 없는 블록은 getElementById 로 못 찾는다
  } catch (_) {}

  /* ★표시는 «클릭 즉시» 붙인다(2026-09-09). 옛 판은 320ms «선지연» 뒤에 붙였는데,
       목록을 훑는 리듬이 그보다 빠르면 붙기 «전에» 다음 클릭의 _clearFlash 가 지운다
       ⇒ 화면에 아무 표시도 안 뜬다. 실측(파테나·heading 12개·zoom 40%·클릭 12회):
         200ms 간격 1/12 · 300ms 1/12 · 500ms 11/12 (1 은 마지막 클릭 — 뒤에 다음 클릭이 없다)
       400ms 부근이 경계라 사용자에겐 「됐다 안 됐다」로 느껴졌다. 간헐이 아니라 리듬의 함수다.
     ★지우기는 반대로 «스크롤이 멈춘 뒤»부터 센다 — smooth 스크롤이 구르는 동안 시간이 흘러
       긴 점프에서는 도착 «전에» 표시가 죽었다(정착 ≈2,050ms vs 강조 종료 ≈1,850ms).
       scrollend 지원은 이 Electron 에서 확인했다('onscrollend' in #canvas-wrap === true). */
  /* ⛔[M59] 타이머로 «누가» 지울지를 기억하지 마라 — 현빈 2026-09-06:
       「옮겨다니면서 … 파란색 볼드 아웃라인이 시간지나면 사라져야되는데 계속 남아있는 버그」
     옛 코드는 지우기 타이머가 «하나»(_t2)뿐이라, 1.7초(320+1400) 안에 다음 항목을 누르면
     clearTimeout(_t2) 가 «앞 블록의 지우기»를 취소했다 → 지나온 블록마다 아웃라인이 «영구히» 남는다.
     6개를 훑는 것이 이 기능의 «정상 사용»이라 사실상 항상 재현된다.
   ⇒ 지우는 대상을 «기억»하지 말고 «화면에서 찾아» 지운다. 타이머가 몇 개 살아 있든,
     중간에 패널이 다시 그려지든, 블록이 교체되든(undo·협업) 남지 않는다.
     ★이 방식은 타이머 상태와 «무관»하다 — 그게 요점이다. */
  const _clearFlash = () => document.querySelectorAll('.insp-jump-flash')
    .forEach(n => n.classList.remove('insp-jump-flash'));
  clearTimeout(jumpToElement._t);
  clearTimeout(jumpToElement._t2);
  // 앞 클릭이 걸어 둔 scrollend 대기도 «지금» 거둔다 — 안 그러면 리스너가 쌓인다.
  if (jumpToElement._onEnd) wrap.removeEventListener('scrollend', jumpToElement._onEnd);
  jumpToElement._onEnd = null;

  _clearFlash();                       // 앞 항목의 표시를 «지금» 거둔다(타이머를 안 믿는다)
  el.classList.add('insp-jump-flash'); // ★즉시 — 지연을 두면 훑는 리듬에 먹힌다

  /* 1400ms 를 «스크롤이 멈춘 뒤»부터 센다. 지우는 것은 여전히 _clearFlash —
     대상을 «기억»하지 않으므로 [M59] 의 「앞 블록이 영구히 남는」 병은 돌아오지 않는다. */
  const arm = () => {
    clearTimeout(jumpToElement._t2);
    jumpToElement._t2 = setTimeout(_clearFlash, 1400);
  };
  if (!willScroll) {
    arm();                             // 이미 화면 안 — scrollend 는 «영영 안 온다»
  } else {
    const onEnd = () => {
      wrap.removeEventListener('scrollend', onEnd);
      if (jumpToElement._onEnd === onEnd) jumpToElement._onEnd = null;
      clearTimeout(jumpToElement._t);
      arm();
    };
    jumpToElement._onEnd = onEnd;
    wrap.addEventListener('scrollend', onEnd);
    // 폴백 — scrollend 를 못 받는 판이 와도(또는 스크롤이 삼켜져도) 표시가 영구히 남지 않는다.
    jumpToElement._t = setTimeout(onEnd, 2500);
  }
}

/* 클릭 위임 — 패널은 innerHTML 로 다시 그려지므로 «행마다» 리스너를 달면 새로 그릴 때 사라진다.
   문서 레벨에 한 번만 단다. ★재진입 방지: 이미 달렸으면 다시 안 단다. */
if (typeof document !== 'undefined' && !window.__inspJumpWired) {
  window.__inspJumpWired = true;
  document.addEventListener('click', (e) => {
    /* ★«비우기» 단추는 점프 «줄 안»에 있다 ⇒ 점프보다 «먼저» 갈라 끝낸다(안 그러면 비우면서 그 블럭으로 날아간다).
       비우기 정의 자리 = js/image-handling.js clearAssetImages(블럭마다 있는 clearAssetImage 를 부른다 · 이력 한 걸음). */
    const clr = e.target.closest?.('[data-insp-clear]');
    if (clr) {
      e.preventDefault();
      const list = (_jumpTargets[clr.dataset.inspClear] || []).filter(isJumpTarget);
      window.clearAssetImages(list);
      renderInspectorPanel();
      return;
    }
    const row = e.target.closest?.('.insp-jump');
    if (!row) return;
    const key = row.dataset.jump;
    /* ★지워진 블록·«숨은 시안» 안의 블록은 건너뛴다 — 셋(여기·statRow·색칩)이 «같은 술어»를 본다.
       패널을 그린 «뒤» 시안을 전환해도 여기서 한 번 더 걸러 「눌렀는데 안 움직인다」가 안 난다. */
    const list = (_jumpTargets[key] || []).filter(isJumpTarget);
    if (!list.length) return;
    const i = ((_jumpIdx[key] ?? -1) + 1) % list.length;
    _jumpIdx[key] = i;
    jumpToElement(list[i]);
    const val = row.querySelector('[data-jump-value]');
    if (val) {
      // ★「눌렀는데 안 움직인다」로 읽히지 않게 «지금 몇 번째»를 보여준다.
      val.textContent = `${i + 1}/${list.length}`;
      clearTimeout(val._t);
      val._t = setTimeout(() => { val.textContent = String(list.length); }, 2000);
    }
  });
}

/* ★«이미지» 줄 «우클릭» 입구(1020t2j1 ㉡ · 현빈 원문 「insp-stat-row … 여기서 우클릭하면 가능하게 해줘」).
 *   ★일은 «새로 만든 것이 아니라 있는 걸 부른다» — 줄 밑 단추(clearRow)와 «같은» js/image-handling.js clearAssetImages
 *     (이미지만 비움 · 블록 유지 · pushHistory 한 번 = ⌘Z 한 걸음 · 현빈 확정 ⒜). 입구만 하나 더 낸다.
 *   ★넘기는 목록도 단추와 같다 — 그 줄이 «센 것»(_jumpTargets.assetBlocks)을 같은 술어(isJumpTarget)로 한 번 더 거른 것.
 *   ★쓰는 자리 = «이미지» 줄 하나(단추와 같은 범위 · ⛔«텍스트» 줄엔 안 단다 — renderInspectorPanel 머리 넷 주석의 선례).
 *   ★0 이어도 메뉴는 «뜬다» — 항목만 흐리게(aria-disabled · index.html Figma 킬스위치 선례). 우클릭했는데 아무것도 안 뜨면
 *     「우클릭이 안 먹는다」로 읽힌다. 누르면 아무 일도 없다.
 *   ★왼쪽 클릭 점프(.insp-jump)는 안 건드린다 — 우클릭은 click 을 안 낸다(contextmenu 만). 메뉴는 body 에 붙어 패널 밖이다.
 *   ★«이미지» 줄 찾기: 1 이상이면 data-jump="assetBlocks" · 0 이면 statRow 가 표식 없는 줄을 그린다(always 갈래)
 *     ⇒ 그때는 «개요» 절(패널 첫 절) 안 라벨 「이미지」로 고른다. ⛔statRow 를 고쳐 표식을 달지 않는다
 *     (서명·꼴을 닻으로 읽는 검사 inspector-t17 T1·I5).
 *   ⛔css 파일은 안 만진다(clearRow 와 같은 까닭) — 꼴은 #block-context-menu(index.html) 인라인 그대로 · 항목은 .bcm-item.
 *   ⬜ INSP-CLEAR-HIDDEN-SECTION-AND-VIDEO-SCOPE-01(현빈) — 비우는 범위(숨긴 섹션 안 블럭 · 영상/GIF 도 비움)는
 *     210f0405 에서 물려받은 그대로다(단추와 같은 목록). 여기서 안 좁힌다. */
const INSP_CTX_MENU_ID = 'insp-row-ctx-menu';
function _inspImageRowOf(target) {
  const row = target?.closest?.('#inspector-stats-body .insp-stat-row');
  if (!row) return null;
  if (row.dataset.jump === 'assetBlocks') return row;
  if (row.dataset.jump) return null;
  const first = document.querySelector('#inspector-stats-body > .insp-section');
  if (!first || !first.contains(row)) return null;
  return row.dataset.stat === 'assetBlocks' ? row : null;   // FIND-BY-TEXT N1: «이미지» 라벨 글 대신 key
}
/** 비울 것 — 단추(clearRow)와 같은 출처 · 같은 술어. */
function _inspClearTargets() {
  return (_jumpTargets.assetBlocks || []).filter(isJumpTarget).filter(el => el.classList.contains('has-image'));
}
function _closeInspCtxMenu() {
  const m = document.getElementById(INSP_CTX_MENU_ID);
  if (m) m.style.display = 'none';
}
function _openInspCtxMenu(x, y) {
  let m = document.getElementById(INSP_CTX_MENU_ID);
  if (!m) {
    m = document.createElement('div');
    m.id = INSP_CTX_MENU_ID;
    m.setAttribute('role', 'menu');
    m.style.cssText = 'display:none;position:fixed;z-index:9999;min-width:180px;background:#1a1a1a;border:1px solid #333;border-radius:6px;padding:4px 0;box-shadow:0 4px 16px rgba(0,0,0,0.4);';
    m.addEventListener('click', (e) => {
      e.stopPropagation();
      const it = e.target.closest?.('[data-insp-ctx]');
      if (!it || it.getAttribute('aria-disabled') === 'true') return;   // 흐린 항목 = 아무 일 없음
      if (it.dataset.inspCtx === 'clear') {
        /* ★«라벨 수 = 비우는 수»(1020t2j1 적대 검수 A-2) — 메뉴가 열린 «뒤» 이미지 수가 바뀌면(넣기·협업·⌘Z)
             라벨은 3 인데 4 를 비우는 일이 났다. ⇒ 누르는 순간 다시 세어, 라벨과 다르면 «안 비우고» 라벨만 고쳐 다시 보인다. */
        const list = _inspClearTargets();
        if (list.length !== Number(m.dataset.n)) { _paintInspCtxItem(m, list.length); return; }
        _closeInspCtxMenu();
        window.clearAssetImages(list);
        renderInspectorPanel();
      }
    });
    m.addEventListener('contextmenu', (e) => e.preventDefault());
    document.body.appendChild(m);
  }
  _paintInspCtxItem(m, _inspClearTargets().length);
  m.style.display = 'block';
  // 화면 밖으로 안 나가게 — 재는 건 띄운 «뒤»(크기는 그려져야 안다).
  const w = m.offsetWidth, h = m.offsetHeight;
  m.style.left = Math.max(0, Math.min(x, window.innerWidth - w - 4)) + 'px';
  m.style.top  = Math.max(0, Math.min(y, window.innerHeight - h - 4)) + 'px';
}
/** 항목 한 줄을 그린다 — n = 지금 비울 수(라벨에 박는 수 · 누를 때 대조용으로 m.dataset.n 에도 둔다). */
function _paintInspCtxItem(m, n) {
  const off = !n;
  m.dataset.n = String(n);
  m.innerHTML = `<div class="bcm-item" role="menuitem" data-insp-ctx="clear" aria-disabled="${off}"`
    + ` title="${off ? '비울 이미지가 없습니다' : '블록은 그대로 두고 이미지만 비운다 · ⌘Z로 되돌리기'}"`
    + `${off ? ' style="opacity:0.4;cursor:default"' : ''}>`
    + `<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round">`
    + `<rect x="1" y="1" width="10" height="10" rx="1.5"/><path d="M3.5 3.5l5 5M8.5 3.5l-5 5"/></svg>`
    + `${off ? '이미지 비우기 (비울 이미지 없음)' : `이미지 ${n}개 비우기 (블록은 그대로)`}</div>`;
}
if (typeof document !== 'undefined' && !window.__inspCtxWired) {
  window.__inspCtxWired = true;
  /* ★닫기는 window «capture» 에 건다(1020t2j1 적대 검수 A-1) — 다른 우클릭 메뉴(블럭 #block-context-menu ·
       template-browser · scratch-pad · color-var-chips …)는 저마다 stopPropagation 해서 document 까지 안 올라온다
       ⇒ 버블에서 닫으면 메뉴 둘이 같이 떴다. capture 는 그들보다 «먼저» 받는다. ⛔남의 메뉴 코드는 안 고친다. */
  window.addEventListener('contextmenu', (e) => {
    if (!_inspImageRowOf(e.target) && !e.target.closest?.('#' + INSP_CTX_MENU_ID)) _closeInspCtxMenu();
  }, true);
  document.addEventListener('contextmenu', (e) => {
    const row = _inspImageRowOf(e.target);
    if (!row) return;
    e.preventDefault();
    e.stopPropagation();
    // 블럭 메뉴가 떠 있으면 거둔다 — 메뉴 둘이 같이 떠 있지 않게.
    const bcm = document.getElementById('block-context-menu');
    if (bcm) bcm.style.display = 'none';
    _openInspCtxMenu(e.clientX, e.clientY);
  });
  // 바깥 누름(버튼 무관) · Esc · 창 이탈이면 닫는다. ★window capture — 남이 stopPropagation 해도 받는다.
  //   메뉴 안 누름은 메뉴의 click 이 처리한다. «이미지» 줄을 다시 우클릭하면 여기서 닫히고 contextmenu 가 다시 연다.
  window.addEventListener('pointerdown', (e) => {
    if (!e.target.closest?.('#' + INSP_CTX_MENU_ID)) _closeInspCtxMenu();
  }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') _closeInspCtxMenu(); }, true);
  window.addEventListener('blur', _closeInspCtxMenu);
}

/* ── 「준비할 이미지」 — 지금 고른 섹션의 «비어 있는» 이미지 칸 (2026-09-30, 현빈) ──────────
 * 무엇을 세나 = 아래 prepImageSlotsOf. 선택자는 js/image-memo.js 한 곳(⛔여기 베껴 적지 마라).
 * ★숫자 = 줄 수 — 메모 없는 칸도 줄을 남긴다. 그래야 「빠진 것」이 눈에 띈다.
 * ★줄은 «두 가지»로 갈라 적는다(지디 2026-09-30):
 *   에셋 칸 메모 없음 → 「메모 없음」(적어야 할 것) · 그리드 칸 → 「그리드 칸 — 메모는 아직」(적을 수 없는 것).
 *   ⛔둘을 같은 말로 합치지 마라 — 섞이면 그 목록을 못 믿는다.
 * ★점프는 인스펙터의 기존 길(.insp-jump · _jumpTargets · jumpToElement)을 그대로 탄다.
 * ★접힘 상태는 모듈 변수 — 패널이 innerHTML 로 다시 그려져도 사용자가 접은 채로 남는다. */
/* 섹션 안 «비어 있는» 이미지 칸 — [{ el, kind: 'asset'|'grid', memo, jumpEl }] (문서 순서).
 *   · asset : 이미지가 안 들어간 에셋 블럭(.has-image 없음). 메모를 적을 수 있다.
 *   · grid  : 그리드 빈 슬롯(.grd-img-empty). ★메모를 «아직» 못 적는다(자리 = image-memo.js 머리말).
 *   ★셀 것 = 갈 곳 — isJumpTarget(지워졌거나 숨은 시안 안이면 둘 다 아니다)으로 거른다. */
export function prepImageSlotsOf(sec) {
  if (!sec || typeof sec.querySelectorAll !== 'function') return [];
  const out = [];
  sec.querySelectorAll(`${IMAGE_MEMO_HOST_SEL}, ${GRID_EMPTY_SLOT_SEL}`).forEach(el => {
    if (!isJumpTarget(el)) return;
    if (isImageMemoHost(el)) {
      if (el.classList.contains('has-image')) return;   // 이미지 든 칸은 «준비할 것»이 아니다
      out.push({ el, kind: 'asset', memo: getImageMemo(el), jumpEl: el });
    } else {
      // 슬롯엔 id 가 없어 선택을 못 건다 — 점프·선택은 그 그리드 블럭으로 간다.
      out.push({ el, kind: 'grid', memo: '', jumpEl: el.closest('.grid-block') || el });
    }
  });
  return out;
}

let _prepOpen = true;
if (typeof document !== 'undefined' && !window.__inspPrepFoldWired) {
  window.__inspPrepFoldWired = true;
  document.addEventListener('toggle', (e) => {
    if (e.target?.classList?.contains('insp-prep')) _prepOpen = e.target.open;
  }, true);
}

export const PREP_LABEL_NO_MEMO = '메모 없음';
export const PREP_LABEL_GRID    = '그리드 칸 — 메모는 아직';

/** 섹션을 안 골랐으면 '' (절 자체가 안 뜬다). 부르는 쪽이 _jumpTargets 를 먼저 비워 둔다. */
function renderPrepImagesSection(sec) {
  if (!sec || !isJumpTarget(sec)) return '';
  const slots = prepImageSlotsOf(sec);
  const rows = slots.map((s, i) => {
    const key = 'prep:' + i;
    _jumpTargets[key] = [s.jumpEl];
    const cls = s.memo ? '' : (s.kind === 'grid' ? ' is-grid' : ' is-empty');
    const text = s.memo ? escHtml(s.memo) : (s.kind === 'grid' ? PREP_LABEL_GRID : PREP_LABEL_NO_MEMO);
    return `<div class="insp-prep-row insp-jump${cls}" data-jump="${key}" data-prep-kind="${s.kind}" title="클릭하면 그 칸으로 이동">`
         + `<span class="insp-prep-idx">${i + 1}</span><span class="insp-prep-text">${text}</span></div>`;
  }).join('');
  return `
    <details class="insp-section insp-prep"${_prepOpen ? ' open' : ''}>
      <summary class="insp-section-title">준비할 이미지 <span class="insp-badge" data-prep-count>${slots.length}</span></summary>
      ${rows || '<span class="insp-empty">빈 이미지 칸 없음</span>'}
    </details>`;
}

/* ★선택이 바뀌면 절이 따라가야 한다 — 그런데 선택 변경엔 인스펙터를 다시 그리는 신호가 없다
 *   (buildLayerPanel 은 구조 변경 때만 돈다). 그래서 캔버스의 class·data-memo 변화를 rAF 로 모아
 *   «이 절의 서명»(고른 섹션 id + 칸 종류·메모)이 바뀐 때만 다시 그린다. 드래그 중 class 가
 *   요동쳐도 서명이 같으면 아무것도 안 한다. 인스펙터 탭이 닫혀 있으면 서명도 안 잰다. */
let _prepSig = null;
function _prepSignature() {
  const sec = window.getSelectedSection?.();
  if (!sec || !isJumpTarget(sec)) return '';
  return (sec.id || '?') + '|' + prepImageSlotsOf(sec).map(x => x.kind + ':' + x.memo).join('\u0001');
}
/* ⚠️탭 단추는 `.panel-tab` 이다(index.html · editor.js switchToTab). layer-panel.js 의 옛 판정은
   `.tab-btn` 을 봐서 «늘 거짓»이다 — 그 자리는 이번 범위 밖이라 안 고쳤다(보고에 적음). */
function _inspectorOpen() {
  return !!document.querySelector('.panel-tab[data-tab="inspector"]')?.classList.contains('active');
}
if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined' && !window.__inspPrepObsWired) {
  window.__inspPrepObsWired = true;
  let raf = 0;
  const kick = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      if (!_inspectorOpen()) return;
      if (_prepSignature() !== _prepSig) renderInspectorPanel();
    });
  };
  const wire = () => {
    const c = document.getElementById('canvas');
    if (!c) return false;
    new MutationObserver(kick).observe(c, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'data-memo'] });
    return true;
  };
  if (!wire()) document.addEventListener('DOMContentLoaded', wire, { once: true });
}

export function logoBlocksOf(assetBlocks) {
  /* ★1013t2A2 — 콜라보 켠 로고는 폭이 200 이 아니라(로고 2~3 칸) 규격 근사에서 빠진다 ⇒ data-collab 도 로고로 센다(한 블록 = 1). */
  return [...assetBlocks].filter(ab => ab.dataset.preset === 'logo' || _isLogoSized(ab) || !!ab.dataset.collab);
}

function renderInspectorPanel() {
  const panel = document.getElementById('inspector-stats-body');
  if (!panel) return;
  /* ★다시 그리면 «이미지» 줄 우클릭 메뉴를 닫는다(1020t2j1 적대 검수 A-2) — 메뉴의 라벨 수는 «연 순간»의 수다.
     패널이 새 수로 바뀌었는데 메뉴가 옛 수로 남으면 둘이 갈린다. */
  _closeInspCtxMenu();
  _prepSig = _prepSignature();

  // ── 데이터 수집 ──
  /* ★분모는 «화면에 있는 것» — 숨은 A/B 시안(data-variation-active="0") 안의 블록은 세지 않는다.
   *   ⑴ 못 가는 곳을 세면 「개수는 9인데 갈 수 있는 건 7」이 된다(2026-09-09 실측 19/24 → 20/20).
   *   ⑵ ★개요(섹션·전체 블록·텍스트·이미지)도 «같은 분모»를 쓴다 — 한 패널 안에서 위는 문서 전체,
   *      아래는 보이는 것이면 「텍스트 12인데 구성 합이 9」가 되어 더 헷갈린다.
   *   ⑶ 그리고 그 분모는 이제 «배송본»과 같다 — 안 고른 시안은 내보내기에서도 빠진다
   *      (js/io/export-html.js · js/io/export-figma-json.js). 인스펙터가 「나갈 것」을 잰다.
   *   술어는 js/variation-visibility.js «한 곳». ⛔여기에 조건을 베껴 적지 마라. */
  const $all = (sel) => [...document.querySelectorAll(sel)].filter(isJumpTarget);

  const sections   = $all('.section-block');
  const textBlocks = $all('.text-block');
  const assetBlocks= $all('.asset-block');
  const gapBlocks  = $all('.gap-block');
  const iconBlocks = $all('.icon-circle-block');
  const tableBlocks= $all('.table-block');
  const labelGroupBlocks  = $all('.label-group-block');
  const graphBlocks       = $all('.graph-block');
  const dividerBlocks     = $all('.divider-block');
  const iconTextBlocks    = $all('.icon-text-block');
  const stepBlocks        = $all('.step-block');
  const canvasBlocks      = $all('.canvas-block');
  const shapeBlocks       = $all('.shape-block');

  const logoBlocks = logoBlocksOf(assetBlocks);

  /* ★[점프] 통계 행을 누르면 «그 블록들»로 순차 이동한다(현빈 2026-08-28).
   *   개수는 이미 «요소 배열»에서 나오는데 지금까지 length 만 찍고 배열은 버렸다.
   *   그 배열을 들고 있으면 이동은 공짜다. 스크롤은 selectSection 이 쓰는 것과 같은 방식. */
  _jumpTargets = {};
  /* ★`always`(2026-10-07 현빈 T17 · 지디 판정 ㉡) — ★0 이어도 «줄은» 남긴다.
   *   ★왜 옵션인가 — ⛔기본 동작을 바꾸면 ★기존 소비자 ★11자리(Gap·Icon·Table·Graph·Divider·Tags·
   *     Icon Text·Step·Card·Shape·Logo ＋ variant 루프)가 ★0 에서 ★줄을 남기게 된다. 그건 ★요구 밖이다.
   *     ⇒ 그 ★현재 꼴(「0 이면 사라진다」)을 ★그대로 두고, ★부르는 쪽이 ★명시할 때만 남긴다.
   *   ★쓰는 자리 = ★«머리 통계 넷»(섹션·전체 블록·텍스트·이미지) 중 ★점프가 붙는 ★둘.
   *     그 넷은 ★한 묶음이라 ★둘만 0 에서 사라지면 ★묶음의 꼴이 ★갈린다(지디 판정의 본체).
   *   ⛔`always` 일 때 ★점프를 붙이지 마라 — ★갈 곳이 0 인데 손 모양이 뜨면 ★거짓 약속이다.
   *     (tests/unit/inspector-t17.test.mjs 가 그 둘을 따로 잰다) */
  const statRow = (key, label, list, { always = false } = {}) => {
    /* ★여기가 「개수 = 갈 곳」의 «보장»이다 — 어떤 목록이 들어와도 같은 술어로 한 번 거른 뒤
       그 «걸러진 것»을 세고, 그 «같은 배열»을 점프 대상으로 넘긴다. 둘이 갈라질 수가 없다.
       ★always 갈래도 그 보장을 깨지 않는다 — ★0 이면 `_jumpTargets` 에 ⛔아무것도 안 넣는다. */
    list = (list || []).filter(isJumpTarget);
    if (!list.length) {
      if (!always) return '';
      return `<div class="insp-stat-row" data-stat="${key}">`   /* FIND-BY-TEXT N1: 0 줄도 key 표지(라벨 글로 찾지 않게) */
           + `<span class="insp-stat-label">${label}</span>`
           + `<span class="insp-stat-value">0</span></div>`;
    }
    _jumpTargets[key] = list;
    return `<div class="insp-stat-row insp-jump" data-jump="${key}" title="클릭하면 사용된 곳으로 이동 (${list.length}개)">`
         + `<span class="insp-stat-label">${label}</span>`
         + `<span class="insp-stat-value" data-jump-value="${key}">${list.length}</span></div>`;
  };

  /* ★«비우기» 줄(T4-ASSETCLEAR 2026-10-22 · 현빈 확정 ⒜ «이미지만 비움 · 블록 유지») — «이미지» 줄 «바로 밑»에 붙는 단추 한 줄.
   *   ★쓰는 자리 = «이미지» 줄 «하나». ⛔«텍스트» 줄엔 안 단다 — 아래 머리 넷 주석의 선례
   *     «★★「텍스트」는 ★지디가 넓힌 범위다 — ⛔현빈은 ★이미지만 말했다» 와 같은 범위다.
   *   ★왜 줄 «안»이 아니라 «밑»인가 — 머리 넷은 «같은 꼴»(자식 label+value)이어야 한다(tests/dom/inspector-t17 I5 · 지디 판정 ㉡).
   *     줄 안에 단추를 넣으면 «이미지» 줄만 자식이 셋이 된다. 그리고 statRow 서명을 닻으로 읽는 검사(inspector-t17 T1)가 있다
   *     ⇒ statRow 는 한 글자도 안 바꾸고, 그 줄이 «센 것»(_jumpTargets[key])을 이 줄이 읽는다.
   *   ★단추는 «비울 것이 1 이상»일 때만 — 0 이면 누를 것이 없는데 단추가 뜨면 거짓 약속이다(always 의 점프 규율과 같다).
   *   ★누르면 «같은 배열»을 넘긴다 ⇒ «센 것 = 비운 것»이 구조로 보장된다.
   *   ⛔css/editor-panels.css · css/panels/* 는 지디 파일이라 안 만진다 — 꼴은 인라인 최소. */
  const clearRow = (key) => {
    const n = (_jumpTargets[key] || []).filter(el => el.classList.contains('has-image')).length;
    if (!n) return '';
    return `<div class="insp-stat-action" data-insp-clear-for="${key}" style="display:flex;justify-content:flex-end;margin:-2px 0 4px">`
         + `<button type="button" class="insp-row-clear" data-insp-clear="${key}" title="블록은 그대로 두고 이미지만 비운다 · ⌘Z로 되돌리기"`
         + ` style="padding:0 8px;font-size:11px;line-height:18px;cursor:pointer">이미지 ${n}개 비우기</button></div>`;
  };

  // 텍스트 variant 카운트
  const variantCount = { heading: 0, subheading: 0, body: 0, caption: 0, label: 0 };
  textBlocks.forEach(tb => {
    const v = tb.dataset.type;
    if (v in variantCount) variantCount[v]++;
  });

  // ── 컬러 수집 ──
  function normalizeColor(raw) {
    if (!raw) return null;
    raw = raw.trim();
    if (!raw || raw === 'transparent' || raw === 'rgba(0, 0, 0, 0)') return null;
    if (/^#[0-9a-f]{6}$/i.test(raw)) return raw.toLowerCase();
    if (/^rgb/.test(raw)) {
      const m = raw.match(/\d+/g);
      if (!m || m.length < 3) return null;
      return '#' + m.slice(0, 3).map(n => parseInt(n).toString(16).padStart(2, '0')).join('');
    }
    return null;
  }

  /* ★[색 사용처] Set 이 아니라 Map(색 → 요소들)으로 모은다(현빈 2026-08-28).
   *   Set 이라 «몇 번 쓰였는지»도 «어디서 쓰였는지»도 알 수 없었다.
   *   순회는 어차피 요소 단위로 돌고 있어서 «담아두기»만 하면 된다.
   * ★개수의 정의 = 「그 색을 쓰는 «요소» 수」. 이동 대상 수와 «같은 수»여야 한다 —
   *   3이라 써놓고 두 번만 이동하면 그게 더 헷갈린다. 한 요소가 글자색·배경색 둘 다
   *   같은 색이어도 1로 센다(Set 으로 요소를 담으므로 자연히 그렇게 된다). */
  const colorMap = new Map();
  const addColor = (hex, el) => {
    if (!hex) return;
    if (!colorMap.has(hex)) colorMap.set(hex, new Set());
    if (el) colorMap.get(hex).add(el);
  };
  const colorSet = { add: (hex) => addColor(hex, null) };   // 아래 기존 호출 호환

  sections.forEach(sec => {
    // 섹션 배경색
    const bgRaw = sec.style.backgroundColor || sec.style.background;
    const bgHex = normalizeColor(bgRaw);
    addColor(bgHex, sec);

    // 텍스트 블록 색상
    sec.querySelectorAll('.text-block').forEach(tb => {
      const contentEl = tb.querySelector('[contenteditable]') || tb.querySelector('.tb-label') || tb.querySelector('div');
      if (!contentEl) return;

      // 인라인 색상 우선
      if (contentEl.style.color) {
        addColor(normalizeColor(contentEl.style.color), tb);
      } else {
        addColor(normalizeColor(window.getComputedStyle(contentEl).color), tb);
      }

      // 라벨 박스 배경색
      const labelEl = tb.querySelector('.tb-label');
      if (labelEl) {
        const lbg = labelEl.style.backgroundColor
          ? normalizeColor(labelEl.style.backgroundColor)
          : normalizeColor(window.getComputedStyle(labelEl).backgroundColor);
        addColor(lbg, tb);
      }
    });
  });

  /* 많이 쓰인 색부터 — 팔레트에서 «주조색»이 위에 오는 게 읽기 쉽다.
     ★셋 중 세 번째 자리 — 여기서도 같은 isJumpTarget 으로 거른다. 그리고 «갈 곳이 하나도 없는 색»은
       팔레트에서 뺀다: 숨은 시안에만 있던 색이 「19색」에 끼어 있으면 못 가는 칩이 하나 생긴다. */
  const colorEntries = [...colorMap.entries()]
    .map(([hex, els]) => [hex, [...els].filter(isJumpTarget)])
    .filter(([, els]) => els.length)
    .sort((a, b) => b[1].length - a[1].length);
  const colors = colorEntries.map(([hex]) => hex);
  const colorEls = new Map(colorEntries);

  // ── HTML 렌더링 ──
  const variantLabels = {
    heading: 'Heading', subheading: 'Subheading',
    body: 'Body', caption: 'Caption', label: 'Label'
  };

  const variantRows = Object.entries(variantCount)
    .filter(([, n]) => n > 0)
    .map(([k]) => statRow('v:' + k, variantLabels[k],
      textBlocks.filter(tb => tb.dataset.type === k))).join('');

  const extraBlockRows = [
    statRow('gapBlocks', 'Gap', gapBlocks),
    statRow('iconBlocks', 'Icon Circle', iconBlocks),
    statRow('tableBlocks', 'Table', tableBlocks),
    statRow('graphBlocks', 'Graph', graphBlocks),
    statRow('dividerBlocks', 'Divider', dividerBlocks),
    statRow('labelGroupBlocks', 'Tags', labelGroupBlocks),
    statRow('iconTextBlocks', 'Icon Text', iconTextBlocks),
    statRow('stepBlocks', 'Step', stepBlocks),
    /* ★표시명은 «Card» 다 — 추가 메뉴(index.html)도, 레이어 패널(layer-panel-items.js
       labels.canvas)도 Card 인데 여기만 'Canvas' 라 어긋나 있었다.
       「캔버스」는 에디터의 «작업 화면»(#canvas)을 가리키는 말로 남겨 둔다 —
       한 낱말이 두 가지를 가리키면 대화가 매번 갈린다.
       클래스명 canvas-block / id cvb_ 는 «내부 이름»이라 그대로 둔다.
       저장된 모든 프로젝트 HTML 에 박혀 있어서 바꾸면 기존 파일이 전부 깨진다. */
    statRow('canvasBlocks', 'Card', canvasBlocks),
    statRow('shapeBlocks', 'Shape', shapeBlocks),
    // 0개면 «안 그린다» — 다른 줄과 같은 규율(없는 걸 0 으로 늘어놓지 않는다)
    statRow('logoBlocks', 'Logo', logoBlocks),
  ].join('');

  /* ★칩에 «사용 횟수»를 얹고, 누르면 그 색을 쓰는 곳으로 순차 이동한다.
   *   숫자를 hex 옆에 «따로 한 줄»로 두면 19색에서 칩이 세로로 길어진다 —
   *   스와치 «위»에 작은 배지로 얹어 세로 높이를 안 늘린다. */
  const colorSwatches = colors.length
    ? colors.map(hex => {
        const els = colorEls.get(hex) || [];
        const key = 'c:' + hex;
        if (els.length) _jumpTargets[key] = els;
        return `
        <div class="insp-color-item${els.length ? ' insp-jump' : ''}"${els.length ? ` data-jump="${key}"` : ''}
             title="${hex}${els.length ? ` — ${els.length}곳에서 사용 (클릭하면 이동)` : ''}">
          <div class="insp-color-swatch" style="background:${hex}">${
            els.length ? `<span class="insp-color-count" data-jump-value="${key}">${els.length}</span>` : ''
          }</div>
          <span class="insp-color-hex">${hex}</span>
        </div>`;
      }).join('')
    : '<span class="insp-empty">색상 없음</span>';

  const totalBlocks = textBlocks.length + assetBlocks.length + gapBlocks.length + iconBlocks.length + tableBlocks.length + graphBlocks.length + dividerBlocks.length + labelGroupBlocks.length + iconTextBlocks.length + stepBlocks.length + canvasBlocks.length + shapeBlocks.length;

  panel.innerHTML = `
    <div class="insp-section">
      <div class="insp-section-title">개요</div>
      <div class="insp-stat-row">
        <span class="insp-stat-label">섹션</span>
        <span class="insp-stat-value">${sections.length}</span>
      </div>
      <div class="insp-stat-row">
        <span class="insp-stat-label">전체 블록</span>
        <span class="insp-stat-value">${totalBlocks}</span>
      </div>
      <!-- ★T17(현빈 2026-10-07 「★인스펙터에 갭은 … 순차 이동이 되는데 ★이미지는 ★안되네? ★되게 해줘」)
           ★«새로 만든 것이 아니라 ★있는 걸 부른다» — 이 둘만 ★손으로 쓴 줄이어서 점프가 빠져 있었다.
           ★statRow 가 「★셀 것 = 갈 곳」을 ★구조로 보장한다(그 함수 주석) ⇒ 「2/36」 같은 거짓 표시가 불가능하다.
           ★always:true — 0 이어도 줄을 남긴다(머리 통계 넷의 꼴을 지킨다 · 지디 판정 ㉡).
           ★★「텍스트」는 ★지디가 넓힌 범위다 — ⛔현빈은 ★이미지만 말했다(:420·:424 가 나란히 빠져 있어 비용이 같다).
           ★실측(현빈 proj_1791204636612): .asset-block 36/36 · .text-block 136/136 이 ★id 를 갖는다
             ⇒ 「고르기」(selectBlock)까지 ★된다. 점프 자체는 ★요소로 하므로 id 와 무관하다(jumpToElement). -->
      ${statRow('textBlocks', '텍스트', textBlocks, { always: true })}
      ${statRow('assetBlocks', '이미지', assetBlocks, { always: true })}
      ${clearRow('assetBlocks')}
      ${extraBlockRows}
    </div>

    ${renderPrepImagesSection(window.getSelectedSection?.())}

    <div class="insp-section">
      <div class="insp-section-title">텍스트 구성</div>
      ${variantRows || '<span class="insp-empty">텍스트 블록 없음</span>'}
    </div>

    <div class="insp-section">
      <div class="insp-section-title">
        컬러 팔레트
        <span class="insp-badge">${colors.length}색</span>
      </div>
      <div class="insp-color-grid">
        ${colorSwatches}
      </div>
    </div>
  `;
}

window.renderInspectorPanel = renderInspectorPanel;
