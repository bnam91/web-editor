/* golden0915-35-step.dom.spec.js — 0.9.15 Component 목표 패널 정답지(f4 · 지디 B 261212) · ★지금 앱엔 빨이 맞음(시험 먼저 · 앱 손 0 · 판 0)
 *   정본 = ~/Downloads/goditor-0915-comp/ctgt/35.tsv Component 줄(md5 36521341) · 영어 라벨 = ctgt 11 열 «라벨 «…»» · 구운 셋 라벨 = LANE-IMPL-f4-0915 §B(EN/XR 줄) · 공용 = _golden0915.js */
const { goldenBlock } = require('./_golden0915.js');

goldenBlock('step', { add: "addStepBlock()", cls: 'step-block', blockTitle: 'Step',
  rows: [
    {"line": 3, "f": "stb-style", "sec": {"key": "kind"}, "ord": 1, "ids": ["stb-style"], "labels": ["Style"], "endSlot": false, "dim": false, "parity": false},
    {"line": 4, "f": "stb-orient", "sec": {"key": "special", "title": "Step"}, "ord": 1, "ids": ["stb-orient"], "labels": ["Direction"], "endSlot": false, "dim": false, "parity": false, "values": ["Vertical", "Horizontal"]},
    {"line": 5, "f": "stb-align-group: kind|button 왼쪽 정렬·가운데 정렬·오른쪽 정렬·세로로 쌓기", "sec": {"key": "special", "title": "Step"}, "ord": 5, "ids": ["stb-align-group"], "labels": ["Step layout"], "endSlot": false, "dim": false, "parity": false},
    {"line": 6, "f": "#stb-step-chips: content|button 스텝 n·전체(data-step-chip)", "sec": {"key": "content"}, "ord": 1, "ids": [], "labels": [], "endSlot": false, "dim": false, "parity": false, "values": ["All"]},
    {"line": 7, "f": "stb-add-step", "sec": {"key": "content"}, "ord": null, "ids": ["stb-add-step"], "labels": [], "endSlot": false, "dim": false, "parity": false, "title": "Add item"},
    {"line": 8, "f": ".stb-title-input · .stb-desc-input · .stb-del-btn(항목 카드 .stb", "sec": {"key": "content"}, "ord": 2, "ids": [], "labels": ["Title", "Description"], "endSlot": false, "dim": false, "parity": false},
    {"line": 9, "f": "stb-desc-size-number", "sec": {"key": "special", "title": "Colors"}, "ord": 3, "ids": ["stb-desc-size-number"], "labels": ["Description size"], "endSlot": false, "dim": false, "parity": false, "title": "Description size"},
    {"line": 10, "f": "stb-num-color-{color,hex,alpha}", "sec": {"key": "special", "title": "Colors"}, "ord": 2, "ids": [], "labels": ["Badge text color"], "endSlot": false, "dim": false, "parity": false},
    {"line": 11, "f": "stb-title-color-{color,hex,alpha}", "sec": {"key": "special", "title": "Colors"}, "ord": 2, "ids": [], "labels": ["Title color"], "endSlot": false, "dim": false, "parity": false},
    {"line": 12, "f": "stb-desc-color-{color,hex,alpha}", "sec": {"key": "special", "title": "Colors"}, "ord": 2, "ids": [], "labels": ["Description color"], "endSlot": false, "dim": false, "parity": false},
    {"line": 13, "f": "stb-start-number", "sec": {"key": "special", "title": "Step"}, "ord": 1, "ids": ["stb-start-number"], "labels": ["Start"], "endSlot": false, "dim": false, "parity": false},
    {"line": 14, "f": "stb-badge-fmt-select", "sec": {"key": "special", "title": "Step"}, "ord": 2, "ids": ["stb-badge-fmt-select"], "labels": ["Number style"], "endSlot": false, "dim": false, "parity": false, "title": "Number style"}
  ] });
