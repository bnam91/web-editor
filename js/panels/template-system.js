/* ═══════════════════════════════════
   TEMPLATE SYSTEM
═══════════════════════════════════ */
import { canvasEl } from '../globals.js';
import { fitScale } from '../fit-scale.js';
import { TPL_ROLES, TPL_ROLE_KEYS, tplRoleKo, tplRoleTags, tplRoleOf } from './template-roles.js';
import { BLOCK_BIND_SEL } from '../block-bind-kinds.js';   // R7b — bindBlock 걸 종류의 정본(section 갈래가 씀)

const TEMPLATE_KEY = 'sangpe-templates'; // localStorage fallback key
/* ★1회성 이관 마커 — 「이미 옮겼나」를 «캐시 건수»가 아니라 이걸로 판정한다.
   건수로 물으면 공용 템플릿이 몇 건이냐에 따라 판정이 흔들린다(그래서 실제로 안 옮겨졌다). */
const TEMPLATE_MIGRATED_KEY = 'sangpe-templates-migrated';

let _templatesCache = null;  // 메타데이터 전용 (canvas 없음)
let _lsFullCache    = [];    // 비-Electron 전용: canvas 포함 전체 데이터

/* ══ 템플릿 «내부» 경로 ID ═══════════════════════════════════════════════════
   현빈 지시: 템플릿에 저장된 섹션·블록에 가리키기용 이름표를 붙인다.
   ★「템플릿 안에 있을 때만」 쓰는 것이다 — 캔버스에 들어가면 떼어낸다(_stripTplPath).
     런타임 정체성은 genId 가 따로 준다. 둘은 수명이 다르다.

   문법   <템플릿id>#<경로>        예) tpl_1775018641878#row2/text1
   경로   <종류><n> 을 «/» 로 잇는다 · 루트는 «#» 뒤 빈 문자열
   번호   ★같은 부모·같은 종류 안에서 1-based

   ⛔`id` 속성을 쓰지 않는 이유: insertTemplate 이 [id] 를 전부 새 값으로 덮어쓰고,
     `el.id.split('_')[0]` 로 접두사를 재사용하는 로직이 깨진다. 별도 속성이어야 한다.

   ★래퍼(section-inner·col·frame-inner)는 «건너뛴다».
     읽기에 방해이기도 하지만 본론은 따로다 — migrateColsFromDOM 이 stack row 의 col 을
     «언랩»하므로, col 을 세면 저장본과 런타임의 경로가 갈린다.
     건너뛰면 col 이 있든 없든 «같은 경로»가 나온다. (실측: 템플릿에 col 88개)

   ★레거시 클래스는 «현행 이름»으로 접는다. 정본 = save-load.js:636 의 리네임
     (sub-section-block → frame-block). 실측: 템플릿 3파일에 «살아있다».
     안 접으면 같은 노드가 저장본에선 sub-section1, 런타임에선 frame1 이 된다.
   ⛔그리드 쪽 옛 이름은 «별칭에 넣지 않았다» — 실측 0건이라 없는 데이터를 위한 보험이고,
     그 토큰을 코드에 두면 개명 잔존 가드(tests/unit/grid-rename-residue.test.mjs)가 빨강이 된다.
     그 검사는 「ALLOW 를 늘려 빨강을 끄지 마라」고 못박고 있다. 필요해지면 그때 정본 상수를 import 해라. */
const _TPL_PATH_ATTR  = 'data-tpl-path';
const _TPL_KIND_ALIAS = { 'sub-section': 'frame' };

/* 이 엘리먼트가 «경로 한 칸»을 차지하는가 — 아니면 null(투명) */
/* ★★템플릿 ★id 를 ★만드는 ★★«한 자리» (C · 2026-10-11)
 *
 * ★★왜 ★생겼나 — ★같은 ms 에 ★둘을 ★저장하면 ★★id 가 ★겹친다(★t4quote 실측:
 *   ★`.tb-card.selected` 가 ★★2개가 된다). ★`Date.now()` 는 ★ms 라 ★★사람이 ★빠르면 ★부딪친다.
 *
 * ★★꼴은 ★★지어내지 ★않았다 — ★★이 파일에 ★★이미 ★있던 ★선례다:
 *   ★옛 `:1093` ★`'btpl_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)`
 *   ⇒ ★★그 꼴을 ★★그대로 ★쓴다. ★바뀐 것은 ★★«한 자리에서 ★부른다»뿐이다.
 *
 * ⚠️★★★지디·t4quote 의 ★처방은 ★★«`:343` 을 ★`:1093` 꼴로»였다(★복사).
 *   ★★내가 ★★한 칸 ★다르게 ★했다 — ★★★복사하면 ★★같은 식이 ★★두 벌이 ★된다.
 *   ★★그건 ★★오늘 ★A(C11)에서 ★★고친 ★바로 ★그 병이다(★명부가 ★둘) ⇒ ★★파생시켜 ★하나로.
 *   ⇒ ★★되돌리라면 ★★한 줄이다(★두 자리에 ★식을 ★다시 적으면 된다). ★★지디 칸으로 ★올렸다.
 *
 * ★★`_safeSeg`(main.js:1838) 가 ★★`[^\w.-]` 를 ★`_` 로 ★바꾼다 ⇒ ★★이 꼴은 ★그대로 ★살아남는다
 *   (★`\w` = ★[A-Za-z0-9_]) ⇒ ★★파일명으로 ★써도 ★안전하다(★내가 ★쟀다).
 * ★★그리고 ★id 를 ★★«파싱»하는 자는 ★★0곳이다 — ★전부 ★`t.id === id` ★동치 비교다(★내가 ★전수했다)
 *   ⇒ ★★꼴을 ★늘려도 ★찾기가 ★안 깨진다. */
/* ★꼬리 ★길이 — ★★생일 문제라 ★이 수가 ★시험의 ★흔들림을 ★정한다(2026-10-21 지디 · TID-FLAKY).
 *   ★`template-id-collision.test.mjs` C1 은 ★`Date.now` 를 ★고정해 ★★「같은 ms 에 200개」라는 ★최악 판을 잰다.
 *   ★★실측·계산(둘이 맞는다): ★꼬리 ★N자 ⇒ 공간 36^N · P(200개 중 한 건이라도 겹침) ≈ 1 − exp(−200·199/(2·36^N))
 *     ★4자: 1.18%   = ★★1/85 런 ★빨강      ← ★★TID-FLAKY 가 ★이것이었다(실측 2만 런 ★249 빨강 · 겹침 ★1건이 ★247)
 *     ★6자: 0.00091% = ★1/109,387 런        ← ★지금
 *   ⇒ ⛔★이 수를 ★줄이지 ★마라. ★줄이면 ★그 시험이 ★★「원인 없이」 ★흔들리고,
 *     ★누군가 ★그 흔들림을 ★「검사 탓」으로 ★읽어 ★★기준선을 ★낮춘다.
 *   ⚠️★★6자도 ★0 이 ★아니다 — ★1/109,387 이다. ★그 시험이 ★언젠가 ★한 번 ★빨개질 수 있다.
 *   ★`tests/unit/template-id-collision.test.mjs` 가 ★이 길이를 ★소스에서 ★읽어 ★단언한다(★줄이면 ★빨강). */
/* ⛔★꼬리 길이를 ★상수로 ★빼지 ★마라 — ★`template-id-collision.test.mjs` 의 `mkFn()` 이
 *   ★정규식 `/function _mkTplId\(prefix\)\s*\{[\s\S]*?\n\}/` 로 ★★이 함수 ★몸만 ★떼어
 *   ★`new Function` 으로 ★돌린다 ⇒ ★★몸 밖의 ★상수를 ★참조하면 ★★그 하네스가 ★★깨진다
 *   (★2026-10-21 지디가 ★`TPL_ID_TAIL` 로 빼 보고 ★★C1·C2·C3 ★셋이 ★한꺼번에 ★빨개졌다 — ★실측).
 *   ⇒ ★숫자를 ★이 줄에 ★그대로 둔다. ★50만회 실측: `slice(2, 8)` 은 ★전부 ★6자(짧게 나오는 판 0건). */
function _mkTplId(prefix) {
  return prefix + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
}

function _tplKindOf(el) {
  const cl = el && el.classList;
  if (!cl || !cl.length) return null;
  if (cl.contains('row')) return 'row';
  for (const c of cl) {
    const m = /^([a-z][a-z0-9-]*)-block$/.exec(c);
    if (m) return _TPL_KIND_ALIAS[m[1]] || m[1];
  }
  return null;   // col·section-inner·frame-inner·내부 마크업 — 투명하게 뚫고 지나간다
}

/* 이 범위에 «속하는» 노드들 — 투명한 것은 뚫고 내려가 «같은 범위»로 모은다.
   ★한 범위의 번호가 여기서 정해진다. col 마다 따로 세면 row1/text1 이 둘 생긴다. */
function _tplScopeChildren(el) {
  const out = [];
  const visit = (node) => {
    for (const child of node.children) {
      if (_tplKindOf(child)) out.push(child);
      else visit(child);
    }
  };
  visit(el);
  return out;
}

/* ★파생이 «정본»이다 — 저장·조회가 이 함수 하나를 공유하므로 두 값이 갈릴 수 없다.
   그리고 조회를 계산으로 하니 «경로가 저장 안 된 구 템플릿»도 마이그레이션 없이 즉시 동작한다. */
function _tplPathOf(root) {
  const map = new Map();
  if (!root || !root.children) return map;
  const walk = (el, base) => {
    const counts = Object.create(null);
    for (const child of _tplScopeChildren(el)) {
      const kind = _tplKindOf(child);
      counts[kind] = (counts[kind] || 0) + 1;
      const path = (base ? base + '/' : '') + kind + counts[kind];
      map.set(child, path);
      walk(child, path);
    }
  };
  walk(root, '');
  return map;
}

/* 저장본에 «사본»을 심는다(파일만 봐도 읽히게). 정본은 위 파생이다. */
function _tplStampPath(root) {
  const map = _tplPathOf(root);
  map.forEach((path, el) => el.setAttribute(_TPL_PATH_ATTR, path));
  return map.size;
}

/* ★캔버스로 새어 들어가지 않게 떼어낸다.
   ⛔serializeCleanRoot 는 범용 data-* 를 «안» 지운다(data-lazy-bg 하나뿐) —
     즉 삽입 시점의 이 호출이 «유일한 방벽»이다. 세 분기 중 하나만 빠뜨리면 그 분기만 샌다. */
function _tplStripPath(root) {
  if (!root || !root.removeAttribute) return 0;
  let n = 0;
  if (root.hasAttribute(_TPL_PATH_ATTR)) { root.removeAttribute(_TPL_PATH_ATTR); n++; }
  root.querySelectorAll('[' + _TPL_PATH_ATTR + ']').forEach(el => { el.removeAttribute(_TPL_PATH_ATTR); n++; });
  return n;
}

/* ★템플릿은 «스크래치 링크 없이» 들어오고 «없이» 저장된다 (현빈 2026-10-03 확정 —
   「템플릿에서 캔버스로 새로 추가되는건 스크래치패드 없이 들어와야해」).
   링크 토큰(data-ref-links)은 «scratchId 참조»일 뿐 이미지를 안 싣는다 — 그대로 들어오면
   ⑴같은 프로젝트: 원본과 한 이미지를 두 섹션이 쥔다(링크체인 2개) ⑵다른 프로젝트: 死참조.
   ⛔속성 이름을 여기 적지 마라 — 이름은 SPLink(js/scratchpad-link.js)만 안다.
   ⛔«분리된» 클론/요소에만 부른다. 라이브 섹션에 부르면 원본 링크가 날아간다.
   삽입 시점 호출이 «방벽»이다(이미 등록된 템플릿도 토큰을 품고 있다) — 등록 시점 호출은 새 것을 깨끗이 두는 용. */
