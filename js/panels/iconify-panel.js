// Iconify Panel — 아이콘 검색 모달 + 삽입
import { sanitizeIconMarkup } from '../util/sanitize-svg.js';   // index.html:1232 type=module

const ICONIFY_API = 'https://api.iconify.design';

const COLLECTIONS = [
  { id: '',                  label: 'All' },
  { id: 'mdi',               label: 'Material Design' },
  { id: 'material-symbols',  label: 'Material Symbols' },
  { id: 'heroicons',         label: 'Heroicons' },
  { id: 'lucide',            label: 'Lucide' },
  { id: 'ph',                label: 'Phosphor' },
  { id: 'tabler',            label: 'Tabler' },
  { id: 'bi',                label: 'Bootstrap' },
  { id: 'feather',           label: 'Feather' },
  { id: 'ion',               label: 'Ionicons' },
  { id: 'ri',                label: 'Remix Icons' },
];

let _modal = null;
let _selectedIcon = null;  // { name: 'mdi:home' } (검색) 또는 { name, svg, iconColor, size } (즐겨찾기)
let _onPick = null;        // 콜백 모드: 설정되면 블록 삽입 대신 onPick({name, svg, size, iconColor}) 호출
let _favEnabled = false;   // Favorite 탭 노출 여부 — iconColor를 소비하는 호출자만 {favorites:true}로 오픈
                           //   (addIconifyBlock/card 경로는 iconColor를 버려 미리보기≠삽입결과 불일치가 생기므로 숨김)
let _searchTimer = null;
let _currentQuery = '';
let _currentPrefix = '';

