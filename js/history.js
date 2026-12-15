/* ══════════════════════════════════════
   HISTORY — Undo/Redo 히스토리 시스템
   (editor.js에서 분리, 2025-03-31)
══════════════════════════════════════ */
import { state } from './globals.js';

/* ── 상태 변수 ── */
const MAX_HISTORY = 50;
/* ★단조 증가 순번 — «절대» 리셋하지 않는다.
   MAX_HISTORY 로 밀려나면 «깊이»(historyPos)는 재사용되지만 seq 는 안 겹친다.
   그래서 「되돌릴 게 없다」와 「밀려나서 되돌릴 수 «없다»」를 가를 수 있다. */
let _seq = 0;
let historyStack = [];
let historyPos   = -1;
let _historyPaused = false;
// D1: 페이지별 히스토리 저장맵. 라이브 스택(historyStack/historyPos)은 그대로 두고,
// 페이지를 떠날 때만 여기에 스냅샷을 보관/복원하는 보조 저장소로 사용.
const pageHistories = new Map(); // pageId -> { stack, pos }

/* ── 협업 undo 스코프용: «이 체크포인트 이후 도착한 원격 패치»의 섹션 키 수집 ──
 * sync.js applyPatch 가 «실제 적용 성공 시»에만 쏘는 gd:collab-remote-applied 를 듣고
 * 'pageId::secId' 를 누적한다. 새 히스토리 항목을 만들 때(pushHistory·ensureHistoryCheckpoint
 * «양쪽») remoteKeys 로 «드레인»(비우고 항목에 귀속)해, 그 항목이 담는 diff 중 원격 기여분을
 * 스코프 undo 가 제외할 수 있게 한다. 협업 비활성이면 이벤트가 안 와 항상 빈 셋 → 회귀 0.
 * (드레인=누적분을 항목에 옮기고 셋을 새로 시작 — 항목마다 «그 구간의 원격분»만 담기게.) */
let _remoteSinceCheckpoint = new Set();
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('gd:collab-remote-applied', (e) => {
    const k = e && e.detail && e.detail.key;
    if (k) _remoteSinceCheckpoint.add(k);
  });
}
function _drainRemoteKeys() {
  const s = _remoteSinceCheckpoint;
  _remoteSinceCheckpoint = new Set();
  return s;
}

/* ★[0920b-resize-undo] 「편집으로서 같은가」 — 무변화 중복 차단의 비교자.
   ⛔저장되는 문자열을 바꾸지 «않는다». 비교할 때만 «편집이 아닌 것»을 한 겹 더 벗긴다.
   왜 필요한가(실측 2026-09-20, 포트 9387 · 실프로젝트 3섹션/216요소):
     도형 리사이즈(끝 표본) 직후 회전(시작 표본)을 찍으면 두 스냅샷이 «단 한 글자» 달랐다 —
     `draggable="true"` ↔ `draggable="false"`. 이건 drag-utils.js suppressAncestorDrag 가
     «드래그하는 동안만» 뒤집는 상호작용 플래그지 사용자의 편집이 아니다. 그 한 글자 때문에
     차단이 빗나가 「⌘Z 를 눌렀는데 화면이 그대로인 한 칸」이 남았다(이벨류에이터 ②).
   ⚠️늘릴 때 규칙 — «serializeCleanRoot 가 이미 지우는 것»은 여기 넣을 필요가 없다.
     여기 넣는 건 «저장본에는 남지만 편집은 아닌» 것뿐이고, 넣는 만큼 「그 값만 다른 편집」의
     undo 한 칸이 사라진다. 넣기 전에 실제 스냅샷 diff 로 근거를 잡아라(위처럼). */
/* ★[T-131 ⒜⑵ · 2026-09-21] `--sec-clip` 을 같이 벗긴다.
     근거(실측, 포트 9579·9581 · 스냅샷 diff):
       ⑴ 이 값은 «파생»이다 — 입력이 offsetLeft/Top/Width/Height 와 sec.clientWidth/Height 뿐이고
          (js/blocks/sticker-block.js:400~420 · mockup-block.js:118~130), 그 넷이 전부 인라인
          style 로 직렬화된다. 복원·로드 때 bindBlock 이 다시 계산한다(js/block-drag.js:463).
       ⑵ 「그 값만 다른 편집」을 찾아봤다 — 스티커를 섹션 «밖»으로 밀어내기(left/top 이 같이 변함)와
          섹션 높이 줄이기(섹션 style 이 같이 변함) 두 경로 모두 «홀로» 안 바뀌었다.
          ⇒ 위 ⚠️가 요구한 «실제 스냅샷 diff 근거»가 이것이다.
       ⑶ 안 벗기면: 목업을 섹션 경계 넘게 삽입 → rAF 가 --sec-clip 을 늦게 박음 → 꼭대기와
          라이브가 어긋남 → ⌘Z 가 «두 번»(대조: 섹션 안쪽 삽입은 한 번). 실측값이다.
     ⛔못 잰 축: 목업·확대는 스티커와 입력이 달라 ⑵를 따로 안 쟀다. 이미지·폰트가 늦게 로드돼
       내재 크기가 바뀌는 경우도 안 쟀다.
     ⛔직렬화에서 지우지 «않는다» — 저장본에 남는 것은 설계다(js/blocks/sticker-block.js:398
       「저장 HTML·미리보기·Export 클론에 그대로 복제 → 세 화면이 한 소스로 잘림」). 비교만 벗긴다. */
