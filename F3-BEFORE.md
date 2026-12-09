# F3-BEFORE — 묶음 ③ 칸 id 전수(코드 추출 · 바탕 56538599c)

- 자 = 정적 추출(`sec('key'` 사이 id·접두·단추 data-*). 진짜 앞 재기(panel-366-capture · 실렌더)는 탑이 줌 — 이건 그 전 임시 기준.
- 블럭 번호: 14~19 에셋 · 20 icon-circle · 21 iconify · 56 joker · 57·58 mockup.
- 접두(prefix) 줄 = 공용 부품이 그 접두로 칸 여럿을 만든다(예 `asset` → asset-opacity · asset-rot-number …) — 부품 안 id 는 이 표에 펼치지 않음(같은 부품·같은 인자면 뒤 재기도 같음).
- Component 절 = content · kind · special(GIF·Layout Guide 빼고) — _panel-frame.js _isCompKey.

### js/props/prop-asset.js

| 절 | id/접두 | 꼴 | 줄 |
|---|---|---|---|
| fill(머리 엔드슬롯) | `asset-overlay-toggle` | id | 99 |
| fill | `asset-fill-kind` | id | 124 |
| fill | `asset-fill` | prefix | 129 |
| fill | `asset-bg` | idPrefix | 129 |
| fill | `asset-bg-empty-box` | id | 135 |
| fill | `asset-bg-img-empty` | id | 137 |
| fill | `asset-checker-tone-on` | id | 137 |
| content(그림 있을 때) | `asset-fit-group` | id | 143 |
| content(그림 있을 때) | `data-fit="cover"` | data(단추) | 144 |
| content(그림 있을 때) | `data-fit="contain"` | data(단추) | 145 |
| content(그림 있을 때) | `asset-pos-btn` | id | 148 |
| content(그림 있을 때) | `asset-replace-btn` | id | 149 |
| content(그림 있을 때) | `asset-remove-btn` | id | 150 |
| special:Collab(로고) | `asset-collab-toggle` | id | 173 |
| special:Collab(로고) | `asset-collab-count-num` | id | 175 |
| special:Collab(로고) | `asset-collab-gap-num` | id | 177 |
| special:Collab(로고) | `asset-collab-xsize-num` | id | 178 |
| special:Collab(로고) | `asset-collab-xcolor` | idPrefix | 182 |
| kind | `data-w="860"` | data(단추) | 207 |
| kind | `data-preset="logo"` | data(단추) | 211 |
| kind | `data-w="200"` | data(단추) | 211 |
| kind | `data-preset="a4"` | data(단추) | 212 |
| kind | `data-w="410"` | data(단추) | 212 |
| position | `asset` | prefix | 219 |
| position | `asset-align-group` | id | 219 |
| position | `asset-rot-number` | numberId | 219 |
| position | `asset-float-toggle` | ialId | 219 |
| size | `asset` | prefix | 221 |
| size | `asset-w-number` | id | 222 |
| size | `asset-h-number` | id | 223 |
| padding | `asset-padx-toggle` | id | 225 |
| padding | `asset-clip-toggle` | id | 225 |
| appearance | `asset` | prefix | 228 |
| appearance | `asset-r-number` | numberId | 228 |
| fill | `asset-fill` | prefix | 236 |
| stroke | `asset-stroke` | prefix | 242 |
| stroke | `asset-stroke-controls` | bodyId | 243 |
| stroke | `asset-stroke-num` | widthId | 243 |
| stroke | `asset-stroke-section` | id | 244 |
| special | `asset-collab-section` | id | 250 |
| gif | `asset-anim-section` | id | 252 |
| (패널 밖 · 배선/동적) | `asset-w-number` | numberId | 357 |
| (패널 밖 · 배선/동적) | `asset-h-number` | numberId | 358 |
| (패널 밖 · 배선/동적) | `asset-ratio` | id | 359 |
| (패널 밖 · 배선/동적) | `asset-r-number` | numberId | 537 |
| (패널 밖 · 배선/동적) | `asset-opacity` | numberId | 539 |
| (패널 밖 · 배선/동적) | `asset-stroke` | prefix | 558 |
| (패널 밖 · 배선/동적) | `asset-stroke-num` | widthId | 558 |
| (패널 밖 · 배선/동적) | `asset-x-number` | xId | 650 |
| (패널 밖 · 배선/동적) | `asset-y-number` | yId | 650 |
| (패널 밖 · 배선/동적) | `asset-rot-number` | numberId | 652 |

