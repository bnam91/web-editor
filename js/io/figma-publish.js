import { canvasEl, state } from '../globals.js';
import './import-figma-json.js';
import { NOT_HIDDEN_VARIATION } from '../variation-visibility.js';   /* 숨긴 A/B 시안은 업로드 JSON(buildFigmaExportJSON)에서 빠진다 — 목록도 같은 셈(EXPORT-ALL-INCLUDES-HIDDEN-AB-VARIANT-01) */

/* ── Publish Dropdown ── */
function togglePublishDropdown(e) {
  e.stopPropagation();
  document.getElementById('publish-dropdown-wrap').classList.toggle('open');
}
function closePublishDropdown() {
  document.getElementById('publish-dropdown-wrap').classList.remove('open');
}
function doPublish() {
  closePublishDropdown();
  alert('Publish 기능은 준비 중입니다.');
}
document.addEventListener('click', e => {
  if (!e.target.closest('#publish-dropdown-wrap')) closePublishDropdown();
});

/* 레이어 패널 — 섹션 순서 변경 */
const layerPanelBody = document.getElementById('layer-panel-body');
// rAF throttle: getLayerSectionDragAfterEl 내 getBoundingClientRect 호출 최적화 (DBG-11)
let _layerSecDragRafId = null;
layerPanelBody.addEventListener('dragover', e => {
  if (!layerSectionDragSrc) return;
  e.preventDefault();
  if (_layerSecDragRafId) return;
  const clientY = e.clientY;
  _layerSecDragRafId = requestAnimationFrame(() => {
    _layerSecDragRafId = null;
    window.clearLayerSectionIndicators();
    const after = window.getLayerSectionDragAfterEl(layerPanelBody, clientY);
    const indicator = document.createElement('div');
    indicator.className = 'layer-section-drop-indicator';
    if (after) layerPanelBody.insertBefore(indicator, after);
    else layerPanelBody.appendChild(indicator);
  });
});
layerPanelBody.addEventListener('dragleave', e => {
  if (!layerSectionDragSrc) return;
  if (!layerPanelBody.contains(e.relatedTarget)) window.clearLayerSectionIndicators();
});
layerPanelBody.addEventListener('drop', e => {
  if (!layerSectionDragSrc) return;
  e.preventDefault();
  window.pushHistory(); // FIX-SD-03: 레이어 패널 섹션 드롭에서 undo 지원
  const { sec } = layerSectionDragSrc;
  const indicator = layerPanelBody.querySelector('.layer-section-drop-indicator');
  // variation group이면 같은 그룹의 variant 전체를 묶음 이동 (DRAG-VAR-01)
  const groupId = sec.dataset.variationGroup;
  const toMove = groupId
    ? [...canvasEl.querySelectorAll(`.section-block[data-variation-group="${groupId}"]`)]
        .sort((a, b) => ['A','B','C','D','E'].indexOf(a.dataset.variation) - ['A','B','C','D','E'].indexOf(b.dataset.variation))
    : [sec];
  if (indicator) {
    const nextLayerSec = indicator.nextElementSibling;
    if (nextLayerSec && nextLayerSec._canvasSec) {
      toMove.forEach(s => canvasEl.insertBefore(s, nextLayerSec._canvasSec));
    } else {
      toMove.forEach(s => canvasEl.appendChild(s));
    }
  }
  window.clearLayerSectionIndicators();
  window.buildLayerPanel();
  layerSectionDragSrc = null;
  window.scheduleAutoSave?.(); // FIX-SD-03: 레이어 패널 드롭 후 저장 보장
});

/* ── Figma 업로드 ── */

/**
 * 모달 열기 — 섹션 목록 체크박스 렌더링 + node_map 로드
 */
async function openFigmaUploadModal() {
  closePublishDropdown();
  document.getElementById('figma-upload-modal').style.display = 'flex';
  const input = document.getElementById('figma-channel-input');
  input.value = localStorage.getItem('figma-last-channel') || 'hyfppeyj';

  // 섹션 목록 빌드
  await _buildFigmaSectionList();
  input.focus();
}

