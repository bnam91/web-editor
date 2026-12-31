# ctabEN2 켬 영어 — 빨 시험 기대 (s0pos · 261230 · 지디 판 · 쓴 이 imac-탑-f3 · 판정 f8)

근거: 대성 WORDS-ctab-ANSWER-ds.md 01ff52b5(«표 밖 켬 한글» 덧 · 변수 칸 바로잡음) + ans-common-words-261230.md 6b23915b(prop-grid.js:1491·:1677 두 title 낱말) · 바탕 A = 우측패널 머리 091eb300b · 자리 = A 덤프 실측(T f1bedfdfc D 22/22 · T 8fd150dc1 D3 12/12 · 지수 W ct2-261230·ct2-261230b)
★털어놓음: 두 title 자리를 보려고 앱 js/props/prop-grid.js 열넷 줄(1488~1494 · 1675~1681)을 읽음(«앱 js/css 읽기 0» 어김 · 탑께 알림 · 지디 판) · 칸·장면은 다 덤프로 정함 · f3 목록·커밋 안 봄

## 재는 법
- ctab-ts-en-red-s0(d1e7bf75) 와 같은 자: 장면 = 블럭 하나 지어 패널 엶 · #panel-right 두 탭 · 접힘 폄 · 장면 손 뒤 패널 멎음 기다림
- 칸 = (장면, 가장 가까운 id(블럭 id → «ID»), 갈래)
- ★켬(앱 그대로 · FAMILY 다 true) = 칸마다 한글 글자째 0 · 영어 글자째 1 이상(두 탭 중 어디든) · 오류 0  ← A 에서 빨 · 고친 판 초
- 끔(overlay 로 apply.js FAMILY 다 false · 앱 파일 손 0) = 패널 두 탭 innerHTML(블럭 id → «ID») 길이(JS UTF-16)·sha256 = A 고정본(fixtures/ctab2/off-091eb300b.json · D·D3 끔 판에서 뜸 · 11 끔 바이트 = D·D3 두 판 같음)
- 심음 양성 = 켬 장면에서 칸 글만 패널 DOM 에서 한글→영어로 바꾼 뒤 같은 자 → 초

## 장면
| 장면 | 블럭 | 손 |
|---|---|---|
| def-11 | 11 speech-bubble('left') | 없음 |
| 29-line2 | 29 grid | 캔버스 블럭 안 첫 [class*=line],[class*=row] 진짜 클릭 두 번(사이 패널 멎음) |
| 46-item | 46 radial | 캔버스 블럭 안 첫 [class*=item] 진짜 클릭 |
| 46-dot | 46 radial | #rdl-marker = dot(input·change) |

## 칸 18 (한글 = A 켬 실측 글자째 · 영어 = 낱말표 글자째)
| # | 장면 | id | 갈래 | A 켬 한글 | 켬 영어 | 표 |
|---|---|---|---|---|---|---|
| 1 | def-11 | txt-bubble-section-body | text | 발신자 이름 | Sender name | WORDS 덧 11 |
| 2 | def-11 | grd-line-add-kind | title | 고른 종류로 새 줄을 만든다 (단축키 T=텍스트 · G=여백 · K=아이콘) | Add a row of the chosen type (shortcuts: T = text · G = gap · K = icon) | ans :1491 |
| 3 | 29-line2 | grd-line-add-kind | title | 고른 종류로 새 줄을 만든다 (단축키 T=텍스트 · G=여백 · K=아이콘) | Add a row of the chosen type (shortcuts: T = text · G = gap · K = icon) | ans :1491 |
| 4 | 29-line2 | grd-line-dup-btn | title | 이 줄을 그대로 한 벌 더 만들어 «바로 아래»에 넣습니다 (⌘Z 로 복원) | Duplicate this row right below (⌘Z to undo) | ans :1677 |
| 5 | 46-item | rdl-item-samples | title | 잎 | Leaf | WORDS 덧 46 |
| 6 | 46-item | rdl-item-samples | title | 물방울 | Water drop | WORDS 덧 46 |
| 7 | 46-item | rdl-item-samples | title | 분자 | Molecule | WORDS 덧 46 |
| 8 | 46-item | rdl-item-samples | title | 알약 | Pill | WORDS 덧 46 |
| 9 | 46-item | rdl-item-samples | title | 방패 | Shield | WORDS 덧 46 |
| 10 | 46-item | rdl-item-samples | title | 달 | Moon | WORDS 덧 46 |
| 11 | 46-item | rdl-item-samples | title | 병 | Bottle | WORDS 덧 46 |
| 12 | 46-item | rdl-item-samples | title | 해 | Sun | WORDS 덧 46 |
| 13 | 46-item | rdl-item-samples | title | 그림 비우기 | Clear image | WORDS 덧 46 :131 |
| 14 | 46-item | rdl-item-which | text | 항목 | Item | WORDS 덧 46 :204 |
| 15 | 46-item | rdl-item-which | title | 캔버스에서 끌면 호(원)를 따라 움직입니다. 라벨만 옮기려면 Alt+끌기 또는 라벨 옆 파란 손잡이를 끄세요. | Drag on the canvas to move the item along the arc. To move only its label, Alt-drag or use the blue handle next to the label | WORDS 덧 46 :203 |
| 16 | 46-dot | psec-layout-body | text | 점 크기 | Dot size | WORDS 덧 46 :230 |
| 17 | 46-dot | rdl-dot-number | aria-label | 점 크기 | Dot size | WORDS 덧 46 :230 |
| 18 | 46-dot | rdl-dot-number-scrub | title | 점 크기 · drag to change | Dot size · drag to change | WORDS 덧 46 :230 «끌기 title 도 여기서 남» |

- #15 영어 = 표 글자째(끝 마침표 없음 · 한글 판은 마침표 있음 = A 실측)
- #18 영어 = 이름표 «Dot size» + A 의 붙임 « · drag to change»(A 켬 46-dot 의 rdl-icon-number-scrub = «Icon size · drag to change» 와 같은 꼴)

## 기대
| 시험 | A 091eb300b | B(f3 고친 판) |
|---|---|---|
| E0 기대 md5 | 초 | 초 |
| ON-<장면> ×4 | 빨(칸마다 한글 남음 · 영어 0) | 초 |
| OFF-<장면> ×4 | 초 | 초(끔 바이트 = A) |
| PL-<장면> ×4 심음 | 초 | 초 |

## 뺀 줄 (까닭)
- 앱 이김(A 켬 이미 영어): 46 아이콘 크기(이름표·aria·끌기 title = Icon size)
- 숨은 DOM(사용자 못 봄 · 대성 바로잡음 261230): 변수 칸 서랍 글(variable-binding.js :176·:214·:220·:222·:223·:259 · 목록 줄 title 둘) · 덤프에 뜬 건 숨은 글을 센 것
- 표 줄 아님: 11 Typography 의 «점 크기»(txt-dot-size-row · 글 블럭 점 줄 · 대성 덧 46 줄은 radial 만)
- 디자인 탭 같은 글: 2·3·4·1 은 design 탭에도 같은 한글이 있음(D3 vis = 안 보임) → 켬 자는 두 탭 다 한글 0 을 봄(고친 판이 한 벌만 고치면 빨)

## 안 본 것
- 37·55 줄 두 번 누름(D3 에서 같은 두 title 뜸 · 장면 하나로 잼) · 37 두번누름+Esc(줄 패널 안 뜸) · 11 right 꼴 · 저장·되살림 뒤 패널 · 마우스 올림 툴팁 그림(글자만 잼)
