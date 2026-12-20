/* ══════════════════════════════════════
   TAB SYSTEM — 프로젝트 탭 관리
   (save-load.js에서 분리, 2025-03-31)

   의존성 접근:
   - window.activeProjectId  (save-load.js defineProperty getter/setter)
   - window.openTabs         (save-load.js defineProperty getter/setter)
   - window.IS_ELECTRON      (save-load.js)
   - window.serializeProject, window.saveProjectToFile, window.applyProjectData
   - window.loadProjectsList, window.goHome
   - window.initBranchStore  (branch-system.js)
   - window.buildLayerPanel, window.showToast
   - window.warnPendingVideoLossIf  (js/io/pending-video-warn.js — T-032 미확정 영상 알림)
══════════════════════════════════════ */

/* ── 상수 ── */
const MAX_TABS = 10;
const TAB_STATE_KEY = 'web-editor-open-tabs';
try { sessionStorage.setItem('gd-home-resumed', '1'); } catch {}   // #368 — 편집기로 시작한 창(?project= · MCP)의 홈 단추가 활성 탭으로 되튀지 않게(projects.html 첫 홈 이어 열기 표지)

/* ── 헬퍼: openTabs / activeProjectId 접근 ── */
function _getTabs()   { return window.openTabs; }
function _setTabs(v)  { window.openTabs = v; }
function _getActId()  { return window.activeProjectId; }
function _setActId(v) { window.activeProjectId = v; }

function saveTabState({ home = false } = {}) {
  // _cache는 크므로 제외하고 저장
  const slim = _getTabs().map(({ id, name }) => ({ id, name }));
  /* #368 다시 — 홈 단추(goHome)로 나가면 활성 탭 없음(null) = «홈에 있음» · 끄고 켜면 projects.html 첫 홈 되찾기가 탭으로 안 튐(새 키 0) */
  localStorage.setItem(TAB_STATE_KEY, JSON.stringify({ tabs: slim, activeId: home ? null : _getActId() }));
}

/* ── 고정 마크업 조각 ── 바깥 값이 «한 글자도» 안 들어간다(그래서 innerHTML 로 써도 된다). */
const TAB_DOC_SVG = `
  <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3" opacity="0.6" style="flex-shrink:0">
    <rect x="1" y="1" width="10" height="10" rx="1.5"/>
    <line x1="3.5" y1="4" x2="8.5" y2="4"/><line x1="3.5" y1="6.5" x2="8.5" y2="6.5"/><line x1="3.5" y1="9" x2="6.5" y2="9"/>
  </svg>`;
/* + 드롭다운 줄의 아이콘 — 탭 줄 것과 «모양은 같고 흐림·flex 속성이 없다»(옛 마크업 그대로). */
const TAB_MENU_DOC_SVG = `
  <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3">
    <rect x="1" y="1" width="10" height="10" rx="1.5"/>
    <line x1="3.5" y1="4" x2="8.5" y2="4"/><line x1="3.5" y1="6.5" x2="8.5" y2="6.5"/><line x1="3.5" y1="9" x2="6.5" y2="9"/>
  </svg>`;
const TAB_CLOSE_SVG = `
  <svg width="7" height="7" viewBox="0 0 8 8" fill="none" stroke="currentColor" stroke-width="1.5">
    <line x1="1" y1="1" x2="7" y2="7"/><line x1="7" y1="1" x2="1" y2="7"/>
  </svg>`;

/* ★[T-049 후속] 프로젝트 «이름»·«아이디»는 사용자가 적는 값이다 —
   템플릿 문자열로 HTML 에 이어붙이면 이름 안의 태그가 «마크업»으로 읽혀 그대로 돈다
   (CSP 가 script-src 'unsafe-inline' 이라 곧장 실행된다. 2026-09-21 실앱 재현:
    이런 이름의 프로젝트를 열면 document.title 이 페이로드대로 바뀌었다).
   ⛔이름을 «검사»해서 막지 않는다 — 그러면 손으로 적은 명부가 또 생긴다.
   ★대신 내는 자리에서 «항상 문자»로 넣는다: 이름은 textContent, 아이디는 dataset/클로저.
     성질로 막는 길이라 어떤 글자가 와도 마크업이 될 수 없다. */
function _buildTabEl(tab, actId) {
  const el = document.createElement('div');
  el.className = 'proj-tab' + (tab.id === actId ? ' active' : '');
  el.dataset.id = tab.id ?? '';              // 속성 — 파서를 안 거친다
  el.innerHTML = TAB_DOC_SVG;                // 고정 조각뿐
  const nameEl = document.createElement('span');
  nameEl.className = 'proj-tab-name';
  nameEl.textContent = tab.name ?? '';       // ★항상 문자
  el.appendChild(nameEl);
  const closeBtn = document.createElement('button');
  closeBtn.className = 'proj-tab-close';
  closeBtn.title = '닫기';
  closeBtn.innerHTML = TAB_CLOSE_SVG;
  // 예전엔 onclick="…closeTab('${tab.id}')" 였다 — 아이디가 JS 문자열 리터럴 밖으로 나갈 수 있었다.
  closeBtn.addEventListener('click', (ev) => { ev.stopPropagation(); closeTab(tab.id); });
  el.appendChild(closeBtn);
  return el;
}

function renderTabBar() {
  const bar = document.getElementById('tab-bar');
  if (!bar) return;
  const actId = _getActId();
  bar.replaceChildren(..._getTabs().map(tab => _buildTabEl(tab, actId)));

  // 탭 클릭 + 드래그 바인딩
  bar.querySelectorAll('.proj-tab').forEach(el => {
    el.addEventListener('click', () => switchTab(el.dataset.id));
    _bindTabDrag(el, bar);
  });

  updateProjectNameDisplay();
}

function updateProjectNameDisplay() {
  const el = document.getElementById('project-name-display');
  if (!el) return;
  const actId = _getActId();
  const tab = _getTabs().find(t => t.id === actId);
  el.textContent = tab?.name || 'Untitled';
  const idEl = document.getElementById('project-id-display');
  if (idEl) idEl.textContent = actId || '';
}

function startRenameProject() {
  const display = document.getElementById('project-name-display');
  const input   = document.getElementById('project-name-input');
  if (!display || !input) return;
  input.value = display.textContent;
  display.style.display = 'none';
  input.style.display = 'block';
  input.focus();
  input.select();
}

