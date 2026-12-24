/* ══════════════════════════════════════
   Settings Modal — API 토큰 + 단축키 UI
   - openSettingsModal() / closeSettingsModal() 글로벌
   - 좌측 탭(API 토큰 / 단축키) + 우측 콘텐츠 + 하단 저장 버튼
   ══════════════════════════════════════ */
(function () {

  /* ★[MVP 제외] 개발자·협업 탭은 «보이되 안 눌린다»(현빈 2026-08-28).
   *   Figma 때와 같은 방식 — 감추면 「있었다」는 것조차 사라진다. 다음 런칭에 돌아온다.
   *   ⛔탭 «내용»(renderDevPane 등)은 그대로 둔다. 여기서 막는 건 «들어가는 문»이다. */
  /* ⚰️위 문장은 현빈 2026-08-28 결정 그대로 남긴다. ★협업은 2026-10-06 현빈 승인으로 다시 열림 — 'collab' 만 뺐다('dev' 는 그대로). */
  const MVP_DISABLED_TABS = ['dev'];

  /* ★S7(2026-10-06 발주 TWO ⒜, 지디): 「그 탭이 열려 있나」를 묻는 술어 «하나».
   *   ⛔위 현빈 08-28 «값·주석»은 그대로 옮기기만 했다 — 여기는 «읽는 길»만 낸다.
   *   까닭: 초대 배지(js/collab/invites-badge.js)는 COLLAB_ENABLED 만 보고 뜨는데, 초대를 받을
   *     창구(협업 탭)는 이 MVP 문 안에 있다 — 두 스위치가 «따로» 살면 「배지는 떴는데 누르면
   *     아무 일 없음」이 된다. 배지가 이 술어를 같이 보면 문을 여는 날 배지도 같이 산다.
   *   ⚠️고전 스크립트라 index.html 에서 invites-badge.js «뒤»(:1022)에 실린다. 배지는 boot 를
   *     DOMContentLoaded 로 미루므로 그때는 이미 정의돼 있다 — 회귀: tests/dom/collab-notify.dom.spec.js
   *     (DOMContentLoaded 순간에 typeof 를 잰다). 목록 화면(pages/projects.html)은 이 파일도 배지도
   *     안 싣는다 — 거기엔 이 술어가 필요 없다. */
  window.isSettingsTabEnabled = (tab) => !MVP_DISABLED_TABS.includes(tab);

  const PROVIDERS = [
    { key: 'openai',    label: 'OpenAI (GPT)',     placeholder: 'sk-...' },
    { key: 'gemini',    label: 'Google Gemini',    placeholder: 'AIza...' },
    { key: 'anthropic', label: 'Anthropic (Claude)', placeholder: 'sk-ant-...' },
    { key: 'removebg',  label: 'remove.bg (누끼)',   placeholder: 'remove.bg API 키' },
  ];

  const SHORTCUT_ACTIONS = [
    { key: 'addGap',       label: '갭 블록 추가',       allowMod: false },
    { key: 'addText',      label: '텍스트 블록 추가',   allowMod: false },
    { key: 'addAsset',     label: '에셋 블록 추가',     allowMod: false },
    { key: 'addSection',   label: '섹션 추가',          allowMod: false },
    { key: 'pinToggle',    label: '핀 모드 토글',       allowMod: false },
    { key: 'groupBlocks',  label: '블록 그룹화',        allowMod: true },
    { key: 'ungroup',      label: '그룹 해제',          allowMod: true },
    { key: 'wrapInFrame',  label: '프레임으로 감싸기',  allowMod: true },
  ];

  // 코드에서 grep으로 발굴한 숨은 트리거 카탈로그
  const EASTER_EGGS = [
    { key: 'fkeyHotkeys',      label: '섹션 F1~F9 핫키(스타크래프트식)', desc: 'F1~F9로 섹션 점프, Shift+F1~F9로 현재 섹션 등록', trigger: '키 시퀀스 (editor.js)', enabledByDefault: true },
    { key: 'jokerBlock',       label: '시크릿 블록(Figma 패스스루/조커)', desc: 'window.addJokerBlock() 콘솔 호출 또는 Figma import 시 생성되는 SVG 패스스루 블록', trigger: '콘솔 커맨드 (block-factory.js)', enabledByDefault: true },
    { key: 'highlightBMode',   label: '형광펜 라인 모드(B)', desc: '섹션 위에 형광펜 라인 주석을 그리는 모드', trigger: 'window.toggleHighlightBMode()', enabledByDefault: true },
    { key: 'penMode',          label: '펜 주석 모드', desc: '자유 펜 드로잉 주석', trigger: 'window.togglePenMode()', enabledByDefault: true },
    { key: 'hideGapLayers',    label: '레이어 패널 갭 숨김', desc: '레이어 트리에서 gap 블록 항목을 숨김', trigger: 'window.toggleHideGapLayers()', enabledByDefault: true },
    { key: 'freeLayoutAnalyze', label: '프리레이아웃 분석/변환(개발)', desc: 'window.__analyzeFreeLayoutFrame / __convertFreeLayoutToStack 콘솔 디버그 함수', trigger: '콘솔 __ 커맨드 (prop-frame.js)', enabledByDefault: true },
    { key: 'textEffect',       label: '텍스트 효과(네온/메탈릭 등)', desc: '텍스트 블록 레이어 이름을 **text_ 로 바꾸면 네온·메탈릭·그런지·빈티지·시네마틱 효과 + 우측패널 컨트롤이 켜짐', trigger: '레이어명 prefix **text_ (layer-panel-items.js)', enabledByDefault: true },
    { key: 'iconMode',         label: '카드 아이콘 모드', desc: '카드(canvas) 블록 레이어 이름을 **icon_ 로 바꾸면 카드 이미지 자리에 iconify 아이콘을 넣는 모드로 전환', trigger: '레이어명 prefix **icon_ (layer-panel-items.js)', enabledByDefault: true },
    { key: 'badgeTransform',   label: '정품인증 배지 변환', desc: '섹션 이름을 **badge_ 로 바꾸면 해당 섹션이 정품인증 배지 블록으로 변환됨', trigger: '섹션명 prefix **badge_ (layer-panel.js)', enabledByDefault: true },
    { key: 'youtubeThumb',     label: 'YouTube 썸네일 섹션', desc: '섹션 이름을 ytb_ 로 시작하게 바꾸면 그 섹션이 유튜브 썸네일 섹션(높이 484 고정 · 내보내기 1280·JPG · 전체 내보내기에서 빠짐) · 접두어를 떼면 원상복구', trigger: '섹션명 prefix ytb_ (layer-panel.js → block-factory.js applyYoutubeThumbName)', enabledByDefault: true },
  ];

  // 이스터에그 기본값 맵 (전부 enabled=true → 기존 동작 보존)
  const defaultEggEnabled = EASTER_EGGS.reduce((m, e) => { m[e.key] = e.enabledByDefault; return m; }, {});

  let _captureState = null;   // { actionKey } — 키 캡처 대기 중인 액션
  let _draft = null;          // 모달이 열린 동안의 임시 설정 (저장 전)

  function show(el) { el.style.display = 'flex'; }
  function hide(el) { el.style.display = 'none'; }

  function toast(msg, type = 'info') {
    const t = document.createElement('div');
    t.className = `settings-toast settings-toast-${type}`;
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => { t.classList.add('show'); }, 10);
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 200); }, 2400);
  }

  function ensureModal() {
    let modal = document.getElementById('settings-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'settings-modal';
    modal.className = 'settings-modal-overlay';
    modal.style.display = 'none';
    modal.innerHTML = `
      <div class="settings-modal-shell" role="dialog" aria-label="환경설정">
        <div class="settings-modal-header">
          <div class="settings-modal-title">환경설정</div>
          <button class="settings-modal-close" id="settings-close-btn" title="닫기 (Esc)">×</button>
        </div>
        <div class="settings-modal-body">
          <div class="settings-tabs" role="tablist">
            <button class="settings-tab active" data-tab="api">API 토큰</button>
            <button class="settings-tab" data-tab="shortcuts">단축키</button>
            <button class="settings-tab" data-tab="easter">이스터에그</button>
            <button class="settings-tab" data-tab="perf">성능</button>
            <button class="settings-tab" data-tab="version">버전 기록</button>
            ${window.MARKET_ENABLED ? '<button class="settings-tab" data-tab="market">마켓</button>' : ''}
            ${window.COLLAB_ENABLED ? '<button class="settings-tab" data-tab="collab">협업</button>' : ''}
            <button class="settings-tab" data-tab="dev">개발자</button>
            <button class="settings-tab" data-tab="debug">디버깅</button>
          </div>
          <div class="settings-content">
            <div class="settings-pane settings-pane-api" data-pane="api"></div>
            <div class="settings-pane settings-pane-shortcuts" data-pane="shortcuts" style="display:none"></div>
            <div class="settings-pane settings-pane-easter" data-pane="easter" style="display:none"></div>
            <div class="settings-pane settings-pane-perf" data-pane="perf" style="display:none"></div>
            <div class="settings-pane settings-pane-version" data-pane="version" style="display:none"></div>
            ${window.MARKET_ENABLED ? '<div class="settings-pane settings-pane-market" data-pane="market" style="display:none"></div>' : ''}
            ${window.COLLAB_ENABLED ? '<div class="settings-pane settings-pane-collab" data-pane="collab" style="display:none"></div>' : ''}
            <div class="settings-pane settings-pane-dev" data-pane="dev" style="display:none"></div>
            <div class="settings-pane settings-pane-debug" data-pane="debug" style="display:none"></div>
          </div>
        </div>
        <div class="settings-modal-footer">
          <button class="settings-btn settings-btn-secondary" id="settings-reset-btn">기본값 복원</button>
          <div style="flex:1"></div>
          <button class="settings-btn settings-btn-secondary" id="settings-cancel-btn">취소</button>
          <button class="settings-btn settings-btn-primary" id="settings-save-btn">저장</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    // 이벤트 바인딩
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeSettingsModal();
    });
    modal.querySelector('#settings-close-btn').addEventListener('click', closeSettingsModal);
    modal.querySelector('#settings-cancel-btn').addEventListener('click', closeSettingsModal);
    modal.querySelector('#settings-save-btn').addEventListener('click', onSave);
    modal.querySelector('#settings-reset-btn').addEventListener('click', onResetShortcuts);

    /* (MVP_DISABLED_TABS 정의는 이 IIFE 머리로 «그대로» 옮겼다 — isSettingsTabEnabled 가 같은 값을 읽게. 2026-10-06 발주 TWO ⒜ S7) */
    modal.querySelectorAll('.settings-tab').forEach(btn => {
      if (MVP_DISABLED_TABS.includes(btn.dataset.tab)) {
        btn.disabled = true;
        btn.setAttribute('aria-disabled', 'true');
        btn.style.opacity = '0.4';
        btn.style.cursor = 'default';
        btn.title = '이번 버전에서는 사용할 수 없습니다';
        /* ★capture 단계에서 막는다 — disabled 만으로는 브라우저마다 클릭이 새고,
           아래 리스너가 이미 붙는 구조라 bubbling 으로는 못 막는다. */
        btn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); }, true);
        return;
      }
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        modal.querySelectorAll('.settings-tab').forEach(b => b.classList.toggle('active', b === btn));
        modal.querySelectorAll('.settings-pane').forEach(p => {
          p.style.display = (p.dataset.pane === tab) ? 'block' : 'none';
        });
        // 마켓 탭은 진입 시 렌더(목록 fetch는 비용 있어 지연 로드)
        if (tab === 'market' && window.MARKET_ENABLED && typeof window.renderMarketPane === 'function') {
          const mp = modal.querySelector('.settings-pane-market');
          if (mp) window.renderMarketPane(mp);
        }
        // 협업 탭도 같은 이유로 진입 시 다시 읽는다 — 초대는 «지금» 와 있을 수 있다.
        if (tab === 'collab') renderCollabPane();
        // 버전 기록도 같은 이유 — 저장할 때마다 늘어나므로 «진입 시» 다시 읽는다
        if (tab === 'version') renderVersionPane();
        // 디버깅 탭도 «진입 시» main 에 다시 묻는다 — 로그인·로그아웃 뒤 상태가 어긋나지 않게
        if (tab === 'debug') renderDebugPane();
      });
    });

    return modal;
  }

  function renderApiPane() {
    const pane = document.querySelector('.settings-pane-api');
    if (!pane) return;
    pane.innerHTML = `
      <div class="settings-section-title">AI 모델별 API 키</div>
      <div class="settings-help">키를 등록하면 환경변수보다 우선 적용됩니다. 빈칸으로 두면 시스템 환경변수를 사용합니다.</div>
      <div class="settings-api-list">
        ${PROVIDERS.map(p => `
          <div class="settings-api-row" data-provider="${p.key}">
            <label class="settings-api-label">${p.label}</label>
            <div class="settings-api-input-wrap">
              <input type="password" class="settings-api-input" data-key="${p.key}"
                     placeholder="${p.placeholder}" autocomplete="off" spellcheck="false" />
              <button class="settings-api-eye" data-action="toggle-visibility" title="표시/숨김">👁</button>
              <button class="settings-api-test" data-action="test">테스트</button>
            </div>
            <div class="settings-api-status" data-status="${p.key}"></div>
          </div>
        `).join('')}
      </div>
      <div class="settings-section-title">Higgsfield</div>
      <div class="settings-api-list">
        <div class="settings-api-row" data-provider="higgsfield">
          <label class="settings-api-label">Higgsfield</label>
          <div class="settings-api-input-wrap">
            <input type="password" class="settings-api-input" data-hf-key
                   placeholder="Higgsfield API 키" autocomplete="off" spellcheck="false" />
            <button class="settings-api-test" data-hf-save>저장</button>
            <button class="settings-api-test" data-hf-clear style="display:none">삭제</button>
          </div>
          <div class="settings-api-status" data-hf-status></div>
          <label class="settings-api-label">모델</label>
          <select class="settings-api-input" data-hf-model>
            <option value="">(미선택)</option>
            <option value="gpt_image_2_6">GPT Image 2.6</option>
            <option value="flux_3_image">FLUX 3 Image</option>
            <option value="seedream_v5_pro">Seedream 5.0 Pro</option>
            <option value="flux_2">FLUX.2</option>
            <option value="marketing_studio_image">Marketing Studio Image</option>
          </select>
        </div>
      </div>
    `;
    bindHiggsfieldRow(pane);

    // 현재 값 채우기
    PROVIDERS.forEach(p => {
      const input = pane.querySelector(`.settings-api-input[data-key="${p.key}"]`);
      if (input) input.value = (_draft.apiKeys && _draft.apiKeys[p.key]) || '';
      input.addEventListener('input', () => {
        _draft.apiKeys[p.key] = input.value;
      });
    });

    // 표시/숨김 토글
    pane.querySelectorAll('[data-action="toggle-visibility"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const row = btn.closest('.settings-api-row');
        const input = row.querySelector('.settings-api-input');
        input.type = input.type === 'password' ? 'text' : 'password';
      });
    });

    // 테스트 버튼
    pane.querySelectorAll('[data-action="test"]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const row = btn.closest('.settings-api-row');
        const provider = row.dataset.provider;
        const input = row.querySelector('.settings-api-input');
        const status = row.querySelector('[data-status]');
        const key = (input.value || '').trim();
        if (!key) {
          status.textContent = '키를 입력하세요';
          status.className = 'settings-api-status err';
          return;
        }
        status.textContent = '테스트 중...';
        status.className = 'settings-api-status pending';
        btn.disabled = true;
        try {
          const res = await window.electronAPI.testApiKey(provider, key);
          if (res && res.ok) {
            status.textContent = '✓ 유효한 키';
            status.className = 'settings-api-status ok';
          } else {
            status.textContent = '✗ ' + (res?.error || '실패');
            status.className = 'settings-api-status err';
          }
        } catch (e) {
          status.textContent = '✗ ' + e.message;
          status.className = 'settings-api-status err';
        } finally {
          btn.disabled = false;
        }
      });
    });
  }

  /* t2-03: Higgsfield 키는 «즉시» IPC 로 main 의 암호 파일에 간다 — _draft·window._settings 에 원문을 안 싣는다.
   *   모델(비밀 아님)만 _draft.higgsfieldModel → 아래 «저장»으로 settings.json. 모델 목록 = 현빈 7271 답(id·이름 5개). */
  const HF_ERR = { empty: '키를 입력하세요', too_long: '✗ 키가 너무 깁니다', no_encryption: '✗ 이 기기에서는 암호화 저장을 쓸 수 없습니다' };
  function bindHiggsfieldRow(pane) {
    const row = pane.querySelector('.settings-api-row[data-provider="higgsfield"]');
    const input = row.querySelector('[data-hf-key]');
    const saveBtn = row.querySelector('[data-hf-save]');
    const clearBtn = row.querySelector('[data-hf-clear]');
    const status = row.querySelector('[data-hf-status]');
    const model = row.querySelector('[data-hf-model]');
    const api = window.electronAPI && window.electronAPI.higgsfield;
    model.value = _draft.higgsfieldModel || '';
    model.addEventListener('change', () => { _draft.higgsfieldModel = model.value; });

    const paint = (st) => {
      const has = !!(st && st.hasKey);
      input.placeholder = has && st.masked ? st.masked : 'Higgsfield API 키';
      clearBtn.style.display = has ? '' : 'none';
      status.textContent = has ? ('✓ 저장됨 ' + (st.masked || '')).trim() : '';
      status.className = 'settings-api-status' + (has ? ' ok' : '');
    };
    const fail = (reason) => {
      status.textContent = HF_ERR[reason] || '✗ 실패';
      status.className = 'settings-api-status err';
    };
    if (!api) { saveBtn.disabled = true; return; }
    api.status().then(paint).catch(() => {});

    saveBtn.addEventListener('click', async () => {
      const key = input.value;
      if (!key.trim()) return fail('empty');
      saveBtn.disabled = true;
      try {
        const r = await api.setKey(key);
        if (r && r.ok) { input.value = ''; paint(r); } else fail(r && r.reason);
      } catch (_) { fail(); }
      finally { saveBtn.disabled = false; }
    });
    clearBtn.addEventListener('click', async () => {
      try {
        const r = await api.clearKey();
        if (r && r.ok) paint(r); else fail(r && r.reason);
      } catch (_) { fail(); }
    });
  }

  function renderShortcutsPane() {
    const pane = document.querySelector('.settings-pane-shortcuts');
    if (!pane) return;
    pane.innerHTML = `
      <div class="settings-section-title">단축키</div>
      <div class="settings-help">"변경" 버튼을 누르고 원하는 키 조합을 누르세요. ⌘S, ⌘Z, ⌘C/V/D/A는 시스템 예약어로 변경할 수 없습니다.</div>
      <div class="settings-shortcut-list">
        ${SHORTCUT_ACTIONS.map(a => `
          <div class="settings-shortcut-row" data-action="${a.key}">
            <div class="settings-shortcut-label">${a.label}</div>
            <div class="settings-shortcut-badge" data-badge="${a.key}"></div>
            <button class="settings-shortcut-btn" data-action-btn="${a.key}">변경</button>
          </div>
        `).join('')}
      </div>
      <div class="settings-shortcut-capture-hint" id="shortcut-capture-hint">변경할 키를 누르세요... (Esc 취소)</div>
    `;

    refreshShortcutBadges();

    pane.querySelectorAll('[data-action-btn]').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.actionBtn;
        startCapture(action);
      });
    });
  }

  function renderEasterPane() {
    const pane = document.querySelector('.settings-pane-easter');
    if (!pane) return;
    pane.innerHTML = `
      <div class="settings-section-title">이스터에그 (숨은 기능)</div>
      <div class="settings-help">코드에 숨어있는 트리거 기반 기능들입니다. 끄면 해당 트리거가 동작하지 않습니다. (앱 전역 적용 · 저장 버튼을 눌러야 반영됨)</div>
      <div class="settings-egg-list">
        ${EASTER_EGGS.map(egg => `
          <div class="settings-egg-row" data-egg="${egg.key}">
            <div class="settings-egg-text">
              <div class="settings-egg-label">${egg.label}</div>
              <div class="settings-egg-desc">${egg.desc}</div>
              <div class="settings-egg-trigger">${egg.trigger}</div>
            </div>
            <label class="settings-egg-toggle">
              <input type="checkbox" data-egg-key="${egg.key}" />
              <span class="settings-egg-slider"></span>
            </label>
          </div>
        `).join('')}
      </div>
    `;

    // 현재값 채우기 + change 핸들러
    EASTER_EGGS.forEach(egg => {
      const input = pane.querySelector(`input[data-egg-key="${egg.key}"]`);
      if (!input) return;
      const cur = _draft.easterEggs ? _draft.easterEggs[egg.key] : undefined;
      input.checked = (cur !== false); // 기본 true(켜짐)
      input.addEventListener('change', () => {
        if (!_draft.easterEggs) _draft.easterEggs = {};
        _draft.easterEggs[egg.key] = input.checked;
      });
    });
  }

  // [b8-2] 성능 탭 — 이미지 외부화(최적화). 변환 구현은 main(projects:externalize) 한 곳이고 여기는 트리거·상태만.
  //   [externalize] 추가: «열 때 자동 최적화» 토글(기본 ON, 저장 버튼으로 반영) + 현재 프로젝트 상태(인라인 장수·
  //   용량·백업 유무) + 「변환 되돌리기」(proj_pre-externalize.json이 있을 때만 표시).
  //   공용 클래스 재사용(settings-section-title/help/btn-primary/api-status/egg-row/egg-toggle) → 새 CSS 없음.
  const _fmtMB = (n) => (Number(n || 0) / 1024 / 1024).toFixed(1) + 'MB';
  /* [version-history] 톱니바퀴에서도 버전 기록으로 갈 수 있게 (현빈 요청).
   * ★새 CSS 0 — .settings-section-title / .settings-help / .settings-btn / .settings-api-status 재사용.
   *   .vhist-* 룩을 설정 안에 새로 만들지 않는다(디자인 게이트).
   * ★컨텍스트: settings-modal.js 는 «index.html 에서만» 로드된다(projects.html 은 CSS 만 링크).
   *   즉 이 모달은 에디터에만 있고 activeProjectId 가 있는 게 정상이다. 그래도 없을 때를 대비해
   *   ⛔「아무 프로젝트나」로 폴백하지 «않는다» — 복구 도구가 엉뚱한 프로젝트의 과거를 보여주면 그게 최악이다.
   *   대신 «비활성 + 이유 + 대안»을 말한다. ⛔hidden 속성은 쓰지 않는다(display 클래스에 져서
   *   「죽은 버튼」이 라이브 직전까지 간 전례가 있다) — disabled 로 하고 computed 로 판정한다. */
  /* ★[현빈 시연 피드백] 「버전 기록 열기」 버튼을 «없앤다» — 탭을 누르면 목록이 바로 나온다.
   *   버튼이 있던 이유는 「모달 위 모달을 피한다」였는데, 그건 «내 구현 사정»이지 쓰는 사람 사정이 아니다.
   *   겹침을 피하려고 클릭을 하나 더 시킨 건 잘못된 거래다. 페인 안에 그리면 겹침도 사라지고 클릭도 없다.
   *   ⛔목록·행·파괴적 동작은 version-history-ui 의 mountVersionHistory 를 «그대로» 쓴다(두 번째 구현 금지).
   *   지연 로드: 탭을 «누를 때» 부른다(마켓·협업과 같은 규약). 283MB 첫 열람 0.7초가 여기서도 난다. */
  async function renderVersionPane() {
    const pane = document.querySelector('.settings-pane-version');
    if (!pane) return;

    const target = (typeof window.resolveVersionHistoryTarget === 'function')
      ? window.resolveVersionHistoryTarget() : { ok: false, reason: 'unavailable' };

    if (!target.ok) {
      // ⛔「아무 프로젝트나」로 폴백하지 않는다 — 복구 도구가 엉뚱한 과거를 보여주면 그게 최악이다.
      pane.innerHTML = `
        <div class="settings-section-title">버전 기록</div>
        <div class="settings-help">${_escapeHtml(target.message || '버전 기록을 열 수 없습니다.')}</div>`;
      return;
    }

    pane.innerHTML = `
      <div class="settings-section-title">버전 기록 — ${_escapeHtml(target.projectName || target.projectId)}</div>
      <div class="settings-help vhist-intro-text"></div>
      <div class="vhist-list vhist-in-settings"></div>
      <div class="settings-help vhist-status-text" style="margin-top:10px"></div>`;

    if (typeof window.mountVersionHistory !== 'function') {
      pane.querySelector('.vhist-list').innerHTML =
        '<div class="vhist-empty">버전 기록은 데스크탑 앱에서만 사용할 수 있습니다.</div>';
      return;
    }
    await window.mountVersionHistory(pane, {
      projectId: target.projectId, projectName: target.projectName,
    });
  }

  function _escapeHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ── 디버깅 탭 (현빈 2026-09-19) ─────────────────────────────────────────
   *   배포판에서 개발자 도구는 잠겨 있다(main/devtools-gate.js). 화상공유로 고객 PC 를 볼 때
   *   여기서 «관리자코드»를 넣으면 이 앱 세션 동안 열린다. 관리자 계정 로그인이면 코드 없이 열린다.
   *   ★판정·검증은 전부 main 이 한다 — 이 화면은 묻고 보여줄 뿐이다(여기 조건을 바꿔도 안 열린다).
   *   ★새 룩 금지: settings-api-* / settings-btn / settings-section-title 을 그대로 쓴다. */
  const DEBUG_STATE_TEXT = {
    dev:           '개발 빌드 — 개발자 도구를 자유롭게 열 수 있습니다',
    'admin-email': '관리자 계정으로 허용됨',
    'admin-arg':   '운영자 빌드로 허용됨',
    unlocked:      '이 세션에서 해제됨 — 앱을 종료하면 다시 잠깁니다',
    locked:        '잠김',
  };

  async function renderDebugPane() {
    const pane = document.querySelector('.settings-pane-debug');
    if (!pane) return;
    const api = window.electronAPI && window.electronAPI.devtools;
    if (!api) {
      pane.innerHTML = `
        <div class="settings-section-title">디버깅</div>
        <div class="settings-help">개발자 도구는 데스크탑 앱에서만 사용할 수 있습니다.</div>`;
      return;
    }
    let st = null;
    try { st = await api.state(); } catch (_) { st = null; }
    if (!st) st = { allowed: false, reason: 'locked' };
    /* «다시 잠그기»(T-056 2라운드): main 의 lock() 은 «코드로 푼 해제»만 되돌린다.
     *   관리자 계정·운영자 빌드·개발 빌드에선 눌러도 아무 일이 없으므로 버튼을 안 보인다(대신 한 줄 안내).
     *   옛 preload(api.lock 없음)도 버튼 없음. */
    const canLock = st.allowed && st.reason === 'unlocked' && typeof api.lock === 'function';
    const lockHelp = !st.allowed ? '' : ({
      'admin-email': '관리자 계정에서 로그아웃하면 다시 잠깁니다.',
      'admin-arg':   '운영자 빌드가 아닌 일반 실행이면 잠깁니다.',
    })[st.reason] || '';

    pane.innerHTML = `
      <div class="settings-section-title">디버깅</div>
      <div class="settings-help">원격 지원 때 개발자 도구를 열기 위한 곳입니다. 관리자코드를 넣으면 이 앱을 끌 때까지 열 수 있습니다.</div>
      <div class="settings-api-list">
        <div class="settings-api-row">
          <label class="settings-api-label">상태</label>
          <div class="settings-api-status ${st.allowed ? 'ok' : ''}" data-debug-state>${_escapeHtml(DEBUG_STATE_TEXT[st.reason] || DEBUG_STATE_TEXT.locked)}</div>
        </div>
        ${st.allowed ? '' : `
        <div class="settings-api-row">
          <label class="settings-api-label" for="settings-debug-code">관리자코드</label>
          <div class="settings-api-input-wrap">
            <input type="password" id="settings-debug-code" class="settings-api-input" data-debug-code
                   inputmode="numeric" autocomplete="off" spellcheck="false" placeholder="관리자코드" />
            <button class="settings-api-test" data-debug-unlock>해제</button>
          </div>
          <div class="settings-api-status" data-debug-msg></div>
        </div>`}
        ${st.allowed ? `
        <div class="settings-api-row">
          <div class="settings-api-input-wrap">
            <button class="settings-btn settings-btn-primary" data-debug-open>개발자 도구 열기</button>
            ${canLock ? '<button class="settings-btn" data-debug-lock title="열려 있는 개발자 도구도 닫힙니다">다시 잠그기</button>' : ''}
          </div>
          <div class="settings-api-status" data-debug-msg></div>
          ${lockHelp ? `<div class="settings-help" data-debug-lockhelp>${_escapeHtml(lockHelp)}</div>` : ''}
        </div>` : ''}
      </div>`;

    const input = pane.querySelector('[data-debug-code]');
    const msg = pane.querySelector('[data-debug-msg]');
    const unlockBtn = pane.querySelector('[data-debug-unlock]');
    const openBtn = pane.querySelector('[data-debug-open]');

    const submit = async () => {
      if (!input || !unlockBtn) return;
      const code = input.value;
      if (!code.trim()) { msg.textContent = '관리자코드를 입력하세요'; msg.className = 'settings-api-status err'; return; }
      unlockBtn.disabled = true;
      let r = null;
      try { r = await api.unlock(code); } catch (_) { r = null; }
      unlockBtn.disabled = false;
      input.value = '';
      if (r && r.ok) { renderDebugPane(); return; }
      msg.textContent = (r && r.reason === 'rate_limited') ? '잠시 후 다시 시도하세요' : '코드가 맞지 않습니다';
      msg.className = 'settings-api-status err';
      input.focus();
    };

    if (input) {
      /* ★입력칸 키는 «여기서 끝낸다» — 에디터 전역 단축키(Backspace 블럭 삭제 등)로 새지 않게.
       *   Esc 는 모달 닫기(capture 단계 onCaptureKeydown)가 먼저 받으므로 영향 없다. */
      input.addEventListener('keydown', (e) => {
        e.stopPropagation();
        if (e.key === 'Enter') { e.preventDefault(); submit(); }
      });
      setTimeout(() => { try { input.focus(); } catch (_) {} }, 0);
    }
    if (unlockBtn) unlockBtn.addEventListener('click', submit);
    const lockBtn = pane.querySelector('[data-debug-lock]');
    if (lockBtn) lockBtn.addEventListener('click', async () => {
      lockBtn.disabled = true;               // 두 번 누름 방지
      let r = null;
      try { r = await api.lock(); } catch (_) { r = null; }
      if (r && !r.allowed) { renderDebugPane(); return; }
      lockBtn.disabled = false;
      msg.textContent = '잠그지 못했습니다';
      msg.className = 'settings-api-status err';
    });
    if (openBtn) openBtn.addEventListener('click', async () => {
      let r = null;
      try { r = await api.open(); } catch (_) { r = null; }
      if (!r || !r.ok) {
        msg.textContent = '개발자 도구를 열 수 없습니다 — 다시 잠겼을 수 있습니다';
        msg.className = 'settings-api-status err';
        renderDebugPane();
      }
    });
  }

  function renderPerfPane() {
    const pane = document.querySelector('.settings-pane-perf');
    if (!pane) return;
    pane.innerHTML = `
      <div class="settings-section-title">이미지 최적화 (외부화)</div>
      <div class="settings-help">캔버스에 인라인된 base64 이미지를 외부 파일(goya-asset)로 분리합니다. 프로젝트 용량이 크게 줄어 로딩·저장이 빨라집니다. 변환 직전 원본 파일을 <code>proj_pre-externalize.json</code>으로 보존하며, 아래 「변환 되돌리기」로 복원할 수 있습니다.</div>
      <div class="settings-egg-list">
        <div class="settings-egg-row" data-egg="autoExternalizeOnOpen">
          <div class="settings-egg-text">
            <div class="settings-egg-label">프로젝트 열 때 자동 최적화</div>
            <div class="settings-egg-desc">켜면 인라인 이미지가 남아 있는 프로젝트를 열 때 자동으로 분리합니다. 협업 중인 프로젝트는 건너뜁니다. (저장 버튼을 눌러야 반영됨)</div>
          </div>
          <label class="settings-egg-toggle">
            <input type="checkbox" id="settings-auto-externalize" />
            <span class="settings-egg-slider"></span>
          </label>
        </div>
      </div>
      <div class="settings-help" id="settings-externalize-state" style="margin-top:12px"></div>
      <div class="settings-section-title" style="margin-top:22px">스크래치패드 연결선</div>
      <div class="settings-help">스크래치패드 참고 이미지와 연결된 섹션을 «점선»으로 잇습니다. 스크래치·섹션이 많아 화면이 산만하면 끄세요. ⚠️끄는 것은 «선을 감추는 것»일 뿐, 연결 자체는 그대로 남습니다(다시 켜면 그대로 보입니다).</div>
      <div class="settings-egg-list">
        <div class="settings-egg-row" data-egg="showScratchLinkEdges">
          <div class="settings-egg-text">
            <div class="settings-egg-label">연결선 표시</div>
            <div class="settings-egg-desc">스크래치 이미지 ↔ 섹션 연결을 점선으로 표시합니다. (저장 버튼을 눌러야 반영됨)</div>
          </div>
          <label class="settings-egg-toggle">
            <input type="checkbox" id="settings-show-link-edges" />
            <span class="settings-egg-slider"></span>
          </label>
        </div>
      </div>
      <div class="settings-section-title" style="margin-top:22px">패널 라벨</div>
      <div class="settings-help">우측 패널 칸 이름의 꼴과 언어를 고릅니다. 「지금 꼴」은 지금까지의 화면 그대로입니다. (저장 버튼을 눌러야 반영됨)</div>
      <div class="settings-egg-list">
        <div class="settings-egg-row" data-egg="panelLabelStyle">
          <div class="settings-egg-text">
            <div class="settings-egg-label">라벨 꼴</div>
          </div>
          <select class="settings-api-input" id="settings-panel-label-form">
            <option value="asis">지금 꼴</option>
            <option value="short">짧은 라벨</option>
            <option value="top">줄 위 라벨</option>
            <option value="none">라벨 없음</option>
          </select>
        </div>
        <div class="settings-egg-row" data-egg="panelLabelLang">
          <div class="settings-egg-text">
            <div class="settings-egg-label">언어</div>
          </div>
          <select class="settings-api-input" id="settings-panel-label-lang">
            <option value="en">English</option>
            <option value="ko">한국어</option>
          </select>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:12px;margin-top:14px;flex-wrap:wrap">
        <button class="settings-btn settings-btn-primary" id="settings-optimize-btn">이미지 최적화 실행</button>
        <button class="settings-btn" id="settings-externalize-rollback-btn" style="display:none">변환 되돌리기</button>
        <span class="settings-api-status" id="settings-optimize-status"></span>
      </div>
    `;
    const btn = pane.querySelector('#settings-optimize-btn');
    const status = pane.querySelector('#settings-optimize-status');
    const setStatus = (msg, cls) => { status.textContent = msg; status.className = 'settings-api-status' + (cls ? ' ' + cls : ''); };

    // 토글 — draft에만 쓰고, 저장 버튼(onSave)이 main settings에 반영한다(다른 탭과 같은 규율)
    const toggle = pane.querySelector('#settings-auto-externalize');
    toggle.checked = !!(_draft && _draft.autoExternalizeOnOpen);
    toggle.addEventListener('change', () => { if (_draft) _draft.autoExternalizeOnOpen = toggle.checked; });

    /* [#16] 연결선 표시 — 위 토글과 «같은 규율»(draft → 저장 버튼이 반영).
       ★왜 「성능」탭인가 — 새 탭을 만들지 않기로 했고(지디), 이 파일에서 «불리언 표시/동작 옵션»의
         전례가 여기 하나뿐이다(settings-auto-externalize). 이스터에그 탭은 «숨은 트리거 카탈로그»라
         trigger/enabledByDefault 를 가진 자료구조인데 이건 숨은 기능이 아니다.
       ⚠️정직하게 적어둔다 — «성능 이득은 안 쟀다». 끄면 _drawEdges 의 링크당 getBoundingClientRect
         2회와 문자열 조립이 프레임마다 빠지지만, rAF 루프 자체는 _applyFollow 때문에 계속 돈다.
         이 토글의 근거는 「산만함」이지 「빨라진다」가 아니다. */
    const edgeToggle = pane.querySelector('#settings-show-link-edges');
    edgeToggle.checked = !(_draft && _draft.showScratchLinkEdges === false);
    edgeToggle.addEventListener('change', () => { if (_draft) _draft.showScratchLinkEdges = edgeToggle.checked; });

    // DESIGN-TAB-STD-IMPORT-01: 패널 라벨 꼴·언어 — 같은 규율(draft → 저장 버튼). 다시 그리기는 settings:changed 를 받는 쪽 몫.
    const pls = (_draft && _draft.panelLabelStyle) || {};
    const plForm = pane.querySelector('#settings-panel-label-form');
    const plLang = pane.querySelector('#settings-panel-label-lang');
    plForm.value = pls.form || 'asis';
    plLang.value = pls.lang || 'en';
    const plSet = () => { if (_draft) _draft.panelLabelStyle = { form: plForm.value, lang: plLang.value }; };
    plForm.addEventListener('change', plSet);
    plLang.addEventListener('change', plSet);

    // 현재 프로젝트 상태 (main scan: 파싱 없이 수치) + 되돌리기 버튼 노출
    const stateEl = pane.querySelector('#settings-externalize-state');
    const rbBtn = pane.querySelector('#settings-externalize-rollback-btn');
    async function refreshState() {
      const pid = window.activeProjectId;
      if (!pid || !window.electronAPI?.externalizeScan) { stateEl.textContent = '열린 프로젝트가 없습니다.'; rbBtn.style.display = 'none'; return; }
      let s = null;
      try { s = await window.electronAPI.externalizeScan({ projectId: pid }); } catch (_) {}
      if (!s || !s.exists) { stateEl.textContent = '프로젝트 파일 상태를 읽지 못했습니다.'; rbBtn.style.display = 'none'; return; }
      const parts = [`현재 프로젝트: ${_fmtMB(s.bytes)}`, `인라인 이미지 ${s.base64Refs}개`, `분리된 참조 ${s.goyaRefs}개`];
      if (s.externalized && s.externalized.at) parts.push(`마지막 변환 ${new Date(s.externalized.at).toLocaleString()} (${_fmtMB(s.externalized.before)} → ${_fmtMB(s.externalized.after)})`);
      stateEl.textContent = parts.join(' · ');
      rbBtn.style.display = s.hasBackup ? '' : 'none';
    }
    refreshState();

    rbBtn.addEventListener('click', async () => {
      if (!window.activeProjectId) return;
      if (window.__optimizeImagesInFlight) { setStatus('다른 작업이 진행 중입니다…', 'pending'); return; }
      // F2: 되돌리면 사라질 작업의 «실수치»를 경고에 담는다(dryRun 진단). 진단 실패해도 되돌리기는 진행 가능.
      let diag = null;
      try { diag = await window.electronAPI.externalizeRollback({ projectId: window.activeProjectId, dryRun: true }); } catch (_) {}
      let warn = '변환 전 원본으로 되돌립니다.';
      if (diag && diag.ok) {
        if (diag.ageDays != null) warn += `\n이 변환은 약 ${diag.ageDays}일 전입니다 — 그 이후의 편집이 사라집니다.`;
        else warn += `\n⚠️ 변환 시점을 알 수 없습니다 — 변환 이후의 모든 편집이 사라질 수 있습니다.`;
        if (diag.currentSections != null && diag.restoreSections != null && diag.currentSections !== diag.restoreSections)
          warn += `\n섹션 ${diag.currentSections}개 → ${diag.restoreSections}개로 바뀝니다.`;
      }
      warn += '\n(되돌린 직후의 현재 상태는 proj_pre-rollback.json에 보관되어 실수 시 수동 복구할 수 있습니다.)\n진행할까요?';
      if (!confirm(warn)) return;
      window.__optimizeImagesInFlight = true; rbBtn.disabled = true; btn.disabled = true;
      setStatus('되돌리는 중…', 'pending');
      // F4: 되돌리기 전 autosave 3경로(타이머·대기열·in-flight)를 모두 봉인·드레인해 복원본 재덮기를 막는다.
      //     성공 시 봉인 유지→새로고침이 리셋, 실패 시 봉인 해제+편집 복구(dirty 재표시·autosave 재무장).
      const _unseal = () => { try { window.resumeAutoSaveAfterAbortedReload?.(); } catch (_) {} };
      // ★구멍1: 봉인이 in-flight 저장을 5s 안에 못 끝내면(드레인 타임아웃, 대형 프로젝트서 현실적) 되돌리기를
      //   «내보내지 않는다» — 살아있는 저장이 복원본을 재덮고 backup은 이미 삭제돼 복구지점이 사라지기 때문.
      try {
        let _sealed = true;
        try { _sealed = await window.cancelPendingAutoSaveForReload?.(window.activeProjectId); } catch (_) {}
        if (_sealed === false) { _unseal(); setStatus('저장 중이라 되돌리지 못했습니다. 잠시 후 다시 시도하세요.', 'err'); return; }
        const r = await window.electronAPI.externalizeRollback({ projectId: window.activeProjectId });
        if (r && r.ok) {
          setStatus('✓ 원본으로 되돌렸습니다 — 적용을 위해 새로고침합니다…', 'ok');
          setTimeout(() => { try { window.location.reload(); } catch (_) {} }, 1200);
          // 백스톱: 3s 뒤에도 페이지가 살아있으면(reload 실패/차단) 봉인 해제 — suppress 영구고착·편집 무증상 소실 방지.
          setTimeout(() => { try { window.resumeAutoSaveAfterAbortedReload?.(); } catch (_) {} }, 3000);
          return;
        }
        _unseal();
        setStatus(r?.reason === 'pre_rollback_failed' ? '✗ 현재 본을 보관하지 못해 되돌리지 않았습니다. 디스크 공간을 확인한 뒤 다시 시도하세요.' : '✗ ' + ((r && (r.reason || r.error)) || '되돌리기 실패'), 'err');
      } catch (e) { _unseal(); setStatus('✗ ' + (e && e.message), 'err'); }
      finally { window.__optimizeImagesInFlight = false; rbBtn.disabled = false; btn.disabled = false; }
    });
    btn.addEventListener('click', async () => {
      if (typeof window.optimizeProjectImages !== 'function') { setStatus('✗ 최적화 기능 미가용', 'err'); return; }
      if (!window.activeProjectId) { setStatus('✗ 열린 프로젝트가 없습니다', 'err'); return; }
      // 전역 in-flight 가드 — 모달을 닫았다 다시 열어 버튼이 새로 생겨도 동시 실행 차단(코덱스 b8 Q4)
      if (window.__optimizeImagesInFlight) { setStatus('이미 최적화가 진행 중입니다…', 'pending'); return; }
      if (!confirm('현재 프로젝트의 인라인 이미지를 외부 파일로 변환합니다.\n변환 직전 자동 백업되지만 되돌리기 어려우니 진행할까요?')) return;
      window.__optimizeImagesInFlight = true;
      btn.disabled = true;
      setStatus('최적화 중… (이미지 변환·저장·검증, 큰 프로젝트는 수초~수십초 걸릴 수 있습니다)', 'pending');
      try {
        let r = await window.optimizeProjectImages();
        // 협업 등록 프로젝트 — 상대에게는 분리된 이미지가 안 보일 수 있다. 경고 확인 후에만 강행.
        if (r && r.ok === false && r.reason === 'collab') {
          if (!confirm('이 프로젝트는 협업 중입니다.\n이미지를 외부 파일로 분리하면 함께 작업하는 상대 화면에는 그 이미지가 보이지 않을 수 있습니다.\n그래도 진행할까요?')) { setStatus('취소됨 (협업 중인 프로젝트)', ''); return; }
          r = await window.optimizeProjectImages({ force: true });
        }
        const mb = (n) => (Number(n || 0) / 1024 / 1024).toFixed(1);
        if (r && r.ok && r.noop) {
          setStatus('✓ 이미 최적화된 프로젝트입니다 (인라인 이미지 0개)', 'ok');
        } else if (r && r.ok && r.base64After === 0) {
          // 디스크가 실제로 완전히 외부화됨 → 새로고침으로 메모리·베이스라인을 goya-asset 상태로 맞춘다.
          // (optimize는 디스크만 바꾸고 에디터 DOM엔 base64가 남아, 새로고침 안 하면 다음 자동저장이
          //  base64를 다시 써서 외부화를 되돌린다 — 실측 확인. optimize가 직전에 저장을 마쳐 유실 없음.)
          setStatus(`✓ 완료: ${mb(r.before)}MB → ${mb(r.after)}MB · 인라인 이미지 ${r.base64Before ?? '?'}→0개 — 적용을 위해 새로고침합니다…`, 'ok');
          setTimeout(() => { try { window.location.reload(); } catch (_) {} }, 1400);
          return; // 새로고침 예정 — 가드/버튼은 리로드로 초기화
        } else if (r && r.ok && r.base64After > 0) {
          // 저장이 큐잉돼(saveProjectToFile in-flight) 외부화가 아직 디스크에 반영 안 됨 → 새로고침하면
          // base64를 다시 로드해 무의미. 재시도 안내(코덱스 b8 Q4: queued-save 조기 검증).
          setStatus(`⚠️ 외부화 미완료(저장 충돌 가능, 인라인 ${r.base64After}개 잔존). 잠시 후 다시 시도하세요.`, 'err');
        } else {
          setStatus('✗ ' + ((r && r.error) || '실패'), 'err');
        }
      } catch (e) {
        setStatus('✗ ' + (e && e.message), 'err');
      } finally {
        window.__optimizeImagesInFlight = false;
        btn.disabled = false;
      }
    });
  }

  /* ★[별건 A] 배지에 찍는 «단 하나의» 라벨 제조기.
     ⛔옛 코드는 `_draft.shortcuts[key]` 를 «날것»으로 _shortcutLabel 에 넘겼다.
       그 값의 정본은 main.js DEFAULT_SETTINGS 이고 거기엔 아직 'Meta+Shift+KeyG' 가 박혀 있다
       (기존 사용자 저장본에도 그대로 박혀 있다) ⇒ 윈도우 화면에 「Win+Shift+G」.
       그런데 «실제로 먹는 키»는 Ctrl 이다 — getShortcut() 이 읽는 자리에서 Meta→Ctrl 로 교정하고
       _matchShortcut 이 그 값으로 판정하기 때문이다.
       ⇒ 화면과 실기가 «어긋난» 것이고, 사용자는 화면을 믿고 눌러도 아무 일이 안 일어난다.
         이건 기능이 없는 것보다 나쁘다.
     ⇒ 설정 모달도 «같은 교정»을 탄다. 저장되는 값(_draft.shortcuts)은 그대로 둔다 —
       바꾸면 맥/윈도우 사이에서 설정이 옮겨 다닐 때 «먹는 키»가 달라진다. 고칠 건 «표시»다.
     ★검사가 DOM 없이 이 문자열을 잴 수 있게 아래에서 내보낸다. */
  function _badgeLabel(spec) {
    const shown = window._toPlatformShortcut ? window._toPlatformShortcut(spec) : spec;
    return window._shortcutLabel ? window._shortcutLabel(shown) : (shown || '(없음)');
  }
  /* ★「화면에 실제로 찍히는 문자열」을 검사가 부를 수 있게. (jsdom 이 없어 DOM 을 못 세운다) */
  window.__settingsShortcutLabel = _badgeLabel;

  function refreshShortcutBadges() {
    const pane = document.querySelector('.settings-pane-shortcuts');
    if (!pane) return;
    SHORTCUT_ACTIONS.forEach(a => {
      const badge = pane.querySelector(`[data-badge="${a.key}"]`);
      if (badge) badge.textContent = _badgeLabel(_draft.shortcuts[a.key]);
    });
  }

  function startCapture(actionKey) {
    _captureState = { actionKey };
    const hint = document.getElementById('shortcut-capture-hint');
    if (hint) hint.classList.add('active');
    // 해당 row 강조
    document.querySelectorAll('.settings-shortcut-row').forEach(r => {
      r.classList.toggle('capturing', r.dataset.action === actionKey);
    });
  }

  function endCapture() {
    _captureState = null;
    const hint = document.getElementById('shortcut-capture-hint');
    if (hint) hint.classList.remove('active');
    document.querySelectorAll('.settings-shortcut-row').forEach(r => r.classList.remove('capturing'));
  }

  // 모달이 열려있을 때만 작동하는 keydown 캡처
  function onCaptureKeydown(e) {
    const modal = document.getElementById('settings-modal');
    if (!modal || modal.style.display === 'none') return;

    // 캡처 모드 — 키 조합 받기
    if (_captureState) {
      // Esc는 취소
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        endCapture();
        return;
      }
      const spec = window._eventToShortcutSpec(e);
      if (!spec) return; // modifier 단독 무시
      e.preventDefault();
      e.stopPropagation();

      // 시스템 단축키 차단
      if (window._SYSTEM_SHORTCUTS_BLOCKED && window._SYSTEM_SHORTCUTS_BLOCKED.has(spec)) {
        toast(`시스템 예약 단축키(${window._shortcutLabel(spec)})는 사용할 수 없습니다.`, 'err');
        return;
      }

      // 충돌 감지
      const action = _captureState.actionKey;
      const conflict = Object.entries(_draft.shortcuts).find(([k, v]) => v === spec && k !== action);
      if (conflict) {
        const conflictLabel = (SHORTCUT_ACTIONS.find(a => a.key === conflict[0]) || {}).label || conflict[0];
        toast(`이미 "${conflictLabel}"에 할당된 키입니다.`, 'err');
        return;
      }

      _draft.shortcuts[action] = spec;
      refreshShortcutBadges();
      endCapture();
      return;
    }

    // 일반: Esc로 모달 닫기
    if (e.code === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeSettingsModal();
    }
  }

  async function onSave() {
    try {
      await window.saveSettings({
        apiKeys: _draft.apiKeys,
        shortcuts: _draft.shortcuts,
        easterEggs: _draft.easterEggs,
        autoExternalizeOnOpen: _draft.autoExternalizeOnOpen === true,
        // [#16] 기본 ON 이므로 «!== false» 로 읽는다(=== true 로 읽으면 미설정이 OFF 가 된다)
        showScratchLinkEdges: _draft.showScratchLinkEdges !== false,
        higgsfieldModel: _draft.higgsfieldModel || '',   // t2-03(키는 여기 없다 — 즉시 IPC)
        // DESIGN-TAB-STD-IMPORT-01: 고른 적 없으면 기본(asis/en) — 옛 사용자 화면 무변
        panelLabelStyle: { form: 'asis', lang: 'en', ...(_draft.panelLabelStyle || {}) },
      });
      /* [#16] 저장 즉시 반영 — 모달을 닫고 나서야 선이 바뀌면 「저장이 됐나」를 알 수 없다.
         ⛔SPLink 가 아직 없을 수 있다(스크립트 로드 순서: settings-modal 이 scratchpad-link 보다 «앞»).
           그래서 옵셔널 호출이고, 부팅 시 적용은 scratchpad-link 쪽이 «따로» 한 번 더 한다. */
      try { window.SPLink?.setShowEdges?.(_draft.showScratchLinkEdges !== false); } catch (_) {}
      toast('저장되었습니다.', 'ok');
      closeSettingsModal();
    } catch (e) {
      toast('저장 실패: ' + e.message, 'err');
    }
  }

  function onResetShortcuts() {
    if (!confirm('단축키를 기본값으로 복원하시겠습니까?')) return;
    // settings-store의 FALLBACK과 동일한 기본값
    const defaults = {
      addGap:      'KeyG',
      addText:     'KeyT',
      addAsset:    'KeyA',
      addSection:  'KeyS',
      pinToggle:   'Backquote',
      groupBlocks: 'Meta+KeyG',
      ungroup:     'Meta+Shift+KeyG',
      wrapInFrame: 'Meta+Alt+KeyG',
    };
    _draft.shortcuts = { ...defaults };
    refreshShortcutBadges();
    toast('기본값으로 복원되었습니다. (저장 버튼을 눌러야 반영됨)', 'info');
  }

  // ── 개발자 탭 — MCP 연결 ─────────────────────────────
  //   지금까지 접속 토큰은 상단바 배지(admin 전용)에만 있어서 «일반 사용자는 토큰을 꺼낼 방법이
  //   없었다». MCP를 공개하려면 여기가 열려야 한다. 공용 클래스만 재사용(새 CSS 0줄):
  //   settings-section-title / settings-help / settings-api-list / settings-api-row /
  //   settings-api-label / settings-api-input-wrap / settings-api-input / settings-api-eye /
  //   settings-api-test / settings-api-status.
  /* ── 협업 탭 ─────────────────────────────────────────────────────────────
   * 받은 초대 · 참여 중인 프로젝트 · 초대 보내기 · 연결 끊기.
   * ★여기가 초대의 «유일한 창구»다: Electron 은 native prompt() 를 «차단»한다
   *   (복제 기능이 그것 때문에 한 번 죽었다) → 카드에서 이메일을 받을 수 없다.
   * ★새 CSS 0줄 — 개발자 탭이 쓴 공용 클래스를 그대로 쓴다(디자인 게이트).
   * ★수락/거절/끊기는 «되돌리기 어려운» 동작이다. 눌린 즉시 버튼을 잠그고,
   *   끝나면 목록을 다시 읽는다(낙관적 UI 로 「된 것처럼」 그리지 않는다 —
   *   서버가 거절했는데 화면만 성공해 보이는 게 제일 나쁘다).
   */
  /* ★렌더 토큰 — 이 pane 은 «두 번 연속» 그려질 수 있다(모달 열 때 한 번 + 탭 클릭 때 한 번).
   *   그런데 아래 비동기 꼬리들은 «resolve 되는 시점»의 DOM 을 다시 찾아 리스너를 건다.
   *   그래서 1차 렌더의 꼬리가 2차 렌더가 만든 버튼에 리스너를 «또» 걸어버린다.
   *   ⇒ 클릭 한 번에 초대가 «두 번» 나간다. 실측으로 잡았다(초대 1번 눌렀는데 iv2·iv3 두 개 생성).
   *   각 렌더는 자기 번호를 들고, 번호가 밀렸으면 아무것도 안 한다. */
  let _collabRender = 0;
  function renderCollabPane() {
    const pane = document.querySelector('.settings-pane-collab');
    if (!pane) return;
    const myRender = ++_collabRender;
    const stale = () => myRender !== _collabRender;
    pane.innerHTML = `
      <div class="settings-section-title">받은 초대</div>
      <div class="settings-api-list" id="collab-invites"><div class="settings-help">불러오는 중…</div></div>
      <div class="settings-section-title" style="margin-top:18px">참여 중인 공동작업</div>
      <div class="settings-api-list" id="collab-projects"><div class="settings-help">불러오는 중…</div></div>
      <div class="settings-section-title" style="margin-top:18px">초대 보내기</div>
      <div class="settings-api-list">
        <div class="settings-api-row">
          <div class="settings-api-label">이 프로젝트에 초대할 이메일</div>
          <div class="settings-api-input-wrap">
            <input class="settings-api-input" id="collab-invite-email" placeholder="name@example.com" spellcheck="false" />
            <button class="settings-api-test" id="collab-invite-send">초대</button>
          </div>
          <div class="settings-help" id="collab-invite-help">지금 열려 있는 프로젝트를 먼저 「원격으로 올리기」 해야 초대할 수 있습니다.</div>
        </div>
      </div>
      <div class="settings-api-status" id="collab-status" style="margin-top:12px"></div>
      <!-- U6: 수락 직후의 「열기」 CTA. ★load() 가 다시 그리는 영역(#collab-invites/#collab-projects)
           «밖»에 둔다 — 안에 두면 수락 직후 목록 재조회가 방금 만든 버튼을 지운다. -->
      <div class="settings-api-list" id="collab-cta" style="margin-top:10px;display:none"></div>
    `;

    const $ = (id) => pane.querySelector('#' + id);
    const status = $('collab-status');
    const setStatus = (m, cls) => { status.textContent = m; status.className = 'settings-api-status' + (cls ? ' ' + cls : ''); };
    const api = window.electronAPI && window.electronAPI.collab;
    if (!api) { setStatus('공동작업은 데스크탑 앱에서만 사용할 수 있습니다', 'err'); return; }

    // 서버 reason → 사람이 다음에 뭘 할지 아는 문장. 코드값을 그대로 보여주면 아무것도 못 한다.
    // ★표는 js/collab/reasons.js 한 벌이다(2026-10-06 발주 TWO ⒜). 모르는 값은 원문 그대로 보인다.
    const reasonText = (r, d) => window.CollabReasons.text(r, d);   // d = 응답 자료(개수·id·status) — 문장 없는 갈래에 «값»으로 붙는다

    /* ★label·help 를 «항상 글자»로 넣는다 (2026-09-21, T-049 전수에서 나온 자리).
       ⛔날것으로 꽂으면 안 된다 — 이 틀에 들어오는 이름은 «내가 지은 것»이 아니다:
         :862 `invites.map(i => row(i.name …))` · :867 `projects.map(p => row(p.name …))` 이
         `await api.invites({})`(원격 응답)에서 온다 ⇒ «남이 지어 보낸 이름»이 화면 HTML 로 들어간다.
       ★이 파일엔 _escapeHtml(:340) 이 이미 있고 :325 등에서는 제대로 쓰고 있었다 —
         도구가 없어서가 아니라 «이 틀만» 안 쓰고 있었다.
       ⚠️help 는 «속성 안»(value="…")이라 따옴표까지 막아야 한다 — _escapeHtml 이 " 를 덮는다.
       회귀: tests/unit/settings-row-escape.test.mjs (⚰️2026-10-06: 처음 적은 tests/dom/settings-row-injection.dom.spec.js 는 «없는» 파일이었다) */
    const row = (label, help, buttons) => `
      <div class="settings-api-row">
        <div class="settings-api-label">${_escapeHtml(label)}</div>
        <div class="settings-api-input-wrap">
          <input class="settings-api-input" readonly value="${_escapeHtml(help || '')}" spellcheck="false" />
          ${buttons}
        </div>
      </div>`;

    /* ★U6 — 「수락했으니 이제 뭘 하면 되나」에 답하는 한 칸.
     *   버튼을 안 주면 사용자는 환경설정을 닫고 프로젝트 목록에서 «찾아» 열어야 한다.
     *   새 CSS 0줄 — 이 pane 이 이미 쓰는 공용 클래스(settings-api-list/row/test)만 쓴다. */
    function showOpenCta(projectId, name, reused) {
      const cta = $('collab-cta');
      if (!cta || !projectId) return;
      cta.innerHTML = row(
        name || '공동작업',
        reused ? '이미 연결돼 있던 프로젝트입니다' : '방금 연결한 프로젝트입니다',
        '<button class="settings-api-test" id="collab-open-btn">열기</button>',
      );
      cta.style.display = '';
      const b = cta.querySelector('#collab-open-btn');
      if (!b) return;
      b.addEventListener('click', async () => {
        b.disabled = true;
        try { closeSettingsModal(); } catch (_) {}
        if (window.collabAccept) await window.collabAccept.open(projectId);
        else location.href = 'index.html?project=' + encodeURIComponent(projectId);
      });
    }

    async function load() {
      const r = await api.invites({});
      if (stale()) return;
      const inv = $('collab-invites'); const prj = $('collab-projects');
      if (!r || !r.ok) {
        const msg = `<div class="settings-help">불러오지 못했습니다 — ${reasonText(r && r.reason)}</div>`;
        inv.innerHTML = msg; prj.innerHTML = msg;
        return;
      }
      const invites = r.invites || [];
      const projects = r.projects || [];
      inv.innerHTML = invites.length
        ? invites.map(i => row(i.name || i.collabId, '초대를 받았습니다',
            `<button class="settings-api-test" data-accept="${i.inviteId}">수락</button>
             <button class="settings-api-test" data-decline="${i.inviteId}">거절</button>`)).join('')
        : '<div class="settings-help">받은 초대가 없습니다.</div>';
      prj.innerHTML = projects.length
        ? projects.map(p => row(p.name || p.collabId, p.role === 'owner' ? '내가 올린 공동작업본' : '초대받아 참여 중',
            /* ★SIX ②: 주인이면 «해산»(서버 action:'disband') · 참여자면 «연결 끊기» — 묻는 말도 다르다 */
            (p.role === 'owner'
              ? `<button class="settings-api-test" data-leave="${p.collabId}" data-role="owner">${_escapeHtml(window.CollabReasons.text('disband_button'))}</button>`
              : `<button class="settings-api-test" data-leave="${p.collabId}" data-role="member">연결 끊기</button>`))).join('')
        : '<div class="settings-help">참여 중인 공동작업이 없습니다.</div>';

      pane.querySelectorAll('[data-accept],[data-decline],[data-leave]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const lock = () => { btn.disabled = true; btn.textContent = '…'; };
          if (btn.dataset.leave) {
            // ⚠️되돌릴 수 없다 — 다시 들어오려면 상대가 «다시 초대»해야 한다. 그래서 묻는다.
            const isOwner = btn.dataset.role === 'owner';
            const ask = isOwner
              ? window.CollabReasons.text('disband_confirm')
              : '이 공동작업 연결을 끊을까요?\n\n로컬 프로젝트는 그대로 남습니다.\n다시 참여하려면 상대가 다시 초대해야 합니다.';
            if (!confirm(ask)) return;
            lock();
            /* 로컬 프로젝트를 찾아 같이 넘긴다 — 그래야 이 설치의 연결(collabRef)도 지운다(못 찾아도 서버 쪽 나가기는 된다) */
            let pid = null;
            try { pid = window.collabAccept ? await window.collabAccept.findLinkedProject(btn.dataset.leave) : null; }
            catch (e) { console.error('[collab] 연결된 로컬 프로젝트 찾기 실패 — 서버 쪽만 처리한다:', e); }
            const rr = await api.leave({ projectId: pid, collabId: btn.dataset.leave, ...(isOwner ? { action: 'disband' } : {}) });
            setStatus(rr && rr.ok ? (isOwner ? '✓ ' + window.CollabReasons.text('disbanded_done') : '✓ 연결을 끊었습니다') : '✗ ' + reasonText(rr && rr.reason, rr),
              rr && rr.ok ? 'ok' : 'err');
          } else {
            const accept = !!btn.dataset.accept;
            lock();
            const rr = await api.respond({ inviteId: btn.dataset.accept || btn.dataset.decline, action: accept ? 'accept' : 'decline' });
            if (!rr || !rr.ok) { setStatus('✗ ' + reasonText(rr && rr.reason), 'err'); }
            else if (!accept) { setStatus('거절했습니다', 'ok'); }
            else {
              /* ★U6 — 여기서 응답을 «버리지 않는다».
               *   예전엔 collabId·name 을 상태문구로만 쓰고 흘려서, 수락한 사람이
               *   로컬 프로젝트 생성 + collabRef 주입을 손으로 해야 편집이 시작됐다(버그⑦). */
              setStatus('✓ 참여했습니다 — 프로젝트를 준비하는 중…', 'ok');
              const lk = window.collabAccept
                ? await window.collabAccept.link(rr)
                : { ok: false, reason: 'unavailable' };
              if (lk && lk.ok) {
                setStatus(lk.reused
                  ? '✓ 참여했습니다 — 이미 연결된 프로젝트가 있어 그것을 씁니다'
                  : '✓ 참여했습니다 — 로컬 프로젝트를 만들었습니다', 'ok');
                showOpenCta(lk.projectId, lk.name || rr.name || '', lk.reused);
              } else {
                // 서버 수락은 «됐다». 로컬 연결만 실패한 것이라 그 구분을 분명히 말한다.
                setStatus('✓ 참여했지만 로컬 프로젝트 연결에 실패했습니다 — ' + reasonText(lk && lk.reason, lk), 'err');
              }
            }
          }
          load();                                   // 낙관적으로 그리지 않는다 — 서버에 다시 물어본다
          if (window.collabInvites) window.collabInvites.refresh();
        });
      });
    }

    /* 초대는 «지금 열려 있는 프로젝트»에 대해서만 보낸다.
     * 목록에서 아무 프로젝트나 고르게 하면 「어느 걸 초대했지」가 흐려진다. */
    (async () => {
      let pid = '';
      try { pid = new URLSearchParams(location.search).get('project') || ''; } catch (_) {}
      const refR = pid ? await api.ref({ projectId: pid }) : null;
      if (stale()) return;                        // 내가 그린 pane 이 이미 갈렸다 — 남의 버튼에 리스너를 걸지 않는다
      const ref = refR && refR.ref;
      const btn = $('collab-invite-send'); const input = $('collab-invite-email'); const help = $('collab-invite-help');
      if (!ref || !ref.collabId) {
        btn.disabled = true; input.disabled = true;
        help.textContent = pid
          ? '이 프로젝트는 아직 원격으로 올리지 않았습니다. 프로젝트 목록에서 👥 버튼으로 먼저 올려 주세요.'
          : '프로젝트를 연 상태에서만 초대할 수 있습니다.';
        return;
      }
      help.textContent = '초대한 사람의 앱 상단바에 알림이 뜹니다. (초대 메일 발송은 아직 준비 중입니다 — 앱 알림이 정본입니다.)';
      btn.addEventListener('click', async () => {
        const email = (input.value || '').trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setStatus('✗ 이메일 형식이 아닙니다', 'err'); return; }
        btn.disabled = true;
        const rr = await api.invite({ collabId: ref.collabId, email });
        btn.disabled = false;
        if (rr && rr.ok) { input.value = ''; setStatus('✓ 초대했습니다 — 상대가 앱에서 수락하면 참여합니다', 'ok'); }
        else setStatus('✗ ' + reasonText(rr && rr.reason), 'err');
      });
    })();

    load();
  }

  function renderDevPane() {
    const pane = document.querySelector('.settings-pane-dev');
    if (!pane) return;
    const row = (id, label, help) => `
      <div class="settings-api-row">
        <div class="settings-api-label">${label}</div>
        <div class="settings-api-input-wrap">
          <input class="settings-api-input" id="dev-${id}" readonly value="" spellcheck="false" />
          <button class="settings-api-test" data-copy="dev-${id}">복사</button>
        </div>
        ${help ? `<div class="settings-help">${help}</div>` : ''}
      </div>`;
    pane.innerHTML = `
      <div class="settings-section-title">MCP 연결 (Claude 연동)</div>
      <div class="settings-help">GODITOR는 Claude(데스크톱 / Claude Code)가 이 앱을 직접 조작할 수 있는 MCP 서버를 내장하고 있습니다. 아래 「연결 명령」을 터미널에 한 번만 붙여넣으면 등록됩니다. <b>앱을 재시작해도 다시 등록할 필요는 없습니다</b> — 브리지가 토큰을 그때그때 다시 읽습니다.</div>
      <div class="settings-api-list" style="margin-top:14px">
        ${row('cmd', '연결 명령 (Claude Code · 터미널에 붙여넣기)', '데스크톱 앱은 claude_desktop_config.json 의 mcpServers 에 <code>{"goditor":{"command":"node","args":["&lt;브리지 경로&gt;"]}}</code> 로 넣으세요. 토큰은 넣지 않아도 됩니다.')}
        ${row('url', 'MCP 주소')}
        <div class="settings-api-row">
          <div class="settings-api-label">접속 토큰</div>
          <div class="settings-api-input-wrap">
            <input class="settings-api-input" id="dev-token" readonly type="password" value="" spellcheck="false" />
            <button class="settings-api-eye" id="dev-token-eye" title="보기/숨기기">👁</button>
            <button class="settings-api-test" data-copy="dev-token">복사</button>
            <button class="settings-api-test" id="dev-token-regen">재발급</button>
          </div>
          <div class="settings-help">이 토큰이 있어야 외부에서 MCP를 호출할 수 있습니다. 앱을 켤 때마다 새로 만들어지며 아래 파일(소유자만 읽기)에 보관됩니다. <b>남에게 주지 마세요.</b></div>
        </div>
        ${row('tokenfile', '토큰 파일 (권한 0600)')}
        ${row('bridge', '브리지 스크립트 경로')}
      </div>
      <div class="settings-api-status" id="dev-status" style="margin-top:12px"></div>
    `;

    const $ = (id) => pane.querySelector('#' + id);
    const status = $('dev-status');
    const setStatus = (m, cls) => { status.textContent = m; status.className = 'settings-api-status' + (cls ? ' ' + cls : ''); };

    // 복사 버튼(공통)
    pane.querySelectorAll('[data-copy]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const input = pane.querySelector('#' + btn.dataset.copy);
        if (!input || !input.value) { setStatus('✗ 복사할 값이 없습니다', 'err'); return; }
        try {
          if (window.electronAPI?.clipboardWriteText) await window.electronAPI.clipboardWriteText(input.value);
          else await navigator.clipboard.writeText(input.value);
          setStatus('✓ 복사됨', 'ok');
        } catch (e) { setStatus('✗ 복사 실패: ' + e.message, 'err'); }
      });
    });

    const tokenInput = $('dev-token');
    $('dev-token-eye').addEventListener('click', () => {
      tokenInput.type = tokenInput.type === 'password' ? 'text' : 'password';
    });

    const fill = (info, token) => {
      $('dev-url').value = info?.url || '';
      $('dev-tokenfile').value = info?.tokenFile || '(앱 재시작 필요 — 아직 기록되지 않음)';
      $('dev-bridge').value = info?.bridgePath || '';
      tokenInput.value = token || '';
      // 경로에 공백이 있어도 그대로 붙여넣을 수 있게 따옴표로 감싼다.
      $('dev-cmd').value = info?.bridgePath ? `claude mcp add goditor -- node "${info.bridgePath}"` : '';
      /* ★브리지 복사 실패는 «조용히» 넘어가면 안 된다 — 그 순간 이 탭의 연결 안내가
       *   통째로 거짓이 된다(있지도 않은 경로를 붙여넣으라고 시킨다).
       *   패키징하면 원본이 app.asar 안이라 실행이 안 돼서 userData 복사본을 안내하는데,
       *   그 복사가 실패하면 사용자는 「명령을 붙여넣었는데 안 붙는다」만 겪는다. */
      if (info?.bridgeError) setStatus('✗ ' + info.bridgeError, 'err');
    };

    (async () => {
      const api = window.electronAPI;
      if (!api?.getMcpInfo) { setStatus('앱(Electron) 환경에서만 표시됩니다', 'err'); return; }
      try {
        const [info, token] = await Promise.all([api.getMcpInfo(), api.getMcpToken ? api.getMcpToken() : null]);
        if (!info?.ok) { setStatus('✗ MCP 서버가 아직 시작되지 않았습니다', 'err'); return; }
        fill(info, token);
        setStatus(token ? `MCP 서버 실행 중 · 포트 ${info.port}` : `MCP 서버 실행 중 · 포트 ${info.port} (토큰 미발급)`, token ? 'ok' : 'err');
        $('dev-token-regen').addEventListener('click', async () => {
          if (!confirm('접속 토큰을 새로 발급합니다.\n이미 연결된 Claude 세션은 다음 호출부터 새 토큰으로 자동 재연결되지만,\n토큰을 직접 설정에 적어둔 경우에는 그 값을 바꿔야 합니다.\n\n계속할까요?')) return;
          try {
            const nt = await api.regenerateMcpToken();
            if (!nt) { setStatus('✗ 재발급 실패', 'err'); return; }
            tokenInput.value = nt;
            const fresh = await api.getMcpInfo();
            if (fresh?.ok) $('dev-tokenfile').value = fresh.tokenFile || $('dev-tokenfile').value;
            setStatus('✓ 새 토큰이 발급되어 토큰 파일에 기록되었습니다', 'ok');
          } catch (e) { setStatus('✗ 재발급 실패: ' + e.message, 'err'); }
        });
      } catch (e) {
        setStatus('✗ 정보를 읽지 못했습니다: ' + e.message, 'err');
      }
    })();
  }

  window.openSettingsModal = function (initialTab) {
    const modal = ensureModal();
    // 현재 settings → draft 복사
    const cur = window._settings || { apiKeys: {}, shortcuts: {}, easterEggs: {} };
    _draft = {
      apiKeys:   { openai: '', gemini: '', anthropic: '', ...(cur.apiKeys || {}) },
      shortcuts: { ...(cur.shortcuts || {}) },
      easterEggs: { ...defaultEggEnabled, ...(cur.easterEggs || {}) },
      autoExternalizeOnOpen: cur.autoExternalizeOnOpen !== false, // [externalize] 기본 ON
      showScratchLinkEdges: cur.showScratchLinkEdges !== false,   // [#16] 기본 ON(기존 동작 보존)
      higgsfieldModel: cur.higgsfieldModel || '',                 // t2-03
    };
    renderApiPane();
    renderShortcutsPane();
    renderEasterPane();
    renderPerfPane();
    // ★협업 탭은 «열 때» 안 그린다 — 탭을 눌러야 그린다(마켓 탭과 같은 지연 로드).
    //   초대 목록은 네트워크를 타므로, 안 볼 탭 때문에 매번 서버를 두드릴 이유가 없다.
    renderDevPane();
    /* ★어드민 「공지」 탭은 «열 때» 붙인다(js/settings/settings-admin.js).
     *   role 은 로그인 뒤에 오고 로그아웃하면 사라진다 — ensureModal 은 한 번만 도니
     *   거기서 그리면 「로그인했는데 탭이 없다」와 「로그아웃했는데 탭이 남는다」가 둘 다 난다.
     *   ⚠️비동기다(main 에 role 을 물어본다). 탭은 한 박자 뒤에 붙는다. */
    if (typeof window.syncAdminTab === 'function') window.syncAdminTab(modal);
    show(modal);
    // ★특정 탭으로 바로 열 수 있어야 한다 — 상단바 「초대 N건」 배지가 여기로 보낸다.
    //   눌렀는데 엉뚱한 탭이 열리면 사용자는 초대를 못 찾는다.
    if (initialTab) {
      const t = modal.querySelector(`.settings-tab[data-tab="${initialTab}"]`);
      if (t) t.click();
    }
    document.addEventListener('keydown', onCaptureKeydown, true);
  };

  window.closeSettingsModal = function () {
    const modal = document.getElementById('settings-modal');
    if (!modal) return;
    hide(modal);
    endCapture();
    _draft = null;
    document.removeEventListener('keydown', onCaptureKeydown, true);
  };
})();
