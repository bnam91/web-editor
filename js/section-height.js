/* ══════════════════════════════════════════════════════════════════════════
   section-height.js — 섹션 높이 ★표시의 단일 진실원 (현빈 2026-10-07 (다)·(라))
   ───────────────────────────────────────────────────────────────────────────
   (다) 섹션마다 «지금 몇 px 인가» → 캔버스 섹션 머리(.section-hitzone, 라벨 옆) ＋ 우측 패널 그 섹션 절
   (라) 모든 섹션 높이의 ★합계 → 우측 패널 ★맨 위(#rp-height-total)

   ★무슨 «자»로 재나 — `offsetHeight` ★하나뿐이다(measureSectionHeight).
     까닭은 ★추측이 아니라 «내보내기 자신이 그 자를 쓴다»는 사실이다:
       js/io/export-image.js:444  `const secH = clone.offsetHeight;`
                          :466  `outCanvas.height = Math.round(secH);`
     ⇒ 「내보내면 몇 px 인가」의 ★정의 자리가 offsetHeight 다. 현빈이 보고 싶은 수가 바로 그것이다.
   ⛔`getBoundingClientRect().height` 를 쓰면 안 된다 — 캔버스 배율(#canvas-scaler 의
     `transform: scale()`)이 ★곱해져 «조용히 틀린 수»가 보인다. 실측(2026-10-07 · 300px 섹션):
       배율  offsetHeight   rect.height
        40%      300            120
       100%      300            300
       200%      300            600
     ★offsetHeight 는 레이아웃 px 라 조상 transform 에 ★아예 안 속는다.
     (tests/dom/section-height-display.dom.spec.js H1 이 이 선택을 ★잠근다 — 40%·100%·200% 에서 같은 수.)
   ⚠️이 수는 «캔버스 폭에서의» 레이아웃 px 다. 내보내기 폭을 780 으로 줄이면 클론이 축소되어
     세로도 비율대로 따라간다(syncImageBoxesToCaptureWidth) ⇒ 그때 PNG 세로는 이 수와 다르다.
     ★기본 860 = 캔버스 폭이면 같다. 이것이 이 수의 «범위»다.

   ★(라)는 ★파생이다 — (다)가 쓰는 measureSectionHeight ★그 함수를 합계도 쓴다.
     ⛔섹션마다 따로 더하는 «둘째 명부»를 만들지 않는다. 공용 함수를 무력화하면 ★둘 다 빨강이다
     (같은 spec 의 P1 이 그 쌍을 잠근다).

   ★언제 다시 그리나 — «자리 열거»가 아니라 ★구조로 받는다(열거는 마지막 사고까지만 덮는다):
     ⒜ bindSectionHitzone 래퍼 — 섹션 삽입·템플릿·rebindAll(로드·undo/redo·협업)이 전부 이걸 지난다.
        (js/panels/template-system.js · js/scratchpad-link.js 가 이미 같은 수법을 쓴다 — 선례 둘.)
     ⒝ ResizeObserver(섹션마다) — 블록 추가·삭제·리사이즈·패딩·이미지 로드 ★무엇이든 높이가 바뀌면 온다.
     ⒞ MutationObserver(#canvas · childList · ★subtree 없음) — 섹션 추가·삭제·페이지 전환.
        ⛔subtree:true 로 두면 ★내 배지 삽입이 자신을 다시 부른다(무한). 섹션은 #canvas 의 ★직속 자식이다.
   ★배율 변경에는 다시 안 그린다 — offsetHeight 가 안 변하니 그릴 것이 없다. 그 «안 함»이 자의 증거다.

   ★이 배지는 «편집이 아니다»(저장에서 지워진다). 그래서 이 명부들에 이름이 올라가 있다(★자리는 앵커로 — 줄번호는 썩는다):
     ① js/io/editor-ui-roster.js NON_CONTENT_UI_SELECTOR — 로드 후 걷기 ＋ dirty 필터(save-load.js 가 읽는다 · 261023 잎 모듈로 옮김)
     ② js/io/section-serialize.js serializeCleanRoot    — 저장·히스토리·템플릿·협업 세척(①의 계약 짝)
     ③ js/market-merge.js      normSection              — 병합·버전 비교 키(js/version-diff.js 는 194 ④(261028) 뒤 이것에 위임 · 제 사본 없음)
     ＋ js/io/export-css-collect.js EDITOR_ONLY_SEL      — 단독 HTML 로 CSS 누수 금지
     ＋ js/io/capture-safety.js stripEditorOnlyForCapture — PNG·썸네일·단독 HTML 공용 겹(①을 읽고 ＋ 제 손 «편집 장식» 줄에도 이 배지 이름)
   ⚠️★히트존째 걷는 것은 ★단독 HTML(js/io/export-html.js exportHTMLFile 의 제 손 지우기)과 ★목업 찍기(capture-safety.js captureSectionImage)뿐이다.
     ★공용 겹(stripEditorOnlyForCapture)은 히트존을 ★안 걷는다 — 194 차이 표 R2 · 261029 앱 실측: 썸네일 클론에 빈 히트존 1(안의 라벨·이 배지는
     따로 걷힘 · 투명 · 클론 밖 y −65 ⇒ 그림엔 안 닿음) · PNG 길은 ★안 잼.
     ⛔옛 글 「PNG·단독 HTML 은 히트존째 걷으므로 따로 적을 것이 없다 — export-html.js:116 · capture-safety.js:515」는 ★틀렸다:
       그 판의 capture-safety.js:515 는 ★목업 찍기(captureSectionImage) 줄이었고 PNG·썸네일은 그 함수를 안 부른다. ★이 거짓이 R2 를 낳았다.
   ⌘C 글자는 ①에서 ★파생된다 — js/editor.js _internalClipboardTextOf 의 `_strip`.)

   ⛔배지를 `.section-label` ★안에 넣지 마라 — 그 textContent 는 ★섹션 «이름»이다(10 자리가 읽는다:
     branch-system.js ×4 · version-diff · market-merge · ai-section-fill · section-search · editor.js ×2 · main.js:5221).
     ★형제»로 둔다(기존 `.section-tags` 와 같은 자리·같은 꼴).

   이 파일은 plain global script (ES module X) — 의존성 없음. section-memo.js 와 같은 계약.
═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const BADGE_CLS  = 'section-height-badge';
  const TOTAL_ID   = 'rp-height-total';
  const PANEL_ID   = 'sec-height-value';          // 우측 패널 «그 섹션» 절의 값 칸(prop-section.js 가 그린다)

  /* ══ ★자 ★하나 ═══════════════════════════════════════════════════════════
     (다)·(라)·패널 칸 ★셋이 이 함수만 부른다. 무력화하면 셋이 같이 빨강이다.
     ⛔다른 자를 끌어오지 마라 — 위 머리말의 배율 실측과 export-image.js:444 가 근거다. */
  function measureSectionHeight(sec) {
    if (!sec || !sec.classList || !sec.classList.contains('section-block')) return null;
    /* ⑦ 핀 «전체 보기» 중엔 화면이 내용만큼 늘어나 있다 — 높이는 «핀 값»이다(산출물도 그 높이 · 전체 보기는 캡처에서 벗긴다). */
    if (sec.classList.contains('pin-peek') && window.sectionPin?.isPinned(sec)) return Math.round(parseFloat(sec.style.height));
    const h = sec.offsetHeight;
    return Number.isFinite(h) ? Math.round(h) : null;
  }

  /* ★이 모듈 ★안»에서도 자를 «window 를 거쳐» 부른다 — 일부러 그렇게 뒀다. ⛔「안쪽은 지역 함수로
     바로 부르면 되지」로 «정리»하지 마라. 까닭:
       ⑴ 바깥 소비자(js/props/prop-section.js)는 window.measureSectionHeight 밖에 길이 없다.
          안쪽이 지역 바인딩을 쓰면 «길이 둘»이 되고, 그 둘이 갈리는 날 캔버스 배지와 패널 칸이
          서로 다른 수를 말한다(값의 출처가 둘 = 둘째 명부).
       ⑵ 그래서 「공용 자 하나」가 ★행위로 재진다 — 그 하나를 0 으로 바꾸면 (다)·(라)·패널이
          ★동시에 0 이 된다. tests/dom/section-height-display.dom.spec.js P1 이 그걸 잠근다.
       ⚠️실측(2026-10-07): 처음엔 안쪽이 지역 함수를 불렀고, 그래서 P1 양성대조가 «빨강이 안 됐다»
         — 자를 바꿨는데 배지는 300px 그대로였다. 그 초록은 「하나로 모았다」의 증거가 ★아니었다.
     폴백(|| measureSectionHeight)은 로드 순서 보호용이다 — window 에 아직 안 붙었어도 돈다. */
  function ruler(sec) {
    const f = (typeof window !== 'undefined' && window.measureSectionHeight) || measureSectionHeight;
    return f(sec);
  }

  /** 캔버스의 섹션들 — #canvas 의 ★직속 자식만(고스트 섹션은 저장·내보내기 밖이라 안 센다). */
  function listSections() {
    const canvasEl = document.getElementById('canvas');
    if (!canvasEl) return [];
    return [...canvasEl.children].filter(
      el => el.classList?.contains('section-block') && !el.hasAttribute('data-ghost')
    );
  }

  /** 합계 — ★파생이다. 위 자를 섹션마다 부른 것의 합, 그 이상 아무것도 아니다. */
  function totalSectionHeight(secs) {
    const list = secs || listSections();
    let sum = 0;
    for (const s of list) {
      const h = ruler(s);                     // ★공용 자 — 위 ruler 머리말 참조
      if (h != null) sum += h;
    }
    return sum;
  }

  /** 섹션 하나의 배지 — 멱등(없으면 만들고, 있으면 ★값(data-h)만 고친다). */
  function renderOne(sec, hKnown, pinKnown) {
    const h = hKnown !== undefined ? hKnown : ruler(sec);   // ★공용 자(이미 잰 값이 오면 그대로 — renderSectionHeights 의 «먼저 다 읽기»)
    if (h == null) return null;
    const hz = sec.querySelector(':scope > .section-hitzone');
    if (!hz) return h;                                  // hitzone 이 아직 없다 — ⒜ 래퍼가 곧 다시 부른다
    let badge = hz.querySelector(':scope > .' + BADGE_CLS);
    if (!badge) {
      badge = document.createElement('span');
      badge.className = BADGE_CLS;
      /* 라벨 ★다음 형제. 라벨이 없으면 머리에 둔다(라벨 없는 섹션도 높이는 보여야 한다). */
      const label = hz.querySelector(':scope > .section-label');
      if (label) label.after(badge);
      else       hz.prepend(badge);
    }
    /* ★글자를 «텍스트 노드»로 넣지 않는다 — `data-h` 에 담고 CSS `::after` 가 그린다.
       까닭(2026-10-07 실측, effects-reflection R5 가 잡았다): 텍스트 노드로 넣으면 그 글자가
       ★`.section-block` 의 innerText·textContent 에 섞인다. 섹션의 «글자»를 읽는 쪽에게
       「1400px」이 ★콘텐츠로 보인다 — 게다가 높이는 효과를 켜고 끌 때마다 바뀌므로
       「반사를 켰더니 섹션 글자가 달라졌다」가 된다(R5 가 잠근 불변식을 내가 깼다).
       ⇒ 가상요소 content 는 innerText·textContent 어느 쪽에도 안 들어간다. 보이는 것은 같고
         읽히는 것만 깨끗해진다. ⛔다시 textContent 로 되돌리지 마라. */
    /* ⑦ 핀 — 「📌」와 숨은 블럭 수(있으면 빨강). 값은 «읽기 단계»에서 잰 pinKnown(window.sectionPin.info) */
    const pin = pinKnown !== undefined ? pinKnown : (window.sectionPin?.info(sec) || null);
    const txt = h + 'px' + (pin ? ' 📌' + (pin.hidden ? ' · 숨은 블럭 ' + pin.hidden : '') : '');
    if (badge.dataset.h !== txt) badge.dataset.h = txt;
    if (pin && pin.hidden) { if (!badge.hasAttribute('data-pin-hidden')) badge.setAttribute('data-pin-hidden', ''); }
    else if (badge.hasAttribute('data-pin-hidden')) badge.removeAttribute('data-pin-hidden');   // 같은 값 쓰기 생략(MutationObserver spam 방지 — save-load.js MUT-01 과 같은 이유)
    return h;
  }

  /** 우측 패널 ★맨 위 합계 ＋ «그 섹션» 절의 값 — 둘 다 위 두 함수에서만 값을 받는다. */
  function renderPanel(secs, total) {
    const totalEl = document.getElementById(TOTAL_ID);
    if (totalEl) {
      const n = secs.length;
      /* ★섹션이 ★0 개면 띠를 ★비운다 — 보여 줄 합계가 없다(「0px · 섹션 0」은 수가 아니라 소음이다).
         ⛔CSS 의 `#rp-height-total:empty { display:none }` 은 ★이 줄이 있어야 뜻이 산다 —
           비우는 코드가 없으면 그 규칙은 ★영영 안 걸리는 장식이다(적는 것 ≠ 갖다 대는 것). */
      if (n === 0) {
        if (totalEl.innerHTML !== '') { totalEl.innerHTML = ''; delete totalEl.dataset.h; }
        return;
      }
      const txt = total + 'px';
      if (totalEl.dataset.h !== txt) {
        totalEl.dataset.h = txt;
        totalEl.innerHTML = '';
        const k = document.createElement('span');
        k.className = 'rp-ht-key';
        k.textContent = 'Total height';   // P13(f4 ⑥ 제안)
        const v = document.createElement('span');
        v.className = 'rp-ht-val';
        v.textContent = txt;
        const c = document.createElement('span');
        c.className = 'rp-ht-count';
        c.textContent = n === 1 ? '1 section' : n + ' sections';   // 총높이 줄 개수 꼬리 영어(지디 판 · LABEL-DISAMBIG)
        totalEl.append(k, v, c);
        totalEl.title = 'Total height of all sections — layout px for export (scale-independent)';   // P13(typo #3)
      }
    }
    /* 열려 있는 섹션 패널의 「높이」 칸 — 패널은 선택마다 다시 그려지므로 «있을 때만» 고친다.
       (그릴 때의 첫 값은 prop-section.js 가 ★같은 함수로 직접 넣는다 — 값의 출처가 하나다.) */
    const cell = document.getElementById(PANEL_ID);
    if (cell) {
      const sel = typeof window.getSelectedSection === 'function' ? window.getSelectedSection() : null;
      const target = (sel && sel.classList?.contains('section-block')) ? sel
        : secs.find(s => s.id && s.id === cell.dataset.secId) || null;
      if (target) {
        const h = ruler(target);              // ★공용 자
        const v = h == null ? '' : String(h);   // ★숫자칸(prop-section.js) — 치는 중(포커스)엔 덮지 않는다
        if (document.activeElement !== cell && cell.value !== v) cell.value = v;
        if (target.id) cell.dataset.secId = target.id;
        window.sectionPin?.refreshPanel(target);   // ⑦ 📌 · 「숨은 블럭 N개」 줄
      }
    }
  }

  /* ══ 한 번에 다 그린다 — (다)와 (라)가 ★같은 순회·★같은 자에서 나온다 ══════════ */
  function renderSectionHeights() {
    const secs = listSections();
    /* ★172 ㉮(지디 2026-10-27) — ★먼저 «다 읽고» 그다음 «다 쓴다». 섹션마다 «읽기(offsetHeight) → 배지 쓰기»를 번갈아 하면
       읽기마다 스타일 재계산·레이아웃이 다시 돈다(앱 실측 · 원 저장본 섹션 82: 강제 Layout 84 · 스타일 재계산 84 · ⌘Z 의 ≈815ms). */
    const hs = secs.map(s => ruler(s));        // ★공용 자 — 읽기만
    const pins = secs.map(s => window.sectionPin?.info(s) || null);   // ⑦ 핀 넘침도 «읽기 단계»에서
    let total = 0;
    secs.forEach((s, i) => {
      const h = renderOne(s, hs[i], pins[i]); // (다) 캔버스 — 쓰기만
      if (h != null) total += h;              // (라) 는 ★그 수를 그대로 더한 것
      observeSection(s, hs[i]);
    });
    renderPanel(secs, total);                 // (다) 패널 칸 ＋ (라) 합계
    return { count: secs.length, total };
  }

  /* ══ ⒝ ResizeObserver — 높이가 «무슨 까닭으로든» 바뀌면 온다 ══════════════════ */
  let _ro = null;
  const _observed = new WeakSet();
  const _firstH = new WeakMap();                // 걸 때 잰 값 — RO 는 걸자마자 첫 통지를 준다
  let _pending = false;

  function _schedule() {
    if (_pending) return;
    _pending = true;
    /* ⛔rAF 를 쓰지 않는다 — 이 앱은 ★비포커스 창에서 rAF 가 멈춘다(js/editor.js:345 · :3146 ·
       js/io/save-load.js adb8618 이 같은 경고를 세 번 적어 뒀다). setTimeout 하나로 족하다. */
    setTimeout(() => { _pending = false; try { renderSectionHeights(); } catch (_) {} }, 0);
  }

  function observeSection(sec, h) {
    if (!_ro || !sec || _observed.has(sec)) return;
    _ro.observe(sec);
    _observed.add(sec);
    _firstH.set(sec, h);
  }

  /* 노드가 갈린 뒤(⌘Z·로드) 첫 통지는 방금 그린 값을 또 알린다 — 그대로면 둘째 판을 안 돈다(172 ㉮ «섹션마다 1 번»).
     ⛔값을 안 보고 건너뛰지 마라: 그린 뒤 첫 통지 전에 높이가 바뀌면 이 통지가 유일한 신호다(fix5-172a N2). */
  function _isFirstSameHeight(sec) {
    if (!_firstH.has(sec)) return false;
    const h = _firstH.get(sec);
    _firstH.delete(sec);
    return measureSectionHeight(sec) === h;     // 비교만 — 그리는 값은 여전히 ruler 하나에서 나온다
  }

  function _initObservers() {
    if (typeof ResizeObserver === 'function' && !_ro) {
      /* ★1020t2h2 — 섹션 높이가 바뀌면 그 섹션 스티커(마킹)의 섹션 밖 크롭을 다시 낸다(그라데이션 _gradSecRO 와 같은 병).
         ⛔없으면 섹션이 줄어도 옛 --sec-clip 이 남아 «섹션 밖 보이기» 꺼짐인데도 밖이 보인다. */
      _ro = new ResizeObserver((entries) => {
        let changed = false;
        for (const en of entries) {
          en.target.querySelectorAll(':scope > .sticker-block').forEach(b => window._updateStickerSecClip?.(b));
          en.target.querySelectorAll(':scope > [data-overlay-block="true"]').forEach(b => window._overlaySecClip?.(b));   // t13E-07(현빈 261123) — 떠 있는 단위도 섹션 밖 크롭 다시
          if (en.target.isConnected && !_isFirstSameHeight(en.target)) changed = true;   // 떨어져 나간 옛 노드의 0 통지는 값이 아니다(빠진 것은 MO 가 알린다)
        }
        if (changed) _schedule();
      });
    }
    const canvasEl = document.getElementById('canvas');
    if (canvasEl && !canvasEl.__secHeightMo) {
      /* ⒞ ★subtree 없음 — 섹션은 #canvas 직속이고, subtree:true 면 내 배지 삽입이 자신을 다시 부른다. */
      const mo = new MutationObserver(() => _schedule());
      mo.observe(canvasEl, { childList: true });
      canvasEl.__secHeightMo = mo;
    }
  }

  /* ══ ⒜ bindSectionHitzone 래퍼 — 삽입·템플릿·rebindAll(로드·undo/redo·협업)이 전부 이 길이다.
        js/panels/template-system.js _installSectionTagHook · js/scratchpad-link.js 와 ★같은 수법(선례 둘). ══ */
  function _installHitzoneHook() {
    if (window.__secHeightHookInstalled) return true;
    const orig = window.bindSectionHitzone;
    if (typeof orig !== 'function') return false;
    window.bindSectionHitzone = function (sec) {
      const r = orig.apply(this, arguments);
      /* bindSectionHitzone 은 히트존을 «깊은 복제»해 replaceWith 로 갈아끼운다(js/editor.js:4152)
         ⇒ 배지는 복제본으로 살아남지만 값은 다시 세워야 한다. 멱등이라 그냥 다시 그린다.
         ⛔여기에 그 복제 API 이름을 ★글자 그대로 적지 마라 — tests/unit/export-channel-roster.test.mjs
           의 분모가 js/ 파일을 «주석까지 포함해» 그 낱말로 훑는다(일부러 거친 그물이다). 이 파일은
           캔버스를 ★복제하지 않으므로 그 명부에 들어갈 채널이 아니다. 글자를 적으면 거짓 양성으로
           빨강이 나고, 그걸 끄려고 명부에 «채널 아닌 것»을 손으로 올리게 된다(그 파일 머리말의 ⛔). */
      /* ★172 ㉮(지디 2026-10-27) — 여기서 «바로» 재지 않는다 · 아래 _schedule() 하나가 «모아» 그린다(래퍼 «안» coalesce · 길은 그대로 하나).
         까닭(앱 실측 · 원 저장본 섹션 82 · dev eac99ecd · 쉬는 창 ×3): rebindAll 이 섹션마다 이 래퍼를 지나며 «히트존 갈아끼움(쓰기) → offsetHeight(읽기)»를
           82 번 번갈아 했다 = 강제 Layout 84 · 스타일 재계산 84 · ⌘Z 3061~3109ms 중 ≈815ms. 읽기 한 줄을 뺀 판 = 2775~2802ms(Δ −259~−327 · 172 의 ≈10%).
         ⛔«rebindAll 때만 미룬다» 예외를 두지 않는다(위 머리말 «언제 다시 그리나 — 구조로») — 삽입·템플릿·로드·undo/redo·협업이 다 같은 길로 «한 태스크 뒤» 그린다.
         ⚠️그 한 태스크 동안 배지는 복제된 히트존이 가져온 «옛 값»이다(갈아끼움이 배지를 복제로 살린다) — setTimeout 0 뒤 바로 잡힌다(U4 가 120ms 뒤 잰다). */
      _schedule();                             // 배지 + 합계 — 섹션 수가 바뀌었을 수 있으니 통째로 한 번
      return r;
    };
    window.__secHeightHookInstalled = true;
    return true;
  }

  function init() {
    _initObservers();
    _installHitzoneHook();
    _schedule();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
  /* 모듈(defer)들이 window.bindSectionHitzone 을 세운 ★뒤»에 한 번 더 — 플레인 스크립트가
     먼저 돌아 래퍼 설치가 실패했을 수 있다(template-system.js 가 같은 이유로 같은 재시도를 한다). */
  window.addEventListener('load', init);

  window.measureSectionHeight  = measureSectionHeight;
  window.totalSectionHeight    = totalSectionHeight;
  window.renderSectionHeights  = renderSectionHeights;
  window.listCanvasSections    = window.listCanvasSections || listSections;
})();
