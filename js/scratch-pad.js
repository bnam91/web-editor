/* ══════════════════════════════════════
   스크래치패드 — 캔버스 여백 재료 보관
   canvas-scaler 안에 배치 → 캔버스와 함께 스크롤/줌
   프로젝트 직렬화에 포함되지 않음 (IndexedDB 별도 저장).
══════════════════════════════════════ */

import { previewScratchDropAt, commitScratchDropAt, clearScratchDropGuides } from './canvas-scratch-drop.js';
import { parseGoyaAssetUrl, makeElectronAssetReader, goyaAssetToDrawableSrc } from './io/goya-asset-inline.js';
import { overlayUnitOf } from './overlay-unit.js';   /* 248 — 선택상자 «떠 있는 것» 명부 한 벌 */

const SCRATCH_DB_NAME = 'ScratchPadDB';
const SCRATCH_STORE   = 'scratch';
/* ★스크래치 항목이 «저장·옮겨 다니는» 칸 — 이 목록 «하나»에서 파생시킨다(2026-10-01 C1).
 *   무엇이 문제였나: 같은 칸 목록이 «일곱 자리»(저장·전환·매니페스트 쓰기·읽기·불러오기·가져오기·삭제 복원)에
 *   손으로 따로 적혀 있었다. 칸 하나(효과 fx)를 더하려면 일곱 곳을 다 고쳐야 했고, 하나라도 빠지면
 *   «그 길로만» 효과가 조용히 사라진다(명부가 둘이면 한쪽이 조용히 늙는다 — 경고 주석으로는 못 막는다).
 *   ⇒ 칸을 늘릴 땐 여기만 고친다. 일부러 «빼는» 자리는 _pickScratch 의 omit 으로 «그 자리에서» 까닭과 함께 적는다.
 *   fx = 에셋에서 빼 온 이미지 효과(image-handling.js captureAssetFx). 없으면 undefined.
 *   ocr = AI OCR 기록(시트 33 1020t2a1 · v3 «항목 밑에 딸린 칸»). 없으면 undefined. ⚠️로드 길(_loadScratch 의 _createItem)은 명부 밖
 *     «위치 인자»라 칸을 더하면 거기도 실어 나른다 — 빠지면 저장은 되나 다음 로드가 버린다(33 실측 · tests/dom/scratch-ocr-key-33). */
const SCRATCH_ITEM_KEYS = ['src', 'x', 'y', 'w', 'id', 'g', 'linkDy', 'fx', 'ocr'];
function _pickScratch(o, omit = []) {
  const out = {};
  for (const k of SCRATCH_ITEM_KEYS) if (!omit.includes(k)) out[k] = o ? o[k] : undefined;
  return out;
}
let _db = null;
let _currentProjectId = null;
let _currentPageId = null;
let _scratchItems = [];   // { el, src, x, y, w, id, g? } — g = 그룹 id (선택 그룹화)
let _selectedItems = new Set();  // 다중 선택 집합
let _sliceMode = null;    // 슬라이스 모드 활성 item (또는 null)
/* ★⑦ 그룹 진입 모드 — 활성 «그룹 id»(또는 null). 현빈 2026-10-10:
     ~~「더블클릭 → 그룹 진입 → 멤버 단독 선택 · 그 상태에서 Delete/Backspace/삭제버튼 = 그 한 장만 ★빼기」~~
   ★261026 현빈 답으로 바꿈(현빈 3 · 지디 배정) — 진입 중 ★Delete/Backspace = 그 한 장 ★진짜 삭제.
     «빼기»는 ★⊘(진입 중 ✕ 단추 · 아래 closeBtn) 와 우클릭 「그룹에서 빼기」(S6 abbc769f · t4-19 ㉯)로 남는다 — ⛔기능을 없애지 않았다.
     ★Delete 는 우클릭 「삭제」와 «같은 부름»(_deleteScratchItemsWithHistory([그 장], { inGroupMode: true }))이다 — 두 손이 갈리지 않게.
   ★꼴은 `_sliceMode` 를 ★그대로 본떴다(진입 배타·단독 선택 강제·밖 클릭 나가기·마퀴 억제).
   ⛔둘을 따로 고치지 마라 — 같은 관용구다. */
let _groupMode = null;
let _groupModeHandlers = null;
// ★탭 고속 전환(A→B→C) race 가드 (Codex 리뷰) —
// _scratchLoadGen: 로드 세대 토큰. flush/새 로드가 bump → 늦게 도착한 IndexedDB read가
//                  새 컨텍스트에 이전 프로젝트 아이템을 섞거나 엉뚱한 키에 저장하는 것 차단.
// _scratchLoaded:  현재 컨텍스트의 로드 완료 여부. 미완료 상태에서 _saveScratch/flush가
//                  빈 _scratchItems를 그 키에 덮어써 데이터를 지우는 것 차단.
let _scratchLoadGen = 0;
let _scratchLoaded = true;

function _openDB() {
  if (_db) return Promise.resolve(_db);
  /* ★SCRATCH-DB-OPEN-FAIL-RECOVERY-WIPES-ALL-01(지디 ⒜) — 옛 판은 열기에 실패하면 indexedDB.deleteDatabase 로 «모든 프로젝트·페이지» 스크래치를
     지우고 다시 열었다(다른 연결이 막고 있다 풀려도 지워졌다 → 비운 [] 가 «모름»이 돼 매니페스트로 되살아나고 마지막 저장 뒤 위치는 잃음).
     ⇒ 지우지 않는다. 이번 실행은 메모리 폴백으로 돌고(저장 때 외부화가 폴백을 읽어 파일 매니페스트에 남긴다) 다음 실행에 다시 연다. */
  return _tryOpenDB().catch(err => {
    console.warn('[ScratchPad] IndexedDB unavailable, using in-memory fallback (no delete):', err);
    if (_db) return _db;   // ★⒝ 그사이 다른 부름이 이미 열었거나 폴백을 세웠다 — 덮지 않는다
    window.showToast?.('⚠️ 스크래치 저장소를 열지 못했습니다 — 이번 실행은 프로젝트 파일에만 남깁니다');
    // 메모리 폴백: get/put/delete 메서드만 흉내냄
    const store = {};
    _db = {
      _isFallback: true,
      transaction() {
        const tx = {
          oncomplete: null,
          onerror: null,
          objectStore() {
            return {
              get(k)    { const r = { result: store[k] }; setTimeout(() => { r.onsuccess?.({ target: r }); tx.oncomplete?.(); }); return r; },
              put(v, k) { store[k] = v; const r = {}; setTimeout(() => { r.onsuccess?.({ target: r }); tx.oncomplete?.(); }); return r; },
              delete(k) { delete store[k]; const r = {}; setTimeout(() => { r.onsuccess?.({ target: r }); tx.oncomplete?.(); }); return r; },
              getAllKeys() { const r = { result: Object.keys(store) }; setTimeout(() => { r.onsuccess?.({ target: r }); tx.oncomplete?.(); }); return r; },
            };
          }
        };
        return tx;
      }
    };
    return _db;
  });
}

/* ★리뷰 1(SCRATCH-DB-OPEN-FAIL) — 메모리 폴백 세션의 편집은 파일 매니페스트에만 남는다. 다음 실행에 진짜 DB 가 열리면 그 키의 «옛» 값이 있어
   매니페스트를 안 읽고(키 있음) 다음 저장이 옛 값을 매니페스트에 되써서 폴백 세션 편집이 모든 곳에서 사라졌다.
   ⇒ 폴백에서 외부화한 키를 localStorage 에 적어 두고, 다음 진짜 로드는 그 키만 매니페스트(빈 [] 포함)를 이기게 한 뒤 DB 에 쓰고 나서 지운다. */
const _FB_WINS = 'scratch-manifest-wins';
let _mergedKey = null;   // 리뷰 3 — 합쳐 읽은 표식 키. 그 키의 «첫 성공 쓰기»에서 표식을 지운다(로드의 한 번 저장이 실패해도 다음 성공에서 · 안 그러면 외부화가 영영 건너뛴다)
const _fbWins = {
  read() { try { return new Set(JSON.parse(localStorage.getItem(_FB_WINS) || '[]')); } catch (_) { return new Set(); } },
  write(set) { try { if (set.size) localStorage.setItem(_FB_WINS, JSON.stringify([...set])); else localStorage.removeItem(_FB_WINS); } catch (_) {} },
  has(k) { return this.read().has(k); },
  add(k) { const s = this.read(); if (!s.has(k)) { s.add(k); this.write(s); } },
  del(k) { const s = this.read(); if (s.delete(k)) this.write(s); },
};

function _tryOpenDB() {
  return new Promise((resolve, reject) => {
    let settled = false;   // ★⒝ 막힘으로 거절한 «뒤» 늦게 열려도 _db(이미 메모리 폴백)를 새 빈 연결로 갈지 않는다 — 폴백에 쓴 것이 몰래 버려졌다
    const req = indexedDB.open(SCRATCH_DB_NAME, 1);
    req.onupgradeneeded = e => {
      e.target.result.createObjectStore(SCRATCH_STORE);
    };
    req.onsuccess = e => { if (settled) { try { e.target.result.close(); } catch (_) {} return; } settled = true; if (!_db) _db = e.target.result; else { try { e.target.result.close(); } catch (_) {} } resolve(_db); };
    req.onerror   = e => { if (settled) return; settled = true; reject(e.target.error); };
    req.onblocked = () => { if (settled) return; settled = true; reject(new Error('IndexedDB blocked')); };
  });
}

function _getScratchKey(projectId, pageId) {
  if (!projectId) return null; // projectId 없으면 key 생성 불가 — 저장 스킵
  const base = `scratch-pad-${projectId}`;
  return pageId ? `${base}-${pageId}` : base;
}

/* 쓰기 tx 의 끝 한 벌. quota 는 커밋에서 abort 만 낸다, onerror 가 안 불린다 — onabort 를 안 받으면 promise 가 영영 안 끝난다(S3 market4·5). 시험: tests/dom/scratch-write-abort.dom.spec.js */
function _txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror    = e => reject(e.target.error);
    tx.onabort    = e => reject(e.target.error || new DOMException('스크래치 쓰기 중단', 'AbortError'));
  });
}
/* 공용 알림 자리(S3 market5 제안) — 저장이 안 됐는데 말없는 자리를 여기 하나로 받는다. 넣은 것이 빠질 수도, 지운 것이 돌아올 수도 있어 «화면과 다르다» 고만 말한다.
   부르는 쪽이 제 말을 하는 넣기(_scratchImportAll)는 안 탄다. 연달아 실패하면 도배가 되니 간격을 둔다. 시험: tests/dom/scratch-write-abort.dom.spec.js */
const _SCRATCH_WARN_GAP_MS = 10000;
let _scratchWarnAt = -Infinity;
function _warnScratchWriteFailed(e) {
  console.warn('[scratch] 쓰기 실패:', e && (e.name || e.message));
  const now = performance.now();
  if (now - _scratchWarnAt < _SCRATCH_WARN_GAP_MS) return;
  _scratchWarnAt = now;
  window.showToast?.('⚠️ 스크래치를 저장하지 못했습니다. 다시 열면 지금 화면과 다를 수 있습니다.');
}
/* flush 는 항목을 화면·메모리에서 먼저 비운다. 쓰기가 실패하면 그 항목은 어디에도 없게 된다 ⇒ 이 세션에서 그 키를 다시 열 때 여기서 되살린다 */
const _unsavedFlush = new Map();
/* 읽기가 실패한 판의 메모리는 DB 를 모른다(비었거나 새로 넣은 것뿐이다). 그대로 쓰면 DB 의 항목이 지워진다, 빈 판을 저장하면 다 지워지고 매니페스트까지 빈다(S3 scratch2 ②).
   ⇒ 다음 로드가 성공할 때까지 쓰기는 DB 에 «더하기» 만 한다. 대가: 이 사이에 지운 항목은 DB 에 남아 돌아올 수 있다(안 지우는 쪽으로 틀린다). */
let _loadFailed = false;
const _unionById = (dbItems, mem) => { const ids = new Set(mem.map(i => i.id)); return [...(dbItems || []).filter(i => !ids.has(i.id)), ...mem]; };
function _putScratch(tx, data, key) {
  const st = tx.objectStore(SCRATCH_STORE);
  if (!_loadFailed) { st.put(data, key); return; }
  st.get(key).onsuccess = e => st.put(_unionById(e.target.result, data), key);
}
/* 336 PAGE-PADY-SCRATCH-OFFSET-01(지디 ⓑ) — 197(#canvas padding-block = Page padY) 전에 둔 옛 아이템은 섹션보다 padY 만큼 위 → 그 페이지를 «처음» 열 때 한 번 y += padY
   표식 = 페이지 키 scratchPadYShifted(프로젝트 저장본 pages[] 에 실림 · 시험 이름 그대로) · 좌표 뜻 무변(스케일러 px) · 새로 둔 아이템 = 저장 때 표식(_saveScratch) = 더함 0
   부팅 자리표시 페이지(pageSettings 없음)는 셈 밖(진짜 페이지가 들어온 뒤 함) · 197 뒤·이 고침 전 개발판에 둔 아이템도 한 번 내려감 = 지디 받아들임(배포판 0) */
const PADY_MARK = 'scratchPadYShifted';
const _pgOf = (pageId) => (window.state && Array.isArray(window.state.pages) ? window.state.pages.find((p) => p.id === pageId) : null) || null;
const _pgReal = (pg) => !!pg && pg.pageSettings && typeof pg.pageSettings === 'object';
function _padYMigrate(items, pageId) {   // 레코드 배열(로드 길) — 옮겼으면 true
  const pg = _pgOf(pageId); if (!_pgReal(pg) || pg[PADY_MARK]) return false;
  const dy = Number(pg.pageSettings.padY) || 0;
  if (dy) items.forEach((it) => { it.y = (Number(it.y) || 0) + dy; });
  pg[PADY_MARK] = true; window.scheduleAutoSave?.();
  return dy !== 0;
}
/* 열기(applyProjectData)는 스크래치를 다시 안 읽는다 — 같은 프로젝트·같은 페이지로 이미 그려진 아이템이면 그 자리에서 한 번 옮김(다른 프로젝트 아이템 손 0) */
window.__scratchPadYOnApply = (projectId) => {
  if (!_scratchLoaded || !projectId || projectId !== _currentProjectId) return;
  const pg = _pgOf(_currentPageId); if (!_pgReal(pg) || pg[PADY_MARK]) return;
  const dy = Number(pg.pageSettings.padY) || 0;
  if (dy) { _scratchItems.forEach((it) => { it.y = (Number(it.y) || 0) + dy; it.el.style.top = it.y + 'px'; }); _saveScratch({ quiet: true })?.catch?.(() => {}); }
  pg[PADY_MARK] = true; window.scheduleAutoSave?.();
};
async function _saveScratch({ quiet = false } = {}) {   // quiet = 부르는 쪽이 제 말로 알린다
  if (!_scratchLoaded) return; // ★로드 미완료 컨텍스트 — 빈/불완전 배열로 기존 데이터 덮어쓰기 방지
  const key = _getScratchKey(_currentProjectId, _currentPageId);
  if (!key) return; // projectId 없으면 저장 스킵
  { const pg = _pgOf(_currentPageId); if (_pgReal(pg) && !pg[PADY_MARK]) { pg[PADY_MARK] = true; window.scheduleAutoSave?.(); } }   // 336 — 지금 앱에서 둔·고친 아이템 = 새 좌표 꼴 = 표식
  const db   = await _openDB();
  // 스냅샷을 await 전에 미리 찍어서 비동기 구간 중 배열 변경 영향 차단
  const data = _scratchItems.map(s => _pickScratch(s));
  const tx = db.transaction(SCRATCH_STORE, 'readwrite');
  _putScratch(tx, data, key);
  return _txDone(tx).then(() => { if (key === _mergedKey) { _fbWins.del(key); _mergedKey = null; } }, e => { if (!quiet) _warnScratchWriteFailed(e); throw e; });
}

// #16 이식성 — 저장 시 스크래치 «전체 페이지» 외부화 + proj.json 매니페스트 기록.
//   · 각 페이지 IndexedDB(scratch-pad-<pid>-<pageId>)를 읽어 base64 src를 goya-asset asset으로 외부화
//     (assetsSaveCanvasImage = content-hash addressed → 이미 goya-asset인 src는 통과=증분 skip).
//   · page.scratchpad = [{id,src(goya-asset),x,y,w,g}] 경량 매니페스트 기록(다른 맥 하이드레이션 원본).
//   · IndexedDB src도 goya-asset로 갱신(같은 맥 재로드도 asset 렌더·중복외부화 방지).
//   ★비파괴: 외부화=복사(원본 base64는 asset로 보존). 실패 시 원본 유지(데이터손실0).
//   ★IndexedDB에 키 없음(undefined)=그 페이지 스크래치 없음/미로드 → 매니페스트 무접촉(보존).
//     빈 배열([])=사용자가 비움 → 매니페스트도 []로 동기화.
async function externalizeScratchpad(proj, projectId) {
  if (!proj || !Array.isArray(proj.pages) || !projectId) return;
  if (!window.electronAPI || !window.electronAPI.assetsSaveCanvasImage) return; // 웹/미가용 no-op
  let db;
  try { db = await _openDB(); } catch (_) { return; }
  const readRaw = (key) => new Promise((res, rej) => {
    const tx = db.transaction(SCRATCH_STORE, 'readonly');
    const rq = tx.objectStore(SCRATCH_STORE).get(key);
    rq.onsuccess = e => res(e.target.result);   // undefined 그대로(키 없음 판별)
    rq.onerror   = e => rej(e.target.error);
  });
  /* 그림 주소만 바꾼다. 읽고 고치고 쓰기를 한 tx 로 — 옛 판을 통째로 쓰면 IPC 를 기다리는 사이 들어온 항목을 지운다(탭 전환이 메모리까지 비운 뒤면 어디에도 안 남는다, S3 scratch ①). 그사이 지운 키도 되살리지 않는다. */
  const upgradeSrcs = (key, urlOf) => {
    const tx = db.transaction(SCRATCH_STORE, 'readwrite');
    const st = tx.objectStore(SCRATCH_STORE);
    st.get(key).onsuccess = e => {
      const cur = e.target.result;
      if (Array.isArray(cur)) st.put(cur.map(it => (urlOf.has(it.src) ? { ...it, src: urlOf.get(it.src) } : it)), key);
    };
    return _txDone(tx);   // 안 끝나면 저장 길이 saveProject 까지 못 간다(save-load.js 외부화 await)
  };
  const cache = new Map(); // dataUri → goya-asset URL (동일 세이브 내 dedup)
  for (const page of proj.pages) {
    if (!page || !page.id) continue;
    const key = `scratch-pad-${projectId}-${page.id}`;
    if (!db._isFallback && _fbWins.has(key)) {   // 리뷰 2 #2 — 표식 키는 로드가 맞출 때까지 매니페스트 보존(옛 DB 값으로 덮지 않는다 · 안 가 본 페이지)
      if (Array.isArray(page.scratchpad)) continue;
      _fbWins.del(key);   // 리뷰 4 — 저장할 파일에 그 페이지 매니페스트가 없다 = 지킬 것이 없다 · 표식이 영영 남지 않게
    }
    let data;
    try { data = await readRaw(key); } catch (_) { continue; }
    if (data === undefined) continue;              // 키 없음 = 스크래치 없음/미로드 → 매니페스트 보존
    if (!Array.isArray(data) || data.length === 0) { page.scratchpad = []; if (db._isFallback) _fbWins.add(key); continue; } // 비움 동기화
    let changed = false;
    const manifest = [];
    for (const it of data) {
      let src = it.src;
      if (typeof src === 'string' && src.startsWith('data:image')) {
        let url = cache.get(src);
        if (!url) {
          const m = /^data:(image\/[^;]+);base64,(.+)$/.exec(src);
          if (m) {
            try {
              const r = await window.electronAPI.assetsSaveCanvasImage({ projectId, b64: m[2], mime: m[1] });
              if (r && r.ok && r.url) { url = r.url; cache.set(src, url); }
            } catch (_) { /* 실패 → 원본 base64 유지(손실0) */ }
          }
        }
        if (url) { src = url; changed = true; }
      }
      manifest.push({ ..._pickScratch(it), src });
    }
    page.scratchpad = manifest; // URL+좌표 경량(base64 인라인 아님)
    if (db._isFallback) _fbWins.add(key);   // 리뷰 1 — 다음 진짜 로드에서 이 매니페스트가 옛 DB 를 이긴다
    if (changed) {
      try { await upgradeSrcs(key, cache); } catch (_) {}
      if (projectId === _currentProjectId && page.id === _currentPageId) {
        /* id 가 아니라 «옛 주소가 그대로일 때만» 바꾼다. IPC 를 기다리는 사이 같은 id 로 새 그림이 들어오면(배경 제거) 옛 그림으로 되돌려 다음 저장이 새 그림을 덮었다(S3 scratch2 ①) */
        _scratchItems.forEach(s => { const url = cache.get(s.src); if (url) { s.src = url; const im = s.el.querySelector('img'); if (im) im.src = url; } });
      }
    }
  }
}
window.externalizeScratchpad = externalizeScratchpad;

// 탭 전환 즉시 호출: 이전 프로젝트 스크래치를 '동기 DOM 제거' 후 백그라운드 저장 (잔상 방지).
// switchScratch는 currentPageId 확정(applyProjectData 이후)까지 미뤄지지만, 이전 프로젝트의
// 저장/제거에는 새 pageId가 필요 없으므로 여기서 분리 수행한다.
async function flushScratchForSwitch() {
  _scratchLoadGen++; // ★진행 중인 _loadScratch 무효화 — 늦은 read가 다음 컨텍스트를 오염시키지 않게
  // ★로드 미완료(A→B→C 고속 전환 중 B의 read 미도착)면 저장 금지 —
  //   빈 _scratchItems를 B의 키에 덮어써 B 데이터가 지워지는 race 차단
  const wasLoaded = _scratchLoaded;
  const key  = _getScratchKey(_currentProjectId, _currentPageId);
  // ★스냅샷은 배열 클리어 '전에' 동기 확보 — 안 그러면 빈 배열이 저장돼 데이터 유실
  const data = _scratchItems.map(s => _pickScratch(s));
  _clearSelection();
  _scratchItems.forEach(s => s.el.remove()); // 동기 제거 — 캔버스 클리어와 같은 턴에 잔상 소멸
  _scratchItems = [];
  // ★키 무효화 — 뒤따르는 switchScratch의 _saveScratch가 옛 키에 빈 배열을 덮어쓰지 않게 no-op화
  _currentProjectId = null;
  _currentPageId    = null;
  _scratchLoaded    = true; // 빈 컨텍스트 = 일관 상태 (key가 null이라 이후 save는 어차피 no-op)
  if (!key || !wasLoaded) return; // projectId 없었거나 로드 미완료였으면 저장 스킵
  try {
    const db = await _openDB();
    const tx = db.transaction(SCRATCH_STORE, 'readwrite');
    _putScratch(tx, data, key);
    await _txDone(tx);
    if (key === _mergedKey) { _fbWins.del(key); _mergedKey = null; }   // 리뷰 4 #2 — 합친 판을 떠날 때 쓴 것도 «성공 쓰기»
  } catch (e) {
    _unsavedFlush.set(key, { data, merge: _loadFailed });
    _warnScratchWriteFailed(e);
    throw e;
  }
}

function _setIdChipVisible(item, vis) {
  const chip = item?.el?.querySelector('.scratch-id-chip');
  if (chip) chip.style.display = vis ? 'block' : 'none';
}

function _selectItem(item, shiftKey) {
  if (shiftKey) {
    // Shift+클릭: 토글
    if (_selectedItems.has(item)) {
      _selectedItems.delete(item);
      item.el.classList.remove('scratch-selected');
      _setIdChipVisible(item, false);
    } else {
      _selectedItems.add(item);
      item.el.classList.add('scratch-selected');
      _setIdChipVisible(item, true);
    }
  } else {
    // 일반 클릭: 단독 선택
    _selectedItems.forEach(s => { s.el.classList.remove('scratch-selected'); _setIdChipVisible(s, false); });
    _selectedItems.clear();
    _selectedItems.add(item);
    item.el.classList.add('scratch-selected');
    _setIdChipVisible(item, true);
    window._scratchOcrRetarget?.(item.id);
  }
}

/* SCRATCH-HANDLE-UNDER-NEIGHBOR-01 — 고른 «한 장»의 네 모서리 크기 손잡이를 이웃 위로(수지 692a9f9b9 를 t2-10 네 모서리로).
   ★왜 — 항목은 전부 z-index 100(DOM 뒤 = 위)이고 손잡이는 항목 «안»이라 항목 층을 못 벗어난다 ⇒ 뒤 이웃이 덮은 모서리를 잡으면 이웃이 잡혔다.
   ★고침 — #canvas-scaler 직계에 대리 손잡이 넷(z 101) · 고른 장에 CSS 앵커(css/editor-canvas.css `.scratch-resize-sel`)로 붙고 그 장의 그 모서리 리사이즈를 부른다.
     ⛔항목 z-index 는 안 바꾼다 — 그림 층 순서의 정본 = 배열·DOM(고른 장을 올려 보이면 사용자가 정한 순서가 바뀌어 보인다 · 지디 판정).
   ⚠️앵커는 «트리 순서상 앞»이어야 잡힌다 ⇒ 항목이 뒤에 붙거나 ⌘] 로 옮겨지면 대리 손잡이를 다시 맨 뒤로. */
const _SEL_CORNERS = ['nw', 'ne', 'sw', 'se'];
function _ensureSelResize(scaler) {
  if (scaler._scratchSelResize) return;
  const hs = _SEL_CORNERS.map((c) => {
    const h = document.createElement('div');
    h.className = `scratch-resize scratch-resize-sel scratch-resize-sel--${c}`;
    h.addEventListener('mousedown', e => {
      if (_selectedItems.size !== 1) return;
      [..._selectedItems][0].el?._scratchResizeDown?.[c]?.(e);
    });
    scaler.appendChild(h);
    return h;
  });
  scaler._scratchSelResize = hs;
  new MutationObserver(() => {
    if (hs[0].parentElement !== scaler) return;
    let n = hs[hs.length - 1].nextElementSibling;
    while (n && !n.classList.contains('scratch-item')) n = n.nextElementSibling;
    if (n) hs.forEach((h) => scaler.appendChild(h));   // 넷 다 맨 뒤로(순서 그대로)
  }).observe(scaler, { childList: true });
}

function _clearSelection() {
  _selectedItems.forEach(s => { s.el.classList.remove('scratch-selected'); _setIdChipVisible(s, false); });
  _selectedItems.clear();
}

// 마퀴 드래그 중 라이브 선택 동기화 — 선택 = base(shift 시 기존 선택) ∪ hits(마퀴 교차)
function _applyMarqueeSelection(baseSet, hitSet) {
  const next = new Set(baseSet);
  hitSet.forEach(s => next.add(s));
  _selectedItems.forEach(s => {
    if (!next.has(s)) { s.el.classList.remove('scratch-selected'); _setIdChipVisible(s, false); }
  });
  next.forEach(s => {
    if (!_selectedItems.has(s)) { s.el.classList.add('scratch-selected'); _setIdChipVisible(s, true); }
  });
  _selectedItems = next;
}

window._scratchNewId = () => _genScratchId();   // 마켓 머지가 겹치는 원격 항목에 새 이름을 줄 때. 꼴이 다르면 #sp_ 토큰(AI 첨부·OCR 지정)에 안 맞는다
function _genScratchId() {
  return 'sp_' + Math.random().toString(36).slice(2, 8);
}

function _removeItem(item) {
  if (_sliceMode) _exitSliceMode();
  /* ★★그룹 멤버의 ✕ 는 «그 한 장»만 지운다 (현빈 2026-10-09 ③
   *   「5번째 스크래치패드를 삭제하면 4개가 되니 4개인 그룹이 계속 유지되어야해」).
   *   무엇이 문제였나(실측): 멤버를 누르면 바로 아래 mousedown 핸들러가 «그룹 전원»을 선택에
   *   끼워 넣는다(「그룹 공동 선택」). ✕ 는 «사용자가 고른 선택»과 «앱이 끼워 넣은 선택»을
   *   구분할 수 없으므로 그 선택을 그대로 지우면 ✕ 한 번에 그룹이 통째로 사라진다
   *   (잰 값: 5장 그룹에서 한 장의 ✕ → 남은 장 0).
   * ★판정 = 「선택이 ★전부 이 그룹 안에 있나」. 그렇다면 그 선택은 공동 선택으로 생겼을 수 있고,
   *   «그룹 하나를 통째로 지우고 싶다»는 뜻은 Delete/Backspace 가 이미 받는다(아래 키 핸들러).
   *   ⛔그룹 밖의 것이 같이 잡혀 있으면(마퀴로 여럿) 옛 동작 그대로 «선택 전체»를 지운다. */
  let removedItems;
  const inSameGroup = item.g && _selectedItems.has(item)
    && [..._selectedItems].every(s => s.g === item.g);
  if (inSameGroup) {
    removedItems = [item];
  } else if (_selectedItems.size > 0 && _selectedItems.has(item)) {
    // 다중 선택 중이고 item이 선택에 포함된 경우 → 선택 전체 삭제
    removedItems = [..._selectedItems];
    _clearSelection();
  } else {
    removedItems = [item];
  }
  _deleteScratchItemsWithHistory(removedItems);
}