async function finishRenameProject() {
  const display = document.getElementById('project-name-display');
  const input   = document.getElementById('project-name-input');
  if (!display || !input || input.style.display === 'none') return;
  const newName = input.value.trim();
  input.style.display = 'none';
  display.style.display = '';
  /* ★340 — 빈 입력은 «취소»다. 옛 판은 'Untitled' 로 보냈고 가드가 막아 화면만 틀렸다. */
  if (!newName) return;

  const activeProjectId = _getActId();
  const tab = _getTabs().find(t => t.id === activeProjectId);
  const oldName = tab ? tab.name : display.textContent;
  if (tab) tab.name = newName;
  display.textContent = newName;
  renderTabBar();
  saveTabState();

  // 파일에도 저장
  const IS_ELECTRON = window.IS_ELECTRON;
  const PROJECTS_KEY = 'sangpe-projects';
  if (IS_ELECTRON && activeProjectId) {
    /* ★340 B — 본 프로세스가 한 틱에 읽고 쓴다(main.js projects:rename). ⛔여기서 왕복하지 마라. */
    let r = null;
    try { r = await window.electronAPI.renameProject({ projectId: activeProjectId, name: newName }); }
    catch (e) { r = { ok: false, error: e && e.message }; }
    if (!r || r.ok !== true) {
      // ★실패를 삼키지 않는다 — 화면을 디스크 값으로 되돌리고 말한다
      const t = _getTabs().find(x => x.id === activeProjectId);
      if (t && t.name === newName) t.name = oldName;
      if (_getActId() === activeProjectId) display.textContent = oldName;
      renderTabBar();
      saveTabState();
      window.showToast?.(`⚠️ 이름을 바꾸지 못했습니다: ${(r && r.error) || '알 수 없는 오류'}`);
    }
  } else if (activeProjectId) {
    const list = JSON.parse(localStorage.getItem(PROJECTS_KEY) || '[]');
    const p = list.find(p => p.id === activeProjectId);
    if (p) { p.name = newName; localStorage.setItem(PROJECTS_KEY, JSON.stringify(list)); }
  }
}

function cancelRenameProject() {
  const display = document.getElementById('project-name-display');
  const input   = document.getElementById('project-name-input');
  if (!display || !input) return;
  input.style.display = 'none';
  display.style.display = '';
}

function _bindTabDrag(el, bar) {
  let startX = 0, dragging = false, ghost = null, dragId = null;

  el.addEventListener('mousedown', e => {
    if (e.button !== 0) return;
    if (e.target.closest('.proj-tab-close')) return;
    startX = e.clientX;
    dragId = el.dataset.id;

    const onMove = (mv) => {
      const dx = mv.clientX - startX;
      if (!dragging && Math.abs(dx) < 6) return;

      if (!dragging) {
        dragging = true;
        el.classList.add('tab-dragging');

        // 고스트(복사본) 생성
        ghost = el.cloneNode(true);
        ghost.classList.add('tab-ghost');
        ghost.style.left = el.offsetLeft + 'px';
        bar.appendChild(ghost);
      }

      // 고스트 위치 업데이트
      const newLeft = el.offsetLeft + dx;
      ghost.style.left = Math.max(0, newLeft) + 'px';

      // 삽입 위치 계산
      const tabs = [...bar.querySelectorAll('.proj-tab:not(.tab-ghost)')];
      const mouseX = mv.clientX;
      let targetIdx = _getTabs().findIndex(t => t.id === dragId);
      tabs.forEach((t, i) => {
        const rect = t.getBoundingClientRect();
        if (mouseX > rect.left + rect.width / 2) targetIdx = i;
      });

      // 드래그 중 순서 미리보기 (DOM 순서 변경 없이 스타일만)
      tabs.forEach((t, i) => t.classList.remove('tab-drop-before', 'tab-drop-after'));
      const fromIdx = _getTabs().findIndex(t => t.id === dragId);
      if (targetIdx !== fromIdx) {
        const indicator = tabs[targetIdx];
        if (indicator) {
          indicator.classList.add(targetIdx > fromIdx ? 'tab-drop-after' : 'tab-drop-before');
        }
      }
    };

    const onUp = (up) => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);

      if (!dragging) return;
      dragging = false;
      el.classList.remove('tab-dragging');
      ghost?.remove();
      ghost = null;

      // 최종 삽입 위치 결정
      const tabs = [...bar.querySelectorAll('.proj-tab:not(.tab-ghost)')];
      const mouseX = up.clientX;
      const openTabs = _getTabs();
      const fromIdx = openTabs.findIndex(t => t.id === dragId);
      let toIdx = fromIdx;
      tabs.forEach((t, i) => {
        const rect = t.getBoundingClientRect();
        if (mouseX > rect.left + rect.width / 2) toIdx = i;
      });

      if (toIdx !== fromIdx) {
        const [moved] = openTabs.splice(fromIdx, 1);
        openTabs.splice(toIdx, 0, moved);
        saveTabState();
      }
      renderTabBar();
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  });
}

// 복원 세대 카운터 — 빠른 탭 전환 시 이전 탭의 지연 재시도(rAF/setTimeout)가
// 새 탭 적용 후 실행되어 stale scrollTop/scrollLeft를 덮어쓰는 것을 방지 (Codex 리뷰)
let _viewRestoreGen = 0;

function _restoreViewState(tab) {
  const gen = ++_viewRestoreGen; // 새 복원 시작 = 이전 탭의 pending 재시도 전부 무효화
  if (!tab?._viewState) return;
  const { zoom, panX, panY, scrollTop = 0, scrollLeft = 0, panRoom = null } = tab._viewState;
  // applyZoom → _syncScalerHeight가 scaler 레이아웃 높이를 동기화(reflow)해
  // scrollHeight가 확보된 뒤 스크롤을 세팅할 수 있다 (editor.js C20 참조)
  if (window.applyZoom) window.applyZoom(zoom);
  if (window.setPanOffset) window.setPanOffset(panX, panY);
  /* ★[FIX-⑴] 저장된 scrollTop/Left 는 «저장 시점의 팬 여백»을 전제로 한 절대 좌표다.
     여지는 모듈 전역이라 다른 탭에서 줄어들 수 있다 ⇒ 좌표를 세우기 전에 그 전제부터 세운다. */
  if (panRoom && window.setPanRoom) window.setPanRoom(panRoom);
  const wrap = document.getElementById('canvas-wrap');
  if (!wrap) return;
  wrap.scrollTop = scrollTop;
  wrap.scrollLeft = scrollLeft;
  // 이미지 비동기 로드/lazy-sections로 scrollHeight가 늦게 늘어나 세팅이 클램프됐을 때만 재적용.
  // '세팅 직후 클램프 증거'가 있을 때만 재시도 — 복원 성공 후 사용자가 스크롤한 값은 덮어쓰지 않음.
  let needRetry = Math.abs(wrap.scrollTop - scrollTop) > 1;
  const retry = () => {
    if (gen !== _viewRestoreGen) return; // 다른 탭 복원이 시작됨 — stale 재시도 무효
    if (!needRetry) return;
    if (wrap.scrollHeight - wrap.clientHeight >= scrollTop) {
      wrap.scrollTop = scrollTop;
      wrap.scrollLeft = scrollLeft;
      needRetry = Math.abs(wrap.scrollTop - scrollTop) > 1;
      /* ★[M35] 재시도는 «150ms 뒤»에 scrollLeft 를 다시 세운다 — 그 순간 dx 가 또 바뀐다.
         applyZoom/setPanOffset 이 건 갱신은 이미 지나갔으므로 여기서 한 번 더 건다. */
      window.scheduleNotchUpdate?.();
    }
  };
  requestAnimationFrame(retry);
  setTimeout(retry, 150);
}

