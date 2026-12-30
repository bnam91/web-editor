# ㉯ 글·도형 켬 영어 — 빨 시험 기대 (s0pos · 261230 · 지디 OK · 쓴 이 imac-탑-f3 · 판정 f8)

근거: 대성 WORDS-ctab-ANSWER-ds.md b3ebd1a3(㉯ text·shape 줄 + ㉰ 절 · 곧은 ' U+0027) · 바탕 A = 우측패널 머리 eacb01124 · 자리 = A 덤프 실측(T 869858e48 D 52/52 · T 0d671b352 D2 12/12 · 지수 W ct-261230b·c) · 앱 js/css 안 읽음
★털어놓음: 쓴 이 f3 의 «시험 볼 자리·안 넣은 줄» 글 CTABEN-f3-list.md 919dc181 · 31f92467 · 2ea61dab 를 탑 전함으로 읽음 — 자리·뺌은 다 A 덤프로 다시 대 보고 정함(f3 글만으로 정한 칸 0) · f3 커밋 diff 안 봄

## 재는 법
- 장면 = 블럭 하나 지어 패널 엶 · #panel-right 두 탭(design·component) · 접힘 폄 · 장면 손(아래 표) 뒤 패널 멎음(프레임마다 innerHTML 같음) 기다림
- 칸 = (장면, 가장 가까운 id(블럭 id → «ID»), 갈래) · 갈래 = 글 마디(text) · title · aria-label · placeholder · option · optgroup(label)
- ★켬(앱 그대로 · FAMILY 다 true) = 칸마다 한글 글자째 0 · 영어 글자째 1 이상(두 탭 중 어디든) · 오류 0  ← A 에서 빨 · 고친 판 초
- 끔(하네스 overlay 로 apply.js FAMILY 다 false · 앱 파일 손 0) = 패널 두 탭 innerHTML(블럭 id → «ID») 길이·sha256 = A 고정본(fixtures/ctab-ts/off-eacb01124.json · A 덤프 끔 판에서 뜸)
- 심음 양성 = 켬 장면에서 칸 글만 패널 DOM 에서 한글→영어로 바꿔 쓴 뒤 같은 자로 잼 → 초(자가 고침을 알아봄 · A 에서도 초)

## 장면
| 장면 | 블럭 | 손 |
|---|---|---|
| def-07 | 07 text-bullet-list | 없음 |
| def-09 | 09 label-group-tags | 없음 |
| def-11 | 11 speech-bubble('left') | 없음 |
| def-12 | 12 quote | 없음 |
| 12-stack | 12 quote | [data-qt-layout="stack"] 누름 |
| 25-mask | 25 shape-ellipse | #shape-redact-toggle 누름 |
| 46-dot | 46 radial | #rdl-marker = dot(input·change) |
| 46-item | 46 radial | 캔버스 블럭 안 첫 [class*=item] 진짜 클릭 |

## 칸 52 (한글 = A 켬 실측 글자째 · 영어 = 낱말표 글자째)
| # | 장면 | id | 갈래 | A 켬 한글 | 켬 영어 | 표 |
|---|---|---|---|---|---|---|
| 1 | def-07 | bullet-style-section-body | title | 크기는 Typography 의 글자 크기를 따릅니다 | Size follows the font size in Typography | ㉯3 |
| 2 | def-07 | bullet-style-section-body | title | 점(기본) | Disc (default) | ㉯4 |
| 3 | def-07 | bullet-style-section-body | title | 빈 원 | Circle | ㉯4 |
| 4 | def-07 | bullet-style-section-body | title | 사각 | Square | ㉯4 |
| 5 | def-07 | bullet-style-section-body | title | 숫자 | Numbers | ㉯4 |
| 6 | def-07 | bullet-style-section-body | title | 알파벳 소문자 | Lowercase letters | ㉯4 |
| 7 | def-07 | bullet-style-section-body | title | 알파벳 대문자 | Uppercase letters | ㉯4 |
| 8 | def-09 | lg-style-select | title | 태그를 눌러 고르면 그 태그에 바로 입힙니다 · 색은 태그를 고른 뒤 Fill 에서 | Click a tag to apply the style to it. Set its color in Fill after selecting it | ㉯2 |
| 9 | def-09 | lg-style-select | option | 탕후루 | Tanghulu | ㉰ |
| 10 | def-09 | lg-style-select | optgroup | 기본 | Built-in | ㉰ |
| 11 | def-09 | lg-apply-all-btn | text | 전체 적용 | Apply to all | ㉯6 |
| 12 | def-09 | lg-preset-save-btn | text | 현재 꼴 저장 | Save current style | ㉯7 |
| 13 | def-09 | lg-preset-save-btn | title | 고른 태그(없으면 첫 태그)의 꼴을 내 프리셋으로 저장 | Save the selected tag's style (or the first tag's) as my preset | ㉯8 |
| 14 | def-09 | lg-preset-overwrite-btn | text | 덮어쓰기 | Overwrite | ㉯9 |
| 15 | def-09 | lg-preset-overwrite-btn | title | 이 프리셋을 지금 꼴로 덮어쓴다 | Overwrite this preset with the current style | ㉯9 |
| 16 | def-09 | lg-preset-rename-btn | text | 이름 변경 | Rename | ㉯10 |
| 17 | def-09 | lg-preset-delete-btn | text | 삭제 | Remove | ㉯10 |
| 18 | def-09 | lg-preset-name-ok | text | 확인 | OK | ㉯10 |
| 19 | def-09 | lg-preset-name-cancel | text | 취소 | Cancel | ㉯10 |
| 20 | def-09 | lg-preset-name-input | placeholder | 프리셋 이름 | Preset name | ㉯10 |
| 21 | def-09 | lg-preset-name-input | aria-label | 프리셋 이름 | Preset name | ㉯10 |
| 22 | def-09 | psec-special-comp-tag group-body | title | 왼쪽 정렬 | Align left | ㉯11 |
| 23 | def-09 | psec-special-comp-tag group-body | aria-label | 왼쪽 정렬 | Align left | ㉯11 |
| 24 | def-09 | psec-special-comp-tag group-body | title | 가운데 정렬 | Align center | ㉯11 |
| 25 | def-09 | psec-special-comp-tag group-body | aria-label | 가운데 정렬 | Align center | ㉯11 |
| 26 | def-09 | psec-special-comp-tag group-body | title | 오른쪽 정렬 | Align right | ㉯11 |
| 27 | def-09 | psec-special-comp-tag group-body | aria-label | 오른쪽 정렬 | Align right | ㉯11 |
| 28 | def-11 | bubble-tail-left | title | 왼쪽 말꼬리 | Tail on the left | ㉯12 |
| 29 | def-11 | bubble-tail-right | title | 오른쪽 말꼬리 | Tail on the right | ㉯12 |
| 30 | def-11 | bubble-tail-center | title | 말꼬리 없음 / 중앙 | No tail / Center | ㉰ |
| 31 | def-12 | qt-layout-group | text | 한 줄 | Inline | ㉯13 |
| 32 | def-12 | qt-layout-group | text | 스택 | Stack | ㉯13 |
| 33 | def-12 | qt-shape-add | title | 부호 직접 더하기 | Add a custom mark | ㉯15 |
| 34 | def-12 | qt-pre-on | title | 앞쪽 부호를 보일지 | Show the opening mark | ㉯16 |
| 35 | def-12 | qt-post-on | title | 뒤쪽 부호를 보일지 | Show the closing mark | ㉯16 |
| 36 | def-12 | qt-marks-section-body | text | 앞 | Opening | ㉰ |
| 37 | def-12 | qt-marks-section-body | text | 뒤 | Closing | ㉰ |
| 38 | 12-stack | qt-valign-group | title | 세로 정렬은 스택에서 쓰지 않습니다 — 부호가 글 위·아래에 차례로 서서 밀 틈이 없습니다. 세로로 밀려면 Marks 의 부호 위치를 쓰세요 | Vertical align isn't used in Stack: the marks sit above and below the text. To move them, use Mark position in Marks | ㉯14 |
| 39 | 12-stack | qt-marks-section-body | title | 세로 정렬은 스택에서 쓰지 않습니다 — 부호가 글 위·아래에 차례로 서서 밀 틈이 없습니다. 세로로 밀려면 Marks 의 부호 위치를 쓰세요 | Vertical align isn't used in Stack: the marks sit above and below the text. To move them, use Mark position in Marks | ㉯14 |
| 40 | 25-mask | psec-kind-body | title | 가림막이 켜져 있으면 원은 1개만 쓸 수 있습니다. | Only one circle can be used while the mask is on | ㉯17 |
| 41 | 46-dot | psec-layout-body | title | 점 마커에서는 항목의 샘플 그림이 라벨 위 아이콘으로 섭니다. | With dot markers, each item's sample image shows as an icon above its label | ㉰ |
| 42 | 46-dot | psec-layout-body | text | 아이콘 | Icon size | ㉰ |
| 43 | 46-dot | rdl-icon-number | aria-label | 아이콘 | Icon size | ㉰ |
| 44 | 46-item | rdl-item-deg | title | −180~180 · 비우면 자동 배치 | −180 to 180 · empty = auto | ㉯21 |
| 45 | 46-item | rdl-item-deg | placeholder | 자동 -90 | Auto -90 | ㉯21(N=-90 앱 값) |
| 46 | 46-item | rdl-item-dx | title | 가로(dx) | Horizontal (dx) | ㉯22 |
| 47 | 46-item | rdl-item-dy | title | 세로(dy) | Vertical (dy) | ㉯22 |
| 48 | 46-item | rdl-item-reset | text | 이 항목 자동 배치로 되돌리기 | Reset this item to auto layout | ㉯23 |
| 49 | 46-item | rdl-item-svg-apply | text | SVG 적용 | Apply SVG | ㉯25 |
| 50 | 46-item | rdl-item-svg | placeholder | <svg …> 코드를 붙여 넣으세요 | Paste <svg …> code | ㉯26 |
| 51 | 46-item | rdl-item-svg | title | SVG 는 소독해서 넣습니다(스크립트 · 이벤트 속성 · 외부 주소는 걸러집니다). currentColor 를 쓰면 라벨 색을 따릅니다. | SVG is sanitized: scripts, event attributes and external URLs are removed. currentColor follows the label color | ㉯27 |
| 52 | 46-item | rdl-item-label | title | 줄바꿈 그대로 여러 줄이 됩니다. **굵게** 처럼 별표 둘로 감싸면 그 부분만 굵어집니다. | Line breaks are kept. Wrap text in **double asterisks** to make it bold | ㉯20 |