const _NON_EDIT_ATTR_RE = / draggable="(?:true|false)"|\s*--sec-clip:\s*[^;"]*;?/g;
/* ★[2026-09-21] «섹션 툴바»는 콘텐츠가 아니라 «UI 크롬»이다 — 비교에서 통째로 벗긴다.
 *
 * 실측 근거(위 ⚠️가 요구하는 «실제 스냅샷 diff»):
 *   ⑴ 페이지 A 에서 삽입 → 페이지 B 로 갔다가 A 로 «복귀» 하면 꼭대기와 라이브가 어긋난다.
 *      길이는 둘 다 1895 로 «같은데» 내용이 달랐고, 첫 차이는 255번째 글자, .section-toolbar 안이었다:
 *        꼭대기 : <button class="st-btn st-ab-btn" title="A/B 베리에이션 생성">
 *        라이브 : <button class="st-btn st-memo-btn" onclick="window.toggleSectionMemoPopover(this)" …>
 *      복귀 때 rebindAll·옵저버가 «툴바 버튼 순서와 onclick 을 다시 쓴다».
 *   ⑵ 같은 병이 undo/redo 뒤에도 난다(전환 없이 재현) — redo 직후 top 3819 / live 3790, 차이는 역시 툴바뿐.
 *   ⇒ 그 차이를 «편집»으로 읽어 ensureHistoryCheckpoint 가 칸을 하나 더 만들고,
 *      사용자는 «⌘Z 를 눌렀는데 화면이 그대로인 한 칸»을 본다(먹통 한 칸).
 *
 * ★왜 «벗겨도» 되나 — 이 레포는 이미 툴바를 «내용 아님»으로 다룬다. 세 자리가 같은 일을 한다:
 *     js/market-merge.js:29 · js/version-diff.js:50 · js/io/export-html.js(제거 한 벌)
 *   비교에서만 벗기는 히스토리가 오히려 «혼자» 툴바를 내용으로 보고 있었다.
 * ⛔저장되는 문자열은 «안» 바꾼다 — 벗기는 건 오직 «비교할 때»다(위 규약 그대로).
 * ⚠️늘릴 때 규칙은 위와 같다 — 넣는 만큼 「그 부분만 다른 편집」의 undo 한 칸이 사라진다.
 *   툴바 안에는 사용자가 «편집하는» 것이 없다(전부 버튼이다). 그래서 잃을 편집이 없다.
 * ⛔툴바 안에 <div> 가 생기면 이 정규식이 «첫 </div>» 에서 끊긴다 — 그때는 여기부터 고쳐라.
 *   tests/unit/history-chrome-noise.test.mjs 가 그 모양을 잠근다. */
const _CHROME_RE = /<div class="section-toolbar">[\s\S]*?<\/div>/g;
function _stripNonEdit(s) {
  return s.replace(_NON_EDIT_ATTR_RE, '').replace(_CHROME_RE, '');
}
/* ★130㉡(2026-10-26 · 현빈 GO · 지디 처방 ③) — 비교의 «a 쪽»(= 스택 꼭대기 canvas)만 벗긴 꼴을 그 항목에 들고 있는다.
 *   왜: a 는 호출마다 «같은» 꼭대기 문자열인데 매번 다시 벗겼다 — 원 블럭(수지 저장본 36.7MB) 누름·놓음 한 번에 replace 4번·사본 4개.
 *   ⛔b(이번 직렬화)는 memo 하지 않는다 — 매번 새 문자열이다.
 *   ⛔무엇을 벗기나(_stripNonEdit · 두 정규식)는 한 글자도 안 바꿨다 — 벗기는 «횟수»만 준다.
 *   ★memo 가 썩는 길 = 항목 canvas 를 나중에 갈아끼우는 자리 — 그래서 canvas 쓰기는 «전부» _setSnapCanvas 를 지난다(명부 아래).
 *   ★들고 있는 것은 «한 항목»뿐(_memoEntry) — 항목마다 37MB 사본을 쌓지 않는다. */
let _memoEntry = null;
/* ★130㉡ 넘기기(지디 GO 2차) — 비교에서 «이미 벗긴 b» 를 그 b 가 새 꼭대기가 될 때 그 항목 memo 로 넘긴다.
 *   왜: 누름·놓음이 «각각 새 칸»을 쌓아(seq/len [3,1]→[4,2]→[5,3] ×3) 꼭대기는 늘 «막 생긴» 항목 = a 쪽 memo 가 비어 있었다.
 *   ⛔표(캐시 키)가 아니다 — 칸 «하나»: 바로 앞 비교의 b 와 그 벗긴 꼴. 쓰면 비운다.
 *   ★짝 단언: 넘길 때 «그 b 가 바로 그 v 인가»를 본다(_takeStripped) — 다르면 버린다(그 항목은 처음 비교 때 다시 벗긴다).
 *     _stripNonEdit 는 순수함수라 «같은 글 → 같은 벗긴 꼴»이 성립한다. 어긋난 짝을 넘기면 «다른데 같다»(편집이 안 쌓임 · T-130 병). */
let _lastB = null;
let _stripCalls = 0;   // ★자(시험용 셈) — memo 길에서 벗긴 횟수. ⛔_stripNonEdit 몸통은 손대지 않는다(감싸서 센다)
function _strip(s) { _stripCalls++; return _stripNonEdit(s); }
function _takeStripped(v) {
  const slot = _lastB; _lastB = null;
  return (slot && slot.src === v) ? slot.out : null;   // ★짝 단언 — 어긋나면 null(넘기지 않음)
}
function _setSnapCanvas(entry, v, stripped, live) {
  entry.canvas = v;
  /* ★130 싼 게이트 — 이 canvas 가 «방금 라이브를 직렬화한 값»일 때만 그 순간의 캔버스 세대를 단다(save-load.js window.__canvasGen).
     ⛔옛 항목을 다시 싣는 자리(adoptHistoryFor)는 live 없이 부른다 → null = 게이트가 그 항목으로는 «안 바뀜»을 단정 못 한다. */
  entry._gen = (live && typeof window.__canvasGen === 'function') ? window.__canvasGen() : null;
  /* ★397 — 섹션 자리([id, 시작, 끝]) · «방금 직렬화한 그 글»일 때만(save-load.js __serializedSections) · of = 그 글(갈아끼우면 어긋나 안 씀) */
  const _secs = live ? window.__serializedSections?.(v) : null;
  entry._secs = _secs ? { of: v, list: _secs } : null;
  entry._stripped = null;   // ★memo 비우기 — 없애면 tests/dom/history-strip-memo.dom.spec.js M1(:706)·M2(:536) 가 빨개진다
  if (typeof stripped === 'string') {   // ★넘기기 — memo 세우기도 이 한 자리
    if (_memoEntry && _memoEntry !== entry) _memoEntry._stripped = null;
    entry._stripped = stripped;
    _memoEntry = entry;
  }
  return entry;
}
function _strippedOf(entry) {
  if (entry._stripped == null) {
    if (_memoEntry && _memoEntry !== entry) _memoEntry._stripped = null;
    entry._stripped = _strip(entry.canvas);
    _memoEntry = entry;
  }
  return entry._stripped;
}
function _sameEdit(a, b) {
  if (a === b) return true;
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const _e = historyStack[historyPos];
  if (_e && _e.canvas === a) {   // ★a 쪽 memo(두 부르는 자리 다 꼭대기 canvas 를 넘긴다) ＋ b 는 칸 하나에 맡겨 둔다(넘기기)
    const sb = _strip(b);
    _lastB = { src: b, out: sb };
    return _strippedOf(_e) === sb;
  }
  return _stripNonEdit(a) === _stripNonEdit(b);
}

/* ★[T-130 · 2026-09-22] «미확정 영상»의 상태는 스냅샷 «문자열 밖»에 산다 —
   무변화 중복 차단이 그 몫도 같이 재야 한다.

   ══ 왜 필요한가(실측 2026-09-22, 포트 9636 · 기준 dev 12865a1) ══════════════
   T-012/T-031 이 «GIF로 적용» 전 영상(video-pending)을 저장 대상에서 뺐다 —
   js/io/section-serialize.js serializeCleanRoot 가 그 블럭을 «빈 업로드대기»로 세척하고,
   원본·트림·속도는 문자열이 아니라 «그 sweep 전용 사이드카»에 담는다(같은 파일
   getLastVideoPendingSidecar). ⇒ 미확정 영상에 한 편집은 **스냅샷 문자열을 한 글자도 안 바꾼다**.
   그래서 위 _sameEdit 이 「무변화」로 읽고 pushHistory 의 무변화 차단이 그대로 돌아나갔다
   (아래 `if (!sideEffects && _top && …)` — ⛔줄번호로 가리키지 않는다. 주석 한 줄만 늘어도 썩는다).
   실측(진짜 앱·진짜 드래그) — 영상 업로드 + 트림 드래그 2회 동안 꼭대기가
   {pos:2, len:3, seq:5} 에서 **한 칸도 안 늘었고**, ⌘Z 한 번에 에셋 블럭이 통째로 사라졌다
   (⌘⇧Z 로 블럭은 와도 영상은 «안» 왔다 — 되살릴 표본이 아예 없어서).
   ⇒ 한 줄에서 둘이 같이 난다: «편집이 안 쌓인다» + «원본이 그 항목에 안 실린다».

   ══ 무엇을 하나 ══════════════════════════════════════════════════════════════
   항목의 «정체»를 (canvas 문자열, 사이드카) «쌍»으로 본다. 문자열이 같아도 사이드카가
   다르면 «다른 편집»이다. 이 레포엔 이미 같은 모양의 선례가 있다 — pushHistory 의
   `!sideEffects` 예외(그 차단 첫 조건 · 「캔버스는 그대로여도 되돌릴 것이 있다」)가 그것이다.
   ⛔_stripNonEdit(문자열 비교자)은 «한 글자도» 안 건드린다 — 거기에 공백 정리를 얹으면
     T-035 의 「✕ 로 비운 직후 ⌘Z 되살리기」가 조용히 죽는다(기전은 T-035 ⚠️ E).

   ══ 왜 «값 전체»가 아니라 digest 인가 ═══════════════════════════════════════
   imgSrc 는 영상 원본 data URL 이다(블럭당 최대 ~66MB). pushHistory 는 편집마다 도는
   자리라 그 길이의 문자열 비교를 매번 끼울 수 없다. ⇒ 길이 + 양끝 64자 + 트림/속도/fit 로
   고정 길이 열쇠를 만든다. 블럭당 O(1) 이고, 사람이 바꾸는 값(트림·속도·fit·블럭 유무)은
   «전부» 정확히 들어간다.
   ⛔못 가리는 한 가지(알고 남긴다): «길이가 같고 앞뒤 64자가 모두 같은 서로 다른 영상»으로
     교체하는 경우. base64 로 그 셋이 동시에 맞는 두 파일은 현실에서 안 만나고, 그 경우에도
     잃는 것은 «교체» 한 칸뿐이다(그 뒤 트림/속도 편집은 여전히 쌓인다).
   ★없음·{}·undefined 는 «같다»로 읽는다 — 영상이 없는 대다수 편집에서 회귀 0 이 되는 근거.
   tests/dom/video-pending-edit-undo.dom.spec.js · tests/unit/video-pending-dedupe.test.mjs 가 잠근다. */
const _VP_FIELDS = ['fit', 'trimIn', 'trimOut', 'playbackRate'];
/* 칸막이 — 값 안에 절대 안 나오는 제어문자다(id 는 [A-Za-z0-9_], 원본은 data URL,
   나머지는 숫자·'cover' 류). ⛔소스에 «날 제어문자»를 박지 마라(diff·grep 이 깨진다) —
   그래서 코드포인트로 만든다. */
const _VP_SEP = String.fromCharCode(1);
const _VP_END = String.fromCharCode(2);
function _videoPendingKey(sc) {
  if (!sc || typeof sc !== 'object') return '';
  let ids;
  try { ids = Object.keys(sc); } catch (_) { return ''; }
  if (!ids.length) return '';
  ids.sort();
  let out = '';
  for (let i = 0; i < ids.length; i++) {
    const v = sc[ids[i]] || {};
    const src = typeof v.imgSrc === 'string' ? v.imgSrc : '';
    out += ids[i] + _VP_SEP + src.length + _VP_SEP + src.slice(0, 64) + _VP_SEP + src.slice(-64);
    for (let k = 0; k < _VP_FIELDS.length; k++) {
      const f = v[_VP_FIELDS[k]];
      out += _VP_SEP + (f == null ? '' : f);
    }
    out += _VP_END;
  }
  return out;
}

/* ── ★0920b «grad-alpha» C: undo 복원 시 «선택 상태» 복원 ─────────────────────────────
 * 현빈 원문: 「블럭을 삭제하고 ⌘Z 로 되살리면 보라색 아웃라인이 안 보여, 살아난 건지 확인하려면
 * 클릭해봐야 안다」. 원인은 셋이 겹친다 —
 *   ① 스냅샷이 UI 상태 클래스를 «일부러» 세척한다(js/io/section-serialize.js RUNTIME_MARKER_CLS
 *      의 'selected' + .gradient-corner-handle 제거) → 복원 HTML 에 선택 흔적이 없다.
 *   ② restoreSnapshot/restoreSnapshotScoped 가 deselectAll() 을 «두 번» 부른다.
 *   ③ 히스토리 항목에 선택 정보를 담는 필드가 «아예» 없었다.
 * ⇒ 항목을 만들 때(pushHistory·ensureHistoryCheckpoint «양쪽») 선택 «id» 를 같이 적고,
 *   복원의 «마지막 deselectAll 뒤»에 타입별 진입점으로 다시 고른다.
 *   ★순서가 중요하다 — 앞에 두면 deselectAll 이 도로 지우고 showPageProperties() 가 패널을 덮는다.
 * ⛔1차 범위(좁게): «단일 블럭»만. 다중선택·섹션/프레임·contenteditable(.editing) 은 복원하지
 *   않는다(전역 동작 변경이라 넓히면 다른 undo 유닛과 충돌한다). 없는 id 는 조용히 무시. */
function _captureSelection() {
  try {
    if (typeof document === 'undefined') return null;
    const canvas = document.getElementById('canvas');
    /* ★222 — 어노테이션(치수선·펜)도 잡는다. «이 함수 안에서만» 넓힌다 — ⛔CANVAS_SEL_BLOCKS 에 넣지 마라
       (Delete·복사·getSelectedSection 공용이고 어노테이션은 자기 Delete 길이 있다 · js/editor.js :10-14 · annotation-select.js keydown). */
    const base = (typeof window !== 'undefined' && window.CANVAS_SEL_BLOCKS_AND_SHAPE) || '';
    const sel = base ? base + ', .annotation-block.selected' : '';
    if (!canvas || !sel) return null;
    if (canvas.querySelector('.editing')) return null;       // 편집 중 캐럿 상태는 복원 대상 아님
    const els = canvas.querySelectorAll(sel);
    if (els.length !== 1) return els.length ? null : (window.captureSelectionExtra?.() || null);   // 1차 범위 = 단일 블럭 · 블럭 고름 0 이면 확장 문(새 그리드 칸·호스트 = frame-grid.js · 79 · 꼴 = { blockIds:[id], … } 그대로라 아래 live·stampTopSelection 무변)
    const id = els[0].id;
    if (!id) return null;
    if (canvas.querySelector('.multi-selected')) return null; // 다중선택은 2차
    /* GRID-CELL-LINEBAR-UNDO-01(미카사 113 D9) — 그리드 «활성 줄» 주소도 찍는다: ⌘Z 가 캔버스를 갈아 끼우면 새 블럭 노드라 prop-grid.js _grdActiveLine(WeakMap · 옛 노드 몫)이 비어 줄바가 사라졌다 */
    const gl = els[0].classList.contains('grid-block') ? window.grdGetActiveLine?.(els[0]) : null;
    return gl ? { blockIds: [id], gridLine: JSON.parse(JSON.stringify(gl)) } : { blockIds: [id] };
  } catch (_) { return null; }
}

/* ★0920b grad-alpha C(픽스 라운드) — «클릭 경로와 같은 한 벌»로 다시 고른다.
 * ⚠️1차 구현은 일반 타입을 window.selectBlock(js/block-edit.js) 으로 흘렸는데 거기서 «조용히» 둘이 샜다:
 *   ① getBlockById 가 `!!el.dataset?.type` 를 요구한다 — asset-block·icon-text-block·
 *      label-group-block 등은 data-type 속성이 «없다»(실측: asset 의 속성 = class,id,data-align,
 *      data-overlay,style) ⇒ selectBlock 이 false 로 빠져 아무 일도 안 일어났다.
 *      = 현빈 원문의 「살아났는지 클릭해봐야 안다」가 이미지 블럭에서 그대로 남는다.
 *   ② selectBlock 의 패널 분기(9종)가 실제 클릭 경로(js/block-drag.js)보다 좁아
 *      mockup·step·chat·zoom·laurel·vector·canvas·joker·icon-circle·gap 은 showTextProperties 로
 *      떨어져 «Page» 패널이 뜨거나 console.warn 을 남겼고, modal 은 «Text Block» 을 열었다.
 * ⇒ 여기서는 클릭 경로의 분기를 그대로 베낀 표를 쓰고, 핸들은 클릭 경로와 «같은 입구»
 *   window.showHandlesFor(js/overlay-handles.js) 로 붙인다. 표에 없는 타입은 패널을
 *   «건드리지 않는다» — 엉뚱한 패널을 여는 것보다 안 여는 쪽이 덜 틀린다.
 *
 * ★2026-09-21 (T-079) — 그 표(_PANEL_BY_CLASS)는 여기 있으면 안 되는 물건이었다.
 *   js/block-edit.js 의 selectBlock 이 «자기 사본»(9종·폴백 showTextProperties)을 따로 들고
 *   있었고, 배너를 넣은 그 순간 텍스트 패널이 떠서 글자크기가 인라인으로 찍혔다가
 *   저장/로드의 renderBanner02 에 폐기됐다(조용한 데이터 손실).
 *   ⇒ 표를 js/panel-dispatch.js 로 «이사»하고(플레인 스크립트 — DOM 검사 하네스와
 *     selectBlock 이 모듈 그래프 없이 얹을 수 있어야 한다) 양쪽이 «같은» window.openPanelForBlock
 *     을 쓴다. 여기 동작은 그대로다: 그라데이션·스티커 먼저 → 표 → showHandlesFor.
 *   ⚠️핸들은 여전히 «이 자리»에서 붙인다 — selectBlock 은 예전에도 핸들을 안 붙였고,
 *     공용 진입점으로 끌어오면 zoom·asset·canvas 등에서 2회 호출이 되는데 그 멱등성을 아직 안 쟀다.
 */
/* ★228 — ⌘Z/⌘⇧Z 를 누른 순간의 고름(복원 «전»에 undo/redo 첫머리가 뜬다 · 쓰면 바로 비운다).
 *   왜: 패널 칸은 바꾼 «뒤» 쌓는다(push-after) ⇒ 고른 뒤 «첫» 바꿈의 ⌘Z 가 돌아가는 칸은 «고르기 전» 칸이라 selection 이 비어 있다
 *     ⇒ 값은 돌아오는데 고름이 풀렸다(일반 블록 공통 · tests/dom/undo-first-edit-selection-228 P1).
 *   ⇒ 돌아가는 칸 selection 이 «비었을 때만» 이것을 쓴다. 그 블록이 복원된 캔버스에 없으면(⌘Z 가 그 블록을 지웠다) 아래 contains 가 안 고른다.
 *   ⛔돌아가는 칸에 고름이 있으면 그것이 이긴다(0920b — 지운 블록 ⌘Z 는 «지운 그 블록»을 고른다). */
let _leavingSelection = null;
/* SLIDE-SCRATCH-DND-01 곁(지디 261126 «펼친 채 ⌘Z = 접힘») — 펼침(.sld-unfold)은 편집 상태라 표본에서 걷힌다(section-serialize) ⇒ 복원이 늘 접었다.
   ⌘Z/⌘⇧Z 를 누른 순간 펼친 슬라이드 id 를 쥐고, 복원 뒤 그 블럭이 아직 프레임 칸 슬라이드면 다시 편다(고름 복원과 같은 자리 · 이력엔 안 남음). */
let _leavingUnfold = null;
const _unfoldedSlideId = () => (typeof document !== 'undefined' && document.querySelector?.('#canvas .slide-block.sld-unfold')?.id) || null;

/* ★C8b ⓑ(미카사 130 버블 · 131 PARITY 79 새 그리드 · 133 478 옛 그리드 · 지디 «공용 한 곳») — ⌘Z = «되돌리는 그 동작» 때의 고름(떠나는 칸 · push-after 라 그 동작 «뒤» 찍힘)이 먼저.
   옛: 돌아가는 칸 고름이 이김 → 그 칸이 «앞 동작» 때 다른 블럭(아이콘·2번 글)을 고른 채 찍혔으면 ⌘Z 뒤 고름이 그리로 튀고 그리드 활성 줄(머리띠)도 풀림.
   차례 = 떠나는 칸 → 돌아가는 칸(0920b 지운 블럭 ⌘Z = 지운 그 블럭 · 떠나는 칸 고름이 없거나 복원 캔버스에 없을 때) → 누른 순간(228). undo 만 채움(redo 는 갈 칸 = 그 동작 뒤라 옛 그대로). */
let _undoActionSel = null;
function _restoreSelection(snapSel) {
  const unf = _leavingUnfold; _leavingUnfold = null;
  try { const b = unf && document.getElementById(unf); if (b && b.closest('#canvas')) window.unfoldSlide?.(b, true); } catch (e) { console.warn('[history] 펼침 복원 실패:', e); }
  try {
    const fallback = _leavingSelection; _leavingSelection = null;
    const act = _undoActionSel; _undoActionSel = null;
    const canvas = document.getElementById('canvas');
    const one = (x) => (x && Array.isArray(x.blockIds) && x.blockIds.length === 1 ? x : null);
    const live = (x) => { const e = one(x) && document.getElementById(x.blockIds[0]); return !!(e && canvas && canvas.contains(e)); };
    /* 통합 줄 회귀(② U1 grid-cell-linebar-undo · C8 초록 → 83943fe40 C8b-3 빨강 · 탑 261210) — C8b ⓑ «동작 때 고름 먼저»는 돌아가는 칸이 «다른 블럭»을 고른 채
       찍혔을 때 튀는 것을 막으려던 것. 같은 블럭이고 돌아가는 칸에 블럭 안 고름(그리드 활성 줄 · 새 그리드 칸 고름 등)이 있으면 그 칸 고름(= 그 동작 «직전» 줄 · 옛 판정)이 맞다 —
       줄 지움은 지운 «뒤» 활성 줄(li0)로 찍혀서 동작 때 고름이 지운 줄(li1)을 잃는다. 다른 블럭·돌아가는 칸에 줄 없음 = C8b ⓑ 차례 그대로 */
    const _sameLine = one(act) && one(snapSel) && act.blockIds[0] === snapSel.blockIds[0] && Object.keys(snapSel).some((k) => k !== 'blockIds');   // 블럭 안 고름 열쇠(그리드 gridLine · ⑦ 새 그리드 fgPicks 등) 하나라도
    const src = (_sameLine ? [snapSel, act, fallback] : [act, snapSel, fallback]).find(live) || one(snapSel) || one(fallback);   // ids 를 준 쪽(그리드 활성 줄 주소도 그쪽 것)
    const ids = src ? src.blockIds : null;
    if (!ids || ids.length !== 1) return;
    const el = document.getElementById(ids[0]);
    if (!el || !canvas || !canvas.contains(el)) return;       // 복원된 캔버스에 실제로 있을 때만
    if (window.restoreSelectionExtra?.(el, src)) return;   // 79 — 확장 문이 맡은 고름(새 그리드 칸·호스트 · 칸 여럿)은 그쪽이 한 벌로
    /* «선택+핸들+패널»을 자기가 한 벌로 처리하는 타입은 그 진입점에 통째로 맡긴다.
       (그라데이션 4모서리 핸들·스티커 핸들은 showHandlesFor 가 모르는 자기 것이다) */
    if (el.classList.contains('gradient-block') && window._selectGradient) { window._selectGradient(el); return; }
    if (el.classList.contains('sticker-block')  && window._selectSticker)  { window._selectSticker(el);  return; }
    if (el.classList.contains('annotation-block') && window._selectAnnotation) { window._selectAnnotation(el); return; }   // ★222 — 손잡이·패널·레이어 강조를 한 벌로(일반 갈래는 어노테이션 손잡이를 안 단다)
    el.classList.add('selected');
    window.syncSection?.(el.closest('.section-block'));
    window.highlightBlock?.(el, el._layerItem);
    window.setBlockAnchor?.(el);
    /* 그리드 활성 줄 — ⛔openPanelForBlock 을 거치지 않는다: 정본 표(panel-dispatch.js:54)는 showGridProperties(el, «null»)
       = 「블럭 단위 고름」이라 방금 세운 줄을 도로 비웠다(28f7b4b26 trace · 지혜맥 U1 3/3 빨강). 그 주소를 그대로 넘긴다. */
    const gl = src && src.gridLine && el.classList.contains('grid-block') && window.showGridProperties ? src.gridLine : null;
    if (gl) { window.grdSetActiveLine?.(el, gl); window.showGridProperties(el, gl); }
    else window.openPanelForBlock?.(el);   // 정본 표 = js/panel-dispatch.js (selectBlock 과 «같은» 표)
    window.showHandlesFor?.(el);   // 모서리 핸들 — 레이어패널/클릭 경로와 «같은» 입구
  } catch (e) { console.warn('[history] 선택 복원 실패:', e); }
}

let _gateSkips = 0;
let _undoRestoreSkips = 0;   // ★159 자(읽기만) — undo 가 캔버스 복원을 건너뛴 횟수
let _lastUndoGate = null;    // ★159 자(읽기만) — 마지막 ⌘Z 의 판정 칸들(어느 것이 옛 길로 보냈나)
/* settle 하나가 던져도 칸 찍기는 간다(164 · 맞춤만 빠진 칸 > 사라진 편집) — 이름마다 warn 한 번. */
const _settleWarned = new Set();
function _settleFx() {
  for (const n of ['settleFxReflect', 'settleFxShadows']) {
    try { window[n]?.(); } catch (e) { if (!_settleWarned.has(n)) { _settleWarned.add(n); console.warn(`[history] ${n} 실패 — 맞춤 없이 칸을 찍는다:`, e); } }
  }
}
function pushHistory(action = '작업', sideEffects = null) {
  if (_historyPaused) return;
  window.OverlayFloat?.reconcileLayers?.();   // 371 리뷰 r1 M1·M2 — 떠 있는 것 지움·순서·묶기·섹션 옮김 뒤 흐름 층 닻을 스냅샷 «전»에 맞춘다(키 없는 문서는 안 씀)
  _settleFx();   // 한 프레임 뒤에 쓰는 파생값(반사 여백 · 도형 그림자 filter)을 칸에 찍기 전에 맞춘다
  /* ★130 싼 게이트(2026-10-26 · 지디 처방) — 아래 «무변화 차단»(_sameEdit · _videoPendingKey · settings)이 버릴 게 «확실»하면 직렬화 «앞»에서 돌아간다.
     까닭(실측 · 21943f57 · 수지 저장본): 끌기 «시작 표본»은 꼭대기와 같은 상태라 늘 버려지는데, 버리려고 프로젝트 통째 직렬화(첫 틱 2.3~2.5s).
     ★셋 다 잰다(하나라도 빠지면 거짓 통과 = 이력 사라짐): ㉠ 캔버스 세대(save-load.js 기존 감시자 한 칸 — 꼭대기를 찍은 뒤 직렬화를 바꿀 변이 0)
       ㉡ pageSettings ㉢ 미확정 영상 사이드카 열쇠(라이브에서 같은 함수로 — section-serialize.js liveVideoPendingSidecar).
     ⛔보수적: 세대를 모르면(감시 전 · 옛 항목 다시 실음 = _gen null) 옛 길. sideEffects 있으면 옛 길(캔버스 밖 되돌림).
     ⛔아래 차단·T-130 사이드카 읽기 자리는 그대로다(지우지도 옮기지도 않았다) — 이 게이트는 «더 일찍 같은 답»만 낸다. */
  if (!sideEffects) {
    const _t = historyStack[historyPos];
    const _g = typeof window.__canvasGen === 'function' ? window.__canvasGen() : null;
    if (_g != null && _t && _t._gen === _g && _t.pageId === state.currentPageId
        && JSON.stringify(_t.settings) === JSON.stringify(state.pageSettings)
        && typeof window.liveVideoPendingSidecar === 'function'
        && _videoPendingKey(_t.videoPendingSidecar) === _videoPendingKey(window.liveVideoPendingSidecar())) {
      _gateSkips++;
      return;
    }
  }
  // sideEffects: { onUndo?: fn, onRedo?: fn } — DOM 외 상태(예: 스크래치패드 IDB) 복원용
  // remoteKeys: 직전 체크포인트 이후 적용된 원격 섹션 키 셋(스코프 undo 가 제외에 사용)
  const _canvas = window.getSerializedCanvas();
  /* ★[0920b-resize-undo] 무변화 중복 차단 — «꼭대기와 글자 하나 안 다른» 항목은 안 쌓는다.
     왜 필요한가: 이 레포의 pushHistory 호출 규약은 «두 벌»이다(js/CLAUDE.md 「히스토리 규약」).
       · push-before — 바꾸기 «전»에 찍는다(block-factory 삽입류)
       · push-after  — 바꾼 «뒤»에 찍는다(우측 패널 대다수·드래그 onUp)
     둘 다 «지금 살아있는 캔버스»를 찍는 같은 함수다. 차이는 «언제» 부르느냐뿐이라,
     push-after 동작 «뒤»에 push-before 동작이 오면 두 호출이 «같은 상태»를 두 번 찍는다.
     그러면 ⌘Z 한 번이 화면을 하나도 안 바꾸는 «먹통 한 칸»이 된다(실측: 회전 뒤 리사이즈
     → ⌘Z 3연타 중 2번째가 무변화). 여기서 그 한 칸을 안 만든다.
     ⚠️sideEffects 가 있으면 «캔버스는 그대로여도» 되돌릴 것이 있다(js/scratch-pad.js:719
       스크래치 리사이즈 — onUndo/onRedo 로 역동작을 명시한다) → 그 자리는 그대로 쌓는다.
     ⚠️설정(pageSettings)만 바뀌는 편집도 있다 → 캔버스만 보면 안 된다. 같이 본다.
     ⚠️건너뛸 땐 slice(redo 꼬리 자르기)도 «안» 한다 — 아무것도 안 바꾼 호출이 redo 를
       죽이면 안 된다(맨클릭이 ⌘⇧Z 를 죽이던 부수결함이 여기서 같이 사라진다). */
  const _top = historyStack[historyPos];
  // ★T-031 2차: getSerializedCanvas() 가 «방금» 발견한 video-pending 원본을 이 스냅샷
  //   «자신»에 붙인다(같은 동기 구간에서 읽어야 한다 — js/io/section-serialize.js
  //   getLastVideoPendingSidecar 주석 참고). 전역 캐시가 아니라 이 스냅샷 전용이라,
  //   나중에 이 스냅샷이 아닌 다른 스냅샷을 복원할 땐 여기 안 실린다.
  // ★T-130(2026-09-22): 이 읽기가 «차단 위»로 올라왔다 — 아래 차단이 사이드카도 같이 재기
  //   때문이다. ⛔다시 차단 «아래»로 내리지 마라: 그러면 「원본이 안 실린다」가 되살아난다.
  //   (순수 읽기다 — _lastSweepSidecar 를 그대로 돌려줄 뿐 sweep 을 새로 돌리지 않는다.)
  const _videoPendingSidecar = window.getLastVideoPendingSidecar?.();
  if (!sideEffects && _top && _top.pageId === state.currentPageId
      && _sameEdit(_top.canvas, _canvas)
      // ★T-130: 미확정 영상은 스냅샷 «문자열 밖»에 산다 — 문자열이 같아도 이게 다르면 다른 편집이다.
      && _videoPendingKey(_top.videoPendingSidecar) === _videoPendingKey(_videoPendingSidecar)
      && JSON.stringify(_top.settings) === JSON.stringify(state.pageSettings)) {
    return;
  }
  historyStack = historyStack.slice(0, historyPos + 1);
  historyStack.push({ canvas: _canvas, videoPendingSidecar: _videoPendingSidecar, settings: { ...state.pageSettings }, action, pageId: state.currentPageId, sideEffects, remoteKeys: _drainRemoteKeys(), selection: _captureSelection(), seq: ++_seq });
  _setSnapCanvas(historyStack[historyStack.length - 1], _canvas, _takeStripped(_canvas), true);   // ★130㉡ 명부 — canvas 쓰기 한 자리 · 방금 벗긴 b 넘기기(짝 단언)
  if (historyStack.length > MAX_HISTORY) {
    historyStack.shift(); // 가장 오래된 항목 제거
    historyPos = MAX_HISTORY - 1; // shift로 인덱스가 당겨지므로 포인터 보정
  } else {
    historyPos++;
  }
  _updateUndoRedoBtns();
}

function _updateUndoRedoBtns() {
  const undoBtn = document.getElementById('undo-btn');
  const redoBtn = document.getElementById('redo-btn');
  if (undoBtn) {
    const canUndo = historyPos > 0;
    undoBtn.disabled = !canUndo;
    undoBtn.title = canUndo ? `실행 취소: ${historyStack[historyPos].action}` : '실행 취소 없음';
  }
  if (redoBtn) {
    const canRedo = historyPos < historyStack.length - 1;
    redoBtn.disabled = !canRedo;
    redoBtn.title = canRedo ? `다시 실행: ${historyStack[historyPos + 1]?.action || ''}` : '다시 실행 없음';
  }
}

/* ★[H6] 이 파일의 억제 두 자리는 «직접 대입»으로 둔다(허용목록 — tests/unit/autosave-suppress.test.js):
 *   이미 try/finally + rAF 해제(C2-A9)라 고칠 결함이 없다. 새 자리를 만들 땐 손으로 쓰지 말고
 *   window.AutoSaveSuppress.begin/end 를 써라(js/autosave-suppress.js). */
/* ★274 IMG-EDIT-UNDO-LEAVES-FOUR-HANDLES-IN-FIXED-LAYER-01(S3 · 261029 · 지디 ④ «치우는 쪽이 아니라 되살리는 쪽») —
 *   복원은 블럭을 «같은 id 의 새 요소» 로 갈아끼운다(innerHTML · outerHTML). 이미지 편집 모드의 손잡이는 블럭 «밖»
 *   #ss-handles-overlay 에 붙어 있어(image-handling.js enterImageEditMode) 블럭과 함께 떨어지지 않고, 갈린 뒤 deselectAll 이
 *   부르는 exitImageEditMode 는 «새» 요소(_imgEditing 없음)라 바로 돌아간다 ⇒ 옛 요소의 정리(_imgEditCleanup · 2중 휩쓸기)가 안 돈다.
 *   ⇒ DOM 을 갈기 «전», 지금 편집 중인 블럭을 제 정리 길(exitImageEditMode)로 닫는다. 위 «색 피커는 복원 전에 닫는다»(undo :0919 QA)와 같은 까닭.
 *   ★두 복원 함수가 «같이» 부른다(W5/W6 — 두 복원 경로는 대칭) · _historyPaused 안이라 그 안의 pushHistory 는 칸을 안 만든다.
 *   ⛔되살림 꼴(새 요소)은 안 바꾼다 — tests/dom/img-edit-undo-handles-274.dom.spec.js H2 가 잠근다. */
function _closeTransientEditModesBeforeRestore() {
  try {
    document.querySelectorAll('#canvas .asset-block.img-editing').forEach((ab) => window.exitImageEditMode?.(ab));
  } catch (err) { console.warn('[history] 복원 전 편집 모드 닫기 실패', err); }
}

/* 남이 토큰으로 쥔 억제 창(되돌리기 봉인·끌기)이 있나. 있으면 복원이 그 창을 풀지 않는다 — 예약은 scheduleAutoSave 가 창 이유에 따라 가른다(봉인 = 안 쓴다 · 끌기 = 창이 닫히면 쓴다). */
const _suppressHeldByToken = () => !!window.AutoSaveSuppress?.inspect?.().holders?.length;

/* SEC r3 — undo 전제(«라이브에 들어오는 길이 다 고정점») 가 리뷰 3회차에서 깨졌다(문자열 아닌 canvas · 온라인 아이콘 · 템플릿 · 선반 · Figma 가져오기)
 *   ⇒ 되살리는 칸도 열기와 같은 정리기를 지난다. 정리는 «가드·상태를 바꾸기 전» 맨 앞에서 — 거부면 아무것도 안 바뀐 채 던진다(sanRefused) ·
 *   undo/redo 가 받아 칸 자리를 되돌리고 한 줄 알린다. */
function _sanSnap(c) {
  try { return (typeof window.sanitizeCanvasHtml === 'function') ? window.sanitizeCanvasHtml(c || '') : (c || ''); }
  catch (e) { const r = new Error('[history] 되돌릴 칸 정리 실패 — 안 되살림'); r.sanRefused = true; r.cause = e; throw r; }
}
const SAN_UNDO_REFUSED = '⚠️ 되돌릴 칸을 안전하게 읽지 못해 되돌리지 않았습니다 — 화면·파일은 그대로입니다';
const SAN_UNDO_PARTIAL = '⚠️ 되돌리는 도중 칸을 안전하게 읽지 못했습니다 — 화면 일부만 되돌려졌을 수 있습니다';   // ★397 ② 섹션만 간 뒤 통째 복원이 거부된 드문 길

/* ★397 UNDO-RESTORE-REBIND-PERF-01 — 혼자 판 ⌘Z/⌘⇧Z 를 «바뀐 섹션만» 갈기.
 *   까닭(수지 c90s · 미카사 77MB 사본 · 섹션 100 · 인라인 그림 76MB): 섹션 하나 고친 ⌘Z 가 캔버스 글 통째 정리 450ms + innerHTML 76MB + 블럭 전부 다시 묶기 375ms.
 *   계획 = 두 칸의 섹션 자리(_setSnapCanvas _secs · 같은 직렬화에서 얻음 · 새 파싱 0)를 id+글 «같음»으로 견줘 다른 섹션만 정리·파싱(새 요소) · 같은 섹션은 라이브 요소 그대로.
 *   ⛔못 세우면 null = 통째 복원(옛 길 그대로): 자리 없음·어긋남 · 다른 페이지 · 라이브가 떠나는 칸과 같다는 보증(세대) 없음 · 미확정 영상 열쇠 다름 ·
 *     라이브 섹션 줄 ≠ 떠나는 칸 줄 · 섹션 밖 직계(UI 장식 말고) 있음 · 새 조각이 «그 id 섹션 하나»가 아님.
 *   ⛔historyDiff.diffSnapshots 를 안 쓴다 — 두 칸을 DOMParser 로 통째 파싱해 이득을 먹는다.
 *   정리는 «손대기 전» 전부(던지면 손 0 · _sanSnap 과 같은 약속). */
function _sectionRestorePlan(from, to) {
  if (!from?._secs || !to?._secs || from._secs.of !== from.canvas || to._secs.of !== to.canvas) return null;
  if (!from.pageId || from.pageId !== to.pageId || to.pageId !== state.currentPageId) return null;
  const g = typeof window.__canvasGen === 'function' ? window.__canvasGen() : null;
  if (g == null || from._gen !== g) return null;
  if (_videoPendingKey(from.videoPendingSidecar) !== _videoPendingKey(to.videoPendingSidecar)) return null;
  const canvasEl = document.getElementById('canvas');
  const uiSel = window.NON_CONTENT_UI_SELECTOR;
  const liveSecs = [];
  for (const c of canvasEl.children) {
    if (c.classList.contains('section-block')) liveSecs.push(c);
    else if (!uiSel || !c.matches(uiSel)) return null;
  }
  const fl = from._secs.list;
  if (liveSecs.length !== fl.length) return null;
  const fromHtml = new Map();
  for (let i = 0; i < fl.length; i++) { if (liveSecs[i].id !== fl[i][0]) return null; fromHtml.set(fl[i][0], from.canvas.slice(fl[i][1], fl[i][2])); }
  const order = [], fresh = new Map(), renum = new Map(), todo = [];
  for (const [id, s, e] of to._secs.list) {
    const h = to.canvas.slice(s, e);
    order.push(id);
    const was = fromHtml.get(id);
    if (was === h) continue;
    /* data-section 은 자리 번호(buildLayerPanel 이 다시 매김) — 넣기·지우기·순서로 «번호만» 다른 섹션은 요소 그대로 두고 번호만 고친다(그림 디코드 0) · 어긋나면 _verifySectionRestore 가 잡는다 */
    const nh = _secNumOf(h);
    if (was != null && /^\d+$/.test(nh || '') && _secNumOf(was) != null && _sansSecNum(was) === _sansSecNum(h)) { renum.set(id, nh); continue; }   // 숫자만(setAttribute 는 날 글 · escape 된 값을 다시 escape 0)
    todo.push([id, h]);
  }
  /* 정리·파싱은 위 거름(전부 문자열 비교)이 다 지난 뒤 · ★정리기 memo(_memo = 마지막 한 장)는 안 건드린다 —
     조각을 넣으면 큰 글의 slice 가 부모 글(76MB)을 붙잡고 · 페이지 바꿈이 미리 데운 통째 캐시(save-load flush)를 잃는다 */
  const san = window.sanitizeCanvasHtml, memo = san?._memo;
  try {
    for (const [id, h] of todo) {
      const frag = window.canvasFragment(_sanSnap(h));
      const el = frag.firstElementChild;
      if (!el || frag.childNodes.length !== 1 || el.id !== id || !el.classList.contains('section-block')) return null;
      fresh.set(id, el);
    }
  } finally { if (san) san._memo = memo; }
  return { order, fresh, renum, live: new Map(liveSecs.map((el) => [el.id, el])) };
}
const _SEC_NUM_RE = /^(<div\b[^>]*?) data-section="([^"]*)"/;   // 섹션 여는 태그 안 번호 하나만
function _secNumOf(h) { const m = _SEC_NUM_RE.exec(h); return m ? m[2] : null; }
function _sansSecNum(h) { return h.replace(_SEC_NUM_RE, '$1'); }
/** 계획대로 섹션만 갈고 옮긴다 — 돌려주는 것 = 새로 넣은 섹션 요소(다시 묶을 뿌리). 제자리면 안 옮긴다(같은 섹션 요소 = 그림 디코드 0). */
function _applySectionRestorePlan(canvasEl, plan) {
  /* 섹션 밖 직계 = UI 장식뿐(계획이 확인) — 통째 복원(innerHTML)처럼 걷는다 · 남기면 엉뚱한 섹션 옆에 손잡이가 남는다(리뷰 ③) */
  for (const c of [...canvasEl.children]) if (!c.classList.contains('section-block')) c.remove();
  for (const [id, n] of plan.renum) plan.live.get(id)?.setAttribute('data-section', n);
  const want = plan.order.map((id) => plan.fresh.get(id) || plan.live.get(id));
  const keep = new Set(want);
  for (const el of plan.live.values()) if (!keep.has(el)) el.remove();
  let prev = null;
  for (const el of want) {
    if (prev) { if (prev.nextElementSibling !== el) prev.after(el); }
    else {
      const first = [...canvasEl.children].find((c) => c.classList.contains('section-block'));
      if (first !== el) { if (first) first.before(el); else canvasEl.append(el); }
    }
    prev = el;
  }
  return [...plan.fresh.values()];
}
let _sectionRestores = 0, _sectionRestoreFallbacks = 0;   // ★397 자(읽기만)
/** 계획 세우기 — 무엇이 던지든(정리 거부 포함) null = 통째 복원(그 길이 정리 거부를 제대로 알린다). */
function _sectionPlanOrNull(from, to) {
  try { return _sectionRestorePlan(from, to); } catch (_) { return null; }
}
/* ★397 ③ 안전길 — 다시 찍은 라이브(_restampRestored)를 갈 칸 원문과 섹션마다 견준다: 섹션 줄(id·순서) 같고 «안 간» 섹션은 바이트 같아야 한다.
 *   하나라도 어긋나면(같은 id 인데 글이 달라 못 잡은 경우 등) 그 칸을 원문으로 되돌려 통째 복원 · 셈 _sectionRestoreFallbacks.
 *   «간» 섹션은 견주지 않는다 — 통째 복원도 다시 그리기(rebindAll)가 바이트를 바꿀 수 있어 같은 잣대(R1 다시 찍기)를 쓴다. */