function _escAttr(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function _createModal() {
  const el = document.createElement('div');
  el.id = 'iconify-modal';
  el.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(0,0,0,0.65);z-index:9999;align-items:center;justify-content:center;';
  el.innerHTML = `
    <div style="background:#1a1a1a;border:1px solid #2e2e2e;border-radius:12px;width:520px;max-width:95vw;max-height:90vh;display:flex;flex-direction:column;box-shadow:0 24px 64px rgba(0,0,0,0.7);">
      <!-- Sub-panel tabs -->
      <div style="display:flex;align-items:center;gap:10px;padding:14px 16px 0;">
        <div id="iconify-subpanel-tabs" style="display:flex;gap:6px;flex:1;">
          <button class="panel-tile iconify-subtab active" data-subtab="iconify"
            style="font-size:11px;padding:4px 12px;white-space:nowrap;">Iconify</button>
          <button class="panel-tile iconify-subtab" data-subtab="favorite"
            style="font-size:11px;padding:4px 12px;white-space:nowrap;">★ Favorite</button>
        </div>
        <button id="iconify-close-btn" style="background:none;border:none;color:#666;font-size:18px;cursor:pointer;padding:4px;line-height:1;">✕</button>
      </div>

      <!-- [subpanel: iconify] Search row -->
      <div data-subview="iconify" data-display="flex" style="display:flex;align-items:center;gap:10px;padding:10px 16px 0;">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#888" stroke-width="1.5" style="flex-shrink:0;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input id="iconify-search-input" type="text" placeholder="아이콘 검색... (예: home, arrow, star)"
          style="flex:1;background:#0e0e0e;border:1px solid #333;border-radius:6px;color:#ddd;font-size:13px;padding:7px 10px;outline:none;font-family:Pretendard,-apple-system,sans-serif;">
      </div>

      <!-- [subpanel: iconify] Collection filter -->
      <div data-subview="iconify" data-display="flex" style="padding:10px 16px 0;display:flex;gap:6px;flex-wrap:wrap;" id="iconify-collection-filter">
        ${COLLECTIONS.map(c => `
          <button class="panel-tile iconify-col-btn${c.id === '' ? ' active' : ''}" data-prefix="${c.id}"
            style="font-size:10px;padding:3px 8px;white-space:nowrap;">
            ${c.label}
          </button>`).join('')}
      </div>

      <!-- [subpanel: iconify] Icon grid -->
      <div id="iconify-grid" data-subview="iconify" data-display="grid" style="flex:1;overflow-y:auto;padding:12px 16px;display:grid;grid-template-columns:repeat(8,1fr);gap:6px;min-height:200px;max-height:360px;align-content:start;">
        <div style="grid-column:1/-1;text-align:center;color:#555;font-size:12px;padding:40px 0;font-family:Pretendard,-apple-system,sans-serif;">
          위에서 아이콘을 검색해보세요
        </div>
      </div>

      <!-- [subpanel: favorite] Favorite grid -->
      <div id="iconify-fav-grid" data-subview="favorite" data-display="grid" style="flex:1;overflow-y:auto;padding:12px 16px;display:none;grid-template-columns:repeat(8,1fr);gap:6px;min-height:200px;max-height:360px;align-content:start;"></div>

      <!-- Footer -->
      <div style="padding:12px 16px;border-top:1px solid #222;display:flex;align-items:center;gap:10px;">
        <div id="iconify-selected-preview" style="width:36px;height:36px;background:#111;border:1px solid #333;border-radius:6px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#444" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
        </div>
        <span id="iconify-selected-name" style="flex:1;font-size:11px;color:#666;font-family:Pretendard,-apple-system,sans-serif;">선택된 아이콘 없음</span>
        <label style="font-size:11px;color:#888;font-family:Pretendard,-apple-system,sans-serif;">크기</label>
        <input id="iconify-size-input" type="number" value="64" min="16" max="512" step="8"
          style="width:56px;background:#111;border:1px solid #333;border-radius:4px;color:#ddd;font-size:12px;padding:5px 7px;text-align:center;font-family:Pretendard,-apple-system,sans-serif;">
        <span style="font-size:11px;color:#666;font-family:Pretendard,-apple-system,sans-serif;">px</span>
        <button id="iconify-insert-btn"
          style="background:var(--ui-bg-input);border:none;border-radius:6px;color:var(--ui-text-muted);font-size:12px;padding:7px 18px;cursor:default;font-weight:600;font-family:Pretendard,-apple-system,sans-serif;" disabled title="아이콘을 먼저 고르세요">
          삽입
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(el);
  return el;
}

function openIconifyModal(onPick, options = {}) {
  if (!_modal) {
    _modal = _createModal();
    _bindModalEvents();
  }
  _onPick = typeof onPick === 'function' ? onPick : null;
  _favEnabled = options?.favorites === true;
  /* ★E134 — 고른 크기를 «안 쓰는» 길(심플카드 아이콘: 크기는 블럭 «아이콘 크기» %)엔 크기 칸을 안 보인다. 열 때마다 다시 정한다(다음 길에 안 남게). */
  { const _sz = document.getElementById('iconify-size-input');
    [_sz?.previousElementSibling, _sz, _sz?.nextElementSibling].forEach(el => { if (el) el.style.display = options?.hideSize ? 'none' : ''; }); }
  const favTab = _modal.querySelector('.iconify-subtab[data-subtab="favorite"]');
  if (favTab) favTab.style.display = _favEnabled ? '' : 'none';
  /* ★1017t1i2 — `options.prefix` 로 ★세트를 미리 걸러 연다(인포그래픽이 블럭에 기억한 세트).
     ★왜 여기냐 — 세트 상태(`_currentPrefix`)와 필터 행의 `.active` 는 ★이 모달의 것이다. 바깥에서 못 민다.
     ★순수 ★추가다 — 안 주면 ★한 글자도 안 바뀐다(소비자 12곳 중 11곳이 안 준다 · 전수는 그 레인 보고에).
     ⛔명부(COLLECTIONS)에 ★없는 prefix 도 받는다(API 에는 243세트가 있다) — 그때는 필터 행에
       ★active 가 없고, 그게 ★정직하다(「All 이 켜진 채 걸러진다」가 더 나쁘다). */
  if (typeof options?.prefix === 'string') {
    _currentPrefix = options.prefix;
    _modal.querySelectorAll('.iconify-col-btn').forEach(b => b.classList.toggle('active', b.dataset.prefix === _currentPrefix));
  }
  _selectedIcon = null;
  _updateSelectedPreview(null);
  _setSubTab('iconify');                 // 기본 탭 = Iconify
  if (_favEnabled) _renderFavGrid();     // 프로퍼티 패널에서 추가된 최신 즐겨찾기 반영
  _modal.style.display = 'flex';
  if (!_currentQuery && _NO_INDEX.has(_currentPrefix)) _showWholeCollection(_currentPrefix);   // ☐2 — 색인 밖 세트로 미리 걸러 열면 검색 없이 전체
  setTimeout(() => document.getElementById('iconify-search-input')?.focus(), 50);
}
window.openIconifyModal = openIconifyModal;

function closeIconifyModal() {
  if (_modal) _modal.style.display = 'none';
  _onPick = null;
}
window.closeIconifyModal = closeIconifyModal;

// ── 서브패널(탭) 전환 — display 토글만 수행, 푸터는 공용 ──────────────────────
function _setSubTab(tab) {
  if (!_modal) return;
  if (tab === 'favorite' && !_favEnabled) tab = 'iconify'; // 비활성 오픈 모드에선 Favorite 진입 차단
  _modal.querySelectorAll('#iconify-subpanel-tabs .iconify-subtab').forEach(b => {
    b.classList.toggle('active', b.dataset.subtab === tab);
  });
  _modal.querySelectorAll('[data-subview]').forEach(el => {
    el.style.display = (el.dataset.subview === tab) ? (el.dataset.display || 'block') : 'none';
  });
  if (tab === 'favorite') _renderFavGrid();
}

// ── Favorite 서브패널 — 우측 프로퍼티 패널의 스티커 즐겨찾기(icon shape)와 동일 원천 ──
function _renderFavGrid() {
  const grid = document.getElementById('iconify-fav-grid');
  if (!grid) return;
  // ★원본 인덱스 i 보존 — removeStickerFavorite는 전체 배열 인덱스를 받으므로
  //   icon shape 필터 후 배열 인덱스를 그대로 쓰면 다른 shape 즐겨찾기가 잘못 삭제됨.
  const favs = (window.listStickerFavorites?.() || [])
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => p && p.shape === 'icon' && p.iconSvg);
  if (!favs.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:#555;font-size:12px;padding:40px 0;font-family:Pretendard,-apple-system,sans-serif;">즐겨찾기가 없습니다.<br>아이콘 스티커 선택 후 우측 패널 ★ 추가로 저장하세요.</div>`;
    return;
  }
  grid.innerHTML = favs.map(({ p, i }) => `
    <div class="iconify-icon-cell iconify-fav-cell" data-fav-idx="${i}" data-icon-name="${_escAttr(p.iconName || '')}"
      style="aspect-ratio:1;background:#111;border:1px solid #222;border-radius:6px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:border-color 0.1s,background 0.1s;position:relative;overflow:visible;"
      title="${_escAttr(p.iconName || '')}">
      <span class="iconify-fav-svg" style="width:24px;height:24px;display:flex;align-items:center;justify-content:center;color:${_escAttr(p.iconColor || '#ddd')};pointer-events:none;"></span>
      <button class="iconify-fav-del" data-fav-del="${i}" type="button" title="즐겨찾기에서 삭제">×</button>
    </div>`).join('');
  // 저장된 iconSvg 인라인 주입 (innerHTML 문자열 조립로 넣지 않음 — 따옴표 escape 회피, prop-sticker 패턴)
  grid.querySelectorAll('.iconify-fav-cell').forEach((cell, k) => {
    const { p } = favs[k];
    const holder = cell.querySelector('.iconify-fav-svg');
    if (holder && p.iconSvg) {
      holder.innerHTML = sanitizeIconMarkup(p.iconSvg);   // ★즐겨찾기 svg — 그릴 때 거른다(SEC 261114)
      const svg = holder.querySelector('svg');
      if (svg) { svg.setAttribute('width', 24); svg.setAttribute('height', 24); svg.style.pointerEvents = 'none'; }
    }
    // 선택 유지 — 다른 즐겨찾기 삭제로 인한 재렌더 후 현재 선택 셀의 .sel 하이라이트 복원
    if (_selectedIcon?.svg && p.iconSvg === _selectedIcon.svg && (p.iconName || '') === (_selectedIcon.name || '')) {
      cell.classList.add('sel');
    }
  });
}

