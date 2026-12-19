import { BLOCK_BIND_SEL } from './block-bind-kinds.js';   // 0.9.6 — A/B 사본 bindBlock 종류의 정본
/* ═══════════════════════════════════
   A/B VARIATION
═══════════════════════════════════ */
const VARIATION_LABELS = ['A', 'B', 'C', 'D', 'E'];
/* 123 ② 섹션 툴바 한 세트 — A/B 단추도 이웃과 같은 선 SVG. 만들기 = 겹친 두 장 · 바꾸기 = 맞바꿈 화살표 + 다음 안 글자(그 글자가 «어느 안으로»의 정보라 남긴다) */
const _AB_MAKE_SVG = '<svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle"><rect x="1.5" y="1.5" width="6" height="6" rx="1"/><path d="M9.5 4.5v5a1 1 0 0 1-1 1h-5"/></svg>';
const _AB_SWAP_SVG = '<svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle"><path d="M2 4h7.5M7.5 2l2 2-2 2M10 8H2.5M4.5 6l-2 2 2 2"/></svg>';

function _addVariationBadge(sec) {
  sec.querySelector('.variation-badge')?.remove();
  const v = sec.dataset.variation;
  if (!v) return;
  const badge = document.createElement('div');
  badge.className = `variation-badge variation-badge-${v.toLowerCase()}`;
  badge.textContent = v;
  badge.title = `${v}안 — 클릭하여 다음 안으로 전환`;
  badge.addEventListener('click', e => { e.stopPropagation(); toggleVariation(sec); });
  sec.appendChild(badge);
}

/* ★A/B 단추의 자리 — «아무도 주장하지 않는» 칸에 둔다 (T-140, 2026-09-22)
 * ──────────────────────────────────────────────────────────────────────
 * 툴바에는 «자리를 주장하는» 주입기가 셋 있고, 셋 다 «불릴 때마다 옮긴다»:
 *     📝 memo      js/section-memo.js:194        → 항상 «첫 자식»
 *     🔒 protected js/section-protection.js:214  → 항상 «memo 바로 다음»
 *     ✨ ai-fill   js/ai-section-fill.js:938     → 항상 «맨 뒤»(자체 옵저버가 되민다)
 * ⇒ 비어 있는 칸은 «✨ 바로 앞» 하나뿐이다. ab 를 거기 둔다.
 *
 * ★왜 이렇게까지 하나 — 갓 만든 섹션과 rebindAll 을 지난 섹션의 «차례»가 다르면,
 *   그 한 번의 뒤집힘이 직렬화를 바꾸고(길이는 같고 순서만 다르다) restoreSnapshot 이
 *   rebindAll 을 부르므로 «첫 ⌘Z»가 그걸 일으킨다 ⇒ 다음 드래그에 «빈 ⌘Z 칸» 하나(T-136).
 *
 * ⛔★내가 두 번 틀린 자리다 — 적어 둔다:
 *   ⑴ 처음엔 «맨 앞»에 뒀다(옛 코드 그대로) → memo 가 되찾아 뒤집혔다. 그게 이 병이다.
 *   ⑵ 다음엔 «memo 다음»에 뒀다 → 🔒 자리였다. 이 파일의 검사 T3 가 잡았다.
 *   ⑶ 다음엔 «맨 뒤»에 뒀다 → ✨ 자리였다. **검사는 초록이었고 실앱 측정이 잡았다**
 *      (하네스에 ✨ 주입기가 없었다). 지금 안 흔들린 건 ✨ 가 나중에 돌아 밀어낸 «우연»이다.
 *   ⇒ ★«다툼을 없앴나»를 물을 땐 «자리를 주장하는 것이 몇이나 되는지»부터 세라. */