/* ★360 — 전환 세대 · 첫 로드 중인 탭. 첫 로드 await 사이에 다른 탭을 누르면 늦게 끝난 로드가 활성 탭 캔버스에 앞 프로젝트를 올렸고,
   다음 편집 저장이 그 탭 파일을 앞 프로젝트 내용으로 덮었다(앱 실측 · ~/gd-lane/imac-gd-L1/359). 시험: tests/dom/switchtab-first-load-race-360. */
let _switchGen = 0;
let _firstLoadingTabId = null;

async function switchTab(id) {
  if (id === _getActId()) return;
  const _gen = ++_switchGen;
  // 스크래치패드 '로드'(switchScratch)는 currentPageId 정해진 후(applyProjectData 다음)로 미룸 —
  // 여기서 호출하면 pageId=undefined로 키 불일치 발생해 데이터 못 찾음.
  // 단 이전 프로젝트 스크래치의 '저장+DOM제거'는 새 pageId 불필요 → 아래 캔버스 클리어 시점에
  // flushScratchForSwitch로 즉시 수행 (탭 전환 잔상 방지)

  // 현재 탭 메모리 캐시 저장 + 파일 비동기 저장
  const openTabs = _getTabs();
  const curTab = openTabs.find(t => t.id === _getActId());
  const prevProjectId = _getActId(); // activeProjectId 변경 전 캡처 (S10 race condition 방지)
  /* ★T-032(2026-09-22) — 여기도 «나가는 입구»다. 바로 아래 serializeProject() 가 T-012 세척을
     거치므로 미확정 영상의 원본이 탭 캐시·파일 양쪽에서 빠진다. 실측(dev 12865a1, 포트 9643):
     미확정 영상을 둔 채 다른 프로젝트 탭으로 갔다 «돌아오면» data-asset-type 이 사라지고
     data-img-src 가 10,270자 → 0자가 됐는데 알림은 0건이었다 — 홈·⌘S·창닫기만 막혀 있었다.
     ⛔알림은 «세척 전»에 띄워야 한다 — 뒤로 가면 판정할 영상이 이미 캔버스에서 지워져 있다.
     ★탭 닫기(closeTab)와 다른 프로젝트 열기(openTabForProject)도 이 함수로 수렴하므로 같이 막힌다
       (탭이 하나뿐일 때의 닫기는 goHome 으로 빠져 그쪽 알림이 받는다).
     ⚠️페이지 전환(save-load.js switchPage)에는 «일부러» 안 넣는다 — 실측에서 사이드카가
       원본을 그대로 되살려 영상이 안 사라진다(data-img-src 10,270자 유지). 안 사라지는데
       「사라집니다」라고 알리면 그게 거짓말이다. 회귀: tests/unit/video-pending-warn.test.mjs(S-11)
     ⛔import 로 끌어오지 «마라» — 이 파일은 tests/dom/tab-name-injection.dom.spec.js 가
       about:blank 에 «홀로» 얹어 검사한다. 거기선 './io/...' 가 안 풀려 모듈이 통째로 죽고
       renderTabBar 까지 사라진다(실측: T049-DOM-2·3 빨강). 이 파일의 규약대로 window 경유다
       — 문구·판정·래치는 여전히 js/io/pending-video-warn.js 한 곳에만 있다. */
  /* ★360 — 아직 안 읽힌 탭을 떠날 때는 직렬화하지 않는다: 캔버스는 비었고 state 는 앞 프로젝트다. 캐시가 없으니 돌아오면 파일에서 읽는다. */
  if (curTab && curTab.id !== _firstLoadingTabId) {
    window.warnPendingVideoLossIf?.(document.getElementById('canvas'));
    curTab._cache = window.serializeProject();
    // DEF-03: 변경이 없으면 파일 재기록 생략 (무편집 방문이 updatedAt/파일을 오염시키는 문제). 메모리 캐시는 항상 갱신.
    if (window.hasUnsavedChanges?.() ?? true) {
      window.saveProjectToFile(curTab._cache, { skipThumbnail: true, projectId: prevProjectId }); // 파일 저장은 await 안 함 (비동기)
    }
    // 캔버스 뷰 상태 저장 (줌 + 팬 오프셋 + 스크롤 위치)
    // 스크롤의 1차 저장소는 #canvas-wrap.scrollTop/Left (휠 핸들러가 pan보다 먼저 흡수) —
    // 아래 canvasEl.innerHTML='' 로 콘텐츠가 비면 scrollTop이 0으로 클램프되므로 여기서 미리 캡처
    const pan = window.getPanOffset?.() || { x: 0, y: 0 };
    const curWrap = document.getElementById('canvas-wrap');
    curTab._viewState = {
      zoom: window.currentZoom || 40, panX: pan.x, panY: pan.y,
      scrollTop: curWrap?.scrollTop || 0, scrollLeft: curWrap?.scrollLeft || 0,
      // [FIX-⑴] 위 스크롤 좌표가 «전제한» 팬 여백 — 복원 때 좌표보다 «먼저» 되세운다
      panRoom: window.getPanRoom?.() || null
    };
  }

  _firstLoadingTabId = null;
  _setActId(id);
  _viewRestoreGen++; // 활성 탭 변경 즉시 이전 탭의 pending 스크롤 재시도 무효화 (proj 없는 분기 포함)
  history.replaceState(null, '', '?project=' + id);
  // ★여기서 URL·activeProjectId 는 벌써 «새 프로젝트»인데 캔버스는 아직 비어 있다(아래 await 구간).
  //   부트 경로와 «같은 구멍»이라 같은 레지스트리로 닫는다 — 대기자는 settle 만 본다.
  const _loadSeq = window.gdtProjectReady?.begin(id, 'tab');
  /* ★COLLAB-SYNC-OLD-GAPS ⑷ — 협업 동기화는 주소(부팅)·초대 수락에서만 붙었다 → 협업 프로젝트로 탭을 옮겨 오면 그 편집이 안 올라갔다(sync.js 주석이 인정).
     주소가 새 프로젝트로 바뀌고 «읽는 중»이 선 «뒤»에 붙인다 — start 가 읽는 중을 보고 첫 재개를 로드 끝까지 미룬다(_resumeOwed). 보통 프로젝트면 앞 동기화만 멈춘다(not_linked). */
  window.collabSync?.autoStart?.();
  const _settle = (detail) => { window.gdtProjectReady?.settle(_loadSeq, 'ready', detail); };
  // 던지고 끝나면 phase 가 'loading' 으로 굳어 대기자가 영원히 매달린다 — 실패도 «닫는다».
  const _settleErr = (detail) => { window.gdtProjectReady?.settle(_loadSeq, 'error', detail); };

  // 이미지 편집 모드 리스너 정리 (메모리 누수 방지)
  const canvasEl = document.getElementById('canvas');
  if (canvasEl) {
    canvasEl.querySelectorAll('.pos-dragging').forEach(ab => {
      if (ab._posDragCleanup) { ab._posDragCleanup(); ab._posDragCleanup = null; }
      if (ab._exitPosDrag)    { document.removeEventListener('click', ab._exitPosDrag); ab._exitPosDrag = null; }
      if (ab._exitPosDragEsc) { document.removeEventListener('keydown', ab._exitPosDragEsc); ab._exitPosDragEsc = null; }
      ab._posDragging = false;
    });
  }
  // 즉시 캔버스 클리어 (이전 탭 내용이 잠깐 보이지 않도록)
  // autoSaveObserver가 빈 캔버스를 파일에 덮어쓰지 않도록 억제
  /* ★[H6] 억제를 «손으로» 켜고 끄지 않는다 — 이 함수는 아래에서 두 번 나가고(캐시 분기 return),
   *   그 사이에 «던지는» 자리가 둘 있다: targetTab._cache 의 JSON.parse 와
   *   loadProject(...).catch(e => { _settleErr(...); throw e; }) — ★후자는 «일부러» 던진다.
   *   예전엔 그 둘 중 하나만 터져도 억제가 true 로 남아 자동저장이 조용히 멎었다(고착).
   *   ⛔finally 는 «안전망»이다. 정상 경로의 해제 «시점»은 아래 두 자리 그대로 둔다 —
   *     applyProjectData 가 rAF 로 푸는 자기 창과 겹치는 타이밍이라 앞당기면 안 된다. */
  /* N4 — 열기가 던지면(정리 실패 등) 캔버스는 이미 비웠다 ⇒ 이 탭을 «못 읽은 판»으로 쥔다: 저장 거절(saveProjectToFile 'tab-not-loaded')·입력 막음 · 알림은 applyProjectData 가 */
  /* r3 R3-6 — 이 길은 캔버스를 이미 비운 뒤라 «화면 그대로»가 아니다 ⇒ 사실대로 덮어 알린다(같은 토스트 자리 · 마지막 글이 남음) */
  const _applyOrHold = (d) => { try { window.applyProjectData(d); } catch (e) { window.holdTabFirstLoading?.(id); window.showToast?.(e?.sanRefused ? '⚠️ 안전하게 읽지 못한 내용이 있어 이 탭을 열지 않았습니다 — 파일은 그대로 · 탭은 읽지 않은 상태로 둡니다(저장 안 함)' : '⚠️ 이 탭을 열지 못했습니다 — 파일은 그대로입니다'); /* r6 R5-3 — 정리 거부가 아닌 실패도 한 줄 */ throw e; } };
  const _asTok = window.AutoSaveSuppress.begin('tab-switch');
  try {
    if (canvasEl) canvasEl.innerHTML = '';
    // propPanel 클리어 — 이전 탭의 속성 패널 내용이 잔존하지 않도록
    const propPanel = document.querySelector('#panel-right .panel-body');
    if (propPanel) propPanel.innerHTML = '';
    // 이전 프로젝트 스크래치 즉시 제거 + 백그라운드 저장 (탭 전환 잔상 방지). 완료 대기 불필요 —
    // IndexedDB는 같은 store의 트랜잭션을 생성 순서대로 직렬화하므로 이후 switchScratch의 read와 race 없음
    window.flushScratchForSwitch?.().catch(e => console.warn('[switchTab] scratch flush 실패:', e));
    if (window.buildLayerPanel) window.buildLayerPanel();

    renderTabBar();
    saveTabState();

    const targetTab = openTabs.find(t => t.id === id);
    const _runAfterLs = (after) => {
      if (!after) return;
      after(() => _gen === _switchGen && _getActId() === id).then((done) => { if (done && targetTab?._afterLs === after) targetTab._afterLs = null; });
    };

    /* 남은 본으로 연 탭 — 폴더가 돌아왔으면 그 캐시는 파일보다 낡았다. 그대로 쓰면 첫 편집이 돌아온 파일을 덮는다(앱 재현). 파일로 다시 연다. */
    if (targetTab?._goneCopy && await window.electronAPI?.projectFolderState?.(id) === 'ok') {
      if (_gen !== _switchGen) return;
      targetTab._cache = null; targetTab._afterLs = null;   // _goneCopy 는 파일을 읽은 뒤 걷는다 — 그 전에 걷으면 줄 선 저장이 표시 없이 덮는다(적대 리뷰 ①)
    }
    // 메모리 캐시 있으면 즉각 복원 (파일 I/O 없음)
    if (targetTab?._cache) {
      _applyOrHold(JSON.parse(targetTab._cache));
      window.AutoSaveSuppress.end(_asTok);   // 캐시 분기: 예전 `= false` 와 «같은 자리»
      Promise.resolve(window.electronAPI?.projectFolderState?.(id)).then((s) => {   // 파일을 안 읽는 분기라 폴더가 없어도 모른다 — 탭을 막지 않고 묻는다
        /* ★-02(미카사 int-3 R19 1:1) — 캐시로 연 탭도 폴더가 없으면 «남은 본»이다. 옛 판은 안내만 띄우고 표시를 안 달아,
             폴더가 같은 자리로 돌아온 뒤 그 탭의 편집이 표시 없이 나가 돌아온 파일을 덮었다(안내·«폴더 없던 때» 0). 표시는 파일을 읽어야 걷힌다(아래 최초 로드). */
        if (s === 'missing' && targetTab) targetTab._goneCopy = true;
        if (s === 'missing' && _getActId() === id) window.showStatusToast?.(window.missingFolderNotice?.(targetTab.name));
      }).catch(() => {});
      _runAfterLs(targetTab._afterLs);   // 첫 로드 직후 떠나 못 끝낸 복구 저장(앱 3/3)
      window.initBranchStore();
      _restoreViewState(targetTab);
      requestAnimationFrame(() => { if (window.buildLayerPanel) window.buildLayerPanel(); });
      // currentPageId 정해진 시점에 스크래치패드 전환 (await로 race 방지)
      try { await window.switchScratch?.(id, window.state?.currentPageId); }
      finally { _settle('tab-cache'); }
      if (_gen === _switchGen && _getActId() === id) _outsideCheck(id);   // 리뷰 53-r1 ② 캐시 길은 파일을 안 읽는다 — 돌아올 때(focus)와 같은 확인
      return;
    }

    // 최초 로드: 파일에서 읽기 ({open:true} — 열 때 외부화 정책은 이 로드에서만 돈다)
    let proj = null;
    let _afterLs = null;
    if (window.IS_ELECTRON) {
      _firstLoadingTabId = id;
      /* 그 프로젝트의 앞 저장이 끝날 때까지 안 읽는다 — 먼저 읽으면 그 저장보다 낡은 화면이고, 거기서 쓰면 그 저장을 덮고(앱 3/3) 안 쓰면 받은 편집을 버린다(리뷰).
         기다리는 동안 입력은 게이트가 막는다. 다른 탭으로 가면 곧바로 그만둔다 — 오래 끌면 이 억제 토큰이 남아 그 탭 게이트가 안 풀린다. */
      const _waitFrom = Date.now();
      for (let _said = false; (await window.waitSavesFor?.(id, 100)) === false;) {
        if (_gen !== _switchGen) return;
        if (!_said && Date.now() - _waitFrom > 15000) { _said = true; window.showToast?.('⏳ 앞 저장이 아직 안 끝나 기다립니다 — 끝나면 파일을 읽어 엽니다. 그동안 이 탭은 편집이 막힙니다.'); }
      }
      if (_gen !== _switchGen) return;
      proj = await window.loadProjectForOpen(id)   // ★E170 — 열기 로드 한 자리(복구 알림 포함 · save-load.js)
        .catch(e => { _settleErr('tab-load-failed:' + ((e && e.message) || e)); throw e; });
      if (_gen !== _switchGen) return;   // ★360 — 그사이 다른 탭으로 갔다. 이 로드는 버린다(억제 토큰은 아래 finally 가 닫는다).
      _firstLoadingTabId = null;
      if (targetTab && proj?.name) targetTab.name = proj.name;
      if (targetTab && proj) targetTab._goneCopy = false;   // 앞 저장이 다 끝나고(waitSavesFor) 파일을 읽었다 — 이제 남은 본이 아니다
      renderTabBar();
    } else {
      proj = window.loadProjectsList().find(p => p.id === id) || null;
      if (targetTab && proj?.name) targetTab.name = proj.name;
    }
    /* 폴더가 앱 밖에서 없어진 탭 — 빈 화면으로 열면 첫 편집이 남은 LS 본까지 빈 판으로 덮는다(앱 3/3). 본이 있으면 그것으로 열고, 없으면 지운 프로젝트와 같이 탭을 닫고 알린다. */
    const _gone = (!proj && window.IS_ELECTRON) ? await window.projectGoneCopy?.(id) : null;
    if (_gen !== _switchGen) return;
    if (_gone?.data) {
      if (targetTab) { targetTab._cache = JSON.stringify(_gone.data); targetTab._goneCopy = true; }
      _applyOrHold(_gone.data);
      _restoreViewState(targetTab);
      window.showStatusToast?.(window.missingFolderNotice?.(targetTab?.name));
    } else if (proj) {
      /* 충돌로 파일이 낡았으면 localStorage 본으로 복구 — 부팅과 같은 판정. 표시 없는 옛 본은 파일(복원한 파일을 이기면 안 된다). 판정이 던지면 파일로 연다. */
      let _lsData = null;
      try { _lsData = window.pickLsOverFile?.(proj, id, { unmarkedWins: false }) || null; } catch (e) { console.warn('[tab] 복구 판정 실패 — 파일로 연다:', e); }
      _afterLs = _lsData ? window.prepareLsWin(_lsData, proj, id) : null;
      if (targetTab) targetTab._afterLs = _afterLs;
      const data = _lsData || (proj.version === 2 && proj.pages ? proj : proj.snapshot ? JSON.parse(proj.snapshot) : proj);
      if (targetTab) targetTab._cache = JSON.stringify(data);
      _applyOrHold(data);
      _restoreViewState(targetTab);
    } else {
      // 프로젝트 없으면 캔버스 초기화
      if (canvasEl) canvasEl.innerHTML = '';
      if (window.buildLayerPanel) window.buildLayerPanel();
      /* ★J336C — 위 applyProjectData 길(save-load.js)과 같게 이력도 지운다. 안 지우면 ⌘Z 가 앞 탭의 글을
         빈 화면에 되살리고 ⌘S 가 그 글을 이 프로젝트 자리에 쓴다(폴더를 앱 밖에서 지운 탭 · 앱 실측 3/3). */
      window.resetAllPageHistory?.();
      window.clearHistory?.();
    }
    window.AutoSaveSuppress.end(_asTok);     // 파일 분기: 예전 `= false` 와 «같은 자리»
    _runAfterLs(_afterLs);
    window.initBranchStore();
    // 파일 로드 분기에서도 스크래치 전환 (currentPageId는 applyProjectData가 set한 후)
    try { await window.switchScratch?.(id, window.state?.currentPageId); }
    finally { _settle(proj ? 'tab-file' : 'tab-missing'); }
    if (_gone?.state === 'foreign') window.setAwayTabs?.([...(window.awayTabs?.() || []).filter(t => t.id !== id), { id, name: targetTab?.name }]);
    if (_gone && !_gone.data) queueMicrotask(() => Promise.resolve(closeDeletedProjectTab(id, _gone.state === 'foreign' ? { notice: window.foreignTabNotice?.(targetTab?.name), keepLs: true } : undefined)).catch(e => console.warn('[tab] 없어진 프로젝트 탭 닫기 실패:', e && e.message)));
  } finally {
    /* ★이미 위에서 정상 해제됐으면 여기선 «아무 일도 안 한다»(토큰이 한 번만 먹는다). */
    window.AutoSaveSuppress.end(_asTok);
    /* ★363 — 적용이 던지면 settle 없이 나간다. 그대로 두면 입력이 영영 막힌다(지난 로드·이미 닫힌 로드는 건드리지 않는다). */
    const _pl = window.gdtProjectReady?.get();
    if (_pl && _pl.seq === _loadSeq && _pl.phase === 'loading') _settleErr('tab-threw');
  }
}

