/* ═══════════════════════════════════
   TEMPLATE BROWSER PANEL (T39)
═══════════════════════════════════ */

let _browserOpen      = false;
let _browserFilter    = { folder: '전체', category: '전체', tag: null, starred: false };
let _browserSelected  = null;   // 현재 선택된 tpl id
let _browserSearchQ   = '';
/* ★★검색 ★«기준» — ★`tpl-browser-search-mode` 가 ★고른 값. ★'all' | 'name' | 'tag'.
   ★★이 칸이 ★생기기 ★전까지 ★그 select 는 ★★«보이고 ★눌리는데 ★아무 일도 ★안 나는» 자리였다
   (★t4quote 가 ★자 ★여섯으로 ★쟀다: ★읽는 JS ★0건 · ★CSS 2건 · ★tests 0벌 · ★2026-04-04 `5d36470f` 부터).
   ★★기본은 ★`'all'` — ★★옛 동작(★넷 ★전부를 ★본다)과 ★★같은 답이다 ⇒ ★★기본 쓰임이 ★안 바뀐다. */
let _browserSearchMode = 'all';

/* ★★정렬 ★열쇠 — ★★`_browserFilter` ★★«옆»이다. ⛔★그 안에 ★넣지 ★마라.
   ★★★까닭(t4quote 가 ★짚은 ★이 설계의 ★가장 ★숨은 ★함정): ★트리 클릭이 ★`_browserFilter` 를
     ★★통째로 ★갈아친다(`:217`·`:233`·`:205` 의 ★`_browserFilter = { ... }`)
   ⇒ ★★안에 ★넣으면 ★★폴더를 ★고를 때마다 ★정렬이 ★★조용히 ★초기화된다.
   ⇒ ★★검사 ★F4 가 ★바로 ★그걸 ★잰다.
   ★★기본 열쇠 = ★★`'default'` = ★★«정렬 자를 ★안 거친 ★그 차례»(★지디 ⒝ · 2026-10-11).
     ⚠️★글자로 ★적은 ★까닭 — ★★이 줄은 ★★모듈 ★평가 ★시점에 ★돈다 ⇒
       ★★`window.tplSortDefault` 를 ★여기서 ★읽으면 ★★싣는 ★차례에 ★매달린다.
     ⇒ ★★대신 ★★검사가 ★★«이 글자 == `tplSortDefault`»를 ★잠근다 —
       ★★★`tests/unit/tpl-browser-sort.test.mjs` 의 ★★F10. ⛔그 칸 ★없이 ★이 글자를 ★믿지 ★마라
       (★★261011: ★기본이 ★`recent`→`default` 로 ★바뀌자 ★★이 세 자리가 ★★다 ★거짓이 ★됐다). */
let _browserSort = 'default';

/* ★★뎁스1 ★커서 — ★★«지금 ★가리키는 곳». ⛔`active`(=★«무엇으로 ★거르나»)와 ★★다른 것이다.
   ★★★이 칸이 ★★아예 ★없던 것이 ★설계 D 의 ★핵이다 — ★뎁스1 의 상태는 ★`_browserFilter` ★하나뿐이었다.
   ★`_depth` : ★1 = ★트리 · ★2 = ★카드. ★★처음은 ★2 다(★열면 ★첫 카드가 ★자동 선택된다 — ★그 거동은 ★그대로). */
let _treeCursor = -1;
let _depth = 2;

/* ★★★뎁스1 ★항목 ★명부 — ★★«한 자리». ⛔키 처리와 ★렌더가 ★각자 ★세면 ★갈라진다(t4quote).
   ★★★DOM 에서 ★뽑는 ★까닭(⛔모델에서 ★뽑지 ★않는다):
     ★폴더 ★헤더 ★클릭이 ★★`folderEl.classList.toggle('expanded')` 로 ★★DOM 을 ★직접 ★건드리고
     ★★트리를 ★다시 ★그리지 ★않는다(`:259~268`) ⇒ ★★펴짐 상태가 ★★`_browserFilter` 와 ★★어긋날 수 ★있다.
   ⇒ ★★그래서 ★★«화면에 ★보이는 것»이 ★참값이고, ★★그게 ★곧 ★단언 ★D7 이 ★요구하는 것이다.
   ★★`.expanded` 를 ★보는 ★까닭: ★★CSS 가 ★★같은 class 로 ★감춘다
     (`css/editor-extra.css:876~877` — ★`.tb-tree-cats{display:none}` · ★`.expanded .tb-tree-cats{display:block}`)
   ⇒ ★★즉 ★★CSS 와 ★★같은 ★열쇠를 ★본다. ⛔`getComputedStyle` 로 ★재지 ★않는다(★느리고, ★레이아웃에 ★매달린다). */
function _treeItems() {
  const tree = document.getElementById('tpl-browser-tree');
  if (!tree) return [];
  const out = [];
  /* ★`querySelectorAll` 은 ★★문서 차례로 ★준다 ⇒ ★★그게 ★곧 ★보이는 차례다 */
  tree.querySelectorAll('.tb-tree-starred, .tb-tree-all, .tb-tree-folder-header, .tb-tree-cat').forEach(el => {
    if (el.classList.contains('tb-tree-cat')) {
      const f = el.closest('.tb-tree-folder');
      if (!f || !f.classList.contains('expanded')) return;   // ★★접힌 폴더의 ★범주는 ★안 든다(D7)
    }
    out.push(el);
  });
  return out;
}

/* ★★한 항목이 ★뜻하는 ★«거름» — ★★클릭 핸들러들이 ★쓰는 ★꼴과 ★★같게 ★맞춘다(`:232`·`:244`·`:259`). */
function _treeItemFilter(el) {
  if (!el) return null;
  if (el.classList.contains('tb-tree-starred')) {
    return { folder: '전체', category: '전체', tag: null, starred: true };
  }
  return { folder: el.dataset.folder, category: el.dataset.cat, tag: null, starred: false };
}

/* ★커서 ★표시 — ⛔`active` 를 ★쓰지 ★마라(★그건 ★«거름»이다). ★★제 class 를 ★둔다. */
function _paintTreeCursor() {
  const items = _treeItems();
  items.forEach(el => el.classList.remove('tb-tree-cursor'));
  if (_depth !== 1) return;
  const el = items[_treeCursor];
  if (!el) return;
  el.classList.add('tb-tree-cursor');
  el.scrollIntoView?.({ block: 'nearest' });
}

/* ★★«지금 거르는 항목»이 ★명부에서 ★몇 번째인가 — ★단언 ★D1 이 ★요구하는 ★시작 자리. */
function _treeIndexOfCurrentFilter() {
  const items = _treeItems();
  for (let i = 0; i < items.length; i++) {
    if (window.tplNavSameFilter(_treeItemFilter(items[i]), _browserFilter)) return i;
  }
  return items.length ? 0 : -1;
}

/* ════════════════════════════════════════════════════════════════════════
   ★★★1011t1d — ★★«펴짐»의 ★★★단일 참값. (★현빈: 「좌측을 누르면 토글이 닫히게」)

   ★★★고치기 ★전: ★`:331` ★★`const isExpanded = folderActive;`
     ⇒ ★★«펴짐»에 ★★★모델이 ★없었다. ★★«거름이 ★그 폴더인가»로 ★★만 ★정해졌다.
     ⇒ ★그래서 ★`←` 에서 ★★`classList.remove` 만 ★하면 ★★다시 그릴 때 ★되돌아온다
       (★`_renderBrowserTree()` 호출 ★자리가 ★★10곳이다 — ★내가 ★셌다).
     ⇒ ★★그리고 ★`:395` ★클릭 토글도 ★★같은 병이었다 — ★★«전부터 ★있던 ★흠».
       ★★실측(★고치기 ★전 판 · ★E5): ★★★빨강. ⇒ ★★이 고침이 ★★그것도 ★같이 ★고친다.

   ★★★왜 ★★«Set 하나»인가 — ★★`folderActive || has(folder)` 로 ★두면 ★★«거름인 ★폴더»를
     ★★★못 닫는다(★거름이 ★그 폴더면 ★언제나 ★참). ⇒ ★★★`has(folder)` ★하나로 ★둔다.

   ★★★그러면 ★★«진입하면 ★펴진다»는 ★어디서 ★유지하나 — ⛔거름을 ★넣는 ★자리마다 ★`add` 하면
     ★★★그게 ★★여섯 벌 ★명부다. ★★수는 ★★이렇게 ★쟀다(★261011 · ★지디가 ★내 ★첫 ★셈을 ★반려했다):
       ⛔첫 셈은 ★★`_browserFilter = {` ★★한 꼴로만 ★세고 ★★★`= next` 를 ★놓쳤다 ⇒ ★★손으로 ★★＋1 해
         ★★「6」을 ★맞췄다. ⇒ ★★★수는 ★맞췄고 ★★«자»는 ★못 맞췄다.
       ⛔그리고 ★★첫 셈의 ★★줄번호를 ★★★주석에 ★박았는데 ★★그 뒤 ★내 변경이 ★줄을 ★밀어 ★★★썩었다.
       ⇒ ★★★처방 ★둘: ⑴ ★★«할당하는 ★모든 꼴»로 ★★먼저 ★넓혀 ★세고 ★그 뒤 ★좁힌다
                     ⑵ ★★★주석을 ★★걷고 ★센다(★내 주석이 ★그 글자를 ★★인용한다)
       ★★잰 값(★주석 걷은 뒤 · ★`_browserFilter\s*=` ★전수 ★7줄):
         ★선언 ★1 ＋ ★★★재대입 ★★6 = ★`= next` ★1(★`_tplNavEnter`) ＋ ★`= { … }` ★5
       ⛔줄번호는 ★★여기 ★적지 ★않는다 — ★★썩는다. ★★«수»와 ★★«꼴»만 ★적는다(★`= next` 가 ★그 ★꼴이다).
     (★내 명부: ★「★명부가 ★둘이면 ★경고 주석으로 ★못 막는다 — ★★파생시켜 ★하나로」)
   ⇒ ★★★그래서 ★★★«다시 그리는 ★그 자리»에서 ★★한 번만 ★가린다:
       ★★`_lastRenderedFolder` 와 ★★다르면 ★★«진입»이다 ⇒ ★`add`
       ★★같으면 ★★«그냥 ★다시 그리기»다 ⇒ ★★★손대지 ★않는다 ⇒ ★★명시적 ★닫기가 ★살아남는다
   ⇒ ★★더하는 ★자리가 ★★★하나다. ★★그리고 ★그 ★하나가 ★★`isExpanded` 의 ★바로 ★위에 ★있다.
   ════════════════════════════════════════════════════════════════════════ */
let _expandedFolders = new Set();
/* ★★«진입»과 ★«그냥 ★다시 그리기»를 ★가르는 ★★단 ★하나의 ★자.
   ★★★이름이 ★뜻이다 — ★★«마지막으로 ★그린 ★폴더»가 ★★아니라 ★★★«펴짐을 ★이미 ★정한 ★폴더»다.
   ⛔첫 꼴은 ★`_lastRenderedFolder` 였고 ★★그 이름이 ★★나를 ★속였다(★261011 ★E5 ★빨강):
     ★★클릭 갈래는 ★★거름을 ★바꾸면서 ★★★트리를 ★다시 ★안 그린다(★`:402` ★「트리 재렌더 없이」).
     ⇒ ★★그래서 ★★그 자가 ★★묵고, ★★★다음 ★다시 그리기가 ★★«진입»으로 ★오해된다
     ⇒ ★★클릭으로 ★접은 것이 ★★되살아났다.
   ⇒ ★★★그러니 ★★«펴짐을 ★정한 ★자»는 ★★누구든 ★★이 값을 ★★같이 ★맞춰야 한다.
     ★★그게 ★★두 자리다: ⑴ ★`_renderBrowserTree` ⑵ ★클릭 갈래(★★스스로 ★토글했으니 ★이미 ★정했다). */
let _expansionDecidedFor = null;