function _tplStripLinks(root) {
  const sp = window.SPLink;
  if (!sp || typeof sp.stripTokens !== 'function') {
    console.warn('[template] SPLink.stripTokens 없음 — 스크래치 링크 토큰이 템플릿으로/에서 샌다');
    return 0;
  }
  return sp.stripTokens(root);
}

// 앱 시작 시 1회 호출
async function initTemplates() {
  if (window.electronAPI?.loadTemplateIndex) {
    _templatesCache = await window.electronAPI.loadTemplateIndex();
    /* localStorage 기존 데이터 → 파일로 마이그레이션.
       ⛔판정을 「캐시가 비었나」로 하면 안 된다 — 계정 격리 후 loadTemplateIndex 는 «공용 ∪ 개인»을
         돌려주므로 공용이 한 건이라도 있으면 그 조건이 «항상 거짓»이 되어 구 데이터가 영영 안 옮겨진다.
         물어야 할 것은 「이 사용자 것을 «이미 옮겼나»」다. */
    const lsRaw = localStorage.getItem(TEMPLATE_KEY);
    if (lsRaw && !localStorage.getItem(TEMPLATE_MIGRATED_KEY)) {
      try {
        const old = JSON.parse(lsRaw) || [];
        const migrated = [];
        let failed = 0;
        for (const tpl of old) {
          const { canvas, ...meta } = tpl;
          if (canvas) {
            try {
              await window.electronAPI.saveTemplateCanvas(tpl.id, canvas);
              migrated.push(meta); // canvas 저장 성공한 항목만 index에 추가
            } catch (e) {
              failed++;
              console.warn('[template] canvas 저장 실패 — index에서 제외:', tpl.id, e);
            }
          } else {
            migrated.push(meta); // canvas 없는 메타 전용 항목은 그대로 추가
          }
        }
        /* ★«덮어쓰기»가 아니라 «합치기»다. saveTemplateIndex 는 개인 index 를 통째로 «교체»하므로,
           옛 조건(length===0)이 사라진 지금 그대로 넘기면 기존 개인 템플릿이 사라진다.
           id 가 겹치면 «기존 것»이 이긴다 — 사용자가 최근까지 쓰던 쪽이다.
           ⛔공용(_scope==='shared')은 개인으로 넘기지 않는다(main 도 걸러내지만 여기서도 안 넘긴다). */
        const shared   = _templatesCache.filter(t => t && t._scope === 'shared');
        const personal = _templatesCache.filter(t => !t || t._scope !== 'shared');
        const seen     = new Set(personal.map(t => t && t.id).filter(Boolean));
        const added    = migrated.filter(m => m && m.id && !seen.has(m.id))
                                 .map(m => Object.assign({}, m, { _scope: 'personal' }));
        const personalMerged = personal.concat(added);
        const ok = await window.electronAPI.saveTemplateIndex(personalMerged);
        _templatesCache = personalMerged.concat(shared); // main 의 load-index 와 «같은» 순서(개인 먼저)
        /* ★원본 삭제와 마커는 «완전 성공»에만. 부분 실패(canvas 저장 실패)나 저장 거부
           (비로그인이라 개인 뿌리가 없을 때 main 이 false 를 준다)면 둘 다 안 하고 다음 기동에 재시도한다 —
           원본을 지웠다가는 «못 옮긴 것»이 그대로 유실된다. */
        if (ok !== false && failed === 0) {
          localStorage.removeItem(TEMPLATE_KEY);
          localStorage.setItem(TEMPLATE_MIGRATED_KEY, new Date().toISOString());
        } else {
          console.warn(`[template] 마이그레이션 보류 — 실패 ${failed}건 / 저장결과 ${ok}. 다음 기동에 재시도한다.`);
        }
      } catch (e) { console.warn('[template] 마이그레이션 실패:', e); }
    }
  } else {
    // 비-Electron fallback — localStorage에서 canvas 포함 전체 로드
    try { _lsFullCache = JSON.parse(localStorage.getItem(TEMPLATE_KEY)) || []; } catch (e) { console.warn('[template] localStorage 로드 실패:', e); }
    _templatesCache = _lsFullCache.map(({ canvas, ...meta }) => meta);
  }
}

function loadTemplates() {
  return _templatesCache || [];
}

function saveTemplates(arr) {
  _templatesCache = arr;
  if (window.electronAPI?.saveTemplateIndex) {
    /* ★공용(_scope==='shared')은 «개인 index» 에 쓰지 않는다. 메인이 한 번 더 거르지만 여기서도 턴다.
       ⛔한쪽만 두면 나중에 다른 저장 경로가 생겼을 때 공용이 개인으로 조용히 복제된다. */
    window.electronAPI.saveTemplateIndex(
      arr.filter(t => t && t._scope !== 'shared').map(({ _scope, ...meta }) => meta)
    );
  } else {
    // localStorage: 메타 업데이트하되 canvas 데이터 유지
    _lsFullCache = arr.map(meta => {
      const existing = _lsFullCache.find(t => t.id === meta.id);
      return existing ? { ...meta, canvas: existing.canvas } : meta;
    });
    localStorage.setItem(TEMPLATE_KEY, JSON.stringify(_lsFullCache));
  }
}

/* ── 템플릿 «폴더 명부» (2026-09-30, 현빈 — 트리 우클릭 「새 폴더」) ─────────────────────
 * ★문제: 폴더는 따로 저장된 적이 없다 — 트리·드롭다운 «일곱 곳»이 매번 템플릿들의 folder 값에서
 *   계산했다. 그러면 «빈 폴더»는 다음 렌더에 사라진다.
 * ★확정(현빈): 빈 폴더를 허용한다 — 폴더 명부를 따로 저장한다. 이름 바꾸기·지우기도 같이.
 * ★명부는 «개인 쪽» — 이 렌더러의 localStorage(tpl-starred·tpl-folder-state 와 같은 자리).
 *   ⛔공용(_scope==='shared') 풀은 읽기전용 — 공용 템플릿의 folder 는 절대 안 바꾼다.
 * ★폴더 «목록»은 listTemplateFolders 한 곳에서만 만든다 = 「템플릿들의 folder」 ∪ 「명부」.
 *   ⛔부르는 쪽에서 `new Set(templates.map(t => t.folder …))` 를 다시 적지 마라 — 그게 빈 폴더를
 *     잃던 자리다(tests/unit/template-folders.test.mjs 가 그 꼴을 센다).
 * ★지우기 = «빈 폴더만». 템플릿이 하나라도 남아 있으면 못 지우고 까닭을 돌려준다
 *   (안전한 쪽 — 템플릿을 조용히 «기타»로 옮기거나 같이 지우지 않는다).
 * ★이름 바꾸기 = 개인 템플릿의 folder 를 같이 옮긴다. 공용 템플릿이 든 폴더는 못 바꾼다
 *   (공용 쪽 folder 를 못 바꾸니, 바꾸면 폴더가 둘로 갈라진다). */
const TPL_FOLDERS_KEY = 'tpl-folders';
const TPL_FOLDER_RESERVED = ['전체'];   // 트리의 「전체」 항목과 같은 이름은 못 쓴다
const _folderOf = (t, dflt) => (t && t.folder) || dflt;

function loadFolderRegistry() {
  try {
    const v = JSON.parse(localStorage.getItem(TPL_FOLDERS_KEY) || '[]');
    return Array.isArray(v) ? v.filter(x => typeof x === 'string' && x.trim()) : [];
  } catch { return []; }
}
function saveFolderRegistry(arr) {
  try { localStorage.setItem(TPL_FOLDERS_KEY, JSON.stringify([...new Set(arr)])); } catch {}
}

/** 폴더 목록 «한 곳». 템플릿이 쓰는 폴더(문서 순) 뒤에 명부의 빈 폴더가 붙는다. */
function listTemplateFolders(templates = loadTemplates(), dflt = '기타') {
  return [...new Set([...(templates || []).map(t => _folderOf(t, dflt)), ...loadFolderRegistry()])];
}

function _checkFolderName(name, { except } = {}) {
  const n = String(name ?? '').trim();
  if (!n) return { ok: false, reason: '폴더 이름을 적어 주세요.' };
  if (TPL_FOLDER_RESERVED.includes(n)) return { ok: false, reason: `'${n}' 은(는) 폴더 이름으로 쓸 수 없습니다.` };
  if (n !== except && listTemplateFolders().includes(n)) return { ok: false, reason: `'${n}' 폴더가 이미 있습니다.` };
  return { ok: true, name: n };
}

function createTemplateFolder(name) {
  const c = _checkFolderName(name);
  if (!c.ok) return c;
  saveFolderRegistry([...loadFolderRegistry(), c.name]);
  return { ok: true, name: c.name };
}

function renameTemplateFolder(from, to) {
  const c = _checkFolderName(to, { except: from });
  if (!c.ok) return c;
  if (c.name === from) return { ok: true, name: from, moved: 0 };
  const all = loadTemplates();
  const inFolder = all.filter(t => _folderOf(t, '기타') === from);
  if (inFolder.some(t => t && t._scope === 'shared')) {
    return { ok: false, reason: `'${from}' 에는 공용 템플릿이 들어 있어 이름을 바꿀 수 없습니다(공용은 읽기전용).` };
  }
  if (inFolder.length) {
    saveTemplates(all.map(t => (_folderOf(t, '기타') === from ? Object.assign({}, t, { folder: c.name }) : t)));
  }
  const reg = loadFolderRegistry().filter(f => f !== from);
  saveFolderRegistry([...reg, c.name]);
  return { ok: true, name: c.name, moved: inFolder.length };
}

function deleteTemplateFolder(name) {
  const n = inUse => `'${name}' 에 템플릿 ${inUse}개가 들어 있어 지울 수 없습니다 — 먼저 옮기거나 지워 주세요.`;
  const cnt = loadTemplates().filter(t => _folderOf(t, '기타') === name).length;
  if (cnt > 0) return { ok: false, reason: n(cnt) };
  saveFolderRegistry(loadFolderRegistry().filter(f => f !== name));
  return { ok: true };
}

// canvas HTML 로드 (파일 or localStorage fallback)
/* OTHER-SINKS-01 — 템플릿 글(사용자 폴더·공유 풀 · 남이 만든 HTML)은 «여기 한 곳»에서 정리기를 지난다:
   섹션·블럭·컴포넌트 넣기 · 가리키기 API · 곁창 미리보기가 다 이 글을 쓴다. 거부 = null(부른 쪽의 «불러오기 실패» 알림 길) */
let _tplRefusedId = null;   // 마지막 거부 템플릿 id — 부른 쪽이 «불러오기 실패» 알림을 겹쳐 내지 않게 · 가리키기 API 가 거부를 빈 목록과 가르게(리뷰 7회차 O7-5)
async function _loadCanvas(id) {
  _tplRefusedId = null;
  const raw = await _loadCanvasRaw(id);
  if (raw == null || raw === '') return raw;
  try { return window.sanitizeCanvasHtml(raw); }
  catch (e) { console.warn('[template] 정리 실패 — 안 넣음', id, e); _tplRefusedId = id; window.showToast?.('⚠️ 템플릿을 안전하게 읽지 못해 넣지 않았습니다'); return null; }
}
async function _loadCanvasRaw(id) {
  if (window.electronAPI?.loadTemplateCanvas) {
    try {
      return await window.electronAPI.loadTemplateCanvas(id);
    } catch (e) {
      console.warn('[template] canvas 파일 로드 실패:', id, e);
      return null;
    }
  }
  const full = _lsFullCache.find(t => t.id === id);
  if (!full) console.warn('[template] canvas 캐시 미발견:', id);
  return full ? full.canvas : null;
}