// fav 셀 → 선택 상태 반영 (저장된 svg/색/크기를 푸터에 연동)
function _selectFavCell(cell) {
  const idx = parseInt(cell.dataset.favIdx);
  const p = (window.listStickerFavorites?.() || [])[idx];
  if (!p || p.shape !== 'icon' || !p.iconSvg) return false;
  _selectedIcon = {
    name: p.iconName || '',
    svg: p.iconSvg,
    iconColor: p.iconColor || undefined,
    size: p.size ? parseInt(p.size) : undefined,
  };
  const sizeInput = document.getElementById('iconify-size-input');
  if (sizeInput) {
    sizeInput.max = 600;                       // 즐겨찾기(스티커) 픽=상한 600 (검색 선택 시 512로 되돌림)
    if (_selectedIcon.size) sizeInput.value = _selectedIcon.size;
  }
  _updateSelectedPreview(_selectedIcon);
  return true;
}

function _bindModalEvents() {
  // 닫기
  document.getElementById('iconify-close-btn').addEventListener('click', closeIconifyModal);
  _modal.addEventListener('click', e => { if (e.target === _modal) closeIconifyModal(); });

  // 서브패널 탭 전환
  document.getElementById('iconify-subpanel-tabs').addEventListener('click', e => {
    const btn = e.target.closest('.iconify-subtab');
    if (!btn) return;
    _setSubTab(btn.dataset.subtab);
  });

  // Favorite 그리드 — 선택 / 삭제 (delegation)
  const favGrid = document.getElementById('iconify-fav-grid');
  favGrid.addEventListener('click', e => {
    const del = e.target.closest('.iconify-fav-del');
    if (del) {
      const idx = parseInt(del.dataset.favDel);
      const p = (window.listStickerFavorites?.() || [])[idx];
      // 선택 중인 즐겨찾기를 삭제하면 푸터 선택 상태도 해제 — 삭제된 프리셋이 삽입되는 것 방지
      if (p && _selectedIcon?.svg && _selectedIcon.svg === p.iconSvg && _selectedIcon.name === (p.iconName || '')) {
        _selectedIcon = null;
        _updateSelectedPreview(null);
      }
      window.removeStickerFavorite?.(idx);
      _renderFavGrid();
      return;
    }
    const cell = e.target.closest('.iconify-fav-cell');
    if (!cell) return;
    document.querySelectorAll('#iconify-modal .iconify-icon-cell.sel').forEach(c => c.classList.remove('sel'));
    if (_selectFavCell(cell)) cell.classList.add('sel');
  });

  // Favorite 그리드 더블클릭 → 바로 삽입 (검색 그리드와 동일 UX)
  favGrid.addEventListener('dblclick', e => {
    if (e.target.closest('.iconify-fav-del')) return;
    const cell = e.target.closest('.iconify-fav-cell');
    if (!cell) return;
    if (_selectFavCell(cell)) _doInsert();
  });

  // 검색 입력 (debounce 400ms)
  const searchInput = document.getElementById('iconify-search-input');
  searchInput.addEventListener('input', () => {
    clearTimeout(_searchTimer);
    _currentQuery = searchInput.value.trim();
    if (!_currentQuery) { if (_NO_INDEX.has(_currentPrefix)) _showWholeCollection(_currentPrefix); else _setGridMessage('위에서 아이콘을 검색해보세요'); return; }   /* ☐2(현빈 261123) — 색인 밖 세트(Feather)는 빈 검색 = 세트 전체 */
    _setGridMessage('검색 중...');
    _searchTimer = setTimeout(() => _doSearch(_currentQuery, _currentPrefix), 400);
  });
  // ESC 닫기 — 모달 레벨(표시 중 가드). Favorite 탭엔 포커스 인풋이 없어 검색인풋 바인딩만으론 닫히지 않음.
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && _modal && _modal.style.display !== 'none') closeIconifyModal();
  });

  // 데이터 레이어 변경 통지 구독 — 우측 패널에서 즐겨찾기 삭제/추가 시 모달 fav 그리드 동기화
  window.addEventListener('sticker-favorites-changed', () => {
    if (_modal && _modal.style.display !== 'none' && _favEnabled) _renderFavGrid();
  });

  // 컬렉션 필터
  document.getElementById('iconify-collection-filter').addEventListener('click', e => {
    const btn = e.target.closest('.iconify-col-btn');
    if (!btn) return;
    _currentPrefix = btn.dataset.prefix;
    document.querySelectorAll('.iconify-col-btn').forEach(b => {
      b.classList.toggle('active', b === btn);
    });
    if (_currentQuery) _doSearch(_currentQuery, _currentPrefix);
    else if (_NO_INDEX.has(_currentPrefix)) _showWholeCollection(_currentPrefix);   /* ☐2 — Feather 탭을 누르면 검색 없이도 286 전체 */
  });

  // 아이콘 그리드 클릭
  document.getElementById('iconify-grid').addEventListener('click', e => {
    const cell = e.target.closest('.iconify-icon-cell');
    if (!cell) return;
    document.querySelectorAll('#iconify-modal .iconify-icon-cell.sel').forEach(c => c.classList.remove('sel'));
    cell.classList.add('sel');
    _selectedIcon = { name: cell.dataset.iconName };
    const sizeInput = document.getElementById('iconify-size-input');
    if (sizeInput) sizeInput.max = 512;        // 검색(iconify 블록) 경로=상한 512로 복원
    _updateSelectedPreview(_selectedIcon);
  });

  // 삽입
  document.getElementById('iconify-insert-btn').addEventListener('click', _doInsert);

  // 그리드 더블클릭 → 바로 삽입
  document.getElementById('iconify-grid').addEventListener('dblclick', e => {
    const cell = e.target.closest('.iconify-icon-cell');
    if (!cell) return;
    _selectedIcon = { name: cell.dataset.iconName };
    _doInsert();
  });
}