### js/props/asset-video-trim.js

| 절 | id/접두 | 꼴 | 줄 |
|---|---|---|---|
| special:Trim(준비 전 = content 끝) | `vtrim-track-wrap` | id | 126 |
| special:Trim(준비 전 = content 끝) | `vtrim-range` | id | 128 |
| special:Trim(준비 전 = content 끝) | `vtrim-playhead` | id | 129 |
| special:Trim(준비 전 = content 끝) | `vtrim-handle-in` | id | 130 |
| special:Trim(준비 전 = content 끝) | `vtrim-handle-out` | id | 131 |
| special:Trim(준비 전 = content 끝) | `vtrim-in-label` | id | 134 |
| special:Trim(준비 전 = content 끝) | `vtrim-out-label` | id | 135 |
| special:Trim(준비 전 = content 끝) | `vtrim-dur-label` | id | 136 |
| special:Trim(준비 전 = content 끝) | `vtrim-mark-btn` | id | 138 |
| special:Trim(준비 전 = content 끝) | `vtrim-speed` | id | 141 |
| special:Trim(준비 전 = content 끝) | `vtrim-apply-gif-btn` | id | 148 |
| special:Trim(준비 전 = content 끝) | `vtrim-export-frame-btn` | id | 149 |
| special:Trim(준비 전 = content 끝) | `vtrim-export-gif-btn` | id | 150 |

### js/props/prop-icon-circle.js

| 절 | id/접두 | 꼴 | 줄 |
|---|---|---|---|
| size | `icb` | prefix | 58 |
| size | `icb-size-number` | id | 58 |
| padding | `icb-padx-number` | xId | 60 |
| appearance | `icb` | prefix | 61 |
| position | `icb` | prefix | 62 |
| position | `icb-rot-number` | numberId | 62 |
| position | `icb-float-toggle` | ialId | 63 |
| content | `icb-pos-btn` | id | 66 |
| content | `icb-replace-btn` | id | 67 |
| content | `icb-remove-btn` | id | 68 |
| content | `icb-clip-toggle` | id | 71 |
| content | `icb-upload-btn` | id | 73 |
| content | `icb-kids-section` | id | 78 |
| content | `icb-kid-add-kind` | id | 80 |
| fill | `icb-fill` | prefix | 87 |
| fill | `icb-bg` | idPrefix | 87 |
| stroke | `icb-stroke` | prefix | 92 |
| stroke | `icb-border-select` | styleId | 94 |
| (패널 밖 · 배선/동적) | `icb-size-number` | numberId | 128 |
| (패널 밖 · 배선/동적) | `icb-padx-number` | numberId | 129 |
| (패널 밖 · 배선/동적) | `icb-opacity` | numberId | 130 |
| (패널 밖 · 배선/동적) | `icb-rot-number` | numberId | 140 |
| (패널 밖 · 배선/동적) | `icb` | prefix | 141 |
| (패널 밖 · 배선/동적) | `icb-fill` | prefix | 160 |
| (패널 밖 · 배선/동적) | `icb-stroke` | prefix | 189 |

### js/props/prop-iconify.js