/* ★★★뎁스1 에서 ★`←` — ★★★갈래 ★넷. (★지디 ㉯ · ★★⒝ 갈래는 ★내가 ★골랐다)
     ⑴ ★폴더 헤더 ＋ ★펴짐   ⇒ ★★접는다. ★★커서는 ★그 폴더에 ★남는다(★파인더)
     ⑵ ★폴더 헤더 ＋ ★접힘   ⇒ ★★아무것도 ★안 한다 — ★★다만 ★★«처리했다»로 ★돌려준다
          ★까닭: ★`_tplNavTreeMove` 의 ★선례(`return moved || true`)와 ★★같은 ★뜻이다 —
            ★★«양 끝에서도 ★처리했다» ⇒ ⛔캐럿으로 ★새지 ★않게(★D4). ★★여기도 ★같은 ★자리다.
     ⑶ ★범주            ⇒ ★★★«커서만» ★부모 ★폴더로. ⛔같이 ★접지 ★않는다.
          ★까닭 ★셋: ㉠ ★파인더가 ★그렇다(★접기는 ★그 ★다음 ★`←`)
                    ㉡ ★한 키가 ★두 일을 ★하면 ★★되돌릴 ★길이 ★없다
                    ㉢ ★★현빈 요구는 ★«닫기»다 — ★«닫기＋커서이동»은 ★★요구보다 ★넓다
          ⇒ ★★두 번 ★누르면 ★같은 끝에 ★닿는다. ★★그 길이 ★★사용자 ★손에 ★있다.
     ⑷ ★전체·즐겨찾기    ⇒ ★★아무것도 (★⑵ 와 ★같은 꼴로 ★처리했다로 ★돌려준다)
   ⛔`→` 는 ★★건드리지 ★않는다 — ★★현빈이 ★요구한 것은 ★«닫기»뿐이고 ★★`→` 는 ★이미 ★만족한다.
     ★그 ★대칭(★접힌 폴더에서 ★`→` = ★펴기만)은 ★★`1011t1d-b` 로 ★남긴다 ⇒ ★★E6 가 ★그 ★선을 ★잠근다. */
function _tplNavCollapse() {
  if (!_browserOpen || _depth !== 1) return false;
  const items = _treeItems();
  const el = items[_treeCursor];
  if (!el) return false;

  /* ⑶ ★범주 — ★★커서만 ★부모로 */
  if (el.classList.contains('tb-tree-cat')) {
    const header = el.closest('.tb-tree-folder')?.querySelector('.tb-tree-folder-header');
    const i = header ? items.indexOf(header) : -1;
    if (i < 0) return true;              /* ★부모를 ★못 찾아도 ★★키는 ★먹는다(★D4) */
    _treeCursor = i;
    _paintTreeCursor();
    return true;
  }

  /* ⑷ ★전체·즐겨찾기 — ★★접을 ★것이 ★없다 */
  if (!el.classList.contains('tb-tree-folder-header')) return true;

  const folder = el.dataset.folder;
  /* ⑵ ★이미 ★접혀 ★있다 — ★★아무것도 ★안 바꾼다 */
  if (!_expandedFolders.has(folder)) return true;

  /* ⑴ ★접는다 — ★★모델을 ★고치고 ★다시 ★그린다(⛔`classList` 만 ★고치지 ★않는다) */
  _expandedFolders.delete(folder);
  _renderBrowserTree();
  /* ★★다시 그린 ★뒤 ★커서를 ★★그 폴더 헤더로 ★되돌린다 — ★★항목 수가 ★줄었으니 ★★자리가 ★밀린다 */
  const after = _treeItems();
  const j = after.findIndex(x => x.classList.contains('tb-tree-folder-header') && x.dataset.folder === folder);
  if (j >= 0) _treeCursor = j;
  _paintTreeCursor();
  return true;
}

/* ★★★뎁스2 → ★뎁스1 (`←`) — ⛔검색어를 ★★안 지운다(★M1) · ⛔선택도 ★★안 버린다(★M2) */
function _tplNavToTree() {
  if (!_browserOpen) return false;
  const items = _treeItems();
  if (!items.length) return false;
  _depth = 1;
  if (_treeCursor < 0 || _treeCursor >= items.length) _treeCursor = _treeIndexOfCurrentFilter();
  _paintTreeCursor();
  return true;
}

/* ★★★뎁스1 에서 ★↑↓ — ★★양 끝에서 ★멈춘다(★순수 핵이 ★판정한다) */
function _tplNavTreeMove(dir) {
  if (!_browserOpen || _depth !== 1) return false;
  const items = _treeItems();
  const next = window.tplNavMove(_treeCursor, items.length, dir);
  if (next < 0) return false;
  const moved = next !== _treeCursor;
  _treeCursor = next;
  _paintTreeCursor();
  return moved || true;   // ★★양 끝에서도 ★«처리했다» — ⛔캐럿으로 ★새지 ★않게(D4)
}

/* ★★★뎁스1 → ★뎁스2 (`→`·`Enter`·`⌘↓`) — ★★거름이 ★바뀔 때만 ★해제·선택버림 */
function _tplNavEnter() {
  if (!_browserOpen || _depth !== 1) return false;
  const items = _treeItems();
  const el = items[_treeCursor];
  if (!el) return false;
  const next = _treeItemFilter(el);
  const changed = !window.tplNavSameFilter(_browserFilter, next);
  if (window.tplNavShouldClearSearch('enter', _browserFilter, next)) _clearBrowserSearch();
  if (window.tplNavShouldDropSelection('enter', _browserFilter, next)) {
    _browserSelected = null;
    _hidePreview();
  }
  if (changed) {
    _browserFilter = next;
    _renderBrowserTree();     // ★거름이 바뀌면 ★`active`·펴짐이 ★다시 서야 한다
  }
  _depth = 2;
  _treeItems().forEach(x => x.classList.remove('tb-tree-cursor'));
  _renderBrowserCards();
  return true;
}

/* ★★시험 이음새 — ★★읽기 전용. ★선례: `window.__autoSaveDeferState` 등 (★레포에 ★여럿 있다).
   ⇒ ★★DOM 검사가 ★★«무엇이 ★섰나»를 ★★눈이 ★아니라 ★★수로 ★읽게 ★한다. */
/* ★★시험 이음새 — ★★선택이 ★★패널 ★밖에서 ★바뀌면 ★★단추 상태를 ★다시 ★맞춘다.
   ★★앱에서는 ★`_syncInsertBtn()` 이 ★★카드 고를 때·열 때 ★불린다(★`:198`·`:586`·`:853`)
   ⇒ ★★검사가 ★★선택만 ★바꾸는 장면을 ★세울 때 ★★이 문이 ★필요하다. ★★읽기 전용이 ★아니라 ★★«다시 맞추기»다. */
window.__syncReplace = () => _syncInsertBtn();

window.__tplNavState = () => ({
  depth: _depth,
  cursor: _treeCursor,
  itemCount: _treeItems().length,
  itemLabels: _treeItems().map(el => (el.querySelector('.tb-tree-label')?.textContent || '').trim()),
  filter: { ..._browserFilter },
  selected: _browserSelected,
  searchQ: _browserSearchQ,
  /* ★★★1011t1d — ★★«펴짐»을 ★★«눈»이 ★아니라 ★★«수»로 ★읽게 ★한다(★지디 ＋).
     ★★★두 칸을 ★★따로 ★낸다 — ★★그게 ★이 이음새의 ★값이다:
       ★`expanded`      = ★★★화면(DOM)의 ★참값   ★`.tb-tree-folder.expanded` 의 ★`data-folder`
       ★`expandedModel` = ★★★모델의 ★참값       ★`_expandedFolders` (★★없으면 ★`null`)
     ⇒ ★★검사가 ★★★«둘이 ★같나»를 ★걸 수 ★있다 ⇒ ★★★«DOM 만 ★고친 ★처방»이 ★★통과하지 ★못한다.
     ★★그리고 ★★`null` 은 ★★«모델이 ★아직 ★없다»다 — ⛔«비었다(빈 배열)»와 ★섞지 ★마라. */
  expanded: [...document.querySelectorAll('.tb-tree-folder.expanded')].map(el => el.dataset.folder),
  expandedModel: (typeof _expandedFolders === 'undefined' || !_expandedFolders)
    ? null : [..._expandedFolders],
  /* ★커서가 ★★«무엇»에 ★서 있나 — ★★`←` 의 ★갈래가 ★이것으로 ★갈린다.
     ⛔«몇 번째»(cursor)만으로는 ★★폴더 헤더인지 ★범주인지 ★모른다. */
  cursorClass: (() => {
    const el = _treeItems()[_treeCursor];
    if (!el) return null;
    for (const k of ['tb-tree-starred', 'tb-tree-all', 'tb-tree-folder-header', 'tb-tree-cat']) {
      if (el.classList.contains(k)) return k;
    }
    return el.className || '(알 수 없음)';
  })(),
  cursorFolder: (_treeItems()[_treeCursor]?.dataset.folder) ?? null,
});

/* ── 패널 크기 한계 ── ★리사이즈 핸들과 「창에서 되돌아온 크기」가 «같은» 한계를 써야 한다.
   따로 두면 떼었다 붙일 때마다 서로 다른 값으로 잘려 크기가 야금야금 어긋난다. */
const TPL_MIN_W = 280, TPL_MAX_W = 700;
const TPL_MIN_H = 300;
const _tplMaxH = () => window.innerHeight * 0.9;   // 편집기 창 높이에 매여 있어 «부를 때» 잰다

/* ── 즐겨찾기 헬퍼 ── */
function _getStarred() {
  try { return new Set(JSON.parse(localStorage.getItem('tpl-starred') || '[]')); }
  catch { return new Set(); }
}
function _setStarred(set) {
  localStorage.setItem('tpl-starred', JSON.stringify([...set]));
}

function openTemplateBrowser() {
  const panel = document.getElementById('tpl-browser');
  if (!panel) return;
  _browserOpen = true;
  panel.style.display = 'flex';
  if (!panel.dataset.userMoved) {
    // 좌측 패널의 오른쪽 끝 기준 — 패널이 접히면(margin-left 음수) right가 0이 되어
    // 브라우저도 화면 왼쪽에 붙는다. width 기준이면 접힘 상태에서 240px 떠버림.
    const leftPanel = document.getElementById('panel-left');
    const leftW = leftPanel ? Math.max(0, leftPanel.getBoundingClientRect().right) : 240;
    panel.style.left = (leftW + 4) + 'px';
    panel.style.top = '44px';
  }
  requestAnimationFrame(() => panel.classList.add('open'));
  document.getElementById('templates-section-header')?.classList.add('browser-open');
  // 검색어 초기화 — _browserSearchQ는 모듈 전역이라 닫아도 살아남는다. 초기화하지 않으면
  // 다음에 열었을 때 «검색창은 비어 보이는데» 카드만 걸러져 「트리 14인데 목록 0」이 된다.
  // (트리는 검색을 무시하고 세므로 숫자가 어긋나 보이는 그 증상.)
  _browserSearchQ = '';
  const _searchInput = document.getElementById('tpl-browser-search');
  if (_searchInput) _searchInput.value = '';
  /* ★★모드도 ★★같이 ★되돌린다 — ★★`_browserSearchMode` 도 ★★모듈 전역이라 ★닫아도 ★살아남는다.
     ⛔안 되돌리면 ★★위 주석의 ★그 증상이 ★★모드로 ★★다시 생긴다:
       ★★select 는 ★「태그」로 ★보이는데(★DOM 은 ★살아 있다) ★★검색어는 ★비어 ★★사람은 ★까닭을 ★못 본다.
     ★★그래서 ★★«변수»와 ★«보이는 칸» ★★둘을 ★★같이 ★맞춘다 — ★★검색어 쪽과 ★꼴이 ★같다. */
  _browserSearchMode = 'all';
  const _searchMode = document.getElementById('tpl-browser-search-mode');
  if (_searchMode) _searchMode.value = 'all';
  /* 정렬 열쇠는 되돌리지 않고 «기억값»을 읽는다(1012t1Z2 — 아래 `tplSortLoad`) ＋ `<option>` 을 명부에서 그린다.
     ⇒ HTML 엔 빈 `<select>` 만 두고 목록은 `_tpl-sort.js` 가 쥔다
       ⇒ 두 창의 마크업이 명부와 갈라질 수가 없다.
     기억값이 없거나 명부에 없으면 기본 열쇠다. */
  /* ★★뎁스·커서도 ★되돌린다 — ★열면 ★★뎁스2(첫 카드 자동선택)가 ★기존 거동이다 */
  _depth = 2;
  _treeCursor = -1;
  _browserSort = window.tplSortLoad?.() || 'default';
  const _sortSel = document.getElementById('tpl-browser-sort');
  if (_sortSel) _sortSel.innerHTML = window.tplSortOptionsHtml(_browserSort);
  _renderBrowserTree();
  _renderBrowserCards();
  _syncInsertBtn();
  document.getElementById('tpl-browser-search')?.focus();
}