/* ★미카사 채점 261121 ② — Iconify 는 «feather» 세트(286개)를 검색 색인에서 뺐다(/collections 에 없고 /search?prefix=feather 는 늘 0 · /collection?prefix=feather 는 준다).
   세트를 걸러 찾았는데 0 이면 그 세트 목록을 받아 이름에 검색어가 든 것을 고른다(세트당 한 번 받아 둔다 · 검색 결과와 같은 꼴 'set:name' · 상한 없음 — ☐2 현빈 261123). */
const _COLLECTION_NAMES = new Map();
/* ☐2(현빈 261123) — 검색 색인 밖 세트. 빈 검색이면 세트 «전체»를 보인다(Feather 286 · 묶음 미리보기는 세트당 100개씩 끊어 받는다 · _fillPreviews) */
const _NO_INDEX = new Set(['feather']);
async function _showWholeCollection(prefix) {
  _setGridMessage('불러오는 중...');
  const names = await _collectionNames(prefix);
  if (_currentQuery || _currentPrefix !== prefix) return;   // 기다리는 사이 검색어·세트가 바뀌었으면 그쪽이 주인
  _renderGrid([...names].sort().map((n) => `${prefix}:${n}`));
}
async function _searchInCollection(query, prefix) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  const names = await _collectionNames(prefix);
  return names.filter((n) => n.includes(q)).sort((a, b) => (a === q ? -1 : b === q ? 1 : a.length - b.length)).map((n) => `${prefix}:${n}`);   /* ☐2 — 상한 80 걷음(세트 하나 안이라 많아야 세트 크기) */
}
async function _collectionNames(prefix) {
  let names = _COLLECTION_NAMES.get(prefix);
  if (!names) {
    try {
      const r = await fetch(`${ICONIFY_API}/collection?prefix=${encodeURIComponent(prefix)}`);
      const d = r.ok ? await r.json() : null;
      names = d ? [...new Set([...(d.uncategorized || []), ...Object.values(d.categories || {}).flat(), ...Object.keys(d.aliases || {})])] : [];
    } catch (_) { names = []; }
    if (names.length) _COLLECTION_NAMES.set(prefix, names);
  }
  return names;
}