function _placeAbBtn(toolbar, abBtn) {
  /* ★«다른 단추의 지금 자리»에 기대지 않는다 — 셋의 «규칙»에 기댄다.
     memo=첫 요소 · 🔒=memo 다음 · ✨=맨 뒤 ⇒ ab 의 칸은 «🔒(없으면 memo) 다음»이다.
     ⛔앞 판은 「✨ 바로 앞」이었는데, 그건 «✨ 가 이미 맨 뒤에 있다»를 전제한다.
       ★실측(2026-09-22, 9626): 갓 만든 섹션의 «동기 시점»엔 툴바가 [AI, MEMO] 라
       ✨ 가 아직 «공장 자리(맨 앞)»다 ⇒ 「✨ 바로 앞」이 하필 «맨 앞» = memo 칸이 되고,
       ✨ 가 저를 뒤로 되민 뒤 첫 rebindAll 에서 memo 가 자리를 되찾아 «한 번 뒤집힌다».
       ⇒ 자리를 셋으로 «센» 것은 맞았고, 그 셋이 «언제» 자리를 잡는지를 안 셌다. */
  const memo = toolbar.querySelector(':scope > .st-memo-btn');
  const lock = toolbar.querySelector(':scope > .st-protected-btn');
  const anchor = lock || memo;
  const target = anchor ? anchor.nextElementSibling : toolbar.firstElementChild;
  if (target !== abBtn) toolbar.insertBefore(abBtn, target);
}

function bindVariationToolbarBtn(sec) {
  const toolbar = sec.querySelector('.section-toolbar');
  if (!toolbar) return;
  if (sec.dataset.variationGroup) _addVariationBadge(sec);
  let abBtn = toolbar.querySelector('.st-ab-btn');
  if (sec.dataset.variationGroup) {
    if (!abBtn) {
      abBtn = document.createElement('button');
      abBtn.className = 'st-btn st-ab-btn';
      toolbar.appendChild(abBtn);
    }
    _placeAbBtn(toolbar, abBtn);   // ★«만들 때만»이 아니라 «부를 때마다» — 위 머리말
    const groupId = sec.dataset.variationGroup;
    const all = [...document.querySelectorAll(`.section-block[data-variation-group="${groupId}"]`)];
    const v = sec.dataset.variation || 'A';
    const idx = VARIATION_LABELS.indexOf(v);
    const nextV = VARIATION_LABELS[(idx + 1) % all.length];
    /* 꼴이 같으면 안 쓴다(보호 단추와 같은 까닭 · frame-paste-target-c1 ㉡㉡㉢㉤) — 다음 안 글자 + 맞바꿈 화살표 path */
    if (abBtn.textContent.trim() !== nextV || !abBtn.querySelector('svg path[d^="M2 4h7.5"]')) abBtn.innerHTML = `${_AB_SWAP_SVG} ${nextV}`;
    abBtn.title = `${nextV}안으로 전환`;
    abBtn.onclick = e => { e.stopPropagation(); toggleVariation(sec); };
  } else {
    if (!abBtn) {
      abBtn = document.createElement('button');
      abBtn.className = 'st-btn st-ab-btn';
      abBtn.title = 'A/B 베리에이션 생성';
      toolbar.appendChild(abBtn);
    }
    if (!abBtn.querySelector('svg') || abBtn.textContent.trim()) abBtn.innerHTML = _AB_MAKE_SVG;   // 옛 저장본의 «A/B»·«▷ X» 글자도 이 꼴로
    _placeAbBtn(toolbar, abBtn);   // ★«만들 때만»이 아니라 «부를 때마다» — 위 머리말
    abBtn.onclick = e => { e.stopPropagation(); createVariation(sec); };
  }
}

/* ★0.9.6(2026-10-06 lane-drag · 지디 미리 승인) — A/B 사본을 «살린다».
   옛 판은 cloneNode 뒤 bindBlock 을 손 명부 14 종에만 걸고 프레임엔 bindFrameDropZone 을 «한 번도» 안 걸었다.
   실앱 ㉠(A/B 버튼 → ▷B 진짜 클릭): B 사본의 도형 · 자유 프레임 · 오버레이 그룹이 셋 다 안 묶여 클릭해도 안 골라지고 그룹 끌기 0px.
   ⇒ rebindAll · 섹션 템플릿 넣기와 같은 꼴: 정본 명부(js/block-bind-kinds.js)로 bindBlock + 프레임 전부 bindFrameDropZone.
   제 바인더를 쓰는 종류(gradient · sticker · annotation)는 명부 밖 — 아래에서 제 바인더로 따로 묶는다. */
