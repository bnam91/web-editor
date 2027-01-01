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

## 덧 1 (B 보기 전 · 결과 본 뒤 아님 · 탑 전함 대성 낱말 넷 · f3 범위 넓어짐)
★털어놓음: f3 이 찾은 자리(_syncGradUi 가 H 단추 title 덮어씀 · 글로우 단추 같이)는 탑 글로 받음 · 앱 js 안 읽음 · 자리 id 는 A 덤프 off.json 에서 봄(#txt-highlight-btn «형광펜 (선택 영역 배경칠)» · #txt-glow-btn «글로우 (선택이 있으면 그 글자만)»)
잴 것 덧: HL = #txt-highlight-btn title · GL = #txt-glow-btn title(두 탭 중 처음 보이는 것)
영어(글자째 · 탑 전함 대성 낱말 · 따옴표 = 곧은 ' U+0027 · 덧 3 고침):
- 단색 HL = Highlight (as wide as the text — or just the selected text) · 단색 GL = Glow (just the selected text, if any is selected)
- 그라데이션 HL = Gradient text can't be highlighted — switch to a solid color to turn it on · 그라데이션 GL = Gradient text can't glow — the light would cover it. Switch to a solid color to turn it on
| 시험 | 장면 | 기대 A | 기대 B |
|---|---|---|---|
| H-all·H-text ⓐ·H-other ⓑ (덧 단언) | 단색 · 앞 표 깃발 | 빨 | HL = 단색 HL · GL = 단색 GL |
| H-off ⓒ (덧 단언) | 단색 · 다 끔 | 초 | 초: HL «형광펜» 앞머리 · GL «글로우» 앞머리 (바이트 = 앞 고정본 · 두 단추 다 그 절 안) |
| G-text ⓐ | 그라데이션(window.applyTextGradient · 선형 두 스탑 · commit) 뒤 패널 다시 · text 만 켬 | 빨 | HL = 그라데이션 HL · GL = 그라데이션 GL |
| G-other ⓑ [판정 any] | 같음 · card 만 켬 | 빨 | 같음 |
| G-off ⓒ | 같음 · 다 끔 부팅 | 초 | 초: HL 에 «그라데이션» 듦 · GL 한글 듦 · 둘 다 위 영어 0 |
그라데이션 [전제]: applyTextGradient 있음 · 칠한 뒤 #txt-highlight-btn disabled(text-gradient G8 와 같은 막힘 = 그라데이션 장면 섬)
안 잼(덧): 그라데이션 끔 바이트(고정본 없음 · 한글 든다만 잼) · 글로우·형광펜 밖 단추 · 고른 글 있는 상태

## 덧 2 (B 보기 전 · 지디·f8 판 탑 전함)
③ 글 블럭 밖 글로우: 고를 블럭 = check-census STATES 차례로 text-block 아닌 블럭 중 «다 끔» 패널(두 탭 · 접힘 폄)에 title 이 «글로우» 로 시작하는 요소가 있는 첫 블럭 · 지수 D 판(ROOT A) 실측이 정함 → 그 블럭 번호를 시험 상수 XBLK 로 박는 커밋(고정본과 같이) · 기대 글 이 줄 그대로(번호는 D 결과 글에 적음)
| 시험 | 장면 | 기대 A | 기대 B |
|---|---|---|---|
| X-all | XBLK · 다 켬 | 빨 | «글로우» 앞머리 title 0 · title === 단색 GL ≥1 |
| X-off | XBLK · 다 끔 | 초 | «글로우» 앞머리 ≥1 · GL 0 · 그 요소 든 .prop-section 바이트 = A 고정본 |
덧 1 고침(지디 «끔 KO = A 고정본 바이트»): G-off 도 #txt-highlight-btn 든 .prop-section 바이트 = A 고정본(D 판에서 뜸) · 덧 1 의 «그라데이션 끔 바이트 안 잼» 거둠
고정본 = tests/dom/fixtures/hilite/off-3e954b8f9.json 에 열쇠 덧: 'G-off'(두 탭) · 'X-off'(두 탭) · 옛 design·component(단색 H-off) 는 그대로

## 덧 3 (결과 본 뒤 · 대성 정본 · 지디 판 · 두 자)
★털어놓음: B 6fac17249 판(T 934b92f78) 의 G-text·G-other 빨 = 따옴표 한 자뿐(기대 U+2019 ↔ 앱 곧은 ' U+0027) 을 본 뒤 고침 · 정본 = 대성 WORDS-highlight-glow-ds.md 0c8840c8(곧은 ' · 앞 글 r346 의 굽은 꼴은 보내기 흠) · 지디 판 · 덧 1 :24 의 굽은 두 자 → 곧은 ' · :22 머리말 맞춤 · 그 밖 글자·표·단언 손 0 · 양성 = B 사본 앱 두 title 에 굽은 꼴 심으면 G-text·G-other 빨

## 덧 4 (결과 본 뒤 · 0.9.17 24행 · 지디 판 · 탑 지혜 B 69fb50ce5 = f3 24행 판 · A 0d4ac3155)
★털어놓음: B 판 H-other «켬 card 한글 형광펜 title 남음 EN0 KO2» · G-other «켬 card 그라데이션 두 단추 title» 한글 을 본 뒤 고침 · 근거 = 24행 지디 판 «영어 = 그 블럭 제 묶음 깃발» → 글 묶음 꺼진 판(card 만 켬)이면 글 블럭 단추 title = 옛 한글이 맞는 기대
| 시험 | 장면 | 기대 A | 기대 B |
|---|---|---|---|
| H-other ⓑ | text-block 없는 묶음 하나만 켬 · 단색 | 초 | 초: EN 0 · KO ≥1 · HL «형광펜» 앞머리 · GL «글로우» 앞머리 (= H-off title 자 · 바이트 안 봄) |
| G-other ⓑ | 같음 · 그라데이션 | 초 | 초: HL 에 «그라데이션» 듦 · GL 한글 듦 · 위 영어 0 (= G-off title 자 · 바이트 안 봄) |
앞 표 :13 · :27 의 H-other 칸 · :30 G-other 칸 기대 B 는 이 표가 덮음 · H-off·G-off·H-all·H-text·G-text·X 손 0
