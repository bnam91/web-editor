// section-memo.js — 섹션별 메모 시스템 (P/G/E + Codex 리뷰)
//
// 저장: .section-block 의 dataset.memo (HTML data-memo="..." 속성)
//   - save-load.js serializeProject()는 canvas.innerHTML을 그대로 직렬화 → 자동 영속
//   - dataset.memo 는 XSS 안전한 attribute 저장 — innerHTML 재삽입 시도 시에도 안전
// 노출:
//   - window.setSectionMemo(sectionId, memo) → { ok, sectionId, length }
//   - window.getSectionMemo(sectionId)       → { ok, sectionId, memo }
// 사용:
//   - PM MCP 도구 set_section_memo / get_section_memo (main.js bridge 경유)
//   - prop-section.js 의 memo textarea (DOM 직접 dataset 갱신 → 여기 호출 안 함)
//   - 섹션 툴바 📝 모달 (아래 toggleSectionMemoPopover) — contenteditable 에디터.
//     `[ ]`/`[x]` 를 동그란 체크박스로, `![](goya-asset://…)` 를 참고 이미지로 보인다.
//     글자 규칙: js/section-memo-format.js
//
// 제약:
//   - 메모는 string. 최대 2000자 (UTF-8 code points 기준).
//   - 빈 문자열을 주면 dataset.memo 제거 (DOM 노이즈 최소화).
//
// 이 파일은 plain global script (ES module X). window.SectionMemoFormat(js/section-memo-format.js)을
//   쓰지만 없어도 돈다(그때는 체크박스 없이 글자로만).