/* 저장이 «격리 폴더»로 갔으면 그 순간에 말한다.
   ★안내문(README)은 «사후 구제»다 — 「사라졌다」고 겪은 사람은 그 파일을 영영 안 본다.
     그래서 사전 고지가 본론이다. 장치가 있어도 «닿는 길»이 없으면 없는 것이다.
   ⛔저장을 «막지» 않는다 — 저장이 끝난 뒤에만 부르고, 여기서 무슨 일이 나도 삼킨다.
     막으면 사용자는 방금 만든 작업을 잃는다. 우리가 할 일은 «알리»는 것뿐이다.
   ⛔showToast 단독으로 쓴다. 뒤에 네이티브 alert 폴백을 «붙이지 마라» — showToast 는 return 이 없어
     undefined 를 주고, 그러면 ?? 가 통과해 토스트+네이티브 alert 이 «둘 다» 뜨며 렌더러가 얼어붙는다. */
async function _noticeIfIsolatedRoot() {
  try {
    const st = await window.electronAPI?.getTemplateRootState?.();
    if (!st || st.account) return false;   // 정상 계정 뿌리 — 할 말 없다
    window.showToast?.(st.landed === 'unresolved'
      ? '⚠️ 로그인 정보를 읽지 못해 임시 공간에 저장됐습니다. 로그인한 뒤 다시 저장해 주세요.'
      : '⚠️ 로그인하지 않아 임시 공간에 저장됐습니다. 로그인한 뒤 다시 저장해 주세요.');
    return true;
  } catch (_) { return false; }   // 고지가 실패해도 저장은 이미 끝났다
}

/* ══ 템플릿 클론 «세척» — 이 파일의 유일한 문 ═══════════════════════════════
   ★왜 «한 곳»인가
     여긴 cloneNode(true) 가 셋이다(섹션 저장·덮어쓰기·블록 저장). 2026-09-09 까지 셋이
     각자 «손으로 열거»했고, 그 열거에서 .bn2-line-selected / .grd-line-selected 가 둘 다
     빠져 있었다 — 줄을 선택한 채 저장하면 마커가 템플릿 HTML 에 박히고, 다시 꺼내 넣으면
     «유령 선택바»가 실제로 그려졌다(CSS 스코프가 #canvas 안이라 캔버스에 들어가는 순간 산다).
     ⛔같은 걸 세 번 적으면 «네 번째 문»이 생기는 날 조용히 샌다. 그래서 문을 하나로 모은다.

   ★serializeCleanRoot 가 아니라 serializeCleanSelf 를 부른다
     Root 판은 querySelectorAll 만 써서 «root 자신»을 구조적으로 못 본다. 캔버스를 씻을 땐
     캔버스가 마커를 달 일이 없어 안 드러났지만, 여기 root 는 «섹션 1개»·«블록 1개»다.
     그 블록은 .editing(js/block-drag.js:182) 이나 .img-editing(js/image-handling.js:62) 을
     달고 있을 수 있고, 그대로 굳으면 템플릿 HTML 의 «맨 바깥»에 마커가 박힌다.

   ⛔여기서 UI 상태 클래스를 손으로 열거하지 마라 — 목록은 js/io/section-serialize.js 한 곳이다.
     ★명부·검사: tests/_export-channels.js + tests/unit/export-channel-roster.test.mjs (U6). */
function _cleanTemplateClone(clone) {
  if (!clone) return clone;
  /* ★위임이 «허공을 가리키는» 경우를 소리 없이 지나치지 않는다 — 플레인 스크립트라
     index.html:993 에서 항상 먼저 로드되지만, 안 실렸으면 마커가 통째로 새는 것이라
     조용한 통과보다 콘솔에 남는 편이 낫다. */
  const wash = window.serializeCleanSelf || window.serializeCleanRoot;
  if (!wash) { console.warn('[template] serializeCleanSelf 없음 — 선택 마커가 템플릿에 실린다'); return clone; }
  wash(clone);
  return clone;
}

async function saveAsTemplate(el, name, folder, category, tags, type = 'section') {
  const clone = _cleanTemplateClone(el.cloneNode(true));
  /* ★순서가 중요하다 — «먼저 지우고 그다음 심는다».
     안 그러면 「삽입됐던 것을 다시 저장」할 때 남의 템플릿 경로가 눌어붙는다.
     (삽입 시 strip 하지만, 캔버스를 거쳐 온 것에 옛 값이 남아 있을 수 있다) */
  _tplStripPath(clone);
  _tplStampPath(clone);
  _tplStripLinks(clone);   // ★클론에만 — 캔버스의 원본 섹션은 링크를 그대로 쥔다

  const id  = _mkTplId('tpl_');     /* ★id 만들기의 ★«한 자리» — ⛔여기 ★식을 ★다시 적지 ★마라(C) */
  const html = clone.outerHTML;
  const tagsArr = Array.isArray(tags) ? tags : [];

  if (window.electronAPI?.saveTemplateCanvas) {
    await window.electronAPI.saveTemplateCanvas(id, html);
  } else {
    _lsFullCache.unshift({ id, name, folder: folder || '기타', category, tags: tagsArr, createdAt: new Date().toISOString(), thumbnail: null, type: type || 'section', canvas: html });
  }

  const templates = loadTemplates();
  templates.unshift({ id, name, folder: folder || '기타', category, tags: tagsArr, createdAt: new Date().toISOString(), thumbnail: null, type: type || 'section' });
  saveTemplates(templates);
  renderTemplatePanel();
  await _noticeIfIsolatedRoot();   // ★저장이 «끝난 뒤»에만 — 알리기만 하고 막지 않는다
}

/* 공용 템플릿인가 — 「막는 이유」가 셋 다 같아서 한 곳에서 판정한다. */
function _isSharedTemplate(id) {
  const t = loadTemplates().find(x => x.id === id);
  return { shared: !!(t && t._scope === 'shared'), name: (t && t.name) || '이 템플릿' };
}

async function deleteTemplate(id) {
  /* ⛔공용을 지우면 이 계정 하나가 아니라 ★모든 계정의 것이 같이 사라진다. 되돌릴 수도 없다. */
  const g = _isSharedTemplate(id);
  if (g.shared) {
    window.showToast?.(`🔒 '${g.name}' 은(는) 모든 계정이 함께 쓰는 공용 템플릿이라 지울 수 없습니다.`);
    return;
  }
  if (window.electronAPI?.deleteTemplateCanvas) {
    await window.electronAPI.deleteTemplateCanvas(id);
  } else {
    _lsFullCache = _lsFullCache.filter(t => t.id !== id);
  }
  saveTemplates(loadTemplates().filter(t => t.id !== id));
  renderTemplatePanel();
}

/* ★E81(integ14 · 2026-10-04 · 지디 ㉯) — 블럭·서브섹션 템플릿을 넣은 «그 섹션 하나»에 페이지 padX 를 다시 건다.
   까닭: 템플릿은 «뜬 문서»의 padX 로 박힌 전폭 인라인 값(margin −48 · width calc(100%+96px))을 그대로 들고 들어온다.
     섹션 갈래는 아래 :603 applyPageSettings() 가 «문서 전체»를 다시 걸지만, 블럭·서브섹션 갈래는 안 걸고 return 했다
     → 낡은 값이 그 pushHistory 표본·저장 파일에 남았다(실측: $S/reports/E81-MEASURE.md · 등급 «저장에 남는 꼴 어긋남»).
   ★«넣은 섹션만» — 사용자 행동이 «이 섹션에 넣기»라 범위를 최소로(문서 전체 :603 꼴이 아니다).
   ★부품은 «이미 있는 것»만 부른다 — 새 벌 0: applyPadXToSection(prop-page.js · applyPagePadX 가 섹션마다 부르는 그것) ·
     실효 padX = ★★window.sectionPadX(inner) (drag-utils.js — ★row padX ?? ★section override ?? ★문서 padX).
     ⚰️★★★2026-10-10 — ★옛 주석은 ★window.effectiveSectionPadX (inner) 였고 ★이렇게 ★적혀 있었다:
       ★★★⚠️괄호를 ★한 칸 ★띄웠다 — ⛔소비자 ★전수 grep(★이름＋여는 괄호)에 ★안 걸리게.
         ★까닭(★지디 2026-10-10 실측): ★안 띄우면 ★★이 ★비석이 ★★여섯째 호출로 ★세어진다
         ⇒ ★★그리고 ★★읽는 사람이 ★★«여기가 ★아직 ★effective 를 ★부른다»로 ★거꾸로 ★읽는다
         ⇒ ★★★«기록을 ★남기는 ★행위»가 ★★«그 기록을 ★재는 ★자»를 ★망친다 — ★비석은 ★★계측기의 ★입력이다
       「★section-inner 를 넘기면 ★parent 가 .section-block 이라 ★★프레임·행 갈래를 ★안 타고 그 inner 의 값을 돌려준다」
     ★★★그 가정은 ★★★«최상위 섹션에서만» ★참이다 (★지디 2026-10-10 — ⛔지우지 말고 ★조건을 붙여라)
       ★까닭: ★그 함수는 ★`parent.closest('.frame-block')` 로 ★찾고 ★★`closest` 는 ★★★위로 ★걷는다
       ⇒ ★★«서브섹션 길»이면 ★조상 사슬에 ★프레임이 ★있어 ★★★그 갈래를 ★★탄다
       ⇒ ★★★그래서 ★여기는 ★★`sectionPadX`(★★조회 ★전용)를 ★부른다 — ★그 가정이 ★안 서는 ★자리이므로.
     ★★★2026-10-10 ② (현빈 1009t3-②) ★전에는 ★그 갈래가 ★«둥근 프레임»에서만 ★터져 ★★조용했다
       ⇒ ★★②가 ★기본을 ★자름으로 ★뒤집자 ★★모든 프레임에서 ★터져 ★★서브섹션만 ★padX ★0 을 받았다
       ⇒ ★실측(T2): ★섹션 길 100% vs ★서브섹션 길 calc(100% + 96px) · ★cw ★820 vs ★916 (★차 96 = 2×48)
     ⇒ ★★★이 자리가 ★묻는 것은 ★★«이 섹션의 ★패딩이 ★얼마냐»(조회)다 — ⛔«뚫을 수 ★있나»가 ★아니다
       ★그래서 ★두 물음을 ★갈라 ★★sectionPadX 를 ★부른다(★drag-utils.js ★그 머리말에 ★까닭이 있다).
     ⛔다시 ★effectiveSectionPadX 로 ★되돌리지 ★마라 — ★★T2·T5 가 ★빨개진다.
   ⛔applyPadXToSection 은 section-inner «직속» 에셋만 덮는다 — 행 안 에셋은 안 덮인다 → E92(별건 · integ16).
   ⛔pushHistory «앞»에서 부른다 — 뒤에 부르면 표본·저장에 낡은 값이 남는다(시험 T5 · T13). */
function _tplReapplyPagePad(sec) {
  const inner = sec && (sec.querySelector('.section-inner') || null);
  if (!inner || typeof window.applyPadXToSection !== 'function' || typeof window.sectionPadX !== 'function') return;
  window.applyPadXToSection(inner, window.sectionPadX(inner));
}

