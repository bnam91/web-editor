# 형광펜 title 켬 영어 — 빨 시험 기대 (s0pos · 261230 · 지디 배정 ② · 쓴 이 f3 · 판정 f8)
바탕: 대성 낱말 grade-in/frame-k-scope-ans-ds.md(5aba53ab) «진짜로 남은 것 셋» 1 = 형광펜 (글자 길이만큼 …) · _typo-section.js · 켬 영어 `Highlight (as wide as the text — or just the selected text)` · 앱 js/css 안 읽음 · f3 일터 diff 안 봄
★털어놓음: 탑이 전한 f3 켬 조건(공용 글자 절 = 깃발 어느 하나라도 켬이면 영어)을 받음 → 그 장면을 [판정 any] 따로 시험으로 둠(뜻이 맞는지 = f8 판)
A = 3e954b8f9 · B = f3 가지(탑이 줌)
장면: 부팅 → 깃발 꼴 맞춤 → 섹션 하나 + addTextBlock('body') → openPanelForBlock → 패널 멎음 → Design 탭·Component 탭 둘 다 · 접힘 폄(앱 접기 단추 누름)
잴 것(#panel-right 안 title 속성 전부 · 두 탭 모음): EN = title === 위 영어 글자째 개수 · KO = title 이 «형광펜» 으로 시작 개수
[전제] 장면마다: 블럭 지음 · 패널 = 그 블럭 · EN + KO ≥ 1(형광펜 자리가 패널에 있음 · 없으면 «장면 못 세움»)
양성 대조: 패널에 title «형광펜 탐침» span 하나 심음 → KO 셈이 1 늚
| 시험 | 깃발 | 기대 A | 기대 B |
|---|---|---|---|
| H-all | 다 켬 | 빨(EN 0 · KO ≥1) | EN ≥1 · KO 0 |
| H-text | text-block 든 묶음 하나만 켬 | 빨 | EN ≥1 · KO 0 |
| H-other [판정 any] | text-block 없는 묶음 하나만 켬(card · 없으면 FAMILY 첫 남 묶음) | 빨 | EN ≥1 · KO 0 (공용 절 = any 꼴일 때 · 뜻 판 f8) |
| H-off ⓒ | 다 끔 | 초(KO ≥1 · EN 0 · 바이트 = 고정본) | 초(같음) |
ⓒ 바이트: 다 끔 장면에서 KO title 든 요소의 가장 가까운 .prop-section outerHTML(블럭 id 는 «ID» 로 걷음 · 두 탭 각각) = A 덤프 고정본(tests/dom/fixtures/hilite/off-3e954b8f9.json · 먼저 지수 D 판 ROOT=A 로 뜸 · 고정본 들어온 뒤 T 커밋) · 패널 통째 아님(늦게 차는 칸 흔들림 막이 · 고친 자리 절만)
f8 권(탑 전함) 받음: ⓐ = H-text · ⓑ = H-other(any 증명) · ⓒ = H-off · H-all 은 덧(다 켬 감사 조건)
안 잼: 글자째 한글 문장 전부(앞머리 «형광펜» 만) · 화면 hover · 다른 블럭(형광펜 절 든 다른 블럭) · 형광펜 절 밖 끔 바이트
