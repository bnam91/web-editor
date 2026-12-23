/* _font-picker — 폰트 «고르는 위젯»이 사는 단 하나의 자리. (2026-09-08)
 *
 * ★왜 뽑았나
 *   prop-text-wireup-font.js 의 wireFontSection 은 150줄 가까이 되는데 그 «거의 전부»가
 *   위젯이다 — 드롭다운 위치잡기 · 검색 · 핀 고정 · 최근 사용 · 시스템 폰트 비동기 로드 ·
 *   폰트 체인 정규화. 정작 «적용»은 세 줄뿐이었다.
 *   모달 패널에도 같은 피커가 필요해졌을 때, 그 150줄을 베끼면 두 벌이 된다.
 *   ⇒ 위젯을 여기로 옮기고, 「무엇에 적용하는가」만 호출부가 준다.
 *
 * ★가르는 선 = 「적용」 하나
 *   위젯은 «무엇을 골랐는지»만 안다. 그 값을 어디에 쓰는지는 패널마다 다르다:
 *     텍스트블록 → contentEl 의 인라인 style.fontFamily + dataset.rawFont
 *     모달       → block.dataset.fontFamily + renderModalBlock 재렌더
 *   ⛔이 둘을 위젯 안에서 분기하면 안 된다. 분기가 생기는 순간 위젯이 «모델»을 알게 된다.
 *
 * ⚠️_systemFontsList 는 «모듈 수준» 캐시다 — 이 파일을 import 한 모든 패널이 공유한다.
 *   queryLocalFonts 는 퍼미션 프롬프트를 띄울 수 있어서 한 번만 부르는 게 맞다.
 */
import { _pushRecentFont, _fontDisplayName, _fontKey, fontChain, FONT_DEFAULT_LABEL, FONT_DEFAULT_TITLE } from './prop-text-utils.js';
import { escHtml } from './_helpers.js';

let _systemFontsList = [];

/* [404](현빈 · 지디 판 (나)) — 값 '' 일 때 그 자리가 «실제로» 그리는 첫 글꼴 이름 · 블럭 DOM 손 0(인라인을 잠깐 빼면 autoSave 가 편집으로 셈)
   → 캔버스 밖 숨은 탐침에 조상 줄(#canvas 밑부터)을 얕게 베끼고 맨 끝(그 자리)의 인라인 font-family 만 빼서 잼 · 디자인 토큰은 :root 라 그대로 닿음
   shortcut: #canvas id·형제·:has 로 건 글꼴 규칙은 못 따라옴(지금 0) — 그런 규칙이 생기면 그때 */