/* ★넣은 나무를 «묶는» 한 곳 (2026-10-06 lane-drag · R7 · R7b · ② · block 갈래 — section 갈래와 block 갈래가 같이 쓴다).
   ⑴ 정본 명부(js/block-bind-kinds.js) 종류 → bindBlock (+ 그리드·QA 는 다시 그리기 — 스냅샷과 CSS 가 어긋나지 않게)
   ⑵ .frame-block 전부 → bindFrameDropZone (프레임은 bindBlock 이 아니다)
   ⑶ 제 바인더 셋(그라데이션 · 스티커 · 어노테이션) → 제 바인더(묶기만 · 다시 그리기 안 함)
      단 스티커는 다시 그린다 — 그림 안의 id(코인 gradient·clipPath · 글로우 필터)를 제 블럭 id 에서 짓는데,
      넣을 때 id 를 다시 지어 url(#…) 참조가 끊긴다(원본이 문서에 없으면 그림이 안 보인다). 로드의 rebindAll 과 같은 길.
   root 자신도 포함한다(block 갈래는 넣는 것이 블록·프레임 하나다). */
function _bindInsertedTree(root) {
  const each = (sel) => [...(root.matches?.(sel) ? [root] : []), ...root.querySelectorAll(sel)];
  each(BLOCK_BIND_SEL).forEach(b => { window.bindBlock?.(b); });
  /* ★CLONE-RERENDER-01 — 다시 그리기는 한 벌(js/io/save-load.js RERENDER_KINDS · window.rerenderTree)로 한다.
     예전엔 여기서 grid · qa · sticker 만 그렸다 → radial · zoom · modal · chat · canvas · banner02 · step · comparison 이
     넣은 템플릿에서 죽었다(실측 핀 002d9725). ⛔창구가 없으면 던진다 · ⛔render 줄을 여기 따로 적지 마라(두 번 그려진다). */
  if (typeof window.rerenderTree !== 'function') throw new Error('[CLONE-RERENDER-01] window.rerenderTree 가 없다 — js/io/save-load.js 가 안 실렸다');
  window.rerenderTree(root);
  each('.frame-block').forEach(ss => window.bindFrameDropZone?.(ss));
  each('.gradient-block').forEach(b => window.bindGradientSelect?.(b));
  each('.sticker-block').forEach(b => window.bindStickerSelect?.(b));
  each('.annotation-block').forEach(b => window.bindAnnotationSelect?.(b));
}

/* ★★★`opts.replace` — ★★«선택한 섹션을 ★그 템플릿으로 ★교체»(★b2 · ★현빈 원문).
 *   ★★기존 호출처 ★★★넷은 ★★한 글자도 ★안 바뀐다 — ★★★선택 인자다(★`:1227` 서명 규약을 ★안 깬다).
 *     ★★자리를 ★★이름으로 ★적는다(⛔수만 ★적으면 ★★다음 사람이 ★★어디를 ★찾을지 ★모른다):
 *       ★`template-browser.js:688` · ★`:1249` · ★`template-system.js:815` · ★`:1268`
 *     ⚠️★첫 판에 ★★「다섯」이라 ★적었다 — ★★★지디가 ★게이트에서 ★잡았다(261011).
 *       ★★참값은 ★넷이고 ★★내가 ★쪽지엔 ★「네 자리」로 ★맞게 ★적었는데 ★★주석만 ★틀렸다.
 *       ⇒ ★★★주석의 ★수는 ★★다음 사람의 ★«전수 명부»가 된다 — ★「다섯」을 ★믿으면 ★★없는 ★하나를 ★찾아 ★헤맨다.
 *   ⛔새 함수를 ★만들지 ★않았다: ★★그 규약이 ★★「★내부 호출처가 ★여럿이다」라고 ★적혀 ★있다. */
/* LEGACY-TPL-REOPEN-LEAVES-EMPTY-ROWS-01 ㉯ — 옛 공용 템플릿 11개(templates/canvas)에 저장 HTML 째 박힌 «죽은» 열 추가 단추
   (만드는 코드는 c8aff4a06 col 제거 때 사라짐)를 넣는 순간 걷는다. 템플릿 원본은 안 고친다(지디). 단추 없는 템플릿은 문자열 그대로. */
function _tplStripDeadColAdd(html) {
  if (typeof html !== 'string' || !html.includes('row-col-add-btn')) return html;
  const t = document.createElement('template');
  t.innerHTML = html;
  t.content.querySelectorAll('.row-col-add-btn').forEach(b => b.remove());
  return t.innerHTML;
}

