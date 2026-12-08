# ⑥-d 남은 둘 — 앞/뒤 칸 정적 표(바탕 5c6e16687 · 코드 추출)

## ① 06 태그 · 11 말풍선 «배경색» 칠 줄 → Component (지디 판정 · 13590 «블럭 전용 칸 = Component»)
| 블럭 | 칸 id | 앞(5c6e16687) | 뒤 | 탭 |
|---|---|---|---|---|
| 06 태그 | `label-bg-color` · `label-bg-hex`(colorFieldHTML idPrefix label-bg · alpha 없음) | fill · `.ui-fill-slot[data-slot-kind="tag-bg"]` | kind(`#type-section` 끝 · `data-own="kind"`) | Design → Component(Type) |
| 06 태그 | `label-bg-none`(체크 «없음») | 〃 | 〃 | 〃 |
| 11 말풍선 | `bubble-bg-color` · `bubble-bg-hex` · `bubble-bg-alpha` | fill · `.ui-fill-slot[data-slot-kind="bubble-bg"]` | special:Bubble(`#txt-bubble-section` 끝 · `data-own="special:Bubble"`) | Design → Component(Bubble) |
- 줄 마크업(라벨 «배경색» · 색 칸 · 체크)·id·배선(prop-text-wireup-label/-bubble · getElementById)·저장 키 무변 = 꼴 손 0 · 앞 집합 ⊆ 뒤(빠진 칸 0).
- 줄 모드 말풍선(line-host `_hideBlockTypo`): 옛 = Fill 절 안 bubble-bg 슬롯 때문에 절이 남고 글자색 줄만 숨김 → 뒤 = Fill 절 통째 숨김(글자색 줄뿐이라 같은 보임) · 배경색은 Bubble 절에서 늘 보임.
- 판정기: `tests/unit/_text-golden-judge.mjs:263` 이미 `'bubble-bg-color': 'special'`(기대와 맞음).

## ② 13 라이너 Typography = 표준 몸 — 코드 손 0(이미 됨)
| 칸 | 지금(5c6e16687 · liner-transform.js:629~646) | 8910 typography_v1.13 |
|---|---|---|
| `lnr-fontsize` | 표준 Font 줄 크기 자리(표준 txt 크기 칸 숨김 바로 뒤) · 슬롯 꼴 + 끌기 손잡이 `lnr-fontsize-scrub` | 표준 크기 칸 자리 · 제 id |
| `lnr-letterspacing` | 표준 Line Height 옆 LS 열(`typoLsColHTML` · `lnr-ls-col`) | 같음 |
| 꾸밈 B I U S H 점 글로우 · 줄간격 | 보임 + 흐림 + 까닭(LWHY «곡선 글은 … 못 받아요») | 곡선 흐림 + 까닭 |
- 손 안 댄 까닭: 슬롯 꼴(끌기 손잡이)·fsBox flex 2 1 0 = 현빈 12595 «끌기 되살림» + 미카사 107 결정(tests/unit/t366-typo S12·S13 단언). 표준 맨 칸으로 바꾸면 그 둘이 빨강(시도 → 되돌림 · 2 fail 확인).
- 남은 차 = 끌기 손잡이 title «Size — 좌우로 끌면 바뀐다»·상자 title «글자크기» 글뿐(툴팁) — 바꿀지 = 탑/현빈 판정.