function _bindVariantClone(clone) {
  clone.querySelectorAll(BLOCK_BIND_SEL).forEach(b => window.bindBlock && window.bindBlock(b));
  clone.querySelectorAll('.frame-block').forEach(ss => window.bindFrameDropZone?.(ss));
  /* ★(2026-10-06 · 태양 ⑴ 이번 판) 제 바인더 셋 — 섹션 템플릿 넣기(18285a47)와 같은 줄. 실앱 ㉠: B 사본의 셋이 안 묶여 클릭하면 섹션만 골라졌다. */
  clone.querySelectorAll('.gradient-block').forEach(b => window.bindGradientSelect?.(b));
  /* ★CLONE-RERENDER-01 — 다시 그리기는 한 벌(js/io/save-load.js RERENDER_KINDS · window.rerenderTree)로 한다.
     예전엔 여기서 스티커만 그렸다 → radial 칸 누르기 · zoom 끌기 · modal 아이콘 · chat/canvas/banner02/step/comparison 편집이
     B 사본에서 죽었다(실측 핀 002d9725). 스티커도 이 한 벌이 그린다(그림 안 id 를 제 블럭 id 로 다시 짓는다 — 로드와 같은 길).
     ⛔창구가 없으면 ?. 로 건너뛰지 않고 던진다 — «안 그림»이 조용히 숨지 않게. ⛔여기 render 줄을 따로 적지 마라(두 번 그려진다). */
  if (typeof window.rerenderTree !== 'function') throw new Error('[CLONE-RERENDER-01] window.rerenderTree 가 없다 — js/io/save-load.js 가 안 실렸다');
  window.rerenderTree(clone);
  clone.querySelectorAll('.sticker-block').forEach(b => window.bindStickerSelect?.(b));
  clone.querySelectorAll('.annotation-block').forEach(b => window.bindAnnotationSelect?.(b));
}