function _verifySectionRestore(entry, orig, plan) {
  if (!plan) return;
  let ok = entry.canvas === orig.canvas;
  if (!ok) {
    const L = entry._secs && entry._secs.of === entry.canvas ? entry._secs.list : null;
    ok = !!L && L.length === orig.list.length;
    for (let i = 0; ok && i < L.length; i++) {
      const [id, s, e] = L[i], [oid, os, oe] = orig.list[i];
      if (id !== oid || (!plan.fresh.has(id) && entry.canvas.slice(s, e) !== orig.canvas.slice(os, oe))) ok = false;
    }
  }
  if (ok) { _sectionRestores++; return; }
  _sectionRestoreFallbacks++;
  console.warn('[history] 397 섹션 복원이 갈 칸과 어긋남 — 통째 복원으로 다시');
  _setSnapCanvas(entry, orig.canvas);
  try { restoreSnapshot(entry); } catch (e) { if (!e?.sanRefused) throw e; _undoRefused(e, SAN_UNDO_PARTIAL); return; }
  _restampRestored();
}

function restoreSnapshot(snap, plan) {
  const _html = plan ? null : _sanSnap(snap.canvas);   // ★맨 앞 — 던지면 가드·페이지·설정 손 0 · ★397 계획 길은 계획 세울 때 이미 정리했다
  _historyPaused = true;
  // innerHTML 교체가 autoSaveObserver(MutationObserver→scheduleAutoSave)를 발화시켜
  // 복원 도중(rebindAll/applyPageSettings 중간 DOM)에 부분 상태가 저장되는 레이스를 봉쇄.
  // switchPage / applyProjectData와 동일 가드. (DBG-SEC-LOSS)
  state._suppressAutoSave = true;
  // ★C2-A9: 봉쇄구간(innerHTML/rebindAll/applyPageSettings)에서 «예외»가 나도 두 가드를
  // 반드시 해제하도록 try/finally로 감싼다. 안 그러면 예외 시 _historyPaused·_suppressAutoSave가
  // 영구 고착 → 이후 모든 편집이 히스토리 체크포인트도 자동저장도 못 남기고 undo 전면 무동작
  // + 데이터 유실(치명③, 재기동 시 소실). 예외 자체는 삼키지 않고 그대로 전파한다.
  try {
    // 페이지가 다르면 현재 페이지 flush 후 대상 페이지로 전환
    if (snap.pageId && snap.pageId !== state.currentPageId) {
      if (window.flushCurrentPage) window.flushCurrentPage();
      state.currentPageId = snap.pageId;
      const page = state.pages?.find(p => p.id === snap.pageId);
      if (page?.pageSettings) Object.assign(state.pageSettings, page.pageSettings);
      if (window.buildFilePageSection) window.buildFilePageSection();
    }
    Object.assign(state.pageSettings, snap.settings);
    const canvasEl = document.getElementById('canvas');
    _closeTransientEditModesBeforeRestore();   // ★274 — 갈기 «전»
    const _roots = plan ? _applySectionRestorePlan(canvasEl, plan) : null;   // ★397 바뀐 섹션만
    if (!plan) canvasEl.innerHTML = _html;
    // ★T-031: video-pending(트림 확정 전 영상)은 스냅샷에 "빈 업로드대기"로 찍힌다
    //   (js/io/section-serialize.js T-012 안전장치) — rebindAll 이 «이 snap 자신의»
    //   videoPendingSidecar(pushHistory 가 이 스냅샷을 만들 때 같이 붙여둔 것, 2차수정
    //   스냅샷 스코프)로 원본을 다시 붙인다. 다른 스냅샷·다른 섹션 것은 안 섞인다.
    if (_roots) window.rebindAll({ videoPendingSidecar: snap.videoPendingSidecar, roots: _roots });   // ★397 그 섹션들 안만
    else window.rebindAll({ videoPendingSidecar: snap.videoPendingSidecar });
    window.deselectAll();
    window.applyPageSettings();
    if (window.buildLayerPanel) window.buildLayerPanel();
    window.deselectAll();
    _restoreSelection(snap.selection);   // ★마지막 deselectAll «뒤» — 순서가 처방의 절반이다
  } finally {
    // ★가드 해제를 UI 갱신보다 «먼저» — 아래 _updateUndoRedoBtns/gdtFontPaintBadge가
    // 던져도 두 플래그는 이미 안전하게 풀린 상태가 되도록.
    _historyPaused = false;
    // _suppressAutoSave는 한 프레임 뒤 해제 — MutationObserver는 microtask 후 발화하므로
    // 동기 해제 시 잔여 mutation이 새어 부분저장을 유발. (applyProjectData와 동일 패턴)
    // 복원은 편집이다 — 억제에 흡수된 결과를 명시 예약해야 디스크에 남는다(⌘Z 뒤 kill 이면 되돌리기 전으로 돌아갔다 · S8 앱 3/3).
    window.__noteRestoredCanvas?.();
    requestAnimationFrame(() => { if (!_suppressHeldByToken()) state._suppressAutoSave = false; else window.AutoSaveSuppress.clearOuter(); window.scheduleAutoSave?.(); });
    _updateUndoRedoBtns();
    // 캔버스가 통째로 바뀌었으니 「없는 글꼴」 표시도 다시 센다 —
    // 안 하면 ⌘Z로 대체를 되돌린 뒤에도 상단바가 「대체됨」이라고 거짓말한다(실측 2026-08-08).
    window.gdtFontPaintBadge?.();
  }
}

