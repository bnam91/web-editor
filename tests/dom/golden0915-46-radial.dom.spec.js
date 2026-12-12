/* golden0915-46-radial.dom.spec.js — 0.9.15 Component 목표 패널 정답지(f4 · 지디 B 261212) · ★지금 앱엔 빨이 맞음(시험 먼저 · 앱 손 0 · 판 0)
 *   정본 = ~/Downloads/goditor-0915-comp/ctgt/46.tsv Component 줄(md5 7531e925) · 영어 라벨 = ctgt 11 열 «라벨 «…»» · 구운 셋 라벨 = LANE-IMPL-f4-0915 §B(EN/XR 줄) · 공용 = _golden0915.js */
const { goldenBlock } = require('./_golden0915.js');

goldenBlock('radial', { add: "addRadialBlock()", cls: 'radial-block', blockTitle: 'Radial',
  rows: [
    {"line": 3, "f": "rdl-shape", "sec": {"key": "kind"}, "ord": 1, "ids": ["rdl-shape"], "labels": ["Shape"], "endSlot": false, "dim": false, "parity": false},
    {"line": 4, "f": "rdl-count-minus · rdl-count-val · rdl-count-plus", "sec": {"key": "special", "title": "Radial"}, "ord": 1, "ids": ["rdl-count-minus", "rdl-count-val", "rdl-count-plus"], "labels": ["Item count"], "endSlot": false, "dim": true, "parity": false},
    {"line": 5, "f": "rdl-marker", "sec": {"key": "special", "title": "Radial"}, "ord": 2, "ids": ["rdl-marker"], "labels": ["Marker"], "endSlot": false, "dim": false, "parity": false},
    {"line": 6, "f": "rdl-cellshape(R6 점 = 없음)", "sec": {"key": "special", "title": "Radial"}, "ord": 2, "ids": ["rdl-cellshape"], "labels": ["Cell shape"], "endSlot": false, "dim": false, "parity": false},
    {"line": 7, "f": "rdl-reset-all", "sec": {"key": "special", "title": "Radial"}, "ord": 7, "ids": ["rdl-reset-all"], "labels": ["Reset all"], "endSlot": false, "dim": true, "parity": false},
    {"line": 8, "f": "rdl-item-which(보기 글)", "sec": {"key": "content"}, "ord": 1, "ids": ["rdl-item-which"], "labels": ["Item"], "endSlot": false, "dim": false, "parity": false},
    {"line": 9, "f": "rdl-item-label(textarea)", "sec": {"key": "content"}, "ord": 2, "ids": ["rdl-item-label"], "labels": ["Label"], "endSlot": false, "dim": false, "parity": false},
    {"line": 10, "f": "rdl-item-deg", "sec": {"key": "content"}, "ord": 3, "ids": ["rdl-item-deg"], "labels": ["Angle"], "endSlot": false, "dim": false, "parity": false},
    {"line": 11, "f": "rdl-item-dx · rdl-item-dy", "sec": {"key": "content"}, "ord": 4, "ids": ["rdl-item-dx", "rdl-item-dy"], "labels": ["Offset"], "full": {"rdl-item-dx": "Label offset", "rdl-item-dy": "Label offset"}, "endSlot": false, "dim": false, "parity": false},
    {"line": 12, "f": "rdl-item-reset", "sec": {"key": "content"}, "ord": 7, "ids": ["rdl-item-reset"], "labels": ["Reset item"], "endSlot": false, "dim": true, "parity": false},
    {"line": 13, "f": "#rdl-item-samples(.rdl-sample-btn · id 없음)", "sec": {"key": "content"}, "ord": 5, "ids": [], "labels": ["Presets"], "endSlot": false, "dim": false, "parity": false},
    {"line": 14, "f": "rdl-item-svg(textarea) · rdl-item-svg-apply · #rdl-item-svg-", "sec": {"key": "content"}, "ord": 6, "ids": ["rdl-item-svg", "rdl-item-svg-apply"], "labels": ["Apply SVG"], "endSlot": false, "dim": false, "parity": false},
    {"line": 24, "f": "rdl-center-{none,image,text,number}(_typeRow)", "sec": {"key": "special", "title": "Center"}, "ord": 1, "ids": [], "labels": ["Center"], "endSlot": false, "dim": false, "parity": false},
    {"line": 25, "f": "rdl-center-number", "sec": {"key": "special", "title": "Center"}, "ord": 4, "ids": ["rdl-center-number"], "labels": ["Center size"], "endSlot": false, "dim": false, "parity": false},
    {"line": 26, "f": "rdl-centerdx-number", "sec": {"key": "special", "title": "Center"}, "ord": 6, "ids": ["rdl-centerdx-number"], "labels": ["Center X"], "endSlot": false, "dim": false, "parity": false},
    {"line": 27, "f": "rdl-centerclip-{circle,none}(_typeRow)", "sec": {"key": "special", "title": "Center"}, "ord": 2, "ids": [], "labels": ["Clip"], "full": {"rdl-centerclip": "Clip content"}, "endSlot": false, "dim": false, "parity": false},
    {"line": 28, "f": "#rdl-center-samples(.rdl-sample-btn · id 없음)", "sec": {"key": "special", "title": "Center"}, "ord": 2, "ids": [], "labels": ["Center presets"], "endSlot": false, "dim": false, "parity": false},
    {"line": 29, "f": "rdl-label-{outside,below,inside,none}(_typeRow)", "sec": {"key": "special", "title": "Label"}, "ord": 1, "ids": [], "labels": ["Label position"], "endSlot": false, "dim": false, "parity": false},
    {"line": 30, "f": "rdl-labelgap-number", "sec": {"key": "special", "title": "Label"}, "ord": 5, "ids": ["rdl-labelgap-number"], "labels": ["Label gap"], "endSlot": false, "dim": false, "parity": false},
    {"line": 31, "f": "rdl-labelwidth-number", "sec": {"key": "special", "title": "Label"}, "ord": 4, "ids": ["rdl-labelwidth-number"], "labels": ["Label max width"], "endSlot": false, "dim": false, "parity": false}
  ] });