function createVariation(sec) {
  if (sec.dataset.variationGroup) return;
  window.pushHistory('A/B 베리에이션 생성');   // ★머리에서 «변경 전»을 민다 — 아래 GAP 주석 참조
  let _spl = null;
  const groupId = 'vg_' + Math.random().toString(36).slice(2, 8);
  sec.dataset.variationGroup = groupId;
  sec.dataset.variation = 'A';
  sec.dataset.variationActive = '1';
  bindVariationToolbarBtn(sec);
  const clone = sec.cloneNode(true);
  // 편집 전용 임시 DOM 은 복제하지 않는다 — 사본에 클릭을 막는 투명 오버레이가 영구히 남는다
  clone.querySelectorAll('.sec-bg-proxy, .img-edit-hint, .img-boundary').forEach(el => el.remove());
  clone.classList.remove('sec-bg-editing');
  window.runtimeMarkers?.stripTree?.(clone, new Set(['selected', 'multi-selected', 'gd-tg-host']));   // P1.5 ❶ 리뷰(261125) — 날 cloneNode 가 지나감 표식·gd-has-sel 을 사본에 영구히 실었다 · 고름은 종전대로 둔다(뒤 손이 정함)
  clone.id = window.genId ? window.genId('sec') : 'sec_' + Math.random().toString(36).slice(2, 9);
  const _zl = window.OverlayFloat?.holdLayerAnchors?.(clone);   // 371 리뷰 r2 N2 — 닻 id 옛→새
  clone.querySelectorAll('[id]').forEach(el => {
    const prefix = el.id.split('_')[0];
    el.id = prefix + '_' + Math.random().toString(36).slice(2, 9);
  });
  _zl?.();
  clone.dataset.variation = 'B';
  clone.dataset.variationActive = '0';
/* [#16-DUP / BL-SPL-03] 링크된 섹션의 사본에는 «스크래치 사본»을 딸려 보낸다.
   안 그러면 한 이미지를 두 섹션이 쥐어 링크체인이 2개가 된다(SPLink 의 「이미지당 1섹션」 규약 위반).
   ★★반드시 여기 — clone 이 아직 «분리 상태»일 때. DOM 에 «넣은 뒤» 부르면 SPLink.sectionIdOf 가
     «사본 자신»을 찾아 복제를 건너뛴다. ⛔아래로 내리지 마라.
   ⛔인자는 clone «그대로» — clone.cloneNode(true) 를 넘기면 새 토큰이 «버려질 객체»에 적혀
     고치기 «전»보다 나빠진다(붙여넣기에서 실측된 변이A).
   ⛔비동기로 감싸지 마라(queueMicrotask/setTimeout/rAF) — 텍스트 순서는 그대로인데 실행만
     삽입 뒤로 밀린다(실측된 변이B). 지키는 검사: tests/unit/scratch-paste-dup.test.js T-U2-*. */
  _spl = window.SPLink?.rewireClonedSection?.(clone) || null;
  sec.after(clone);
  clone.addEventListener('click', e => { e.stopPropagation(); window.selectSectionWithModifier(clone, e); });
  window.bindSectionDelete(clone);
  window.bindSectionOrder(clone);
  if (window.bindSectionDrag) window.bindSectionDrag(clone);
  if (window.bindSectionDropZone) window.bindSectionDropZone(clone);
  _bindVariantClone(clone);   // ★0.9.6(lane-drag) — 손 명부 14 종 → 정본 명부 + 프레임
  bindVariationToolbarBtn(clone);
  /* T906-AB-BUTTON-LABEL-AFTER-REDO-01 — 위 sec 묶기는 그룹이 «하나»일 때라 (0+1)%1 = «▷ A» 로 남았다 ⇒ 둘이 된 뒤 다시(addVariation·toggle 처럼).
     안 하면 만든 직후 A 단추만 틀리고 ⌘Z·⌘⇧Z(rebindAll)가 «▷ B» 로 고쳐 그 차이가 redo 빨강 56칸으로 보였다. */
  bindVariationToolbarBtn(sec);
  if (window.buildLayerPanel) window.buildLayerPanel();
  /* ⛔[#16-DUP] 스크래치 사본의 undo 는 «안 배선했다» — 배선하려다 실물에서 깨뜨렸다(2026-09-09 실측).
     시도: 붙여넣기처럼 pushHistory 를 «꼬리»로 옮기고 _spl.sideEffects 를 실었다.
       근거는 맞았다 — sideEffects 는 «떠나는 스냅»에서 읽히므로(history.js undo:leavingSnap)
       머리에서 밀면 그 항목은 «변경 전» 상태라 onUndo 가 영영 안 탄다.
     ★그런데 실물에서 undo 가 «섹션을 둘 다» 지웠다(실측: 섹션 1 → A/B → 2 → undo → ★0).
       꼬리에서 밀면 tip 의 canvas 가 그 항목과 «같아» ensureHistoryCheckpoint 가 아무것도 안 쌓고,
       undo 가 「그 앞 항목」(= 섹션이 생기기도 «전»)으로 한 번에 건너뛴다.
       ⇒ 머리 push 는 앞 항목이 없어도 스스로 성립한다. 그게 더 튼튼하다.
     ⚠️회귀 1947건이 «전부 초록»인 채로 이 일이 났다 — 검사는 「문장이 어디 있나」만 봤다.
   ⇒ 그래서 머리 push 를 «되돌렸다». 남는 값: A/B 를 undo 하면 스크래치 사본 한 장이
     주인 없이 패널에 남는다(데이터 손실 아님 · 사용자가 지울 수 있음).
   ⇒ 제대로 고치려면 ensureHistoryCheckpoint 가 «대기 중인 sideEffects»를 실을 수 있어야 한다
     (지금은 sideEffects 를 아예 안 넣는다 — js/history.js). 그건 undo/redo 전체를 건드리므로
     별건 게이트다. 티켓 = tests/unit/scratch-paste-dup.test.js 의 BL-SPL-04.
   ⛔여기서 pushHistory 를 꼬리로 다시 옮기지 마라 — 위 실측이 그 답이다.
   ★[T-131 · 2026-09-21] 위 실측의 «전제»가 바뀌었다 — 재측정 대상이다(이번 패치는 안 쟀다).
     2026-09-09 사고의 기전은 「꼬리 push 뒤 tip==그 항목이라 ensureHistoryCheckpoint 가
     아무것도 안 쌓고 undo 가 «앞 항목»으로 건너뛴다」였는데, 그 «앞 항목»이 «섹션이 생기기도 전»이었던
     이유는 addSection(push-before)이 «결과 상태»를 한 번도 안 찍었기 때문이다.
     js/insert-history.js 가 이제 addSection 뒤에 «끝 표본»을 남기므로 그 앞 항목이 «섹션 1개»다.
     ⛔그래도 이번 패치에서 여긴 «안 건드린다» — 여기엔 별건(스크래치 사본 sideEffects,
       BL-SPL-04)이 얹혀 있고 위 금지가 살아 있다. 재측정 없이 옮기면 같은 사고를 다시 낸다.
     ⇒ 이번 패치가 저 사고를 «되살리지 않는다»는 것은 행동 회귀로 잰다
       (tests/dom/insert-seam-undo.dom.spec.js M1·M2·M8 — 삽입 뒤 ⌘Z 횟수가 안 는다). */
  /* [#16-DUP] _installFollow 의 MutationObserver 는 #canvas-scaler 를 childList «만»(subtree 아님)
     보므로 #canvas 안에 섹션이 들어와도 안 터진다 ⇒ 사본을 넣은 뒤 한 번 직접 다시 그린다. */
  window.__spLinkRerender?.();
}