/* ★★닫기는 ★«끝내는 길»을 ★★둘로 둔다 — ★transitionend ＋ ★여유 타이머. ★★멱등이다(먼저 온 쪽만 한 번).
 *  ★★왜 (실측 2026-10-11 · t3frame):
 *    초판은 `transitionend` ＋ `{ once: true }` «하나»에 `display='none'` 을 매달았다. 그런데
 *    openTemplateBrowser 가 `requestAnimationFrame` 으로 `.open` 을 붙이므로(아래 그 줄),
 *    ★★«열자마자 닫으면» opacity 가 아직 0 근처라 ★변화가 없고 ⇒ ★transitionend 가 ★안 온다
 *    ⇒ ★그 리스너는 ★★영영 안 깨어나고 `display` 가 ★★`flex` 로 ★남는다.
 *    ★잰 값: 열자마자 닫기 ⇒ 500ms 뒤에도 display=flex · opacity=0 · _browserOpen=false
 *            열고 500ms(전환 끝) 뒤 닫기 ⇒ display=none  (Esc·닫는 단추·reduced-motion 모두 같다)
 *    ⇒ ★★«reduced-motion 탓»이 ★아니다 — 그 축은 따로 재서 ★무죄로 가렸다(그 회차 C6).
 *  ★★★2026-10-13 ★정정 (지디 · ★탐침 실측 ×3) — ★위 318행의 ★「transitionend 가 ★안 온다」는 ★★틀렸다.
 *    ★잰 값: 열자마자 닫기 ⇒ ★`transitionend{propertyName:'opacity', target:panel}` 가 ★★23ms·25ms 에 ★★온다
 *            (★3회 중 ★2회. ★나머지 1회는 ★안 왔다 — ★★오는지 ★자체가 ★판마다 ★갈린다.)
 *            그때 ★opacity = ★0 / 0.0235 / 0.0204 ⇒ ★여는 전환이 ★거의 ★안 돈 채 ★거꾸로 돌아 ★곧 끝난다.
 *    ⇒ ★★그래서 ★★둘째 길(여유 타이머)은 ★여전히 ★필요하다 — ★★다만 ★까닭이 ★★«안 온다»가 ★아니라
 *      ★★«올지 안 올지 ★모른다» 다. ★초판 리스너가 ★안 깨어난 ★증상은 ★맞았고 ★까닭 서술만 ★틀렸다.
 *    ⇒ ★★사람이 겪는 해악은 ★★없다 — ★그 판은 ★opacity 가 ★이미 ★0 이라 ★일찍 ★`display:none` 이 ★되는 쪽이 ★옳다.
 *      (★검사 B7 이 ★그 일찍 끊김을 ★결함으로 ★읽어 ★흔들렸다 ⇒ ★★B7 의 ★장면에 ★전제 ⓐ 를 ★더해 ★고쳤다.)
 *  ★★사람이 겪는 해악 = ★`pointer-events:none` 은 ★★«탭 순서»를 ★안 뺀다 ⇒ 보이지 않는 패널의
 *    검색칸·단추로 ★★키보드 포커스가 ★사라진다. 그래서 `display:none` 까지 ★반드시 가야 한다.
 *  ⛔CSS 의 `transition` 을 지우는 쪽으로 풀지 않았다(꾸밈을 죽이는 처방) · ⛔여는 쪽 rAF 도 무죄라 안 건드렸다.
 *  ★리스너를 ★이름 있는 자로 두고 ★★두 길 ★모두에서 ★뗀다 — `{ once: true }` 가 안 깨어나면 ★리스너가 ★쌓인다.
 *  ★`transitionend` 는 ★자식에서도 ★올라온다 ⇒ ★`target`·`propertyName` 을 ★가려 ★조기 종료를 막는다. */
/* ★★여유 타이머의 ★시간을 ★★«CSS 에서 ★끌어온다» — ⛔숫자를 ★여기 ★또 적지 ★않는다.
 *  ★왜 (지디 2026-10-11): 초판은 `260` 을 ★박았는데 ★CSS 도 `0.2s` 라 ★적는다 ⇒ ★★명부가 ★둘이다.
 *    ★그러면 ★누가 ★꾸밈을 ★늘릴 때 ★★한쪽만 ★고쳐져 ★타이머가 ★★이르게 ★끊는다(★전환이 ★보이다 ★잘린다).
 *    ⇒ ★★파생시켜 ★하나로. ★이제 ★CSS 를 ★바꾸면 ★★타이머가 ★자동으로 ★따라간다.
 *  ★`transition-duration`·`transition-delay` 는 ★★콤마 ★목록일 수 있다 ⇒ ★★쌍별 합의 ★★최대를 쓴다.
 *  ★여유 ★60ms — ★전환이 ★끝나고 ★`transitionend` 가 ★올 ★틈. ★이 수만 ★여기 산다(★CSS 에 ★대응물이 ★없다). */
const TPL_CLOSE_SLACK_MS = 60;

function _tplCloseWaitMs(panel) {
  const cs = getComputedStyle(panel);
  const nums = (str) => String(str || '').split(',').map((v) => parseFloat(v) || 0);
  const dur = nums(cs.transitionDuration);
  const dly = nums(cs.transitionDelay);
  let max = 0;
  for (let i = 0; i < dur.length; i++) max = Math.max(max, dur[i] + (dly[i] || 0));
  return Math.round(max * 1000) + TPL_CLOSE_SLACK_MS;
}

function closeTemplateBrowser() {
  const panel = document.getElementById('tpl-browser');
  if (!panel) return;
  panel.classList.remove('open');
  document.getElementById('templates-section-header')?.classList.remove('browser-open');
  let _fin = false;
  let _timer = 0;
  const _onEnd = (ev) => {
    if (ev.target !== panel || ev.propertyName !== 'opacity') return;
    _finish();
  };
  function _finish() {
    if (_fin) return;
    _fin = true;
    panel.removeEventListener('transitionend', _onEnd);
    if (_timer) clearTimeout(_timer);
    if (!_browserOpen) panel.style.display = 'none';
  }
  panel.addEventListener('transitionend', _onEnd);
  _timer = setTimeout(_finish, _tplCloseWaitMs(panel));
  _browserOpen = false;
}

function toggleTemplateBrowser() {
  _browserOpen ? closeTemplateBrowser() : openTemplateBrowser();
}

/* ── 검색 상태 ──
   트리 카운트는 «전체 재고» 기준이고 카드만 검색으로 걸러진다. 검색 중이라는 사실이
   화면에 없으면 그 차이가 「트리 14인데 목록 0」이라는 버그로 읽힌다.
   → ⑴검색 중임을 카드 영역 맨 위에 명시 ⑵트리 항목을 고르면 검색을 자동 해제.
   (트리 카운트 산출 방식 자체는 바꾸지 않는다 — 타이핑마다 트리가 흔들리는 UX 회피.)

   ★★★⑵ 의 «고르면»은 «거름이 바뀌는 진입»이다 (2026-10-11 · b1 키보드 이동 신설).
     ⛔위 줄을 지우지 않았다 — ⑵ 는 «폐기»가 아니라 ★날카로워졌다.
     ★커서 이동(←·↑·↓)은 «고르는» 것이 아니므로 해제하지 않는다 —
       현빈 원문이 «키워드 입력 후 방향키 좌측»이라, 그 흐름에서 검색이 살아 있어야 한다.
     ★같은 항목으로 재진입할 때도 해제하지 않는다(거름이 안 바뀌면 새로 0 이 될 수 없다).
     ⇒ ★규약의 목적(0건 방지)은 그대로 지켜진다.
     ⇒ ★그 «살려 둔 대가»는 «검색 중» 배지가 갚는다(이 파일의 _searchBadge) — 단언 D5 가 그 칸을 잰다.
     ⛔클릭 경로(:232·:244·:259)의 _clearBrowserSearch() 는 ★한 줄도 안 건드렸다 —
       그건 «다른 요구»다(지디 M1 까닭 ⒥). 판정하는 자리는 _tpl-nav.js 한 자리다. */
function _clearBrowserSearch() {
  if (!_browserSearchQ) return false;
  _browserSearchQ = '';
  const input = document.getElementById('tpl-browser-search');
  if (input) input.value = '';
  return true;
}