// 스크래치 아이템 일괄 삭제 + 글로벌 history 스택에 sideEffects로 push
// Cmd+Z 시 캔버스 작업이 아닌 스크래치 삭제가 먼저 되돌려지도록 별도 entry로 등록
/* ★opts.inGroupMode — 그룹 진입 중 멤버 우클릭 「삭제」(t4-19 ㉯ · 현빈 261026 「뺄수도 있고, 삭제를 하면 바로」)만 켠다.
 *   ⛔기본(꺼짐) = 옛 동작 그대로 — ✕ · ⌘X · 모드 밖 Delete 는 아래 ⑧(1장 남으면 풀기)을 그대로 탄다.
 *   켜면 두 가지가 달라진다 — ★«레퍼런스에 근거 없음(지디 결정)»(research-t419/REFERENCE-group-ops.md 3장 ⑹⑺:
 *   Figma·Illustrator·Canva 공식 문서에 «그룹 안 하나 삭제 뒤 남은 수에 따른 처분»·«되돌리기 범위» 문구 없음):
 *     ㉱ 남은 1장 ⇒ 그룹 ★유지 · 0장 ⇒ 그룹 없음 + 모드 나감 — `_dissolveLoneGroup` 의 keepLone 인자(규칙 한 벌 안에서 갈린다)
 *     ㉱-z ⌘Z 한 번 ⇒ 그룹 소속·전체 수·★순서 셋이 전과 같다 — 되살린 장은 맨 뒤에 붙으므로 순서를 다시 앉힌다 */
/* ★SCRATCH-X-THEN-CRASH-WITHIN-SAVE-WINDOW-01 — 지우기·되살리기는 파일 매니페스트(proj.json pages[].scratchpad)를 1.5초 미룬 자동저장에 맡겼다
   ⇒ 그 창 안 비정상 종료면 파일에 지운 장이 남아 IndexedDB 없는 곳(다른 맥)에서 매니페스트로 되살아났다(원문 ×3).
   ⇒ IndexedDB 쓰기를 «기다린 뒤»(외부화가 그 키를 읽어 매니페스트를 만든다) 바로 저장(flushSave = 저장 버튼 길 · 자동저장 줄에 선다).
   ★리뷰 1: 예약(triggerAutoSave)을 «먼저·동기로» 건다 — 미저장 표시(임자 = 지금 프로젝트)·끌기 억제·탭 전환 저장(H1)이 그것을 본다.
     IndexedDB 를 기다리는 사이 탭이 바뀌었거나 자동저장이 억제 중(탭 전환·끌기)이면 바로 저장은 안 한다 — 걸어 둔 예약·탭 전환 저장 몫
     (안 그러면 flushSave 가 «지금» 탭 = B 를 저장하고 A 는 미저장 표시도 없이 남았다 · 전환 도중이면 A 의 페이지를 B 파일에 쓸 수 있었다).
   flushSave 는 성패를 안 돌려준다 — 끝난 뒤에도 미저장이 남았으면(실패 · flushSave 가 타이머를 지웠다) 예약을 다시 건다. */
async function _scratchSaveFileNow(idbWrite) {
  window.triggerAutoSave?.();
  const pid = window.activeProjectId;
  try { await idbWrite; } catch (_) {}
  if (window.activeProjectId !== pid || window.state?._suppressAutoSave || window.__autoSaveDeferState?.().deferred) return;   // 손짓 미룸(팬·크기 손잡이) 중 = 중간 꼴 저장 말고 예약 몫(리뷰 2 · 지디)
  try { if (typeof window.flushSave === 'function') await window.flushSave(); } catch (_) {}
  if (window.activeProjectId === pid && window.hasUnsavedChanges?.()) window.triggerAutoSave?.();
}

function _deleteScratchItemsWithHistory(items, opts = {}) {
  if (!items || items.length === 0) return;
  const inGroupMode = !!opts.inGroupMode;
  const orderBefore = inGroupMode ? _scratchLayerOrderNow().map(s => s.id) : null;   // ㉱-z
  // 삭제 전 정보 캡쳐 (복원용) — src/x/y/w/id/g 보존
  // linkDy 도 담는다(J190) — 빼면 ⌘Z 뒤 추종이 «지금 자리»에서 앵커를 새로 유도해, 그사이 섹션이 옮겼거나 겹침으로 밀린 장의 자리가 틀어진다.
  // fx 도 담는다 — 지운 항목을 ⌘Z 로 되살릴 때 효과가 남도록.
  const snapshots = items.map(s => _pickScratch(s));
  /* ★155 — 아래 ⑧ 이 «풀어 버릴 짝»의 소속도 떠 둔다. 옛 판은 ⌘Z 가 지운 장만 되살려 2장 그룹의 남은 짝이 g 를 잃었다
     (tests/dom/scratch-del-mate-undo-155 K1). 변환 길(128 F1 ⒞ groupMatesBefore)과 같은 꼴. */
  const groupMatesBefore = _scratchGeomSnapshot(_scratchItems.filter(s => s.g && !items.includes(s) && items.some(d => d.g === s.g)));

  /* ★지우는 이미지가 섹션에 «연결»돼 있으면 그 토큰도 같이 치운다 (2026-10-09 실측 결함).
   *   무엇이 문제였나: `refLinks` 는 섹션 data-* 인데 이 길이 그걸 ★한 번도 안 건드렸다.
   *   ⇒ 참고이미지를 ✕ 로 지우면 섹션엔 `sp_c:0` 이 남아 `SPLink.allLinks()` 가 1 을 세는데
   *     그릴 그림이 없어 선은 0 이다 — 화면은 「연결 0」, 데이터는 「연결 1」(死참조).
   *     그 토큰은 저장·내보내기를 타고 다음 세션까지 간다.
   *   ★`_severLinks` 를 쓴다(아래 정의) — `SPLink.removeLink()` 가 아니다. 그건 호출마다
   *     pushHistory 를 따로 쌓고 ★이제는 «그룹 묶음 전체»를 끊는다(2026-10-09 ④). 여기선
   *     «지우는 그 장들»만 끊어야 하므로 dataset 을 직접 고치는 쪽이 맞다.
   *   ⛔섹션 삭제 경로(releaseSectionsForDelete)와 겹치지 않는다 — 저긴 «섹션»이 사라지는 길이고
   *     여긴 «이미지»가 사라지는 길이다. 둘 다 있어야 양쪽이 닫힌다. */
  const severed = _severLinks(items.map(s => s.id));

  // 실제 삭제
  items.forEach(s => {
    s.el.remove();
    _scratchItems = _scratchItems.filter(i => i !== s);
    _selectedItems.delete(s);
  });
  window._scratchOcrRetarget?.();   // 열린 OCR 패널이 지운 이미지를 보고 있으면 그 기록도 같이 사라진 것을 보인다(Q9)

  /* ★★⑧ — ★1장만 남은 그룹은 ★푼다 — 규칙·결정 출처는 `_dissolveLoneGroup` 머리 «한 곳»(128 F1 ㉠ ⒜)
   *   ★★왜 ★여기도 ★필요한가 — ★★«두 길»이 있다(지디 ⒞ 「두 길이 ★같이 서야 한다」):
   *     ⒜ ⊘ 길 = `_detachFromGroup` — ★거기선 ★이미 푼다(G9·C6 가 ★잰다)
   *     ⒝ ★★이 길 = ★지우기(✕ · Delete · ★★⌘X 잘라내기) — ★★여기엔 ★★없었다
   *   ★실측(고치기 전 · `tests/dom/scratch-cut-paste-group` ★C5):
   *     ★2장 그룹에서 ★한 장 ⌘X ⇒ ★남은 1장이 ★그룹 `g_tm13a4` 를 ★★그대로 쥐었다(모드도 ★살아 있었다)
   *     ★같은 상황 ⊘ 길(C6)은 ★★풀렸다 ⇒ ★★두 길이 ★갈려 있었다
   *   ★★«언제 세나» — ★★«지우고 ★난 뒤»다(지디 ⒞ 의 그 물음).
   *     ★위 `forEach` 가 `_scratchItems` 에서 ★뺀 ★뒤에 ★세므로 ★남은 수가 ★참값이다.
   *     ⛔«지우는 순간»에 세면 ★자기 자신이 ★아직 들어 있어 ★한 장 더 센다.
   *   ★음성대조 = ★C7(3장에서 하나 빼면 ★2장 그룹이 ★남는다 — ⛔풀리지 않는다). */
  const touchedGroups = [...new Set(items.map(s => s.g).filter(Boolean))];
  for (const gid of touchedGroups) _dissolveLoneGroup(gid, { exitMode: true, keepLone: inGroupMode });
  /* ★J214 — 지우기는 캔버스를 안 건드려 파일 저장이 안 잡힌다 ⇒ proj.json 매니페스트(pages[].scratchpad)에 지운 장이 남는다.
     그 채로 앱이 비정상 종료되면 다시 열 때(IndexedDB 빔) · 다른 맥에서 매니페스트로 되살아난다(앱 3/3). ★X-THEN-CRASH: 예약 대신 바로 저장. */
  _scratchSaveFileNow(_saveScratch());

  // 글로벌 history에 sideEffects entry 추가 — 캔버스 스냅샷은 동일 상태로 push되어
  // restoreSnapshot은 캔버스에 영향을 주지 않고 onUndo가 스크래치만 복원
  // ★원본 id로 복원 (Codex 리뷰) — id가 바뀌면 이동/리사이즈 history 스냅샷이
  //   아이템을 못 찾아 undo 체인이 끊기므로 s.id 그대로 재사용. redo도 같은 id로 제거.
  try {
    window.pushHistory?.('스크래치 삭제', {
      onUndo: async () => {
        /* ★만들기(동기 · _createItem)는 바로 · 저장은 «표시·순서를 맞춘 뒤» 기다린다 — 옛: 장마다 저장을 기다린 뒤에 맞춰
           148장 판에서 되살린 장이 ✕「제거」로 0.85s 보였다(앱 실측 r8diag · ⑱). */
        const saving = snapshots.map(s => { try { return window._scratchAddAndSaveFx?.(s.src, s.x, s.y, s.w, s.g, s.id, s.fx, s.ocr, s.linkDy); } catch (_) { return null; } });
        if (groupMatesBefore.length) { try { _applyScratchGeomSnapshot(groupMatesBefore); } catch (_) {} }
        // ★이미지를 되살렸으면 «연결»도 되살린다 — 안 하면 ⌘Z 가 그림만 돌려주고 선은 영영 안 돌아온다
        try { _restoreLinks(severed); } catch (_) {}
        if (orderBefore) {                               // ㉱-z — 되살린 장을 원래 자리(순서)로 · 모드 중이면 표시도 맞춘다
          _applyScratchOrder(orderBefore);
          if (_groupMode) _markGroupMode(true);
        }
        await _scratchSaveFileNow(Promise.allSettled(saving));   // ★J214 — 되살린 장도 매니페스트에 싣는다(★X-THEN-CRASH: 바로)
      },
      onRedo: async () => {
        // 복원했던 item들을 다시 제거 (id 보존이므로 원본 id로 직접 제거)
        /* ★redo 는 처음 지우기와 «같은 처분»이어야 한다 — 우클릭 「삭제」면 keepLone 도 넘긴다(적대 검수 1 · 옛: redo 만 1장 그룹을 풀었다) */
        await _scratchSaveFileNow((async () => {   // ★J214 · ★X-THEN-CRASH — 예약·프로젝트 잡기는 지우기 «전»에(리뷰 1)
          for (const s of snapshots) {
            try { await window._scratchRemoveById?.(s.id, { keepLone: inGroupMode }); } catch (_) {}
          }
          try { _severLinks(severed.map(r => r.link.scratchId)); } catch (_) {}
        })());
      },
    });
  } catch (_) {}
}

function _getScale() {
  const scalerEl = document.getElementById('canvas-scaler');
  if (!scalerEl) return 1;
  const m = scalerEl.style.transform?.match(/scale\(([^)]+)\)/);
  return m ? parseFloat(m[1]) : 1;
}

// dataURL → 이미지 자연 크기
// ★goya-asset:// 는 «캔버스를 오염»시킨다 — 그대로 그리면 toDataURL 이 SecurityError 를 던져
//   슬라이스가 통째로 실패한다(v0.8.0 이미지 외부화 이후 잠복, 2026-09-03 현빈 신고로 발견).
//   렌더러는 file:// origin 이고 커스텀 스킴은 cross-origin 이라 crossOrigin='anonymous' 로도
//   «로드 자체가» 안 된다(실측). export 쪽이 이미 쓰는 assets:readAsDataUri IPC 로 우회한다.
//   ⇒ 여기서 data: URI 로 바꿔 오면 same-origin 이라 오염되지 않는다.
// ★TODO(별건): 이제 공용 문이 있다 — io/goya-asset-inline.js 의 goyaAssetToDrawableSrc().
//   ⛔지금 갈아끼우지 마라: 여기는 실패 시 «원본 src» 를 돌려주고 공용 문은 «null» 을 돌려준다
//   (실패 시맨틱이 다르다). 합치려면 호출부의 실패 처리를 같이 봐야 한다.
async function _toDrawableSrc(src) {
  const info = parseGoyaAssetUrl(src);
  if (!info) return src;                       // data:/http(s)/blob: 는 그대로
  const read = makeElectronAssetReader();
  if (!read) return src;                       // 웹(IPC 없음) — 원본 그대로 시도
  const dataUri = await read(info.projectId, info.filename);
  return dataUri || src;
}

function _loadImg(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload  = () => resolve(img);
    img.onerror = () => reject(new Error('이미지 로드 실패'));
    img.src = src;
  });
}

/* 단추 넷이 그림 폭에 안 들어가면 손을 올려도 숨겨 그림 고르기가 먼저 되게 한다(현빈 247).
   문턱 = 가장 왼쪽 ✨ 의 왼끝이 그림 왼끝을 넘는가. 배율·연결 상태는 ✨ 의 CSS 값이 이미 품는다. */
function _syncBtnsFit(el) {
  const ai = el.querySelector('.scratch-ai-btn');
  if (!ai) return;
  const c = getComputedStyle(ai);
  el.classList.toggle('scratch-btns-narrow', parseFloat(c.right) + parseFloat(c.width) * new DOMMatrix(c.transform).a > el.offsetWidth);
}
window._scratchSyncHoveredBtns = () => { const el = document.querySelector('.scratch-item:hover'); if (el) _syncBtnsFit(el); };

// 단일 컷 슬라이스: ratio(0~1) 위치에서 가로로 잘라 위/아래 dataURL 두 개 반환
async function _sliceImageHorizontal(src, ratio) {
  const img = await _loadImg(await _toDrawableSrc(src));
  const W = img.naturalWidth, H = img.naturalHeight;
  const cutY = Math.max(1, Math.min(H - 1, Math.round(H * ratio)));
  const mk = (sy, sh) => {
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = sh;
    cv.getContext('2d').drawImage(img, 0, sy, W, sh, 0, 0, W, sh);
    return cv.toDataURL('image/png');
  };
  return {
    top:    mk(0, cutY),
    bottom: mk(cutY, H - cutY),
    cutY,
    naturalH: H,
  };
}

// 세로 컷 슬라이스(⌘ hold): ratio(0~1) 위치에서 세로로 잘라 좌/우 dataURL 두 개 반환
async function _sliceImageVertical(src, ratio) {
  const img = await _loadImg(await _toDrawableSrc(src));
  const W = img.naturalWidth, H = img.naturalHeight;
  const cutX = Math.max(1, Math.min(W - 1, Math.round(W * ratio)));
  const mk = (sx, sw) => {
    const cv = document.createElement('canvas');
    cv.width = sw; cv.height = H;
    cv.getContext('2d').drawImage(img, sx, 0, sw, H, 0, 0, sw, H);
    return cv.toDataURL('image/png');
  };
  return {
    left:  mk(0, cutX),
    right: mk(cutX, W - cutX),
    cutX,
    naturalW: W,
  };
}

// 슬라이스 실행 — item을 두 조각으로 대체. history push 포함.
// vert=true(⌘ 컷)면 세로 절단선 → 좌/우 조각, 아니면 가로 절단선 → 위/아래 조각(기존).
async function _sliceItem(item, ratio, vert) {
  if (!item || ratio <= 0 || ratio >= 1) return;
  if (_sliceMode === item) _exitSliceMode();
  let result;
  try { result = vert ? await _sliceImageVertical(item.src, ratio) : await _sliceImageHorizontal(item.src, ratio); }
  catch (err) { window.showToast?.('❌ 슬라이스 실패: ' + err.message); return; }

  // 원본 표시 크기 계산 — display height = w * (natH / natW)
  const imgEl = item.el.querySelector('img');
  const natW  = imgEl?.naturalWidth || 1;
  const natH  = imgEl?.naturalHeight || 1;
  const dispH = item.w * (natH / natW);
  const GAP = 6; // 분리 간격 (px, 캔버스 좌표계)

  const restoreInfo = _pickScratch(item, ['g', 'linkDy']);   // 옛 동작대로 g·linkDy 는 빼고, fx 는 담는다(되살리면 효과도)
  /* ⚠️128 F1 ⒞ 범위 메모(적어만 · 안 고침): ✂ 슬라이스 길도 «같은 병»의 다른 길이다 — 원본을 `_scratchRemoveById` 없이 직접 빼고
       조각엔 g 가 없어, 2장 그룹 한 장을 자르면 1장 그룹이 남고 ⌘Z 로 되살린 원본도 소속을 잃는다.
       고치려면 «조각이 그룹을 물려받나»라는 정책 물음이 먼저라 따로 묻는다(지디 몫). */

  // 조각 배치 계산 — 가로컷: 같은 폭으로 위/아래, 세로컷: 폭을 비율대로 나눠 좌/우
  let pieces;
  if (vert) {
    const leftDispW = item.w * (result.cutX / result.naturalW);
    pieces = [
      { src: result.left,  x: item.x,                        y: item.y, w: leftDispW },
      { src: result.right, x: item.x + leftDispW + GAP,      y: item.y, w: item.w - leftDispW },
    ];
  } else {
    const topDispH = dispH * (result.cutY / result.naturalH);
    pieces = [
      { src: result.top,    x: item.x, y: item.y,                   w: item.w },
      { src: result.bottom, x: item.x, y: item.y + topDispH + GAP,  w: item.w },
    ];
  }

  // 원본 제거
  item.el.remove();
  _scratchItems = _scratchItems.filter(s => s !== item);
  _selectedItems.delete(item);

  // 두 조각 생성
  const topItem    = _createItem(pieces[0].src, pieces[0].x, pieces[0].y, pieces[0].w);
  const bottomItem = _createItem(pieces[1].src, pieces[1].x, pieces[1].y, pieces[1].w);
  await _saveScratch();

  // history push — ★모든 복원/재생성을 원본 id로 (Codex 리뷰: id가 바뀌면
  //   이동/리사이즈 history 스냅샷이 아이템을 못 찾아 undo 체인이 끊김)
  try {
    const topId = topItem?.id || null;
    const botId = bottomItem?.id || null;
    window.pushHistory?.('스크래치 슬라이스', {
      onUndo: async () => {
        // 두 조각 제거 + 원본 복원 (원본 id 유지)
        if (topId) { try { await window._scratchRemoveById?.(topId); } catch (_) {} }
        if (botId) { try { await window._scratchRemoveById?.(botId); } catch (_) {} }
        try { await window._scratchAddAndSaveFx?.(restoreInfo.src, restoreInfo.x, restoreInfo.y, restoreInfo.w, undefined, restoreInfo.id, restoreInfo.fx, restoreInfo.ocr); } catch (_) {}
      },
      onRedo: async () => {
        // 복원된 원본 제거 + 두 조각 재생성 (조각 id도 최초 슬라이스 때 id 유지, 가로/세로 배치 동일 재현)
        try { await window._scratchRemoveById?.(restoreInfo.id); } catch (_) {}
        try { await window._scratchAddAndSave?.(pieces[0].src, pieces[0].x, pieces[0].y, pieces[0].w, undefined, topId); } catch (_) {}
        try { await window._scratchAddAndSave?.(pieces[1].src, pieces[1].x, pieces[1].y, pieces[1].w, undefined, botId); } catch (_) {}
      },
    });
  } catch (_) {}

  window.showToast?.('✂️ 슬라이스 완료');
}

// 슬라이스 모드 진입 — 마우스로 가로 절단선 위치 미리보기 + 클릭 시 확정
function _enterSliceMode(item) {
  if (_sliceMode) _exitSliceMode();
  /* ★진입 배타 — 두 모드가 ★동시에 서면 Delete 핸들러가 ★어느 쪽인지 못 가린다.
     ⇒ ★순서 가드를 두는 대신 ★«동시에 못 서게» 한다(구조로 잠근다). 재는 자 = tests/dom/scratch-group-mode. */
  if (_groupMode) _exitGroupMode();

  // 단독 선택 강제
  _clearSelection();
  _selectItem(item, false);

  _sliceMode = item;
  item.el.classList.add('scratch-slice-mode');

  // 절단선 DOM 생성
  const line = document.createElement('div');
  line.className = 'scratch-slice-line';
  item.el.appendChild(line);
  item._sliceLineEl = line;
  item._sliceRatio = 0.5; // 기본값

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // ⌘ hold = 세로 절단선(좌/우 컷), 놓으면 가로(위/아래 컷) 복귀 — 클릭 시점 방향으로 확정
  item._sliceVert = false;
  let _lastMx = null, _lastMy = null;

  const _applyLineOrient = () => {
    if (item._sliceVert) {
      line.classList.add('vert');
      line.style.top = '';
      if (_lastMx !== null) {
        const rect = item.el.getBoundingClientRect();
        const ratio = clamp((_lastMx - rect.left) / rect.width, 0.02, 0.98);
        line.style.left = (ratio * 100) + '%';
        item._sliceRatio = ratio;
      } else { line.style.left = '50%'; }
    } else {
      line.classList.remove('vert');
      line.style.left = '';
      if (_lastMy !== null) {
        const rect = item.el.getBoundingClientRect();
        const ratio = clamp((_lastMy - rect.top) / rect.height, 0.02, 0.98);
        line.style.top = (ratio * 100) + '%';
        item._sliceRatio = ratio;
      } else { line.style.top = '50%'; }
    }
  };

  const onMove = mv => {
    _lastMx = mv.clientX; _lastMy = mv.clientY;
    const v = mv.metaKey;
    if (v !== item._sliceVert) { item._sliceVert = v; _applyLineOrient(); return; }
    const rect = item.el.getBoundingClientRect();
    const ratio = v
      ? clamp((mv.clientX - rect.left) / rect.width,  0.02, 0.98)
      : clamp((mv.clientY - rect.top)  / rect.height, 0.02, 0.98);
    if (v) line.style.left = (ratio * 100) + '%';
    else   line.style.top  = (ratio * 100) + '%';
    item._sliceRatio = ratio;
  };

  const onClickConfirm = e => {
    e.stopPropagation();
    const r = item._sliceRatio || 0.5;
    const v = item._sliceVert;
    _exitSliceMode();
    _sliceItem(item, r, v);
  };

  const onKeyEsc = e => {
    if (e.key === 'Escape') { _exitSliceMode(); return; }
    // 마우스 이동 없이 ⌘만 눌러도 방향 즉시 전환
    if (e.key === 'Meta' && !item._sliceVert) { item._sliceVert = true; _applyLineOrient(); }
  };

  const onKeyUp = e => {
    if (e.key === 'Meta' && item._sliceVert) { item._sliceVert = false; _applyLineOrient(); }
  };
  document.addEventListener('keyup', onKeyUp);
  item._sliceKeyUp = onKeyUp;

  const onOutsideMousedown = e => {
    const target = e.target.closest('.scratch-item');
    if (!target || target !== item.el) _exitSliceMode();
  };

  item._sliceHandlers = { onMove, onClickConfirm, onKeyEsc, onOutsideMousedown };

  item.el.addEventListener('mousemove', onMove);
  item.el.addEventListener('click', onClickConfirm, true);
  document.addEventListener('keydown', onKeyEsc);
  // outside mousedown — 다음 tick 등록 (현재 진행 중인 click 이벤트와 충돌 방지)
  setTimeout(() => document.addEventListener('mousedown', onOutsideMousedown, true), 0);
}

function _exitSliceMode() {
  if (!_sliceMode) return;
  const item = _sliceMode;
  item.el.classList.remove('scratch-slice-mode');
  item._sliceLineEl?.remove();
  item._sliceLineEl = null;

  const h = item._sliceHandlers;
  if (h) {
    item.el.removeEventListener('mousemove', h.onMove);
    item.el.removeEventListener('click', h.onClickConfirm, true);
    document.removeEventListener('keydown', h.onKeyEsc);
    document.removeEventListener('mousedown', h.onOutsideMousedown, true);
  }
  if (item._sliceKeyUp) { document.removeEventListener('keyup', item._sliceKeyUp); item._sliceKeyUp = null; }
  item._sliceVert = false;
  item._sliceHandlers = null;
  _sliceMode = null;
}

/* ══ ⑦ 그룹 진입 모드 ══════════════════════════════════════════════════════════
 * ★무엇을 푸나 — 「3장 그룹에서 ★마지막 한 장만 ★빼고 싶을 때」(현빈 2026-10-10).
 *   ★고치기 전 실측(tests 로 잰 값): 멤버를 ★그냥 클릭 → 선택 ★3 · Delete → ★3장이 ★0장(전원 삭제)
 *   · ⌘⇧G → 그룹이 ★통째로 풀림 · ⇧클릭 → ★1장(★고르는 길은 ★이미 있었다) ⇒ ★없던 것은 ★«빼는 길»이다.
 * ★왜 모드인가 — Delete 는 ★선택 전체를 향한 동사라 ★「한 장만」을 ★말할 수 없다.
 *   ⇒ 현빈이 지정한 ★표준 동작(더블클릭 진입)을 ★문맥으로 쓴다.
 * ⛔모드 ★밖 동작은 ★한 글자도 안 바꾼다 — 전원 삭제·통째 풀림 ★그대로(회귀 0).
 *
 * ★★누가 ★무엇을 ★정했나 — ⛔«남의 권위»를 ★내 문장에 ★빌리지 않으려 ★갈라 적는다
 *   ─ ★현빈(2026-10-10) ─
 *     ⒤ ★요구 자체: 「그룹에서 ★한 장만 빼고 싶다」
 *     ⒥ ★진입 제스처 = ★★더블클릭(★현빈이 ★지정한 표준 동작)
 *     ⒦ ★A안 채택 ＋ ★★«진입 중임을 ★표시»는 ★필수 조건
 *   ─ ★지디(조정자 판정) ─
 *     ⒧ ★진입 ★배타 — 두 모드가 ★동시에 못 선다(:475·:613 ★두 방향)
 *     ⒨ ★✕ → ★⊘ ＋ title 교체(★위 _markGroupMode 의 그 줄)
 *     ⒩ ★✂(슬라이스)는 ★ⅰ안 = ★그대로 둔다 — ⛔모드 중 ✂ 를 막지 ★않는다
 *     ⒪ ★★1장 그룹 ★자동 해제 = ★지디 ★기본값 — ★결정 출처·뒤집는 자리는 `_dissolveLoneGroup` 머리 «한 곳»
 *   ─ ★★⚰️ ★사라진 안 ─
 *     ⚰️ ★지디 ⒜ 「★모드 ★안에서는 ★Delete 를 ★막는다」 = ★★폐기됐다.
 *        ★까닭 = ★⒧ 진입 배타가 ★그 물음을 ★없앴다(두 모드가 ★동시에 못 서니 ★Delete 가 ★어느 쪽인지 ★헷갈릴 ★판이 ★없다).
 *        ⛔★이 ⚰️ 를 ★선례로 ★되살리지 마라 — ★폐기된 안이다. ★단 ★⒧ 이 ★뒤집히면 ★이 물음이 ★같이 ★되살아난다. */
function _groupMembers(gid) { return _scratchItems.filter((s) => s.g === gid); }

/* ★★1장 남은 그룹 풀기 — ★규칙 «한 벌»(128 F1 ㉠ ⒜ 지디 「⛔베껴 적지 말고 부르게」).
 *   부르는 자리: 지우기 길(`_deleteScratchItemsWithHistory` · ✕·Delete·⌘X) · 빼기 길(`_detachFromGroup` · ⊘).
 *   ★결정 출처: 1장 그룹 자동 해제 = 지디 기본값(⑦ 690bfd4c · 그때 현빈 미정) → 지우기 길로 넓힘 = 현빈 2026-10-10 동의(⑧ 9b7cfbba) · 뒤집는 자리는 ★여기 하나.
 *   까닭: 「그룹」은 ★둘 이상을 묶는 말이고, 1장 그룹은 공동 선택·공동 이동이 ★무의미하다.
 *   ★«언제 세나» = 그 장이 그룹에서 «빠진 뒤»(배열에서 뺐거나 g 를 지운 뒤) — 부르는 쪽 몫.
 *     ⛔«빠지는 순간»에 세면 ★자기 자신이 ★아직 들어 있어 ★한 장 더 센다.
 *   exitMode: 풀린 그룹이 지금 모드면 ★여기서 나간다(지우기 길). 빼기 길은 false — 저긴 선택 정리 «뒤»에 스스로 나간다(옛 순서 그대로).
 *   keepLone: ★유일한 예외 = 그룹 진입 중 우클릭 「삭제」(t4-19 ㉯ ㉱ · 지디 결정 · 레퍼런스 근거 없음) —
 *     1장 남아도 ★안 푼다(모드 유지) · 0장이면 그룹은 저절로 없고(g 쥔 장 0) 모드만 나간다.
 *     ⚠️⊘·✕·⌘X·변환 길(1장이면 푼다)과 ★다르다 — 뒤집을 땐 이 인자 하나를 본다.
 *   돌려줌: 풀린 그 한 장(없으면 null). */