(function () {
  'use strict';

  const MAX_MEMO_LEN = 2000;

  function _findSection(sectionId) {
    if (!sectionId || typeof sectionId !== 'string') return null;
    const sec = document.getElementById(sectionId);
    if (!sec || !sec.classList || !sec.classList.contains('section-block')) return null;
    return sec;
  }

  /**
   * setSectionMemo — 섹션의 dataset.memo를 갱신.
   * @param {string} sectionId — sec_xxx
   * @param {string} memo      — 메모 본문. 빈 문자열이면 dataset.memo 제거.
   * @returns {{ok:boolean, sectionId?:string, length?:number, code?:string, message?:string}}
   */
  function setSectionMemo(sectionId, memo) {
    const sec = _findSection(sectionId);
    if (!sec) return { ok: false, code: 'NOT_FOUND', message: 'section not found: ' + sectionId };
    const text = memo == null ? '' : String(memo);
    const len = [...text].length;
    if (len > MAX_MEMO_LEN) {
      return { ok: false, code: 'TOO_LONG', message: `memo too long (${len} > ${MAX_MEMO_LEN})` };
    }
    if (text === '') {
      delete sec.dataset.memo;
    } else {
      sec.dataset.memo = text;
    }
    // 자동저장 + 히스토리 — 둘 다 noop 폴백 (스킬 격리 환경에서도 안전)
    if (typeof window.scheduleAutoSave === 'function') {
      window.scheduleAutoSave();
    } else if (typeof window.triggerAutoSave === 'function') {
      window.triggerAutoSave();
    }
    return { ok: true, sectionId, length: len };
  }

  /**
   * getSectionMemo — 섹션의 dataset.memo를 읽음.
   * @param {string} sectionId
   * @returns {{ok:boolean, sectionId?:string, memo?:string, code?:string, message?:string}}
   */
  function getSectionMemo(sectionId) {
    const sec = _findSection(sectionId);
    if (!sec) return { ok: false, code: 'NOT_FOUND', message: 'section not found: ' + sectionId };
    return { ok: true, sectionId, memo: sec.dataset.memo || '' };
  }

  /**
   * appendSectionMemoLine — 기존 메모 끝에 한 줄을 append (구분: 줄바꿈).
   *   sourceScratchIds 같은 자동 기록용 헬퍼. PM이 직접 호출 X — addSection 안에서 사용.
   * @param {Element} sec     — 섹션 element
   * @param {string} line     — 추가할 한 줄
   * @returns {number}        — append 후 총 길이 (코드포인트)
   */
  function appendSectionMemoLine(sec, line) {
    if (!sec || !line) return 0;
    const cur = sec.dataset.memo || '';
    const next = cur ? `${cur}\n${line}` : line;
    const clipped = [...next].slice(0, MAX_MEMO_LEN).join('');
    sec.dataset.memo = clipped;
    return [...clipped].length;
  }

  // ── 외부 노출 ───────────────────────────────────────────────────────────────
  window.setSectionMemo        = setSectionMemo;
  window.getSectionMemo        = getSectionMemo;
  window.appendSectionMemoLine = appendSectionMemoLine;
  window.SECTION_MEMO_MAX_LEN  = MAX_MEMO_LEN;

  // ── 메모 에디터(contenteditable) ↔ 평문 (1012t1A1) ─────────────────────────
  //   글자 규칙은 js/section-memo-format.js 한 자리에 있다. 여기는 그 토큰을 DOM 으로 옮길 뿐.
  //   ⛔innerHTML 로 짓지 않는다 — 메모는 사용자·MCP 가 쓴 «글자»다. createElement/createTextNode 만.
  function _memoLen(s) { return [...String(s == null ? '' : s)].length; }

  function _makeCheckNode(checked, raw) {
    const el = document.createElement('span');
    el.className = 'smp-check';
    el.setAttribute('contenteditable', 'false');
    el.setAttribute('role', 'checkbox');
    el.setAttribute('aria-checked', checked ? 'true' : 'false');
    if (raw) el.dataset.raw = raw;
    return el;
  }

  /* 참고 이미지 (1012t1A2) — 주소는 «앱 자산»(goya-asset://)만. 그 판정은 포맷 한 자리(isMemoImgSrc). */
  const MEMO_IMG_MAX_BYTES = 20 * 1024 * 1024;   // 선례: image-handling.js ASSET_IMAGE_MAX_BYTES
  const MEMO_IMG_LONG_EDGE = 1280;               // 선례: js/report-modal.js shrinkToJpeg
  const MEMO_IMG_JPEG_Q = 0.8;
  const ATOM_SEL = '.smp-check, .smp-img';

  function _isMemoImgSrc(src) {
    const F = window.SectionMemoFormat;
    return !!(F && typeof F.isMemoImgSrc === 'function' && F.isMemoImgSrc(src));
  }
  function _makeImgNode(src, w) {
    const el = document.createElement('img');
    el.className = 'smp-img';
    el.setAttribute('contenteditable', 'false');
    el.setAttribute('draggable', 'false');
    el.setAttribute('alt', '');
    el.setAttribute('src', src);
    _setImgW(el, w);
    return el;
  }
  /* 참고 이미지 너비(1017t1b2) — 정본은 data-w(저장 글자 `![w=…]` 와 같은 값). 인라인 width 는 그 값을 «보이는» 것뿐이다
     (원자 노드의 style 은 insertAtom 뒷정리가 걷는다 ⇒ 걷은 뒤 이 함수로 다시 보인다). 범위 밖·없음 = 종전 크기. */
  function _memoImgW(el) {
    const F = window.SectionMemoFormat;
    const w = el && el.dataset ? parseInt(el.dataset.w, 10) : NaN;
    return F && typeof F.isMemoImgW === 'function' && F.isMemoImgW(w) ? w : null;
  }
  function _setImgW(el, w) {
    const F = window.SectionMemoFormat;
    if (F && typeof F.isMemoImgW === 'function' && F.isMemoImgW(w)) {
      el.dataset.w = String(w);
      el.style.width = w + 'px';
    } else {
      delete el.dataset.w;
      el.style.removeProperty('width');
      if (!el.getAttribute('style')) el.removeAttribute('style');
    }
  }
  function _toast(msg) { if (typeof window.showToast === 'function') window.showToast(msg); }

  /* 파일 → 긴 변 1280px JPEG(흰 바탕)의 base64. 메모의 그림은 «참고용»이라 원본을 싣지 않는다. */
  function _shrinkToJpegB64(file) {
    return new Promise((resolve, reject) => {
      const rd = new FileReader();
      rd.onerror = () => reject(rd.error || new Error('read'));
      rd.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('decode'));
        img.onload = () => {
          try {
            const w = img.naturalWidth || img.width;
            const h = img.naturalHeight || img.height;
            if (!w || !h) return reject(new Error('size'));
            const k = Math.min(1, MEMO_IMG_LONG_EDGE / Math.max(w, h));
            const cv = document.createElement('canvas');
            cv.width = Math.max(1, Math.round(w * k));
            cv.height = Math.max(1, Math.round(h * k));
            const ctx = cv.getContext('2d');
            ctx.fillStyle = '#ffffff';   // JPEG 은 알파가 없다 — 안 깔면 투명부가 검게 나온다
            ctx.fillRect(0, 0, cv.width, cv.height);
            ctx.drawImage(img, 0, 0, cv.width, cv.height);
            const m = /^data:image\/jpeg;base64,(.+)$/.exec(cv.toDataURL('image/jpeg', MEMO_IMG_JPEG_Q));
            if (!m) return reject(new Error('encode'));
            resolve(m[1]);
          } catch (e) { reject(e); }
        };
        img.src = String(rd.result || '');
      };
      rd.readAsDataURL(file);
    });
  }

  /* 토큰 → 노드. ★새 토큰 종류는 여기에 한 갈래를 더한다(모르는 종류는 버린다). */
  function _tokenToNode(t) {
    if (t.type === 'text') return document.createTextNode(t.text);
    if (t.type === 'br') return document.createElement('br');
    if (t.type === 'check') return _makeCheckNode(t.checked, t.raw);
    if (t.type === 'img') return _isMemoImgSrc(t.src) ? _makeImgNode(t.src, t.w) : null;
    return null;
  }

  function _renderMemo(ed, memo) {
    while (ed.firstChild) ed.removeChild(ed.firstChild);
    const F = window.SectionMemoFormat;
    /* 포맷 스크립트가 없으면(격리 하네스) 통째로 글자로 — 줄바꿈은 CSS pre-wrap 이 보인다 */
    const tokens = F ? F.tokenizeMemo(memo) : (memo ? [{ type: 'text', text: String(memo) }] : []);
    for (const t of tokens) {
      const n = _tokenToNode(t);
      if (n) ed.appendChild(n);
    }
    _wrapDoneRuns(ed);
  }

  /* 체크 완료 줄 감싸기(1017t1b1) — 줄(= <br> 까지)의 «첫 노드»가 체크된 체크박스면
     그 줄의 나머지를 <span class="smp-done"> 하나로 싼다. 취소선·딤색은 CSS 인접 형제 선택자
     (.smp-check[aria-checked="true"] + .smp-done)가 긋는다 — 그래서 래퍼는 체크박스 바로 다음
     형제여야 한다. ★매번 먼저 풀고 다시 싼다(토글 양방향 — 체크↔해제 — 을 한 함수로 다룬다).
     렌더 직후(_renderMemo)와 토글 클릭 뒤에만 부른다 — 글자를 치는 매 input 마다는 안 부른다
     (글자 치는 중엔 그 줄의 체크 여부가 안 바뀌므로 다시 쌀 까닭이 없다 · 캐럿 보존도 그래서 쉽다). */
  function _wrapDoneRuns(ed) {
    /* 1) 기존 래퍼를 먼저 모두 풀어 둔다 — 늘 같은 바닥에서 다시 쌀 수 있게 */
    Array.from(ed.querySelectorAll(':scope > span.smp-done')).forEach((sp) => {
      while (sp.firstChild) ed.insertBefore(sp.firstChild, sp);
      sp.remove();
    });
    /* 2) 맨 위 자식을 <br> 경계로 줄로 가른다 — 각 줄의 첫 노드가 체크된 체크박스면 나머지를 싼다 */
    const kids = Array.from(ed.childNodes);
    let i = 0;
    while (i < kids.length) {
      let j = i;
      while (j < kids.length && !(kids[j].nodeType === 1 && kids[j].tagName === 'BR')) j++;
      const first = kids[i];
      const isDoneHead = !!(first && first.nodeType === 1 && first.classList
        && first.classList.contains('smp-check') && first.getAttribute('aria-checked') === 'true');
      if (isDoneHead) {
        const rest = kids.slice(i + 1, j);
        if (rest.length) {
          const span = document.createElement('span');
          span.className = 'smp-done';
          ed.insertBefore(span, rest[0]);
          rest.forEach((n) => span.appendChild(n));
        }
      }
      i = j + 1;
    }
  }

  /* 노드 → 토큰. ★새 원자 노드는 여기에 한 갈래를 더한다. */
  function _domToTokens(root, out) {
    for (let n = root.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) { if (n.data) out.push({ type: 'text', text: n.data }); continue; }
      if (n.nodeType !== 1) continue;
      if (n.classList.contains('smp-check')) {
        out.push({ type: 'check', checked: n.getAttribute('aria-checked') === 'true', raw: n.dataset.raw });
        continue;
      }
      if (n.tagName === 'IMG') {
        /* 우리가 넣은 그림만 읽는다 — 그 밖의 img 는 메모의 글이 아니다(직렬화도 주소를 한 번 더 가른다) */
        if (n.classList.contains('smp-img')) {
          const t = { type: 'img', src: n.getAttribute('src') || '' };
          const w = _memoImgW(n);
          if (w) t.w = w;
          out.push(t);
        }
        continue;
      }
      if (n.tagName === 'BR') { out.push({ type: 'br' }); continue; }
      /* 브라우저가 문단을 DIV/P 로 쪼갰을 때 — 그 앞이 줄바꿈이다 */
      if ((n.tagName === 'DIV' || n.tagName === 'P') && out.length) out.push({ type: 'br' });
      _domToTokens(n, out);
    }
    return out;
  }

  function _serializeEditor(ed) {
    const tokens = _domToTokens(ed, []);
    const F = window.SectionMemoFormat;
    const s = F ? F.serializeTokens(tokens)
      : tokens.map((t) => (t.type === 'text' ? t.text : t.type === 'br' ? '\n' : '')).join('');
    /* 꼬리 줄바꿈은 턴다 — contenteditable 은 마지막 줄을 보이려고 줄바꿈을 하나 더 둔다 */
    return s.replace(/\n+$/, '');
  }

  // ── section-toolbar 메모 버튼 popover 토글 (UI) ────────────────────────────
  let _activePop = null;
  window.toggleSectionMemoPopover = function toggleSectionMemoPopover(btn) {
    if (!btn) return;
    const sec = btn.closest('.section-block');
    if (!sec) return;
    if (_activePop) {
      const prev = _activePop;
      _activePop = null;
      (prev._backdrop || prev).remove();
      if (prev._anchor === sec) return; // 같은 섹션 토글 = 닫기만
    }
    const memo = sec.dataset.memo || '';
    const pop = document.createElement('div');
    pop._anchor = sec;
    pop.className = 'section-memo-popover';
    /* ★섹션 이름은 틀에 안 넣는다 (T-049) — 빈 칸을 내고 아래에서 textContent 로 채운다. */
    /* ★편집 칸은 textarea 가 아니라 contenteditable 이다 (1012t1A1) — 글 사이에 체크박스 같은
       «원자 노드»를 둘 수 있어야 해서다. 저장은 종전대로 «평문»이고(js/section-memo-format.js),
       메모 본문은 틀(innerHTML)에 안 넣는다 — 아래 _renderMemo 가 노드로만 짓는다. */
    pop.innerHTML = `
      <div class="smp-head">
        <span class="smp-title">📝 <span class="smp-title-name"></span></span>
        <button class="smp-close" type="button" title="닫기 (Esc)">✕</button>
      </div>
      <div class="smp-textarea smp-editor" contenteditable="true" role="textbox" aria-multiline="true" data-placeholder="섹션 메모 (출처, 의도, 디자인 노트 등)..."></div>
      <div class="smp-foot">
        <span class="smp-count">0 / ${MAX_MEMO_LEN}</span>
        <span class="smp-status"></span>
      </div>
    `;
    pop.querySelector('.smp-title-name').textContent = sec.dataset.name || sec.id;
    const ta = pop.querySelector('.smp-editor');
    const count = pop.querySelector('.smp-count');
    const status = pop.querySelector('.smp-status');
    _renderMemo(ta, memo);
    /* ★무변화 가드의 기준값 = «방금 그린 것을 다시 읽은 값». 열고 닫기만 하면 dataset 을 안 건드린다
       (꼬리 줄바꿈처럼 왕복에서 달라지는 글자가 있어도 «손대지 않은 메모»는 그대로 남는다). */
    let lastSaved = _serializeEditor(ta);
    const curLen = () => _memoLen(_serializeEditor(ta));
    const refreshCount = () => {
      count.textContent = `${curLen()} / ${MAX_MEMO_LEN}`;
      ta.classList.toggle('is-empty',
        !ta.textContent && !ta.querySelector(ATOM_SEL) && ta.querySelectorAll('br').length < 2);
    };
    refreshCount();
    let saveTimer = null;
    let statusTimer = null;
    /* ★조합(IME) 중에는 DOM 을 건드리지 않는다 — 조합 글자가 깨진다. 끝난 뒤 한 번만 본다. */
    let composing = false;
    /* ── 한도 맞추기 ─────────────────────────────────────────────────────────
       조합(IME) 입력은 beforeinput 으로 못 막는다 ⇒ 넘친 만큼을 «글 끝에서» 잘라 한도 안으로 맞춘다.
       ★원자 노드(체크박스·그림)는 반쪽 내지 않는다 — 걸리면 통째로 뗀다(표식 글자가 깨져 남지 않게).
       ★글자는 deleteData 로 자른다 — data 를 통째로 갈면 그 노드 안의 캐럿이 맨 앞으로 튄다. */
    let limitNote = false;
    const clampToLimit = () => {
      let over = curLen() - MAX_MEMO_LEN;
      if (over <= 0) return false;
      for (let guard = 0; over > 0 && guard < MAX_MEMO_LEN * 4; guard++) {
        let n = ta.lastChild;
        while (n && n.nodeType === 1 && !n.matches(ATOM_SEL) && n.tagName !== 'BR' && n.lastChild) n = n.lastChild;
        if (!n) break;
        if (n.nodeType === 3 && n.data) {
          const cps = Array.from(n.data);
          const keep = Math.max(0, cps.length - over);
          const at = cps.slice(0, keep).join('').length;
          n.deleteData(at, n.data.length - at);
          if (!n.data) n.remove();
        } else {
          n.remove();
        }
        over = curLen() - MAX_MEMO_LEN;
      }
      limitNote = true;
      return true;
    };
    const showLimitNote = () => {
      clearTimeout(statusTimer);
      status.textContent = `${MAX_MEMO_LEN}자까지 저장됩니다`;
      statusTimer = setTimeout(() => { status.textContent = ''; }, 3000);
    };
    const commit = () => {
      /* 어느 길로 넘쳤든 저장은 한도 안의 글로 한다 — 통째로 거절하면 그 뒤 편집까지 같이 버려진다 */
      if (!composing && clampToLimit()) refreshCount();
      const v = _serializeEditor(ta);
      if (v === lastSaved) {
        if (limitNote) { limitNote = false; showLimitNote(); }
        return;
      }
      const r = setSectionMemo(sec.id, v);
      if (r.ok) lastSaved = v;
      clearTimeout(statusTimer);
      if (r.ok && limitNote) { limitNote = false; showLimitNote(); return; }
      status.textContent = r.ok ? '저장됨'
        : (r.code === 'TOO_LONG' ? `${MAX_MEMO_LEN}자를 넘어 저장하지 못했습니다` : '저장하지 못했습니다');
      /* 실패는 지우지 않는다 — 저장이 안 된 채로 표시만 사라지면 모르고 닫는다 */
      if (r.ok) statusTimer = setTimeout(() => { status.textContent = ''; }, 1500);
    };
    const scheduleCommit = () => {
      refreshCount();
      clearTimeout(saveTimer);
      saveTimer = setTimeout(commit, 500);
    };

    /* ── 원자 노드 넣기 — 선택 범위를 node 로 갈아 끼운다 ───────────────────────
       ★execCommand('insertHTML') 로 넣는다 = 브라우저 «네이티브 되돌리기»에 실린다
         (⌘Z 가 `[]` 글자를 되살린다. 모달 안의 ⌘Z 는 js/editor.js 가 contenteditable 에 양보한다).
       ⛔execCommand 의 «반환값»을 믿지 않는다 — 크롬은 캐럿 뒤에 글자가 있으면 노드를 «넣고도» false 를
         돌려준다(실측 2026-10-12: `abc|def` 에서 false ＋ 삽입됨 ⇒ 폴백이 한 번 더 넣어 체크가 둘).
         ⇒ 넣기 전에 노드에 표식을 달고, 편집 칸에 «그 표식이 생겼는가»로 판정한다.
       아무것도 안 들어갔을 때만 Range 로 직접 넣는다 — 그 경로는 ⌘Z 에 안 실린다. */
    const NEW_MARK = 'data-smp-new';
    /* 토큰 → 저장 글자 · 범위 → 저장 글자 (원자 노드 넣기 · 복사·잘라내기 · 줄바꿈 판정이 같이 쓴다). 꼬리 줄바꿈을 «안» 턴다. */
    const memoOfTokens = (tokens) => {
      const F = window.SectionMemoFormat;
      return F ? F.serializeTokens(tokens)
        : tokens.map((t) => (t.type === 'text' ? t.text : t.type === 'br' ? '\n' : '')).join('');
    };
    const rangeAsMemo = (r) => memoOfTokens(_domToTokens(r.cloneContents(), []));
    const memoOfEditor = () => memoOfTokens(_domToTokens(ta, []));
    const insertAtom = (node) => {
      const sel0 = window.getSelection();
      const r0 = sel0 && sel0.rangeCount ? sel0.getRangeAt(0) : null;
      const inEditor = !!r0 && ta.contains(r0.commonAncestorContainer);
      /* 선택 범위가 원자 노드를 품지 않았으면 «수가 늘었나»도 증거다(브라우저가 표식을 떨궜을 때의 둘째 자) */
      const atomsBefore = ta.querySelectorAll(ATOM_SEL).length;
      /* ── 브라우저의 뒷정리를 믿지 않는다 (고침 3차 · 실측 2026-10-13 · chromium 148 = CI 번들 / Chrome 154) ──
         insertHTML 은 넣은 뒤 «줄을 세우는 <br>»을 제 판단으로 더하고 뺀다. 그 판단이 판마다 다르다:
           ⓐ `abc|def` 에 contenteditable=false 인 빈 <span> 을 넣으면
                154 ⇒ abc<span></span>def      148 ⇒ abc<span></span><br>def   ← 저장이 `abc[ ]\ndef` 가 됐다
              (속성 없이 넣으면 두 판이 같다: abc<span></span>def. 그림 <img> 는 속성이 있어도 같다.)
           ⓑ 진짜 줄바꿈 <br> «바로 앞»에 원자 노드를 넣으면 그 <br> 를 삼킨다(줄이 합쳐진다)
                `ab|<br>cd` + <img> ⇒ 두 판 모두 ab<img>cd · + <span> ⇒ 154 는 삼키고 148 은 삼킨 뒤 하나를 덧붙인다
         ⇒ ⑴체크박스는 contenteditable 을 «떼고» 넣은 뒤 곧바로 박는다(속성 쓰기는 되돌리기 기록을 안 건드린다).
           ⑵바로 뒤가 <br> 면 그 <br> 까지 골라 「노드 + <br>」로 갈아 끼운다(삼킬 것을 우리가 다시 준다).
           ⑶그래도 「앞 글 + 이 표식 + 뒤 글」과 다르면 그 글자로 통째로 다시 그린다(아래).
         ⛔덧붙은 <br> 를 넣은 뒤에 직접 떼지 마라 — 148 에서 ⌘Z 가 깨진다(실측: 체크박스가 글 맨 앞으로 튀어 남는다). */
      let want = null;
      if (inEditor) {
        const pre = document.createRange();
        pre.selectNodeContents(ta);
        pre.setEnd(r0.startContainer, r0.startOffset);
        const post = document.createRange();
        post.selectNodeContents(ta);
        post.setStart(r0.endContainer, r0.endOffset);
        const one = document.createDocumentFragment();
        one.appendChild(node);   // 아직 어디에도 안 붙은 새 노드다 — 표식 글자만 읽는다
        const preMemo = rangeAsMemo(pre);
        const F0 = window.SectionMemoFormat;
        want = {
          all: preMemo + memoOfTokens(_domToTokens(one, [])) + rangeAsMemo(post),
          /* 이 노드가 «몇 번째 원자 노드»인가 — 통째로 다시 그릴 때 캐럿을 그 뒤에 놓는다 */
          nth: F0 ? F0.tokenizeMemo(preMemo).filter((t) => t.type === 'check' || (t.type === 'img' && _isMemoImgSrc(t.src))).length : -1,
        };
      }
      const selHasAtom = inEditor && !r0.collapsed
        && Array.from(ta.querySelectorAll(ATOM_SEL)).some((c) => r0.intersectsNode(c));
      const isCheck = node.classList.contains('smp-check');
      node.setAttribute(NEW_MARK, '1');
      if (isCheck) node.removeAttribute('contenteditable');
      let html = node.outerHTML;
      node.removeAttribute(NEW_MARK);
      if (isCheck) node.setAttribute('contenteditable', 'false');
      if (inEditor) {
        let c;
        if (r0.endContainer.nodeType === 3) c = r0.endOffset < r0.endContainer.data.length ? null : r0.endContainer.nextSibling;
        else c = r0.endContainer.childNodes[r0.endOffset] || null;
        while (c && c.nodeType === 3 && !c.data) c = c.nextSibling;
        if (c && c.nodeType === 1 && c.tagName === 'BR') {
          const wide = r0.cloneRange();
          wide.setEndAfter(c);
          sel0.removeAllRanges();
          sel0.addRange(wide);
          html += '<br>';
        }
      }
      try { document.execCommand('insertHTML', false, html); } catch (_) { /* 아래 판정이 가른다 */ }
      const marked = ta.querySelectorAll('[' + NEW_MARK + ']');
      const inserted = marked.length > 0
        || (!selHasAtom && ta.querySelectorAll(ATOM_SEL).length > atomsBefore);
      /* ★캐럿은 «넣은 노드 바로 뒤»에 둔다 — 반환값이 false 인 그 경우에 크롬은 캐럿을 노드 «앞»에 남긴다
         (실측: `abc|def` 에 넣고 이어 치면 글자가 체크박스 앞에 붙었다). */
      const last = marked.length ? marked[marked.length - 1] : null;
      marked.forEach((c) => c.removeAttribute(NEW_MARK));
      const caretAfter = (el) => {
        if (!el || !sel0) return;
        const after = document.createRange();
        after.setStartAfter(el);
        after.collapse(true);
        sel0.removeAllRanges();
        sel0.addRange(after);
      };
      /* 떼고 넣은 속성을 «지금» 박는다 — 캐럿을 놓기 전에(속성이 없으면 캐럿이 노드 «안»에 들어갈 수 있다) */
      marked.forEach((c) => { if (c.getAttribute('contenteditable') !== 'false') c.setAttribute('contenteditable', 'false'); });
      caretAfter(last);
      /* 그래도 기대 글자와 다르면(아직 못 본 판의 뒷정리) 기대 글자로 «통째로 다시 그린다».
         이 길은 ⌘Z 에 안 실린다 — 저장되는 글자가 맞는 것이 먼저다. 꼬리 줄바꿈은 저장 때 털리므로 안 견준다. */
      const trimNl = (v) => v.replace(/\n+$/, '');
      if (inserted && want && trimNl(memoOfEditor()) !== trimNl(want.all)) {
        _renderMemo(ta, want.all);
        caretAfter(want.nth >= 0 ? ta.querySelectorAll(ATOM_SEL)[want.nth] : null);
      }
      if (inserted) {
        /* 브라우저가 속성을 떨궜을 때를 대비해 다시 박는다(실측: 크롬은 보존한다) */
        ta.querySelectorAll(ATOM_SEL).forEach((c) => {
          if (c.getAttribute('contenteditable') !== 'false') c.setAttribute('contenteditable', 'false');
          if (c.hasAttribute('style')) c.removeAttribute('style');
          if (c.classList.contains('smp-img')) _setImgW(c, _memoImgW(c));
          if (c.classList.contains('smp-check')) {
            if (c.getAttribute('role') !== 'checkbox') c.setAttribute('role', 'checkbox');
            if (!c.hasAttribute('aria-checked')) c.setAttribute('aria-checked', 'false');
          } else {
            if (c.getAttribute('draggable') !== 'false') c.setAttribute('draggable', 'false');
            ['width', 'height'].forEach((a) => { if (c.hasAttribute(a)) c.removeAttribute(a); });
          }
        });
        return;
      }
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount) return;
      /* ★넣기 «전»의 범위(r0)로 넣는다 — 위에서 <br> 까지 넓혀 고른 범위를 쓰면 그 줄바꿈이 같이 지워진다 */
      const r = inEditor ? r0 : sel.getRangeAt(0);
      if (!ta.contains(r.commonAncestorContainer)) return;
      r.deleteContents();
      r.insertNode(node);
      r.setStartAfter(node);
      r.collapse(true);
      sel.removeAllRanges();
      sel.addRange(r);
    };
    /* ── 남의 꾸밈 걷기 ────────────────────────────────────────────────────────
       크롬은 지운 글의 «모양»을 다음에 넣는 글에 물려준다(typing style). 체크된 체크박스로 시작하는
       범위를 지우고 글을 넣으면 그 글이 <span style="background-color:…"> 에 싸여 파랗게 보인다
       (실측 2026-10-12: ⌘A → 글자 하나). 메모는 «평문»이라 편집 칸에는 글자·줄바꿈·원자 노드만 둔다
       ⇒ 그 밖의 요소는 껍데기만 벗긴다(글자는 남긴다). DIV/P 는 줄바꿈 뜻이라 두되 꾸밈만 뗀다. */
    const scrubForeign = () => {
      const all = Array.from(ta.querySelectorAll('*')).filter((el) => !el.matches(ATOM_SEL) && el.tagName !== 'BR');
      const bad = all.filter((el) => el.tagName !== 'DIV' && el.tagName !== 'P' && !el.classList.contains('smp-done'));
      all.forEach((el) => { if (el.hasAttribute('style')) el.removeAttribute('style'); });
      if (!bad.length) return false;
      /* 껍데기를 벗기면 그 안의 캐럿이 밖으로 밀린다 — 글자 노드 기준으로 쥐었다가 되놓는다 */
      const sel = window.getSelection();
      let aN = null;
      let aO = 0;
      if (sel && sel.rangeCount && sel.isCollapsed && ta.contains(sel.anchorNode)) {
        aN = sel.anchorNode;
        aO = sel.anchorOffset;
        if (aN.nodeType === 1 && aN !== ta) {
          /* 캐럿이 요소 경계에 있다 — 그 자리에 빈 글자 노드를 심어 닻으로 쓴다 */
          const anchor = document.createTextNode('');
          aN.insertBefore(anchor, aN.childNodes[aO] || null);
          aN = anchor;
          aO = 0;
        }
      }
      for (const el of bad) {
        const p = el.parentNode;
        if (!p) continue;
        while (el.firstChild) p.insertBefore(el.firstChild, el);
        p.removeChild(el);
      }
      if (aN && aN !== ta && aN.isConnected && sel) {
        const r = document.createRange();
        r.setStart(aN, Math.min(aO, aN.nodeType === 3 ? aN.data.length : aN.childNodes.length));
        r.collapse(true);
        sel.removeAllRanges();
        sel.addRange(r);
      }
      return true;
    };
    /* ── 원자 노드 이웃의 캐럿 (재검 N1·N2·N3) ─────────────────────────────────
       크롬의 기본 편집은 contenteditable=false 노드 «바로 옆»에서 틀린다(headless Chrome 실측 2026-10-12):
         · 원자 노드 바로 뒤 글 맨 앞에서 Backspace ⇒ 그 노드는 안 지우고, 메모의 «끝 체크박스»를 누를 때마다 복제한다
         · 원자 노드 바로 앞 글 끝에서 Delete ⇒ 헛돈다(그림은 끝내 안 지워진다)
         · 원자 노드 바로 앞에서 insertLineBreak ⇒ 줄바꿈을 «둘» 넣는다(둘째는 «보이는 줄»용인데 글 가운데라 저장된다)
       ⇒ 그 세 자리는 기본 동작에 안 맡긴다. 아래가 «캐럿의 dir 쪽 이웃이 원자 노드인가»의 한 자리다.
       dir: -1 = 캐럿 앞(Backspace 가 지울 쪽) · +1 = 캐럿 뒤(Delete 가 지울 쪽).
       ★글자 노드 안이면 그 노드의 맨 앞/맨 끝일 때만 본다. 빈 글자 노드는 건너뛴다.
       ★같은 부모 안에서만 찾는다 — DIV/P 경계를 넘지 않는다(거기는 문단 합치기라 기본 동작이 맞다). */
    const atomBeside = (dir) => {
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount || !sel.isCollapsed) return null;
      const n = sel.anchorNode;
      const off = sel.anchorOffset;
      if (!n || !ta.contains(n)) return null;
      let c;
      if (n.nodeType === 3) {
        if (dir < 0 ? off > 0 : off < n.data.length) return null;
        c = dir < 0 ? n.previousSibling : n.nextSibling;
        /* 글자 노드가 smp-done 래퍼(1017t1b1)의 안쪽 끝이면 — 래퍼는 투명, 래퍼 자신의 형제로 넘어간다 */
        if (!c && n.parentNode && n.parentNode.nodeType === 1 && n.parentNode.classList.contains('smp-done')) {
          c = dir < 0 ? n.parentNode.previousSibling : n.parentNode.nextSibling;
        }
      } else if (n.nodeType === 1) {
        c = n.childNodes[dir < 0 ? off - 1 : off] || null;
        /* 캐럿이 smp-done 래퍼 자체의 안쪽 경계(맨 앞·맨 끝)면 — 같은 투명 규칙 */
        if (!c && n.classList && n.classList.contains('smp-done')) {
          c = dir < 0 ? n.previousSibling : n.nextSibling;
        }
      } else {
        return null;
      }
      while (c && c.nodeType !== 1 && !(c.nodeType === 3 && c.data)) c = dir < 0 ? c.previousSibling : c.nextSibling;
      return c && c.nodeType === 1 && c.matches(ATOM_SEL) ? c : null;
    };
    /* 원자 노드 «하나»를 지운다. execCommand 로 = 네이티브 되돌리기에 실린다(⌘Z 가 되살린다 — 실측).
       안 지워졌으면 노드를 직접 뗀다(그 경로는 ⌘Z 에 안 실린다). */
    const deleteAtom = (atom) => {
      const sel = window.getSelection();
      if (!sel || !atom || !ta.contains(atom)) return false;
      const r = document.createRange();
      r.selectNode(atom);
      sel.removeAllRanges();
      sel.addRange(r);
      try { document.execCommand('delete'); } catch (_) { /* 아래가 가른다 */ }
      if (atom.isConnected && ta.contains(atom)) {
        const at = document.createRange();
        at.setStartBefore(atom);
        at.collapse(true);
        atom.remove();
        sel.removeAllRanges();
        sel.addRange(at);
      }
      scrubForeign();
      return true;
    };
    /* 선택 끝(캐럿)부터 글 끝까지의 저장 글자 — 꼬리 줄바꿈을 «안» 턴다 */
    const tailAsMemo = () => {
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount) return null;
      const r0 = sel.getRangeAt(0);
      if (!ta.contains(r0.endContainer)) return null;
      const r = document.createRange();
      r.selectNodeContents(ta);
      r.setStart(r0.endContainer, r0.endOffset);
      return rangeAsMemo(r);
    };
    /* ── 줄바꿈 «정확히 하나» 넣기 (Enter · 붙여넣기의 줄바꿈) ───────────────────
       기본은 execCommand('insertLineBreak')(= `\n` 글자 · 네이티브 되돌리기). 다만 크롬은 줄바꿈 뒤에
       «줄을 세울 글자»가 없으면 `\n` 을 하나 더 둔다. 글 «끝»에서는 그게 맞다(캐럿이 설 빈 줄 — 저장 때
       꼬리 줄바꿈으로 털린다 · C8). 그런데 바로 뒤가 원자 노드일 때도 그러고, 그건 글 가운데라 그대로 저장된다
       ⇒ ⑴뒤가 원자 노드면 <br> 하나를 insertHTML 로 넣는다(실측: 덧줄바꿈 없음 · 캐럿은 그 뒤 · ⌘Z 한 번).
         ⑵어느 길이든 넣은 뒤에 «캐럿 뒤 글자가 넣기 전과 같은가»를 재서, 덧들어간 하나를 걷는다. */
    const insertBreak = () => {
      const tail0 = tailAsMemo();
      const next = atomBeside(1);
      if (next) {
        const brs0 = new Set(ta.querySelectorAll('br'));
        try { document.execCommand('insertHTML', false, '<br>'); } catch (_) { /* 아래가 가른다 */ }
        let br = Array.from(ta.querySelectorAll('br')).filter((b) => !brs0.has(b)).pop() || null;
        if (!br && next.isConnected) {
          /* 아무것도 안 들어갔다 — Range 로 직접(⌘Z 에 안 실린다) */
          br = document.createElement('br');
          next.parentNode.insertBefore(br, next);
        }
        /* ★캐럿은 «넣은 줄바꿈 바로 뒤»에 둔다 — 크롬은 넣고도 캐럿을 그 «앞»에 남길 때가 있다
           (insertAtom 과 같은 병 · 실측: 원자 노드를 지운 직후의 캐럿에서). */
        const selB = window.getSelection();
        if (br && selB) {
          const r = document.createRange();
          r.setStartAfter(br);
          r.collapse(true);
          selB.removeAllRanges();
          selB.addRange(r);
        }
      } else {
        document.execCommand('insertLineBreak');
      }
      /* 덧줄바꿈 걷기 — 캐럿 뒤에 «줄바꿈 아닌 글»이 있는데 그 앞에 줄바꿈이 하나 더 붙었을 때만.
         (캐럿 뒤가 비었거나 줄바꿈뿐이면 그 하나는 캐럿이 설 줄이다 — 둔다) */
      if (tail0 == null || tail0.replace(/\n+$/, '') === '' || tailAsMemo() !== '\n' + tail0) return;
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount || !sel.isCollapsed) return;
      const n = sel.anchorNode;
      const off = sel.anchorOffset;
      const extra = document.createRange();
      if (n.nodeType === 3 && n.data.charAt(off) === '\n') {
        extra.setStart(n, off);
        extra.setEnd(n, off + 1);
      } else {
        let c = n.nodeType === 3 ? (off >= n.data.length ? n.nextSibling : null) : n.childNodes[off];
        while (c && c.nodeType === 3 && !c.data) c = c.nextSibling;
        if (c && c.nodeType === 3 && c.data.charAt(0) === '\n') { extra.setStart(c, 0); extra.setEnd(c, 1); }
        else if (c && c.nodeType === 1 && c.tagName === 'BR') extra.selectNode(c);
        else return;
      }
      /* ★Range 로 직접 걷는다 — execCommand('delete') 로 걷으면 ⌘Z 가 «줄바꿈 둘»인 판을 한 번 거친다 */
      extra.deleteContents();
      extra.collapse(true);
      sel.removeAllRanges();
      sel.addRange(extra);
    };
    /* 토큰 줄을 캐럿 자리에 넣는다(붙여넣기). ★새 토큰 종류는 여기에 한 갈래를 더한다. */
    const insertTokens = (tokens) => {
      for (const t of tokens) {
        if (t.type === 'text') { if (t.text) document.execCommand('insertText', false, t.text); }
        else if (t.type === 'br') insertBreak();
        else if (t.type === 'check') insertAtom(_makeCheckNode(t.checked, t.raw));
        else if (t.type === 'img') { if (_isMemoImgSrc(t.src)) insertAtom(_makeImgNode(t.src, t.w)); }
      }
      scrubForeign();
    };

    /* ── 참고 이미지 붙여넣기 (1012t1A2) ───────────────────────────────────────
       그림은 «프로젝트 자산»으로 저장하고(assetsSaveCanvasImage → goya-asset:// 주소), 메모에는
       그 주소의 표식만 남긴다. ⛔data URL 로 메모에 싣지 않는다 — data-memo 는 캔버스 직렬화에
       그대로 실려 히스토리 표본마다 그림이 한 벌씩 붙는다. 그래서 IPC·프로젝트가 없으면 «안 넣는다». */
    const pasteImages = async (files) => {
      const api = window.electronAPI;
      const projectId = window.activeProjectId || new URLSearchParams(window.location.search).get('project') || null;
      if (!api || typeof api.assetsSaveCanvasImage !== 'function' || !projectId) {
        _toast('⚠️ 이미지는 저장된 프로젝트에서만 메모에 넣을 수 있습니다');
        return;
      }
      /* 기다리는 동안 캐럿이 딴 데로 갈 수 있다 — 붙인 «그 자리»를 쥐고 간다(Range 는 DOM 을 따라 움직인다) */
      const sel0 = window.getSelection();
      let at = null;
      if (sel0 && sel0.rangeCount && ta.contains(sel0.getRangeAt(0).commonAncestorContainer)) at = sel0.getRangeAt(0).cloneRange();
      if (!at) { at = document.createRange(); at.selectNodeContents(ta); at.collapse(false); }
      /* 한도를 넘길 그림은 «저장하기 전에» 거른다 — 자산 파일부터 쓰고 거절하면 메모에 안 쓰이는 파일이 남는다.
         표식 길이는 주소 꼴로 미리 어림한다(goya-asset://<프로젝트>/<16hex>.jpg). 어림이라 저장 뒤에도 한 번 더 잰다. */
      const estToken = _memoLen(window.SectionMemoFormat.imgToken(`goya-asset://${projectId}/${'0'.repeat(16)}.jpg`));
      const tooLong = () => _toast(`⚠️ 메모가 ${MAX_MEMO_LEN}자를 넘어 이미지를 더 넣을 수 없습니다`);
      for (const file of files) {
        if (file.size > MEMO_IMG_MAX_BYTES) {
          _toast(`⚠️ ${Math.round(MEMO_IMG_MAX_BYTES / 1024 / 1024)}MB 이하 이미지만 지원`);
          continue;
        }
        if (curLen() - (at.collapsed ? 0 : _memoLen(at.toString())) + estToken > MAX_MEMO_LEN) { tooLong(); break; }
        let url = null;
        try {
          const b64 = await _shrinkToJpegB64(file);
          const saved = await api.assetsSaveCanvasImage({ projectId, b64, mime: 'image/jpeg' });
          if (saved && saved.ok && typeof saved.url === 'string') url = saved.url;
        } catch (_) { url = null; }
        if (!_isMemoImgSrc(url)) { _toast('⚠️ 이미지를 저장하지 못했습니다'); continue; }
        /* 그 사이 모달이 닫혔으면 넣을 자리가 없다(자산 파일은 남는다 — 같은 바이트는 같은 이름이라 다시 붙여도 한 벌) */
        if (!ta.isConnected) return;
        const cut = at.collapsed ? 0 : _memoLen(at.toString());
        if (curLen() - cut + _memoLen(window.SectionMemoFormat.imgToken(url)) > MAX_MEMO_LEN) {
          tooLong();
          break;
        }
        ta.focus();
        const sel = window.getSelection();
        if (!sel) return;
        sel.removeAllRanges();
        sel.addRange(at);
        insertAtom(_makeImgNode(url));
        /* 다음 장은 방금 넣은 그림 «뒤»에 */
        if (sel.rangeCount && ta.contains(sel.getRangeAt(0).commonAncestorContainer)) at = sel.getRangeAt(0).cloneRange();
        scheduleCommit();
      }
    };

    /* ── `[]` → 체크박스 ───────────────────────────────────────────────────────
       «치는 순간»에만 바꾼다: 캐럿 바로 앞이 `[]` · `[ ]` · `[x]` 로 끝나게 `]` 를 쳤을 때.
       ⛔저장돼 있던 `[]` 글자나, 되돌리기로 돌아온 `[]` 는 안 바꾼다(그래서 `]` 입력만 본다). */
    const convertAtCaret = () => {
      const F = window.SectionMemoFormat;
      const sel = window.getSelection();
      if (!F || !sel || !sel.rangeCount || !sel.isCollapsed) return false;
      const node = sel.anchorNode;
      const off = sel.anchorOffset;
      if (!node || node.nodeType !== 3 || !ta.contains(node)) return false;
      const trig = F.checkTrigger(node.data.slice(0, off));
      if (!trig) return false;
      /* `[]`(2자)는 `[ ]`(3자)로 저장된다 — 한도 끝에서는 바꾸지 않는다 */
      if (curLen() - trig.len + 3 > MAX_MEMO_LEN) return false;
      const r = document.createRange();
      r.setStart(node, off - trig.len);
      r.setEnd(node, off);
      sel.removeAllRanges();
      sel.addRange(r);
      insertAtom(_makeCheckNode(trig.checked));
      return true;
    };

    ta.addEventListener('compositionstart', () => { composing = true; });
    ta.addEventListener('compositionend', (e) => {
      composing = false;
      if (typeof e.data === 'string' && e.data.endsWith(']')) convertAtCaret();
      scrubForeign();
      clampToLimit();
      scheduleCommit();
    });
    ta.addEventListener('input', (e) => {
      if (e.isComposing || composing) { refreshCount(); return; }
      if (e.inputType === 'insertText' && e.data === ']') convertAtCaret();
      /* 원자 노드는 늘 contenteditable=false 다 — 체크박스는 그 속성을 «떼고» 넣었다가 박으므로(insertAtom),
         다시 실행(⇧⌘Z)이 속성 없는 노드를 되살렸을 때를 여기서 메운다(속성이 없으면 그 안에 글이 쳐진다). */
      ta.querySelectorAll(ATOM_SEL).forEach((c) => {
        if (c.getAttribute('contenteditable') !== 'false') c.setAttribute('contenteditable', 'false');
      });
      scrubForeign();
      scheduleCommit();
    });
    /* 한도 — textarea 의 maxlength 를 대신한다(조합 중 입력은 못 막는다 → 조합이 끝날 때 clampToLimit 이 끝에서 자른다) */
    ta.addEventListener('beforeinput', (e) => {
      if (e.isComposing || composing) return;
      const t = e.inputType || '';
      if (!t.startsWith('insert')) return;
      const add = (t === 'insertLineBreak' || t === 'insertParagraph') ? 1 : _memoLen(e.data || '');
      if (!add) return;
      const sel = window.getSelection();
      const cut = sel && !sel.isCollapsed ? _memoLen(sel.toString()) : 0;
      if (curLen() + add - cut > MAX_MEMO_LEN) e.preventDefault();
    });
    /* 서식 단축키(⌘B · ⌘I · ⌘U · ⌘⇧X)는 메모에서 «아무 일도 안 한다» — 메모는 평문이다.
       ★둘 다 막아야 한다: preventDefault = 크롬의 기본 굵게/기울임/밑줄,
         stopPropagation = js/editor.js 의 전역 keydown(document · bubble 단계 — 실측)이 contenteditable 이면
         execCommand('bold') 등을 걸고 캔버스 히스토리를 한 칸 쌓는 것. 이 리스너는 그보다 먼저(대상 단계) 돈다.
       e.code 도 본다 — 한글 자판에서는 e.key 가 라틴 글자가 아닐 수 있다. */
    ta.addEventListener('keydown', (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
      const k = (e.key || '').toLowerCase();
      const is = (ch, code) => k === ch || e.code === code;
      const fmt = e.shiftKey ? is('x', 'KeyX') : (is('b', 'KeyB') || is('i', 'KeyI') || is('u', 'KeyU'));
      if (!fmt) return;
      e.preventDefault();
      e.stopPropagation();
    });
    /* 줄바꿈은 항상 «한 줄바꿈»으로 — 기본 동작(DIV 로 문단 쪼개기)을 쓰지 않는다 */
    ta.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.isComposing || composing || e.keyCode === 229) return;
      e.preventDefault();
      if (curLen() + 1 > MAX_MEMO_LEN) return;
      insertBreak();
      /* <br> 길(insertHTML)과 덧줄바꿈 걷기는 input 이 안 오거나 그 뒤에 일어난다 — 저장을 직접 예약한다 */
      scheduleCommit();
    });
    /* Backspace · Delete — 캐럿의 «지울 쪽» 이웃이 원자 노드이면 그 노드 하나만 지운다(재검 N2·N3).
       기본 동작은 그 자리에서 «다른» 체크박스를 복제하거나 헛돈다(위 atomBeside 머리말).
       ★수식키(⌘·⌃·⌥ = 줄·낱말 지우기)와 고른 범위가 있을 때는 기본 동작 그대로다. ⇧ 는 Backspace 와 같다. */
    ta.addEventListener('keydown', (e) => {
      if (e.key !== 'Backspace' && e.key !== 'Delete') return;
      if (e.isComposing || composing || e.keyCode === 229) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const atom = atomBeside(e.key === 'Backspace' ? -1 : 1);
      if (!atom) return;
      e.preventDefault();
      deleteAtom(atom);
      scheduleCommit();
    });
    /* 체크 토글 — mousedown 을 막아 캐럿·포커스를 그대로 둔다 */
    ta.addEventListener('mousedown', (e) => {
      if (e.target.closest && e.target.closest('.smp-check')) e.preventDefault();
    });
    ta.addEventListener('click', (e) => {
      const c = e.target.closest && e.target.closest('.smp-check');
      if (!c || !ta.contains(c)) return;
      c.setAttribute('aria-checked', c.getAttribute('aria-checked') === 'true' ? 'false' : 'true');
      delete c.dataset.raw;
      _wrapDoneRuns(ta);
      scheduleCommit();
    });
    /* 그림을 누르면 그 그림 하나가 선택된다 — 이어서 Delete/Backspace 로 지운다(자산 파일은 안 지운다) */
    ta.addEventListener('click', (e) => {
      const im = e.target.closest && e.target.closest('.smp-img');
      if (!im || !ta.contains(im)) return;
      const r = document.createRange();
      r.selectNode(im);
      const sel = window.getSelection();
      if (sel) { sel.removeAllRanges(); sel.addRange(r); }
    });
    /* 참고 이미지 크기 조절(1017t1b2 «크기 조절이 가능했으면 좋겠다») — 그림을 누르면 오른쪽 아래 모서리에
       손잡이 하나가 뜬다. 끌면 너비가 바뀌고(높이는 비율 그대로 · 고정 상한 320px 은 너비를 정한 그림엔 안 건다),
       놓으면 저장 글자 `![w=…](…)` 로 남는다(js/section-memo-format.js). 손잡이는 편집 칸 «밖»(팝오버)에 둔다 —
       편집 칸 안에 두면 글자·캐럿·직렬화에 섞인다. */
    const grip = document.createElement('span');
    grip.className = 'smp-img-grip';
    grip.title = '끌어서 크기 조절';
    let gripImg = null;
    const hideGrip = () => {
      if (gripImg) gripImg.classList.remove('smp-img-on');
      gripImg = null;
      grip.remove();
    };
    const placeGrip = () => {
      if (!gripImg || !gripImg.isConnected || !ta.contains(gripImg)) { hideGrip(); return; }
      const pr = pop.getBoundingClientRect();
      const ir = gripImg.getBoundingClientRect();
      const tr = ta.getBoundingClientRect();
      /* 그림 모서리가 편집 칸 밖으로 스크롤돼 나가면 손잡이도 감춘다(쥘 수 없는 자리에 뜨지 않게) */
      const off = ir.bottom < tr.top || ir.bottom > tr.bottom || ir.right < tr.left || ir.right > tr.right;
      grip.style.display = off ? 'none' : '';
      grip.style.left = (ir.right - pr.left) + 'px';
      grip.style.top = (ir.bottom - pr.top) + 'px';
    };
    const showGrip = (im) => {
      if (gripImg && gripImg !== im) gripImg.classList.remove('smp-img-on');
      gripImg = im;
      im.classList.add('smp-img-on');
      if (!grip.isConnected) pop.appendChild(grip);
      placeGrip();
    };
    /* 그림 밖을 누르거나 글을 고치면 손잡이를 거둔다(그림 하나를 고른 동안만 뜬다) */
    ta.addEventListener('mousedown', (e) => {
      const im = e.target.closest && e.target.closest('.smp-img');
      if (!im || im !== gripImg) hideGrip();
    });
    ta.addEventListener('input', hideGrip);
    ta.addEventListener('keydown', hideGrip);
    ta.addEventListener('scroll', placeGrip);
    grip.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); });
    grip.addEventListener('pointerdown', (e) => {
      if (!gripImg || e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      const im = gripImg;
      const F = window.SectionMemoFormat;
      const wMin = F && F.IMG_W_MIN ? F.IMG_W_MIN : 40;
      const cs = getComputedStyle(ta);
      /* 상한 = 편집 칸의 글 너비 — 그 이상은 max-width:100% 가 어차피 막는다(저장 값과 보이는 값이 갈리지 않게 여기서 자른다) */
      const wMax = Math.max(wMin, Math.floor(ta.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)));
      const x0 = e.clientX;
      const w0 = im.getBoundingClientRect().width;
      const w00 = _memoImgW(im);
      try { grip.setPointerCapture(e.pointerId); } catch (_) { /* 잡기 실패해도 move 는 온다 */ }
      const onMove = (ev) => {
        const w = Math.round(Math.min(wMax, Math.max(wMin, w0 + (ev.clientX - x0))));
        _setImgW(im, w);
        placeGrip();
      };
      const onUp = () => {
        grip.removeEventListener('pointermove', onMove);
        grip.removeEventListener('pointerup', onUp);
        grip.removeEventListener('pointercancel', onUp);
        if (_memoImgW(im) !== w00) scheduleCommit();
      };
      grip.addEventListener('pointermove', onMove);
      grip.addEventListener('pointerup', onUp);
      grip.addEventListener('pointercancel', onUp);
    });
    ta.addEventListener('click', (e) => {
      const im = e.target.closest && e.target.closest('.smp-img');
      if (!im || !ta.contains(im)) return;
      showGrip(im);
    });
    /* 그림이 다 실리면 높이가 바뀐다 — 손잡이 자리를 다시 잡는다 */
    ta.addEventListener('load', (e) => { if (e.target === gripImg) placeGrip(); }, true);
    /* 참고 이미지 확대(1017t1b2) — 더블클릭으로 임시 확대. 홑클릭은 위 선택을 그대로 둔다(P6 무회귀). */
    ta.addEventListener('dblclick', (e) => {
      const im = e.target.closest && e.target.closest('.smp-img');
      if (!im || !ta.contains(im)) return;
      _openMemoImgZoom(im.getAttribute('src'));
    });
    /* 복사·잘라내기 — 고른 범위를 «저장 글자»로 싣는다(체크박스 `[ ]`/`[x]` · 그림 표식).
       기본 복사는 화면 글자만 실어 원자 노드가 빠진다 ⇒ 다시 붙이면 체크박스·그림이 사라진다.
       text/html 은 안 싣는다 — 메모 밖에 붙일 때도 평문이다. */
    const selectionAsMemo = () => {
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount || sel.isCollapsed) return null;
      const r = sel.getRangeAt(0);
      if (!ta.contains(r.commonAncestorContainer)) return null;
      return rangeAsMemo(r);
    };
    const onCopyCut = (e) => {
      const text = selectionAsMemo();
      if (text == null || !e.clipboardData) return;   // 고른 것이 없으면 기본 동작 그대로
      e.clipboardData.setData('text/plain', text);
      e.preventDefault();
      e.stopPropagation();
      if (e.type !== 'cut') return;
      /* 지우기는 execCommand 로 = 네이티브 되돌리기에 실린다. 안 지워졌으면 Range 로 직접. */
      const before = _serializeEditor(ta);
      try { document.execCommand('delete'); } catch (_) { /* 아래가 가른다 */ }
      const sel = window.getSelection();
      if (_serializeEditor(ta) === before && sel && sel.rangeCount && !sel.isCollapsed) sel.getRangeAt(0).deleteContents();
      scheduleCommit();
    };
    ta.addEventListener('copy', onCopyCut);
    ta.addEventListener('cut', onCopyCut);
    /* 붙여넣기 — 그림 파일이 있으면 그림으로, 없으면 «평문»만 받는다. text/html 은 읽지 않는다
       (contenteditable 의 기본 붙여넣기는 남의 마크업을 그대로 들인다). */
    ta.addEventListener('paste', (e) => {
      e.preventDefault();
      /* ★파일은 «이 틱 안에서» 꺼낸다 — 처리기가 돌아간 뒤에는 클립보드 항목이 비워진다 */
      const cd = e.clipboardData;
      const imgs = [];
      for (const it of Array.from((cd && cd.items) || [])) {
        if (it.kind !== 'file' || !/^image\//.test(it.type)) continue;
        const f = it.getAsFile();
        if (f) imgs.push(f);
      }
      if (imgs.length) {
        /* 전역 붙여넣기(스크래치패드·캔버스)로 새지 않게 여기서 끝낸다 */
        e.stopPropagation();
        pasteImages(imgs);
        return;
      }
      const F = window.SectionMemoFormat;
      let text = (e.clipboardData && e.clipboardData.getData('text/plain')) || '';
      text = text.replace(/\r\n?/g, '\n');
      if (!text) return;
      const sel = window.getSelection();
      const cut = sel && !sel.isCollapsed ? _memoLen(sel.toString()) : 0;
      const room = MAX_MEMO_LEN - curLen() + cut;
      if (room <= 0) return;
      if (_memoLen(text) > room) text = Array.from(text).slice(0, room).join('');
      insertTokens(F ? F.tokenizeMemo(text) : [{ type: 'text', text }]);
      scheduleCommit();
    });
    ta.addEventListener('dragover', (e) => { e.preventDefault(); });
    ta.addEventListener('drop', (e) => { e.preventDefault(); });
    ta.addEventListener('blur', () => { clearTimeout(saveTimer); commit(); });
    // 모달 backdrop으로 감싸기 — 화면 중앙에 "열린다" 느낌
    const backdrop = document.createElement('div');
    backdrop.className = 'section-memo-backdrop';
    backdrop.appendChild(pop);
    document.body.appendChild(backdrop);
    pop._backdrop = backdrop;

    /* 참고 이미지 확대(1017t1b2) — 이 팝오버 하나에 딸린 상태.
       document·capture 의 Esc 리스너는 «등록 차례»로 돈다(같은 노드 — stopPropagation 으론
       먼저 등록된 쪽을 못 막는다) ⇒ 모달의 onKey 자체를 확대 여부로 가른다(아래). */
    let zoomBackdrop = null;
    const closeZoom = () => { if (zoomBackdrop) { zoomBackdrop.remove(); zoomBackdrop = null; } };
    const _openMemoImgZoom = (src) => {
      if (zoomBackdrop) return;
      const zb = document.createElement('div');
      zb.className = 'smp-img-zoom-backdrop';
      const zi = document.createElement('img');
      zi.src = src;
      zb.appendChild(zi);
      zb.addEventListener('mousedown', (e) => { if (e.target === zb) closeZoom(); });
      document.body.appendChild(zb);
      zoomBackdrop = zb;
      requestAnimationFrame(() => zb.classList.add('open'));
    };

    const closeModal = () => {
      closeZoom();
      hideGrip();
      clearTimeout(saveTimer); commit();
      document.removeEventListener('keydown', onKey, true);
      backdrop.classList.remove('open');
      // transition 끝난 후 제거 (CSS 200ms와 일치)
      setTimeout(() => { backdrop.remove(); }, 220);
      if (_activePop === pop) _activePop = null;
    };

    pop.querySelector('.smp-close').addEventListener('click', (e) => {
      e.stopPropagation();
      closeModal();
    });
    // 안쪽 클릭은 닫힘 방지
    pop.addEventListener('mousedown', e => e.stopPropagation());
    // backdrop 클릭으로 닫기
    backdrop.addEventListener('mousedown', (e) => {
      if (e.target === backdrop) closeModal();
    });
    // Esc 키로 닫기 — 확대가 열려 있으면 확대부터(모달은 그대로 둔다)
    const onKey = (ev) => {
      if (ev.key !== 'Escape') return;
      if (zoomBackdrop) { ev.stopPropagation(); closeZoom(); return; }
      ev.stopPropagation();
      closeModal();
    };
    document.addEventListener('keydown', onKey, true);

    _activePop = pop;
    // 다음 frame에 open class → CSS transition 트리거 (열리는 애니메이션)
    requestAnimationFrame(() => backdrop.classList.add('open'));
    setTimeout(() => {
      ta.focus();
      /* 캐럿을 글 끝으로 */
      const r = document.createRange();
      r.selectNodeContents(ta);
      r.collapse(false);
      const sel = window.getSelection();
      if (sel) { sel.removeAllRanges(); sel.addRange(r); }
    }, 60);
  };

  // 마이그레이션: 기존 저장 프로젝트의 toolbar에 📝 버튼 주입 (ai-section-fill 패턴 미러).
  function _ensureMemoButton(sec) {
    if (!sec) return;
    let tb = sec.querySelector(':scope > .section-toolbar');
    /* #324 — 툴바는 편집 UI 라 저장·클립보드·템플릿 글에 안 실린다(section-serialize.js) ⇒ 다시 붙이는 모든 길(열기·⌘Z·붙여넣기·템플릿)이 부르는 이 자리에서 빈 툴바를 세운다 · 🔒·✨ 는 제 _ensure* 가 */
    if (!tb) { if (!sec.classList?.contains('section-block')) return; tb = document.createElement('div'); tb.className = 'section-toolbar'; const hz = sec.querySelector(':scope > .section-hitzone'); if (hz) hz.after(tb); else sec.prepend(tb); }
    let btn = tb.querySelector('.st-memo-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.className = 'st-btn st-memo-btn';
      btn.title = '섹션 메모';
    }
    /* 123 ② 옛 저장본의 📝 글자 단추 → 새 판(block-factory 섹션 툴바)과 같은 선 SVG · 툴바는 히스토리 비교에서 벗겨지는 크롬(history.js _CHROME_RE)이라 ⌘Z 칸 0 */
    if (!btn.querySelector('svg')) btn.innerHTML = '<svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle"><path d="M7.4 1.5 H3 A1 1 0 0 0 2 2.5 V9.5 A1 1 0 0 0 3 10.5 H9 A1 1 0 0 0 10 9.5 V4.1"/><path d="M8.2 1.3 L10.7 3.8 L7.2 7.3 L5.6 7.7 L6 6.1 Z"/></svg>';
    // onclick은 직렬화(sanitizeCanvasHtml)가 on* 속성을 제거하므로 로드마다 항상 재설정.
    // 안 하면 버튼은 보이나 클릭 무반응 = "섹션 메모 패널 안 열림" 회귀.
    btn.setAttribute('onclick', 'window.toggleSectionMemoPopover(this)');
    // toolbar 맨 왼쪽으로 이동 — 항상 첫 자식
    /* ★«노드»가 아니라 «요소» 기준으로 자리를 본다 (T-140 둘째 축, 2026-09-22 실측)
       ⛔tb.firstChild 는 «단추»가 아니라 툴바 마크업의 «공백 텍스트노드»다. 그래서 이 줄이
         부를 때마다 참이 되어, 단추가 공백을 넘어 앞으로 튀고 공백 뭉치가 뒤로 밀린다.
         단추 «차례»는 그대로인데 childNodes 가 바뀌고, 직렬화는 그 텍스트노드를 그대로
         싣는다 ⇒ 비교자가 «길이 같고 내용 다른» 차이를 보고 빈 ⌘Z 칸을 하나 더 쌓는다.
       ★실측(2026-09-22, 뿌리 고침만 넣은 판 9624): 단추 차례는 ⌘Z 앞뒤 5/5 동일인데
         «빈 ⌘Z 칸»은 5/5 재현. 태그 단위 diff 가 «공백 줄 4개(−2/+2)»뿐이었다.
         rebind 한 번만 불러도 재현된다:
           before [TEXT,TEXT,memo,TEXT,ab,ai] → after [memo,TEXT,TEXT,TEXT,ab,ai]
       ⇒ firstElementChild 로 보면 «이미 첫 요소»일 때 안 건드린다. */
    if (tb.firstElementChild !== btn) tb.insertBefore(btn, tb.firstElementChild);
  }
  function _hydrateAllSectionsForMemoBtn() {
    document.querySelectorAll('.section-block').forEach(_ensureMemoButton);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      _hydrateAllSectionsForMemoBtn();
      setTimeout(_hydrateAllSectionsForMemoBtn, 1500);
    });
  } else {
    _hydrateAllSectionsForMemoBtn();
    setTimeout(_hydrateAllSectionsForMemoBtn, 1500);
  }
  window._ensureMemoButton = _ensureMemoButton;
  window._hydrateAllSectionsForMemoBtn = _hydrateAllSectionsForMemoBtn;
})();
