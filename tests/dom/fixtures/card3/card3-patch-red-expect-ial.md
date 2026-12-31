# 카드 패치 셋(50·54·43) — 빨 기대 · 탑-ial(기대 쓴 손 · 앱 손 아님) · 261231 · 탑 배정(지디)
앱 손 = 탑-b 가지 0.9.16_card-prep-9901(9901a529a 위) · ★B diff 안 봄 · 읽은 것 = 바탕 9901a529a 코드 · f4 낱말표 rp-card-en-table-f4.md c4a80dc7 · 대성 답 ④(rp-card50-gate1-tb.md · rp-card50-changes-v2-tb.md) · 카탈로그 sections.js · 앞 card5054 기대 0c5a2b25(T 06315981f · s0pos A 판 ✓)
T·대본 = 탑-h(이 md5 받은 뒤 · D 덤프 먼저 = 켬 card 50·54·43 + 끔 바이트) · 판정 = f8

## 공통
- 깃발 = `dstdApply.FAMILY.card`(apply.js:31 기본 켬 · :325). 켬 = 패널 그리기 «전»에 true · 끔 = false.
- 끔 = 세 블럭 패널 HTML 바이트가 A(그때 머리) 끔 고정본과 같음(id·값·배선·저장 무변 · 끔 바이트 0).
- 잼 꼴 = 앞 card5054 시험과 같음: text=<글>(패널 보이는 제 글 마디 개수) · id=<id>(document.getElementById 있고 보임) · sec=<절 머리> · ko(패널 보이는 글·title·aria 의 한글 낱 개수). 탭 = component(별말 없으면).
- 넣는 식 = 시험 나무 글만: 50 `addInnerCardBlock()` · 50c `addInnerCardBlock({ lines: [{type:'h2',text:'Head'},{type:'caption',text:'Small print'}] })` · 54 `addQABlock({})` · 54i `addQABlock({ items })` + `updateQABlock(id,{feedback})` · 43 = 시험 나무 비교표 넣는 식(앞 ctab 줄 시험 43 꼴). 장면 못 세움 = [전제] 빨(빨 셈 아님).

## 50 이너카드(prop-innercard.js)
| 줄 | 장면 | 잴 것 | 켬 기대 | 바탕(9901) 근거 | 빨/지킴 |
|---|---|---|---|---|---|
| 50-1 | 50c | text=Caption | 1 | :45 caption → 'Cap'(깃발 갈래 없음) | 빨 |
| 50-2 | 50c | text=Cap | 0 | 같음 | 빨 |
| 50-3 | 50 | text=Adding or removing lines isn't available here yet. Edit text above or on the canvas. | 1 | :48 prop-hint 한글만(깃발 갈래 없음) · 낱말 = 대성 답 ④(gate1 :7) | 빨 |
| 50-4 | 50 | id=icd-lines-hint | 1 | 바탕 js 에 icd-lines-hint 0(git grep) · 다리 열쇠 = card.js:101 content 에 없음 | 빨 |
| 50-5 | 50 · 50c | ko(component) | 0 | A 덤프 ko 0(on-50·on-50c component·design 둘 다 []) | 지킴(옮김 · 아래 털어놓음) |
| 50-6 | 50 | text=H2 · text=Body | 1 · 1 | :45 이미 영어 | 지킴 |
| 50-7 | 50 · 50c | text=Line | 0 | 줄 이름표 = 종류 이름(앞 기대 v2 note) | 지킴 |
| 50-8 | 50 | ko(design) | 0 | :54·:59 Shadow 켬 영어 이미 | 지킴 |