async function closeTab(id) {
  const openTabs = _getTabs();
  const idx = openTabs.findIndex(t => t.id === id);
  if (idx === -1) return;
  if (window.IS_ELECTRON) {   // 폴더 없이 본만 남은 탭 — 닫기 전에 파일로. 못 내리면 안 닫는다(닫으면 그 본을 잃는다)
    const _filed = await window.fileGoneCopy?.(id, openTabs[idx].name);
    if (_filed?.ok === false) { window.showToast?.(`⚠️ 탭을 닫지 않았습니다 — 남은 내용을 파일로 내리지 못했습니다(${_filed.reason || '저장 실패'}).`); return; }
  }
  if (openTabs.length === 1) { if (window.confirmLeaveWhileGenerating?.() === false) return; _setTabs([]); saveTabState(); window.goHome(); return; }
  if (id === _getActId()) {
    const nextTab = openTabs[idx + 1] || openTabs[idx - 1];
    /* 다음 탭을 못 읽어도 닫기는 끝낸다 — switchTab 이 실패를 일부러 던진다(말은 게이트가 했다). 못 옮겨 갔으면 닫으면 안 된다. */
    try { await switchTab(nextTab.id); }
    catch (e) { console.warn('[closeTab] 다음 탭 열기 실패:', e && e.message); if (_getActId() === id) return; }
    if (_getActId() === id) return;   // 다음 탭이 앞 저장을 기다리는 동안 이 탭으로 돌아왔다 — 활성 탭을 목록에서 빼면 떠날 때 저장을 건너뛰어 편집을 잃는다
  }
  const closed = openTabs[idx];
  _setTabs(_getTabs().filter(t => t.id !== id));
  renderTabBar();
  saveTabState();
  await window.keepFailedCopyOnClose?.(id, closed.name, closed._cache);   // 저장이 실패로 끝난 탭이면 그 본을 비상 사본으로 — 닫은 탭은 종료 때 아무도 안 본다
}