/**
 * 모든 페이지의 섹션 목록을 구해서 체크박스 리스트 렌더링
 * node_map 로드 후 이미 업로드된 섹션엔 "업데이트" 배지 표시
 */
async function _buildFigmaSectionList() {
  window.flushCurrentPage();

  const nodeMap = (window.electronAPI?.readNodeMap)
    ? (await window.electronAPI.readNodeMap() || {})
    : {};

  const listEl = document.getElementById('figma-section-list');
  listEl.innerHTML = '';

  const parser = new DOMParser();
  state.pages.forEach((pg, pgIdx) => {
    const doc = parser.parseFromString(`<div id="c">${pg.canvas || ''}</div>`, 'text/html');
    doc.querySelectorAll('#c > .section-block:not([data-ghost])' + NOT_HIDDEN_VARIATION).forEach((sec, secIdx) => {
      const id   = sec.id || '';
      const name = sec.dataset.name
        || sec.querySelector('.section-label')?.textContent?.trim()
        || `Section ${secIdx + 1}`;
      const isSynced = !!nodeMap[id]?.figmaId;
      const pageName = state.pages.length > 1 ? `[${pg.name || `P${pgIdx + 1}`}]` : null;

      const row = document.createElement('label');
      row.className = 'figma-sec-row';
      row.innerHTML = `
        <input type="checkbox" class="figma-sec-cb" data-sec-id="${id}" checked
          style="accent-color:var(--ui-accent-primary); cursor:pointer; flex-shrink:0;" />
        <span class="figma-sec-name" style="font-size:11px; color:#ccc; flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;"><span class="figma-sec-name-text"></span>${pageName === null ? '' : ' <span class="figma-sec-page" style="color:#555;"></span>'}</span>
        <span class="figma-sec-badge ${isSynced ? 'synced' : 'new'}">${isSynced ? '✓ 업데이트' : '새 업로드'}</span>
      `;
      /* ★섹션·페이지 이름은 틀에 안 넣는다 (T-049) — 사용자가 짓는 글자라 빈 칸 + 프로퍼티 쓰기. */
      const nameEl = row.querySelector('.figma-sec-name');
      nameEl.title = name;
      nameEl.querySelector('.figma-sec-name-text').textContent = name;
      if (pageName !== null) row.querySelector('.figma-sec-page').textContent = pageName;
      listEl.appendChild(row);
    });
  });

  // 전체 선택 체크박스 상태 동기화
  document.getElementById('figma-select-all').checked = true;

  // 개별 체크박스 변경 시 전체 선택 상태 업데이트
  listEl.querySelectorAll('.figma-sec-cb').forEach(cb => {
    cb.addEventListener('change', _syncFigmaSelectAll);
  });
}

function _syncFigmaSelectAll() {
  const all  = [...document.querySelectorAll('.figma-sec-cb')];
  const checked = all.filter(c => c.checked);
  const selectAll = document.getElementById('figma-select-all');
  selectAll.indeterminate = checked.length > 0 && checked.length < all.length;
  selectAll.checked = checked.length === all.length;
}

function toggleFigmaSelectAll(checked) {
  document.querySelectorAll('.figma-sec-cb').forEach(cb => { cb.checked = checked; });
  const selectAll = document.getElementById('figma-select-all');
  selectAll.indeterminate = false;
  selectAll.checked = checked;
}

function closeFigmaUploadModal() {
  document.getElementById('figma-upload-modal').style.display = 'none';
  document.getElementById('figma-upload-log').style.display     = 'none';
  document.getElementById('figma-upload-spinner').style.display = 'none';
  const btn       = document.getElementById('figma-upload-btn');
  const cancelBtn = document.getElementById('figma-cancel-btn');
  btn.style.display      = '';
  btn.disabled           = false;
  cancelBtn.disabled     = false;
  cancelBtn.textContent  = '취소';
  cancelBtn.style.color  = '';
}