async function insertTemplate(tpl, opts = {}) {
  const canvas = _tplStripDeadColAdd(await _loadCanvas(tpl.id));
  if (!canvas) {
    if (_tplRefusedId !== tpl.id) window.showToast?.('❌ 템플릿 불러오기 실패: 파일이 없거나 손상됐습니다.');   // 거부는 _loadCanvas 가 이미 한 줄 말함
    return;
  }
  // 실패를 «말할» 때 어느 템플릿인지 알려야 다음 행동이 된다(카드가 여러 장이다)
  const tplName = tpl.name || '이름 없는 템플릿';

  // block 타입: 선택된 섹션의 col에 삽입
  if (tpl.type === 'block') {
    const sec = window.getSelectedSection?.() || document.querySelector('.section-block');
    if (!sec) { window.showToast?.('섹션을 먼저 선택하세요'); return; }

    const wrapper = document.createElement('div');
    wrapper.innerHTML = canvas;
    let blockEl = wrapper.firstElementChild;
    if (!blockEl) {
      window.showToast?.(`❌ '${tplName}' 템플릿이 비었거나 손상됐습니다.`);
      return;
    }
    _tplStripPath(blockEl);   // ★템플릿 안에서만 쓰는 이름표 — 캔버스로 들고 들어가지 않는다
    _tplStripLinks(blockEl);  // ★스크래치 링크 토큰도 — DOM 에 붙이기 «전»

    /* ★옛 블록 템플릿(글만 담김 · fbfdc1ddf 전 저장분) — 캔버스 글은 언제나 글 프레임 안이다(js/io/save-load.js 열 때 옮김과 같은 래퍼 꼴).
       감싸지 않으면 반전·회전 키만 남고 화면은 안 돌았다(9391 실측). 키를 래퍼로 올리고 그리기만 한다(keepKey). */
    if (blockEl.classList.contains('text-block')) {
      const tb = blockEl, unit = document.createElement('div');
      unit.className = 'frame-block';
      unit.id = 'ss_tpl';   // 아래 새 id 매기기가 접두어 ss 로 바꾼다
      unit.dataset.textFrame = 'true';
      unit.dataset.bg = 'transparent';
      unit.style.cssText = 'background:transparent;width:100%;box-sizing:border-box;';
      ['flipH', 'flipV', 'rotation'].forEach((k) => { if (tb.dataset[k] != null) unit.dataset[k] = tb.dataset[k]; });
      unit.appendChild(tb);
      window.writeRotation?.(unit, unit.dataset.rotation, { key: 'rotation', keepKey: true });
      blockEl = unit;   // 아래(새 id · 묶기)는 래퍼째
    }

    // row로 감싸서 insertAfterSelected로 삽입 (섹션 패딩/레이아웃 정상 적용)
    const row = document.createElement('div');
    row.className = 'row';
    row.id = 'row_' + Math.random().toString(36).slice(2, 8);
    row.dataset.layout = 'stack';
    row.appendChild(blockEl);

    /* ★(2026-10-06 lane-drag · 태양/지디 승인) 새 id — 넣는 블록과 안의 [id] 전부(section 갈래와 같은 규칙: 접두어 + genId).
       base 실앱 ㉠: 원본이 문서에 있으면 같은 id 가 둘(글자 1 · 프레임 안까지 5). */
    const _gid = (prefix) => (typeof window.genId === 'function' ? window.genId(prefix) : prefix + '_' + Math.random().toString(36).slice(2, 9));
    [blockEl, ...blockEl.querySelectorAll('[id]')].forEach(el => { if (el.id) el.id = _gid(el.id.split('_')[0] || 'el'); });

    window.insertAfterSelected?.(sec, row);
    /* ★rebindAll 비경유 문(2026-09-05 개명) — «옛 빌드가 저장한 블록 템플릿»이 여기로 들어온다.
       ⛔이 자리는 설계 문서의 문 목록(subsection:182 / section:277)에 «없었다» — 구현 중 발견.
       승격을 안 하면 bindBlock 안전망이 뒤늦게 잡아 warn 을 남긴다(= 문을 놓쳤다는 신호). */
    window.migrateGridIdentity?.(blockEl);
    /* ★(2026-10-06) 옛 판은 blockEl «하나»에 bindBlock — 프레임이면 틀린 바인더 · 안 블록·프레임은 안 묶였다(base 실앱: 클릭하면 섹션만). */
    _bindInsertedTree(blockEl);
    window.buildLayerPanel?.();
    _tplReapplyPagePad(sec);   // ★E81 — push «앞»
    window.pushHistory?.();
    window.scheduleAutoSave?.();
    window.showToast?.('블록 템플릿 삽입됨');
    return;
  }

  // subsection 타입: 선택된 섹션 안에 삽입
  if (tpl.type === 'subsection') {
    const targetSec = window.getSelectedSection?.();
    if (!targetSec) {
      /* ★`?? alert(...)` 를 «뺐다» (2026-09-07 툴매니저가 실물로 잡음)
       *   showToast(js/drag-utils.js:192)는 «return 이 없어» 항상 undefined 를 돌려준다.
       *   ⇒ `??` 가 «언제나» 통과해 토스트 + 네이티브 alert 이 «둘 다» 뜬다.
       *   ⇒ 그리고 그 alert 이 렌더러를 «막는다» — 사용자는 모달을 눌러 없앨 때까지
       *     아무것도 못 한다. 실물 포착: CDP 로 {"type":"alert","message":"섹션을 먼저 선택하세요"}.
       *   ⛔fallback 이 필요해 보이면 `??` 가 아니라 «존재 여부»로 갈라라 — 반환값으로 갈리면 안 된다.
       *     여기서는 showToast 가 항상 로드되므로(index.html 이 drag-utils.js 를 무조건 싣는다)
       *     옵셔널 호출 하나로 충분하다. */
      window.showToast?.('섹션을 먼저 선택하세요');
      return;
    }
    const tmp = document.createElement('div');
    tmp.innerHTML = canvas;
    const ss = tmp.firstElementChild;
    if (!ss) {
      window.showToast?.(`❌ '${tplName}' 템플릿이 비었거나 손상됐습니다.`);
      return;
    }
    if (!ss.classList.contains('frame-block')) {
      window.showToast?.(`❌ '${tplName}' 은(는) 컴포넌트 템플릿이 아닙니다. 템플릿을 열어 다시 저장해 주세요.`);
      return;
    }

    _tplStripPath(ss);        // ★템플릿 전용 이름표 제거(형제 셋 공통)
    _tplStripLinks(ss);       // ★스크래치 링크 토큰 제거 — DOM 에 붙이기 «전»
    // ID 재생성 (중복 방지)
    ss.id = 'ss_' + Math.random().toString(36).slice(2, 9);
    ss._subSecBound = false;
    /* ★E104(2026-10-05) — 안쪽 [id] 도 «전부» 새로 준다(붙여넣기 editor.js _bindPastedEl 과 같은 규칙: 접두어_임의 7자).
     *   전엔 바깥 ss.id 만 바꿔 안쪽 글자 프레임·글자 블럭 id 가 템플릿을 뜬 «원본과 같았다»(실측: 원본이 문서에 있으면 중복 2). */
    const _zl = window.OverlayFloat?.holdLayerAnchors?.(ss);   // 371 리뷰 r2 N2 — 닻 id 옛→새
    ss.querySelectorAll('[id]').forEach(el => {
      el.id = `${el.id.split('_')[0] || 'el'}_${Math.random().toString(36).slice(2, 9)}`;
    });
    _zl?.();

    /* frame-block은 row 안에 있어야 함 — ★E104: row > 프레임(«col» 없이).
     *   옛 꼴 row > col > 프레임은 넣은 프레임이 «클릭해도 안 골라졌다»(실측 변이 v3: col 만 풀면 프레임·안 글자 클릭이 원본과 같아짐 ·
     *   안쪽 id 재발급(v1)·안쪽 프레임 바인딩(v2)만으로는 안 됨). 열기 마이그레이션(save-load migrateColsFromDOM)이 어차피
     *   row[stack] > col 을 풀어 같은 꼴로 만든다 — 넣는 순간부터 그 꼴로 둔다. */
    const row = document.createElement('div');
    row.className = 'row';
    row.id = 'row_' + Math.random().toString(36).slice(2, 9);
    row.dataset.layout = 'stack';
    row.appendChild(ss);

    // 선택된 섹션의 콘텐츠 영역(section-inner 또는 직접)에 append
    const inner = targetSec.querySelector('.section-inner') || targetSec;
    inner.appendChild(row);

    // 이벤트 재바인딩
    window.bindFrameDropZone?.(ss);
    ss.querySelectorAll('.frame-block').forEach((f) => { f._subSecBound = false; window.bindFrameDropZone?.(f); });   // 0.9.16 B 36 — 안쪽 프레임(새 그리드 칸 등)도 끌어놓기 바인딩(열기 save-load rebind · 그리드 붙이기와 같은 꼴) · 없으면 다시 넣은 그리드 칸끼리 글 끌기가 안 옮겨짐
    // 내부 블록 이벤트 핸들러 재등록 (Section 삽입과 동일 수준)
    // ★rebindAll 비경유 문 — 승격을 직접 한다(2026-09-05 개명).
    window.migrateGridIdentity?.(ss);
    ss.querySelectorAll('.text-block, .asset-block, .gap-block, .icon-circle-block, .icon-block, .table-block, .label-group-block, .graph-block, .divider-block, .bridge-block, .grid-block, .infocard-block, .innercard-block, .modal-block, .icon-text-block, .shape-block, .joker-block, .qa-block, .coupon-block, .cert-block, .slide-block, .quote-block, .radial-block').forEach(b => { // bind-list:FRAME_TEMPLATE
      window.bindBlock?.(b);
      if (b.classList.contains('qa-block')) window.renderQABlock?.(b);
    });
    ss.querySelectorAll('.group-block').forEach(g => window.bindGroupDrag?.(g));
    if (ss.dataset.bg) ss.style.backgroundColor = ss.dataset.bg;
    if (ss.dataset.bgImg && !ss.style.backgroundImage) {
      ss.style.backgroundImage = `url(${ss.dataset.bgImg})`;
      ss.style.backgroundSize = 'cover';
      ss.style.backgroundPosition = ss.dataset.bgPos || 'center';
    }
    { const _c4 = window.cornerRadii?.readCorners(ss.dataset, 'radius', ss.dataset.radius);   // 모서리 따로(7-3 · 리뷰 ❶) — 켰으면 네 값 · 아니면 옛 한 값
      if (_c4) ss.style.borderRadius = window.cornerRadii.cornersCss(_c4); else if (ss.dataset.radius) ss.style.borderRadius = ss.dataset.radius + 'px'; }
    const bw = parseInt(ss.dataset.borderWidth) || 0;
    if (bw > 0) ss.style.border = `${bw}px ${ss.dataset.borderStyle || 'solid'} ${ss.dataset.borderColor || '#888'}`;
    { const _sw = bw > 0 ? window.__strokeSideWidthsCss?.(ss.dataset, bw) : ''; if (_sw) ss.style.borderWidth = _sw; }   // 표준 Stroke 4-2 면별 굵기(키 있을 때만 · 없으면 옛 바이트)

    _tplReapplyPagePad(targetSec);   // ★E81 — push «앞»
    window.pushHistory?.();
    window.buildLayerPanel?.();
    window.scheduleAutoSave?.();
    return;
  }

  // 기존 section 타입 삽입 로직
  const tmp = document.createElement('div');
  tmp.innerHTML = canvas;
  const sec = tmp.firstElementChild;
  if (!sec) {
    window.showToast?.(`❌ '${tplName}' 템플릿이 비었거나 손상됐습니다.`);
    return;
  }
  if (!sec.classList.contains('section-block')) {
    window.showToast?.(`❌ '${tplName}' 은(는) 섹션 템플릿이 아닙니다. 템플릿을 열어 다시 저장해 주세요.`);
    return;
  }

  // 모든 ID 재생성 (동일 템플릿 2회 삽입 시 중복 ID 방지)
  // ★자체 생성기를 두지 마라 — actorId 조각이 빠져 협업에서 출처를 못 가린다. 전역을 쓴다.
  const genId = (prefix) => (typeof window.genId === 'function'
    ? window.genId(prefix)
    : prefix + '_' + Math.random().toString(36).slice(2, 9));
  _tplStripPath(sec);         // ★템플릿 전용 이름표 제거(형제 셋 공통)
  _tplStripLinks(sec);        // ★스크래치 링크 토큰 제거 — anchorSec.after/appendChild «전»(이미 등록된 템플릿의 토큰도 여기서 막힌다)
  sec.id = genId('sec');
  const _zl = window.OverlayFloat?.holdLayerAnchors?.(sec);   // 371 리뷰 r2 N2 — 닻 id 옛→새
  sec.querySelectorAll('[id]').forEach(el => {
    const prefix = el.id.split('_')[0] || 'el';
    el.id = genId(prefix);
  });
  _zl?.();

  // 섹션 번호 갱신
  const secList = canvasEl.querySelectorAll('.section-block');
  const newIdx  = secList.length + 1;
  sec.dataset.section = newIdx;
  // 섹션 이름을 템플릿 이름으로 설정
  sec.dataset.name = tpl.name;
  // 템플릿 태그를 섹션에 스탬프 (data-tags로 직렬화 → 저장/로드 왕복 보존, 칩 렌더 소스)
  if (Array.isArray(tpl.tags) && tpl.tags.length) sec.dataset.tags = tpl.tags.join(',');
  const labelEl = sec.querySelector('.section-label');
  if (labelEl) {
    labelEl.textContent = tpl.name;
    if (!labelEl.closest('.section-hitzone')) {
      const hz = document.createElement('div');
      hz.className = 'section-hitzone';
      labelEl.parentElement.insertBefore(hz, labelEl);
      hz.appendChild(labelEl);
    }
  }

  // 선택 상태 초기화
  sec.classList.remove('selected');

  // 프리뷰에서 적용된 인라인 스타일 제거 (scale, position, pointer-events 등)
  sec.style.transform     = '';
  sec.style.transformOrigin = '';
  sec.style.position      = '';
  sec.style.left          = '';
  sec.style.pointerEvents = '';
  sec.style.userSelect    = '';

  // 삽입 위치 결정: 선택된 섹션/프레임/블럭이 있으면 해당 섹션 바로 아래에 삽입, 없으면 맨 밑
  const anchorSec = window.getSelectedSection?.();
  if (anchorSec && anchorSec.parentElement === canvasEl) {
    /* ★★★b2 — ★«교체»는 ★★`replaceWith` ★한 걸음이다.
       ⛔`after` ＋ `remove` ★두 걸음으로 ★나누지 ★마라 — ★★중간 상태가 ★히스토리에 ★샌다(t4quote).
       ★★섹션 ★번호는 ★★아래 ★재번호 루프가 ★★자리로 ★다시 ★매긴다 ⇒ ★★여기서 ★물려받지 ★않는다
         (★t4quote 는 ★«물려받아라»라 ★적었는데 ★★그 결함은 ★★★이미 ★처리돼 ★있다 — ★실측). */
    /* ════════════════════════════════════════════════════════════════════
       ★★★C1 — ★★«잠긴 섹션»은 ★★교체하지 ★않는다 (★0.9.7 차단 ② · ★지디 판정)

       ★★★왜 ★여기 ★한 자리인가 — ★★★내가 ★셌다(★주석을 ★걷고 · `js/panels/*.js` ★전수):
         ★★«섹션을 ★★통째로 ★지우거나 ★덮는» 길 = ★★★1곳 — ★★바로 ★아래 ★`replaceWith` ★그것.
         (★★같은 파일의 ★`.remove()` 들은 ★★`.section-tags` 같은 ★★«자식»이다 — ★섹션이 ★아니다)
       ⇒ ★★★그러니 ★가드 ★한 자리가 ★★전수를 ★덮는다. ⛔둘째 명부가 ★생기지 ★않는다.

       ★★★왜 ★★이 지점인가(★`anchorSec` ★바로 ★뒤) — ★★★이것도 ★쟀다:
         ★`insertTemplate` ★머리부터 ★여기까지 ★★«살아 있는 ★캔버스»를 ★바꾸는 자리 = ★★0.
         ★그 사이의 ★`innerHTML`·`appendChild` 는 ★★전부 ★★떼어 둔(detached) ★`wrapper`·`tmp`·`row` 것이고,
         ★`pushHistory` ★둘은 ★★블럭·서브섹션 ★가지에 ★있어 ★★그 가지는 ★★먼저 ★return 한다.
       ⇒ ★★★그래서 ★여기서 ★return 하면 ★★★흔적이 ★남지 ★않는다(★`sec` 은 ★아직 ★안 붙었다).

       ★★★그리고 ★★«이어 불러라» — ★★`window.isSectionProtected` 를 ★쓴다. ⛔다시 ★짜지 ★않는다.
         ★정의 = ★`js/section-protection.js` · ★선례 = ★`js/editor.js` ★3곳의 ★`|| (() => false)` 꼴.
       ★★그리고 ★★★조용히 ★거절하지 ★않는다 — ★★«왜 ★안 되나»를 ★말한다.
         ★★까닭(★지디): ★★«복구는 ★사용자가 ★알아챈 ★뒤에만 ★쓸 수 ★있다» ⇒ ★★알림이 ★없으면
         ★★★`⌘Z` 가 ★있어도 ★위안이 ★안 된다. ★★실측: ★★알림 ★★`[]` 였다.

       ⛔⛔★★★그런데 ★★문구에 ★★«어디서 ★푸나»를 ★★★적지 ★않는다. ★★까닭을 ★쟀다:
         ⒜ ★낱말 — ★★「자물쇠」는 ★제품에 ★★2건뿐(★하나는 ★★내 ★첫 판이었다)이고
            ★★「보호」는 ★★≥102건이다 ⇒ ★★★제품 용어는 ★★«보호»다(★출처= ★내가 ★`git grep -c` 로 ★셌다).
            ★꼴도 ★맞춘다 — ★`section-protection.js:144` 가 ★★「🔒 보호된 섹션 …」이다.
         ⒝ ★★★그리고 ★★★«그 입구가 ★★보이지 ★않는 판이 ★있다» — ★★★이 레포가 ★제 입으로 ★적어 뒀다:
            ★`js/section-protection.js` 의 ★머리말 — ★★«작업 중에 ★만든 섹션»은 ★보호를 ★켜도
            ★★표시가 ★하나도 ★안 떴다(★실측) · ★★보호를 ★끄는 ★UI 는 ★★그 단추 ★하나뿐이다.
            ★그리고 ★`js/io/save-load.js` 는 ★더 세게 적었다 — ★★«보호를 ★끌 방법이 ★없다»는 ★판이 ★있다.
         ⇒ ★★★그러니 ★★입구를 ★가리키면 ★★★«없는 것»을 ★가리키게 ★된다.
           ★★★그건 ★★«알림이 ★없는 것»보다 ★★나쁘다 — ★★사용자가 ★찾다가 ★못 찾는다.
         ⇒ ★★★그래서 ★★★«왜 ★안 되나»까지만 ★말하고 ★★«어떻게 ★푸나»는 ★★말하지 ★않는다.
       ⚠️★★같은 꼴이 ★★이 레포에 ★★★이미 ★★둘 ★더 ★있다(★내가 ★셌다 · ★`git grep` ·
         ★`js/editor.js` 의 ★★삭제 차단 ★토스트 ★★두 자리) — ★★★범위 ★밖이라 ★★안 고쳤고 ★★명부로 ★올렸다.
         ⇒ ★★그리고 ★★그 둘을 ★가리키는 ★주석의 ★★줄번호가 ★★★썩었다(★`:3085` · ★★세 파일이 ★그 수를 ★인용한다)
           ⇒ ★★★그래서 ★★여기엔 ★★줄번호를 ★★안 적는다. ★★«파일 ＋ ★무엇»만 ★적는다.
       ★잠그는 자 = ★`tests/dom/tpl-protect-replace.dom.spec.js` ★L1(주) · ★★L2(★음성대조 — ★b2⒜ 가 ★산다)
       ════════════════════════════════════════════════════════════════════ */
    const _isProtected = window.isSectionProtected || (() => false);
    if (opts && opts.replace && _isProtected(anchorSec)) {
      window.alert('🔒 보호된 섹션은 바꿀 수 없습니다.');
      return;
    }
    if (opts && opts.replace) anchorSec.replaceWith(sec);
    else anchorSec.after(sec);
  } else {
    canvasEl.appendChild(sec);
  }

  // 중간 삽입 시 섹션 번호 재정렬 (data-section만 갱신, 라벨은 템플릿명 유지)
  canvasEl.querySelectorAll('.section-block').forEach((s, i) => {
    s.dataset.section = i + 1;
  });

  // 이벤트 바인딩
  if (sec.dataset.bgImg && !sec.style.backgroundImage) {
    sec.style.backgroundImage = `url(${sec.dataset.bgImg})`;
    sec.style.backgroundSize  = sec.dataset.bgSize || 'cover';
    sec.style.backgroundPosition = 'center';
    sec.style.backgroundRepeat   = 'no-repeat';
  }
  sec.addEventListener('click', e => { e.stopPropagation(); selectSection(sec); });
  bindSectionDelete(sec);
  bindSectionOrder(sec);
  if (window.bindSectionHitzone) window.bindSectionHitzone(sec);
  renderSectionTags(sec);   // 태그 칩 렌더 (bindSectionHitzone 래퍼가 로드 시 재생성하나, 삽입 즉시 표시 보장)
  bindSectionDrag(sec);
  bindSectionDropZone(sec);
  /* OTHER-SINKS-01 — 정리기가 툴바 단추 onclick 속성을 걷는다 ⇒ rebindAll 처럼 다시 건다(📝·🔒) */
  window._ensureMemoButton?.(sec); window._ensureProtectionButton?.(sec); window.bindVariationToolbarBtn?.(sec);   // #324 회귀 — 툴바가 저장·클립보드 글에 안 실리므로 A/B 단추도 여기서 다시 세움(rebindAll·section-merge 와 같은 차례)
  // ★rebindAll 비경유 문 — 승격을 직접 한다(2026-09-05 개명).
  window.migrateGridIdentity?.(sec);
  /* ★R7b(2026-10-05 lane-drag · 지디 ⒜) — 손 명부(15 종 · 도형·스텝·챗·목업·확대 등 14 종 빠짐) 대신 정본 명부(js/block-bind-kinds.js).
     나머지 손 명부 7 곳(2026-10-21 다시 셈 · 정본 1 + 손 7 = 명부 8)은 0.9.7 — 그 사이 tests/unit/block-bind-kinds-lock.test.mjs 가 자리마다 오늘 빠짐을 얼려 둔다. */
  _bindInsertedTree(sec);   // ★section · block 갈래 «한 도우미»(R7 · R7b · ② 를 모은 것 — 아래 정의 머리말)
  sec.querySelectorAll('.group-block').forEach(g => {
    if (!g.querySelector(':scope > .group-block-label')) {
      const lbl = document.createElement('span');
      lbl.className = 'group-block-label';
      lbl.textContent = g.dataset.name || 'Group';
      g.prepend(lbl);
    }
    bindGroupDrag(g);
  });
  applyPageSettings();
  pushHistory();
  buildLayerPanel();
  selectSection(sec, true);
}