/* ★연 채 삭제(현빈 결정 2026-11-03) — main 이 부른다. 저장 없이 탭을 닫고 알린다.
   목록에서 먼저 빼므로 switchTab 이 나가는 탭을 직렬화·저장하지 않는다. 마지막 탭이면 갤러리로 간다(goHome 은 저장하므로 안 쓴다). */
async function closeDeletedProjectTab(id, opts) {
  const tabs = _getTabs();
  const idx = tabs.findIndex(t => t.id === id);
  if (idx === -1) return false;
  const active = id === _getActId();
  const lost = !window.isTabFirstLoading?.(id) && !!(active ? window.hasUnsavedChanges?.() : window.projectSaveUnsettled?.(id));
  const msg = opts?.notice || window.deletedTabNotice?.(tabs[idx].name, lost);
  const next = tabs[idx + 1] || tabs[idx - 1];
  _setTabs(tabs.filter(t => t.id !== id));
  /* 지운 프로젝트의 탭과 본을 디스크까지 지금 내린다 — 60초 안에 죽으면 다음 부팅이 옛 탭·옛 본을 읽어 영구 삭제한 프로젝트를 «앱 밖에서 없어진 것»으로 되살렸다(앱 재현). */
  try { if (!opts?.keepLs) { const k = 'web-editor-autosave__' + id; localStorage.removeItem(k); localStorage.removeItem(k + '_ts'); window.forgetFailedSave?.(id); } saveTabState(); window.electronAPI?.flushLocalStorage?.(); } catch (_) {}
  if (active && !next) {
    _setActId(null);   // beforeunload 저장도 멈춘다
    saveTabState();
    if (msg) localStorage.setItem('gd-deleted-tab-notice', msg);   // 갤러리가 띄운다
    setTimeout(() => { window.location.href = 'pages/projects.html'; }, 0);
    return true;
  }
  if (active) { try { await switchTab(next.id); } catch (e) { console.warn('[closeDeletedProjectTab] 다음 탭 열기 실패:', e && e.message); } }
  renderTabBar();
  saveTabState();
  if (msg) window.showStatusToast?.(msg);
  return true;
}

