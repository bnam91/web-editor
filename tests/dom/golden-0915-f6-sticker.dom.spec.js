/* golden-0915-f6-sticker.dom.spec.js — 0.9.15 목표 패널 «정답지» 초안(지디 06:0x B · 손 f6 · 스티커 계열 ctgt 59~66·73)
 *  정답 = 아이맥 ~/Downloads/goditor-0915-comp/ctgt/<번호>.tsv(13 열) 줄 그대로 — 목표 탭 Component 줄만:
 *   ① 칸 있음(조건부 칸·공용 «sticker» 줄 = 그 꼴에서 그려질 때만) ② 줄 라벨 = 11 열 첫 «라벨 «영어»»(LABEL-DISAMBIG-0915-EN · 지디 판정 넷 묶음)
 *   ③ 끝 슬롯(.prop-chain-btn[data-part="end-slot"]) = 글 0 + title 영어(Y5 주사위 · Y8 ＋ · ↺ · star+PLUS) ④ 흐림 = aria-disabled + 까닭 title · disabled 속성 0
 *   ⑤ Component 보기 절 차례 = ctgt 줄 차례(목표 절) ⑥ Component 보기 보이는 글 한글 0(P13) ⑦ 앱에 없는 칸 = 없음 ⑧ 콘솔 오류 0 ⑨ 값 낱말 영어(VALS) ⑩ 즐겨찾기 ✕ Delete(Remove/Delete 법)
 *  ★지금 앱(c249b77b9)엔 빨강이 맞음 — 시험 먼저(앱 손 = LANE-IMPL-f6-0915.md) · 판 0 · 데이터 = gen(ctgt 59 ecb55655 · 60 4314661d · 61 eea45c73 · 62 3efba41b · 63 38062fea · 64 83321b61 · 65 1b88d699 · 66 04168e16 · 73 023a02a2 · PREBAKE P13 title·option 덧 · 63/64 kind 줄 둘 덧) · 앞 62 b55e5476 · 63/64 a8c63221 · 65 b2f5e5b4 · 66 478ec272 · 73 4bfeea97) */
const { test, expect } = require('@playwright/test');
const { bootApp } = require('./_root-harness.js');
const { rpTab } = require('./_comp-tab.js');