function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/**
 * 섹션 태그 칩 렌더 — sec.dataset.tags(쉼표 구분)를 읽어 .section-hitzone 안(섹션 라벨 옆)에
 * .section-tags 칩 그룹을 그린다. 멱등(기존 칩 제거 후 재생성)이라 로드 시 재호출해도 안전.
 * 태그가 없으면 칩을 그리지 않는다. data-tags가 소스이며 칩 DOM은 파생 뷰.
 */
function renderSectionTags(sec) {
  if (!sec || !sec.classList?.contains('section-block')) return;
  const hz = sec.querySelector('.section-hitzone');
  if (!hz) return;                                       // hitzone 없으면 렌더 위치 없음
  // 기존 칩 그룹 제거 (멱등 — 직렬화되어 되살아난 칩/이전 렌더 정리)
  hz.querySelectorAll(':scope > .section-tags').forEach(el => el.remove());
  const tags = (sec.dataset.tags || '').split(',').map(t => t.trim()).filter(Boolean);
  if (!tags.length) return;
  const group = document.createElement('span');
  group.className = 'section-tags';
  group.innerHTML = tags.map(t => `<span class="section-tag-chip">${escHtml(t)}</span>`).join('');
  const label = hz.querySelector(':scope > .section-label');
  if (label && label.nextSibling) hz.insertBefore(group, label.nextSibling);
  else                            hz.appendChild(group);
}

/**
 * bindSectionHitzone(editor.js) 래핑 — 섹션 hitzone 바인딩 직후 태그 칩을 재생성한다.
 * rebindAll(save-load.js)이 로드/undo·redo/협업 수신 때마다 bindSectionHitzone을 호출하므로
 * 이 래퍼 하나로 «로드 왕복 후 칩 복원»이 자동 처리된다. editor.js는 template-system.js보다
 * 나중에 로드되므로(window.bindSectionHitzone 미정의 시점) DOMContentLoaded 이후 설치한다.
 */
function _installSectionTagHook() {
  if (window.__sectionTagHookInstalled) return true;
  const orig = window.bindSectionHitzone;
  if (typeof orig !== 'function') return false;
  window.bindSectionHitzone = function (sec) {
    const r = orig.apply(this, arguments);
    try { renderSectionTags(sec); } catch (_) {}
    return r;
  };
  window.__sectionTagHookInstalled = true;
  return true;
}
if (!_installSectionTagHook()) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', _installSectionTagHook, { once: true });
  } else {
    _installSectionTagHook();
  }
}

const TPL_FOLDER_KEY = 'tpl-folder-state';
let _activeFolderFilter = '전체';
let _activeSearchQuery  = '';

function loadFolderState() {
  try { return JSON.parse(localStorage.getItem(TPL_FOLDER_KEY)) || {}; } catch { return {}; }
}
function saveFolderState(state) {
  localStorage.setItem(TPL_FOLDER_KEY, JSON.stringify(state));
}

async function showTemplatePreview(id) {
  const tpl = loadTemplates().find(t => t.id === id);
  if (!tpl) return;
  const canvas = await _loadCanvas(id);
  if (!canvas) return;

  // 기존 미리보기 제거
  document.querySelectorAll('.tpl-preview-backdrop').forEach(el => el.remove());

  const backdrop = document.createElement('div');
  backdrop.className = 'tpl-preview-backdrop';
  backdrop.innerHTML = `
    <div class="tpl-preview-modal" role="dialog">
      <div class="tpl-preview-header">
        <div class="tpl-preview-header-info">
          <span class="tpl-preview-title">${escHtml(tpl.name)}</span>
          <span class="tpl-preview-cat">${escHtml(tpl.category || '')}</span>
          ${tpl.folder ? `<span class="tpl-preview-folder">${escHtml(tpl.folder)}</span>` : ''}
        </div>
        <button class="tpl-preview-close" title="닫기">
          <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="currentColor" stroke-width="1.8">
            <line x1="1" y1="1" x2="7" y2="7"/><line x1="7" y1="1" x2="1" y2="7"/>
          </svg>
        </button>
      </div>
      <div class="tpl-preview-canvas">${canvas}</div>
      <div class="tpl-preview-footer">
        <button class="tpl-preview-insert-btn" data-tpl-id="${escHtml(tpl.id)}">${tpl.type === 'subsection' ? '+ 컴포넌트 삽입' : tpl.type === 'block' ? '+ 블록 삽입' : '+ 섹션 추가'}</button>
      </div>
    </div>`;

  document.body.appendChild(backdrop);

  // Scale section to fit preview viewport
  const previewCanvas = backdrop.querySelector('.tpl-preview-canvas');
  const section = previewCanvas.querySelector('.section-block') || previewCanvas.querySelector('.frame-block');
  if (section) {
    const CANVAS_WIDTH = 860;
    section.style.width = CANVAS_WIDTH + 'px';
    const sectionH = section.scrollHeight;
    const viewportW = previewCanvas.clientWidth;
    const viewportH = previewCanvas.clientHeight;
    const scale = fitScale(CANVAS_WIDTH, sectionH, viewportW, viewportH);   // [U-26] 공식은 js/fit-scale.js 한 곳
    section.style.transform = `scale(${scale})`;
    section.style.transformOrigin = 'top left';
  }

  backdrop.addEventListener('click', e => {
    if (e.target === backdrop) backdrop.remove();
  });

  backdrop.querySelector('.tpl-preview-close').addEventListener('click', e => {
    e.stopPropagation();
    backdrop.remove();
  });

  backdrop.querySelector('.tpl-preview-insert-btn').addEventListener('click', async e => {
    e.stopPropagation();
    const t = loadTemplates().find(x => x.id === e.currentTarget.dataset.tplId);
    if (t) { backdrop.remove(); await insertTemplate(t); }
  });
}