## 기대
| 시험 | A eacb01124 | B(f3 고친 판) |
|---|---|---|
| E0 기대 md5 | 초 | 초 |
| ON-<장면> ×8 | 빨(칸마다 한글 남음 · 영어 0) | 초 |
| OFF-<장면> ×8 | 초 | 초(끔 바이트 = A) |
| PL-<장면> ×8 심음 | 초 | 초 |

## 뺀 줄 (까닭)
- 앱 이김(A 켬 이미 영어): ㉯1 06 배경색(= Tag fill) · ㉯19 33 줄 폭 title(c77f82a3 = 앱 글) · ㉰ 09 태그 높이·정렬(켬 = Tag H · Align) · ㉰ 46 라벨 간격·자르기·원형·없음(네모)(켬 = Gap · Clip · Circle · Square · Max width) · ㉯28 46 원형·최대 폭 · 46 rdl-reset-all(Reset all)
- 켬 화면에 없음: ㉰ 11 배경색(켬 말풍선 절에 그 줄 없음) · ㉰ 09 프리셋(lg-style-select 이름표 · 켬 이름표에 한글 0)
- 장면 못 세움(안 잼): ㉯5·㉰ 09 나눔·글자마다·통째·겹침(#lg-style-select=Tanghulu 로도 안 뜸) · ㉯18 33 px 로 되돌리기(#dvd-wpct-number=50 으로 안 뜸) · ㉯24·㉯25 일부·㉰ 46 샘플 고르기·칸 그림·붙여넣은 SVG·아이콘/칸 그림(샘플 줄) · ㉰ 09 내 프리셋(저장 프리셋 있을 때만)
- 탑 판: prop-grid.js:1491·:1677 두 title = 뺌 · 차트 merge 뒤(같은 파일 두 손 0)
- 표 밖(켬 A 에 한글로 남음 · 이번 칸 아님 · 대성께 알림 거리): 46 항목 샘플 title 잎·물방울·분자·알약·방패·달(표 chart 줄 낱말) · 해 · 병 · 그림 비우기 · 46 항목 이름표 «항목» · rdl-item-which title «캔버스에서 끌면…» · 46 점 크기 · 46 rdl-icon/rdl-dot scrub title «… · drag to change» · 11 발신자 이름 · 각 블럭 변수 바인딩 칸(저장·취소·값·변수 이름)

## 안 본 것
- 위 «장면 못 세움» 줄 · 블럭 넣는 다른 꼴(11 right 등) · 저장·되살림 뒤 패널 · 마우스 올림 툴팁 그림(글자만 잼)