const ICON_SVG = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><circle cx='12' cy='12' r='10' fill='currentColor'/></svg>";
const STK = (o) => `window.addStickerBlock(${o}); const b = [...document.querySelectorAll('#canvas .sticker-block')].pop(); window.selectBlock?.(b.id); window.showStickerProperties(b); window.__g6B = b;`;
const MK = {
  ICON: STK(`{ shape: 'icon', iconName: 'mdi:circle', svg: "${ICON_SVG}", size: 64 }`),
  COUNT: "window.addStickerBlock({ shape: 'circle' }); const b = [...document.querySelectorAll('#canvas .sticker-block')].pop(); b.dataset.count = '1'; window.renderStickerBlock?.(b); window.selectBlock?.(b.id); window.showStickerProperties(b); window.__g6B = b;",
};
const NAME = { '59': 'sticker-default', '60': 'sticker-text', '61': 'sticker-icon', '62': 'sticker-coin', '63': 'sticker-highlightB', '64': 'sticker-highlight', '65': 'sticker-arrow-line', '66': 'sticker-glow', '73': 'sticker-count' };
/* ctgt 줄 → 정답(gen · 손으로 고치지 말 것 · ctgt 가 바뀌면 다시 뽑음) */
const GOLD = {
"59": {
"mk": "{}",
"rows": [
{
"line": 2,
"common": true,
"sec": "special:Sticker",
"ids": [
"stk-fav-grid"
],
"lab": [
"Favorites"
],
"cond": [
"stk-fav-grid"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 3,
"common": true,
"sec": "content",
"ids": [
"stk-img-drop",
"stk-img-clear"
],
"lab": [
"Image"
],
"cond": [
"stk-img-drop",
"stk-img-clear"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 4,
"common": true,
"sec": "special:Burst",
"ids": [
"stk-burst-teeth-num",
"stk-burst-depth-num",
"stk-burst-round-num",
"stk-burst-ring"
],
"lab": [
"Points",
"Depth",
"End radius",
"Inner ring"
],
"cond": [
"stk-burst-teeth-num",
"stk-burst-depth-num",
"stk-burst-round-num",
"stk-burst-ring"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 39,
"common": false,
"sec": "kind",
"ids": [
"stk-shape-group"
],
"lab": [
"Shape"
],
"cond": [],
"end": [],
"title": {},
"dim": []
},
{
"line": 40,
"common": false,
"sec": "special:Sticker",
"ids": [
"stk-fav-add"
],
"lab": [
"Add to favorites"
],
"cond": [],
"end": [
"stk-fav-add"
],
"title": {
"stk-fav-add": "Add to favorites"
},
"dim": []
},
{
"line": 41,
"common": false,
"sec": "content",
"ids": [
"stk-mode-img"
],
"lab": [
"Image mode"
],
"cond": [
"stk-mode-img"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 42,
"common": false,
"sec": "content",
"ids": [
"stk-text"
],
"lab": [
"Text"
],
"cond": [
"stk-text"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 43,
"common": false,
"sec": "special:Mark",
"ids": [
"stk-ring-text",
"stk-sub-text"
],
"lab": [
"Ring text",
"Subtext"
],
"cond": [
"stk-ring-text",
"stk-sub-text"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 44,
"common": false,
"sec": "special:Mark",
"ids": [
"stk-ring-size-num"
],
"lab": [
"Ring text size"
],
"cond": [
"stk-ring-size-num"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 45,
"common": false,
"sec": "special:Mark",
"ids": [
"stk-ring-bc-color"
],
"lab": [
"Ring text color"
],
"cond": [
"stk-ring-bc-color"
],
"end": [],
"title": {},
"dim": []
}
],
"absent": []
},
"60": {
"mk": "{ shape: 'text' }",
"rows": [
{
"line": 2,
"common": true,
"sec": "special:Sticker",
"ids": [
"stk-fav-grid"
],
"lab": [
"Favorites"
],
"cond": [
"stk-fav-grid"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 3,
"common": true,
"sec": "content",
"ids": [
"stk-img-drop",
"stk-img-clear"
],
"lab": [
"Image"
],
"cond": [
"stk-img-drop",
"stk-img-clear"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 4,
"common": true,
"sec": "special:Burst",
"ids": [
"stk-burst-teeth-num",
"stk-burst-depth-num",
"stk-burst-round-num",
"stk-burst-ring"
],
"lab": [
"Points",
"Depth",
"End radius",
"Inner ring"
],
"cond": [
"stk-burst-teeth-num",
"stk-burst-depth-num",
"stk-burst-round-num",
"stk-burst-ring"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 39,
"common": false,
"sec": "kind",
"ids": [
"stk-shape-group"
],
"lab": [
"Shape"
],
"cond": [],
"end": [],
"title": {},
"dim": []
},
{
"line": 40,
"common": false,
"sec": "special:Sticker",
"ids": [
"stk-preset-select"
],
"lab": [
"Preset"
],
"cond": [
"stk-preset-select"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 41,
"common": false,
"sec": "special:Sticker",
"ids": [
"stk-fav-add"
],
"lab": [
"Add to favorites"
],
"cond": [],
"end": [
"stk-fav-add"
],
"title": {
"stk-fav-add": "Add to favorites"
},
"dim": []
}
],
"absent": []
},
"61": {
"mk": "ICON",
"rows": [
{
"line": 2,
"common": true,
"sec": "special:Sticker",
"ids": [
"stk-fav-grid"
],
"lab": [
"Favorites"
],
"cond": [
"stk-fav-grid"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 3,
"common": true,
"sec": "content",
"ids": [
"stk-img-drop",
"stk-img-clear"
],
"lab": [
"Image"
],
"cond": [
"stk-img-drop",
"stk-img-clear"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 4,
"common": true,
"sec": "content",
"ids": [
"stk-icon-replace"
],
"lab": [
"Icon"
],
"cond": [
"stk-icon-replace"
],
"end": [
"stk-icon-replace"
],
"title": {
"stk-icon-replace": "Choose icon"
},
"dim": []
},
{
"line": 5,
"common": true,
"sec": "special:Burst",
"ids": [
"stk-burst-teeth-num",
"stk-burst-depth-num",
"stk-burst-round-num",
"stk-burst-ring"
],
"lab": [
"Points",
"Depth",
"End radius",
"Inner ring"
],
"cond": [
"stk-burst-teeth-num",
"stk-burst-depth-num",
"stk-burst-round-num",
"stk-burst-ring"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 40,
"common": false,
"sec": "kind",
"ids": [
"stk-shape-group"
],
"lab": [
"Shape"
],
"cond": [],
"end": [],
"title": {},
"dim": []
},
{
"line": 42,
"common": false,
"sec": "special:Sticker",
"ids": [
"stk-fav-add"
],
"lab": [
"Add to favorites"
],
"cond": [],
"end": [
"stk-fav-add"
],
"title": {
"stk-fav-add": "Add to favorites"
},
"dim": []
}
],
"absent": [
"stk-preset-select"
]
},
"62": {
"mk": "{ shape: 'coin' }",
"rows": [
{
"line": 2,
"common": true,
"sec": "special:Sticker",
"ids": [
"stk-fav-grid"
],
"lab": [
"Favorites"
],
"cond": [
"stk-fav-grid"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 3,
"common": true,
"sec": "content",
"ids": [
"stk-img-drop",
"stk-img-clear"
],
"lab": [
"Image"
],
"cond": [
"stk-img-drop",
"stk-img-clear"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 4,
"common": true,
"sec": "special:Burst",
"ids": [
"stk-burst-teeth-num",
"stk-burst-depth-num",
"stk-burst-round-num",
"stk-burst-ring"
],
"lab": [
"Points",
"Depth",
"End radius",
"Inner ring"
],
"cond": [
"stk-burst-teeth-num",
"stk-burst-depth-num",
"stk-burst-round-num",
"stk-burst-ring"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 39,
"common": false,
"sec": "special:Sticker",
"ids": [
"stk-fav-add"
],
"lab": [
"Add to favorites"
],
"cond": [],
"end": [
"stk-fav-add"
],
"title": {
"stk-fav-add": "Add to favorites"
},
"dim": [
"stk-fav-add"
]
},
{
"line": 40,
"common": false,
"sec": "special:Coin",
"ids": [
"stk-coin-metal"
],
"lab": [
"Material"
],
"cond": [],
"end": [],
"title": {},
"dim": []
},
{
"line": 41,
"common": false,
"sec": "special:Coin",
"ids": [
"stk-coin-face-row",
"stk-coin-side-row"
],
"lab": [
"Face color",
"Rim color"
],
"cond": [
"stk-coin-face-row",
"stk-coin-side-row"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 42,
"common": false,
"sec": "special:Coin",
"ids": [
"stk-coin-glyph",
"stk-coin-glyphs"
],
"lab": [
"Symbol"
],
"cond": [],
"end": [],
"title": {},
"dim": []
},
{
"line": 43,
"common": false,
"sec": "special:Coin",
"ids": [
"stk-coin-k-num",
"stk-coin-gloss-num",
"stk-coin-blur-num"
],
"lab": [
"Thickness",
"Gloss",
"Blur"
],
"cond": [],
"end": [],
"title": {},
"dim": []
},
{
"line": 44,
"common": false,
"sec": "special:Coin",
"ids": [
"stk-coin-seed"
],
"lab": [
"Pattern"
],
"cond": [],
"end": [],
"title": {},
"dim": []
},
{
"line": 45,
"common": false,
"sec": "special:Coin",
"ids": [
"stk-coin-reroll"
],
"lab": [
"Reroll"
],
"cond": [],
"end": [
"stk-coin-reroll"
],
"title": {
"stk-coin-reroll": "Reroll"
},
"dim": []
},
{
"line": 46,
"common": false,
"sec": "special:Coin",
"ids": [
"stk-coin-lock"
],
"lab": [
"Lock angle"
],
"cond": [],
"end": [],
"title": {},
"dim": []
}
],
"absent": []
},
"63": {
"mk": "{ shape: 'highlightB' }",
"rows": [
{
"line": 2,
"common": true,
"sec": "special:Sticker",
"ids": [
"stk-fav-grid"
],
"lab": [
"Favorites"
],
"cond": [
"stk-fav-grid"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 3,
"common": true,
"sec": "content",
"ids": [
"stk-img-drop",
"stk-img-clear"
],
"lab": [
"Image"
],
"cond": [
"stk-img-drop",
"stk-img-clear"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 4,
"common": true,
"sec": "special:Burst",
"ids": [
"stk-burst-teeth-num",
"stk-burst-depth-num",
"stk-burst-round-num",
"stk-burst-ring"
],
"lab": [
"Points",
"Depth",
"End radius",
"Inner ring"
],
"cond": [
"stk-burst-teeth-num",
"stk-burst-depth-num",
"stk-burst-round-num",
"stk-burst-ring"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 5,
"common": true,
"sec": "special:Highlight",
"ids": [
"stk-hlb-doodle-group"
],
"lab": [
"Doodle"
],
"cond": [
"stk-hlb-doodle-group"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 6,
"common": true,
"sec": "special:Highlight",
"ids": [
"stk-hlb-style-group"
],
"lab": [
"Style"
],
"cond": [
"stk-hlb-style-group"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 7,
"common": true,
"sec": "special:Highlight",
"ids": [
"stk-hlb-thick-num",
"stk-hlb-amp-num",
"stk-hlb-period-num"
],
"lab": [
"Highlighter weight",
"Amplitude",
"Period"
],
"cond": [
"stk-hlb-thick-num",
"stk-hlb-amp-num",
"stk-hlb-period-num"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 42,
"common": false,
"sec": "kind",
"ids": [
"stk-shape-group"
],
"lab": [
"Shape"
],
"cond": [],
"end": [],
"title": {},
"dim": []
},
{
"line": 43,
"common": false,
"sec": "special:Sticker",
"ids": [
"stk-fav-add"
],
"lab": [
"Add to favorites"
],
"cond": [],
"end": [
"stk-fav-add"
],
"title": {
"stk-fav-add": "Add to favorites"
},
"dim": [
"stk-fav-add"
]
}
],
"absent": []
},
"64": {
"mk": "{ shape: 'highlight' }",
"rows": [
{
"line": 2,
"common": true,
"sec": "special:Sticker",
"ids": [
"stk-fav-grid"
],
"lab": [
"Favorites"
],
"cond": [
"stk-fav-grid"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 3,
"common": true,
"sec": "content",
"ids": [
"stk-img-drop",
"stk-img-clear"
],
"lab": [
"Image"
],
"cond": [
"stk-img-drop",
"stk-img-clear"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 4,
"common": true,
"sec": "special:Burst",
"ids": [
"stk-burst-teeth-num",
"stk-burst-depth-num",
"stk-burst-round-num",
"stk-burst-ring"
],
"lab": [
"Points",
"Depth",
"End radius",
"Inner ring"
],
"cond": [
"stk-burst-teeth-num",
"stk-burst-depth-num",
"stk-burst-round-num",
"stk-burst-ring"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 5,
"common": true,
"sec": "special:Highlight",
"ids": [
"stk-hlb-doodle-group"
],
"lab": [
"Doodle"
],
"cond": [
"stk-hlb-doodle-group"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 6,
"common": true,
"sec": "special:Highlight",
"ids": [
"stk-hlb-style-group"
],
"lab": [
"Style"
],
"cond": [
"stk-hlb-style-group"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 7,
"common": true,
"sec": "special:Highlight",
"ids": [
"stk-hlb-thick-num",
"stk-hlb-amp-num",
"stk-hlb-period-num"
],
"lab": [
"Highlighter weight",
"Amplitude",
"Period"
],
"cond": [
"stk-hlb-thick-num",
"stk-hlb-amp-num",
"stk-hlb-period-num"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 42,
"common": false,
"sec": "kind",
"ids": [
"stk-shape-group"
],
"lab": [
"Shape"
],
"cond": [],
"end": [],
"title": {},
"dim": []
},
{
"line": 43,
"common": false,
"sec": "special:Sticker",
"ids": [
"stk-fav-add"
],
"lab": [
"Add to favorites"
],
"cond": [],
"end": [
"stk-fav-add"
],
"title": {
"stk-fav-add": "Add to favorites"
},
"dim": []
}
],
"absent": []
},
"65": {
"mk": "{ shape: 'arrow' }",
"rows": [
{
"line": 2,
"common": true,
"sec": "special:Sticker",
"ids": [
"stk-fav-grid"
],
"lab": [
"Favorites"
],
"cond": [
"stk-fav-grid"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 3,
"common": true,
"sec": "content",
"ids": [
"stk-img-drop",
"stk-img-clear"
],
"lab": [
"Image"
],
"cond": [
"stk-img-drop",
"stk-img-clear"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 4,
"common": true,
"sec": "special:Burst",
"ids": [
"stk-burst-teeth-num",
"stk-burst-depth-num",
"stk-burst-round-num",
"stk-burst-ring"
],
"lab": [
"Points",
"Depth",
"End radius",
"Inner ring"
],
"cond": [
"stk-burst-teeth-num",
"stk-burst-depth-num",
"stk-burst-round-num",
"stk-burst-ring"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 39,
"common": false,
"sec": "special:Sticker",
"ids": [
"stk-fav-add"
],
"lab": [
"Add to favorites"
],
"cond": [],
"end": [
"stk-fav-add"
],
"title": {
"stk-fav-add": "Add to favorites"
},
"dim": [
"stk-fav-add"
]
},
{
"line": 40,
"common": false,
"sec": "special:Arrow Line",
"ids": [
"stk-arrow-kind",
"stk-arrow-head",
"stk-arrow-tip"
],
"lab": [
"Type",
"Arrowhead"
],
"cond": [],
"end": [],
"title": {},
"dim": []
},
{
"line": 41,
"common": false,
"sec": "special:Arrow Line",
"ids": [
"stk-arrow-bend-num"
],
"lab": [
"Bend"
],
"cond": [
"stk-arrow-bend-num"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 42,
"common": false,
"sec": "special:Arrow Line",
"ids": [
"stk-arrow-reroll"
],
"lab": [
"Reroll"
],
"cond": [
"stk-arrow-reroll"
],
"end": [
"stk-arrow-reroll"
],
"title": {
"stk-arrow-reroll": "Reroll"
},
"dim": []
}
],
"absent": []
},
"66": {
"mk": "{ shape: 'glow' }",
"rows": [
{
"line": 2,
"common": true,
"sec": "special:Sticker",
"ids": [
"stk-fav-grid"
],
"lab": [
"Favorites"
],
"cond": [
"stk-fav-grid"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 3,
"common": true,
"sec": "content",
"ids": [
"stk-img-drop",
"stk-img-clear"
],
"lab": [
"Image"
],
"cond": [
"stk-img-drop",
"stk-img-clear"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 4,
"common": true,
"sec": "special:Burst",
"ids": [
"stk-burst-teeth-num",
"stk-burst-depth-num",
"stk-burst-round-num",
"stk-burst-ring"
],
"lab": [
"Points",
"Depth",
"End radius",
"Inner ring"
],
"cond": [
"stk-burst-teeth-num",
"stk-burst-depth-num",
"stk-burst-round-num",
"stk-burst-ring"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 39,
"common": false,
"sec": "special:Sticker",
"ids": [
"stk-fav-add"
],
"lab": [
"Add to favorites"
],
"cond": [],
"end": [
"stk-fav-add"
],
"title": {
"stk-fav-add": "Add to favorites"
},
"dim": [
"stk-fav-add"
]
}
],
"absent": []
},
"73": {
"mk": "COUNT",
"rows": [
{
"line": 2,
"common": false,
"sec": "kind",
"ids": [
"stk-count-presets"
],
"lab": [
"Preset"
],
"cond": [],
"end": [],
"title": {},
"dim": []
},
{
"line": 3,
"common": false,
"sec": "special:Marking",
"ids": [
"stk-count-style",
"stk-count-shape"
],
"lab": [
"Style",
"Shape"
],
"cond": [],
"end": [],
"title": {},
"dim": []
},
{
"line": 4,
"common": false,
"sec": "special:Marking",
"ids": [
"stk-count-glyph"
],
"lab": [
"Icon"
],
"cond": [
"stk-count-glyph"
],
"end": [],
"title": {},
"dim": []
},
{
"line": 5,
"common": false,
"sec": "special:Marking",
"ids": [
"stk-count-icon-pick"
],
"lab": [
"Icon"
],
"cond": [
"stk-count-icon-pick"
],
"end": [
"stk-count-icon-pick"
],
"title": {
"stk-count-icon-pick": "Choose icon"
},
"dim": []
},
{
"line": 6,
"common": false,
"sec": "content",
"ids": [
"stk-count-label",
"stk-count-label-pos"
],
"lab": [
"Label",
"Label position"
],
"cond": [],
"end": [],
"title": {},
"dim": []
},
{
"line": 7,
"common": false,
"sec": "special:Marking",
"ids": [
"stk-count-start"
],
"lab": [
"Start number"
],
"cond": [],
"end": [],
"title": {},
"dim": []
},
{
"line": 8,
"common": false,
"sec": "special:Marking",
"ids": [
"stk-count-renumber"
],
"lab": [
"Renumber"
],
"cond": [],
"end": [
"stk-count-renumber"
],
"title": {
"stk-count-renumber": "Renumber"
},
"dim": []
},
{
"line": 13,
"common": false,
"sec": "special:Marking",
"ids": [
"stk-count-group"
],
"lab": [
"Apply to section"
],
"cond": [],
"end": [],
"title": {},
"dim": []
}
],
"absent": []
}
};

/* 값 낱말(P13-REMAIN 네갭 2e2fa2d1 · f6 14 줄 · ctgt 11 열 «값 «옛 → 새»» · CTGT-F6-OPTS-0915.json a68d0ebb) — 이름 = title · aria-label · 글 차례 · 빼기 0
 *  ★짐작(§5-5 지디 판정 전) = Scribble · Brush · Double underline · Scratch · Letter · Transparent — 판정 나면 이 표만 고침 */
const VALS = {
  '60': [{ id: 'stk-preset-select', first: 'Choose preset…' }],
  '62': [{ id: 'stk-coin-metal', want: ['Gold', 'Silver', 'Custom'] }, { id: 'stk-coin-glyphs', want: ['$', '₩', 'P', '%', 'None'] }],
  '63': [{ id: 'stk-hlb-doodle-group', want: ['Scribble', 'Brush', 'Circle', 'Double underline', 'Scratch'], cond: true }],
  '64': [{ id: 'stk-hlb-doodle-group', want: ['Scribble', 'Brush', 'Circle', 'Double underline', 'Scratch'], cond: true }],
  '73': [{ id: 'stk-count-style', want: ['Number', 'Letter', 'Icon'] }, { id: 'stk-count-shape', want: ['Circle', 'Square', 'Transparent'] }],
};
const readVals = (page, id) => page.evaluate((id) => {
  const e = document.getElementById(id); if (!e) return null;
  if (e.tagName === 'SELECT') return { opts: [...e.options].map((o) => o.textContent.trim()), first: e.options[0]?.textContent.trim() || '' };
  return { opts: [...e.querySelectorAll('button')].map((b) => (b.getAttribute('title') || b.getAttribute('aria-label') || b.textContent).trim()) };
}, id);

async function scene(page, mk) {
  await page.setViewportSize({ width: 1500, height: 1100 });
  const errs = await bootApp(page);
  await page.evaluate(async (mk) => {
    const c = document.getElementById('canvas'); c.querySelectorAll('.section-block').forEach((s) => s.remove()); const sec = await window.addSection();
    window.deselectAll?.(); window.selectSection(sec);
    await new Function(`return (async () => { ${mk} })()`)();
  }, mk);
  await page.waitForFunction(() => !!window.__g6B && !!document.querySelector('#panel-right .prop-block-label'), null, { timeout: 15000 });
  return errs;
}

/* Component 보기 읽기: 절 차례 · 칸마다 라벨 글·끝 슬롯·흐림 · 보이는 한글 */
const readComp = (page, ids) => page.evaluate((ids) => {
  const body = document.querySelector('#panel-right .panel-body') || document.getElementById('panel-right');
  const isComp = (s) => ['content', 'kind', 'special'].includes(s.dataset.sec) && !['GIF', 'Layout Guide'].includes(s.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim());
  const secs = [...body.querySelectorAll('.prop-section[data-sec]')].filter((s) => isComp(s) && s.getClientRects().length)
    .map((s) => s.dataset.sec === 'special' ? 'special:' + (s.querySelector(':scope > .prop-sec-head .prop-sec-title-text')?.textContent.trim() || '') : s.dataset.sec);
  const F = {};
  for (const id of ids) {
    const e = document.getElementById(id); if (!e) { F[id] = null; continue; }
    const row = e.closest('.prop-row, .prop-color-row, .ui-lay-slot-num, .prop-check, [role="group"]') || e.parentElement;
    const txt = [...(row ? row.querySelectorAll('.prop-label, .prop-field-label, label, .prop-sec-title-text') : [])].map((x) => x.textContent.trim()).join(' | ');
    const end = e.matches('[data-part="end-slot"]') || !!e.closest('[data-part="end-slot"]');
    F[id] = { vis: e.getClientRects().length > 0, txt, aria: e.getAttribute('aria-label') || '', title: e.getAttribute('title') || '', end, own: e.textContent.trim(),
      ariaDis: e.getAttribute('aria-disabled'), dis: e.hasAttribute('disabled') };
  }
  const hangul = [...body.querySelectorAll('.prop-section[data-sec]')].filter((s) => isComp(s) && s.getClientRects().length)
    .flatMap((s) => [...s.querySelectorAll('.prop-label, .prop-field-label, .prop-sec-title-text, label, button, option:checked')])
    .filter((x) => x.getClientRects().length && /[가-힣]/.test(x.textContent)).map((x) => x.textContent.trim().slice(0, 24));
  return { secs, F, hangul };
}, ids);

for (const [n, g] of Object.entries(GOLD)) {
  test(`G6 ${n} ${NAME[n]} — 0.9.15 목표 Component 패널 = ctgt ${n}.tsv`, async ({ page }) => {
    const errs = await scene(page, MK[g.mk] || STK(g.mk));
    const tab = page.locator('#panel-right .prop-panel-tabs [data-rp-tab="component"]');
    await expect(tab, `${n} Component 탭 산(흐림 아님)`).toBeEnabled();
    await rpTab(page, 'component');
    const ids = [...new Set(g.rows.flatMap((r) => r.ids).concat(g.absent))];
    const R = await readComp(page, ids);
    /* ⑤ 절 차례 = ctgt 줄 차례(그 꼴에 그려진 절만 · 순서 부분열) */
    const want = [...new Set(g.rows.map((r) => r.sec))].filter((s) => R.secs.includes(s));
    expect(R.secs.filter((s) => want.includes(s)).filter((s, i, a) => a.indexOf(s) === i), `${n} ⑤ 절 차례(ctgt 목표 절 줄 차례)`).toEqual(want);
    for (const r of g.rows) {
      for (const id of r.ids) {
        const f = R.F[id], where = `${n}.tsv:${r.line} #${id}`;
        if (r.cond.includes(id) && !f) continue;   // 조건부 칸 = 그 꼴·상태에서 안 그려지면 건너뜀
        expect(f, `${where} ① 칸 있음`).not.toBeNull();
        expect(r.lab.some((w) => (f.txt + ' | ' + f.aria + ' | ' + f.title).includes(w)), `${where} ② 영어 라벨 ${r.lab.join(' · ')} ∈ «${f.txt}» aria «${f.aria}» title «${f.title}»`).toBe(true);
        if (r.end.includes(id)) {
          expect(f.end, `${where} ③ 끝 슬롯(data-part=end-slot)`).toBe(true);
          expect(f.own, `${where} ③ 끝 슬롯 글 0(아이콘만)`).toBe('');
          expect(f.title, `${where} ③ title`).toBe(r.title[id]);
        }
        if (r.dim.includes(id)) {
          expect(f.ariaDis, `${where} ④ 흐림 = aria-disabled`).toBe('true');
          expect(f.dis, `${where} ④ disabled 속성 0(맥 hover 까닭 살림)`).toBe(false);
          expect(f.title.trim().length > 0, `${where} ④ 까닭 title 있음`).toBe(true);
        }
      }
    }
    for (const id of g.absent) expect(R.F[id], `${n} ⑦ 앱에 없는 칸 #${id} = 없음`).toBeNull();
    /* ⑩ 즐겨찾기 ✕(.stk-fav-del) = 통째 지우기 → title «Delete» · 글 0(지디 Remove/Delete 법 10:0x · 즐겨찾기 있을 때만) */
    const fd = await page.evaluate(() => [...document.querySelectorAll('#panel-right .stk-fav-del')].map((e) => ({ t: e.getAttribute('title') || e.getAttribute('aria-label') || '', own: e.textContent.trim() })));
    for (const [i, x] of fd.entries()) { expect(x.t, `${n} ⑩ .stk-fav-del[${i}] title Delete`).toBe('Delete'); expect(x.own, `${n} ⑩ .stk-fav-del[${i}] 글 0(✕ 아이콘)`).toBe(''); }
    /* ⑨ 값 낱말 = 영어(P13-REMAIN) */
    for (const v of VALS[n] || []) {
      const got = await readVals(page, v.id);
      if (v.cond && !got) continue;
      expect(got, `${n} ⑨ 값 칸 #${v.id} 있음`).not.toBeNull();
      if (v.first) expect(got.first, `${n} ⑨ #${v.id} 첫 option = ${v.first}`).toBe(v.first);
      if (v.want) expect(got.opts, `${n} ⑨ #${v.id} 값 = ${v.want.join(' · ')}`).toEqual(v.want);
    }
    expect(R.hangul, `${n} ⑥ Component 보기 보이는 글 한글 0(P13)`).toEqual([]);
    expect(errs, errs.join(' | ')).toEqual([]);
  });
}
