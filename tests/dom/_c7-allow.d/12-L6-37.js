/* _c7-allow.d/12-L6-37.js — c7 L6 남은 줄(탑 261231 · 가름 f3 ddad24d5 · 대성 37 판 = 맞음 · 앱·다리 고침 0) 37 인포 · dstd 깃발 켬 L6 만(끔 = ALLOW['37'] 그대로) · 시험만 · 앱 0
   새 칸·라벨 = 29 와 같은 덩이(ifgSec = gridSec.layout 위 · 다리 chart.js:108) · ★세로 정렬 단추(#grd-valign-group) = 켬 drop(chart.js:110) → 절 밖 숨은 보관함(apply.js:100 holdOf · :206) — Layout 에 align6 없음 · 대신 c7-layout-rpqa «L6-37v» 산 잼(패널 안 하나 · 숨음 · 단추 top·middle·bottom · Position «자식» 세로 가운데 누름 → dataset.valign) · «없어도 됨» 아님 */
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
const VG = '다리 chart.js:110 ifgExc.layout.drop «[hidden]:has(> [role=group] [id={p}-valign-group])» → apply.js:206 보관함(노드·배선 남김) · prop-grid.js:4349 늘 숨김 · 보이는 집 = Position 정렬 «자식»(overlay-float.js:1388 _INNER_TARGET grid id 로 찾음) · 대성 판 261231 · 산 잼 = c7-layout-rpqa L6-37v';
module.exports = { on: { '37': {
  added: NEW, labelsAddedOut: LAB_OUT,
  addedOut: [['grd-flatten-cols', '켬 = Component 쪽 문서 줄(다리 chart.js:68 gridComp content \'grd-flatten-cols:0-0\' · :87 stateWhy · ifgComp = gridComp.content 위) → Design Layout 에 «새» 칸 아님']],
  removed: [['grd-valign-group', VG]],
  slot: [null, VG],
} } };
