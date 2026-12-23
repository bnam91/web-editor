/* ══════════════════════════════════════
   Fixed shortcuts catalog — 설정 «Shortcuts» 탭 아래 «바꿀 수 없는 단축키» 읽기 전용 표(0.9.16 줄 81 SETTINGS-SHORTCUTS-FULL-LIST-01)
   ★출처 = 코드 전수(261223 f7): document/window keydown 리스너의 키 분기 + main/gdt/wire.js 메뉴 accelerator(role 기본 키 포함)
   ★키 글 = 설정 단축키와 같은 spec 꼴('Mod+Shift+KeyZ') → settings-store.js _shortcutLabel 이 그림(맥 ⌘⇧ · 윈도우 Ctrl+Shift)
     Mod = ⌘(맥) / Ctrl(그 밖) — 앱 분기가 metaKey||ctrlKey 라서 · 범위 키는 'F1–F9' 처럼 한 칸
   ★바꿀 수 있는 8개(settings-store.js 기본: G·T·A·S·`·⌘G·⇧⌘G·⌥⌘G)는 위 칸 몫 → 여기 0
   ★콘솔 명령 · 한 입력칸에만 붙은 리스너 = 0 · 국소 키 = when 칸
   shortcut: 손으로 모은 표(줄마다 file 앵커) — 키 분기를 새로 더하면 여기 한 줄 · 자동 수집(리스너 정적 분석)이 필요해지면 tools/ 스크립트로
   ══════════════════════════════════════ */
