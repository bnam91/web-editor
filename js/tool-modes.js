/* tool-modes — «맨 V = 모든 도구 모드 끝 + 선택 커서» 공용 명부 (t13A-08 · 지디 261118 공용 규칙).
 *   끝낼 모드가 자기 출구를 등록한다: window.registerToolModeExit(name, fn) — fn() 은 «모드가 켜져 있어 껐으면» true.
 *   window.exitToolModes() = 등록된 출구 전부 부름 · 하나라도 껐으면 true(editor.js 맨 V 가 그때만 키를 먹는다).
 *   V-KEY-HANDLERS-UNIFY-01: 맨 V 를 따로 잡던 넷(annotation-tool·count-sticker-tool·highlight-line-tool·annotation-select)도 이 명부로 옮겼다.
 *     남은 예외 하나 = 주석 라벨 편집 중 V(editor.js 가 contenteditable 가드로 빠짐) → annotation-tool 이 exitToolModes() 를 직접 부른다.
 *   플레인 스크립트 — module·plain 양쪽에서 보이게, 어느 모듈보다 먼저 선다. */
(function () {
  const exits = new Map();
  window.registerToolModeExit = (name, fn) => { if (typeof fn === 'function') exits.set(name, fn); };
  window.exitToolModes = () => {
    let any = false;
    exits.forEach((fn, name) => {
      try { if (fn()) any = true; } catch (err) { console.error('[tool-modes] exit 실패:', name, err); }
    });
    return any;
  };
})();