/* ── 트리 렌더 ── */
function _renderBrowserTree() {
  const tree = document.getElementById('tpl-browser-tree');
  if (!tree) return;
  const templates = loadTemplates();

  // 폴더 → 카테고리 계층 구조 계산
  /* ★폴더 «목록»은 listTemplateFolders(template-system.js) 한 곳 — 빈 폴더(명부)도 여기서 온다.
     개수만 템플릿에서 센다. 순서도 그 목록을 따른다. */
  const folderMap = {};
  (window.listTemplateFolders?.(templates) || []).forEach(f => { folderMap[f] = {}; });
  templates.forEach(t => {
    const f = t.folder || '기타';
    const c = t.category || '기타';
    if (!folderMap[f]) folderMap[f] = {};
    if (!folderMap[f][c]) folderMap[f][c] = 0;
    folderMap[f][c]++;
  });

  const totalCount = templates.length;
  const starredSet = _getStarred();
  const starredCount = templates.filter(t => starredSet.has(t.id)).length;

  let html = `
    <div class="tb-tree-item tb-tree-starred ${_browserFilter.starred ? 'active' : ''}"
         data-action="starred">
      <span class="tb-tree-star-icon">★</span>
      <span class="tb-tree-label">즐겨찾기</span>
      <span class="tb-tree-count">${starredCount}</span>
    </div>
    <div class="tb-tree-item tb-tree-all ${!_browserFilter.starred && _browserFilter.folder === '전체' ? 'active' : ''}"
         data-folder="전체" data-cat="전체">
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5">
        <rect x="1" y="2" width="8" height="7" rx="1"/><path d="M3 2V1.5a1 1 0 011-1h2a1 1 0 011 1V2"/>
      </svg>
      <span class="tb-tree-label">전체</span>
      <span class="tb-tree-count">${totalCount}</span>
    </div>`;

  /* ★★★«진입하면 ★펴진다»를 ★★★여기 ★한 자리에서만 ★유지한다 — ★위 ★1011t1d 주석 ★참조.
     ⛔거름을 ★넣는 ★여섯 자리에 ★흩으면 ★★그게 ★여섯 벌 ★명부가 된다. */
  const _entered = _browserFilter.folder !== _expansionDecidedFor;
  /* ⛔★★`'전체'`·`즐겨찾기` 는 ★★★«폴더»가 ★아니다 — ★`folderMap` 에 ★없다.
     ★★넣으면 ★★모델에만 ★있고 ★★DOM 엔 ★없는 ★이름이 ★생긴다(★261011 ★E2 ★빨강: ★DOM [] · ★모델 ["전체"]).
     ⇒ ★★★모델의 ★★«영역»을 ★★진짜 ★폴더로 ★묶는다. */
  if (_entered && _browserFilter.folder
      && Object.prototype.hasOwnProperty.call(folderMap, _browserFilter.folder)) {
    _expandedFolders.add(_browserFilter.folder);
  }
  /* ★★★묵은 이름을 ★솎는다 — ★폴더를 ★지우거나 ★이름을 ★바꾸면 ★★모델에 ★유령이 ★남는다.
     ⇒ ★★이 한 줄이 ★★«모델 == DOM» 을 ★★항상 ★참으로 ★만든다(★검사가 ★그걸 ★단언한다). */
  for (const f of [..._expandedFolders]) {
    if (!Object.prototype.hasOwnProperty.call(folderMap, f)) _expandedFolders.delete(f);
  }
  _expansionDecidedFor = _browserFilter.folder;

  Object.entries(folderMap).forEach(([folder, cats]) => {
    const folderTotal = Object.values(cats).reduce((a, b) => a + b, 0);
    const folderActive = _browserFilter.folder === folder;
    /* ★★★단일 참값 — ⛔`folderActive ||` 를 ★★붙이지 ★마라(★«거름인 폴더»를 ★못 닫는다) */
    const isExpanded = _expandedFolders.has(folder);

    html += `
    <div class="tb-tree-folder ${isExpanded ? 'expanded' : ''}" data-folder="${_esc(folder)}">
      <div class="tb-tree-folder-header ${folderActive && _browserFilter.category === '전체' ? 'active' : ''}"
           data-folder="${_esc(folder)}" data-cat="전체">
        <svg class="tb-tree-chevron" width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="currentColor" stroke-width="1.8">
          <polyline points="2,2 6,4 2,6"/>
        </svg>
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M1 3.5h8v5a1 1 0 01-1 1H2a1 1 0 01-1-1V3.5z"/>
          <path d="M1 3.5l1.3-2h3.4l1.3 2"/>
        </svg>
        <span class="tb-tree-label">${_esc(folder)}</span>
        <span class="tb-tree-count">${folderTotal}</span>
      </div>
      <div class="tb-tree-cats">`;

    Object.entries(cats).forEach(([cat, cnt]) => {
      const catActive = folderActive && _browserFilter.category === cat;
      html += `
        <div class="tb-tree-cat ${catActive ? 'active' : ''}"
             data-folder="${_esc(folder)}" data-cat="${_esc(cat)}">
          <span class="tb-tree-dot"></span>
          <span class="tb-tree-label">${_esc(cat)}</span>
          <span class="tb-tree-count">${cnt}</span>
        </div>`;
    });

    html += `</div></div>`;
  });

  tree.innerHTML = html;
  _wireTreeContextMenu(tree);

  // 즐겨찾기 항목 클릭
  tree.querySelector('.tb-tree-starred')?.addEventListener('click', e => {
    e.stopPropagation();
    _clearBrowserSearch();   // 트리로 이동 = 검색 종료(남은 검색어가 결과를 0으로 만드는 것 방지)
    _browserFilter = { folder: '전체', category: '전체', tag: null, starred: true };
    _browserSelected = null;
    _hidePreview();
    _renderBrowserTree();
    _renderBrowserCards();
  });

  // 전체 / 카테고리 클릭 → 필터 적용
  tree.querySelectorAll('.tb-tree-all, .tb-tree-cat').forEach(el => {
    el.addEventListener('click', e => {
      e.stopPropagation();
      _clearBrowserSearch();
      _browserFilter = { folder: el.dataset.folder, category: el.dataset.cat, tag: null, starred: false };
      _browserSelected = null;
      _hidePreview();
      _renderBrowserTree();
      _renderBrowserCards();
    });
  });

  // 폴더 헤더 클릭 → 접기/펼치기 + 폴더 전체 필터
  tree.querySelectorAll('.tb-tree-folder-header').forEach(header => {
    header.addEventListener('click', e => {
      e.stopPropagation();
      /* ★★★클릭 토글도 ★★★같은 Set 을 ★고친다 — ⛔DOM 만 ★고치면 ★★다음 ★다시 그리기가 ★덮는다.
         ★★그게 ★★«전부터 ★있던 ★흠»이었다(★E5 가 ★★고치기 ★전 판에서 ★★빨강이었다). */
      const folderEl = header.closest('.tb-tree-folder');
      const _f = header.dataset.folder;
      if (_expandedFolders.has(_f)) _expandedFolders.delete(_f); else _expandedFolders.add(_f);
      folderEl?.classList.toggle('expanded', _expandedFolders.has(_f));
      _clearBrowserSearch();
      // 폴더 선택도 적용
      _browserFilter = { folder: header.dataset.folder, category: '전체', tag: null, starred: false };
      /* ★★★이 갈래는 ★★펴짐을 ★★★스스로 ★정했다(★바로 위 ★토글) ⇒ ★★그렇다고 ★알린다.
         ⛔안 알리면 ★★다음 ★다시 그리기가 ★★이 거름 변화를 ★★«진입»으로 ★읽어 ★★다시 ★펴 버린다.
         ★★이 갈래가 ★★트리를 ★다시 ★안 그리기 때문에(★아래 ★「트리 재렌더 없이」) ★★여기서 ★맞춘다. */
      _expansionDecidedFor = _browserFilter.folder;
      _browserSelected = null;
      _hidePreview();
      _renderBrowserCards();
      // 활성 표시만 갱신 (트리 재렌더 없이)
      tree.querySelectorAll('.tb-tree-all, .tb-tree-folder-header, .tb-tree-cat').forEach(el => el.classList.remove('active'));
      header.classList.add('active');
    });
  });
}

/* ── 트리 우클릭: 새 폴더 · 이름 바꾸기 · 폴더 지우기 (2026-09-30, 현빈) ────────────────
 * 규칙(만들기·바꾸기·지우기 가능 여부와 까닭)은 template-system.js 폴더 명부 절이 «정본»이다.
 * 여기는 손잡이만: 메뉴는 블럭 우클릭 메뉴와 같은 모습(.bcm-item), 이름은 «그 자리»에서 적는다
 * (⛔prompt()/네이티브 모달 금지 — 앱이 멈춘다). Enter 확정 · Esc 취소. */
let _treeMenu = null;
function _closeTreeMenu() { if (_treeMenu) _treeMenu.style.display = 'none'; }
function _treeMenuEl() {
  if (_treeMenu) return _treeMenu;
  const m = document.createElement('div');
  m.id = 'tb-tree-ctx';
  m.style.cssText = 'display:none;position:fixed;z-index:10001;min-width:140px;background:#1a1a1a;border:1px solid #333;border-radius:6px;padding:4px 0;box-shadow:0 4px 16px rgba(0,0,0,0.4);';
  document.body.appendChild(m);
  document.addEventListener('click', _closeTreeMenu);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') _closeTreeMenu(); });
  _treeMenu = m;
  return m;
}

function _treeInlineInput(host, initial, onCommit) {
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'tb-tree-input';
  input.value = initial || '';
  input.placeholder = '폴더 이름';
  host.replaceChildren(input);
  let done = false;
  const finish = (commit) => {
    if (done) return;
    done = true;
    const v = input.value.trim();
    if (commit && v && v !== (initial || '')) {
      const r = onCommit(v);
      if (r && !r.ok) window.showToast?.('⚠️ ' + r.reason);
    }
    _renderBrowserTree();
    _renderBrowserCards();
  };
  input.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter') { e.preventDefault(); finish(true); }
    else if (e.key === 'Escape') { e.preventDefault(); finish(false); }
  });
  input.addEventListener('blur', () => finish(true));
  ['click', 'mousedown', 'contextmenu'].forEach(t => input.addEventListener(t, e => e.stopPropagation()));
  input.focus();
  input.select();
}

function _startNewFolder(tree) {
  const row = document.createElement('div');
  row.className = 'tb-tree-folder-header tb-tree-editing';
  tree.appendChild(row);
  _treeInlineInput(row, '', name => window.createTemplateFolder?.(name));
}

function _startRenameFolder(header) {
  const from = header.dataset.folder;
  const label = header.querySelector('.tb-tree-label');
  if (!label) return;
  header.classList.add('tb-tree-editing');
  _treeInlineInput(label, from, to => {
    const r = window.renameTemplateFolder?.(from, to);
    if (r?.ok && _browserFilter.folder === from) _browserFilter = { ..._browserFilter, folder: r.name };
    return r;
  });
}

function _deleteFolder(name) {
  const r = window.deleteTemplateFolder?.(name);
  if (r && !r.ok) { window.showToast?.('⚠️ ' + r.reason); return; }
  if (_browserFilter.folder === name) _browserFilter = { folder: '전체', category: '전체', tag: null, starred: false };
  _renderBrowserTree();
  _renderBrowserCards();
}

function _wireTreeContextMenu(tree) {
  if (tree._ctxWired) return;
  tree._ctxWired = true;
  tree.addEventListener('contextmenu', e => {
    if (e.target.closest?.('.tb-tree-input')) return;
    e.preventDefault();
    e.stopPropagation();
    const header = e.target.closest?.('.tb-tree-folder-header');
    const folder = header?.dataset.folder;
    const m = _treeMenuEl();
    const item = (act, label) => `<div class="bcm-item" data-tree-act="${act}">${label}</div>`;
    m.innerHTML = item('new', '새 폴더')
      + (folder ? item('rename', '이름 바꾸기') + item('delete', '폴더 지우기') : '');
    m.onclick = ev => {
      const act = ev.target.closest?.('[data-tree-act]')?.dataset.treeAct;
      if (!act) return;
      ev.stopPropagation();
      _closeTreeMenu();
      if (act === 'new') _startNewFolder(tree);
      else if (act === 'rename' && header) _startRenameFolder(header);
      else if (act === 'delete' && folder) _deleteFolder(folder);
    };
    m.style.display = 'block';
    m.style.left = Math.min(e.clientX, window.innerWidth - m.offsetWidth - 8) + 'px';
    m.style.top = Math.min(e.clientY, window.innerHeight - m.offsetHeight - 8) + 'px';
  });
}

function _wireSearchClear(container) {
  container.querySelector('#tb-search-clear')?.addEventListener('click', e => {
    e.stopPropagation();
    if (_clearBrowserSearch()) _renderBrowserCards();
  });
}