function _dissolveLoneGroup(gid, { exitMode = false, keepLone = false } = {}) {
  const rest = _groupMembers(gid);
  if (keepLone) {
    if (exitMode && _groupMode === gid) { if (rest.length === 0) _exitGroupMode(); else _markGroupMode(true); }
    return null;
  }
  if (rest.length !== 1) return null;
  delete rest[0].g;
  if (rest[0].el) delete rest[0].el.dataset.scratchGroup;
  if (exitMode && _groupMode === gid) _exitGroupMode();
  return rest[0];
}

function _markGroupMode(on) {
  for (const s of _scratchItems) {
    if (!s.el) continue;
    const inMode = !!on && !!_groupMode && s.g === _groupMode;
    s.el.classList.toggle('scratch-group-mode', inMode);
    /* ★진입 중엔 ✕ 가 ★«빼기»다 — ★모양으로 말한다(지디 ③).
       ⛔같은 손잡이가 ★모드에 따라 ★다른 일을 하는데 ★겉모습이 같으면 ★사용자가 ★지우려다 ★뺀다.
       ⇒ 글자와 title 을 ★같이 바꾼다. 재는 자 = tests/dom/scratch-group-mode (G5). */
    const btn = s.el.querySelector('.scratch-close');
    if (btn) {
      btn.textContent = inMode ? '⊘' : '✕';
      btn.title = inMode ? '그룹에서 빼기' : '제거';
    }
  }
}

function _enterGroupMode(item) {
  if (!item || !item.g) return false;
  if (_groupMode === item.g) { _clearSelection(); _selectItem(item, false); return true; }
  /* ★★«잠든 가드»다 — ⛔«죽은 가드»와 ★가려 적는다(지디 판정 2026-10-10).
     ★실측: 변이 `M-EXCL-B`(이 줄 제거) → ★★순 빨강 ★★0건. ★즉 ★지금은 ★★안 선다.
     ★까닭: ✂ 모드가 ★★제 길로 ★이미 끝난다(그 클릭이 ★확정/취소로 ★모드를 닫는다) ⇒ 여기 오면 `_sliceMode` 가 ★null.
     ★★★가름 자 = ★★«그 조건이 ★참이 되는 판이 ★있나»:
       ㉢ 마퀴 `!_groupMode` → ★★없다(capture 가 ★구조적으로 ★먼저 돈다) ⇒ ★★죽었다 ⇒ ★★지웠다
       ㉣ ★이 줄            → ★★있다(✂ 의 닫는 길·등록 순서는 ★★코드가 정한다 · 바뀌면 ★살아난다) ⇒ ★★둔다
     ⛔그러니 ★이 줄을 ★«0건이니 죽었다»로 ★지우지 마라 — ★그 0건은 ★★«지금 판에서만» 참이다.
     ★재는 자 = `M-EXCL-B` · ★★명부에 ★★«기대 0건»으로 ★올려 뒀다(⛔「0건이 비정상」이 ★아니다). */
  if (_sliceMode) _exitSliceMode();            // ★진입 배타(반대쪽은 _enterSliceMode 머리)
  if (_groupMode) _exitGroupMode();
  _clearSelection();
  _selectItem(item, false);                    // ★단독 선택 강제 — 선례 :468 과 같은 줄
  _groupMode = item.g;
  _markGroupMode(true);
  const onKeyEsc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); _exitGroupMode(); } };
  /* ★밖 클릭 = 나가기. ★capture 로 건다 — ★선택이 바뀌기 «전»에 모드가 풀려야
     ★모드 중 선택이 ★그룹 밖으로 샐 길이 없다(선례 :543·:554 와 같은 꼴). */
  const onOutsideMousedown = (e) => {
    /* ★t4-19 ㉯ — 멤버 우클릭 메뉴(「그룹에서 빼기」·「삭제」) 안을 누르는 것은 «밖»이 아니다.
       ⛔안 거르면 항목을 누르는 mousedown 이 모드를 먼저 내려, 고른 뒤에 진입이 풀린다(한 장씩 이어서 못 지운다). */
    if (e.target.closest && e.target.closest('.scratch-send-menu')) return;
    const el = e.target.closest && e.target.closest('.scratch-item');
    if (!el || el.dataset.scratchGroup !== _groupMode) _exitGroupMode();
  };
  _groupModeHandlers = { onKeyEsc, onOutsideMousedown };
  setTimeout(() => document.addEventListener('mousedown', onOutsideMousedown, true), 0);
  document.addEventListener('keydown', onKeyEsc);
  return true;
}

function _exitGroupMode() {
  if (!_groupMode) return;
  _markGroupMode(false);
  _groupMode = null;
  const h = _groupModeHandlers;
  if (h) {
    document.removeEventListener('mousedown', h.onOutsideMousedown, true);
    document.removeEventListener('keydown', h.onKeyEsc);
  }
  _groupModeHandlers = null;
}

/* ★그 한 장만 ★그룹에서 ★뺀다 — ⛔지우지 않는다(이미지는 남는다).
   ★1장만 남으면 ★그룹을 ★푼다 — `_dissolveLoneGroup`(규칙·결정 출처 한 곳). */
function _detachFromGroup(item) {
  if (!item || !item.g) return { ok: false, reason: 'NO_GROUP' };
  const gid = item.g;
  const rest = _groupMembers(gid).filter((s) => s !== item);
  const touched = [item, ...rest];
  const before = _scratchGeomSnapshot(touched);
  delete item.g;
  if (item.el) delete item.el.dataset.scratchGroup;
  const dissolved = !!_dissolveLoneGroup(gid);
  _saveScratch();
  const after = _scratchGeomSnapshot(touched);
  try {
    window.pushHistory?.('스크래치 그룹에서 빼기', {
      onUndo: () => { _applyScratchGeomSnapshot(before); },
      onRedo: () => { _applyScratchGeomSnapshot(after); },
    });
  } catch (_) {}
  /* 선은 «묶음당 하나»라 멤버가 줄면 다시 그려야 한다(해제 쪽과 같은 까닭). */
  try { window.SPLink && window.SPLink.rerender && window.SPLink.rerender(); } catch (_) {}
  _clearSelection();
  if (dissolved || rest.length < 2) _exitGroupMode(); else _markGroupMode(true);
  window.showToast?.(dissolved
    ? '🧩 그룹에서 뺐습니다 — 1장만 남아 그룹도 풀렸습니다'
    : `🧩 그룹에서 뺐습니다 (남은 ${rest.length}장은 그대로 그룹)`);
  return { ok: true, dissolved, remaining: dissolved ? 0 : rest.length };
}

/* 검사·프로그램용 — ⛔상태를 ★밖에서 ★바꾸지 않는다(읽기만). */
window._scratchGroupMode = () => _groupMode;
window._scratchDetachFromGroup = (id) => {
  const it = _scratchItems.find((s) => s.id === id);
  return it ? _detachFromGroup(it) : { ok: false, reason: 'NO_ITEM' };
};

// dataURL → PNG Blob (Chromium 클립보드는 image/png만 허용하므로 canvas 거쳐 변환)
function _dataUrlToPngBlob(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement('canvas');
      cv.width  = img.naturalWidth  || img.width;
      cv.height = img.naturalHeight || img.height;
      cv.getContext('2d').drawImage(img, 0, 0);
      cv.toBlob(b => b ? resolve(b) : reject(new Error('toBlob 실패')), 'image/png');
    };
    img.onerror = () => reject(new Error('이미지 로드 실패'));
    img.src = dataUrl;
  });
}

// nativeImage.createFromDataURL은 PNG/JPEG data URL만 디코드한다(webp/gif/svg → empty image).
// 외부화 src(goya-asset://)는 main IPC로 재인라인 후, PNG/JPEG가 아니면 캔버스로 PNG 트랜스코드.
async function _srcToPngDataUrl(src) {
  let s = String(src || '');
  const m = /^goya-asset:\/\/([^/]+)\/(.+)$/.exec(s);
  if (m && window.electronAPI?.assetsReadAsDataUri) {
    const res = await window.electronAPI.assetsReadAsDataUri({
      projectId: decodeURIComponent(m[1]), filename: decodeURIComponent(m[2])
    });
    if (res?.ok && res.dataUri) s = res.dataUri;
  }
  if (/^data:image\/(png|jpe?g)[;,]/i.test(s)) return s;
  const blob = await _dataUrlToPngBlob(s);
  return await new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload  = () => resolve(fr.result);
    fr.onerror = () => reject(new Error('PNG 변환 실패'));
    fr.readAsDataURL(blob);
  });
}

/** t13A-04 — 스크래치 장이 «펜 항목»이면 그 펜 데이터({ nodes, closed, sw, color, fill, w, h }) · 아니면 null.
 *  src = base64 SVG data URL(그린 직후) 또는 저장 외부화 뒤 goya-asset .svg(파일을 읽는다). */
async function _scratchPenMeta(src) {
  try {
    if (typeof src !== 'string') return null;
    let txt = null;
    /* 저장 외부화 뒤 goya-asset .svg 는 렌더러 fetch 로 못 읽는다(채점 2차 261120: «Failed to fetch» → null → 그림 에셋으로 놓임 · 디스크 .svg 엔 data-goditor-pen 남아 있음)
       ⇒ 목업 굽기와 같은 «마지막 문» goyaAssetToDrawableSrc(assets:readAsDataUri IPC · base64 data URL) 로 읽어 아래 base64 길에 태운다. */
    if (/^goya-asset:\/\/.+\.svg$/i.test(src)) src = (await goyaAssetToDrawableSrc(src)) || '';
    if (src.startsWith('data:image/svg+xml;base64,')) txt = decodeURIComponent(escape(atob(src.slice(26))));
    const m = txt && /data-goditor-pen="([^"]+)"/.exec(txt);
    return m ? _cleanPenMeta(JSON.parse(decodeURIComponent(m[1]))) : null;
  } catch (_) { return null; }
}
/** 남이 만든 SVG(드롭·붙여넣기로 들어온 장)에도 같은 속성이 있을 수 있다 ⇒ 읽는 쪽에서 «다시 지어» 검증(지디 261119).
 *  nodes 2~500(SVG→패스 P5 상한과 같음) · 좌표 유한 · type 허용(corner·smooth) · 핸들 null 또는 유한 {x,y} · closed 참거짓 · sw 0.5~40(패널 범위) ·
 *  색·채움 #hex(채움은 none 도) · w·h 1~4000. 하나라도 어긋나면 null(⇒ 지금처럼 그림 에셋). */
function _cleanPenMeta(o) {
  const fin = (v) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 1e5;
  const pt = (q) => (q && fin(q.x) && fin(q.y) ? { x: q.x, y: q.y } : null);
  if (!o || !Array.isArray(o.nodes) || o.nodes.length < 2 || o.nodes.length > 500) return null;
  const nodes = [];
  for (const n of o.nodes) {
    if (!n || !fin(n.x) || !fin(n.y)) return null;
    const type = n.type === undefined ? 'corner' : n.type;
    if (type !== 'corner' && type !== 'smooth') return null;
    if ((n.hIn != null && !pt(n.hIn)) || (n.hOut != null && !pt(n.hOut))) return null;
    nodes.push({ x: n.x, y: n.y, type, hIn: pt(n.hIn), hOut: pt(n.hOut) });
  }
  const HEX = /^#[0-9a-f]{3,8}$/i;
  const sw = o.sw === undefined ? 2 : o.sw;
  if (!fin(sw) || sw < 0.5 || sw > 40) return null;
  if (typeof o.color !== 'string' || !HEX.test(o.color)) return null;
  const fill = o.fill === undefined ? 'none' : o.fill;
  if (fill !== 'none' && !(typeof fill === 'string' && HEX.test(fill))) return null;
  if (!fin(o.w) || !fin(o.h) || o.w < 1 || o.h < 1 || o.w > 4000 || o.h > 4000) return null;
  if (o.closed !== undefined && typeof o.closed !== 'boolean') return null;
  return { nodes, closed: !!o.closed, sw, color: o.color, fill, w: o.w, h: o.h };
}
window._scratchPenMeta = _scratchPenMeta;   // 진단·검사용(읽기만)