function toggleVariation(sec) {
  const groupId = sec.dataset.variationGroup;
  if (!groupId) return;
  const all = [...document.querySelectorAll(`.section-block[data-variation-group="${groupId}"]`)]
    .sort((a, b) => VARIATION_LABELS.indexOf(a.dataset.variation) - VARIATION_LABELS.indexOf(b.dataset.variation));
  const activeIdx = all.findIndex(s => s.dataset.variationActive === '1');
  if (activeIdx === -1) return;
  const nextIdx = (activeIdx + 1) % all.length;
  all.forEach((s, i) => { s.dataset.variationActive = i === nextIdx ? '1' : '0'; });
  all.forEach(s => bindVariationToolbarBtn(s));
  if (window.buildLayerPanel) window.buildLayerPanel();
  window.selectSection(all[nextIdx]);
  window.liftTextFramesIn?.(all[nextIdx]);   // ★111 미카사 27판 — 새로 보인 안의 잘린 옛 글 프레임을 이 걸음 칸에 같이(옛: 다음 프레임 관찰자 올림이 이력 밖 → ⌘Z = 보이는 채 잘림)
  window.pushHistory('베리에이션 전환');
}

function addVariation(sec) {
  const groupId = sec.dataset.variationGroup;
  if (!groupId) return;
  const all = [...document.querySelectorAll(`.section-block[data-variation-group="${groupId}"]`)];
  if (all.length >= VARIATION_LABELS.length) return;
  window.pushHistory(`${VARIATION_LABELS[all.length]}안 추가`);   // ★머리 — 아래 GAP 주석 참조
  let _spl = null;
  const nextLabel = VARIATION_LABELS[all.length];
  const active = all.find(s => s.dataset.variationActive === '1') || all[0];
  const clone = active.cloneNode(true);
  // 편집 전용 임시 DOM 은 복제하지 않는다 — 사본에 클릭을 막는 투명 오버레이가 영구히 남는다
  clone.querySelectorAll('.sec-bg-proxy, .img-edit-hint, .img-boundary').forEach(el => el.remove());
  clone.classList.remove('sec-bg-editing');
  window.runtimeMarkers?.stripTree?.(clone, new Set(['selected', 'multi-selected', 'gd-tg-host']));   // P1.5 ❶ 리뷰(261125) — 날 cloneNode 가 지나감 표식·gd-has-sel 을 사본에 영구히 실었다 · 고름은 종전대로 둔다(뒤 손이 정함)
  clone.id = window.genId ? window.genId('sec') : 'sec_' + Math.random().toString(36).slice(2, 9);
  const _zl = window.OverlayFloat?.holdLayerAnchors?.(clone);   // 371 리뷰 r2 N2 — 닻 id 옛→새
  clone.querySelectorAll('[id]').forEach(el => {
    const prefix = el.id.split('_')[0];
    el.id = prefix + '_' + Math.random().toString(36).slice(2, 9);
  });
  _zl?.();
  clone.dataset.variation = nextLabel;
  clone.dataset.variationActive = '0';
/* [#16-DUP / BL-SPL-03] 링크된 섹션의 사본에는 «스크래치 사본»을 딸려 보낸다.
   안 그러면 한 이미지를 두 섹션이 쥐어 링크체인이 2개가 된다(SPLink 의 「이미지당 1섹션」 규약 위반).
   ★★반드시 여기 — clone 이 아직 «분리 상태»일 때. DOM 에 «넣은 뒤» 부르면 SPLink.sectionIdOf 가
     «사본 자신»을 찾아 복제를 건너뛴다. ⛔아래로 내리지 마라.
   ⛔인자는 clone «그대로» — clone.cloneNode(true) 를 넘기면 새 토큰이 «버려질 객체»에 적혀
     고치기 «전»보다 나빠진다(붙여넣기에서 실측된 변이A).
   ⛔비동기로 감싸지 마라(queueMicrotask/setTimeout/rAF) — 텍스트 순서는 그대로인데 실행만
     삽입 뒤로 밀린다(실측된 변이B). 지키는 검사: tests/unit/scratch-paste-dup.test.js T-U2-*. */
  _spl = window.SPLink?.rewireClonedSection?.(clone) || null;
  all[all.length - 1].after(clone);
  clone.addEventListener('click', e => { e.stopPropagation(); window.selectSectionWithModifier(clone, e); });
  window.bindSectionDelete(clone);
  window.bindSectionOrder(clone);
  if (window.bindSectionDrag) window.bindSectionDrag(clone);
  if (window.bindSectionDropZone) window.bindSectionDropZone(clone);
  _bindVariantClone(clone);   // ★0.9.6(lane-drag) — 손 명부 14 종 → 정본 명부 + 프레임
  bindVariationToolbarBtn(clone);
  all.forEach(s => bindVariationToolbarBtn(s));
  if (window.buildLayerPanel) window.buildLayerPanel();
  /* ⛔[#16-DUP] 스크래치 사본의 undo 는 «안 배선했다» — 배선하려다 실물에서 깨뜨렸다(2026-09-09 실측).
     시도: 붙여넣기처럼 pushHistory 를 «꼬리»로 옮기고 _spl.sideEffects 를 실었다.
       근거는 맞았다 — sideEffects 는 «떠나는 스냅»에서 읽히므로(history.js undo:leavingSnap)
       머리에서 밀면 그 항목은 «변경 전» 상태라 onUndo 가 영영 안 탄다.
     ★그런데 실물에서 undo 가 «섹션을 둘 다» 지웠다(실측: 섹션 1 → A/B → 2 → undo → ★0).
       꼬리에서 밀면 tip 의 canvas 가 그 항목과 «같아» ensureHistoryCheckpoint 가 아무것도 안 쌓고,
       undo 가 「그 앞 항목」(= 섹션이 생기기도 «전»)으로 한 번에 건너뛴다.
       ⇒ 머리 push 는 앞 항목이 없어도 스스로 성립한다. 그게 더 튼튼하다.
     ⚠️회귀 1947건이 «전부 초록»인 채로 이 일이 났다 — 검사는 「문장이 어디 있나」만 봤다.
   ⇒ 그래서 머리 push 를 «되돌렸다». 남는 값: A/B 를 undo 하면 스크래치 사본 한 장이
     주인 없이 패널에 남는다(데이터 손실 아님 · 사용자가 지울 수 있음).
   ⇒ 제대로 고치려면 ensureHistoryCheckpoint 가 «대기 중인 sideEffects»를 실을 수 있어야 한다
     (지금은 sideEffects 를 아예 안 넣는다 — js/history.js). 그건 undo/redo 전체를 건드리므로
     별건 게이트다. 티켓 = tests/unit/scratch-paste-dup.test.js 의 BL-SPL-04.
   ⛔여기서 pushHistory 를 꼬리로 다시 옮기지 마라 — 위 실측이 그 답이다.
   ★[T-131 · 2026-09-21] 위 실측의 «전제»가 바뀌었다 — 재측정 대상이다(이번 패치는 안 쟀다).
     2026-09-09 사고의 기전은 「꼬리 push 뒤 tip==그 항목이라 ensureHistoryCheckpoint 가
     아무것도 안 쌓고 undo 가 «앞 항목»으로 건너뛴다」였는데, 그 «앞 항목»이 «섹션이 생기기도 전»이었던
     이유는 addSection(push-before)이 «결과 상태»를 한 번도 안 찍었기 때문이다.
     js/insert-history.js 가 이제 addSection 뒤에 «끝 표본»을 남기므로 그 앞 항목이 «섹션 1개»다.
     ⛔그래도 이번 패치에서 여긴 «안 건드린다» — 여기엔 별건(스크래치 사본 sideEffects,
       BL-SPL-04)이 얹혀 있고 위 금지가 살아 있다. 재측정 없이 옮기면 같은 사고를 다시 낸다.
     ⇒ 이번 패치가 저 사고를 «되살리지 않는다»는 것은 행동 회귀로 잰다
       (tests/dom/insert-seam-undo.dom.spec.js M1·M2·M8 — 삽입 뒤 ⌘Z 횟수가 안 는다). */
  /* [#16-DUP] _installFollow 의 MutationObserver 는 #canvas-scaler 를 childList «만»(subtree 아님)
     보므로 #canvas 안에 섹션이 들어와도 안 터진다 ⇒ 사본을 넣은 뒤 한 번 직접 다시 그린다. */
  window.__spLinkRerender?.();
}