/* ── 카드 렌더 ── */
function _renderBrowserCards() {
  const container = document.getElementById('tpl-browser-cards');
  if (!container) return;
  let templates = loadTemplates();
  const _totalCount = templates.length;   // 배지의 「N개 중」 분모 = 트리가 세는 것과 같은 전수

  // 즐겨찾기 필터
  if (_browserFilter.starred) {
    const starred = _getStarred();
    templates = templates.filter(t => starred.has(t.id));
  }

  // 폴더/카테고리 필터
  if (_browserFilter.folder !== '전체') {
    templates = templates.filter(t => (t.folder || '기타') === _browserFilter.folder);
  }
  if (_browserFilter.category !== '전체') {
    templates = templates.filter(t => (t.category || '기타') === _browserFilter.category);
  }

  // ★★검색 필터 — ★★식은 ★★`_tpl-search.js` ★한 자리에 ★산다. ⛔여기서 ★다시 적지 ★마라.
  //   ★★두 축이 ★★직교로 ★선다: ★★모드(어느 칸에 대보나) × ★★AND(낱말이 여럿이면 전부 만족).
  //   ★★옛 줄은 ★★낱말 ★하나를 ★★넷에 ★OR 로 ★댔다 ⇒ ★★`qna demo` 가 ★★«그 문자열 그대로»를 ★찾아 ★0건이었다.
  //   ⚠️★`.trim()` 게이트를 ★★뗐다 — ★★`tplSearchFilter` 가 ★★«구분자만»도 ★★∅ 로 ★가른다(★`&`·`,,`·공백).
  //      ⇒ ★★그게 ★★「낱말 0개면 ★전체가 ★보인다」의 ★집행 자리다.
  templates = window.tplSearchFilter(templates, _browserSearchQ, _browserSearchMode);

  // 태그 칩 목록 렌더링 (태그 필터 적용 전 — 모든 가용 태그를 보여주기 위함)
  _renderTagChips(templates);

  // 태그 칩 필터
  if (_browserFilter.tag) {
    templates = templates.filter(t => (t.tags || []).includes(_browserFilter.tag));
  }

  /* ★★정렬 — ★★«거르기가 ★전부 ★끝난 ★뒤», ★배지·그리기 ★앞. ★식은 ★`_tpl-sort.js` ★한 자리.
     ★★★기본 열쇠는 ★★`'default'` 이고 ★★★`cmp` 가 ★`null` 이라 ★★`sort` 를 ★★아예 ★안 부른다
       ⇒ ★★그래서 ★★«보이는 차례»가 ★★구조적으로 ★안 바뀐다 — ⛔«데이터가 ★협조해서»가 ★아니다.
     ★★잠그는 자 = ★★`tests/unit/tpl-browser-sort.test.mjs` 의 ★★`F1`·`F1a`(★sort 호출 ★0회를 ★행위로 센다).

     ⛔⛔★이 자리에 ★있던 ★옛 주석은 ★★★거짓이었다 — ★지디가 ★F4 에서 ★잡았다(2026-10-11):
       ★옛 글: 「★기본 `recent` 는 ★«지금 차례»와 ★같은 뜻이다 … ⇒ ★보이는 차례를 ★안 바꾼다(★검사 F1)」
       ⑴ 「★기본 ★`recent`」      ⇒ ★★거짓. ★★이 파일 ★`:26` 이 ★★`let _browserSort = 'default'` 다
       ⑵ 「★`unshift` 한다」      ⇒ ★★참 (★아래 ★실측)
       ⑶ 「★(검사 F1)」           ⇒ ★★거짓. ★★F1 은 ★그 사이 ★★«다른 것»을 ★잠그도록 ★다시 써졌다
       ⇒ ★★★한 주석에 ★참 하나 · ★거짓 둘. ★★★그리고 ★그 거짓이 ★★«무엇이 ★잠그나»를 ★가리켰다
         ⇒ ★★다음 사람이 ★★그 이름을 ★믿는다. ⇒ ★★★«약속한 ★단언»은 ★★쓰기 ★전까진 ★★없는 것이다.
       ⇒ ★★그래서 ★★`tpl-nav-keys`·`tpl-browser-sort` 에 ★★★«주석이 ★부르는 ★검사 이름이 ★실재하나»를
         ★★전수로 ★재는 칸을 ★세웠다(★`tests/unit/comment-test-names.test.mjs`). */
  templates = window.tplSortApply(templates, _browserSort);

  // 검색 중 배지 — 트리 카운트(전수)와 카드 개수가 왜 다른지 화면에 글자로 남긴다.
  // 기존 태그칩 바(.tpl-browser-tag-chips)와 칩(.tb-tag-chip)을 그대로 재사용 — 새 CSS 없음.
  const _searchBadge = _browserSearchQ.trim()
    ? `<div class="tpl-browser-tag-chips" style="display:flex">
         <span class="tb-tag-chip active">"${_esc(_browserSearchQ.trim())}" 검색 중 · ${_totalCount}개 중 ${templates.length}개</span>
         <span class="tb-tag-chip" id="tb-search-clear" title="검색어를 지우고 전체를 다시 봅니다">해제</span>
       </div>`
    : '';

  if (!templates.length) {
    container.innerHTML = _searchBadge + '<div class="tb-cards-empty">템플릿이 없습니다</div>';
    _wireSearchClear(container);
    return;
  }

  // 현재 선택 항목이 필터된 목록에 더 이상 없으면 선택 해제
  if (_browserSelected && !templates.some(t => t.id === _browserSelected)) {
    _browserSelected = null;
    _hidePreview();
    _syncInsertBtn();
  }

  const starred = _getStarred();
  container.innerHTML = _searchBadge + templates.map(tpl => {
    const isSelected = _browserSelected === tpl.id;
    const isStarred  = starred.has(tpl.id);
    /* 공용(모든 계정 공유) 템플릿 — 읽기전용이다. 수정·삭제 입구를 «비활성»으로 두고 이유를 title 에 적는다.
       ⛔버튼을 아예 없애면 「왜 나만 안 되지」가 된다. 보이되 못 누르는 쪽이 설명이 된다. */
    const isShared   = tpl._scope === 'shared';
    const thumbColor = (tpl.type === 'section' || tpl.type === 'subsection') ? '#8B5CF6'
                     : tpl.type === 'block' ? '#F59E0B'
                     : '#555';
    return `
      <div class="tb-card ${isSelected ? 'selected' : ''}" data-tpl-id="${_esc(tpl.id)}" title="${_esc(tpl.name)}">
        <div class="tb-card-thumb">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="${thumbColor}" stroke-width="1.2">
            <rect x="1" y="1" width="12" height="12" rx="1.5"/>
            <line x1="1" y1="5" x2="13" y2="5"/>
            <line x1="4" y1="1" x2="4" y2="5"/>
          </svg>
        </div>
        <div class="tb-card-info">
          <span class="tb-card-name">${_esc(tpl.name)}</span>
          <span class="tb-card-meta">${_esc(tpl.category || '')}${tpl.folder ? ' · ' + _esc(tpl.folder) : ''}</span>
          ${isShared ? '<span class="tb-card-shared" title="모든 계정이 함께 쓰는 공용 템플릿 — 수정·삭제할 수 없습니다">공용</span>' : ''}
          ${/* ★⑺ tb-card-edit-btn(현빈 09-30 「템플릿에서 수정이 안 되는데 뭐 때문에」) — 막힌 까닭을 «보이게». 배지·hover 만으론 까닭이 안 읽혔다. */
             isShared ? '<span class="tb-card-meta tb-card-shared-why">공용 템플릿이라 수정·삭제할 수 없습니다</span>' : ''}
        </div>
        <div class="tb-card-btns">
          <button class="tb-card-star-btn ${isStarred ? 'starred' : ''}" data-tpl-id="${_esc(tpl.id)}" title="${isStarred ? '즐겨찾기 해제' : '즐겨찾기 추가'}">★</button>
          <button class="tb-card-edit-btn" data-tpl-id="${_esc(tpl.id)}" title="${isShared ? '공용 템플릿은 수정할 수 없습니다' : '수정'}"${isShared ? ' disabled' : ''}>
            <svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6">
              <path d="M1 9 L2.5 5.5 L7.5 0.5 L9.5 2.5 L4.5 7.5 Z"/><line x1="6" y1="2" x2="8" y2="4"/>
            </svg>
          </button>
          <button class="tb-card-del-btn" data-tpl-id="${_esc(tpl.id)}" title="${isShared ? '공용 템플릿은 삭제할 수 없습니다' : '삭제'}"${isShared ? ' disabled' : ''}>
            <svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="currentColor" stroke-width="1.8">
              <line x1="1" y1="1" x2="8" y2="8"/><line x1="8" y1="1" x2="1" y2="8"/>
            </svg>
          </button>
        </div>
        ${(tpl.tags && tpl.tags.length) ? `<div class="tb-card-tags">${tpl.tags.map(t => `<span class="section-tag-chip">${_esc(t)}</span>`).join('')}</div>` : ''}
      </div>`;
  }).join('');

  _wireSearchClear(container);

  container.querySelectorAll('.tb-card').forEach(card => {
    card.addEventListener('click', e => {
      if (e.target.closest('.tb-card-edit-btn') || e.target.closest('.tb-card-del-btn') || e.target.closest('.tb-card-star-btn')) return;
      /* ★★★마우스로 ★골랐으면 ★★«카드 층»이 ★현재 층이다 — ⛔안 되돌리면 ★그 뒤 ★Enter 가
         ★★트리 길로 ★삼켜진다(★0.9.7 차단 ④ · ★먹통이고 ★손실이 ★아니다). */
      _depth = 2;
      _selectBrowserTemplate(card.dataset.tplId);
    });

    /* 355(지디) — 블럭 카드 더블클릭 = 넣기(Enter·넣기 단추와 같은 문 _applySelectedBrowserTemplate) · 섹션·컴포넌트 카드는 지금처럼 고르기만 */
    card.addEventListener('dblclick', e => {
      if (e.target.closest('.tb-card-edit-btn') || e.target.closest('.tb-card-del-btn') || e.target.closest('.tb-card-star-btn')) return;
      const t = loadTemplates().find(x => x.id === card.dataset.tplId);
      if (!t || t.type !== 'block') return;
      _depth = 2;
      _selectBrowserTemplate(card.dataset.tplId);
      _applySelectedBrowserTemplate();
    });

    // 드래그 앤 드롭으로 섹션 추가
    card.addEventListener('mousedown', e => {
      if (e.target.closest('.tb-card-edit-btn') || e.target.closest('.tb-card-del-btn') || e.target.closest('.tb-card-star-btn')) return;
      if (e.button !== 0) return;
      e.preventDefault(); // 네이티브 드래그(SVG 이미지 등) 차단

      const tplId = card.dataset.tplId;
      const tpl = loadTemplates().find(x => x.id === tplId);
      if (!tpl) return;

      const startX = e.clientX, startY = e.clientY;
      let dragging = false;
      let ghost = null;

      const onMove = mv => {
        const dx = mv.clientX - startX, dy = mv.clientY - startY;
        if (!dragging) {
          if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
          dragging = true;
          ghost = document.createElement('div');
          ghost.className = 'tpl-card-drag-ghost';
          ghost.textContent = '+ ' + tpl.name;
          document.body.appendChild(ghost);
        }
        if (ghost) {
          ghost.style.left = mv.clientX + 14 + 'px';
          ghost.style.top  = mv.clientY - 12 + 'px';
        }
        // 패널 밖이면 ghost 강조
        const browser = document.getElementById('tpl-browser');
        const r = browser.getBoundingClientRect();
        const outside = mv.clientX < r.left || mv.clientX > r.right ||
                        mv.clientY < r.top  || mv.clientY > r.bottom;
        if (ghost) ghost.style.opacity = outside ? '1' : '0.5';
      };

      const onUp = async up => {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
        if (ghost) { ghost.remove(); ghost = null; }
        if (!dragging) return;

        const browser = document.getElementById('tpl-browser');
        const r = browser.getBoundingClientRect();
        const outside = up.clientX < r.left || up.clientX > r.right ||
                        up.clientY < r.top  || up.clientY > r.bottom;
        if (outside) {
          closeTemplateBrowser();
          await insertTemplate(tpl);
        }
      };

      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });
  });

  container.querySelectorAll('.tb-card-star-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const id = btn.dataset.tplId;
      const set = _getStarred();
      if (set.has(id)) {
        set.delete(id);
        btn.classList.remove('starred');
        btn.title = '즐겨찾기 추가';
      } else {
        set.add(id);
        btn.classList.add('starred');
        btn.title = '즐겨찾기 해제';
      }
      _setStarred(set);
      // 즐겨찾기 보기 중이면 카드 목록/트리 갱신
      if (_browserFilter.starred) {
        _renderBrowserTree();
        _renderBrowserCards();
      } else {
        // 트리의 즐겨찾기 카운트만 갱신
        _renderBrowserTree();
      }
    });
  });

  container.querySelectorAll('.tb-card-edit-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      _startInlineEdit(btn.dataset.tplId);
    });
  });

  container.querySelectorAll('.tb-card-del-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      deleteTemplate(btn.dataset.tplId);
      if (_browserSelected === btn.dataset.tplId) {
        _browserSelected = null;
        _hidePreview();
      }
      _renderBrowserTree();
      _renderBrowserCards();
    });
  });

  // 첫 진입(또는 필터 변경 후) 선택 항목이 없으면 첫 카드 자동 선택 + 프리뷰
  if (!_browserSelected) {
    const firstCard = container.querySelector('.tb-card');
    if (firstCard && firstCard.dataset.tplId) {
      _selectBrowserTemplate(firstCard.dataset.tplId);
    }
  }
}

/* ── 키보드 navigation (T7) ──
   ↑/↓ : 카드 리스트 내 선택 이동 + 프리뷰 자동 갱신
   Enter : 선택된 템플릿 삽입 (insert 버튼과 동일)
   리스트가 비었거나 단일 항목이면 안전하게 무동작.
   양 끝에서는 멈춤 (wrap-around 없음). */