async function _doSearch(query, prefix) {
  try {
    const url = `${ICONIFY_API}/search?query=${encodeURIComponent(query)}&limit=80${prefix ? `&prefix=${prefix}` : ''}`;
    const res  = await fetch(url);
    const data = await res.json();
    let icons = data.icons || [];
    if (!icons.length && prefix) icons = await _searchInCollection(query, prefix);
    _renderGrid(icons);
  } catch {
    _setGridMessage('검색 실패. 네트워크를 확인해주세요.');
  }
}

/* ★[2026-09-22] 미리보기를 «묶음»으로 받는다 — 낱개 <img> 는 서버가 막는다(429).
   ⛔무엇이 있었나: 검색 한 번이 limit=80 이라, 옛 판은 `/{set}/{name}.svg` 를 «최대 80개 동시»로 쐈다.
     api.iconify.design 이 속도 제한을 걸어 전부 429 로 떨어지고, 격자가 통째로 «깨진 그림»이 됐다.
     실측(2026-09-22, 현빈 제보 「warn」): 낱개 svg = HTTP 429 `retry-after: 197`(3분 넘게 막힌다).
     ⇒ ★검색(`/search`)은 200 이었다. 그래서 「검색은 되는데 그림만 안 나온다」로 보인다.
   ⇒ 고침: 같은 «아이콘 세트»끼리 묶어 `/{set}.json?icons=a,b,c` 를 «세트당 한 번» 부른다.
     실측으로 80요청 → 보통 5~10요청이 된다. 응답이 각 아이콘의 svg 몸통을 그대로 주므로
     인라인 <svg> 로 그린다(요청 0회 · 즉시 표시).
   ⛔낱개 <img> 폴백을 지우지 마라 — 묶음이 실패해도 «서버가 회복되면 저절로» 그려지는 길이다.
     (같은 규율이 :384 의 삽입 경로에도 있다.) */
