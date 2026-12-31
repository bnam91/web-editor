/* _c7-allow.d/10-L6-29.js — c7 L6 남은 줄(탑 261231 · 가름 f3 ddad24d5 · f8 파트리드 판) 29 그리드 · dstd 깃발 켬 L6 만(끔 = ALLOW['29'] 그대로) · 시험만 · 앱 0
   켬 = 다리 js/dstd/bridge/chart.js:22·35(29·55 Design Layout 차례 = 카탈로그 section-layout 줄 차례 · :28 GRID_PLACE · :30 CELLALL) 가 앱 칸(id 그대로)을 표준 Layout 절로 옮김 → «새» id · 옛 칸 꾸미기 라벨 Horizontal·Vertical = 표준 줄 lab(끔 허용 새 라벨에서 뺌) */
const BR = '다리 chart.js:35(gridSec.layout)', CAT = 'section-layout@main';
const NEW = [
  ['grd-width-number', `${CAT} rid dimensions-w only 29·37·55(sections.js:9753) · ${BR} 'dimensions-w:0-0'`],
  ['grd-width-number-scrub', `위 칸의 끌기 라벨(layoutSizeRowHTML · prop-grid.js:3405) · ${CAT} rid dimensions-w(sections.js:9753)`],
  ['grd-width-mode', `같은 너비 줄 안 Fixed/Fill(prop-grid.js:3407 mode.w · 다리 chart.js:32 주석 «0-1 Fixed/Fill 지디 261227 ⓔ6») · ${CAT} rid dimensions-w(sections.js:9753)`],
  ['grd-ratio', `${CAT} rid dimensions-w 끝 칸(sections.js:9753) · ${BR} 'dimensions-w:end'`],
  ['grd-cellpady-number', `${CAT} rid indiv-pad(sections.js:9810) · ${BR} 'indiv-pad'`],
  ['grd-cellpady-number-scrub', `위 칸의 끌기 라벨 · ${CAT} rid indiv-pad(sections.js:9810)`],
  ['grd-use-padx', `${CAT} rid exclude-padding(sections.js:9943) · ${BR} 'exclude-padding:0-0'`],
  ['grd-cellall-padding', `${CAT} rid grd-cellall-padding only 29·37·55(sections.js:10084) · 다리 chart.js:30 CELLALL 'grd-cellall-padding:0-0'`],
  ['grd-cellall-pad-chain', `${CAT} rid grd-cellall-padding 끝 칸(sections.js:10084) · 다리 chart.js:30 CELLALL 'grd-cellall-padding:end'`],
];
const LAB_OUT = [
  ['Horizontal', `옛 칸 꾸미기 라벨 → 켬 = 표준 줄 lab @lbl-horizontal-align(${CAT} rid grd-cellall-align only 29·37·55 · sections.js:10099) · 칸 grd-cellall-align 그대로(다리 chart.js:30 CELLALL) · 탑·f8 파트리드 판 261231 «같은 뿌리»`],
  ['Vertical', `옛 칸 꾸미기 라벨 → 켬 = 표준 줄 lab @lbl-vertical-align(${CAT} rid grd-cellall-valign only 29·37·55 · sections.js:10113) · 칸 grd-cellall-valign 그대로(다리 chart.js:30 CELLALL) · 탑·f8 파트리드 판 261231 «같은 뿌리»`],
];
module.exports = { on: { '29': { added: NEW, labelsAddedOut: LAB_OUT } } };