## 54 QA 카드(prop-qa.js)
| 줄 | 장면 | 잴 것 | 켬 기대 | 바탕(9901) 근거 | 빨/지킴 |
|---|---|---|---|---|---|
| 54-1 | 54i | id=qa-checklist | 1 | 바탕 js 에 id qa-checklist 0(canvas qa-block.js:139 은 class · 패널 아님) | 빨 |
| 54-2 | 54i | id=qa-feedback | 1 | 같음(qa-block.js:141 class) | 빨 |
| 54-3 | 54 | id=qa-checklist · id=qa-feedback | 0 · 0 | 항목·피드백 없으면 절째 숨김(:43 · :68) = 감싸개도 0 | 지킴 |
| 54-4 | 54i | sec=Checklist · sec=Feedback | 1 · 1 | :66 · :68 | 지킴 |
| 54-5 | 54 | sec=Checklist · sec=Feedback | 0 · 0 | 같음 | 지킴 |
| 54-6 | 54 · 54i | special 절 보이는 글(차례대로) | 54 = Ticket · Ticket · — · Title · — · Verdict · Undecided(절 머리 + [Ticket·—][Title·—][Verdict·Undecided]) / 54i = 그 Ticket 덩이 + Checklist · ☐ · Check one · ☐ · Check two · Feedback · Looks good | 카탈로그 4417ba7 section-component-54@main @dev47 · labels en(지디 270101 ② 확정) · 옛 A 실측 «Ticket · — · — · Undecided» = 이름표 없음 | 빨(지킴→빨 · 아래 털어놓음) |
| 54-7 | 54 · 54i | ko(component) | 0 | 위 영어 이미 · 남은 한글 있으면 = 이 패치 밖 → 바탕 덤프로 셈 뒤 지킴(아래 털어놓음 규칙) | 지킴 |

## 43 비교표(prop-comparison.js)
| 줄 | 장면 | 잴 것 | 켬 기대 | 바탕(9901) 근거 | 빨/지킴 |
|---|---|---|---|---|---|
| 43-1 | 43 · design·component | Appearance 절 머리 눈(`#cmp-app-eye` · `.ui-app-eye`) | 0 | A 덤프 on-43 eye n 0(머리 있음 · 눈 0) · :221 headTools 켬 '' · sections.js:18 endNot 43 | 지킴(옮김 · 아래 털어놓음) |
| 43-2 | 43 · design 탭 | Appearance 몸 Opacity·Corner radius 칸(`#cmp-rad-num`) | 1 | :221 appearanceSectionHTML | 지킴(눈만 빠지고 절 몸 그대로) |
| 43-3 | 43 · 끔 | `#cmp-app-eye` aria-disabled="true" | 1 | :221 끔 갈래 · _appearance-section.js:33 | 지킴(끔 바이트에 듦) |

## 셈
- 빨 기대 = 50-1~50-4(넷) · 54-1·54-2·54-6(셋) = 7 · 지킴 = 나머지(50-5·43-1 포함) + 끔 바이트(A off.json md5 d895c870 그대로).
- 규칙: 바탕 D 덤프에서 이미 초인 빨 기대 줄 = 짝 아님 → 지킴으로 옮기고 털어놓음 한 줄(B 보기 전 · 넓힘 아님 · 앞 ㉯ C6·C7 꼴). 장면 못 세우면 «안 잼» 털어놓음(빼지 않음 · 지디 261231).
- 앞 card5054 기대에서 뺀 것: 54 Ticket 개수(2) · Verdict — 이 패치(감싸개 id) 밖이라 이번 셈 밖(바탕에 이미 든 영어인지 덤프가 말함).
- 낱말 자리 털어놓음: f4 표 c4a80dc7 에는 50 Caption·안내 줄이 없음(그 표 = 6c9c3d966 바탕 줄 · :54·:59 그림자만) → 50 글 = 대성 답 ②④(changes-v2 :4 «Cap→Caption» · gate1 :7 안내 글) 그대로.

- ★털어놓음(261231 · A 덤프 card3-D-out-e8d5a89b6 본 뒤 · B 안 봄 · 앞 md5 3cc65174 갈음): 50-5(ko 0)·43-1(눈 0) = A 에서 이미 초 → 짝 아님 · 지킴으로 옮김(f8 판 · 지디 받음). 54-6 = «Title 1» 은 바탕 코드(prop-qa.js:48)만 보고 쓴 짐작 · A 켬 화면엔 Title 글 없음 → 빼지 않고 A 실측 글 그대로 지킴으로 바로잡음(지디 261231). 빨 8→6.
- ★털어놓음(270101 · 지디 270101 ② · 앞 md5 5df3eec9 갈음): 54-6 기대 글 = 카탈로그 4417ba7 section-component-54@main @dev47 줄(labels en) «Ticket|Ticket|—|Title|—|Verdict|Undecided» 로 갈음 · 54i 뒤 덩이 그대로 · A(56490ab46 승격 전) 화면엔 이름표 없음 → 54-6 지킴→빨 · 빨 6→7 · 탑-h spec 042a6e9b9 와 같은 글 · B 안 봄.
