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
| 50-5 | 50 · 50c | ko(component) | 0 | :48 한글 · :45 는 영어 | 빨(50) |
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
| 54-6 | 54 · 54i | text=Title · text=Undecided | 1 · 1 | :48 · :28 켬 영어 이미(f4 표 c4a80dc7 prop-qa 줄) | 지킴 |
| 54-7 | 54 · 54i | ko(component) | 0 | 위 영어 이미 · 남은 한글 있으면 = 이 패치 밖 → 바탕 덤프로 셈 뒤 지킴(아래 털어놓음 규칙) | 지킴 |

## 43 비교표(prop-comparison.js)
| 줄 | 장면 | 잴 것 | 켬 기대 | 바탕(9901) 근거 | 빨/지킴 |
|---|---|---|---|---|---|
| 43-1 | 43 · design 탭 | Appearance 절 머리(`.prop-section[data-sec="appearance"]` 머리 · `.prop-sec-head`) 안 `#cmp-app-eye` · `.ui-app-eye` | 0 | 카탈로그 sections.js:18 head endNot end-slot-app-eye ['43','67','72'] · 지디 261227 · card.js 43 note «깃발 card 켜면 … Appearance 머리 눈 안 그림» | 빨 기대 — ★단 바탕 초 공산: :221 headTools = FAMILY.card ? '' : appearanceHeadToolsHTML 이미 · D 덤프에서 바탕 켬 눈 0 이면 짝(빨→초) 아님 → 지킴 줄로 옮김(털어놓음) |
| 43-2 | 43 · design 탭 | Appearance 몸 Opacity·Corner radius 칸(`#cmp-rad-num`) | 1 | :221 appearanceSectionHTML | 지킴(눈만 빠지고 절 몸 그대로) |
| 43-3 | 43 · 끔 | `#cmp-app-eye` aria-disabled="true" | 1 | :221 끔 갈래 · _appearance-section.js:33 | 지킴(끔 바이트에 듦) |

## 셈
- 빨 기대 = 50-1~50-5(다섯) · 54-1·54-2(둘) · 43-1(하나 · 바탕 초 공산) = 8 · 지킴 = 나머지 + 끔 바이트 셋.
- 규칙: 바탕 D 덤프에서 이미 초인 빨 기대 줄 = 짝 아님 → 지킴으로 옮기고 털어놓음 한 줄(B 보기 전 · 넓힘 아님 · 앞 ㉯ C6·C7 꼴). 장면 못 세우면 «안 잼» 털어놓음(빼지 않음 · 지디 261231).
- 앞 card5054 기대에서 뺀 것: 54 Ticket 개수(2) · Verdict — 이 패치(감싸개 id) 밖이라 이번 셈 밖(바탕에 이미 든 영어인지 덤프가 말함).
- 낱말 자리 털어놓음: f4 표 c4a80dc7 에는 50 Caption·안내 줄이 없음(그 표 = 6c9c3d966 바탕 줄 · :54·:59 그림자만) → 50 글 = 대성 답 ②④(changes-v2 :4 «Cap→Caption» · gate1 :7 안내 글) 그대로.