const _ICONIFY_BODY = new Map();   // 'set:name' → { body, w, h } · 검색 사이에도 남는다(같은 걸 두 번 안 받는다)

function _renderGrid(icons) {
  const grid = document.getElementById('iconify-grid');
  if (!icons.length) { _setGridMessage('검색 결과가 없습니다.'); return; }

  grid.innerHTML = icons.map(name => {
    const hit = _ICONIFY_BODY.get(name);
    /* 이미 몸통을 아는 것은 인라인으로, 모르는 것은 «빈 칸»으로 두고 아래 묶음이 채운다.
       ★t13E-01·02(현빈 261122) — 옛 판은 모르는 칸마다 낱개 <img src> 를 «먼저» 쏴(보이는 칸 수십 개) 묶음이 오기 전에 속도 제한(429)을 다시 불렀고,
       그 뒤 고른 미리보기·삽입(낱개 svg)이 깨졌다. ⇒ 낱개 <img> 는 «묶음이 못 준 칸만» _fillPreviews 끝에서(폴백은 그대로 · 서버가 회복되면 저절로). */
    const inner = hit ? _cellSvg(hit) : '';
    return `
      <div class="iconify-icon-cell" data-icon-name="${_escAttr(name)}"
        style="aspect-ratio:1;background:#111;border:1px solid #222;border-radius:6px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:border-color 0.1s,background 0.1s;"
        title="${_escAttr(name)}">
        ${inner}
      </div>
    `;
  }).join('');

  _fillPreviews(icons, grid, ++_gridGen);
}
let _gridGen = 0;   // 늦게 끝난 옛 검색의 채우기가 새 격자 빈 칸에 낱개 <img> 를 먼저 쏘지 않게

/** 세트별로 묶어 몸통을 받아 와 «인라인 svg» 로 갈아 끼운다. 실패하면 <img> 가 그대로 남는다. */
async function _fillPreviews(icons, grid, gen) {
  const bySet = new Map();
  for (const full of icons) {
    if (_ICONIFY_BODY.has(full)) continue;
    const i = full.indexOf(':');
    if (i < 0) continue;
    const set = full.slice(0, i), nm = full.slice(i + 1);
    if (!bySet.has(set)) bySet.set(set, []);
    bySet.get(set).push(nm);
  }
  if (!bySet.size) return;

  await Promise.all([...bySet].map(async ([set, names]) => {
    try {
      /* ⚠️URL 이 너무 길면 서버가 거른다 — 세트당 100개씩 끊는다(검색 상한이 80이라 보통 한 덩이다). */
      for (let i = 0; i < names.length; i += 100) {
        const chunk = names.slice(i, i + 100);
        const res = await fetch(`${ICONIFY_API}/${set}.json?icons=${chunk.map(encodeURIComponent).join(',')}`);
        if (!res.ok) return;                       // 429 등 — <img> 폴백에 맡긴다
        const d = await res.json();
        const W = Number(d.width) || 24, H = Number(d.height) || 24;
        for (const [nm, ic] of Object.entries(d.icons || {})) {
          if (ic && ic.body) _ICONIFY_BODY.set(`${set}:${nm}`, { body: ic.body, w: Number(ic.width) || W, h: Number(ic.height) || H });
        }
        /* ★별칭(aliases) — 검색이 준 이름이 별칭이면 «부모»의 몸통을 그대로 쓴다.
           안 하면 그 칸만 영영 깨진 그림으로 남는다. */
        for (const [al, def] of Object.entries(d.aliases || {})) {
          const parent = _ICONIFY_BODY.get(`${set}:${def && def.parent}`);
          if (parent) _ICONIFY_BODY.set(`${set}:${al}`, parent);
        }
      }
    } catch { /* 폴백 유지 */ }
  }));

  /* 받은 것만 갈아 끼운다 — 격자를 다시 그리지 않는다(선택 상태·스크롤이 날아간다). 못 받은 칸 = 낱개 <img> 폴백. */
  if (gen !== _gridGen) return;
  for (const cell of grid.querySelectorAll('.iconify-icon-cell')) {
    const full = cell.dataset.iconName;
    if (cell.querySelector('svg, img')) continue;
    const hit = _ICONIFY_BODY.get(full);
    cell.innerHTML = hit ? _cellSvg(hit) : _imgFallback(full, 24, 0.75);
  }
}
/* SEC O7-2 — 몸통은 원격 API 글 ⇒ 격자·미리보기도 sanitizeIconMarkup 을 지난 «속»만 쓴다(겉 svg 는 우리 것 · 검색만으로 도는 길). 칸마다 한 번(hit 에 쥠) */
const _safeBody = (hit) => hit.safe ??= (/^<svg[^>]*>([\s\S]*)<\/svg>$/.exec(sanitizeIconMarkup(`<svg viewBox="0 0 ${hit.w} ${hit.h}">${hit.body}</svg>`)) || [])[1] || '';
const _cellSvg = (hit) => `<svg viewBox="0 0 ${hit.w} ${hit.h}" width="24" height="24" style="color:#bfbfbf;pointer-events:none;">${_safeBody(hit)}</svg>`;
function _imgFallback(full, px, inv) {
  const [prefix, iconName] = String(full).split(':');
  return `<img src="${_escAttr(`${ICONIFY_API}/${prefix}/${iconName}.svg`)}" width="${px}" height="${px}" style="filter:invert(${inv});pointer-events:none;" loading="lazy" alt="${_escAttr(full)}">`;
}
/** 묶음으로 받은 몸통 → API 낱개 svg 와 같은 꼴(삽입·미리보기가 낱개 요청 없이 · t13E-02) */
const _bodySvg = (hit) => `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 ${hit.w} ${hit.h}">${hit.body}</svg>`;