function _navigateBrowserCard(direction) {
  const container = document.getElementById('tpl-browser-cards');
  if (!container) return false;
  const cards = Array.from(container.querySelectorAll('.tb-card'));
  if (!cards.length) return false;

  let idx = cards.findIndex(c => c.dataset.tplId === _browserSelected);
  if (idx === -1) {
    // 선택 항목이 없으면 첫 카드(↓)/마지막 카드(↑)에서 시작
    idx = direction > 0 ? 0 : cards.length - 1;
  } else {
    const next = idx + direction;
    if (next < 0 || next >= cards.length) return true; // 양 끝에서 멈춤 (이벤트는 소비)
    idx = next;
  }

  const target = cards[idx];
  if (!target || !target.dataset.tplId) return true;
  _selectBrowserTemplate(target.dataset.tplId);
  // 보이는 영역에 들어오게
  if (typeof target.scrollIntoView === 'function') {
    target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  return true;
}

/* ★★★«섹션 변경» ★자격 — ★★★판정하는 자리가 ★★하나다.
   ★★쓰는 자 ★둘: ⒜ `_syncInsertBtn`(★단추 ★disabled·★title) ⒝ `_applySelectedBrowserTemplate`(★거절 알림).
   ⛔둘이 ★따로 ★판정하면 ★★«단추는 ★열려 ★있는데 ★눌러도 ★거절»이 ★난다 — ★★그게 ★0.9.7 차단 ①이다.
   ★★`why` 를 ★같이 ★돌려준다 — ★★검사가 ★★«어느 갈래로 ★막혔나»를 ★이름으로 ★잴 수 ★있게.
   ⛔블록·컴포넌트 ★교체는 ★★구현하지 ★않는다 — ★★`insertTemplate` 의 ★갈래가 ★★섹션 꼴만 ★바꾼다. */
function _replaceEligibility() {
  const t = _browserSelected ? loadTemplates().find(x => x.id === _browserSelected) : null;
  if (!t) return { ok: false, why: 'no-template', msg: '바꿀 템플릿을 먼저 선택하세요.' };
  if (t.type === 'block' || t.type === 'subsection') {
    return { ok: false, why: 'not-a-section',
             msg: '섹션 템플릿만 교체할 수 있습니다 — 블록·컴포넌트는 추가만 됩니다.' };
  }
  const sels = document.querySelectorAll('#canvas .section-block.selected');
  if (sels.length === 0) return { ok: false, why: 'no-section', msg: '바꿀 섹션을 먼저 선택하세요.' };
  if (sels.length > 1) {
    /* ★★★거절한다 — ★«첫 것만»은 ★★사람이 ★안 고른 섹션을 ★잃는다. ★교체는 ★비가역에 ★가깝다 */
    return { ok: false, why: 'many-sections',
             msg: '섹션 하나만 선택하세요 — 교체는 되돌리기 한 걸음입니다.' };
  }
  return { ok: true, why: 'ok', sec: sels[0], tpl: t };
}
window.__replaceEligibility = () => { const e = _replaceEligibility(); return { ok: e.ok, why: e.why, msg: e.msg || null }; };

function _applySelectedBrowserTemplate(opts = {}) {
  if (!_browserSelected) return false;
  const t = loadTemplates().find(x => x.id === _browserSelected);
  if (!t) return false;
  /* ★★★«교체»일 때만 ★거는 ★가드 — ★★★판정은 ★★`_replaceEligibility` ★하나가 ★쥔다.
     ⛔«추가» 경로엔 ★★안 건다(★무회귀 — ★★`H0` 가 ★그걸 ★잠근다).
     ⛔여기서 ★★섹션 수를 ★★다시 ★세지 ★마라 — ★★그게 ★★둘째 명부가 ★되는 ★자리다. */
  if (opts && opts.replace) {
    const el = _replaceEligibility();
    if (!el.ok) {
      window.alert(el.msg);
      return true;   // ★★«처리했다» — ★★키가 ★캔버스로 ★새지 ★않게
    }
  }
  closeTemplateBrowser();
  // insertTemplate 는 비동기지만 fire-and-forget (insert 버튼과 동일 흐름)
  insertTemplate(t, opts);
  return true;
}

/* ── 태그 칩 렌더 ── */
function _renderTagChips(filteredTemplates) {
  const wrap = document.getElementById('tpl-browser-tag-chips');
  if (!wrap) return;

  // 현재 필터된 템플릿들에서 태그 수집 (태그 필터 적용 전 기준 아님 — 현재 목록 기준)
  const tagSet = new Set();
  filteredTemplates.forEach(t => (t.tags || []).forEach(tag => tagSet.add(tag)));
  const tags = [...tagSet].sort();

  if (!tags.length) {
    wrap.innerHTML = '';
    wrap.style.display = 'none';
    return;
  }

  wrap.style.display = 'flex';
  wrap.innerHTML = tags.map(tag => {
    const isActive = _browserFilter.tag === tag;
    return `<button class="tb-tag-chip ${isActive ? 'active' : ''}" data-tag="${_esc(tag)}">${_esc(tag)}</button>`;
  }).join('');

  wrap.querySelectorAll('.tb-tag-chip').forEach(chip => {
    chip.addEventListener('click', e => {
      e.stopPropagation();
      const tag = chip.dataset.tag;
      // 토글: 이미 활성이면 해제
      _browserFilter.tag = (_browserFilter.tag === tag) ? null : tag;
      _renderBrowserCards();
    });
  });
}

function _syncInsertBtn() {
  const btn = document.getElementById('tpl-browser-insert-btn');
  if (btn) {
    /* 355(지디) — 블럭 템플릿이면 «+ 블럭 추가» · 그 밖(섹션·컴포넌트·안 고름) = index.html 옛 글 그대로 */
    const _t = _browserSelected ? loadTemplates().find(x => x.id === _browserSelected) : null;
    btn.textContent = _t && _t.type === 'block' ? '+ 블럭 추가' : '+ 섹션 추가';
    btn.disabled = !_browserSelected;
    btn.style.opacity = _browserSelected ? '1' : '0.4';
    btn.style.cursor  = _browserSelected ? 'pointer' : 'default';
  }
  /* ★★★«섹션 변경»(b2) — ★★★카드 ★＋ ★★섹션이 ★★둘 다 ★있어야 ★쓸 수 ★있다.
     ★★지디 판정 ①: ★★«키는 ★막을 ★수 ★없고 ★★단추는 ★막을 ★수 ★있다» ⇒ ★★입구마다 ★제 꼴.
       ★키(`Shift+Enter`) ⇒ ★`alert` · ★★단추 ⇒ ★★`disabled`
     ★★섹션이 ★★둘 이상 골라졌어도 ★막는다 — ★지디 판정 ②(★거절). ⇒ ★★★딱 ★하나일 때만 ★연다. */
  const rbtn = document.getElementById('tpl-browser-replace-btn');
  if (rbtn) {
    /* ★★★키와 ★★같은 자를 ★쓴다 — ⛔여기서 ★★섹션 수를 ★다시 ★세지 ★마라.
       ★★title 도 ★★그 자의 ★`msg` 를 ★그대로 ★쓴다 ⇒ ★★단추의 ★말과 ★알림의 ★말이 ★★안 갈린다. */
    const el = _replaceEligibility();
    rbtn.disabled = !el.ok;
    rbtn.style.opacity = el.ok ? '1' : '0.4';
    rbtn.style.cursor  = el.ok ? 'pointer' : 'default';
    rbtn.title = el.ok ? '선택한 섹션을 이 템플릿으로 변경 (Shift+Enter)' : el.msg;
  }
}

/* ── 미리보기 ── */
async function _selectBrowserTemplate(id) {
  _browserSelected = id;
  _syncInsertBtn();

  // 카드 selected 상태 갱신
  document.querySelectorAll('#tpl-browser-cards .tb-card').forEach(c => {
    c.classList.toggle('selected', c.dataset.tplId === id);
  });

  const tpl = loadTemplates().find(t => t.id === id);
  if (!tpl) return;

  const canvas = await _loadCanvas(id);
  if (!canvas) return;

  const previewCanvas = document.getElementById('tpl-browser-preview-canvas');
  const previewEmpty  = document.getElementById('tpl-browser-preview-empty');
  const previewFooter = document.getElementById('tpl-browser-preview-footer');

  previewEmpty.style.display  = 'none';
  previewCanvas.style.display = 'block';
  previewFooter.style.display = 'flex';

  previewCanvas.innerHTML = canvas;

  // 콘텐츠를 previewCanvas 안에 맞춰 중앙 배치 (scale + absolute centering)
  const content = previewCanvas.querySelector('.section-block') || previewCanvas.firstElementChild;
  if (content) {
    // section-block이든 block 타입이든 모두 860px 기준으로 제작되므로 동일하게 처리
    const CANVAS_W = 860;
    content.style.width = CANVAS_W + 'px';
    content.style.pointerEvents = 'none';
    content.style.userSelect    = 'none';
    content.style.position      = 'absolute';
    content.style.transformOrigin = 'top left';
    content.style.boxShadow     = '0 2px 12px rgba(0,0,0,0.15)';

    // previewCanvas는 position:relative + overflow:hidden 필요
    previewCanvas.style.position = 'relative';
    previewCanvas.style.overflow = 'hidden';
    previewCanvas.style.height   = ''; // JS 강제 높이 제거 — CSS flex가 결정

    requestAnimationFrame(() => {
      const vw = previewCanvas.clientWidth  || 280;
      const vh = previewCanvas.clientHeight || 200;
      const cw = CANVAS_W || content.scrollWidth  || vw;
      const ch = content.scrollHeight || 400;
      const scale = Math.min(vw / cw, vh / ch);
      const scaledW = cw * scale;
      const scaledH = ch * scale;
      content.style.transform = `scale(${scale})`;
      content.style.left = Math.round((vw - scaledW) / 2) + 'px';
      content.style.top  = Math.round((vh - scaledH) / 2) + 'px';
    });
  }

  document.getElementById('tpl-browser-preview-name').textContent = tpl.name;
  document.getElementById('tpl-browser-preview-cat').textContent  = tpl.category || '';
}

/* ── 인라인 편집 (이름/폴더/태그) ── */
function _startInlineEdit(id) {
  const templates = window.loadTemplates?.() || [];
  const tpl = templates.find(t => t.id === id);
  if (!tpl) return;

  // 기존 편집 폼 제거
  document.querySelectorAll('.tb-edit-form').forEach(el => el.remove());

  const card = document.querySelector(`.tb-card[data-tpl-id="${CSS.escape(id)}"]`);
  if (!card) return;

  const folders = window.listTemplateFolders?.(templates) || [];
  const currentTags = (tpl.tags || []).join(', ');

  const form = document.createElement('div');
  form.className = 'tb-edit-form';
  form.style.cssText = 'padding:8px;display:flex;flex-direction:column;gap:4px;background:#1e1e1e;border-top:1px solid #333;border-bottom:1px solid #333;';
  form.innerHTML = `
    <input class="tbe-name" type="text" value="${_esc(tpl.name)}" placeholder="이름" style="background:#2a2a2a;border:1px solid #444;border-radius:4px;color:#ccc;font-size:11px;padding:4px 6px;outline:none;width:100%;box-sizing:border-box;">
    <select class="tbe-folder" style="background:#2a2a2a;border:1px solid #444;border-radius:4px;color:#ccc;font-size:11px;padding:4px 6px;outline:none;width:100%;box-sizing:border-box;">
      ${folders.map(f => `<option value="${_esc(f)}" ${f === (tpl.folder||'기타') ? 'selected' : ''}>${_esc(f)}</option>`).join('')}
      <option value="__new__">새 폴더...</option>
    </select>
    <input class="tbe-folder-new" type="text" placeholder="새 폴더 이름" style="display:none;background:#2a2a2a;border:1px solid #444;border-radius:4px;color:#ccc;font-size:11px;padding:4px 6px;outline:none;width:100%;box-sizing:border-box;">
    <input class="tbe-tags" type="text" value="${_esc(currentTags)}" placeholder="태그 (쉼표 구분)" style="background:#2a2a2a;border:1px solid #444;border-radius:4px;color:#ccc;font-size:11px;padding:4px 6px;outline:none;width:100%;box-sizing:border-box;">
    <div style="display:flex;gap:4px;">
      <button class="tbe-save" style="flex:1;background:var(--ui-accent-primary);border:none;border-radius:4px;color:#fff;font-size:11px;padding:4px 0;cursor:pointer;">저장</button>
      <button class="tbe-cancel" style="flex:1;background:#2a2a2a;border:1px solid #444;border-radius:4px;color:#ccc;font-size:11px;padding:4px 0;cursor:pointer;">취소</button>
    </div>`;

  card.insertAdjacentElement('afterend', form);

  const folderSel = form.querySelector('.tbe-folder');
  const folderNew = form.querySelector('.tbe-folder-new');
  folderSel.addEventListener('change', () => {
    folderNew.style.display = folderSel.value === '__new__' ? 'block' : 'none';
  });

  form.querySelector('.tbe-cancel').addEventListener('click', () => form.remove());

  form.querySelector('.tbe-save').addEventListener('click', () => {
    const newName = form.querySelector('.tbe-name').value.trim();
    if (!newName) return;
    const newFolder = folderSel.value === '__new__'
      ? (folderNew.value.trim() || '기타')
      : folderSel.value;
    const newTags = form.querySelector('.tbe-tags').value.split(',').map(t => t.trim()).filter(Boolean);

    const all = window.loadTemplates?.() || [];
    const idx = all.findIndex(t => t.id === id);
    if (idx !== -1) {
      all[idx].name   = newName;
      all[idx].folder = newFolder;
      all[idx].tags   = newTags;
      window.saveTemplatesPublic?.(all);
    }
    form.remove();
    _renderBrowserTree();
    _renderBrowserCards();
  });

  // 클릭 전파 차단
  form.addEventListener('click', e => e.stopPropagation());
}

function _hidePreview() {
  const previewEmpty  = document.getElementById('tpl-browser-preview-empty');
  const previewCanvas = document.getElementById('tpl-browser-preview-canvas');
  const previewFooter = document.getElementById('tpl-browser-preview-footer');
  if (!previewEmpty) return;
  previewEmpty.style.display  = 'flex';
  previewCanvas.style.display = 'none';
  previewFooter.style.display = 'none';
  if (previewCanvas) previewCanvas.innerHTML = '';
}

function _esc(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* ── 패널 리사이즈 ── */
function initTplResize() {
  const panel = document.getElementById('tpl-browser');
  const handle = document.getElementById('tpl-resize-handle');
  if (!panel || !handle) return;


  handle.addEventListener('mousedown', e => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const startW = panel.offsetWidth;
    const startH = panel.offsetHeight;

    function onMove(e) {
      const newW = Math.min(TPL_MAX_W, Math.max(TPL_MIN_W, startW + (e.clientX - startX)));
      const newH = Math.min(_tplMaxH(), Math.max(TPL_MIN_H, startH + (e.clientY - startY)));
      panel.style.width  = newW + 'px';
      panel.style.height = newH + 'px';
      localStorage.setItem('tpl-browser-size', JSON.stringify({ w: newW, h: newH }));
    }
    function onUp() {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    }
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  });

  // 저장된 크기 복원
  try {
    const saved = JSON.parse(localStorage.getItem('tpl-browser-size') || '{}');
    if (saved.w) panel.style.width  = saved.w + 'px';
    if (saved.h) panel.style.height = saved.h + 'px';
  } catch {}
}

/* 떼어낼 때 넘길 «지금 보고 있는» 패널의 크기·자리(화면 좌표).
   ★localStorage['tpl-browser-size'] 를 쓰지 않는다 — 사용자가 방금 늘렸는데 아직 저장 안 된
     상태도 있고, 애초에 저장되는 건 크기뿐이라 «자리»를 모른다. 화면에 있는 것을 그대로 잰다.
   ★screenX/screenY 는 이 창의 «콘텐츠» 원점이고 rect 는 그 안의 좌표라 둘을 더하면 화면 좌표가 된다.
     (맥·Electron 에서 실측 확인. 어긋나는 플랫폼이 있으면 main 이 작업영역으로 끌어들인다.)
   ⛔여기서 클램프하지 마라 — 안전선은 main 이 쥔다. 여기서 «재기»만 한다. */
function _tplPanelGeometry() {
  try {
    const panel = document.getElementById('tpl-browser');
    if (!panel) return null;
    const r = panel.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return null;   // 아직 안 열렸거나 display:none
    return {
      width:  Math.round(r.width),
      height: Math.round(r.height),
      x: Math.round(window.screenX + r.left),
      y: Math.round(window.screenY + r.top),
    };
  } catch (e) { return null; }
}

/* 떼어낸 창이 편집기로 «되돌아올» 때 그 창의 크기를 패널에 입힌다 — 왕복을 대칭으로 만든다.
   ⛔값이 없거나 이상하면 «아무것도 안 한다»(false 를 돌려준다). 0px 패널을 만들면 되돌아올 길이 없다. */
function applyTemplatePanelSize(w, h) {
  const panel = document.getElementById('tpl-browser');
  if (!panel) return false;
  const nw = Number(w), nh = Number(h);
  if (!Number.isFinite(nw) || !Number.isFinite(nh) || nw <= 0 || nh <= 0) return false;
  /* 창은 화면만큼 커질 수 있지만 패널은 편집기 창 «안»에 산다 — 리사이즈 핸들과 같은 한계로 자른다. */
  const cw = Math.min(TPL_MAX_W, Math.max(TPL_MIN_W, Math.round(nw)));
  const ch = Math.min(_tplMaxH(),  Math.max(TPL_MIN_H, Math.round(nh)));
  panel.style.width  = cw + 'px';
  panel.style.height = ch + 'px';
  // 다음에 열 때도 유지되게 — initTplResize 의 복원이 읽는 «같은» 열쇠다
  try { localStorage.setItem('tpl-browser-size', JSON.stringify({ w: cw, h: ch })); } catch {}
  return true;
}

/* ── 초기화: 이벤트 바인딩 ── */
/* ★★★템플릿 패널 ★키 ★거름 ★명부 — ★★★«쓰는 자»가 ★★하나다.
   ★★여기 ★든 ★꼴에 ★포커스가 ★있으면 ★패널의 ★↑↓←→·Enter 를 ★★안 먹는다(★그 꼴이 ★제 키를 ★쓴다).
   ★★★`SELECT` 가 ★★빠져 있었다 ⇒ ★★정렬 select 에서 ★★Enter 가 ★★캔버스에 ★넣고
     ★★↑↓ 가 ★★옵션에 ★못 닿았다(★0.9.7 차단 ③ ★㉠㉡ — ★둘이 ★★한 뿌리다).
   ★★★예외 = ★★검색창. ★거기선 ★★↑↓·Enter 가 ★카드를 ★움직이고 ★넣는다(★T7 부터의 ★거동).
   ⛔이 명부를 ★★두 곳에 ★적지 ★마라 — ★★그래서 ★★이게 ★생겼다. */
const TPL_KEY_INERT_TAGS   = ['TEXTAREA', 'SELECT', 'INPUT'];
const TPL_KEY_INERT_EXEMPT = ['tpl-browser-search'];
function _tplKeyInert(ae) {
  if (!ae) return false;
  if (ae.isContentEditable) return true;
  if (!TPL_KEY_INERT_TAGS.includes(ae.tagName)) return false;
  return !TPL_KEY_INERT_EXEMPT.includes(ae.id);
}

function initTemplateBrowser() {
  document.getElementById('tpl-browser-close')?.addEventListener('click', closeTemplateBrowser);
  /* 새 창으로 보기 — 뷰어 전용 창을 main 이 띄운다.
     ⛔#tpl-browser-layout 에는 핸들러를 «달지 않는다». 기능이 아직 없어서 disabled 로 막아 뒀고,
       핸들러만 먼저 달면 disabled 를 떼는 순간 «눌리는데 아무 일도 안 나는» 버튼이 된다. */
  document.getElementById('tpl-browser-popout')?.addEventListener('click', async () => {
    /* ★떼어냈으면 앱 «안»의 패널은 닫는다 — 같은 패널이 둘이면 어느 쪽이 진짜인지 알 수 없다.
       ⛔단, 창이 «실제로 떴는지 확인한 뒤»에만 닫는다. 먼저 닫고 창이 안 뜨면 사용자는 패널을 잃는다.
       ⚠️실패가 오는 길이 «둘»이라 둘 다 막는다 — 두 경로의 «결과가 같아야» 한다(안 닫힘 + 토스트):
         ⑴ main 이 {ok:false,reason} 을 돌려주는 길 (templates:open-window 의 catch)
         ⑵ await 자체가 «던지는» 길 — preload 누락·채널 미등록·IPC 자체 실패.
       ★catch 가 없던 판(2026-09-08)에서는 ⑵ 가 「패널도 안 닫히고 토스트도 안 뜨는」
         «침묵 실패»였다. 실측: 강제 throw 시 토스트 0건 → catch 추가 후 1건.
       ⛔r 이 undefined 인 경우(electronAPI 자체가 없음)도 r?.ok 가 falsy 라 아래 토스트로 간다. */
    let r;
    try {
      /* ★크기·자리를 «넘긴다» — 안 넘기면 창이 자기 기본값(420×720)으로 화면 «가운데»에 떠서
         「패널이 떨어져 나왔다」가 아니라 「새 창이 열렸다」로 보인다(현빈 지적). */
      r = await window.electronAPI?.openTemplateWindow?.(_tplPanelGeometry());
    } catch (e) {
      console.error('[template] 팝아웃 IPC 실패:', e);
      r = { ok: false, reason: '새 창을 열지 못했습니다.' };
    }
    if (r?.ok) closeTemplateBrowser();
    else window.showToast?.(r?.reason || '새 창을 열지 못했습니다.');
  });

  // 헤더 드래그 이동
  const panel = document.getElementById('tpl-browser');
  const header = panel && (panel.querySelector('.tpl-browser-header') || panel.querySelector('.tpl-browser-top'));
  if (header && !header._dragBound) {
    header._dragBound = true;
    header.style.cursor = 'grab';
    header.addEventListener('mousedown', e => {
      if (e.target.closest('button, input, select')) return;
      e.preventDefault();
      const rect = panel.getBoundingClientRect();
      const offsetX = e.clientX - rect.left;
      const offsetY = e.clientY - rect.top;
      header.style.cursor = 'grabbing';
      const onMove = mv => {
        const newLeft = Math.max(0, Math.min(window.innerWidth - panel.offsetWidth, mv.clientX - offsetX));
        const newTop  = Math.max(0, Math.min(window.innerHeight - 60, mv.clientY - offsetY));
        panel.style.left = newLeft + 'px';
        panel.style.top  = newTop  + 'px';
        panel.dataset.userMoved = '1';
      };
      const onUp = () => {
        header.style.cursor = 'grab';
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup',   onUp);
      };
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup',   onUp);
    });
  }

  // Esc 닫기
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && _browserOpen) closeTemplateBrowser();
  });

  // ── 키보드 navigation (T7): ↑/↓ 선택 이동 + Enter 적용 ──
  // 패널이 열린 상태에서만 활성. 검색 input 포커스 중에도 ↑/↓는 카드 navigation 으로 사용
  // (텍스트 input 내부 캐럿 이동은 좌/우만 의미 있음). Enter 는 input 안이면 검색 컨펌으로
  // 작동시키지 않고 무조건 템플릿 적용.
  // ★★어느 꼴에서 ★죽나 = ★★`_tplKeyInert` ★하나가 ★쥔다(★정렬 select 포함).
  document.addEventListener('keydown', e => {
    if (!_browserOpen) return;
    /* ★★★설계 D(b1) — ★★`←`·`→` 를 ★★새로 ★받는다. ★옛 꼴은 ★★셋만 ★통과시켰다
       ⇒ ★★그래서 ★`←`·`→` 가 ★★검색창 ★캐럿만 ★움직이고 ★★«아무 일도 ★안 났다»(t4quote 회차52 실측: 캐럿 3→2→3).
       ⇒ ★★단언 ★D4 가 ★★그 캐럿이 ★★더 이상 ★안 움직이는지를 ★잰다. */
    const _navKey = e.key === 'ArrowUp' || e.key === 'ArrowDown'
                 || e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Enter';
    if (!_navKey) return;
    /* ★★★수식키 — ★옛 꼴은 ★★전부 ★막았다. ★★이제 ★★`⌘↓`(진입) ★하나만 ★열어 준다.
       ⛔그 밖의 ★수식키 조합은 ★그대로 ★막는다 — ★★앱의 ★다른 단축키를 ★★안 먹는다. */
    const _cmdDown = (e.metaKey || e.ctrlKey) && e.key === 'ArrowDown' && !e.altKey && !e.shiftKey;
    if ((e.metaKey || e.ctrlKey || e.altKey) && !_cmdDown) return;

    const ae = document.activeElement;
    const panel = document.getElementById('tpl-browser');
    const inPanel = panel && (panel === ae || panel.contains(ae));
    // 패널 밖에 포커스 있으면 캔버스/다른 패널 키 단축키 보호 — 무시
    if (ae && ae !== document.body && !inPanel) return;
    /* ★★★거름은 ★★★한 자리에서만 ★판정한다 — ★★`_tplKeyInert` (★위 ★명부 ★하나에서 ★파생).
       ⛔옛 꼴은 ★★두 줄에 ★따로 ★적어 ★★`SELECT` 를 ★★아무도 ★안 적었다(★0.9.7 차단 ③). */
    if (_tplKeyInert(ae)) return;

    /* ★★★⌘↓ = ★진입 — ★★뎁스1 에서만 ★뜻이 있다(★현빈 원문: ★Enter·⌘↓·→ 가 ★같은 일) */
    if (_cmdDown) {
      if (_depth === 1 && _tplNavEnter()) { e.preventDefault(); e.stopPropagation(); }
      return;
    }

    /* ★★★← = ★뎁스2 → ★뎁스1 · ★→ = ★뎁스1 → ★뎁스2
       ★★★`preventDefault` 를 ★★반드시 ★한다 — ★그게 ★★«캐럿이 ★안 움직인다»(D4)의 ★집행이다. */
    if (e.key === 'ArrowLeft') {
      if (_depth === 2 && _tplNavToTree()) { e.preventDefault(); e.stopPropagation(); return; }
      /* ★★★1011t1d — ★뎁스1 의 ★`←` 는 ★★«토글 닫기»다(★위 ★`_tplNavCollapse` 의 ★갈래 ★넷) */
      if (_depth === 1 && _tplNavCollapse()) { e.preventDefault(); e.stopPropagation(); }
      return;
    }
    if (e.key === 'ArrowRight') {
      if (_depth === 1 && _tplNavEnter()) { e.preventDefault(); e.stopPropagation(); }
      return;
    }

    /* ★★뎁스1 의 ↑↓ — ★★트리 커서를 ★걷는다(★뎁스2 면 ★아래 ★카드 이동으로 ★간다) */
    if (_depth === 1 && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      if (_tplNavTreeMove(e.key === 'ArrowDown' ? 1 : -1)) { e.preventDefault(); e.stopPropagation(); }
      return;
    }
    /* ★★뎁스1 의 ★Enter — ★★진입이다(⛔템플릿 ★적용이 ★아니다) */
    if (_depth === 1 && e.key === 'Enter') {
      if (e.isComposing || e.keyCode === 229) return;
      if (_tplNavEnter()) { e.preventDefault(); e.stopPropagation(); }
      return;
    }

    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      const dir = e.key === 'ArrowDown' ? 1 : -1;
      if (_navigateBrowserCard(dir)) {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }

    if (e.key === 'Enter') {
      /* ★★★b2 — ★★`Shift+Enter` 는 ★★«교체», ★맨 ★`Enter` 는 ★★그대로 ★«추가»다(★현빈 원문의 ★「…도」).
         ★★★고치기 ★전에는 ★★`shiftKey` 를 ★★아무도 ★안 봤다 ⇒ ★★`Shift+Enter` 가 ★★Enter 와 ★같았다
           (★실측: ★이 파일의 ★`shiftKey` 는 ★★`_cmdDown` ★1건뿐이었다)
         ★★그 빨강을 ★★`H1` 이 ★잠근다. ⛔수식키 가드(★위)는 ★★shift 를 ★★안 막는다 — ★그대로 ★둔다. */
      // ★한글 조합 중 Enter 는 «조합 확정»이지 «실행»이 아니다 — 가드가 없으면 템플릿이 «두 번» 삽입된다.
      //   검색창(tpl-browser-search)은 한글로 검색하는 자리다(2026-08-30 윈도우 실기 QA 에서 발견).
      //   ⚠️closeTemplateBrowser() 는 _browserSelected 를 «안 지운다» → 두 번째 Enter 도 그대로 통과한다.
      if (e.isComposing || e.keyCode === 229) return;
      if (_applySelectedBrowserTemplate({ replace: !!e.shiftKey })) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  }, true); // capture: 캔버스/에디터의 document keydown 핸들러보다 먼저 가로채기

  // 캔버스 영역 클릭 시 닫기
  document.getElementById('canvas-area')?.addEventListener('mousedown', () => {
    if (_browserOpen) closeTemplateBrowser();
  });

  // 검색
  document.getElementById('tpl-browser-search')?.addEventListener('input', e => {
    _browserSearchQ = e.target.value;
    _renderBrowserCards();
  });

  /* ★★검색 ★기준(select) — ★★이 줄이 ★★그 칸을 ★★«살린다».
     ★★`change` 로 ★잡는다 — ★`<select>` 는 ★`input` 도 ★쏘지만 ★★이 레포의 ★선례가 ★`change` 다.
       ★★★«선례»를 ★★세고 ★적는다(⛔「관례대로」로 ★닫지 ★않는다 · ★2026-10-11 실측):
         ★js/ 전체 ★`addEventListener('change'` ★★538건 vs ★`'input'` ★★328건
         ★`<select>` 를 ★`change` 로 ★잡는 ★자리 — ★`prop-text-wireup-bubble.js:18`(bubble-style-select)
           · ★`prop-sticker.js:994`(stk-preset-select) · ★`prop-grid.js:3153` · ★`ai-image-gen.js:397`
       ⚠️★처음 ★센 자는 ★★거짓 ★0 을 냈다 — ★★`getElementById('id')` 와 ★`addEventListener` 가
         ★★«같은 줄»에 있어야 ★세는 자였다. ★★이 레포는 ★변수·`querySelector` 로 ★잡는 꼴이 ★많다.
         ⇒ ★★내 교훈 「★«없다»를 ★고장난 계측기로 ★재지 ★마라」의 ★또 한 판.
     ★★검색어가 ★비어 있어도 ★★다시 그린다 — ⛔「비었으니 ★같은 화면」은 ★★거짓이다:
        ★모드를 ★바꾸면 ★★배지·태그칩이 ★★다시 서야 한다. */
  /* ★★정렬 ★고르기 — ★`change` ★한 자리. ⛔`_browserFilter` 를 ★건드리지 ★않는다(★F4) */
  document.getElementById('tpl-browser-sort')?.addEventListener('change', e => {
    _browserSort = e.target.value || (window.tplSortDefault || 'default');
    window.tplSortSave?.(_browserSort);
    _renderBrowserCards();
  });

  document.getElementById('tpl-browser-search-mode')?.addEventListener('change', e => {
    _browserSearchMode = e.target.value || 'all';
    _renderBrowserCards();
  });

  // 섹션 추가 버튼 (항상 존재, 선택된 템플릿 기준으로 삽입)
  document.getElementById('tpl-browser-insert-btn')?.addEventListener('click', async () => {
    if (!_browserSelected) return;
    const t = loadTemplates().find(x => x.id === _browserSelected);
    if (t) { closeTemplateBrowser(); await insertTemplate(t); }
  });

  /* ★★★«섹션 변경» 단추(b2) — ★★현빈 원문의 ★★«혹은»이다 ⇒ ★★`Shift+Enter` 와 ★★★같은 일.
     ⇒ ★★★그래서 ★★판정하는 자리를 ★★★한 자리로 ★둔다: ★`_applySelectedBrowserTemplate({ replace: true })`
       ⛔여기서 ★`insertTemplate` 를 ★직접 ★부르지 ★마라 — ★★그러면 ★가드 ★둘이 ★★이 입구를 ★안 지난다
       (★위 ★«추가» 단추는 ★★기존 꼴을 ★그대로 ★둔다 — ★★무회귀) */
  document.getElementById('tpl-browser-replace-btn')?.addEventListener('click', () => {
    _applySelectedBrowserTemplate({ replace: true });
  });

  // 좌측 패널 Templates 헤더 → 브라우저 토글 (기존 collapsible 대신)
  const tplHeader = document.getElementById('templates-section-header');
  if (tplHeader) {
    tplHeader.style.cursor = 'pointer';
    tplHeader.addEventListener('click', () => toggleTemplateBrowser());
  }

  // 미리보기 리사이즈 핸들
  const resizeHandle = document.getElementById('tpl-preview-resize-handle');
  const previewArea  = document.getElementById('tpl-browser-preview-area');
  if (resizeHandle && previewArea) {
    resizeHandle.addEventListener('mousedown', e => {
      e.preventDefault();
      e.stopPropagation();
      const startY  = e.clientY;
      const startH  = previewArea.getBoundingClientRect().height;

      const onMove = mv => {
        const newH = Math.max(80, Math.min(520, startH + mv.clientY - startY));
        previewArea.style.flex = `0 0 ${newH}px`;
      };
      const onUp = () => {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
        document.body.style.cursor = '';
        // 스케일 재계산
        const canvas = document.getElementById('tpl-browser-preview-canvas');
        if (canvas && canvas.style.display !== 'none') {
          const section = canvas.querySelector('.section-block') || canvas.firstElementChild;
          if (section) {
            const CANVAS_W = section.classList.contains('section-block') ? 860 : (section.scrollWidth || 860);
            const vw = canvas.clientWidth  || 280;
            const vh = canvas.clientHeight || 200;
            const sh = section.scrollHeight || 400;
            /* [U-26/fitzoom · 2026-09-21] 두 축의 min — 공식의 정본은 js/fit-scale.js 다.
               ⛔이 파일만 «import 를 안 쓴다» — tests/unit/tpl-popout-geometry.test.mjs G4-c 가
                 이 소스 «전체»를 new Function 에 넣어 돌리기 때문이다(import 가 한 줄이라도 있으면
                 「Cannot use import statement outside a module」로 그 검사가 죽는다). 그래서 여기만
                 인라인으로 남긴다 — 값은 fitScale(CANVAS_W, sh, vw, vh) 와 «같다».
                 (js/editor.js·js/panels/template-system.js 는 정본을 import 해서 쓴다) */
            const scale = Math.min(vw / CANVAS_W, vh / sh);
            section.style.transform  = `scale(${scale})`;
            section.style.left       = Math.round((vw - CANVAS_W * scale) / 2) + 'px';
            section.style.top        = Math.round((vh - sh * scale) / 2) + 'px';
          }
        }
      };

      document.body.style.cursor = 'ns-resize';
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    });
  }

  // 패널 우하단 리사이즈 핸들 초기화
  initTplResize();
}

window.openTemplateBrowser  = openTemplateBrowser;
window.closeTemplateBrowser = closeTemplateBrowser;
window.toggleTemplateBrowser = toggleTemplateBrowser;
window.initTemplateBrowser  = initTemplateBrowser;
window.applyTemplatePanelSize = applyTemplatePanelSize;
window._renderBrowserTree   = _renderBrowserTree;
window._renderBrowserCards  = _renderBrowserCards;
window._renderTagChips      = _renderTagChips;