async function doFigmaUpload() {
  const raw = document.getElementById('figma-channel-input').value.trim();
  if (!raw) { alert('채널 ID를 입력해주세요.'); return; }
  // "Connect to Figma, channel abc123" 형태도 허용 — 마지막 단어만 추출
  const channelMatch = raw.match(/channel\s+(\S+)/i);
  const channel = channelMatch ? channelMatch[1] : raw;
  localStorage.setItem('figma-last-channel', channel);

  // 선택된 섹션 ID 수집
  const selectedIds = [...document.querySelectorAll('.figma-sec-cb:checked')].map(cb => cb.dataset.secId);
  if (selectedIds.length === 0) { alert('업로드할 섹션을 선택해주세요.'); return; }

  const logEl     = document.getElementById('figma-upload-log');
  const spinnerEl = document.getElementById('figma-upload-spinner');
  const btn       = document.getElementById('figma-upload-btn');
  const cancelBtn = document.getElementById('figma-cancel-btn');

  logEl.style.display     = 'none';
  spinnerEl.style.display = 'flex';
  btn.disabled    = true;
  cancelBtn.disabled = false;
  cancelBtn.textContent = '취소';
  cancelBtn.onclick = async () => {
    await window.electronAPI?.figmaCancelUpload?.();
    showDone(false, '⛔ 업로드가 취소됐습니다.');
  };

  // node_map 로드 → 선택 섹션에 figmaId / figmaY 주입
  const nodeMap = (window.electronAPI?.readNodeMap)
    ? (await window.electronAPI.readNodeMap() || {})
    : {};

  window.flushCurrentPage();
  // goya-asset:// 이미지는 피그마 플러그인이 못 가져온다 → data URI로 재인라인한 JSON을 올린다.
  // 읽기 실패분은 원본 URL 그대로(업로드는 진행) + 토스트로 정직하게 알린다.
  const _built = await window.buildFigmaExportJSONInlined(selectedIds, nodeMap);
  const designJSON = _built.json;
  /* #11 — 내보내기 공용 문구(결과 모달 한 자리) · QA2 ④ 반전 안내(반전 블럭 있을 때만) — 토스트 칸이 하나라 한 줄로 합친다 */
  const _msgs = [_built.unresolvedAssets ? window.missingImageText?.(_built.unresolvedAssets) : '', window.flipNotExportedText?.(selectedIds.map((id) => document.getElementById(id)))].filter(Boolean);
  if (_msgs.length) window.showToast?.(_msgs.join(' · '));
  window.figmaGrainNotice?.(selectedIds.map((id) => document.getElementById(id)).filter(Boolean));   // IMG-FX-GRAIN-01 — 고른 섹션의 그레인은 Figma 로 안 나감
  window.figmaReflectNotice?.(selectedIds.map((id) => document.getElementById(id)).filter(Boolean));   // FIGMA-EXPORT-SHADOW-REFLECTION-SHAPES-01 — 반사도 같은 꼴

  function showDone(success, text) {
    spinnerEl.style.display = 'none';
    logEl.style.display     = 'block';
    logEl.textContent = text;
    logEl.style.color = success ? '#4ade80' : '#f87171';
    btn.style.display    = 'none';
    cancelBtn.disabled   = false;
    cancelBtn.textContent = '닫기';
    cancelBtn.style.color = '#e0e0e0';
    cancelBtn.onclick = () => window.closeFigmaUploadModal();

    // 실패 시 재시도 버튼 표시
    let retryBtn = document.getElementById('figma-retry-btn');
    if (!success) {
      if (!retryBtn) {
        retryBtn = document.createElement('button');
        retryBtn.id = 'figma-retry-btn';
        retryBtn.className = 'figma-upload-btn-primary';
        retryBtn.style.cssText = 'margin-top:8px;width:100%;background:var(--ui-accent-primary);border:none;border-radius:6px;color:#fff;padding:6px 14px;font-size:11px;cursor:pointer;font-weight:600;';
        cancelBtn.parentElement.insertBefore(retryBtn, cancelBtn);
      }
      retryBtn.textContent = '↺ 재시도';
      retryBtn.style.display = '';
      retryBtn.onclick = () => {
        retryBtn.style.display = 'none';
        logEl.style.display = 'none';
        btn.style.display = '';
        doFigmaUpload();
      };
    } else if (retryBtn) {
      retryBtn.style.display = 'none';
    }
  }

  try {
    const result = await window.electronAPI.figmaUpload(channel, designJSON);

    // SECTION_MAP 라인 파싱 → node_map 갱신
    if (result.success && result.logs) {
      const updatedMap = { ...nodeMap };
      for (const line of result.logs.split('\n')) {
        if (!line.startsWith('SECTION_MAP:')) continue;
        try {
          const entry = JSON.parse(line.slice('SECTION_MAP:'.length));
          if (entry.id) {
            updatedMap[entry.id] = { figmaId: entry.figmaId, y: entry.y, height: entry.height, name: entry.name, updatedAt: new Date().toISOString().split('T')[0] };
          }
        } catch {}
      }
      if (window.electronAPI?.writeNodeMap) {
        await window.electronAPI.writeNodeMap(updatedMap);
      }
    }

    showDone(result.success, result.logs || (result.success ? '✅ 완료!' : '❌ 실패'));
  } catch (e) {
    showDone(false, '❌ 오류: ' + e.message);
  }
}

