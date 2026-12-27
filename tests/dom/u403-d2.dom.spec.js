/* u403-d2 — U403 T1 1파 빨강 시험(공용 자리 · 시험 손 S1 · 덩이 D2) · 자리 6 · 모두 root «다»(문서 쪽: rest 칸·비율·줄/머리 차례)
 * 자리 하나 = test 하나(제목 «U### <kind> <target>») · root 다 = 다 잰 뒤 test.fail()(«[M0 전 빨강=예상]» · 판정은 문서 판 합친 뒤) · 블럭 = blocks_fix 처음·가운데·끝 + 다른 묶음마다 하나(ng/ngc = 82/83 같은 패널)
 * 기대값 = 앱 js/dstd/sections.js 를 시험이 돌 때 import(문서 rows·ends·rid) — 하드코딩 0 · 판정 함수·블럭 넣기 = tests/dom/_u403-S1.js
 * rest 자리 sig·subj = 감사(skel-tools compare «칸 더함(rest)»)가 본 덩이와 그 안 조작 — 6ffa1c85c 헤드리스에서 잰 «무엇»(기대값 아님): 문서 판 뒤 그 조작이 문서 줄 안·보임 · rest 에 그 덩이 0
 * 음성 대조(neg) = 같은 판정 함수를 문서대로 그려지는 칸에 걸어 초록 · test.fail 0
 * U403_NOFAIL=1 = test.fail 안 붙임(실패 글 읽기용) */
const { test } = require('@playwright/test');
const { runSpot } = require('./_u403-S1.js');

const SPOTS = [
  {"u":"U011","kind":"칸 더함(rest)","target":"section-fill@main/rest","detail":"문서 밖 앱 덩이 ui-fill · 칸 1 · «»","blocks":["01","15","74","32","43"],"sig":["ui-fill",""],"subj":{"15":["asset-fill-eye"],"32":["grb-fillsec-remove"],"43":["INPUT.prop-color-hex[Color]"],"74":["sec-fill-eye"],"01":["txt-fill-eye"]}},
  {"u":"U036","kind":"칸 더함(rest)","target":"section-fill@main/rest","detail":"문서 밖 앱 덩이 ui-fill-slot · 칸 2 · «CheckerShow checker»","blocks":["14","18","74"],"sig":["ui-fill-slot","CheckerShow checker"],"subj":{"14":["asset-bg-img-empty","asset-checker-tone-on"],"18":["asset-bg-img-empty","asset-checker-tone-on"],"74":["sec-bg-img-empty"]}},
  {"u":"U059","kind":"칸 더함(rest)","target":"section-fill@main/rest","detail":"문서 밖 앱 덩이 ui-fill-slot · 칸 1 · «Checker Show checker»","blocks":["28","48","83"],"sig":["ui-fill-slot","Checker Show checker"],"subj":{"28":["ss-bg-img-empty"],"48":["ss-bg-img-empty"],"83":["ss-bg-img-empty"]}},
  {"u":"U099","kind":"칸 더함(rest)","target":"section-fill@main/rest","detail":"문서 밖 앱 덩이 ui-fill · 칸 4 · «%»","blocks":["45","x:showTableCellProperties"],"sig":["ui-fill","%"],"subj":{"45":["brg-color","brg-hex","brg-alpha","brg-fill-eye"],"x:showTableCellProperties":["tblc-color","tblc-color-hex","tblc-color-alpha","tblc-fill-eye","tblc-fill-remove"]}},
  {"u":"U122","closed": "blk61 142d47bd8 전수 통 = 앱 고침(지디 261228)", "kind":"칸 더함(rest)","target":"section-fill@main/rest","detail":"문서 밖 앱 덩이 sec-fx-row · 칸 1 · «Effects-메시 그라데이션노트 무늬파티클»","blocks":["70","71","74"],"sig":["sec-fx-row","Effects-메시 그라데이션노트 무늬파티클"],"subj":{"70":["sec-fx-select"],"71":["sec-fx-select"],"74":["sec-fx-select"]}},
  {"u":"음성 rest","kind":"칸 더함(rest)","target":"section-fill@main/rest","detail":"01 Fill = txt-color-hex 문서 줄 안 · Checker 덩이 rest 에 없음","blocks":["01"],"sig":["ui-fill-slot","CheckerShow checker"],"subj":{"01":["txt-color-hex"]},"neg":true},
];

test.describe('U403 D2 (S1)', () => {
  for (const sp of SPOTS) {
    test(sp.neg ? `${sp.u} ${sp.target} — ${sp.detail}` : (sp.closed ? `${sp.u} ${sp.kind} ${sp.target} [앱 고침으로 닫힘 · ${sp.closed}]` : `${sp.u} ${sp.kind} ${sp.target} [M0 전 빨강=예상]`), async ({ page }) => {
      test.setTimeout(180000);
      await runSpot(test, page, sp);
    });
  }
});