/* ════════════════════════════════════════════════════════════════════════
   협업 «로컬 스코프» undo/redo (P4) — C8 치명① 근본수정
   ────────────────────────────────────────────────────────────────────────
   설계: PLAN §3~§5. 협업 활성 + 같은 페이지일 때, undo/redo 를 «캔버스 전체 교체»가
   아니라 «내가 바꾼 섹션만» 되돌린다. 상대가 바꾼 섹션(remoteKeys·라이브 가드)은
   서버 최신 그대로 두어, 그 섹션이 재저장→재전파로 상대 디스크에서 삭제되는 harm 을
   원천 차단한다(sync.js pushChanged 는 무수정 — 내 섹션만 DOM 이 바뀌어 그것만 push).
   비협업/킬스위치 off/크로스페이지는 기존 restoreSnapshot 경로 그대로(바이트 동일).
════════════════════════════════════════════════════════════════════════ */

// 검증 계측(§7): 비협업 시 스코프 도달 0회를 CDP 로 확인. 스킵/최근 diff 노출.
// crossPageFull: 크로스페이지 undo/redo 가 스코프 대신 full 경로로 간 횟수(P5 계측 —
//   [P4/P5] 가드레일: 크로스페이지는 스코프에 «도달하지 않음»을 수치로 보인다).
const _collabScopedUndoStats = { scopedCalls: 0, fullCalls: 0, crossPageFull: 0, lastSkipped: 0, lastDiff: null };
if (typeof window !== 'undefined') window._collabScopedUndoStats = _collabScopedUndoStats;