/**
 * @param {string[]|null} selectedIds  업로드할 섹션 DOM ID 배열. null 이면 전체
 * @param {Object}        nodeMap      섹션ID → { figmaId, y } 매핑 (업데이트 모드용)
 */
// contenteditable 줄바꿈 보존 — DOM 트리 직접 순회
// <br> → \n, 블록요소(<div>/<p>)는 이전 형제가 있을 때만 앞에 \n 삽입

/* ── Figma Bridge (WebSocket 서버 ON/OFF) ── */
async function initFigmaBridge() {
  /* ★[FIGMA 킬스위치] 가드는 «함수 안»에 있어야 한다.
   *   이 파일은 type="module" 이라 모듈 스코프 바인딩이 window 와 «별개»다.
   *   밖에서 window.initFigmaBridge 를 스텁으로 갈아도, 아래 togglePublishDropdown 래퍼는
   *   모듈 안의 이 함수를 그대로 부른다 — 메뉴는 죽었는데 뒤에서 계속 돌았다.
   *   figmaBridgeStatus 는 main 에서 «TCP 127.0.0.1:3055 에 실제 접속»을 시도한다. */
  if (!window.FIGMA_ENABLED) return;
  if (!window.electronAPI?.figmaBridgeStatus) return;
  const on = await window.electronAPI.figmaBridgeStatus();
  const badge = document.getElementById('figma-bridge-badge');
  if (badge) {
    badge.textContent = on ? '● ON' : '● OFF';
    badge.classList.toggle('tb-badge--accent', !!on);
  }
}

async function toggleFigmaBridge(e) {
  if (!window.FIGMA_ENABLED) { e?.stopPropagation?.(); return; }   // ★같은 이유 — 모듈 스코프
  e.stopPropagation();
  if (!window.electronAPI) return;
  const on = await window.electronAPI.figmaBridgeStatus();
  if (on) {
    await window.electronAPI.figmaBridgeStop();
  } else {
    await window.electronAPI.figmaBridgeStart();
  }
  await initFigmaBridge();
}

// 드롭다운 열릴 때마다 상태 갱신
const _origTogglePublishDropdown = togglePublishDropdown;
togglePublishDropdown = function(e) {
  _origTogglePublishDropdown(e);
  initFigmaBridge();
};

window.togglePublishDropdown  = togglePublishDropdown;
window.closePublishDropdown   = closePublishDropdown;
window.doPublish              = doPublish;
window.openFigmaUploadModal   = openFigmaUploadModal;
window._buildFigmaSectionList = _buildFigmaSectionList;
window._syncFigmaSelectAll    = _syncFigmaSelectAll;
window.toggleFigmaSelectAll   = toggleFigmaSelectAll;
window.closeFigmaUploadModal  = closeFigmaUploadModal;
window.doFigmaUpload          = doFigmaUpload;
window.initFigmaBridge        = initFigmaBridge;
window.toggleFigmaBridge      = toggleFigmaBridge;