function resolveVariation(sec) {
  const groupId = sec.dataset.variationGroup;
  if (!groupId) return;
  const all = [...document.querySelectorAll(`.section-block[data-variation-group="${groupId}"]`)];
  const active = all.find(s => s.dataset.variationActive === '1') || all[0];
  if (all.some(s => s !== active && window.isSectionProtected?.(s))) { window.showToast?.('🔒 보호된 섹션입니다 — 🔒 버튼으로 보호 해제 후 삭제하세요'); return; }   // 확정은 나머지를 지운다
  window.pushHistory('Variant 확정');
  all.forEach(s => { if (s !== active) s.remove(); });
  delete active.dataset.variationGroup;
  delete active.dataset.variation;
  delete active.dataset.variationActive;
  active.querySelector('.variation-badge')?.remove();
  active.querySelector('.st-ab-btn')?.remove();
  active.querySelector('.st-resolve-btn')?.remove();
  window.deselectAll?.();
  window.selectSection?.(active);
  if (window.buildLayerPanel) window.buildLayerPanel();
}

/* #386 — 제 섹션 콘텐츠가 도구줄 자리로 넘치면(IAL·자름 끔) 그 자리 클릭은 콘텐츠가 받음(Figma = 위 콘텐츠) · 도구줄 pointer-events 만 잠깐 끔(그림 무변) */
let _stYield = null;
document.addEventListener('mousemove', (e) => {
  if (_stYield) { _stYield.style.pointerEvents = ''; _stYield = null; }
  for (const tb of document.querySelectorAll('.section-block.selected > .section-toolbar')) {
    const r = tb.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) continue;
    const sec = tb.parentElement;
    const under = document.elementsFromPoint(e.clientX, e.clientY).find((el) => !tb.contains(el));
    if (under && sec.contains(under) && under.closest(window.SECTION_BLOCK_TYPE_SEL || '.text-block')) { tb.style.pointerEvents = 'none'; _stYield = tb; }
    return;
  }
}, true);

export { bindVariationToolbarBtn, createVariation, toggleVariation, addVariation, resolveVariation };

window.bindVariationToolbarBtn = bindVariationToolbarBtn;
window.createVariation         = createVariation;
window.toggleVariation         = toggleVariation;
window.addVariation            = addVariation;
window.resolveVariation        = resolveVariation;