/* 킬스위치(R7): 기본 on. window._collabScopedUndo===false 또는
 * localStorage 'goditor.collabScopedUndo'∈{'0','false'} 이면 off → 기존 전체복원(C8 포함) 복귀.
 * off 는 «C8 동작으로 되돌아감»이라 콘솔 경고 1줄을 남긴다. */
function _scopedEnabled() {
  if (typeof window !== 'undefined' && window._collabScopedUndo === false) {
    console.warn('[history] 협업 스코프 undo OFF(window) — 전체복원 경로(C8 동작 포함)로 되돌아간다.');
    return false;
  }
  if (typeof window !== 'undefined' && window._collabScopedUndo === true) return true;
  try {
    const v = localStorage.getItem('goditor.collabScopedUndo');
    if (v === '0' || v === 'false') {
      console.warn('[history] 협업 스코프 undo OFF(localStorage) — 전체복원 경로(C8 동작 포함)로 되돌아간다.');
      return false;
    }
  } catch (_) {}
  return true;
}

/* fromSnap→toSnap 이 «스코프 경로»를 탈 자격이 되나. 하나라도 아니면 false → 기존 full 경로. */
function _useScoped(fromSnap, toSnap) {
  if (!_scopedEnabled()) return false;
  const cs = (typeof window !== 'undefined') ? window.collabSync : null;
  if (!cs || typeof cs.isActive !== 'function' || !cs.isActive()) return false;   // 비협업/킬스위치(COLLAB) 존중
  if (!window.historyDiff || typeof window.historyDiff.diffSnapshots !== 'function') return false;
  if (!fromSnap || !toSnap) return false;
  if (typeof fromSnap.canvas !== 'string' || typeof toSnap.canvas !== 'string') return false;
  // 같은 페이지 + 현재 페이지만 스코프. 크로스페이지(스냅 pageId ≠ 현재)는 기존 full 경로로
  //   두고 «스코프 미도달»을 계측한다(P5). D1 페이지별 스택이라 현재 스택 항목의 pageId 는
  //   현재 페이지와 일치하는 게 정상 → 이 카운터는 사실상 0(측정으로 확인).
  if (!fromSnap.pageId || fromSnap.pageId !== toSnap.pageId) return false;
  if (fromSnap.pageId !== state.currentPageId) { _collabScopedUndoStats.crossPageFull++; return false; }
  return true;
}

/* 섹션 단위 스코프 복원(순수 계획 실행). 스킵 건수 반환.
 * 결정 로직은 historyDiff.planScopedUndo(순수함수·단위테스트 대상). 여기선 DOM 수술만 한다.
 * laterSnap = from/to 중 «나중» 항목(undo: leaving=S[n], redo: new=S[n+1]) — 그 항목의
 *   remoteKeys 에 «그 스텝에 낀 원격 기여분»이 기록돼 있다([redo★] 대칭). */
/* r5 R4-1 — 섹션은 늘 #canvas 직계 · 중복 id 여도 직계 것만(svg 안 요소 자리에서 넣으면 해석이 달라진다) */
function _topSec(canvasEl, id) { if (!id) return null; for (const c of canvasEl.children) if (c.id === id) return c; return null; }

function _applyScopedDiff(fromSnap, toSnap, laterSnap, pre) {
  const HD = window.historyDiff;
  const pageId = toSnap.pageId;
  const canvasEl = document.getElementById('canvas');
  const remoteSet = (laterSnap && laterSnap.remoteKeys instanceof Set) ? laterSnap.remoteKeys : new Set();
  const inCanvas = (id) => !!_topSec(canvasEl, id);

  const plan = HD.planScopedUndo(fromSnap.canvas, toSnap.canvas, {
    remoteHas:  (id) => remoteSet.has(pageId + '::' + id),
    // ★같은 재료 비교(R1): 라이브는 serializeSectionClone 세척 후 정규화(sectionGuardHash).
    liveHashOf: (id) => { const el = _topSec(canvasEl, id); return el ? HD.sectionGuardHash(el) : null; },
    liveExists: inCanvas,
  });

  const frag = (h) => window.canvasFragment(pre.has(h) ? pre.get(h) : _sanSnap(h));   // r5 R4-2 — 미리 정리한 글 · ㉡ div 맥락 노드로
  for (const op of plan.ops) {
    if (op.op === 'remove') {
      const el = _topSec(canvasEl, op.id);
      if (el) el.remove();
    } else if (op.op === 'replace') {
      const el = _topSec(canvasEl, op.id);
      if (el) el.replaceWith(frag(op.html));
    } else if (op.op === 'insert') {
      const anchor = op.anchorAfterId ? _topSec(canvasEl, op.anchorAfterId) : null;
      if (anchor) anchor.after(frag(op.html));
      else canvasEl.prepend(frag(op.html));   // ⛔전체 재구성 아님 — 맨앞 삽입만
    } else if (op.op === 'reorder') {
      // P5 순서 정밀화: 첫 공통 섹션은 제자리 앵커, 나머지를 그 뒤로 체인 이동(요소 재사용 —
      // outerHTML 재파싱 안 함 → 리스너/상태 보존). ⛔전체 재구성 아님.
      let prev = null;
      for (const id of op.ids) {
        const el = _topSec(canvasEl, id);
        if (!el) continue;
        if (prev) prev.insertAdjacentElement('afterend', el);
        prev = el;
      }
    }
  }

  _collabScopedUndoStats.lastSkipped = plan.skipped;
  _collabScopedUndoStats.lastDiff = { ...plan.diff, skipped: plan.skipped };
  return plan.skipped;
}

/* 스코프 복원 골격 — restoreSnapshot 과 «동일 규율»(C2-A9 try/finally, _historyPaused +
 * _suppressAutoSave, rebindAll 은 _historyPaused=true 라 clearHistory 자동 스킵=C7 별경로).
 * 다만 캔버스 전체가 아니라 diff 섹션만 수술한다. */
function restoreSnapshotScoped(fromSnap, toSnap, laterSnap) {
  _sanSnap(toSnap.canvas);   // ★맨 앞 미리 정리(던지면 손 0)
  /* r5 R4-2 — 실제로 넣는 건 섹션 조각(op.html)이다 · 조각 정리가 손댄 뒤 던지면 반쯤 바뀐 채 저장된다 ⇒ 바뀐·생긴 섹션 조각을 «손대기 전» 전부 정리 */
  const pre = new Map();
  { const d = window.historyDiff.diffSnapshots(fromSnap.canvas, toSnap.canvas);
    for (const k of [...d.changed, ...d.added]) { const s = d.to.get(k).html; if (!pre.has(s)) pre.set(s, _sanSnap(s)); } }
  _historyPaused = true;
  state._suppressAutoSave = true;
  let skipped = 0;
  try {
    Object.assign(state.pageSettings, toSnap.settings || {});
    _closeTransientEditModesBeforeRestore();   // ★274 — 갈기 «전»(restoreSnapshot 과 대칭)
    skipped = _applyScopedDiff(fromSnap, toSnap, laterSnap, pre);
    // ★T-031: toSnap 자신의 videoPendingSidecar만 쓴다 — 스코프 diff가 손 안 댄 다른 섹션의
    //   블록은 sidecar에 없어(그 블록은 toSnap 생성 시 video-pending이 아니었을 것이므로)
    //   자연히 안 건드려진다.
    window.rebindAll({ videoPendingSidecar: toSnap.videoPendingSidecar });
    window.deselectAll();
    window.applyPageSettings();
    if (window.buildLayerPanel) window.buildLayerPanel();
    window.deselectAll();
    _restoreSelection(toSnap.selection);  // ★W5/W6 교훈 — 두 복원 경로는 «대칭»이어야 한다
  } finally {
    _historyPaused = false;
    // ★스코프 수술의 mutation 은 suppress 구간에 흡수된다 → 저장을 «명시 예약»해야 결과가
    //   디스크·서버(내 섹션만)에 남는다(B1 교훈). full-restore 와 달리 여긴 명시적으로 건다.
    window.__noteRestoredCanvas?.();
    requestAnimationFrame(() => { if (!_suppressHeldByToken()) state._suppressAutoSave = false; else window.AutoSaveSuppress.clearOuter(); window.scheduleAutoSave?.(); });
    _updateUndoRedoBtns();
    window.gdtFontPaintBadge?.();
    // 스킵 정책은 «침묵하지 않는다»(notifyConflict 철학) — 되돌리지 않은 섹션을 사용자에 알린다.
    if (skipped > 0 && typeof window.showToast === 'function') {
      try { window.showToast(`상대가 수정한 섹션 ${skipped}건은 되돌리지 않았습니다 — 서버 최신을 유지합니다.`); } catch (_) {}
    }
  }
}