export function drawnDefaultFont(el) {
  if (!el?.isConnected || !el.closest('#canvas')) return '';
  const chain = [];
  for (let n = el; n && n.id !== 'canvas'; n = n.parentElement) chain.unshift(n);
  const box = document.createElement('div');
  box.setAttribute('aria-hidden', 'true');
  box.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;width:0;height:0;overflow:hidden';
  let at = box;
  chain.forEach((n) => { const c = n.cloneNode(false); c.removeAttribute('id'); c.style.removeProperty('background-image'); at.appendChild(c); at = c; });   // 배경 그림 = 탐침이 다시 불러오지 않게
  at.style.removeProperty('font-family');
  document.body.appendChild(box);
  const ff = getComputedStyle(at).fontFamily;
  box.remove();
  /* 요구 «system» 낱말 0 — -apple-system·system-ui 같은 이름은 건너 다음 이름 */
  return String(ff || '').split(',').map((x) => x.trim().replace(/^["']|["']$/g, '')).find((x) => x && !/system/i.test(x)) || '';
}

/* ── 시스템 설치 폰트 동적 로드 (모듈 수준 캐시) ── */
async function _loadSystemFonts() {
  if (_systemFontsList.length > 0 || !window.queryLocalFonts) return;
  try {
    const fonts = await window.queryLocalFonts();
    _systemFontsList = [...new Set(fonts.map(f => f.family))].sort((a, b) => a.localeCompare(b, 'ko'));
  } catch (e) { /* 퍼미션 거부 또는 미지원 */ }
}

/**
 * 폰트 피커 위젯을 붙인다. 마크업은 `_typo-section.js` 의 buildTypographySectionHtml 이 낸다.
 *
 * @param {object}   o
 * @param {Element}  o.root        피커가 들어 있는 컨테이너(보통 propPanel)
 * @param {string}   o.p           id 접두사 ('txt' | 'mdl-typo')
 * @param {Function} o.getCurrent  () => string — 현재 폰트 값(체인 문자열). 선택 표시에 쓴다.
 * @param {Function} o.onPick      (rawVal) => void — 고른 값을 «적용»한다. 이 함수가 유일한 갈림길이다.
 */
export function wireFontPicker({ root, p, getCurrent, onPick, getDefaultEl }) {   // getDefaultEl(선택 · [404]) = () => 값 '' 이 글꼴을 그릴 요소 · 안 넘기면 첫 줄 = 옛 «Default»
  /* ── Custom Font Picker ── */
  const _fpTrigger  = root.querySelector(`#${p}-font-trigger`);
  const _fpDropdown = root.querySelector(`#${p}-font-dropdown`);
  const _fpSearch   = root.querySelector(`#${p}-font-search`);
  const _fpList     = root.querySelector(`#${p}-font-list`);
  const _fpNameEl   = root.querySelector(`#${p}-font-name`);
  const _fpNoonnu   = root.querySelector(`#${p}-font-noonnu`);

  // ★체인은 fontChain()이 만든다 — 번들 Pretendard를 generic 앞에 끼워 «폰트 없는 기기»에서
  //   OS 기본 글꼴로 떨어지는 걸 막는다. serif 2종(Noto Serif KR·Playfair)은 제외(sans로 뒤집히니까).
  //   generic 3종과 '기본 (시스템)'은 사용자가 «시스템 글꼴»을 고른 것이므로 손대지 않는다.
  const _FP_STATIC = [
    { value: '', label: FONT_DEFAULT_LABEL, group: 'base' },
    { value: fontChain('Pretendard'),      label: 'Pretendard',       group: 'korean' },
    { value: fontChain('Noto Sans KR'),    label: 'Noto Sans KR',     group: 'korean' },
    { value: fontChain('Noto Serif KR'),   label: 'Noto Serif KR',    group: 'korean' },
    { value: fontChain('Inter'),           label: 'Inter',            group: 'latin'  },
    { value: fontChain('Space Grotesk'),   label: 'Space Grotesk',    group: 'latin'  },
    { value: fontChain('Playfair Display'), label: 'Playfair Display', group: 'latin' },
    { value: 'sans-serif',   label: 'Sans-serif',  group: 'system' },
    { value: 'serif',        label: 'Serif',       group: 'system' },
    { value: 'monospace',    label: 'Monospace',   group: 'system' },
  ];

  /* [404] 값 '' 의 보이는 이름 한 곳 — 첫 줄 글 = 닫힌 칸 글 · getDefaultEl 안 넘김·못 잼 = 옛 «Default» */
  const _defLabel = () => { const dn = getDefaultEl ? drawnDefaultFont(getDefaultEl()) : ''; return dn ? `${FONT_DEFAULT_LABEL} (${dn})` : FONT_DEFAULT_LABEL; };
  /* 닫힌 칸 — 처음 그린 패널 HTML(골든 맞댐)은 블럭을 몰라 «Default» · 붙을 때 고쳐 씀 */
  if (getDefaultEl && _fpNameEl && !(getCurrent() || '')) _fpNameEl.textContent = _defLabel();

  function _fpAllFonts() {
    const dl = _defLabel();
    return [
      ...(dl !== FONT_DEFAULT_LABEL ? _FP_STATIC.map((f) => (f.value === '' ? { ...f, label: dl } : f)) : _FP_STATIC),
      ..._systemFontsList.map(fam => ({ value: fontChain(fam), label: fam, group: 'installed' })),
    ];
  }

  function _fpItemHtml(f, isPinned, isSel) {
    /* ★폰트 «표시 이름»은 설치된 폰트에서 오는 글자다 — 우리가 짓지 않았다 (T-049).
       옛 판은 value 의 큰따옴표만 덮었다(앰퍼샌드 미포함 = 반쪽). 공용 한 벌로 다섯 글자를 다 덮는다.
       ⇒ dataset 으로 되읽을 때 브라우저가 풀어 주므로 값은 그대로다. */
    const v = escHtml(f.value);
    return `<div class="font-item${isSel ? ' selected' : ''}" data-value="${v}"${f.value === '' ? ` title="${FONT_DEFAULT_TITLE}"` : ''}>
      <span class="font-item-name">${escHtml(f.label)}</span>
      <button class="font-item-pin${isPinned ? ' pinned' : ''}" data-pin-value="${v}" title="${isPinned ? '핀 제거' : '핀 고정'}">⭐</button>
    </div>`;
  }

  function _fpBuildList(search) {
    const pins   = JSON.parse(localStorage.getItem('goditor_font_pins')   || '[]');
    const recent = JSON.parse(localStorage.getItem('goditor_font_recent') || '[]');
    const curVal = getCurrent() || '';
    const term   = (search || '').trim().toLowerCase();
    const all    = _fpAllFonts();

    // ★비교는 체인 문자열이 아니라 «대표 패밀리명»으로 한다.
    //   폴백 체인이 바뀌면(Pretendard 추가) 이미 저장된 텍스트의 rawFont나 예전 핀/최근사용이
    //   문자열 불일치로 «선택 안 됨»이 되고, 같은 폰트가 목록에 두 번 뜬다.
    const isSel   = (v) => (!v && !curVal) || (!!v && _fontKey(v) === _fontKey(curVal));
    const isPin   = (v) => pins.some(p => _fontKey(p) === _fontKey(v));
    // 예전 체인으로 저장된 핀/최근사용은 현재 목록의 «같은 패밀리» 항목으로 해석해
    // 클릭 시 새 체인이 적용되게 한다(구값 재적용 방지).
    const resolve = (v, group) => all.find(f => _fontKey(f.value) === _fontKey(v))
                                 || { value: v, label: _fontDisplayName(v), group };

    let html = '';
    if (term) {
      const hits = all.filter(f => f.label.toLowerCase().includes(term));
      if (!hits.length) { html = '<div class="font-group-label">No results</div>'; }
      else hits.forEach(f => { html += _fpItemHtml(f, isPin(f.value), isSel(f.value)); });
    } else {
      // Pinned
      const pinnedFonts = pins.map(v => resolve(v, 'pinned'));
      if (pinnedFonts.length) {
        html += '<div class="font-group-label">Pinned</div>';
        pinnedFonts.forEach(f => { html += _fpItemHtml(f, true, isSel(f.value)); });
      }
      // Recent (not pinned)
      const recentFonts = recent.filter(v => !isPin(v)).map(v => resolve(v, 'recent'));
      if (recentFonts.length) {
        html += '<div class="font-group-label">Recent</div>';
        recentFonts.forEach(f => { html += _fpItemHtml(f, false, isSel(f.value)); });
      }
      // Static groups
      [['base','Default'],['korean','Korean'],['latin','English'],['system','System'],['installed','Installed']].forEach(([g, lbl]) => {
        const items = all.filter(f => f.group === g);
        if (!items.length) return;
        html += `<div class="font-group-label">${lbl}</div>`;
        items.forEach(f => { html += _fpItemHtml(f, isPin(f.value), isSel(f.value)); });
      });
    }
    _fpList.innerHTML = html;
    const selEl = _fpList.querySelector('.font-item.selected');
    if (selEl) selEl.scrollIntoView({ block: 'nearest' });
  }

  function _fpClose() {
    _fpDropdown.style.display = 'none';
    _fpTrigger.classList.remove('open');
  }

  _fpTrigger.addEventListener('click', () => {
    const isOpen = _fpDropdown.style.display !== 'none';
    if (isOpen) { _fpClose(); return; }

    // Position dropdown with fixed coords to avoid clipping
    const r = _fpTrigger.getBoundingClientRect();
    Object.assign(_fpDropdown.style, {
      display: 'block', position: 'fixed',
      top: (r.bottom + 2) + 'px', left: r.left + 'px', width: r.width + 'px', zIndex: '9999'
    });
    _fpTrigger.classList.add('open');
    _fpSearch.value = '';
    _fpBuildList('');
    // ★모달 패널처럼 트리거가 절 아래쪽(Variant/Size/Padding/…뒤)에 있으면 r.bottom 기준
    //   배치만으론 목록이 창 하단 밖으로 나가 «보이지만 잘려서» 뜬다(색피커 _position()과
    //   같은 문제 — color-picker.js:753 하단 잘림 클램프 선례). 실제 렌더 높이로 재측정해
    //   아래 공간이 모자라면 트리거 위로 뒤집는다.
    const gap = 6;
    const dh = _fpDropdown.getBoundingClientRect().height;
    if (r.bottom + 2 + dh + gap > window.innerHeight) {
      const above = r.top - dh - 2;
      _fpDropdown.style.top = Math.max(gap, above) + 'px';
    }
    setTimeout(() => _fpSearch.focus(), 10);

    const outside = (e) => {
      if (!root.querySelector(`#${p}-font-picker`)?.contains(e.target) &&
          !_fpDropdown.contains(e.target)) {
        _fpClose();
        document.removeEventListener('mousedown', outside, true);
      }
    };
    document.addEventListener('mousedown', outside, true);
  });

  _fpSearch.addEventListener('input', () => _fpBuildList(_fpSearch.value));

  _fpList.addEventListener('mousedown', e => {
    e.preventDefault();
    const pinBtn = e.target.closest('.font-item-pin');
    if (pinBtn) {
      const val = pinBtn.dataset.pinValue;
      let pins = JSON.parse(localStorage.getItem('goditor_font_pins') || '[]');
      // 핀 해제도 패밀리명 기준 — 예전 체인으로 저장된 핀이 안 지워지던 문제 방지
      if (pins.some(p => _fontKey(p) === _fontKey(val))) pins = pins.filter(p => _fontKey(p) !== _fontKey(val));
      else pins.unshift(val);
      localStorage.setItem('goditor_font_pins', JSON.stringify(pins));
      _fpBuildList(_fpSearch.value);
      return;
    }
    const item = e.target.closest('.font-item');
    if (item) {
      const rawVal = item.dataset.value;
      onPick(rawVal);
      _pushRecentFont(rawVal);
      window.pushHistory?.();   // push-after(0.9.14 97행) — onPick 이 기록을 안 하는 배선(txt)도 이 한 번으로 칸을 갖는다
      _fpNameEl.textContent = rawVal ? _fontDisplayName(rawVal) : _defLabel();
      _fpClose();
    }
  });

  // ★고정 목적지 하나만 연다 — 렌더러가 임의 URL을 주는 통로가 아니다(main.js의
  //   auth:open-external 이 이미 「임의 URL 오픈 금지」로 막아둔 원칙과 동일하게,
  //   여기도 인자 없는 전용 핸들러로 간다).
  _fpNoonnu?.addEventListener('mousedown', e => e.preventDefault());
  _fpNoonnu?.addEventListener('click', () => { window.electronAPI?.openNoonnu?.(); _fpClose(); });

  /* 시스템 폰트 비동기 로드 */
  _loadSystemFonts().then(() => {
    if (_fpDropdown.style.display !== 'none') _fpBuildList(_fpSearch.value);
  });
}