async function openTabForProject(id) {
  if (_getTabs().find(t => t.id === id)) { await switchTab(id); return; }
  if (_getTabs().length >= MAX_TABS) {
    window.showToast?.(`탭은 최대 ${MAX_TABS}개까지 열 수 있어요`);
    return;
  }
  let name = 'Untitled';
  if (window.IS_ELECTRON) {
    const proj = await window.electronAPI.loadProject(id);
    if (proj?.name) name = proj.name;
  } else {
    const proj = window.loadProjectsList().find(p => p.id === id);
    if (proj?.name) name = proj.name;
  }
  _getTabs().push({ id, name });
  await switchTab(id);
}

/* ── 빈 프로젝트 «한 벌» — 신규 생성의 정본 모양 ──
   ★여기가 유일한 정본이다. 예전엔 「새 프로젝트」 경로마다 이 리터럴을 복사해 뒀는데,
     복사본이 갈리면 «어느 경로로 만들었느냐»에 따라 에디터가 다르게 군다
     (실제로 projects.html 복사본은 bg 가 다르다). 새 경로(초대 수락 = js/collab/accept.js)는
     복사하지 말고 이 함수를 부른다.
   ★[M58] 그 「bg 가 다르다」는 경고가 «사실이었다» — 실측 결과 네 벌 네 색이었다.
     이제 bg 는 js/feature-flags.js 의 window.PAGE_BG_DEFAULT «하나»에서 온다. 리터럴 금지. */
/* ★빈 프로젝트 모양은 js/io/empty-project.js 한 벌(2026-10-06 SIX ① — 목록 화면도 같은 공장을 쓰게 올림).
   이 모듈은 그걸 «읽기만» 한다. ⛔여기서 다시 정의하지 마라(두 벌이 되면 목록과 편집기의 새 프로젝트가 갈린다). */
const buildEmptyProject = (id, name) => window.buildEmptyProject(id, name);

/* ── 새 프로젝트를 직접 생성하고 탭으로 열기 ── */
async function createNewProjectTab() {
  document.getElementById('tab-add-wrap').classList.remove('open');
  if (_getTabs().length >= MAX_TABS) {
    window.showToast?.(`탭은 최대 ${MAX_TABS}개까지 열 수 있어요`);
    return;
  }
  const PROJECTS_KEY = 'sangpe-projects';
  const id = 'proj_' + Date.now();
  const proj = buildEmptyProject(id, 'Untitled');
  if (window.IS_ELECTRON) {
    await window.electronAPI.saveProject(proj);
  } else {
    const list = JSON.parse(localStorage.getItem(PROJECTS_KEY) || '[]');
    list.push(proj);
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(list));
  }
  await openTabForProject(id);
}

const NEW_PROJECT_BTN_HTML = `
  <div class="tab-add-item tab-add-new" onclick="createNewProjectTab()">
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="2">
      <line x1="5" y1="1" x2="5" y2="9"/><line x1="1" y1="5" x2="9" y2="5"/>
    </svg>
    <span class="tab-add-item-name">새 프로젝트 만들기</span>
  </div>`;

/* ── + 버튼 드롭다운 ── */
async function toggleTabAddMenu(e) {
  e.stopPropagation();
  const wrap = document.getElementById('tab-add-wrap');
  const isOpen = wrap.classList.toggle('open');
  if (!isOpen) return;

  const menu = document.getElementById('tab-add-menu');
  menu.innerHTML = '<div class="tab-add-empty">불러오는 중…</div>';

  let list = [];
  if (window.IS_ELECTRON) {
    list = await window.electronAPI.listProjects();
  } else {
    try { list = JSON.parse(localStorage.getItem('sangpe-projects')) || []; } catch {}
  }

  // 이미 탭에 열린 프로젝트 제외
  const openIds = new Set(_getTabs().map(t => t.id));
  list = list.filter(p => !openIds.has(p.id) && p.type !== 'planning').slice(0, 12);   // 기획 프로젝트는 편집기로 안 연다

  if (!list.length) {
    menu.innerHTML = NEW_PROJECT_BTN_HTML;
    return;
  }

  // ★[T-049 후속] 여기도 «이름·아이디»를 내는 자리다 — 탭 줄과 같은 길로 막는다(textContent/클로저).
  menu.replaceChildren(...list.map(p => {
    const date = new Date(p.updatedAt).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
    const row = document.createElement('div');
    row.className = 'tab-add-item';
    row.innerHTML = TAB_MENU_DOC_SVG;
    const nameEl = document.createElement('span');
    nameEl.className = 'tab-add-item-name';
    nameEl.textContent = p.name ?? '';       // ★항상 문자
    const dateEl = document.createElement('span');
    dateEl.className = 'tab-add-item-date';
    dateEl.textContent = date;
    row.append(nameEl, dateEl);
    row.addEventListener('click', () => {
      openTabForProject(p.id);
      document.getElementById('tab-add-wrap')?.classList.remove('open');
    });
    return row;
  }));
  menu.insertAdjacentHTML('beforeend', NEW_PROJECT_BTN_HTML);   // 고정 조각
}