function _createItem(src, x, y, w = 220, idArg, gArg, linkDyArg, fxArg, ocrArg) {
  const scaler = document.getElementById('canvas-scaler');
  if (!scaler) return null;

  const id = idArg || _genScratchId();
  const el = document.createElement('div');
  el.className = 'scratch-item';
  el.dataset.scratchId = id;
  if (gArg) el.dataset.scratchGroup = gArg;
  el.style.cssText = `left:${x}px; top:${y}px; width:${w}px;`;

  const img = document.createElement('img');
  img.draggable = false;
  // #16 D4: goya-asset 실체 누락(다른 맥·폴더 미동반 등) → 플레이스홀더 표시(링크/데이터는 유지, 추적가능).
  img.onerror = () => { el.classList.add('scratch-missing'); };
  img.src = src;
  el.appendChild(img);

  const closeBtn = document.createElement('button');
  closeBtn.className = 'scratch-close';
  closeBtn.innerHTML = '✕';
  closeBtn.title = '제거';
  closeBtn.addEventListener('click', e => {
    e.stopPropagation();
    /* ★⑦ 그룹 진입 중이고 ★이 그룹의 멤버면 ★«빼기»다 — 현빈 2026-10-10 「삭제버튼 누르면 그 한 장만 빼게」.
       ⛔모드 밖에서는 ★지금 그대로 ★삭제다(_removeItem 의 그룹 갈래도 그대로). */
    if (_groupMode && item.g === _groupMode) { _detachFromGroup(item); return; }
    _removeItem(item);
  });
  el.appendChild(closeBtn);

  /* ✨ AI 버튼 — 시트 33 1020t2a1 · 시안 v3(현빈 261026 「ai버튼 나오면 텍스트 추출 기능만, 나머지는 기능대기」).
   * 2026-06-09(03f9a14a) 숨겼던 버튼을 되살리되 ★옛 「이미지 생성」 길(openImageGenModal({mode:'image'}) + _aigPrePickScratch)은
   * ★안 연다 — 그 길은 숨긴 뒤 검사 0 이다. 여기서는 AI 패널의 「글자 추출 (OCR)」 탭만 열린다(js/scratch-ocr.js). */
  const aiBtn = document.createElement('button');
  aiBtn.className = 'scratch-ai-btn';
  aiBtn.type = 'button';
  aiBtn.innerHTML = '✨';
  aiBtn.title = '글자 추출 (OCR)';
  aiBtn.addEventListener('mousedown', e => e.stopPropagation());
  aiBtn.addEventListener('click', e => {
    e.stopPropagation();
    if (_selectedItems.size > 1) _clearSelection();
    _selectItem(item, false);
    window._scratchOcrOpen?.(id);
  });
  el.appendChild(aiBtn);

  // 「글 N」 뱃지 — 이 이미지에 붙은 OCR 기록 수(0 이면 숨김). 갱신은 _scratchOcrBadge(id).
  const ocrBadge = document.createElement('span');
  ocrBadge.className = 'scratch-ocr-badge';
  el.appendChild(ocrBadge);

  // ✂ 슬라이스 버튼 — 클릭하면 슬라이스 모드 진입
  const sliceBtn = document.createElement('button');
  sliceBtn.className = 'scratch-slice-btn';
  sliceBtn.type = 'button';
  sliceBtn.innerHTML = '✂';
  sliceBtn.title = '슬라이스 (가로 1컷)';
  sliceBtn.addEventListener('mousedown', e => e.stopPropagation());
  sliceBtn.addEventListener('click', e => {
    e.stopPropagation();
    if (_selectedItems.size > 1) {
      _clearSelection();
      _selectItem(item, false);
    }
    _enterSliceMode(item);
  });
  el.appendChild(sliceBtn);

  // ID 칩 — 선택됐을 때만 보임. 클릭하면 #sp_xxx 클립보드 복사
  const idChip = document.createElement('button');
  idChip.type = 'button';
  idChip.className = 'scratch-id-chip';
  idChip.textContent = '#' + id;
  idChip.title = '클릭하면 ID 복사 (AI 모달 프롬프트에 #sp_xxx로 참조)';
  idChip.style.cssText = 'position:absolute;top:4px;left:4px;background:rgba(0,0,0,0.72);color:#fff;border:none;border-radius:3px;padding:4px 8px;font-size:12px;font-family:ui-monospace,Menlo,monospace;cursor:pointer;display:none;z-index:10;line-height:1.2;';
  idChip.addEventListener('mousedown', e => { e.stopPropagation(); });
  idChip.addEventListener('click', async e => {
    e.stopPropagation();
    const text = '#' + id;
    try {
      if (window.electronAPI?.clipboardWriteText) {
        const r = await window.electronAPI.clipboardWriteText(text);
        if (!r?.ok) throw new Error(r?.error || 'IPC 실패');
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error('클립보드 API 없음');
      }
      window.showToast?.('📋 ID 복사: ' + text);
    } catch (err) {
      window.showToast?.('❌ ID 복사 실패: ' + err.message);
    }
  });
  el.appendChild(idChip);

  /* ★t2-10(현빈 0.9.11_t2): 손잡이를 네 모서리로 — 잡은 모서리의 «맞은편»이 고정점이다(se = 옛 동작 그대로). */
  const resizeHs = ['nw', 'ne', 'sw', 'se'].map(corner => {
  const L = corner.includes('w'), T = corner.includes('n');   // 왼쪽·위쪽 손잡이면 그 축은 반대쪽(오른·아래)이 고정
  const resizeH = document.createElement('div');
  resizeH.className = `scratch-resize scratch-resize--${corner}`;
  const onResizeDown = e => {
    if (_sliceMode) { e.stopPropagation(); return; }
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    const scale  = _getScale();
    const startX = e.clientX;
    const startW = el.offsetWidth;
    // 복수 선택(⌘G 그룹 불필요) > 그룹 > 단독 순으로 스케일 대상 결정 —
    // 드래그 이동(dragTargets)과 동일하게 선택 집합을 우선. 그룹처럼 바운딩 비례 스케일.
    const members = (_selectedItems.size > 1 && _selectedItems.has(item))
      ? [..._selectedItems]
      : (item.g ? _scratchItems.filter(s => s.g === item.g) : [item]);
    const isGroup = members.length > 1;
    // 앵커 = 그룹 바운딩박스에서 잡은 모서리의 맞은편 모서리 (se 면 좌상단 고정 → 우하단으로 성장)
    const anchorX = L ? Math.max(...members.map(m => m.x + m.w)) : Math.min(...members.map(m => m.x));
    const anchorY = T ? Math.max(...members.map(m => m.y + (m.el ? m.el.offsetHeight : 0))) : Math.min(...members.map(m => m.y));
    // 드래그 시작 시점의 각 멤버 지오메트리 고정 스냅샷 (누적 아닌 절대 배율 적용)
    const starts = members.map(m => ({ it: m, x: m.x, y: m.y, w: m.w }));
    const minMemberW = Math.min(...starts.map(s => s.w));
    // 배율 기준거리 = 앵커(좌상단)에서 잡은 핸들(우변)까지. 그룹에서 잡은 아이템이
    // 최좌측이 아니면 자기 폭(startW)보다 커서 → 배율을 startW로 뽑으면 핸들이 커서보다
    // 빨리 달아나 그룹이 과하게 커진다. 앵커→핸들 거리로 배율을 뽑아야 핸들이 커서를 정확히 추종.
    const gs0 = starts.find(s => s.it === item);
    const anchorDist = Math.max(1, L ? anchorX - gs0.x : gs0.x + gs0.w - anchorX);
    // 리사이즈 undo/redo용 사전 지오메트리 스냅샷 — onMove가 변형하기 전에 그룹 전체 캡처
    const geomBefore = _scratchGeomSnapshot(members);
    const onMove = mv => {
      const dx = (mv.clientX - startX) / scale;
      // 배율 클램프: 잡은 아이템은 최소 60(기존 관용값), 최소 멤버는 20 밑으로 붕괴 방지
      const fMin = Math.max(60 / startW, 20 / minMemberW);
      const f = Math.max(fMin, (anchorDist + (L ? -dx : dx)) / anchorDist);
      starts.forEach(s => {
        const w = s.w * f;
        s.it.w = w;
        if (isGroup || L || T) {   // 단독 se 는 좌상단이 앵커라 x·y 그대로 — 옛 길
          const x = anchorX + (s.x - anchorX) * f;
          const y = anchorY + (s.y - anchorY) * f;
          s.it.x = x; s.it.y = y;
          if (s.it.el) {
            s.it.el.style.width = w + 'px';
            s.it.el.style.left  = x + 'px';
            s.it.el.style.top   = y + 'px';
          }
        } else if (s.it.el) {
          s.it.el.style.width = w + 'px';
        }
      });
    };
    const onUp = () => {
      _saveScratch();
      // 리사이즈 undo/redo — 잡은 아이템 폭 변화가 있을 때만 history 등록 (이동과 동일 sideEffects 패턴)
      const gb0 = geomBefore.find(g => g.id === item.id);
      if (gb0 && item.w !== gb0.w) {
        const geomAfter = _scratchGeomSnapshot(members);
        try {
          window.pushHistory?.('스크래치 리사이즈', {
            onUndo: () => _applyScratchGeomSnapshot(geomBefore),
            onRedo: () => _applyScratchGeomSnapshot(geomAfter),
          });
        } catch (_) {}
      }
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  };
  resizeH.addEventListener('mousedown', onResizeDown);
  (el._scratchResizeDown ||= {})[corner] = onResizeDown;   // 대리 손잡이(_ensureSelResize)가 이 장의 그 모서리 리사이즈를 그대로 부른다
  el.appendChild(resizeH);
  return resizeH;
  });

  // 우클릭 → 자산 폴더로 보내기 메뉴
  /* ★⑦ 더블클릭 = ★그룹 진입(현빈 2026-10-10). ⛔그룹이 아니면 ★아무 일도 안 한다 —
     그 경우 더블클릭은 ★지금처럼 ★두 번의 클릭으로 남는다(실측: 선택 0 → 3). */
  el.addEventListener('dblclick', e => {
    if (!item.g) {
      /* NEW-현빈QA-SCRATCH-DBLCLICK-FIT-SECTION-WIDTH-01(현빈 261117) — 그룹 아닌 장 = 폭을 섹션 너비로(옛: 아무 일 없음).
         손잡이·ID 칩·✂ 위 더블클릭과 ✂ 모드는 제 몫이라 안 건드린다(mousedown 가드와 같은 셋). */
      if (resizeHs.includes(e.target) || e.target === idChip || e.target === sliceBtn || _sliceMode === item) return;
      e.preventDefault(); e.stopPropagation();
      _scratchFitSectionWidth(item);
      return;
    }
    e.preventDefault(); e.stopPropagation();
    _enterGroupMode(item);
  });

  el.addEventListener('contextmenu', e => {
    e.preventDefault();
    e.stopPropagation();
    _scratchShowSendMenu(item, e.clientX, e.clientY);
  });
  el.addEventListener('mouseenter', () => _syncBtnsFit(el));
  el.addEventListener('mousemove', () => _syncBtnsFit(el));   // 손을 올린 채 폭이 바뀐 뒤

  el.addEventListener('mousedown', e => {
    if (e.button !== 0) return;
    /* ★closeBtn 은 «빠졌다» (2026-09-20 QA 반영, T-075 후속).
       T-075 로 스크래치 하한이 60px 까지 열렸는데, 60px 아이템은 현빈 기본 줌 40% 에서
       화면상 24×24px 이고 .scratch-close(20×20 을 1/zoom 로 되키운다 = 로컬 50px)가 그 위를
       거의 다 덮는다. 그 상태에서 이 가드가 mousedown 을 통째로 버려 «아이템 중앙을 잡으면
       드래그가 아예 안 됐다»(실측: 5×5 격자 25점 중 16점이 closeBtn, 중앙에서 섹션 드롭 2회
       연속 실패 — 가장자리 2px 띠에서만 됐다). ⇒ ✕ 위에서 눌러도 드래그는 «걸린다».
       ⛔지우기가 죽지 않게 «짝»으로 고칠 것이 하나 있다(아래 onMove 참고): 드래그가 실제로
         «움직였을 때만» pointer-events 를 끈다. mousedown 즉시 끄면 제자리 클릭의 mouseup 이
         아이템 «밑»에 떨어져 closeBtn 의 click 이 아예 안 난다 = ✕ 가 안 먹는다. */
    if (resizeHs.includes(e.target) || e.target === idChip || e.target === sliceBtn) return;
    if (_sliceMode === item) { e.preventDefault(); e.stopPropagation(); return; }

    e.preventDefault(); e.stopPropagation();

    // 선택 처리
    if (!_selectedItems.has(item)) {
      /* ★SCRATCH-CLICK-KEEPS-TEXT-SELECTION — 위 stopPropagation 때문에 캔버스의 «빈 곳 클릭 = 선택 풀기»가 안 닿아
         글 블럭이 고른 채 남았다 ⇒ Backspace 한 번에 글과 장이 함께 지워졌다. 단독 클릭은 캔버스 선택을 푼다(빈 곳 클릭과 같은 함수).
         Shift 클릭·이미 고른 장(마퀴로 섞어 고른 것 끌기)은 그대로 둔다. */
      /* ★리뷰 2(인텔 실측): 위 preventDefault 로 포커스가 캔버스 편집칸(그리드 줄·말풍선·챗 등 — deselectAll 이 안 닫는 것)에 남아
         다음 Backspace 가 장 대신 그 칸 글자를 지웠다(옛부터 · 이 고침으로 테두리마저 사라져 안 보였다) ⇒ 캔버스 안 포커스만 먼저 놓는다(그 칸의 blur 커밋도 돈다). */
      if (!e.shiftKey) { if (document.activeElement?.closest?.('#canvas')) document.activeElement.blur(); window.deselectAll?.(); }
      _selectItem(item, e.shiftKey);
    } else if (e.shiftKey) {
      _selectItem(item, true);
      return;
    }

    // 그룹 공동 선택 — 비shift 클릭 시 같은 그룹(g) 멤버 전체를 선택에 포함 → 함께 드래그
    /* ★128(2026-10-26 · 현빈 t4-19 「그룹안에서의 스크래치패드 순서나 특정 스크래치 패드 삭제」) — `!_groupMode` 를 더했다.
       ★진입 중 ★같은 그룹 «다른 장» 클릭 → capture onOutsideMousedown 은 ★같은 그룹이라 모드를 ★안 내린다
         ⇒ 여기서 `_groupMode` 가 ★살아 있다 ⇒ ★이 자리는 ★«닿는다». (실앱 68ba1f1b: 선택 1 → ★7 · ⌘] 통째 · Delete 전원 삭제)
       ⛔아래 마퀴 게이트(wrap mousedown · ⚰️2026-10-10 비석)의 `!_groupMode` 를 «닿지 않아 지웠다»는 선례와 ★다른 자리다 — 거기는 빈 영역이라 capture 가 ★먼저 내렸다.
         가름 자(:655 「그 조건이 참이 되는 판이 있나」) ⇒ 이 줄은 ★있다. ⛔0건 변이로 지우지 마라(tests/dom/scratch-group-mode G11~G13).
       ★모드 «밖» 클릭 · 다른 그룹 장 클릭(capture 가 먼저 모드를 내림)은 ★그대로 통째 선택(G1). */
    if (!e.shiftKey && item.g && !_groupMode) {
      for (const s of _scratchItems) {
        if (s !== item && s.g === item.g && !_selectedItems.has(s)) {
          _selectedItems.add(s);
          s.el.classList.add('scratch-selected');
          _setIdChipVisible(s, true);
        }
      }
    }

    // 드래그할 아이템 목록
    const dragTargets = _selectedItems.size > 0 ? [..._selectedItems] : [item];
    // 단일 드래그인 경우만 캔버스 변환 모드 활성 (다중은 위치 이동만)
    const isSingleDrag = dragTargets.length === 1;

    /* 드래그 중에는 scratch-item이 마우스 아래를 가리지 않도록 pointer-events 차단.
       ★«실제로 움직인 뒤»에 끈다(onMove 첫 틱) — 여기서 끄면 제자리 클릭의 mouseup 이
         아이템 밑 요소에 떨어져 ✕(closeBtn)·이미지의 click 이 안 난다. 2026-09-20 QA 반영. */
    let _peOff = false;

    // 시작 시점의 커서 좌표 + 각 타겟의 원점 좌표 기록
    // → Shift 축 고정(Figma/Sketch 표준): 시작점 기준 X/Y 누적 변위가 큰 축으로만 이동
    //   드래그 도중 Shift on/off 시 실시간 반응을 위해 항상 (시작점 → 현재 커서) 델타에서 다시 계산
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    dragTargets.forEach(t => { t._dragOrigX = t.x; t._dragOrigY = t.y; });
    // 이동 undo/redo용 사전 지오메트리 스냅샷 — onMove가 x/y를 변형하기 전에 캡처
    // (_dragOrigX/Y는 onUp 초입에서 delete되므로 재사용 불가 — 별도 스냅샷 필요)
    const geomBefore = _scratchGeomSnapshot(dragTargets);
    let lastClientX = e.clientX;
    let lastClientY = e.clientY;
    let hasMoved = false;
    let dropKind = 'none';  // 마지막 mousemove의 분류 결과 — mouseup 직전 갱신용
    let _rafId = null;

    // ── 스냅(자석) 셋업 ─────────────────────────────────
    // dragTargets 제외한 나머지 scratch 아이템들의 rect 캐시 (scaler 좌표계)
    // x/y는 model 값, w는 model 값, h는 offsetHeight/scale 추정 (이미지 로드 후엔 정확)
    const SNAP_THRESHOLD = 6;        // edge/center 거리 px
    const SNAP_THRESHOLD_SPACING = 4; // spacing 일치 거리 px
    const snapTargets = [];
    const dragSet = new Set(dragTargets);
    for (const s of _scratchItems) {
      if (dragSet.has(s)) continue;
      const w = s.w || s.el.offsetWidth || 0;
      const h = s.el.offsetHeight || (s.el.querySelector('img')?.offsetHeight) || 0;
      snapTargets.push({
        left: s.x, top: s.y,
        right: s.x + w, bottom: s.y + h,
        cx: s.x + w / 2, cy: s.y + h / 2,
      });
    }
    // dragTargets의 시작 시점 union bbox (model 좌표)
    let _bx0 = Infinity, _by0 = Infinity, _br0 = -Infinity, _bb0 = -Infinity;
    for (const t of dragTargets) {
      const tw = t.w || t.el.offsetWidth || 0;
      const th = t.el.offsetHeight || 0;
      if (t.x < _bx0) _bx0 = t.x;
      if (t.y < _by0) _by0 = t.y;
      if (t.x + tw > _br0) _br0 = t.x + tw;
      if (t.y + th > _bb0) _bb0 = t.y + th;
    }
    const bboxOrigW = _br0 - _bx0;
    const bboxOrigH = _bb0 - _by0;
    const bboxOrigX = _bx0;
    const bboxOrigY = _by0;

    // 가이드 오버레이 컨테이너 (scaler 좌표계 위에 띄움)
    const scalerEl = document.getElementById('canvas-scaler');
    let guidesOverlay = null;
    const guidesPool = []; // 재사용 풀 [{el, used:boolean}]
    const _getGuide = (cls) => {
      let slot = guidesPool.find(g => !g.used);
      if (!slot) {
        const d = document.createElement('div');
        d.className = 'scratch-snap-guide-line';
        guidesOverlay.appendChild(d);
        slot = { el: d, used: false };
        guidesPool.push(slot);
      }
      slot.used = true;
      slot.el.className = 'scratch-snap-guide-line ' + cls;
      slot.el.style.display = 'block';
      return slot.el;
    };
    const _resetGuides = () => { guidesPool.forEach(g => { g.used = false; g.el.style.display = 'none'; }); };
    const _ensureOverlay = () => {
      if (guidesOverlay || !scalerEl) return;
      guidesOverlay = document.createElement('div');
      guidesOverlay.id = 'scratch-snap-guides';
      guidesOverlay.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;z-index:9999;';
      scalerEl.appendChild(guidesOverlay);
    };
    const _destroyOverlay = () => {
      try { guidesOverlay?.remove(); } catch (_) {}
      guidesOverlay = null;
      guidesPool.length = 0;
    };

    // 가이드 라인 추가 헬퍼 (좌표는 scaler 내부 px)
    const _addV = (xPos, y1, y2, kind) => {
      const g = _getGuide(kind === 'spacing' ? 'v spacing' : 'v');
      const top = Math.min(y1, y2);
      const h = Math.max(2, Math.abs(y2 - y1));
      g.style.left = (xPos - 0.5) + 'px';
      g.style.top = top + 'px';
      g.style.width = '1px';
      g.style.height = h + 'px';
    };
    const _addH = (yPos, x1, x2, kind) => {
      const g = _getGuide(kind === 'spacing' ? 'spacing' : '');
      const left = Math.min(x1, x2);
      const w = Math.max(2, Math.abs(x2 - x1));
      g.style.left = left + 'px';
      g.style.top = (yPos - 0.5) + 'px';
      g.style.width = w + 'px';
      g.style.height = '1px';
    };

    let _lostUp = false;
    const onMove = mv => {
      /* SLIDE-SCRATCH-DND-01(59 · 미카사 순서 261126) — 놓기(mouseup)를 못 받은 끌기: 버튼이 안 눌린 «진짜» 움직임이 오면 끌기는 이미 끝난 것이다.
         안 끝내면 듣개가 남고 장이 pointer-events:none 인 채라 다음 누름이 장을 뚫고 캔버스로 가며, 남은 onUp 이 엉뚱한 놓기를 한다(실앱 OS 마우스 실측).
         ⇒ 놓지 않고 끝낸 것으로 정리(변환 없이 지금 자리 저장). isTrusted 만 — 손으로 만든 MouseEvent(buttons 0) 시험은 그대로. */
      if (mv.isTrusted && mv.buttons === 0) { _lostUp = true; onUp(); return; }
      // 미세 지터(클릭 중 1~2px 떨림)가 '드래그'로 승격되는 것 차단 — 화면좌표 기준 임계값
      if (!hasMoved && Math.hypot(mv.clientX - startClientX, mv.clientY - startClientY) < 3) return;
      hasMoved = true;
      // ★여기서 끈다 — 아래 히트테스트(드롭 대상 찾기)보다 «먼저»여야 한다.
      if (isSingleDrag && !_peOff) { _peOff = true; dragTargets.forEach(t => { t.el.style.pointerEvents = 'none'; }); }
      lastClientX = mv.clientX;
      lastClientY = mv.clientY;
      const scale = _getScale();
      // 시작점 기준 총 변위 (free)
      const totalDx = (mv.clientX - startClientX) / scale;
      const totalDy = (mv.clientY - startClientY) / scale;
      // Shift 누른 채면 절댓값 큰 축만 살리고 반대 축 0으로 클램프
      let applyDx = totalDx;
      let applyDy = totalDy;
      if (mv.shiftKey) {
        if (Math.abs(totalDx) >= Math.abs(totalDy)) applyDy = 0;
        else applyDx = 0;
      }

      // ── 스냅 계산 (Alt 누르면 bypass) ──────────────────
      let snapDx = 0, snapDy = 0;
      const snapGuides = []; // 적용된 가이드 목록
      const snapEnabled = !mv.altKey && snapTargets.length > 0;
      if (snapEnabled) {
        // 현재 union bbox(free 적용 후) 좌표
        const curLeft = bboxOrigX + applyDx;
        const curTop  = bboxOrigY + applyDy;
        const curRight = curLeft + bboxOrigW;
        const curBottom = curTop + bboxOrigH;
        const curCx = curLeft + bboxOrigW / 2;
        const curCy = curTop  + bboxOrigH / 2;

        // 가로 (X축) 후보: bbox의 left/right/cx ↔ target의 left/right/cx
        let bestX = { d: SNAP_THRESHOLD + 1, dx: 0, guides: [] };
        const considerX = (curVal, targetVal, alignVal, kind) => {
          const d = Math.abs(curVal - targetVal);
          if (d < bestX.d) {
            bestX = { d, dx: targetVal - curVal, guides: [{ kind, x: targetVal }] };
          } else if (d === bestX.d && Math.abs(bestX.dx - (targetVal - curVal)) < 0.5) {
            bestX.guides.push({ kind, x: targetVal });
          }
        };
        let bestY = { d: SNAP_THRESHOLD + 1, dy: 0, guides: [] };
        const considerY = (curVal, targetVal, kind) => {
          const d = Math.abs(curVal - targetVal);
          if (d < bestY.d) {
            bestY = { d, dy: targetVal - curVal, guides: [{ kind, y: targetVal }] };
          } else if (d === bestY.d && Math.abs(bestY.dy - (targetVal - curVal)) < 0.5) {
            bestY.guides.push({ kind, y: targetVal });
          }
        };
        for (const T of snapTargets) {
          // left ↔ left / right / cx
          considerX(curLeft, T.left, 'edge');
          considerX(curLeft, T.right, 'edge');
          considerX(curLeft, T.cx, 'center');
          // right ↔ left / right / cx
          considerX(curRight, T.left, 'edge');
          considerX(curRight, T.right, 'edge');
          considerX(curRight, T.cx, 'center');
          // cx ↔ left / right / cx
          considerX(curCx, T.left, 'center');
          considerX(curCx, T.right, 'center');
          considerX(curCx, T.cx, 'center');
          // top ↔ top / bottom / cy
          considerY(curTop, T.top, 'edge');
          considerY(curTop, T.bottom, 'edge');
          considerY(curTop, T.cy, 'center');
          // bottom ↔ top / bottom / cy
          considerY(curBottom, T.top, 'edge');
          considerY(curBottom, T.bottom, 'edge');
          considerY(curBottom, T.cy, 'center');
          // cy ↔ top / bottom / cy
          considerY(curCy, T.top, 'center');
          considerY(curCy, T.bottom, 'center');
          considerY(curCy, T.cy, 'center');
        }
        if (bestX.d <= SNAP_THRESHOLD) {
          snapDx = bestX.dx;
          for (const g of bestX.guides) snapGuides.push({ orient: 'v', kind: g.kind, pos: g.x });
        }
        if (bestY.d <= SNAP_THRESHOLD) {
          snapDy = bestY.dy;
          for (const g of bestY.guides) snapGuides.push({ orient: 'h', kind: g.kind, pos: g.y });
        }
      }

      const finalDx = applyDx + snapDx;
      const finalDy = applyDy + snapDy;
      dragTargets.forEach(t => {
        t.x = t._dragOrigX + finalDx;
        t.y = t._dragOrigY + finalDy;
      });

      if (!_rafId) _rafId = requestAnimationFrame(() => {
        dragTargets.forEach(t => {
          t.el.style.left = t.x + 'px';
          t.el.style.top  = t.y + 'px';
        });
        // 가이드 라인 그리기
        if (snapGuides.length > 0) {
          _ensureOverlay();
          _resetGuides();
          // 가이드 라인 길이: 후보 target들과 현재 bbox를 포함하는 범위로 그림
          const curLeft = bboxOrigX + finalDx;
          const curTop  = bboxOrigY + finalDy;
          const curRight = curLeft + bboxOrigW;
          const curBottom = curTop + bboxOrigH;
          for (const g of snapGuides) {
            if (g.orient === 'v') {
              // 세로선: y 범위는 모든 target 중 이 x를 공유하는 것 + 현재 bbox
              let y1 = curTop, y2 = curBottom;
              for (const T of snapTargets) {
                if (Math.abs(T.left - g.pos) < 0.5 || Math.abs(T.right - g.pos) < 0.5 || Math.abs(T.cx - g.pos) < 0.5) {
                  if (T.top < y1) y1 = T.top;
                  if (T.bottom > y2) y2 = T.bottom;
                }
              }
              _addV(g.pos, y1, y2, g.kind);
            } else {
              let x1 = curLeft, x2 = curRight;
              for (const T of snapTargets) {
                if (Math.abs(T.top - g.pos) < 0.5 || Math.abs(T.bottom - g.pos) < 0.5 || Math.abs(T.cy - g.pos) < 0.5) {
                  if (T.left < x1) x1 = T.left;
                  if (T.right > x2) x2 = T.right;
                }
              }
              _addH(g.pos, x1, x2, g.kind);
            }
          }
        } else if (guidesOverlay) {
          _resetGuides();
        }
        // 단일 드래그면 캔버스 변환 가이드 미리보기 (requireArm: 같은 타깃 위 체류 후에만 하이라이트=armed)
        if (isSingleDrag) {
          try { dropKind = previewScratchDropAt(lastClientX, lastClientY, { requireArm: true }); }
          catch (err) { dropKind = 'none'; }
        }
        _rafId = null;
      });
    };

    const onUp = async () => {
      if (_rafId) cancelAnimationFrame(_rafId);
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      // 스냅 가이드/캐시 정리
      _destroyOverlay();
      snapTargets.length = 0;
      // 드래그 원점 임시 프로퍼티 정리 (저장 직렬화에는 무영향 — 정리만)
      dragTargets.forEach(t => { delete t._dragOrigX; delete t._dragOrigY; });

      // 단일 드래그 + 움직임 있었으면 마지막 좌표에서 변환 시도
      // (pointer-events:none을 commit 전까지 유지해야 elementFromPoint가 underneath 캔버스를 잡음)
      let committed = false;
      // Undo 복원용 — 변환 전에 캡쳐 (id 포함 — 복원 시 원본 id 유지해야 이동 undo 체인 안 끊김)
      /* ★128 F1 ㉠ ⒞ — g 를 담는다(linkDy 만 뺀다 · fx 는 담는다). 옛 판은 g 를 빼 와 ⌘Z 로 되살린 장이 그룹 소속을 잃었다
         (128 적대 검수 실측: ⌘Z 뒤 sp_p:null). 변환이 `_scratchRemoveById` → `_dissolveLoneGroup` 으로 «풀어 버린 짝»도
         ⌘Z 한 번에 다시 묶어야 하므로 짝들의 소속(groupMatesBefore)과 장 순서(orderBefore)도 끌기 전에 떠 둔다. */
      const restoreInfo = _pickScratch(item);
      const groupMatesBefore = item.g ? _scratchGeomSnapshot(_groupMembers(item.g).filter(s => s !== item)) : [];
      const orderBefore = _scratchLayerOrderNow().map(s => s.id);
      /* ★E95(U11) — 되살릴 «자리»는 끌기 «시작» 자리다. 위 item.x/y 는 onMove 가 이미 «끌린 자리»로 바꿔 놓아
         (`t.x = t._dragOrigX + finalDx`), 그대로 쓰면 ⌘Z 가 카드를 «놓은 자리»(페이지 위)로 되살려 다음 드롭 대상을 덮었다
         (2026-10-05 실측 · 772ccadc). 평소 이동 갈래와 같은 원본 geomBefore(onMove 가 바꾸기 «전» 캡처)에서 뜬다.
         ⚠️geomBefore 에 그 id 가 없으면(일어나선 안 됨) 지금 값으로 떨어지되 «조용히» 넘기지 않는다 — 경고를 남기고 시험이 이 경고 0 을 단언한다. */
      const _geo0 = geomBefore.find(g => g.id === item.id);
      /* ★J190B — linkDy 도 끌기 «시작» 값이다. 끄는 동안 추종이 놓는 자리로 앵커를 다시 잡으므로 item.linkDy 는 이미 틀렸다.
         안 나르면 ⌘Z 뒤 지금 자리에서 새로 유도돼 겹쳐 밀린 장의 앵커가 어긋난다(앱 d176→298 3/3). */
      if (_geo0) { restoreInfo.x = _geo0.x; restoreInfo.y = _geo0.y; restoreInfo.linkDy = _geo0.linkDy; }
      else console.warn('[scratch] E95 restore fallback — geomBefore 에 id 없음, 지금 자리로 되살림:', item.id);
      // 이미지 자연 비율 (insert/append 케이스용)
      const imgEl = item.el.querySelector('img');
      const natW = imgEl?.naturalWidth || 0;
      const natH = imgEl?.naturalHeight || 0;

      /* t13A-04 — 스크래치 «펜 항목»(SVG 안 data-goditor-pen · pen-tool 섹션 밖 그리기)을 섹션에 놓으면 그림 에셋이 아니라
         펜 벡터(penNodes 그대로 · 떠 있음 · 놓은 자리 = 그 장의 왼위)로. 이력·스크래치 되살림은 아래 committed 길 그대로(한 칸). */
      if (!_lostUp && isSingleDrag && hasMoved && dropKind !== 'none') {
        const pen = await _scratchPenMeta(item.src);
        const sec = pen ? document.elementsFromPoint(lastClientX, lastClientY).map((el) => el.closest?.('#canvas .section-block')).find(Boolean) : null;
        if (pen && sec) {
          try { clearScratchDropGuides(); } catch (_) {}
          const r = item.el.getBoundingClientRect(), sr = sec.getBoundingClientRect(), z = _getScale() || 1;
          committed = !!window.placePenVectorInSection?.(sec, pen, (r.left - sr.left) / z, (r.top - sr.top) / z);
        }
      }
      if (!committed && !_lostUp && isSingleDrag && hasMoved) {
        try {
          /* 캔버스에 data URL 을 넣으면 표본·저장 직렬화마다 그림이 실려 렌더러가 죽는다(BIG-IMAGE-INSERT-RENDERER-OOM-01) — 칸 입구(loadImageToAsset)와 같은 몸통.
             ⌘Z 로 되살릴 장도 같은 주소를 쥔다(이력에 data URL 을 안 남긴다). 스크래치 안 이동은 안 탄다(파일을 안 만든다). */
          /* 채점 2차(261120) 덤: 옛 판은 바꾼 주소를 «놓기 전에» 장에 박아, 놓기가 실패해도(아밍 없이 스친 놓기 · 변환 실패) 장 src 가 goya-asset 으로 바뀌었다
             ⇒ 바꾼 주소는 놓기에만 쓰고, «실제로 놓였을 때만» 장·되살림에 옮긴다(안 놓였으면 장은 그대로). */
          let dropSrc = item.src;
          if (typeof item.src === 'string' && item.src.startsWith('data:') && previewScratchDropAt(lastClientX, lastClientY) !== 'none') {
            const got = await window.grdAssetSrcOf?.(item.src);
            if (got?.asset) dropSrc = got.src;
          }
          committed = commitScratchDropAt(lastClientX, lastClientY, dropSrc, {
            fx: item.fx,   // C1 — 에셋에서 빼 온 항목이면 효과째 되돌아간다
            naturalWidth: natW,
            naturalHeight: natH,
            /* ★「스크래치패드에서 보이던 폭」 (현빈 신고 2026-09-20, 0920b-scratch-modal)
               전에는 이 값을 «안 넘겼다» ⇒ 받는 쪽은 폭을 정할 근거가 없어 CSS 의
               `.asset-block{width:100%}` 에 맡겼고, 220px 로 보이던 그림이 796px 로 들어갔다
               (실측 3.62배). 비율은 맞는데 절대 크기만 커지는 게 그 증상이었다.
               ⚠️`item.w` 는 이미 «캔버스 px»다 — .scratch-item 은 #canvas-scaler 의 자식이라
                 #canvas 와 같은 좌표계에 살고, 리사이즈 핸들도 dx/_getScale() 로 배율을 나눠
                 저장한다 ⇒ 줌 보정은 필요 없다(있으면 오히려 두 번 나눈다).
               ⚠️옵트인이다 — 이 값을 «안» 넘기는 호출자(자산패널 드롭)는 종전대로 풀폭이다. */
            width: item.w,
            requireArm: true, // 하이라이트(armed) 없이 스친 릴리즈는 위치 이동으로만 처리
          });
          if (committed && dropSrc !== item.src) { item.src = dropSrc; restoreInfo.src = dropSrc; }
        } catch (err) {
          console.warn('[ScratchPad] commit 실패:', err);
          committed = false;
        }
      }

      // pointer-events 복원 (commit 후)
      if (isSingleDrag && _peOff) dragTargets.forEach(t => { t.el.style.pointerEvents = ''; });

      if (committed) {
        try { await window._scratchRemoveById?.(item.id); } catch (_) {}
        // 변환 후 상태 push + Undo/Redo 시 스크래치 복원/재제거 hook
        // ★원본 id로 복원 (Codex 리뷰) — id가 바뀌면 이동/리사이즈 history 스냅샷이
        //   아이템을 못 찾아 undo 체인이 끊기므로 restoreInfo.id 그대로 재사용
        try {
          window.pushHistory?.('스크래치→섹션 변환', {
            onUndo: async () => {
              let saving = null;   // 만들기는 동기 · 저장은 표시·순서를 맞춘 뒤 기다린다(지우기 undo 와 같은 까닭)
              try { saving = window._scratchAddAndSaveFx?.(restoreInfo.src, restoreInfo.x, restoreInfo.y, restoreInfo.w, restoreInfo.g, restoreInfo.id, restoreInfo.fx, restoreInfo.ocr, restoreInfo.linkDy); } catch (_) {}
              /* ★128 F1 ⒞ — 풀렸던 짝의 소속을 되돌리고, 맨 뒤에 붙은 되살린 장을 원래 순서 자리로 앉힌다. */
              if (groupMatesBefore.length) { try { _applyScratchGeomSnapshot(groupMatesBefore); } catch (_) {} }
              try { _applyScratchOrder(orderBefore); } catch (_) {}
              /* ★J190B — 링크가 안 끊기는 길이라 추종 기준선(lastY)이 놓은 자리에 남아 있다. 안 맞추면 다음 프레임이 «사용자 이동»으로 읽어 앵커를 다시 잡는다. */
              try { window.SPLink?.resyncFollow?.(); } catch (_) {}
              if (_groupMode) _markGroupMode(true);      // 모드 중이면 되살린 장에도 표시(⊘) — 지우기 undo 와 같게(적대 검수 3)
              try { await saving; } catch (_) {}
            },
            onRedo: async () => {
              // 다시 지우면 `_scratchRemoveById` 가 1장 남은 그룹을 또 푼다(같은 규칙 한 벌)
              try { await window._scratchRemoveById?.(restoreInfo.id); } catch (_) {}
            },
          });
        } catch (_) {}
        return;
      }

      // 가이드 정리 (안전망)
      try { clearScratchDropGuides(); } catch (_) {}

      // 변환 안 됐으면 평소대로 위치 저장
      if (hasMoved) {
        dragTargets.forEach(t => {
          t.x = parseFloat(t.el.style.left) || t.x;
          t.y = parseFloat(t.el.style.top)  || t.y;
        });
        _saveScratch();
        // 이동 undo/redo — 실제 좌표 변화가 있을 때만 history 등록 (스냅/지터로 0 이동이면 스킵)
        // 그룹 정렬(_scratchGroupAndAlign)과 동일한 pushHistory sideEffects 패턴
        if (dragTargets.some((t, i) => t.x !== geomBefore[i].x || t.y !== geomBefore[i].y)) {
          const geomAfter = _scratchGeomSnapshot(dragTargets);
          try {
            window.pushHistory?.('스크래치 이동', {
              onUndo: () => _applyScratchGeomSnapshot(geomBefore),
              onRedo: () => _applyScratchGeomSnapshot(geomAfter),
            });
          } catch (_) {}
        }
      }
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  });

  scaler.appendChild(el);
  _ensureSelResize(scaler);

  // #16 follow — linkDy = 연결된 섹션 top(scaler-local) 기준 y 오프셋. 미연결/미앵커면 undefined.
  //   (refLinks dataset 포맷은 «건드리지 않는다» — 오프셋은 스크래치 아이템 레코드에만 둔다.)
  const item = { el, src, x, y, w, id, g: gArg || undefined,
                 linkDy: (typeof linkDyArg === 'number' && isFinite(linkDyArg)) ? linkDyArg : undefined,
                 fx: (fxArg && typeof fxArg === 'object') ? fxArg : undefined,
                 ocr: Array.isArray(ocrArg) ? ocrArg : undefined };
  _scratchItems.push(item);
  _ocrBadge(item);

  // native HTML5 DnD 사용 안 함 — mousedown/move/up 흐름 안에서 모두 처리 (canvas-scratch-drop.js의 export API 호출)
  el.draggable = false;

  return item;
}

/* ★적대 리뷰 2(261110): 도는 로드를 «버리지» 말고 «기다린다» — 버리면 페이지 바꾸는 중 비우기가 아직 안 보인 새 페이지의 장을 늘 지웠다.
   비우기는 이 약속을 먼저 기다린 뒤 지금 컨텍스트(로드 끝난 것)를 비운다. */
let _scratchLoadP = Promise.resolve();
function _loadScratch(projectId, pageId) {
  const p = _loadScratchImpl(projectId, pageId);
  _scratchLoadP = p.catch(() => {});
  return p;
}
async function _loadScratchImpl(projectId, pageId) {
  _mergedKey = null;   // 리뷰 4 #4 — 이 로드가 합칠 때만 다시 선다
  const gen = ++_scratchLoadGen; // ★이 로드의 세대 토큰 — 이후 flush/새 로드가 bump하면 stale
  _scratchLoaded    = false;     // 로드 완료 전 save/flush의 빈 배열 덮어쓰기 차단
  _currentProjectId = projectId;
  _currentPageId    = pageId || null;
  _clearSelection();
  _scratchItems.forEach(s => s.el.remove());
  _scratchItems = [];
  const key = _getScratchKey(projectId, pageId);
  if (!key) { _scratchLoaded = true; return; } // projectId 없으면 로드 스킵 (빈 컨텍스트 = 일관 상태)
  try {
    const db   = await _openDB();
    if (gen !== _scratchLoadGen) return; // ★stale — 다른 컨텍스트로 이미 전환됨
    let keyMissing = false;   // 키 없음 = 이 맥에서 처음(다른 맥) · [] = 사람이 다 지운 것. 후자를 매니페스트로 되채우면 지운 것이 돌아온다(S3 scratch2 ②)
    const data = await new Promise((resolve, reject) => {
      const tx  = db.transaction(SCRATCH_STORE, 'readonly');
      const req = tx.objectStore(SCRATCH_STORE).get(key);
      req.onsuccess = e => { keyMissing = e.target.result === undefined; resolve(e.target.result || []); };
      req.onerror   = e => reject(e.target.error);
    });
    if (gen !== _scratchLoadGen) return; // ★stale — DOM/배열 오염·엉뚱한 키 저장 금지
    /* 리뷰 1 — 지난 폴백 세션이 이 키를 매니페스트로만 남겼다 → 이번(진짜 DB)엔 매니페스트가 이긴다(빈 [] = 그 세션에 비운 것) */
    let manifestWins = false;
    if (!db._isFallback && _fbWins.has(key)) {
      const pgW = (window.state && Array.isArray(window.state.pages)) ? window.state.pages.find(p => p.id === pageId) : null;
      /* 리뷰 2 #1 — 갈지 말고 «합친다»(같은 id 는 매니페스트 · DB 에만 있는 것은 남김): 장 넣기·옮기기는 DB 만 써서 DB 가 매니페스트보다 새 것일 수 있다
         (그 세션에 스크래치를 안 만져도 캔버스 저장이 표식을 남긴다). 값: 폴백 세션에 지운 장은 돌아올 수 있다(_loadFailed 길과 같은 «잃지 않기» 쪽) */
      /* 리뷰 4 #1 — 매니페스트 «배열»이 있을 때만 합침 끝으로 친다. 부팅 때 첫 initScratchPad 는 applyProjectData «전»(state.pages = 자리표시 [{id:'page_1'}])에 돌아
         배열 없음을 «합침 끝»으로 치면 표식을 지워 다음(진짜) 로드가 옛 DB 만 읽고 외부화가 매니페스트를 덮었다. 배열 없는 표식이 영영 남는 것은 외부화 쪽이 푼다. */
      if (pgW && Array.isArray(pgW.scratchpad)) { const u = _unionById(data, pgW.scratchpad.map(m => _pickScratch(m))); data.length = 0; data.push(...u); keyMissing = false; manifestWins = true; _mergedKey = key; }
    }
    const heldBack = _unsavedFlush.get(key);   // 떠날 때 쓰기가 실패해 메모리에만 있던 판 — DB 보다 새 것이다
    if (heldBack) { const next = heldBack.merge ? _unionById(data, heldBack.data) : heldBack.data; data.length = 0; data.push(...next); _unsavedFlush.delete(key); }
    _loadFailed = false;
    // #16 이식성 — 하이드레이션: IndexedDB가 «비었고» 프로젝트 매니페스트(page.scratchpad)가 있으면
    //   매니페스트로 재채움(다른 맥 = IndexedDB 빔 → 프로젝트에 딸려온 goya-asset URL+좌표로 복원).
    //   ★«비었을 때만» = 같은 맥 로컬 편집 보존(로컬 IndexedDB 우선·덮어쓰기 금지·회귀0).
    let items = data;
    let hydrated = false;
    if ((!items || !items.length) && keyMissing && !heldBack) {   // 복원본이 [] 면 사람이 다 지운 것이다, 매니페스트로 되채우지 않는다(S3 scratch ④)
      const pg = (window.state && Array.isArray(window.state.pages)) ? window.state.pages.find(p => p.id === pageId) : null;
      const manifest = pg && Array.isArray(pg.scratchpad) ? pg.scratchpad : null;
      if (manifest && manifest.length) {
        items = manifest.map(m => _pickScratch(m));
        hydrated = true;
      }
    }
    let migrated = false;
    const padYShifted = _padYMigrate(items, pageId);   // 336 — 옛 페이지 처음 읽을 때 한 번
    // ★읽는 사이 들어온 장 — 그때 _saveScratch 는 «로드 미완료»로 건너뛴다 ⇒ 다 읽은 뒤 저장하지 않으면 다시 열 때 없다
    const addedDuringLoad = _scratchItems.length > 0;
    items.forEach(({ src, x, y, w, id, g, linkDy, fx, ocr }) => {
      if (!id) migrated = true; // 구 데이터엔 id 없음 — 자동 생성 후 재저장 트리거
      _createItem(src, x, y, w, id, g, linkDy, fx, ocr);
    });
    _scratchLoaded = true; // migrated 재저장 전에 완료 마킹 (_saveScratch가 가드하므로)
    if (migrated || hydrated || addedDuringLoad || heldBack || manifestWins || padYShifted) {
      _saveScratch()?.catch?.(() => {});   // 표식은 _saveScratch 성공 길이 지운다(_mergedKey) — 실패면 그 페이지 다음 성공 쓰기에서
    } // 하이드레이션분·읽는 사이 들어온 장을 로컬 IndexedDB에 영속
    // #16: 스크래치 로드 완료 → 연결(refLinks)된 아이템 pane 필터 + 사이드카 재렌더(P2 오버레이).
    try { window.__spLinkRerender && window.__spLinkRerender(); } catch (_) {}
  } catch(e) {
    console.warn('[ScratchPad] load error:', e);
    /* 읽기 오류여도 복원본은 여기서 쓴다. 안 쓰고 남기면 다음 열기에 그 사이 쓴 새 DB 를 덮는다(S3 scratch ③) */
    const held = gen === _scratchLoadGen ? _unsavedFlush.get(key) : null;
    if (held) {
      _unsavedFlush.delete(key);
      held.data.forEach(({ src, x, y, w, id, g, linkDy, fx, ocr }) => _createItem(src, x, y, w, id, g, linkDy, fx, ocr));
    }
    if (gen === _scratchLoadGen) { _scratchLoaded = true; _loadFailed = true; } // 기존 동작 유지 — 세션 중 작업/저장은 가능, 단 DB 는 더하기만
    if (held) _saveScratch();
    else window.showToast?.('⚠️ 스크래치패드 복원 실패 (세션 중에는 정상 동작)');
  }
}

async function initScratchPad(projectId, pageId) {
  await _loadScratch(projectId, pageId);

  const wrap = document.getElementById('canvas-wrap');
  if (!wrap || wrap._scratchBound) return;
  wrap._scratchBound = true;

  // canvas-wrap 빈 영역: 클릭 = 전체 선택 해제(기존 동작), 드래그 = 마퀴 다중 선택.
  // panMode(Space)는 editor.js capture 핸들러가 stopPropagation하므로 자연 배제.
  const MARQUEE_THRESHOLD = 4; // client px — 미만이면 단순 클릭으로 간주
  /* ★A1(현빈 2026-10-01 「이걸로 스크래치 패드만 되는데 섹션 및 블럭도 선택되게」) — 섹션·블럭은 «상자가 그 요소 면적의
     이 비율 이상을 덮으면» 잡는다(스크래치 항목은 지금 그대로 «걸치면»). 면적비라 크기에 따라 저절로 갈린다:
     작은 블럭은 조금만 들어와도 넘고(교차처럼), 전폭 row·섹션은 거의 다 덮어야 넘는다(완전포함처럼).
     ⚠️미측정·잠정 · 2026-10-01 · 섹션 높이 분포를 안 쟀다 — 재면 그 수와 분모를 여기 적어 넣어라. */
  const MARQUEE_COVER_RATIO = 0.5;
  wrap.addEventListener('mousedown', e => {
    document.querySelectorAll('.scratch-marquee').forEach(m => m.remove());   // #352 C — mouseup 을 놓쳐 남은 옛 상자 치움
    if (e.target.closest('.scratch-item')) return;

    // 마퀴 발동 조건: 좌클릭 + 캔버스 빈 영역(editor.js deselectAll과 동일 판정) + 펜/슬라이스 모드 아님
    const isEmptyArea = e.button === 0
      && ['canvas-wrap', 'canvas-scaler', 'canvas'].includes(e.target.id)
      && !_sliceMode
      /* ★★⚰️2026-10-10 — 여기 `&& !_groupMode` 가 있었다. ★★«닿지 않는 코드»여서 ★지웠다.
         ★실측(tests/dom/scratch-group-mode G8 · 양성대조 포함):
           ★모드 ★밖에서 끌 때  마퀴 DOM = ★1   ← ★자의 눈은 ★떴다(자리도 맞다)
           ★모드 ★진입 중 끌 때 마퀴 DOM = ★★1  ← ★★억제가 ★안 됐다
         ★변이 `M-MARQUEE`(그 줄을 `true` 로) → ★★순 빨강 ★0건 ⇒ ★있으나 없으나 ★같았다.
         ★까닭 = `_enterGroupMode` 가 `onOutsideMousedown` 을 ★★capture 로 단다(:643) ⇒
           ★캔버스 빈 영역 ★mousedown 이 ★★먼저 ★모드를 ★내린다 ⇒ 여기서 `_groupMode` 는 ★★이미 null.
         ★곁증거 = ★G6(「그룹 밖 클릭으로 나간다」)가 ★초록이다.
         ⇒ ★선택이 ★그룹 밖으로 ★샐 수 ★없는 ★참 까닭은 ★★«모드가 ★이미 끝났기 때문»이다. */
      && !document.body.classList.contains('pen-mode')
      && !document.body.classList.contains('vpen-mode');
    // 네이티브 스크롤바 클릭은 마퀴 제외 (preventDefault가 스크롤바 드래그를 막음)
    const onScrollbar = e.target === wrap && (e.offsetX > wrap.clientWidth || e.offsetY > wrap.clientHeight);

    if (!isEmptyArea || onScrollbar) {
      _clearSelection(); // 기존 동작 유지
      return;
    }

    // shift = 기존 선택 보존(additive), 아니면 기존 동작대로 즉시 해제
    const baseSel = e.shiftKey ? new Set(_selectedItems) : new Set();
    /* ⇧ 더하기의 «이미 골라진 섹션» — 섹션 1개 선택은 multiSel 이 아니라 단일 .selected 라 따로 챙긴다.
       단 블럭을 고르면 syncSection 이 부모 섹션에도 .selected 를 붙이므로, «안에 골라진 블럭이 없는» 섹션만 센다. */
    const baseSecs = e.shiftKey ? [...document.querySelectorAll('#canvas .section-block.selected')].filter(s => !s.querySelector('.selected')) : [];
    if (!e.shiftKey) {
      _clearSelection();
      window.deselectAll?.();   // ★A1 ④ — 이제 섹션·블럭도 이 상자의 대상이라 «셋 다» 푼다(빈 바닥 단순 클릭 포함)
    }
    /* ⛔[A1] 옛 판엔 여기 `if (_scratchItems.length === 0) return;` 이 있었다 — 스크래치가 비면 상자 «자체»가 안 떴다
       (실측: 같은 자리·같은 끌기에서 항목 0개 = 상자 0 / 1개 = 상자 1). 섹션·블럭도 대상이 된 지금은 지운다. */

    e.preventDefault();
    // 포커스 잔류로 인한 단축키 가드 오작동 예방 — 입력 요소 blur
    const ae = document.activeElement;
    if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.isContentEditable)) ae.blur();
    window.getSelection?.()?.removeAllRanges();   // #352 A — 위 preventDefault 가 브라우저의 «누르면 글자 선택 접기»를 막으므로 손으로 접는다(편집 칸은 바로 위에서 이미 blur)

    const scalerEl = document.getElementById('canvas-scaler');
    if (!scalerEl) return;
    const scale = _getScale();
    const scalerRect = scalerEl.getBoundingClientRect(); // 시작 시 캐시 (아이템 드래그와 동일 방식)
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startX = (startClientX - scalerRect.left) / scale;
    const startY = (startClientY - scalerRect.top)  / scale;

    // ★A1 — 섹션·블럭 대상도 «시작 때 1회» 캐시(스크래치와 같은 방식). lazy 섹션도 높이는 유지된다(io/lazy-sections.js).
    const _toModel = (r) => ({ left: (r.left - scalerRect.left) / scale, top: (r.top - scalerRect.top) / scale,
                               right: (r.right - scalerRect.left) / scale, bottom: (r.bottom - scalerRect.top) / scale });
    /* ⑦ 핀 섹션의 블럭은 «자르는 선»까지만 — 완전히 숨은 것은 면적 0 이라 아래 filter 가 뺀다(js/section-pin.js visibleRect) */
    const canvasBoxes = _marqueeCanvasTargets().map(t => ({ ...t, ..._toModel((t.kind === 'block' && window.sectionPin?.visibleRect(t.box, t.sec)) || t.box.getBoundingClientRect()) }))
      .filter(b => b.right > b.left && b.bottom > b.top);   // 면적 0 = 안 보이는 것(숨은 시안 등) — 고르지 않는다
    let _hitEls = new Set();

    // 아이템 AABB 캐시 (model 좌표)
    const boxes = _scratchItems.map(s => ({
      item: s,
      left: s.x, top: s.y,
      right:  s.x + (s.w || s.el.offsetWidth || 0),
      bottom: s.y + (s.el.offsetHeight || 0),
    }));

    let marqueeEl = null;
    let active = false;
    let _rafId = null;
    let lastMv = null;
    let ended = false;

    /* ★가장자리 자동 스크롤 (현빈 2026-10-06 「화면 밑에 드래그를 하면 화면 스크롤이 내려가면서
     *   더 입력가능할수 있게 해줄래?」) — ★위쪽도 같이 한다(지디 2026-10-06 판정: 아래만 되면
     *   위로 넓힐 때 막혀 같은 손짓인데 한쪽만 되는 결함으로 읽힌다). ⛔좌우는 ★그 판(2fe08b09)에서 뺐다.
     * ★좌우를 ★더한 판 = 2026-10-07 (현빈 「★드래그 자동 스크롤은 ★위아래만 됩니다 → ★이것도 되면 해」).
     *   ★세로와 ★같은 꼴·★같은 수(EDGE_BAND·EDGE_STEP 를 ★그대로 쓴다 — 새 상수 0개).
     *   ★가로 여지의 출처: #canvas-wrap 은 overflow:auto 이고 #canvas-scaler 에 ★좌우 대칭 팬 여백
     *   (margin-left/right = clientWidth)이 상시 있다 ⇒ 실측(하네스 1500×800 · 배율 0.4): maxL 1960 ·
     *   쉼 scrollLeft 980(양쪽 980px). ⛔가로도 팬 여지를 ★안 늘린다 — 세로와 같은 금지(검사 M12).
     * ★고치기 전 실측(e7444dd3): 하단 −4px 에서 1.2초 보유 → scrollTop 1552 그대로(내려갈 여지
     *   1876px 이 있었는데 0px 이동), 상자도 안 자랐다. 이 자리엔 'scroll' 문자열이 0건이었다.
     * ⛔팬 여지(growPanRoom)를 늘리지 않는다 — 마지막 섹션 아래엔 고를 것이 없고, 늘리면 끝없이
     *   내려간다. 스크롤 최대에서 «멈춘다». */
    const EDGE_BAND = 40;    // 가장자리 띠(화면 px)
    const EDGE_STEP = 24;    // 한 프레임 최대 스크롤(화면 px) — 60fps 에서 약 1440px/s

    /** 포인터가 띠 안이면 ★세로·가로로 스크롤한다. ★실제로 움직였으면 true(그때만 다음 프레임을 예약한다).
     * ★축마다 «따로» 재고 «따로» clamp 한다 ⇒ 모서리(예: 오른쪽 아래 끝)에서 둘이 ★같이 돌아도
     *   ★세로 속도는 세로만일 때와 ★그대로다(두 배가 아니다 — 검사 M11 이 그것을 잠근다).
     *   ⛔합성 길이를 EDGE_STEP 으로 «정규화»하지 않는다 — 그러면 모서리에서 ★세로가 느려져
     *   «위아래 동작»이 바뀐다(발주: 위아래 무변이 더 중요하다). */
    const _edgeScroll = () => {
      if (ended || !active || !lastMv) return false;
      const wr = wrap.getBoundingClientRect();
      const maxT = Math.max(0, wrap.scrollHeight - wrap.clientHeight);
      const dBottom = wr.bottom - lastMv.clientY;   // 아래 끝에서의 거리(음수 = 화면 밖)
      const dTop    = lastMv.clientY - wr.top;
      let dy = 0;
      if (dBottom < EDGE_BAND)   dy =  Math.ceil(EDGE_STEP * Math.min(1, (EDGE_BAND - dBottom) / EDGE_BAND));
      else if (dTop < EDGE_BAND) dy = -Math.ceil(EDGE_STEP * Math.min(1, (EDGE_BAND - dTop)    / EDGE_BAND));
      /* ★좌우 — 위 세로 블럭과 ★완전 대칭(bottom↔right · top↔left · maxT↔maxL · dy↔dx). */
      const maxL = Math.max(0, wrap.scrollWidth - wrap.clientWidth);
      const dRight = wr.right - lastMv.clientX;     // 오른 끝에서의 거리(음수 = 화면 밖)
      const dLeft  = lastMv.clientX - wr.left;
      let dx = 0;
      if (dRight < EDGE_BAND)     dx =  Math.ceil(EDGE_STEP * Math.min(1, (EDGE_BAND - dRight) / EDGE_BAND));
      else if (dLeft < EDGE_BAND) dx = -Math.ceil(EDGE_STEP * Math.min(1, (EDGE_BAND - dLeft)  / EDGE_BAND));
      if (!dy && !dx) return false;
      const before = { t: wrap.scrollTop, l: wrap.scrollLeft };
      if (dy) wrap.scrollTop  = Math.max(0, Math.min(maxT, before.t + dy));
      if (dx) wrap.scrollLeft = Math.max(0, Math.min(maxL, before.l + dx));
      return wrap.scrollTop !== before.t || wrap.scrollLeft !== before.l;
    };

    const _update = () => {
      _rafId = null;
      if (!lastMv || !marqueeEl) return;
      /* ★먼저 스크롤하고, 그 «뒤»에 상자를 잰다 — 같은 프레임에서 늘어난 만큼이 바로 상자에 든다. */
      const scrolled = _edgeScroll();
      /* ★scaler 를 «매 프레임» 다시 잰다. ⛔시작 때 캐시한 scalerRect 를 쓰면 안 된다 — 스크롤하면
         scaler 가 client 좌표계에서 올라가므로 캐시는 그만큼 낡아, 「스크롤은 되는데 상자는 제자리」가
         된다(그게 이 줄의 양성대조다 — 검사 M2). scale 도 같이 다시 읽는다(끌기 중 ⌘+/− 대비).
         startX/startY·canvasBoxes·boxes 는 «모델 좌표»라 스크롤·배율과 무관하다 — 그대로 쓴다. */
      const sr = scalerEl.getBoundingClientRect();
      const sc = _getScale() || scale;
      const curX = (lastMv.clientX - sr.left) / sc;
      const curY = (lastMv.clientY - sr.top)  / sc;
      if (scrolled && !_rafId) _rafId = requestAnimationFrame(_update);   // ★포인터가 멈춰 있어도 계속 돈다
      const x1 = Math.min(startX, curX), x2 = Math.max(startX, curX);
      const y1 = Math.min(startY, curY), y2 = Math.max(startY, curY);
      marqueeEl.style.left   = x1 + 'px';
      marqueeEl.style.top    = y1 + 'px';
      marqueeEl.style.width  = (x2 - x1) + 'px';
      marqueeEl.style.height = (y2 - y1) + 'px';
      // AABB 교차 히트테스트 → 라이브 선택 동기화
      const hits = new Set();
      for (const b of boxes) {
        if (b.left < x2 && b.right > x1 && b.top < y2 && b.bottom > y1) hits.add(b.item);
      }
      _applyMarqueeSelection(baseSel, hits);
      // ★A1 — 섹션·블럭: 면적비(MARQUEE_COVER_RATIO). 상자 중엔 «임시 표시»만, 실제 선택은 mouseup 한 번.
      const cover = (b) => {
        const w = Math.max(0, Math.min(x2, b.right) - Math.max(x1, b.left));
        const h = Math.max(0, Math.min(y2, b.bottom) - Math.max(y1, b.top));
        const area = Math.max(1, (b.right - b.left) * (b.bottom - b.top));
        return (w * h) / area;
      };
      const secHit = new Set(canvasBoxes.filter(b => b.kind === 'section' && cover(b) >= MARQUEE_COVER_RATIO).map(b => b.sec));
      const next = new Set();
      canvasBoxes.forEach(b => {
        if (b.kind === 'section' ? secHit.has(b.sec) : (!secHit.has(b.sec) && cover(b) >= MARQUEE_COVER_RATIO)) next.add(b);
      });
      _hitEls.forEach(b => { if (!next.has(b)) b.box.classList.remove('marquee-hit'); });
      next.forEach(b => b.box.classList.add('marquee-hit'));
      _hitEls = next;
    };

    const onMove = mv => {
      if (!active) {
        if (Math.max(Math.abs(mv.clientX - startClientX), Math.abs(mv.clientY - startClientY)) < MARQUEE_THRESHOLD) return;
        active = true;
        marqueeEl = document.createElement('div');
        marqueeEl.className = 'scratch-marquee';
        scalerEl.appendChild(marqueeEl);
      }
      lastMv = mv;
      if (!_rafId) _rafId = requestAnimationFrame(_update);
    };

    const onUp = () => {
      ended = true;                       // ★이 뒤의 _update 는 «재지 않고 스크롤도 않는다»(_edgeScroll 가 먼저 빠진다)
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      window.removeEventListener('blur', onUp);
      if (_rafId) { cancelAnimationFrame(_rafId); _rafId = null; _update(); }
      marqueeEl?.remove();
      marqueeEl = null;
      // ★A1 — 섹션·블럭 선택을 «한 번» 반영한다. 섹션 = ⌘클릭과 같은 다중선택 길, 블럭 = ⌘클릭 길(toggleBlockSelect).
      //   ⇧ 로 시작했으면 이미 골라진 것은 다시 토글하지 않는다(더하기만).
      const hitList = [..._hitEls];
      hitList.forEach(b => b.box.classList.remove('marquee-hit'));
      _hitEls = new Set();
      if (active) {
        /* ⛔mouseup 바로 뒤에 오는 «빈 바닥 click» 을 편집기가 받아 전부 해제한다(실측: 상자는 두 섹션을 잡았는데 놓으면
           선택 0). 상자를 «실제로 끌었을 때만» 그 click 하나를 삼킨다 — 단순 클릭(임계 미만)은 지금처럼 해제로 간다. */
        window.swallowNextClick({ on: document });   // 220 — 0ms 꼴 한 벌(js/click-swallow.js)
        const secHits = hitList.filter(b => b.kind === 'section').map(b => b.sec);
        hitList.filter(b => b.kind === 'block').forEach(b => {
          if (!b.el.classList.contains('selected')) window.toggleBlockSelect?.(b.el, b.sec);
        });
        /* 블럭이 하나라도 골라져 있으면 «섞임» — ⌘클릭 길은 섹션 1개면 단일선택으로 접히며 블럭을 풀고(selectSection),
           toggleBlockSelect 의 syncSection 은 섹션 .selected 를 전부 지운다(실측: 섹션 B + 블럭 → 블럭만 남음).
           ⇒ 섞임일 때만 섹션을 multiSel 모델에 직접 올린다(⌘클릭 «합류» 갈래와 같은 두 클래스 + multiSel.sections). */
        const mixed = !!document.querySelector('#canvas .section-block .selected');
        const ms = window.multiSel;
        if (mixed && ms) {
          [...ms.sections, ...baseSecs, ...secHits].forEach(sec => {
            sec.classList.add('selected', 'multi-selected'); ms.sections.add(sec); ms.lastSection = sec;
          });
        } else {
          secHits.forEach(sec => {
            if (!sec.classList.contains('multi-selected')) window.selectSectionWithModifier?.(sec, { metaKey: true });
          });
        }
      }
      // 임계 미만 = 단순 클릭: 위에서 이미 기존 동작(선택 해제) 수행됨
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    window.addEventListener('blur', onUp);   // #352 C — 창 밖에서 놓기·앱 전환 = mouseup 을 못 받음 → 같은 끝맺음
  });

  // Delete / Backspace 키 → 선택 아이템 일괄 삭제 (contenteditable 포커스 중 제외)
  document.addEventListener('keydown', e => {
    if (e.key !== 'Delete' && e.key !== 'Backspace') return;
    if (_sliceMode) { _exitSliceMode(); return; }
    /* ★⑦ 그룹 진입 중 — ★고른 한 장을 ★지운다. ★261026 현빈 답으로 바꿈(~~2026-10-10 「뺀다(⛔지우지 않는다)」~~ · 머리말 ⑦ 참고).
       ★우클릭 「삭제」(S6 abbc769f)와 같은 부름 — inGroupMode 는 그 커밋의 keepLone(1장 남아도 그룹·모드 유지)을 켠다
         (그 커밋이 없는 판에선 이 인자를 안 읽고 ⑧ «1장 남으면 풀기»를 탄다).
       ★입력칸 가드를 «먼저» 지난다 — 지우는 손이 됐으므로 글 쓰는 중 Backspace 가 장을 지우면 안 된다(빼기 땐 모드 갈래가 가드 앞에 있었다).
       ★진입 배타 덕에 위 slice 가드와 ★동시에 참일 수 없다 — 순서는 뜻이 없다. */
    if (_groupMode) {
      const picked = [..._selectedItems].filter((s) => s.g === _groupMode);
      if (picked.length === 1) {
        const active = document.activeElement;
        if (active && (active.isContentEditable || active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return;
        _clearSelection();
        _deleteScratchItemsWithHistory([picked[0]], { inGroupMode: true });
        return;
      }
    }
    if (_selectedItems.size === 0) return;
    const active = document.activeElement;
    if (active && (active.isContentEditable || active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return;
    const toRemove = [..._selectedItems];
    _clearSelection();
    _deleteScratchItemsWithHistory(toRemove);
  });

  /* ── ⌘C / ⌘X 가 함께 쓰는 «복사 본체» 한 벌 ──────────────────────────────────────────
   * ★2026-10-06 현빈 「스크래치패드 잘라내기가 안되는 문제」로 ⌘X 를 더하면서 뽑았다.
   *   잘라내기 = «복사» ＋ «삭제»인데, 복사를 베껴 두면 둘이 조용히 갈린다.
   * ★돌려주는 값이 ★참일 때만 지워도 된다 — 옛 ⌘C 는 실패를 토스트로만 알리고 삼켰다.
   *   잘라내기에서 그러면 ★클립보드는 비었는데 원본은 사라진다(데이터 손실).
   * OS 클립보드는 한 번에 이미지 1장만 받으므로 N장 선택해도 첫 장만 담긴다. */
  async function _copySelectedToClipboard(items, { verb = '복사' } = {}) {
    try {
      // goya-asset://·webp 등 nativeImage가 못 읽는 src를 PNG data URL로 정규화
      const srcForCopy = await _srcToPngDataUrl(items[0].src);
      // Electron 환경: 메인 프로세스 nativeImage 경유 (navigator.clipboard 권한 우회)
      if (window.electronAPI?.clipboardWriteImage) {
        const res = await window.electronAPI.clipboardWriteImage(srcForCopy);
        if (!res?.ok) throw new Error(res?.error || 'clipboard write failed');
      } else {
        const blob = await _dataUrlToPngBlob(srcForCopy);
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      }
      // 외부 클립보드(이미지) 복사 timestamp — Cmd+V 시 내부 클립보드와 우선순위 비교용
      window._scratchClipboardTime = Date.now();
      // 복사 아이템의 표시 폭 메타 보존 — paste 시 원본 크기 복원용
      // (OS 클립보드는 첫 장만 담으므로 items[0] 기준. 자연 치수는 paste 시 동일 이미지 대조 가드)
      const copiedEl = items[0].el, copiedImg = copiedEl?.querySelector('img');
      window._scratchCopiedMeta = {
        w: copiedEl?.offsetWidth || items[0].w || 220,
        natW: copiedImg?.naturalWidth || 0,
        natH: copiedImg?.naturalHeight || 0,
        time: window._scratchClipboardTime
      };
      return true;
    } catch (err) {
      console.error(`[ScratchPad] ${verb} failed:`, err);
      window.showToast?.(`❌ 이미지 ${verb} 실패: ` + err.message);
      return false;
    }
  }

  /* ⌘C·⌘X 가 같은 잣대를 쓴다 — 갈리면 한쪽만 먹는다. */
  const _scratchKeyGuardOk = () => {
    if (_selectedItems.size === 0) return false;
    const active = document.activeElement;
    if (active && (active.isContentEditable || active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return false;
    return true;
  };

  // Cmd/Ctrl+C → 선택된 스크래치 이미지 (첫 장)를 OS 클립보드에 복사
  // 사용 흐름: 스크래치 선택 → Cmd+C → AI 모달 프롬프트에서 Cmd+V로 첨부
  document.addEventListener('keydown', async e => {
    if ((e.key !== 'c' && e.key !== 'C') || !(e.metaKey || e.ctrlKey)) return;
    if (!_scratchKeyGuardOk()) return;
    e.preventDefault();
    const items = [..._selectedItems];
    if (!await _copySelectedToClipboard(items)) return;
    if (items.length === 1) window.showToast?.('📋 이미지 복사됨 — 모달 프롬프트에 ⌘V');
    else window.showToast?.(`📋 첫 장 복사됨 (선택 ${items.length}장 / OS 한계로 1장씩만)`);
  });

  /* ── ★⌘X 잘라내기 (2026-10-06 현빈 「스크래치패드 잘라내기가 안되는 문제」) ────────────────
   * ★무엇이 「안 된다」였나 — 네 갈래로 갈라 실측했다(핀 e7444dd3, 실앱 CDP):
   *   ㉠ 안 닿나?       닿는다 — document 캡처단계에서 ⌘X keydown 1회 수신
   *   ㉡ 안 불리나?     ★스크래치의 잘라내기가 «없었다». js/ 전수에서 key==='x' 를 처리하는 자리는
   *                     editor.js 의 ⌘⇧X(취소선)·⌘X(캔버스 잘라내기) 둘뿐이고 이 파일엔 0건이었다.
   *   ㉢ 틀린 갈래?     ★그렇다 — editor.js 의 «캔버스» 잘라내기가 받아 preventDefault 했고,
   *                     캔버스 선택이 비어 있어 아무것도 안 했다(아이템 1 → 1, 토스트 0).
   *   ㉣ 결과가 틀리나? 아니다 — 아무 결과도 안 났다.
   *   ★두 번째 피해: 그 preventDefault 가 네이티브 `cut` 이벤트까지 막았다(실측 cutEvt 0) —
   *     addEventListener('cut') 으로 고치는 길은 ★애초에 막혀 있다. 그래서 keydown 체인에 둔다.
   * ★editor.js 쪽이 «먼저» 물어보고 양보한다(window.scratchCutSelected) — 선례는 바로 위
   *   그리드 줄 붙여넣기(`if (window.grdPasteLines?.()) return;`)와 같은 꼴이다.
   *   ⇒ 여기서는 keydown 을 또 듣지 않는다. 두 군데서 들으면 ⌘X 한 번에 두 번 돈다. */
  window.scratchCutSelected = function scratchCutSelected() {
    if (!_scratchKeyGuardOk()) return false;          // 내 일이 아니다 — 캔버스 잘라내기가 종전대로 돈다
    const items = [..._selectedItems];
    /* ★참을 «먼저» 돌려줘야 editor.js 가 양보한다 — 복사는 비동기(클립보드 IPC)라 기다릴 수 없다.
       ⛔그래서 «지우기»는 복사가 끝난 뒤에만 한다. 복사가 실패하면 아이템은 ★그대로 남는다
         (클립보드는 비었는데 원본이 사라지는 것이 이 기능의 가장 나쁜 실패다). */
    (async () => {
      if (!await _copySelectedToClipboard(items, { verb: '잘라내기' })) return;
      /* ★★«클립보드에 담긴 것»만 지운다 — OS 클립보드는 이미지 한 장뿐이라 N장을 골라도 첫 장만 담긴다.
         ⛔N장을 다 지우면 나머지 N-1 은 ★어디에도 사본이 없다(⌘Z 로만 돌아온다 — 한 번 붙여넣고
           작업을 이어가면 영영 사라진다). 「잘라내기」는 «옮기기»지 «지우기»가 아니다.
         ★Delete 는 종전대로 N장을 다 지운다 — 그건 사본을 약속하지 않는 동작이라 갈래가 다르다. */
      const cut = [items[0]];
      _clearSelection();
      _deleteScratchItemsWithHistory(cut);            // ⌘Z 로 되살아난다(삭제와 같은 길)
      /* ★단축키는 ⌘ 로 적는다 — 레포 센서스 2026-10-06: 사용자에게 보이는 자리 ⌘ 549 : Cmd+ 36(토스트만 보면 5:2).
         ★N장 알림은 «우리 말»(OS 클립보드)을 빼고 ★사용자가 아는 말로만 — 지디 2026-10-06. */
      window.showToast?.(items.length === 1 ? '✂️ 잘라냄 — ⌘V 로 붙여넣기'
                                            : `✂️ 첫 장만 잘라냈습니다 — 나머지 ${items.length - 1}장은 그대로입니다`);
    })();
    return true;
  };

  /* ── ★⌘[ / ⌘] 레이어 순서 (1020t2a2) — 몸은 모듈 최상위 _scratchLayerNext · _applyScratchOrder(그 머리 주석 참고).
   * ★여기 두는 까닭 = ⌘C·⌘X 와 «같은 잣대»(_scratchKeyGuardOk — 이 함수 안 지역)를 쓰려고. 갈리면 한쪽만 먹는다.
   * ★editor.js 의 ⌘[ / ⌘] 갈래가 «먼저» 물어보고, 참이면 moveSelectedBlocks 로 안 간다(⌘X scratchCutSelected 와 같은 꼴).
   *   ⇒ 여기서는 keydown 을 또 듣지 않는다. 끝이라 안 움직여도 키는 가져간다(true · 히스토리 0 — ㈎ 의 «맨 끝» 규칙). */
  window.scratchLayerOrder = function scratchLayerOrder(direction, toEnd = false) {
    if (!_scratchKeyGuardOk()) return false;          // 내 일이 아니다 — 캔버스 갈래가 종전대로 돈다
    if (!SCRATCH_LAYER_SCRATCH_FIRST && document.querySelector('#canvas .selected')) return false;   // ⑶
    const before = _scratchLayerOrderNow().map(s => s.id);                                          // ⑷
    const picked = [..._selectedItems].map(s => s.id);
    const next = _scratchLayerNext(before, picked, direction, toEnd);   // ⑴ ⇧ = 끝까지 — 캔버스와 같다(IAL-02 맞춤)
    if (!next) return true;
    _applyScratchOrder(next);
    try {
      window.pushHistory?.((toEnd ? SCRATCH_LAYER_HISTORY_NAME_END : SCRATCH_LAYER_HISTORY_NAME)[direction], {                                            // ⑵
        onUndo: () => _applyScratchOrder(before),
        onRedo: () => _applyScratchOrder(next),
      });
    } catch (_) {}
    return true;
  };

  /* ── C1(현빈 2026-10-01): 에셋을 «섹션 밖»(스크래치 바닥)에 놓으면 스크래치패드로 «이동» ─────────────
     · 우클릭 「스크래치로 보내기」는 «복사»(블럭이 남는다). 이건 «이동» — 블럭은 섹션에서 빠지고 스크래치로 돌아간다.
     · ★이미지 효과(크롭·맞춤·회전·모서리·오버레이·그레인·색보정·GIF)를 항목에 fx 로 담아 간다
       (image-handling.js captureAssetFx). 다시 캔버스로 끌어 넣으면 setAssetImageWithFx 가 효과째 되얹는다.
     · 알아보는 법: 끄는 쪽(block-drag.js dragstart)이 'application/x-goditor-asset-block' 타입을 싣는다.
       섹션 «안»이면 손대지 않는다(섹션의 기존 드롭이 받는다).
     · ⌘Z 한 번 = 이동 한 번 — 캔버스는 push-after 스냅샷, 스크래치 쪽은 sideEffects 로 짝(「스크래치 삭제」와 같은 꼴). */
  const ASSET_DRAG_TYPE = 'application/x-goditor-asset-block';
  const _onScratchFloor = (t) => !!t?.closest?.('#canvas-wrap') && !t.closest('.section-block');
  wrap.addEventListener('dragover', e => {
    if (!e.dataTransfer.types.includes(ASSET_DRAG_TYPE) || !_onScratchFloor(e.target)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    wrap.classList.add('scratch-drag-over');
  });
  wrap.addEventListener('drop', e => {
    if (!e.dataTransfer.types.includes(ASSET_DRAG_TYPE)) return;
    wrap.classList.remove('scratch-drag-over');
    if (!_onScratchFloor(e.target)) return;
    const ab = document.getElementById(e.dataTransfer.getData(ASSET_DRAG_TYPE) || '');
    if (!ab?.classList.contains('asset-block')) return;
    e.preventDefault(); e.stopPropagation();
    _moveAssetToScratch(ab, e.clientX, e.clientY);
  });

  wrap.addEventListener('dragover', e => {
    if (e.target.closest('#canvas-scaler')) return;
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    wrap.classList.add('scratch-drag-over');
  });

  wrap.addEventListener('dragleave', e => {
    if (!wrap.contains(e.relatedTarget)) wrap.classList.remove('scratch-drag-over');
  });

  wrap.addEventListener('drop', e => {
    wrap.classList.remove('scratch-drag-over');
    if (e.target.closest('#canvas-scaler')) return;
    const files = [...(e.dataTransfer.files || [])].filter(f => f.type.startsWith('image/'));
    if (!files.length) return;
    e.preventDefault(); e.stopPropagation();

    const scalerEl = document.getElementById('canvas-scaler');
    const scale     = _getScale();
    const scalerRect = scalerEl.getBoundingClientRect();
    const baseX = (e.clientX - scalerRect.left) / scale;
    const baseY = (e.clientY - scalerRect.top)  / scale;

    files.forEach((file, i) => {
      if (file.size > 20 * 1024 * 1024) { window.showToast?.('⚠️ 스크래치패드: 20MB 이하 이미지만 지원합니다.'); return; }
      const reader = new FileReader();
      reader.onload = ev => {
        _createItem(ev.target.result, baseX + i * 24, baseY + i * 24);
        _saveScratch();
      };
      reader.readAsDataURL(file);
    });
  });

  document.addEventListener('paste', e => {
    const active = document.activeElement;
    if (active && (active.isContentEditable || active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return;

    const items = [...(e.clipboardData?.items || [])].filter(it => it.type.startsWith('image/'));
    if (!items.length) return;

    // 고디터 안 복사(섹션·블럭)가 «OS 클립보드 기준으로» 최신이면 양보 — editor 의 ⌘V 가 붙인다.
    //   판정은 editor.js clipboardPrefersInternal 한 곳(OS 클립보드 글자 대조, 못 쓰면 옛 시각 비교).
    const prefersInternal = window.clipboardPrefersInternal
      ? window.clipboardPrefersInternal(e)
      : (window._internalClipboardTime || 0) > (window._scratchClipboardTime || 0);
    if (prefersInternal) return;

    e.preventDefault();
    // editor.js의 Cmd+V 섹션 paste 핸들러 중복 차단 플래그
    window._scratchJustHandledPaste = true;
    setTimeout(() => { window._scratchJustHandledPaste = false; }, 100);

    const scalerEl  = document.getElementById('canvas-scaler');
    const scale     = _getScale();
    const scalerRect = scalerEl.getBoundingClientRect();
    const wrapRect   = wrap.getBoundingClientRect();
    const cx = (wrapRect.left + wrapRect.width  / 2 - scalerRect.left) / scale;
    const cy = (wrapRect.top  + wrapRect.height / 2 - scalerRect.top)  / scale;

    items.forEach((item, i) => {
      const file = item.getAsFile();
      if (!file || file.size > 20 * 1024 * 1024) { if (file) window.showToast?.('⚠️ 스크래치패드: 20MB 이하 이미지만 지원합니다.'); return; }
      const reader = new FileReader();
      reader.onload = ev => {
        const dataUrl = ev.target.result;
        // 스크래치 Cmd+C로 복사한 이미지면 원본 표시 폭 복원 (자연 치수 대조 가드 —
        // 외부 앱에서 복사한 이미지는 치수 불일치로 걸러져 기본 220px 유지)
        const meta = window._scratchCopiedMeta;
        const probe = new Image();
        probe.onload = () => {
          let w = 220;
          if (meta && meta.time === (window._scratchClipboardTime || 0)
              && probe.naturalWidth === meta.natW && probe.naturalHeight === meta.natH) w = meta.w;
          _createItem(dataUrl, cx - w / 2 + i * 24, cy - 60 + i * 24, w);
          _saveScratch();
        };
        probe.onerror = () => {
          _createItem(dataUrl, cx - 110 + i * 24, cy - 60 + i * 24);
          _saveScratch();
        };
        probe.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  });
}

async function switchScratch(newProjectId, pageId) {
  await _saveScratch();
  await _loadScratch(newProjectId, pageId);
}

let _scratchPageSwitching = 0;   // ★리뷰 2: 페이지 전환 중 표식 — clearScratchPad 가 «어느 페이지인지 모를 때» 거절하는 근거
async function switchScratchPage(newPageId, { quiet = false } = {}) {
  _scratchPageSwitching++;
  try {
    await _saveScratch({ quiet });
    await _loadScratch(_currentProjectId, newPageId);
  } finally { _scratchPageSwitching--; }
}


/* ── 스크래치 «놓을 자리» 계산 — 단일 진실소스 ─────────────────────────────────
 * ★왜 함수로 뺐나(2026-08-30): 이 계산이 loadScratchpadFolder 안에 «인라인»으로만 있었는데,
 *   MCP put_image 도 «같은 자리 규칙»을 써야 한다. 복사해두면 나중에 갈린다.
 *   ⇒ 두 곳이 이 함수 «하나»를 쓴다.
 *
 * ⚠️앱의 다른 이미지 투입 경로는 «각자 다른 규칙»을 쓴다. 여기로 합치지 마라(의도가 다르다):
 *     에셋 드래그드롭  마우스 좌표 · 폭 220      (사람이 놓은 자리에 놓는 게 맞다)
 *     블록에서 보내기  고정 (40,40) · 폭 400
 *     AI 이미지갤러리  고정 (0,0)  · 폭 200      ⚠️(0,0)은 캔버스 위다 — 별건 백로그
 *
 * ★START_X 하한의 유래: 스크래치 아이템만 보고 maxRight+GAP 로 잡으면, 아이템이 캔버스
 *   왼쪽(음수 x)에 있을 때 새 컬럼이 캔버스(x0~860) 위로 얹혀 섹션과 겹쳤다
 *   (현빈 보고: sp_ot4tk9 가 x=-945). 캔버스 우측 클리어를 «항상» 지킨다.
 *
 * newColumn:true  — 기존 전부의 오른쪽에 «새 컬럼»을 연다(폴더 일괄 불러오기: 배치마다 새 컬럼)
 * newColumn:false — «현재 가장 오른쪽 컬럼»의 맨 아래에 이어 붙인다(MCP: 한 장씩 들어와도 세로로 쌓기)
 * ⚠️「컬럼이 꽉 참」 개념은 «원래 없다» — 기존 코드에 상한이 없어 무한히 세로로 쌓는다.
 *   새 상한을 여기서 만들지 않는다(지디 지시).
 */
const SCRATCH_PLACE = { START_X: 960, WIDTH: 860, GAP_X: 100, GAP_Y: 100 };

window._scratchNextSlot = ({ newColumn = false } = {}) => {
  const { START_X, GAP_X, GAP_Y } = SCRATCH_PLACE;
  if (!_scratchItems.length) return { x: START_X, y: 0 };

  let maxRight = 0;
  for (const s of _scratchItems) {
    const w = s.el?.offsetWidth || s.w || 0;
    const right = (s.x || 0) + w;
    if (right > maxRight) maxRight = right;
  }
  if (newColumn) return { x: Math.max(START_X, maxRight + GAP_X), y: 0 };

  // 이어 붙이기 — «가장 오른쪽 컬럼»을 찾아 그 아래로.
  //   컬럼 판정: 그 컬럼의 x 와 «같은 x»를 가진 아이템들(일괄 투입은 x 가 동일하다).
  let colX = null, best = -Infinity;
  for (const s of _scratchItems) {
    const x = s.x || 0;
    if (x > best) { best = x; colX = x; }
  }
  if (colX === null || colX < START_X) return { x: Math.max(START_X, maxRight + GAP_X), y: 0 };
  let bottom = 0;
  for (const s of _scratchItems) {
    if ((s.x || 0) !== colX) continue;
    const h = s.el?.offsetHeight || s.h || 0;
    const b = (s.y || 0) + h;
    if (b > bottom) bottom = b;
  }
  return { x: colX, y: bottom + GAP_Y };
};


/* ── MCP put_image 전용 투입구 ─────────────────────────────────────────────────
 * ★왜 별도 함수인가: _scratchAddAndSave 는 «조용히 실패»할 수 있다.
 *   _getScratchKey 가 projectId 없으면 null 을 돌려주고 저장이 «스킵»되는데,
 *   _scratchAddAndSave 는 그래도 resolve 한다 ⇒ 「성공을 돌려주고 실제론 아무 데도 안 남는다».
 *   ★「성공 반환 = 실제로 됐음」이 아니다. 그래서 여기서 «앞뒤로» 막는다:
 *     ⑴ 앞: 프로젝트 열림을 «먼저» 확인하고, 없으면 명확한 오류로 거절
 *     ⑵ 뒤: 저장한 뒤 «되읽어» 실제로 있는지 확인. 없으면 성공을 돌려주지 않는다
 * 위치는 _scratchNextSlot({newColumn:false}) — 폴더 불러오기와 «같은 컬럼 규칙»으로 세로로 쌓는다.
 */
window._scratchAddForMcp = async (src, { width } = {}) => {
  if (!_currentProjectId) {
    return { ok: false, code: 'NO_PROJECT',
             message: '프로젝트가 열려 있지 않습니다. 프로젝트를 먼저 열어 주세요. (스크래치는 프로젝트+페이지에 묶입니다)' };
  }
  if (typeof src !== 'string' || !src) {
    return { ok: false, code: 'BAD_SRC', message: 'src must be a non-empty string' };
  }
  const W = width || SCRATCH_PLACE.WIDTH;
  const { x, y } = window._scratchNextSlot({ newColumn: false });
  const before = _scratchItems.length;
  try {
    await window._scratchAddAndSave(src, x, y, W);
  } catch (e) {
    return { ok: false, code: 'ADD_FAILED', message: String(e && e.message || e) };
  }
  // ⑵ ★되읽기 — 실제로 남았는지 확인한다. 방금 것은 «마지막» 아이템이다.
  const added = _scratchItems.length - before;
  const last = _scratchItems[_scratchItems.length - 1];
  if (added !== 1 || !last || !last.id) {
    return { ok: false, code: 'NOT_PERSISTED', message: '스크래치에 실제로 들어가지 않았습니다(되읽기 실패).' };
  }
  const check = window._scratchGetItemById(last.id);
  if (!check || check.src !== src) {
    return { ok: false, code: 'NOT_PERSISTED', message: '스크래치 되읽기 불일치 — 저장이 반영되지 않았습니다.' };
  }
  return { ok: true, scratchId: last.id, x, y, width: W };
};

/* 폴더 일괄 불러오기 — 파일들을 «폴더 단위»로 묶는다. 순수 함수.
 * ★왜 필요했나(현빈 2026-10-06 「여러폴더를 넣을 시, 한줄로 들어가는데, 폴더단위로, 칼럼나눠서」):
 *   옛 판은 `f.name`(basename)만으로 정렬해 «한 컬럼»에 전부 쌓았다 — 하위폴더가 여럿이면
 *   같은 이름(img1.png)끼리 뭉쳐 ★폴더가 교대로 섞였다(실측 2026-10-06: 하위폴더 3개 → 컬럼 1개,
 *   쌓인 순서 사용샷·모델컷·디테일·사용샷·…). 막는 벽은 없었다 — `File.webkitRelativePath` 가
 *   폴더 경로를 그냥 주는데(실측: "reffolders/01_모델컷/img1.png") ★레포 어디서도 안 읽고 있었다.
 * ★폴더 단위 = «최하위 폴더»(경로의 마지막 디렉터리). 2단 이상 중첩도 사람이 보는 「그 폴더」로 묶인다.
 * ⚠️`webkitRelativePath` 는 폴더가 아닌 투입(드래그드롭·단일 파일 선택)에선 '' 이다 ⇒ 전부 한 묶음 =
 *   옛 동작(컬럼 1개) 그대로. 그 길의 수를 바꾸지 않는다.
 * ★묶음 순서 = 폴더 경로 오름차순, 묶음 «안»은 파일명 오름차순(numeric) — 비교기는 옛 것을 그대로 쓴다. */
function _groupImagesByFolder(images) {
  const cmp = (a, b) => String(a).localeCompare(String(b), undefined, { numeric: true });
  const byDir = new Map();
  for (const f of images) {
    const rel = f.webkitRelativePath || '';
    const dir = rel.includes('/') ? rel.slice(0, rel.lastIndexOf('/')) : '';
    if (!byDir.has(dir)) byDir.set(dir, []);
    byDir.get(dir).push(f);
  }
  return [...byDir.keys()].sort(cmp)
    .map(dir => ({ dir, files: byDir.get(dir).slice().sort((a, b) => cmp(a.name, b.name)) }));
}

// Port 드롭다운 → 폴더 일괄 불러오기 (goditor-images_to_scratchpad 스킬 UI판)
// 좌표 정책: ★폴더 하나 = 세로 컬럼 하나. 첫 컬럼은 x=960부터, 다음 폴더는 기존 max X 옆 컬럼(+GAP_X)에 새 컬럼
async function loadScratchpadFolder(event) {
  const files = [...(event.target.files || [])];
  event.target.value = ''; // 같은 폴더 재선택 가능하도록 즉시 리셋
  if (!files.length) return;

  const images = files
    .filter(f => /^image\//.test(f.type) || /\.(png|jpg|jpeg|gif|webp)$/i.test(f.name));
  if (!images.length) { window.showToast?.('⚠️ 이미지 파일을 찾지 못했습니다'); return; }

  const groups = _groupImagesByFolder(images);
  const WIDTH = SCRATCH_PLACE.WIDTH, GAP_Y = SCRATCH_PLACE.GAP_Y;

  let added = 0, cols = 0;
  window.showToast?.(groups.length > 1
    ? `📥 ${groups.length}폴더 ${images.length}개 불러오는 중...`
    : `📥 ${images.length}개 불러오는 중...`);

  for (const group of groups) {
    /* ★컬럼은 «폴더마다» 연다 — 옛 판은 이 호출이 루프 «밖»에 한 번뿐이었다.
       ⛔여기서 x 를 직접 계산하지 마라: 자리 규칙의 단일 진실소스는 _scratchNextSlot 이다
       (START_X 하한·GAP_X·「컬럼 상한은 원래 없다」가 전부 그 함수 위 주석에 있다). */
    const { x: startX, y: startY } = window._scratchNextSlot({ newColumn: true });
    let curY = startY, inThisCol = 0;

    for (const file of group.files) {
      const dataUrl = await new Promise(res => {
        const r = new FileReader();
        r.onload = e => res(e.target.result);
        r.onerror = () => res(null);
        r.readAsDataURL(file);
      });
      if (!dataUrl) continue;
      const nat = await new Promise(res => {
        const img = new Image();
        img.onload = () => res({ w: img.naturalWidth, h: img.naturalHeight });
        img.onerror = () => res({ w: WIDTH, h: WIDTH });
        img.src = dataUrl;
      });
      const displayH = nat.w > 0 ? Math.round((nat.h / nat.w) * WIDTH) : WIDTH;
      await window._scratchAddAndSave(dataUrl, startX, curY, WIDTH);
      curY += displayH + GAP_Y;
      added++; inThisCol++;
    }
    if (inThisCol > 0) cols++;   // 한 장도 못 읽은 폴더는 컬럼으로 세지 않는다(「3컬럼」이 거짓이 되지 않게)
  }

  window.showToast?.(cols > 1
    ? `✅ 스크래치 ${cols}컬럼 ${added}개 추가 완료`
    : `✅ 스크래치 ${added}개 추가 완료`);
}

window.loadScratchpadFolder = loadScratchpadFolder;
window.initScratchPad    = initScratchPad;
window.switchScratch     = switchScratch;
window.switchScratchPage = switchScratchPage;
window.flushScratchForSwitch = flushScratchForSwitch;
window.clearScratchPad   = async () => {
  /* ★적대 리뷰(261110): 로드가 도는 중에 비우면 늦은 읽기가 옛 장을 다시 그려 «화면엔 있는데 저장엔 없음»이 됐다(다시 열면 사라짐).
     ⇒ 도는 로드를 먼저 «기다린다»(버리지 않는다 — 리뷰 2) · 그 뒤 화면 = 저장 = [] */
  /* ★리뷰 3 #1: 부른 때의 컨텍스트를 잡아 두고, 로드가 «끝날 때까지» 기다린다(기다리는 사이 다음 로드가 이어 붙으면 그것도) —
     프로젝트 전환(switchScratch·initScratchPad)은 페이지 전환 표식을 안 켜서, 기다린 뒤 컨텍스트가 바뀌었으면 거절한다. */
  const _ctx0 = _currentProjectId + '\u0000' + _currentPageId;
  await _scratchLoadP;
  // 리뷰 4 #3 — 로드가 표식을 못 세우고 끝난 길(던짐)이면 영영 돌지 않게 끊고 거절
  for (let i = 0; !_scratchLoaded; i++) { if (i >= 20) throw new Error('scratch: load did not finish — not cleared'); await _scratchLoadP; }
  if (_currentProjectId + '\u0000' + _currentPageId !== _ctx0) { console.warn('[scratch] clearScratchPad 거절 — 기다리는 사이 프로젝트/페이지가 바뀜'); throw new Error('scratch: context changed while waiting — not cleared'); }
  /* ★리뷰 2: 페이지 바꾸는 중(스크래치는 새 페이지로 넘어갔는데 캔버스 state 는 아직 옛 페이지)이면 «어느 페이지를 비우라는지» 모른다 —
     아직 안 보인 새 페이지를 지우거나 떠난 페이지를 지우는 대신 거절(아무것도 안 지움 · 부른 쪽이 다시 부르면 됨).
     표식 = switchScratchPage 안에서만 켜지는 _scratchPageSwitching(캔버스 state 와 견주지 않는다 — 하니스·MCP 문맥에선 둘이 늘 같지 않다). */
  /* ★리뷰 3 #2: 거절은 «던진다» — false/undefined 를 돌려주면 스킬(goditor-images_to_scratchpad)이 성공으로 보고 넣어 중복·키 없는 곳에 넣어 잃음 */
  if (_scratchPageSwitching) { console.warn('[scratch] clearScratchPad 거절 — 페이지 전환 중(어느 페이지를 비울지 모름)'); throw new Error('scratch: page switch in progress — not cleared'); }
  const key = _getScratchKey(_currentProjectId, _currentPageId);
  if (!key) throw new Error('scratch: no project/page context — not cleared');   // 리뷰 3 #2 — 화면만 비우고 «됨»처럼 굴지 않는다
  _clearSelection();
  _scratchItems.forEach(s => s.el.remove());
  _scratchItems = [];
  const db = await _openDB();
  const tx = db.transaction(SCRATCH_STORE, 'readwrite');
  /* 키를 지우지 않고 [] 를 쓴다 — 키 없음은 «아직 모름»(외부화가 매니페스트를 보존 · 로드가 매니페스트로 되채움), [] 는 «사람이 비움»이다.
     지우면 저장 뒤에도 디스크 매니페스트가 옛 장을 들고 있어 다시 열 때 · 다른 맥에서 돌아왔다(SCRATCH-CLEARED-MANIFEST-STAYS-01). */
  tx.objectStore(SCRATCH_STORE).put([], key);
  await _txDone(tx).catch(e => { _warnScratchWriteFailed(e); throw e; });
  _fbWins.del(key); if (_mergedKey === key) _mergedKey = null;   // 리뷰 4 #3 — 사람이 보이는 것을 비웠다 = 매니페스트를 다시 합치지 않는다(비운 장이 돌아오지 않게)
  _unsavedFlush.delete(key);   // 떠날 때 못 쓴 옛 판이 다음 열기에 비운 장을 되살리지 않게(리뷰 2)
  if (_getScratchKey(_currentProjectId, _currentPageId) === key) _loadFailed = false;   // 비움이 써졌다 = 이 키는 이제 아는 상태 — 그사이 다른 컨텍스트로 갔으면 그쪽 표식은 안 건드림(리뷰 3 #3)
  window.triggerAutoSave?.();   // J214 와 같은 까닭 — 비운 것을 매니페스트에 싣는다
};

// CDP 스킬용 헬퍼 — 이미지를 추가하고 IndexedDB에 즉시 저장
// ⚠️ Promise를 반환함 — 호출 시 반드시 await 사용: await window._scratchAddAndSave(...)
// id(선택): 삭제 undo 등 '복원' 경로에서 원본 id 유지용 (Codex 리뷰 — id가 바뀌면
//           이동/리사이즈 history의 지오메트리 스냅샷이 아이템을 못 찾아 undo 체인이 끊김)
/* ★A1 — 선택상자의 캔버스 대상: 섹션 + 섹션 안 «최상위» 블럭 + 섹션에 떠 있는 블럭.
   el = 고를 것(toggleBlockSelect 가 받는 것) · box = 잴 상자(글자는 래퍼가 보이는 상자다). 갭은 뺀다(보이지 않는 여백).
   숨은 것(숨은 시안 = display:none 포함)은 «렌더 면적 0» 으로 시작 캐시에서 거른다 — 숨김 술어를 베끼지 않는다
   (⛔variant-ship-leak V4: 술어를 아는 파일 명부는 «배송·표시» 셋뿐이어야 한다).
   ⚠️합쳐 넣은 상자(.section-merged-part) «안»의 블럭은 이번 판에선 대상이 아니다(상자째 섹션의 몸이라 — 보고에 적음). */
function _marqueeCanvasTargets() {
  const out = [];
  const live = (el) => !!el && el.isConnected !== false;
  document.querySelectorAll('#canvas > .section-block').forEach(sec => {
    if (!live(sec)) return;
    out.push({ kind: 'section', el: sec, sec, box: sec });
    const add = (el, box) => { if (el && live(el) && !el.classList.contains('gap-block')) out.push({ kind: 'block', el, sec, box: box || el }); };
    const inner = sec.querySelector(':scope > .section-inner');
    [...(inner?.children || [])].forEach(ch => {
      if (ch.classList.contains('row')) {
        ch.querySelectorAll(':scope > *, :scope > .col > *').forEach(b => { if (window.hasPanelForBlock?.(b)) add(b); });
      } else if (ch.matches?.('.frame-block[data-text-frame="true"]')) add(ch.querySelector(':scope > .text-block'), ch);
      else if (ch.classList.contains('frame-block') || window.hasPanelForBlock?.(ch)) add(ch);
    });
    [...sec.children].forEach(ch => {      // 섹션에 떠 있는 것 — 단위 판정은 js/overlay-unit.js 한 벌(248 · «서로 맞춤» 과 같은 명부)
      if (overlayUnitOf(ch) !== ch) return;
      if (ch.matches?.('[data-text-frame="true"]')) add(ch.querySelector(':scope > .text-block'), ch);
      else add(ch);
    });
  });
  return out;
}

/* C1 — 에셋 블럭을 스크래치로 «이동»(위 drop 이 부른다). 성공하면 새 항목, 아니면 null. */
function _moveAssetToScratch(ab, clientX, clientY) {
  if (ab.dataset.assetType === 'video-pending') { window.showToast?.('⚠️ 영상 확정 전 에셋은 옮길 수 없어요'); return null; }
  const src = ab.dataset.imgSrc || ab.querySelector('.asset-img')?.getAttribute('src');
  if (!src) { window.showToast?.('⚠️ 이미지가 없는 에셋은 스크래치로 옮길 수 없어요'); return null; }
  const fx = window.captureAssetFx?.(ab) || undefined;
  const scalerEl = document.getElementById('canvas-scaler');
  if (!scalerEl) return null;
  const scale = _getScale();
  const r = scalerEl.getBoundingClientRect();
  /* 폭은 우클릭 「스크래치로 보내기」(block-factory.js — 400)와 같은 상한. 에셋 폭(전폭 860)을 그대로 쓰면 스크래치 항목이
     캔버스를 덮어 다시 집기 어렵다(실측: 되살린 항목 가운데를 누르면 섹션이 눌렸다). 두 길이 다른 크기를 내지 않게 맞춘다. */
  const w = Math.min(400, Math.round(ab.offsetWidth) || 220);
  const x = Math.round((clientX - r.left) / scale - w / 2);
  const y = Math.round((clientY - r.top) / scale - 20);
  const item = _createItem(src, x, y, w, undefined, undefined, undefined, fx);
  if (!item) return null;
  // 캔버스에서 뺀다 — 그 블럭만 든 row 면 row 째(빈 row 를 남기지 않는다)
  const row = ab.closest('.row');
  const unit = (row && [...row.querySelectorAll('*')].filter(el => window.hasPanelForBlock?.(el)).length === 1) ? row : ab;
  /* ★E80 — 이 갈래는 «끝 표본만» 찍었다(아래 pushHistory). 에셋 위 오버레이 글자 편집은 끝 표본을 안 쌓아, 그 편집 뒤 이리 옮기고 ⌘Z 하면
     에셋은 돌아오되 편집은 사라졌다(⌘⇧Z 로도 못 되찾음 · 2026-10-04 실측). 블록 삭제(editor.js)와 같은 꼴로 «삭제 전»을 먼저 찍는다. */
  window.ensureHistoryCheckpoint?.('삭제 전');
  unit.remove();
  _saveScratch();
  window.buildLayerPanel?.();
  window.triggerAutoSave?.();
  const id = item.id;
  try {
    window.pushHistory?.('에셋 → 스크래치로 이동', {
      onUndo: async () => { try { await window._scratchRemoveById?.(id); } catch (_) {} },
      onRedo: async () => { try { await window._scratchAddAndSaveFx?.(src, x, y, w, undefined, id, fx); } catch (_) {} },
    });
  } catch (_) {}
  window.showToast?.('📋 스크래치로 옮겼어요 — 이미지 효과도 같이 갑니다 (⌘Z 되돌리기)');
  return item;
}
window._moveAssetToScratch = _moveAssetToScratch;

/* C1 — 효과(fx)째 되살리는 저장 입구. ⛔_scratchAddAndSave(아래)는 «동결»이다(tests/unit/scratch-paste-dup T-U1-3b ·
   그 함수의 linkDy 누락은 별건 BL-SPL-01). 그래서 인자를 늘리지 않고 이 입구를 따로 둔다 — fx 를 실어야 하는 복원만 이걸 쓴다. */
window._scratchAddAndSaveFx = async (src, x, y, w, g, id, fx, ocr, linkDy) => {
  _createItem(src, x, y, w, id, g, linkDy, fx, ocr);
  await _saveScratch();
};

/* ★⒞ — 결과를 돌려준다: { ok:true, id } = 화면 + 저장소에 들어감 · { ok:false, reason, id } = 화면에만(프로젝트/페이지 없음 · 로드 중이라 저장 안 됨 · 그림 자리 없음).
   쓰기 실패는 예전처럼 던진다. 부르는 쪽(스킬)이 이 값을 읽어 «저장 완료»를 거짓으로 말하지 않게. */
window._scratchAddAndSave = async (src, x, y, w, g, id) => {
  const it = _createItem(src, x, y, w, id, g);
  const key = _getScratchKey(_currentProjectId, _currentPageId);
  const loaded = _scratchLoaded;
  await _saveScratch();
  if (!it) return { ok: false, reason: 'no-scaler', id: null };
  if (!key) return { ok: false, reason: 'no-context', id: it.id };
  if (!loaded) return { ok: false, reason: 'loading', id: it.id };
  if (_db?._isFallback) return { ok: false, reason: 'memory-only', id: it.id };   // 리뷰 1 #4 — 저장소를 못 열어 메모리에만(프로젝트 저장 때 파일로)   // 로드가 끝나면 «읽는 사이 들어온 장»으로 저장된다(addedDuringLoad) — 지금은 아직
  return { ok: true, id: it.id };
};

/* ── #16 「링크된 섹션을 붙여넣으면 스크래치도 같이 복제」 (scratchpad-link.js 가 부른다) ──
 *
 * ★왜 «동기»인가 — pasteClipboard 는 동기이고 «끝에서» pushHistory 로 캔버스 스냅샷을 찍는다.
 *   사본 생성이 async 면 그 스냅샷 시점에 새 scratchId 가 아직 없어 refLinks 에 쓸 수가 없다.
 *   영속화는 _scratchSaveSoon(디바운스)에 맡긴다 — 붙여넣기가 IndexedDB 왕복을 기다릴 이유가 없다
 *   (_applyFollow 도 같은 구조로 돈다).
 *
 * ★왜 «둘»인가 — redo 시점엔 원본 스크래치가 이미 지워졌을 수 있다. srcId 로는 못 되살린다.
 *   그래서 라이브 경로(_scratchDuplicateItem)와 복원 경로(_scratchRestoreItem)가 갈린다.
 *
 * ★반환값은 «뜻»을 갖는다(_scratchDeleteForMcp 의 {ok,code,message} 어휘를 빌린다) —
 *   NO_SOURCE(정상 갈래: 다른 페이지·이미 삭제·아직 로드 전)와 NO_SCALER(결함: 만들다 실패)는
 *   부르는 쪽 처분이 «같아도»(토큰 유지) 소리가 달라야 한다. null 하나로 뭉치면 그 구분이 죽는다.
 *
 * ⛔픽셀을 새로 만들지 않는다 — src 문자열을 «그대로» 공유한다. 재인코딩하면 해시가 달라져
 *   assets:saveCanvasImage 의 sha256 dedup(main.js)이 깨지고 디스크가 진짜로 2배가 된다.
 * ⛔g(그룹)는 안 베낀다 — 사본이 원본 그룹에 들어가면 그룹 리사이즈가 둘을 함께 움직이고
 *   _scratchUngroup 의 _severLinks 가 «둘의» 링크를 다 끊는다. 사본은 새 섹션에 딸린 독립 재료다.
 */
window._scratchDuplicateItem = (srcId, { dx = 0, dy = 0 } = {}) => {
  if (!srcId || typeof srcId !== 'string') return { ok: false, code: 'BAD_ARGS', message: 'srcId required' };
  const it = _scratchItems.find(s => s.id === srcId);
  if (!it) return { ok: false, code: 'NO_SOURCE', message: 'scratch item not found: ' + srcId };
  const src = it.src;
  const item = _createItem(src, (it.x || 0) + dx, (it.y || 0) + dy, it.w, undefined, undefined, it.linkDy);
  if (!item) return { ok: false, code: 'NO_SCALER', message: '#canvas-scaler not found — 사본 생성 실패' };
  try { window._scratchSaveSoon?.(); } catch (_) {}
  return { ok: true, item: { id: item.id, src: item.src, x: item.x, y: item.y, w: item.w, linkDy: item.linkDy } };
};

/* onRedo 전용 — 기록해 둔 레코드로 «id·linkDy 를 그대로» 되살린다.
 * ★새 id 를 뽑으면 안 된다 — redo 로 되돌아온 캔버스 스냅샷의 refLinks 토큰이 그 id 를 부른다.
 *   (_deleteScratchItemsWithHistory 가 같은 이유로 id 보존을 못 박아 뒀다.) */
window._scratchRestoreItem = (rec) => {
  if (!rec || typeof rec.id !== 'string') return { ok: false, code: 'BAD_ARGS', message: 'rec.id required' };
  if (_scratchItems.some(s => s.id === rec.id)) return { ok: true, code: 'ALREADY' };
  const item = _createItem(rec.src, rec.x, rec.y, rec.w, rec.id, undefined, rec.linkDy);
  if (!item) return { ok: false, code: 'NO_SCALER', message: '#canvas-scaler not found — 복원 실패' };
  try { window._scratchSaveSoon?.(); } catch (_) {}
  return { ok: true };
};

// AI fill 모달 등 외부에서 #sp_xxx ID로 src 조회용
window._scratchGetItemById = id => {
  const it = _scratchItems.find(s => s.id === id);
  return it ? { id: it.id, src: it.src } : null;
};

// ── #16 follow(연결된 참고이미지가 섹션을 따라 y 이동) 용 최소 접근자 ──
//   추종 «로직»은 scratchpad-link.js 소관. 여기선 모델 접근 + 디바운스 저장만 내준다.
//   ★프레임마다 _saveScratch()를 부르면 IndexedDB가 폭주 → 반드시 디바운스 경유.
window._scratchItemById = id => _scratchItems.find(s => s.id === id) || null;

// OCR(js/scratch-ocr.js) 용 — 뱃지 갱신 · 모델에 보낼 PNG/JPEG dataURL
function _ocrBadge(item) {
  const b = item?.el?.querySelector(':scope > .scratch-ocr-badge');
  if (!b) return;
  const n = Array.isArray(item.ocr) ? item.ocr.length : 0;
  b.textContent = '글 ' + n;
  b.style.display = n ? '' : 'none';
}
window._scratchOcrBadge = id => _ocrBadge(_scratchItems.find(s => s.id === id));
window._scratchPngDataUrlById = async id => {
  const it = _scratchItems.find(s => s.id === id);
  return it ? _srcToPngDataUrl(it.src) : null;
};

let _saveSoonTimer = null;
window._scratchSaveSoon = (delay = 400) => {
  if (_saveSoonTimer) clearTimeout(_saveSoonTimer);
  _saveSoonTimer = setTimeout(() => { _saveSoonTimer = null; try { _saveScratch(); } catch (_) {} }, delay);
};

// ── Phase 1(마켓 동기화): 프로젝트 전 페이지 스크래치 export/import ──
// export: 현재 페이지 미저장분 flush 후, pageIds를 진실소스로 전 페이지 IndexedDB 항목 수집.
//   반환 [{ pageId, items:[{src,x,y,w,id}] }] (빈 페이지 제외). pageIds 미지정 시 현재 페이지만.
window._scratchExportAll = async (projectId, pageIds, pagesSrc = window.state?.pages) => {   // pagesSrc = 표식 키 합침에 쓸 그 프로젝트의 pages(열린 프로젝트가 아닐 때 · 리뷰 3 #2)
  if (!projectId) return [];
  try { await _saveScratch(); } catch (_) {}   // 현재 페이지 in-memory분 영속화
  const db = await _openDB();
  const ids = Array.isArray(pageIds) && pageIds.length ? pageIds : (_currentPageId ? [_currentPageId] : []);
  const out = [];
  for (const pageId of ids) {
    const key = `scratch-pad-${projectId}-${pageId}`;
    const items = await new Promise((resolve) => {
      const tx = db.transaction(SCRATCH_STORE, 'readonly');
      const req = tx.objectStore(SCRATCH_STORE).get(key);
      req.onsuccess = e => resolve(e.target.result || []);
      req.onerror   = () => resolve([]);
    });
    /* 리뷰 2 #3 — 표식 키(지난 폴백 세션 편집이 매니페스트에만)는 로드와 같은 합침으로 내보낸다 */
    let outItems = items;
    if (!db._isFallback && _fbWins.has(key)) { const pg = Array.isArray(pagesSrc) ? pagesSrc.find(p => p && p.id === pageId) : null; if (pg && Array.isArray(pg.scratchpad)) outItems = _unionById(items, pg.scratchpad.map(m => _pickScratch(m))); }
    if (outItems && outItems.length) out.push({ pageId, items: outItems });
  }
  return out;
};

// import: pull로 받은 스크래치 블록을 newProjectId 키로 복원(페이지id 보존 — 키가 projectId로 네임스페이스라 충돌無).
window._scratchImportAll = async (newProjectId, scratchBlock, { keepLinkDy = false } = {}) => {
  if (!newProjectId || !Array.isArray(scratchBlock) || !scratchBlock.length) return 0;
  const db = await _openDB();
  let n = 0;
  {
    const tx = db.transaction(SCRATCH_STORE, 'readwrite');
    const store = tx.objectStore(SCRATCH_STORE);
    for (const { pageId, items } of scratchBlock) {
      if (!pageId || !Array.isArray(items) || !items.length) continue;
      // ⚠️받기는 linkDy 를 뺀다(옛 동작 그대로 — 가져온 새 프로젝트엔 그 섹션 연결이 없다는 판단으로 보인다, 까닭 기록 없음).
      //   머지본엔 연결이 있다 ⇒ keepLinkDy. 빼면 위 섹션 높이가 달라질 때 항목이 옛 y 에 남아 섹션을 안 따라간다(S3 market4 앱 값 -1000).
      const clean = items.map(it => _pickScratch(it, keepLinkDy ? [] : ['linkDy']));
      store.put(clean, `scratch-pad-${newProjectId}-${pageId}`);
      n++;
    }
    await _txDone(tx);
  }
  return n;
};

// ════════════════════════════════════════════════════════════════════════
// [#16-C] 스크래치패드 «일괄 숨기기» — 산만할 때 화면에서만 치운다
//
// ⛔데이터는 «절대» 안 건드린다. _scratchRemoveById / _scratchAddAndSave 호출 0.
//   IndexedDB(ScratchPadDB)도, 섹션의 data-ref-links(연결)도 그대로다.
//   하는 일은 body 클래스 토글 하나 → css/editor-canvas.css 의 display:none 한 줄.
//
// ★상태는 «세션 한정»이다(저장 안 함). 왜:
//   숨김은 「지금 이 순간 산만하다」는 일시적 요구지 프로젝트의 속성이 아니다.
//   저장해 두면 며칠 뒤 프로젝트를 연 사람이 «빈 캔버스»를 보고 「참고 이미지가 날아갔다」고
//   읽는다 — 실제로 데이터는 멀쩡한데도. 「없다」와 「안 보인다」를 사용자가 구분할 수 있는
//   유일한 보증이 「껐다 켜면 돌아온다」이므로, 껐다 켜면 «항상» 보이는 쪽을 택했다.
//   (원하면 나중에 settings 키 하나로 승격 가능하지만, 그건 별건 게이트다.)
//
// ★연결선(#16-B)은 여기서 «따로» 끄지 않는다 — 끄면 사용자의 환경설정 값을 덮어쓴다.
//   숨겨진 아이템의 rect 가 0×0 이라 scratchpad-link 의 «0×0 건너뛰기»가 알아서 감춘다.
//   즉시 반영을 위해 __spLinkRelayout 만 한 번 두드린다(rAF 루프가 없을 때 대비).
// ════════════════════════════════════════════════════════════════════════
let _scratchHiddenAll = false;

window.isScratchHiddenAll = () => _scratchHiddenAll;

window.toggleScratchHideAll = (force) => {
  const next = (force === undefined) ? !_scratchHiddenAll : !!force;
  _scratchHiddenAll = next;
  document.body.classList.toggle('scratch-hidden-all', next);
  _syncScratchHideAllLabel();
  // 연결선 즉시 재계산(허공 선 방지). 링크 0이면 rAF 루프가 안 도니 여기서 한 번 그린다.
  try { window.__spLinkRelayout?.(); } catch (_) {}
  // ⛔네이티브 alert 로 «폴백» 시키지 마라 — showToast 는 undefined 를 반환해서 그 폴백이 항상 터지고, 그 alert 이 렌더러를 얼린다.
  window.showToast?.(next
    ? '🙈 스크래치패드를 숨겼습니다 (데이터는 그대로)'
    : '👁 스크래치패드를 다시 표시합니다');
  return next;
};

// ════════════════════════════════════════════════════════════════════════
// ★U29 ㉡(2026-10-05 · 지디 A+C) — 칸에 넣은 줄이 스크래치 카드에 «가려지는» 일
//   ⓐ 까닭: 카드 층(z-index 100, 88498755 「섹션 위에 떠 보이도록」)은 «칸을 덮어도 된다»를 적지 않았다(그때 G9 없음).
//   ⓑ 왜 A 와 C «둘 다»인가: 칸은 넣으면 «카드 쪽으로 자란다» — 놓기 «전»엔 가려질지 모른다(실측 P4: 놓기 전 겹침 0 → 뒤 22px).
//      끄는 동안의 A 로는 못 막고, 놓은 «뒤»의 C 가 있어야 한다.
// ── A: 끄는 동안만 카드가 비킨다(css/editor-canvas.css body.scratch-yield-drag) ──
//   켬 = document dragstart(capture) — 끄는 것이 #canvas 안(스크래치 카드 자신 아님).
//   끔 = document dragend(capture) · window drop(capture) · document mousedown(capture, 안전망).
//   ★drop 으로도 걷는 까닭: G9 은 놓는 순간 끌던 단위를 DOM 에서 «뗀다»(prop-grid.js grdDropTextBlockOnCell) —
//     떨어진 노드의 dragend 는 document 까지 «안 올라온다». 그러면 카드가 영영 반투명으로 남는다(이 고침의 가장 큰 위험).
//     Esc·창 밖에 놓기·빗나간 놓기는 원본이 붙어 있어 dragend 로 걷힌다(음성대조 시험이 잰다).
const _SCRATCH_YIELD = 'scratch-yield-drag';
function _scratchYieldOff() { document.body.classList.remove(_SCRATCH_YIELD); }
document.addEventListener('dragstart', (e) => {
  const t = e.target;
  if (t && t.closest && t.closest('#canvas') && !t.closest('.scratch-item')) document.body.classList.add(_SCRATCH_YIELD);
}, true);
document.addEventListener('dragend', _scratchYieldOff, true);
window.addEventListener('drop', _scratchYieldOff, true);
document.addEventListener('mousedown', _scratchYieldOff, true);
// ── C: 놓은 «뒤» 정말 가렸을 때만 알린다 + 「참고 이미지 숨기기」(위 toggleScratchHideAll 그대로) ──
//   조건 = el rect ∩ «보이는» 카드 rect 넓이 > 0 ∧ el 중심의 맨 위 요소가 그 카드 안. 둘 다여야 «가렸다».
window.scratchCardsCovering = (el) => {
  if (!el || !el.getBoundingClientRect || _scratchHiddenAll) return [];
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return [];
  const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  const onTop = top && top.closest ? top.closest('.scratch-item') : null;
  if (!onTop) return [];
  return [...document.querySelectorAll('.scratch-item')].filter(c => {
    const q = c.getBoundingClientRect();
    const ov = Math.max(0, Math.min(r.right, q.right) - Math.max(r.left, q.left)) * Math.max(0, Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top));
    return ov > 0 && c === onTop;
  });
};
//   알림 꼴 = 공지 토스트(.settings-toast.notice-toast · 글 + 링크 단추 하나) 재사용 — 새 CSS 0.
window.showScratchCoverNotice = () => {
  document.querySelectorAll('.scratch-cover-notice').forEach(n => n.remove());
  const el = document.createElement('div');
  el.className = 'settings-toast notice-toast scratch-cover-notice';
  el.setAttribute('role', 'status');
  const txt = document.createElement('span');
  txt.className = 'notice-toast-text';
  txt.textContent = '넣은 줄이 참고 이미지(스크래치패드)에 가려졌습니다';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'notice-toast-link';
  btn.textContent = '참고 이미지 숨기기';
  el.appendChild(txt); el.appendChild(btn);
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  let done = false;
  const close = () => { if (done) return; done = true; clearTimeout(timer); el.classList.remove('show'); setTimeout(() => el.remove(), 220); };
  const timer = setTimeout(close, 6000);
  btn.addEventListener('click', () => { close(); window.toggleScratchHideAll?.(true); });
  return el;
};

// 메뉴 항목의 «라벨»이 현재 상태를 말하게 한다 — 누르기 전에 무슨 일이 날지 보여야 한다.
function _syncScratchHideAllLabel() {
  const el = document.getElementById('scratch-hide-all-label');
  if (el) el.textContent = _scratchHiddenAll ? '참고 이미지 다시 보기' : '참고 이미지 일괄 숨기기';
}

// ── 스크래치 그룹화 (Cmd+G — editor.js 단축키 분기) ──────
// 다중 선택된 스크래치들에 data-scratch-group만 박음 — 위치/크기는 보이는 그대로 불변.
// 같은 그룹은 시각적 묶음 (향후 함께 이동 등 확장 가능).
window._scratchHasSelection = () => _selectedItems.size >= 2;

/* NEW-현빈QA-SCRATCH-DBLCLICK-FIT-SECTION-WIDTH-01 — 장 폭 = 섹션 너비. 너비는 살아 있는 #canvas 폭(레이아웃 px · css #canvas width)에서 읽는다(860 을 또 적지 않는다).
   장은 폭만 가진다 ⇒ 높이는 그림 비율대로 따라온다 · 왼위(x·y) 그대로. 저장 = _saveScratch · ⌘Z 한 번 = 옛 폭(리사이즈 onUp 과 같은 표본 꼴). 이미 그 폭이면 아무것도 안 쌓는다. */
function _scratchFitSectionWidth(item) {
  const W = document.getElementById('canvas')?.offsetWidth || 0;
  if (!(W > 0) || !item || !item.el || item.w === W) return false;
  const before = _scratchGeomSnapshot([item]);
  item.w = W;
  item.el.style.width = W + 'px';
  _saveScratch();
  const after = _scratchGeomSnapshot([item]);
  try {
    window.pushHistory?.('스크래치 섹션 너비 맞춤', {
      onUndo: () => _applyScratchGeomSnapshot(before),
      onRedo: () => _applyScratchGeomSnapshot(after),
    });
  } catch (_) {}
  _syncBtnsFit(item.el);
  return true;
}

// 그룹/언그룹 undo·redo용 지오메트리 스냅샷 헬퍼 (Codex 리뷰 — Cmd+G가 history에 안 남던 버그)
// snap = [{id, x, y, w, g}] — id로 살아있는 아이템을 찾아 x/y/w/g + DOM 스타일 복원 후 저장
const _scratchGeomSnapshot = items => items.map(it => ({ id: it.id, x: it.x, y: it.y, w: it.w, g: it.g, linkDy: it.linkDy }));
function _applyScratchGeomSnapshot(snaps) {
  snaps.forEach(s => {
    const it = _scratchItems.find(i => i.id === s.id);
    if (!it) return; // 이후 삭제된 아이템은 스킵
    it.x = s.x; it.y = s.y; it.w = s.w;
    // #16 follow — 연결 오프셋도 스냅샷 단위로 복원. 안 하면 undo가 좌표만 되돌리고
    //   linkDy는 새 값으로 남아 «다음 섹션 이동»에 엉뚱한 위치로 튄다.
    if (s.linkDy === undefined) delete it.linkDy; else it.linkDy = s.linkDy;
    if (s.g === undefined) { delete it.g; if (it.el) delete it.el.dataset.scratchGroup; }
    else { it.g = s.g; if (it.el) it.el.dataset.scratchGroup = s.g; }
    if (it.el) {
      it.el.style.left  = it.x + 'px';
      it.el.style.top   = it.y + 'px';
      it.el.style.width = it.w + 'px';
    }
  });
  _saveScratch();
  // #16 follow — 복원된 좌표/오프셋을 추종루프의 기준선으로 재동기화(루프가 재앵커로 오인하지 않게)
  try { window.SPLink && window.SPLink.resyncFollow && window.SPLink.resyncFollow(); } catch (_) {}
}

/* ── ★⌘[ / ⌘] 스크래치 레이어 순서 (1020t2a2 · 현빈 「스크래치패드 간 커맨드 '[',']' 이것만으로도 레이어 순서 변경」) ──
 * ★왜 따로인가 — editor.js moveSelectedBlocks 의 겹침 갈래(㈎ 오버레이 · ㈏ 자유배치 프레임)는 `.selected` 를 고르고
 *   섹션·프레임 형제를 본다. 스크래치 항목은 `#canvas-scaler` 직계 · 표식 `.scratch-selected` ⇒ 두 갈래 다 «해당 없음».
 *   그 함수 주석 「갈래를 «더한다»」 꼴대로 «세 번째 갈래»를 여기 둔다(editor.js 가 ⌘X 처럼 먼저 묻고 양보한다).
 * ★무엇이 위인가 — 항목은 전부 css z-index 100(editor-canvas.css .scratch-item) ⇒ «DOM 뒤 = 위»(행위 ×3 실측).
 *   ⛔z-index 를 새로 쓰지 않는다. 순서의 정본은 배열 `_scratchItems`(저장·재열기 = 배열 순) ⇒ 배열과 DOM 을 «같이» 바꾼다.
 * ★판정(지디 a2 · 261021) — 바뀌면 아래 이름 붙은 자리 «하나»만 바꾼다:
 *   ⑴ ⇧ 맨 앞/뒤 ⛔없음 — 캔버스 갈래처럼 ⇧ 를 무시한다(⌘⇧] = ⌘] 한 칸). shift 를 읽는 자리 0.
 *   ⑵ 히스토리 이름 = 캔버스 갈래(moveSelectedBlocks ㈎㈏)와 같은 글자 → SCRATCH_LAYER_HISTORY_NAME
 *   ⑶ 스크래치·캔버스 섞인 선택이면 스크래치가 가져간다(⌘X·⌘G 선례) → SCRATCH_LAYER_SCRATCH_FIRST
 *   ⑷ «항목끼리»(패드끼리 아님 — 패드는 페이지당 한 벌)            → _scratchLayerOrderNow (형제 = 이 페이지 항목 전부)
 *   ⑸ 죽은 editor.js «Cmd/Ctrl + [ / ]» 핸들러는 남긴다(비석만) — 이 갈래와 무관 */
const SCRATCH_LAYER_HISTORY_NAME = { up: '뒤로 보내기', down: '앞으로 가져오기' };
const SCRATCH_LAYER_HISTORY_NAME_END = { up: '맨 뒤로 보내기', down: '맨 앞으로 가져오기' };   // ⇧ — 캔버스 갈래 «맨 …» 과 같은 글자   // ⑵ — editor.js moveSelectedBlocks 의 pushHistory 와 같은 글자
const SCRATCH_LAYER_SCRATCH_FIRST = true;           // ⑶ — false 면 캔버스 선택이 있을 때 캔버스에 양보

/* 순수 — order·picked = id 배열. 새 id 배열 또는 null(무변). 규칙은 ㈎ 갈래(moveSelectedBlocks _stackUnits)와 같다:
 *   'up'(⌘[)   = 고른 덩어리를 «첫 고른 것 바로 앞 형제» 앞으로 — 뒤로 보내기 · 첫 것이 이미 맨 앞(맨 아래)이면 null
 *   'down'(⌘]) = «마지막 고른 것 바로 뒤 형제» 뒤로 — 앞으로 가져오기 · 마지막이 이미 맨 끝(맨 위)이면 null
 *   여럿은 «한 덩어리»(상대 순서 유지) · 형제 < 2 면 null. */
function _scratchLayerNext(order, picked, direction, toEnd = false) {
  if (!Array.isArray(order) || order.length < 2) return null;
  const pickSet = new Set(picked || []);
  const pk = order.filter(id => pickSet.has(id));
  if (pk.length === 0) return null;
  const rest = order.filter(id => !pickSet.has(id));
  let next;
  /* ★IAL-02 맞춤(지디 261124 «한 앱 안에서 같은 키가 다르게 동작하면 안 됨») — ⇧ = 끝까지(캔버스 moveSelectedBlocks toEnd 와 같은 뜻) */
  if (toEnd) next = direction === 'up' ? [...pk, ...rest] : [...rest, ...pk];
  else if (direction === 'up') {
    const firstIdx = order.indexOf(pk[0]);
    if (firstIdx <= 0) return null;
    const at = rest.indexOf(order[firstIdx - 1]);
    next = [...rest.slice(0, at), ...pk, ...rest.slice(at)];
  } else {
    const lastIdx = order.indexOf(pk[pk.length - 1]);
    if (lastIdx >= order.length - 1) return null;
    const at = rest.indexOf(order[lastIdx + 1]) + 1;
    next = [...rest.slice(0, at), ...pk, ...rest.slice(at)];
  }
  return next.every((id, i) => id === order[i]) ? null : next;
}

// ⑷ 형제 = 이 페이지의 스크래치 항목 전부 — DOM 위치 순(배열 순을 믿지 않는다 · ㈎ 가 DOM 형제를 읽는 것과 같다)
function _scratchLayerOrderNow() {
  return _scratchItems.filter(s => s.el?.isConnected)
    .sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1);
}

/* ids 순으로 배열 `_scratchItems` 와 DOM 을 «같이» 바꾸고 저장한다(배열만 저장된다 — DOM 만 바꾸면 재열기에 옛 순서).
 * DOM 은 «슬롯 바꿔 끼우기» — 스크래치 항목이 지금 앉은 자리들에 새 순서로 앉힌다.
 * ⛔«마지막 항목 뒤로 몰기»가 아니다 — scaler 엔 다른 자식(그리드·캔버스 블록 오버레이·검색 표식)도 붙어,
 *   몰면 그들과의 상대 순서까지 바뀐다. 없는 id 는 무시 · ids 에 없는 항목은 지금 순서대로 뒤에. */
function _applyScratchOrder(ids) {
  const cur = _scratchLayerOrderNow();
  const byId = new Map(cur.map(s => [s.id, s]));
  const head = (ids || []).map(id => byId.get(id)).filter(Boolean);
  const next = [...new Set([...head, ...cur])];
  const slots = cur.map(s => { const m = document.createComment('sp-layer'); s.el.before(m); return m; });
  next.forEach((s, i) => slots[i].replaceWith(s.el));
  const loose = _scratchItems.filter(s => !byId.has(s.id));   // DOM 밖 항목(있다면) — 순서 무관, 뒤에 그대로
  _scratchItems.splice(0, _scratchItems.length, ...next, ...loose);   // 제자리 재배열(배열을 쥔 다른 자리가 있어도 같은 것을 본다)
  _saveScratch();
}

window._scratchGroupAndAlign = () => {
  if (_selectedItems.size < 2) return { ok: false, msg: '2개 이상 선택 필요' };
  const items = [...(_selectedItems)];
  // 그룹 id (이미 그룹 있으면 재사용 — 첫 아이템 기준)
  const groupId = items[0].g || items[0].el?.dataset?.scratchGroup || ('g_' + Math.random().toString(36).slice(2, 8));
  const before = _scratchGeomSnapshot(items); // undo용 사전 스냅샷
  // 보이는 그대로 그룹 — 위치/크기는 건드리지 않고 g만 부여 (그리드 재배치 제거)
  items.forEach(it => {
    it.g = groupId; // 직렬화 대상 — 리로드 후에도 그룹 유지
    if (it.el) it.el.dataset.scratchGroup = groupId;
  });
  _saveScratch();
  // 글로벌 history에 sideEffects entry — 캔버스는 동일 스냅샷, onUndo/onRedo가 스크래치만 복원
  const after = _scratchGeomSnapshot(items);
  try {
    window.pushHistory?.('스크래치 그룹', {
      onUndo: () => _applyScratchGeomSnapshot(before),
      onRedo: () => _applyScratchGeomSnapshot(after),
    });
  } catch (_) {}
  window.showToast?.(`🧩 스크래치 ${items.length}개 그룹 설정`);
  return { ok: true, count: items.length, groupId };
};

/* ══ 한 아이템을 «지정한 자리»로 스르륵 옮긴다 (현빈 2026-09-30, 연결선 더블클릭 당기기) ══
 * ★왜 이 파일에 있나 — 자리·저장·되돌리기는 «스크래치의 것»이다. 부르는 쪽
 *   (js/scratchpad-link.js 의 연결선 더블클릭)은 «어디로»만 정한다.
 *   ⛔사본을 그쪽에 만들지 마라: _scratchGeomSnapshot 규약이 두 벌이 되고, 그 헬퍼 머리말이
 *     적어 둔 «undo 가 linkDy 를 놓쳐 다음 섹션 이동에 엉뚱한 자리로 튀던» 버그가 그쪽에서
 *     되살아난다. 되돌리기 규약은 이 집에 «하나»만 있다.
 * ★연결선은 따로 안 그린다 — SPLink 의 rAF 루프가 매 프레임 다시 그리므로, 이미지가 움직이면
 *   선이 «같이 짧아지는» 것은 공짜다.
 * ★이미 그 자리면 «아무 일도 안 한다» — 히스토리도 안 쌓는다(현빈 「또 더블클릭하면 아무 일 없음」).
 * ⚠️트윈 중에 ⌘Z 가 오면 트윈이 복원값을 덮어쓴다 ⇒ onUndo/onRedo 가 먼저 트윈을 «세운다».
 * @param {string} id 아이템 id
 * @param {number} x scaler-local px · @param {number} y scaler-local px
 * @param {{label?:string, linkDy?:number, ms?:number}} [opts] linkDy = 옮긴 뒤 섹션 추종 기준
 * @returns {{ok:boolean, moved?:boolean, reason?:string}}
 */
window._scratchAnimateItemTo = (id, x, y, opts = {}) => {
  /* ★2026-10-09 — 본체가 «여러 장»판(_scratchAnimateItemsTo)으로 옮겨 갔다. 이 자리는 그 겉면이다.
     ⛔여기에 사본을 다시 만들지 마라 — 되돌리기 규약(linkDy 를 같이 담는 스냅샷)이 두 벌이 된다. */
  return window._scratchAnimateItemsTo([{ id, x, y, linkDy: opts.linkDy }], opts);
};

/* ══ 여러 장을 «한 걸음»으로 옮긴다 (2026-10-09, 그룹 링크선 당기기) ══════════════════
 * ★왜 본체가 여기냐 — 위 머리말이 적은 그대로다: 자리·저장·되돌리기는 «스크래치의 것»이고,
 *   되돌리기 규약(_scratchGeomSnapshot 이 linkDy 까지 담는다)은 이 집에 ★하나만 있어야 한다.
 *   ⇒ `_scratchAnimateItemTo` 는 이제 ★이 함수의 한 줄짜리 겉면이다(사본이 아니다).
 * ★N장이어도 pushHistory 는 ★한 번 — 그래야 그룹을 당겨도 ⌘Z 한 번에 통째로 돌아온다.
 * ★이미 전부 제자리면 «아무 일도 안 한다» — 히스토리도 안 쌓는다(현빈 「또 더블클릭하면 아무 일 없음」).
 *   ⛔일부만 제자리인 경우에 그 장을 «빼고» 찍지 마라: 빠진 장은 undo 때 복원 대상에서 사라진다.
 *     한 장이라도 움직이면 ★전원을 스냅샷에 담는다.
 * @param {Array<{id:string,x:number,y:number,linkDy?:number}>} moves
 * @param {{label?:string, ms?:number}} [opts]
 * @returns {{ok:boolean, moved?:boolean, reason?:string, count?:number}}
 */
window._scratchAnimateItemsTo = (moves, opts = {}) => {
  const rows = (moves || []).map(m => {
    const it = _scratchItems.find(i => i.id === m.id);
    if (!it || !it.el) return null;
    /* ⛔`it.x || parseFloat(...)` 금지 — x=0 은 «유효한 자리»다(왼쪽 끝). ?? 로 가른다. */
    const x0 = it.x ?? (parseFloat(it.el.style.left) || 0);
    const y0 = it.y ?? (parseFloat(it.el.style.top) || 0);
    return { it, x0, y0, nx: Math.round(m.x), ny: Math.round(m.y), linkDy: m.linkDy };
  }).filter(Boolean);
  if (!rows.length) return { ok: false, reason: 'NOT_FOUND' };
  if (rows.every(r => Math.abs(r.nx - r.x0) < 1 && Math.abs(r.ny - r.y0) < 1)) return { ok: true, moved: false };

  const items = rows.map(r => r.it);
  const before = _scratchGeomSnapshot(items);
  const stop = () => rows.forEach(r => {
    if (r.it._tweenRAF) { cancelAnimationFrame(r.it._tweenRAF); r.it._tweenRAF = null; }
  });
  stop();                                  // 연달아 부르면 «마지막 목표»로 간다
  const ms = Number.isFinite(opts.ms) ? Math.max(0, opts.ms) : 220;
  const t0 = performance.now();
  const ease = (p) => 1 - Math.pow(1 - p, 3);          // ease-out cubic
  const settle = () => {
    rows.forEach(r => {
      r.it.x = r.nx; r.it.y = r.ny;
      r.it.el.style.left = r.nx + 'px'; r.it.el.style.top = r.ny + 'px';
      if (Number.isFinite(r.linkDy)) r.it.linkDy = r.linkDy;
    });
    _saveScratch();
    // #16 follow — 추종루프가 이 이동을 «사용자 드래그»로 오인해 재앵커하지 않게 기준선을 맞춘다
    try { window.SPLink && window.SPLink.resyncFollow && window.SPLink.resyncFollow(); } catch (_) {}
  };
  const step = () => {
    const p = ms === 0 ? 1 : Math.min(1, (performance.now() - t0) / ms);
    const k = ease(p);
    rows.forEach(r => {
      r.it.x = Math.round(r.x0 + (r.nx - r.x0) * k);
      r.it.y = Math.round(r.y0 + (r.ny - r.y0) * k);
      r.it.el.style.left = r.it.x + 'px'; r.it.el.style.top = r.it.y + 'px';
    });
    /* ★핸들은 «전원»에게 박는다 — 겹치는 다른 묶음이 나중에 불려도 stop() 이 이 트윈을 찾아 세운다
       (rows[0] 한 곳에만 두면 그 장이 안 낀 다음 호출이 이 루프를 못 세워 두 트윈이 서로를 덮는다). */
    if (p < 1) { const h = requestAnimationFrame(step); rows.forEach(r => { r.it._tweenRAF = h; }); return; }
    rows.forEach(r => { r.it._tweenRAF = null; });
    settle();
  };
  if (ms === 0) settle(); else step();

  /* 히스토리는 «목표값»으로 찍는다 — 트윈 중간값이 아니다(중간에 ⌘Z 해도 목표로 redo 된다). */
  const byId = new Map(rows.map(r => [r.it.id, r]));
  const after = _scratchGeomSnapshot(items).map(sn => {
    const r = byId.get(sn.id);
    return { ...sn, x: r.nx, y: r.ny, ...(Number.isFinite(r.linkDy) ? { linkDy: r.linkDy } : {}) };
  });
  try {
    window.pushHistory?.(opts.label || '스크래치 이동', {
      onUndo: () => { stop(); _applyScratchGeomSnapshot(before); },
      onRedo: () => { stop(); _applyScratchGeomSnapshot(after); },
    });
  } catch (_) {}
  /* ⛔`count` 를 더하지 마라 — `_scratchAnimateItemTo` 가 이 값을 그대로 돌려주고,
     tests/unit/scratch-animate-move M2·M5 가 그 «꼴»을 통째로 비교한다(실측: 더했더니 둘이 빨갰다).
     「몇 장이 함께 왔나」는 화면(자리)으로 재는 것이 맞다 — 반환값에 숨기지 않는다. */
  return { ok: true, moved: true };
};

// 선택 중 그룹(g) 달린 아이템 존재 여부 — Cmd+Shift+G 라우팅용 (editor.js ungroup 분기)
window._scratchHasGroupSelection = () =>
  [..._selectedItems].some(it => it.g || it.el?.dataset?.scratchGroup);

// 스크래치 언그룹 — 선택된 아이템들의 그룹 해제 (Cmd+Shift+G)
/* ── 링크(섹션 연결) 끊기 헬퍼 ───────────────────────────────────────────
 * ★쓰는 곳 = «참고이미지 삭제»(_deleteScratchItemsWithHistory) ★하나다.
 *   ⛔2026-10-09 이전엔 그룹 해제(_scratchUngroup)도 이걸 불렀다 — 현빈 ②로 ★뺐다(그 자리 주석 참조).
 * ⚠️SPLink.removeLink() 를 쓰지 «않는다». 까닭 ★셋:
 *   ⑴ 호출마다 pushHistory 를 따로 쌓아, 여러 개를 한꺼번에 끊으면 undo 가 N번으로 쪼개진다.
 *   ⑵ 앵커(linkDy)를 버려서 되돌려도 오프셋이 사라진다. 여기선 dataset 을 직접 고쳐 «한 번의»
 *      undo 로 묶는다 — linkDy 복원은 _applyScratchGeomSnapshot 이 이미 해준다.
 *   ⑶ ★2026-10-09부터 removeLink 는 «그룹 묶음 ★전체»를 끊는다(현빈 ④). 여기서 부르면
 *      ★한 장을 지웠는데 그룹 ★전원의 연결이 날아간다 — 이 자리는 «지우는 그 장»만 끊어야 한다.
 *   ⇒ ★여기를 removeLink 로 «단순화»하지 마라. 셋 다 되살아난다. */
function _severLinks(ids) {
  const SP = window.SPLink;
  if (!SP || !SP._parse || !SP._write || !SP.sectionIdOf) return [];
  const removed = [];
  ids.forEach(id => {
    const secId = SP.sectionIdOf(id);
    if (!secId) return;                       // 연결 안 돼 있으면 할 일 없음
    const sec = document.getElementById(secId);
    if (!sec) return;
    const arr = SP._parse(sec);
    const link = arr.find(l => l.scratchId === id);
    if (!link) return;
    SP._write(sec, arr.filter(l => l.scratchId !== id));
    removed.push({ secId, link });
  });
  if (removed.length) SP.rerender?.();
  return removed;
}
function _restoreLinks(removed) {
  const SP = window.SPLink;
  if (!SP || !SP._parse || !SP._write) return;
  removed.forEach(({ secId, link }) => {
    const sec = document.getElementById(secId);
    if (!sec) return;
    const arr = SP._parse(sec);
    if (arr.some(l => l.scratchId === link.scratchId)) return;   // 이미 있으면 중복 금지
    arr.push(link);
    SP._write(sec, arr);
  });
  if (removed.length) SP.rerender?.();
}

window._scratchUngroup = () => {
  const items = [..._selectedItems].filter(it => it.g || it.el?.dataset?.scratchGroup);
  if (!items.length) return { ok: false, msg: '그룹 아이템 없음' };
  const before = _scratchGeomSnapshot(items); // undo용 사전 스냅샷 (g·linkDy 복원)
  items.forEach(it => {
    delete it.g;
    if (it.el) delete it.el.dataset.scratchGroup;
  });
  /* ★★2026-10-09 — 「그룹을 풀면 섹션 연결도 같이 끊는다」를 ★뺐다 (현빈 지시).
   *   현빈 원문: 「만약 링크 연결된 상태에서 그룹해제를 하면 ★그제서야 각각의 링크들이 연결되던가 해야되지 않겠어?」
   *   ⇒ 해제는 «묶음을 푸는 일»이지 «연결을 버리는 일»이 아니다. 연결은 각자 그대로 남는다.
   * ★왜 전에는 끊었나(그 판의 까닭을 지우지 않고 적어 둔다): 그때는 refLinks 가 남으면
   *   _applyFollow 의 rAF 루프가 계속 y = secTop + linkDy 를 먹여 「해제했는데 여전히 같이 움직인다」로
   *   보였다. ★그건 «그룹이라서 같이 움직인 것»이 아니라 «각자 제 섹션을 따라간 것»이었는데,
   *   선이 «멤버마다 하나»씩 있어 둘이 구분되지 않았다. 이제 선은 묶음당 하나라 그룹을 풀면
   *   선이 눈앞에서 N개로 «갈라진다» — 무슨 일이 일어났는지 화면이 말해 준다.
   * ⛔「같이 끊기」를 되살리지 마라. 되살리면 현빈 ②가 그대로 돌아온다. 끊고 싶으면 ⛓ 를 쓴다.
   * ★`_severLinks`/`_restoreLinks` 는 ★버리지 않았다 — 이제 «이미지 삭제»(_deleteScratchItemsWithHistory)가
   *   쓴다(死참조 치우기). 그 둘을 지우면 그쪽이 조용히 깨진다. */
  _saveScratch();
  const after = _scratchGeomSnapshot(items);
  try {
    window.pushHistory?.('스크래치 그룹 해제', {
      onUndo: () => { _applyScratchGeomSnapshot(before); },
      onRedo: () => { _applyScratchGeomSnapshot(after); },
    });
  } catch (_) {}
  /* 해제 뒤 선이 «몇 개로 갈라졌나»를 바로 다시 그린다 — rAF 루프가 다음 프레임에 하지만,
     창이 가려져 있으면(visibilityState=hidden) 그 루프가 멈춰 있다(이 파일이 이미 아는 함정). */
  try { window.SPLink && window.SPLink.rerender && window.SPLink.rerender(); } catch (_) {}
  const linked = items.filter(it => { try { return window.SPLink?.isLinked(it.id); } catch (_) { return false; } }).length;
  window.showToast?.(linked
    ? `🧩 스크래치 그룹 해제 (${items.length}개) · 섹션 연결 ${linked}개는 각자 유지`
    : `🧩 스크래치 그룹 해제 (${items.length}개)`);
  return { ok: true, count: items.length, unlinked: 0, keptLinks: linked };
};

// ── Claude PM MCP 노출: 스크래치 아이템 메타데이터 조회 ──
// list: src 제외(토큰 폭발 방지) — id/position/srcType/srcSize만
// read: 단일 아이템 전체 (main 측에서 truncate 처리)
window._getScratchItemsForMCP = function() {
  return _scratchItems.map(({ src, x, y, w, id }) => {
    let srcType = 'other';
    if (typeof src === 'string') {
      if (src.startsWith('data:image/svg')) srcType = 'svg';
      else if (src.startsWith('data:image/')) srcType = 'image';
      else if (/^https?:/.test(src)) srcType = 'url';
      else if (src.startsWith('data:')) srcType = 'dataurl';
    }
    return {
      id,
      x: Math.round(x), y: Math.round(y), w: Math.round(w),
      srcType,
      srcSize: typeof src === 'string' ? src.length : 0,
    };
  });
};

// Codex #1 fix: truncate를 renderer 측에서 처리 — IPC/main 메모리 폭발 방지.
// opts: { includeSrc?: boolean, truncateSrcTo?: number }
window._getScratchItemByIdForMCP = function(id, opts) {
  const it = _scratchItems.find(s => s.id === id);
  if (!it) return null;
  const includeSrc  = !!(opts && opts.includeSrc);
  const truncateTo  = (opts && Number.isFinite(opts.truncateSrcTo)) ? opts.truncateSrcTo : 200;
  const out = {
    id: it.id,
    x: Math.round(it.x), y: Math.round(it.y), w: Math.round(it.w),
    srcSize: typeof it.src === 'string' ? it.src.length : 0,
  };
  if (typeof it.src === 'string') {
    if (includeSrc) {
      out.src = it.src;
    } else if (it.src.length > truncateTo) {
      out.srcPreview = it.src.slice(0, truncateTo) + '...';
    } else {
      out.src = it.src;
    }
  }
  return out;
};

// canvas-scratch-drop.js → 드롭 성공 후 스크래치 DOM·IndexedDB 정리
/* ★128 F1 ㉠ — 그룹 장이 빠지면 1장 남은 그룹을 푼다(모드도 나간다) — 지우기·빼기 길과 «같은 함수»를 부른다(⛔베껴 적지 않는다).
     까닭: 그룹 모드 안 한 장을 섹션에 끌어 놓으면(변환) 이 길로만 빠져 «1장 그룹»이 남았다(128 적대 검수 F1). */
window._scratchRemoveById = async (id, { keepLone = false } = {}) => {   // keepLone = 우클릭 「삭제」의 redo 만(_deleteScratchItemsWithHistory)
  const it = _scratchItems.find(s => s.id === id);
  if (!it) return false;
  _selectedItems.delete(it);
  it.el.remove();
  _scratchItems = _scratchItems.filter(s => s !== it);
  window._scratchOcrRetarget?.();
  if (it.g) _dissolveLoneGroup(it.g, { exitMode: true, keepLone });
  await _saveScratch();
  return true;
};

// ── 외부 API (MCP delete_scratch_item) ───────────────────────────────────────
// INV-B3/B1 결손 #5 — put_image/add_asset_block(scratchId)로 넣기만 되고 MCP 스스로
// 치우지는 못했다. 기존 _scratchRemoveById(canvas-scratch-drop.js가 드롭 성공 후 쓰던
// 내부 헬퍼) 그대로 재사용 — 새 삭제 로직을 만들지 않고 ok/code 형태만 MCP 규약에 맞춘다.
// ★스크래치는 프로젝트 캔버스 직렬화 밖(IndexedDB 별도, 파일 상단 주석)이라 undo history
//   대상이 아니다 — pushHistory 불필요(기존 _scratchRemoveById도 안 부름).
window._scratchDeleteForMcp = async (id) => {
  if (!id || typeof id !== 'string') return { ok: false, code: 'BAD_ARGS', message: 'id required' };
  const it = _scratchItems.find(s => s.id === id);
  if (!it) return { ok: false, code: 'NOT_FOUND', message: 'scratch item not found: ' + id };
  const removed = { id: it.id, x: it.x, y: it.y, w: it.w };
  const ok = await window._scratchRemoveById(id);
  return ok ? { ok: true, scratchId: id, item: removed }
            : { ok: false, code: 'REMOVE_FAILED', message: 'remove failed: ' + id };
};

// ── 외부 API (MCP update_scratch_item) ───────────────────────────────────────
// INV-B3/B1 결손 #5 짝 — 좌표(x/y) · 폭(w) 재배치만 지원한다(★src 교체는 범위 밖 —
// add_asset_block/update_asset_block의 scratchId 경로가 이미 "스크래치→캔버스로 붙이기"를
// 담당하므로, 스크래치 자체의 이미지 내용 교체는 이번 결손표에 없던 별도 기능이다).
window._scratchUpdateForMcp = async (id, { x, y, w } = {}) => {
  if (!id || typeof id !== 'string') return { ok: false, code: 'BAD_ARGS', message: 'id required' };
  const it = _scratchItems.find(s => s.id === id);
  if (!it) return { ok: false, code: 'NOT_FOUND', message: 'scratch item not found: ' + id };
  const hasX = typeof x === 'number' && Number.isFinite(x);
  const hasY = typeof y === 'number' && Number.isFinite(y);
  const hasW = typeof w === 'number' && Number.isFinite(w);
  if (!hasX && !hasY && !hasW) {
    return { ok: false, code: 'BAD_ARGS', message: 'no fields to update — provide at least one of x/y/w' };
  }
  if (hasX) it.x = x;
  if (hasY) it.y = y;
  if (hasW) it.w = w;
  if (it.el) {
    if (hasX) it.el.style.left = it.x + 'px';
    if (hasY) it.el.style.top = it.y + 'px';
    if (hasW) it.el.style.width = it.w + 'px';
  }
  await _saveScratch();
  return { ok: true, scratchId: id, x: it.x, y: it.y, w: it.w };
};

// ════════════════════════════════════════════════════════════════════════
// dataURL → Blob 직접 파싱 (Codex #7 — fetch round-trip 회피)
// ════════════════════════════════════════════════════════════════════════
function _dataUrlToBlob(dataUrl) {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) return null;
  const head = dataUrl.indexOf(',');
  if (head < 0) return null;
  const meta = dataUrl.slice(5, head); // 'image/png;base64' or 'image/svg+xml;utf8'
  const data = dataUrl.slice(head + 1);
  const parts = meta.split(';');
  const mime = parts[0] || 'application/octet-stream';
  const isBase64 = parts.slice(1).some(p => p.trim().toLowerCase() === 'base64');
  let bytes;
  try {
    if (isBase64) {
      const bin = atob(data);
      bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    } else {
      bytes = new TextEncoder().encode(decodeURIComponent(data));
    }
  } catch (_) { return null; }
  return new Blob([bytes], { type: mime });
}

// ════════════════════════════════════════════════════════════════════════
// Scratch → Assets — scratch 카드 우클릭 → 폴더 선택 메뉴
// ════════════════════════════════════════════════════════════════════════
function _scratchShowSendMenu(item, x, y) {
  document.querySelectorAll('.scratch-send-menu').forEach(m => m.remove());
  const folders = (typeof window.assetsGetAllFolders === 'function')
    ? window.assetsGetAllFolders()
    : [];
  const menu = document.createElement('div');
  menu.className = 'scratch-send-menu';
  menu.style.cssText = `position:fixed; left:${x}px; top:${y}px; z-index:99999; min-width:180px; max-height:320px; overflow:auto; background:#1a1a1a; border:1px solid #333; border-radius:6px; box-shadow:0 6px 18px rgba(0,0,0,0.5); padding:4px 0; font-size:12px; color:#e0e0e0;`;
  const header = document.createElement('div');
  header.textContent = '자산 폴더로 보내기';
  header.style.cssText = 'padding:6px 10px; color:#888; font-size:10px; border-bottom:1px solid #333; margin-bottom:4px;';
  /* ★t4-19 ㉯ — 그룹 진입 중 «그 그룹 멤버»를 우클릭했을 때만 두 항목을 머리에 더한다(새 메뉴 ⛔ · 이 메뉴에 더한다).
       「그룹에서 빼기」 = Delete 키(진입 중)와 같은 길 _detachFromGroup · 「삭제」 = 확인 묻기 없이 그 한 장 지우기(현빈 261026 · 지디 ㉱ ⑷).
     ⛔그룹 아닌 장 · 모드 밖 그룹 장 · 다른 그룹 장 = 두 항목 없음(다른 그룹 장은 우클릭 mousedown 에서 모드가 먼저 내려간다).
     ⛔⌘Delete 별칭 없음 · 레이어 패널 무접촉(지디 처방) · ㉮ Delete 키(빼기)는 안 바꾼다. */
  if (_groupMode && item.g === _groupMode) {
    const acts = [
      ['detach', '그룹에서 빼기', () => _detachFromGroup(item)],
      ['delete', '삭제', () => _deleteScratchItemsWithHistory([item], { inGroupMode: true })],
    ];
    for (const [act, label, run] of acts) {
      const b = document.createElement('div');
      b.dataset.scratchGroupAct = act;
      b.textContent = label;
      b.style.cssText = 'padding:6px 10px; cursor:pointer;' + (act === 'delete' ? ' color:#ff6b6b;' : '');
      b.addEventListener('mouseenter', () => b.style.background = 'rgba(45,111,232,0.18)');
      b.addEventListener('mouseleave', () => b.style.background = '');
      /* ★누르는 «그때» 다시 본다 — 메뉴는 Esc·⌘X 로 모드가 나가거나 장이 사라져도 남는다(적대 검수 2):
           모드 밖 「삭제」가 keepLone 으로 돌거나 · 없는 장에 이력이 한 칸 더 쌓이는 것을 막는다 */
      b.addEventListener('click', () => {
        menu.remove();
        if (!(_groupMode && item.g === _groupMode && _scratchItems.includes(item))) return;
        run();
      });
      menu.appendChild(b);
    }
    const sep = document.createElement('div');
    sep.style.cssText = 'height:1px; background:#333; margin:4px 0;';
    menu.appendChild(sep);
  }
  menu.appendChild(header);
  if (folders.length === 0) {
    const empty = document.createElement('div');
    empty.textContent = '폴더 없음 — 에셋 탭에서 폴더 생성';
    empty.style.cssText = 'padding:8px 10px; color:#888;';
    menu.appendChild(empty);
  } else {
    folders.forEach(f => {
      const btn = document.createElement('div');
      btn.style.cssText = `padding:6px 10px; padding-left:${10 + f.depth * 12}px; cursor:pointer;`;
      // ★[T-049 후속] 폴더 «이름»도 사용자가 적는 값 — 항상 문자로 넣는다(마크업이 될 수 없게).
      btn.innerHTML = `<span style="opacity:0.6;">📁</span> `;
      btn.appendChild(document.createTextNode(f.name || '(이름 없음)'));
      btn.addEventListener('mouseenter', () => btn.style.background = 'rgba(45,111,232,0.18)');
      btn.addEventListener('mouseleave', () => btn.style.background = '');
      btn.addEventListener('click', async () => {
        menu.remove();
        try {
          // dataURL 직접 파싱 — fetch round-trip 회피 (Codex #7)
          const blob = _dataUrlToBlob(item.src) || await (await fetch(item.src)).blob();
          const mime = blob.type || 'image/png';
          const ext = mime.includes('svg') ? 'svg' : (mime.includes('png') ? 'png' : (mime.includes('jpeg') ? 'jpg' : 'img'));
          const name = 'scratch_' + (item.id || Date.now()) + '.' + ext;
          const file = new File([blob], name, { type: mime });
          await window.assetsAddImageFiles?.([file], f.id);
        } catch (err) {
          console.warn('[scratch → assets] 실패:', err);
        }
      });
      menu.appendChild(btn);
    });
  }
  document.body.appendChild(menu);
  // 화면 경계 보정
  const r = menu.getBoundingClientRect();
  if (r.right > window.innerWidth) menu.style.left = (window.innerWidth - r.width - 8) + 'px';
  if (r.bottom > window.innerHeight) menu.style.top = (window.innerHeight - r.height - 8) + 'px';
  // 바깥 클릭 시 닫기
  setTimeout(() => {
    const close = e => {
      if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener('mousedown', close, true); }
    };
    document.addEventListener('mousedown', close, true);
  }, 0);
}

// ════════════════════════════════════════════════════════════════════════
// Assets → 캔버스 — 노트패널(자산 패널)에서 끌어 온 이미지를 «놓은 자리»에 (현빈 2026-10-02 결정 ⓒ)
//   섹션 안에 놓으면 → 섹션에 그 자리(스크래치→캔버스와 같은 commitScratchDropAt)
//   섹션 밖(섹션 사이 바닥·scaler 여백·wrap 회색·스크래치 항목 위)에 놓으면 → 스크래치패드 «그 자리»
// ★옛 판의 병 «둘»(실측 2026-10-02 — 40%: 바닥 +48,−4 · 섹션 −103,−107 / 100%: 0,+50):
//   ⑴ 화면 px 를 그대로 스크래치 좌표(모델 px)에 넣었다 — ÷배율이 없었다 ⇒ 배율이 낮을수록 크게 어긋남
//   ⑵ 세로 중심 보정이 −60 이었다 — 220 그림의 절반은 110 ⇒ 100% 에서도 +50. ⑴만 고치면 이게 남는다.
//   그리고 capture 로 다 가로채서 섹션에 놓아도 스크래치로 갔다(섹션에 넣는 길에 안 닿았다).
// ⛔판정은 «이 함수 한 곳» — 네이티브 끌기(아래 _drop)와 자산 패널 mousedown 끌기(assets-panel.js onUp) 둘 다 이것만 부른다.
// ════════════════════════════════════════════════════════════════════════
const _SECTION_DROP_KINDS = new Set(['insert', 'replace', 'sectionbg', 'cvbcard', 'gridimg', 'slide', 'slidecell']);   // 'slide' = SLIDE-SCRATCH-DND-01   // commitScratchDropAt 의 «섹션 쪽» 판정
function _imgNatSize(src) {
  return new Promise(res => { const im = new Image(); im.onload = () => res({ w: im.naturalWidth, h: im.naturalHeight }); im.onerror = () => res({ w: 0, h: 0 }); im.src = src; });
}
/** 놓은 점(화면 좌표)에 이미지를 둔다. 돌려주는 것: 'section' | 'scratch' | null(캔버스 밖 — 아무것도 안 함). */
async function dropAssetImageAt(clientX, clientY, dataUrl, nat = {}) {
  if (!dataUrl) return null;
  const hit = document.elementFromPoint(clientX, clientY);
  /* ★D6 ⒡3(2026-10-05 · 지디 「조용한 무동작을 남기지 마라」) — 캔버스 밖이면 넣지 않되 «말한다». */
  if (!hit || !hit.closest('#canvas-wrap')) { window.showToast?.('여기엔 놓을 수 없습니다'); return null; }
  let natW = nat.naturalWidth || 0, natH = nat.naturalHeight || 0;
  if (!(natW > 0 && natH > 0)) { const z = await _imgNatSize(dataUrl); natW = z.w; natH = z.h; }
  if (hit.closest('#canvas .section-block') && !hit.closest('.scratch-item')) {
    // 섹션 안 — 판정 종류를 먼저 본다. ⛔'newsection'(섹션 밖 판정)은 «새 섹션»을 만들므로 여기선 안 탄다(결정 ⓒ: 섹션은 ＋단추로).
    const kind = previewScratchDropAt(clientX, clientY);
    if (_SECTION_DROP_KINDS.has(kind) && commitScratchDropAt(clientX, clientY, dataUrl, { naturalWidth: natW, naturalHeight: natH })) {
      window.pushHistory?.('노트패널→섹션');   // push-after — 스크래치→섹션 변환과 같은 규약(호출자 책임, canvas-scratch-drop.js 주석)
      window.scheduleAutoSave?.();
      /* ★D6 ⒡3 — 섹션 «배경»으로 간 것은 그림 블록이 안 생겨 화면에선 «안 들어간 것»처럼 보인다(실앱: 1px 그림 = 아무것도 안 보임) → 말한다. */
      if (kind === 'sectionbg') window.showToast?.('섹션 배경으로 넣었어요');
      return 'section';
    }
    clearScratchDropGuides();
    // ⛔조용히 끝내지 않는다 — 넣을 자리가 아니면 그 자리 스크래치로 받고 말한다.
    window.showToast?.('섹션에 넣을 자리가 아니라 스크래치패드에 두었어요');
  }
  const scaler = document.getElementById('canvas-scaler');
  if (!scaler) return null;
  const rect = scaler.getBoundingClientRect();
  const scale = _getScale();
  const w = 220;                                                        // 스크래치 기본 표시폭(모델 px)
  const h = natW > 0 && natH > 0 ? w * natH / natW : w;
  const x = Math.round((clientX - rect.left) / scale - w / 2);          // ★÷배율 · 중심 = 놓은 점
  const y = Math.round((clientY - rect.top) / scale - h / 2);
  await window._scratchAddAndSave?.(dataUrl, x, y, w);
  return 'scratch';
}
window.dropAssetImageAt = dropAssetImageAt;

function _bindAssetToScratchDrop() {
  const _hasAssetMIME = dt => dt && Array.from(dt.types || []).includes('application/x-goditor-asset');
  const _dragover = e => {
    if (!_hasAssetMIME(e.dataTransfer)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    // 놓기 «전»에 어디로 가는지 보이게 — 섹션 위면 삽입 안내선, 밖이면 지운다
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    if (hit?.closest('#canvas .section-block') && !hit.closest('.scratch-item')) previewScratchDropAt(e.clientX, e.clientY);
    else clearScratchDropGuides();
  };
  const _drop = async e => {
    if (!_hasAssetMIME(e.dataTransfer)) return;
    e.preventDefault();
    e.stopImmediatePropagation(); // Codex #6 — 같은 target 다른 listener 차단
    let payload;
    try { payload = JSON.parse(e.dataTransfer.getData('application/x-goditor-asset') || '{}'); } catch (_) { payload = null; }
    if (!payload?.assetId) { clearScratchDropGuides(); return; }
    const cx = e.clientX, cy = e.clientY;
    const dataUrl = await window.assetsGetDataUrl?.(payload.assetId);
    if (!dataUrl) { clearScratchDropGuides(); return; }
    await dropAssetImageAt(cx, cy, dataUrl);
  };

  // scaler (캔버스 내부 — 섹션·블록 영역) + wrap (scaler 외 회색 배경) 둘 다 등록
  for (const id of ['canvas-scaler', 'canvas-wrap']) {
    const el = document.getElementById(id);
    if (!el || el.dataset.assetDropBound === '1') continue;
    el.dataset.assetDropBound = '1';
    el.addEventListener('dragover', _dragover, true);
    el.addEventListener('drop', _drop, true);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', _bindAssetToScratchDrop);
} else {
  _bindAssetToScratchDrop();
}