| 절 | id/접두 | 꼴 | 줄 |
|---|---|---|---|
| content | `icn-name-label` | id | 59 |
| content | `icn-replace-btn` | id | 60 |
| content | `icn-svg-file-btn` | id | 62 |
| content | `icn-svg-file-input` | id | 64 |
| position | `icn` | prefix | 68 |
| position | `icn-rot-number` | numberId | 68 |
| position | `icn-float-toggle` | ialId | 68 |
| size | `icn` | prefix | 69 |
| size | `icn-size-number` | id | 69 |
| appearance | `icn` | prefix | 70 |
| layout | `icn-align-group` | id | 75 |
| layout | `data-align="left"` | data(단추) | 76 |
| layout | `data-align="center"` | data(단추) | 79 |
| layout | `data-align="right"` | data(단추) | 82 |
| stroke | `icn-stroke` | prefix | 88 |
| stroke | `icn-stroke-w-number` | widthId | 88 |
| fill | `icn-fill` | prefix | 92 |
| fill | `icn-color` | idPrefix | 92 |
| fill | `icn-ms-fill-group` | id | 96 |
| fill | `data-ms-fill="fill"` | data(단추) | 97 |
| fill | `data-ms-fill="outline"` | data(단추) | 98 |
| special | `icn-preset-cat` | id | 105 |
| special | `icn-preset-new-cat-btn` | id | 108 |
| special | `icn-preset-newcat-row` | id | 110 |
| special | `icn-preset-newcat-input` | id | 111 |
| special | `icn-preset-newcat-cancel` | id | 112 |
| special | `icn-preset-grid` | id | 114 |
| special | `icn-preset-save-btn` | id | 116 |
| special | `icn-preset-save-row` | id | 118 |
| special | `icn-preset-save-input` | id | 119 |
| special | `icn-preset-save-cancel` | id | 120 |
| special | `icn-open-modal-btn` | id | 123 |
| (패널 밖 · 배선/동적) | `icn-size-number` | numberId | 352 |
| (패널 밖 · 배선/동적) | `icn-opacity` | numberId | 353 |
| (패널 밖 · 배선/동적) | `icn-stroke` | prefix | 357 |
| (패널 밖 · 배선/동적) | `icn-stroke-w-number` | widthId | 357 |
| (패널 밖 · 배선/동적) | `icn-rot-number` | numberId | 399 |
| (패널 밖 · 배선/동적) | `icn` | prefix | 400 |
| (패널 밖 · 배선/동적) | `icn-x-number` | xId | 502 |
| (패널 밖 · 배선/동적) | `icn-y-number` | yId | 502 |

### js/props/prop-mockup.js

| 절 | id/접두 | 꼴 | 줄 |
|---|---|---|---|
| kind | `mkp-device-select` | id | 38 |
| size | `mkp` | prefix | 44 |
| size | `mkp-width-number` | id | 44 |
| position | `mkp` | prefix | 45 |
| position | `mkp-rot-number` | numberId | 45 |
| position | `mkp-float-toggle` | ialId | 46 |
| content | `mkp-sec-id-input` | id | 52 |
| content | `mkp-capture-btn` | id | 53 |
| content | `mkp-toggle-sec-btn` | id | 58 |
| content | `mkp-upload-btn` | id | 62 |
| appearance | `mkp` | prefix | 63 |
| effects | `mkp-fx-shadow` | id | 65 |
| effects | `mkp-shadow-group` | id | 66 |
| effects | `data-val="none"` | data(단추) | 67 |
| effects | `data-val="soft"` | data(단추) | 68 |
| effects | `data-val="strong"` | data(단추) | 69 |
| (패널 밖 · 배선/동적) | `mkp-width-number` | numberId | 93 |
| (패널 밖 · 배선/동적) | `mkp-opacity` | numberId | 94 |
| (패널 밖 · 배선/동적) | `mkp-rot-number` | numberId | 106 |
| (패널 밖 · 배선/동적) | `mkp` | prefix | 107 |
| (패널 밖 · 배선/동적) | `mkp-x-number` | xId | 110 |
| (패널 밖 · 배선/동적) | `mkp-y-number` | yId | 110 |

### js/props/prop-joker.js

| 절 | id/접두 | 꼴 | 줄 |
|---|---|---|---|
| position | `joker` | prefix | 29 |
| position | `joker-x-number` | xId | 29 |
| position | `joker-y-number` | yId | 29 |
| position | `joker-float-toggle` | ialId | 29 |