function startEditTemplate(id) {
  const tpl = loadTemplates().find(t => t.id === id);
  if (!tpl) return;

  // 기존 인라인 편집 닫기
  document.querySelectorAll('.tpl-edit-form').forEach(el => el.remove());
  document.querySelectorAll('.tpl-card.editing-mode').forEach(el => el.classList.remove('editing-mode'));

  const card = document.querySelector(`.tpl-card[data-tpl-id="${CSS.escape(id)}"]`);
  if (!card) return;
  card.classList.add('editing-mode');

  const allTemplates = loadTemplates();
  const existingFolders = listTemplateFolders(allTemplates);
  const currentFolder = tpl.folder || '기타';
  const folderOptions = existingFolders.map(f =>
    `<option value="${escHtml(f)}" ${f === currentFolder ? 'selected' : ''}>${escHtml(f)}</option>`
  ).join('');
  const catOptions = ['Hero','Main','Feature','Detail','CTA','Event','기타'].map(c =>
    `<option value="${escHtml(c)}" ${c === (tpl.category || '기타') ? 'selected' : ''}>${escHtml(c)}</option>`
  ).join('');

  const currentTags = (tpl.tags || []).join(', ');

  const form = document.createElement('div');
  form.className = 'tpl-edit-form';
  form.innerHTML = `
    <input class="tpl-edit-name" type="text" value="${escHtml(tpl.name)}" placeholder="템플릿 이름" />
    <select class="tpl-edit-folder">${folderOptions}<option value="__new__">새 폴더...</option></select>
    <input class="tpl-edit-folder-new" type="text" placeholder="새 폴더 이름" style="display:none;" />
    <select class="tpl-edit-cat">${catOptions}</select>
    <input class="tpl-edit-tags" type="text" value="${escHtml(currentTags)}" placeholder="태그 (쉼표 구분)" />
    <div class="tpl-edit-actions">
      <button class="tpl-edit-save">저장</button>
      <button class="tpl-edit-cancel">취소</button>
      <button class="tpl-edit-overwrite" title="현재 선택된 섹션으로 덮어쓰기">덮어쓰기</button>
    </div>`;

  card.insertAdjacentElement('afterend', form);

  const folderSel = form.querySelector('.tpl-edit-folder');
  const folderNewInput = form.querySelector('.tpl-edit-folder-new');
  folderSel.addEventListener('change', () => {
    folderNewInput.style.display = folderSel.value === '__new__' ? 'block' : 'none';
  });

  form.querySelector('.tpl-edit-cancel').addEventListener('click', () => {
    form.remove(); card.classList.remove('editing-mode');
  });

  form.querySelector('.tpl-edit-save').addEventListener('click', () => {
    const newName = form.querySelector('.tpl-edit-name').value.trim();
    const newCat  = form.querySelector('.tpl-edit-cat').value;
    let newFolder = folderSel.value === '__new__'
      ? (folderNewInput.value.trim() || '기타')
      : folderSel.value;
    const newTagsRaw = form.querySelector('.tpl-edit-tags')?.value || '';
    const newTags = newTagsRaw.split(',').map(t => t.trim()).filter(Boolean);
    if (!newName) return;
    const gEdit = _isSharedTemplate(id);
    if (gEdit.shared) {
      window.showToast?.(`🔒 '${gEdit.name}' 은(는) 공용 템플릿이라 수정할 수 없습니다. 캔버스에 넣은 뒤 «템플릿으로 저장»하면 내 것으로 만들 수 있습니다.`);
      form.remove();
      return;
    }
    const templates = loadTemplates();
    const idx = templates.findIndex(t => t.id === id);
    if (idx !== -1) {
      templates[idx].name = newName;
      templates[idx].folder = newFolder;
      templates[idx].category = newCat;
      templates[idx].tags = newTags;
      saveTemplates(templates);
    }
    form.remove();
    renderTemplatePanel();
  });

  form.querySelector('.tpl-edit-overwrite').addEventListener('click', async () => {
    const gOw = _isSharedTemplate(id);
    if (gOw.shared) {
      window.showToast?.(`🔒 '${gOw.name}' 은(는) 공용 템플릿이라 덮어쓸 수 없습니다. 캔버스에 넣은 뒤 «템플릿으로 저장»하면 내 것으로 만들 수 있습니다.`);
      form.remove();
      return;
    }
    const sec = canvasEl.querySelector('.section-block.selected');
    if (!sec) { alert('덮어쓸 섹션을 먼저 선택하세요.'); return; }
    const clone = _cleanTemplateClone(sec.cloneNode(true));
    if (window.electronAPI?.saveTemplateCanvas) {
      await window.electronAPI.saveTemplateCanvas(id, clone.outerHTML);
    } else {
      const fi = _lsFullCache.findIndex(t => t.id === id);
      if (fi !== -1) { _lsFullCache[fi].canvas = clone.outerHTML; localStorage.setItem(TEMPLATE_KEY, JSON.stringify(_lsFullCache)); }
    }
    form.remove();
    renderTemplatePanel();
  });

  form.querySelector('.tpl-edit-name').focus();
}