/* ── window 노출 ── */
window.saveTabState         = saveTabState;
window.renderTabBar         = renderTabBar;
window.updateProjectNameDisplay = updateProjectNameDisplay;
window.startRenameProject   = startRenameProject;
window.finishRenameProject  = finishRenameProject;
window.cancelRenameProject  = cancelRenameProject;
window.switchTab            = switchTab;
/* ★361 — 이 탭이 «아직 안 읽혔나»(첫 로드 중 · 로드 실패 뒤). 그동안 캔버스는 비었고 state 는 앞 프로젝트라, 직렬화하면 앞 프로젝트 내용이 이 id 로 나간다. */
window.isTabFirstLoading   = (id) => !!id && id === _firstLoadingTabId;
/* ★342 — 앱 시작 때 첫 로드(initLoad · save-load.js)도 같은 창이다. ⛔풀 때는 제 id 일 때만 — 그사이 다른 탭으로 갔으면 그 탭의 것이다. */
window.holdTabFirstLoading    = (id) => { _firstLoadingTabId = id; };
window.releaseTabFirstLoading = (id) => { if (_firstLoadingTabId === id) _firstLoadingTabId = null; };
window.closeTab             = closeTab;
window.closeDeletedProjectTab = closeDeletedProjectTab;
/* 남은 본으로 연 탭의 폴더가 돌아와 저장이 거절됐다(folder_returned) — 알리고 파일로 다시 연다. 옆 탭이면 표시만 걷는다: 돌아올 때 파일로 연다. */
window.reopenReturnedTab = async (id, kept) => {
  const t = _getTabs().find(x => x.id === id);
  if (!t?._goneCopy) return false;
  if (t._reopening) return true;   // 줄 선 저장도 거절돼 다시 부른다 — 한 번만 열고 한 번만 알린다
  /* ★_goneCopy 는 여기서 안 걷는다 — 줄 선 저장이 표시 없이 나가 돌아온 파일을 덮었다(적대 리뷰 ①). 파일을 읽은 뒤 switchTab 이 걷는다. */
  t._cache = null; t._afterLs = null;
  window.showStatusToast?.(window.folderReturnedNotice?.(t.name, true, kept));
  if (_getActId() !== id) return true;
  t._reopening = true;
  try {
    /* 거절된 저장이 도는 사이 친 편집은 화면에만 있다 — 비우기 전에 그 화면도 같은 길(거절·남김)로 보낸다(리뷰 2 ②). */
    if (window.hasUnsavedChanges?.()) await window.saveProjectToFile?.(window.serializeProject(), { projectId: id, skipThumbnail: true, _goneBase: true });
    _setActId(null); await switchTab(id);   // 같은 탭으로는 switchTab 이 안 돈다 — 나가는 탭이 없게 비우고 다시 연다(직렬화·저장 없음)
  } finally { t._reopening = false; }
  return true;
};
/* ★FILE-CHANGED-OUTSIDE-WHILE-OPEN-OVERWRITE-01 — 열린 프로젝트 파일이 밖(Finder 대치·다른 앱·다른 창)에서 바뀌어 main 이 저장을 거절했다(changed_outside).
   내 본은 main 이 버전 기록 핀(«밖에서 바뀌기 전 내 편집» · 읽어서 확인)에 남겼거나(kept 'history'), 비상 사본(kept 'emergency'), 못 남겼다(false).
   고르기(닫기 단추 없음 — 고르는 동안 편집이 쌓이지 않게):
   · 다시 불러오기 — 핀일 때만 · 누를 때 버전 목록에서 그 핀(ts·reason)을 한 번 더 찾은 뒤에만 파일을 다시 읽는다(LS 본은 걷는다 — 두면 열기 판정이 그 본으로 밖의 판을 덮는다).
   · 내 것으로 저장 — main 이 지금 파일(밖의 판)을 먼저 핀(«밖에서 바뀐 판»)으로 남기고 된 때만 덮는다. */
const _outsideKeptText = (kept) => (kept === 'history' ? '버전 기록(「밖에서 바뀌기 전 내 편집」)에 남겨 두었습니다'
  : kept === 'emergency' ? '비상 사본으로 남겨 두었습니다(다음 실행 때 복구 안내)' : '아직 어디에도 남지 않았습니다 — 화면에만 있습니다');
async function _outsidePinVerified(id, ts) {
  if (ts == null) return false;
  try { const r = await window.electronAPI?.historyList?.({ projectId: id }); return !!(r?.ok && (r.entries || []).some((e) => e.ts === ts && e.reason === 'outside-mine')); }
  catch (_) { return false; }
}
/* ★FILE-OUTSIDE-NOTIFY-TIMING-01(현빈 11556 «(나)» · 지디 261201) — 앱으로 돌아올 때(창 focus) 열린 탭 파일이 밖에서 바뀌었으면 «지금» 알린다(옛: 다음 저장 때만).
   알림 길 = 평소 저장 한 번(main 이 안 덮고 내 본을 핀으로 남긴 뒤 changed_outside → 아래 상자) — 상자·핀·다시 불러오기 규칙을 한 벌로. 안 바뀌었으면 아무것도 안 쓴다.
   한 번에 하나(돌던 확인이 있거나 상자가 떠 있으면 건너뜀) · 여는 중(loading)엔 안 묻는다(화면이 아직 그 탭 판이 아니다). */