function _undoRefused(e, msg = SAN_UNDO_REFUSED) { _undoActionSel = null; console.warn(e?.message, e?.cause); window.showToast?.(msg); _updateUndoRedoBtns(); }

function undo() {
  window.flushPendingAltDupCollapse?.();   // ⌥끌기 접기가 아직 타이머에 있으면 먼저 마저(alt-click-layer-select.js) — 접기 전 스택에서 한 칸만 되돌지 않게
  if (window.__fgGutterDragEnd) window.__fgGutterDragEnd();   // 레드팀 H7(RF18) — 그리드 경계 끌기 중 ⌘Z = 끌기를 먼저 끝내 이력 한 칸으로(끊긴 끌기가 떨어진 호스트에 쓰던 것)
  /* 라이브 상태(tip)가 스택에 없으면 먼저 적재 — 없으면 첫 undo 가 마지막 액션 이후
     상태를 폐기해 redo 로도 복원 불가 (DEF-01).

     ★[R2 · 2026-09-22] 여기 있던 `if (historyPos === historyStack.length - 1)` 를 걷었다.
     그 조건은 «꼭대기일 때만» 구제했다 — 즉 ⌘Z 를 한 번이라도 눌러 redo 꼬리가 생기면
     구제가 꺼졌다. 그런데 꺼져야 할 이유가 없고, 꺼진 자리에서 ⌘Z 한 번이 «두 걸음»을 먹었다:
       ⌘Z 직후엔 historyStack[pos] === 라이브다. 다음 편집이 push-before 규약이면
       pushHistory 가 «바꾸기 전»(=꼭대기와 같은) 캔버스를 찍으니 :250 무변화 차단에 먹혀
       칸이 안 생기고, 차단은 slice 도 안 하므로 redo 꼬리가 그대로 산다. 그 상태에서 다음
       ⌘Z 가 오면 pos !== len-1 이라 이 구제가 안 돌고, 방금 한 편집의 결과가 스택에 한 번도
       안 찍힌 채로 한 칸 앞으로 간다 ⇒ 화면은 두 걸음 뒤로 간다 (T-009 ⑨ · T-005 ④㉡).
     ⇒ 조건 없이 «항상» 돌린다. 「모든 동작이 끝 표본을 남긴다」를 undo 첫머리에서 보장한다.

     ⛔이 한 줄은 «복원이 멱등»이라야 안전하다 — 자세히:
       ensureHistoryCheckpoint 는 칸을 «만들 때» :583 에서 redo 꼬리를 slice 한다.
       ⌘Z 직후 라이브가 방금 복원한 스냅샷과 «같으면» 그 함수는 :594 else 로 떨어져
       칸을 안 만들고 slice 도 안 한다 ⇒ ⌘⇧Z 가 산다.
       그런데 복원이 비멱등이면(rebindAll 이 복원 직후 DOM 을 또 고치면) 그 «같다»가
       도형 페이지에서 «항상 거짓»이 돼 ⌘Z 를 누를 때마다 ⌘⇧Z 가 죽는다.
       그래서 이 변경 «앞»에 F2(복원 멱등, block-factory/annotation-block)가 먼저 들어갔다.
       ⛔F2 를 되돌리면 여기가 T-035 ① · T-059 ⑤ · T-073 ⌘⇧Z 축을 한꺼번에 깬다. */
  const _topBefore = historyStack[historyPos], _actSelBefore = _topBefore?.selection || null;   // ★C8b ⓑ — 아래 checkpoint 가 꼭대기 고름을 «지금 고름»으로 다시 찍기(0920b grad-alpha C) «전» 값 = 되돌리는 동작 때 고름
  const _liveIsTop = ensureHistoryCheckpoint('현재 상태') === 'same';   // ★159 — 아래 «캔버스 복원 건너뛰기»가 쓴다
  if (historyPos <= 0) return;
  _leavingSelection = _captureSelection();   // ★228 — 누른 순간의 고름(복원이 deselectAll 하기 전)
  _leavingUnfold = _unfoldedSlideId();
  // ★0919 QA: 열린 색 피커는 «떨어져 나갈» 블럭 DOM 을 붙잡고 있다 — 복원 전에 닫는다.
  //   (안 닫으면 undo 뒤 탭 클릭이 떨어진 노드에 적용되고 기록만 하나 쌓여 redo 스택이 잘렸다)
  try { window.closeGoyaColorPicker?.(); } catch (_) {}
  // 떠나는 snap의 onUndo (예: 스크래치 복원) — 캔버스 복원 *후* 실행해서 DOM 안정 상태에서 처리
  const leavingSnap = historyStack[historyPos];
  _undoActionSel = (leavingSnap === _topBefore ? _actSelBefore : leavingSnap?.selection) || null;   // ★C8b ⓑ — 되돌리는 동작 때의 고름(_restoreSelection 이 먼저 봄 · 한 번 쓰고 비움) · 꼭대기 그대로면 다시 찍기 전 값(지운 블럭 ⌘Z 뒤 다른 블럭 고른 채 = 0920b N3) · 새 칸이 생겼으면 그 칸 = 지금 고름
  historyPos--;
  const targetSnap = historyStack[historyPos];
  // ★스코프 경로: from=leavingSnap(S[n]), to=targetSnap(S[n-1]). remoteKeys 는 «나중» 항목
  //   =leavingSnap(S[n]) 에서 읽는다([redo★] 대칭 — 그 스텝에 낀 원격분이 도착항목에 기록됨).
  if (_useScoped(leavingSnap, targetSnap)) {
    _collabScopedUndoStats.scopedCalls++;
    try { restoreSnapshotScoped(leavingSnap, targetSnap, leavingSnap); }
    catch (e) { if (!e?.sanRefused) throw e; historyPos++; _undoRefused(e); return; }
  } else {
    _collabScopedUndoStats.fullCalls++;
    /* ★⌘Z 는 캔버스 글자의 «저장 선택»(js/props/_text-selection.js)을 버린다 — 지디 판정 B2(2026-10-03): 되살아난 저장 선택 때문에
       편집 밖의 크기 변경이 부분에만 들어갔다(핀·피그마 = 블럭 전체). ⚠️이 파일의 _captureSelection/_restoreSelection(블럭 선택)과는 별개.
       (이 자리 — restoreSnapshot «안»이 아니라 여기 — 인 까닭: tests/unit/autosave-overlap N7 이 그 함수의 줄 번호를 명부로 잰다.) */
    try { window.__textSelection?.discardTextSelection?.(); } catch (_) {}
    /* ★159(지디 ㉯ · 2026-10-26) — 갈 칸이 «지금 라이브와 같으면» 캔버스를 통째로 갈지 않는다.
       «같다» = 이미 있는 비교 둘을 잇는다(새 직렬화·새 비교기 0): ① 위 ensureHistoryCheckpoint 가 라이브를 꼭대기(=떠나는 칸)와
       _sameEdit·영상 열쇠로 견줘 «같음»(새 칸 안 만듦) ② 떠나는 칸과 갈 칸의 «원문 일치»(=== · _restampRestored 와 같은 비교) · + 페이지·설정·영상 열쇠.
       ⛔②에 _sameEdit 를 쓰지 않는다 — 앱 실측(원 저장본 캔버스 37.5MB): 다를 때 갈 칸 벗기기가 1.4~2.1s 를 «더» 먹고(⌘Z 가 오히려 느려짐)
         로드 뒤 다시 그린 그리드 줄 style 꼴(#e0e0e0 ↔ rgb(224, 224, 224))은 _sameEdit 도 «다름»이라 얻는 것이 없었다(S6-FIX5 ㉑).
       까닭(앱 실측 · 원 저장본 블럭 412 · d0a6b6fa · ✕ 지우기 → ⌘Z 단계 프로파일 ×3): ⌘Z 첫 동기 작업 3.2~5.2s 중 restoreSnapshot 2.2~3.5s(rebindAll 1.5~2.4s)
         · 재도장 직렬화 0.3~0.5s · 체크포인트 직렬화 0.6~1.1s — 스크래치만 바뀐 칸은 캔버스가 «같은 상태»라 onUndo 만 할 일이다.
       ⚠️이 갈래가 서는 장면은 «연결선 안 걸린 장 · 로드 뒤 편집이 하나라도 쌓인 뒤»다(앱: 4.9~6.0s → 1.0~1.5s) — 연결선 걸린 장(섹션 data-ref-links 가 바뀜)이나
         로드 직후 「초기 상태」 칸(다시 그린 직렬화가 원문과 다름)은 원문이 달라 옛 길이 맞다(앱: 전·후 5.1~5.6s 같음) — 159 는 그 장면에선 안 닫힌다.
       ⛔세대(130 _gen)는 안 쓴다 — 스크롤·장으로 가는 손에도 올라 앱에서 0/6 이었다(S6-FIX5 ㉑) · 중립 목록 더하기는 거절(지디: undo 오판 = 데이터 사고).
       건너뛰어도 남기는 것: 선택 복원(restoreSnapshot 끝과 같은 순서) · 단추 갱신. 캔버스가 안 바뀌었으니 R1 재도장은 할 일이 없다.
       ⛔옛 길(restoreSnapshot)은 그대로 — 하나라도 다르면 그 길. */
    const _gate = { liveIsTop: _liveIsTop, page: targetSnap.pageId === state.currentPageId && leavingSnap.pageId === targetSnap.pageId,
      settings: JSON.stringify(targetSnap.settings) === JSON.stringify(state.pageSettings),
      video: _videoPendingKey(targetSnap.videoPendingSidecar) === _videoPendingKey(leavingSnap.videoPendingSidecar) };
    _gate.canvas = _gate.liveIsTop && _gate.page && _gate.settings && _gate.video && leavingSnap.canvas === targetSnap.canvas;
    _lastUndoGate = { leaving: leavingSnap.action ?? null, target: targetSnap.action ?? null, ..._gate };
    if (_gate.canvas) {
      _undoRestoreSkips++;
      /* restoreSnapshot 과 «같은 울타리» — 그 안에서 deselectAll 이 부를 수 있는 pushHistory(텍스트 편집 끝내기 등)를 막는다(옛 길과 대칭 · 적대 검수 2)
         · 던져도 울타리는 풀고 단추는 갱신한다(검수 4). ⚠️_collabScopedUndoStats.fullCalls 는 위에서 이미 셌다 — «스코프 아닌 길» 수(건너뜀 포함 · 검수 5 · 이름만) */
      _historyPaused = true;
      try {
        window.deselectAll?.();
        _restoreSelection(targetSnap.selection);
      } finally {
        _historyPaused = false;
        _updateUndoRedoBtns();
      }
    } else {
      const _plan = _sectionPlanOrNull(leavingSnap, targetSnap);   // ★397 — 바뀐 섹션만(못 세우면 null = 통째)
      const _orig = _plan ? { canvas: targetSnap.canvas, list: targetSnap._secs.list } : null;
      try { restoreSnapshot(targetSnap, _plan); }
      catch (e) { if (!e?.sanRefused) throw e; historyPos++; _undoRefused(e); return; }
      _restampRestored();   // ★R1(2026-10-03) — 위 _restampRestored 주석
      _verifySectionRestore(targetSnap, _orig, _plan);   // ★397 ③ 안전길 — 어긋나면 통째 복원
    }
  }
  try { leavingSnap?.sideEffects?.onUndo?.(); } catch (e) { console.warn('[history] onUndo err:', e); }
}

