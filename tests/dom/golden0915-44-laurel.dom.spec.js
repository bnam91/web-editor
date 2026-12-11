/* golden0915-44-laurel.dom.spec.js — 0.9.15 Component 목표 패널 정답지(f4 · 지디 B 261212) · ★지금 앱엔 빨이 맞음(시험 먼저 · 앱 손 0 · 판 0)
 *   정본 = ~/Downloads/goditor-0915-comp/ctgt/44.tsv Component 줄(md5 bbfa57e9) · 영어 라벨 = ctgt 11 열 «라벨 «…»» · 구운 셋 라벨 = LANE-IMPL-f4-0915 §B(EN/XR 줄) · 공용 = _golden0915-f4.js */
const { goldenBlock } = require('./_golden0915-f4.js');

goldenBlock('laurel', { add: "addLaurelBlock()", cls: 'laurel-block', blockTitle: 'Laurel',
  rows: [
    {"line": 3, "f": ".prop-cell-card[data-cell-idx] 머리 + .lrl-cell-toggle(content", "sec": {"key": "content"}, "ord": 1, "ids": [], "labels": [], "endSlot": false, "dim": false, "parity": false},
    {"line": 4, "f": "lrl-cell-gap-num-<i>", "sec": {"key": "content"}, "ord": 5, "ids": [], "labels": ["Leaf gap"], "endSlot": false, "dim": false, "parity": false},
    {"line": 5, "f": "lrl-cell-height-num-<i>", "sec": {"key": "content"}, "ord": 4, "ids": [], "labels": ["Leaf size"], "endSlot": false, "dim": false, "parity": false},
    {"line": 6, "f": ".lrl-cell-fill[data-cell](content|select 잎 채움)", "sec": {"key": "content"}, "ord": 2, "ids": [], "labels": ["Leaf fill"], "endSlot": false, "dim": false, "parity": false},
    {"line": 7, "f": "lrl-cell-leaf-<i>-{color,hex,alpha}", "sec": {"key": "content"}, "ord": 3, "ids": [], "labels": ["Leaf color"], "endSlot": false, "dim": true, "parity": false}
  ] });