let _focusCheck = null;
const _laterStamp = new Map();   // 리뷰 53-r1 ① «나중에» 누른 그 파일 도장 — 같은 판이면 돌아와도 안 묻는다(핀·비상 사본 다시 시도도 0) · 또 바뀌면 다시 · 저장 때 검사는 그대로
window.__focusCheckDone = () => _focusCheck || Promise.resolve();
window.__laterDone = (id) => _laterStamp.has(id);
/* 리뷰 53-r1 ② 탭을 앞으로 바꿀 때도(메모리 캐시로 열어 파일을 안 읽는 길) 같은 확인 한 번 — 모든 탭 훑기는 안 한다(파일 읽기 N번) */
function _outsideCheck(id) {
  if (!id || _focusCheck || document.getElementById('outside-change-overlay') || window.gdtProjectReady?.get?.()?.phase === 'loading') return;
  _focusCheck = (async () => {
    const r = await window.electronAPI?.projectOutsideCheck?.({ projectId: id });
    if (!r?.changed || (r.stamp && _laterStamp.get(id) === r.stamp) || _getActId() !== id || document.getElementById('outside-change-overlay')) return;
    const snap = window.serializeProject?.();
    if (snap) await window.saveInLine?.(snap, id, {});
  })().catch((e) => console.warn('[tab-system] 돌아올 때 바깥 바뀜 확인 실패:', e && e.message)).finally(() => { _focusCheck = null; });
}
window.addEventListener('focus', () => _outsideCheck(_getActId()));
window.noteOutsideChanged = (id, res) => {
  const t = _getTabs().find(x => x.id === id);
  if (!t) { window.showStatusToast?.(`⚠️ 닫은 프로젝트 파일이 밖에서 바뀌어 덮지 않았습니다 — 편집은 ${_outsideKeptText(res?.kept)}`); return false; }
  const prev = document.getElementById('outside-change-overlay');
  if (prev && prev.dataset.projectId === id) { if (!res?.theirsNotKept) { prev._res = res; prev._sync?.(); } return true; }   // 줄 선 저장도 거절됐다 — 상자 하나 · 마지막 답으로
  prev?.remove();
  const ov = document.createElement('div');
  ov.id = 'outside-change-overlay'; ov.className = 'outside-change-overlay'; ov.dataset.projectId = id; ov._res = res;
  ov.innerHTML = `<div class="outside-change-box" role="alertdialog" aria-modal="true" aria-labelledby="outside-change-title">
    <div class="outside-change-title" id="outside-change-title">밖에서 바뀌었습니다</div>
    <div class="outside-change-text"></div>
    <div class="outside-change-msg" aria-live="polite"></div>
    <div class="outside-change-btns">
      <button type="button" class="outside-change-reload">다시 불러오기</button>
      <button type="button" class="outside-change-mine">내 것으로 저장(밖의 판은 버전 기록에)</button>
      <button type="button" class="outside-change-later" hidden>나중에</button>
    </div></div>`;
  const $ = (sel) => ov.querySelector(sel), msg = (m) => { $('.outside-change-msg').textContent = m || ''; };
  ov._sync = () => {
    const r = ov._res || {};
    $('.outside-change-text').textContent = `「${t.name || '이름 없음'}」 파일이 다른 곳(Finder·다른 앱·다른 창)에서 바뀌어 덮지 않았습니다. 지금 화면의 편집은 ${_outsideKeptText(r.kept)}.`;
    $('.outside-change-reload').hidden = r.kept !== 'history';   // 내 편집이 핀으로 남았을 때만 화면을 버릴 수 있다
    $('.outside-change-later').hidden = r.kept === 'history';    // 핀이 없으면(비상 사본·못 남김) 갇히지 않게 — 닫으면 화면·LS 본 그대로 · 다음 거절에 다시(적대 리뷰 2-4)
  };
  ov._sync();
  const busy = (on) => { ov.querySelectorAll('button').forEach((b) => { b.disabled = on; }); if (!on && ov.isConnected) ov.querySelector('button:not([hidden])')?.focus(); };   // 다시 켤 때 초점을 상자로(눌린 단추가 꺼지며 초점이 body 로 빠진다 · 적대 리뷰 2-9)
  $('.outside-change-reload').addEventListener('click', async () => {
    busy(true); msg('');
    try {
      /* 상자가 뜨기 전(저장이 도는 사이) 친 편집이 핀에 없을 수 있다 — 지금 화면을 한 번 더 보내 main 이 남긴(같은 본이면 같은 핀) 그 ts 를 확인한다(적대 리뷰 2) */
      const snap = _getActId() === id ? window.serializeProject?.() : t._cache;
      let ts = ov._res?.ts;
      if (snap) { const r = await window.saveInLine?.(snap, id, { _overOutside: false });   // 줄에 남은 «내 것» 표시를 물려받지 않게(적대 리뷰 3-4)
         if (r?.reason === 'changed_outside' && r.kept === 'history') ts = r.ts; else if (!r?.ok) ts = null; else { ov.remove(); return; } }   // ok = 그사이 밖의 판이 돌아와 그냥 저장됐다 — 고를 것 없음
      if (!(await _outsidePinVerified(id, ts))) { msg('버전 기록에서 내 편집을 확인하지 못해 다시 읽지 않았습니다 — «내 것으로 저장»을 고르세요.'); return; }
      try { localStorage.removeItem(`web-editor-autosave__${id}`); localStorage.removeItem(`web-editor-autosave__${id}_ts`); } catch (_) {}
      t._cache = null; t._afterLs = null;
      ov.remove();
      if (_getActId() === id) { _setActId(null); await switchTab(id); }   // 같은 탭으로는 switchTab 이 안 돈다 — 비우고 다시 연다(직렬화·저장 없음)
      window.showStatusToast?.(`「${t.name || '이름 없음'}」 파일을 다시 불러왔습니다 — 내 편집은 버전 기록(「밖에서 바뀌기 전 내 편집」)에 있습니다`);
    } finally { if (ov.isConnected) busy(false); }
  });
  $('.outside-change-later').addEventListener('click', async () => {
    ov.remove();
    /* shortcut: 도장은 누른 «뒤» 묻는다 — 누르는 그 사이 밖이 또 쓰면 그 판도 «나중에»로 친다(다음 저장 검사는 그대로 잡는다) */
    const r = await window.electronAPI?.projectOutsideCheck?.({ projectId: id }).catch(() => null);
    if (r?.stamp) _laterStamp.set(id, r.stamp);
  });
  $('.outside-change-mine').addEventListener('click', async () => {
    busy(true); msg('');
    try {
      const snap = _getActId() === id ? window.serializeProject?.() : t._cache;
      if (!snap) { msg('이 탭의 화면 본을 찾지 못했습니다 — 그 탭을 연 뒤 다시 고르세요.'); return; }
      const r = await window.saveInLine?.(snap, id, { _overOutside: true });   // 줄에 서면 드레인 뒤 결과까지 기다린다(undefined = 미확정을 실패로 말하지 않게)
      if (r?.ok) { ov.remove(); window.showStatusToast?.(`내 편집으로 저장했습니다 — 밖에서 바뀐 판은 버전 기록(「밖에서 바뀐 판」)에 있습니다`); return; }
      if (ov.isConnected) msg('저장하지 못했습니다 — 밖에서 바뀐 판을 버전 기록에 남기지 못하면 덮지 않습니다. 디스크 공간·권한을 확인해 주세요.');
    } finally { if (ov.isConnected) busy(false); }
  });
  /* 상자 뒤로 키가 새지 않게(적대 리뷰 2 · DOM D6) — 초점을 상자로 + 앱 단축키(⌘Z 되돌리기·지우기 등)는 초점과 무관하게 문서에서 받으므로 캡처로 막는다 · 상자 안 Tab·Enter·Space 만 */
  const _keys = (e) => {
    if (!ov.isConnected) { window.removeEventListener('keydown', _keys, true); return; }
    if ((ov.contains(e.target) || e.target === document.body) && (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ')) return;   // body = 단추가 잠깐 꺼져 초점이 빠진 때
    e.preventDefault(); e.stopImmediatePropagation();
  };
  window.addEventListener('keydown', _keys, true);
  try { document.activeElement?.blur?.(); } catch (_) {}
  document.body.appendChild(ov);
  ov.querySelector('button:not([hidden])')?.focus();
  return true;
};
window.noteProjectFolderRecreated = (id) => { const t = _getTabs().find(x => x.id === id); if (t) window.showStatusToast?.(window.folderRecreatedNotice?.(t.name)); };
window.openTabForProject    = openTabForProject;
window.toggleTabAddMenu     = toggleTabAddMenu;
window.createNewProjectTab  = createNewProjectTab;
/* window.buildEmptyProject 는 js/io/empty-project.js 가 낸다 — 여기서 다시 대입하면 자기 자신을 부르는 재귀가 된다(CollabReasons 와 같은 함정). */

export {
  saveTabState,
  renderTabBar,
  updateProjectNameDisplay,
  startRenameProject,
  finishRenameProject,
  cancelRenameProject,
  switchTab,
  closeTab,
  openTabForProject,
  toggleTabAddMenu,
  createNewProjectTab,
  buildEmptyProject,
};