/* ★[R1 · 2026-10-03] 복원한 칸을 «복원된 라이브»로 다시 찍는다 — ⌘Z 깊이가 1 에 갇히던 것.
   ══ 실측(현빈 실제 프로젝트 proj_1786077501267 을 하네스에 «읽기만» 얹어 블럭 10개 지움 → ⌘Z 10번) ══
     v0.9.3·v0.9.1 = 10개 다 돌아옴 / v0.9.4·v0.9.5·dev = «1개만», 그 뒤 ⌘Z 는 제자리.
     이분 탐색(v0.9.3..v0.9.4, 642커밋): 첫 나쁜 커밋 = 3d49aae2(09-22, undo 첫머리 구제를 «항상» 돌림).
   ══ 기전 ══ 복원은 «멱등이 아니다» — 복원 때 rebindAll 이 다시 그리는 블럭이 직렬화를 바꾼다
     (이 프로젝트: 채팅말풍선 style `background:#fdfdfd;…` ↔ 스냅샷 `background: rgb(253, 253, 253); …` ·
      손으로 만든 섹션: section-inner 에 padding-left/right 가 붙음). 그러면 다음 ⌘Z 첫머리의
     ensureHistoryCheckpoint 가 «라이브 ≠ 그 칸»으로 읽고 새 칸을 만들며 redo 꼬리를 자른 뒤 한 칸 내려가
     «같은 자리»로 돌아온다 ⇒ 깊이 1 에 갇힌다. 3d49aae2 본문이 이 위험을 적어 뒀고 도형만 멱등으로 고쳤다(1deee27c).
   ══ 처방(지디 확정 ㉠) ══ 원천을 하나씩 멱등으로 만들지 않는다(끝이 없다 — 원천이 여럿) — 복원을 끝낸 «그 칸»의
     canvas 를 라이브 직렬화로 갈아끼운다(지금 화면 = 그 칸). ★«동기로 한 번만» — 복원 함수 안(rebindAll)의 쓰기까지 잡힌다.
     ⛔«몇 프레임 뒤에 한 번 더» 찍지 마라 — 첫 판(9b5e5f31)이 그랬다가 적대QA 에 깨졌다(2026-10-03, R1-e):
       ⌘Z 직후 그 틈에 들어온 push-before 편집(deleteBlock 등)은 «꼭대기와 같다»에 걸려 칸을 안 만들므로 아래 가드를
       다 통과하고, 늦은 찍기가 그 편집을 복원된 칸에 «구웠다» ⇒ 다음 ⌘Z 가 두 걸음 + 잘렸어야 할 redo 꼬리가 살아남.
       창이 숨거나 가려져 rAF 가 멈춘 동안 MCP 가 편집하면 그 틈이 수백 ms 로 늘어난다.
     ⚠️그래서 «한 프레임 뒤에야 쓰는» 비멱등 원천(ResizeObserver 류)은 이 처방이 «못» 닫는다 — 지금 알려진 원천 둘은 동기라 닫힌다.
       새로 그런 원천이 나오면 그 블럭을 멱등으로 고쳐라(늦은 찍기를 되살리지 말고). 시험 R1-a·R1-b 가 같은 자로 잰다.
   ⛔3d49aae2 를 되돌리지 않는다 — 그 구제가 막는 T-009⑨·T-005④㉡ 가 되살아난다(tests/dom/undo-depth-r1 R1-d·R1-e).
   ★안전장치: 복원 중(_historyPaused)이면 안 찍는다 · 직렬화가 같으면 안 바꾼다.
   ⛔협업 «스코프» 복원 경로엔 안 건다 — 그 라이브엔 원격분이 섞여 있고 그 칸들의 차이(remoteKeys)로 되돌린다.
   ⛔sidecar 는 안 건드린다(restampHistoryTop 과 같은 까닭 — 그 주석). */
function _restampRestored() {
  const e = historyStack[historyPos];
  if (!e || _historyPaused) return;
  const cur = window.getSerializedCanvas?.();
  if (!cur) return;
  if (cur !== e.canvas) { _setSnapCanvas(e, cur, undefined, true); return; }   // ★130㉡ 명부 — 제자리 갈아끼우기(memo 썩는 길 ①)
  /* ★397 리뷰 ① — 바이트가 같아도 지금 라이브 = 이 칸: 세대·섹션 자리만 새로(memo·canvas 손 0) · 안 하면 다음 ⌘Z/⌘⇧Z 가 세대 어긋남으로 통째 */
  if (typeof window.__canvasGen === 'function') {
    e._gen = window.__canvasGen();
    const s = window.__serializedSections?.(cur);
    e._secs = s ? { of: cur, list: s } : null;
  }
}

function redo() {
  window.flushPendingAltDupCollapse?.();   // undo 와 같은 까닭
  _undoActionSel = null;   // C8b ⓑ — undo 몫(거절로 안 쓰인 것)이 redo 고름에 안 새게
  if (historyPos >= historyStack.length - 1) return;
  _leavingSelection = _captureSelection();   // ★228 — undo 와 대칭
  _leavingUnfold = _unfoldedSlideId();
  try { window.closeGoyaColorPicker?.(); } catch (_) {}   // undo 와 같은 이유(0919 QA)
  const currentSnap = historyStack[historyPos];
  historyPos++;
  const newSnap = historyStack[historyPos];
  // ★스코프 경로: from=currentSnap(S[n]), to=newSnap(S[n+1]). remoteKeys 는 «나중»
  //   =newSnap(S[n+1]) 에서 읽는다(redo 방향의 도착항목).
  if (_useScoped(currentSnap, newSnap)) {
    _collabScopedUndoStats.scopedCalls++;
    try { restoreSnapshotScoped(currentSnap, newSnap, newSnap); }
    catch (e) { if (!e?.sanRefused) throw e; historyPos--; _undoRefused(e); return; }
    try { newSnap?.sideEffects?.onRedo?.(); } catch (e) { console.warn('[history] onRedo err:', e); }
    return;
  }
  _collabScopedUndoStats.fullCalls++;
  try { window.__textSelection?.discardTextSelection?.(); } catch (_) {}   // ⌘⇧Z — 위 undo 의 B2 주석과 같은 까닭
  const _plan = _sectionPlanOrNull(currentSnap, newSnap);   // ★397 — undo 와 같은 길
  const _orig = _plan ? { canvas: newSnap.canvas, list: newSnap._secs.list } : null;
  try { restoreSnapshot(newSnap, _plan); }
  catch (e) { if (!e?.sanRefused) throw e; historyPos--; _undoRefused(e); return; }
  _restampRestored();   // ★R1(2026-10-03) — undo 와 같은 까닭
  _verifySectionRestore(newSnap, _orig, _plan);   // ★397 ③
  try { newSnap?.sideEffects?.onRedo?.(); } catch (e) { console.warn('[history] onRedo err:', e); }
}

function clearHistory() {
  window.OverlayFloat?.reconcileLayers?.();   // 371 리뷰 r2 N7 — 열 때 층을 다시 읽는다(첫 push 전 패널·⌘] 가 낡은 값을 안 읽게 · 키 없는 문서는 쓰기 0)
  // 초기 상태를 스냅샷으로 저장해 첫 번째 액션도 Undo 가능하게 함
  // 프로젝트 격리: 이전 프로젝트에서 누적된 원격 키 잔량을 버린다(빈 셋으로 초기화).
  _remoteSinceCheckpoint = new Set();
  const _initCanvas = window.getSerializedCanvas();
  const init = { canvas: _initCanvas, videoPendingSidecar: window.getLastVideoPendingSidecar?.(), settings: { ...state.pageSettings }, action: '초기 상태', pageId: state.currentPageId, remoteKeys: new Set(), selection: _captureSelection(), seq: ++_seq };
  _setSnapCanvas(init, _initCanvas, undefined, true);   // ★130㉡ 명부 — :historyStack = [init] 도 이 항목
  historyStack = [init];
  historyPos   = 0;
  state._canvasDirty = false;
  _updateUndoRedoBtns();
}

/* ── D1: 페이지별 히스토리 헬퍼 ──
   save-load.js의 switchPage/deletePage/applyProjectData가 window.* 로 호출.
   switchPage/load 경로는 _historyPaused가 아니므로 paused 무관하게 동작. */

// 떠나는 페이지의 라이브 스택을 맵에 보관. slice로 얕은 복사해 이후 변이와 격리.
function stashHistoryFor(pageId) {
  if (!pageId) return;
  pageHistories.set(pageId, { stack: historyStack.slice(), pos: historyPos });
}

// 대상 페이지의 보관된 스택을 라이브로 복원. 없으면 현 DOM 기준 초기 스냅샷(clearHistory).
function adoptHistoryFor(pageId) {
  const saved = pageId ? pageHistories.get(pageId) : null;
  if (saved) {
    historyStack = saved.stack.slice(); // 맵 내부 배열 오염 방지
    historyStack.forEach(e => _setSnapCanvas(e, e.canvas));   // ★130㉡ 명부 — 돌아온 항목은 memo 없이 시작(값은 그대로)
    historyPos   = saved.pos;
    _updateUndoRedoBtns();
  } else {
    clearHistory();
  }
}

// 삭제된 페이지의 stash 정리 (메모리 누수 방지).
function dropHistoryFor(pageId) {
  pageHistories.delete(pageId);
}

// 프로젝트 로드/탭 전환 시 페이지간 히스토리 전부 비워 프로젝트 격리.
function resetAllPageHistory() {
  pageHistories.clear();
}

/**
 * 현재 DOM 상태가 마지막 히스토리 항목과 다를 때만 체크포인트 저장.
 * block-factory.js가 push-before 방식이라 paste/copy 전에 현재 상태가
 * 히스토리에 없는 문제를 해결하기 위한 보조 함수.
 */
function ensureHistoryCheckpoint(action = 'checkpoint') {
  if (_historyPaused) return;
  _settleFx();
  const current = window.getSerializedCanvas?.();
  // ★T-031 3차(a1-a3 지적 — 치명): pushHistory/clearHistory와 «같은 동기 구간»에서
  //   sidecar를 같이 잡아야 한다. 이게 없으면 ensure가 선적재하는 항목엔 sidecar가
  //   없어(undefined) — ⌘Z(undo, 이 checkpoint로 되돌아옴)까지는 괜찮아도 ⌘⇧Z(redo, 다시
  //   이 checkpoint로 돌아옴)에서 video-pending이 되살아나지 않고 사라진다(재현: 영상 넣기
  //   → 다른 블록 비우기 → ⌘Z → ⌘⇧Z).
  const _sidecar = window.getLastVideoPendingSidecar?.();
  if (!current) return;
  /* ★[T-131 ⒜ · 2026-09-21] 비교자를 pushHistory 와 «같게» 맞춘다.
     전에는 여기만 «생문자열 !==»(엄격)이고 pushHistory 는 _sameEdit(느슨)이라 방향이 반대였다.
     그래서 «편집이 아닌 것»(draggable·--sec-clip)만 다른 상태에서, pushHistory 는 안 쌓는데
     여기는 쌓아 ⌘Z 가 한 칸 늘었다. 두 차단이 같은 잣대를 써야 그 칸이 안 생긴다.
     ⚠️느슨해지는 만큼 «그 둘만 다른» 라이브 상태는 선적재가 «안» 된다 — 둘 다 복원·로드 때
       다시 계산되는 값이라 잃는 것이 없다고 «보지만», paste/copy 선적재(위 설명)와 undo 첫
       스텝 양쪽에서 재 보고 적을 것. */
  /* ★[T-130 · 2026-09-22] 차단은 «두 벌»이다 — pushHistory 와 여기. 한쪽만 고치면
     그쪽 경로에서만 고쳐진다. 그래서 «같은 잣대»를 여기에도 건다(_videoPendingKey 주석).
     이 자리가 실제로 하는 일: 썸네일 고정처럼 «미확정 영상 상태»가 꼭대기인 채로 ⌘Z 를
     누르면, undo 첫머리의 이 함수가 라이브(=이미 이미지로 바뀐 상태)를 선적재해야
     redo 가 산다(DEF-01). 문자열만 보면 그 선적재가 빗나가는 자리는 없지만, 반대로
     «문자열은 같고 영상만 다른» 라이브를 선적재해야 하는 자리가 있다 — 영상을 넣고
     바로 ⌘Z 하는 경우다(그 칸이 없으면 ⌘⇧Z 로도 영상이 안 돌아온다. 실측 2026-09-22). */
  if (!_sameEdit(historyStack[historyPos]?.canvas, current)
      || _videoPendingKey(historyStack[historyPos]?.videoPendingSidecar) !== _videoPendingKey(_sidecar)) {
    historyStack = historyStack.slice(0, historyPos + 1);
    // ★R3: remoteKeys 드레인은 pushHistory 와 «양쪽» 다 — undo 첫 스텝은 ensure 경유로
    //   현재상태를 선적재(DEF-01)하므로 여기서 안 비우면 원격분이 그 항목 diff 에 섞여 C8 재발.
    historyStack.push({ canvas: current, videoPendingSidecar: _sidecar, settings: { ...state.pageSettings }, action, pageId: state.currentPageId, remoteKeys: _drainRemoteKeys(), selection: _captureSelection(), seq: ++_seq });
    _setSnapCanvas(historyStack[historyStack.length - 1], current, _takeStripped(current), true);   // ★130㉡ 명부 · 넘기기(짝 단언)
    if (historyStack.length > MAX_HISTORY) {
      historyStack.shift(); // 가장 오래된 항목 제거
      historyPos = MAX_HISTORY - 1; // shift로 인덱스가 당겨지므로 포인터 보정
    } else {
      historyPos++;
    }
    _updateUndoRedoBtns();
  } else if (historyStack[historyPos]) {
    /* ★0920b grad-alpha C — «캔버스는 그대로인데 선택만 바뀐» 경우.
       삭제 경로는 ensureHistoryCheckpoint('삭제 전') → remove → deselectAll → pushHistory 라,
       체크포인트를 찍는 «그 순간»에만 블럭이 아직 선택돼 있다. 그런데 선택은 직렬화에서
       세척되므로(section-serialize.js RUNTIME_MARKER_CLS) canvas 문자열이 «안 변해» 여기로
       떨어져 새 항목이 안 생긴다 — 그러면 선택을 적을 자리가 없다.
       맨 위 항목은 «지금 이 캔버스 상태»를 가리키는 항목이고 undo 가 되돌아올 자리이므로,
       그 항목의 선택만 최신으로 갱신한다. (null 이면 덮지 않는다 — 지우는 쪽으로는 안 움직인다) */
    const _sel = _captureSelection();
    if (_sel) historyStack[historyPos].selection = _sel;
    return 'same';   // ★159 — «라이브 ≡ 꼭대기»(위 _sameEdit·영상 열쇠)를 undo 가 그대로 쓴다(새 직렬화·새 비교 0) · 다른 부르는 자리는 돌려줌을 안 본다
  }
}