function _setGridMessage(msg) {
  const grid = document.getElementById('iconify-grid');
  grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:#555;font-size:12px;padding:40px 0;font-family:Pretendard,-apple-system,sans-serif;">${msg}</div>`;
}

function _updateSelectedPreview(sel) {
  if (typeof sel === 'string') sel = { name: sel };
  const preview  = document.getElementById('iconify-selected-preview');
  const nameEl   = document.getElementById('iconify-selected-name');
  const insertBtn = document.getElementById('iconify-insert-btn');

  if (!sel || !sel.name) {
    preview.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#444" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`;
    nameEl.textContent = '선택된 아이콘 없음';
    _paintInsert(insertBtn, false);
    return;
  }

  if (sel.svg) {
    // 즐겨찾기 — 저장된 svg 인라인 렌더 (네트워크 불필요, 오프라인 동작)
    preview.innerHTML = `<span style="width:22px;height:22px;display:flex;align-items:center;justify-content:center;color:${_escAttr(sel.iconColor || '#ddd')};"></span>`;
    const holder = preview.firstElementChild;
    holder.innerHTML = sanitizeIconMarkup(sel.svg);   // ★같은 까닭(고른 즐겨찾기 미리보기)
    const svg = holder.querySelector('svg');
    if (svg) { svg.setAttribute('width', 22); svg.setAttribute('height', 22); svg.style.pointerEvents = 'none'; }
  } else {
    const hit = _ICONIFY_BODY.get(sel.name);   // t13E-01·02 — 격자가 받은 몸통이 있으면 인라인(낱개 svg 요청 0)
    preview.innerHTML = hit
      ? `<svg viewBox="0 0 ${hit.w} ${hit.h}" width="22" height="22" style="color:#ccc;pointer-events:none;">${_safeBody(hit)}</svg>`
      : _imgFallback(sel.name, 22, 0.8);
  }
  nameEl.textContent = sel.name;
  nameEl.style.color = '#ccc';
  _paintInsert(insertBtn, true);
}
/* 237(현빈QA 261126) — 막힌 삽입 = FigCraft 막힌 주 단추 꼴(widgets.rs:1334-1349: 회색 바탕 field + 흐린 글 text_tertiary · 안 눌림).
   옛 «흐린 파랑 + 손가락»은 눌리는 줄 알고 눌렀다가 조용히 무반응으로 보였다. */
function _paintInsert(btn, on) {
  btn.disabled = !on;
  btn.style.opacity = '';
  btn.style.background = on ? 'var(--ui-accent-primary)' : 'var(--ui-bg-input)';
  btn.style.color = on ? '#fff' : 'var(--ui-text-muted)';
  btn.style.cursor = on ? 'pointer' : 'default';
  btn.title = on ? '' : '아이콘을 먼저 고르세요';
}