(function () {
  const M = 'App menu', ED = 'Not while editing text';
  /* [spec, action, when] */
  const ROWS = [
    // ── 메뉴(main/gdt/wire.js) ──
    ['Mod+Shift+KeyO', 'Import project', 'File menu'],
    ['Mod+Shift+KeyE', 'Export project', 'File menu'],
    ['Mod+KeyW', 'Close window', 'File menu (macOS)'],
    ['Mod+Alt+Shift+KeyV', 'Paste and match style', 'Edit menu (macOS)'],
    ['Mod+KeyR', 'Reload', 'View menu'],
    ['Mod+Shift+KeyR', 'Force reload', 'View menu'],
    ['Mod+Alt+KeyI', 'Developer tools', 'View menu (admin builds)'],
    ['Mod+Plus', 'Zoom window in', 'View menu'],
    ['Ctrl+Mod+KeyF', 'Toggle full screen', 'View menu'],
    ['Mod+KeyM', 'Minimize window', 'Window menu (when nothing to merge)'],
    ['Mod+KeyH', 'Hide app', M + ' (macOS)'],
    ['Mod+Alt+KeyH', 'Hide others', M + ' (macOS)'],
    ['Mod+KeyQ', 'Quit', M],
    // ── 캔버스 전역(js/editor.js) ──
    ['Mod+Comma', 'Open settings', ''],
    ['Mod+KeyT', 'Open template browser', ''],
    ['Mod+\\', 'Toggle left panel', ''],
    ['Mod+Alt+\\', 'Toggle right panel', ''],
    ['Mod+Shift+\\', 'Toggle both panels', ''],
    ['Mod+KeyM', 'Merge gaps, cells or sections', 'While gaps, cells or sections are selected'],
    ['Mod+Shift+KeyM', 'Split merged section part', 'While a block in a merged section is selected'],
    ['Mod+Equal', 'Zoom in', ''],
    ['Mod+Minus', 'Zoom out', ''],
    ['Mod+Digit0', 'Zoom to 100%', ''],
    ['Mod+KeyZ', 'Undo', ''],
    ['Mod+Shift+KeyZ', 'Redo', ''],
    ['Mod+KeyF', 'Search sections', ED],
    ['Mod+KeyS', 'Save', ''],
    ['Mod+Shift+KeyS', 'Save project as', ''],
    ['Mod+KeyB', 'Bold', 'While editing text'],
    ['Mod+KeyI', 'Italic', 'While editing text'],
    ['Mod+Shift+KeyX', 'Strikethrough', 'While editing text or a text block is selected'],
    ['Mod+Alt+KeyC', 'Copy text style', ED],
    ['Mod+Alt+KeyV', 'Paste text style', ED],
    ['Mod+KeyC', 'Copy', ''],
    ['Mod+KeyV', 'Paste', ''],
    ['Mod+KeyX', 'Cut', ''],
    ['Mod+KeyD', 'Duplicate', ED],
    ['Mod+KeyA', 'Select all in section or frame', ED],
    ['Mod+BracketLeft', 'Send backward', 'While blocks are selected'],
    ['Mod+Shift+BracketLeft', 'Send to back', 'While blocks are selected'],
    ['Mod+BracketRight', 'Bring forward', 'While blocks are selected'],
    ['Mod+Shift+BracketRight', 'Bring to front', 'While blocks are selected'],
    ['KeyI', 'Eyedropper', 'While a colorable block is selected or a color picker is open'],
    ['KeyP', 'Pen tool', ''],
    ['KeyN', 'Pencil tool', ''],
    ['Shift+KeyB', 'Brush tool', ''],
    ['KeyV', 'Exit tool modes', 'While a tool is active'],
    ['KeyD', 'Add grid', ''],
    ['KeyF', 'Add frame', ''],
    ['KeyK', 'Add icon line', 'While a grid cell or line is selected'],
    ['KeyK', 'Toggle text scale mode', 'While one text block is selected'],
    ['KeyA', 'Edit pen anchors', 'While a pen path is selected'],
    ['F1–F9', 'Jump to section', 'Section F-key hotkeys on'],
    ['Shift+F1–F9', 'Assign section to F-key', 'Section F-key hotkeys on'],
    ['Escape', 'Close menu, exit mode, or deselect', ''],
    ['ArrowKeys', 'Nudge 1px', 'While a floating block is selected'],
    ['Shift+ArrowKeys', 'Nudge 10px', 'While a floating block is selected'],
    ['Shift+ArrowUp', 'Select previous block', 'While a flow block is selected'],
    ['Shift+ArrowDown', 'Select next block', 'While a flow block is selected'],
    ['ArrowUp', 'Gap height −4px', 'While a gap block is selected'],
    ['ArrowDown', 'Gap height +4px', 'While a gap block is selected'],
    ['Enter', 'Select child layers', 'While a frame or group is selected'],
    ['Enter', 'Edit text', 'While a text block is selected'],
    ['Shift+Enter', 'Select parent layer', 'While a block is selected'],
    ['\\', 'Select parent layer', 'While a block is selected'],
    ['Tab', 'Focus font size', 'While one text block is selected'],
    ['Alt+KeyL', 'Collapse layers', 'Admin'],
    ['Alt+KeyA', 'Align left', ED],
    ['Alt+KeyS', 'Align center', ED],
    ['Alt+KeyD', 'Align right', ED],
    ['BracketLeft', 'Scratchpad item up', 'While a scratchpad item is selected'],
    ['BracketRight', 'Scratchpad item down', 'While a scratchpad item is selected'],
    ['Digit1–Digit8', 'Gap height preset', 'While a gap block is selected'],
    ['Digit1', 'Text type: Heading 1', 'While a text block is selected'],
    ['Digit2', 'Text type: Heading 2', 'While a text block is selected'],
    ['Digit3', 'Text type: Heading 3', 'While a text block is selected'],
    ['Digit4', 'Text type: Body', 'While a text block is selected'],
    ['Digit5', 'Text type: Caption', 'While a text block is selected'],
    ['Equal', 'Font size +1 / gap +4px', 'While a text or gap block is selected'],
    ['Minus', 'Font size −1 / gap −4px', 'While a text or gap block is selected'],
    ['Shift+Equal', 'Font size +4 / gap +20px', 'While a text or gap block is selected'],
    ['Shift+Minus', 'Font size −4 / gap −20px', 'While a text or gap block is selected'],
    ['Mod+ArrowLeft', 'Move line or slide cell left', 'While a line or slide cell is selected'],
    ['Mod+ArrowRight', 'Move line or slide cell right', 'While a line or slide cell is selected'],
    ['Mod+ArrowUp', 'Move up', 'While a line, block or section is selected'],
    ['Mod+ArrowDown', 'Move down', 'While a line, block or section is selected'],
    ['Delete', 'Delete selection', ED],
    ['Space', 'Pan canvas (hold)', 'Not while typing'],
    // ── 국소(도구·패널·대화창) ──
    ['Enter', 'Finish path', 'While pen tool'],
    ['Delete', 'Remove last anchor', 'While pen tool'],
    ['Escape', 'Cancel path or exit pen', 'While pen tool'],
    ['Delete', 'Delete anchor', 'While editing a pen path'],
    ['Escape', 'Exit pencil or brush', 'While pencil or brush tool'],
    ['Escape', 'Exit tool', 'While count sticker or highlight line tool'],
    ['Mod+KeyZ', 'Undo last point', 'While drawing an annotation'],
    ['Delete', 'Remove last point', 'While drawing an annotation'],
    ['Enter', 'Finish annotation', 'While drawing an annotation'],
    ['Delete', 'Delete grid row or column', 'While a grid band is selected'],
    ['Mod+KeyC', 'Copy grid row', 'While a grid row is selected'],
    ['Mod+KeyX', 'Cut grid row', 'While a grid row is selected'],
    ['Escape', 'Deselect band or cell range', 'While a grid or table band is selected'],
    ['Delete', 'Delete table row or column', 'While a table band is selected'],
    ['Delete', 'Delete comparison row or column', 'While a comparison band is selected'],
    ['Mod+ArrowUp', 'Move grid child up', 'While a grid child is selected'],
    ['Mod+ArrowDown', 'Move grid child down', 'While a grid child is selected'],
    ['Delete', 'Delete sticker', 'While a sticker is selected'],
    ['Delete', 'Delete annotation', 'While an annotation is selected'],
    ['Delete', 'Delete gradient stop', 'While a gradient stop is selected'],
    ['Delete', 'Reset mesh corner', 'While a mesh corner is selected'],
    ['Delete', 'Remove radial center', 'While a radial center is selected'],
    ['Delete', 'Clear image', 'While editing a card or comparison image'],
    ['Escape', 'Exit image edit', 'While editing an image'],
    ['Escape', 'Exit edit mode', 'While editing a star, quad shape or icon frame'],
    ['Escape', 'Fold slide', 'While a slide is unfolded'],
    ['Escape', 'Stop animation preview', 'While an animation preview plays'],
    ['Delete', 'Delete scratchpad items', 'While scratchpad items are selected'],
    ['Mod+KeyC', 'Copy scratchpad image', 'While scratchpad items are selected'],
    ['Mod+KeyL', 'Link scratchpad to new section', 'While scratchpad items are selected'],
    ['Mod', 'Vertical slice line (hold)', 'While slicing a scratchpad item'],
    ['Escape', 'Exit slice, group or link mode', 'In scratchpad modes'],
    ['ArrowUp', 'Step value up', 'While editing a number field'],
    ['ArrowDown', 'Step value down', 'While editing a number field'],
    ['Enter', 'Commit value', 'While editing a number field'],
    ['Escape', 'Revert value', 'While editing a number field'],
    ['ArrowKeys', 'Move selection', 'In template browser'],
    ['Enter', 'Open folder or add template', 'In template browser'],
    ['Shift+Enter', 'Replace with template', 'In template browser'],
    ['Mod+ArrowDown', 'Open folder', 'In template browser'],
    ['Space', 'Pan (hold)', 'In horizontal preview'],
    ['Escape', 'Exit preview', 'In preview'],
    ['Delete', 'Delete assets', 'While assets are selected in the panel'],
    // ── f4 빨 덧(261223 · 요소에 붙은 입력칸 키 포함) ──
    ['Backspace', 'Delete empty line', 'While editing an empty banner line'],   // js/blocks/banner02-block.js:222
    ['Mod+Enter', 'Submit prompt', 'In AI prompt'],   // js/ai-prompt.js:91
    ['Mod+Enter', 'Commit', 'In commit message'],   // js/commit-system.js:189
    ['Mod+Enter', 'Finish text edit', 'While editing card, step, circle, graph or annotation text'],   // canvas-block.js:432 · step-block.js:67 · block-drag.js:547 · drag-utils.js:1035 · annotation-select.js:867
    ['Mod+KeyU', 'Underline', 'While editing sticker text'],   // js/sticker-select.js:896
    ['Mod+Shift+KeyB', 'Bold', 'While editing sticker text'],   // sticker-select.js:896(Shift 안 봄)
    ['Mod+Shift+KeyI', 'Italic', 'While editing sticker text'],
    ['Mod+Shift+KeyU', 'Underline', 'While editing sticker text'],
    ['Ctrl+Shift+KeyI', 'Developer tools', 'View menu (Windows, admin builds)'],   // main/devtools-gate.js:107
    ['Escape', 'Close dialog, menu or popover', 'In dialogs, menus and popovers'],
  ];
  const freeze = (r) => Object.freeze({ spec: r[0], action: r[1], when: r[2] });
  window.GD_FIXED_SHORTCUTS = Object.freeze(ROWS.map(freeze));
  /* 키 글 — 설정 배지와 같은 그림(_shortcutLabel) + 그 함수가 모르는 이름(화살표·역슬래시·Plus·범위) */
  const _isMac = /Mac/i.test((typeof navigator !== 'undefined' && (navigator.userAgentData?.platform || navigator.platform)) || '');
  const _post = [[/ArrowKeys/g, '←↑→↓'], [/ArrowUp/g, '↑'], [/ArrowDown/g, '↓'], [/ArrowLeft/g, '←'], [/ArrowRight/g, '→'], [/Plus/g, '+']];
  window.gdFixedShortcutLabel = (spec) => {
    const s = spec === 'Mod' ? (_isMac ? 'Meta' : 'Ctrl') : String(spec).replace(/\bMod\b/g, _isMac ? 'Meta' : 'Ctrl');
    let out = window._shortcutLabel ? window._shortcutLabel(s) : s;
    for (const [re, to] of _post) out = out.replace(re, to);
    return out;
  };
})();