/* ── window 노출 ── */

/* ── 히스토리 «꼭대기» 읽기 (2026-09-06) ─────────────────────────────────────
 * MCP undo 가 「이 맨 위 항목이 «우리 것»인가」를 판정하는 유일한 근거.
 * ⛔읽기 전용 — 스택을 «절대» 건드리지 않는다. 직렬화도 «안» 한다(호출당 비용 O(1)).
 * ★한때 「라이브 캔버스 == 맨 위 항목」으로 «사용자 미커밋 편집»을 잡으려 했는데 «틀렸다»:
 *   pushHistory 는 변경 «전» 상태를 찍는다 → 어떤 편집 뒤에도 live ≠ top 이라 «항상» 걸린다
 *   (실측 2026-09-06: 정상 경로에서 100% 오탐). 그 판정은 앱이 이미 쓰는 USER_BUSY 로 옮겼다. */
function getHistoryTip() {
  const e = historyStack[historyPos];
  const base = { ok: true, pos: historyPos, len: historyStack.length, canUndo: historyPos > 0 };
  if (!e) return { ...base, empty: true };
  return { ...base, empty: false, seq: (e.seq == null ? null : e.seq), action: e.action || null };
}
/* ★[T-131 ⒜ 회귀 · 2026-09-21] «끝 표본»을 정착 뒤 값으로 «다시 찍는다»(새 칸을 만들지 않는다).
 *
 * 왜 필요한가 — 삽입 입구는 «동기로» 돌아오지만, 그 뒤 한 프레임 안에 레이아웃에서 나오는 값이
 *   더 써진다. 실측(2026-09-21, 실앱 전수 스윕)으로 다섯 자리가 나왔다:
 *     · ResizeObserver 가 scale·height 를 쓴다 — banner02(:375) · canvas(:620·:848) · comparison
 *     · MutationObserver 가 ✨버튼을 옮기고 onclick 을 지운다 — ai-section-fill.js:952~961
 *     · CSSOM 한 번 쓰면 style 문자열이 «공백 넣어» 재직렬화된다 — sticker-text
 *   ⇒ 꼭대기(삽입 직후)와 라이브(정착 뒤)가 어긋나고, undo 첫 스텝의 ensureHistoryCheckpoint 가
 *     「현재 상태」 한 칸을 더 만든다 ⇒ 삽입만 하고 ⌘Z 가 «두 번»(첫 번째는 화면 무변화 = 먹통 한 칸).
 *
 * ⛔왜 «자리마다» 안 고치나 — 그 값들은 레이아웃이 끝나야 나온다. 삽입 시점엔 «알 수 없다».
 *   자리마다 고치면 16개 미측정 입구와 앞으로 생길 입구가 같은 병을 다시 갖고 들어온다.
 * ⛔왜 «끝 표본을 비동기로» 안 찍나 — js/ai-section-fill.js:425~426 이 pushHistory 를 노옵으로
 *   갈아끼우고 :439 에서 되돌린다. 한 프레임 뒤에 찍으면 그 «의도된 묶음 롤백»을 깨뜨린다.
 *   ⇒ 찍기는 «동기로» 두고, 값만 한 프레임 뒤에 갱신한다.
 *
 * ★안전장치 — 아래 네 조건 중 하나라도 틀리면 «아무것도 안 한다»(조용히 false).
 *   ⑴ 그 사이 다른 항목이 쌓였다(seq 불일치) ⑵ 되돌리기가 진행돼 꼭대기가 아니다
 *   ⑶ 복원 중(_historyPaused) ⑷ 직렬화가 같다(할 일 없음) ⑸ 누른 포인터가 있다
 *   ⛔sidecar 는 «안» 건드린다 — 여전히 그렇다. 까닭이 T-130(2026-09-22) 뒤에 «분명해졌다»:
 *     ⑴ 미확정 영상 블럭은 세척돼 문자열이 «안 변한다» ⇒ 그 블럭 때문에 여기 ⑷(무변화)를
 *        통과할 일이 없다. 갱신이 실제로 도는 건 «다른 것»이 한 프레임 뒤에 바뀐 때뿐이고,
 *        그 한 프레임 사이에 사이드카가 바뀌는 경로는 없다(바꾸려면 사용자 조작이 필요하다).
 *     ⑵ ★단 이 함수의 getSerializedCanvas() 는 sweep 을 새로 돌려 «_lastSweepSidecar 를
 *        덮는다». 그래서 getLastVideoPendingSidecar() 는 «직전 직렬화 직후»에만 읽어야 한다 —
 *        pushHistory·ensureHistoryCheckpoint·clearHistory 셋 다 그 규약을 지킨다. */
/* ★J260B ⑸ 누른 포인터가 있으면 안 한다 — 예약된 재찍기(앞 모델 수정의 2 rAF 뒤)가 끌기 시작 뒤에 오면, 시작 표본은 꼭대기와 같아 칸을
   안 만들었으니 seq 가 그대로라 ⑴ 을 지나 «끌던 중간값»으로 꼭대기를 덮는다(⌘Z 가 1,1 이 아니라 1.04,0.96 · 맨 S4 6/12 ↔ 막으면 0/12). */
let _restampPointerDown = false;
document.addEventListener('pointerdown', () => { _restampPointerDown = true; }, true);
for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, () => { _restampPointerDown = false; }, true);
function restampHistoryTop(seq) {
  if (_historyPaused || _restampPointerDown) return false;
  if (historyPos !== historyStack.length - 1) return false;   // 되돌린 뒤엔 안 건드린다
  const top = historyStack[historyPos];
  if (!top || seq == null || top.seq !== seq) return false;   // 그 사이 다른 일이 끼었다
  const cur = window.getSerializedCanvas?.();
  if (!cur || cur === top.canvas) return false;
  _setSnapCanvas(top, cur, undefined, true);   // ★130㉡ 명부 — 제자리 갈아끼우기(memo 썩는 길 ②)
  return true;
}

/* ★154 t13D-03 마감 ◑(⌥끌기 복제 · 지디 261122 재채점 «⌘Z 한 번에 사본 안 빠짐») — 한 손짓이 쌓은 칸들을 «한 칸»으로 접는다.
 *   seq = 손짓 «전» 꼭대기의 seq. 그 칸은 남기고, 그 뒤에 생긴 칸들 중 꼭대기(끝 상태)만 남긴다 ⇒ ⌘Z 한 번 = 손짓 전.
 *   ⛔안전: 그 사이 되돌리기가 있었거나(꼭대기 아님) 그 seq 가 없거나(밀려남) 새 칸이 둘 미만이면 아무것도 안 한다(false).
 *   shortcut: 빠지는 가운데 칸의 remoteKeys(원격 기여분 표식)는 꼭대기로 안 옮긴다 — 협업 킬스위치 꺼진 지금은 무해(지디 261125 리뷰) · 협업 켤 때 합쳐 옮기게 고칠 것. */
function squashHistorySince(seq) {
  if (_historyPaused || seq == null) return false;
  if (historyPos !== historyStack.length - 1) return false;
  const i = historyStack.findIndex(x => x && x.seq === seq);
  if (i < 0 || historyPos - i < 2) return false;
  historyStack = historyStack.slice(0, i + 1).concat([historyStack[historyPos]]);
  historyPos = i + 1;
  _updateUndoRedoBtns();
  return true;
}
window.squashHistorySince = squashHistorySince;

/** 그 seq 가 «아직 스택에 있는가» — 없으면 MAX_HISTORY 로 밀려난 것. */
function historyHasSeq(seq) { return historyStack.some(x => x && x.seq === seq); }

window.pushHistory  = pushHistory;
window.ensureHistoryCheckpoint = ensureHistoryCheckpoint;
window.undo         = undo;
window.redo         = redo;
window.clearHistory = clearHistory;
window.getHistoryTip = getHistoryTip;
/* GRID-CELL-LINEBAR-UNDO-01 덧(미카사 115 L1·L4) — 그리드 패널이 고름을 세울 때 꼭대기 칸의 selection 을 «지금 고름»으로 다시 찍는다(selection 만 · ⛔entry.canvas 손 0).
   왜: ⌘Z 는 되돌아갈 칸이 «찍힐 때» 고름을 되살렸다 → 고름 꼴(블럭↔줄)을 바꾼 뒤 «첫» 편집 ⌘Z 가 옛 꼴(줄바 사라짐/뜸)로 갔다. Figma = 편집 «직전» 고름.
   꼭대기 = 지금 캔버스 상태 칸(ensureHistoryCheckpoint 'same' 길의 갱신과 같은 뜻). 가드: 복원 중이면 안 함 · 고름 없음(null · 편집 중)이면 안 덮음 ·
   그 블럭이 꼭대기 칸 캔버스에 없으면(push-before 넣기 «뒤» = 아직 안 찍힌 블럭) 안 덮음 · 라이브가 꼭대기와 다르면(편집 중) 안 찍음. */
function stampTopSelection() {
  if (_historyPaused) return;
  const top = historyStack[historyPos];
  /* ★라이브 ≡ 꼭대기일 때만 — 편집 «중» 다시 그리기(바꾼 뒤 · push-after 앞)에서 찍으면 «바꾼 뒤 고름»이 «바꾸기 전 칸»에 앉는다(U1: 줄 지움 다시 그리기가 li0 을 줄 복사 칸에).
     잣대 = pushHistory 싼 게이트와 같은 캔버스 세대(고름 class 변이는 안 셈) · 세대 모르면(null) 안 찍음(보수). */
  if (!top || top._gen == null || typeof window.__canvasGen !== 'function' || window.__canvasGen() !== top._gen) return;
  const sel = _captureSelection();
  if (!sel || typeof top.canvas !== 'string' || !top.canvas.includes(`id="${sel.blockIds[0]}"`)) return;
  top.selection = sel;
}
window.__historyStampSelection = stampTopSelection;
window.getHistoryStripStats = () => ({ calls: _stripCalls, gateSkips: _gateSkips, undoRestoreSkips: _undoRestoreSkips, lastUndoGate: _lastUndoGate });   // ★130㉡ 자 — 시험이 «넘기기가 도는가»를 잰다(읽기만)
window.getSectionRestoreStats = () => ({ restores: _sectionRestores, fallbacks: _sectionRestoreFallbacks });   // ★397 자 — 시험이 «섹션 길로 갔나·안전길로 떨어졌나»를 잰다(읽기만)
window.restampHistoryTop = restampHistoryTop;
window.historyHasSeq = historyHasSeq;
window.restoreSnapshot = restoreSnapshot;
// D1: 페이지별 히스토리 헬퍼 노출 (save-load.js는 window.* 로만 호출)
window.stashHistoryFor    = stashHistoryFor;
window.adoptHistoryFor    = adoptHistoryFor;
window.dropHistoryFor     = dropHistoryFor;
window.resetAllPageHistory = resetAllPageHistory;

// historyStack / historyPos 읽기 전용 노출 (CDP 검증용)
Object.defineProperty(window, 'historyStack', {
  get: () => historyStack,
  configurable: true,
});
Object.defineProperty(window, 'historyPos', {
  get: () => historyPos,
  configurable: true,
});
Object.defineProperty(window, '_historyPaused', {
  get: () => _historyPaused,
  set: (v) => { _historyPaused = v; },
  configurable: true,
});

export { pushHistory, undo, redo, clearHistory, restoreSnapshot, _updateUndoRedoBtns,
         stashHistoryFor, adoptHistoryFor, dropHistoryFor, resetAllPageHistory };