async function _doInsert() {
  if (!_selectedIcon) return;
  // 즐겨찾기(스티커) 픽 경로는 패널 범위(16~600)에 맞춰 상한 600 유지, 검색(iconify 블록) 경로는 512.
  const maxSize = _selectedIcon.svg ? 600 : 512;
  const size = Math.min(maxSize, Math.max(16, parseInt(document.getElementById('iconify-size-input').value) || 64));
  const name = _selectedIcon.name;
  const iconColor = _selectedIcon.iconColor; // 검색 경로는 undefined → 기존 동작 불변
  const pick = _onPick; // closeIconifyModal이 _onPick을 비우므로 먼저 캡처

  let svgText;
  if (_selectedIcon.svg) {
    // 즐겨찾기 — 저장된 svg 그대로 사용 (fetch 생략)
    svgText = _selectedIcon.svg;
  } else if (_ICONIFY_BODY.has(name)) {
    svgText = _bodySvg(_ICONIFY_BODY.get(name));   // t13E-02 — 격자 묶음 몸통 = API 낱개 svg 와 같은 꼴 · 낱개 요청(429 → <img> 폴백이 캔버스에 박힘) 안 탐
  } else {
    const [prefix, iconName] = name.split(':');
    try {
      // SVG 콘텐츠 fetch (인라인 삽입)
      const res = await fetch(`${ICONIFY_API}/${prefix}/${iconName}.svg`);
      /* ★★HTTP 오류를 «성공»으로 읽으면 «에러 문서»가 캔버스에 들어간다 — 그리고 저장된다.
           2026-09-10 실측: 격자가 한 검색에 SVG 를 80건 «동시에» 받아 API 가 우리를 막았다
           (연속 8회 = 480건 중 401건 HTTP 429, Cloudflare, retry-after 78).
         ⚠️★fetch 는 429 를 «성공으로 resolve» 한다 — 아래 catch 에 «안 걸린다».
           그래서 Cloudflare 안내 HTML(≈7KB)이 svgText 가 되어 addIconifyBlock 으로 들어가고,
           삽입 시점엔 세척기가 없어(sanitizeCanvasHtml 은 «로드 때만» 돈다) 프로젝트에 그대로 저장된다.
           ⇒ 사용자는 모르는 채 프로젝트가 오염되고, 되돌리려면 손으로 찾아 지워야 한다.
         ⇒ ★던져서 아래 «img 폴백»으로 보낸다 — 폴백은 <img src> 라 서버가 회복되면 «저절로» 그려진다.
         ⛔이 줄을 지우지 마라. 지우면 위 오염이 조용히 돌아온다(검사가 문다). */
      if (!res.ok) throw new Error(`iconify ${res.status}`);
      const body = await res.text();
      /* ★그리고 «SVG 인지» 본다 — 200 인데 에러 문서를 주는 경우가 있다(프록시·캡티브 포털). */
      if (!/^\s*<svg[\s>]/i.test(body)) throw new Error('iconify: not svg');
      svgText = body;
    } catch {
      // fetch 실패 시 img fallback
      svgText = `<img src="${ICONIFY_API}/${prefix}/${iconName}.svg" width="${size}" height="${size}" style="display:block;">`;
    }
  }
  closeIconifyModal();
  if (pick) pick({ name, svg: svgText, size, iconColor });
  else if (window.ifgInsertIntoSelectedLine?.({ name, svg: svgText, size })) { /* 0.9.13 110행 — 인포그래픽 원 줄을 골라 뒀으면 그 원 안(grid-ifg-icon-pick.js) */ }
  else window.addIconifyBlock(name, svgText, size);
}

// 그리드 셀 hover CSS (style tag 주입)
const _style = document.createElement('style');
_style.textContent = `
  .iconify-icon-cell:hover { background:#1e1e1e !important; border-color:#444 !important; }
  .iconify-icon-cell.sel   { background:#1a2a4a !important; border-color:var(--ui-accent-primary) !important; }
  /* Favorite 셀 삭제 버튼 — 우측 패널 .stk-fav-del 토큰 재사용 */
  .iconify-fav-cell .iconify-fav-del {
    position: absolute; top: -5px; right: -5px;
    width: 14px; height: 14px; border-radius: 50%;
    background: #c0392b; color: #fff; border: none;
    font-size: 10px; line-height: 14px; text-align: center;
    cursor: pointer; padding: 0; display: none; z-index: 1;
  }
  .iconify-fav-cell:hover .iconify-fav-del { display: block; }
`;
document.head.appendChild(_style);