function renderTemplatePanel() {
  const body = document.getElementById('template-panel-body');
  if (!body) return;
  const templates = loadTemplates();

  // 전체 폴더 목록 (기존 데이터 호환: folder 없으면 "기타")
  const allFolders = listTemplateFolders(templates);

  // 폴더 필터가 더 이상 유효하지 않으면 "전체"로 리셋
  if (_activeFolderFilter !== '전체' && !allFolders.includes(_activeFolderFilter)) {
    _activeFolderFilter = '전체';
  }

  // 검색 + 폴더 필터 HTML
  const folderDropdown = `
    <div class="tpl-search-bar">
      <input class="tpl-search-input" type="text" placeholder="이름·태그 검색..." value="${escHtml(_activeSearchQuery)}" />
    </div>
    <div class="tpl-folder-filter">
      <select class="tpl-folder-select">
        <option value="전체" ${_activeFolderFilter === '전체' ? 'selected' : ''}>전체 보기</option>
        ${allFolders.map(f => `<option value="${escHtml(f)}" ${f === _activeFolderFilter ? 'selected' : ''}>${escHtml(f)}</option>`).join('')}
      </select>
    </div>`;

  if (!templates.length) {
    body.innerHTML = folderDropdown + '<div class="tpl-empty">저장된 템플릿이 없습니다</div>';
    _bindFolderDropdown(body);
    _bindSearchInput(body);
    return;
  }

  // 폴더 필터 적용
  let filtered = _activeFolderFilter === '전체'
    ? templates
    : templates.filter(t => (t.folder || '기타') === _activeFolderFilter);

  // 검색 필터 적용 (이름 OR 태그)
  if (_activeSearchQuery.trim()) {
    const q = _activeSearchQuery.trim().toLowerCase();
    filtered = filtered.filter(t => {
      const nameMatch = t.name.toLowerCase().includes(q);
      const tagMatch  = (t.tags || []).some(tag => tag.toLowerCase().includes(q));
      return nameMatch || tagMatch;
    });
  }

  /* ★역할별 그룹핑 — head / body / foot / etc (현빈 2026-09-28).
   * ⛔저장된 category 를 «고쳐 쓰지 않는다». 보여줄 때만 tplRoleOf 로 읽는다 —
   *   안 그러면 이미 저장된 템플릿(Hero·Main·Feature…)이 패널에서 통째로 사라진다. */
  const groups = {};
  TPL_ROLE_KEYS.forEach(k => { groups[k] = []; });      // ★차례를 고정한다(head→body→foot→etc)
  filtered.forEach(tpl => {
    const role = tplRoleOf(tpl.category);
    (groups[role] = groups[role] || []).push(tpl);
  });

  const folderState = loadFolderState();

  const listHtml = Object.entries(groups).filter(([, tpls]) => tpls.length).map(([cat, tpls]) => {
    const isOpen = folderState[cat] === true;
    return `
      <div class="tpl-folder" data-folder-cat="${escHtml(cat)}">
        <div class="tpl-folder-header ${isOpen ? 'open' : ''}">
          <svg class="tpl-folder-arrow" width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="currentColor" stroke-width="1.8">
            <polyline points="2,2 6,4 2,6"/>
          </svg>
          <span class="tpl-folder-cat-name">${escHtml(tplRoleKo(cat))}</span>
          <span class="tpl-folder-count">${tpls.length}</span>
        </div>
        <div class="tpl-folder-body" style="display:${isOpen ? 'block' : 'none'}">
          ${tpls.map(tpl => {
            const date = tpl.createdAt ? tpl.createdAt.slice(0, 10) : '';
            const tagBadges = (tpl.tags || []).length
              ? `<div class="tpl-card-tags">${(tpl.tags).map(tag => `<span class="tpl-tag-badge" data-tag="${escHtml(tag)}">${escHtml(tag)}</span>`).join('')}</div>`
              : '';
            const typeBadge = tpl.type === 'subsection'
              ? `<span class="tpl-type-badge" style="font-size:9px;background:#2a3a5a;color:#6a9fdf;padding:1px 5px;border-radius:3px;margin-left:4px;">컴포넌트</span>`
              : tpl.type === 'block'
              ? `<span class="tpl-type-badge" style="font-size:9px;background:#2a4a2a;color:#6abf6a;padding:1px 5px;border-radius:3px;margin-left:4px;">블록</span>`
              : '';
            return `
              <div class="tpl-card" data-tpl-id="${escHtml(tpl.id)}">
                <div class="tpl-card-main">
                  <span class="tpl-card-name">${escHtml(tpl.name)}</span>${typeBadge}
                </div>
                ${tagBadges}
                <div class="tpl-card-meta">${escHtml(date)}</div>
                <div class="tpl-card-actions">
                  <button class="tpl-edit-btn" data-tpl-id="${escHtml(tpl.id)}" title="수정">
                    <svg width="8" height="8" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6">
                      <path d="M1 9 L2.5 5.5 L7.5 0.5 L9.5 2.5 L4.5 7.5 Z"/><line x1="6" y1="2" x2="8" y2="4"/>
                    </svg>
                  </button>
                  <button class="tpl-delete-btn" data-tpl-id="${escHtml(tpl.id)}" title="삭제">
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="currentColor" stroke-width="1.8">
                      <line x1="1" y1="1" x2="7" y2="7"/><line x1="7" y1="1" x2="1" y2="7"/>
                    </svg>
                  </button>
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>`;
  }).join('');

  const emptyMsg = _activeSearchQuery.trim()
    ? '<div class="tpl-empty">검색 결과가 없습니다</div>'
    : '<div class="tpl-empty">이 폴더에 템플릿이 없습니다</div>';

  body.innerHTML = folderDropdown + (listHtml || emptyMsg);

  _bindFolderDropdown(body);
  _bindSearchInput(body);

  // 카테고리 토글
  body.querySelectorAll('.tpl-folder-header').forEach(header => {
    header.addEventListener('click', () => {
      const folder = header.closest('.tpl-folder');
      const cat = folder.dataset.folderCat;
      const folderBody = folder.querySelector('.tpl-folder-body');
      const isOpen = header.classList.toggle('open');
      folderBody.style.display = isOpen ? 'block' : 'none';
      const state = loadFolderState();
      state[cat] = isOpen;
      saveFolderState(state);
    });
  });

  // 태그 뱃지 클릭 → 태그 검색 필터
  body.querySelectorAll('.tpl-tag-badge').forEach(badge => {
    badge.addEventListener('click', e => {
      e.stopPropagation();
      _activeSearchQuery = badge.dataset.tag || '';
      renderTemplatePanel();
    });
  });

  // 카드 클릭 → 미리보기
  body.querySelectorAll('.tpl-card').forEach(card => {
    card.addEventListener('click', e => {
      if (e.target.closest('.tpl-delete-btn') || e.target.closest('.tpl-edit-btn') || e.target.closest('.tpl-tag-badge')) return;
      showTemplatePreview(card.dataset.tplId);
    });
  });

  // 수정 버튼
  body.querySelectorAll('.tpl-edit-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      startEditTemplate(btn.dataset.tplId);
    });
  });

  // 삭제 버튼
  body.querySelectorAll('.tpl-delete-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      deleteTemplate(btn.dataset.tplId);
    });
  });
}

function _bindFolderDropdown(body) {
  const sel = body.querySelector('.tpl-folder-select');
  if (!sel) return;
  sel.addEventListener('change', () => {
    _activeFolderFilter = sel.value;
    renderTemplatePanel();
  });
}

function _bindSearchInput(body) {
  const input = body.querySelector('.tpl-search-input');
  if (!input) return;
  input.addEventListener('input', () => {
    _activeSearchQuery = input.value;
    renderTemplatePanel();
  });
  // 포커스 유지 (리렌더 후 커서 유지)
  if (_activeSearchQuery) {
    input.focus();
    const len = input.value.length;
    input.setSelectionRange(len, len);
  }
}

export async function saveBlockAsTemplate(block, name, folder = '블록', tagsStr = '') {
  if (!block || !name) return;

  // tags 파싱
  const tags = tagsStr ? tagsStr.split(',').map(t => t.trim()).filter(Boolean) : [];
  const resolvedFolder = folder || '블록';

  // 저장용 클론 (핸들/편집모드 제거)
  /* ★글은 글 프레임째 담는다(P17b · 261123 실측 9391): 회전·반전 transform 은 래퍼(.frame-block[data-text-frame]) 에 있다 —
     안쪽 글만 담으면 넣었을 때 키(data-flip-h)만 남고 화면은 안 뒤집혔다. 넣기 갈래는 프레임을 그대로 받는다(_bindInsertedTree). */
  const tf = block.classList?.contains('text-block') && block.parentElement?.matches?.('.frame-block[data-text-frame="true"]') ? block.parentElement : null;
  const clone = _cleanTemplateClone((tf || block).cloneNode(true));
  if (tf && clone.dataset.overlayBlock === 'true') {
    /* ★띄운(오버레이) 글이면 띄움 상태를 걷는다(지디 261123 · 9391 실측: 안 걷으면 흐름 줄에 들어가서도 overlayBlock·offset·돌아갈 자리·스티커 선택색이 남는 반쪽).
       ⛔손으로 열거하지 않는다 — 앱의 내리기 한 자리(overlay-float.js exitFloat)를 클론에 부른다. 돌아갈 자리 id 를 먼저 지워 «살아 있는 캔버스»는 안 건드린다(옮김·빈 줄 지우기 0). */
    delete clone.dataset.overlayReturnParent; delete clone.dataset.overlayReturnAfter;
    window.OverlayFloat?.exitFloat?.(clone);
  }
  if (tf) ['position', 'left', 'top'].forEach((k) => clone.style.removeProperty(k));   // 자유배치 안 좌표는 버린다 — 넣는 자리는 stack 줄
  clone.querySelectorAll('.block-toolbar').forEach(el => el.remove());   // 세척 목록 밖 — 블록 저장에서만 나오는 chrome
  /* 블록 저장도 «같은 형제»다 — 현빈 지시가 「섹션이나 블럭들도 모두」였다. 순서는 위와 같다. */
  _tplStripPath(clone);
  _tplStampPath(clone);
  _tplStripLinks(clone);   // ★클론에만 — 캔버스의 원본 블록(과 그 섹션)은 링크를 그대로 쥔다
  const html = clone.outerHTML;

  const id = _mkTplId('btpl_');     /* ★같은 자를 ★쓴다 — ★옛 꼴이 ★이 자의 ★선례였다(C) */
  const blockType = block.dataset.type || block.className.split(' ')[0];

  // canvas 저장
  if (window.electronAPI?.saveTemplateCanvas) {
    await window.electronAPI.saveTemplateCanvas(id, html);
  } else {
    // localStorage fallback
    _lsFullCache.unshift({ id, name, folder: resolvedFolder, category: blockType, tags, createdAt: new Date().toISOString(), thumbnail: null, type: 'block', blockType, canvas: html });
  }

  // 메타 저장
  const templates = loadTemplates();
  templates.unshift({
    id,
    name,
    folder: resolvedFolder,
    category: blockType,
    tags,
    createdAt: new Date().toISOString(),
    thumbnail: null,
    type: 'block',
    blockType
  });
  saveTemplates(templates);
  renderTemplatePanel();

  /* 토스트 — 격리 폴더로 갔으면 «그쪽 경고»가 우선이다.
     토스트는 자리가 하나라, 「저장됨」을 먼저 띄우면 경고가 그걸 덮어 두 번 깜빡인다. 하나만 띄운다. */
  if (!(await _noticeIfIsolatedRoot())) window.showToast?.('블록 템플릿 저장됨: ' + name);
}

// 크로스 모듈 접근용 window 노출
/* ══ 템플릿 «가리키기» API ══════════════════════════════════════════════════
   현빈 목적: MCP·클로드코드에서 「~아이디의 템플릿 추가해줘」처럼 «가리킬» 수 있게.
   ★캔버스를 건드리지 않는다 — 분리된 DOM 에서 계산만 한다.
   ⛔MCP 도구 «등록»은 여기서 하지 않는다. mcp-server.js·mcp-block-tools.js 는
     형제 스킬(goditor-manager-mcp) 소관이라, 그쪽이 이 둘을 부르면 된다. */
async function _tplRootOf(tplId) {
  const html = await _loadCanvas(tplId);
  if (!html) return null;
  const host = document.createElement('div');
  host.innerHTML = html;
  return host.firstElementChild;
}

function _tplNodeInfo(el, path) {
  return {
    path,
    kind: _tplKindOf(el) || 'root',
    text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80),
  };
}

/* 이 템플릿에 무엇이 있나 — 경로 목록. ★경로가 저장 안 된 «구 템플릿»도 파생이라 그대로 나온다. */
async function listTemplateNodes(tplId) {
  const root = await _tplRootOf(tplId);
  if (!root) return _tplRefusedId === tplId ? Object.assign([], { refused: true }) : [];   // 거부 = 빈 템플릿과 다르다(O7-5) · 배열 꼴은 그대로
  /* ★루트를 «목록에 넣는다»(경로 = 빈 문자열).
     넣지 않으면 block 템플릿(루트가 블록 자신이라 하위 노드가 0개)이 «빈 목록»으로 나와
     「가리킬 것이 없다」로 읽힌다 — 실제로는 findTemplateNode(id,'') 로 찾아지는데도.
     목록과 조회가 어긋나면 목록 쪽을 믿는 호출자가 헛다리를 짚는다. */
  const out = [_tplNodeInfo(root, '')];
  _tplPathOf(root).forEach((path, el) => out.push(_tplNodeInfo(el, path)));
  return out;
}

/* 그 경로가 무엇인가. 경로가 비면 «템플릿 루트» 자체. 못 찾으면 null. */
async function findTemplateNode(tplId, path) {
  const root = await _tplRootOf(tplId);
  if (!root) return null;
  const want = String(path == null ? '' : path).replace(/^#/, '').trim();
  if (!want) return Object.assign(_tplNodeInfo(root, ''), { html: root.outerHTML });
  for (const [el, p] of _tplPathOf(root)) {
    if (p === want) return Object.assign(_tplNodeInfo(el, p), { html: el.outerHTML });
  }
  return null;
}

window.loadTemplates        = loadTemplates;
window.loadTemplatesPublic  = loadTemplates;
window.saveTemplatesPublic  = saveTemplates;
window.listTemplateFolders  = listTemplateFolders;
window.createTemplateFolder = createTemplateFolder;
window.renameTemplateFolder = renameTemplateFolder;
window.deleteTemplateFolder = deleteTemplateFolder;
window.saveAsTemplate       = saveAsTemplate;
/* ★역할 명부를 전역에 올린다 — 저장 UI(prop-section.js)가 읽는다.
   ⛔거기에 태그를 «또» 적지 않으려고 통로를 낸다(명부는 template-roles.js 하나). */
window.TPL_ROLES   = TPL_ROLES;
window.tplRoleKo   = tplRoleKo;
window.tplRoleTags = tplRoleTags;
window.tplRoleOf   = tplRoleOf;
window.saveBlockAsTemplate  = saveBlockAsTemplate;
window.deleteTemplate       = deleteTemplate;
window.insertTemplate       = insertTemplate;
window.renderSectionTags    = renderSectionTags;
window.renderTemplatePanel  = renderTemplatePanel;
window.initTemplates        = initTemplates;
window._loadCanvas          = _loadCanvas;
window.listTemplateNodes    = listTemplateNodes;
window.findTemplateNode     = findTemplateNode;
window.showTemplatePreview  = showTemplatePreview;

/* ── 떼어낸 템플릿 창에서 오는 명령 ──
   ★삽입은 «편집기»에서 일어나야 한다 — 「어느 섹션에 넣나」의 주인이 여기이기 때문이다.
     팝아웃 창은 선택 상태를 모르므로 id 만 보내고, 실제 삽입은 이 창이 자기 insertTemplate 으로 한다.
   ⛔찾지 못한 id 를 «조용히» 흘리지 마라 — 그러면 「눌렀는데 아무 말이 없다」가 다시 생긴다. */
/* ★팝아웃 창이 부르는 «편집기 쪽 입구». main 이 executeJavaScript 로 부르고 «반환값»을 받아간다
     (이 앱의 기존 관례 — _invokeRendererUpdateIconifyBlock 과 같은 방식).
   ⛔예전엔 webContents.send 로 «보내기만» 했다. 그래서 팝아웃은 「보냈다」를 「넣었다」로 말했고,
     실제로는 안 들어갔는데 앞 창이 성공을 띄웠다(거짓 성공). 결과를 받아야 사실대로 말할 수 있다.
   ⛔insertTemplate 의 시그니처는 «건드리지 않는다» — 편집기 내부 호출처가 여럿이다.
     대신 ⑴삽입 «전후»를 세고 ⑵편집기가 스스로 띄운 토스트를 사유로 가로챈다. */
window.__tplEditorCommand = async (p) => {
  try {
    if (!p || !p.action) return { ok: false, reason: '알 수 없는 명령입니다.' };
    if (p.action === 'open-panel') {
      /* ★창이 「지금 자기 크기」를 실어 보낸다 — 그걸 패널에 되돌려야 왕복이 대칭이 된다.
         안 그러면 떼었다 붙일 때마다 패널이 원래(420) 크기로 돌아가 사용자가 맞춰둔 게 사라진다.
         ⛔크기가 «안 오면» 건드리지 않는다 — applyTemplatePanelSize 가 스스로 걸러 낸다. */
      window.applyTemplatePanelSize?.(p.width, p.height);
      window.openTemplateBrowser?.();
      return { ok: true };
    }
    if (p.action !== 'insert') return { ok: false, reason: '알 수 없는 명령입니다.' };

    const tpl = loadTemplates().find(t => t.id === p.id);
    if (!tpl) return { ok: false, reason: '템플릿을 찾지 못했습니다. 목록을 새로 고쳐 주세요.' };

    // ★«무엇이 늘어야 하나»는 insertTemplate 의 분기와 같아야 한다(block=row / subsection=frame / else=section)
    const snap = () => ({
      sec:   canvasEl.querySelectorAll('.section-block').length,
      frame: canvasEl.querySelectorAll('.frame-block').length,
      row:   canvasEl.querySelectorAll('.row').length,
      total: canvasEl.querySelectorAll('*').length,
    });

    /* 편집기가 «스스로 아는 사유»를 그대로 쓴다 — 여기서 사유를 새로 지어내면 두 곳이 갈린다.
       ⛔원본 토스트는 그대로 부른다(편집기 사용자에게 보이는 동작을 바꾸지 않는다). */
    let lastMsg = '';
    const origToast = window.showToast;
    window.showToast = function (m) { lastMsg = String(m == null ? '' : m); return origToast?.apply(this, arguments); };

    const before = snap();
    try { await insertTemplate(tpl); }
    finally { window.showToast = origToast; }
    const after = snap();

    const grew = (k) => after[k] > before[k];
    const ok = tpl.type === 'block'      ? (grew('row')   || grew('total'))
             : tpl.type === 'subsection' ? (grew('frame') || grew('total'))
             :                             grew('sec');
    if (ok) return { ok: true };
    // 사유는 편집기가 방금 띄운 문구에서 «❌/⚠️» 장식만 떼어 넘긴다
    const reason = lastMsg.replace(/^[❌⚠️🔒\s]+/, '').trim();
    return { ok: false, reason: reason || '편집기가 삽입하지 못했습니다.' };
  } catch (e) {
    return { ok: false, reason: (e && e.message) || '알 수 없는 오류' };
  }
};
